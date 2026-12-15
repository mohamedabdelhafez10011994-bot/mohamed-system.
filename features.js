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
  function fcCard(){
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
      h('div',{class:'fks'},hasPay()?kpi(s('fcNow'),money(mp.total)):kpi(s('fcNow'),dur(hrsAll)),hasPay()?kpi(s('fcEnd'),money(projPay),'ok'):kpi(s('fcEnd'),dur(hrsAll+rem*avgHrs*60),'ok'),kpi(s('fcOt'),(Math.round(projOt*10)/10)+' '+t('h'),'ot')),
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
      const sel=h('select',{onchange:e=>{BX.tpl=+e.target.value;renderBulk();}},h('option',{value:'-1',textContent:s('custom')}),tpl.map((x,i)=>h('option',{value:String(i),textContent:x.n+' ('+x.p.map(q=>hm(q.i)+'–'+hm(q.o)).join(' ، ')+')'})));sel.value=String(BX.tpl);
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
    if(!id||id==='settings'||id==='bkreg'||id.indexOf('a-')===0)return null;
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
      const l=gLast();if(l&&Date.now()-l.at<7*864e5)return;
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
  window.WHX={renderData:renderData,makeSnap:makeSnap};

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
    const b=h('button',{id:'navBtn',type:'button','aria-label':'Menu',onclick:()=>document.body.classList.toggle('navopen')});
    b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    pg.insertBefore(b,pg.firstChild);
    document.body.append(h('div',{id:'navBk',onclick:()=>document.body.classList.remove('navopen')}));
    document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#rnav .ri'))setTimeout(()=>document.body.classList.remove('navopen'),60);},true);
  }

  /* ================= start ================= */
  safe(mountBulk)();safe(mkQp)();safe(mkNavBtn)();
  setInterval(safe(hook),700);hook();
  safe(()=>{renderNav();})();
  setTimeout(safe(autoSnap),12000);setTimeout(safe(driveAuto),16000);
  setTimeout(safe(renderData),600);
  setTimeout(()=>{try{renderAll();}catch(e){}},300);
  const al1=applyLang;
  applyLang=function(){al1();try{renderBulk();renderData();qpUpdate();}catch(e){}};
})();
