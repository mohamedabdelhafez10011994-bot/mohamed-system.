/* Mohamed System v14: work the way the company system (ShiftPilot) works.
   - No punching: after each shift the app asks "did you arrive on time? did you leave on time?"
   - Each shift is split into the company periods: Deep night 01-05, Early 05-08, Office 08-22, Late 22-01.
   - Overtime is counted like the company: deep-night roster hours + approved "deep night" requests are paid;
     coverage + requests + airport trips + by hand - given back = the balance, paid at month end if not given back.
   - Extra-time log with status (approved / awaiting / rejected / not filed yet) and where it goes (balance / deep-night OT).
   - Weekly import of the company data (a code Claude prepares from the screenshots), with a preview of the changes.
   - One reports page with a button for every report, and a report button at the end of every page.
   Loaded after features.js. Every hook is wrapped so a failure here never breaks the app. */
(function(){
  const safe=f=>function(){try{return f.apply(this,arguments);}catch(e){try{console.error(e);}catch(_){}}};
  const clone=o=>JSON.parse(JSON.stringify(o));
  const RSx=()=>(window.WHRS?WHRS.get():{weeks:[],plan:{}});
  const planOf=d=>RSx().plan[d]||null;
  const L={ar:{
    sSince:'منها {h} من الجدول من يوم صورة الرصيد ({d})',fRev:'اللي اتراجع ({n})',fDone:'اللي خلص: معتمد أو مرفوض أو اترد ({n})',fNone:'مفيش حاجة محتاجة منك خطوة',
    nSp:'الأوفر تايم والرصيد',gHome:'الرئيسية',gRep:'التقارير',gMeS:'الحسابات',nReps:'كل التقارير',nMonS:'ملخص الشهر',hiM:'صباح الخير',hiE:'مساء الخير',hToday:'دوامك النهارده',hOff:'النهارده راحة',hNoPlan:'مفيش دوام متسجل للنهارده',hWork:'الدوام',hWorkS:'ساعات الشهر من {r} في الجدول',hOt:'الأوفر المتوقع',hOtS:'ساعات أوفر الشهر ده',hSal:'المرتب',hSalS:'المتوقع للشهر',hExp:'المصاريف',hExpS:'اللي خرج الشهر ده',hDbt:'الديون',hDbtS:'عليك {a} • ليك {b}',hRep:'التقارير',hRepS:'تقارير جاهزة للطباعة',hNoPay:'ضيف مرتبك',qT:'إضافة سريعة',qAtt:'سجّل حضور النهارده',qShot:'ارفع صور السيستم',qExp:'ضيف مصروف',qXt:'ضيف وقت إضافي',kAll:'الكل',nSpA:'الحضور',nSpX:'الوقت الإضافي والحضور',nSpS:'المطابقة مع السيستم',pgA:'كل يوم من الشهر: الدوام المجدول قدام اللي اشتغلته فعلًا. اليوم اللي مش متأكد يتسألك عنه فوق.',pgX:'نفس صفحة My extra time and attendance في السيستم بالظبط: الحضور، الوقت الإضافي، الرصيد. ارفع صورها مرة أو اتنين في الأسبوع، والجديد بيتضاف والقديم بيتحدث لوحده من غير تكرار.',pgB:'حسبة الشهر زي السيستم بالظبط: الأوفر الليلي + الرصيد اللي ما اترجعش = اللي هيتدفعلك أوفر تايم.',pgS:'هنا بس ترفع صور سيستم الشغل (الجدول، الوقت الإضافي، الحضور، الرصيد). الأبلكيشن بيقراها ويضيفها لوحده، وبيقولك إيه اللي اتغير وإيه المختلف عن حسابه.',stp1:'١. ارفع الصور',stp2:'٢. الأبلكيشن بيقراها ويضيفها',stp3:'٣. شوف الفروقات',lastRes:'آخر تحديث',diffT:'الفروقات بين الأبلكيشن والسيستم',appV:'الأبلكيشن {v}',diffNone:'كل أرقام الرصيد مطابقة للسيستم ✓',diffNoSys:'لسه مرفعتش صورة الرصيد للشهر ده.',advT:'متقدم: كود تحديث',gSaveB:'⬇ تنزيل',appliedN:'✓ اتضاف للأبلكيشن: {x}',chgNew:'{n} جديد',chgUpd:'{n} اتعدل',nReps:'التقارير',gMe:'الحسابات الشخصية',kTx:'المعاملات',kDbt:'الديون',kGl:'الأهداف',kAcc:'الحسابات',kSlip:'كشف الشركة',kYr:'السنة',kSal:'المرتب',
    askBtn:'✓ أكّد الحضور والانصراف',askPick:'أكّد يوم تاني',askEditT:'تعديل التأكيد',
    gT:'صور السيستم',gSub:'أي صورة ترفعها بتتقري وتتضاف، وبعدها بتتحفظ لوحدها في قايمة الشهر بتاعها. تقدر تنزّل أي صورة أو تمسحها.',gRead:'بقرا الصورة {a} من {b}…',gReadOk:'اتقرا من الصور: {x}. راجع التغييرات تحت ودوس «طبّق».',gNoRead:'اتحفظت الصور بس مقدرتش أقرا منها بيانات. اتأكد إنها صور الرصيد أو الوقت الإضافي أو الحضور أو الجدول وإنها واضحة.',gRos:'جدول {n} أسبوع',gBalW:'الرصيد',gXtW:'{n} وقت إضافي',gAtW:'حضور {n} يوم',gPlanW:'{n} يوم حسب الجدول من غير ملاحظات',gNoChg:'اتقرت البيانات، وكل حاجة فيها متطابقة مع الأبلكيشن ✓',lnkDone:'✓ اتضافت البيانات اللي بعتهالك Claude ({n} تحديث). الأرقام دلوقتي زي السيستم.',gReadB:'📷 اقرا صور السيستم',
    gMon:'حفظ صور شهر {m}',gRos2:'من جدول الدوام',cMan:'تعديل يدوي',gUp:'📷 ارفع صور',gBusy:'بنحفظ الصور…',gNone:'لسه مفيش صور للشهر ده',gDel:'حذف',gShare:'ابعت',gDone:'اتحفظت {n} صورة ✓',gDup:'{n} صورة كانت محفوظة قبل كده، ما اتكررتش',gBad:'⚠️ {n} صورة اتحفظت بس ما اتقرتش، ارفعها تاني',
    cR:'الجدول',gFail:'مقدرتش أحفظ الصور',kBal:'رصيدي',cX:'الوقت الإضافي',cA:'الحضور',cB:'الرصيد',cF:'البصمة',imFp:'سطور البصمة',setMe:'اسمك زي ما هو مكتوب في السيستم',fpNoMe:'⚠ مش عارف أنهي سطور بتاعتك في جدول البصمة. اكتب اسمك في «طريقة الحساب» تحت، أو صوّر الشاشة كاملة بالقايمة الجانبية.',fpNone:'⚠ مفيش سطور باسم {n} في صورة البصمة',fpLost:'⚠ مقدرتش أقرا تاريخ دوام البصمة: {x}',cO:'أخرى',gMiss:'ناقص: {c}',tdShift:'دوامك النهارده',tdNone:'مفيش جدول للنهارده',tdBefore:'باقي {m} على بداية الدوام',tdNow:'في الدوام دلوقتي، باقي {m}',tdAfter:'الدوام خلص، هسألك جيت ومشيت في المعاد ولا لأ',
    spT:'الدوام والأوفر تايم (زي السيستم)',spSub:'مفيش بصمة: بعد كل دوام التطبيق بيسألك جيت ومشيت في المعاد ولا لأ، وبيحسب الساعات والأوفر تايم والرصيد بنفس طريقة السيستم.',
    askT:'تأكيد الدوام',askSub:'جاوب على السؤالين وبس. لو الدوام مقسوم، التأخير بيتحسب على أول فترة والزيادة على آخر فترة.',
    askIn:'جيت في المعاد؟',askOut:'مشيت في المعاد؟',onT:'في المعاد',late:'متأخر',early:'بدري',stay:'مشيت متأخر',leftE:'مشيت بدري',mins:'كام دقيقة؟',
    askAbs:'ماروحتش اليوم ده',askOk:'تأكيد',askMore:'وكمان {n} يوم مستنيين التأكيد',askNone:'كل الدوامات اللي خلصت متأكدة ✓',
    askWhy:'السبب (هيتبعت على السيستم خلال 24 ساعة)',askWhyPh:'مثال: RNT-2531 العميل رجع متأخر',askReq:'اطلب الوقت ده وقت إضافي (للرصيد)',ask15:'الفرق {m} دقيقة: لازم تبعت السبب في السيستم ← صفحة الحضور خلال 24 ساعة.',
    askDone:'اتسجل ✓',askEdit:'تعديل',askClear:'إلغاء التأكيد',
    pDeep:'ليلي 1-5',pEarly:'باكر 5-8',pOffice:'مكتب 8-10م',pLate:'متأخر 10م-1',
    kCore:'أساسي',kCallin:'استدعاء (للرصيد)',kCallinOff:'استدعاء من ساعات المكتب',kOncall:'تحت الطلب',kOff:'راحة',
    qPrivS:'إظهار الفلوس',qPrivH:'إخفاء الفلوس',wShow:'اضغط للتفاصيل',wHide:'إخفاء التفاصيل',wRaw:'المدة الفعلية {v}',wDn:'منها {v} ليلي',wNone:'مفيش طلبات معتمدة هنا.',wRost:'الليلي في الجدول لحد النهارده',wCovE:'تقدير من أيام الاستدعاء في الجدول. ارفع صورة الرصيد عشان ييجي رقم السيستم.',wHand:'وقت ضافته الإدارة بإيدها، ومالوش طلب في القايمة، فبنجيبه من صورة الرصيد.',wSys:'الرقم ده بييجي من صورة الرصيد في السيستم.',wRnd:'السيستم بيقرّب كل طلب لأعلى 10 دقايق، والأبلكيشن بيعمل زيه.',wSysL:'السيستم',wSame:'مطابق للسيستم',wGap:'الفرق',wFrom:'{t}: فرق {v}. اضغط عليها تشوف السبب.',wLate:'فيه {v} بعد صورة {d}. ارفع صورة رصيد جديدة.',wNext:'الفرق بيساوي ليلي {d}، غالباً السيستم حاسبه مقدماً.',wWait:'{n} طلب لسه مستني اعتماد ({v}) ومش محسوب هنا.',wUnk:'السبب مش واضح من البيانات اللي هنا. ارفع صور الرصيد والوقت الإضافي الجديدة، ولو الفرق فضل راجعه مع الإدارة.',
    balT:'رصيدي — {m}',bLeft:'متبقي يترد',bCov:'تغطية في الجدول',bReq:'تأخير وطلبات وحضور',bAir:'رحلات مطار',bHand:'يدوي',bBack:'اترد',bOt:'أوفر تايم',bDeep:'أوفر تايم ليلي',bSys:'السيستم: {v}',bEst:'تقديري',bNoSys:'من السيستم',
    balNote:'الرصيد = التغطية + الطلبات + رحلات المطار + اليدوي − اللي اترد. اللي ما يترجعش لحد آخر الشهر بيتدفع أوفر تايم.',
    sumT:'ملخص الشهر',sWorked:'ساعات العمل الفعلية',sWorkedSub:'الدوامات المتأكدة + الوقت الإضافي المعتمد',sUnconf:'مستني تأكيد (من الجدول)',sPend:'وقت إضافي معلق',sRost:'ساعات الجدول لحد النهارده',sPay:'الأوفر المتوقع آخر الشهر',sPaySub:'ليلي {d} + الرصيد {b}',sRate:'بسعر {r} للساعة',
    xT:'وقتي الإضافي الشهر ده',rcT:'حضوري: إرسال السبب',rcS:'الأيام اللي البصمة مبيّنة فيها تأخير أو خروج بدري أو متأخر أو بصمة ناقصة. الوقت بيتحسب بعد ما الإدارة تقبل السبب.',rcNone:'مفيش بنود حضور متسجلة للشهر ده',rcSent:'اتبعت',rcRev:'اتراجع',rcMin:'{m} دقيقة',rcP:'المخطط',rcI:'دخول',rcO:'خروج',rcNR:'مش متسجل',rcAcc:'المقبول',rk_late_out:'خرج متأخر',rk_late_in:'متأخر',rk_early:'خرج بدري',rk_early_in:'جه بدري',rk_miss:'بصمة ناقصة',rk_out:'خارج الدوام',rk_other:'ملاحظة',imRc:'بنود الحضور',kFa:'من حضوري',xOut:'{m} خارج الجدول',xRq:'{m} مطلوبة',xBk:'{m} اترد',xOtC:'أوفر تايم',xDeepN:'ليلي: بيتدفع أوفر تايم',xBr:'للرصيد: الراحة هتقل {m} دقيقة بين {a} و{b}، وأقل راحة {s} دقيقة',xHw:'للرصيد: ساعات {d} اتشغلت خلاص ومبتتغيرش',xDn:'{n} دقيقة ليلي بتتدفع أوفر تايم',xCnt:'{n} بند',xUp:'📷 ارفع صور القايمة',xLostM:'⚠ مقدرتش أقرا مدة: {x}. صوّر البند ده تاني والصفحة مكبّرة شوية.',xLost:'⚠ مقدرتش أقرا تاريخ: {x}. غالبًا زرار الجرس مغطي التاريخ، صوّر البند ده تاني بعد ما تحرّك الصفحة شوية.',xPh:'📁 الصور المحفوظة',xFiled:'✓ قدّمته على السيستم',xWd:'↩ سحب',xMon:'الشهر ده، لسه بيترد',xMonP:'الشهر ده خلص، واللي ما اترجعش بيتدفع أوفر تايم',xAt:'أرقام السيستم، آخر قراية {d}',xCalc:'من حساب الأبلكيشن، لسه مفيش صورة رصيد للشهر ده',xAdd:'+ إضافة',xNone:'مفيش وقت إضافي الشهر ده',xDate:'اليوم',xKind:'النوع',xFrom:'من',xTo:'لحد',xMins:'المدة',xSt:'الحالة',xTo2:'بيروح فين',xNote:'ملاحظة',xSave:'حفظ',xCancel:'إلغاء',xDel:'حذف',xEdit:'تعديل',
    kReq:'طلبي',kAir:'رحلة مطار',kMeet:'اجتماع',kHand:'يدوي',kBack:'اترد (أخدته من الرصيد)',
    stOk:'معتمد',stWait:'مستني الموافقة',stNo:'مرفوض',stTodo:'لسه ما اتقدمش',toBal:'للرصيد',toOt:'أوفر تايم ليلي',
    xTodoW:'{n} طلب لسه ما اتقدمش على السيستم (لازم خلال 24 ساعة من الدوام)',
    atT:'الحضور مقارنة بالجدول',atPlan:'المخطط',atAct:'الفعلي',atSt:'الحالة',atWorked:'الساعات',atNone:'مفيش دوامات في الشهر ده لسه',
    cOn:'في المعاد',cLate:'متأخر +{m}',cEarlyIn:'بدري {m}',cStay:'خرج متأخر +{m}',cLeft:'خرج بدري −{m}',cMiss:'بصمة ناقصة',cAbs:'غياب',cPlan:'من الجدول (مش متأكد)',cRost:'حسب الجدول (من غير بصمة)',cWhy:'محتاج سبب',cSent:'السبب اتبعت',cImp:'من السيستم',
    wkT:'الجدول أسبوع بأسبوع',wkHd:'{a} → {b}',wkTot:'الإجمالي {h}',wkOt:'OT {o}',wkCont:'بيكمل بعد نص الليل',
    legT:'دليل الألوان',
    imT:'تحديث من السيستم',imSub:'لو معاك كود تحديث جاهز الصقه هنا أو اختار ملفه، وراجع التغييرات قبل ما تطبّقها.',
    imPh:'الصق الكود هنا',imFile:'اختار ملف',imPrev:'راجع التغييرات',imApply:'طبّق التحديث',imBad:'الكود ده مش مفهوم',imNone:'مفيش تغييرات جديدة',imDone:'اتحدث ✓ {n} تغيير',
    imPlan:'أيام في الجدول',imAtt:'أيام حضور',imXt:'طلبات وقت إضافي',imBal:'أرقام الرصيد من السيستم',imChg:'اتغير',imNew:'جديد',
    setT:'طريقة الحساب',setAtt:'تسجيل الحضور',setAsk:'سؤال بعد كل دوام (من غير بصمة)',setPunch:'بصمة حضور وانصراف',setOt:'حساب الأوفر تايم',setCo:'زي السيستم (ليلي + رصيد)',setTen:'كل ساعة فوق {h} ساعات في اليوم',setGr:'الفرق اللي محتاج سبب (دقايق)',
    rpT:'تقرير الدوام والأوفر تايم',rpPage:'📄 تقرير الصفحة دي',rpHubT:'كل التقارير',rpHubSub:'اختار الشهر وبعدين التقرير. كل تقرير بيفتح شاشة الطباعة، اختار "Save as PDF" عشان يبقى ملف.',
    r1:'الدوام والأوفر تايم (زي السيستم)',r1s:'ملخص، رصيد، يوم بيوم بالفترات، الوقت الإضافي، وحاجات محتاجة متابعة',r2:'الحضور والانصراف',r2s:'كل يوم: الجدول والفعلي والحالة، للتقديم لأي جهة',r3:'كشف المرتب',r3s:'المرتب والأوفر والخصومات والصافي',r4:'العمولات',r4s:'دفعة العمولات (16 لـ 15) بالحالة والمبلغ',r5:'حركة الفلوس',r5s:'الداخل والخارج في الشهر بالتصنيف',r6:'الحسابات والديون',r6s:'رصيد كل حساب، الديون اللي ليك وعليك',
    rDay:'يوم بيوم',rWeek:'الأسابيع',rX:'الوقت الإضافي',rQ:'حاجات محتاجة متابعة',rQ15:'{d}: الفرق {m} دقيقة ومحتاج سبب على السيستم',rQtodo:'{d}: {m} لسه ما اتقدمش كوقت إضافي',rQwait:'{d}: {m} مستني موافقة الإدارة',rQno:'{d}: {m} اترفض',rQun:'{d}: الدوام لسه ما اتأكدش',rQnone:'مفيش حاجة معلقة ✓',rBasis:'أساس الحساب',
    rBasisTxt:'اليوم بيتقسم لفترات: ليلي 1-5 ص، باكر 5-8 ص، مكتب 8 ص-10 م، متأخر 10 م-1 ص. أي ساعات في الجدول بين 1 و5 الفجر (في الدوام الأساسي) أوفر تايم ليلي بيتدفع، ومعاها الطلبات المعتمدة "ليلي". الرصيد = التغطية + الطلبات + رحلات المطار + اليدوي − اللي اترد، واللي ما يترجعش آخر الشهر بيتدفع أوفر تايم. القطع اللي بعد نص الليل بتتنسب ليوم بداية الدوام. ساعات العمل الفعلية = الدوامات المتأكدة (من البصمة أو التأكيد) + الوقت الإضافي المعتمد خارج الدوام.',
    rMoney:'المبلغ المتوقع',rH:'س',noData:'مفيش بيانات',total:'الإجمالي',inT:'الداخل',outT:'الخارج',netT:'الصافي',accT:'الحسابات',dbtT:'الديون',dMe:'ليا',dThey:'عليا',dPaid:'اتدفع',dLeft:'الباقي',due:'الاستحقاق'
  },en:{
    sSince:'{h} of it from the roster since the balance photo ({d})',fRev:'Reviewed ({n})',fDone:'Finished: approved, rejected or given back ({n})',fNone:'Nothing needs a step from you',
    nSp:'Overtime & balance',gHome:'Home',gRep:'Reports',gMeS:'Accounts',nReps:'All reports',nMonS:'Month summary',hiM:'Good morning',hiE:'Good evening',hToday:'Your shift today',hOff:'Day off today',hNoPlan:'No shift saved for today',hWork:'Work',hWorkS:'Hours this month of {r} rostered',hOt:'Expected overtime',hOtS:'Overtime hours this month',hSal:'Salary',hSalS:'Expected this month',hExp:'Expenses',hExpS:'Money out this month',hDbt:'Debts',hDbtS:'You owe {a} • owed to you {b}',hRep:'Reports',hRepS:'Ready-to-print reports',hNoPay:'Add your salary',qT:'Quick add',qAtt:"Log today's attendance",qShot:'Upload system screenshots',qExp:'Add an expense',qXt:'Add extra time',kAll:'All',nSpA:'Attendance',nSpX:'Extra time & attendance',nSpS:'Match with the system',pgA:'Every day of the month: the rostered shift next to what you actually worked. A day the app is unsure of is asked at the top.',pgX:'The same page as My extra time and attendance in the work system: attendance, extra time, balance. Upload its screenshots once or twice a week: new items are added and old ones updated, never doubled.',pgB:'The month worked out exactly like the work system: deep-night overtime + balance not given back = the overtime you get paid.',pgS:'Upload the work system screenshots here only (roster, extra time, attendance, balance). The app reads and adds them by itself, and tells you what changed and what differs from its own numbers.',stp1:'1. Upload the screenshots',stp2:'2. The app reads and adds them',stp3:'3. See the differences',lastRes:'Last update',diffT:'Differences between the app and the system',appV:'app {v}',diffNone:'All balance figures match the system ✓',diffNoSys:'No balance screenshot uploaded for this month yet.',advT:'Advanced: update code',gSaveB:'⬇ Download',appliedN:'✓ Added to the app: {x}',chgNew:'{n} new',chgUpd:'{n} updated',nReps:'Reports',gMe:'Personal accounts',kTx:'Transactions',kDbt:'Debts',kGl:'Goals',kAcc:'Accounts',kSlip:'Company payslip',kYr:'Year',kSal:'Salary',
    askBtn:'✓ Confirm arrival and leaving',askPick:'Confirm another day',askEditT:'Edit confirmation',
    gT:'Work system photos',gSub:'Every photo you upload is read, added, then saved by itself in the list of its month. You can download or delete any of them.',gRead:'Reading photo {a} of {b}…',gReadOk:'Read from the photos: {x}. Check the changes below and press Apply.',gNoRead:'The photos are saved but no data could be read from them. Make sure they are My balance, My extra time, My attendance or roster screenshots and that they are clear.',gRos:'roster of {n} week(s)',gBalW:'balance',gXtW:'{n} extra time items',gAtW:'attendance of {n} day(s)',gPlanW:'{n} day(s) as rostered with no remarks',gNoChg:'Data read, everything in it already matches the app ✓',lnkDone:'✓ The data Claude sent you was added ({n} updates). The numbers now match the system.',gReadB:'📷 Read work system screenshots',
    gMon:'Saved photos — {m}',gRos2:'from Work schedule',cMan:'Edited by hand',gUp:'📷 Upload photos',gBusy:'Saving the photos…',gNone:'No photos for this month yet',gDel:'Delete',gShare:'Send',gDone:'Saved {n} photo(s) ✓',gDup:'{n} photo(s) were already saved, not stored twice',gBad:'⚠️ {n} photo(s) were saved but could not be read, upload them again',
    cR:'Roster',gFail:'Could not save the photos',kBal:'My balance',cX:'Extra time',cA:'Attendance',cB:'Balance',cF:'Fingerprint',imFp:'Fingerprint rows',setMe:'Your name as written in the work system',fpNoMe:'⚠ I cannot tell which fingerprint rows are yours. Write your name in "How it counts" below, or capture the whole screen with the side menu.',fpNone:'⚠ No rows named {n} in the fingerprint photo',fpLost:'⚠ Could not read the day of this fingerprint shift: {x}',cO:'Other',gMiss:'Missing: {c}',tdShift:'Your shift today',tdNone:'No schedule for today',tdBefore:'{m} until your shift starts',tdNow:'On shift now, {m} left',tdAfter:'Shift over, I will ask whether you arrived and left on time',
    spT:'Shifts & overtime (like the work system)',spSub:'No punching: after each shift the app asks whether you arrived and left on time, and counts hours, overtime and the balance the way the work system does.',
    askT:'Confirm your shift',askSub:'Answer the two questions. For a split shift, late arrival counts on the first period and staying late on the last one.',
    askIn:'Did you arrive on time?',askOut:'Did you leave on time?',onT:'On time',late:'Late',early:'Early',stay:'Stayed late',leftE:'Left early',mins:'How many minutes?',
    askAbs:'I did not work that day',askOk:'Confirm',askMore:'and {n} more day(s) waiting',askNone:'All finished shifts are confirmed ✓',
    askWhy:'Reason (send it in the work system within 24 hours)',askWhyPh:'e.g. RNT-2531 customer returned late',askReq:'Request this time as extra time (to the balance)',ask15:'{m} minutes difference: send the reason in the work system > My attendance within 24 hours.',
    askDone:'Saved ✓',askEdit:'Edit',askClear:'Undo confirmation',
    pDeep:'Deep night 1-5',pEarly:'Early 5-8',pOffice:'Office 8am-10pm',pLate:'Late 10pm-1',
    kCore:'Core',kCallin:'Call-in (to balance)',kCallinOff:'Call-in, taken off the office',kOncall:'On call',kOff:'Off',
    qPrivS:'Show amounts',qPrivH:'Hide amounts',wShow:'Tap for details',wHide:'Hide details',wRaw:'actual length {v}',wDn:'{v} of it deep night',wNone:'No approved items here.',wRost:'Deep night in the roster up to today',wCovE:'Estimated from call-in days in the roster. Upload the balance photo to get the system figure.',wHand:'Time the management added by hand. It has no item in the list, so it comes from the balance photo.',wSys:'This figure comes from the balance photo.',wRnd:'The system rounds every item up to 10 minutes, and the app does the same.',wSysL:'System',wSame:'Same as the system',wGap:'Difference',wFrom:'{t}: {v} apart. Tap it to see why.',wLate:'{v} came after the photo of {d}. Upload a new balance photo.',wNext:'The gap equals the deep night of {d}; the system probably counts it ahead.',wWait:'{n} item(s) still waiting for approval ({v}), not counted here.',wUnk:'The reason is not clear from the data here. Upload new balance and extra-time photos; if the gap stays, check it with the management.',
    balT:'My balance — {m}',bLeft:'Still to be given back',bCov:'Coverage in the roster',bReq:'Took longer, requests and attendance',bAir:'Airport trips',bHand:'By hand',bBack:'Given back',bOt:'Overtime',bDeep:'Deep night overtime',bSys:'System: {v}',bEst:'estimate',bNoSys:'from the work system',
    balNote:'Balance = coverage + requests + airport trips + by hand − given back. What is not given back by month end is paid as overtime.',
    sumT:'Month summary',sWorked:'Actual hours worked',sWorkedSub:'confirmed shifts + approved extra time',sUnconf:'Waiting for confirmation (roster)',sPend:'Extra time pending',sRost:'Roster hours up to today',sPay:'Expected overtime at month end',sPaySub:'deep night {d} + balance {b}',sRate:'at {r} per hour',
    xT:'My extra time this month',rcT:'My attendance: send the reason',rcS:'Days the fingerprint shows you late, out early, out late, in early or with a punch missing. Time worked is counted once the reason is accepted.',rcNone:'No attendance items saved for this month',rcSent:'Sent',rcRev:'Reviewed',rcMin:'{m} min',rcP:'Planned',rcI:'In',rcO:'Out',rcNR:'not recorded',rcAcc:'Accepted',rk_late_out:'Stayed late',rk_late_in:'Late',rk_early:'Left early',rk_early_in:'Came early',rk_miss:'Missing punch',rk_out:'Outside the shift',rk_other:'Remark',imRc:'Attendance items',kFa:'From my attendance',xOut:'{m} outside the roster',xRq:'{m} requested',xBk:'{m} given back',xOtC:'Overtime',xDeepN:'Deep night: paid as overtime',xBr:'Into the balance: breaks {m} min between {a} and {b}; the shortest break is {s}',xHw:'Into the balance: hours already worked on {d} are not changed',xDn:'{n} min of Deep night paid as overtime',xCnt:'{n} items',xUp:'📷 Upload the list photos',xLostM:'⚠ Could not read the length of: {x}. Zoom the page in a little and take that part again.',xLost:'⚠ Could not read the day of: {x}. The bell button probably covers it; scroll a little and take that part again.',xPh:'📁 Saved photos',xFiled:'✓ Filed in the system',xWd:'↩ Withdraw',xMon:'This month — still being given back',xMonP:'This month is over; what was not given back is paid as overtime',xAt:'System figures, last read {d}',xCalc:'Worked out by the app, no balance photo for this month yet',xAdd:'+ Add',xNone:'No extra time this month',xDate:'Day',xKind:'Type',xFrom:'From',xTo:'To',xMins:'Duration',xSt:'Status',xTo2:'Goes to',xNote:'Note',xSave:'Save',xCancel:'Cancel',xDel:'Delete',xEdit:'Edit',
    kReq:'My request',kAir:'Airport trip',kMeet:'Meeting',kHand:'By hand',kBack:'Given back (time off)',
    stOk:'Approved',stWait:'Awaiting approval',stNo:'Rejected',stTodo:'Not filed yet',toBal:'Into the balance',toOt:'Deep night overtime',
    xTodoW:'{n} request(s) not filed in the work system yet (must be within 24 hours of the shift)',
    atT:'Attendance vs roster',atPlan:'Planned',atAct:'Actual',atSt:'Status',atWorked:'Hours',atNone:'No shifts this month yet',
    cOn:'On time',cLate:'Late +{m}',cEarlyIn:'Early {m}',cStay:'Stayed late +{m}',cLeft:'Left early −{m}',cMiss:'Missing punch',cAbs:'Absent',cPlan:'From roster (not confirmed)',cRost:'Per roster (no fingerprint)',cWhy:'Reason needed',cSent:'Reason sent',cImp:'From the work system',
    wkT:'Roster week by week',wkHd:'{a} → {b}',wkTot:'Total {h}',wkOt:'OT {o}',wkCont:'Continues after midnight',
    legT:'Colour guide',
    imT:'Update from the work system',imSub:'If you have a ready update code, paste it here or choose its file, and check the changes before you apply them.',
    imPh:'Paste the code here',imFile:'Choose file',imPrev:'Check the changes',imApply:'Apply the update',imBad:'This code cannot be read',imNone:'No new changes',imDone:'Updated ✓ {n} change(s)',
    imPlan:'Roster days',imAtt:'Attendance days',imXt:'Extra time requests',imBal:'Balance figures from the system',imChg:'changed',imNew:'new',
    setT:'How it counts',setAtt:'Attendance',setAsk:'A question after each shift (no punching)',setPunch:'Clock in and out',setOt:'Overtime',setCo:'Like the company (deep night + balance)',setTen:'Every hour above {h} hours a day',setGr:'Difference that needs a reason (minutes)',
    rpT:'Shifts and overtime report',rpPage:'📄 Report for this page',rpHubT:'All reports',rpHubSub:'Pick the month, then the report. Each report opens the print screen; choose "Save as PDF" to get a file.',
    r1:'Shifts and overtime (like the work system)',r1s:'Summary, balance, day by day with periods, extra time, follow-ups',r2:'Attendance',r2s:'Every day: roster, actual and status, to hand to any authority',r3:'Salary statement',r3s:'Salary, overtime, deductions and net',r4:'Commissions',r4s:'The commission batch (16th to 15th) with status and amount',r5:'Money flow',r5s:'Money in and out this month by category',r6:'Accounts and debts',r6s:'Balance of each account, debts owed to you and by you',
    rDay:'Day by day',rWeek:'Weeks',rX:'Extra time',rQ:'Follow-ups',rQ15:'{d}: {m} minutes difference needs a reason in the work system',rQtodo:'{d}: {m} not filed as extra time yet',rQwait:'{d}: {m} waiting for management approval',rQno:'{d}: {m} rejected',rQun:'{d}: shift not confirmed yet',rQnone:'Nothing pending ✓',rBasis:'Basis of calculation',
    rBasisTxt:'The day is split into periods: deep night 1-5am, early 5-8am, office 8am-10pm, late 10pm-1am. Roster hours between 1 and 5am (core shifts) are paid deep-night overtime, together with approved "deep night" requests. Balance = coverage + requests + airport trips + by hand − given back; what is not given back by month end is paid as overtime. Pieces after midnight belong to the day the shift started. Actual hours = confirmed shifts (fingerprint or confirmation) + approved extra time outside the shift.',
    rMoney:'Expected amount',rH:'h',noData:'No data',total:'Total',inT:'In',outT:'Out',netT:'Net',accT:'Accounts',dbtT:'Debts',dMe:'Owed to me',dThey:'I owe',dPaid:'Paid',dLeft:'Left',due:'Due'
  }};
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k];if(x==null)x=L.ar[k];if(x==null)return k;if(v)Object.keys(v).forEach(n=>{x=x.split('{'+n+'}').join(v[n]);});return x;};
  try{Object.assign(T.ar,{nSp:L.ar.nSp,nMonth:'الملخص والتقارير',gMe:L.ar.gMe});Object.assign(T.en,{nSp:L.en.nSp,gMe:L.en.gMe});}catch(e){}

  /* ---------- small helpers ---------- */
  const hmm=m=>{m=Math.round(m||0);const sg=m<0?'−':'';m=Math.abs(m);return sg+Math.floor(m/60)+':'+pad(m%60);};
  const tt=m=>hm(((m%1440)+1440)%1440)+(m>=1440?'⁺¹':'');
  const ptxt=ps=>(ps||[]).map(q=>tt(q.i)+'→'+(q.o==null?'…':tt(q.o))).join(' + ');
  const toMin=v=>{if(typeof v==='number')return Math.round(v);if(v==null||v==='')return 0;const m=String(v).trim().match(/^(-?)(\d+):(\d{1,2})$/);if(m)return (m[1]?-1:1)*((+m[2])*60+(+m[3]));const n=+v;return isFinite(n)?Math.round(n):0;};
  const isMode=k=>k==='co'?(P.otMode||'co')==='co':(P.attMode||'ask')==='ask';
  const grace=()=>+P.spGrace||15;

  /* ---------- periods of the day (company "General rules") ---------- */
  const BANDS=[[0,60,'late'],[60,300,'deep'],[300,480,'early'],[480,1320,'office'],[1320,1440,'late']];
  function bandsOf(ps){
    const r={deep:0,early:0,office:0,late:0,all:0};
    (ps||[]).forEach(q=>{if(q.o==null||q.o<=q.i)return;const a=q.i,b=q.o;r.all+=b-a;
      for(let base=Math.floor(a/1440)*1440;base<b;base+=1440)BANDS.forEach(B=>{const x=Math.max(a,base+B[0]),y=Math.min(b,base+B[1]);if(y>x)r[B[2]]+=y-x;});});
    return r;
  }
  const KINDS=['core','callin','callin_off','oncall'];
  const kindOf=p=>p&&p.k&&KINDS.indexOf(p.k)>=0?p.k:'core';
  const kindLbl=k=>s({core:'kCore',callin:'kCallin',callin_off:'kCallinOff',oncall:'kOncall'}[k]||'kCore');
  // deep-night roster minutes that are paid as overtime (core shifts only; call-in goes to the balance)
  const deepPaid=d=>{const p=planOf(d);if(!p||p.off||!p.p||kindOf(p)!=='core')return 0;return bandsOf(p.p).deep;};

  /* ---------- the company data on this account: doc "sp" (no date field) ---------- */
  let SP={att:{},xt:{},bal:{},rc:{},img:[],fp:{},po:{},ig:{},cl:{},me:''};
  const norm=d=>({att:(d&&d.att)||{},xt:(d&&d.xt)||{},bal:(d&&d.bal)||{},rc:(d&&d.rc)||{},img:(d&&Array.isArray(d.img))?d.img:[],fp:(d&&d.fp)||{},po:(d&&d.po)||{},ig:(d&&d.ig)||{},cl:(d&&d.cl)||{},me:String((d&&d.me)||'')});
  async function spLoad(){try{if(typeof col==='undefined'||!col)return false;const g=await col.doc('sp').get();if(!g.exists)return false;const n=norm(g.data());if(JSON.stringify(n)===JSON.stringify(SP))return false;SP=clone(n);return true;}catch(e){return false;}}
  async function spSave(){try{if(col)await col.doc('sp').set(SP);}catch(e){}}
  const xtList=mk=>Object.keys(SP.xt).map(id=>Object.assign({id:id},SP.xt[id])).filter(x=>!mk||String(x.d||'').slice(0,7)===mk).sort((a,b)=>a.d<b.d?-1:(a.d>b.d?1:(a.q!=null&&b.q!=null?b.q-a.q:(a.i==null?-1:a.i)-(b.i==null?-1:b.i))));
  const xid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);

  /* ---------- attendance: turn the answer (or the company fingerprint) into the day's times ---------- */
  const realDay=d=>!!(days[d]&&days[d].length&&!days[d].__plan);
  const plSig=p=>p&&p.p?p.p.map(q=>q.i+'-'+q.o).join(','):'';
  function piecesFor(d){
    const a=SP.att[d];if(!a||a.ab)return null;
    if(a.p&&a.p.length)return a.p.map(q=>({i:q.i,o:q.o}));
    const pl=planOf(d);if(!pl||pl.off||!pl.p||!pl.p.length)return null;
    const ps=pl.p.map(q=>({i:q.i,o:q.o}));
    ps[0].i+=(+a.a||0);ps[ps.length-1].o+=(+a.l||0);
    if(ps[ps.length-1].o<=ps[ps.length-1].i)ps[ps.length-1].o=ps[ps.length-1].i+1;
    return ps;
  }
  /* fingerprint rows (sp.fp) of one day -> its pieces in real minutes: a piece starting before 06:00 after a day piece is past midnight */
  const wrap=n=>((n+720)%1440+1440)%1440-720;
  function fpRows(d,F){
    const rs=Object.keys(F||SP.fp).map(id=>Object.assign({id:id},(F||SP.fp)[id])).filter(f=>f.d===d),day=rs.some(f=>toMin(f.pi)>=360);
    rs.forEach(f=>{f.a=toMin(f.pi)+(day&&toMin(f.pi)<360?1440:0);f.b=f.a+((toMin(f.po)-toMin(f.pi)+1440)%1440||1440);
      if(f.ai!=null)f.i=f.a+wrap(toMin(f.ai)-toMin(f.pi));if(f.ao!=null){f.o=f.b+wrap(toMin(f.ao)-toMin(f.po));if(f.i!=null&&f.o<=f.i)f.o+=1440;}});
    return rs.sort((x,y)=>x.a-y.a);
  }
  // the day's attendance from the fingerprint; null while a piece of the day is missing from the photos or not finished
  function fpAtt(d,F,pl){
    const all=fpRows(d,F),rs=all.filter(f=>f.st!=='out'&&f.st!=='abs');if(!rs.length)return null;
    if(rs.some(f=>f.st==='wait'||(f.o==null&&f.st!=='noout')||(f.i==null&&f.st!=='noin')))return null;
    if(pl&&!pl.off&&(pl.p||[]).length>all.length)return null;
    const o={src:'sp',fp:1,p:rs.map(f=>({i:f.i!=null?f.i:f.a,o:f.o!=null?f.o:f.b}))},ni=rs.some(f=>f.i==null),no=rs.some(f=>f.o==null);
    if(ni||no)o.miss=ni&&no?'both':(ni?'in':'out');return o;
  }
  async function applyAtt(d){
    const a=SP.att[d];if(!a)return;
    if(a.ab){if(realDay(d))await save(d,[]);return;}
    const ps=piecesFor(d);if(!ps)return;
    const cur=JSON.stringify((days[d]||[]).map(q=>({i:q.i,o:q.o})));
    if(cur!==JSON.stringify(ps)||!realDay(d))await save(d,ps);
  }
  // a confirmed day that followed the roster moves with it when the roster changes
  const gone={};
  async function followRoster(){
    let ch=false;const fix=[],td=today();
    for(const d of Object.keys(SP.att)){const a=SP.att[d];
      /* attendance kept in "sp" while the day's own record is missing (the two are saved apart, one write can be lost): put the day back.
         Seen missing on two rounds first; never a leave day, nor days wiped by "start from today" after they were confirmed. */
      if(!a.ab&&d<td&&!realDay(d)&&!leaves[d]&&piecesFor(d)&&(!P.startDate||d>=P.startDate||(a.at&&ymd(new Date(a.at))>P.startDate))){gone[d]=(gone[d]||0)+1;if(gone[d]>=2){delete gone[d];fix.push(d);}}else delete gone[d];
      if(a.ab||(a.p&&a.p.length))continue;const pl=planOf(d);if(!pl)continue;
      // a day counted "as rostered" that the roster now shows as off was not worked
      if(pl.off){if(a.src==='sp'){delete SP.att[d];ch=true;fix.push(d);}continue;}
      if(a.sg!==plSig(pl)){a.sg=plSig(pl);ch=true;fix.push(d);}}
    // "sp" is written before the days, so a reload in between cannot bring back the old answer
    if(ch)await spSave();
    for(const d of fix){if(SP.att[d])await applyAtt(d);else if(realDay(d))await save(d,[]);}
  }
  /* day edits made in the calendar: src 'man', pv = what was there before (to undo the edit) */
  window.WHDayAtt={
    get:d=>SP.att[d]||null,plan:d=>planOf(d),real:realDay,
    work:async(d,ps,note)=>{const o=SP.att[d],n={src:'man',p:ps,at:Date.now()},was=notes[d]||'',pn=o&&o.src==='man'?o.pn:was;if(pn)n.pn=pn;
      if(o&&o.src==='man'){if(o.pv)n.pv=o.pv;}else if(o)n.pv=clone(o);else if(realDay(d))n.pv={src:'me',p:days[d].filter(q=>q.o!=null).map(q=>({i:q.i,o:q.o}))};
      if(o&&o.why)n.why=o.why;if(o&&o.sent)n.sent=1;
      SP.att[d]=n;await spSave();await applyAtt(d);if((notes[d]||'')!==note)await saveNote(d,note);},
    clear:async d=>{if(SP.att[d]){delete SP.att[d];await spSave();}if(realDay(d))await save(d,[]);},
    undo:async d=>{const o=SP.att[d];if(!o||o.src!=='man')return;if(o.pv)SP.att[d]=o.pv;else delete SP.att[d];await spSave();if(!o.pv||!piecesFor(d)){if(realDay(d))await save(d,[]);}else await applyAtt(d);if(days[d]&&(notes[d]||'')!==(o.pn||''))await saveNote(d,o.pn||'');},
    extra:d=>{spM=d.slice(0,7);xe={d:d,k:'req',i:null,o:null,m:60,st:'todo',to:'bal',n:''};go('spx');renderSp();}};
  function diffOf(d){
    // arrival and leaving compared with the roster (minutes, + = after the planned time)
    const pl=planOf(d),a=SP.att[d];
    if(!pl||pl.off||!pl.p||!pl.p.length)return null;
    if(a&&a.ab)return {ab:1};
    if(!realDay(d))return {unc:1};
    const ps=days[d].slice().sort((x,y)=>x.i-y.i),f=ps[0],l=ps[ps.length-1];
    const r={a:f.i-pl.p[0].i,l:(l.o==null?null:l.o-pl.p[pl.p.length-1].o)};
    if(a&&a.miss)r.miss=a.miss;return r;
  }

  /* ---------- the month, the company way ---------- */
  const up10=m=>Math.ceil(m/10)*10;
  function co(mk){
    const td=today(),R=RSx().plan,ds=monthDates(mk);
    let deepR=0,rost=0,rostAll=0,callin=0,worked=0,unconf=0,daysW=0;
    ds.forEach(d=>{
      const p=R[d];
      if(p&&!p.off&&p.p){const b=bandsOf(p.p);rostAll+=b.all;if(d<=td){rost+=b.all;if(kindOf(p)==='core')deepR+=b.deep;if(kindOf(p)==='callin')callin+=Math.max(0,b.all-std*60);}}
      if(days[d]&&days[d].length){const m=total(d).t;if(days[d].__plan)unconf+=m;else{worked+=m;if(m>0)daysW++;}}
    });
    const xs=xtList(mk),ok=xs.filter(x=>x.st==='ok'),sum=a=>a.reduce((t,x)=>t+(+x.m||0),0);
    // an item into the balance can carry a part of deep night paid as overtime (x.dn minutes)
    const dnOf=a=>a.reduce((t,x)=>t+(x.to!=='ot'&&x.k!=='back'?(+x.dn||0):0),0);
    // the work system rounds every item up to 10 minutes; the deep-night part of an item is taken out of the balance first,
    // and airport trips paid as deep night are not in the airport box (checked on the photos of 25 and 26 Dec 2026)
    const cnt=x=>x.to==='ot'||x.k==='back'?up10(+x.m||0):up10(Math.max(0,(+x.m||0)-(+x.dn||0)));
    const deepX=ok.filter(x=>x.to==='ot'&&x.k!=='back').reduce((t,x)=>t+cnt(x),0)+dnOf(ok);
    const isReq=x=>x.to!=='ot'&&(x.k==='req'||x.k==='meet'),isAir=x=>x.to!=='ot'&&x.k==='air',isDeep=x=>(x.to==='ot'&&x.k!=='back')||(+x.dn>0&&x.k!=='back');
    const req=ok.filter(isReq).reduce((t,x)=>t+cnt(x),0);
    const air=ok.filter(isAir).reduce((t,x)=>t+cnt(x),0);
    const hands=ok.filter(x=>x.k==='hand');
    const backs=xs.filter(x=>x.k==='back'&&x.st!=='no'),backApp=sum(backs);
    const off=SP.bal[mk]||null,offV=k=>off&&off[k]!=null?toMin(off[k]):null;
    // time the management adds by hand has no item in the list, so it comes from the system's own figure
    const hand=hands.length?sum(hands):(offV('hand')||0),handSys=!hands.length&&offV('hand')>0;
    const cov=offV('cov')!=null?offV('cov'):callin,covEst=offV('cov')==null;
    const back=backs.length?backApp:(offV('back')!=null?offV('back'):0);
    const otB=offV('ot')!=null?offV('ot'):0;
    const left=cov+req+air+hand-back;
    // a "from my attendance" item is already inside the day's punches
    const inP=x=>x.lk||(x.fa&&SP.att[x.d]&&SP.att[x.d].p&&realDay(x.d));
    // with the fingerprint saved, only the part of an item outside the punches is added to the hours worked
    const outP=x=>{const a=SP.att[x.d];let m=+x.m||0;
      // a request dated the next day for work after midnight is already in the punches of the day before
      if(x.i!=null&&x.o!=null)[-1,1].forEach(n=>{const e=addD(x.d,n),b=SP.att[e];if(!b||!b.fp||!b.p||!realDay(e))return;days[e].forEach(q=>{if(q.o!=null)m-=Math.max(0,Math.min(q.o,x.o-n*1440)-Math.max(q.i,x.i-n*1440));});});
      if(m<=0)return 0;if(!a||!a.fp||!a.p||!realDay(x.d))return inP(x)?0:m;if(x.i==null||x.o==null)return x.fa?0:m;
      let inside=0;days[x.d].forEach(q=>{if(q.o!=null)[-1440,0,1440].forEach(k=>{inside+=Math.max(0,Math.min(q.o,x.o+k)-Math.max(q.i,x.i+k));});});return Math.max(0,m-inside);};
    const xWork=ok.filter(x=>x.k!=='back').reduce((t,x)=>t+outP(x),0);
    const pend=sum(xs.filter(x=>(x.st==='wait'||x.st==='todo')&&x.k!=='back'));
    const deep=deepR+deepX;
    // the balance photo stops at its day: roster nights from that day up to today are added, so every page shows one figure
    let since=0;if(offV('deep')!=null&&off.at)ds.forEach(d=>{const p=R[d];if(d>=off.at&&d<=td&&p&&!p.off&&p.p&&kindOf(p)==='core')since+=bandsOf(p.p).deep;});
    return {why:{cnt:cnt,req:ok.filter(isReq),air:ok.filter(isAir),deep:ok.filter(isDeep),hand:hands,back:backs},handSys:handSys,mk:mk,deepR:deepR,deepX:deepX,deep:deep,req:req,air:air,hand:hand,back:back,cov:cov,covEst:covEst,left:left,ot:otB,off:off,offV:offV,
      worked:worked+xWork,shiftW:worked,xWork:xWork,unconf:unconf,pend:pend,rost:rost,rostAll:rostAll,daysW:daysW,
      // the work system's own figures win when its balance screenshot was read (it is what gets paid)
      since:since,deepPay:offV('deep')!=null?offV('deep')+since:deep,leftPay:offV('left')!=null?offV('left'):left,
      paidMin:(offV('deep')!=null?offV('deep')+since:deep)+Math.max(0,offV('left')!=null?offV('left'):left)+otB,xs:xs};
  }
  window.WHCo=co;window.WHBands=bandsOf;

  /* ---------- overtime and pay everywhere in the app follow the company way ---------- */
  const otOf0=otOf;
  otOf=function(m,d){if(!isMode('co')||!d)return otOf0.apply(this,arguments);
    const xd=xtList(d.slice(0,7)).filter(x=>x.d===d&&x.st==='ok'&&x.k!=='back').reduce((t,x)=>t+(x.to==='ot'?(+x.m||0):(+x.dn||0)),0);
    return (d<=today()?deepPaid(d):0)+xd;};
  const pp0=payParts;
  payParts=function(dates,xs,mk){
    const r=pp0.apply(this,arguments);if(!isMode('co')||!mk)return r;
    try{const c=co(mk),dh=c.deepPay/60,bh=(Math.max(0,c.leftPay)+c.ot)/60,ex0=(xs||[]).reduce((a,x)=>a+x.mins/60,0);
      const otPay=(dh+bh+ex0)*P.otRate;r.total=r.total-r.otPay+otPay;r.o1=dh;r.o2=0;r.ex=bh+ex0;r.otPay=otPay;r.co=c;}catch(e){}
    return r;};
  // absent days: the company pays basic / 30 for each paid day
  const absDays=mk=>monthDates(mk).filter(d=>d<=today()&&((leaves[d]&&leaves[d].type==='absent')||(!leaves[d]&&(SP.att[d]||{}).ab))).length;
  const pp1=payParts;payParts=function(dates,xs,mk){const r=pp1.apply(this,arguments);r.abs=r.absN=0;
    if(mk&&P.salary>0)try{const n=absDays(mk);if(n){r.absN=n;r.abs=Math.round(Math.min(r.base,n*P.salary/30)*1000)/1000;r.total-=r.abs;}}catch(e){}
    return r;};
  const pr0=payRows;
  payRows=function(mk){
    if(!isMode('co')||!hasPay())return pr0.apply(this,arguments);
    const p=monthPay(mk),r=(l,v,c)=>h('div',{class:'sum'},h('span',{textContent:l}),h('b',{class:c||'',textContent:money(v)}));
    const rows=[h('h2',{style:'margin:14px 0 6px',textContent:t('payH')}),r(t('salT'),p.base),
      r(s('bDeep')+' ('+hmm(p.o1*60)+')',p.o1*P.otRate,'ot'),r(s('bLeft')+' ('+hmm(p.ex*60)+')',p.ex*P.otRate,'ot')];
    if(p.com)rows.push(r(t('nCom'),p.com,'ok'));
    if(p.abs)rows.push(r(absTxt(p),-p.abs,'bad'));
    if(p.adj)rows.push(r(t('adjT'),p.adj,p.adj<0?'bad':'ok'));
    rows.push(h('div',{class:'sum',style:'border-top:1px solid var(--bd);margin-top:4px;padding-top:8px;font-size:17px'},h('b',{textContent:t('payTot')}),h('b',{class:'ok',textContent:money(p.total)})));
    return h('div',{},rows);};

  /* ---------- days waiting for the question ---------- */
  function waiting(){
    const td=today(),nm=nowMin(),out=[];
    for(let k=21;k>=0;k--){const d=addD(td,-k);if(P.startDate&&d<P.startDate)continue;
      const p=planOf(d);if(!p||p.off||!p.p||!p.p.length)continue;
      if(SP.att[d]||realDay(d)||leaves[d])continue;
      const end=p.p[p.p.length-1].o,dd=diffD(d,td);
      if(dd*1440+nm<end)continue; // not finished yet
      out.push(d);}
    return out;
  }
  const af={},forceAsk=new Set();
  function askCard(d,compact){
    const p=planOf(d);
    const f=af[d]||(af[d]=(()=>{const A=SP.att[d]||{},o={inS:'on',inM:15,outS:'on',outM:15,why:A.why||'',req:true};
      if(A.src==='me'&&!A.ab){if(A.a>0){o.inS='late';o.inM=A.a;}else if(A.a<0){o.inS='early';o.inM=-A.a;}if(A.l>0){o.outS='stay';o.outM=A.l;}else if(A.l<0){o.outS='left';o.outM=-A.l;}o.req=!Object.values(SP.xt).some(x=>x.d===d&&x.lk);}
      return o;})());
    const seg=(val,opts,cb)=>h('div',{class:'spseg'},opts.map(o=>h('button',{type:'button',class:val===o[0]?'sel':'',textContent:o[1],onclick:()=>{cb(o[0]);rerender();}})));
    const num=(v,cb)=>h('input',{type:'number',min:1,max:900,value:v,inputmode:'numeric',style:'width:84px',oninput:e=>{cb(Math.max(0,Math.round(+e.target.value||0)));upd();}});
    const box=h('div',{class:'spask'});
    function rerender(){box.replaceWith(askCard(d,compact));}
    const a=f.inS==='on'?0:(f.inS==='late'?f.inM:-f.inM),l=f.outS==='on'?0:(f.outS==='stay'?f.outM:-f.outM);
    box.append(
      h('div',{class:'row sp'},h('b',{textContent:'📋 '+dn(d)+' '+d.slice(8)+'/'+d.slice(5,7)}),h('span',{class:'sub ltr',textContent:ptxt(p.p)})),
      h('div',{class:'spq'},h('span',{textContent:s('askIn')}),seg(f.inS,[['on',s('onT')],['late',s('late')],['early',s('early')]],v=>{f.inS=v;}),f.inS!=='on'?h('span',{class:'row'},h('small',{textContent:s('mins')}),num(f.inM,v=>{f.inM=v;})):''),
      h('div',{class:'spq'},h('span',{textContent:s('askOut')}),seg(f.outS,[['on',s('onT')],['stay',s('stay')],['left',s('leftE')]],v=>{f.outS=v;}),f.outS!=='on'?h('span',{class:'row'},h('small',{textContent:s('mins')}),num(f.outM,v=>{f.outM=v;})):''));
    const w15=h('div',{class:'warn',style:'margin-top:6px'}),wta=h('textarea',{rows:2,placeholder:s('askWhyPh'),value:f.why,oninput:e=>{f.why=e.target.value;},style:'margin-top:6px'});
    const wrq=h('label',{class:'row',style:'margin-top:6px'},h('input',{type:'checkbox',checked:f.req,onchange:e=>{f.req=e.target.checked;}}),h('span',{textContent:s('askReq')}));
    box.append(w15,wta,wrq);
    function upd(){const a=f.inS==='on'?0:(f.inS==='late'?f.inM:-f.inM),l=f.outS==='on'?0:(f.outS==='stay'?f.outM:-f.outM),m=Math.max(Math.abs(a),Math.abs(l));
      w15.hidden=wta.hidden=m<grace();w15.textContent=s('ask15',{m:m});wrq.hidden=l<grace();wrq.style.display=wrq.hidden?'none':'';}
    upd();
    box.append(h('div',{class:'row',style:'margin-top:8px'},
      h('button',{class:'pri',textContent:s('askOk'),onclick:async()=>{
        const a=f.inS==='on'?0:(f.inS==='late'?f.inM:-f.inM),l=f.outS==='on'?0:(f.outS==='stay'?f.outM:-f.outM);
        const A={src:'me',a:a,l:l,at:Date.now(),sg:plSig(p)};if(f.why.trim())A.why=f.why.trim();
        SP.att[d]=A;forceAsk.delete(d);try{WHok();}catch(e){}
        if(l>=grace()&&f.req&&!Object.values(SP.xt).some(x=>x.d===d&&x.lk)){const last=p.p[p.p.length-1].o;SP.xt[xid()]={d:d,k:'req',i:last,o:last+l,m:l,st:'todo',to:'bal',n:f.why.trim(),lk:1,src:'me'};}
        delete af[d];await spSave();await applyAtt(d);renderSp();try{renderDash();}catch(e){}}}),
      forceAsk.has(d)?h('button',{textContent:s('xCancel'),onclick:()=>{forceAsk.delete(d);delete af[d];renderSp();try{renderDash();}catch(e){}}}):'',
      h('button',{textContent:s('askAbs'),onclick:ev=>cf2(ev.currentTarget,async()=>{SP.att[d]={src:'me',ab:1,at:Date.now()};forceAsk.delete(d);await spSave();await applyAtt(d);renderSp();try{renderDash();}catch(e){}})})));
    return box;
  }
  function askBlock(max){
    const w=Array.from(forceAsk).sort().concat(waiting().filter(d=>!forceAsk.has(d))).filter(d=>{const p=planOf(d);return p&&!p.off&&p.p&&p.p.length;});if(!w.length)return null;
    const b=h('div',{class:'card spaskc',id:'spAsk'},h('h2',{textContent:'🕘 '+s('askT')}),h('div',{class:'sub',style:'margin-bottom:8px',textContent:s('askSub')}));
    w.slice(0,max).forEach(d=>b.append(askCard(d)));
    if(w.length>max)b.append(h('div',{class:'sub',style:'margin-top:6px'},s('askMore',{n:w.length-max})+' ',h('button',{textContent:'→',onclick:()=>go('spa')})));
    return b;
  }

  /* ---------- the "Shifts & overtime" page ---------- */
  let spM=today().slice(0,7),xe=null,atOpen=true,lastRes=null,imTxt='',imPv=null,imMsg='',wkOpen={};
  const chip=(txt,c)=>h('span',{class:'spc '+(c||''),textContent:txt});
  const KIND_OPTS=()=>[['req',s('kReq')],['air',s('kAir')],['meet',s('kMeet')],['hand',s('kHand')],['back',s('kBack')]];
  const ST_OPTS=()=>[['ok',s('stOk')],['wait',s('stWait')],['todo',s('stTodo')],['no',s('stNo')]];
  const stCls={ok:'ok',wait:'wait',todo:'todo',no:'no'};
  const sel=(opts,v,cb)=>{const e=h('select',{onchange:ev=>cb(ev.target.value)},opts.map(o=>h('option',{value:o[0],textContent:o[1]})));e.value=v;return e;};
  const timeIn=(m,cb)=>h('input',{type:'time',value:m==null?'':hm(((m%1440)+1440)%1440),onchange:e=>{const v=e.target.value;if(!v){cb(null);return;}const q=v.split(':');cb((+q[0])*60+(+q[1]));}});
  function balTiles(c){
    const it=(lbl,v,key,cls,note)=>{const ov=c.offV(key);const diff=ov!=null&&Math.abs(ov-v)>0;
      const on=balOpen===key;
      const b=h('button',{type:'button',class:'spt tap '+(cls||'')+(on?' on':''),'aria-expanded':on?'true':'false',onclick:()=>{balOpen=on?'':key;const g=document.querySelector('.spg.bal');if(g)g.replaceWith(balTiles(c));}},h('small',{textContent:lbl}),h('b',{textContent:hmm(v)}),
        note?h('span',{class:'sub',textContent:note}):'',ov!=null?h('span',{class:'sub'+(diff?' bad':''),textContent:(diff?'⚠ ':'✓ ')+s('bSys',{v:hmm(ov)})}):'',h('span',{class:'sub lnk',textContent:s(on?'wHide':'wShow')}));
      return on?[b,balWhy(c,key,lbl,v,ov)]:[b];};
    return h('div',{class:'spg bal'},...[
      it(s('bLeft'),c.left,'left','main'),it(s('bCov'),c.cov,'cov','',c.covEst?(c.cov?s('bEst'):s('bNoSys')):''),it(s('bReq'),c.req,'req'),it(s('bAir'),c.air,'air'),
      it(s('bHand'),c.hand,'hand','',c.handSys?s('bNoSys'):''),it(s('bBack'),c.back,'back'),it(s('bOt'),c.ot,'ot'),it(s('bDeep'),c.deep,'deep','deep',hmm(c.deepR)+' + '+hmm(c.deepX))].flat());
  }
  /* what a balance figure is made of, and why it differs from the system's */
  let balOpen='';
  function balWhy(c,key,lbl,v,ov){
    const box=h('div',{class:'balw'}),line=(a,b,x)=>h('div',{class:'spwr'},h('span',{},a,x?h('small',{textContent:x}):''),h('b',{textContent:b}));
    const p=k=>h('p',{textContent:k}),W=c.why,at=c.off&&c.off.at,sm=a=>a.reduce((t,x)=>t+x,0);
    box.append(h('h4',{textContent:lbl}));
    const items=(ls,part)=>{ls.forEach(x=>{const m=part?part(x):W.cnt(x),raw=+x.m||0;box.append(line(dLbl(x.d)+' • '+kName(x),hmm(m),m!==raw?s('wRaw',{v:hmm(raw)})+(+x.dn>0?' • '+s('wDn',{v:hmm(+x.dn)}):''):''));});if(!ls.length)box.append(p(s('wNone')));};
    if(key==='left')[['bCov',c.cov],['bReq',c.req],['bAir',c.air],['bHand',c.hand],['bBack',-c.back]].forEach(r=>box.append(line(s(r[0]),hmm(r[1]))));
    else if(key==='deep'){box.append(line(s('wRost'),hmm(c.deepR)));items(W.deep,x=>x.to==='ot'?W.cnt(x):+x.dn||0);}
    else if(key==='cov'||key==='ot'||(key==='hand'&&c.handSys)||(key==='back'&&!W.back.length))box.append(p(s(key==='cov'&&c.covEst?'wCovE':(key==='hand'?'wHand':'wSys'))));
    else items(W[key]||[],key==='back'?x=>+x.m||0:null);
    box.append(line(s('total'),hmm(v)));
    if(['req','air','deep'].indexOf(key)>=0)box.append(p(s('wRnd')));
    if(ov==null)return box;
    const gap=ov-v;box.append(line(s('wSysL')+(at?' ('+dLbl(at)+')':''),hmm(ov)));
    if(!gap){box.append(p('✓ '+s('wSame')));return box;}
    box.append(line(s('wGap'),(gap>0?'+':'')+hmm(gap)));
    const why=[];
    if(key==='left')['cov','req','air','hand','back'].forEach(k=>{const o=c.offV(k);if(o!=null&&o!==c[k])why.push(s('wFrom',{t:s({cov:'bCov',req:'bReq',air:'bAir',hand:'bHand',back:'bBack'}[k]),v:hmm(Math.abs(o-c[k]))}));});
    else{
      const late=at?(W[key]||[]).filter(x=>x.d>at):[],lm=sm(late.map(x=>key==='deep'&&x.to!=='ot'?+x.dn||0:W.cnt(x)));
      if(lm)why.push(s('wLate',{d:dLbl(at),v:hmm(lm)}));
      if(key==='deep'&&gap>0){ // do the coming nights of the roster add up to it?
        let n=0;const ds=[];for(const d of monthDates(c.mk)){if(d<=today())continue;const pl=planOf(d);const m=pl&&!pl.off&&pl.p&&kindOf(pl)==='core'?bandsOf(pl.p).deep:0;if(!m)continue;n+=m;ds.push(dLbl(d));if(n>=gap)break;}
        if(n===gap)why.push(s('wNext',{d:ds.join('، ')}));}
      const wait=c.xs.filter(x=>(x.st==='wait'||x.st==='todo')&&(key==='air'?x.k==='air':x.k!=='air'&&x.k!=='back'));
      if(wait.length&&(key==='req'||key==='air'||key==='deep'))why.push(s('wWait',{n:wait.length,v:hmm(sm(wait.map(x=>+x.m||0)))}));
    }
    (why.length?why:[s('wUnk')]).forEach(x=>box.append(p('← '+x)));
    return box;
  }
  function sumTiles(c){
    const it=(l,v,sub,cls)=>h('div',{class:'spt '+(cls||'')},h('small',{textContent:l}),h('b',{textContent:v}),sub?h('span',{class:'sub',textContent:sub}):'');
    return h('div',{class:'spg'},
      it(s('sWorked'),hmm(c.worked),s('sWorkedSub'),'main'),it(s('sRost'),hmm(c.rost)),it(s('sUnconf'),hmm(c.unconf),'',c.unconf?'warnc':''),it(s('sPend'),hmm(c.pend),'',c.pend?'warnc':''),
      it(s('sPay'),hmm(c.paidMin),s('sPaySub',{d:hmm(c.deepPay),b:hmm(Math.max(0,c.leftPay)+c.ot)})+(c.since?' • '+s('sSince',{h:hmm(c.since),d:dLbl(c.off.at)}):''),'deep'),
      hasPay()?it(s('rMoney'),money(c.paidMin/60*P.otRate),s('sRate',{r:P.otRate})):'');
  }
  function xtForm(){
    const x=xe;const f=h('div',{class:'spxf'},
      h('div',{class:'grid2'},
        h('div',{class:'fld'},h('label',{textContent:s('xDate')}),h('input',{type:'date',value:x.d,onchange:e=>{if(e.target.value)x.d=e.target.value;}})),
        h('div',{class:'fld'},h('label',{textContent:s('xKind')}),sel(KIND_OPTS(),x.k,v=>{x.k=v;if(v==='back')x.st='ok';renderSp();})),
        h('div',{class:'fld'},h('label',{textContent:s('xFrom')}),timeIn(x.i,v=>{x.i=v;if(x.i!=null&&x.o!=null){if(x.o<=x.i)x.o+=1440;x.m=x.o-x.i;renderSp();}})),
        h('div',{class:'fld'},h('label',{textContent:s('xTo')}),timeIn(x.o,v=>{if(v==null){x.o=null;return;}x.o=(x.i!=null&&v<=x.i%1440)?v+1440:v;if(x.i!=null){x.m=x.o-x.i;renderSp();}})),
        h('div',{class:'fld'},h('label',{textContent:s('xMins')+' (h:mm)'}),h('input',{type:'text',value:hmm(x.m),inputmode:'numeric',onchange:e=>{x.m=Math.max(0,toMin(e.target.value));}})),
        x.k==='back'?'':h('div',{class:'fld'},h('label',{textContent:s('xSt')}),sel(ST_OPTS(),x.st,v=>{x.st=v;})),
        x.k==='back'?'':h('div',{class:'fld'},h('label',{textContent:s('xTo2')}),sel([['bal',s('toBal')],['ot',s('toOt')]],x.to,v=>{x.to=v;}))),
      h('textarea',{rows:2,placeholder:s('xNote'),value:x.n||'',oninput:e=>{x.n=e.target.value;},style:'margin-top:6px'}),
      h('div',{class:'row',style:'margin-top:8px'},
        h('button',{class:'pri',textContent:s('xSave'),onclick:async()=>{if(!x.d||!(x.m>0))return;const id=x.id||xid();const o=Object.assign({},x);try{WHok();}catch(e){}delete o.id;if(o.i==null){delete o.i;delete o.o;}SP.xt[id]=o;xe=null;await spSave();renderSp();try{renderAll();}catch(e){}}}),
        h('button',{textContent:s('xCancel'),onclick:()=>{xe=null;renderSp();}}),
        x.id?h('button',{textContent:s('xDel'),onclick:ev=>cf2(ev.currentTarget,async()=>{delete SP.xt[x.id];xe=null;await spSave();renderSp();try{renderAll();}catch(e){}})}):''));
    return f;
  }
  /* the list as the work system shows it: chips, amount, day on the far side, then the time with the reason, then what the system did with it */
  const kName=x=>x.fa?s('kFa'):({req:s('kReq'),air:s('kAir'),meet:s('kMeet'),hand:s('kHand'),back:s('kBack')}[x.k]||x.k);
  const t12=m=>{m=((m%1440)+1440)%1440;const H=Math.floor(m/60);return (H%12||12)+':'+pad(m%60)+' '+(lang==='ar'?(H<12?'ص':'م'):(H<12?'AM':'PM'));};
  const dLbl=d=>{const D=new Date(d+'T12:00:00');return D.toLocaleDateString(t('loc2'),{weekday:lang==='ar'?'long':'short'})+' '+D.getDate()+' '+D.toLocaleDateString(t('loc2'),{month:lang==='ar'?'long':'short'});};
  function sysLine(x){
    if(x.st!=='ok'||x.k==='back')return '';
    if(x.to==='ot')return s('xDeepN');
    const sp=v=>{const q=String(v).split(' ');return dLbl(q[0])+' '+t12(toMin(q[1]));},o=[];
    if(x.br)o.push(s('xBr',{m:x.br[0],a:sp(x.br[1]),b:sp(x.br[2]),s:x.br[3]}));else if(x.hw)o.push(s('xHw',{d:dLbl(x.hw)}));
    if(x.dn)o.push(s('xDn',{n:x.dn}));
    return o.join(' — ');
  }
  function xtCard(x){
    const out=x.k==='air'||x.fa,amt=s(x.k==='back'?'xBk':(out?'xOut':'xRq'),{m:hmm(x.m)}),sl=sysLine(x);
    const act=(txt,f,ask)=>h('button',{textContent:txt,onclick:ev=>{ev.stopPropagation();const go=async()=>{await f();await spSave();renderSp();try{renderAll();}catch(e){}};if(ask)cf2(ev.currentTarget,go);else go();}});
    const nt=x.to==='ot'&&/^ليلي: بيتدفع/.test(x.n||'')?'':x.n;
    return h('div',{class:'spx xc',onclick:()=>{xe=clone(x);renderSp();}},
      h('div',{class:'xhd'},h('span',{class:'xls'},
          x.k==='back'?chip(s('stOk'),'ok'):chip({ok:s('stOk'),wait:s('stWait'),no:s('stNo'),todo:s('stTodo')}[x.st]||x.st,stCls[x.st]),
          chip(kName(x),x.fa?'fa':(x.k==='air'||x.k==='back'?'bal':'k')),h('b',{textContent:amt}),
          x.st==='ok'&&x.k!=='back'?chip(x.to==='ot'?s('xOtC'):s('toBal'),x.to==='ot'?'deep':'bal'):''),
        h('span',{class:'xdt',textContent:dLbl(x.d)})),
      x.i!=null||nt?h('div',{class:'xn'},x.i!=null?h('bdi',{textContent:t12(x.i)+' - '+t12(x.o)}):'',x.i!=null&&nt?' — ':'',nt?h('bdi',{dir:'auto',textContent:nt}):''):'',
      sl||x.rn?h('div',{class:'xn'},x.rn?h('bdi',{dir:'auto',textContent:x.rn}):'',x.rn&&sl?' — ':'',sl):'',
      x.k!=='back'&&(x.st==='wait'||x.st==='todo')?h('div',{class:'row',style:'margin-top:6px'},
        x.st==='todo'?act(s('xFiled'),async()=>{if(SP.xt[x.id])SP.xt[x.id].st='wait';}):'',act(s('xWd'),async()=>{delete SP.xt[x.id];},true)):'');
  }
  function xtTop(){
    const b=h('div',{},h('div',{class:'row',style:'margin:8px 0'},
      h('button',{class:'pri',disabled:gBusy,textContent:gBusy?'⏳ '+gMsg:s('xUp'),onclick:()=>gPick('x')}),
      h('button',{textContent:s('xPh'),onclick:()=>{go('sps');jump('spGal');}})));
    if(!gBusy&&lastRes)b.append(h('div',{class:'spres'},h('b',{textContent:s('lastRes')+': '}),lastRes.msg));
    return b;
  }
  /* "My attendance: send the reason", kept as the system shows it: doc sp.rc */
  const rcId=c=>[c.d,c.kind,c.pi,c.po].join('_').replace(/:/g,'');
  const foldO={};
  function fold(k,l){const b=h('details',{class:'spwk spfold',ontoggle:e=>{foldO[k]=e.target.open;}},h('summary',{},h('b',{textContent:l})));if(foldO[k])b.open=true;return b;}
  function rcBox(mk){
    const cs=Object.values(SP.rc).filter(c=>String(c.d).slice(0,7)===mk).sort((a,b)=>a.d<b.d?1:(a.d>b.d?-1:(a.q||0)-(b.q||0)));
    const box=h('div',{class:'xsec',id:'spRc'},h('h3',{class:'dx-h',textContent:'🕘 '+s('rcT')}),h('div',{class:'sub',style:'margin:2px 0 6px',textContent:s('rcS')}));
    if(!cs.length){box.append(h('div',{class:'sub',textContent:s('rcNone')}));return box;}
    const tm=v=>v?t12(toMin(v)):s('rcNR'),kv=(k,v)=>h('span',{},s(k)+': ',h('bdi',{textContent:v}));
    const old=cs.filter(c=>c.st==='rev'),more=fold('rc',s('fRev',{n:old.length}),old.length);
    if(old.length===cs.length)box.append(h('div',{class:'sub ok',textContent:'✓ '+s('fNone')}));
    cs.forEach(c=>(c.st==='rev'?more:box).append(h('div',{class:'spx xc',style:'cursor:default'},
      h('div',{class:'xhd'},h('span',{class:'xls'},chip(s(c.st==='rev'?'rcRev':'rcSent'),c.st==='rev'?'rev':'bal'),chip(s('rk_'+c.kind),c.kind==='miss'?'no':(c.kind==='late_in'||c.kind==='early'?'wait':'bal')),c.min!=null?h('b',{textContent:s('rcMin',{m:c.min})}):''),
        h('span',{class:'xdt',textContent:dLbl(c.d)})),
      h('div',{class:'xn xkv'},kv('rcP',tm(c.pi)+' - '+tm(c.po)),kv('rcI',tm(c.ai)),kv('rcO',tm(c.ao))),
      c.n?h('div',{class:'xrs'},h('bdi',{dir:'auto',textContent:c.n})):'',
      c.acc!=null?h('div',{class:'xn',textContent:s('rcAcc')+': '+hmm(c.acc)}):'')));
    if(old.length)box.append(more);
    return box;
  }
  function xtBox(c){
    const xs=c.xs,todo=xs.filter(x=>x.st==='todo'&&x.k!=='back');
    const box=h('div',{class:'xsec'},h('div',{class:'row sp'},h('h3',{class:'dx-h',id:'spXt',textContent:'⏱ '+s('xT')}),
      h('button',{textContent:s('xAdd'),onclick:()=>{xe={d:today(),k:'req',i:null,o:null,m:60,st:'todo',to:'bal',n:''};renderSp();}})));
    if(todo.length)box.append(h('div',{class:'warn',textContent:s('xTodoW',{n:todo.length})}));
    if(xe&&!xe.id)box.append(xtForm());
    if(!xs.length){box.append(h('div',{class:'sub',textContent:s('xNone')}));return box;}
    const f=xs.filter(x=>x.k!=='back'),part=(st,k)=>{const a=f.filter(x=>x.st===st);return a.length?' • '+s(k)+' '+a.length+' ('+hmm(a.reduce((n,x)=>n+(+x.m||0),0))+')':'';};
    box.append(h('div',{class:'sub',style:'margin:4px 0 8px',textContent:s('xCnt',{n:xs.length})+part('ok','stOk')+part('wait','stWait')+part('todo','stTodo')+part('no','stNo')}));
    // what needs a step stays open; approved, rejected and given-back items are folded
    const live=x=>x.st==='todo'||x.st==='wait'||!!(xe&&xe.id===x.id),done=xs.filter(x=>!live(x)),more=fold('xt',s('fDone',{n:done.length}),done.length);
    if(done.length===xs.length)box.append(h('div',{class:'sub ok',textContent:'✓ '+s('fNone')}));
    xs.slice().reverse().forEach(x=>(live(x)?box:more).append(xe&&xe.id===x.id?xtForm():xtCard(x)));
    if(done.length)box.append(more);
    return box;
  }
  /* "My balance" under the list: the system's own figures when its photo was read */
  function sysBal(c){
    const v=k=>c.offV(k)!=null?c.offV(k):c[k],it=(l,k,cls)=>h('div',{class:'spt '+(cls||'')},h('small',{textContent:s(l)}),h('b',{textContent:hmm(v(k))}));
    return h('div',{id:'spXbal',class:'xsec'},h('h3',{class:'dx-h',textContent:'⚖️ '+s('balT',{m:monTxt(c.mk)})}),
      h('div',{class:'spg'},it('bLeft','left','main'),it('bCov','cov'),it('bReq','req'),it('bAir','air'),it('bHand','hand'),it('bBack','back'),it('bOt','ot'),it('bDeep','deep','deep')),
      h('div',{class:'sub',style:'margin-top:6px',textContent:s(c.mk<today().slice(0,7)?'xMonP':'xMon')+' • '+(c.off?s('xAt',{d:c.off.at?dLbl(c.off.at):'—'}):s('xCalc'))}));
  }
  function attRows(mk){
    const td=today(),R=RSx().plan;
    return monthDates(mk).filter(d=>d<=td&&((R[d]&&!R[d].off)||realDay(d)||SP.att[d])).map(d=>{
      const pl=R[d],a=SP.att[d]||{},df=diffOf(d)||{},chips=[];
      if(df.ab)chips.push([s('cAbs'),'no']);
      else if(df.unc){if(!shiftEndedOrPast(d))return null;chips.push([s('cPlan'),'todo']);}
      else if(pl&&!pl.off&&a.src==='sp'&&!(a.p&&a.p.length))chips.push([s('cRost'),'k']);
      else if(pl&&!pl.off){
        if(df.miss)chips.push([s('cMiss'),'no']);
        if(df.a>0)chips.push([s('cLate',{m:hmm(df.a)}),df.a>=grace()?'no':'wait']);else if(df.a<0)chips.push([s('cEarlyIn',{m:hmm(-df.a)}),'k']);
        if(df.l>0)chips.push([s('cStay',{m:hmm(df.l)}),df.l>=grace()?'wait':'k']);else if(df.l<0)chips.push([s('cLeft',{m:hmm(-df.l)}),'no']);
        if(!chips.length)chips.push([s('cOn'),'ok']);
        if(Math.max(Math.abs(df.a||0),Math.abs(df.l||0))>=grace()||df.miss)chips.push(a.sent?[s('cSent'),'ok']:[s('cWhy'),'no']);
      }
      if(a.src==='sp'&&a.p&&a.p.length)chips.push([s('cImp'),'k']);
      if(a.src==='man')chips.push([s('cMan'),'k']);
      const act=realDay(d)?days[d].slice().sort((x,y)=>x.i-y.i):null;
      return {d:d,pl:pl,act:act,w:act?total(d).t:0,chips:chips,a:a,df:df};
    }).filter(Boolean);
  }
  function shiftEndedOrPast(d){return waiting().indexOf(d)>=0||d<addD(today(),-21);}
  function attBox(mk){
    const rows=attRows(mk);
    const box=h('div',{},h('div',{class:'row sp'},h('h3',{class:'dx-h',id:'spAt',textContent:'🕘 '+s('atT')}),camBtn('a')));
    if(!rows.length){box.append(h('div',{class:'sub',textContent:s('atNone')}));return box;}
    const why=rows.filter(r=>r.chips.some(c=>c[0]===s('cWhy'))).length,unc=rows.filter(r=>r.df.unc).length;
    const list=h('details',{class:'spwk spal',ontoggle:e=>{atOpen=e.target.open;}},h('summary',{},h('b',{textContent:rows.length+' '}),h('span',{class:'sub',textContent:'• '+s('cWhy')+' '+why+' • '+s('cPlan')+' '+unc})));
    if(atOpen)list.open=true;
    rows.slice().reverse().forEach(r=>{
      const el=h('div',{class:'spa'},
        h('div',{class:'row sp'},h('b',{textContent:dn(r.d,true)+' '+r.d.slice(8)+'/'+r.d.slice(5,7)}),h('span',{class:'sub',textContent:r.w?hmm(r.w):''})),
        h('div',{class:'sub ltr'},s('atPlan')+': '+(r.pl&&!r.pl.off?ptxt(r.pl.p):'—')),
        h('div',{class:'sub ltr'},s('atAct')+': '+(r.act?ptxt(r.act):'—')),
        h('div',{class:'row',style:'margin-top:4px;gap:4px'},r.chips.map(c=>chip(c[0],c[1]))),
        r.a.why?h('div',{class:'sub',textContent:'✎ '+r.a.why}):'');
      const needWhy=r.chips.some(c=>c[0]===s('cWhy')),act=[];
      if(needWhy)act.push(h('button',{textContent:'✓ '+s('cSent'),onclick:async()=>{SP.att[r.d]=Object.assign(SP.att[r.d]||{src:'me'},{sent:1});await spSave();renderSp();}}));
      if(r.pl&&!r.pl.off)act.push(h('button',{textContent:s('askEditT'),onclick:()=>askOther(r.d)}));
      if(r.a.src==='me')act.push(h('button',{textContent:s('askClear'),onclick:ev=>cf2(ev.currentTarget,async()=>{delete SP.att[r.d];await spSave();if(realDay(r.d))await save(r.d,[]);renderSp();})}));
      if(act.length)el.append(h('div',{class:'row',style:'margin-top:6px'},act));
      list.append(el);
    });
    box.append(list);return box;
  }
  const BCOL={deep:'#6d5dfc',early:'#f59e0b',office:'#12b76a',late:'#2e90fa'};
  function bandBar(ps){
    const b=bandsOf(ps);if(!b.all)return '';
    return h('div',{class:'spbb',title:''},['early','office','late','deep'].filter(k=>b[k]).map(k=>h('i',{style:'flex:'+b[k]+';background:'+BCOL[k],title:s({deep:'pDeep',early:'pEarly',office:'pOffice',late:'pLate'}[k])+' '+hmm(b[k])})));
  }
  function weeksOf(mk){
    const ds=monthDates(mk),first=ds[0],w0=addD(first,-((new Date(first+'T12:00:00').getDay()-ws+7)%7)),out=[];
    for(let w=w0;w<=ds[ds.length-1];w=addD(w,7))out.push(w);return out;
  }
  function weekBox(mk){
    const R=RSx().plan,box=h('div',{},h('div',{class:'row sp'},h('h3',{class:'dx-h',id:'spWk',textContent:'🗓 '+s('wkT')}),camBtn('r')));
    weeksOf(mk).forEach(w=>{
      let tot=0,ot=0;const cells=[];
      for(let i=0;i<7;i++){const d=addD(w,i),p=R[d];
        if(p&&!p.off&&p.p){const b=bandsOf(p.p);tot+=b.all;if(kindOf(p)==='core')ot+=b.deep;}
        const k=p?(p.off?'off':kindOf(p)):'none',cont=p&&p.p&&p.p.some(q=>q.o>1440);
        cells.push(h('div',{class:'spw k-'+k+(d===today()?' tdy':'')},
          h('div',{class:'row sp'},h('b',{textContent:dn(d,true)+' '+d.slice(8)}),p&&!p.off?h('small',{textContent:hmm(bandsOf(p.p).all)}):''),
          h('div',{class:'ltr',textContent:p?(p.off?s('kOff'):ptxt(p.p)):'—'}),
          p&&!p.off?h('small',{textContent:kindLbl(kindOf(p))+(cont?' • ↵ '+s('wkCont'):'')}):'',
          p&&!p.off?bandBar(p.p):''));}
      const open=wkOpen[w]!=null?wkOpen[w]:(today()>=w&&today()<=addD(w,6));
      const det=h('details',{class:'spwk',ontoggle:e=>{wkOpen[w]=e.target.open;}},
        h('summary',{},h('b',{textContent:s('wkHd',{a:w.slice(8)+'/'+w.slice(5,7),b:addD(w,6).slice(8)+'/'+addD(w,6).slice(5,7)})}),
          h('span',{class:'sub',textContent:'  '+s('wkTot',{h:hmm(tot)})+' • '}),h('span',{class:'spot',textContent:s('wkOt',{o:hmm(ot)})})),
        h('div',{class:'spws'},cells));
      if(open)det.open=true;box.append(det);
    });
    box.append(h('details',{style:'margin-top:8px'},h('summary',{textContent:s('legT'),style:'cursor:pointer;font-weight:700'}),
      h('div',{class:'row',style:'gap:10px;margin-top:6px;flex-wrap:wrap'},
        ['deep','early','office','late'].map(k=>h('span',{class:'row',style:'gap:4px'},h('i',{style:'display:inline-block;width:12px;height:12px;border-radius:3px;background:'+BCOL[k]}),h('small',{textContent:s({deep:'pDeep',early:'pEarly',office:'pOffice',late:'pLate'}[k])}))),
        ['core','callin','callin_off','oncall','off'].map(k=>h('span',{class:'spw k-'+k,style:'padding:2px 8px;min-height:0'},h('small',{textContent:k==='off'?s('kOff'):kindLbl(k)}))))));
    return box;
  }

  /* ---------- the weekly update from the company system ---------- */
  function parsePieces(list){
    const out=[];let last=null;
    (Array.isArray(list)?list:String(list||'').split(/[,+]/)).forEach(x=>{
      x=String(x).trim();if(!x)return;const nx=x[0]==='+';const m=x.replace(/^\+/,'').match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);if(!m)throw new Error('time '+x);
      let i=(+m[1])*60+(+m[2]),o=(+m[3])*60+(+m[4]);
      if(nx)i+=1440;else if(last!=null)while(i<last)i+=1440;
      while(o<=i)o+=1440;out.push({i:i,o:o});last=o;});
    return out;
  }
  function readCode(txt){
    let j;try{j=JSON.parse(String(txt).trim().replace(/^```(json)?|```$/g,''));}catch(e){throw new Error('json');}
    return readObj(j);
  }
  function readObj(j){
    if(!j||typeof j!=='object'||!j.sp)throw new Error('sp');
    const D=/^\d{4}-\d{2}-\d{2}$/,r={plan:{},att:{},xt:{},bal:{},rc:{},fp:{},po:{}};
    const rdPlan=(src,to)=>Object.keys(src||{}).forEach(d=>{if(!D.test(d))return;const v=src[d];
      if(v==='off'||(v&&v.off))to[d]={off:1,p:[]};else to[d]={off:0,p:parsePieces(v.p||v),k:KINDS.indexOf(v.k)>=0?v.k:'core'};});
    rdPlan(j.plan,r.plan);
    // "fill": days used only where the schedule has nothing saved (private link)
    if(j.fill&&typeof j.fill==='object'){r.fill={};rdPlan(j.fill,r.fill);}
    Object.keys(j.att||{}).forEach(d=>{if(!D.test(d))return;const v=j.att[d];
      if(v==='plan')r.att[d]={src:'sp',a:0,l:0};else if(v==='absent'||(v&&v.ab))r.att[d]={src:'sp',ab:1};
      else{const o={src:'sp',p:parsePieces(v.p)};if(v.miss)o.miss=String(v.miss).slice(0,8);if(v.why)o.why=String(v.why).slice(0,400);if(v.sent)o.sent=1;r.att[d]=o;}});
    (j.xt||[]).forEach((v,n)=>{if(!v||!D.test(v.d||''))return;const id=String(v.id||('sp'+v.d.replace(/-/g,'')+n)).replace(/[^\w-]/g,'').slice(0,40);
      const o={d:v.d,k:['req','air','meet','hand','back'].indexOf(v.k)>=0?v.k:'req',m:toMin(v.m),st:['ok','wait','no','todo'].indexOf(v.st)>=0?v.st:'wait',to:v.to==='ot'?'ot':'bal',n:String(v.n||'').slice(0,400),src:'sp'};if(o.to!=='ot'&&+v.dn>0)o.dn=Math.min(o.m,Math.round(+v.dn));
      if(v.fa)o.fa=1;if(v.rn)o.rn=String(v.rn).slice(0,300);if(v.q!=null&&isFinite(+v.q))o.q=Math.round(+v.q);if(D.test(v.hw||''))o.hw=v.hw;
      const DT=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;if(Array.isArray(v.br)&&+v.br[0]>0&&DT.test(v.br[1])&&DT.test(v.br[2]))o.br=[Math.round(+v.br[0]),v.br[1],v.br[2],Math.round(+v.br[3])||180];
      if(v.t){try{const q=parsePieces([v.t])[0];o.i=q.i;o.o=q.o;}catch(e){}}if(!o.m&&o.i!=null)o.m=o.o-o.i;r.xt[id]=o;});
    const HM=/^\d{2}:\d{2}$/;(Array.isArray(j.cards)?j.cards:[]).forEach((v,n)=>{if(!v||!D.test(v.d||'')||!HM.test(v.pi||'')||!HM.test(v.po||''))return;
      const o={d:v.d,kind:L.en['rk_'+v.kind]?v.kind:'other',pi:v.pi,po:v.po,ai:HM.test(v.ai||'')?v.ai:null,ao:HM.test(v.ao||'')?v.ao:null,st:v.st==='rev'?'rev':'sent',q:n};
      if(v.min!=null)o.min=Math.round(+v.min)||0;if(v.acc!=null)o.acc=toMin(v.acc);if(v.n)o.n=String(v.n).slice(0,500);r.rc[rcId(o)]=o;});
    Object.keys(j.bal||{}).forEach(mk=>{if(!/^\d{4}-\d{2}$/.test(mk))return;const v=j.bal[mk],o={};['cov','req','air','hand','back','ot','deep','left'].forEach(k=>{if(v[k]!=null)o[k]=toMin(v[k]);});if(v.at)o.at=String(v.at).slice(0,10);r.bal[mk]=o;});
    // own rows of Attendance "Shift by shift", and punches outside the roster
    (Array.isArray(j.fp)?j.fp:[]).forEach(v=>{if(!v||!D.test(v.d||'')||!HM.test(v.pi||'')||!HM.test(v.po||''))return;
      const o={d:v.d,pi:v.pi,po:v.po,ai:HM.test(v.ai||'')?v.ai:null,ao:HM.test(v.ao||'')?v.ao:null,st:String(v.st||'').replace(/[^a-z]/g,'').slice(0,10)};if(v.chk)o.chk=1;r.fp[[o.d,o.pi,o.po].join('_').replace(/:/g,'')]=o;});
    (Array.isArray(j.po)?j.po:[]).forEach(v=>{if(v&&D.test(v.d||'')&&HM.test(v.t||''))r.po[v.d+'_'+v.t.replace(':','')]={d:v.d,t:v.t};});
    // leave settings (private link only): sick days without a date per year, annual allowance and its start
    if(j.set&&typeof j.set==='object'){const q=j.set,o={};if(q.sickPre&&typeof q.sickPre==='object'){o.sickPre={};Object.keys(q.sickPre).forEach(y=>{const n=Math.round(+q.sickPre[y]);if(/^\d{4}$/.test(y)&&n>=0&&n<=60)o.sickPre[y]=n;});}
      if(D.test(q.annFrom||''))o.annFrom=q.annFrom;
      if(q.annPre&&typeof q.annPre==='object'){o.annPre={};Object.keys(q.annPre).forEach(d=>{const n=Math.round(+q.annPre[d]);if(D.test(d)&&n>=0&&n<=120)o.annPre[d]=n;});}r.set=o;}
    if(j.fin&&window.WHPlanD)r.fin=WHPlanD.readFin(j.fin);
    return r;
  }
  function preview(r){
    r.fp=r.fp||{};r.po=r.po||{};
    // a finished row never goes back to an unfinished or doubtful one
    Object.keys(r.fp).forEach(id=>{const o=SP.fp[id],x=r.fp[id];if(o&&((o.ai&&!x.ai)||(o.ao&&!x.ao)||(x.chk&&!o.chk&&o.ai&&o.ao)))delete r.fp[id];});
    { const F=Object.assign({},SP.fp,r.fp),plan=Object.assign({},RSx().plan,r.plan),ds=new Set(Object.values(r.fp).map(f=>f.d));
      // a shift whose times changed in the system: the old row of that day is replaced when the photo has the whole day
      ds.forEach(d=>{const nw=Object.keys(r.fp).filter(i=>r.fp[i].d===d),old=Object.keys(SP.fp).filter(i=>SP.fp[i].d===d&&!r.fp[i]&&nw.some(n=>{const a=r.fp[n],b=SP.fp[i];return (a.ai&&a.ai===b.ai)||(a.ao&&a.ao===b.ao);}));
        old.forEach(i=>{delete F[i];(r.fpDel=r.fpDel||[]).push(i);});});
      ds.forEach(d=>{const a=fpAtt(d,F,plan[d]);if(!a)return;const y=(r.att[d]&&r.att[d].why)||(SP.att[d]||{}).why;if(y)a.why=y;if(Object.values(r.rc).concat(Object.values(SP.rc)).some(c=>c.d===d)||(SP.att[d]||{}).sent)a.sent=1;r.att[d]=a;});
      // the attendance cards show only the pieces that need a reason: they never replace the day the fingerprint gave
      Object.keys(r.att).forEach(d=>{const o=SP.att[d],x=r.att[d];if(o&&o.fp&&!x.fp){if(x.why&&x.why!==o.why)r.att[d]=Object.assign(clone(o),{why:x.why});else delete r.att[d];}});
    }
    // a day MOHAMED edited in the calendar (times or leave) stays as he set it
    Object.keys(r.att).forEach(d=>{const lv=leaves[d],o=SP.att[d];if((o&&o.src==='man')||(lv&&lv.type!=='holiday'&&(lv.type!=='off'||!r.att[d].p)))delete r.att[d];});
    // an item already in the app (same day, kind and minutes) keeps its id, so reading the same data twice never doubles it
    const taken=new Set(Object.keys(r.xt)),ids=Object.keys(r.xt);
    // details a photo does not show (cut card, unreadable reason) stay as they were; a decided request never goes back to waiting
    const keep=(x,o)=>{if(!x.n&&o.n)x.n=o.n;if(x.i==null&&o.i!=null){x.i=o.i;x.o=o.o;}['rn','br','hw','fa','q','lk'].forEach(k=>{if(x[k]==null&&o[k]!=null)x[k]=o[k];});
      if(o.src==='sp'&&x.st==='wait'&&(o.st==='ok'||o.st==='no')){x.st=o.st;x.to=o.to;}if(x.dn==null&&o.dn&&x.to!=='ot'&&x.st===o.st)x.dn=o.dn;};
    const free=f=>Object.keys(SP.xt).find(i=>!taken.has(i)&&SP.xt[i].k!=='back'&&f(SP.xt[i]));
    ids.forEach(id=>{const x=r.xt[id];if(SP.xt[id]){keep(x,SP.xt[id]);return;}
      const old=Object.keys(SP.xt).find(i=>!taken.has(i)&&SP.xt[i].src==='sp'&&SP.xt[i].d===x.d&&SP.xt[i].k===x.k&&SP.xt[i].m===x.m)
        ||(x.k==='back'?null:free(o=>o.src==='sp'&&o.d===x.d&&o.m===x.m&&!ids.some(j=>j!==id&&r.xt[j].d===x.d&&r.xt[j].m===x.m))
        // the manager changed the minutes: same day, kind and times
        ||free(o=>o.src==='sp'&&o.d===x.d&&o.k===x.k&&x.i!=null&&o.i===x.i&&o.o===x.o)
        // a request logged here by hand before it was filed: the system's record takes its place
        ||(x.k==='req'?free(o=>o.src!=='sp'&&(o.st==='todo'||o.st==='wait')&&(o.k==='req'||o.k==='meet')&&o.d===x.d&&Math.abs(o.m-x.m)<=2):null));
      if(old){taken.add(old);keep(x,SP.xt[old]);delete r.xt[id];r.xt[old]=x;}});
    // an older balance photo never replaces newer figures
    Object.keys(r.bal).forEach(mk=>{const o=SP.bal[mk];if(o&&o.at&&r.bal[mk].at&&o.at>r.bal[mk].at)delete r.bal[mk];});
    const R=RSx().plan,sg=p=>p?(p.off?'off':plSig(p)+'|'+kindOf(p)):'',pv={plan:[],att:[],xt:[],bal:[],set:[],rc:[],fp:[]};
    Object.keys(r.plan).sort().forEach(d=>{const o=R[d];if(!o)pv.plan.push([d,'new']);else if(sg(o)!==sg(r.plan[d]))pv.plan.push([d,'chg',o]);});
    const cn=o=>JSON.stringify(Object.keys(o).filter(k=>k!=='at'&&k!=='sg'&&k!=='q').sort().map(k=>[k,o[k]]));
    Object.keys(r.att).sort().forEach(d=>{const o=SP.att[d];if(!o)pv.att.push([d,'new']);else if(cn(o)!==cn(r.att[d]))pv.att.push([d,'chg']);});
    Object.keys(r.xt).forEach(id=>{const o=SP.xt[id];if(!o)pv.xt.push([id,'new']);else if(cn(o)!==cn(r.xt[id]))pv.xt.push([id,'chg']);});
    Object.keys(r.rc||{}).forEach(id=>{const o=SP.rc[id],x=r.rc[id];if(o){if(!x.n&&o.n)x.n=o.n;if(x.acc==null&&o.acc!=null)x.acc=o.acc;if(o.st==='rev')x.st='rev';}if(!o)pv.rc.push([id,'new']);else if(cn(o)!==cn(x))pv.rc.push([id,'chg']);});
    Object.keys(r.fp).forEach(id=>{const o=SP.fp[id];if(!o)pv.fp.push([id,'new']);else if(cn(o)!==cn(r.fp[id]))pv.fp.push([id,'chg']);});
    Object.keys(r.po).forEach(id=>{if(!SP.po[id])pv.fp.push([id,'new']);});
    Object.keys(r.bal).forEach(mk=>{if(!SP.bal[mk]||cn(SP.bal[mk])!==cn(r.bal[mk]))pv.bal.push([mk,'chg']);});
    Object.keys(r.set||{}).forEach(k=>{const v=k==='sickPre'||k==='annPre'?Object.assign({},P[k],r.set[k]):r.set[k];if(JSON.stringify(v)!==JSON.stringify(P[k]))pv.set.push([k,'chg',v]);});
    pv.n=pv.plan.length+pv.att.length+pv.xt.length+pv.bal.length+pv.rc.length+pv.fp.length+pv.set.length+(r.fin?1:0);pv.r=r;return pv;
  }
  async function applyCode(pv){
    const r=pv.r,RS=RSx();
    if(pv.set.length){pv.set.forEach(x=>{P[x[0]]=x[2];});await saveSettings();}
    const pl=Object.keys(r.plan).map(d=>({date:d,off:r.plan[d].off,p:r.plan[d].p}));
    if(pl.length&&window.WHRS){WHRS.apply(pl);Object.keys(r.plan).forEach(d=>{if(RS.plan[d]){if(r.plan[d].off)delete RS.plan[d].k;else if(r.plan[d].k&&r.plan[d].k!=='core')RS.plan[d].k=r.plan[d].k;else delete RS.plan[d].k;}});await WHRS.save();WHRS.redraw();}
    Object.keys(r.att).forEach(d=>{const o=r.att[d];if(!o.p&&!o.ab){const p=RS.plan[d];o.sg=plSig(p);}o.at=Date.now();SP.att[d]=o;});
    Object.keys(r.xt).forEach(id=>{SP.xt[id]=r.xt[id];});
    Object.keys(r.bal).forEach(mk=>{SP.bal[mk]=r.bal[mk];});
    Object.keys(r.rc||{}).forEach(id=>{SP.rc[id]=r.rc[id];});
    (r.fpDel||[]).forEach(id=>{delete SP.fp[id];});Object.assign(SP.fp,r.fp||{});Object.assign(SP.po,r.po||{});
    await spSave();
    for(const d of Object.keys(r.att))await applyAtt(d);
    if(r.fin)await WHPlanD.applyFin(r.fin);
    try{renderAll();}catch(e){}
  }
  function importBox(){
    const ta=h('textarea',{rows:4,placeholder:s('imPh'),value:imTxt,oninput:e=>{imTxt=e.target.value;imPv=null;},style:'width:100%;direction:ltr;font-family:monospace;font-size:12px'});
    let fi=document.getElementById('spFile');if(!fi){fi=h('input',{id:'spFile',type:'file',accept:'.json,.txt,application/json,text/plain',style:'display:none',onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;imTxt=await f.text();doPrev();}});document.body.append(fi);}
    function doPrev(){try{imPv=preview(readCode(imTxt));imMsg=imPv.n?'':s('imNone');}catch(e){imPv=null;imMsg=s('imBad')+' ('+e.message+')';}renderSp();}
    const kids=[h('div',{class:'sub',style:'margin-bottom:6px',textContent:s('imSub')}),ta,
      h('div',{class:'row',style:'margin-top:6px'},h('button',{class:'pri',textContent:s('gReadB'),onclick:()=>{gPick();}}),h('button',{textContent:s('imFile'),onclick:()=>fi.click()}),h('button',{class:'pri',textContent:s('imPrev'),onclick:doPrev}))];
    if(imMsg)kids.push(h('div',{class:'sub',style:'margin-top:6px',textContent:imMsg}));
    if(imPv&&imPv.n){
      const ln=(lbl,a,fmt)=>a.length?h('div',{class:'sub',style:'margin-top:4px'},h('b',{textContent:lbl+' ('+a.length+'): '}),a.map(x=>fmt(x)).join(SEPc())):'';
      kids.push(h('div',{class:'spx',style:'cursor:default'},
        ln(s('imPlan'),imPv.plan,x=>x[0].slice(5)+(x[1]==='chg'?' ⚡'+s('imChg'):'')),
        ln(s('imAtt'),imPv.att,x=>x[0].slice(5)+(x[1]==='chg'?' ⚡':'')),
        ln(s('imXt'),imPv.xt,x=>{const v=imPv.r.xt[x[0]];return v.d.slice(5)+' '+hmm(v.m)+(x[1]==='chg'?' ⚡':'');}),
        ln(s('imBal'),imPv.bal,x=>x[0]),
        h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'pri',textContent:s('imApply'),onclick:async ev=>{ev.currentTarget.disabled=true;const n=imPv.n;await applyCode(imPv);imPv=null;imTxt='';imMsg=s('imDone',{n:n});renderSp();}}))));
    }
    return h('details',{class:'spim',id:'spImp',open:!!(imTxt||imMsg)},h('summary',{textContent:'🔄 '+s('imT'),style:'cursor:pointer;font-weight:700'}),h('div',{style:'margin-top:6px'},kids));
  }
  function setBox(){
    return h('details',{class:'spim'},h('summary',{textContent:'⚙️ '+s('setT'),style:'cursor:pointer;font-weight:700'}),
      h('div',{class:'grid2',style:'margin-top:8px'},
        h('div',{class:'fld'},h('label',{textContent:s('setAtt')}),sel([['ask',s('setAsk')],['punch',s('setPunch')]],P.attMode||'ask',v=>{P.attMode=v;saveSettings();applyMode();renderAll();})),
        h('div',{class:'fld'},h('label',{textContent:s('setOt')}),sel([['co',s('setCo')],['ten',s('setTen',{h:std})]],P.otMode||'co',v=>{P.otMode=v;saveSettings();renderAll();})),
        h('div',{class:'fld'},h('label',{textContent:s('setGr')}),h('input',{type:'number',min:1,max:120,value:grace(),onchange:e=>{P.spGrace=Math.max(1,Math.round(+e.target.value||15));saveSettings();renderSp();}})),
        h('div',{class:'fld'},h('label',{textContent:s('setMe')}),h('input',{type:'text',dir:'ltr',value:SP.me||'',placeholder:'Name Surname',onchange:async e=>{SP.me=e.target.value.trim().slice(0,60);await spSave();renderSp();}}))));
  }
  /* ---------- the company screenshots, kept on the account (twice a week) ---------- */
  const wkOf=d=>addD(d,-((new Date(d+'T12:00:00').getDay()-ws+7)%7));
  const CATS=()=>[['r',s('cR')],['x',s('cX')],['a',s('cA')],['b',s('cB')],['f',s('cF')],['o',s('cO')]];
  let gCat='o',gMsg='',gBusy=false,gOpen={};
  function gPick(cat){gCat=cat||'o';let fi=document.getElementById('spGalFile');if(!fi){fi=h('input',{id:'spGalFile',type:'file',accept:'image/*',multiple:true,style:'display:none',onchange:e=>{const fl=Array.from(e.target.files||[]);e.target.value='';if(fl.length)gUpload(fl);}});document.body.append(fi);}fi.click();}
  async function sha(ab){try{const h=await crypto.subtle.digest('SHA-256',ab);return Array.from(new Uint8Array(h).slice(0,12)).map(x=>x.toString(16).padStart(2,'0')).join('');}catch(e){return '';}}
  async function gUpload(files){
    if(gBusy)return;gBusy=true;gMsg=s('gBusy');renderSp();let n=0;
    try{const A=await claude.use('assets');
      const st=[],mem=[],was={};let dup=0;
      for(const f0 of files){
        // take the whole photo into memory first: a photo picked from a cloud folder can stop being readable half way
        let f=f0,hs='';try{const ab=await f0.arrayBuffer();f=new File([ab],f0.name||'photo',{type:f0.type||'image/png'});hs=await sha(ab);}catch(e){}
        mem.push(f);
        // the same photo is already saved: read it again, do not store it twice
        const old=hs&&SP.img.find(x=>x.hs===hs);if(old){st.push(old);was[old.id]=1;dup++;continue;}
        let b=f;try{b=await WHRS.shrink(f);}catch(e){}const up=await A.upload(b);const e={id:up.id,ws:wkOf(today()),m:today().slice(0,7),c:gCat,at:Date.now(),n:String(f0.name||'').slice(0,60)};if(hs)e.hs=hs;SP.img.push(e);st.push(e);n++;}
      await spSave();gMsg=s('gDone',{n:n});
      await readShots(mem,st,was);
      if(dup&&lastRes){lastRes.msg+=' • '+s('gDup',{n:dup});renderSp();}
    }catch(e){gMsg=s('gFail')+' ('+((e&&e.message)||e)+')';}
    gBusy=false;renderSp();
  }
  // the month most of the photo's days belong to
  function topMonth(ds){const n={};ds.forEach(d=>{const m=String(d||'').slice(0,7);if(/^\d{4}-\d{2}$/.test(m))n[m]=(n[m]||0)+1;});return Object.keys(n).sort((a,b)=>n[b]-n[a]||(a<b?1:-1))[0]||'';}
  /* the reasons are written in Arabic: read them again with the Arabic reader, only for items with no reason saved yet,
     and keep a line only when the reader is sure of it (a small or blurred photo gives nonsense) */
  const AR2=/[\u0600-\u06FF]{2}/;
  async function readNotes(res){
    if(!window.WHRS||!WHRS.ocrLines)return;
    const has=x=>x.kind?AR2.test((SP.rc[rcId(x)]||{}).n||''):Object.values(SP.xt).some(o=>AR2.test(o.n||'')&&o.d===x.d&&o.k===x.k&&o.m===toMin(x.m));
    const seen={};
    for(const r of res){
      const need=[];r.xt.forEach(x=>{if(x.nb&&!has(x)&&!seen[x.d+x.m+(x.t||'')])need.push([x,[x.nb]]);});r.cards.forEach(c=>{if(c.nb&&!has(c)&&!seen[rcId(c)])need.push([c,c.nb]);});
      if(!need.length)continue;
      try{const out=await WHRS.ocrLines(r._f,need.reduce((a,x)=>a.concat(x[1]),[]));let at=0;need.forEach(([x,bx])=>{const qs=out.slice(at,at+bx.length),cd=(x.cd||[]).join(' ');at+=bx.length;
        // contract numbers come from the English reading, the Arabic reader spoils them
        const good=qs.every(q=>q&&q.conf>=75)&&qs.some(q=>AR2.test(q.text)),all=qs.map(q=>q?q.text:'').join(' ');
        const tx=good?(cd?all.split(' ').filter(w=>!/^[\dA-Za-z/-]*\d[\dA-Za-z/-]*-[\dA-Za-z/-]+$/.test(w)).join(' '):all):'';
        const n=[tx,cd].filter(Boolean).join(' ');if(n)x.n=n;if(good)seen[x.kind?rcId(x):x.d+x.m+(x.t||'')]=1;});}catch(e){return;}
    }
  }
  /* read company screenshots: balance, extra time and attendance go to the update preview; rosters go to the roster */
  async function readShots(files,stored,was){
    const res=[],cats={},mons={},rws={};let ros=0,bad=0;
    for(let k=0;k<files.length;k++){
      gMsg=s('gRead',{a:k+1,b:files.length});renderSp();
      let w=null;for(let q=0;q<2&&!w;q++)try{w=await WHRS.ocr(files[k]);}catch(e){}
      if(!w){bad++;continue;}
      const r=window.ShotParse?ShotParse.parse(w,{near:today(),me:SP.me}):{kinds:[]},id=stored&&stored[k]?stored[k].id:null,im={};
      if(r.own&&!SP.me)SP.me=r.own;
      if(r.kinds.length){r._f=files[k];res.push(r);if(id){cats[id]=r.kinds.indexOf('bal')>=0?'b':(r.kinds.indexOf('xt')>=0?'x':(r.kinds.indexOf('att')>=0?'a':'f'));mons[id]=topMonth(Object.keys(r.bal).concat(r.xt.map(x=>x.d),r.cards.map(x=>x.d),(r.fp||[]).map(x=>x.d)));}continue;}
      const rp=window.RosterParse?RosterParse.parse(w,{near:today()}):null;
      if(rp&&rp.ok&&rp.days.filter(d=>d.off||d.p.length).length>=4){ros++;if(id){cats[id]='r';mons[id]=topMonth(rp.days.map(d=>d.date));rws[id]=rp.ws;}try{await WHRS.run(files[k],was&&was[id]?rp.ws:null);}catch(e){}}
    }
    if(Object.keys(cats).length){SP.img.forEach(x=>{if(cats[x.id])x.c=cats[x.id];if(mons[x.id])x.m=mons[x.id];if(rws[x.id])x.rw=rws[x.id];});try{await spSave();}catch(e){}}
    const said=[];if(ros)said.push(s('gRos',{n:ros}));
    if(!res.length){gMsg=ros?s('appliedN',{x:s('gRos',{n:ros})}):s('gNoRead');if(bad)gMsg+=' • '+s('gBad',{n:bad});lastRes={at:Date.now(),msg:gMsg};renderSp();return;}
    await readNotes(res);
    const j=ShotParse.merge(res),R=RSx().plan;
    const nAtt=Object.keys(j.att).length;
    // a card covers one piece of the day; the other pieces of the shift had no remark = worked as rostered
    Object.keys(j.att).forEach(d=>{const v=j.att[d],pl=R[d],cs=j.cards.filter(c=>c.d===d);if(!v.p||!pl||pl.off||(pl.p||[]).length<=v.p.length)return;
      const at=q=>cs.filter(c=>toMin(c.pi)===q.i%1440&&toMin(c.po)===q.o%1440);if(!cs.every(c=>pl.p.some(q=>at(q).indexOf(c)>=0)))return;
      v.p=pl.p.map(q=>{const c=at(q),g=k=>(c.find(x=>x[k])||{})[k];return (g('ai')||hm(q.i%1440))+'-'+(g('ao')||hm(q.o%1440));});});
    const fd=j.fp.map(f=>f.d).concat(Object.values(SP.fp).map(f=>f.d)).sort(),inFp=d=>fd.length&&d>=fd[0]&&d<=fd[fd.length-1];
    // days with no attendance card on the company page = worked as rostered
    let nPlan=0;
    if(res.some(r=>r.cards.length||r.attSeen)){
      const mks=new Set(Object.keys(j.att).map(d=>d.slice(0,7)));if(!mks.size)mks.add(today().slice(0,7));
      Object.keys(R).sort().forEach(d=>{if(!mks.has(d.slice(0,7))||d>=today()||(P.startDate&&d<P.startDate))return;const p=R[d];if(!p||p.off||!(p.p||[]).length)return;if(j.att[d]||SP.att[d]||leaves[d]||inFp(d))return;j.att[d]='plan';nPlan++;});
    }
    // an item from the attendance carries the same reason as its card: use the card's when the item's own was not readable
    j.xt.forEach(x=>{if(!x.fa||!x.t||AR2.test(x.n||''))return;const f=c=>c.d===x.d&&c.kind==='late_out'&&c.po===x.t.split('-')[0]&&AR2.test(c.n||''),c=j.cards.find(f)||Object.values(SP.rc).find(f);if(c)x.n=c.n;});
    // keep the ids, notes and times already in the app for the same extra-time items
    const used=new Set();
    j.xt.forEach(x=>{const m=toMin(x.m);
      const id=Object.keys(SP.xt).find(i=>!used.has(i)&&SP.xt[i].src==='sp'&&SP.xt[i].d===x.d&&SP.xt[i].k===x.k&&SP.xt[i].m===m);
      if(id){used.add(id);x.id=id;}
      else x.id='ss'+x.d.replace(/-/g,'')+Math.random().toString(36).slice(2,6);});
    Object.keys(j.att).forEach(d=>{const o=SP.att[d],v=j.att[d];if(o&&o.why&&v&&typeof v==='object'&&!v.why)v.why=o.why;
      if(v&&typeof v==='object'&&!v.why){const c=j.cards.find(c=>c.d===d&&AR2.test(c.n||''));if(c)v.why=c.n;}
      // a missing punch was already worked out (or corrected) before: keep those times
      if(o&&o.src==='sp'&&o.p&&v.p&&o.miss&&o.miss===v.miss&&o.p.length===v.p.length)delete j.att[d];});
    if(Object.keys(j.bal).length)said.push(s('gBalW'));if(j.xt.length)said.push(s('gXtW',{n:j.xt.length}));if(nAtt)said.push(s('gAtW',{n:nAtt}));if(nPlan)said.push(s('gPlanW',{n:nPlan}));
    try{const pv=preview(readObj(j));imTxt='';imPv=null;
      if(pv.n){await applyCode(pv);try{WHok();}catch(e){}const parts=[];const cnt=(a,lbl)=>{if(!a.length)return;const nw=a.filter(x=>x[1]==='new').length,up=a.length-nw;parts.push(lbl+' ('+[nw?s('chgNew',{n:nw}):'',up?s('chgUpd',{n:up}):''].filter(Boolean).join(SEPc())+')');};
        cnt(pv.plan,s('imPlan'));cnt(pv.att,s('imAtt'));cnt(pv.xt,s('imXt'));cnt(pv.rc,s('imRc'));cnt(pv.fp,s('imFp'));cnt(pv.bal,s('imBal'));
        imMsg=s('appliedN',{x:parts.join(' • ')});}
      else imMsg=s('gNoChg');
      if(ros)imMsg+=' • '+s('gRos',{n:ros});
      if(bad)imMsg+=' • '+s('gBad',{n:bad});
      const all=j.xt.map(x=>({k:x.k,m:toMin(x.m)})).concat(Object.values(SP.xt)),lost=[];
      res.forEach(r=>(r.lost||[]).filter(z=>z.m).forEach(z=>{if(!all.some(x=>x.k===z.k&&x.m===toMin(z.m)))lost.push(kName(z)+' '+z.m);}));
      if(lost.length)imMsg+=' • '+s('xLost',{x:[...new Set(lost)].join(SEPc())});
      // cards whose length could not be read: reported when that photo shows more of them on the day than are saved
      const sv=Object.values(SP.xt),noM=[];
      res.forEach(r=>(r.lost||[]).filter(z=>!z.m).forEach(z=>{const on=a=>a.filter(x=>x.d===z.d&&x.k===z.k).length;
        if(on(sv)<on(r.xt||[])+on(r.lost))noM.push(kName(z)+' '+z.d.slice(8)+'/'+z.d.slice(5,7));}));
      if(noM.length)imMsg+=' • '+s('xLostM',{x:[...new Set(noM)].join(SEPc())});
      if(res.some(r=>r.fpSeen)){
        // nothing of his was read: say only that, not "everything matches"
        if(!j.fp.length&&!j.po.length&&!j.xt.length&&!j.cards.length&&!Object.keys(j.bal).length)imMsg=s('gDone',{n:files.length});
        if(!SP.me)imMsg+=' • '+s('fpNoMe');else if(!j.fp.length)imMsg+=' • '+s('fpNone',{n:SP.me});
        const fl=[...new Set(res.reduce((a,r)=>a.concat(r.fpLost||[]),[]))].filter(x=>!j.fp.some(f=>x===f.pi+'-'+f.po));if(fl.length)imMsg+=' • '+s('fpLost',{x:fl.join(SEPc())});}
      lastRes={at:Date.now(),msg:imMsg};}catch(e){imPv=null;imMsg=s('imBad')+' ('+e.message+')';}
    gMsg=imMsg;renderSp();
  }
  const imgM=x=>x.m||(x.at?ymd(new Date(x.at)):String(x.ws||today())).slice(0,7);
  const monTxt=mk=>new Date(+mk.slice(0,4),+mk.slice(5,7)-1,1).toLocaleDateString(t('loc2'),{month:'long',year:'numeric'});
  function gView(u){const v=h('div',{id:'rsView',onclick:()=>v.remove()},h('img',{src:u}),h('button',{class:'pri',textContent:'✕'}));document.body.append(v);}
  async function gShare(x){try{const u=await WHRS.img(x.id);const b=await (await fetch(u)).blob();const f=new File([b],'shiftpilot-'+imgM(x)+'-'+x.c+'-'+x.id.slice(0,4)+'.jpg',{type:b.type||'image/jpeg'});
    if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:(lang==='ar'?'صور السيستم ':'Work system ')+imgM(x)});else saveFile(f.name,b);}catch(e){}}
  /* one list per month: the photos uploaded here + roster photos added from the Work schedule page */
  function galBox(){
    const cl=c=>(CATS().find(k=>k[0]===c)||['',c])[1],by={};
    const put=(m,x)=>{(by[m]=by[m]||[]).push(x);};
    SP.img.forEach(x=>put(imgM(x),x));
    ((RSx()&&RSx().weeks)||[]).forEach(w=>{if(!w.img||SP.img.some(x=>x.c==='r'&&WHRS.sat(x.rw||x.ws)===WHRS.sat(w.ws)))return;put(topMonth(Array.from({length:7},(_,i)=>addD(w.ws,i))),{id:w.img,c:'r',at:w.at,ro:1});});
    const cur=today().slice(0,7);if(!by[cur])by[cur]=[];
    const tile=x=>{const im=h('img',{alt:cl(x.c),loading:'lazy'});WHRS.img(x.id).then(u=>{if(u)im.src=u;}).catch(()=>{});im.onclick=()=>{if(im.src)gView(im.src);};
      const at=x.at?ymd(new Date(x.at)):'';
      return h('div',{class:'spgt'},im,h('small',{textContent:cl(x.c)+(at?' • '+at.slice(8)+'/'+at.slice(5,7):'')}),x.ro?h('small',{class:'sub',textContent:s('gRos2')}):'',
        h('div',{class:'row'},h('button',{textContent:s('gSaveB'),onclick:()=>gShare(x)}),x.ro?'':h('button',{textContent:'✕',title:s('gDel'),onclick:ev=>cf2(ev.currentTarget,async()=>{try{const A=await claude.use('assets');await A.delete(x.id);}catch(e){}SP.img=SP.img.filter(y=>y.id!==x.id);await spSave();renderSp();})})));};
    const month=mk=>{const its=by[mk].slice().sort((a,b)=>(b.at||0)-(a.at||0)),miss=['r','x','a','b','f'].filter(c=>!its.some(x=>x.c===c)).map(cl),op=gOpen[mk]!=null?gOpen[mk]:mk===cur;
      const det=h('details',{class:'spgs',ontoggle:e=>{gOpen[mk]=e.target.open;}},h('summary',{style:'cursor:pointer;font-weight:700',textContent:'📁 '+s('gMon',{m:monTxt(mk)})+' ('+its.length+')'}),
        its.length?h('div',{class:'spgi'},its.map(tile)):h('div',{class:'sub',style:'margin-top:6px',textContent:s('gNone')}),
        miss.length&&its.length?h('div',{class:'sub',style:'color:var(--ot);margin-top:6px',textContent:s('gMiss',{c:miss.join(SEPc())})}):'');
      if(op)det.open=true;return det;};
    return h('div',{id:'spGal',style:'margin-top:14px'},h('h3',{class:'dx-h',textContent:'📸 '+s('gT')}),h('div',{class:'sub',style:'margin:6px 0',textContent:s('gSub')}),
      Object.keys(by).sort().reverse().map(month));
  }
  const camBtn=cat=>h('button',{title:s('gUp'),textContent:'📷',onclick:()=>{if(sec!=='sps')go('sps');gPick(cat);}});
  function jump(id){setTimeout(()=>{const e=document.getElementById(id);if(e){if(e.tagName==='DETAILS')e.open=true;e.scrollIntoView({behavior:'smooth',block:'start'});}},120);}
  function askOther(d){if(!d)return;forceAsk.add(d);delete af[d];if(sec!=='spa')go('spa');renderSp();jump('spAsk');}

  function renderSp(){
    const cm=co(spM),card=(id,ttl,sub)=>{const c=document.getElementById(id);if(!c)return null;c.replaceChildren(h('h2',{textContent:ttl}),h('div',{class:'sub pgsub',textContent:sub}));return c;};
    const nav=()=>h('div',{class:'row sp spnav'},
      h('button',{textContent:t('prev'),onclick:()=>{spM=addM(spM,-1);renderSp();}}),
      h('input',{type:'month',value:spM,onchange:e=>{if(e.target.value){spM=e.target.value;renderSp();}}}),
      h('button',{textContent:t('next'),onclick:()=>{spM=addM(spM,1);renderSp();}}));
    // 1. attendance
    const A=card('spAttCard','🕘 '+s('nSpA'),s('pgA'));
    if(A){const ask=askBlock(3);let pick=today();
      A.append(ask?ask:h('div',{class:'sub ok',style:'margin:6px 0',textContent:s('askNone')}),
        h('div',{class:'row',style:'margin:6px 0 10px'},h('input',{type:'date',value:pick,max:addD(today(),1),onchange:e=>{pick=e.target.value;}}),h('button',{textContent:s('askPick'),onclick:()=>askOther(pick)})),
        nav(),attBox(spM));if(window.WHRev)A.append(WHRev.table(spM));}
    // 2. extra time
    const X=card('spXtCard','⏱ '+s('nSpX'),s('pgX'));
    if(X)X.append(nav(),xtTop(),rcBox(spM),xtBox(cm),sysBal(cm));
    // 3. overtime and balance
    const B=card('spCard','⚖️ '+s('nSp'),s('pgB'));
    if(B)B.append(nav(),
      h('h3',{class:'dx-h',id:'spSum',textContent:'📊 '+s('sumT')}),sumTiles(cm),
      h('h3',{class:'dx-h',id:'spBal',textContent:'⚖️ '+s('balT',{m:spM})}),balTiles(cm),h('div',{class:'sub',style:'margin-top:4px',textContent:s('balNote')}),
      h('details',{class:'spim',style:'margin-top:12px'},h('summary',{textContent:'🗓 '+s('wkT'),style:'cursor:pointer;font-weight:700'}),weekBox(spM)));
    // 4. match with the work system
    const S=card('spSyncCard','🔄 '+s('nSpS'),s('pgS'));
    if(S){
      S.append(h('div',{class:'spsteps'},h('span',{textContent:s('stp1')}),h('span',{textContent:s('stp2')}),h('span',{textContent:s('stp3')})),
        h('div',{class:'row',style:'margin:10px 0'},h('button',{class:'pri big',disabled:gBusy,textContent:gBusy?'⏳ '+gMsg:s('gReadB'),onclick:()=>{gPick();}})));
      if(!gBusy&&(lastRes||gMsg))S.append(h('div',{class:'spres'},h('b',{textContent:s('lastRes')+': '}),(lastRes&&lastRes.msg)||gMsg));
      // differences: system balance figures vs the app
      const sys=SP.bal[spM],dl=h('div',{class:'spdiff'},h('h3',{class:'dx-h',textContent:'🔍 '+s('diffT')+' — '+spM}));
      if(!sys)dl.append(h('div',{class:'sub',textContent:s('diffNoSys')}));
      else{const bad=[];[['deep','bDeep'],['left','bLeft'],['cov','bCov'],['req','bReq'],['air','bAir'],['back','bBack'],['hand','bHand'],['ot','bOt']].forEach(([k,l])=>{const ov=cm.offV(k);if(ov==null||cm[k]==null)return;
          if(Math.abs(ov-cm[k])>0)bad.push(h('div',{class:'row sp'},h('span',{textContent:s(l)}),h('span',{class:'ltr',textContent:s('bSys',{v:hmm(ov)})+'  •  '+s('appV',{v:hmm(cm[k])})})));});
        dl.append(...(bad.length?bad:[h('div',{class:'sub ok',textContent:s('diffNone')})]));
        if(cm.pend)dl.append(h('div',{class:'sub',style:'margin-top:4px',textContent:s('sPend')+': '+hmm(cm.pend)}));}
      S.append(nav(),window.WHRev?WHRev.box(spM):dl,galBox(),advBox(),setBox());
    }
  }
  function advBox(){const b=importBox();b.open=!!imPv;b.querySelector('summary').textContent='🧩 '+s('advT');
    b.querySelectorAll('button').forEach(x=>{if(x.textContent===s('gReadB'))x.remove();});
    if(!imPv)b.querySelectorAll('.sub').forEach(x=>{if(x.textContent===imMsg&&imMsg)x.remove();});return b;}

  /* ---------- Home: the question card on top; punching hidden in question mode ---------- */
  function applyMode(){document.body.classList.toggle('spask-m',isMode('ask'));}
  const rd0=renderDash;
  renderDash=function(){rd0.apply(this,arguments);try{
    const o=document.getElementById('spHome');if(o)o.remove();
    const b=askBlock(1);if(!b)return;b.id='spHome';b.hidden=sec!=='dash';const d=$('#today');if(d)d.before(b);
  }catch(e){}};
  // in question mode the Today card shows today's shift instead of a clock
  const rt0=renderToday;
  renderToday=function(){rt0.apply(this,arguments);try{
    if(!isMode('ask'))return;const c=$('#today');if(!c)return;const td=today(),p=planOf(td);
    const box=h('div',{class:'sptd'});
    if(!p)box.append(h('div',{class:'sub',textContent:s('tdNone')}));
    else if(p.off)box.append(h('b',{textContent:'🌴 '+s('kOff')}));
    else{const b=bandsOf(p.p),nm=nowMin(),st=p.p[0].i,en=p.p[p.p.length-1].o;
      box.append(h('div',{class:'sub',textContent:s('tdShift')}),h('div',{class:'big ltr',style:'font-size:24px',textContent:ptxt(p.p)}),
        h('div',{class:'sub',textContent:hmm(b.all)+' '+s('rH')+' • '+kindLbl(kindOf(p))+(b.deep&&kindOf(p)==='core'?' • '+s('bDeep')+' '+hmm(b.deep):'')}),bandBar(p.p),
        h('div',{class:'sub',style:'margin-top:4px',textContent:nm<st?s('tdBefore',{m:hmm(st-nm)}):(nm<en?s('tdNow',{m:hmm(en-nm)}):s('tdAfter'))}));}
    if(p&&!p.off)box.append(h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'pri',textContent:s('askBtn'),onclick:()=>{forceAsk.add(td);delete af[td];renderDash();jump('spHome');}})));
    const big=c.querySelector('.big');if(big)big.replaceWith(box);else c.append(box);
  }catch(e){}};

  /* ---------- reports ---------- */
  const E=v=>esc(v),B=v=>'<span class="ltr">'+esc(v)+'</span>';
  const css=()=>(window.WHRep?WHRep.css():'')+'.rp2 .ch{display:inline-block;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:700;margin:1px;background:#f2f4f7;color:#344054}.rp2 .ch.ok{background:#dcfae6;color:#067647}.rp2 .ch.no{background:#fee4e2;color:#b42318}.rp2 .ch.wait,.rp2 .ch.todo{background:#fef0c7;color:#93370d}.rp2 .ch.deep{background:#ebe9fe;color:#5925dc}.rp2 .k.d b{color:#5925dc}.rp2 .bb{display:flex;height:6px;border-radius:3px;overflow:hidden;min-width:70px;margin-top:3px}.rp2 .bb i{display:block}.rp2 ul{margin:4px 0;padding-inline-start:18px}.rp2 td.tm{white-space:nowrap;font-variant-numeric:tabular-nums}.rp2 td.cs{min-width:120px}.rp2 td.nw{font-size:10.5px;color:#475467;min-width:140px}';
  const doc=(title,body)=>'<!DOCTYPE html><html lang="'+lang+'" dir="'+(lang==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(title)+'</title><style>body{margin:0;background:#eef0f3;padding:16px}'+css()+'@media print{body{background:#fff;padding:0}}</style></head><body>'+body+'</body></html>';
  const head=(title,sub,per)=>{const nm=P.empName||'';return '<div class="hd"><div class="lg"><div class="mk">'+E((nm[0]||'M').toUpperCase())+'</div><div><div class="tt">'+E(title)+'</div><div class="st">'+E([nm,P.empPos,P.empCo].filter(Boolean).join(' • ')||sub||'')+'</div></div></div><div class="mt">'+E(t('month'))+': <b>'+B(per)+'</b><br>'+E(lang==='ar'?'تاريخ الإصدار':'Issued')+': <b>'+B(today())+'</b></div></div>';};
  const kk=(l,v,c)=>'<div class="k'+(c?' '+c:'')+'"><small>'+E(l)+'</small><b>'+E(v)+'</b></div>';
  function spReport(mk){
    const c=co(mk),R=RSx().plan,rows=attRows(mk),xs=c.xs;
    const st={ok:s('stOk'),wait:s('stWait'),no:s('stNo'),todo:s('stTodo')};
    const tw=ps=>(ps||[]).map(q=>B(tt(q.i)+'→'+(q.o==null?'…':tt(q.o)))).join('<br>');
    const bb=ps=>{const b=bandsOf(ps);return b.all?'<div class="bb">'+['early','office','late','deep'].filter(k=>b[k]).map(k=>'<i style="flex:'+b[k]+';background:'+BCOL[k]+'"></i>').join('')+'</div>':'';};
    const day=monthDates(mk).filter(d=>d<=today()&&(R[d]||realDay(d)||SP.att[d])).map((d,i)=>{
      const p=R[d],r=rows.find(x=>x.d===d),b=p&&!p.off?bandsOf(p.p):null;
      return '<tr><td class="n">'+B(d.slice(8)+'/'+d.slice(5,7))+'</td><td>'+E(dn(d,true))+'</td><td class="tm">'+(p?(p.off?E(s('kOff')):tw(p.p)+bb(p.p)):'—')+'</td><td>'+(p&&!p.off?E(kindLbl(kindOf(p))):'')+'</td>'
        +'<td class="n">'+(b?B(hmm(b.all)):'—')+'</td><td class="n o">'+(b&&kindOf(p)==='core'&&b.deep?B(hmm(b.deep)):'—')+'</td><td class="tm">'+(r&&r.act?tw(r.act):'—')+'</td><td class="n">'+(r&&r.w?B(hmm(r.w)):'—')+'</td><td class="cs">'+(r?r.chips.filter(x=>x[0]!==s('cImp')).map(x=>'<span class="ch '+x[1]+'">'+E(x[0])+'</span>').join(''):'')+'</td><td class="nw">'+(r&&r.a.why?E(r.a.why):'')+'</td></tr>';}).join('');
    let wk='';weeksOf(mk).forEach(w=>{let tot=0,ot=0,act=0;for(let i=0;i<7;i++){const d=addD(w,i),p=R[d];if(p&&!p.off&&p.p){const b=bandsOf(p.p);tot+=b.all;if(kindOf(p)==='core')ot+=b.deep;}if(realDay(d))act+=total(d).t;}
      wk+='<tr><td class="n">'+B(w+' → '+addD(w,6))+'</td><td class="n">'+B(hmm(tot))+'</td><td class="n o">'+B(hmm(ot))+'</td><td class="n">'+B(hmm(act))+'</td></tr>';});
    const xr=xs.map(x=>'<tr><td class="n">'+B(x.d)+'</td><td>'+E(kName(x))+'</td><td class="n">'+(x.i!=null?B(tt(x.i)+' → '+tt(x.o)):'—')+'</td><td class="n o">'+B((x.k==='back'?'−':'')+hmm(x.m))+'</td><td><span class="ch '+(x.k==='back'?'':x.st)+'">'+E(x.k==='back'?s('kBack'):st[x.st])+'</span></td><td>'+E(x.k==='back'?'':(x.to==='ot'?s('toOt'):s('toBal')))+'</td><td>'+E(x.n||'')+'</td></tr>').join('');
    const q=[];
    rows.forEach(r=>{const dd=r.d.slice(8)+'/'+r.d.slice(5,7);if(r.df.unc)q.push(s('rQun',{d:dd}));else if(r.chips.some(x=>x[0]===s('cWhy')))q.push(s('rQ15',{d:dd,m:Math.max(Math.abs(r.df.a||0),Math.abs(r.df.l||0))}));});
    xs.forEach(x=>{const dd=x.d.slice(8)+'/'+x.d.slice(5,7);if(x.st==='todo'&&x.k!=='back')q.push(s('rQtodo',{d:dd,m:hmm(x.m)}));if(x.st==='wait')q.push(s('rQwait',{d:dd,m:hmm(x.m)}));if(x.st==='no')q.push(s('rQno',{d:dd,m:hmm(x.m)}));});
    if(window.WHRev)WHRev.lines(mk).forEach(x=>q.push(x));
    const ov=k=>c.offV(k)!=null?' ('+s('bSys',{v:hmm(c.offV(k))})+')':'';
    const body='<div class="rp2">'+head(s('rpT'),t('title'),mk)
      +'<h3>'+E(s('sumT'))+'</h3><div class="ks">'+kk(s('sWorked'),hmm(c.worked))+kk(s('sRost'),hmm(c.rost))+kk(s('sUnconf'),hmm(c.unconf))+kk(s('sPend'),hmm(c.pend))+kk(s('bDeep'),hmm(c.deep),'d')+kk(s('bLeft'),hmm(c.left),'o')+kk(s('sPay'),hmm(c.paidMin),'o')+(hasPay()?kk(s('rMoney'),raw(()=>money(c.paidMin/60*P.otRate)),'o'):'')+'</div>'
      +'<h3>'+E(s('balT',{m:mk}))+'</h3><table><thead><tr><th></th><th>'+E(lang==='ar'?'التطبيق':'App')+'</th></tr></thead><tbody>'
      +[[s('bCov'),c.cov,'cov'],[s('bReq'),c.req,'req'],[s('bAir'),c.air,'air'],[s('bHand'),c.hand,'hand'],[s('bBack'),-c.back,'back'],[s('bLeft'),c.left,'left'],[s('bOt'),c.ot,'ot'],[s('bDeep')+' = '+hmm(c.deepR)+' + '+hmm(c.deepX),c.deep,'deep']].map(r=>'<tr><td>'+E(r[0])+'</td><td class="n">'+B(hmm(r[1]))+E(ov(r[2]))+'</td></tr>').join('')+'</tbody></table>'
      +'<h3>'+E(s('rDay'))+'</h3><table><thead><tr><th>'+E(s('xDate'))+'</th><th></th><th>'+E(s('atPlan'))+'</th><th>'+E(s('xKind'))+'</th><th>'+E(s('rH'))+'</th><th>'+E(s('pDeep'))+'</th><th>'+E(s('atAct'))+'</th><th>'+E(s('atWorked'))+'</th><th>'+E(s('atSt'))+'</th><th>'+E(s('xNote'))+'</th></tr></thead><tbody>'+(day||'<tr><td colspan="10">'+E(s('noData'))+'</td></tr>')+'</tbody>'
      +'<tfoot><tr><td colspan="4">'+E(s('total'))+'</td><td class="n">'+B(hmm(c.rost))+'</td><td class="n o">'+B(hmm(c.deepR))+'</td><td></td><td class="n">'+B(hmm(c.shiftW))+'</td><td colspan="2"></td></tr></tfoot></table>'
      +'<h3>'+E(s('rWeek'))+'</h3><table><thead><tr><th></th><th>'+E(s('atPlan'))+'</th><th>OT</th><th>'+E(s('atAct'))+'</th></tr></thead><tbody>'+wk+'</tbody></table>'
      +'<h3>'+E(s('rX'))+'</h3><table><thead><tr><th>'+E(s('xDate'))+'</th><th>'+E(s('xKind'))+'</th><th>'+E(s('xFrom'))+'</th><th>'+E(s('xMins'))+'</th><th>'+E(s('xSt'))+'</th><th>'+E(s('xTo2'))+'</th><th>'+E(s('xNote'))+'</th></tr></thead><tbody>'+(xr||'<tr><td colspan="7">'+E(s('xNone'))+'</td></tr>')+'</tbody></table>'
      +'<h3>'+E(s('rQ'))+'</h3><div class="nt">'+(q.length?'<ul>'+q.map(x=>'<li>'+E(x)+'</li>').join('')+'</ul>':E(s('rQnone')))+'</div>'
      +'<div class="nt"><b>'+E(s('rBasis'))+':</b> '+E(s('rBasisTxt'))+'</div>'
      +'<div class="ft"><span>'+B('MS-SP-'+mk)+'</span><span>'+E(t('title'))+'</span></div></div>';
    return doc(s('rpT')+' — '+mk,body);
  }
  function monReport(mk){
    const S=monSum(mk),rows=S.mv.slice().sort((a,b)=>a.d.localeCompare(b.d));
    const accN=id=>id&&mny[id]?mny[id].name:'';
    const tr=rows.map(x=>'<tr><td class="n">'+B(x.d)+'</td><td>'+E(x.t==='in'?s('inT'):(x.t==='ou'?s('outT'):'⇄'))+'</td><td>'+E(x.t==='tr'?accN(x.from)+' → '+accN(x.to):mcL(x.cat))+'</td><td>'+E(x.note||'')+'</td><td>'+E(accN(x.acc))+'</td><td class="n'+(x.t==='ou'?' o':'')+'">'+B(money(x.amt))+'</td></tr>').join('');
    const cats=catTot(S.ouM),ct=Object.keys(cats).sort((a,b)=>cats[b]-cats[a]).map(k=>'<tr><td>'+E(mcL(k))+'</td><td class="n">'+B(money(cats[k]))+'</td></tr>').join('');
    const body='<div class="rp2">'+head(s('r5'),t('title'),mk)+'<div class="ks">'+kk(s('inT'),money(S.tin))+kk(s('outT'),money(S.tout),'o')+kk(s('netT'),money(S.tin-S.tout))+'</div>'
      +'<h3>'+E(s('r5'))+'</h3><table><thead><tr><th>'+E(s('xDate'))+'</th><th></th><th>'+E(s('xKind'))+'</th><th>'+E(s('xNote'))+'</th><th>'+E(s('accT'))+'</th><th>'+E(s('total'))+'</th></tr></thead><tbody>'+(tr||'<tr><td colspan="6">'+E(s('noData'))+'</td></tr>')+'</tbody></table>'
      +(ct?'<h3>'+E(s('outT'))+'</h3><table><tbody>'+ct+'</tbody></table>':'')+'</div>';
    return doc(s('r5')+' — '+mk,body);
  }
  function accReport(){
    const acc=mlist('ac').map(i=>'<tr><td>'+E(mny[i].name)+'</td><td class="n">'+B(money(accBal(i)))+'</td></tr>').join('');
    const db=mlist('db').map(i=>{const x=mny[i],pd=dpOf(i);return '<tr><td>'+E(x.who||'')+'</td><td>'+E(x.dir==='me'?s('dMe'):s('dThey'))+'</td><td class="n">'+B(money(x.amt))+'</td><td class="n">'+B(money(pd))+'</td><td class="n o">'+B(money(x.amt-pd))+'</td><td class="n">'+B(x.due||'—')+'</td><td>'+E(x.note||'')+'</td></tr>';}).join('');
    const body='<div class="rp2">'+head(s('r6'),t('title'),today())+'<h3>'+E(s('accT'))+'</h3><table><tbody>'+(acc||'<tr><td>'+E(s('noData'))+'</td></tr>')+'</tbody></table>'
      +'<h3>'+E(s('dbtT'))+'</h3><table><thead><tr><th></th><th></th><th>'+E(s('total'))+'</th><th>'+E(s('dPaid'))+'</th><th>'+E(s('dLeft'))+'</th><th>'+E(s('due'))+'</th><th>'+E(s('xNote'))+'</th></tr></thead><tbody>'+(db||'<tr><td colspan="7">'+E(s('noData'))+'</td></tr>')+'</tbody></table></div>';
    return doc(s('r6'),body);
  }
  function fileOf(key,mk){
    const xr=(window.WHRepX||[]).find(r=>r[0]===key);if(xr)return [raw(()=>xr[4](mk)),xr[5](mk)];
    const f=window.WHRep?WHRep.files(mk):[];
    if(key==='sp')return [raw(()=>spReport(mk)),'shifts-overtime-'+mk+'.html'];
    if(key==='att')return [f[0]&&f[0][2],'attendance-report-'+mk+'.html'];
    if(key==='sal')return [f[1]&&f[1][2],'salary-statement-'+mk+'.html'];
    if(key==='com'){const csv=f[2]?f[2][2]:'';const L2=csv.replace(/^\uFEFF/,'').split('\n').filter(Boolean).map(l=>l.split(','));const html=doc(s('r4')+' — '+mk,'<div class="rp2">'+head(s('r4'),t('title'),mk)+'<table><thead><tr>'+(L2[0]||[]).map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+(L2.slice(1).map(r=>'<tr>'+r.map(x=>'<td>'+E(x.replace(/^"|"$/g,''))+'</td>').join('')+'</tr>').join('')||'<tr><td>'+E(s('noData'))+'</td></tr>')+'</tbody></table></div>');return [raw(()=>html),'commissions-'+mk+'.html'];}
    if(key==='mon')return [raw(()=>monReport(mk)),'money-flow-'+mk+'.html'];
    if(key==='acc')return [raw(()=>accReport()),'accounts-debts-'+today()+'.html'];
    return [null,''];
  }
  function openRep(key,mk){const r=fileOf(key,mk||today().slice(0,7));if(!r[0])return;if(window.WHRep)WHRep.print(r[0],r[1]);else saveFile(r[1],r[0]);}
  window.WHRepKit={doc:doc,head:head,kk:kk,E:E,B:B};window.WHOpenRep=openRep;window.WHRepHtml=(k,mk)=>fileOf(k,mk)[0];
  const REPS=[['sp','⏱️','r1','r1s'],['att','🕘','r2','r2s'],['sal','💰','r3','r3s'],['com','💼','r4','r4s'],['mon','💵','r5','r5s'],['acc','🏦','r6','r6s']];
  let rhM=today().slice(0,7);
  function renderHub(){
    const c=document.getElementById('repHub');if(!c)return;
    c.replaceChildren(h('h2',{textContent:'📄 '+s('rpHubT')}),h('div',{class:'sub',style:'margin-bottom:8px',textContent:s('rpHubSub')}),
      h('div',{class:'row',style:'margin-bottom:8px'},h('input',{type:'month',value:rhM,onchange:e=>{if(e.target.value)rhM=e.target.value;}})),
      h('div',{class:'sprh'},REPS.concat(window.WHRepX||[]).map(r=>h('div',{class:'sprb'},h('div',{},h('b',{textContent:r[1]+' '+(typeof r[2]==='function'?r[2]():s(r[2]))}),h('div',{class:'sub',textContent:typeof r[3]==='function'?r[3]():s(r[3])})),
        h('div',{class:'row'},h('button',{class:'pri',textContent:'🖨 PDF',onclick:()=>openRep(r[0],rhM)}),h('button',{textContent:'⬇',title:'HTML',onclick:()=>{const f=fileOf(r[0],rhM);if(f[0])saveFile(f[1],f[0]);}}))))));
  }
  // one report button at the end of every page
  const PAGE_REP={dash:'sp',sp:'sp',spa:'att',spx:'sp',sps:'sp',day:'att',rost:'sp',month:'att',sal:'sal',com:'com',mon:'mon',acc:'acc'};
  function pageBtn(){
    let b=document.getElementById('pgRep');
    const key=PAGE_REP[sec]||(window.WHPageRep&&WHPageRep[sec]);
    if(!key){if(b)b.hidden=true;return;}
    if(!b){b=h('div',{id:'pgRep',class:'noprint'});}
    const S=SECTIONS.find(x=>x.id===sec);if(!S)return;
    const last=S.cards.map(id=>document.getElementById(id)).filter(e=>e&&!e.hidden).pop();
    if(!last)return;if(last.nextElementSibling!==b)last.after(b);
    const mk=sec==='sp'?spM:(typeof month!=='undefined'&&(sec==='month'||sec==='day')?month:today().slice(0,7));
    b.hidden=false;b.replaceChildren(h('button',{textContent:s('rpPage')+' ('+(key==='acc'?today():mk)+')',onclick:()=>openRep(key,mk)}),h('button',{textContent:'📄 '+s('nReps'),onclick:()=>go('reps')}));
  }

  /* ---------- mount ---------- */
  function mount(){
    if(!document.getElementById('spCard')){const c=h('div',{class:'card',id:'spCard',hidden:true});const a=$('#monthCard');if(a)a.after(c);else document.body.append(c);}
    if(!document.getElementById('repHub')){const c=h('div',{class:'card',id:'repHub',hidden:true});const a=$('#monthCard');if(a)a.before(c);}
    if(!SECTIONS.some(x=>x.id==='sp'))SECTIONS.push({id:'sp',icon:'⏱️',k:'nSp',cards:['spCard']});
    const sc=document.getElementById('spCard');
    [['spAttCard','spa','nSpA'],['spXtCard','spx','nSpX'],['spSyncCard','sps','nSpS']].forEach(([cid,id,k])=>{
      if(!document.getElementById(cid)){const c=h('div',{class:'card',id:cid,hidden:true});sc.after(c);}
      if(!SECTIONS.some(x=>x.id===id))SECTIONS.push({id:id,icon:'⏱️',k:k,cards:[cid]});});
    try{Object.assign(T.ar,{nSpA:L.ar.nSpA,nSpX:L.ar.nSpX,nSpS:L.ar.nSpS});Object.assign(T.en,{nSpA:L.en.nSpA,nSpX:L.en.nSpX,nSpS:L.en.nSpS});}catch(e){}
    const D=SECTIONS.find(x=>x.id==='dash');if(D&&D.cards.indexOf('spHome')<0){const i=D.cards.indexOf('today');D.cards.splice(i<0?0:i,0,'spHome');}
    const M=SECTIONS.find(x=>x.id==='month');if(M&&M.cards.indexOf('repHub')<0)M.cards.unshift('repHub');
    const wk=GROUPS.find(g=>g.id==='work');if(wk)wk.items=['dash','spa','spx','sp','sps','rost','day','month'].filter(id=>SECTIONS.some(x=>x.id===id));
    // every personal list lives under "Personal accounts" (tasks included)
    const me=GROUPS.find(g=>g.id==='me');if(me&&wk){wk.items=wk.items.filter(x=>x!=='tk');me.items=['sal','com','mon','acc','tk'].filter(id=>SECTIONS.some(x=>x.id===id));}
    // a sub-menu item opens its own list alone (the parent item still shows the whole page)
    const J=(sc,id)=>()=>{try{const k=(WHNavKids[sc]||[]).find(x=>x[3]===id);if(k&&window.WHKidSel)WHKidSel(sc,k[0]);}catch(e){}go(sc);const S=SECTIONS.find(x=>x.id===sc);if(S&&S.cards.indexOf(id)>=0){S.cards.forEach(c=>{const e=document.getElementById(c);if(e)e.hidden=c!==id;});window.scrollTo(0,0);}else jump(id);};
    window.WHNavKids={
      sal:[['s',()=>s('kSal'),J('sal','salCard')],['p',()=>s('kSlip'),J('sal','slipCard')],['y',()=>s('kYr'),()=>{go('yr');}]],
      mon:[['t',()=>s('kTx'),()=>go('mon')],['e',()=>t('nExp'),()=>go('exp')],['c',()=>t('nCus'),()=>go('cus')]],
      acc:[['a',()=>s('kAcc'),J('acc','accCard'),'accCard'],['d',()=>s('kDbt'),J('acc','dbtCard'),'dbtCard'],['g',()=>s('kGl'),J('acc','glCard'),'glCard']],
      month:[['r',()=>s('rpHubT'),J('month','repHub')],['m',()=>t('nMonth'),J('month','monthCard')]]};
    try{Object.assign(T.ar,{nMonth:'الملخص والتقارير'});}catch(e){}
    /* v17: four sections (home, work, accounts, reports) + settings; pages inside a section are tabs */
    if(!document.getElementById('homeCard')){const c=h('div',{class:'card hcard',id:'homeCard',hidden:true});const a=$('#rsBar')||$('#spHome')||$('#today');if(a)a.before(c);}
    if(D&&D.cards.indexOf('homeCard')<0)D.cards.unshift('homeCard');
    const SX=SECTIONS.find(x=>x.id==='spx');SECTIONS.forEach(S=>{if(S!==SX)S.cards=S.cards.filter(c=>c!=='extra');});if(SX&&SX.cards.indexOf('extra')<0)SX.cards.push('extra');
    const DAY=SECTIONS.find(x=>x.id==='day'),SA=SECTIONS.find(x=>x.id==='spa');
    if(DAY&&SA)DAY.cards.forEach(c=>{if(SA.cards.indexOf(c)<0)SA.cards.push(c);});
    if(M){M.cards=M.cards.filter(c=>c!=='repHub');if(!SECTIONS.some(x=>x.id==='reps'))SECTIONS.splice(SECTIONS.indexOf(M),0,{id:'reps',icon:'📄',k:'nReps',cards:['repHub']});}
    try{['ar','en'].forEach(l=>Object.assign(T[l],{gHome:L[l].gHome,gRep:L[l].gRep,gMe:L[l].gMeS,nReps:L[l].nReps,nMonth:L[l].nMonS}));}catch(e){}
    const has=id=>SECTIONS.some(x=>x.id===id),G=(id,k,items,tabs)=>{let g=GROUPS.find(x=>x.id===id);if(!g){g={id:id,icon:'',k:k};GROUPS.splice(GROUPS.length-1,0,g);}g.k=k;g.items=items.filter(has);g.tabs=(tabs||items).filter(has);return g;};
    G('home','gHome',['dash']);
    G('work','gWork',['spa','spx','sp','sps','rost','day'],['spa','spx','sp','sps','rost']);
    G('me','gMe',['sal','com','mon','acc','tk']);
    G('rep','gRep',['reps','month']);
    const order=['home','work','me','rep','set'];GROUPS.sort((x,y)=>order.indexOf(x.id)-order.indexOf(y.id));
    window.WHNavParent={day:'spa'};
    delete WHNavKids.month;delete WHNavKids.mon;delete WHNavKids.sal;
  }
  const rn0=renderNav;renderNav=function(){rn0.apply(this,arguments);try{pageBtn();}catch(e){}try{const m=document.getElementById('qMenu'),f=document.getElementById('qFab');if(m&&!m.hidden&&qSec!==sec){m.hidden=true;if(f)f.classList.remove('on');}qSec=sec;}catch(e){}};let qSec=null;
  const ra0=renderAll;renderAll=function(){ra0.apply(this,arguments);try{applyMode();renderSp();renderHub();pageBtn();}catch(e){console.error(e);}try{renderHome();quick();}catch(e){console.error(e);}};
  // backups carry this data too
  const bk0=bkData;bkData=function(){const o=JSON.parse(bk0.apply(this,arguments));o.docs=o.docs||{};o.docs.sp=SP;return JSON.stringify(o);};
  const dr0=window.WHDocsRestore;window.WHDocsRestore=async function(d){if(dr0)await dr0.apply(this,arguments);try{if(d&&d.sp&&typeof d.sp==='object'&&typeof col!=='undefined'&&col){SP=norm(d.sp);await col.doc('sp').set(SP);renderAll();}}catch(e){}};
  const al0=applyLang;applyLang=function(){al0.apply(this,arguments);try{renderSp();renderHub();pageBtn();renderHome();const q=document.getElementById('qFab');if(q){q.title=q.ariaLabel=s('qT');}}catch(e){}};

  safe(mount)();safe(applyMode)();
  const tick=()=>spLoad().then(async ch=>{try{if(!window.WHfresh||WHfresh())await followRoster();}catch(e){}if(ch){try{renderAll();}catch(e){}}});
  tick();setInterval(tick,3000);window.WHTicks=(window.WHTicks||[]).concat(tick);
  /* ---------- data sent as a private link (#imp=...): applied once the account is open ---------- */
  async function b64deflate(s){
    const bin=atob(s.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    const st=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return await new Response(st).text();
  }
  (function(){try{const m=location.hash.match(/^#imp=([\w-]+)/);if(m){localStorage.setItem('whimp',m[1]);history.replaceState(null,'',location.pathname+location.search);}}catch(e){}})();
  async function linkImport(){
    let raw='';try{raw=localStorage.getItem('whimp')||'';}catch(e){}
    if(!raw)return;
    for(let i=0;i<120&&(typeof col==='undefined'||!col);i++)await new Promise(r=>setTimeout(r,1000));
    if(typeof col==='undefined'||!col)return;
    try{
      // nothing is written before the account's own data is here (settings, schedule), so a link can only add to it
      if((window.WH_CFG||{}).url){let has=false;for(let i=0;i<60&&!has;i++){has=syncAt>0&&WHfresh()&&(await col.doc('settings').get()).exists;if(!has)await new Promise(r=>setTimeout(r,1000));}if(!has)return;}
      let ok=false;for(let i=0;i<30&&!ok;i++){ok=!!(window.WHRS&&await WHRS.load());if(!ok)await new Promise(r=>setTimeout(r,500));}if(!ok)return;
      await spLoad();
      const code=readCode(await b64deflate(raw));
      if(code.fill){await WHRS.rescue();Object.keys(code.fill).forEach(d=>{if(!RSx().plan[d]&&!code.plan[d])code.plan[d]=code.fill[d];});}
      // settings are changed only once the account's own settings are here, never over the defaults
      if(code.set||code.fin){let has=false;for(let i=0;i<60&&!has;i++){has=(await col.doc('settings').get()).exists&&syncAt>0;if(!has)await new Promise(r=>setTimeout(r,1000));}if(!has)return;}
      const pv=preview(code),n=pv.n;
      if(n)await applyCode(pv);
      await followRoster();
      localStorage.removeItem('whimp');
      imMsg=n?s('lnkDone',{n:n}):s('gNoChg');
      if(code.fin)go('plan');else if(n&&n===pv.set.length)go('lvb');else{lastRes={at:Date.now(),msg:imMsg};go(Object.keys(code.xt).length||Object.keys(code.rc).length?'spx':'sps');renderSp();}
    }catch(e){imMsg=s('imBad')+' ('+((e&&e.message)||e)+')';try{localStorage.removeItem('whimp');}catch(_){}renderSp();}
  }
  setTimeout(linkImport,1500);

  /* ---------- v17 home: greeting, today's shift and big tiles that open their pages ---------- */
  const hPrev={};
  function countUp(el,txt,key){
    const m=String(txt).match(/^(-?)(\d+):(\d{2})$/),n=m?null:parseFloat(String(txt).replace(/[^\d.\-]/g,''));
    const prev=hPrev[key];hPrev[key]=txt;el.textContent=txt;
    if(prev===txt||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
    const T1=m?(+m[2])*60+(+m[3]):n;if(!(T1>0))return;
    const dec=m?0:((String(txt).match(/\d+\.(\d+)/)||[,''])[1].length),pre=m?'':String(txt).slice(0,String(txt).search(/\d/)),suf=m?'':String(txt).replace(/^[^\d]*[\d.,]+/,'');
    const t0=performance.now(),D=700;
    const step=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3),v=T1*e;
      el.textContent=k>=1?txt:(m?(m[1]+Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')):pre+v.toFixed(dec)+suf);
      if(k<1)requestAnimationFrame(step);};
    requestAnimationFrame(step);
  }
  function renderHome(){
    const c=document.getElementById('homeCard');if(!c)return;
    const mk=today().slice(0,7),cm=co(mk),hr=new Date().getHours();
    const nm=String((typeof t==='function'&&t('title'))||'').split(/\s+/)[0]||'';
    const p=RSx().plan[today()],fm=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
    const shift=!p?s('hNoPlan'):(p.off?s('hOff'):(p.p||[]).map(q=>fm(q.i)+' → '+fm(q.o)).join('  +  '));
    let sal='—',exp='—',owe='—',dbt=s('hDbtS',{a:'0',b:'0'});
    try{if(hasPay())sal=money(monthPay(mk).total);}catch(e){}
    try{exp=money(monSum(mk).tout);}catch(e){}
    try{const ds=mlist('db').map(i=>({d:mny[i],rem:+(mny[i].amt-dpOf(i)).toFixed(3)})).filter(x=>x.rem>0.0005);
      const me=ds.filter(x=>x.d.dir==='they').reduce((a,x)=>a+x.rem,0),them=ds.filter(x=>x.d.dir==='me').reduce((a,x)=>a+x.rem,0);
      owe=money(me);dbt=s('hDbtS',{a:money(me),b:money(them)});}catch(e){}
    const tile=(key,ic,cls,ttl,val,sub,to)=>{const b=h('button',{class:'ht '+cls,type:'button',onclick:()=>{if(typeof to==='function')to();else go(to);}},h('span',{class:'hti',textContent:ic}),h('small',{textContent:ttl}),h('b',{}),h('span',{class:'sub',textContent:sub}));countUp(b.querySelector('b'),val,key);return b;};
    c.replaceChildren(
      h('div',{class:'hhi'},h('div',{},h('h2',{textContent:(hr<12?s('hiM'):s('hiE'))+(nm?(lang==='ar'?'، ':', ')+nm:'')}),h('div',{class:'sub',textContent:s('hToday')})),h('div',{class:'hsh ltr',textContent:shift})),
      h('div',{class:'hgrid'},
        tile('w','🕘','c1',s('hWork'),hmm(cm.worked),s('hWorkS',{r:hmm(cm.rost)}),'spa'),
        tile('o','⏱','c2',s('hOt'),hmm(cm.paidMin),hasPay()?money(cm.paidMin/60*P.otRate):s('hOtS'),'sp'),
        tile('s','💰','c3',s('hSal'),sal,hasPay()?s('hSalS'):s('hNoPay'),'sal'),
        tile('e','🧾','c4',s('hExp'),exp,s('hExpS'),'mon'),
        tile('d','🤝','c5',s('hDbt'),owe,dbt,()=>{const k=window.WHNavKids&&WHNavKids.acc;if(k&&k[1])k[1][2]();else go('acc');}),
        tile('r','📄','c6',s('hRep'),'6',s('hRepS'),'reps')));
    if(window.WHRev){const a=WHRev.alerts();if(a)c.querySelector('.hhi').after(a);}
  }
  /* ---------- v17 animated check after something is added ---------- */
  window.WHok=function(){try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;let o=document.getElementById('whOk');if(o)o.remove();
    o=h('div',{id:'whOk','aria-hidden':'true'});o.innerHTML='<svg viewBox="0 0 52 52" width="76" height="76"><circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M15 27l7 7 15-16"/></svg>';
    document.body.append(o);setTimeout(()=>o.remove(),1100);}catch(e){}};
  /* ---------- v17 quick add (+) ---------- */
  function quick(){
    if(document.getElementById('qFab'))return;
    const menu=h('div',{id:'qMenu',hidden:true,role:'menu'});
    const close=()=>{menu.hidden=true;fab.classList.remove('on');};
    const it=(ic,k,fn)=>h('button',{type:'button',role:'menuitem',onclick:()=>{close();fn();}},h('span',{textContent:ic}),h('span',{textContent:s(k)}));
    const fill=()=>menu.replaceChildren(h('b',{textContent:s('qT')}),
      it(priv?'👁':'🙈',priv?'qPrivS':'qPrivH',()=>setPriv(!priv)),
      it('✓','qAtt',()=>{askOther(today());}),
      it('📷','qShot',()=>{go('sps');gPick();}),
      ...(window.WHQuickX||[]).map(x=>h('button',{type:'button',role:'menuitem',onclick:()=>{close();x[2]();}},h('span',{textContent:x[0]}),h('span',{textContent:x[1]()}))),
      it('⏱','qXt',()=>{go('spx');xe={d:today(),k:'req',i:null,o:null,m:60,st:'todo',to:'bal',n:''};renderSp();jump('spXt');}));
    const fab=h('button',{id:'qFab',type:'button','aria-label':s('qT'),title:s('qT'),textContent:'+',onclick:e=>{e.stopPropagation();fill();menu.hidden=!menu.hidden;fab.classList.toggle('on',!menu.hidden);}});
    document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&e.target!==fab)close();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
    document.body.append(menu,fab);
  }
  window.WHSP={get:()=>SP,save:spSave,co:co,readCode:readCode,readObj:readObj,readShots:readShots,preview:preview,applyCode:applyCode,waiting:waiting,spReport:spReport,
    kit:{s:s,hmm:hmm,toMin:toMin,chip:chip,t12:t12,tt:tt,dLbl:dLbl,monTxt:m=>monTxt(m),bandsOf:bandsOf,kindOf:kindOf,planOf:planOf,xtList:xtList,xid:xid,kName:kName,grace:grace,realDay:realDay,fpRows:fpRows,render:()=>renderSp(),jump:jump,pick:c=>gPick(c),month:m=>{spM=m;}}};
})();
