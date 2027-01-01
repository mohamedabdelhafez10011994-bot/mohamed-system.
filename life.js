/* Mohamed System v18: colored calendar, leave balance (monthly / sick), monthly budget + receipt reading,
   money sent to family, month forecast + comparison + "what if", weekly summary, yearly report,
   notifications, home-screen shortcuts, font choice and size.
   Loaded after shift.js. New data lives in the doc "life" (no date field); transfers are also normal
   money-flow expenses (category "fam") so every total in the app already counts them. */
(function(){
  const L={
    ar:{
      nCal2:'التقويم',nLvb:'الإجازات',nBud:'الميزانية',nFam:'تحويلات الأهل',nAna:'التوقع والمقارنة',nWky:'الأسبوع والسنة',
      mc_fam:'تحويل للأهل',
      /* calendar */
      cT:'التقويم الشهري',cSub:'كل يوم بلونه. دوس على أي يوم تشوف تفاصيله وتعدّله أو تسجّله إجازة.',cWk:'شغل',cOt:'شغل + أوفر',cOff:'إجازة أسبوعية',cOffS:'أسبوعية',cLv:'إجازة أخرى',cYlv:'إجازة سنوية',cSick:'إجازة مرضية',cPl:'شيفت جاي',cMiss:'مش متأكد',cAbs:'غياب',
      cSum:'{w} يوم شغل • {o} يوم فيه أوفر • {r} إجازة أسبوعية • {y} سنوية • {s} مرضية',
      cDay:'تفاصيل اليوم',cPlan:'الجدول',cAct:'الفعلي',cNoAct:'لسه متسجلش',cTot:'ساعات الشغل',cOtL:'أوفر اليوم',cXt:'وقت إضافي متسجل',cSpent:'صرفت في اليوم ده',cNone:'مفيش',
      cGoXt:'أضف وقت إضافي',eT:'✎ تعديل اليوم',eWk:'🕘 شغل',eOff:'🌴 إجازة أسبوعية',eAbs:'✕ غياب',eYlv:'✈️ إجازة سنوية',ePer:'فترة',eFrom:'من',eToT:'إلى',eAdd:'+ فترة',eDel:'حذف',eTot:'الإجمالي: {h}',eTo:'لحد يوم (لو أكتر من يوم)',eSave:'حفظ اليوم',eUndo:'↩ رجّع اليوم زي ما كان',eBadT:'اكتب وقت الحضور والانصراف لكل فترة',eOvl:'الفترات متداخلة أو مش مترتبة، راجع الأوقات',eFut:'اليوم ده لسه مجاش',eLose:'الساعات المتسجلة ({h}) هتتشال من اليوم ده',eMan:'معدّل بإيدك',eOk:'اتحفظ ✓',
      cGoExp:'أضف مصروف',cFromPlan:'(من الجدول، لسه متأكدش)',cDeep:'فيه ليل متأخر',
      /* leaves */
      lT:'الإجازات',lSub:'بتتحسب لوحدها من التقويم. الأسبوعية: {o} أيام كل شهر، يومها {w}. السنوية: {a} يوم مدفوعين كل سنتين. المرضية: {n} أيام في السنة. عشان تغيّر يوم دوس عليه.',
      lSickY:'المرضية في {y}',lSickLeft:'باقي {n} من {q}',lSickOver:'عديت الرصيد بـ {n} يوم',lMonY:'الأسبوعية في {y}',lYrY:'الإجازة السنوية',lYrC:'سنوية',lOpen:'📅 افتح التقويم',lQuotaY:'رصيد السنوية كل سنتين',lCyc:'بداية السنتين',lCycS:'تتجدد {b}',lPreA:'سنوية من غير تاريخ في الفترة دي',lPre:'مرضية من غير تاريخ في {y}',lPreN:'منهم {n} من غير تاريخ',lOffT:'الأسبوعية في {m}',lOffN:'الجاي: {d}',lDoneQ:'خلصت الرصيد',
      lSick:'🤒 إجازة مرضية',lNote:'ملاحظة (اختياري)',lBad:'التواريخ مش مظبوطة (أقصى مدة 62 يوم)',
      lWarnSick:'⚠ كده هتعدّي رصيد المرضية ({q} في السنة). اضغط حفظ تاني لو متأكد.',
      lTbl:'الأيام اللي خدتها كل شهر',lMonth:'الشهر',lMonC:'أسبوعية',lSickC:'مرضية',lOthC:'أخرى',lDays:'الأيام',lTot:'الإجمالي',lNone:'مفيش إجازات متسجلة في السنة دي',lQuota:'رصيد المرضية في السنة',lDel:'امسح',
      lOth_off:'راحة',lOth_holiday:'رسمية',lOth_absent:'غياب',lOth_other:'أخرى',lRep:'تقرير الإجازات',lRepS:'كل الإجازات في السنة، شهرية ومرضية',
      /* budget */
      bT:'الميزانية الشهرية',bSub:'حط حد لكل نوع مصروف، والتطبيق ينبهك لما تقرب منه. الرسم بيوضح فلوسك راحت فين.',
      bSpent:'صرفت',bLim:'الميزانية',bLeft:'باقي',bWhere:'فلوسك راحت فين',bNoSp:'مفيش مصاريف متسجلة في الشهر ده',bLims:'حدود الصرف',bLimPh:'الحد',
      bNear:'قربت من الحد ({p}%)',bOver:'عدّيت الحد',bNoLim:'من غير حد',bTip:'المصاريف الثابتة (الأقساط والالتزامات) والمصاريف اليومية والتحويلات كلها محسوبة هنا.',
      bGoals:'أهداف الادخار',bGoalsOpen:'افتح الأهداف',bGoalsNone:'مفيش أهداف لسه. ضيف هدف من صفحة الحسابات.',
      rcKept:'صور الفواتير المحفوظة ({n})',rcMore:'كل الصور',rcNew:'الصورة هتتحفظ مع المصروف',rcWait:'الصورة لسه بتوصل من جهازك التاني',rcT:'📷 صوّر الفاتورة',rcSub:'صوّر الإيصال، والتطبيق يقرا المبلغ والتاريخ، وانت تراجع وتحفظ.',rcB:'📷 صوّر / اختار فاتورة',rcRead:'بنقرا الفاتورة…',rcFail:'مقدرناش نقرا المبلغ، اكتبه انت.',rcNet:'محتاج نت أول مرة عشان أداة القراءة تتحمّل.',
      rcAmt:'المبلغ',rcDate:'التاريخ',rcCat:'النوع',rcAcc:'الحساب',rcNote:'المحل / ملاحظة',rcSave:'حفظ كمصروف',rcCancel:'إلغاء',rcOk:'اتحفظ المصروف',rcFound:'لقينا: {a}',
      /* family */
      fT:'تحويلات الأهل',fSub:'سجّل الفلوس اللي بتبعتها بالريال، وسعر التحويل، والمبلغ اللي وصل بالجنيه. التحويل بيتحسب مصروف في حركة الفلوس.',
      fDate:'التاريخ',fOmr:'المبلغ (ر.ع)',fRate:'سعر الريال (ج.م)',fEgp:'اللي وصل (ج.م)',fFee:'رسوم التحويل (ر.ع)',fTo:'لمين',fVia:'عن طريق (بنك، صرافة، تطبيق)',fAcc:'من حساب',fNote:'ملاحظة',fSave:'حفظ التحويل',fErr:'اكتب المبلغ وسعر التحويل',fOk:'اتحفظ التحويل',
      fMonth:'الشهر ده',fYear:'السنة دي',fAvg:'متوسط السعر',fWho:'لكل شخص',fList:'التحويلات',fNone:'مفيش تحويلات في السنة دي',fToW:'تحويل لـ',fRep:'تقرير تحويلات الأهل',fRepS:'كل تحويلات السنة بالريال والجنيه',
      fCnt:'{n} تحويل',fSent:'بعت',fGot:'وصل',
      /* analysis */
      aT:'توقع آخر الشهر',aSub:'لو كملت بنفس الجدول لحد آخر الشهر.',aSal:'المرتب المتوقع',aOt:'الأوفر المتوقع',aSpend:'المصاريف المتوقعة',aNet:'المتوقع يفضل معاك',
      aNow:'لحد النهارده: {v}',aAssume:'الأيام اللي لسه مفيهاش جدول ({n} يوم) افترضنا إنها زي نفس اليوم في الأسبوع اللي فات.',aBasis:'الأوفر = الليل المتأخر في الجدول + الرصيد الحالي. المصاريف = اللي صرفته + الالتزامات الباقية + متوسط صرفك اليومي للأيام الباقية.',
      aFixLeft:'التزامات باقية',aDaily:'متوسط يومي',
      cmT:'مقارنة بالشهر اللي فات',cmThis:'الشهر ده',cmLast:'اللي فات',cmPart:'الشهر ده لسه مكملش، فالأرقام لحد النهارده.',
      m_hours:'ساعات الشغل',m_days:'أيام الشغل',m_ot:'الأوفر المدفوع',m_sal:'المرتب',m_in:'الدخل',m_out:'المصاريف',m_net:'الصافي',m_fam:'تحويلات الأهل',
      wiT:'حاسبة "لو"',wiSub:'اكتب ساعات أوفر زيادة أو عمولة متوقعة وشوف المرتب هيبقى كام.',wiH:'ساعات أوفر زيادة',wiC:'عمولة متوقعة',wiD:'خصومات متوقعة',wiRes:'المرتب هيبقى',wiDiff:'زيادة {v}',wiRate:'سعر ساعة الأوفر {v}',
      /* weekly + yearly */
      wT:'ملخص الأسبوع',wSub:'الأسبوع من السبت للجمعة. كل جمعة بيوصلك ملخص لو التنبيهات شغالة.',wPrev:'الأسبوع اللي قبله',wNext:'اللي بعده',wThis:'الأسبوع ده',
      wDays:'أيام الشغل',wHours:'الساعات',wOt:'الأوفر',wXt:'وقت إضافي متسجل',wSpent:'المصاريف',wIn:'الدخل',wShare:'ابعت الملخص',wCopy:'انسخ',wCopied:'اتنسخ ✓',
      wMsg:'📊 ملخص أسبوعي {a} → {b}\n🕘 {d} يوم شغل • {h} ساعة\n⏱ أوفر {o}\n🧾 مصاريف {s}',
      yT:'التقرير السنوي',ySub:'إجمالي الشغل والأوفر والدخل والمصاريف للسنة كلها.',yMonth:'الشهر',yPrint:'🖨 طباعة / PDF',yTot:'إجمالي السنة',yLv:'إجازات',yRepS:'السنة كلها شهر بشهر',
      /* home */
      wbT:'مصروف الأسبوع',wbS:'الأكل والشخصي من {a} لـ {b}',wbL:'الحد في الأسبوع',wbM:'الحد في الشهر',wbA:'محسوب من التزامات الأكل والمصروف الشخصي',wbH:'رقم انت كاتبه',wbR:'ارجع للحساب التلقائي',wbSp:'صرفت',wbLf:'باقي',wbD:'تقدر تصرف {a} في اليوم لحد آخر الأسبوع.',wbN:'قربت من حد الأسبوع ({p}%)',wbO:'عدّيت حد الأسبوع بـ {a}',wbC:'إيه اللي يتحسب',wbI:'بيتحسب من المصاريف اللي بتسجّلها من "صرفت" أو صورة فاتورة. الالتزامات اللي بتعلّم عليها مدفوعة مش داخلة.',wbNo:'اكتب الحد في الشهر عشان التنبيه يشتغل.',hWb:'💸 الأسبوع ده: صرفت {p}%، باقي {a}',hWbO:'⚠ عدّيت مصروف الأسبوع بـ {a}',ntWb:'💸 مصروف الأسبوع',ntFr:'🎯 قسط خلص',hBud:'💸 {c}: صرفت {p}% من الميزانية',hBudO:'⚠ {c}: عدّيت الميزانية',hWk:'📊 ملخص أسبوعك جاهز',hSick:'🤒 باقيلك {n} أيام مرضية',
      /* quick add */
      qRc:'صوّر فاتورة',qFam:'تحويل للأهل',qLv:'سجّل إجازة',
      /* notifications */
      nT:'🔔 التنبيهات',nSub:'التنبيهات بتشتغل والتطبيق مفتوح أو شغال في الخلفية. عشان توصلك والتطبيق مقفول خالص، ضيف ملف التقويم تحت لتقويم الموبايل.',
      nPerm:'فعّل التنبيهات',nOn:'التنبيهات شغالة ✓',nDenied:'التنبيهات مقفولة من المتصفح. افتحها من إعدادات الموقع (القفل جنب الرابط).',nNo:'المتصفح ده مبيدعمش التنبيهات',
      nSh:'قبل الشيفت',nShM:'{n} دقيقة',nOb:'ميعاد الالتزامات والأقساط والديون',nPh:'تذكير برفع صور السيستم',nPhD:'يوم',nPhH:'الساعة',nWk:'الملخص الأسبوعي (الجمعة 9 بالليل)',nBudN:'لما المصروف يقرب من الميزانية',
      nWid:'ملخص ثابت في شريط الإشعارات (شيفت النهارده والأوفر)',nTest:'جرّب إشعار',nTestT:'كده التنبيهات شغالة ✓',
      nIcs:'📅 ضيف التنبيهات لتقويم الموبايل',nIcsS:'الشيفتات لمدة 30 يوم (التنبيه قبلها بالوقت اللي اخترته) والالتزامات وتذكير الصور كل أسبوع. بيشتغل حتى والتطبيق مقفول.',nIcsN:'اتعمل ملف فيه {n} ميعاد. افتحه من التنزيلات وضيفه للتقويم.',
      wdT:'📱 بديل الودجت',wdS:'الويب آب مينفعش يعمل ودجت حقيقي على الشاشة. البديل: دوس مطوّل على أيقونة التطبيق هتلاقي اختصارات (سجّل الحضور، أضف مصروف، التقويم، الأوفر)، وفعّل الملخص الثابت في الإشعارات.',
      ntShT:'🕘 شيفتك بعد {n} دقيقة',ntShB:'من {a} لـ {b}',ntObT:'💳 ميعاد دفع',ntObB:'{t}: {a} يوم {d}',ntDbT:'🤝 ميعاد دين',ntPhT:'📷 ارفع صور السيستم',ntPhB:'صور الجدول والرصيد والوقت الإضافي بتاعة الأسبوع ده',ntWkT:'📊 ملخص أسبوعك',ntBudT:'💸 الميزانية',ntBudB:'{c}: صرفت {p}% من حدك',
      ntWidT:'النهارده: {s}',ntWidB:'أوفر الشهر {o} • {sal}',ntOff:'راحة',ntNoP:'مفيش جدول',
      /* font */
      fzT:'الخط وحجمه',ffL:'نوع الخط',fzL:'حجم الخط',fz1:'صغير',fz2:'عادي',fz3:'كبير',fz4:'كبير جدًا',tnL:'الأرقام بعرض ثابت (الجداول تبقى مترتبة)',fzPrev:'ده شكل الخط: الراتب 253.000 ر.ع • أوفر 32:05',
      ff_plex:'IBM Plex (واضح ومودرن)',ff_cairo:'Cairo (عريض وقوي)',ff_tajawal:'Tajawal (خفيف وبسيط)',ff_kufi:'Noto Kufi (رسمي)',fzNote:'الخط وحجمه بيتحفظوا على الجهاز ده بس، عشان الموبايل واللابتوب يبقى لكل واحد الحجم المريح ليه.',
      repT:'تقرير',egp:'ج.م',okSaved:'اتحفظ ✓'
    },
    en:{
      nCal2:'Calendar',nLvb:'Leave',nBud:'Budget',nFam:'Family transfers',nAna:'Forecast & compare',nWky:'Week & year',
      mc_fam:'Sent to family',
      cT:'Monthly calendar',cSub:'Every day has its colour. Tap a day to see its details, fix it or mark it as leave.',cWk:'Work',cOt:'Work + overtime',cOff:'Weekly leave',cOffS:'Weekly',cLv:'Other leave',cYlv:'Annual leave',cSick:'Sick leave',cPl:'Upcoming shift',cMiss:'Not confirmed',cAbs:'Absent',
      cSum:'{w} work days • {o} with overtime • {r} weekly leave • {y} annual • {s} sick',
      cDay:'Day details',cPlan:'Roster',cAct:'Actual',cNoAct:'Not logged yet',cTot:'Hours worked',cOtL:'Overtime that day',cXt:'Extra time logged',cSpent:'Spent that day',cNone:'None',
      cGoXt:'Add extra time',eT:'✎ Edit the day',eWk:'🕘 Work',eOff:'🌴 Weekly leave',eAbs:'✕ Absent',eYlv:'✈️ Annual leave',ePer:'Period',eFrom:'From',eToT:'To',eAdd:'+ Period',eDel:'Delete',eTot:'Total: {h}',eTo:'Until (if more than one day)',eSave:'Save the day',eUndo:'↩ Undo my edit',eBadT:'Fill in the start and end of every period',eOvl:'The periods overlap or are out of order, check the times',eFut:'This day has not come yet',eLose:'The logged hours ({h}) will be removed from this day',eMan:'Edited by you',eOk:'Saved ✓',
      cGoExp:'Add expense',cFromPlan:'(from the roster, not confirmed)',cDeep:'has deep night',
      lT:'Leave',lSub:'Counted from the calendar by itself. Weekly: {o} days a month, on {w}. Annual: {a} paid days every two years. Sick: {n} days a year. Tap a day to change it.',
      lSickY:'Sick leave in {y}',lSickLeft:'{n} of {q} left',lSickOver:'{n} days over the allowance',lMonY:'Weekly leave in {y}',lYrY:'Annual leave',lYrC:'Annual',lOpen:'📅 Open the calendar',lQuotaY:'Annual leave days per two years',lCyc:'Two years start on',lCycS:'Renews {b}',lPreA:'Annual days without a date in this period',lPre:'Sick days without a date in {y}',lPreN:'{n} of them without a date',lOffT:'Weekly leave in {m}',lOffN:'Next: {d}',lDoneQ:'All used',
      lSick:'🤒 Sick leave',lNote:'Note (optional)',lBad:'Check the dates (62 days at most)',
      lWarnSick:'⚠ This goes over your sick allowance ({q} a year). Press save again if you are sure.',
      lTbl:'Days taken each month',lMonth:'Month',lMonC:'Weekly',lSickC:'Sick',lOthC:'Other',lDays:'Days',lTot:'Total',lNone:'No leave logged in this year',lQuota:'Sick days a year',lDel:'Delete',
      lOth_off:'Rest',lOth_holiday:'Public holiday',lOth_absent:'Absent',lOth_other:'Other',lRep:'Leave report',lRepS:'All leave in the year, monthly and sick',
      bT:'Monthly budget',bSub:'Set a limit for each kind of spending and get a warning when you get close. The chart shows where your money went.',
      bSpent:'Spent',bLim:'Budget',bLeft:'Left',bWhere:'Where your money went',bNoSp:'No spending logged this month',bLims:'Spending limits',bLimPh:'Limit',
      bNear:'Close to the limit ({p}%)',bOver:'Over the limit',bNoLim:'No limit',bTip:'Fixed expenses (installments, commitments), daily spending and transfers are all counted here.',
      bGoals:'Savings goals',bGoalsOpen:'Open goals',bGoalsNone:'No goals yet. Add one on the Accounts page.',
      rcKept:'Saved receipt photos ({n})',rcMore:'All photos',rcNew:'The photo is saved with the expense',rcWait:'The photo is still arriving from your other device',rcT:'📷 Scan a receipt',rcSub:'Take a photo of the receipt; the app reads the amount and date, you check and save.',rcB:'📷 Take / choose a receipt',rcRead:'Reading the receipt…',rcFail:'Could not read the amount, type it in.',rcNet:'Needs internet the first time to load the reader.',
      rcAmt:'Amount',rcDate:'Date',rcCat:'Kind',rcAcc:'Account',rcNote:'Shop / note',rcSave:'Save as expense',rcCancel:'Cancel',rcOk:'Expense saved',rcFound:'Found: {a}',
      fT:'Family transfers',fSub:'Log the money you send in OMR, the exchange rate and what arrived in EGP. Each transfer counts as an expense in the cash flow.',
      fDate:'Date',fOmr:'Amount (OMR)',fRate:'Rate (EGP per OMR)',fEgp:'Arrived (EGP)',fFee:'Transfer fee (OMR)',fTo:'To whom',fVia:'Via (bank, exchange, app)',fAcc:'From account',fNote:'Note',fSave:'Save transfer',fErr:'Type the amount and the rate',fOk:'Transfer saved',
      fMonth:'This month',fYear:'This year',fAvg:'Average rate',fWho:'Per person',fList:'Transfers',fNone:'No transfers this year',fToW:'Transfer to',fRep:'Family transfers report',fRepS:'All transfers of the year in OMR and EGP',
      fCnt:'{n} transfers',fSent:'Sent',fGot:'Arrived',
      aT:'End-of-month forecast',aSub:'If you keep the same roster until the end of the month.',aSal:'Expected salary',aOt:'Expected overtime',aSpend:'Expected spending',aNet:'Expected to keep',
      aNow:'So far: {v}',aAssume:'Days with no roster yet ({n}) are assumed to match the same weekday last week.',aBasis:'Overtime = deep night in the roster + the current balance. Spending = spent so far + remaining commitments + your daily average for the days left.',
      aFixLeft:'Commitments left',aDaily:'Daily average',
      cmT:'Compared with last month',cmThis:'This month',cmLast:'Last month',cmPart:'This month is not over yet, so its numbers are up to today.',
      m_hours:'Hours worked',m_days:'Work days',m_ot:'Paid overtime',m_sal:'Salary',m_in:'Income',m_out:'Spending',m_net:'Net',m_fam:'Family transfers',
      wiT:'"What if" calculator',wiSub:'Type extra overtime hours or an expected commission and see the salary.',wiH:'Extra overtime hours',wiC:'Expected commission',wiD:'Expected deductions',wiRes:'Salary would be',wiDiff:'{v} more',wiRate:'Overtime hour = {v}',
      wT:'Weekly summary',wSub:'Saturday to Friday. Every Friday you get the summary if notifications are on.',wPrev:'Previous week',wNext:'Next',wThis:'This week',
      wDays:'Work days',wHours:'Hours',wOt:'Overtime',wXt:'Extra time logged',wSpent:'Spending',wIn:'Income',wShare:'Send summary',wCopy:'Copy',wCopied:'Copied ✓',
      wMsg:'📊 Weekly summary {a} → {b}\n🕘 {d} work days • {h} h\n⏱ Overtime {o}\n🧾 Spending {s}',
      yT:'Yearly report',ySub:'Total work, overtime, income and spending for the whole year.',yMonth:'Month',yPrint:'🖨 Print / PDF',yTot:'Year total',yLv:'Leave',yRepS:'The whole year month by month',
      wbT:'This week’s spending',wbS:'Food and personal, {a} to {b}',wbL:'Weekly limit',wbM:'Monthly limit',wbA:'Taken from your food and personal obligations',wbH:'Set by you',wbR:'Back to automatic',wbSp:'Spent',wbLf:'Left',wbD:'You can spend {a} a day until the week ends.',wbN:'Close to the weekly limit ({p}%)',wbO:'Over the weekly limit by {a}',wbC:'What counts',wbI:'Counts what you log with "I spent" or a receipt photo. Obligations you tick as paid are not included.',wbNo:'Enter a monthly limit to turn the alert on.',hWb:'💸 This week: {p}% spent, {a} left',hWbO:'⚠ Over this week’s spending by {a}',ntWb:'💸 Weekly spending',ntFr:'🎯 Instalment finished',hBud:'💸 {c}: {p}% of the budget spent',hBudO:'⚠ {c}: over the budget',hWk:'📊 Your weekly summary is ready',hSick:'🤒 {n} sick days left',
      qRc:'Scan a receipt',qFam:'Family transfer',qLv:'Add leave',
      nT:'🔔 Notifications',nSub:'Notifications work while the app is open or in the background. To get them with the app fully closed, add the calendar file below to your phone calendar.',
      nPerm:'Turn on notifications',nOn:'Notifications are on ✓',nDenied:'Notifications are blocked in the browser. Allow them in the site settings (lock icon next to the address).',nNo:'This browser does not support notifications',
      nSh:'Before the shift',nShM:'{n} min',nOb:'Due dates of commitments, installments and debts',nPh:'Reminder to upload the work system photos',nPhD:'Day',nPhH:'Time',nWk:'Weekly summary (Friday 9 PM)',nBudN:'When spending gets close to the budget',
      nWid:'Pinned summary in the notification bar (today\'s shift and overtime)',nTest:'Test notification',nTestT:'Notifications work ✓',
      nIcs:'📅 Add the reminders to your phone calendar',nIcsS:'Shifts for 30 days (alert before by the time you chose), commitments and a weekly photo reminder. Works even with the app closed.',nIcsN:'Made a file with {n} events. Open it from downloads and add it to your calendar.',
      wdT:'📱 Widget alternative',wdS:'A web app cannot place a real widget on the home screen. Instead: long-press the app icon for shortcuts (log attendance, add expense, calendar, overtime), and turn on the pinned summary notification.',
      ntShT:'🕘 Your shift starts in {n} min',ntShB:'{a} to {b}',ntObT:'💳 Payment due',ntObB:'{t}: {a} on {d}',ntDbT:'🤝 Debt due',ntPhT:'📷 Upload the work system photos',ntPhB:'This week\'s roster, balance and extra time screenshots',ntWkT:'📊 Your week',ntBudT:'💸 Budget',ntBudB:'{c}: {p}% of your limit spent',
      ntWidT:'Today: {s}',ntWidB:'Month overtime {o} • {sal}',ntOff:'Rest',ntNoP:'No roster',
      fzT:'Font and size',ffL:'Font',fzL:'Text size',fz1:'Small',fz2:'Normal',fz3:'Large',fz4:'Extra large',tnL:'Fixed-width numbers (tables line up)',fzPrev:'Sample: salary 253.000 OMR • overtime 32:05',
      ff_plex:'IBM Plex (clear, modern)',ff_cairo:'Cairo (bold, strong)',ff_tajawal:'Tajawal (light, simple)',ff_kufi:'Noto Kufi (formal)',fzNote:'Font and size are kept on this device only, so phone and laptop can each have the size that suits them.',
      repT:'Report',egp:'EGP',okSaved:'Saved ✓'
    }};
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k];if(x==null)x=L.ar[k];if(x==null)return k;if(v)Object.keys(v).forEach(n=>{x=x.split('{'+n+'}').join(v[n]);});return x;};
  const safe=f=>function(){try{return f.apply(this,arguments);}catch(e){console.error(e);}};
  const hmm=m=>{m=Math.round(m||0);const sg=m<0?'−':'';m=Math.abs(m);return sg+Math.floor(m/60)+':'+pad(m%60);};
  const n3=v=>(Math.round((+v||0)*1000)/1000);
  const fx=(v,d)=>(+v||0).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d});
  const mName=mk=>new Date(+mk.slice(0,4),+mk.slice(5,7)-1,1).toLocaleDateString(t('loc2'),{month:'long',year:'numeric'});
  const mShort=mk=>new Date(+mk.slice(0,4),+mk.slice(5,7)-1,1).toLocaleDateString(t('loc2'),{month:'long'});
  const dLong=d=>new Date(d+'T12:00:00').toLocaleDateString(t('loc2'),{weekday:'long',day:'numeric',month:'long'});
  const dShort=d=>new Date(d+'T12:00:00').toLocaleDateString(t('loc2'),{weekday:'short',day:'numeric',month:'short'});
  const thisM=()=>today().slice(0,7);
  const planOf=d=>(window.WHPlan?WHPlan(d):null);
  const SPd=()=>(window.WHSP?WHSP.get():{att:{},xt:{},bal:{},img:[]});
  const coOf=mk=>{try{return window.WHCo?WHCo(mk):null;}catch(e){return null;}};
  const card=(id,title,sub)=>{const c=$('#'+id);if(!c)return null;return c;};
  const head=(title,sub)=>[h('h2',{style:'margin:0 0 2px',textContent:title}),sub?h('div',{class:'sub',style:'margin-bottom:12px',textContent:sub}):''];
  const stat=(l,v,cls,sub)=>h('div',{class:'lfS'+(cls?' '+cls:'')},h('small',{textContent:l}),h('b',{textContent:v}),sub?h('span',{class:'sub',textContent:sub}):'');
  const fld=(l,el)=>h('div',{class:'fld'},h('label',{textContent:l}),el);
  const monPick=(val,cb)=>h('div',{class:'row lfMp'},
    h('button',{type:'button',class:'lfNb',textContent:lang==='ar'?'›':'‹',title:'-1',onclick:()=>cb(addM(val,-1))}),
    h('input',{type:'month',value:val,onchange:e=>{if(e.target.value)cb(e.target.value);}}),
    h('button',{type:'button',class:'lfNb',textContent:lang==='ar'?'‹':'›',title:'+1',onclick:()=>cb(addM(val,1))}));
  const yrPick=(val,cb)=>h('div',{class:'row lfMp'},
    h('button',{type:'button',class:'lfNb',textContent:lang==='ar'?'›':'‹',onclick:()=>cb(val-1)}),h('b',{class:'ltr',style:'min-width:60px;text-align:center',textContent:String(val)}),
    h('button',{type:'button',class:'lfNb',textContent:lang==='ar'?'‹':'›',onclick:()=>cb(val+1)}));
  const flash=(el,txt,cls)=>{if(!el)return;el.textContent=txt;el.className='lfMsg '+(cls||'ok');};
  const okAnim=()=>{try{if(window.WHok)WHok();}catch(e){}};

  /* ---------- the "life" doc (synced, no date field) ---------- */
  let LF={fam:{}};
  const lfNorm=d=>({fam:(d&&d.fam&&typeof d.fam==='object')?d.fam:{}});
  async function lfLoad(){
    try{
      let d=null;
      if(typeof col!=='undefined'&&col){const g=await col.doc('life').get();if(!g.exists)return false;d=g.data();}
      else d=JSON.parse(localStorage.getItem('whlife')||'null');
      if(!d)return false;const n=lfNorm(d);if(JSON.stringify(n)===JSON.stringify(LF))return false;LF=n;return true;
    }catch(e){return false;}
  }
  async function lfSave(){try{if(typeof col!=='undefined'&&col)await col.doc('life').set(LF);else localStorage.setItem('whlife',JSON.stringify(LF));}catch(e){try{setStatus('saveerr','bad');}catch(_){}}}

  /* ---------- categories: money-flow kinds + fixed-expense kinds + family ---------- */
  try{if(MCATS.out.indexOf('fam')<0)MCATS.out.splice(MCATS.out.length-1,0,'fam');}catch(e){}
  try{T.ar.mc_fam=L.ar.mc_fam;T.en.mc_fam=L.en.mc_fam;T.ar.lAnn=T.ar.lOff='إجازة أسبوعية';T.en.lAnn=T.en.lOff='Weekly leave';T.ar.lSick='إجازة مرضية';T.en.lSick='Sick leave';}catch(e){}
  const BUDC=()=>{const a=[];MCATS.out.concat(BCATS).forEach(c=>{if(a.indexOf(c)<0)a.push(c);});const i=a.indexOf('other');if(i>=0){a.splice(i,1);a.push('debt','other');}return a;};
  const COLS=['#2f80ed','#f2994a','#27ae60','#eb5757','#9b51e0','#00a3bf','#e2b93b','#e056a0','#5fbf8a','#56a8f2','#bb6bd9','#8c8c8c'];
  const catCol=c=>COLS[BUDC().indexOf(c)%COLS.length]||'#8c8c8c';
  function spendBy(mk){const S=monSum(mk),o={};S.ouM.forEach(x=>{const k=BUDC().indexOf(x.cat)>=0?x.cat:'other';o[k]=(o[k]||0)+x.amt;});return {o:o,tot:S.tout};}
  const limOf=c=>+((P.budC||{})[c])||0;
  /* ---------- weekly spending: food + personal, a week of the monthly figure ---------- */
  const WB_IN=['food','health','fun','other'],WB_T=/(^|\s)(ال)?[أا]كل|طعام|شخصي|food|personal/i;
  const wbCats=()=>Array.isArray(P.wbC)?P.wbC:WB_IN;
  const wbAuto=()=>{const m=thisM();let v=0;Object.keys(exps).forEach(i=>{const e=exps[i];if(!e.rec||e.loc==='eg'||e.cat==='inst'||e.cat==='home'||(e.em&&e.em<m)||!WB_T.test(e.title||''))return;v+=e.amt/(e.ev||1);});return v;};
  function wbOf(){
    const td=today(),own=+P.wbM>0,mon=own?+P.wbM:wbAuto(),a=wkStart(0),b=addD(a,6),C=wbCats(),bt=window.WHPlanD&&WHPlanD.boughtIds?WHPlanD.boughtIds():{};
    let sp=0;mlist('ou').forEach(i=>{const x=mny[i];if(x.date<a||x.date>b||bt[i])return;const k=MCATS.out.indexOf(x.cat)>=0&&x.cat!=='fam'?x.cat:(BCATS.indexOf(x.cat)>=0||x.cat==='fam'?'':'other');if(k&&C.indexOf(k)>=0)sp+=x.amt;});
    const lim=mon*12/52,left=lim-sp,n=Math.round((new Date(b+'T12:00:00')-new Date(td+'T12:00:00'))/864e5)+1;
    return {a:a,b:b,own:own,mon:mon,lim:lim,sp:sp,left:left,days:n,p:lim>0?Math.round(sp/lim*100):0,st:!(lim>0)?'':(sp>lim+0.0005?'bad':(sp>=lim*0.8?'wrn':'okc'))};
  }
  function wbBox(){
    const W=wbOf(),C=wbCats(),hid=typeof priv!=='undefined'&&priv,dn=d=>new Date(d+'T12:00:00').toLocaleDateString(t('loc2'),{weekday:'long',day:'numeric',month:'long'});
    return h('div',{class:'lfBox',id:'lfWb'},h('b',{textContent:'📅 '+s('wbT')}),h('div',{class:'sub',textContent:s('wbS',{a:dn(W.a),b:dn(W.b)})}),
      W.lim>0?h('div',{},h('div',{class:'lfStats',style:'margin-top:8px'},stat(s('wbSp'),money(W.sp),'c4'),stat(s('wbL'),money(W.lim),'c1'),stat(s('wbLf'),money(W.left),W.left<0?'bad':'okc')),
        h('div',{class:'pbar'},h('i',{class:W.st,style:'width:'+Math.min(100,W.p)+'%'})),
        h('div',{class:'sub '+(W.st==='okc'?'':W.st),style:'margin-top:6px',textContent:W.st==='bad'?'⚠ '+s('wbO',{a:money(-W.left)}):(W.st==='wrn'?'⚠ '+s('wbN',{p:W.p})+'. ':'')+s('wbD',{a:money(Math.max(0,W.left)/W.days)})})):h('div',{class:'mut',style:'margin-top:6px',textContent:s('wbNo')}),
      h('div',{class:'row',style:'margin-top:10px;gap:8px;flex-wrap:wrap'},h('span',{textContent:s('wbM')}),
        hid&&W.mon>0?h('b',{textContent:'•••'}):h('input',{type:'number',id:'lfWbM',min:0,step:1,inputmode:'decimal',ariaLabel:s('wbM'),value:W.mon>0?Math.round(W.mon*1000)/1000:'',style:'width:100px',onchange:e=>{const n=parseFloat(e.target.value);if(n>0)P.wbM=n;else delete P.wbM;saveSettings();renderBud();}}),
        h('span',{class:'sub',textContent:W.own?s('wbH'):(W.mon>0?s('wbA'):'')}),W.own&&wbAuto()>0?h('button',{type:'button',textContent:s('wbR'),onclick:()=>{delete P.wbM;saveSettings();renderBud();}}):''),
      h('details',{},h('summary',{textContent:s('wbC')}),h('div',{class:'wbCt'},MCATS.out.filter(c=>c!=='fam').map(c=>h('label',{class:'lfCk'},h('input',{type:'checkbox',checked:C.indexOf(c)>=0,onchange:e=>{P.wbC=wbCats().filter(z=>z!==c).concat(e.target.checked?[c]:[]);saveSettings();renderBud();}}),h('span',{textContent:mcL(c)})))),h('div',{class:'sub',textContent:s('wbI')})));
  }
  function budWarn(mk){const sp=spendBy(mk).o,r=[];BUDC().forEach(c=>{const l=limOf(c),v=sp[c]||0;if(l>0&&v>=l*0.8)r.push({c:c,p:Math.round(v/l*100),over:v>l});});return r;}

  /* ================= calendar ================= */
  let calM=thisM(),calSel=null,dE=null,dayAn=null;
  function dayInfo(d){
    const td=today(),pl=planOf(d),lv=leaves[d],arr=days[d]||[],has=arr.length>0,fromPlan=has&&!!arr.__plan;
    const tt=has?total(d).t:0;let ot=0;try{ot=otOf(tt,d)||0;}catch(e){}
    const sp=SPd(),att=sp.att&&sp.att[d],xt=Object.keys(sp.xt||{}).map(k=>sp.xt[k]).filter(x=>x.d===d);
    let deep=0;try{if(pl&&!pl.off&&pl.p&&window.WHBands)deep=WHBands(pl.p).deep;}catch(e){}
    let k;
    if(lv&&lv.type==='sick')k='sick';
    else if(lv&&lv.type==='absent')k='abs';
    else if(lv&&lv.type==='yearly')k='ylv';
    else if(lv&&lv.type==='annual')k='off'; // saved as "monthly leave" before v20: the same weekly days
    else if(lv&&lv.type!=='off')k='lv';
    else if(att&&att.ab)k='abs';
    else if(tt>0)k=ot>0?'ot':'wk';
    else if((pl&&pl.off)||(lv&&lv.type==='off')||(!pl&&isOff(d)))k='off';
    else if(pl&&pl.p&&pl.p.length)k=d>td?'pl':'miss';
    else k='';
    return {d:d,k:k,pl:pl,lv:lv,tt:tt,ot:ot,xt:xt,fromPlan:fromPlan,deep:deep,att:att};
  }
  function renderCal2(){
    const c=card('lfCal');if(!c)return;
    const mk=calM,y=+mk.slice(0,4),m=+mk.slice(5)-1,nd=dim(mk),lead=(new Date(y,m,1).getDay()-ws+7)%7,td=today();
    const cnt={wk:0,ot:0,off:0,lv:0,ylv:0,sick:0};
    const cells=[];
    for(let i=0;i<7;i++)cells.push(h('div',{class:'lfCh',textContent:new Date(2026,11,6+((ws+i)%7)).toLocaleDateString(t('loc2'),{weekday:'short'})}));
    for(let i=0;i<lead;i++)cells.push(h('div',{}));
    for(let n=1;n<=nd;n++){
      const d=mk+'-'+pad(n),I=dayInfo(d);
      if(I.k==='wk')cnt.wk++;if(I.k==='ot'){cnt.wk++;cnt.ot++;}if(I.k==='off')cnt.off++;if(I.k==='lv')cnt.lv++;if(I.k==='ylv')cnt.ylv++;if(I.k==='sick')cnt.sick++;
      let line='';
      if(I.k==='wk'||I.k==='ot')line=hmm(I.tt);
      else if(I.k==='pl'&&I.pl.p)line=hm(I.pl.p[0].i%1440);
      else if(I.k==='off')line=s('cOffS');else if(I.k==='lv')line='🌴';else if(I.k==='ylv')line='✈️';else if(I.k==='sick')line='🤒';else if(I.k==='abs')line='✕';else if(I.k==='miss')line='?';
      cells.push(h('button',{type:'button',class:'lfCc k-'+(I.k||'none')+(d===td?' td':'')+(calSel===d?' sel':'')+(I.fromPlan?' fp':''),onclick:()=>{calSel=calSel===d?null:d;dE=dayAn=null;renderCal2();if(calSel)setTimeout(()=>{const e=$('#lfDay');if(e)e.scrollIntoView({behavior:'smooth',block:'nearest'});},30);}},
        h('b',{textContent:String(n)}),h('span',{class:'ln',textContent:line}),I.ot>0?h('i',{class:'otb',textContent:'+'+hmm(I.ot)}):(I.k==='pl'&&I.deep?h('i',{class:'dpb',textContent:'🌙'}):'')));
    }
    const leg=[['wk','cWk'],['ot','cOt'],['off','cOff'],['ylv','cYlv'],['sick','cSick'],['pl','cPl'],['miss','cMiss']];
    c.replaceChildren(...head('📅 '+s('cT'),s('cSub')),
      h('div',{class:'row sp',style:'margin-bottom:10px'},monPick(mk,v=>{calM=v;calSel=null;renderCal2();}),h('b',{textContent:mName(mk)})),
      h('div',{class:'lfCal'},cells),
      h('div',{class:'lfLeg'},leg.map(x=>h('span',{},h('i',{class:'sw k-'+x[0]}),s(x[1])))),
      h('div',{class:'sub',style:'margin-top:8px',textContent:s('cSum',{w:cnt.wk,o:cnt.ot,r:cnt.off,y:cnt.ylv,s:cnt.sick})}),
      calSel&&calSel.slice(0,7)===mk?dayBox(calSel):'');
  }
  function dayBox(d){
    const I=dayInfo(d),pl=I.pl,arr=(days[d]||[]).slice().sort((a,b)=>a.i-b.i);
    const ptxt=!pl?s('cNone'):(pl.off?s('cOff'):(window.WHPlanTxt?WHPlanTxt(pl):pl.p.map(q=>hm(q.i%1440)+' → '+hm(q.o%1440)).join(' + ')));
    const atxt=arr.length?arr.map(q=>hm(q.i%1440)+' → '+(q.o==null?'…':hm(q.o%1440))).join(' + ')+(I.fromPlan?' '+s('cFromPlan'):''):s('cNoAct');
    let spent=[];try{spent=mvMonth(d.slice(0,7)).filter(x=>x.d===d&&x.t==='ou');}catch(e){}
    const XK={req:'طلب',air:'مطار',meet:'اجتماع',hand:'تسليم',back:'استرداد'};
    const row=(l,v,cls)=>h('div',{class:'lfDr'},h('span',{class:'mut',textContent:l}),h('b',{class:cls||'',textContent:v}));
    const fresh=dayAn!==d;dayAn=d;
    return h('div',{id:'lfDay',class:'lfDay'+(fresh?' in':'')},
      h('div',{class:'row sp'},h('b',{textContent:s('cDay')+': '+dLong(d)}),I.k?h('span',{class:'lfTag k-'+I.k,textContent:s({wk:'cWk',ot:'cOt',off:'cOff',lv:'cLv',ylv:'cYlv',sick:'cSick',pl:'cPl',miss:'cMiss',abs:'cAbs'}[I.k])}):''),
      row(s('cPlan'),ptxt+(I.deep?' • 🌙 '+s('cDeep'):''),'ltrx'),
      row(s('cAct'),atxt),
      I.tt?row(s('cTot'),hmm(I.tt)):'',
      I.ot?row(s('cOtL'),'+'+hmm(I.ot),'ot'):'',
      I.xt.length?row(s('cXt'),I.xt.map(x=>(lang==='ar'?(XK[x.k]||x.k):x.k)+' '+hmm(+x.m||0)+' ('+(x.st||'')+')').join(SEPc())):'',
      I.lv?row(t('lvH')||s('nLvb'),(t(LK[I.lv.type])||I.lv.type)+(I.lv.note?' — '+I.lv.note:'')):'',
      row(s('cSpent'),spent.length?money(spent.reduce((a,x)=>a+x.amt,0))+' ('+spent.map(x=>mcL(x.cat)).join(SEPc())+')':s('cNone')),
      dayEdit(d,I),
      h('div',{class:'row',style:'margin-top:10px;gap:8px'},
        window.WHDayAtt?h('button',{type:'button',textContent:s('cGoXt'),onclick:()=>WHDayAtt.extra(d)}):'',
        h('button',{type:'button',textContent:s('cGoExp'),onclick:()=>{go('mon');}})));
  }
  /* edit a day in place: its type (work, rest, leave, absent) and its real times */
  const t2m=v=>{const m=String(v||'').match(/^(\d{1,2}):(\d{2})/);return m?(+m[1])*60+(+m[2]):null;};
  const m2t=m=>m==null?'':hm(((m%1440)+1440)%1440);
  // typed times -> minutes from the day's midnight; a period earlier than the one before it is after midnight
  function edPieces(ps){
    const out=[];let last=null;
    for(const x of ps){let i=t2m(x.a),o=t2m(x.b);if(i==null||o==null)return {err:'eBadT'};
      if(last!=null&&i<last){i+=1440;if(i>=1440+720)return {err:'eOvl'};}
      while(o<=i)o+=1440;if(o-i>=1440||(last!=null&&i<last))return {err:'eOvl'};
      out.push({i:i,o:o});last=o;}
    return out.length?{p:out}:{err:'eBadT'};
  }
  function edInit(d,I){
    const lv=I.lv,A=I.att||{},pl=I.pl;
    const kind=lv?(lv.type==='annual'?'off':lv.type):(A.ab?'absent':(I.k==='off'?'off':'work'));
    let src=(days[d]||[]).filter(q=>q.o!=null).slice().sort((a,b)=>a.i-b.i);if(!src.length&&pl&&!pl.off)src=pl.p||[];
    return {d:d,kind:kind,was:kind,ps:src.length?src.map(q=>({a:m2t(q.i),b:m2t(q.o)})):[{a:'',b:''}],to:d,note:(lv?lv.note:notes[d])||'',msg:'',arm:false};
  }
  const KINDS=['work','off','yearly','sick','absent'],KLBL={work:'eWk',off:'eOff',yearly:'eYlv',sick:'lSick',absent:'eAbs'};
  function dayEdit(d,I){
    if(!window.WHDayAtt)return '';
    if(!dE||dE.d!==d)dE=edInit(d,I);
    const E=dE,isLv=['yearly','sick'].indexOf(E.kind)>=0,A=I.att||{},man=A.src==='man';
    const ks=KINDS.concat(KINDS.indexOf(E.was)<0?[E.was]:[]);
    const seg=h('div',{class:'lfSeg lfKs'},ks.map(k=>h('button',{type:'button',class:E.kind===k?'sel':'',textContent:KLBL[k]?s(KLBL[k]):t(LK[k]),onclick:()=>{E.kind=k;E.arm=false;E.msg='';renderCal2();}})));
    const tot=h('span',{class:'sub'}),upd=()=>{const r=edPieces(E.ps);tot.textContent=r.p?s('eTot',{h:hmm(r.p.reduce((a,q)=>a+q.o-q.i,0))}):'';};upd();
    const per=E.kind!=='work'?'':h('div',{class:'lfPs'},E.ps.map((x,n)=>h('div',{class:'row lfPr'},h('b',{textContent:s('ePer')+' '+(n+1)}),
        h('label',{},s('eFrom')+' ',h('input',{type:'time',value:x.a,onchange:e=>{x.a=e.target.value;upd();}})),
        h('label',{},s('eToT')+' ',h('input',{type:'time',value:x.b,onchange:e=>{x.b=e.target.value;upd();}})),
        E.ps.length>1?h('button',{type:'button',textContent:s('eDel'),onclick:()=>{E.ps.splice(n,1);renderCal2();}}):'')),
      h('div',{class:'row',style:'margin-top:6px'},h('button',{type:'button',textContent:s('eAdd'),onclick:()=>{E.ps.push({a:'',b:''});renderCal2();}}),tot));
    const lose=E.kind!=='work'&&WHDayAtt.real(d)?h('div',{class:'lfMsg bad',style:'margin-top:8px',textContent:'⚠ '+s('eLose',{h:hmm(I.tt)})}):'';
    return h('div',{class:'lfBox',id:'lfEd'},h('div',{class:'row sp'},h('b',{textContent:s('eT')}),man?h('span',{class:'lfTag',textContent:s('eMan')}):''),
      h('div',{style:'margin-top:8px'},seg),per,
      isLv?h('div',{class:'fld',style:'margin-top:8px'},h('label',{textContent:s('eTo')}),h('input',{type:'date',min:d,value:E.to,onchange:e=>{E.to=e.target.value||d;E.arm=false;}})):'',
      h('input',{type:'text',maxLength:200,placeholder:s('lNote'),value:E.note,style:'width:100%;margin-top:8px',oninput:e=>{E.note=e.target.value;}}),lose,
      h('div',{class:'row',style:'margin-top:10px;gap:8px'},h('button',{class:'pri',type:'button',textContent:s('eSave'),onclick:ev=>{ev.currentTarget.disabled=true;edSave();}}),
        man||I.lv?h('button',{type:'button',textContent:s('eUndo'),onclick:()=>edUndo(d)}):'',
        h('span',{class:'lfMsg '+(E.msg[0]==='!'?'bad':'ok'),textContent:E.msg.replace(/^!/,'')})));
  }
  const lvPut=async(d,type,note)=>{leaves[d]={type:type,note:note};try{if(col)await col.doc('v-'+d).set({kind:'v',date:d,type:type,note:note});else saveLocal();}catch(e){setStatus('saveerr','bad');}};
  async function edSave(){
    const E=dE;if(!E)return;const bad=m=>{E.msg='!'+m;renderCal2();},note=E.note.trim(),d=E.d;
    if(E.kind==='work'){
      if(d>today())return bad(s('eFut'));
      const r=edPieces(E.ps);if(r.err)return bad(s(r.err));
      if(leaves[d])await lvDel(d);
      await WHDayAtt.work(d,r.p,note);
    }else{
      const isLv=['yearly','sick'].indexOf(E.kind)>=0,ds=[];
      for(let x=d,to=isLv&&E.to>d?E.to:d;x<=to;x=ymd(new Date(+x.slice(0,4),+x.slice(5,7)-1,+x.slice(8)+1))){ds.push(x);if(ds.length>62)return bad(s('lBad'));}
      if(E.kind==='sick'&&!E.arm){const by={};ds.forEach(x=>{if(!(leaves[x]&&leaves[x].type==='sick'))by[x.slice(0,4)]=(by[x.slice(0,4)]||0)+1;});
        if(Object.keys(by).some(y=>sickUsed(+y)+by[y]>sickQ())){E.arm=true;return bad(s('lWarnSick',{q:sickQ()}));}}
      for(const x of ds){await WHDayAtt.clear(x);await lvPut(x,E.kind,note);}
    }
    if(dE===E)dE=null;calSel=d;renderAll();if(dE)dE.msg=s('eOk');if(sec==='cal2')renderCal2();okAnim();
  }
  async function edUndo(d){if(leaves[d])await lvDel(d);await WHDayAtt.undo(d);dE=null;renderAll();if(dE)dE.msg=s('eOk');if(sec==='cal2')renderCal2();}
  function openDay(d,kind){
    calM=d.slice(0,7);calSel=d;dE=null;go('cal2');renderCal2();if(kind&&dE){dE.kind=kind;renderCal2();}
    setTimeout(()=>{const e=$(kind?'#lfEd':'#lfDay');if(e)e.scrollIntoView({behavior:'smooth',block:'start'});},80);
  }
  window.WHDay=openDay;

  /* ================= leave balance ================= */
  let lvY=new Date().getFullYear();
  // annual leave: a number of paid days for every period of two years
  const annQ=()=>P.annQuota==null?30:(+P.annQuota||0);
  function annCycle(){
    const add=(d,n)=>(+d.slice(0,4)+n)+d.slice(4);
    let a=/^\d{4}-\d{2}-\d{2}$/.test(P.annFrom||'')?P.annFrom:'2026-01-01';const td=today();
    while(add(a,2)<=td)a=add(a,2);while(a>td)a=add(a,-2);
    const nx=add(a,2),b=addD(nx,-1),pre=+((P.annPre||{})[a])||0; // pre = days taken in this period with no date in the calendar
    return {a:a,b:b,next:nx,pre:pre,used:pre+Object.keys(leaves).filter(d=>leaves[d].type==='yearly'&&d>=a&&d<=b).length};
  }
  const sickQ=()=>P.sickYr==null?5:(+P.sickYr||0);
  // sick days taken before the app, with no date in the calendar (per year)
  const sickPre=y=>+((P.sickPre||{})[y])||0;
  const sickUsed=y=>lvCount(y).sick+sickPre(y);
  // a weekly leave day: off in the roster (or the weekly day when there is no roster) and not worked, or marked by hand
  function isWeekly(d){
    const lv=leaves[d],pl=planOf(d),at=(SPd().att||{})[d];
    if(lv&&lv.type==='annual')return true;
    if((lv&&lv.type!=='off')||(at&&at.ab)||((days[d]||[]).length&&total(d).t>0))return false;
    return !!lv||(pl?!!pl.off:isOff(d));
  }
  const lvType=d=>leaves[d]&&leaves[d].type!=='off'&&leaves[d].type!=='annual'?leaves[d].type:(isWeekly(d)?'week':'absent');
  /* counted from the calendar. week = weekly days up to today; the later ones of this month are in days only */
  function lvCount(y){
    const r={mon:{},sick:0,week:0,yearly:0,oth:0},at=SPd().att||{},td=today(),cur=td.slice(0,7),st=(P.startDate||'').slice(0,7);
    for(let i=1;i<=12;i++){
      const mk=y+'-'+pad(i),ds=monthDates(mk),m={week:0,yearly:0,sick:0,oth:0,days:[]};
      const seen=mk<=cur&&((st&&mk>=st)||ds.some(d=>(days[d]||[]).length||planOf(d)));
      ds.forEach(d=>{const lv=leaves[d];let k='';
        if(lv?(lv.type==='off'||lv.type==='annual'):seen)k=isWeekly(d)?'week':'';
        if(!k&&lv&&lv.type!=='off')k=lv.type==='sick'||lv.type==='yearly'?lv.type:'oth';
        if(!k&&!lv&&at[d]&&at[d].ab)k='oth';
        if(!k)return;m.days.push(d);
        if(k!=='week'||d<=td){m[k]++;r[k]++;}});
      if(m.days.length)r.mon[mk]=m;
    }
    return r;
  }
  async function lvDel(d){delete leaves[d];renderAll();try{if(col)await col.doc('v-'+d).delete();else saveLocal();}catch(e){setStatus('saveerr','bad');}}
  function renderLv(){
    const c=card('lfLv');if(!c)return;
    const y=lvY,C=lvCount(y),q=sickQ(),pre=sickPre(y),su=C.sick+pre,left=q-su,aq=annQ(),cy=annCycle(),al=aq-cy.used,oq=+P.offQuota||0,td=today(),mk=thisM();
    const CM=lvCount(+mk.slice(0,4)).mon[mk]||{week:0,days:[]},next=CM.days.find(d=>d>td&&lvType(d)==='week'),ol=oq-CM.week;
    const leftTxt=(n,a)=>n<0?s('lSickOver',{n:-n}):(n===0?s('lDoneQ'):s('lSickLeft',{n:n,q:a}));
    const dm=d=>d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
    const qIn=(k,val,max)=>h('input',{type:'number',min:0,max:max,step:1,value:val,style:'width:70px',onchange:e=>{const v=parseInt(e.target.value,10);if(v>=0&&v<=max){if(k==='sickPre'||k==='annPre'){P[k]=Object.assign({},P[k]);P[k][k==='annPre'?cy.a:y]=v;}else P[k]=v;saveSettings();renderAll();}}});
    const months=Array.from({length:12},(_,i)=>y+'-'+pad(i+1)).filter(m=>C.mon[m]);
    const chip=d=>{const ty=lvType(d),k={sick:'sick',week:'off',yearly:'ylv'}[ty];return h('button',{type:'button',class:'lfChip k-'+(k||'oth')+(d>td?' fut':''),title:(leaves[d]&&leaves[d].note)||'',textContent:+d.slice(8)+(k?'':' ('+s('lOth_'+ty)+')'),onclick:()=>openDay(d)});};
    c.replaceChildren(...head('🌴 '+s('lT'),s('lSub',{n:q,o:oq,a:aq,w:new Date(2026,11,6+(+P.offDay||0)).toLocaleDateString(t('loc2'),{weekday:'long'})})),
      h('div',{class:'lfStats'},
        stat(s('lOffT',{m:mShort(mk)}),CM.week+' / '+oq,ol<0?'bad':'c3',leftTxt(ol,oq)+(next?' • '+s('lOffN',{d:dShort(next)}):'')),
        stat(s('lYrY'),cy.used+' / '+aq,al<0?'bad':'c1',leftTxt(al,aq)+' • '+s('lCycS',{b:dm(cy.next)})),
        stat(s('lSickY',{y:y}),su+' / '+q,left<0?'bad':(left<=1?'wrn':'okc'),leftTxt(left,q)+(pre?' • '+s('lPreN',{n:pre}):''))),
      h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'pri',type:'button',textContent:s('lOpen'),onclick:()=>go('cal2')})),
      h('div',{class:'row sp',style:'margin:16px 0 8px'},h('h3',{style:'margin:0',textContent:s('lTbl')}),yrPick(y,v=>{lvY=v;renderLv();})),
      h('div',{class:'lfLeg',style:'margin:0 0 6px'},[['off','cOff'],['ylv','cYlv'],['sick','cSick']].map(x=>h('span',{},h('i',{class:'sw k-'+x[0]}),s(x[1])))),
      months.length?h('div',{class:'wrap'},h('table',{class:'lfT'},
        h('thead',{},h('tr',{},h('th',{textContent:s('lMonth')}),h('th',{textContent:s('lMonC')}),h('th',{textContent:s('lYrC')}),h('th',{textContent:s('lSickC')}),C.oth?h('th',{textContent:s('lOthC')}):'',h('th',{textContent:s('lDays')}))),
        h('tbody',{},months.map(m=>{const r=C.mon[m];return h('tr',{},h('td',{textContent:mShort(m)}),h('td',{class:'n'+(r.week>oq?' bad':''),textContent:r.week+' / '+oq}),h('td',{class:'n',textContent:String(r.yearly)}),h('td',{class:'n'+(r.sick?' bad':''),textContent:String(r.sick)}),C.oth?h('td',{class:'n',textContent:String(r.oth)}):'',h('td',{},h('div',{class:'lfChips'},r.days.map(chip))));})),
        h('tfoot',{},h('tr',{},h('td',{textContent:s('lTot')}),h('td',{class:'n',textContent:String(C.week)}),h('td',{class:'n',textContent:String(C.yearly)}),h('td',{class:'n',textContent:su+' / '+q}),C.oth?h('td',{class:'n',textContent:String(C.oth)}):'',h('td',{}))))):h('div',{class:'mut',textContent:s('lNone')}),
      h('div',{class:'row',style:'margin-top:12px;gap:8px 18px'},h('label',{},s('lQuota')+' ',qIn('sickYr',q,60)),h('label',{},s('lPre',{y:y})+' ',qIn('sickPre',pre,60)),h('label',{},s('lQuotaY')+' ',qIn('annQuota',aq,120)),h('label',{},s('lPreA')+' ',qIn('annPre',cy.pre,120)),
        h('label',{},s('lCyc')+' ',h('input',{type:'date',value:cy.a,onchange:e=>{if(e.target.value){P.annFrom=e.target.value;saveSettings();renderAll();}}}))));
  }
  function lvReport(){
    const K=window.WHRepKit,y=lvY,C=lvCount(y),q=sickQ(),su=C.sick+sickPre(y),cy=annCycle();if(!K)return '';
    const nm=ty=>({sick:s('lSickC'),week:s('lMonC'),yearly:s('lYrC')}[ty]||s('lOth_'+ty)),note=d=>leaves[d]&&leaves[d].note?' ('+K.E(leaves[d].note)+')':'';
    const rows=Array.from({length:12},(_,i)=>y+'-'+pad(i+1)).map(m=>{const r=C.mon[m]||{week:0,yearly:0,sick:0,oth:0,days:[]};return '<tr><td>'+K.E(mShort(m))+'</td><td class="n">'+r.week+'</td><td class="n">'+r.yearly+'</td><td class="n'+(r.sick?' o':'')+'">'+r.sick+'</td><td class="n">'+r.oth+'</td><td>'+r.days.map(d=>K.B(d.slice(8))+' '+K.E(nm(lvType(d)))+note(d)).join(SEPc())+'</td></tr>';}).join('');
    const body='<div class="rp2">'+K.head(s('lRep'),t('title'),String(y))+'<div class="ks">'+K.kk(s('lMonY',{y:y}),String(C.week))+K.kk(s('lYrY'),cy.used+' / '+annQ())+K.kk(s('lSickY',{y:y}),su+' / '+q,su>q?'o':'')+K.kk(s('lOthC'),String(C.oth))+'</div>'
      +'<h3>'+K.E(s('lTbl'))+'</h3><table><thead><tr><th>'+['lMonth','lMonC','lYrC','lSickC','lOthC','lDays'].map(k=>K.E(s(k))).join('</th><th>')+'</th></tr></thead><tbody>'+rows+'</tbody>'
      +'<tfoot><tr><td>'+K.E(s('lTot'))+'</td><td class="n">'+C.week+'</td><td class="n">'+C.yearly+'</td><td class="n">'+su+'</td><td class="n">'+C.oth+'</td><td></td></tr></tfoot></table></div>';
    return K.doc(s('lRep')+' '+y,body);
  }

  /* ================= budget + receipt ================= */
  let budM=thisM(),rc=null,rcBusy=false,rcMsg='';
  function donut(parts,tot){
    const R=52,C=2*Math.PI*R;let off=0;
    const segs=tot>0?parts.map(p=>{const len=p.v/tot*C,el='<circle r="'+R+'" cx="70" cy="70" fill="none" stroke="'+p.col+'" stroke-width="22" stroke-dasharray="'+len.toFixed(2)+' '+(C-len).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'"/>';off+=len;return el;}).join(''):'';
    const d=h('div',{class:'lfDn'});
    d.innerHTML='<svg viewBox="0 0 140 140" width="150" height="150" aria-hidden="true"><g transform="rotate(-90 70 70)"><circle r="'+R+'" cx="70" cy="70" fill="none" stroke="var(--bd)" stroke-width="22"/>'+segs+'</g></svg>';
    d.append(h('div',{class:'lfDc'},h('small',{textContent:s('bSpent')}),h('b',{textContent:money(tot)})));
    return d;
  }
  function renderBud(){
    const c=card('lfBud');if(!c)return;
    const mk=budM,sp=spendBy(mk),cats=BUDC(),limT=cats.reduce((a,k)=>a+limOf(k),0);
    const parts=cats.filter(k=>sp.o[k]>0).map(k=>({k:k,v:sp.o[k],col:catCol(k)})).sort((a,b)=>b.v-a.v);
    const tot=parts.reduce((a,p)=>a+p.v,0);
    const limRow=k=>{const l=limOf(k),v=sp.o[k]||0,pc=l>0?Math.round(v/l*100):0,cls=l>0?(v>l?'bad':(pc>=80?'wrn':'okc')):'';
      return h('div',{class:'lfLr'},
        h('div',{class:'row sp'},h('span',{},h('i',{class:'dot',style:'background:'+catCol(k)}),mcL(k)),
          h('span',{class:'row',style:'gap:6px'},h('b',{class:cls,textContent:money(v)}),h('span',{class:'mut',textContent:'/'}),
            h('input',{type:'number',min:0,step:0.5,inputmode:'decimal',placeholder:s('bLimPh'),value:l||'',style:'width:88px',onchange:e=>{const n=parseFloat(e.target.value);P.budC=Object.assign({},P.budC||{});if(n>0)P.budC[k]=n;else delete P.budC[k];saveSettings();renderBud();}}))),
        l>0?h('div',{class:'pbar'},h('i',{class:cls,style:'width:'+Math.min(100,pc)+'%'})):'',
        l>0&&pc>=80?h('div',{class:'sub '+cls,textContent:v>l?'⚠ '+s('bOver')+' ('+pc+'%)':s('bNear',{p:pc})}):'');};
    const gs=mlist('gl').map(i=>({g:mny[i],v:gdOf(i)}));
    const gl=window.WHNavKids&&WHNavKids.acc&&WHNavKids.acc.find(x=>x[3]==='glCard');
    c.replaceChildren(...head('💸 '+s('bT'),s('bSub')),
      h('div',{class:'row sp',style:'margin-bottom:10px'},monPick(mk,v=>{budM=v;renderBud();}),h('b',{textContent:mName(mk)})),
      h('div',{class:'lfStats'},stat(s('bSpent'),money(sp.tot),'c4'),stat(s('bLim'),limT>0?money(limT):s('bNoLim'),'c1'),limT>0?stat(s('bLeft'),money(limT-sp.tot),limT-sp.tot<0?'bad':'okc'):''),
      h('div',{class:'lfBox'},h('b',{textContent:s('bWhere')}),
        parts.length?h('div',{class:'lfWh'},donut(parts,tot),h('div',{class:'lfLg2'},parts.map(p=>h('div',{class:'row sp'},h('span',{},h('i',{class:'dot',style:'background:'+p.col}),mcL(p.k)),h('span',{},h('b',{textContent:money(p.v)}),h('span',{class:'mut',textContent:' '+Math.round(p.v/tot*100)+'%'})))))):h('div',{class:'mut',style:'margin-top:6px',textContent:s('bNoSp')})),
      wbBox(),
      rcBox(),
      h('div',{class:'lfBox'},h('b',{textContent:s('bLims')}),h('div',{class:'sub',style:'margin:2px 0 8px',textContent:s('bTip')}),cats.map(limRow)),
      h('div',{class:'lfBox'},h('div',{class:'row sp'},h('b',{textContent:'🎯 '+s('bGoals')}),h('button',{type:'button',textContent:s('bGoalsOpen'),onclick:()=>{if(gl)gl[2]();else go('acc');}})),
        gs.length?gs.map(x=>{const p=Math.min(100,x.v/x.g.target*100);return h('div',{style:'margin-top:8px'},h('div',{class:'row sp'},h('span',{textContent:x.g.title}),h('span',{class:'mut',textContent:money(x.v)+' / '+money(x.g.target)+' ('+p.toFixed(0)+'%)'})),h('div',{class:'pbar'},h('i',{class:'okc',style:'width:'+p.toFixed(1)+'%'})));}):h('div',{class:'mut',style:'margin-top:6px',textContent:s('bGoalsNone')})));
  }
  function rcBox(){
    const b=h('div',{class:'lfBox',id:'lfRc'});
    const pick=h('input',{type:'file',accept:'image/*',capture:'environment',hidden:true,onchange:e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)rcRead(f);}});
    const msg=h('div',{class:'lfMsg '+(rcMsg&&rcMsg[0]==='!'?'bad':'ok'),textContent:rcMsg.replace(/^!/,'')});
    const kept=mlist('ou').filter(i=>mny[i].img).sort((x,y)=>mny[y].date.localeCompare(mny[x].date));
    b.append(h('div',{class:'row sp'},h('div',{},h('b',{textContent:s('rcT')}),h('div',{class:'sub',textContent:s('rcSub')})),h('button',{class:'pri',type:'button',disabled:rcBusy,textContent:rcBusy?s('rcRead'):s('rcB'),onclick:()=>pick.click()})),pick,msg);
    if(rc){
      if(rc.img)b.append(thumb(rc.img,s('rcNew')));
      const catS=h('select',{onchange:e=>{rc.cat=e.target.value;}},MCATS.out.map(k=>h('option',{value:k,textContent:mcL(k)})));catS.value=rc.cat;
      b.append(h('div',{class:'grid2',style:'margin-top:10px'},
        fld(s('rcAmt'),h('input',{type:'number',min:0,step:0.001,inputmode:'decimal',value:rc.amt,oninput:e=>{rc.amt=e.target.value;}})),
        fld(s('rcDate'),h('input',{type:'date',value:rc.date,onchange:e=>{rc.date=e.target.value||today();}})),
        fld(s('rcCat'),catS),fld(s('rcAcc'),accSel(rc.acc,v=>{rc.acc=v;})),
        fld(s('rcNote'),h('input',{type:'text',maxLength:120,value:rc.note,oninput:e=>{rc.note=e.target.value;}}))),
        rc.found&&rc.found.length?h('div',{class:'lfChips',style:'margin-top:6px'},rc.found.slice(0,6).map(v=>h('button',{type:'button',class:'lfChip',textContent:fx(v,3),onclick:()=>{rc.amt=String(v);renderBud();}}))):'',
        h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'pri',type:'button',textContent:s('rcSave'),onclick:()=>{const a=parseFloat(rc.amt);if(!(a>0)){rcMsg='!'+s('rcFail');renderBud();return;}
          saveM(mid(),{k:'ou',date:rc.date||today(),amt:+a.toFixed(3),acc:rc.acc||'',cat:rc.cat,note:String(rc.note||'').slice(0,120),...(rc.img?{img:rc.img}:{})});rc=null;rcMsg=s('rcOk');okAnim();renderBud();}}),
          h('button',{type:'button',textContent:s('rcCancel'),onclick:()=>{rcDrop();rc=null;renderBud();}})));
    }
    if(kept.length)b.append(h('div',{class:'sub',style:'margin-top:12px',textContent:s('rcKept',{n:kept.length})}),h('div',{class:'rcS'},kept.slice(0,rcAll?999:8).map(i=>thumb(mny[i].img,mny[i].date.slice(5)+' • '+money(mny[i].amt)))),kept.length>8&&!rcAll?h('button',{type:'button',style:'margin-top:8px',textContent:s('rcMore'),onclick:()=>{rcAll=true;renderBud();}}):'');
    rcMsg='';return b;
  }
  // receipt photos: stored like every other photo (this device + the account), the entry carries the photo's id
  let rcAll=false;
  function thumb(id,label){const im=h('img',{alt:label||'',loading:'lazy'});WHRS.img(id).then(u=>{if(u)im.src=u;else im.alt=s('rcWait');});return h('button',{type:'button',class:'rcT',onclick:()=>WHImg(id)},im,h('span',{textContent:label||''}));}
  window.WHImg=async id=>{const u=await WHRS.img(id),v=h('div',{id:'rsView',onclick:()=>v.remove()},u?h('img',{src:u,alt:''}):h('div',{style:'color:#fff',textContent:s('rcWait')}),h('button',{class:'pri',type:'button',textContent:'✕'}));document.body.append(v);};
  async function rcDrop(){const id=rc&&rc.img;if(!id)return;try{const A=await claude.use('assets');await A.delete(id);}catch(e){}}
  function rcParse(ws){
    // group the words into lines, then look for the total
    const W=(ws||[]).filter(w=>w&&w.text&&w.conf>20).map(w=>({t:String(w.text),y:(w.y0+w.y1)/2,x:w.x0,hgt:w.y1-w.y0}));
    W.sort((a,b)=>a.y-b.y);const lines=[];
    W.forEach(w=>{const l=lines.find(L2=>Math.abs(L2.y-w.y)<Math.max(8,w.hgt*0.6));if(l){l.w.push(w);l.y=(l.y+w.y)/2;}else lines.push({y:w.y,w:[w]});});
    lines.forEach(l=>{l.w.sort((a,b)=>a.x-b.x);l.txt=l.w.map(w=>w.t).join(' ');});
    const numRe=/(\d{1,6}[.,]\d{1,3})(?!\d)/g,nums=[];
    const totRe=/(grand\s*total|total|net|amount|due|balance|sum|cash|الاجمالي|الإجمالي|المجموع|الصافي|المبلغ)/i;
    let best=null;
    lines.forEach(l=>{const m=(l.txt.match(numRe)||[]).map(v=>parseFloat(v.replace(',','.'))).filter(v=>v>0&&v<100000);m.forEach(v=>nums.push(v));
      if(m.length&&totRe.test(l.txt)&&!/sub\s*total|vat|tax|discount|change|ضريبة|خصم/i.test(l.txt)){const v=m[m.length-1];if(!best||/grand/i.test(l.txt)||v>best)best=v;}});
    const uniq=Array.from(new Set(nums)).sort((a,b)=>b-a);
    if(!best&&uniq.length)best=uniq[0];
    let date='';const all=lines.map(l=>l.txt).join('\n');
    let dm=all.match(/(20\d{2})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/);if(dm)date=dm[1]+'-'+pad(+dm[2])+'-'+pad(+dm[3]);
    else{dm=all.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](20\d{2}|\d{2})(?!\d)/);if(dm){const yy=dm[3].length===2?'20'+dm[3]:dm[3];if(+dm[2]<=12&&+dm[1]<=31)date=yy+'-'+pad(+dm[2])+'-'+pad(+dm[1]);}}
    if(date&&(date>addD(today(),1)||date<addD(today(),-400)))date='';
    const shop=(lines.find(l=>/[A-Za-z\u0600-\u06FF]{3,}/.test(l.txt)&&!numRe.test(l.txt))||{txt:''}).txt.slice(0,60);numRe.lastIndex=0;
    return {amt:best,date:date,shop:shop,found:uniq};
  }
  async function rcRead(f){
    if(!window.WHRS||!WHRS.ocr){rcMsg='!'+s('rcFail');renderBud();return;}
    if(rcBusy)return;rcDrop();rc=null;rcBusy=true;rcMsg=s('rcRead');renderBud();
    // the photo is kept before it is read, so it stays even when the reading fails
    let img='';try{let b=f;try{b=await WHRS.shrink(f);}catch(e){}const A=await claude.use('assets');img=(await A.upload(b)).id;}catch(e){}
    try{const ws=await WHRS.ocr(f),r=rcParse(ws);
      rc={amt:r.amt?String(r.amt):'',date:r.date||today(),cat:'shopping',acc:'',note:r.shop,found:r.found,img:img};
      rcMsg=r.amt?s('rcFound',{a:fx(r.amt,3)}):'!'+s('rcFail');}
    catch(e){rc={amt:'',date:today(),cat:'shopping',acc:'',note:'',found:[],img:img};rcMsg='!'+s('rcFail')+' '+s('rcNet');}
    finally{rcBusy=false;if(sec!=='bud')go('bud');renderBud();}
  }
  window.WHRcParse=rcParse;

  /* ================= family transfers ================= */
  let famY=new Date().getFullYear(),ff=null,famMsg='';
  const famNew=()=>({date:today(),omr:'',rate:P.famRate?String(P.famRate):'',egp:'',fee:'',to:P.famTo||'',via:P.famVia||'',acc:P.famAcc||'',note:''});
  function famList(y){
    return mlist('ou').filter(i=>mny[i].cat==='fam'&&(!y||mny[i].date.slice(0,4)===String(y))).map(i=>{const x=mny[i],m=LF.fam[i]||{};
      const omr=m.omr!=null?+m.omr:x.amt-(+m.fee||0);return {id:i,d:x.date,omr:omr,fee:+m.fee||0,tot:x.amt,egp:m.egp!=null?+m.egp:null,rate:m.rate!=null?+m.rate:null,to:m.to||'',via:m.via||'',note:x.note||'',acc:x.acc};})
      .sort((a,b)=>b.d.localeCompare(a.d));
  }
  async function famSave(){
    if(!await famAdd(ff)){famMsg='!'+s('fErr');renderFam();return;}
    ff=famNew();famMsg=s('fOk');okAnim();renderFam();
  }
  // one transfer {date, omr, rate, egp, fee, to, via, acc, note}; also used by the "+" sheet
  async function famAdd(ff){
    const o=parseFloat(ff.omr),r=parseFloat(ff.rate),fee=parseFloat(ff.fee)||0;let e=parseFloat(ff.egp);
    if(!(o>0)||!(r>0))return false;
    if(!(e>0))e=o*r;
    const id=mid(),to=String(ff.to||'').trim().slice(0,40),via=String(ff.via||'').trim().slice(0,40);
    LF.fam[id]={omr:n3(o),fee:n3(fee),egp:Math.round(e*100)/100,rate:Math.round(r*10000)/10000,to:to,via:via};
    await lfSave();
    P.famRate=Math.round(r*10000)/10000;P.famTo=to;P.famVia=via;P.famAcc=ff.acc||'';saveSettings();
    await saveM(id,{k:'ou',date:ff.date||today(),amt:n3(o+fee),acc:ff.acc||'',cat:'fam',note:(s('fToW')+' '+to+(ff.note?' — '+ff.note:'')).trim().slice(0,120)});
    return true;
  }
  async function famDel(id){delete LF.fam[id];await lfSave();await delM([id]);}
  function renderFam(){
    const c=card('lfFam');if(!c)return;if(!ff)ff=famNew();
    const y=famY,L2=famList(y),mk=thisM(),Lm=L2.filter(x=>x.d.slice(0,7)===mk);
    const sum=(a,k)=>a.reduce((t2,x)=>t2+(+x[k]||0),0),eg=a=>a.filter(x=>x.egp!=null);
    const avg=(()=>{const a=eg(L2);const o=sum(a,'omr');return o>0?sum(a,'egp')/o:0;})();
    const who={};L2.forEach(x=>{const k=x.to||'—';who[k]=who[k]||{o:0,e:0,n:0};who[k].o+=x.omr;who[k].e+=(x.egp||0);who[k].n++;});
    const msg=h('div',{class:'lfMsg '+(famMsg&&famMsg[0]==='!'?'bad':'ok'),textContent:famMsg.replace(/^!/,'')});famMsg='';
    const egIn=h('input',{type:'number',min:0,step:0.01,inputmode:'decimal',value:ff.egp,oninput:e=>{ff.egp=e.target.value;const o=parseFloat(ff.omr),v=parseFloat(e.target.value);if(o>0&&v>0){ff.rate=String(Math.round(v/o*10000)/10000);rateIn.value=ff.rate;}}});
    const calcEg=()=>{const o=parseFloat(ff.omr),r=parseFloat(ff.rate);if(o>0&&r>0){ff.egp=String(Math.round(o*r*100)/100);egIn.value=ff.egp;}};
    const rateIn=h('input',{type:'number',min:0,step:0.0001,inputmode:'decimal',value:ff.rate,oninput:e=>{ff.rate=e.target.value;calcEg();}});
    const people=Array.from(new Set(famList(0).map(x=>x.to).filter(Boolean))).slice(0,12);
    const dl=h('datalist',{id:'lfFamWho'},people.map(p=>h('option',{value:p})));
    const toIn=h('input',{type:'text',maxLength:40,value:ff.to,oninput:e=>{ff.to=e.target.value;}});toIn.setAttribute('list','lfFamWho');
    c.replaceChildren(...head('💌 '+s('fT'),s('fSub')),
      h('div',{class:'lfStats'},
        stat(s('fMonth'),money(sum(Lm,'tot')),'c1',fx(sum(eg(Lm),'egp'),0)+' '+s('egp')),
        stat(s('fYear')+' ('+y+')',money(sum(L2,'tot')),'c2',fx(sum(eg(L2),'egp'),0)+' ج.م • '+s('fCnt',{n:L2.length})),
        stat(s('fAvg'),avg?fx(avg,2):'—','c3')),
      h('div',{class:'lfBox'},
        h('div',{class:'grid2'},
          fld(s('fDate'),h('input',{type:'date',value:ff.date,onchange:e=>{ff.date=e.target.value||today();}})),
          fld(s('fOmr'),h('input',{type:'number',min:0,step:0.001,inputmode:'decimal',value:ff.omr,oninput:e=>{ff.omr=e.target.value;calcEg();}})),
          fld(s('fRate'),rateIn),fld(s('fEgp'),egIn),
          fld(s('fFee'),h('input',{type:'number',min:0,step:0.001,inputmode:'decimal',value:ff.fee,oninput:e=>{ff.fee=e.target.value;}})),
          fld(s('fTo'),toIn),
          fld(s('fVia'),h('input',{type:'text',maxLength:40,value:ff.via,oninput:e=>{ff.via=e.target.value;}})),
          fld(s('fAcc'),accSel(ff.acc,v=>{ff.acc=v;}))),dl,
        h('input',{type:'text',maxLength:80,placeholder:s('fNote'),value:ff.note,style:'width:100%;margin-top:8px',oninput:e=>{ff.note=e.target.value;}}),
        h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'pri',type:'button',textContent:s('fSave'),onclick:()=>famSave()}),msg)),
      Object.keys(who).length?h('div',{class:'lfBox'},h('b',{textContent:s('fWho')}),Object.keys(who).map(k=>h('div',{class:'row sp',style:'margin-top:6px'},h('span',{textContent:k+' ('+who[k].n+')'}),h('span',{},h('b',{textContent:money(who[k].o)}),h('span',{class:'mut',textContent:' • '+fx(who[k].e,0)+' '+s('egp')}))))):'',
      h('div',{class:'row sp',style:'margin:16px 0 8px'},h('h3',{style:'margin:0',textContent:s('fList')}),yrPick(y,v=>{famY=v;renderFam();})),
      L2.length?h('div',{class:'wrap'},h('table',{class:'lfT'},
        h('thead',{},h('tr',{},[s('fDate'),s('fTo'),s('fSent'),s('fRate'),s('fGot'),s('fFee'),s('fVia'),''].map(x=>h('th',{textContent:x})))),
        h('tbody',{},L2.map(x=>h('tr',{},h('td',{class:'n',textContent:x.d}),h('td',{textContent:x.to||'—'}),h('td',{class:'n',textContent:money(x.omr)}),h('td',{class:'n',textContent:x.rate?fx(x.rate,2):'—'}),h('td',{class:'n',textContent:x.egp!=null?fx(x.egp,0)+' '+s('egp'):'—'}),h('td',{class:'n',textContent:x.fee?money(x.fee):'—'}),h('td',{textContent:x.via||''}),
          h('td',{},h('button',{type:'button',textContent:t('del'),onclick:ev=>cf2(ev.currentTarget,()=>famDel(x.id))}))))))):h('div',{class:'mut',textContent:s('fNone')}));
  }
  function famReport(){
    const K=window.WHRepKit;if(!K)return '';const y=famY,L2=famList(y).slice().reverse();
    const so=L2.reduce((a,x)=>a+x.omr,0),se=L2.reduce((a,x)=>a+(x.egp||0),0),sf=L2.reduce((a,x)=>a+x.fee,0);
    const tr=L2.map(x=>'<tr><td class="n">'+K.B(x.d)+'</td><td>'+K.E(x.to||'—')+'</td><td class="n">'+K.B(money(x.omr))+'</td><td class="n">'+K.B(x.rate?fx(x.rate,2):'—')+'</td><td class="n">'+K.B(x.egp!=null?fx(x.egp,2):'—')+'</td><td class="n">'+K.B(x.fee?money(x.fee):'—')+'</td><td>'+K.E(x.via)+'</td></tr>').join('');
    const body='<div class="rp2">'+K.head(s('fRep'),t('title'),String(y))+'<div class="ks">'+K.kk(s('fSent'),money(so))+K.kk(s('fGot'),fx(se,2)+' EGP')+K.kk(s('fFee'),money(sf))+K.kk(s('fAvg'),so?fx(se/so,2):'—')+'</div>'
      +'<table><thead><tr><th>'+K.E(s('fDate'))+'</th><th>'+K.E(s('fTo'))+'</th><th>'+K.E(s('fSent'))+'</th><th>'+K.E(s('fRate'))+'</th><th>'+K.E(s('fGot'))+'</th><th>'+K.E(s('fFee'))+'</th><th>'+K.E(s('fVia'))+'</th></tr></thead><tbody>'+(tr||'<tr><td colspan="7">'+K.E(s('fNone'))+'</td></tr>')+'</tbody>'
      +'<tfoot><tr><td colspan="2">'+K.E(s('lTot'))+'</td><td class="n">'+K.B(money(so))+'</td><td></td><td class="n">'+K.B(fx(se,2))+'</td><td class="n">'+K.B(money(sf))+'</td><td></td></tr></tfoot></table></div>';
    return K.doc(s('fRep')+' '+y,body);
  }

  /* ================= forecast, comparison, what-if ================= */
  function forecast(mk){
    mk=mk||thisM();const td=today(),c=coOf(mk),pay=monthPay(mk),ds=monthDates(mk);
    let deepF=0,rostF=0,assumed=0;
    ds.forEach(d=>{if(d<=td)return;let p=planOf(d);
      if(!p){const p7=planOf(addD(d,-7))||planOf(addD(d,-14));if(p7){p=p7;assumed++;}}
      if(p&&!p.off&&p.p&&p.p.length&&window.WHBands){const b=WHBands(p.p);rostF+=b.all;if(!p.k||p.k==='core')deepF+=b.deep;}});
    const otNow=c?c.paidMin:0,otExp=otNow+deepF;
    const otPayNow=pay.otPay||0,otPayExp=otExp/60*(+P.otRate||0);
    const salExp=hasPay()?pay.total-otPayNow+otPayExp:0;
    const S=monSum(mk),spent=S.tout,fixLeft=expStat(mk).left;
    const elapsed=Math.max(1,Math.min(dim(mk),mk===td.slice(0,7)?+td.slice(8):dim(mk))),left=mk===td.slice(0,7)?dim(mk)-elapsed:0;
    const fixedPaid=S.ouM.filter(x=>!x.man||x.cat==='fam').reduce((a,x)=>a+x.amt,0),varSp=Math.max(0,spent-fixedPaid),daily=varSp/elapsed;
    const spendExp=spent+fixLeft+daily*left;
    const otherIn=S.inM.filter(x=>x.cat!=='salary').reduce((a,x)=>a+x.amt,0),salIn=S.inM.filter(x=>x.cat==='salary').reduce((a,x)=>a+x.amt,0);
    // salary already received: count the money of this month (what came in and what is still expected in it)
    const comIn=S.inM.filter(x=>x.cat==='com'||(x.cat==='bonus'&&/عمول|commission/i.test(x.note||''))).reduce((a,x)=>a+x.amt,0);
    const inExp=salIn>0?S.tin:salExp+otherIn-Math.min(comIn,Math.max(0,pay.com||0));
    return {mk:mk,otNow:otNow,otExp:otExp,deepF:deepF,rostF:rostF,assumed:assumed,salNow:hasPay()?pay.total:0,salExp:salExp,spent:spent,fixLeft:fixLeft,daily:daily,spendExp:spendExp,inExp:inExp,net:inExp-spendExp};
  }
  function mStats(mk){
    const c=coOf(mk),S=monSum(mk);let sal=0;try{sal=hasPay()?monthPay(mk).total:0;}catch(e){}
    const fam=S.ouM.filter(x=>x.cat==='fam').reduce((a,x)=>a+x.amt,0);
    return {hours:c?c.worked:0,days:c?c.daysW:0,ot:c?c.paidMin:0,sal:sal,in:S.tin,out:S.tout,net:S.tin-S.tout,fam:fam};
  }
  let wi={h:'',c:'',d:''};
  function renderAna(){
    const c=card('lfAna');if(!c)return;
    const F=forecast(),A=mStats(thisM()),B=mStats(prevM(thisM()));
    const MET=[['hours',v=>hmm(v),1],['days',v=>String(v),1],['ot',v=>hmm(v),1],['sal',v=>money(v),1],['in',v=>money(v),1],['out',v=>money(v),-1],['fam',v=>money(v),0],['net',v=>money(v),1]];
    const cmpRow=m=>{const a=A[m[0]],b=B[m[0]],mx=Math.max(Math.abs(a),Math.abs(b),1e-9),d=b?Math.round((a-b)/Math.abs(b)*100):null;
      const good=m[2]===0?'':((a-b)*m[2]>=0?'okc':'bad');
      return h('div',{class:'lfCm'},h('div',{class:'row sp'},h('b',{textContent:s('m_'+m[0])}),d!=null&&isFinite(d)&&!priv?h('span',{class:'lfDl '+good,textContent:(d>0?'▲ ':(d<0?'▼ ':''))+Math.abs(d)+'%'}):''),
        h('div',{class:'lfBars'},
          h('div',{class:'lfBr'},h('span',{class:'mut',textContent:s('cmThis')}),h('i',{class:'a',style:'width:'+(Math.abs(a)/mx*100).toFixed(1)+'%'}),h('b',{textContent:m[1](a)})),
          h('div',{class:'lfBr'},h('span',{class:'mut',textContent:s('cmLast')}),h('i',{class:'b',style:'width:'+(Math.abs(b)/mx*100).toFixed(1)+'%'}),h('b',{textContent:m[1](b)}))));};
    const res=h('div',{class:'lfWiR'});
    const upd=()=>{const hh=parseFloat(wi.h)||0,cc=parseFloat(wi.c)||0,dd=parseFloat(wi.d)||0,base=F.salExp,add=hh*(+P.otRate||0)+cc-dd;
      res.replaceChildren(h('small',{textContent:s('wiRes')}),h('b',{textContent:money(base+add)}),h('span',{class:'sub '+(add>=0?'okc':'bad'),textContent:(add>=0?'+':'')+money(add)+'  •  '+s('wiRate',{v:money(+P.otRate||0)})}));};
    const inp=(k,l)=>fld(l,h('input',{type:'number',step:0.5,inputmode:'decimal',value:wi[k],oninput:e=>{wi[k]=e.target.value;upd();}}));
    upd();
    c.replaceChildren(...head('🔮 '+s('aT'),s('aSub')+' ('+mName(F.mk)+')'),
      h('div',{class:'lfStats'},
        stat(s('aSal'),hasPay()?money(F.salExp):'—','c3',s('aNow',{v:hasPay()?money(F.salNow):'—'})),
        stat(s('aOt'),hmm(F.otExp),'c2',s('aNow',{v:hmm(F.otNow)})),
        stat(s('aSpend'),money(F.spendExp),'c4',s('aNow',{v:money(F.spent)})),
        stat(s('aNet'),money(F.net),F.net<0?'bad':'okc')),
      h('div',{class:'sub',style:'margin-top:8px',textContent:s('aFixLeft')+': '+money(F.fixLeft)+' • '+s('aDaily')+': '+money(F.daily)}),
      F.assumed?h('div',{class:'sub',textContent:s('aAssume',{n:F.assumed})}):'',
      h('div',{class:'sub',textContent:s('aBasis')}),
      h('h3',{style:'margin:20px 0 4px',textContent:'📊 '+s('cmT')}),h('div',{class:'sub',style:'margin-bottom:8px',textContent:mName(thisM())+' ↔ '+mName(prevM(thisM()))+' • '+s('cmPart')}),
      h('div',{class:'lfCmG'},MET.map(cmpRow)),
      h('div',{class:'lfBox',style:'margin-top:18px'},h('b',{textContent:'🧮 '+s('wiT')}),h('div',{class:'sub',style:'margin-bottom:8px',textContent:s('wiSub')}),
        h('div',{class:'grid2'},inp('h',s('wiH')),inp('c',s('wiC')),inp('d',s('wiD'))),res));
  }

  /* ================= weekly summary + yearly report ================= */
  let wkO=0,yY=new Date().getFullYear();
  const wkStart=o=>{const td=today(),dw=new Date(td+'T12:00:00').getDay(),back=(dw-ws+7)%7;return addD(td,-back+7*(o||0));};
  function wkData(o){
    const a=wkStart(o),b=addD(a,6),L3=[];let mins=0,ot=0,dW=0,sp=0,inc=0;const sp0=SPd();let xt=0;
    const mvs={};
    for(let i=0;i<7;i++){const d=addD(a,i),I=dayInfo(d),mk=d.slice(0,7);if(!mvs[mk]){try{mvs[mk]=mvMonth(mk);}catch(e){mvs[mk]=[];}}
      const ds=mvs[mk].filter(x=>x.d===d),so=ds.filter(x=>x.t==='ou').reduce((t2,x)=>t2+x.amt,0),si=ds.filter(x=>x.t==='in').reduce((t2,x)=>t2+x.amt,0);
      mins+=I.tt;ot+=I.ot;if(I.tt>0)dW++;sp+=so;inc+=si;
      I.xt.forEach(x=>{if(x.k!=='back'&&x.st!=='no')xt+=(+x.m||0);});
      L3.push({d:d,I:I,so:so});}
    return {a:a,b:b,rows:L3,mins:mins,ot:ot,dW:dW,sp:sp,inc:inc,xt:xt};
  }
  const wkText=W=>raw(()=>s('wMsg',{a:W.a,b:W.b,d:W.dW,h:hmm(W.mins),o:hmm(W.ot),s:money(W.sp)}));
  function yrData(y){
    const cur=thisM(),rows=[];
    for(let i=1;i<=12;i++){const mk=y+'-'+pad(i);if(mk>cur)break;const st=mStats(mk);if(P.startDate&&mk<P.startDate.slice(0,7)&&!st.hours&&!st.in&&!st.out)continue;const st0=st,lc=lvCount(y).mon[mk]||{yearly:0,sick:0};rows.push(Object.assign({mk:mk,lv:lc.yearly,sick:lc.sick},st0));}
    const T2={};['hours','days','ot','sal','in','out','net','fam','lv','sick'].forEach(k=>{T2[k]=rows.reduce((a,r)=>a+(+r[k]||0),0);});
    return {y:y,rows:rows,tot:T2};
  }
  function renderWk(){
    const c=card('lfWk');if(!c)return;
    const W=wkData(wkO),Y=yrData(yY),msgEl=h('span',{class:'lfMsg ok'});
    const txt=wkText(W);
    c.replaceChildren(...head('🗓 '+s('wT'),s('wSub')),
      h('div',{class:'row sp',style:'margin-bottom:10px'},
        h('div',{class:'row lfMp'},h('button',{type:'button',class:'lfNb',textContent:lang==='ar'?'›':'‹',title:s('wPrev'),onclick:()=>{wkO--;renderWk();}}),
          h('b',{class:'ltrx',style:'min-width:150px;text-align:center',textContent:dShort(W.a)+' → '+dShort(W.b)}),
          h('button',{type:'button',class:'lfNb',textContent:lang==='ar'?'‹':'›',title:s('wNext'),onclick:()=>{wkO++;renderWk();}})),
        wkO?h('button',{type:'button',textContent:s('wThis'),onclick:()=>{wkO=0;renderWk();}}):''),
      h('div',{class:'lfStats'},stat(s('wDays'),String(W.dW),'c1'),stat(s('wHours'),hmm(W.mins),'c1'),stat(s('wOt'),hmm(W.ot),'c2'),stat(s('wXt'),hmm(W.xt),'c2'),stat(s('wSpent'),money(W.sp),'c4'),stat(s('wIn'),money(W.inc),'c3')),
      h('div',{class:'wrap',style:'margin-top:10px'},h('table',{class:'lfT'},h('tbody',{},W.rows.map(r=>h('tr',{class:r.d===today()?'td':''},
        h('td',{textContent:dShort(r.d)}),h('td',{},r.I.k?h('span',{class:'lfTag k-'+r.I.k,textContent:s({wk:'cWk',ot:'cOt',off:'cOff',lv:'cLv',ylv:'cYlv',sick:'cSick',pl:'cPl',miss:'cMiss',abs:'cAbs'}[r.I.k])}):''),
        h('td',{class:'n',textContent:r.I.tt?hmm(r.I.tt):''}),h('td',{class:'n ot',textContent:r.I.ot?'+'+hmm(r.I.ot):''}),h('td',{class:'n',textContent:r.so?money(r.so):''})))))),
      h('div',{class:'row',style:'margin-top:10px'},
        h('button',{class:'pri',type:'button',textContent:'📤 '+s('wShare'),onclick:async()=>{try{if(navigator.share){await navigator.share({text:txt});return;}}catch(e){return;}window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank','noopener');}}),
        h('button',{type:'button',textContent:s('wCopy'),onclick:async()=>{try{await navigator.clipboard.writeText(txt);msgEl.textContent=s('wCopied');}catch(e){}}}),msgEl),
      h('h3',{style:'margin:22px 0 2px',textContent:'📈 '+s('yT')}),h('div',{class:'sub',style:'margin-bottom:8px',textContent:s('ySub')}),
      h('div',{class:'row sp',style:'margin-bottom:8px'},yrPick(yY,v=>{yY=v;renderWk();}),h('button',{class:'pri',type:'button',textContent:s('yPrint'),onclick:()=>{if(window.WHOpenRep)WHOpenRep('yr2',yY+'-01');}})),
      h('div',{class:'lfStats'},stat(s('m_hours'),hmm(Y.tot.hours),'c1',Y.tot.days+' '+s('m_days')),stat(s('m_ot'),hmm(Y.tot.ot),'c2'),stat(s('m_in'),money(Y.tot.in),'c3'),stat(s('m_out'),money(Y.tot.out),'c4'),stat(s('m_net'),money(Y.tot.net),Y.tot.net<0?'bad':'okc')),
      Y.rows.length?h('div',{class:'wrap',style:'margin-top:10px'},h('table',{class:'lfT'},
        h('thead',{},h('tr',{},[s('yMonth'),s('m_hours'),s('m_ot'),s('m_sal'),s('m_in'),s('m_out'),s('m_net'),s('yLv')].map(x=>h('th',{textContent:x})))),
        h('tbody',{},Y.rows.map(r=>h('tr',{},h('td',{textContent:mShort(r.mk)}),h('td',{class:'n',textContent:hmm(r.hours)}),h('td',{class:'n ot',textContent:hmm(r.ot)}),h('td',{class:'n',textContent:money(r.sal)}),h('td',{class:'n',textContent:money(r.in)}),h('td',{class:'n',textContent:money(r.out)}),h('td',{class:'n'+(r.net<0?' bad':''),textContent:money(r.net)}),h('td',{class:'n',textContent:r.lv+(r.sick?' + '+r.sick+'🤒':'')})))),
        h('tfoot',{},h('tr',{},h('td',{textContent:s('yTot')}),h('td',{class:'n',textContent:hmm(Y.tot.hours)}),h('td',{class:'n',textContent:hmm(Y.tot.ot)}),h('td',{class:'n',textContent:money(Y.tot.sal)}),h('td',{class:'n',textContent:money(Y.tot.in)}),h('td',{class:'n',textContent:money(Y.tot.out)}),h('td',{class:'n',textContent:money(Y.tot.net)}),h('td',{class:'n',textContent:Y.tot.lv+(Y.tot.sick?' + '+Y.tot.sick+'🤒':'')}))))):h('div',{class:'mut',textContent:s('lNone')}));
  }
  function yrReport(mk){
    const K=window.WHRepKit;if(!K)return '';const y=+(mk||String(yY)).slice(0,4),Y=yrData(y);
    const tr=Y.rows.map(r=>'<tr><td>'+K.E(mShort(r.mk))+'</td><td class="n">'+K.B(hmm(r.hours))+'</td><td class="n">'+r.days+'</td><td class="n o">'+K.B(hmm(r.ot))+'</td><td class="n">'+K.B(money(r.sal))+'</td><td class="n">'+K.B(money(r.in))+'</td><td class="n">'+K.B(money(r.out))+'</td><td class="n">'+K.B(money(r.fam))+'</td><td class="n">'+K.B(money(r.net))+'</td><td class="n">'+r.lv+' / '+r.sick+'</td></tr>').join('');
    const T2=Y.tot;
    const body='<div class="rp2">'+K.head(s('yT'),t('title'),String(y))+'<div class="ks">'+K.kk(s('m_hours'),hmm(T2.hours))+K.kk(s('m_ot'),hmm(T2.ot),'o')+K.kk(s('m_sal'),money(T2.sal))+K.kk(s('m_in'),money(T2.in))+K.kk(s('m_out'),money(T2.out))+K.kk(s('m_fam'),money(T2.fam))+K.kk(s('m_net'),money(T2.net))+K.kk(s('yLv'),T2.lv+' / '+T2.sick)+'</div>'
      +'<h3>'+K.E(s('yRepS'))+'</h3><table><thead><tr><th>'+[s('yMonth'),s('m_hours'),s('m_days'),s('m_ot'),s('m_sal'),s('m_in'),s('m_out'),s('m_fam'),s('m_net'),s('yLv')+' / '+s('lSickC')].map(K.E).join('</th><th>')+'</th></tr></thead><tbody>'+(tr||'<tr><td colspan="10">—</td></tr>')+'</tbody>'
      +'<tfoot><tr><td>'+K.E(s('yTot'))+'</td><td class="n">'+K.B(hmm(T2.hours))+'</td><td class="n">'+T2.days+'</td><td class="n">'+K.B(hmm(T2.ot))+'</td><td class="n">'+K.B(money(T2.sal))+'</td><td class="n">'+K.B(money(T2.in))+'</td><td class="n">'+K.B(money(T2.out))+'</td><td class="n">'+K.B(money(T2.fam))+'</td><td class="n">'+K.B(money(T2.net))+'</td><td class="n">'+T2.lv+' / '+T2.sick+'</td></tr></tfoot></table></div>';
    return K.doc(s('yT')+' '+y,body);
  }

  /* ================= notifications ================= */
  const NFD={on:1,sh:1,shM:60,ob:1,ph:1,phD:5,phH:20,wk:1,bud:1,wid:0};
  const nfP=()=>Object.assign({},NFD,P.nf||{});
  const setNf=(k,v)=>{P.nf=Object.assign({},nfP(),{[k]:v});saveSettings();renderNf();nfTick();};
  let fired={};try{fired=JSON.parse(localStorage.getItem('whnf')||'{}')||{};}catch(e){}
  const canN=()=>('Notification' in window);
  async function notify(key,title,body,opt){
    if(key&&fired[key])return false;
    if(!canN()||Notification.permission!=='granted')return false;
    if(key){fired[key]=Date.now();const cut=Date.now()-45*864e5;Object.keys(fired).forEach(k=>{if(fired[k]<cut)delete fired[k];});try{localStorage.setItem('whnf',JSON.stringify(fired));}catch(e){}}
    const o=Object.assign({body:body,icon:'icon-192.png',badge:'icon-192.png',tag:key||('m'+Date.now()),data:{go:(opt&&opt.go)||''},lang:lang==='ar'?'ar':'en',dir:lang==='ar'?'rtl':'ltr'},opt||{});delete o.go;
    try{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r&&r.showNotification){await r.showNotification(title,o);return true;}}catch(e){}
    try{const n=new Notification(title,o);n.onclick=()=>{window.focus();if(o.data.go)go(o.data.go);n.close();};return true;}catch(e){return false;}
  }
  const minOfDay=d=>{const x=new Date(d+'T00:00:00');return x.getTime();};
  let lastWid=0;
  function nfTick(){
    try{
      const N=nfP();if(!N.on||!canN()||Notification.permission!=='granted')return;
      const now=Date.now(),td=today(),hr=new Date().getHours(),dw=new Date().getDay();
      if(N.sh){[addD(td,-1),td,addD(td,1)].forEach(d=>{const p=planOf(d);if(!p||p.off||!p.p||!p.p.length)return;
        p.p.forEach((q,j)=>{const st=minOfDay(d)+q.i*60000,at=st-N.shM*60000;if(now>=at&&now<st){const mins=Math.max(1,Math.round((st-now)/60000));
          notify('sh-'+d+'-'+j,s('ntShT',{n:mins}),s('ntShB',{a:hm(q.i%1440),b:hm(q.o%1440)}),{go:'spa'});}});});}
      if(N.ob&&hr>=9){const ahead=Math.max(1,P.expRem==null?2:+P.expRem||1),lim=addD(td,ahead);
        [td.slice(0,7),addM(td.slice(0,7),1)].forEach(m=>expItems(m).forEach(x=>{if(x.pd||x.due>lim||x.due<addD(td,-3))return;notify('ob-'+x.id+'-'+x.due,s('ntObT'),raw(()=>s('ntObB',{t:x.e.title,a:money(x.e.amt),d:x.due})),{go:'mon'});}));
        mlist('db').forEach(i=>{const d=mny[i],rem=d.amt-dpOf(i);if(rem>0.0005&&d.due&&d.due<=lim&&d.due>=addD(td,-3))notify('db-'+i+'-'+d.due,s('ntDbT'),raw(()=>(d.who||'')+': '+money(rem)+' — '+d.due),{go:'acc'});});}
      if(N.ph&&dw===+N.phD&&hr>=+N.phH)notify('ph-'+td,s('ntPhT'),s('ntPhB'),{go:'sps'});
      if(N.wk&&dw===5&&hr>=21){const W=wkData(0);notify('wk-'+td,s('ntWkT'),wkText(W),{go:'wky'});}
      if(N.bud){budWarn(td.slice(0,7)).forEach(w=>{notify('bud-'+td.slice(0,7)+'-'+w.c+'-'+(w.over?'o':'n'),s('ntBudT'),s('ntBudB',{c:mcL(w.c),p:w.p}),{go:'bud'});});}
      if(N.bud){const W=wbOf();if(W.st==='wrn'||W.st==='bad')notify('wb-'+W.a+'-'+W.st,s('ntWb'),raw(()=>W.st==='bad'?s('wbO',{a:money(-W.left)}):s('hWb',{p:W.p,a:money(W.left)})),{go:'bud'});}
      if(N.ob&&hr>=9&&window.WHPlanD&&WHPlanD.freeMsg){const F=raw(()=>WHPlanD.freeMsg());if(F)notify('fr-'+td.slice(0,7),s('ntFr'),F,{go:'plan'});}
      if(N.wid&&now-lastWid>10*60000){lastWid=now;widNote();}
    }catch(e){console.error(e);}
  }
  function widNote(){
    const p=planOf(today()),c=coOf(thisM());
    const sh=!p?s('ntNoP'):(p.off?s('ntOff'):(p.p||[]).map(q=>hm(q.i%1440)+'→'+hm(q.o%1440)).join(' + '));
    let sal='';try{if(hasPay())sal=raw(()=>money(forecast().salExp));}catch(e){}
    notify(null,s('ntWidT',{s:sh}),s('ntWidB',{o:hmm(c?c.paidMin:0),sal:sal}),{tag:'wid',silent:true,renotify:false,requireInteraction:true,go:'dash'});
  }
  function icsAll(){
    const N=nfP(),td=today(),ev=[],z=n=>String(n).padStart(2,'0');
    const dt=(d,m)=>{const x=new Date(d+'T00:00:00');x.setMinutes(x.getMinutes()+m);return x.getFullYear()+z(x.getMonth()+1)+z(x.getDate())+'T'+z(x.getHours())+z(x.getMinutes())+'00';};
    const e2=v=>String(v).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
    const add=(uid,st,en,title,alarm,allDay,rr)=>{ev.push('BEGIN:VEVENT','UID:'+uid+'@mohamed-system','DTSTAMP:'+dt(td,0),allDay?'DTSTART;VALUE=DATE:'+st:'DTSTART:'+st,allDay?'DTEND;VALUE=DATE:'+en:'DTEND:'+en,'SUMMARY:'+e2(title));if(rr)ev.push(rr);ev.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e2(title),'TRIGGER:-PT'+alarm+'M','END:VALARM','END:VEVENT');};
    for(let k=0;k<30;k++){const d=addD(td,k),p=planOf(d);if(!p||p.off||!p.p)continue;p.p.forEach((q,j)=>add('sh2-'+d+'-'+j,dt(d,q.i),dt(d,q.o),'🕘 '+hm(q.i%1440)+' → '+hm(q.o%1440),N.shM||60,false));}
    const cm=td.slice(0,7);[cm,addM(cm,1)].forEach(m=>expItems(m).forEach(x=>{if(x.pd||x.due<td)return;add('ex2-'+x.id+'-'+m,x.due.replace(/-/g,''),addD(x.due,1).replace(/-/g,''),'💳 '+x.e.title+' '+raw(()=>money(x.e.amt)),24*60-9*60,true);}));
    mlist('db').forEach(i=>{const d=mny[i],rem=d.amt-dpOf(i);if(rem>0.0005&&d.due&&d.due>=td)add('db2-'+i,d.due.replace(/-/g,''),addD(d.due,1).replace(/-/g,''),'🤝 '+(d.who||'')+' '+raw(()=>money(rem)),24*60-9*60,true);});
    if(N.ph){let d=td;for(let k=0;k<7;k++){if(new Date(d+'T12:00:00').getDay()===+N.phD)break;d=addD(d,1);}const B=['SU','MO','TU','WE','TH','FR','SA'][+N.phD];add('ph2',dt(d,(+N.phH)*60),dt(d,(+N.phH)*60+15),'📷 '+s('ntPhT'),0,false,'RRULE:FREQ=WEEKLY;BYDAY='+B);}
    const n=ev.filter(x=>x==='BEGIN:VEVENT').length;
    return {n:n,txt:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mohamed System//AR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-TIMEZONE:Asia/Muscat'].concat(ev,['END:VCALENDAR']).join('\r\n')};
  }
  function renderNf(){
    const b=$('#lfNf');if(!b)return;const N=nfP(),perm=canN()?Notification.permission:'none';
    const ck=(k,l,extra)=>h('div',{class:'srow'},h('label',{class:'lfCk'},h('input',{type:'checkbox',checked:!!N[k],onchange:e=>setNf(k,e.target.checked?1:0)}),h('span',{textContent:l})),extra||'');
    const sel=(k,opts)=>{const x=h('select',{onchange:e=>setNf(k,+e.target.value)},opts.map(o=>h('option',{value:String(o[0]),textContent:o[1]})));x.value=String(N[k]);return x;};
    const dayN=i=>new Date(2026,11,6+i).toLocaleDateString(t('loc2'),{weekday:'long'});
    const msg=h('div',{class:'lfMsg ok'});
    b.replaceChildren(h('h3',{textContent:s('nT')}),h('div',{class:'sub',style:'margin-bottom:10px',textContent:s('nSub')}),
      perm==='granted'?h('div',{class:'okc',style:'font-weight:700;margin-bottom:8px',textContent:s('nOn')}):
        (perm==='denied'?h('div',{class:'bad',style:'margin-bottom:8px',textContent:s('nDenied')}):(perm==='none'?h('div',{class:'mut',textContent:s('nNo')}):h('button',{class:'pri',type:'button',style:'margin-bottom:8px',textContent:s('nPerm'),onclick:async()=>{try{await Notification.requestPermission();}catch(e){}renderNf();nfTick();}}))),
      ck('sh',s('nSh'),sel('shM',[[30,s('nShM',{n:30})],[60,s('nShM',{n:60})],[90,s('nShM',{n:90})],[120,s('nShM',{n:120})]])),
      ck('ob',s('nOb')),
      ck('ph',s('nPh'),h('span',{class:'row',style:'gap:6px'},sel('phD',[0,1,2,3,4,5,6].map(i=>[i,dayN(i)])),sel('phH',[8,10,12,14,16,18,20,21,22].map(x=>[x,pad(x)+':00'])))),
      ck('wk',s('nWk')),ck('bud',s('nBudN')),ck('wid',s('nWid')),
      h('div',{class:'row',style:'margin-top:10px'},
        perm==='granted'?h('button',{type:'button',textContent:s('nTest'),onclick:()=>notify(null,s('nTestT'),t('title'),{go:'set'})}):'',
        h('button',{type:'button',textContent:s('nIcs'),onclick:()=>{const r=icsAll();saveFile('mohamed-system-reminders-'+today()+'.ics',r.txt);msg.textContent=s('nIcsN',{n:r.n});}})),
      h('div',{class:'sub',style:'margin-top:4px',textContent:s('nIcsS')}),msg,
      h('h3',{style:'margin-top:20px',textContent:s('wdT')}),h('div',{class:'sub',textContent:s('wdS')}));
  }

  /* ================= font + size (per device) ================= */
  const FF=['plex','cairo','tajawal','kufi'],FZ=[['0.92','fz1'],['1','fz2'],['1.1','fz3'],['1.22','fz4']];
  const lsG=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}},lsS=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
  function applyFont(){const r=document.documentElement;r.setAttribute('data-ff',lsG('whff','plex'));r.style.setProperty('--fz',lsG('whfz','1'));r.setAttribute('data-tn',lsG('whtn','1'));
    try{if(window.WHNavPlace)WHNavPlace();}catch(e){}}
  function renderFz(){
    const b=$('#lfFz');if(!b)return;const ff=lsG('whff','plex'),fz=lsG('whfz','1'),tn=lsG('whtn','1')==='1';
    const set=(k,v)=>{lsS(k,v);applyFont();renderFz();setTimeout(()=>{try{renderNav();}catch(e){}},50);};
    b.replaceChildren(h('h3',{textContent:s('fzT')}),
      h('div',{class:'srow'},h('span',{textContent:s('ffL')}),h('div',{class:'lfFfG'},FF.map(k=>h('button',{type:'button',class:'lfFf ff-'+k+(ff===k?' sel':''),onclick:()=>set('whff',k)},h('b',{textContent:'أبجد Aa 123'}),h('small',{textContent:s('ff_'+k)}))))),
      h('div',{class:'srow'},h('span',{textContent:s('fzL')}),h('div',{class:'row'},FZ.map(x=>h('button',{type:'button',class:fz===x[0]?'sel':'',textContent:s(x[1]),onclick:()=>set('whfz',x[0])})))),
      h('div',{class:'srow'},h('label',{class:'lfCk'},h('input',{type:'checkbox',checked:tn,onchange:e=>set('whtn',e.target.checked?'1':'0')}),h('span',{textContent:s('tnL')}))),
      h('div',{class:'lfPrev',textContent:s('fzPrev')}),h('div',{class:'sub',textContent:s('fzNote')}));
  }

  /* ================= home extras ================= */
  function renderHomeX(){
    const c=$('#homeCard');if(!c||c.hidden&&sec!=='dash')return;
    let x=$('#lfHome');if(!x){x=h('div',{id:'lfHome'});}
    if(x.parentNode!==c)c.append(x);
    const it=[],mk=thisM();
    try{const W=wbOf();if(W.st==='wrn'||W.st==='bad')it.push(h('button',{type:'button',id:'lfWbH',class:'lfHi '+W.st,textContent:W.st==='bad'?s('hWbO',{a:money(-W.left)}):s('hWb',{p:W.p,a:money(W.left)}),onclick:()=>{go('bud');const e=$('#lfWb');if(e)e.scrollIntoView({block:'center'});}}));}catch(e){}
    try{budWarn(mk).forEach(w=>it.push(h('button',{type:'button',class:'lfHi '+(w.over?'bad':'wrn'),textContent:w.over?s('hBudO',{c:mcL(w.c)}):s('hBud',{c:mcL(w.c),p:w.p}),onclick:()=>{budM=mk;go('bud');}})));}catch(e){}
    if(new Date().getDay()===5)it.push(h('button',{type:'button',class:'lfHi',textContent:s('hWk'),onclick:()=>{wkO=0;go('wky');}}));
    try{const C=lvCount(new Date().getFullYear()),lf=sickQ()-sickUsed(new Date().getFullYear());if(C.sick>0)it.push(h('button',{type:'button',class:'lfHi'+(lf<=1?' wrn':''),textContent:s('hSick',{n:Math.max(0,lf)}),onclick:()=>go('lvb')}));}catch(e){}
    x.hidden=!it.length;x.replaceChildren(...it);
  }

  /* ================= mount: sections, menus, settings boxes, quick add, reports ================= */
  const MINE=[
    {id:'cal2',k:'nCal2',card:'lfCal',r:renderCal2,g:'work',after:'rost'},
    {id:'lvb',k:'nLvb',card:'lfLv',r:renderLv,g:'work',after:'cal2'},
    {id:'bud',k:'nBud',card:'lfBud',r:renderBud,g:'me',after:'mon'},
    {id:'fam',k:'nFam',card:'lfFam',r:renderFam,g:'me',after:'bud'},
    {id:'ana',k:'nAna',card:'lfAna',r:renderAna,g:'rep',after:'reps'},
    {id:'wky',k:'nWky',card:'lfWk',r:renderWk,g:'rep',after:'ana'}];
  function mount(){
    ['ar','en'].forEach(l=>MINE.forEach(m=>{T[l][m.k]=L[l][m.k];}));
    const cont=$('#content');
    MINE.forEach(m=>{
      if(!document.getElementById(m.card)){const c=h('div',{class:'card lfCard',id:m.card,hidden:true});cont.append(c);}
      if(!SECTIONS.some(x=>x.id===m.id))SECTIONS.push({id:m.id,icon:'',k:m.k,cards:[m.card]});
      const g=GROUPS.find(x=>x.id===m.g);if(!g)return;
      [g.items,g.tabs].forEach(a=>{if(!a||a.indexOf(m.id)>=0)return;const i=a.indexOf(m.after);if(i>=0)a.splice(i+1,0,m.id);else a.push(m.id);});
    });
    window.WHPageRep=Object.assign(window.WHPageRep||{},{lvb:'lv2',fam:'fam2',wky:'yr2',ana:'sp',cal2:'att',bud:'mon'});
    window.WHRepX=(window.WHRepX||[]).filter(r=>['yr2','lv2','fam2'].indexOf(r[0])<0).concat([
      ['yr2','📈',()=>s('yT'),()=>s('yRepS'),mk=>yrReport(mk),mk=>'yearly-report-'+String(mk||yY).slice(0,4)+'.html'],
      ['lv2','🌴',()=>s('lRep'),()=>s('lRepS'),mk=>{if(mk)lvY=+String(mk).slice(0,4);return lvReport();},mk=>'leave-report-'+lvY+'.html'],
      ['fam2','💌',()=>s('fRep'),()=>s('fRepS'),mk=>{if(mk)famY=+String(mk).slice(0,4);return famReport();},mk=>'family-transfers-'+famY+'.html']]);
    window.WHQuickX=[
      ['📷',()=>s('qRc'),()=>{go('bud');setTimeout(()=>{const i=document.querySelector('#lfRc input[type=file]');if(i)i.click();},120);}],
      ['🌴',()=>s('qLv'),()=>openDay(today(),'yearly')]];
    // settings: notifications in General, font in Appearance
    const gen=document.querySelector('.spane[data-p="gen"]'),look=document.querySelector('.spane[data-p="look"]');
    if(gen&&!$('#lfNf')){const b=h('div',{id:'lfNf',class:'sgrp',style:'margin-top:22px'});const ab=$('#abBox');if(ab)ab.before(b);else gen.append(b);}
    if(look&&!$('#lfFz')){look.append(h('div',{id:'lfFz',class:'sgrp',style:'margin-top:22px'}));}
  }
  const R={};MINE.forEach(m=>{R[m.id]=safe(m.r);});
  function renderMine(){if(R[sec])R[sec]();}
  const ra=renderAll;renderAll=function(){ra.apply(this,arguments);renderMine();safe(renderHomeX)();safe(renderNf)();safe(renderFz)();};
  const rn=renderNav;let lastS='';renderNav=function(){rn.apply(this,arguments);if(sec!==lastS){lastS=sec;renderMine();if(sec==='dash')safe(renderHomeX)();}};
  const al=applyLang;applyLang=function(){al.apply(this,arguments);try{['ar','en'].forEach(l=>MINE.forEach(m=>{T[l][m.k]=L[l][m.k];}));renderMine();renderNf();renderFz();renderHomeX();}catch(e){}};
  // backups carry the life doc too
  const bk0=bkData;bkData=function(){const o=JSON.parse(bk0.apply(this,arguments));o.docs=o.docs||{};o.docs.life=LF;return JSON.stringify(o);};
  const dr0=window.WHDocsRestore;window.WHDocsRestore=async function(d){if(dr0)await dr0.apply(this,arguments);try{if(d&&d.life&&typeof d.life==='object'){LF=lfNorm(d.life);await lfSave();renderAll();}}catch(e){}};

  safe(applyFont)();safe(mount)();
  // shortcuts from the app icon: #go=<page>
  function hashGo(delay){try{const m=location.hash.match(/^#go=(\w+)(?:&q=(\w+))?/);if(!m)return;history.replaceState(null,'',location.pathname+location.search);
    setTimeout(()=>{try{if(!SECTIONS.some(x=>x.id===m[1]))return;go(m[1]);if(m[2]==='rc'){const i=document.querySelector('#lfRc input[type=file]');if(i)i.click();}}catch(e){}},delay);}catch(e){}}
  hashGo(900);window.addEventListener('hashchange',()=>hashGo(50));
  const tick=()=>lfLoad().then(ch=>{if(ch){try{renderAll();}catch(e){}}});
  tick();setInterval(tick,15000);window.WHTicks=(window.WHTicks||[]).concat(tick);
  setTimeout(nfTick,4000);setInterval(nfTick,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(nfTick,800);});
  window.WHLife={get:()=>LF,famAdd:famAdd,famDel:famDel,famNew:famNew,forecast:forecast,wk:wkData,yr:yrData,lv:lvCount,ics:icsAll,parse:rcParse,notify:notify,budWarn:budWarn,wb:wbOf,wbMsg:()=>{const W=wbOf();return !W.st?null:{c:W.st,x:W.st==='bad'?s('hWbO',{a:money(-W.left)}):s('hWb',{p:W.p,a:money(W.left)})};}};
})();
