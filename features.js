/* Mohamed System: extra features.
   Floating quick punch, honest forgot-checkout limit, month forecast, bulk edit, undo log,
   weekly cloud snapshots, lock-on-leave, print/PDF, richer yearly report.
   Loaded after settings.js. Every hook is wrapped so a failure here never breaks the app. */
(function(){
  const $$=q=>Array.from(document.querySelectorAll(q));
  const clone=o=>JSON.parse(JSON.stringify(o));
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const kb=n=>'⁦'+(n<1024?n+' B':(n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB'))+'⁩';
  const safe=f=>function(){try{return f.apply(this,arguments);}catch(e){try{console.error(e);}catch(_){}}};
  const L={
    ar:{
      qpIn:'بصمة حضور',qpOut:'انصراف',qpFix:'لسه شغال؟ صحّح الانصراف',qpOn:'في الشغل',
      fcT:'توقع الشهر',fcNow:'لحد دلوقتي',fcEnd:'المتوقع آخر الشهر',fcOt:'الأوفر المتوقع',
      fcRem:'باقي {n} يوم شغل متوقع (من غير أيام الراحة والإجازات)',fcAvg:'متوسط الأوفر في يوم الشغل العادي: {h} ساعة',
      fcNeed:'عشان توصل لهدف الشهر محتاج متوسط {h} ساعة في اليوم من الباقي',fcDone:'وصلت لهدف الشهر ✓',fcNoRem:'مفيش أيام شغل متوقعة باقية في الشهر',
      fcCmp:'مقارنة بنفس الفترة من الشهر اللي فات',fcHrs:'الساعات',fcOtl:'الأوفر',fcNoData:'سجّل كام يوم عشان نعرف نتوقع',fcNote:'ده تقدير بيعتمد على متوسط أيامك لحد دلوقتي، مش رقم نهائي.',
      bkT:'تعديل جماعي للأيام',bkSub:'طبّق شيفت على فترة، انسخ أسبوع، أو امسح فترة. تقدر تتراجع بعدها من الإعدادات ← البيانات.',
      m1:'شيفت على فترة',m2:'نسخ أسبوع',m3:'مسح فترة',
      from:'من',to:'إلى',wdays:'أيام الأسبوع',skipOff:'تخطّى أيام الراحة والعطلات',skipLv:'تخطّى أيام الإجازات',
      shiftSrc:'الشيفت',custom:'مخصص',cIn:'حضور',cOut:'انصراف',
      exist:'لو اليوم فيه بصمات',exSkip:'سيبه زي ما هو',exRep:'استبدله',exAdd:'أضف عليه',
      pvN:'هيتأثر {n} يوم',pvSkip:'اتخطى {n} يوم',pvNone:'مفيش أيام هتتأثر بالإعدادات دي',
      applyB:'تطبيق',working:'جاري التطبيق…',doneN:'تم تعديل {n} يوم ✓',
      srcW:'أسبوع المصدر يبدأ من',weeks:'عدد الأسابيع اللي هتتنسخ ليها',srcEmpty:'أسبوع المصدر مفيهوش بصمات مقفولة',
      clrB:'مسح الفترة',clrN:'هيتمسح اليوم بالبصمات والملاحظات بتاعته (الإجازات مش بتتمسح)',clrDone:'تم مسح {n} يوم ✓',
      tplNone:'مفيش قوالب محفوظة. اكتب الحضور والانصراف في "مخصص".',
      undoT:'آخر العمليات (تراجع)',undoSub:'أي إضافة أو تعديل أو حذف بيتسجل هنا على الجهاز ده، وتقدر تتراجع عنه.',undoNone:'مفيش عمليات لسه',undoB:'تراجع',
      aAdd:'إضافة',aEdit:'تعديل',aDel:'حذف',nChg:'{n} تغييرات',big:'عملية كبيرة (استخدم النسخة الاحتياطية)',
      tDay:'يوم',tLv:'إجازة',tX:'أوفر تايم إضافي',tJ:'مكافأة/خصم',tP:'كشف مرتب',tE:'مصروف',tC:'عهدة',tM:'حركة مالية',tT:'مهمة',
      undone:'تم التراجع ✓',toastSaved:'اتحفظ',
      snT:'نسخ تلقائية على حسابك',snSub:'كل أسبوع بيتحفظ نسخة كاملة على حسابك لوحدها (آخر 8 نسخ). تقدر ترجع لأي واحدة منهم.',
      snNow:'احفظ نسخة الآن',snNone:'مفيش نسخ محفوظة لسه. أول نسخة هتتعمل لوحدها.',snRest:'استرجاع',snDel:'حذف',snAuto:'تلقائية',snMan:'يدوية',snBusy:'بنحفظ النسخة…',snOk:'تم حفظ النسخة على حسابك ✓',snAutoOk:'اتحفظت نسخة أسبوعية على حسابك ✓',snNoCloud:'محتاج تكون مسجّل دخول عشان النسخ على الحساب',snNoData:'مفيش بيانات لحفظها',snMiss:'الملف ده لسه ماوصلش للجهاز ده. افتح التطبيق على الجهاز اللي اتحفظت منه.',snDays:'يوم',
      drT:'نسخة على Google Drive',drSub:'بيرفع نسخة كاملة كل أسبوع على الدرايف بتاعك، في فولدر اسمه "Mohamed System Backups". بيشوف الفولدر ده بس، مش باقي ملفاتك.',
      drCid:'Client ID',drSave:'حفظ',drSaved:'اتحفظ ✓',drNow:'ارفع نسخة على Drive الآن',drBusy:'بنرفع النسخة…',drOk:'تم الرفع على Drive ✓',drLast:'آخر رفع',drNever:'لسه ماتعملش',
      drFail:'مقدرناش نرفع على Drive. اتأكد من الـClient ID ومن إن العنوان مضاف في جوجل، وجرب تاني.',drPop:'المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة وجرب تاني.',drNeed:'عندك نسخة أسبوعية جاهزة للرفع على Drive',drGo:'ارفع',drDis:'فصل',
      drSteps:'إزاي تجيب الـClient ID (مرة واحدة)',drOrigin:'العنوان اللي لازم تضيفه في جوجل',drAuto:'بيرفع لوحده كل أسبوع لما تفتح التطبيق. لو جوجل طلبت تأكيد هيظهرلك زرار "ارفع".',
      lockHide:'اقفل التطبيق لما أطلع منه (بعد 8 ثواني)',
      pdfB:'طباعة / PDF',pdfTip:'هتفتح شاشة الطباعة. اختار "Save as PDF" (حفظ كـ PDF).',
      yrSum:'ملخص السنة',yrBestOt:'أكتر شهر أوفر تايم',yrBestPay:'أعلى شهر دخل',yrAvgOt:'متوسط الأوفر في الشهر',yrLv:'إجازات السنة',yrSave:'نسبة الصافي من الدخل',yrExp:'إجمالي المصروفات',yrNet:'الصافي',
      yrCmp:'مقارنة الشهور',mH:'الساعات',mO:'الأوفر',mP:'الدخل',mE:'المصروفات',mN:'الصافي',
      yrUp:'{m}: {a} ({p}% عن الشهر اللي قبله)',noMonths:'مفيش بيانات للسنة دي'
    },
    en:{
      qpIn:'Clock in',qpOut:'Clock out',qpFix:'Still working? Fix clock-out',qpOn:'On duty',
      fcT:'Month forecast',fcNow:'So far',fcEnd:'Expected by month end',fcOt:'Expected overtime',
      fcRem:'{n} expected work days left (not counting rest days and leaves)',fcAvg:'Average overtime on a normal work day: {h} h',
      fcNeed:'To reach your monthly goal you need an average of {h} h per remaining day',fcDone:'Monthly goal reached ✓',fcNoRem:'No expected work days left this month',
      fcCmp:'Compared with the same period last month',fcHrs:'Hours',fcOtl:'Overtime',fcNoData:'Log a few days so we can forecast',fcNote:'This is an estimate based on your average so far, not a final number.',
      bkT:'Bulk edit days',bkSub:'Apply a shift to a range, copy a week, or clear a range. You can undo from Settings → Data.',
      m1:'Shift on a range',m2:'Copy a week',m3:'Clear a range',
      from:'From',to:'To',wdays:'Weekdays',skipOff:'Skip rest days and holidays',skipLv:'Skip leave days',
      shiftSrc:'Shift',custom:'Custom',cIn:'Clock in',cOut:'Clock out',
      exist:'If the day already has punches',exSkip:'Leave it as is',exRep:'Replace it',exAdd:'Add to it',
      pvN:'{n} day(s) will change',pvSkip:'{n} day(s) skipped',pvNone:'No days match these settings',
      applyB:'Apply',working:'Applying…',doneN:'{n} day(s) updated ✓',
      srcW:'Source week starts on',weeks:'Number of weeks to copy it to',srcEmpty:'The source week has no closed punches',
      clrB:'Clear range',clrN:'Each day with its punches and note will be deleted (leaves stay)',clrDone:'{n} day(s) cleared ✓',
      tplNone:'No saved templates. Use Custom to type clock-in and clock-out.',
      undoT:'Recent actions (undo)',undoSub:'Every add, edit and delete is recorded here on this device and can be undone.',undoNone:'No actions yet',undoB:'Undo',
      aAdd:'Added',aEdit:'Edited',aDel:'Deleted',nChg:'{n} changes',big:'Large action (use the backup instead)',
      tDay:'day',tLv:'leave',tX:'extra overtime',tJ:'bonus/deduction',tP:'pay slip',tE:'expense',tC:'petty cash',tM:'money entry',tT:'task',
      undone:'Undone ✓',toastSaved:'Saved',
      snT:'Automatic backups on your account',snSub:'A full copy is saved to your account by itself every week (last 8 copies). You can restore any of them.',
      snNow:'Save a copy now',snNone:'No copies yet. The first one is made automatically.',snRest:'Restore',snDel:'Delete',snAuto:'Automatic',snMan:'Manual',snBusy:'Saving the copy…',snOk:'Copy saved to your account ✓',snAutoOk:'Weekly copy saved to your account ✓',snNoCloud:'You need to be logged in to save copies to your account',snNoData:'No data to save',snMiss:'That file has not reached this device yet. Open the app on the device that saved it.',snDays:'days',
      drT:'Backup to Google Drive',drSub:'Uploads a full copy to your Drive every week, inside a folder named "Mohamed System Backups". It can only see that folder, not your other files.',
      drCid:'Client ID',drSave:'Save',drSaved:'Saved ✓',drNow:'Upload a copy to Drive now',drBusy:'Uploading…',drOk:'Uploaded to Drive ✓',drLast:'Last upload',drNever:'Not yet',
      drFail:'Could not upload to Drive. Check the Client ID and that this address is added in Google, then try again.',drPop:'The browser blocked the Google window. Allow pop-ups and try again.',drNeed:'A weekly copy is ready to upload to Drive',drGo:'Upload',drDis:'Disconnect',
      drSteps:'How to get the Client ID (one time)',drOrigin:'The address you must add in Google',drAuto:'Uploads by itself every week when you open the app. If Google asks for a confirmation, an "Upload" button appears.',
      lockHide:'Lock the app when I leave it (after 8 seconds)',
      pdfB:'Print / PDF',pdfTip:'The print screen opens. Choose "Save as PDF".',
      yrSum:'Year summary',yrBestOt:'Best overtime month',yrBestPay:'Top income month',yrAvgOt:'Average overtime per month',yrLv:'Leaves this year',yrSave:'Net share of income',yrExp:'Total expenses',yrNet:'Net',
      yrCmp:'Compare months',mH:'Hours',mO:'Overtime',mP:'Income',mE:'Expenses',mN:'Net',
      yrUp:'{m}: {a} ({p}% vs previous month)',noMonths:'No data for this year'
    }
  };

  Object.assign(L.ar,{
    nRost:'جدول الدوام',
    rsT:'جدول الدوام الأسبوعي',rsSub:'ارفع صورة الجدول اللي بينزل على السيستم، وهتتحفظ على حسابك وعلى الدرايف. اكتب مواعيد الأسبوع جنبها عشان التطبيق يفكّرك.',
    rsWk:'بداية الأسبوع',rsPick:'اختار الصورة',rsUp:'احفظ الصورة',rsBusy:'بنحفظ الصورة…',rsSaved:'الصورة اتحفظت ✓',rsNoImg:'اختار صورة الأول',rsBad:'مقدرناش نقرا الصورة',
    rsList:'الجداول المحفوظة',rsUpAt:'اترفعت {d}',rsFixed:'صورة جدول كانت متسجلة على أسبوع {a} بالغلط، واتنقلت لأسبوعها الصح {b}',rsNone:'لسه مفيش جداول محفوظة',rsView:'عرض',rsDel:'حذف',rsEdit:'المواعيد',rsHasPlan:'مواعيد مكتوبة',rsNoPlan:'من غير مواعيد',
    rsPlanT:'مواعيد أسبوع',rsWork:'دوام',rsOff:'راحة',rsAdd:'+ فترة',rsSavePlan:'احفظ المواعيد',rsPlanOk:'اتحفظت ✓',rsClose:'إغلاق',
    rsPaste:'لصق مواعيد جاهزة',rsPasteH:'سطر لكل يوم، مثال:\n2026-12-16 09:00 18:00\n2026-12-17 راحة\n2026-12-18 08:00 12:00 16:00 20:00',rsPasteB:'طبّق',rsPasteN:'اتقرا {n} يوم ✓',rsPasteE:'مفيش سطور مفهومة',
    rsRead:'مفيش قراءة تلقائية للصورة جوه التطبيق. لو عايز، ابعتلي الصورة في المحادثة وأنا أكتبلك المواعيد جاهزة تلصقها هنا.',
    alNoRost:'جدول أسبوع {w} لسه ماضفتوش',alNext:'جدول الأسبوع الجاي لسه ماضفتوش',alGo:'ضيفه',
    alStart:'المفروض بدأت {t} ولسه ماسجلتش حضور',alEnd:'ميعاد انصرافك {t} عدّى والبصمة لسه مفتوحة',alPunchIn:'سجّل حضور',alPunchOut:'سجّل انصراف',
    alMiss:'أيام ماسجلتهاش: {d}',alFix:'سجّلها',alRemind:'التنبيهات بتظهر وانت فاتح التطبيق.',
    mnHidden:'الأرقام المالية مخفية',mnShow:'إظهار',lkNote:'بيقفل لوحده لو ما استخدمتوش:',
    idleT:'التطبيق اتقفل مؤقتًا عشان الخصوصية',idleS:'اضغط أي مكان للمتابعة. الشغل والمزامنة شغّالين.',
    drEvery:'تكرار النسخ على Drive',drD:'كل يوم',drW:'كل أسبوع',drImg:'صور الجداول بتترفع كمان في فولدر "Weekly Schedules".'
  });
  Object.assign(L.en,{
    nRost:'Work schedule',
    rsT:'Weekly work schedule',rsSub:'Upload the photo of the schedule from the work system. It is saved on your account and Drive. Type the week times next to it so the app can remind you.',
    rsWk:'Week starts on',rsPick:'Choose photo',rsUp:'Save photo',rsBusy:'Saving the photo…',rsSaved:'Photo saved ✓',rsNoImg:'Choose a photo first',rsBad:'Could not read the photo',
    rsList:'Saved schedules',rsUpAt:'uploaded {d}',rsFixed:'A schedule photo was saved under the week of {a} by mistake and moved to its real week {b}',rsNone:'No saved schedules yet',rsView:'View',rsDel:'Delete',rsEdit:'Times',rsHasPlan:'times entered',rsNoPlan:'no times yet',
    rsPlanT:'Week times',rsWork:'Work',rsOff:'Off',rsAdd:'+ Period',rsSavePlan:'Save times',rsPlanOk:'Saved ✓',rsClose:'Close',
    rsPaste:'Paste ready-made times',rsPasteH:'One line per day, for example:\n2026-12-16 09:00 18:00\n2026-12-17 off\n2026-12-18 08:00 12:00 16:00 20:00',rsPasteB:'Apply',rsPasteN:'Read {n} day(s) ✓',rsPasteE:'No readable lines',
    rsRead:'The app cannot read the photo automatically. If you want, send me the photo in the chat and I will write the times for you to paste here.',
    alNoRost:'The schedule for the week of {w} is not added yet',alNext:'Next week schedule is not added yet',alGo:'Add it',
    alStart:'You should have started at {t} and there is no clock-in yet',alEnd:'Your clock-out time {t} has passed and the punch is still open',alPunchIn:'Clock in',alPunchOut:'Clock out',
    alMiss:'Days not logged: {d}',alFix:'Log them',alRemind:'Reminders show while the app is open.',
    mnHidden:'Money numbers are hidden',mnShow:'Show',lkNote:'Locks by itself after no use for:',
    idleT:'The app is covered for privacy',idleS:'Tap anywhere to continue. Your work and sync keep running.',
    drEvery:'How often to back up to Drive',drD:'Every day',drW:'Every week',drImg:'Schedule photos are also uploaded to a "Weekly Schedules" folder.'
  });
  Object.assign(L.ar,{
    rsReading:'بنقرا الصورة…',rsReadOk:'اتقرا {n} يوم ✓',rsReadFail:'مقدرتش أقرا الصورة تلقائي (محتاج إنترنت أول مرة). الصورة اتحفظت، ضيف المواعيد بإيدك أو الصقها.',
    rsChanged:'اتعدّل',rsWas:'كان',plT:'الدوام حسب الجدول',plToday:'دوام النهارده',plTom:'بكرا',plNone:'مفيش جدول لليوم ده',plUse:'سجّل حسب الجدول',plUsed:'اتسجّل اليوم حسب الجدول',plAuto:'📋 مفيش بصمة لليوم ده، فالساعات والأوفر محسوبين من الجدول. لو اشتغلت غير كده عدّل المواعيد هنا.',rsNow:'دلوقتي',rsRestore:'ارجع للقديم',rsAck:'تمام، اطلعت',rsWeek:'مواعيد الأسبوع',rsH:'س',rsM:'د',
    rsWarnTotal:'الإجمالي المكتوب في الصورة {a} والمقروء {b}. راجع الأيام (ممكن يكون فيه شيفت بيكمل لأسبوع بعده).',rsReread:'اقرا الصورة تاني',rsWarnWk:'الصورة اللي رفعتها طلعت جدول أسبوع {a}، مش الأسبوع اللي اخترته {b}. اتأكد إنك رفعت صورة الأسبوع الصح.',rsWarnMiss:'ناقص {m} بعد منتصف الليل هيظهر في جدول الأسبوع الجاي',
    rsChgAlert:'الجدول اتعدّل: {d}',rsAllOk:'مفيش تعديلات عن الجدول القديم',rsPrevAdded:'اتضاف باقي شيفت {d} من الصورة دي',
    rsNoRead:'مفيش أيام اتقرت من الصورة',rsImgN:'نسخة',rsMan:'تعديل يدوي للمواعيد',rsHint:'تاريخ تقريبي للأسبوع (لو الصورة مفيهاش تواريخ واضحة)',
    bioT:'البصمة',bioSub:'افتح التطبيق بالبصمة على الجهاز ده بدل كتابة الباسورد. الباسورد بيفضل احتياطي.',bioOn:'فعّل البصمة على الجهاز ده',bioOff:'إلغاء البصمة',bioNeedPin:'اعمل باسورد للقفل الأول (من فوق).',
    bioDone:'البصمة اتفعّلت على الجهاز ده ✓',bioFail:'مقدرناش نفعّل البصمة. اتأكد إن بصمة متسجّلة على الموبايل وجرب تاني.',bioNo:'الجهاز ده مش بيدعم البصمة داخل المتصفح',bioBtn:'افتح بالبصمة',bioIsOn:'البصمة مفعّلة على الجهاز ده',
    pwNote:'الباسورد: من ٦ حروف أو أرقام لحد ٣٢. بيتحفظ مشفّر.'
  });
  Object.assign(L.en,{
    rsReading:'Reading the photo…',rsReadOk:'Read {n} day(s) ✓',rsReadFail:'Could not read the photo automatically (needs internet the first time). The photo is saved, add the times by hand or paste them.',
    rsChanged:'Changed',rsWas:'Was',plT:'Planned shift (schedule)',plToday:'Today shift',plTom:'Tomorrow',plNone:'No schedule for this day',plUse:'Log as scheduled',plUsed:'Day logged from the schedule',plAuto:'📋 No punch for this day, so hours and overtime come from the schedule. If you worked differently, edit the times here.',rsNow:'Now',rsRestore:'Restore old',rsAck:'OK, seen',rsWeek:'Week times',rsH:'h',rsM:'m',
    rsWarnTotal:'The photo says total {a} but the app read {b}. Check the days (a shift may continue into the next week).',rsReread:'Read again',rsWarnWk:'The photo you uploaded is the roster of week {a}, not the week you picked ({b}). Make sure you uploaded the right week.',rsWarnMiss:'{m} after midnight is missing, it will show in next week\'s schedule',
    rsChgAlert:'Schedule changed: {d}',rsAllOk:'No changes from the old schedule',rsPrevAdded:'Added the rest of the {d} shift from this photo',
    rsNoRead:'No days were read from the photo',rsImgN:'Version',rsMan:'Edit times by hand',rsHint:'Approximate week date (if the photo has no clear dates)',
    bioT:'Fingerprint',bioSub:'Open the app with your fingerprint on this device instead of typing the password. The password stays as backup.',bioOn:'Enable fingerprint on this device',bioOff:'Disable fingerprint',bioNeedPin:'Set a lock password first (above).',
    bioDone:'Fingerprint enabled on this device ✓',bioFail:'Could not enable fingerprint. Make sure a fingerprint is set on the phone and try again.',bioNo:'This device does not support fingerprint in the browser',bioBtn:'Unlock with fingerprint',bioIsOn:'Fingerprint is on for this device',
    pwNote:'Password: 6 to 32 letters or digits. It is stored hashed.'
  });
  try{T.ar.nRost=L.ar.nRost;T.en.nRost=L.en.nRost;}catch(e){}
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k];if(x==null)x=L.ar[k];if(x==null)return k;if(v)Object.keys(v).forEach(n=>{x=x.replace('{'+n+'}',v[n]);});return x;};
  const hasD=()=>[days,extras,leaves,exps,mny,tasks,cinv,cfund,pays,adjs].some(o=>o&&Object.keys(o).length);
  const loggedIn=()=>!document.getElementById('whlogin');
  const hh=m=>(Math.round(m/6)/10).toString();

  /* ================= floating quick punch ================= */
  function openSession(){
    const td=today(),y=addD(td,-1);
    const a=(days[td]||[]).find(p=>p.o==null);if(a)return {d:td,i:a.i,s:a.s,el:nowMin()-a.i};
    const b=(days[y]||[]).find(p=>p.o==null);if(b)return {d:y,i:b.i,s:b.s,el:nowMin()+1440-b.i};
    return null;
  }
  let qp=null;
  function qpUpdate(){
    if(!qp)return;
    const show=loggedIn()&&$('#lock')&&$('#lock').hidden&&sec!=='dash'&&sec!=='set';
    qp.hidden=!show;if(!show)return;
    const o=openSession();
    const sig=o?('on|'+o.d+o.i+'|'+(o.el>(P.warnH||14)*60?1:0)+lang):'off'+lang;
    if(qp.dataset.sig!==sig){
      qp.dataset.sig=sig;qp.className=o?(o.el>(P.warnH||14)*60?'bad':'on'):'off';
      qp.replaceChildren(...(o
        ?[h('i',{class:'qd'}),h('b',{class:'qt'}),o.el>(P.warnH||14)*60?h('button',{class:'pri',textContent:s('qpFix'),onclick:()=>fgPrefill(o.d,o.i)}):h('button',{class:'out',textContent:s('qpOut'),onclick:()=>punch()})]
        :[h('button',{class:'pri',textContent:s('qpIn'),onclick:()=>punch()})]));
    }
    const q=qp.querySelector('.qt');
    if(q&&o){const sec2=o.s?Math.max(0,Math.floor((Date.now()-o.s)/1000)):Math.max(0,o.el*60);const H=Math.floor(sec2/3600),M=Math.floor(sec2%3600/60),S=sec2%60;q.textContent=H+':'+pad(M)+':'+pad(S);}
  }
  function mkQp(){qp=h('div',{id:'qp',hidden:true});document.body.append(qp);setInterval(safe(qpUpdate),1000);qpUpdate();}
  const go0=go;go=function(){const r=go0.apply(this,arguments);try{qpUpdate();}catch(e){}return r;};

  /* forgot-checkout: respect the "alert after N hours" setting */
  fgFindOpen=function(){
    const td=today(),y=addD(td,-1),r=[],lim=P.warnH||14;
    Object.keys(days).sort().forEach(d=>{(days[d]||[]).forEach(x=>{
      if(x.o!=null)return;if(r.some(z=>z.d===d&&z.i===x.i))return;
      let el=null;if(d===td)el=(nowMin()-x.i)/60;else if(d===y)el=(nowMin()+1440-x.i)/60;
      if(el==null||el>lim)r.push({d:d,i:x.i,el:el});
    });});
    return r;
  };

  /* ================= month forecast on the dashboard ================= */
  const mtd=(mk,dd)=>{let hr=0,ot=0;monthDates(mk).forEach(d=>{if(+d.slice(8)>dd)return;const tt=days[d]?total(d).t:0;if(!tt)return;hr+=tt;ot+=otOf(tt,d);});return {hr:hr,ot:ot};};
  const chg=(a,b)=>b>0?Math.round((a-b)/b*100):null;
  const sgn=p=>p==null?'':(p>0?'▲ +'+p+'%':(p<0?'▼ '+p+'%':'= 0%'));
  function fcCard(moneyOk){
    const td=today(),mk=td.slice(0,7),ds=monthDates(mk);
    let worked=0,otReg=0,hrsAll=0,hrsReg=0;
    ds.forEach(d=>{if(d>td||!days[d])return;const tt=total(d).t;if(!tt)return;hrsAll+=tt;if(!isOff(d)){worked++;otReg+=otOf(tt,d)/60;hrsReg+=tt;}});
    let rem=0;ds.forEach(d=>{if(d<td)return;if(d===td&&days[td]&&total(td).t>0)return;if(isOff(d)||leaves[d])return;rem++;});
    const card=h('div',{class:'fc'});
    if(!worked&&!hrsAll){card.append(h('b',{textContent:s('fcT')}),h('div',{class:'sub',textContent:s('fcNoData')}));return card;}
    const mp=monthPay(mk),avgOt=worked?otReg/worked:0,avgHrs=worked?hrsReg/worked/60:std;
    const curOt=mp.o1+mp.o2+mp.ex,projOt=curOt+rem*avgOt,projPay=mp.base+projOt*P.otRate+mp.adj;
    const kpi=(l,v,c)=>h('div',{class:'fk'},h('div',{class:'fl',textContent:l}),h('div',{class:'fv'+(c?' '+c:''),textContent:v}));
    card.append(h('b',{textContent:s('fcT')}),
      h('div',{class:'fks'},(moneyOk&&hasPay())?kpi(s('fcNow'),money(mp.total)):kpi(s('fcNow'),dur(hrsAll)),(moneyOk&&hasPay())?kpi(s('fcEnd'),money(projPay),'ok'):kpi(s('fcEnd'),dur(hrsAll+rem*avgHrs*60),'ok'),kpi(s('fcOt'),(Math.round(projOt*10)/10)+' '+t('h'),'ot')),
      h('div',{class:'sub',textContent:s('fcRem',{n:rem})}),
      worked?h('div',{class:'sub',textContent:s('fcAvg',{h:(Math.round(avgOt*10)/10)})}):'');
    if(P.target>0){
      const need=P.target*60-hrsAll;
      card.append(h('div',{class:'sub'+(need<=0?'':''),textContent:need<=0?s('fcDone'):(rem?s('fcNeed',{h:(Math.round(need/rem/6)/10)}):s('fcNoRem'))}));
    }
    const dd=+td.slice(8),pm=(()=>{const d=new Date(+mk.slice(0,4),+mk.slice(5,7)-2,1);return d.getFullYear()+'-'+pad(d.getMonth()+1);})();
    const a=mtd(mk,dd),b=mtd(pm,dd);
    if(b.hr>0){card.append(h('div',{class:'sub',style:'margin-top:6px'},h('b',{textContent:s('fcCmp')+': '}),document.createTextNode(s('fcHrs')+' '+sgn(chg(a.hr,b.hr))+(b.ot>0?' • '+s('fcOtl')+' '+sgn(chg(a.ot,b.ot)):''))));}
    card.append(h('div',{class:'sub',style:'margin-top:6px;opacity:.8',textContent:s('fcNote')}));
    return card;
  }
  const rd0=renderDash;
  renderDash=function(){rd0();try{
    const d=$('#dash'),tiles=d&&d.querySelector('.tiles');if(!tiles)return;
    const after=tiles.nextElementSibling;(after||tiles).after(fcCard());
  }catch(e){}};

  /* ================= bulk edit ================= */
  const BX={mode:'shift',from:today(),to:addD(today(),6),wd:[1,1,1,1,1,1,1],tpl:-1,i:540,o:1080,skipOff:true,skipLv:true,ex:'skip',srcW:'',weeks:1,wex:'skip',msg:'',busy:false};
  const weekStart=d=>{const dow=new Date(d+'T12:00:00').getDay();return addD(d,-((dow-ws+7)%7));};
  BX.srcW=addD(weekStart(today()),-7);
  const closedOf=d=>(days[d]||[]).filter(p=>p.o!=null).map(p=>({i:p.i,o:p.o}));
  function shiftPunches(){
    if(BX.tpl>=0&&tpl[BX.tpl])return tpl[BX.tpl].p.map(q=>({i:q.i,o:q.o}));
    return [{i:BX.i,o:BX.o<=BX.i?BX.o+1440:BX.o}];
  }
  function planShift(){
    const plan=[];let skip=0;if(!BX.from||!BX.to||BX.to<BX.from)return {plan:plan,skip:0};
    let d=BX.from,n=0;const sh=shiftPunches();
    while(d<=BX.to&&n++<400){
      const wd=new Date(d+'T12:00:00').getDay();
      if(!BX.wd[wd]){d=addD(d,1);continue;}
      if((BX.skipOff&&isOff(d))||(BX.skipLv&&leaves[d]&&!isOff(d))){skip++;d=addD(d,1);continue;}
      const cur=curOf(d);
      if(cur.length&&BX.ex==='skip'){skip++;d=addD(d,1);continue;}
      const np=BX.ex==='add'?cur.concat(sh.filter(q=>!cur.some(c=>c.i===q.i&&c.o===q.o))):sh;
      plan.push([d,np]);d=addD(d,1);
    }
    return {plan:plan,skip:skip};
  }
  const curOf=d=>(days[d]||[]).map(q=>q.s?{i:q.i,o:q.o,s:q.s}:{i:q.i,o:q.o});
  function planWeek(){
    const plan=[];let skip=0,srcN=0;const src=BX.srcW;if(!src)return {plan:plan,skip:0,empty:true};
    for(let off=0;off<7;off++)if(closedOf(addD(src,off)).length)srcN++;
    if(!srcN)return {plan:plan,skip:0,empty:true};
    for(let k=1;k<=BX.weeks;k++)for(let off=0;off<7;off++){
      const sp=closedOf(addD(src,off));if(!sp.length)continue;
      const td=addD(src,7*k+off);
      if((days[td]||[]).length&&BX.wex==='skip'){skip++;continue;}
      plan.push([td,sp]);
    }
    return {plan:plan,skip:skip,empty:false};
  }
  function planClear(){const plan=[];if(!BX.from||!BX.to||BX.to<BX.from)return {plan:plan,skip:0};let d=BX.from,n=0;while(d<=BX.to&&n++<400){if((days[d]||[]).length)plan.push([d,[]]);d=addD(d,1);}return {plan:plan,skip:0};}
  const planOf=()=>BX.mode==='shift'?planShift():(BX.mode==='week'?planWeek():planClear());
  async function applyPlan(){
    const pl=planOf();if(!pl.plan.length||BX.busy)return;BX.busy=true;BX.msg=s('working');renderBulk();
    for(const [d,p] of pl.plan){try{await save(d,p);}catch(e){}}
    BX.busy=false;BX.msg=(BX.mode==='clear'?s('clrDone',{n:pl.plan.length}):s('doneN',{n:pl.plan.length}));renderBulk();
  }
  function renderBulk(){
    const c=$('#bulkCard');if(!c)return;
    const seg=(m,l)=>h('button',{class:'bseg'+(BX.mode===m?' sel':''),textContent:l,onclick:()=>{BX.mode=m;BX.msg='';renderBulk();}});
    const dt=(l,k)=>h('div',{class:'fld'},h('label',{textContent:l}),h('input',{type:'date',value:BX[k],onchange:e=>{if(e.target.value){BX[k]=e.target.value;if(BX.to<BX.from&&k==='from')BX.to=BX.from;BX.msg='';renderBulk();}}}));
    const radio=(key,opts)=>h('div',{class:'row'},opts.map(([v,l])=>h('button',{class:'bseg'+(BX[key]===v?' sel':''),textContent:l,onclick:()=>{BX[key]=v;BX.msg='';renderBulk();}})));
    const body=[];
    if(BX.mode==='shift'){
      const names=[0,1,2,3,4,5,6].map(i=>new Date(2026,11,6+i).toLocaleDateString(t('loc2'),{weekday:'short'}));
      const sel=h('select',{onchange:e=>{BX.tpl=+e.target.value;renderBulk();}},h('option',{value:'-1',textContent:s('custom')}),tpl.map((x,i)=>h('option',{value:String(i),textContent:x.n+' ('+x.p.map(q=>hm(q.i)+'–'+hm(q.o)).join(SEPc())+')'})));sel.value=String(BX.tpl);
      body.push(h('div',{class:'grid2'},dt(s('from'),'from'),dt(s('to'),'to')),
        h('div',{class:'fld',style:'margin-top:10px'},h('label',{textContent:s('wdays')}),h('div',{class:'row'},names.map((n,i)=>h('button',{class:'bseg'+(BX.wd[i]?' sel':''),textContent:n,onclick:()=>{BX.wd[i]=BX.wd[i]?0:1;renderBulk();}})))),
        h('div',{class:'fld',style:'margin-top:10px'},h('label',{textContent:s('shiftSrc')}),sel),
        BX.tpl<0?h('div',{class:'row',style:'margin-top:8px'},h('b',{textContent:s('cIn')}),tp(BX.i,false,m=>{if(m!=null){BX.i=m;renderBulkPv();}}),h('b',{textContent:s('cOut')}),tp(BX.o,false,m=>{if(m!=null){BX.o=m;renderBulkPv();}})):'',
        !tpl.length&&BX.tpl<0?'':'',
        h('div',{class:'row',style:'margin-top:10px'},h('label',{class:'dx-chk'},h('input',{type:'checkbox',checked:BX.skipOff,onchange:e=>{BX.skipOff=e.target.checked;renderBulk();}}),h('span',{textContent:s('skipOff')})),h('label',{class:'dx-chk'},h('input',{type:'checkbox',checked:BX.skipLv,onchange:e=>{BX.skipLv=e.target.checked;renderBulk();}}),h('span',{textContent:s('skipLv')}))),
        h('div',{class:'fld',style:'margin-top:10px'},h('label',{textContent:s('exist')}),radio('ex',[['skip',s('exSkip')],['replace',s('exRep')],['add',s('exAdd')]])));
    }else if(BX.mode==='week'){
      body.push(h('div',{class:'grid2'},dt(s('srcW'),'srcW'),h('div',{class:'fld'},h('label',{textContent:s('weeks')}),h('input',{type:'number',min:1,max:8,value:BX.weeks,onchange:e=>{BX.weeks=Math.max(1,Math.min(8,+e.target.value||1));renderBulk();}}))),
        h('div',{class:'fld',style:'margin-top:10px'},h('label',{textContent:s('exist')}),radio('wex',[['skip',s('exSkip')],['replace',s('exRep')]])));
    }else{
      body.push(h('div',{class:'grid2'},dt(s('from'),'from'),dt(s('to'),'to')),h('div',{class:'sub',style:'margin-top:8px',textContent:s('clrN')}));
    }
    const pv=h('div',{id:'bulkPv',style:'margin-top:12px'});
    c.replaceChildren(h('h2',{textContent:s('bkT')}),h('div',{class:'sub',style:'margin-bottom:10px',textContent:s('bkSub')}),h('div',{class:'row',style:'margin-bottom:12px'},seg('shift',s('m1')),seg('week',s('m2')),seg('clear',s('m3'))),...body,pv);
    renderBulkPv();
  }
  function renderBulkPv(){
    const pv=$('#bulkPv');if(!pv)return;const pl=planOf();
    const items=[];
    if(BX.msg)items.push(h('div',{class:'dx-box is-ok',style:'margin-bottom:8px',textContent:BX.msg}));
    if(pl.empty)items.push(h('div',{class:'dx-warn',textContent:s('srcEmpty')}));
    else if(!pl.plan.length)items.push(h('div',{class:'sub',textContent:s('pvNone')}));
    else{
      const ds=pl.plan.map(x=>x[0]).sort();
      items.push(h('div',{},h('b',{textContent:s('pvN',{n:pl.plan.length})}),h('span',{class:'sub',textContent:'  '+ds[0]+' → '+ds[ds.length-1]})));
      if(pl.skip)items.push(h('div',{class:'sub',textContent:s('pvSkip',{n:pl.skip})}));
    }
    const b=h('button',{class:BX.mode==='clear'?'':'pri',textContent:BX.busy?s('working'):(BX.mode==='clear'?s('clrB'):s('applyB')),disabled:!pl.plan.length||BX.busy,style:'margin-top:10px',onclick:ev=>{const bt=ev.currentTarget;if(BX.mode==='clear')cf2(bt,applyPlan);else applyPlan();}});
    pv.replaceChildren(...items,b);
  }
  function mountBulk(){
    if($('#bulkCard'))return;const after=$('#editor');if(!after)return;
    const c=h('div',{class:'card',id:'bulkCard'});after.after(c);
    const sc=SECTIONS.find(x=>x.id==='day');if(sc&&sc.cards.indexOf('bulkCard')<0)sc.cards.push('bulkCard');
    renderBulk();
  }

  /* ================= undo log ================= */
  const UK='whundo';let ulog=[];try{ulog=JSON.parse(localStorage.getItem(UK)||'[]');}catch(e){ulog=[];}
  const saveLog=()=>{try{localStorage.setItem(UK,JSON.stringify(ulog.slice(0,20)));}catch(e){}};
  const idKind=id=>{
    if(!id||id==='settings'||id==='bkreg'||id==='roster'||id==='sp'||id==='coms'||id==='slips'||id==='oblig'||id==='zikr'||id==='plan'||id.indexOf('a-')===0)return null;
    if(id.indexOf('v-')===0)return 'tLv';if(id.indexOf('x-')===0)return 'tX';if(id.indexOf('j-')===0)return 'tJ';if(id.indexOf('p-')===0)return 'tP';
    if(id.indexOf('ci-')===0||id.indexOf('cf-')===0)return 'tC';if(id.indexOf('e-')===0)return 'tE';if(id.indexOf('m-')===0)return 'tM';if(id.indexOf('t-')===0)return 'tT';
    return 'tDay';
  };
  let rawDocFn=null,grp=null,gT=null,suppress=0;
  async function rec(id){
    if(suppress)return;
    const r=rawDocFn(id);let prev=null;
    try{const g=await r.get();prev=g.exists?clone(g.data()):null;}catch(e){}
    if(!grp)grp={t:Date.now(),ops:[]};
    if(!grp.ops.some(o=>o.id===id))grp.ops.push({id:id,prev:prev});
    clearTimeout(gT);gT=setTimeout(closeGrp,900);
  }
  async function closeGrp(){
    const g=grp;grp=null;if(!g||!g.ops.length)return;
    let label='',big=g.ops.length>300;
    if(g.ops.length===1){
      const o=g.ops[0];let now=false;try{now=(await rawDocFn(o.id).get()).exists;}catch(e){}
      const act=o.prev==null?'aAdd':(now?'aEdit':'aDel'),k=idKind(o.id);
      label=s(act)+' '+s(k)+(k==='tDay'?' '+o.id.replace(/^d-/,''):'');
      if(act==='aAdd'&&window.WHok)try{WHok();}catch(e){}
    }else label=s('nChg',{n:g.ops.length});
    ulog.unshift({t:g.t,label:label,n:g.ops.length,big:big,ops:big?[]:g.ops});
    ulog=ulog.slice(0,20);saveLog();toast(label,0);renderData();
  }
  async function undo(i){
    const e=ulog[i];if(!e||e.big)return;
    suppress++;
    try{for(const o of e.ops.slice().reverse()){const r=rawDocFn(o.id);if(o.prev)await r.set(o.prev);else await r.delete();}}catch(er){}
    finally{suppress--;}
    ulog.splice(i,1);saveLog();toast(s('undone'),1);renderData();
  }
  function hook(){
    try{
      if(typeof col==='undefined'||!col||col.__wh)return;
      rawDocFn=col.doc.bind(col);
      col.doc=id=>{const r=rawDocFn(id);if(!idKind(id))return r;return {get:r.get,set:async d=>{await rec(id);return r.set(d);},delete:async()=>{await rec(id);return r.delete();}};};
      col.__wh=1;
    }catch(e){}
  }
  let tEl=null,tT=null;
  function toast(msg,undoable,act){
    if(!tEl){tEl=h('div',{id:'xToast',hidden:true});document.body.append(tEl);}
    const e=ulog[0];
    tEl.replaceChildren(h('span',{textContent:msg}),act?h('button',{textContent:act.l,onclick:()=>{tEl.hidden=true;act.f();}}):((!undoable&&e&&!e.big)?h('button',{textContent:s('undoB'),onclick:()=>{tEl.hidden=true;undo(0);}}):''));
    tEl.hidden=false;tEl.classList.remove('in');void tEl.offsetWidth;tEl.classList.add('in');
    clearTimeout(tT);tT=setTimeout(()=>{tEl.hidden=true;},act?20000:7000);
  }

  /* ================= cloud snapshots ================= */
  let snapBusy=false,snapMsg='';
  const regGet=async()=>{try{const g=await col.doc('bkreg').get();return g.exists?(g.data().list||[]):[];}catch(e){return [];}};
  async function makeSnap(why){
    if(snapBusy)return null;
    if(typeof col==='undefined'||!col){snapMsg=s('snNoCloud');renderData();return null;}
    if(!hasD()){snapMsg=s('snNoData');renderData();return null;}
    snapBusy=true;snapMsg=s('snBusy');renderData();
    try{
      const str=bkData(),blob=new Blob([str],{type:'application/json'}),a=await claude.use('assets'),up=await a.upload(blob);
      const list=await regGet();list.unshift({id:up.id,at:Date.now(),size:blob.size,days:Object.keys(days).length,why:why});
      const drop=list.splice(8);for(const d of drop){try{await a.delete(d.id);}catch(e){}}
      await col.doc('bkreg').set({list:list});
      snapMsg=why==='auto'?s('snAutoOk'):s('snOk');
      try{localStorage.setItem('whlastbk',String(Date.now()));}catch(e){}
      return up.id;
    }catch(e){snapMsg=s('snNoCloud');return null;}
    finally{snapBusy=false;renderData();}
  }
  async function autoSnap(){
    try{
      if(snapBusy||typeof col==='undefined'||!col||!hasD()||!loggedIn())return;
      const list=await regGet(),last=list[0];
      if(!last||Date.now()-last.at>7*864e5){const id=await makeSnap('auto');if(id)toast(s('snAutoOk'),1);}
    }catch(e){}
  }
  function idbBlob(id){
    return new Promise(res=>{
      try{
        const rq=indexedDB.open('whapp');rq.onerror=()=>res(null);
        rq.onsuccess=()=>{try{const db=rq.result;if(!db.objectStoreNames.contains('blobs')){res(null);return;}
          const g=db.transaction('blobs').objectStore('blobs').get(id);g.onsuccess=()=>res(g.result&&g.result.blob?g.result.blob:null);g.onerror=()=>res(null);}catch(e){res(null);}};
      }catch(e){res(null);}
    });
  }
  async function blobOf(id){let b=await idbBlob(id);if(b)return b;try{const r=await fetch('/_blob/'+id);if(r.ok)return await r.blob();}catch(e){}return null;}
  function idbBlobText(id){
    return new Promise(res=>{
      try{
        const rq=indexedDB.open('whapp');
        rq.onerror=()=>res(null);
        rq.onsuccess=()=>{try{
          const db=rq.result;if(!db.objectStoreNames.contains('blobs')){res(null);return;}
          const g=db.transaction('blobs').objectStore('blobs').get(id);
          g.onsuccess=()=>{const o=g.result;if(!o||!o.blob){res(null);return;}const fr=new FileReader();fr.onload=()=>res(String(fr.result));fr.onerror=()=>res(null);fr.readAsText(o.blob);};
          g.onerror=()=>res(null);
        }catch(e){res(null);}};
      }catch(e){res(null);}
    });
  }
  async function restoreSnap(e){
    try{
      let txt=null;
      try{const r=await fetch('/_blob/'+e.id);if(r.ok)txt=await r.text();}catch(_){}
      if(txt==null)txt=await idbBlobText(e.id);
      if(txt==null)throw new Error('x');
      JSON.parse(txt);
      const f=new File([txt],'snapshot-'+new Date(e.at).toISOString().slice(0,10)+'.json',{type:'application/json'});
      if(window.WHS){WHS.showTab('data');WHS.handleFile(f);setTimeout(()=>{const x=$('#dxImp');if(x)x.scrollIntoView({behavior:'smooth',block:'start'});},200);}
    }catch(er){snapMsg=s('snMiss');renderData();}
  }
  async function delSnap(e){
    try{const list=(await regGet()).filter(x=>x.id!==e.id);await col.doc('bkreg').set({list:list});try{const a=await claude.use('assets');await a.delete(e.id);}catch(_){}}catch(er){}
    renderData();
  }


  /* ================= Google Drive backup ================= */
  const GF='Mohamed System Backups',GS='https://www.googleapis.com/auth/drive.file';
  let gTok=null,gExp=0,gMsg='',gBusy=false;
  const gLast=()=>{try{return JSON.parse(localStorage.getItem('whgdrive')||'null');}catch(e){return null;}};
  const gLoad=()=>new Promise((res,rej)=>{
    if(window.google&&google.accounts&&google.accounts.oauth2)return res();
    const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.onload=()=>res();sc.onerror=()=>rej(new Error('load'));document.head.append(sc);
  });
  async function gToken(interactive){
    if(gTok&&Date.now()<gExp-60000)return gTok;
    await gLoad();
    return new Promise((res,rej)=>{
      const tc=google.accounts.oauth2.initTokenClient({client_id:P.gClient,scope:GS,prompt:interactive?'':'none',
        callback:r=>{if(r&&r.access_token){gTok=r.access_token;gExp=Date.now()+(r.expires_in||3600)*1000;res(gTok);}else rej(new Error((r&&r.error)||'auth'));},
        error_callback:e=>rej(new Error((e&&e.type)||'auth'))});
      tc.requestAccessToken();
    });
  }
  async function gApi(url,opt,tok){
    const r=await fetch(url,Object.assign({},opt,{headers:Object.assign({Authorization:'Bearer '+tok},(opt&&opt.headers)||{})}));
    if(!r.ok)throw new Error('http '+r.status);
    return r.status===204?null:r.json();
  }
  async function gFolder(tok){
    const q=encodeURIComponent("name='"+GF+"' and mimeType='application/vnd.google-apps.folder' and trashed=false");
    const l=await gApi('https://www.googleapis.com/drive/v3/files?q='+q+'&fields=files(id)&spaces=drive',{},tok);
    if(l.files&&l.files.length)return l.files[0].id;
    const c=await gApi('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:GF,mimeType:'application/vnd.google-apps.folder'})},tok);
    return c.id;
  }
  async function driveRoster(tok,folder){
    let done={};try{done=JSON.parse(localStorage.getItem('whgrost')||'{}');}catch(e){}
    const todo=(RS.weeks||[]).filter(w=>!done[w.img]);if(!todo.length)return;
    const q=encodeURIComponent("name='Weekly Schedules' and '"+folder+"' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false");
    const l=await gApi('https://www.googleapis.com/drive/v3/files?q='+q+'&fields=files(id)',{},tok);
    const sub=(l.files&&l.files.length)?l.files[0].id:(await gApi('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Weekly Schedules',mimeType:'application/vnd.google-apps.folder',parents:[folder]})},tok)).id;
    for(const w of todo){
      const blob=await blobOf(w.img);if(!blob)continue;
      const bd='whi'+Math.random().toString(36).slice(2);
      const body=new Blob(['--'+bd+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name:'schedule-'+w.ws+'.jpg',parents:[sub]})+'\r\n--'+bd+'\r\nContent-Type: image/jpeg\r\n\r\n',blob,'\r\n--'+bd+'--']);
      await gApi('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:body},tok);
      done[w.img]=1;try{localStorage.setItem('whgrost',JSON.stringify(done));}catch(e){}
    }
  }
  async function driveUpload(interactive){
    if(gBusy||!P.gClient)return false;
    if(!hasD()){gMsg=s('snNoData');renderData();return false;}
    gBusy=true;gMsg=s('drBusy');renderData();
    try{
      const tok=await gToken(interactive),folder=await gFolder(tok);
      const d=new Date(),nm='mohamed-system-backup-'+ymd(d)+'-'+pad(d.getHours())+pad(d.getMinutes())+'.json';
      const bd='whb'+Math.random().toString(36).slice(2);
      const body='--'+bd+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name:nm,parents:[folder]})+'\r\n--'+bd+'\r\nContent-Type: application/json\r\n\r\n'+bkData()+'\r\n--'+bd+'--';
      const up=await gApi('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:body},tok);
      try{
        const q=encodeURIComponent("'"+folder+"' in parents and trashed=false"),l=await gApi('https://www.googleapis.com/drive/v3/files?q='+q+'&orderBy=createdTime desc&pageSize=100&fields=files(id)',{},tok);
        for(const x of (l.files||[]).slice(12)){try{await gApi('https://www.googleapis.com/drive/v3/files/'+x.id,{method:'DELETE'},tok);}catch(e){}}
      }catch(e){}
      try{await driveRoster(tok,folder);}catch(e){}
      try{localStorage.setItem('whgdrive',JSON.stringify({at:Date.now(),name:up.name}));}catch(e){}
      gMsg=s('drOk');return true;
    }catch(e){
      const m=String(e&&e.message||'');gMsg=m.indexOf('popup')>=0?s('drPop'):s('drFail');
      if(!interactive)gMsg='';return false;
    }finally{gBusy=false;renderData();}
  }
  async function driveAuto(){
    try{
      if(!P.gClient||gBusy||!hasD()||!loggedIn())return;
      const l=gLast(),ev=(P.gEvery==null?1:P.gEvery);if(l&&Date.now()-l.at<ev*864e5-3*36e5)return;
      const ok=await driveUpload(false);
      if(ok)toast(s('drOk'),1);else toast(s('drNeed'),1,{l:s('drGo'),f:()=>driveUpload(true)});
    }catch(e){}
  }
  function renderDrive(){
    const b=$('#driveBox');if(!b)return;
    const inp=h('input',{type:'text',value:P.gClient||'',placeholder:'xxxxxxxx.apps.googleusercontent.com',style:'width:100%;direction:ltr'});
    const msg=h('div',{class:'sub',style:'margin-top:8px',textContent:gMsg});
    const l=gLast();
    const steps=lang==='ar'
      ?['افتح console.cloud.google.com وسجّل بنفس إيميل الجيميل بتاعك، واعمل مشروع جديد (اسمه أي حاجة).','من القايمة: APIs & Services ← Library، دوّر على Google Drive API واضغط Enable.','APIs & Services ← OAuth consent screen: النوع External، اكتب اسم التطبيق وإيميلك، وكمّل. في Test users ضيف إيميلك.','APIs & Services ← Credentials ← Create credentials ← OAuth client ID، النوع Web application.','في Authorized JavaScript origins ضيف العنوان اللي فوق بالظبط، واضغط Create.','انسخ الـClient ID (بينتهي بـ googleusercontent.com) والصقه هنا واضغط حفظ.']
      :['Open console.cloud.google.com with your Gmail account and create a new project.','APIs & Services → Library: find Google Drive API and press Enable.','APIs & Services → OAuth consent screen: type External, add an app name and your email, continue. Under Test users add your email.','APIs & Services → Credentials → Create credentials → OAuth client ID, type Web application.','Under Authorized JavaScript origins add the address above exactly, then Create.','Copy the Client ID (ends with googleusercontent.com), paste it here and press Save.'];
    b.replaceChildren(
      h('h3',{class:'dx-h',style:'margin-top:26px',textContent:s('drT')}),
      h('div',{class:'sub',style:'margin:-4px 0 12px',textContent:s('drSub')}),
      h('div',{class:'fld'},h('label',{textContent:s('drCid')}),inp),
      h('div',{class:'row',style:'margin-top:8px'},
        h('button',{textContent:s('drSave'),onclick:()=>{P.gClient=inp.value.trim();saveSettings();gMsg=s('drSaved');gTok=null;renderDrive();}}),
        P.gClient?h('button',{class:'pri',disabled:gBusy,textContent:s('drNow'),onclick:()=>driveUpload(true)}):'',
        P.gClient?h('button',{textContent:s('drDis'),onclick:()=>{P.gClient='';saveSettings();gTok=null;try{localStorage.removeItem('whgdrive');}catch(e){}gMsg='';renderDrive();}}):''),
      P.gClient?(()=>{const se=h('select',{onchange:e=>{P.gEvery=+e.target.value;saveSettings();}},h('option',{value:'1',textContent:s('drD')}),h('option',{value:'7',textContent:s('drW')}));se.value=String(P.gEvery==null?1:P.gEvery);return h('div',{class:'row',style:'margin-top:8px'},h('span',{textContent:s('drEvery')+':'}),se);})():'',
      msg,
      P.gClient?h('div',{class:'sub',style:'margin-top:6px',textContent:s('drLast')+': '+(l?new Date(l.at).toLocaleString(t('loc2'),{dateStyle:'medium',timeStyle:'short'}):s('drNever'))+' — '+s('drAuto')}):'',
      h('details',{style:'margin-top:10px'},h('summary',{textContent:s('drSteps'),style:'cursor:pointer;font-weight:700'}),
        h('div',{class:'sub',style:'margin:8px 0'},h('b',{textContent:s('drOrigin')+': '}),h('code',{textContent:location.origin,style:'direction:ltr;display:inline-block'})),
        h('ol',{style:'margin:0;padding-inline-start:20px;line-height:1.9'},steps.map(x=>h('li',{textContent:x})))));
  }

  /* ================= Data tab sections (snapshots + undo list) ================= */
  let snapList=[];
  async function renderData(){
    const sb=$('#snapBox'),ub=$('#undoBox');
    try{renderDrive();}catch(e){}
    if(sb){
      try{snapList=await regGet();}catch(e){snapList=[];}
      sb.replaceChildren(h('h3',{class:'dx-h',style:'margin-top:26px',textContent:s('snT')}),h('div',{class:'sub',style:'margin:-4px 0 12px',textContent:s('snSub')}),
        h('div',{class:'row'},h('button',{class:'pri',disabled:snapBusy,textContent:s('snNow'),onclick:()=>makeSnap('manual')})),
        snapMsg?h('div',{class:'sub',style:'margin-top:8px',textContent:snapMsg}):'',
        snapList.length?h('div',{class:'dx-list'},snapList.map(e=>h('div',{class:'dx-li'},
          h('div',{class:'dx-lt'},h('b',{textContent:new Date(e.at).toLocaleString(t('loc2'),{dateStyle:'medium',timeStyle:'short'})}),h('span',{class:'sub',textContent:' '+(e.why==='auto'?s('snAuto'):s('snMan'))+' • '+e.days+' '+s('snDays')+' • '+kb(e.size||0)})),
          h('div',{class:'row'},h('button',{textContent:s('snRest'),onclick:()=>restoreSnap(e)}),h('button',{textContent:s('snDel'),onclick:ev=>cf2(ev.currentTarget,()=>delSnap(e))}))))):h('div',{class:'sub',style:'margin-top:8px',textContent:s('snNone')}));
    }
    if(ub){
      ub.replaceChildren(h('h3',{class:'dx-h',style:'margin-top:26px',textContent:s('undoT')}),h('div',{class:'sub',style:'margin:-4px 0 12px',textContent:s('undoSub')}),
        ulog.length?h('div',{class:'dx-list'},ulog.map((e,i)=>h('div',{class:'dx-li'},
          h('div',{class:'dx-lt'},h('b',{textContent:e.label}),h('span',{class:'sub',textContent:'  '+new Date(e.t).toLocaleString(t('loc2'),{dateStyle:'short',timeStyle:'short'})})),
          e.big?h('span',{class:'sub',textContent:s('big')}):h('button',{textContent:s('undoB'),onclick:()=>undo(i)})))):h('div',{class:'sub',textContent:s('undoNone')}));
    }
  }
  window.WHX={renderData:renderData,makeSnap:makeSnap,rs:()=>RS,bar:()=>renderRsBar()};

  /* ================= lock when leaving the app ================= */
  let hidAt=0;
  document.addEventListener('visibilitychange',safe(()=>{
    if(document.hidden){hidAt=Date.now();return;}
    if(P.lockHide&&pinHash&&unlocked&&hidAt&&Date.now()-hidAt>8000)lockNow();
    setTimeout(autoSnap,4000);setTimeout(driveAuto,6000);
  }));
  const rs0=renderSec;
  renderSec=function(){rs0();try{
    const b=$('#secBox');if(!b||!pinHash)return;
    b.append(h('div',{class:'row',style:'margin-top:10px'},h('span',{textContent:s('lockHide')}),h('input',{type:'checkbox',checked:!!P.lockHide,onchange:e=>{P.lockHide=e.target.checked;saveSettings();}})));
  }catch(e){}};

  /* ================= print / PDF ================= */
  function printHtml(html,fallbackName){
    try{
      const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';document.body.append(f);
      const d=f.contentWindow.document;d.open();d.write(html);d.close();
      setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print();}catch(e){saveFile(fallbackName,html);}setTimeout(()=>f.remove(),90000);},500);
    }catch(e){saveFile(fallbackName,html);}
  }
  const rr0=renderReport;
  renderReport=function(){rr0();try{
    const rows=$$('#report .row.noprint'),r=rows[1]||rows[rows.length-1];if(!r)return;
    r.append(h('button',{textContent:s('pdfB'),onclick:()=>{const d=repData();printHtml(raw(()=>repFile(d)),'report-'+safeL(d.label)+'.html');}}));
    const tip=$('#report .sub.noprint');if(tip)tip.textContent=s('pdfTip');
  }catch(e){}};

  /* ================= yearly report: summary + comparison chart + table ================= */
  let yrMet='ot';
  function yearData(rows){
    const by={};rows.forEach(r=>{by[r.m]=r;});
    return Array.from({length:12},(_,i)=>{const m=yrYear+'-'+pad(i+1),r=by[m];return {m:m,n:i+1,h:r?r.h:0,ot:r?r.ot:0,pay:r?r.pay:0,exp:r?r.exp:0,net:r?r.net:0,has:!!r};});
  }
  renderYr=function(){
    const c=$('#yrCard');if(!c)return;
    const rows=yrRows(yrYear),prev=h('div',{class:'prev'});
    prev.innerHTML='<style>'+REPCSS+'</style>'+(rows.length?yrHTML(yrYear,rows):'<div class="mut">'+esc(t('yrNone'))+'</div>');
    const head=h('div',{class:'row'},h('button',{textContent:'◀',onclick:()=>{yrYear--;renderYr();}}),h('b',{textContent:String(yrYear)}),h('button',{textContent:'▶',onclick:()=>{yrYear++;renderYr();}}),
      h('button',{class:'pri',textContent:t('yrExport'),onclick:()=>saveFile('yearly-'+yrYear+'.html',raw(()=>wrapDoc(t('yrT')+' '+yrYear,yrHTML(yrYear,yrRows(yrYear)))))}),
      h('button',{textContent:s('pdfB'),onclick:()=>printHtml(raw(()=>wrapDoc(t('yrT')+' '+yrYear,yrHTML(yrYear,yrRows(yrYear)))),'yearly-'+yrYear+'.html')}));
    if(!rows.length){c.replaceChildren(h('h2',{textContent:t('yrT')}),head,h('div',{class:'sub',style:'margin-top:10px',textContent:s('noMonths')}),h('div',{class:'wrap',style:'margin-top:10px'},prev));return;}
    const data=yearData(rows),T0=rows.reduce((a,r)=>({h:a.h+r.h,ot:a.ot+r.ot,pay:a.pay+r.pay,exp:a.exp+r.exp,net:a.net+r.net}),{h:0,ot:0,pay:0,exp:0,net:0});
    const best=(k)=>data.filter(x=>x.has).reduce((a,b)=>(b[k]>(a?a[k]:-1)?b:a),null);
    const bo=best('ot'),bp=best('pay'),nm=rows.length;
    const lv={};Object.keys(leaves).filter(d=>d.slice(0,4)===String(yrYear)).forEach(d=>{const k=leaves[d].type;lv[k]=(lv[k]||0)+1;});
    const lvN=Object.values(lv).reduce((a,b)=>a+b,0);
    const mname=m=>new Date(+m.slice(0,4),+m.slice(5)-1,1).toLocaleDateString(t('loc2'),{month:'long'});
    const kpi=(l,v,sub)=>h('div',{class:'fk'},h('div',{class:'fl',textContent:l}),h('div',{class:'fv',textContent:v}),sub?h('div',{class:'fl',textContent:sub}):'');
    const sum=h('div',{class:'fks yr'},
      bo&&bo.ot>0?kpi(s('yrBestOt'),mname(bo.m),(Math.round(bo.ot*10)/10)+' '+t('h')):'',
      hasPay()&&bp&&bp.pay>0?kpi(s('yrBestPay'),mname(bp.m),money(bp.pay)):'',
      kpi(s('yrAvgOt'),(Math.round(T0.ot/nm*10)/10)+' '+t('h')),
      kpi(s('yrLv'),String(lvN),Object.keys(lv).map(k=>t(LK[k])+' '+lv[k]).join(' • ')),
      kpi(s('yrExp'),money(T0.exp)),
      hasPay()?kpi(s('yrNet'),money(T0.net),T0.pay>0?s('yrSave')+': '+Math.round(T0.net/T0.pay*100)+'%':''):'');
    const mets={h:['mH',x=>x.h,v=>Math.round(v)+''],ot:['mO',x=>x.ot,v=>(Math.round(v*10)/10)+''],pay:['mP',x=>x.pay,v=>Math.round(v)+''],exp:['mE',x=>x.exp,v=>Math.round(v)+''],net:['mN',x=>x.net,v=>Math.round(v)+'']};
    const sel=Object.keys(mets).filter(k=>hasPay()||(k!=='pay'&&k!=='net'));
    if(sel.indexOf(yrMet)<0)yrMet='ot';
    const g=mets[yrMet][1],fmt=mets[yrMet][2],vals=data.map(g),mx=Math.max(1e-9,...vals.map(Math.abs));
    const bars=h('div',{class:'xbars'},data.map((x,i)=>{const v=vals[i],hgt=Math.round(Math.abs(v)/mx*120);return h('div',{class:'xb'+(x.has?'':' none')+(x.m===today().slice(0,7)?' now':''),title:mname(x.m)+': '+fmt(v)},h('div',{class:'xv',textContent:x.has&&v?fmt(v):''}),h('div',{class:'xbox'},h('i',{class:v<0?'neg':'',style:'height:'+hgt+'px'})),h('div',{class:'xl',textContent:String(x.n)}));}));
    const act=data.filter(x=>x.has);let delta='';
    if(act.length>=2){const a=act[act.length-1],b=act[act.length-2],p=chg(g(a),g(b));if(p!=null)delta=s('yrUp',{m:mname(a.m),a:sgn(p).split(' ')[0],p:Math.abs(p)});}
    c.replaceChildren(h('h2',{textContent:t('yrT')}),head,
      h('h3',{class:'dx-h',style:'margin-top:18px',textContent:s('yrSum')}),sum,
      h('h3',{class:'dx-h',style:'margin-top:22px',textContent:s('yrCmp')}),
      h('div',{class:'row'},sel.map(k=>h('button',{class:'bseg'+(yrMet===k?' sel':''),textContent:s(mets[k][0]),onclick:()=>{yrMet=k;renderYr();}}))),
      bars,delta?h('div',{class:'sub',style:'margin-top:6px',textContent:delta}):'',
      h('div',{class:'wrap',style:'margin-top:16px'},prev));
  };


  /* ================= phone menu button ================= */
  function mkNavBtn(){
    const pg=$('#pg');if(!pg||$('#navBtn'))return;
    const b=h('button',{id:'navBtn',type:'button','aria-label':lang==='ar'?'القائمة':'Menu',title:lang==='ar'?'القائمة':'Menu',onclick:()=>document.body.classList.toggle('navopen')});
    b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    pg.insertBefore(b,pg.firstChild);
    document.body.append(h('div',{id:'navBk',onclick:()=>document.body.classList.remove('navopen')}));
    document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#rnav .ri'))setTimeout(()=>document.body.classList.remove('navopen'),60);},true);
  }


  /* ================= privacy: money hidden by default ================= */
  const homeFc=fcCard;
  progressBox=function(mt,mk){
    const els=[];
    if(P.target>0){const r=mt/(P.target*60);els.push(h('div',{class:'sum'},h('span',{textContent:t('tgtP')+': '+dur(mt)+' '+t('of')+' '+P.target+' '+t('h')}),h('b',{textContent:Math.round(r*100)+'%'})),h('div',{class:'pbar'},h('i',{style:'width:'+Math.min(100,r*100)+'%'})),h('div',{class:'sub',textContent:t('tgtLeft')+': '+dur(Math.max(0,P.target*60-mt))}));}
    return h('div',{style:'margin-bottom:12px'},els);
  };
  const rSal0=renderSal;
  renderSal=function(){rSal0();try{const c=$('#salCard');if(c){const o=$('#fcSal');if(o)o.remove();const x=fcCard(true);x.id='fcSal';c.append(x);}}catch(e){}};
  function mNote(){
    try{
      let n=$('#mNote');const side=$('#side');
      const on=priv&&grpOf(sec).id==='me';
      if(!on){if(n)n.remove();return;}
      if(!n){n=h('div',{id:'mNote',class:'mnotice'});}
      n.replaceChildren(h('span',{textContent:'🔒 '+s('mnHidden')}),h('button',{textContent:s('mnShow'),onclick:()=>setPriv(false)}));
      const anchor=side&&side.offsetParent!==null?side:$('#content');
      if(anchor&&n.previousElementSibling!==anchor)anchor.after(n);
    }catch(e){}
  }
  const rn0=renderNav;renderNav=function(){rn0.apply(this,arguments);mNote();};
  const sp0=setPriv;setPriv=function(v){sp0(v);mNote();};

  /* ================= idle cover (works with or without a PIN) ================= */
  let myAct=Date.now();
  ['pointerdown','keydown','touchstart','wheel','mousemove'].forEach(ev=>document.addEventListener(ev,()=>{myAct=Date.now();},{passive:true,capture:true}));
  function showCover(){
    if($('#idleCv'))return;
    const c=h('div',{id:'idleCv',onclick:()=>{c.remove();myAct=Date.now();}},h('div',{style:'font-size:44px',textContent:'🔒'}),h('b',{textContent:s('idleT')}),h('div',{class:'sub',textContent:s('idleS')}));
    document.body.append(c);
  }
  setInterval(safe(()=>{
    const m=P.lockMin==null?5:P.lockMin;
    if(m<=0||!loggedIn()||$('#idleCv'))return;
    if(Date.now()-myAct>m*60000){
      if(!priv)setPriv(true);
      if(pinHash){if(unlocked)lockNow();}else showCover();
    }
  }),10000);

  /* ================= work schedule (roster) ================= */
  let RS={weeks:[],plan:{}},rsNotes=[],rsSel=null,rsDraft=null,rsMsg='',rsFile=null,rsBusyF=false,rsWsPick=null;
  const urlCache={};
  let rsSeen=false; // the account's own schedule has been read on this page load
  async function rsLoad(){try{if(typeof col==='undefined'||!col)return false;const g=await col.doc('roster').get();if(syncAt>0)rsSeen=true;if(!g.exists)return false;const d=g.data()||{},n={weeks:(d.weeks||[]).map(w=>{const k=satOf(w.ws);return k===w.ws?w:Object.assign({},w,{ws:k,nz:w.nz||w.ws});}),plan:d.plan||{}};if(JSON.stringify(n)===JSON.stringify(RS))return false;RS=JSON.parse(JSON.stringify(n));return true;}catch(e){return false;}}
  async function rsSave(){
    // never write over a schedule that was not read yet: add this page's changes to what is stored
    if(!rsSeen)try{const g=await col.doc('roster').get();if(g.exists){const d=g.data()||{};RS.plan=Object.assign({},JSON.parse(JSON.stringify(d.plan||{})),RS.plan);
      (d.weeks||[]).forEach(w=>{if(!RS.weeks.some(x=>x.ws===w.ws))RS.weeks.push(JSON.parse(JSON.stringify(w)));});}}catch(e){}
    try{await col.doc('roster').set(RS);}catch(e){}try{rsSpread();}catch(e){}}
  const wsOf=d=>weekStart(d);
  // the work system's week starts on Saturday: a photo that shows only a part of the week is still kept under that week
  const satOf=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return d;return addD(d,-((new Date(d+'T12:00:00').getDay()+1)%7));};
  const planOf2=d=>RS.plan[d]||null;
  const hasRoster=k=>RS.weeks.some(w=>w.ws===k)||Array.from({length:7},(_,i)=>addD(k,i)).some(d=>RS.plan[d]);
  function shrink(file){return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{const k=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(url);b?res(b):rej(new Error('blob'));},'image/jpeg',.85);};
    im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('img'));};im.src=url;});}
  async function imgUrl(id){if(urlCache[id])return urlCache[id];const b=await blobOf(id);if(!b)return null;urlCache[id]=URL.createObjectURL(b);return urlCache[id];}

  /* ---- reading the photo (OCR in the browser) ---- */
  function loadTess(){return new Promise((res,rej)=>{
    if(window.Tesseract)return res(window.Tesseract);
    const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
    sc.onload=()=>window.Tesseract?res(window.Tesseract):rej(new Error('tess'));sc.onerror=()=>rej(new Error('tess-load'));document.head.append(sc);});}
  function prepCanvas(file){return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{
      let k=1;if(im.width<2400)k=Math.min(2.5,2400/im.width);else if(im.width>3200)k=3200/im.width;
      const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
      const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);
      const d=x.getImageData(0,0,c.width,c.height),px=d.data;let sum=0,n=0;
      for(let i=0;i<px.length;i+=16){sum+=0.3*px[i]+0.59*px[i+1]+0.11*px[i+2];n++;}
      const inv=(sum/n)<115;
      for(let i=0;i<px.length;i+=4){let g=0.3*px[i]+0.59*px[i+1]+0.11*px[i+2];if(inv)g=255-g;px[i]=px[i+1]=px[i+2]=g;}
      x.putImageData(d,0,0);URL.revokeObjectURL(url);res(c);};
    im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('img'));};im.src=url;});}
  async function ocrWords(file){
    const T=await loadTess(),cv=await prepCanvas(file),w=await T.createWorker('eng');
    try{
      await w.setParameters({tessedit_pageseg_mode:'11'});
      const r=await w.recognize(cv),d=r.data;let ws=d.words;
      if(!ws&&d.blocks){ws=[];d.blocks.forEach(b=>b.paragraphs.forEach(p=>p.lines.forEach(l=>l.words.forEach(x=>ws.push(x)))));}
      return (ws||[]).map(x=>({text:x.text,x0:x.bbox.x0,y0:x.bbox.y0,x1:x.bbox.x1,y1:x.bbox.y1,conf:x.confidence}));
    }finally{try{await w.terminate();}catch(e){}}
  }
  /* read some lines again in Arabic; boxes are in the same scale ocrWords returned */
  async function ocrLines(file,boxes,lg){
    const T=await loadTess(),cv=await prepCanvas(file),w=await T.createWorker(lg||'ara'),out=[];
    try{
      await w.setParameters({tessedit_pageseg_mode:'7'});
      for(const b of boxes){
        const x0=Math.max(0,b.x0-4),y0=Math.max(0,b.y0-7),sw=Math.min(cv.width,b.x1+16)-x0,sh=Math.min(cv.height,b.y1+8)-y0,k=2.4;
        const c=document.createElement('canvas');c.width=Math.round(sw*k)+40;c.height=Math.round(sh*k)+40;
        const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(cv,x0,y0,sw,sh,20,20,sw*k,sh*k);
        const id=g.getImageData(20,20,c.width-40,c.height-40),p=id.data;let lo=255,hi=0;
        for(let i=0;i<p.length;i+=4){if(p[i]<lo)lo=p[i];if(p[i]>hi)hi=p[i];}
        for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=(p[i]-lo)*255/Math.max(1,hi-lo);
        g.putImageData(id,20,20);
        const r=await w.recognize(c);
        out.push({text:String(r.data.text||'').replace(/[\u200e\u200f]/g,'').replace(/\s+/g,' ').replace(/[\s.٠]+$/,'').trim(),conf:r.data.confidence});
      }
    }finally{try{await w.terminate();}catch(e){}}
    return out;
  }
  /* bring back what is missing from the schedule (photos list, days) from the newest weekly snapshot that has it */
  async function rsRescue(){
    try{
      if(RS.weeks.length)return 0;
      for(const e of await regGet()){
        const b=await blobOf(e.id);if(!b)continue;let o=null;try{o=JSON.parse(await b.text());}catch(_){continue;}
        const r=o&&o.docs&&o.docs.roster;if(!r||!Array.isArray(r.weeks)||!r.weeks.length)continue;
        RS.weeks=r.weeks;Object.keys(r.plan||{}).forEach(d=>{if(!RS.plan[d])RS.plan[d]=r.plan[d];});
        await rsSave();return r.weeks.length;
      }
    }catch(e){}
    return 0;
  }
  const sig=p=>p?(p.off?'off':(p.p||[]).map(q=>q.i+'-'+q.o).join(',')):'';
  const fmtT=m=>hm(m)+(m>=1440?'⁺¹':'');
  const fmtP=p=>!p?'—':(p.off?s('rsOff'):(p.p&&p.p.length?p.p.map(q=>fmtT(q.i)+' → '+fmtT(q.o)).join(SEPc()):'—'));
  const minsOf=p=>p&&!p.off&&p.p?p.p.reduce((a,q)=>a+q.o-q.i,0):0;
  const hrsTxt=m=>Math.floor(m/60)+s('rsH')+(m%60?' '+(m%60)+s('rsM'):'');
  /* apply days to the plan: keeps the old version of any changed day and marks it */
  function applyDays(list,opt){
    const ch=[];
    list.forEach(d=>{
      const nv={off:d.off?1:0,p:d.off?[]:(d.p||[]).map(q=>({i:q.i,o:q.o}))};
      if(!nv.off&&!nv.p.length)return;
      const old=RS.plan[d.date];
      if(old&&sig(old)!==sig(nv)){
        const hist=(old.hist||[]);hist.unshift({off:old.off?1:0,p:old.p||[],at:Date.now()});
        RS.plan[d.date]={off:nv.off,p:nv.p,hist:hist.slice(0,5),chg:Date.now()};if(old.k&&!nv.off)RS.plan[d.date].k=old.k;
        ch.push({date:d.date,was:{off:old.off,p:old.p},now:nv});
      }else if(!old)RS.plan[d.date]={off:nv.off,p:nv.p};
    });
    return ch;
  }
  /* a photo never shows the part of its last day that runs after midnight (it is at the top of the next week's photo):
     keep that part when it was already read from there */
  function withCarry(list){
    return list.map((d,i)=>{const pl=RS.plan[d.date];if(i<list.length-1||d.off||!d.p.length||new Date(d.date+'T12:00:00').getDay()!==5||!pl||pl.off)return d;
      const p=d.p.map(q=>({i:q.i,o:q.o})),l=p[p.length-1];
      (pl.p||[]).forEach(q=>{if(q.i>=1440&&q.i>l.o)p.push({i:q.i,o:q.o});else if(l.o===1440&&q.i<1440&&q.o>1440)l.o=q.o;});
      return Object.assign({},d,{p:p});});
  }
  async function rsRun(file,again){
    if(rsBusyF)return;if(!file){rsMsg=s('rsNoImg');renderRost();return;}
    rsBusyF=true;rsMsg=s('rsBusy');renderRost();
    // a photo already saved for this week: read it again without storing it twice
    const had=again&&RS.weeks.find(w=>w.ws===again&&w.img);if(had){await rsRead(had,file,null);return;}
    let up=null,blob=null;
    try{blob=await shrink(file);}catch(e){blob=file;}
    try{
      const a=await claude.use('assets');if(!a)throw new Error('no storage');up=await a.upload(blob);
    }catch(e){rsMsg=s('rsBad')+' ('+((e&&e.message)||e)+')';rsBusyF=false;renderRost();return;}
    // keep the photo right away, before reading it, so nothing is lost if reading fails or the app is closed
    const ent={ws:rsWsPick||wsOf(today()),img:up.id,at:Date.now(),size:blob.size};RS.weeks.unshift(ent);
    try{await rsSave();}catch(e){}
    await rsRead(ent,file,rsWsPick);
  }
  /* read a roster photo and put its days in the plan; pick = the week the person chose (or null) */
  async function rsRead(ent,file,pick){
    let ws=ent.ws,notes=[],changes=[],read=0;
    try{
      rsMsg=s('rsReading');renderRost();
      const words=await ocrWords(file),RP=window.RosterParse;
      const r=RP.parse(words,{near:pick||today(),pick:pick});
      if(!r.ok||!r.days.length)throw new Error('parse');
      ws=r.ws;read=1;
      if(pick&&wsOf(ws)!==pick)notes.push(s('rsWarnWk',{a:ws+' → '+addD(ws,6),b:pick+' → '+addD(pick,6)}));
      changes=applyDays(withCarry(r.days));
      // shift kind read from the card (call-in hours go to the balance, not to deep-night overtime)
      r.days.forEach(d=>{const pl=RS.plan[d.date];if(!pl||pl.off)return;if(d.k)pl.k=d.k;});
      // the part of the previous day's shift that continues into this week's first day
      if(r.before&&r.before.length){
        const pd=addD(r.days[0].date,-1),pl=RS.plan[pd];
        if(pl&&!pl.off){const m=(pl.p||[]).slice();r.before.forEach(x=>{if(!m.some(q=>q.i===x.i&&q.o===x.o))m.push(x);});m.sort((x,y)=>x.i-y.i);
          const mm=[];m.forEach(x=>{const l=mm[mm.length-1];if(l&&x.i<=l.o)l.o=Math.max(l.o,x.o);else mm.push({i:x.i,o:x.o});});
          if(sig({p:mm})!==sig(pl)){const hist=(pl.hist||[]);hist.unshift({off:0,p:pl.p||[],at:Date.now()});RS.plan[pd]={off:0,p:mm,hist:hist.slice(0,5),chg:Date.now()};if(pl.k)RS.plan[pd].k=pl.k;notes.push(s('rsPrevAdded',{d:pd}));}}
      }
      if(r.totalMin!=null&&Math.abs(r.totalMin-r.parsedMin)>4)notes.push(s('rsWarnTotal',{a:hrsTxt(r.totalMin),b:hrsTxt(r.parsedMin)}));
      r.days.forEach(d=>{if(d.missing)notes.push(d.date.slice(5)+': '+s('rsWarnMiss',{m:hrsTxt(d.missing)}));});
      rsMsg=s('rsReadOk',{n:r.days.filter(d=>d.off||d.p.length).length})+(changes.length?'  •  '+s('rsChgAlert',{d:changes.map(c=>c.date.slice(5)).join(SEPc())}):'  •  '+(RS.weeks.some(w=>w.ws===ws)?s('rsAllOk'):''));
    }catch(e){rsMsg=s('rsReadFail')+(e&&e.message&&e.message!=='parse'?' ('+e.message+')':'');}
    if(read)ent.ok=1;ent.ws=ws;delete ent.nz;RS.weeks.sort((x,y)=>y.ws<x.ws?-1:(y.ws>x.ws?1:y.at-x.at));
    try{await rsSave();}catch(e){}
    rsNotes=notes;rsSel=ws;rsDraft=null;rsFile=null;rsBusyF=false;renderRost();renderRsBar();
  }
  /* photos saved before v31 under a wrong week: the reader took the nearest Saturday when it missed the first day number.
     Read the suspicious ones again once, move the photo to its real week and take its shifts off the wrong days. Photos stay. */
  const rsTried={};let rsFixing=false;
  async function rsFix(){
    if(rsFixing||rsBusyF||!rsSeen||(window.WHfresh&&!WHfresh())||!window.RosterParse)return;
    const bad=RS.weeks.filter(w=>w.img&&!w.ok&&!rsTried[w.img]&&(w.nz||(w.at&&w.ws>satOf(ymd(new Date(w.at))))));if(!bad.length)return;
    rsFixing=true;
    try{for(const w0 of bad){
      rsTried[w0.img]=1;
      const b=await blobOf(w0.img);if(!b)continue;
      let r=null;try{r=RosterParse.parse(await ocrWords(b),{near:ymd(new Date(w0.at||Date.now()))});}catch(e){continue;}
      if(!r||!r.ok)continue;
      // the schedule may have been loaded again meanwhile
      const w=RS.weeks.find(x=>x.img===w0.img);if(!w)continue;
      const was=w.nz||w.ws,d0=r.days[0].date;let moved=0;
      if(was!==d0&&was!==r.ws){moved=1;
        r.days.forEach((d,i)=>{const e=addD(was,i),pl=RS.plan[e];if(!pl||sig(pl)!==sig(d)||r.days.some(x=>x.date===e))return;
          const hs=(pl.hist||[]).slice(),o=hs.shift(),mine=o&&(o.at||0)>=(w.at||0)&&(o.at||0)<(w.at||0)+9e5;
          // back to what this photo replaced; a day it did not change, in a week that has its own photo, stays
          if(mine)RS.plan[e]={off:o.off?1:0,p:o.p||[],hist:hs};else if(!o&&!RS.weeks.some(x=>x!==w&&x.ws===satOf(e)&&!x.nz))delete RS.plan[e];});
        const pd=addD(was,-1),pl=RS.plan[pd],o=pl&&(pl.hist||[])[0];
        if(o&&r.before.length&&!r.days.some(x=>x.date===pd)&&r.before.every(x=>(pl.p||[]).some(q=>q.i<=x.i&&q.o>=x.o)&&!(o.p||[]).some(q=>q.i<=x.i&&q.o>=x.o)))RS.plan[pd]=Object.assign({off:o.off?1:0,p:o.p||[],hist:pl.hist.slice(1)},pl.k?{k:pl.k}:{});
        // its real days: only when no newer photo of that week was read, and never over a later change
        const newer=RS.weeks.some(x=>x!==w&&x.ws===r.ws&&(x.at||0)>(w.at||0));
        const ds=r.days.filter(d=>{const pl=RS.plan[d.date];return !pl||(!newer&&(pl.chg||0)<=(w.at||0));});
        applyDays(withCarry(ds));ds.forEach(d=>{const pl=RS.plan[d.date];if(d.k&&pl&&!pl.off)pl.k=d.k;});
        try{const S=window.WHSP&&WHSP.get(),x=S&&S.img.find(x=>x.c==='r'&&x.rw===was&&Math.abs((x.at||0)-(w.at||0))<9e5);if(x){x.rw=r.ws;x.m=d0.slice(0,7)===addD(r.ws,6).slice(0,7)?d0.slice(0,7):r.days[Math.floor((r.days.length-1)/2)].date.slice(0,7);await WHSP.save();}}catch(e){}}
      w.ws=r.ws;delete w.nz;w.ok=1;RS.weeks.sort((x,y)=>y.ws<x.ws?-1:(y.ws>x.ws?1:y.at-x.at));await rsSave();
      if(moved){rsNotes=rsNotes.concat(s('rsFixed',{a:was,b:r.ws}));rsDraft=null;try{renderRost();renderRsBar();renderAll();}catch(e){}}
    }}catch(e){}
    rsFixing=false;
  }
  function draftFor(ws){
    const d={};for(let i=0;i<7;i++){const dt=addD(ws,i),p=RS.plan[dt];d[dt]=p?JSON.parse(JSON.stringify(p)):{off:0,p:[]};}
    return d;
  }
  function parsePaste(txt){
    const out={};let n=0;
    txt.split(/\n+/).forEach(line=>{
      const m=line.match(/(\d{4}-\d{2}-\d{2})\s*(.*)/);if(!m)return;
      const dt=m[1],rest=m[2].trim();
      if(/راحة|off|اجازة|إجازة|rest/i.test(rest)&&!/\d{1,2}:\d{2}/.test(rest)){out[dt]={off:1,p:[]};n++;return;}
      const ts=(rest.match(/\d{1,2}:\d{2}/g)||[]).map(x=>{const q=x.split(':');return (+q[0])*60+(+q[1]);});
      if(ts.length<2)return;
      const p=[];for(let i=0;i+1<ts.length;i+=2){let o=ts[i+1];if(o<=ts[i])o+=1440;p.push({i:ts[i],o:o});}
      out[dt]={off:0,p:p};n++;
    });
    return {out:out,n:n};
  }
  function weekView(ws){
    const box=h('div',{class:'rsplan'});
    for(let i=0;i<7;i++){
      const dt=addD(ws,i),pl=RS.plan[dt];
      const isChg=pl&&pl.chg,old=pl&&pl.hist&&pl.hist[0];
      const row=h('div',{class:'rsd'+(isChg?' chg':'')+(pl&&pl.off?' off':'')+(dt===today()?' tdy':'')},
        h('div',{class:'rsh'},h('b',{textContent:dn(dt,true)+' '+dt.slice(5)}),isChg?h('span',{class:'rsb',textContent:'⚡ '+s('rsChanged')}):'',pl&&!pl.off&&minsOf(pl)?h('span',{class:'sub',textContent:hrsTxt(minsOf(pl))}):''),
        h('div',{class:'rst',textContent:pl?fmtP(pl):'—'}));
      if(isChg&&old){row.append(h('div',{class:'rsw2'},h('span',{textContent:s('rsWas')+': '+fmtP(old)}),
        h('div',{class:'row'},h('button',{textContent:s('rsRestore'),onclick:async()=>{const cur={off:pl.off,p:pl.p,at:Date.now()};const hist=(pl.hist||[]).slice(1);hist.unshift(cur);RS.plan[dt]={off:old.off,p:old.p,hist:hist.slice(0,5),chg:Date.now()};await rsSave();renderRost();renderRsBar();}}),
          h('button',{textContent:s('rsAck'),onclick:async()=>{delete pl.chg;await rsSave();renderRost();renderRsBar();}}))));}
      box.append(row);
    }
    return box;
  }
  function renderRost(){
    const c=$('#rostCard');if(!c)return;
    const wsPick=rsWsPick||wsOf(today());
    let fi=document.getElementById('rsFile');if(!fi){fi=h('input',{id:'rsFile',type:'file',accept:'image/*',style:'display:none',onchange:e=>{const fl=e.target.files[0]||null;e.target.value='';if(fl)rsRun(fl);}});document.body.append(fi);}
    const kids=[h('h2',{textContent:s('rsT')}),h('div',{class:'sub',style:'margin-bottom:10px',textContent:s('rsSub')}),
      h('div',{class:'grid2'},
        h('div',{class:'fld'},h('label',{textContent:s('rsHint')}),h('input',{type:'date',value:wsPick,onchange:e=>{if(e.target.value){rsWsPick=wsOf(e.target.value);renderRost();}}})),
        h('div',{class:'fld'},h('label',{textContent:'📷'}),h('div',{class:'row'},h('button',{class:'pri',disabled:rsBusyF,textContent:s('rsPick'),onclick:()=>fi.click()})))),
      rsMsg?h('div',{class:'sub',style:'margin-top:8px',textContent:rsMsg}):'',
      ...rsNotes.map(n=>h('div',{class:'sub',style:'margin-top:4px;color:var(--ot)',textContent:'⚠ '+n})),
      h('h3',{class:'dx-h',style:'margin-top:20px',textContent:s('rsList')})];
    const list=h('div',{class:'rsw'});
    if(!RS.weeks.length)list.append(h('div',{class:'sub',textContent:s('rsNone')}));
    RS.weeks.forEach(w=>{
      const im=h('img',{alt:''});imgUrl(w.img).then(u=>{if(u)im.src=u;});
      im.onclick=async()=>{const u=await imgUrl(w.img);if(!u)return;const v=h('div',{id:'rsView',onclick:()=>v.remove()},h('img',{src:u}),h('button',{class:'pri',textContent:s('rsClose')}));document.body.append(v);};
      const hp=Array.from({length:7},(_,i)=>addD(w.ws,i)).some(d=>RS.plan[d]);
      list.append(h('div',{class:'rsi'},im,h('div',{class:'rsm'},h('b',{textContent:w.ws+' → '+addD(w.ws,6)}),h('div',{class:'sub',textContent:(hp?s('rsHasPlan'):s('rsNoPlan'))+(w.at&&RS.weeks.filter(x=>x.ws===w.ws).length>1?' • '+s('rsUpAt',{d:new Date(w.at).toLocaleString(t('loc2'),{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}):'')})),
        h('div',{class:'row'},h('button',{textContent:s('rsEdit'),onclick:()=>{rsSel=w.ws;rsDraft=null;renderRost();}}),h('button',{textContent:s('rsReread'),onclick:async()=>{if(rsBusyF)return;rsBusyF=true;try{const b=await blobOf(w.img);if(!b)throw new Error('img');await rsRead(w,b,null);}catch(e){rsMsg=s('rsReadFail');rsBusyF=false;renderRost();}}}),h('button',{textContent:s('rsDel'),onclick:ev=>cf2(ev.currentTarget,async()=>{try{const a=await claude.use('assets');await a.delete(w.img);}catch(e){}RS.weeks=RS.weeks.filter(x=>x!==w);if(rsSel===w.ws)rsSel=null;await rsSave();renderRost();renderRsBar();})}))));
    });
    kids.push(list);
    kids.push(h('h3',{class:'dx-h',style:'margin-top:22px',textContent:s('rsWeek')+' '+(rsSel||wsPick)+' → '+addD(rsSel||wsPick,6)}));
    kids.push(weekView(rsSel||wsPick));
    // plan editor (also works without a photo)
    const edWs=rsSel||wsPick;
    if(!rsDraft||rsDraft.ws!==edWs)rsDraft={ws:edWs,d:draftFor(edWs)};
    const prev=RS.weeks.find(w=>w.ws===edWs);
    kids.push(h('h3',{class:'dx-h',style:'margin-top:26px',textContent:s('rsMan')}));
    if(prev){const im2=h('img',{alt:'',style:'max-width:100%;border-radius:10px;margin:6px 0;cursor:pointer'});imgUrl(prev.img).then(u=>{if(u)im2.src=u;});im2.onclick=()=>{const v=h('div',{id:'rsView',onclick:()=>v.remove()},h('img',{src:im2.src}),h('button',{class:'pri',textContent:s('rsClose')}));document.body.append(v);};kids.push(im2);}
    const plan=h('div',{class:'rsplan'});
    Object.keys(rsDraft.d).forEach(dt=>{
      const x=rsDraft.d[dt];
      const st=h('select',{onchange:e=>{x.off=e.target.value==='off'?1:0;if(!x.off&&!x.p.length)x.p=[{i:540,o:1080}];renderRost();}},h('option',{value:'w',textContent:s('rsWork')}),h('option',{value:'off',textContent:s('rsOff')}));st.value=x.off?'off':'w';
      const row=h('div',{class:'card',style:'margin:0;padding:10px'},h('div',{class:'row sp'},h('b',{textContent:dn(dt,true)+' '+dt.slice(5)}),st));
      if(!x.off){
        x.p.forEach((q,k)=>{row.append(h('div',{class:'row',style:'margin-top:6px'},
          tp(q.i,false,m=>{if(m!=null)q.i=m;}),h('span',{textContent:'→'}),tp(q.o%1440,false,m=>{if(m!=null){q.o=m<=q.i?m+1440:m;}}),
          h('button',{textContent:'✕',onclick:()=>{x.p.splice(k,1);renderRost();}})));});
        row.append(h('div',{class:'row',style:'margin-top:6px'},h('button',{textContent:s('rsAdd'),onclick:()=>{const l=x.p[x.p.length-1];x.p.push(l?{i:l.o%1440+60,o:l.o%1440+300}:{i:540,o:1080});renderRost();}})));
      }
      plan.append(row);
    });
    const ta=h('textarea',{rows:5,placeholder:s('rsPasteH'),style:'width:100%;direction:ltr;margin-top:6px'});
    const pm=h('div',{class:'sub',style:'margin-top:6px'});
    kids.push(plan,
      h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'pri',textContent:s('rsSavePlan'),onclick:async()=>{
        applyDays(Object.keys(rsDraft.d).map(dt=>{const x=rsDraft.d[dt];return {date:dt,off:x.off,p:x.p};}));
        Object.keys(rsDraft.d).forEach(dt=>{const x=rsDraft.d[dt];if(!x.off&&!x.p.length)delete RS.plan[dt];});
        await rsSave();rsMsg=s('rsPlanOk');renderRost();renderRsBar();}})),
      h('details',{style:'margin-top:14px'},h('summary',{textContent:s('rsPaste'),style:'cursor:pointer;font-weight:700'}),ta,
        h('div',{class:'row',style:'margin-top:6px'},h('button',{textContent:s('rsPasteB'),onclick:async()=>{const r=parsePaste(ta.value);if(!r.n){pm.textContent=s('rsPasteE');return;}applyDays(Object.keys(r.out).map(dt=>({date:dt,off:r.out[dt].off,p:r.out[dt].p})));await rsSave();rsDraft=null;pm.textContent=s('rsPasteN',{n:r.n});renderRost();renderRsBar();}})),pm));
    c.replaceChildren(...kids);
  }
  function mountRost(){
    if($('#rostCard'))return;const after=$('#monthCard');if(!after)return;
    const c=h('div',{class:'card',id:'rostCard',hidden:true});after.after(c);
    if(!SECTIONS.some(x=>x.id==='rost'))SECTIONS.push({id:'rost',icon:'🗂️',k:'nRost',cards:['rostCard']});
    renderRost();
  }

  /* ================= Home banner: schedule + missing days reminders ================= */
  function alerts(){
    const out=[],td=today(),nm=nowMin();
    // schedule for this week / next week
    const w0=wsOf(td);
    if(!hasRoster(w0))out.push({c:'warn',t:s('alNoRost',{w:w0}),b:s('alGo'),f:()=>{rsWsPick=w0;rsSel=null;go('rost');renderRost();}});
    else{const dLeft=Math.round((new Date(addD(w0,7)+'T12:00:00')-new Date(td+'T12:00:00'))/864e5);const w1=addD(w0,7);
      if(dLeft<=2&&!hasRoster(w1))out.push({c:'warn',t:s('alNext'),b:s('alGo'),f:()=>{rsWsPick=w1;rsSel=null;go('rost');renderRost();}});}
    // changed days (not acknowledged yet)
    const chd=Object.keys(RS.plan).filter(d=>RS.plan[d].chg&&d>=addD(td,-1)).sort();
    if(chd.length)out.push({c:'bad',t:s('rsChgAlert',{d:chd.map(d=>dn(d,true)+' '+d.slice(5)+' ('+s('rsWas')+' '+fmtP(RS.plan[d].hist&&RS.plan[d].hist[0])+' ← '+fmtP(RS.plan[d])+')').join('  |  ')}),b:s('rsAck'),f:async()=>{chd.forEach(d=>{delete RS.plan[d].chg;});await rsSave();renderRost();renderRsBar();}});
    // today vs plan
    const pl=planOf2(td),dd=days[td]||[];
    if(P.attMode==='punch'&&pl&&!pl.off&&pl.p&&pl.p.length){
      const st=pl.p[0].i,last=pl.p[pl.p.length-1].o;
      if(!dd.length&&nm>st+30)out.push({c:'bad',t:s('alStart',{t:hm(st)}),b:s('alPunchIn'),f:()=>punch()});
      if(dd.some(x=>x.o==null)&&last<1440&&nm>last+60)out.push({c:'bad',t:s('alEnd',{t:hm(last)}),b:s('alPunchOut'),f:()=>punch()});
    }
    // missing days (last 7 days)
    const miss=[];
    for(let k=1;k<=7;k++){const d=addD(td,-k);if(d<(P.startDate||'0000'))continue;if((days[d]||[]).length||leaves[d]||isOff(d))continue;const p=planOf2(d);if(p&&p.off)continue;miss.push(d);}
    if(miss.length&&P.attMode==='punch')out.push({c:'warn',t:s('alMiss',{d:miss.map(d=>d.slice(5)).join(SEPc())}),b:s('alFix'),f:()=>{selDate=miss[0];go('dayed');}});
    return out;
  }
  function renderRsBar(){
    let b=$('#rsBar');
    if(!b){const t0=$('#today');if(!t0)return;b=h('div',{id:'rsBar'});t0.before(b);
      if(SECTIONS[0]&&SECTIONS[0].cards.indexOf('rsBar')<0)SECTIONS[0].cards.unshift('rsBar');}
    const a=alerts();
    b.hidden=sec!=='dash'||!a.length;
    b.replaceChildren(...a.map(x=>h('div',{class:'rsn '+x.c},h('span',{textContent:x.t}),h('button',{textContent:x.b,onclick:x.f}))));
  }
  const ra2=renderAll;renderAll=function(){ra2();try{renderRsBar();}catch(e){}};
  setInterval(safe(()=>{renderRsBar();}),60000);



  /* ================= the schedule across the whole app ================= */
  // a day in the uploaded schedule decides by itself whether it is a rest day
  const isOff0=isOff;
  isOff=function(d){const p=RS.plan[d];if(p)return !!p.off||isMarked(d)||!!(leaves[d]&&leaves[d].type==='holiday');return isOff0(d);};
  window.WHPlan=d=>RS.plan[d]||null;
  window.WHRS={get:()=>RS,sat:d=>satOf(d),save:()=>rsSave(),load:async()=>{await rsLoad();return rsSeen;},rescue:()=>rsRescue(),apply:l=>applyDays(l),img:id=>imgUrl(id),shrink:f=>shrink(f),ocr:f=>ocrWords(f),ocrLines:(f,b,lg)=>ocrLines(f,b,lg),run:(f,ws)=>rsRun(f,ws),redraw:()=>{try{rsDraft=null;renderRost();renderRsBar();}catch(e){}}};
  window.WHPlanTxt=p=>fmtP(p);
  let rsSigAll='';
  function rsSpread(){const g=JSON.stringify(RS.plan);if(g===rsSigAll)return;rsSigAll=g;try{renderAll();}catch(e){}}
  const planLine=(d,lbl)=>{const p=RS.plan[d];return h('div',{class:'rsd'+(p&&p.chg?' chg':'')+(p&&p.off?' off':''),style:'margin:0'},
    h('div',{class:'rsh'},h('b',{textContent:lbl}),p&&p.chg?h('span',{class:'rsb',textContent:'⚡ '+s('rsChanged')}):'',p&&!p.off&&minsOf(p)?h('span',{class:'sub',textContent:hrsTxt(minsOf(p))}):''),
    h('div',{class:'rst',textContent:p?fmtP(p):s('plNone')}),
    p&&p.chg&&p.hist&&p.hist[0]?h('div',{class:'rsw2'},h('span',{textContent:s('rsWas')+': '+fmtP(p.hist[0])})):'');};
  const rdash=renderDash;
  renderDash=function(){rdash();try{const td=today(),tm=addD(td,1);if(!RS.plan[td]&&!RS.plan[tm])return;
    const ring=$('#dash .ring')||$('#dash h2');const box=h('div',{class:'rsplan',id:'plDash',style:'margin:10px 0'},planLine(td,'📋 '+s('plToday')),planLine(tm,s('plTom')+' '+tm.slice(5)));
    const tiles=$('#dash .tiles');if(tiles)tiles.before(box);else $('#dash').append(box);}catch(e){}};

  /* ================= fingerprint unlock (WebAuthn, per device) ================= */
  const BK='whbio';
  const bioId=()=>{try{return localStorage.getItem(BK);}catch(e){return null;}};
  const b64e=b=>btoa(String.fromCharCode.apply(null,Array.from(new Uint8Array(b)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const b64d=x=>{x=x.replace(/-/g,'+').replace(/_/g,'/');while(x.length%4)x+='=';return Uint8Array.from(atob(x),c=>c.charCodeAt(0));};
  async function bioSupported(){try{return !!(window.PublicKeyCredential&&PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());}catch(e){return false;}}
  async function bioEnable(){
    const ch=crypto.getRandomValues(new Uint8Array(32)),uid=crypto.getRandomValues(new Uint8Array(16));
    const cr=await navigator.credentials.create({publicKey:{challenge:ch,rp:{name:'Mohamed System',id:location.hostname},user:{id:uid,name:'owner',displayName:'Mohamed System'},
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});
    if(!cr)throw new Error('none');
    localStorage.setItem(BK,b64e(cr.rawId));
  }
  let bioTry=false;
  async function bioUnlock(){
    const id=bioId();if(!id||bioTry)return false;bioTry=true;
    try{
      const a=await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rpId:location.hostname,allowCredentials:[{type:'public-key',id:b64d(id)}],userVerification:'required',timeout:60000}});
      if(!a)return false;
      unlocked=true;lastAct=Date.now();myAct=Date.now();try{sessionStorage.setItem('whun','1');}catch(e){}
      $('#lock').replaceChildren();checkLock();return true;
    }catch(e){return false;}
    finally{bioTry=false;}
  }
  const bl0=buildLock;
  buildLock=function(){
    bl0.apply(this,arguments);
    try{
      if(!bioId())return;const l=$('#lock');if(!l)return;
      l.append(h('button',{class:'pri',style:'margin-top:12px;font-size:17px',textContent:'👆 '+s('bioBtn'),onclick:()=>bioUnlock()}));
      setTimeout(()=>{if(!document.hidden)bioUnlock();},350);
    }catch(e){}
  };
  const rsec2=renderSec;
  renderSec=function(){
    rsec2();
    try{
      const b=$('#secBox');if(!b)return;
      b.append(h('div',{class:'sub',style:'margin-top:6px',textContent:s('pwNote')}));
      const box=h('div',{style:'margin-top:16px'},h('b',{textContent:'👆 '+s('bioT')}),h('div',{class:'sub',style:'margin:4px 0 8px',textContent:s('bioSub')}));
      const msg=h('div',{class:'sub',style:'margin-top:6px'});
      if(!pinHash)box.append(h('div',{class:'sub',textContent:s('bioNeedPin')}));
      else if(bioId())box.append(h('div',{class:'sub',textContent:'✓ '+s('bioIsOn')}),h('div',{class:'row',style:'margin-top:6px'},h('button',{textContent:s('bioOff'),onclick:()=>{try{localStorage.removeItem(BK);}catch(e){}renderSec();}})));
      else box.append(h('div',{class:'row'},h('button',{class:'pri',textContent:s('bioOn'),onclick:async()=>{
        if(!(await bioSupported())){msg.textContent=s('bioNo');return;}
        try{await bioEnable();renderSec();}catch(e){msg.textContent=s('bioFail');}}})),msg);
      b.append(box);
    }catch(e){}
  };
  try{T.ar.pinLen='الباسورد لازم يكون من ٦ لـ ٣٢ حرف أو رقم';T.en.pinLen='The password must be 6 to 32 characters';}catch(e){}



  /* ================= v6: past days with a schedule but no punch count from the schedule ================= */
  function fillPlan(){
    try{
      const td=today();
      Object.keys(days).forEach(d=>{const a=days[d];if(a&&a.__plan){const p=RS.plan[d];if(!p||p.off||d>=td||leaves[d])delete days[d];}});
      Object.keys(RS.plan).forEach(d=>{
        if(d>=td||(P.startDate&&d<P.startDate))return;
        if((days[d]||[]).length||leaves[d])return;
        const p=RS.plan[d];if(!p||p.off||!p.p||!p.p.length)return;
        const a=p.p.map(q=>({i:q.i,o:q.o}));Object.defineProperty(a,'__plan',{value:true});days[d]=a;
      });
    }catch(e){}
  }
  window.WHFromPlan=d=>!!(days[d]&&days[d].__plan);
  const aaP=autoArchive;autoArchive=function(){fillPlan();return aaP.apply(this,arguments);};
  const raP=renderAll;renderAll=function(){fillPlan();return raP.apply(this,arguments);};


  /* ================= v7: professional attendance report ================= */
  Object.assign(L.ar,{rpTitle:'تقرير الحضور والانصراف والعمل الإضافي',rpEmp:'بيانات الموظف',rpName:'الاسم',rpId:'الرقم الوظيفي',rpPos:'الوظيفة',rpCo:'جهة العمل',rpPer:'الفترة',rpIss:'تاريخ الإصدار',rpRef:'رقم المرجع',rpDate:'التاريخ',rpDay:'اليوم',rpSch:'الدوام المجدول',rpAct:'الحضور الفعلي',rpHrs:'ساعات العمل',rpOt:'عمل إضافي',rpSt:'الحالة',rpNote:'ملاحظات',
    stAtt:'حضور',stSch:'حسب الجدول',stRest:'راحة',stAbs:'بدون تسجيل',rpSum:'ملخص الفترة',kSchH:'الساعات المجدولة',kActH:'ساعات العمل',kOt:'إضافي الدوام',kXt:'إضافي خارج الدوام',kAllOt:'إجمالي العمل الإضافي',kWd:'أيام العمل',kRest:'أيام الراحة',kLv:'أيام الإجازات',kAbs:'أيام بدون تسجيل',
    rpXT:'عمل إضافي خارج الدوام',rpRules:'أساس الحساب',rpRulesTxt:'الدوام الأساسي {h} ساعات يوميا، وما زاد عنها يُحتسب عملا إضافيا، والعمل في يوم الراحة يُحتسب كله عملا إضافيا. الأيام المعلّمة "حسب الجدول" لم تُسجَّل فيها بصمة، وحُسبت ساعاتها من جدول الدوام الصادر من جهة العمل.',
    rpPay:'الملخص المالي',rpSigE:'توقيع الموظف',rpSigM:'المدير المباشر',rpSigH:'الموارد البشرية',rpSigD:'التاريخ',rpInfo:'البيانات اللي تظهر في التقرير',rpIncPay:'إظهار المبالغ في التقرير',rpTotal:'الإجمالي',rpPrint:'طباعة / PDF',rpHtml:'تنزيل التقرير',rpXls:'تنزيل ملف إكسل',rpH:'التقارير',rpTip:'التقرير بيشمل كل يوم في الفترة: البصمة، والدوام المجدول، والأيام المحسوبة من الجدول، والراحة والإجازات. للـ PDF اضغط "طباعة / PDF" واختار حفظ كـ PDF.',rpPage:'صفحة',
    salM:'الشهر',salY:'السنة',
    nTk:'المهام'});
  Object.assign(L.en,{rpTitle:'Attendance and overtime report',rpEmp:'Employee details',rpName:'Name',rpId:'Employee ID',rpPos:'Position',rpCo:'Employer',rpPer:'Period',rpIss:'Issued on',rpRef:'Reference',rpDate:'Date',rpDay:'Day',rpSch:'Scheduled shift',rpAct:'Actual attendance',rpHrs:'Hours worked',rpOt:'Overtime',rpSt:'Status',rpNote:'Notes',
    stAtt:'Present',stSch:'Per schedule',stRest:'Rest day',stAbs:'Not recorded',rpSum:'Period summary',kSchH:'Scheduled hours',kActH:'Hours worked',kOt:'Shift overtime',kXt:'Extra overtime',kAllOt:'Total overtime',kWd:'Days worked',kRest:'Rest days',kLv:'Leave days',kAbs:'Days not recorded',
    rpXT:'Overtime outside the shift',rpRules:'Basis of calculation',rpRulesTxt:'The basic shift is {h} hours a day; time above it counts as overtime, and all work on a rest day counts as overtime. Days marked "Per schedule" have no punch; their hours come from the employer-issued work schedule.',
    rpPay:'Financial summary',rpSigE:'Employee signature',rpSigM:'Direct manager',rpSigH:'Human resources',rpSigD:'Date',rpInfo:'Details shown in the report',rpIncPay:'Show amounts in the report',rpTotal:'Total',rpPrint:'Print / PDF',rpHtml:'Download report',rpXls:'Download Excel',rpH:'Reports',rpTip:'The report covers every day of the period: punches, the scheduled shift, days counted from the schedule, rest days and leaves. For a PDF press "Print / PDF" and choose Save as PDF.',rpPage:'Page',
    salM:'Month',salY:'Year',nTk:'Tasks'});
  const tm2=m=>hm(m%1440)+(m>=1440?'⁺¹':'');
  repData=function(){
    const td=today();
    let ds=period==='week'?weekDates():monthDates(month);
    ds=ds.filter(d=>d<=td&&!(P.startDate&&d<P.startDate));
    const rows=[];let tot=0,ot=0,sch=0,wd=0,rest=0,lvn=0,abs=0;
    ds.forEach(d=>{
      const pun=days[d]||[],fromPlan=!!(pun.__plan),pl=RS.plan[d],lv=leaves[d];
      const r=pun.length?total(d):{t:0},o=pun.length?otOf(r.t,d):0;
      let st,cls;
      if(pun.length&&r.t>0){st=fromPlan?s('stSch'):s('stAtt');cls=fromPlan?'sch':'att';wd++;}
      else if(lv&&lv.type!=='off'){st=t(LK[lv.type]);cls='lv';lvn++;}
      else if(isOff(d)){st=s('stRest');cls='rest';rest++;}
      else{st=s('stAbs');cls='abs';abs++;}
      if(pl&&!pl.off)sch+=minsOf(pl);
      tot+=r.t;ot+=o;
      rows.push({d:d,n:dn(d),sch:pl?fmtP(pl):'—',p:pun.length&&!fromPlan?pun.map(x=>tm2(x.i)+' – '+(x.o==null?'…':tm2(x.o))).join('  ،  '):'—',t:r.t,o:o,st:st,cls:cls,note:(notes[d]||'')+(lv&&lv.note?(notes[d]?' • ':'')+lv.note:'')});
    });
    const xs=Object.values(extras).filter(x=>ds.indexOf(x.date)>=0).sort((a,b)=>a.date.localeCompare(b.date));
    const wdates=rows.filter(r=>r.t>0).map(r=>r.d);
    const label=period==='week'?(ds[0]||'')+' → '+(ds[ds.length-1]||''):month;
    return {lv:ds.filter(d=>leaves[d]&&leaves[d].type!=='off'),pay:payFor(wdates,xs),payT:payParts(wdates,xs,period==='month'?month:'').total,mp:period==='month'?monthPay(month):null,
      rows:rows,xs:xs,tot:tot,ot:ot,sch:sch,wd:wd,rest:rest,lvn:lvn,abs:abs,xt:xs.reduce((a,x)=>a+x.mins,0),label:label};
  };
  const RCSS='.rp2{font-family:"IBM Plex Sans Arabic",system-ui,Segoe UI,Tahoma,Arial,sans-serif;color:#101828;background:#fff;padding:26px 28px;line-height:1.5;font-size:12.5px;max-width:1000px;margin:0 auto}'
   +'.rp2 .hd{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:12px;border-bottom:3px solid #0b3d91}.rp2 .lg{display:flex;gap:12px;align-items:center}.rp2 .mk{width:44px;height:44px;border-radius:10px;background:#0b3d91;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px}'
   +'.rp2 .tt{font-size:19px;font-weight:800;color:#0b3d91}.rp2 .st{color:#475467;font-size:12px}.rp2 .mt{text-align:end;font-size:11.5px;color:#344054}.rp2 .mt b{color:#101828}'
   +'.rp2 .emp{display:grid;grid-template-columns:repeat(4,1fr);gap:0;border:1px solid #d0d5dd;border-radius:8px;margin:14px 0;overflow:hidden}.rp2 .emp div{padding:7px 10px;border-inline-end:1px solid #eaecf0}.rp2 .emp div:last-child{border:0}.rp2 .emp small{display:block;color:#667085;font-size:10.5px}.rp2 .emp b{font-size:12.5px}'
   +'.rp2 h3{font-size:13.5px;margin:16px 0 8px;color:#0b3d91;border-inline-start:4px solid #0b3d91;padding-inline-start:8px}'
   +'.rp2 .ks{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.rp2 .k{border:1px solid #eaecf0;border-radius:8px;padding:8px 10px;background:#f9fafb}.rp2 .k small{display:block;color:#667085;font-size:10.5px}.rp2 .k b{font-size:15px}.rp2 .k.o b{color:#b54708}'
   +'.rp2 table{width:100%;border-collapse:collapse;font-size:11.5px}.rp2 th{background:#0b3d91;color:#fff;font-weight:700;padding:7px 6px;text-align:start;white-space:nowrap}.rp2 td{padding:6px;border-bottom:1px solid #eaecf0;vertical-align:top}.rp2 tbody tr:nth-child(even) td{background:#f8fafc}.rp2 tfoot td{font-weight:800;background:#eef2f9;border-top:2px solid #0b3d91}'
   +'.rp2 td.n{white-space:nowrap;font-variant-numeric:tabular-nums}.rp2 td.o{color:#b54708;font-weight:700}.rp2 .c{display:inline-block;padding:1px 8px;border-radius:999px;font-size:10.5px;font-weight:700;white-space:nowrap}.rp2 .c.att{background:#dcfae6;color:#067647}.rp2 .c.sch{background:#e0eaff;color:#1d3fa8}.rp2 .c.rest{background:#f2f4f7;color:#475467}.rp2 .c.lv{background:#fef0c7;color:#93370d}.rp2 .c.abs{background:#fee4e2;color:#b42318}'
   +'.rp2 .nt{font-size:11px;color:#475467;border:1px dashed #d0d5dd;border-radius:8px;padding:8px 10px;margin-top:12px}.rp2 .sg{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:34px}.rp2 .sg div{border-top:1px solid #98a2b3;padding-top:6px;font-size:11.5px;color:#344054}.rp2 .sg small{display:block;color:#98a2b3;margin-top:14px}'
   +'.rp2 .ltr{display:inline-block;direction:ltr;unicode-bidi:isolate}.rp2 .ft{margin-top:18px;font-size:10px;color:#98a2b3;display:flex;justify-content:space-between}'
   +'@media (max-width:640px){.rp2{padding:14px}.rp2 .emp,.rp2 .ks{grid-template-columns:1fr 1fr}.rp2 .hd{flex-direction:column}.rp2 .mt{text-align:start}.rp2 table{font-size:10.5px}}'
   +'@media print{@page{size:A4;margin:12mm}.rp2{padding:0;max-width:none}.rp2 thead{display:table-header-group}.rp2 tr{page-break-inside:avoid}}';
  repHTML=function(d){
    const E=esc,B=v=>'<span class="ltr">'+esc(v)+'</span>',x=(l,v,c)=>'<div class="k'+(c?' '+c:'')+'"><small>'+E(l)+'</small><b>'+E(v)+'</b></div>';
    const nm=P.empName||t('title')||'',ref='MS-'+d.label.replace(/\D/g,'').slice(0,14)+'-'+String(Math.round(d.tot)%9973).padStart(4,'0');
    const body=d.rows.map((r,i)=>'<tr><td class="n">'+(i+1)+'</td><td class="n">'+B(r.d)+'</td><td>'+E(r.n)+'</td><td class="n">'+(r.sch.split(SEPc()).map(B).join(SEPc()))+'</td><td class="n">'+(r.p.split('  ،  ').map(B).join(SEPc()))+'</td><td class="n">'+(r.t?E(dur(r.t)):'—')+'</td><td class="n o">'+(r.o?E(dur(r.o)):'—')+'</td><td><span class="c '+r.cls+'">'+E(r.st)+'</span></td><td>'+E(r.note)+'</td></tr>').join('')||'<tr><td colspan="9">'+E(t('nodata'))+'</td></tr>';
    const xr=d.xs.map(q=>'<tr><td class="n">'+B(q.date)+'</td><td>'+E(dn(q.date))+'</td><td class="n o">'+E(dur(q.mins))+'</td><td colspan="2">'+E(q.note)+'</td></tr>').join('');
    let pay='';
    if(P.repPay&&hasPay()){const mp=d.mp;pay='<h3>'+E(s('rpPay'))+'</h3><div class="ks">'+(mp?x(t('salT'),money(mp.base))+x(t('otShift'),money(mp.o1*P.otRate),'o')+(mp.o2>0?x(t('otOffW'),money(mp.o2*P.otRate),'o'):'')+(mp.ex>0?x(t('payEx'),money(mp.ex*P.otRate),'o'):'')+(mp.adj?x(t('adjT'),money(mp.adj)):'')+x(t('payTot'),money(mp.total)):x(t('payE'),money(d.pay),'o'))+'</div>';}
    return '<div class="rp2"><div class="hd"><div class="lg"><div class="mk">'+E((nm[0]||'M').toUpperCase())+'</div><div><div class="tt">'+E(s('rpTitle'))+'</div><div class="st">'+E(P.empCo||'')+'</div></div></div>'
     +'<div class="mt">'+E(s('rpPer'))+': <b>'+B(d.label)+'</b><br>'+E(s('rpIss'))+': <b>'+B(today())+'</b><br>'+E(s('rpRef'))+': <b>'+B(ref)+'</b></div></div>'
     +'<div class="emp"><div><small>'+E(s('rpName'))+'</small><b>'+E(nm)+'</b></div><div><small>'+E(s('rpId'))+'</small><b>'+E(P.empId||'—')+'</b></div><div><small>'+E(s('rpPos'))+'</small><b>'+E(P.empPos||'—')+'</b></div><div><small>'+E(s('rpCo'))+'</small><b>'+E(P.empCo||'—')+'</b></div></div>'
     +'<h3>'+E(s('rpSum'))+'</h3><div class="ks">'+x(s('kSchH'),dur(d.sch))+x(s('kActH'),dur(d.tot))+x(s('kOt'),dur(d.ot),'o')+x(s('kXt'),dur(d.xt),'o')+x(s('kAllOt'),dur(d.ot+d.xt),'o')+x(s('kWd'),String(d.wd))+x(s('kRest'),String(d.rest))+x(d.abs?s('kAbs'):s('kLv'),String(d.abs?d.abs:d.lvn))+'</div>'
     +'<h3>'+E(s('rpTitle'))+'</h3><table><thead><tr><th>#</th><th>'+E(s('rpDate'))+'</th><th>'+E(s('rpDay'))+'</th><th>'+E(s('rpSch'))+'</th><th>'+E(s('rpAct'))+'</th><th>'+E(s('rpHrs'))+'</th><th>'+E(s('rpOt'))+'</th><th>'+E(s('rpSt'))+'</th><th>'+E(s('rpNote'))+'</th></tr></thead><tbody>'+body+'</tbody>'
     +'<tfoot><tr><td colspan="5">'+E(s('rpTotal'))+'</td><td class="n">'+E(dur(d.tot))+'</td><td class="n o">'+E(dur(d.ot))+'</td><td colspan="2"></td></tr></tfoot></table>'
     +(xr?'<h3>'+E(s('rpXT'))+'</h3><table><thead><tr><th>'+E(s('rpDate'))+'</th><th>'+E(s('rpDay'))+'</th><th>'+E(s('rpOt'))+'</th><th colspan="2">'+E(s('rpNote'))+'</th></tr></thead><tbody>'+xr+'</tbody><tfoot><tr><td colspan="2">'+E(s('rpTotal'))+'</td><td class="n o">'+E(dur(d.xt))+'</td><td colspan="2"></td></tr></tfoot></table>':'')
     +pay
     +'<div class="nt"><b>'+E(s('rpRules'))+':</b> '+E(s('rpRulesTxt',{h:std}))+'</div>'
     +'<div class="sg"><div>'+E(s('rpSigE'))+'<small>'+E(s('rpSigD'))+': ____/____/________</small></div><div>'+E(s('rpSigM'))+'<small>'+E(s('rpSigD'))+': ____/____/________</small></div><div>'+E(s('rpSigH'))+'<small>'+E(s('rpSigD'))+': ____/____/________</small></div></div>'
     +'<div class="ft"><span>'+B(ref)+'</span><span>'+E(t('title'))+'</span></div></div>';
  };
  repFile=function(d){return '<!DOCTYPE html><html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(s('rpTitle')+' — '+d.label)+'</title><style>body{margin:0;background:#eef0f3;padding:16px}'+RCSS+'@media print{body{background:#fff;padding:0}}</style></head><body>'+repHTML(d)+'</body></html>';};
  renderReport=function(){
    const c=$('#report');if(!c)return;const d=repData();
    const per=h('select',{onchange:e=>{period=e.target.value;renderReport();}},h('option',{value:'month',textContent:t('month')}),h('option',{value:'week',textContent:t('week')}));per.value=period;
    const nav=period==='month'?h('input',{type:'month',value:month,onchange:e=>{if(e.target.value){month=e.target.value;$('#month').value=month;renderAll();}}}):
      h('span',{class:'row'},h('button',{textContent:t('prev'),onclick:()=>{weekOff--;renderReport();renderDash();}}),h('span',{class:'sub',textContent:d.label}),h('button',{textContent:t('next'),onclick:()=>{weekOff++;renderReport();renderDash();}}));
    const fld=(k,lbl)=>h('div',{class:'fld'},h('label',{textContent:s(lbl)}),h('input',{type:'text',value:P[k]||'',maxLength:80,onchange:e=>{P[k]=e.target.value.trim();saveSettings();renderReport();}}));
    const info=h('details',{class:'noprint',style:'margin:10px 0'},h('summary',{textContent:s('rpInfo'),style:'cursor:pointer;font-weight:700'}),
      h('div',{class:'grid2',style:'margin-top:8px'},fld('empName','rpName'),fld('empId','rpId'),fld('empPos','rpPos'),fld('empCo','rpCo')),
      h('label',{class:'row',style:'margin-top:8px'},h('input',{type:'checkbox',checked:!!P.repPay,onchange:e=>{P.repPay=e.target.checked;saveSettings();renderReport();}}),h('span',{textContent:s('rpIncPay')})));
    const prev=h('div',{class:'prev',style:'overflow-x:auto;border:1px solid var(--bd);border-radius:12px;background:#fff'});prev.innerHTML='<style>'+RCSS+'</style>'+repHTML(d);
    c.replaceChildren(
      h('h2',{class:'noprint',textContent:s('rpH')}),
      h('div',{class:'row noprint'},per,nav),info,
      h('div',{class:'row noprint',style:'margin:10px 0'},
        h('button',{class:'pri',textContent:'🖨 '+s('rpPrint'),onclick:()=>{const dd=repData();printHtml(raw(()=>repFile(dd)),'report-'+safeL(dd.label)+'.html');}}),
        h('button',{textContent:s('rpXls'),onclick:repXlsx}),
        h('button',{textContent:s('rpHtml'),onclick:()=>{const dd=repData();saveFile('report-'+safeL(dd.label)+'.html',raw(()=>repFile(dd)));}})),
      h('div',{class:'sub noprint',style:'margin-bottom:10px',textContent:s('rpTip')}),prev);
  };

  /* ================= v7: salary tab: month view / year view ================= */
  let salView='m';
  const rsal=renderSal;
  renderSal=function(){rsal.apply(this,arguments);try{
    const c=$('#salCard');if(!c)return;const hh=[...c.children].find(e=>e.tagName==='H2'&&e.textContent===t('hist'));
    if(hh){let e=hh;while(e){const n=e.nextElementSibling;e.remove();e=n;}}
  }catch(e){}};
  const ryr=renderYr;
  renderYr=function(){ryr.apply(this,arguments);try{const c=$('#yrCard');if(!c)return;
    const hist=histRows();if(hist.length)c.append(h('h3',{class:'dx-h',style:'margin-top:18px',textContent:t('hist')}),histTable(hist));
    c.append(h('div',{class:'row',style:'margin-top:10px'},h('button',{textContent:t('reArch'),onclick:reArch})));}catch(e){}};
  function salSeg(){
    let b=$('#salSeg');if(!b){const sc=$('#salCard');if(!sc)return;b=h('div',{id:'salSeg',class:'seg2'});sc.before(b);}
    b.replaceChildren(...[['m','salM'],['y','salY']].map(([k,l])=>h('button',{class:salView===k?'sel':'',textContent:s(l),onclick:()=>{salView=k;salSeg();applySal();}})));
  }
  function applySal(){if(sec!=='sal')return;['salCard','slipCard'].forEach(id=>{const e=$('#'+id);if(e)e.hidden=salView!=='m';});const y=$('#yrCard');if(y)y.hidden=salView!=='y';}


  /* ================= v8: commissions (MAHD policy) ================= */
  Object.assign(L.ar,{nCom:'العمولات',cmT:'العمولات',cmSub:'سجّل كل عمولة أول ما العميل يدفع. الدفعة الشهرية من يوم 16 لحد يوم 15 من الشهر اللي بعده.',cmBatch:'دفعة',cmFrom:'من',cmTo:'لحد',
    cmTot:'إجمالي المطالبات',cmWait:'مستنية المراجعة',cmOk:'اتعتمدت',cmBad:'محتاجة تصحيح',cmPaid:'اتصرفت',cmN:'{n} مطالبة',cmAdd:'إضافة عمولة',cmRef:'نوع المرجع',cmNo:'الرقم',cmType:'نوع العمولة',cmChg:'المبلغ المستحق (شامل الضريبة بعد الخصم)',cmPct:'النسبة',cmAmt:'العمولة',cmCat:'فئة السيارة',cmDays:'الأيام المحسوبة',cmRate:'سعر اليوم',cmManAmt:'مبلغ العمولة (لو لسه مش معروف سيبه فاضي)',cmSaveOut:'حفظ ونقل لسيستم الشغل',cmDisc:'سعر أقل من سعر Wheels بخصم معتمد (5%)',cmPay:'تاريخ دفع العميل',cmNote:'ملاحظات',cmSave:'حفظ',cmSaveMore:'حفظ وإضافة واحدة تانية لنفس المرجع',cmFin:'العقد خلص',
    cmList:'مطالبات الدفعة',cmNone:'مفيش عمولات في الدفعة دي',cmSt:'الحالة',sDraft:'مسودة',sSub:'اتقدمت',sOk:'اتعتمدت',sBad:'مرفوضة / مش متحققة',sPaid:'اتصرفت',sRef:'استرجاع (العميل استرد فلوسه)',cmDel:'مسح',cmSure:'متأكد؟',cmPaidOn:'اتصرفت يوم',
    cmDup:'⚠ نفس المرجع ونفس النوع متسجل قبل كده',cmLate:'⚠ {r}: فاضل {d} يوم على آخر ميعاد للتقديم (60 يوم من دفع العميل)',cmExp:'⛔ {r}: عدّى 60 يوم من دفع العميل',cmRes:'⚠ {r}: مرفوضة، تقدر تعيد تقديمها مرة واحدة لحد {d}',cmMany:'⚠ عندك {n} مطالبات غلط في الدفعة دي. لو عدّوا 5 بيتخصم 10% من عمولات الدفعة كلها.',cmPayInfo:'الصرف المتوقع خلال 15 يوم عمل من تقديم الدفعة.',cmBadNo:'اكتب رقم المرجع',cmBadAmt:'اكتب المبلغ',cmCsv:'تنزيل الدفعة (ملف إكسل)',cmUpNote:'لو البيعة ترقية، بتاخد عمولة الترقية بس ومينفعش تاخد عمولة الإيجار معاها.',
    salCom:'العمولات المصروفة',salComE:'عمولات معتمدة لسه ما اتصرفتش',
    obT:'الالتزامات الشهرية',obSub:'إيجار، أقساط، فواتير، اشتراكات. بتتكرر كل شهر لوحدها.',obName:'الاسم',obAmt:'المبلغ',obDay:'يوم الاستحقاق',obAdd:'إضافة التزام',obPaidM:'اتدفع الشهر ده',obTot:'إجمالي الالتزامات',obLeft:'الباقي من المرتب بعد الالتزامات',obNone:'مفيش التزامات',obDue:'💳 {n} مستحق يوم {d} ({a})',obPay:'اتدفع',obEnd:'آخر شهر (اختياري)',
    lfT:'ملخص الشهر',lfOt:'أوفر الشهر',lfCom:'عمولات الدفعة',lfOb:'أقرب التزام',lfTk:'أقرب مهمة',lfNone:'—'});
  Object.assign(L.en,{nCom:'Commissions',cmT:'Commissions',cmSub:'Log each commission once the customer has paid. A monthly batch runs from the 16th to the 15th of the next month.',cmBatch:'Batch',cmFrom:'from',cmTo:'to',
    cmTot:'Total claimed',cmWait:'Awaiting verification',cmOk:'Approved',cmBad:'Needs attention',cmPaid:'Paid',cmN:'{n} entries',cmAdd:'Add commission',cmRef:'Reference type',cmNo:'Number',cmType:'Commission type',cmChg:'Eligible charge (incl. VAT, after discount)',cmPct:'Rate',cmAmt:'Commission',cmCat:'Car category',cmDays:'Billed days',cmRate:'Daily rate',cmManAmt:'Commission amount (leave empty if not known yet)',cmSaveOut:'Save and move to the work system',cmDisc:'Below the Wheels rate with an authorized discount (5%)',cmPay:'Customer payment date',cmNote:'Notes',cmSave:'Save',cmSaveMore:'Save and add another for the same reference',cmFin:'Rental finished',
    cmList:'Batch entries',cmNone:'No commissions in this batch',cmSt:'Status',sDraft:'Draft',sSub:'Submitted',sOk:'Approved',sBad:'Rejected / not verified',sPaid:'Paid',sRef:'Clawback (customer refund)',cmDel:'Delete',cmSure:'Sure?',cmPaidOn:'Paid on',
    cmDup:'⚠ Same reference and type already logged',cmLate:'⚠ {r}: {d} day(s) left to submit (60 days from customer payment)',cmExp:'⛔ {r}: more than 60 days since customer payment',cmRes:'⚠ {r}: rejected, you can resubmit once until {d}',cmMany:'⚠ {n} incorrect entries in this batch. Above 5, 10% is deducted from the whole batch.',cmPayInfo:'Expected payment within 15 working days of batch submission.',cmBadNo:'Enter the reference number',cmBadAmt:'Enter the amount',cmCsv:'Download batch (Excel CSV)',cmUpNote:'An upgrade sale gets upgrade commission only, not rental commission too.',
    salCom:'Commissions paid',salComE:'Approved commissions not paid yet',
    obT:'Monthly obligations',obSub:'Rent, instalments, bills, subscriptions. They repeat every month.',obName:'Name',obAmt:'Amount',obDay:'Due day',obAdd:'Add obligation',obPaidM:'Paid this month',obTot:'Total obligations',obLeft:'Left from salary after obligations',obNone:'No obligations',obDue:'💳 {n} due on {d} ({a})',obPay:'Paid',obEnd:'Last month (optional)',
    lfT:'This month',lfOt:'Month overtime',lfCom:'Batch commissions',lfOb:'Next obligation',lfTk:'Next task',lfNone:'—'});
  const CT=[['rn','Rental (4x4)',0],['up','Upgrade',10],['fc','Full Coverage',10],['ad','Additional Driver',10],['bs','Baby / child seat',10],['wf','Wi-Fi',10],['yd','Young Driver',5],['sd','Senior Driver',5],['oz','Out of Zone',5],['cb','Cross Border (UAE)',5]];
  const ctName=k=>(CT.find(x=>x[0]===k)||[k,k])[1];
  const ctPct=e=>e.type==='up'?(e.disc?5:10):((CT.find(x=>x[0]===e.type)||[0,0,0])[2]);
  const r3=v=>Math.round((+v||0)*1000)/1000;
  const comOf=e=>e.type==='rn'?r3(e.amt):r3((+e.chg||0)*ctPct(e)/100);
  let CM={list:[]},cmF=null,cmBatchM=null,cmDel='';
  const cmNorm=d=>{d=d||{};const n={list:d.list||[]};if(Array.isArray(d.img)&&d.img.length)n.img=d.img;if(d.codes&&Object.keys(d.codes).length)n.codes=d.codes;return n;};
  async function cmLoad(){try{if(typeof col==='undefined'||!col)return false;const g=await col.doc('coms').get();if(!g.exists)return false;const n=cmNorm(g.data());if(JSON.stringify(n)===JSON.stringify(CM))return false;CM=JSON.parse(JSON.stringify(n));return true;}catch(e){return false;}}
  async function cmSave(){try{await col.doc('coms').set(CM);}catch(e){}try{renderAll();}catch(e){}}
  const ymOf=d=>d.slice(0,7),prevM=m=>{const y=+m.slice(0,4),mm=+m.slice(5);return mm===1?(y-1)+'-12':y+'-'+pad(mm-1);},nextM=m=>{const y=+m.slice(0,4),mm=+m.slice(5);return mm===12?(y+1)+'-01':y+'-'+pad(mm+1);};
  const batchOf=d=>(+d.slice(8,10)>=16)?ymOf(d):prevM(ymOf(d));
  const batchRange=m=>[m+'-16',nextM(m)+'-15'];
  const eDay=e=>e.sub||e.mk||today();
  // the batch an entry belongs to: the one it was read or moved into, else the one its date falls in
  const bmOf=e=>e.bm||batchOf(eDay(e));
  const workAdd=(d,n)=>{let x=d,k=0;while(k<n){x=addD(x,1);const w=new Date(x+'T12:00:00').getDay();if(w!==5&&w!==6)k++;}return x;};
  const refTxt=e=>(e.ref||'RNT')+'-'+(e.no||'');
  function cmMount(){
    if(!$('#comCard')){const a=$('#salCard');if(!a)return;const c=h('div',{class:'card',id:'comCard',hidden:true});a.before(c);}
    if(!$('#oblCard')){const a=$('#accCard');if(!a)return;const c=h('div',{class:'card',id:'oblCard',hidden:true});a.before(c);}
    if(!SECTIONS.some(x=>x.id==='com'))SECTIONS.push({id:'com',icon:'💼',k:'nCom',cards:['comCard']});
  }
  function cmAlerts(list){
    const out=[],td=today();
    list.forEach(e=>{
      if((e.st==='draft'||!e.st)&&e.pay){const lim=addD(e.pay,60),left=Math.round((new Date(lim+'T12:00:00')-new Date(td+'T12:00:00'))/864e5);
        if(left<0)out.push(s('cmExp',{r:refTxt(e)}));else if(left<=10)out.push(s('cmLate',{r:refTxt(e),d:left}));}
      if(e.st==='bad'&&!e.resub&&e.stAt){const lim=workAdd(e.stAt,3);if(lim>=td)out.push(s('cmRes',{r:refTxt(e),d:lim}));}
    });
    const bad=list.filter(e=>e.st==='bad').length;if(bad>=4)out.push(s('cmMany',{n:bad}));
    return out;
  }
  function renderCom(){
    const c=$('#comCard');if(!c)return;
    const bm=cmBatchM||batchOf(today()),[b0,b1]=batchRange(bm);
    const list=CM.list.filter(e=>bmOf(e)===bm);
    const sum=f=>list.filter(f).reduce((a,e)=>a+(e.st==='ref'?-comOf(e):comOf(e)),0);
    const tile=(l,v,n,cls)=>h('div',{class:'cmk '+(cls||'')},h('small',{textContent:l}),h('b',{textContent:money(v)}),h('span',{class:'sub',textContent:s('cmN',{n:n})}));
    if(!cmF)cmF={ref:'RNT',no:'',type:'fc',chg:'',disc:false,cat:'',days:'',rate:'',amt:'',pay:today(),note:'',fin:false};
    const F=cmF;
    const inp=(k,ty,ph,st)=>h('input',{type:ty||'text',value:F[k]==null?'':F[k],placeholder:ph||'',step:ty==='number'?'0.001':null,min:ty==='number'?'0':null,style:st||'',oninput:e=>{F[k]=e.target.value;if(k==='chg'||k==='amt')upd();}});
    const fld=(l,el)=>h('div',{class:'fld'},h('label',{textContent:l}),el);
    const ref=h('select',{onchange:e=>{F.ref=e.target.value;}},h('option',{value:'RNT',textContent:'RNT (عقد)'}),h('option',{value:'RES',textContent:'RES (حجز)'}));ref.value=F.ref;
    const ty=h('select',{onchange:e=>{F.type=e.target.value;renderCom();}},CT.map(x=>h('option',{value:x[0],textContent:x[1]+(x[2]?' ('+x[2]+'%)':'')})));ty.value=F.type;
    const prevC=h('b',{class:'ot'});const upd=()=>{prevC.textContent=s('cmAmt')+': '+money(comOf(F))+(F.type!=='rn'?' ('+ctPct(F)+'%)':'');};upd();
    const dup=CM.list.some(e=>e.ref===F.ref&&String(e.no).trim()===String(F.no).trim()&&e.type===F.type&&F.no);
    const fields=[fld(s('cmRef'),ref),fld(s('cmNo'),inp('no','text','1048')),fld(s('cmType'),ty)];
    if(F.type==='rn'){fields.push(fld(s('cmCat'),h('input',{type:'text',value:F.cat||'',placeholder:'Haval',id:'cmCat',oninput:e=>{F.cat=e.target.value;}})),fld(s('cmDays'),inp('days','number')),fld(s('cmRate'),inp('rate','number')),fld(s('cmManAmt'),inp('amt','number')));}
    else fields.push(fld(s('cmChg'),inp('chg','number')));
    fields.push(fld(s('cmPay'),h('input',{type:'date',value:F.pay||'',onchange:e=>{F.pay=e.target.value;}})),fld(s('cmNote'),inp('note')));
    const msg=h('div',{class:'sub'});
    const doSave=async more=>{
      if(!String(F.no).trim()){msg.textContent=s('cmBadNo');return;}
      if(F.type==='rn'?!(+F.amt>0||(+F.days>0&&+F.rate>0)):!(+F.chg>0)){msg.textContent=s('cmBadAmt');return;}
      const e={id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),ref:F.ref,no:String(F.no).trim(),type:F.type,chg:F.type==='rn'?0:r3(F.chg),disc:F.type==='up'&&!!F.disc,cat:F.cat||'',days:+F.days||0,rate:r3(F.rate),amt:F.type==='rn'?r3(F.amt):0,pay:F.pay||'',note:(F.note||'').trim(),fin:!!F.fin,st:'draft',mk:today()};
      CM.list.push(e);cmBatchM=bmOf(e);
      cmF=more===true?Object.assign({},F,{type:'fc',chg:'',amt:'',note:'',disc:false}):null;
      await cmSave();
      if(more==='out'&&window.WHComUI)WHComUI.open(bmOf(e));
    };
    const form=h('details',{open:true,style:'margin-top:12px'},h('summary',{textContent:'➕ '+s('cmAdd'),style:'cursor:pointer;font-weight:800'}),
      h('div',{class:'grid2',style:'margin-top:8px'},...fields),
      F.type==='up'?h('label',{class:'row',style:'margin-top:6px'},h('input',{type:'checkbox',checked:!!F.disc,onchange:e=>{F.disc=e.target.checked;upd();}}),h('span',{textContent:s('cmDisc')})):'',
      F.type==='up'||F.type==='rn'?h('div',{class:'sub',style:'margin-top:4px',textContent:s('cmUpNote')}):'',
      h('label',{class:'row',style:'margin-top:6px'},h('input',{type:'checkbox',checked:!!F.fin,onchange:e=>{F.fin=e.target.checked;}}),h('span',{textContent:s('cmFin')})),
      h('div',{style:'margin-top:8px'},prevC),dup?h('div',{class:'warn',textContent:s('cmDup')}):'',
      h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'pri',textContent:s('cmSave'),onclick:()=>doSave(false)}),h('button',{textContent:s('cmSaveMore'),onclick:()=>doSave(true)}),window.WHComUI?h('button',{textContent:s('cmSaveOut'),onclick:()=>doSave('out')}):''),msg);
    const ST=[['draft','sDraft'],['sub','sSub'],['ok','sOk'],['bad','sBad'],['paid','sPaid'],['ref','sRef']];
    const rows=list.slice().sort((a,b)=>(eDay(b)).localeCompare(eDay(a))).map(e=>{
      const sel=h('select',{onchange:async ev=>{const v=ev.target.value;if(e.st==='bad'&&v==='sub')e.resub=true;e.st=v;e.stAt=today();if(v==='sub'&&!e.sub)e.sub=today();if(v==='paid'&&!e.paidOn)e.paidOn=today();await cmSave();}},ST.map(x=>h('option',{value:x[0],textContent:s(x[1])})));sel.value=e.st||'draft';
      return h('div',{class:'cmr st-'+(e.st||'draft')},
        h('div',{class:'row sp'},h('span',{class:'row'},h('b',{textContent:refTxt(e)}),window.WHComUI?WHComUI.tag(e):''),h('b',{class:e.st==='ref'?'bad':'ot',textContent:(e.st==='ref'?'-':'')+money(comOf(e))})),
        h('div',{class:'sub',textContent:ctName(e.type)+(e.type==='rn'?(e.cat?' • '+e.cat:'')+(e.days?' • '+e.days+'×'+e.rate:''):' • '+money(e.chg)+' × '+ctPct(e)+'%')+(e.pay?' • '+s('cmPay')+' '+e.pay:'')+(e.fin?' • ✓ '+s('cmFin'):'')+(e.note?' • '+e.note:'')}),
        h('div',{class:'row',style:'margin-top:6px'},sel,e.st==='paid'?h('input',{type:'date',value:e.paidOn||'',title:s('cmPaidOn'),onchange:async ev=>{e.paidOn=ev.target.value;await cmSave();}}):'',
          window.WHComUI?WHComUI.back(e):'',
          h('button',{textContent:cmDel===e.id?s('cmSure'):s('cmDel'),onclick:async()=>{if(cmDel!==e.id){cmDel=e.id;renderCom();return;}cmDel='';CM.list=CM.list.filter(x=>x!==e);await cmSave();}})));
    });
    const al=cmAlerts(list);
    const csv=()=>{const L2=[['Ref','Type','Charge','Rate %','Commission','Customer paid','Status','Notes'].join(',')].concat(list.map(e=>[refTxt(e),ctName(e.type),e.type==='rn'?'':e.chg,e.type==='rn'?'':ctPct(e),comOf(e),e.pay,s(({draft:'sDraft',sub:'sSub',ok:'sOk',bad:'sBad',paid:'sPaid',ref:'sRef'})[e.st||'draft']),'"'+String(e.note||'').replace(/"/g,'""')+'"'].join(',')));saveFile('commissions-'+bm+'.csv','﻿'+L2.join('\n'));};
    c.replaceChildren(
      h('div',{class:'row sp'},h('h2',{style:'margin:0',textContent:s('cmT')}),h('input',{type:'month',value:bm,onchange:e=>{if(e.target.value){cmBatchM=e.target.value;renderCom();}}})),
      h('div',{class:'sub',style:'margin:4px 0 10px',textContent:s('cmSub')}),
      h('div',{class:'sub',textContent:s('cmBatch')+' '+bm+': '+s('cmFrom')+' '+b0+' '+s('cmTo')+' '+b1+' • '+s('cmPayInfo')}),
      ...(window.WHComUI?[h('b',{class:'cmDue',textContent:WHComUI.due(bm)}),...WHComUI.top(bm,list)]:[]),
      h('div',{class:'cmks'},tile(s('cmTot'),sum(()=>true),list.length),tile(s('cmWait'),sum(e=>e.st==='sub'),list.filter(e=>e.st==='sub').length,'w'),tile(s('cmOk'),sum(e=>e.st==='ok'),list.filter(e=>e.st==='ok').length,'g'),tile(s('cmBad'),sum(e=>e.st==='bad'),list.filter(e=>e.st==='bad').length,'r'),tile(s('cmPaid'),sum(e=>e.st==='paid'),list.filter(e=>e.st==='paid').length,'g')),
      ...al.map(x=>h('div',{class:'warn',style:'margin-top:6px',textContent:x})),
      form,h('datalist',{id:'cmCats'},['Haval','Jeep','Pajero','PATROL','Sportage'].map(x=>h('option',{value:x}))),
      h('h3',{class:'dx-h',style:'margin-top:18px',textContent:s('cmList')}),
      ...(rows.length?rows:[h('div',{class:'sub',textContent:s('cmNone')})]),
      h('div',{class:'row',style:'margin-top:10px'},h('button',{textContent:s('cmCsv'),onclick:csv})));
  }
  window.WHCom={list:()=>CM.list,save:()=>cmSave(),redraw:()=>renderCom(),batch:()=>cmBatchM||batchOf(today()),show:m=>{cmBatchM=m;},due:m=>nextM(m),bmOf:e=>bmOf(e),com:e=>comOf(e),types:CT,
    states:()=>[['draft','sDraft'],['sub','sSub'],['ok','sOk'],['bad','sBad'],['paid','sPaid'],['ref','sRef']].map(x=>[x[0],s(x[1])]),
    photos:()=>CM.img||[],addPhotos:async a=>{CM.img=(CM.img||[]).concat(a);await cmSave();},codes:()=>CM.codes||{},setCode:async(k,v)=>{CM.codes=Object.assign({},CM.codes);if(v)CM.codes[k]=v;else delete CM.codes[k];await cmSave();}};
  const rnC=renderCom;renderCom=function(){rnC();const i=$('#cmCat');if(i)i.setAttribute('list','cmCats');};
  // commissions in the salary: paid ones count in the month they were paid
  const comPaidIn=mk=>CM.list.filter(e=>e.st==='paid'&&(e.paidOn||'').startsWith(mk)).reduce((a,e)=>a+comOf(e),0)-CM.list.filter(e=>e.st==='ref'&&(e.stAt||'').startsWith(mk)).reduce((a,e)=>a+comOf(e),0);
  const ppC=payParts;payParts=function(dates,xs,mk){const r=ppC.apply(this,arguments);if(mk){r.com=r3(comPaidIn(mk));r.total+=r.com;}else r.com=0;return r;};
  const rsC=renderSal;renderSal=function(){rsC.apply(this,arguments);try{
    const c=$('#salCard');if(!c||!hasPay())return;const p=monthPay(month),ap=CM.list.filter(e=>e.st==='ok').reduce((a,e)=>a+comOf(e),0);
    const tot=[...c.querySelectorAll('.sum')].find(e=>e.textContent.indexOf(t('payTot'))>=0);if(!tot)return;
    if(p.com)tot.before(h('div',{class:'sum'},h('span',{textContent:s('salCom')}),h('b',{class:'ok',textContent:money(p.com)})));
    if(ap>0)tot.after(h('div',{class:'sum sub'},h('span',{textContent:s('salComE')}),h('span',{textContent:money(ap)})));
  }catch(e){}};

  /* ================= v8: monthly obligations ================= */
  let OB={list:[]},obF={name:'',amt:'',day:1,to:''},obDel='';
  async function obLoad(){try{if(typeof col==='undefined'||!col)return false;const g=await col.doc('oblig').get();if(!g.exists)return false;const n={list:(g.data()||{}).list||[]};if(JSON.stringify(n)===JSON.stringify(OB))return false;OB=JSON.parse(JSON.stringify(n));return true;}catch(e){return false;}}
  async function obSave(){try{await col.doc('oblig').set(OB);}catch(e){}try{renderAll();}catch(e){}}
  const obIn=(o,mk)=>(!o.from||o.from<=mk)&&(!o.to||o.to>=mk);
  const obDate=(o,mk)=>{const n=new Date(+mk.slice(0,4),+mk.slice(5),0).getDate();return mk+'-'+pad(Math.min(n,Math.max(1,+o.day||1)));};
  function obNext(){const td=today(),mk=td.slice(0,7),c=[];[mk,nextM(mk)].forEach(m=>OB.list.forEach(o=>{if(!obIn(o,m)||(o.paid&&o.paid[m]))return;const d=obDate(o,m);if(d>=td||m===mk)c.push({o:o,d:d,m:m});}));c.sort((a,b)=>a.d.localeCompare(b.d));return c[0]||null;}
  function renderObl(){
    const c=$('#oblCard');if(!c)return;const mk=month,act=OB.list.filter(o=>obIn(o,mk));
    const tot=act.reduce((a,o)=>a+(+o.amt||0),0),sal=monthPay(mk).total;
    const rows=act.slice().sort((a,b)=>(+a.day)-(+b.day)).map(o=>h('div',{class:'cmr'+(o.paid&&o.paid[mk]?' st-paid':'')},
      h('div',{class:'row sp'},h('b',{textContent:o.name}),h('b',{textContent:money(+o.amt||0)})),
      h('div',{class:'row',style:'margin-top:4px'},h('span',{class:'sub',textContent:s('obDay')+' '+o.day+(o.to?' • → '+o.to:'')}),
        h('label',{class:'row'},h('input',{type:'checkbox',checked:!!(o.paid&&o.paid[mk]),onchange:async e=>{o.paid=o.paid||{};if(e.target.checked)o.paid[mk]=today();else delete o.paid[mk];await obSave();}}),h('span',{textContent:s('obPaidM')})),
        h('button',{textContent:obDel===o.id?s('cmSure'):s('cmDel'),onclick:async()=>{if(obDel!==o.id){obDel=o.id;renderObl();return;}obDel='';OB.list=OB.list.filter(x=>x!==o);await obSave();}}))));
    c.replaceChildren(h('h2',{textContent:s('obT')+' — '+mk}),h('div',{class:'sub',style:'margin-bottom:8px',textContent:s('obSub')}),
      ...(rows.length?rows:[h('div',{class:'sub',textContent:s('obNone')})]),
      h('div',{class:'sum',style:'margin-top:8px'},h('span',{textContent:s('obTot')}),h('b',{class:'bad',textContent:money(tot)})),
      hasPay()?h('div',{class:'sum'},h('b',{textContent:s('obLeft')}),h('b',{class:sal-tot<0?'bad':'ok',textContent:money(sal-tot)})):'',
      h('details',{style:'margin-top:10px'},h('summary',{textContent:'➕ '+s('obAdd'),style:'cursor:pointer;font-weight:800'}),
        h('div',{class:'grid2',style:'margin-top:8px'},
          h('div',{class:'fld'},h('label',{textContent:s('obName')}),h('input',{type:'text',value:obF.name,maxLength:40,oninput:e=>{obF.name=e.target.value;}})),
          h('div',{class:'fld'},h('label',{textContent:s('obAmt')}),h('input',{type:'number',min:0,step:0.001,value:obF.amt,oninput:e=>{obF.amt=e.target.value;}})),
          h('div',{class:'fld'},h('label',{textContent:s('obDay')}),h('input',{type:'number',min:1,max:31,value:obF.day,oninput:e=>{obF.day=e.target.value;}})),
          h('div',{class:'fld'},h('label',{textContent:s('obEnd')}),h('input',{type:'month',value:obF.to,onchange:e=>{obF.to=e.target.value;}}))),
        h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'pri',textContent:s('cmSave'),onclick:async()=>{if(!obF.name.trim()||!(+obF.amt>0))return;OB.list.push({id:'o'+Date.now().toString(36),name:obF.name.trim(),amt:r3(obF.amt),day:Math.min(31,Math.max(1,+obF.day||1)),from:today().slice(0,7),to:obF.to||'',paid:{}});obF={name:'',amt:'',day:1,to:''};await obSave();}}))));
  }
  // obligations due within 3 days on the home banner
  const alO=alerts;alerts=function(){const out=alO.apply(this,arguments);try{
    const al=cmAlerts(CM.list.filter(e=>bmOf(e)===batchOf(today())||e.st==='bad'||e.st==='draft'));al.slice(0,2).forEach(x=>out.push({c:'warn',t:x,b:s('nCom'),f:()=>go('com')}));}catch(e){}return out;};


  // ShiftPilot: extra time beyond the schedule must be logged there within 24h
  Object.assign(L.ar,{spX:'⏱ يوم {d} اشتغلت {m} زيادة عن جدولك. سجّلها على السيستم ← صفحة الوقت الإضافي خلال 24 ساعة.',spOk:'سجّلتها'});
  Object.assign(L.en,{spX:'⏱ On {d} you worked {m} beyond your schedule. Log it in the work system → My extra time within 24 hours.',spOk:'Logged'});
  const alS=alerts;alerts=function(){const out=alS.apply(this,arguments);try{
    const td=today(),seen=JSON.parse(localStorage.getItem('whspx')||'{}');
    [addD(td,-1),td].forEach(d=>{const pun=days[d]||[],pl=RS.plan[d];if(!pun.length||pun.__plan||pun.some(x=>x.o==null)||seen[d])return;
      const sa=window.WHSP&&WHSP.get().att[d];if(sa&&(sa.sent||sa.src==='sp'))return;
      const plan=pl&&!pl.off?minsOf(pl):0,ex=total(d).t-plan;if(ex<15)return;
      out.push({c:'warn',t:s('spX',{d:d.slice(5),m:hrsTxt(ex)}),b:s('spOk'),f:()=>{seen[d]=1;try{localStorage.setItem('whspx',JSON.stringify(seen));}catch(e){}renderRsBar();}});});
  }catch(e){}return out;};

  /* ================= v8: month summary on Home ================= */
  const rdL=renderDash;renderDash=function(){rdL.apply(this,arguments);try{
    const td=today(),mk=td.slice(0,7);let mo=0;Object.keys(days).filter(k=>k.startsWith(mk)).forEach(k=>{mo+=otOf(total(k).t,k);});mo+=xMonthTot(mk);
    const bl=CM.list.filter(e=>bmOf(e)===batchOf(td)),bc=bl.reduce((a,e)=>a+(e.st==='ref'?-comOf(e):comOf(e)),0);
    const td2=today(),n=[td2.slice(0,7),nextM(td2.slice(0,7))].flatMap(m=>expItems(m)).filter(x=>!x.pd&&x.e.cat!=='daily'&&x.due>=addD(td2,-31)).sort((a,b)=>a.due.localeCompare(b.due))[0]||null;const tk=Object.keys(tasks).map(id=>tasks[id]).filter(x=>!(x.type==='daily'?(x.done&&x.done[td]):x.fin)&&(x.type==='daily'||!x.date||x.date>=td)).sort((a,b)=>((a.type==='daily'?td:a.date)+pad(a.tm||0)).localeCompare((b.type==='daily'?td:b.date)+pad(b.tm||0)))[0];
    const it=(l,v,sub,go2)=>h('button',{class:'lfi',type:'button',onclick:()=>go(go2)},h('small',{textContent:l}),h('b',{textContent:v}),sub?h('span',{class:'sub',textContent:sub}):'');
    const box=h('div',{id:'lifeBox',class:'lfg'},it(s('lfCom'),money(bc),s('cmN',{n:bl.length}),'com'),it(s('lfOb'),n?n.e.title:s('lfNone'),n?n.due.slice(5)+' • '+money(n.e.amt):'','mon'),it(s('lfTk'),tk?tk.title:s('lfNone'),tk&&tk.tm!=null?hm(tk.tm):'','tk'));
    const tiles=$('#dash .tiles');if(tiles)tiles.after(h('div',{},h('h3',{class:'dx-h',style:'margin:14px 0 8px',textContent:s('lfT')}),box));
  }catch(e){}};
  const raC=renderAll;renderAll=function(){const r=raC.apply(this,arguments);try{renderCom();}catch(e){}return r;};
  async function obMigrate(){if(!OB.list.length||typeof col==='undefined'||!col)return;const ls=OB.list.slice();
    for(const o of ls){const id='e-'+(Date.now().toString(36)+Math.random().toString(36).slice(2,6));const e={title:o.name,cat:'commit',amt:+o.amt||0,rec:true,day:+o.day||1,sm:o.from||today().slice(0,7),em:o.to||'',paid:o.paid||{},note:''};await saveE(id,e);}
    OB={list:[]};try{await col.doc('oblig').set(OB);}catch(e){}}
  const cmTick=()=>Promise.all([cmLoad(),(!window.WHfresh||WHfresh())?obLoad():false]).then(([a,b])=>{if(b)obMigrate();if(a){try{renderAll();}catch(e){}}});


  /* ================= v10: one money-flow tab with a switch ================= */
  Object.assign(L.ar,{mvSegA:'الحركات',mvSegB:'المصروفات الثابتة',mvSegC:'العهدة',dsMore:'تفاصيل الأسبوع ومقارنة الشهور',
    icT:'أضف الدوام والتنبيهات لتقويم جوجل',icSub:'التطبيق مش بيقدر يبعتلك إشعار وهو مقفول. الحل: نزّل الملف ده وافتحه بتقويم جوجل، فيضيف شيفتات الأسبوعين الجايين والأقساط اللي عليك، والتقويم هو اللي هينبهك حتى لو التطبيق مقفول.',icB:'تنزيل ملف التقويم (.ics)',icN:'اتجهز {n} موعد',icNone:'مفيش مواعيد جاية في الجدول أو المصروفات',
    icShift:'دوام',icDue:'مستحق',icCom:'آخر يوم لتقديم عمولة',
    mrT:'تقارير الشهر على الدرايف',mrSub:'مع النسخة الاحتياطية، أول ما الشهر يخلص بيترفع في فولدر "Monthly Reports": تقرير الحضور، وكشف الراتب، ودفعة العمولات.',mrNow:'ارفع تقارير الشهر اللي فات دلوقتي',mrOk:'اترفعت تقارير {m} ✓',mrFail:'ماقدرتش أرفع التقارير. اتأكد من ربط الدرايف.'});
  Object.assign(L.en,{mvSegA:'Transactions',mvSegB:'Fixed expenses',mvSegC:'Petty cash',dsMore:'Week details and month comparison',
    icT:'Add shifts and reminders to Google Calendar',icSub:'The app cannot notify you while it is closed. Download this file and open it with Google Calendar: it adds the next two weeks of shifts and your due payments, and the calendar reminds you even when the app is closed.',icB:'Download calendar file (.ics)',icN:'{n} events ready',icNone:'No upcoming shifts or payments',
    icShift:'Shift',icDue:'Due',icCom:'Last day to submit commission',
    mrT:'Monthly reports on Drive',mrSub:'With the backup, once a month ends the attendance report, salary statement and commission batch are uploaded to the "Monthly Reports" folder.',mrNow:'Upload last month reports now',mrOk:'Reports for {m} uploaded ✓',mrFail:'Could not upload the reports. Check the Drive link.'});
  let mvView='a';
  function mvSeg(){
    let b=$('#mvSeg');if(!b){const sc=$('#monCard');if(!sc)return;b=h('div',{id:'mvSeg',class:'seg2'});sc.before(b);}
    b.replaceChildren(...[['a','mvSegA'],['b','mvSegB'],['c','mvSegC']].map(([k,l])=>h('button',{class:mvView===k?'sel':'',textContent:s(l),onclick:()=>{if(k==='c'){go('cus');return;}mvView=k;mvSeg();applyMv();}})));
  }
  function applyMv(){if(sec!=='mon')return;const m={monCard:'a',expCard:'b'};Object.keys(m).forEach(id=>{const e=$('#'+id);if(e)e.hidden=mvView!==m[id];});}
  // links that used to open the expenses tab now open the fixed-expenses view
  const goV=go;go=function(id){if(id==='exp')mvView='b';else if(id==='mon')mvView=mvView||'a';try{mvSeg();}catch(e){}return goV.apply(this,arguments);};
  const rnV=renderNav;renderNav=function(){rnV.apply(this,arguments);try{applyMv();}catch(e){}};

  /* ================= v10: shorter Home ================= */
  let dsOpen=false;
  const rdV=renderDash;renderDash=function(){rdV.apply(this,arguments);try{
    const d=$('#dash');if(!d)return;const kids=[...d.children];
    const i=kids.findIndex(e=>e.classList&&e.classList.contains('row')&&e.querySelector('button')&&e.textContent.indexOf(t('prev'))>=0);
    if(i<0)return;const det=h('details',{class:'dshx',ontoggle:e=>{dsOpen=e.target.open;}},h('summary',{textContent:'📊 '+s('dsMore')}));if(dsOpen)det.open=true;
    kids.slice(i).forEach(e=>det.append(e));d.append(det);
  }catch(e){}};

  /* ================= v10: calendar file so reminders work while the app is closed ================= */
  function icsBuild(){
    const td=today(),ev=[],z=n=>String(n).padStart(2,'0');
    const dt=(d,m)=>{const x=new Date(d+'T00:00:00');x.setMinutes(x.getMinutes()+m);return x.getFullYear()+z(x.getMonth()+1)+z(x.getDate())+'T'+z(x.getHours())+z(x.getMinutes())+'00';};
    const esc2=v=>String(v).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
    const add=(uid,st,en,title,alarm,allDay)=>{ev.push('BEGIN:VEVENT','UID:'+uid+'@mohamed-system','DTSTAMP:'+dt(td,0),allDay?'DTSTART;VALUE=DATE:'+st:'DTSTART:'+st,allDay?'DTEND;VALUE=DATE:'+en:'DTEND:'+en,'SUMMARY:'+esc2(title),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc2(title),'TRIGGER:-PT'+alarm+'M','END:VALARM','END:VEVENT');};
    for(let k=0;k<15;k++){const d=addD(td,k),p=RS.plan[d];if(!p||p.off||!p.p)continue;p.p.forEach((q,j)=>add('sh-'+d+'-'+j,dt(d,q.i),dt(d,q.o),'🕘 '+s('icShift')+' '+hm(q.i%1440)+' → '+hm(q.o%1440),45,false));}
    const cm=td.slice(0,7);[cm,nextM(cm)].forEach(m=>expItems(m).forEach(x=>{if(x.pd||x.e.cat==='daily'||x.due<td)return;const d0=x.due.replace(/-/g,''),d1=addD(x.due,1).replace(/-/g,'');add('ex-'+x.id+'-'+m,d0,d1,'💳 '+s('icDue')+': '+x.e.title+' '+raw(()=>money(x.e.amt)),24*60,true);}));
    CM.list.forEach(e=>{if((e.st||'draft')!=='draft'||!e.pay)return;const lim=addD(e.pay,60);if(lim<td)return;const d0=addD(lim,-3);add('cm-'+e.id,d0.replace(/-/g,''),addD(d0,1).replace(/-/g,''),'💼 '+s('icCom')+' '+refTxt(e)+' ('+lim+')',9*60,true);});
    const n=ev.filter(x=>x==='BEGIN:VEVENT').length;
    return {n:n,txt:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mohamed System//AR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-TIMEZONE:Asia/Muscat'].concat(ev,['END:VCALENDAR']).join('\r\n')};
  }
  function icsBox(){
    const c=$('#rostCard');if(!c||$('#icsBox'))return;const msg=h('div',{class:'sub',style:'margin-top:6px'});
    c.append(h('div',{id:'icsBox',style:'margin-top:22px;border-top:1px solid var(--bd);padding-top:14px'},h('b',{textContent:'🔔 '+s('icT')}),h('div',{class:'sub',style:'margin:4px 0 8px',textContent:s('icSub')}),
      h('button',{class:'pri',textContent:s('icB'),onclick:()=>{const r=icsBuild();if(!r.n){msg.textContent=s('icNone');return;}saveFile('mohamed-system-'+today()+'.ics',r.txt);msg.textContent=s('icN',{n:r.n});}}),msg));
  }
  const rrV=renderRost;renderRost=function(){rrV.apply(this,arguments);try{icsBox();}catch(e){}};

  /* ================= v10: monthly reports to Drive ================= */
  async function gPut(tok,parent,name,mime,data){
    const bd='whm'+Math.random().toString(36).slice(2);
    const body=new Blob(['--'+bd+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name:name,parents:[parent]})+'\r\n--'+bd+'\r\nContent-Type: '+mime+'\r\n\r\n',data,'\r\n--'+bd+'--']);
    return gApi('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:body},tok);
  }
  async function gSub(tok,parent,name){
    const q=encodeURIComponent("name='"+name.replace(/'/g,"\\'")+"' and '"+parent+"' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false");
    const l=await gApi('https://www.googleapis.com/drive/v3/files?q='+q+'&fields=files(id)',{},tok);
    if(l.files&&l.files.length)return l.files[0].id;
    return (await gApi('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name,mimeType:'application/vnd.google-apps.folder',parents:[parent]})},tok)).id;
  }
  function monthFiles(mk){
    const p0=period,m0=month;period='month';month=mk;
    try{
      const rep=raw(()=>repFile(repData())),sal=raw(()=>wrapDoc(t('salH')+' '+mk,salHTML(mk)));
      const bl=CM.list.filter(e=>bmOf(e)===mk);
      const csv='\uFEFF'+[['Ref','Type','Charge','Rate %','Commission','Customer paid','Status','Notes'].join(',')].concat(bl.map(e=>[refTxt(e),ctName(e.type),e.type==='rn'?'':e.chg,e.type==='rn'?'':ctPct(e),comOf(e),e.pay,e.st||'draft','"'+String(e.note||'').replace(/"/g,'""')+'"'].join(','))).join('\n');
      return [['attendance-report-'+mk+'.html','text/html',rep],['salary-statement-'+mk+'.html','text/html',sal],['commissions-batch-'+mk+'.csv','text/csv',csv]];
    }finally{period=p0;month=m0;}
  }
  window.WHMonthFiles=mk=>monthFiles(mk).map(f=>f[0]+':'+f[2].length);
  window.WHRep={files:mk=>monthFiles(mk),print:(html,name)=>printHtml(html,name),css:()=>RCSS};
  async function driveMonthly(tok,folder,force){
    const mk=prevM(today().slice(0,7));let done={};try{done=JSON.parse(localStorage.getItem('whgmon')||'{}');}catch(e){}
    if(done[mk]&&!force)return false;
    const root=await gSub(tok,folder,'Monthly Reports'),sub=await gSub(tok,root,mk);
    for(const f of monthFiles(mk))await gPut(tok,sub,f[0],f[1],new Blob([f[2]],{type:f[1]}));
    done[mk]=Date.now();try{localStorage.setItem('whgmon',JSON.stringify(done));}catch(e){}return true;
  }
  const drR=driveRoster;driveRoster=async function(tok,folder){await drR.apply(this,arguments);try{await driveMonthly(tok,folder,false);}catch(e){}};
  let mrMsg='';
  const rdD=renderDrive;renderDrive=function(){rdD.apply(this,arguments);try{
    const b=$('#driveBox');if(!b||!P.gClient)return;
    b.append(h('div',{style:'margin-top:16px'},h('b',{textContent:'📁 '+s('mrT')}),h('div',{class:'sub',style:'margin:4px 0 8px',textContent:s('mrSub')}),
      h('button',{textContent:s('mrNow'),onclick:async()=>{mrMsg='…';renderDrive();try{const tok=await gToken(true),folder=await gFolder(tok);await driveMonthly(tok,folder,true);mrMsg=s('mrOk',{m:prevM(today().slice(0,7))});}catch(e){mrMsg=s('mrFail');}renderDrive();}}),
      mrMsg?h('div',{class:'sub',style:'margin-top:6px',textContent:mrMsg}):''));
  }catch(e){}};

  /* ================= v6: fewer, merged tabs ================= */
  const MERGE=[
    {id:'dash',cards:['today','dash']},
    {id:'day',cards:['calCard','forgot']},
    {id:'set',cards:['setCard','bulkCard']},
    {id:'rost',cards:['rostCard']},
    {id:'tk',cards:['taskCard']},
    {id:'month',cards:['monthCard','report']},
    {id:'sal',cards:['salSeg','salCard','slipCard','yrCard']},
    {id:'mon',cards:['mvSeg','monCard','expCard']},
    {id:'acc',cards:['accCard','dbtCard','glCard']},
    {id:'com',cards:['comCard']}];
  const ALIAS={extra:'spx',cal:'day',dayed:'cal2',lv:'rost',rep:'month',yr:'sal',exp:'mon',cus:'mon',dbt:'acc',gl:'acc'};
  function mergeTabs(){
    try{mvSeg();}catch(e){}
    try{cmMount();}catch(e){}
    try{salSeg();}catch(e){}
    if(!SECTIONS.some(x=>x.id==='tk'))SECTIONS.push({id:'tk',icon:'✅',k:'nTk',cards:['taskCard']});
    SECTIONS.forEach(S=>{S.cards=S.cards.filter(c=>c!=='leaves'&&(c!=='bulkCard'||S.id==='set'));});
    MERGE.forEach(m=>{const S=SECTIONS.find(x=>x.id===m.id);if(!S)return;const extra=S.cards.filter(c=>m.cards.indexOf(c)<0&&c!=='rsBar');S.cards=(S.cards.indexOf('rsBar')>=0?['rsBar']:[]).concat(m.cards,extra);});
    for(let i=SECTIONS.length-1;i>=0;i--)if(ALIAS[SECTIONS[i].id])SECTIONS.splice(i,1);
    GROUPS.forEach(g=>{g.items=g.items.filter(id=>!ALIAS[id]);});
    const wk=GROUPS.find(g=>g.id==='work');if(wk)wk.items=['dash','day','rost','tk','month'];
    const me=GROUPS.find(g=>g.id==='me');if(me)me.items=['com','sal','mon','acc'];
    if(ALIAS[sec])sec=ALIAS[sec];
  }
  function orderCards(){
    SECTIONS.forEach(S=>{let prev=null;S.cards.forEach(c=>{const e=document.getElementById(c);if(!e)return;if(prev&&prev.nextElementSibling!==e)prev.after(e);prev=e;});});
  }
  const goM=go;
  // a tap on a day anywhere opens that day in the calendar, where it can be edited
  go=function(id){if(id==='dayed'&&window.WHDay){WHDay(selDate);return;}goM(ALIAS[id]||id);};
  const rnM=renderNav;
  renderNav=function(){if(ALIAS[sec])sec=ALIAS[sec];try{orderCards();}catch(e){}rnM.apply(this,arguments);try{const lv=$('#leaves');if(lv)lv.hidden=true;const f=$('#forgot');if(f&&sec==='day')f.hidden=!fgShow;if(sec!=='day')fgShow=false;applySal();}catch(e){}};
  let fgShow=false;const fgP=fgPrefill;fgPrefill=function(){fgShow=true;return fgP.apply(this,arguments);};
  try{
    Object.assign(T.ar,{nCom:'العمولات',nTk:'المهام',nDay:'الأيام والتسجيل',nRost:'جدول الدوام',nMonth:'الملخص والتقارير',nSal:'الراتب والسنة',nMon:'حركة الفلوس',nAcc:'الحسابات والأهداف'});
    Object.assign(T.en,{nCom:'Commissions',nTk:'Tasks',nDay:'Days & logging',nRost:'Work schedule',nMonth:'Summary & reports',nSal:'Salary & year',nMon:'Money flow',nAcc:'Accounts & goals'});
  }catch(e){}


  /* ================= v11: Home = short brief + a week-of-shifts list; no bulk edit ================= */
  Object.assign(L.ar,{wkT:'دوامات الأسبوع',wkNone:'مش متسجل',wkOff:'راحة',wkLv:'إجازة',wkNoP:'مفيش جدول',wkAct:'الفعلي',wkFromP:'من الجدول',wkSum:'{d} يوم شغل • {h} • إضافي {o}',wkTd:'النهارده'});
  Object.assign(L.en,{wkT:'This week\'s shifts',wkNone:'Not logged',wkOff:'Rest',wkLv:'Leave',wkNoP:'No schedule',wkAct:'Actual',wkFromP:'from schedule',wkSum:'{d} work days • {h} • extra {o}',wkTd:'Today'});
  let wkOpen=false;
  function weekList(){
    const ds=weekDates(),td=today();let wd=0,wt=0,wo=0;
    const rows=ds.map(d=>{
      const pl=RS.plan[d],pun=days[d]||[],tt=pun.length?total(d).t:0,ot=tt?otOf(tt,d):0,lv=leaves[d],fp=!!pun.__plan;
      if(tt){wd++;wt+=tt;wo+=ot;}
      const planTxt=lv?s('wkLv'):(pl?(pl.off?s('wkOff'):fmtP(pl)):(isOff(d)?s('wkOff'):s('wkNoP')));
      const act=tt?(dur(tt)+(fp?' 📋':'')):(d>td?'':s('wkNone'));
      return h('button',{type:'button',class:'wkr'+(d===td?' tdy':'')+((pl&&pl.off)||lv||(!pl&&isOff(d))?' off':'')+(pl&&pl.chg?' chg':''),onclick:()=>{selDate=d;go('dayed');}},
        h('div',{class:'wkd'},h('b',{textContent:dn(d,false)}),h('span',{class:'sub',textContent:(d===td?s('wkTd')+' • ':'')+d.slice(8)+'/'+d.slice(5,7)})),
        h('div',{class:'wkp'},h('span',{textContent:(pl&&pl.chg?'⚡ ':'')+planTxt}),act?h('span',{class:'sub',textContent:s('wkAct')+': '+act}):''),
        h('div',{class:'wko'+(ot>0?' ot':'')},ot>0?h('b',{textContent:'+'+dur(ot)}):''));
    });
    const nav=h('div',{class:'row sp',style:'margin:6px 0'},
      h('button',{textContent:t('prev'),onclick:()=>{weekOff--;renderDash();}}),
      h('div',{class:'sub',style:'text-align:center',textContent:ds[0].slice(5)+' → '+ds[6].slice(5)}),
      h('button',{textContent:t('next'),onclick:()=>{weekOff++;renderDash();}}));
    const det=h('details',{class:'dshx wkx',id:'wkList',ontoggle:e=>{wkOpen=e.target.open;}},
      h('summary',{},h('span',{textContent:'🗓 '+s('wkT')}),h('span',{class:'sub',style:'margin-inline-start:8px;font-weight:400',textContent:s('wkSum',{d:wd,h:dur(wt),o:dur(wo)})})),
      nav,weekOff?h('div',{class:'row',style:'justify-content:center;margin-bottom:6px'},h('button',{class:'sel',textContent:t('cur'),onclick:()=>{weekOff=0;renderDash();}})):'',
      h('div',{class:'wkl'},rows));
    if(wkOpen)det.open=true;return det;
  }
  const rdW=renderDash;renderDash=function(){rdW.apply(this,arguments);try{
    const d=$('#dash');if(!d)return;const more=d.querySelector(':scope > details.dshx');
    const keep=e=>e.tagName==='H2'||e.id==='plDash'||e.classList.contains('tiles')||e.classList.contains('ring')||e===more||!!(e.querySelector&&e.querySelector('#lifeBox'));
    if(more){const sm=more.querySelector('summary');[...d.children].filter(e=>!keep(e)).reverse().forEach(e=>sm.after(e));
      // the week navigation now lives in the week list
      [...more.children].forEach(e=>{if(e.classList.contains('row')&&e.querySelector('button')&&(e.textContent.indexOf(t('prev'))>=0||e.textContent.indexOf(t('cur'))>=0||!e.textContent.trim()))e.remove();});
      more.before(weekList());}
    else d.append(weekList());
  }catch(e){}};
  // bulk edit is gone (the schedule fills days by itself)
  const mtB=mergeTabs;mergeTabs=function(){mtB.apply(this,arguments);SECTIONS.forEach(S=>{S.cards=S.cards.filter(c=>c!=='bulkCard');});const b=$('#bulkCard');if(b)b.remove();};


  /* ================= v12: the company payslip (MAHD layout), month by month ================= */
  Object.assign(L.ar,{psT:'شيك المرتب من الشركة',psSub:'دخّل الأرقام زي ما هي في الشيك، والسيستم يحسب الصافي ويقارنه باللي عنده.',psAtt:'الحضور',psE:'الإضافات +',psD:'الخصومات −',
    ps_pres:'أيام الحضور',ps_half:'أنصاف أيام',ps_pl:'إجازة مدفوعة مستخدمة',ps_ul:'إجازة غير مدفوعة',ps_unused:'رصيد إجازة مش مستخدم',ps_wol:'اشتغلت في أيام إجازة بطلب',ps_paid:'إجمالي الأيام المدفوعة',
    ps_lwb:'بدل شغل في الإجازة',ps_ot:'أوفر تايم',ps_del:'توصيل',ps_com:'عمولات / حوافز',ps_alw:'بدلات',ps_oe:'إضافات أخرى',
    ps_adv:'سلف',ps_mon:'خصومات شهرية',ps_fine:'مخالفات مرور',ps_car:'إيجار سيارة',ps_util:'كهرباء ومية السكن',ps_od:'خصومات أخرى',
    psBasic:'الأساسي',psDaily:'اليومية (الأساسي ÷ 30)',psBP:'أساسي الأيام المدفوعة',psTE:'إجمالي الإضافات',psTD:'إجمالي الخصومات',psNet:'الصافي المستحق',psNetP:'الصافي المكتوب في الشيك',psNetBad:'الصافي المكتوب مختلف عن الحساب بـ {v}. راجع الأرقام.',
    psNote:'ملاحظات الشيك',psSave:'حفظ الشيك',psSaved:'اتحفظ ✓ والمبلغ المستلم اتسجل {v}',psDel:'مسح الشيك',psSure:'متأكد؟ دوس تاني',
    psCmp:'مقارنة مع السيستم',psCol:['البند','الشيك','السيستم','الفرق'],psRest:'أيام الراحة',psOtS:'الأوفر تايم',psComS:'العمولات المصروفة',psBas:'الأساسي',
    psIn:'سجّل الصافي كدخل (راتب) في حركة الفلوس',psInD:'تاريخ الاستلام',psInOk:'اتسجل في حركة الفلوس ✓',psInHas:'الراتب متسجل كدخل للشهر ده',psAdvT:'السلف المخصومة',psAdvN:'لو السلفة متسجلة عندك في الديون، سجّل دفعة بنفس المبلغ عشان تتقفل.',psOpen:'تفاصيل الشيك',psNone:'لسه مدخلتش شيك الشهر ده'});
  Object.assign(L.en,{psT:'Company payslip',psSub:'Enter the numbers as printed on the payslip; the app works out the net and compares it with its own figures.',psAtt:'Attendance',psE:'Earnings +',psD:'Deductions −',
    ps_pres:'Present days',ps_half:'Half days',ps_pl:'Paid leave used',ps_ul:'Unpaid leave',ps_unused:'Unused leave credit',ps_wol:'Worked on leave days (on request)',ps_paid:'Total paid days',
    ps_lwb:'Leave work bonus',ps_ot:'Overtime',ps_del:'Delivery',ps_com:'Commission / incentives',ps_alw:'Allowances',ps_oe:'Other earnings',
    ps_adv:'Advances',ps_mon:'Monthly deductions',ps_fine:'Traffic fine',ps_car:'Car rent',ps_util:'Apartment electricity & water',ps_od:'Other deductions',
    psBasic:'Basic salary',psDaily:'Daily amount (basic ÷ 30)',psBP:'Basic for paid days',psTE:'Total earnings',psTD:'Total deductions',psNet:'Net payable',psNetP:'Net printed on the payslip',psNetBad:'The printed net differs from the sum by {v}. Check the numbers.',
    psNote:'Payslip notes',psSave:'Save payslip',psSaved:'Saved ✓ and the received amount set to {v}',psDel:'Delete payslip',psSure:'Sure? Tap again',
    psCmp:'Compared with the app',psCol:['Item','Payslip','App','Diff'],psRest:'Rest days',psOtS:'Overtime',psComS:'Commissions paid',psBas:'Basic',
    psIn:'Log the net as income (salary) in money flow',psInD:'Date received',psInOk:'Logged in money flow ✓',psInHas:'Salary already logged as income for this month',psAdvT:'Advances deducted',psAdvN:'If the advance is in your debts, record a payment of the same amount so it closes.',psOpen:'Payslip details',psNone:'No payslip entered for this month yet'});
  const PSA=['pres','half','pl','ul','unused','wol','paid'],PSE=['lwb','ot','del','com','alw','oe'],PSD=['adv','mon','fine','car','util','od'];
  let PS={m:{}},psF=null,psFm='',psMsg='',psDelA=false,psInDate=today(),psOpenS=true;
  async function psLoad(){try{if(typeof col==='undefined'||!col)return false;const g=await col.doc('slips').get();if(!g.exists)return false;const n={m:(g.data()||{}).m||{}};if(JSON.stringify(n)===JSON.stringify(PS))return false;PS=JSON.parse(JSON.stringify(n));return true;}catch(e){return false;}}
  async function psSave(){try{if(col)await col.doc('slips').set(PS);}catch(e){}}
  const sumK=(o,ks)=>r3(ks.reduce((a,k)=>a+(+o[k]||0),0));
  function psCalc(f){const basic=+f.basic||P.salary||0,daily=basic/30,paid=f.paid===''||f.paid==null?30:+f.paid,bp=r3(daily*paid),te=sumK(f,PSE),tdd=sumK(f,PSD);return {basic:basic,daily:daily,bp:bp,te:te,td:tdd,net:r3(bp+te-tdd)};}
  function psBlank(mk){const o={basic:P.salary||'',note:'',netP:''};PSA.concat(PSE,PSD).forEach(k=>o[k]='');o.paid=30;return o;}
  function psCard(){
    const mk=month;if(psFm!==mk){psF=Object.assign(psBlank(mk),PS.m[mk]||{});psFm=mk;psMsg='';psRMsg='';psDelA=false;}
    const f=psF,c=psCalc(f),has=!!PS.m[mk];
    const num=k=>h('label',{class:'psf'},h('span',{textContent:s('ps_'+k)}),h('input',{type:'number',step:'any',min:0,inputmode:'decimal',value:f[k]===''||f[k]==null?'':f[k],oninput:e=>{f[k]=e.target.value;psTot();}}));
    const tot=h('div',{id:'psTot'});
    function psTot(){const c=psCalc(f),R=(l,v,cl)=>h('div',{class:'sum'},h('span',{textContent:l}),h('b',{class:cl||'',textContent:v}));
      const kids=[R(s('psDaily'),money(c.daily)),R(s('psBP')+' ('+(f.paid===''?30:f.paid)+')',money(c.bp)),R(s('psTE'),money(c.te),'ok'),R(s('psTD'),money(c.td),'bad'),
        h('div',{class:'sum',style:'border-top:1px solid var(--bd);margin-top:4px;padding-top:8px;font-size:18px'},h('b',{textContent:s('psNet')}),h('b',{class:'ok',textContent:money(c.net)}))];
      if(f.netP!==''&&f.netP!=null&&Math.abs(+f.netP-c.net)>0.0005)kids.push(h('div',{class:'warn',textContent:s('psNetBad',{v:money(r3(+f.netP-c.net))})}));
      tot.replaceChildren(...kids);}
    psTot();
    const body=h('div',{},
      h('div',{class:'sub',style:'margin-bottom:8px',textContent:s('psSub')}),
      h('div',{class:'row',style:'margin-bottom:10px'},
        h('button',{class:'pri',disabled:psBusyR,textContent:psBusyR?s('psReading'):s('psRead'),onclick:()=>{let fi=$('#psFile');if(!fi){fi=h('input',{type:'file',id:'psFile',accept:'image/*,application/pdf',style:'display:none',onchange:e=>{const fl=e.target.files[0];e.target.value='';if(fl)uploadSlip(month,fl);}});document.body.append(fi);}fi.click();}}),
        (pays[mk]||{}).aid&&(pays[mk]||{}).ct!=='application/pdf'?h('button',{textContent:s('psReadUp'),onclick:async()=>{try{const b=await (await fetch('/_blob/'+pays[mk].aid)).blob();psReadFile(new File([b],'slip',{type:b.type||'image/jpeg'}),mk);}catch(e){psRMsg=s('psReadFail');renderSlip();}}}):''),
      psRMsg?h('div',{class:'sub',style:'margin:0 0 8px;white-space:pre-line;font-weight:600',textContent:psRMsg}):'',
      h('div',{class:'psg'},h('label',{class:'psf'},h('span',{textContent:s('psBasic')}),h('input',{type:'number',step:'any',min:0,value:f.basic,oninput:e=>{f.basic=e.target.value;psTot();}}))),
      h('h3',{class:'psh',textContent:s('psAtt')}),h('div',{class:'psg'},PSA.map(num)),
      h('h3',{class:'psh ok',textContent:s('psE')}),h('div',{class:'psg'},PSE.map(num)),
      h('h3',{class:'psh bad',textContent:s('psD')}),h('div',{class:'psg'},PSD.map(num)),
      tot,
      h('div',{class:'psg',style:'margin-top:8px'},h('label',{class:'psf'},h('span',{textContent:s('psNetP')}),h('input',{type:'number',step:'any',min:0,value:f.netP,oninput:e=>{f.netP=e.target.value;psTot();}}))),
      h('label',{class:'dx-chk',style:'margin-top:10px'},h('input',{type:'checkbox',checked:psFlowOn,onchange:e=>{psFlowOn=e.target.checked;}}),h('span',{textContent:s('psFlow')})),
      h('div',{class:'sub',textContent:s('psFlowN',{v:money(c.net)})}),
      h('div',{class:'row',style:'margin-top:6px'},h('label',{class:'psf',style:'min-width:150px'},h('span',{textContent:s('psInD')}),h('input',{type:'date',value:psInDate,onchange:e=>{if(e.target.value)psInDate=e.target.value;}}))),
      h('textarea',{rows:2,placeholder:s('psNote'),style:'width:100%;margin-top:8px',value:f.note||'',oninput:e=>{f.note=e.target.value;}}),
      h('div',{class:'row',style:'margin-top:8px'},
        h('button',{class:'pri',textContent:s('psSave'),onclick:async()=>{await psStore(mk,f);renderSlip();}}),
        has?h('button',{class:psDelA?'out':'',textContent:psDelA?s('psSure'):s('psDel'),onclick:async()=>{if(!psDelA){psDelA=true;renderSlip();return;}delete PS.m[mk];psFm='';await psSave();renderSlip();}}):''),
      psMsg?h('div',{class:'sub',style:'margin-top:6px;white-space:pre-line;font-weight:600',textContent:psMsg}):'');
    const out=h('div',{class:'psbox'},h('h2',{style:'margin:0 0 6px',textContent:'🧾 '+s('psT')+' — '+mk}));
    const det=h('details',{class:'dshx',style:'margin-top:0;border-top:0;padding-top:0',ontoggle:e=>{psOpenS=e.target.open;}},h('summary',{textContent:has?s('psOpen'):s('psNone')}),body);if(psOpenS||!has)det.open=true;
    out.append(det);
    if(has)out.append(psCmp(mk));
    return out;
  }
  /* save the payslip of a month: its numbers, the received amount and (when ticked) the money flow */
  async function psStore(mk,f,auto){
    const o={};Object.keys(f).forEach(k=>{o[k]=(k==='note')?String(f[k]||'').slice(0,400):(f[k]===''||f[k]==null?'':r3(f[k]));});
    PS.m[mk]=o;const c=psCalc(o);await psSave();try{await savePay(mk,{rec:c.net});}catch(e){}
    psMsg=s('psSaved',{v:money(c.net)});
    if(!psFlowOn)return;
    // saved without being asked: a salary typed by hand around the pay day is not logged a second time
    const pay=payDate(mk);
    if(auto&&Object.keys(mny).some(i=>{const x=mny[i];return x.k==='in'&&x.cat==='salary'&&(x.note||'').indexOf('🧾')!==0&&x.date>=addD(pay,-5)&&x.date<=addD(pay,10);})){psMsg+='\n'+s('psFlowDup');return;}
    try{const r=await psFlowSave(mk,o);psMsg+='\n'+s('psFlowOk',{g:money(r.g),d:money(r.d)});}catch(e){}
  }
  const payDate=mk=>nextM(mk)+'-'+pad(+P.payDay||1);
  /* every saved payslip: numbers (doc slips) and the month's received amount, note and photo (docs p-<month>) */
  const psMonths=()=>Array.from(new Set(Object.keys(PS.m).concat(Object.keys(pays).filter(m=>{const x=pays[m];return x&&(x.rec!=null||x.aid||x.note);})))).sort();
  async function psClear(){
    const ms=psMonths(),ph=ms.map(m=>(pays[m]||{}).aid).filter(Boolean);
    PS={m:{}};psFm='';ms.forEach(m=>{delete pays[m];});
    if(col){await psSave();for(const m of ms){try{await col.doc('p-'+m).delete();}catch(e){}}}else saveLocal();
    let A=null;try{A=await claude.use('assets');}catch(e){}
    if(A)for(const id of ph){try{await A.delete(id);}catch(e){}}
    psClrA=false;renderAll();psClrMsg=s('psClrOk',{n:ms.length});renderSlip();psClrMsg='';
  }
  let psClrA=false,psClrMsg='';
  function psClrBox(){
    const ms=psMonths();if(!ms.length)return psClrMsg?h('div',{class:'sub',style:'margin-top:14px;font-weight:600',textContent:psClrMsg}):'';
    return h('div',{style:'margin-top:16px;padding-top:12px;border-top:1px solid var(--bd)'},
      h('button',{id:'psClr',type:'button',class:psClrA?'out':'',textContent:psClrA?s('psClrQ',{m:ms.join('، ')}):s('psClr',{n:ms.length}),onclick:()=>{if(!psClrA){psClrA=true;renderSlip();return;}psClear();}}),
      h('div',{class:'sub',style:'margin-top:6px',textContent:s('psClrN')}));
  }
  function psCmp(mk){
    const o=PS.m[mk],c=psCalc(o),p=monthPay(mk),st=offStats(mk);
    const rows=[];const row=(l,a,b,isM)=>{const d=(a===''||a==null||b==null)?null:r3(+a-b);rows.push(h('tr',{},h('td',{textContent:l}),h('td',{textContent:a===''||a==null?'—':(isM?money(+a):String(+a))}),h('td',{textContent:b==null?'—':(isM?money(b):String(b))}),h('td',{class:d==null||Math.abs(d)<0.0005?'':(d<0?'bad':'ot'),textContent:d==null?'':(Math.abs(d)<0.0005?'✓':(d>0?'+':'')+(isM?money(d):String(d)))})));};
    row(s('psBas'),c.bp,r3(p.base-(p.abs||0)),true);
    row(s('psOtS'),o.ot===''?0:o.ot,r3((p.o1+p.o2+p.ex)*P.otRate),true);
    row(s('psComS'),o.com===''?0:o.com,r3(p.com||0),true);
    row(s('psRest'),(+o.pl||0)+(+o.ul||0),st.taken,false);
    row(s('psNet'),c.net,r3(p.total),true);
    const box=h('div',{style:'margin-top:12px'},h('h3',{class:'psh',textContent:s('psCmp')}),h('div',{class:'tw'},h('table',{class:'pst'},h('thead',{},h('tr',{},s('psCol').map(x=>h('th',{textContent:x})))),h('tbody',{},rows))));
    const has=Object.keys(mny).some(i=>mny[i].k==='in'&&mny[i].cat==='salary'&&(mny[i].note||'').indexOf('['+mk+']')>=0);
    if(has)box.append(h('div',{class:'sub',style:'margin-top:8px',textContent:'✓ '+s('psInHas')}));
    if(+o.adv>0)box.append(h('div',{class:'sub',style:'margin-top:8px',textContent:s('psAdvT')+': '+money(+o.adv)+' — '+s('psAdvN')}));
    return box;
  }

  Object.assign(L.ar,{psRead:'📷 ارفع شيك الراتب',psPdf:'الملف اتحفظ. ملفات PDF مابتتقريش، ارفع صورة للشيك أو اكتب الأرقام بإيدك.',psAuto:'اتقرا {n} بند من شيك شهر {m}، والمجموع مطابق للمكتوب، فاتحفظ لوحده ✓ الصافي {v}',psFlowDup:'الراتب متسجل قبل كده في حركة الفلوس، فماتسجلش تاني.',psClr:'🗑 مسح كل شيكات الراتب القديمة ({n})',psClrQ:'متأكد؟ هيتمسح: {m}. دوس تاني',psClrN:'بيمسح أرقام الشيك وصورته والمبلغ المستلم والملاحظة. حركة الفلوس بتفضل زي ما هي.',psClrOk:'اتمسحت شيكات {n} شهر ✓',psReadUp:'📷 اقرأ الصورة المرفوعة',psReading:'بقرا الشيك… (أول مرة بتاخد دقيقة)',psReadOk:'اتقرا {n} بند من الشيك لشهر {m}. راجع الأرقام، ولو تمام دوس "حفظ الشيك".',psReadMiss:'مجموع اللي اتقرا مش زي الإجمالي المكتوب في الشيك ({w}). في بند ماتقراش، راجعه بإيدك.',psReadFail:'ماقدرتش أقرا الصورة. جرّب صورة أوضح (مش سكرين شوت مصغرة) أو دخّل الأرقام بإيدك.',
    psFlow:'سجّلهم في حركة الفلوس (دخل الراتب + كل خصم كمصروف)',psFlowN:'لما تحفظ: الراتب الإجمالي هيتسجل دخل، وكل خصم هيتسجل مصروف لوحده، والصافي = {v}. لو حفظت تاني بيتعدلوا مش بيتكرروا.',psFlowOk:'اتسجل في حركة الفلوس: دخل {g} وخصومات {d} ✓',psGross:'راتب الشركة'});
  Object.assign(L.en,{psRead:'📷 Upload the payslip',psPdf:'File saved. PDF files cannot be read; upload a photo of the payslip or type the numbers.',psAuto:'Read {n} lines from the {m} payslip. They add up to the printed totals, so it was saved ✓ Net {v}',psFlowDup:'The salary is already in money flow, so it was not logged again.',psClr:'🗑 Delete all old payslips ({n})',psClrQ:'Sure? This deletes: {m}. Tap again',psClrN:'Deletes the payslip numbers, its photo, the received amount and the note. Money flow stays as it is.',psClrOk:'Payslips of {n} month(s) deleted ✓',psReadUp:'📷 Read the uploaded photo',psReading:'Reading the payslip… (first time takes a minute)',psReadOk:'Read {n} lines from the {m} payslip. Check the numbers, then tap "Save payslip".',psReadMiss:'What was read does not add up to the printed total ({w}). A line was missed; check it by hand.',psReadFail:'Could not read the photo. Try a clearer image (not a small screenshot) or type the numbers.',
    psFlow:'Log them in money flow (salary income + each deduction as an expense)',psFlowN:'On save: the gross salary is logged as income and each deduction as its own expense; net = {v}. Saving again updates them instead of adding twice.',psFlowOk:'Logged in money flow: income {g}, deductions {d} ✓',psGross:'Company salary'});
  function psParse(ws){
    ws=ws.filter(w=>w&&w.text&&w.text.trim()).map(w=>Object.assign({},w,{t:w.text.trim().toLowerCase().replace(/[^a-z0-9.]/g,''),yc:(w.y0+w.y1)/2,hh:Math.max(8,w.y1-w.y0)}));
    const sameRow=(a,b)=>Math.abs(a.yc-b.yc)<Math.max(a.hh,b.hh)*0.7;
    const seq=toks=>{for(const w of ws){if(w.t!==toks[0])continue;let cur=w,ok=true;for(let i=1;i<toks.length;i++){const n=ws.filter(x=>x!==cur&&x.t===toks[i]&&sameRow(x,cur)&&x.x0>cur.x0&&x.x0-cur.x1<cur.hh*4).sort((a,b)=>a.x0-b.x0)[0];if(!n){ok=false;break;}cur=n;}if(ok)return cur;}return null;};
    const isNum=w=>/^(OMR)?\s*\d[\d,]*(\.\d+)?$/i.test(w.text.trim())&&/^(omr)?\d+(\.\d+)?$/.test(w.t)&&!/^(19|20)\d\d$/.test(w.t.replace('omr',''));
    const sp=Math.min(...ws.filter(w=>['deductions','employee','advances','month'].indexOf(w.t)>=0).map(w=>w.x0),1e9)-5;
    const valAfter=(lab,att)=>{const left=lab.x1<sp;const n=ws.filter(x=>x.x0>lab.x1&&(!left||x.x1<sp+20)&&Math.abs(x.yc-lab.yc)<lab.hh*0.8&&isNum(x)).sort((a,b)=>Math.abs(a.yc-lab.yc)-Math.abs(b.yc-lab.yc)||a.x0-b.x0)[0];if(!n)return '';let s=n.t.replace('omr','');let v=parseFloat(s);if(isNaN(v))return '';if(att&&s.indexOf('.')<0&&v>=10&&v%10===0&&v<=310)v=v/10>31?v:(v<=31&&ws.some(x=>/^\d+\.\d$/.test(x.t))?v/10:v);return v;};
    const L={pres:['present','days'],half:['half','days'],pl:['paid','leave','used'],ul:['unpaid','leave'],unused:['unused','leave'],wol:['worked','on','leave'],paid:['total','paid','days'],
      lwb:['leave','work','bonus'],ot:['overtime'],del:['delivery'],com:['commission'],alw:['allowances'],oe:['other','earnings'],
      adv:['advances'],mon:['monthly','deductions'],fine:['traffic','fine'],car:['car','rent'],util:['electricity'],od:['others'],netP:['net','payable'],basic:['basic','salary'],tE:['total','earnings'],tD:['total','deductions']};
    const ATT=['pres','half','pl','ul','unused','wol'];const o={},found=[];
    Object.keys(L).forEach(k=>{const lab=seq(L[k]);if(!lab){o[k]='';return;}const v=valAfter(lab,ATT.indexOf(k)>=0);o[k]=v;if(v!=='')found.push(k);});
    const MO=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];let mk='';
    for(const w of ws){const i=MO.indexOf(w.t.slice(0,3));if(i<0||w.t.length>9)continue;const y=ws.find(x=>/^20\d\d$/.test(x.t)&&sameRow(x,w)&&x.x0>w.x1&&x.x0-w.x1<w.hh*3);if(y){mk=y.t+'-'+String(i+1).padStart(2,'0');break;}}
    const nl=seq(['notes']);let note='';if(nl){const below=ws.filter(x=>x.y0>nl.y1-2&&x.y0<nl.y1+nl.hh*6&&x.x0>=nl.x0-nl.hh).sort((a,b)=>(Math.abs(a.yc-b.yc)<a.hh*0.6?a.x0-b.x0:a.yc-b.yc));note=below.map(x=>x.text).join(' ').trim();}
    return {mk:mk,f:o,found:found,note:note};
  }

  let psFlowOn=true,psBusyR=false,psRMsg='';
  const PSCAT={adv:'other',mon:'other',fine:'other',car:'transport',util:'bills',od:'other'};
  async function psReadFile(file,mkHint){
    if(psBusyR)return null;psBusyR=true;psMsg='';psRMsg=s('psReading');try{renderSlip();}catch(e){}
    try{const ws=await ocrWords(file),r=psParse(ws);if(r.found.length<3)throw new Error('few');
      const mk=r.mk||mkHint||month;if(mk!==month){month=mk;try{$('#month').value=month;}catch(e){}}
      psF=Object.assign(psBlank(mk),PS.m[mk]||{});Object.keys(r.f).forEach(k=>{if(k==='tE'||k==='tD')return;if(r.f[k]!=='')psF[k]=r.f[k];});if(r.note)psF.note=r.note;psFm=mk;psOpenS=true;
      let msg=s('psReadOk',{n:r.found.filter(k=>k!=='tE'&&k!=='tD').length,m:mk});
      const c=psCalc(psF),bad=[];if(r.f.tE!==''&&Math.abs(+r.f.tE-c.te)>0.006)bad.push(s('psTE')+' '+r.f.tE);if(r.f.tD!==''&&Math.abs(+r.f.tD-c.td)>0.006)bad.push(s('psTD')+' '+r.f.tD);
      if(bad.length)msg+='\n⚠️ '+s('psReadMiss',{w:bad.join('، ')});
      psInDate=payDate(mk)<today()?payDate(mk):today();
      // month, both totals and the net were read and agree with the lines: nothing to review
      if(!bad.length&&r.mk&&r.f.tE!==''&&r.f.tD!==''&&r.f.netP!==''&&Math.abs(+r.f.netP-c.net)<=0.006){await psStore(mk,psF,true);msg=s('psAuto',{n:r.found.filter(k=>k!=='tE'&&k!=='tD').length,m:mk,v:money(c.net)});}
      psRMsg=msg;psBusyR=false;try{renderAll();}catch(e){}return mk;
    }catch(e){psBusyR=false;psRMsg=s('psReadFail');try{renderSlip();}catch(x){}return null;}
  }
  // uploading the payslip photo reads it straight away and files it under the payslip's own month
  const upS=uploadSlip;uploadSlip=async function(mk,file){let m2=mk;try{if(file&&/^image\//.test(file.type)){const r=await psReadFile(file,mk);if(r)m2=r;}else if(file&&file.type==='application/pdf'){psMsg='';psRMsg=s('psPdf');}}catch(e){}return upS.call(this,m2,file);};
  async function psFlowSave(mk,o){
    const tag='['+mk+']',old=Object.keys(mny).filter(i=>(mny[i].note||'').indexOf('🧾')===0&&(mny[i].note||'').indexOf(tag)>=0);if(old.length)await delM(old);
    const c=psCalc(o),dt=psInDate||today(),gross=r3(c.bp+c.te);
    if(gross>0)await saveM(mid(),{k:'in',date:dt,amt:gross,acc:'',cat:'salary',note:'🧾 '+s('psGross')+' '+tag});
    for(const k of PSD){const v=+o[k]||0;if(v>0)await saveM(mid(),{k:'ou',date:dt,amt:r3(v),acc:'',cat:PSCAT[k]||'other',note:'🧾 '+s('ps_'+k)+' '+tag});}
    return {g:gross,d:c.td};
  }
  const rsl=renderSlip;renderSlip=function(){rsl.apply(this,arguments);try{const c=$('#slipCard');if(!c)return;const o=$('#psBox');if(o)o.remove();const b=psCard();b.id='psBox';c.prepend(b);const x=psClrBox();if(x)c.append(x);}catch(e){console.error(e);}};
  // backups carry the schedule, commissions and payslips too
  const bkD=bkData;bkData=function(){const o=JSON.parse(bkD.apply(this,arguments));o.docs={roster:RS,coms:CM,slips:PS};return JSON.stringify(o);};
  window.WHDocsRestore=async function(d){if(!d||typeof d!=='object'||typeof col==='undefined'||!col)return;
    try{if(d.roster&&d.roster.plan){RS={weeks:d.roster.weeks||[],plan:d.roster.plan||{}};await col.doc('roster').set(RS);}}catch(e){}
    try{if(d.coms&&Array.isArray(d.coms.list)){CM=cmNorm(d.coms);await col.doc('coms').set(CM);}}catch(e){}
    try{if(d.slips&&d.slips.m){PS={m:d.slips.m};await col.doc('slips').set(PS);}}catch(e){}
    try{renderAll();}catch(e){}};
  const psTick=()=>psLoad().then(ch=>{if(ch){psFm='';try{renderSlip();}catch(e){}}});


  /* ================= v13: when the money actually arrives (salary on the 1st, commission 15th-25th) ================= */
  const PD=()=>+P.payDay||1,CF=()=>+P.comFrom||15,CT2=()=>+P.comTo||25;
  Object.assign(L.ar,{cmPayInfo:'الدفعة بتتصرف من يوم 15 لـ 25 في الشهر اللي بتقفل فيه.'});Object.assign(L.en,{cmPayInfo:'The batch is paid between the 15th and 25th of the month it closes in.'});
  Object.assign(T.ar,{mnSal:'المرتب والعمولات المتوقعة'});Object.assign(T.en,{mnSal:'Expected salary & commissions'});
  Object.assign(L.ar,{pdSal:'💰 مرتب {m} (بينزل يوم {d})',pdComP:'💼 عمولات اتصرفت الشهر ده',pdComE:'💼 عمولات متوقعة ({a}–{b} الشهر ده)',pdT:'الفلوس الجاية',pdNSal:'المرتب الجاي',pdNCom:'العمولة الجاية',pdOn:'يوم {d}',pdWin:'من {a} لـ {b}',pdIcsS:'💰 نزول مرتب {m}',pdIcsC:'💼 العمولة بتنزل من {a} لـ {b}',pdNote:'المرتب بينزل يوم 1 عن الشهر اللي قبله، والعمولة بتنزل من يوم 15 لـ 25.'});
  Object.assign(L.en,{pdSal:'💰 {m} salary (paid on the {d})',pdComP:'💼 Commissions paid this month',pdComE:'💼 Expected commissions ({a}–{b} this month)',pdT:'Money coming in',pdNSal:'Next salary',pdNCom:'Next commission',pdOn:'on the {d}',pdWin:'{a} to {b}',pdIcsS:'💰 {m} salary paid',pdIcsC:'💼 Commission paid between {a} and {b}',pdNote:'Salary is paid on the 1st for the month before; commission is paid between the 15th and 25th.'});
  // a month's salary minus the commissions (commission is paid on its own dates)
  const salOnly=mk=>{if(!hasPay())return 0;if(P.startDate&&mk<P.startDate.slice(0,7))return 0;const p=monthPay(mk);return r3(p.total-(p.com||0));};
  // commissions waiting to be paid in month m: the batch that closed on the 15th of m
  const comWait=m=>{const b=prevM(m);return r3(CM.list.filter(e=>bmOf(e)===b&&(e.st==='sub'||e.st==='ok')).reduce((a,e)=>a+comOf(e),0));};
  // the month a received salary belongs to: one that lands up to 5 days before pay day is that pay day's
  const payOf=d=>{const m=d.slice(0,7),n=nextM(m)+'-'+pad(PD());return d>=addD(n,-5)&&d<n?nextM(m):m;};
  const payGot=m=>{const g={sal:0,ot:0,com:0,slip:false},tag='['+prevM(m)+']';mlist('in').forEach(i=>{const x=mny[i];
    if(x.cat==='salary'&&payOf(x.date)===m){g.sal+=x.amt;if((x.note||'').indexOf('🧾')===0&&x.note.indexOf(tag)>=0)g.slip=true;}
    else if(x.cat==='ot'&&(OTID.test(i)?i===otId(prevM(m)):payOf(x.date)===m))g.ot+=x.amt;
    else if((x.cat==='com'||(x.cat==='bonus'&&/عمول|commission/i.test(x.note||'')))&&x.date.slice(0,7)===m)g.com+=x.amt;});return g;};
  // overtime received for a work month: one entry in money flow (id m-ot<yyyymm>), typed on the salary page or in the month close
  const OTID=/^m-ot\d{6}$/,otId=mk=>'m-ot'+mk.replace('-','');
  window.WHOtGot={get:mk=>{const v=payGot(nextM(mk)).ot;return v>0?r3(v):null;},own:mk=>mny[otId(mk)]||null,
    set:async(mk,v)=>{const id=otId(mk),o=mny[id];if(!(v>0)){if(o)await delM(id);return;}await saveM(id,{k:'in',date:o?o.date:today(),amt:r3(v),acc:o?o.acc:'',cat:'ot',note:s('otN',{m:mk})});}};
  Object.assign(L.ar,{otN:'أوفر تايم شهر {m}',pdOt:'⏱ أوفر تايم {m} (لسه ما اتسجلش إنك استلمته)'});Object.assign(L.en,{otN:'Overtime of {m}',pdOt:'⏱ Overtime of {m} (not logged as received yet)'});
  const msV=monSum;monSum=function(m){const r=msV.apply(this,arguments);try{
    const pm=prevM(m),g=payGot(m),sl=PS.m[pm]||{};
    // overtime is paid apart from the payslip: logging the salary must not hide it, only overtime that was received does
    const all=salOnly(pm),otE=all?Math.min(all,r3(monthPay(pm).otPay)):0;
    const otL=g.ot||(g.slip&&+sl.ot>0)?0:(g.sal&&!g.slip?Math.max(0,Math.min(otE,r3(all-g.sal))):otE);
    const sal=r3((g.sal?0:all-otE)+otL);
    // a commission logged by hand, or inside the payslip, is not expected again
    let cg=g.com+(g.slip?+sl.com||0:0);const cp0=r3(comPaidIn(m)),ce0=comWait(m),cp=r3(cp0>0?Math.max(0,cp0-cg):cp0);cg=Math.max(0,cg-Math.max(0,cp0));const ce=r3(Math.max(0,ce0-cg));
    r.salParts={sal:sal,ot:otL,pm:pm,cp:cp,ce:ce,only:!!g.sal};const tot=r3(sal+cp+ce);r.tin=r.tin-r.salExp+tot;r.salExp=tot;
  }catch(e){}return r;};
  const rmV=renderMon;renderMon=function(){rmV.apply(this,arguments);try{
    const c=$('#monCard');if(!c)return;const S=monSum(mm),sp=S.salParts;if(!sp)return;
    const row=[...c.querySelectorAll('.sum')].find(e=>(e.firstChild&&e.firstChild.textContent)===t('mnSal'));if(!row)return;
    const sub=(l,v)=>h('div',{class:'sum',style:'font-size:13px;opacity:.85;padding-inline-start:14px'},h('span',{textContent:l}),h('b',{textContent:money(v)}));
    const add=[];if(sp.sal)add.push(sub(sp.only?s('pdOt',{m:sp.pm}):s('pdSal',{m:sp.pm,d:PD()}),sp.sal));if(sp.cp)add.push(sub(s('pdComP'),sp.cp));if(sp.ce)add.push(sub(s('pdComE',{a:CF(),b:CT2()}),sp.ce));
    add.push(h('div',{class:'sub',style:'font-size:12px;margin:2px 0 6px',textContent:s('pdNote')}));
    row.after(...add);
  }catch(e){}};
  function nextPays(){
    const td=today(),dd=+td.slice(8),cm=td.slice(0,7);
    const salM=dd<=PD()?prevM(cm):cm,salDate=(dd<=PD()?cm:nextM(cm))+'-'+pad(PD());
    const salGot=Object.keys(mny).some(i=>mny[i].k==='in'&&mny[i].cat==='salary'&&mny[i].date>=addD(salDate,-5)&&mny[i].date<=addD(salDate,10));
    const comM=dd<=CT2()?cm:nextM(cm);
    return {sal:salOnly(salM),salM:salM,salDate:salDate,salGot:salGot,com:comWait(comM),comM:comM};
  }
  const rdP=renderDash;renderDash=function(){rdP.apply(this,arguments);try{
    const d=$('#dash');if(!d)return;const lb=$('#lifeBox');if(!lb)return;const n=nextPays();
    const it=(l,v,sub,go2)=>h('button',{class:'lfi',type:'button',onclick:()=>go(go2)},h('small',{textContent:l}),h('b',{textContent:v}),h('span',{class:'sub',textContent:sub}));
    const box=h('div',{id:'payBox',class:'lfg',style:'grid-template-columns:repeat(2,minmax(0,1fr));margin-top:8px'},
      it(s('pdNSal')+(n.salGot?' ✓':''),money(n.sal),s('pdOn',{d:n.salDate.slice(8)+'/'+n.salDate.slice(5,7)})+' • '+n.salM,'sal'),
      it(s('pdNCom'),money(n.com),s('pdWin',{a:CF()+'/'+n.comM.slice(5),b:CT2()+'/'+n.comM.slice(5)}),'com'));
    lb.after(box);
  }catch(e){}};
  const icB=icsBuild;icsBuild=function(){const r=icB.apply(this,arguments);try{
    const n=nextPays(),ev=[],dt=d=>d.replace(/-/g,''),stamp=dt(today())+'T000000';
    const add=(uid,d0,d1,title)=>ev.push('BEGIN:VEVENT','UID:'+uid+'@mohamed-system','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+dt(d0),'DTEND;VALUE=DATE:'+dt(d1),'SUMMARY:'+title,'END:VEVENT');
    if(!n.salGot)add('sal-'+n.salM,n.salDate,addD(n.salDate,1),s('pdIcsS',{m:n.salM}));
    const c0=n.comM+'-'+pad(CF()),c1=addD(n.comM+'-'+pad(CT2()),1);add('com-'+n.comM,c0,c1,s('pdIcsC',{a:CF(),b:CT2()}));
    const L2=r.txt.split('\r\n'),i=L2.lastIndexOf('END:VCALENDAR');L2.splice(i,0,...ev);r.txt=L2.join('\r\n');r.n+=ev.filter(x=>x==='BEGIN:VEVENT').length;
  }catch(e){}return r;};

  /* ================= start ================= */
  safe(mkQp)();safe(mkNavBtn)();safe(mountRost)();safe(mergeTabs)();safe(orderCards)();
  // read the schedule as soon as the account is ready, then follow changes from the other device (local read, cheap)
  const rsTick=()=>{if(rsBusyF)return;return rsLoad().then(ch=>{setTimeout(rsFix,1500);if(!ch)return;try{rsDraft=null;renderRost();renderRsBar();rsSpread();}catch(e){}});};
  rsTick();setInterval(rsTick,3000);cmTick();setInterval(cmTick,3000);psTick();setInterval(psTick,4000);
  window.WHTicks=(window.WHTicks||[]).concat(rsTick,cmTick,psTick);
  setInterval(safe(hook),700);hook();
  safe(()=>{renderNav();})();
  setTimeout(safe(autoSnap),12000);setTimeout(safe(driveAuto),16000);
  setTimeout(safe(renderData),600);

  const al1=applyLang;
  applyLang=function(){al1();try{renderBulk();renderData();qpUpdate();renderRost();}catch(e){}};
})();
