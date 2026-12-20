/* Mohamed System: Settings in tabs + Data center (export / import with a verification report).
   Loaded after the main script and ui.js. It replaces renderSetExtra, renderThemeBox, renderBk,
   renderRst, bkData and cleanBk. */
(function(){
  const VER='2026.12.20 (v16.1)';
  const $$=q=>Array.from(document.querySelectorAll(q));
  const L={
    ar:{
      tGen:'عام',tPay:'الراتب والقواعد',tLook:'المظهر',tSec:'الأمان',tAcc:'الحساب والمزامنة',tData:'البيانات',
      gHead:'التفضيلات الأساسية',aboutT:'عن التطبيق',aboutLink:'رابط التطبيق',ver:'النسخة',
      inst:'📱 أندرويد: التطبيق المثبّت بيتحدّث لوحده من نفس الموقع. أو افتح الرابط في Chrome ← ⋮ ← Install app.\n💻 اللابتوب: Chrome ← ⋮ ← Cast, save and share ← Install page as app.\n☁ سجّل دخول بنفس الإيميل في كل جهاز وبياناتك بتتزامن لوحدها.',
      gSal:'الراتب والأوفر تايم',gRest:'الراحة والتنبيهات',gGoal:'الأهداف والتقريب',
      sumL:'ملخص القواعد الحالية',perMonth:'في الشهر',
      lkApp:'المظهر والألوان',
      dOver:'نظرة سريعة على بياناتك',dDays:'أيام مسجلة',dExtra:'أوفر تايم إضافي',dLeaves:'إجازات',dExp:'مصروفات',dTasks:'مهام',dMny:'حركات مالية',
      lastBk:'آخر نسخة احتياطية',never:'لسه محصلش',daysAgo:'من {n} يوم',today:'النهارده',stale:'عدّى أكتر من 30 يوم. الأفضل تنزّل نسخة جديدة.',
      lastSync:'آخر مزامنة',
      expH:'التصدير (نزّل بياناتك)',expSub:'احتفظ بنسخة على جهازك. الملفات بتتنزل في فولدر التنزيلات.',
      e1T:'نسخة احتياطية كاملة',e1D:'كل بياناتك في ملف واحد، تقدر ترجعها في أي وقت. ده الأهم.',e1B:'تنزيل النسخة الكاملة',recT:'موصى بها',
      e2T:'نسخة مشفرة بكلمة سر',e2D:'نفس النسخة الكاملة لكن محمية بكلمة سر. لازم تفتكر الكلمة، من غيرها الملف مينفتحش.',e2B:'تنزيل نسخة مشفرة',
      e3T:'ملف إكسل كامل',e3D:'كل الجداول في ملف إكسل للقراءة والطباعة (مش للاسترجاع).',e3B:'تنزيل ملف إكسل',
      e4T:'جدول الأيام (CSV)',e4D:'كل الأيام والفترات والأوفر تايم في جدول بسيط.',e4B:'تنزيل CSV',
      pwPh:'كلمة سر النسخة (8 حروف أو أكتر)',pwNeed:'اكتب كلمة السر الأول',pwShort:'كلمة السر لازم تكون 8 حروف على الأقل',
      exOk:'تم تجهيز الملف',exCheck:'فحص الملف بعد التصدير',exGood:'سليم: كل العناصر موجودة فيه',exBad:'في اختلاف في عدد العناصر، جرّب تاني',exEnc:'جرّبنا نفك التشفير بنفس الكلمة وتمام ✓',exFail:'حصلت مشكلة أثناء التصدير',
      xlN:'ورقة',noData:'مفيش بيانات لتصديرها',
      impH:'الاستيراد (رجّع بياناتك من ملف)',impSub:'اختار ملف نسخة احتياطية من النظام ده. هنفحصه الأول ونوريك إيه اللي هيتضاف قبل ما نحفظ أي حاجة.',
      drop:'اسحب الملف هنا أو اضغط للاختيار',dropSub:'ملفات .json فقط (نسخة عادية أو مشفرة)',
      reading:'بنقرأ الملف…',
      encFile:'الملف ده مشفر. اكتب كلمة السر بتاعته.',decB:'فك التشفير',wrongPw:'كلمة السر غلط أو الملف تالف',
      bErr:'الملف ده مش نسخة صحيحة من النظام',bBig:'الملف كبير أوي (أكتر من 30 ميجا)',bEmpty:'الملف سليم لكن مفيهوش بيانات يتستورد',
      pvT:'نتيجة فحص الملف',pvFile:'الملف',pvSize:'الحجم',pvVer:'إصدار الملف',pvExp:'تاريخ التصدير',pvOld:'مش مسجل (ملف قديم)',pvRange:'الأيام من',pvTo:'إلى',
      cItem:'البند',cIn:'في الملف',cNew:'جديد',cUp:'تحديث',cEq:'مطابق',
      c_days:'الأيام',c_extras:'أوفر تايم إضافي',c_leaves:'الإجازات',c_adjs:'مكافآت وخصومات',c_pays:'كشوف المرتب',c_exps:'المصروفات',c_cinv:'فواتير العهدة',c_cfund:'تحويلات العهدة',c_mny:'الحسابات والحركات',c_tasks:'المهام',c_tpl:'قوالب الشيفت',
      bad:'غير صالح',settingsIn:'الإعدادات (الراتب والقواعد) هتتطبق من الملف',
      pvGood:'الملف سليم وجاهز. هيتضاف {n} عنصر جديد ويتحدّث {u}، و{e} مطابق هيتخطى.',
      pvWarn:'في {n} عنصر في الملف غير صالح وهيتخطى. الباقي سليم.',
      merge:'الاستيراد بيدمج الملف مع بياناتك الحالية: اللي مش موجود بيتضاف واللي ليه نفس التاريخ أو الرقم بيتحدّث بقيمة الملف. مفيش حاجة بتتمسح.',
      preBk:'نزّل نسخة من بياناتك الحالية قبل الاستيراد (موصى به)',
      doImp:'تأكيد الاستيراد',cancel:'إلغاء',
      working:'بنحفظ البيانات…',
      resT:'تقرير الاستيراد',resOk:'تم الاستيراد والتحقق: كل البيانات اتحفظت ✓',resBad:'الاستيراد خلص لكن في عناصر مش متحققة. راجع الجدول.',
      rSaved:'اتحفظ',rVer:'اتأكدنا منه',rTot:'الإجمالي',rSkip:'اتخطى',
      rStore:'التخزين على الجهاز',rStoreOk:'كل العناصر موجودة في التخزين ✓',
      rCloud:'المزامنة مع حسابك',rCloudOk:'كل التغييرات اتبعتت لحسابك ✓ (هتظهر على باقي الأجهزة)',rCloudWait:'لسه {n} تغيير بيتبعت للحساب، سيب الصفحة مفتوحة شوية…',rCloudOff:'غير متصل. هتتبعت أول ما النت يرجع.',rCloudLocal:'محفوظ على الجهاز ده فقط',
      rSet:'الإعدادات',rSetOk:'اتطبقت ✓',
      rNext:'افتح الأقسام (الأيام، الراتب، المصروفات) وراجع إن الأرقام صح. لو لقيت حاجة ناقصة ارجع للملف وجرّب تاني.',
      newImp:'استيراد ملف تاني',dlRep:'تنزيل التقرير (TXT)',done:'تم',
      rstH:'مسح البيانات القديمة (منطقة خطر)',rstAuto:'هننزّل نسخة احتياطية تلقائيًا قبل المسح.',
      imported:'اتستورد'
    },
    en:{
      tGen:'General',tPay:'Pay & rules',tLook:'Appearance',tSec:'Security',tAcc:'Account & sync',tData:'Data',
      gHead:'Basic preferences',aboutT:'About the app',aboutLink:'App link',ver:'Version',
      inst:'📱 Android: the installed app updates itself from the same site. Or open the link in Chrome → ⋮ → Install app.\n💻 Laptop: Chrome → ⋮ → Cast, save and share → Install page as app.\n☁ Log in with the same email on every device and your data syncs by itself.',
      gSal:'Salary & overtime',gRest:'Rest days & alerts',gGoal:'Goals & rounding',
      sumL:'Current rules',perMonth:'per month',
      lkApp:'Look & colors',
      dOver:'Your data at a glance',dDays:'Days logged',dExtra:'Extra overtime',dLeaves:'Leaves',dExp:'Expenses',dTasks:'Tasks',dMny:'Money entries',
      lastBk:'Last backup',never:'Never',daysAgo:'{n} days ago',today:'Today',stale:'More than 30 days ago. Better download a fresh one.',
      lastSync:'Last sync',
      expH:'Export (download your data)',expSub:'Keep a copy on your device. Files go to your Downloads folder.',
      e1T:'Full backup',e1D:'All your data in one file that you can restore any time. This is the important one.',e1B:'Download full backup',recT:'Recommended',
      e2T:'Password-protected backup',e2D:'The same full backup, locked with a password. Without the password the file cannot be opened.',e2B:'Download encrypted backup',
      e3T:'Full Excel file',e3D:'Every table in an Excel file for reading and printing (not for restoring).',e3B:'Download Excel',
      e4T:'Days table (CSV)',e4D:'All days, periods and overtime in a simple table.',e4B:'Download CSV',
      pwPh:'Backup password (8+ characters)',pwNeed:'Type the password first',pwShort:'Password must be at least 8 characters',
      exOk:'File ready',exCheck:'File check after export',exGood:'OK: every item is inside the file',exBad:'The item counts differ, try again',exEnc:'We decrypted it with the same password and it works ✓',exFail:'Something went wrong while exporting',
      xlN:'sheets',noData:'No data to export',
      impH:'Import (restore your data from a file)',impSub:'Choose a backup file from this system. We check it first and show what will be added before anything is saved.',
      drop:'Drop the file here or tap to choose',dropSub:'.json files only (plain or encrypted)',
      reading:'Reading the file…',
      encFile:'This file is encrypted. Type its password.',decB:'Decrypt',wrongPw:'Wrong password or damaged file',
      bErr:'This is not a valid backup from this system',bBig:'The file is too large (over 30 MB)',bEmpty:'The file is valid but has no data to import',
      pvT:'File check result',pvFile:'File',pvSize:'Size',pvVer:'File version',pvExp:'Exported on',pvOld:'Not recorded (older file)',pvRange:'Days from',pvTo:'to',
      cItem:'Item',cIn:'In file',cNew:'New',cUp:'Update',cEq:'Same',
      c_days:'Days',c_extras:'Extra overtime',c_leaves:'Leaves',c_adjs:'Bonuses & deductions',c_pays:'Pay slips',c_exps:'Expenses',c_cinv:'Petty cash invoices',c_cfund:'Petty cash top-ups',c_mny:'Accounts & money entries',c_tasks:'Tasks',c_tpl:'Shift templates',
      bad:'invalid',settingsIn:'Settings (salary and rules) will be applied from the file',
      pvGood:'The file is valid and ready. {n} new items will be added, {u} updated, and {e} identical ones skipped.',
      pvWarn:'{n} item(s) in the file are invalid and will be skipped. The rest is fine.',
      merge:'Import merges the file with your current data: missing items are added and items with the same date or number are updated with the file value. Nothing is deleted.',
      preBk:'Download a copy of my current data before importing (recommended)',
      doImp:'Confirm import',cancel:'Cancel',
      working:'Saving your data…',
      resT:'Import report',resOk:'Imported and verified: all data was saved ✓',resBad:'Import finished but some items could not be verified. Check the table.',
      rSaved:'Saved',rVer:'Verified',rTot:'Total',rSkip:'Skipped',
      rStore:'Storage on this device',rStoreOk:'Every item is in storage ✓',
      rCloud:'Sync with your account',rCloudOk:'All changes were sent to your account ✓ (they will appear on your other devices)',rCloudWait:'{n} change(s) still uploading, keep the page open for a moment…',rCloudOff:'Offline. They will upload when the internet is back.',rCloudLocal:'Saved on this device only',
      rSet:'Settings',rSetOk:'Applied ✓',
      rNext:'Open the sections (days, salary, expenses) and check that the numbers look right. If something is missing, go back to the file and try again.',
      newImp:'Import another file',dlRep:'Download report (TXT)',done:'Done',
      rstH:'Delete old data (danger zone)',rstAuto:'We download a backup automatically before deleting.',
      imported:'Imported'
    }
  };
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k];if(x==null)x=L.ar[k];if(x==null)return k;if(v)Object.keys(v).forEach(n=>{x=x.replace('{'+n+'}',v[n]);});return x;};
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const kb=n=>'\u2066'+(n<1024?n+' B':(n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB'))+'\u2069';
  const cnt=o=>o?(Array.isArray(o)?o.length:Object.keys(o).length):0;

  /* ---- what the backup contains ---- */
  const CATS=[
    {k:'days',get:()=>days,id:k=>'d-'+k},{k:'extras',get:()=>extras,id:k=>k},{k:'leaves',get:()=>leaves,id:k=>'v-'+k},
    {k:'adjs',get:()=>adjs,id:k=>k},{k:'pays',get:()=>pays,id:k=>'p-'+k},{k:'exps',get:()=>exps,id:k=>k},
    {k:'cinv',get:()=>cinv,id:k=>k},{k:'cfund',get:()=>cfund,id:k=>k},{k:'mny',get:()=>mny,id:k=>k},{k:'tasks',get:()=>tasks,id:k=>k}
  ];
  function same(a,b){
    if(a===b)return true;
    if(a&&typeof a==='object'&&!Array.isArray(a)){if(!b||typeof b!=='object')return false;return Object.keys(a).every(k=>same(a[k],b[k]));}
    return JSON.stringify(a)===JSON.stringify(b);
  }
  const cb0=cleanBk;
  cleanBk=function(o){
    const c=cb0(o);c.tasks={};
    Object.keys(o.tasks||{}).forEach(id=>{const x=o.tasks[id];if(/^t-[0-9a-z]+$/.test(id)&&x&&typeof x.title==='string'&&x.title){const y=Object.assign({},x);delete y.kind;y.title=y.title.slice(0,120);c.tasks[id]=y;}});
    return c;
  };
  bkData=function(){return JSON.stringify({app:'wh',v:3,exported:new Date().toISOString(),days:days,notes:notes,extras:extras,leaves:leaves,adjs:adjs,pays:pays,tpl:tpl,exps:exps,cinv:cinv,cfund:cfund,mny:mny,tasks:tasks,S:{std:std,ws:ws,P:P}});};

  /* ---------- tabs ---------- */
  const TABS=['gen','pay','look','sec','acc','data'],TK={gen:'tGen',pay:'tPay',look:'tLook',sec:'tSec',acc:'tAcc',data:'tData'};
  let tab='gen';try{tab=sessionStorage.getItem('whstab')||'gen';}catch(e){}if(TABS.indexOf(tab)<0)tab='gen';
  let tabsEl=null,pillEl=null;
  function mount(){
    const card=$('#setCard');if(!card||card.dataset.m)return;card.dataset.m='1';
    const std=$('#std').closest('.row'),wsr=$('#ws').closest('.row'),lg=$('#lAr').closest('.row');
    [std,wsr,lg].forEach(r=>{r.classList.add('srow');r.removeAttribute('style');});
    const mk=(id,...kids)=>{const d=h('div',{class:'spane'});d.dataset.p=id;d.append(...kids.filter(Boolean));return d;};
    const sh=$('#shBox');if(sh){sh.hidden=true;}
    const about=h('div',{id:'abBox',class:'sgrp',style:'margin-top:22px'});
    const hdr=h('div',{class:'sgrp'},h('h3',{id:'gHead'}),std,wsr,lg);
    const panes={
      gen:mk('gen',hdr,about,$('#note')),
      pay:mk('pay',$('#setExtra')),
      look:mk('look',$('#themeBox')),
      sec:mk('sec',$('#secBox')),
      acc:mk('acc',$('#acBox')||h('div',{id:'acBox'})),
      data:mk('data',$('#bkBox'),$('#rstBox'))
    };
    ['#setExtra','#themeBox','#secBox','#bkBox','#rstBox','#note'].forEach(q=>{const e=$(q);if(e)e.removeAttribute('style');});
    tabsEl=h('div',{class:'stabs',role:'tablist'});
    pillEl=h('i',{class:'tpill','aria-hidden':'true'});tabsEl.append(pillEl);
    TABS.forEach(id=>{const b=h('button',{class:'stab',type:'button',role:'tab',onclick:()=>showTab(id)});b.dataset.t=id;tabsEl.append(b);});
    const head=$('#setT');
    card.replaceChildren(head,tabsEl,...TABS.map(id=>panes[id]),sh||'');
    labels();showTab(tab,true);
  }
  function labels(){
    if(!tabsEl)return;
    $$('.stab').forEach(b=>{b.textContent=s(TK[b.dataset.t]);});
    const g=$('#gHead');if(g)g.textContent=s('gHead');
    placeTab(true);
  }
  function placeTab(instant){
    if(!tabsEl||!pillEl)return;const b=tabsEl.querySelector('.stab.sel');
    if(!b||!b.offsetWidth)return;
    if(instant)pillEl.classList.add('nt');
    pillEl.style.width=b.offsetWidth+'px';pillEl.style.height=b.offsetHeight+'px';pillEl.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)';
    if(instant){void pillEl.offsetWidth;pillEl.classList.remove('nt');}
    if(tabsEl.scrollWidth>tabsEl.clientWidth)b.scrollIntoView({inline:'center',block:'nearest'});
  }
  function showTab(id,first){
    tab=id;try{sessionStorage.setItem('whstab',id);}catch(e){}
    $$('.stab').forEach(b=>{const on=b.dataset.t===id;b.classList.toggle('sel',on);b.setAttribute('aria-selected',on?'true':'false');});
    $$('.spane').forEach(p=>{const on=p.dataset.p===id;if(on&&!p.classList.contains('on')&&!first){p.classList.remove('on');void p.offsetWidth;}p.classList.toggle('on',on);});
    placeTab(!!first);
    if(!first)setTimeout(()=>placeTab(false),60);
    if(id==='data')updStats();
  }

  /* ---------- pay & rules ---------- */
  renderSetExtra=function(){
    const num=(key,lab,min,max,step)=>h('div',{class:'fld'},h('label',{textContent:t(lab)}),h('input',{type:'number',min:min,max:max,step:step,value:P[key],onchange:e=>{const v=parseFloat(e.target.value);if(v>=min&&v<=max){P[key]=v;saveSettings();renderAll();}else e.target.value=P[key];}}));
    const dayName=i=>new Date(2026,11,6+i).toLocaleDateString(t('loc2'),{weekday:'long'});
    const ws2=h('select',{onchange:e=>{P.offDay=+e.target.value;saveSettings();renderAll();}},[0,1,2,3,4,5,6].map(i=>h('option',{value:String(i),textContent:dayName(i)})));ws2.value=String(P.offDay);
    const pr=h('select',{onchange:e=>{P.prorate=e.target.value==='1';saveSettings();renderAll();}},h('option',{value:'0',textContent:t('prNo')}),h('option',{value:'1',textContent:t('prYes')}));pr.value=P.prorate?'1':'0';
    const grp=(title,...f)=>h('div',{class:'sgrp'},h('h3',{textContent:s(title)}),h('div',{class:'grid2'},f));
    $('#setExtra').replaceChildren(
      h('div',{class:'sumline'},h('b',{textContent:s('sumL')+': '}),h('span',{textContent:P.salary+' '+P.cur+' • '+t('otRL')+' '+P.otRate+' • '+dayName(P.offDay)+' ('+P.offQuota+' '+s('perMonth')+')'})),
      grp('gSal',num('salary','salL',0,1e7,0.001),h('div',{class:'fld'},h('label',{textContent:t('curL')}),h('input',{type:'text',maxLength:8,value:P.cur,onchange:e=>{P.cur=e.target.value.trim();saveSettings();renderAll();}})),num('otRate','otRL',0,1e5,0.001),h('div',{class:'fld'},h('label',{textContent:t('stL')}),h('input',{type:'date',value:P.startDate||'',onchange:e=>{P.startDate=e.target.value;saveSettings();renderAll();}})),h('div',{class:'fld'},h('label',{textContent:t('prL')}),pr)),
      grp('gRest',h('div',{class:'fld'},h('label',{textContent:t('offDL')}),ws2),num('offQuota','offQL',0,31,1),num('warnH','warnL',1,48,0.5)),
      grp('gGoal',num('target','tgtL',0,744,1),num('round','roundL',0,60,1)),
      h('div',{class:'sub',textContent:t('payN2')}),h('div',{class:'sub',style:'margin-top:6px',textContent:t('perN')}));
  };

  /* ---------- appearance (colors, mode, shape only) ---------- */
  renderThemeBox=function(){
    const sw=Object.keys(THEMES).map(k=>h('button',{title:THEMES[k].n[lang==='ar'?0:1],style:'width:36px;height:36px;padding:0;border-radius:50%;background:linear-gradient(135deg,'+THEMES[k].c[0]+' 50%,'+THEMES[k].bg[1]+' 50%);border:3px solid '+(k===pal?'var(--tx)':'transparent'),onclick:()=>{pal=k;if(THEMES[k].dm)mode='dark';saveSettings();applyTheme();renderThemeBox();}}));
    const grp=(lbl,obj,cur,set)=>h('div',{class:'srow'},h('span',{textContent:lbl}),h('div',{class:'row'},Object.keys(obj).map(k=>h('button',{class:cur===k?'sel':'',textContent:obj[k],onclick:()=>{set(k);saveSettings();applyTheme();renderThemeBox();}}))));
    $('#themeBox').replaceChildren(
      h('div',{class:'srow'},h('span',{textContent:t('thC')}),h('div',{class:'row',style:'justify-content:flex-end'},sw)),
      grp(t('thM'),{auto:t('mAuto'),light:t('mLight'),dark:t('mDark')},mode,k=>{mode=k;}),
      grp(t('thS'),{round:t('sRound'),soft:t('sSoft'),sharp:t('sSharp')},shape,k=>{shape=k;}));
  };

  /* ---------- about box ---------- */
  function renderAbout(){
    const b=$('#abBox');if(!b)return;
    const url=location.origin+location.pathname;
    b.replaceChildren(h('h3',{textContent:s('aboutT')}),
      h('div',{class:'sub',textContent:s('aboutLink')}),
      h('div',{class:'sub',style:'direction:ltr;text-align:start;word-break:break-all;margin:2px 0 8px',textContent:url}),
      h('div',{class:'row'},
        h('button',{class:'pri',textContent:t('lnkCopy'),onclick:async ev=>{const bt=ev.target;let ok=false;try{await navigator.clipboard.writeText(url);ok=true;}catch(e){}bt.textContent=ok?t('lnkOk'):t('lnkMan');setTimeout(()=>{bt.textContent=t('lnkCopy');},2500);}}),
        navigator.share?h('button',{textContent:t('lnkShare'),onclick:()=>{try{navigator.share({title:t('title'),url:url});}catch(e){}}}):''),
      h('div',{class:'sub',style:'white-space:pre-line;margin-top:10px',textContent:s('inst')}),
      h('div',{class:'sub',style:'margin-top:8px',textContent:s('ver')+': '+VER}));
  }

  /* ---------- data center ---------- */
  const imp={stage:'idle',file:null,raw:null,enc:null,pw:'',clean:null,rep:null,res:null,msg:'',preBk:true,prog:[0,0]};
  let ex={a:'',b:'',c:'',d:''},el={};
  const lastBkAt=()=>{try{return +localStorage.getItem('whlastbk')||0;}catch(e){return 0;}};
  const markBk=()=>{try{localStorage.setItem('whlastbk',String(Date.now()));}catch(e){}updStats();};
  const hasData=()=>CATS.some(c=>Object.keys(c.get()||{}).length);

  function updStats(){
    const g=k=>Object.keys((CATS.find(c=>c.k===k)||{get:()=>({})}).get()||{}).length;
    $$('#bkBox .dx-stat b').forEach(b=>{b.textContent=String(g(b.dataset.k));});
    const e=$('#dxLast');if(e){
      const at=lastBkAt(),n=at?Math.floor((Date.now()-at)/86400000):-1;
      e.textContent=at?(n<=0?s('today'):s('daysAgo',{n:n})):s('never');
      const old=hasData()&&(!at||n>30);e.className=old?'dx-warn':'';
      const w=$('#dxStale');if(w)w.hidden=!old||!at;
    }
    const ls=$('#dxSync');if(ls){const C=window.WH_CLOUD;ls.textContent=(C&&C.enabled)?((typeof syncAt!=='undefined'&&syncAt)?new Date(syncAt).toLocaleTimeString(t('loc2'),{hour:'2-digit',minute:'2-digit'}):'-'):'-';}
  }
  const secH=(title,sub)=>[h('h3',{class:'dx-h',textContent:title}),sub?h('div',{class:'sub',style:'margin:-4px 0 12px',textContent:sub}):''];
  const box=(cls,...k)=>h('div',{class:'dx-box'+(cls?' is-'+cls:'')},k);

  async function exportJson(){
    if(!hasData()){ex.a=box('warn',h('span',{textContent:s('noData')}));draw();return;}
    try{
      const str=bkData(),name='backup-'+today()+'.json';saveFile(name,str);markBk();
      const raw=JSON.parse(str),c=cleanBk(raw);let good=true,tot=0;
      CATS.forEach(k=>{tot+=Object.keys(c[k.k]||{}).length;if(cnt(raw[k.k])!==Object.keys(k.get()||{}).length)good=false;});
      ex.a=box(good?'ok':'warn',h('b',{textContent:'✓ '+s('exOk')+': '+name+' ('+kb(new Blob([str]).size)+')'}),h('div',{textContent:s('exCheck')+': '+(good?s('exGood')+' ('+tot+')':s('exBad'))}));
    }catch(e){ex.a=box('bad',h('span',{textContent:s('exFail')}));}
    draw();
  }
  async function exportEnc(){
    const pw=(el.pw&&el.pw.value)||'';
    if(!pw){ex.b=box('warn',h('span',{textContent:s('pwNeed')}));draw(true);return;}
    if(pw.length<8){ex.b=box('warn',h('span',{textContent:s('pwShort')}));draw(true);return;}
    if(!hasData()){ex.b=box('warn',h('span',{textContent:s('noData')}));draw(true);return;}
    try{
      const str=bkData(),enc=await encBk(pw,str),name='backup-enc-'+today()+'.json';
      const back=await decBk(pw,JSON.parse(enc));saveFile(name,enc);markBk();
      ex.b=box(back===str?'ok':'bad',h('b',{textContent:'✓ '+s('exOk')+': '+name+' ('+kb(new Blob([enc]).size)+')'}),h('div',{textContent:back===str?s('exEnc'):s('exFail')}));
    }catch(e){ex.b=box('bad',h('span',{textContent:s('exFail')}));}
    draw(true);
  }
  async function exportXlsx(){
    try{
      const o=shData(),names=Object.keys(o).filter(k=>o[k]&&o[k].length);
      if(!names.length||!hasData()){ex.c=box('warn',h('span',{textContent:s('noData')}));draw();return;}
      const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',sn=n=>String(n).replace(/[\[\]:*?\/\\]/g,' ').slice(0,31),rtl=lang==='ar';
      const used={},nm=names.map(n=>{let b=sn(n),i=2;while(used[b])b=sn(n).slice(0,28)+' '+(i++);used[b]=1;return b;});
      const files=[
        {n:'[Content_Types].xml',d:H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+names.map((x,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'},
        {n:'_rels/.rels',d:H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
        {n:'xl/workbook.xml',d:H+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+nm.map((x,i)=>'<sheet name="'+xe(x)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'},
        {n:'xl/_rels/workbook.xml.rels',d:H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+names.map((x,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'</Relationships>'}
      ].concat(names.map((n,i)=>{const rows=o[n],w=Math.max(...rows.map(r=>r.length));return {n:'xl/worksheets/sheet'+(i+1)+'.xml',d:xSheet(rows,Array.from({length:w},()=>20),rtl)};}));
      const name='all-data-'+today()+'.xlsx';saveFile(name,await zipStore(files));
      ex.c=box('ok',h('b',{textContent:'✓ '+s('exOk')+': '+name}),h('div',{textContent:names.length+' '+s('xlN')}));
    }catch(e){ex.c=box('bad',h('span',{textContent:s('exFail')}));}
    draw();
  }
  function exportCsv(){
    const keys=Object.keys(days).sort();
    if(!keys.length){ex.d=box('warn',h('span',{textContent:s('noData')}));draw();return;}
    const lines=[t('csvH')];
    keys.forEach(k=>{const r=total(k),f=(days[k]||[]).map(x=>hm(x.i)+'-'+(x.o==null?'?':hm(x.o))).join(' | ');lines.push([k,'"'+f+'"',(r.t/60).toFixed(2),(otOf(r.t,k)/60).toFixed(2)].join(','));});
    Object.values(extras).sort((a,b)=>a.date.localeCompare(b.date)).forEach(x=>lines.push([x.date,'"+ '+String(x.note||'').replace(/"/g,'""').replace(/\s+/g,' ')+'"','',(x.mins/60).toFixed(2)].join(',')));
    const name='hours-all-'+today()+'.csv';saveFile(name,'﻿'+lines.join('\n'));
    ex.d=box('ok',h('b',{textContent:'✓ '+s('exOk')+': '+name}),h('div',{textContent:keys.length+' '+t('dayU')}));
    draw();
  }

  /* ---- import: read, check, preview ---- */
  function reset(){imp.stage='idle';imp.file=null;imp.raw=null;imp.enc=null;imp.pw='';imp.clean=null;imp.rep=null;imp.res=null;imp.msg='';draw();}
  async function handleFile(f){
    if(!f)return;
    imp.file={name:f.name,size:f.size};imp.res=null;imp.msg='';
    if(f.size>30*1048576){imp.stage='error';imp.msg=s('bBig');draw();return;}
    imp.stage='reading';draw();
    let txt='';try{txt=await f.text();}catch(e){imp.stage='error';imp.msg=s('bErr');draw();return;}
    let o=null;try{o=JSON.parse(txt);}catch(e){imp.stage='error';imp.msg=s('bErr');draw();return;}
    if(o&&o.app==='whenc'&&o.ct){imp.enc=o;imp.stage='encrypted';draw();return;}
    analyze(o);
  }
  async function decryptFile(){
    if(!imp.pw){imp.msg=s('pwNeed');draw(true);return;}
    try{const o=JSON.parse(await decBk(imp.pw,imp.enc));imp.msg='';analyze(o);}
    catch(e){imp.msg=s('wrongPw');draw(true);}
  }
  function analyze(raw){
    if(!raw||raw.app!=='wh'||typeof raw.days!=='object'||raw.days===null){imp.stage='error';imp.msg=s('bErr');draw();return;}
    const clean=cleanBk(raw);
    const rows=CATS.map(c=>{
      const inFile=cnt(raw[c.k]),cl=clean[c.k]||{},keys=Object.keys(cl),cur=c.get()||{};
      let nw=0,up=0,eq=0;keys.forEach(k=>{if(!(k in cur))nw++;else if(same(cl[k],cur[k]))eq++;else up++;});
      return {k:c.k,inFile:inFile,valid:keys.length,bad:Math.max(0,inFile-keys.length),nw:nw,up:up,eq:eq};
    });
    const tplIn=cnt(raw.tpl),tplOk=(clean.tpl||[]).length;
    if(tplIn)rows.push({k:'tpl',inFile:tplIn,valid:tplOk,bad:Math.max(0,tplIn-tplOk),nw:tplOk,up:0,eq:0});
    const valid=rows.reduce((a,r)=>a+r.valid,0),bad=rows.reduce((a,r)=>a+r.bad,0);
    const ds=Object.keys(clean.days).sort();
    imp.raw=raw;imp.clean=clean;
    imp.rep={rows:rows,valid:valid,bad:bad,nw:rows.reduce((a,r)=>a+r.nw,0),up:rows.reduce((a,r)=>a+r.up,0),eq:rows.reduce((a,r)=>a+r.eq,0),from:ds[0]||'',to:ds[ds.length-1]||'',ver:raw.v||1,exp:raw.exported||'',hasS:!!(clean.S&&(clean.S.P||clean.S.std))};
    imp.preBk=hasData();
    if(!valid&&!imp.rep.hasS){imp.stage='error';imp.msg=s('bEmpty');draw();return;}
    imp.stage='preview';imp.msg='';draw();
  }

  /* ---- import: save + verify ---- */
  async function runImport(){
    const o=imp.clean,rep=imp.rep;imp.stage='working';imp.prog=[0,1];draw();
    if(imp.preBk&&hasData()){saveFile('before-import-'+today()+'.json',bkData());await sleep(250);}
    const ops=[],plan=[];
    const add=(cat,key,id,payload)=>{plan.push([cat,key]);const cur=(CATS.find(c=>c.k===cat).get()||{})[key];if(!(cur&&same(o[cat][key],cur)))ops.push([id,payload]);};
    Object.keys(o.days).forEach(d=>add('days',d,'d-'+d,{date:d,punches:o.days[d],note:o.notes[d]||''}));
    Object.keys(o.extras).forEach(i=>{const x=o.extras[i];add('extras',i,i,{kind:'x',date:x.date,mins:x.mins,note:x.note});});
    Object.keys(o.leaves).forEach(d=>{const x=o.leaves[d];add('leaves',d,'v-'+d,{kind:'v',date:d,type:x.type,note:x.note});});
    Object.keys(o.adjs).forEach(i=>{const x=o.adjs[i];add('adjs',i,i,{kind:'j',ak:x.kind,date:x.date,amt:x.amt,note:x.note});});
    Object.keys(o.pays).forEach(m=>{const x=o.pays[m];add('pays',m,'p-'+m,{kind:'p',m:m,rec:x.rec,aid:x.aid,ct:x.ct,note:x.note});});
    Object.keys(o.exps||{}).forEach(i=>add('exps',i,i,Object.assign({kind:'e'},o.exps[i])));
    Object.keys(o.cinv||{}).forEach(i=>add('cinv',i,i,Object.assign({kind:'ci'},o.cinv[i])));
    Object.keys(o.cfund||{}).forEach(i=>add('cfund',i,i,Object.assign({kind:'cf'},o.cfund[i])));
    Object.keys(o.mny||{}).forEach(i=>add('mny',i,i,o.mny[i]));
    Object.keys(o.tasks||{}).forEach(i=>add('tasks',i,i,Object.assign({kind:'t'},o.tasks[i])));
    /* memory first, so the screen updates at once */
    Object.keys(o.days).forEach(d=>{days[d]=o.days[d];if(o.notes[d])notes[d]=o.notes[d];});
    Object.assign(extras,o.extras);Object.assign(exps,o.exps||{});Object.assign(cinv,o.cinv||{});Object.assign(cfund,o.cfund||{});Object.assign(mny,o.mny||{});Object.assign(leaves,o.leaves);Object.assign(adjs,o.adjs);Object.assign(pays,o.pays);Object.assign(tasks,o.tasks||{});
    if(o.tpl&&o.tpl.length)tpl=o.tpl;
    if(o.S&&o.S.P&&typeof o.S.P==='object')P=Object.assign(P,o.S.P);
    if(o.S&&o.S.std>0)std=o.S.std;
    renderAll();
    try{if(imp.raw&&imp.raw.docs&&window.WHDocsRestore)await window.WHDocsRestore(imp.raw.docs);}catch(e){}
    let fail=0,done=0;const total=ops.length;imp.prog=[0,total];
    try{
      if(col){
        for(const [id,payload] of ops){try{await col.doc(id).set(payload);}catch(e){fail++;}done++;if(done%8===0||done===total){imp.prog=[done,total];prog();}if(done%30===0)await sleep(0);}
        try{await saveSettings();}catch(e){fail++;}
      }else saveLocal();
    }catch(e){fail++;}
    await sleep(500);
    /* verify what is now on screen and in storage */
    const rows=[];let allOk=fail===0;
    for(const c of CATS){
      const cl=o[c.k]||{},keys=Object.keys(cl);if(!keys.length)continue;
      const cur=c.get()||{};let ver=0;keys.forEach(k=>{if(k in cur&&same(cl[k],cur[k]))ver++;});
      let stored=keys.length;
      if(col){stored=0;for(let i=0;i<keys.length;i+=40){const part=keys.slice(i,i+40);const r=await Promise.all(part.map(k=>col.doc(c.id(k)).get().then(x=>!!(x&&x.exists)).catch(()=>false)));stored+=r.filter(Boolean).length;}}
      rows.push({k:c.k,total:keys.length,ver:ver,stored:stored});if(ver!==keys.length||stored!==keys.length)allOk=false;
    }
    const rr=imp.rep.rows.find(r=>r.k==='tpl');if(rr)rows.push({k:'tpl',total:rr.valid,ver:(tpl||[]).length>=rr.valid?rr.valid:0,stored:rr.valid});
    const setOk=!(o.S&&o.S.std>0)||std===o.S.std;if(!setOk)allOk=false;
    imp.res={rows:rows,ok:allOk,fail:fail,skipped:plan.length-ops.length,at:new Date(),setOk:setOk,hasS:imp.rep.hasS,writes:total};
    imp.stage='done';draw();
    if(window.WH_CLOUD&&WH_CLOUD.enabled){for(let i=0;i<60&&WH_CLOUD.pending;i++)await sleep(500);cloudLine();}
    try{setStatus('bkDone','ok');}catch(e){}
  }
  function cloudText(){
    const C=window.WH_CLOUD;
    if(!(C&&C.enabled))return {c:'ok',t:s('rCloudLocal')};
    if(C.status==='offline'||navigator.onLine===false)return {c:'warn',t:s('rCloudOff')};
    if(C.pending)return {c:'warn',t:s('rCloudWait',{n:C.pending})};
    return {c:'ok',t:s('rCloudOk')};
  }
  function cloudLine(){const e=$('#dxCloud');if(!e)return;const c=cloudText();e.textContent=c.t;e.className='dx-'+(c.c==='ok'?'ok':'warn');}
  window.addEventListener('whcloud',()=>{try{cloudLine();updStats();}catch(e){}});
  function repText(){
    const r=imp.res,rep=imp.rep;if(!r)return '';
    const out=[s('resT')+' - '+(imp.file?imp.file.name:''),r.at.toLocaleString(t('loc2')),''];
    r.rows.forEach(x=>out.push(s('c_'+x.k)+': '+x.total+' / '+s('rVer')+' '+x.ver+' / '+s('rStore')+' '+x.stored));
    out.push('',(r.ok?s('resOk'):s('resBad')),cloudText().t);
    return out.join('\n');
  }

  /* ---- drawing ---- */
  function prog(){const b=$('#dxBar'),t2=$('#dxProg');if(!b)return;const [a,n]=imp.prog;b.style.width=(n?Math.round(a/n*100):100)+'%';if(t2)t2.textContent=a+' / '+n;}
  function previewView(){
    const r=imp.rep,f=imp.file;
    const meta=h('div',{class:'dx-meta'},
      h('div',{},h('span',{textContent:s('pvFile')+': '}),h('b',{textContent:f.name})),
      h('div',{},h('span',{textContent:s('pvSize')+': '}),h('b',{textContent:kb(f.size)})),
      h('div',{},h('span',{textContent:s('pvVer')+': '}),h('b',{textContent:'v'+r.ver})),
      h('div',{},h('span',{textContent:s('pvExp')+': '}),h('b',{textContent:r.exp?new Date(r.exp).toLocaleString(t('loc2')):s('pvOld')})),
      r.from?h('div',{},h('span',{textContent:s('pvRange')+' '}),h('b',{textContent:r.from+' '+s('pvTo')+' '+r.to})):'');
    const tbl=h('table',{class:'dx-tbl'},h('thead',{},h('tr',{},[s('cItem'),s('cIn'),s('cNew'),s('cUp'),s('cEq')].map(x=>h('th',{textContent:x})))),
      h('tbody',{},r.rows.filter(x=>x.inFile).map(x=>h('tr',{},h('td',{},h('span',{textContent:s('c_'+x.k)}),x.bad?h('div',{class:'dx-warn',style:'font-size:12px',textContent:'⚠ '+x.bad+' '+s('bad')}):''),h('td',{textContent:String(x.inFile)}),h('td',{class:x.nw?'dx-ok':'',textContent:String(x.nw)}),h('td',{class:x.up?'dx-warn':'',textContent:String(x.up)}),h('td',{textContent:String(x.eq)})))));
    return [h('h3',{class:'dx-h',textContent:s('pvT')}),meta,
      box(r.bad?'warn':'ok',h('b',{textContent:(r.bad?'⚠ ':'✓ ')+s('pvGood',{n:r.nw,u:r.up,e:r.eq})}),r.bad?h('div',{textContent:s('pvWarn',{n:r.bad})}):''),
      h('div',{class:'dx-scroll'},tbl),
      r.hasS?h('div',{class:'sub',style:'margin-top:8px',textContent:'⚙ '+s('settingsIn')}):'',
      h('div',{class:'sub',style:'margin-top:10px',textContent:s('merge')}),
      hasData()?h('label',{class:'dx-chk'},h('input',{type:'checkbox',checked:imp.preBk,onchange:e=>{imp.preBk=e.target.checked;}}),h('span',{textContent:s('preBk')})):'',
      h('div',{class:'row',style:'margin-top:12px'},h('button',{class:'pri',textContent:s('doImp'),onclick:runImport}),h('button',{textContent:s('cancel'),onclick:reset}))];
  }
  function resultView(){
    const r=imp.res,tot=r.rows.reduce((a,x)=>a+x.total,0),ver=r.rows.reduce((a,x)=>a+x.ver,0),sto=r.rows.reduce((a,x)=>a+x.stored,0),c=cloudText();
    return [h('h3',{class:'dx-h',textContent:s('resT')}),
      box(r.ok?'ok':'bad',h('b',{textContent:(r.ok?'✓ ':'⚠ ')+(r.ok?s('resOk'):s('resBad'))}),h('div',{class:'sub',textContent:imp.file.name+' • '+r.at.toLocaleTimeString(t('loc2'),{hour:'2-digit',minute:'2-digit'})})),
      h('div',{class:'dx-scroll',style:'margin-top:10px'},h('table',{class:'dx-tbl'},h('thead',{},h('tr',{},[s('cItem'),s('rTot'),s('rVer'),s('rStore')].map(x=>h('th',{textContent:x})))),
        h('tbody',{},r.rows.map(x=>h('tr',{},h('td',{textContent:s('c_'+x.k)}),h('td',{textContent:String(x.total)}),h('td',{class:x.ver===x.total?'dx-ok':'dx-bad',textContent:x.ver+(x.ver===x.total?' ✓':' ✗')}),h('td',{class:x.stored===x.total?'dx-ok':'dx-bad',textContent:x.stored+(x.stored===x.total?' ✓':' ✗')}))),
          h('tr',{class:'dx-sum'},h('td',{textContent:s('rTot')}),h('td',{textContent:String(tot)}),h('td',{textContent:String(ver)}),h('td',{textContent:String(sto)}))))),
      h('div',{class:'dx-lines'},
        h('div',{},h('b',{textContent:s('rCloud')+': '}),h('span',{id:'dxCloud',class:'dx-'+(c.c==='ok'?'ok':'warn'),textContent:c.t})),
        r.hasS?h('div',{},h('b',{textContent:s('rSet')+': '}),h('span',{class:r.setOk?'dx-ok':'dx-bad',textContent:r.setOk?s('rSetOk'):'✗'})):'',
        r.skipped?h('div',{class:'sub',textContent:s('rSkip')+': '+r.skipped}):''),
      h('div',{class:'sub',style:'margin-top:10px',textContent:s('rNext')}),
      h('div',{class:'row',style:'margin-top:12px'},h('button',{class:'pri',textContent:s('done'),onclick:reset}),h('button',{textContent:s('dlRep'),onclick:()=>saveFile('import-report-'+today()+'.txt','﻿'+repText())}),h('button',{textContent:s('newImp'),onclick:reset}))];
  }
  function importView(){
    const fi=h('input',{type:'file',accept:'.json,application/json',style:'display:none',onchange:e=>{const f=e.target.files[0];e.target.value='';handleFile(f);}});
    const drop=h('label',{class:'dx-drop'},h('b',{textContent:'⬆ '+s('drop')}),h('span',{class:'sub',textContent:s('dropSub')}),fi);
    ['dragenter','dragover'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.add('over');}));
    ['dragleave','drop'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.remove('over');}));
    drop.addEventListener('drop',e=>{const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f)handleFile(f);});
    const st=imp.stage;
    if(st==='idle')return [drop];
    if(st==='reading')return [box('',h('span',{textContent:s('reading')}))];
    if(st==='error')return [box('bad',h('b',{textContent:'✗ '+imp.msg}),imp.file?h('div',{class:'sub',textContent:imp.file.name+' • '+kb(imp.file.size)}):''),h('div',{style:'margin-top:10px'},drop)];
    if(st==='encrypted'){
      const pw=h('input',{type:'password',placeholder:s('pwPh'),autocomplete:'off',value:imp.pw,oninput:e=>{imp.pw=e.target.value;},onkeydown:e=>{if(e.key==='Enter')decryptFile();}});el.ipw=pw;
      return [box('warn',h('b',{textContent:'🔒 '+s('encFile')}),h('div',{class:'sub',textContent:imp.file.name+' • '+kb(imp.file.size)})),h('div',{class:'row',style:'margin-top:10px'},pw,h('button',{class:'pri',textContent:s('decB'),onclick:decryptFile}),h('button',{textContent:s('cancel'),onclick:reset})),imp.msg?h('div',{class:'dx-bad',style:'margin-top:6px',textContent:'✗ '+imp.msg}):''];
    }
    if(st==='preview')return previewView();
    if(st==='working')return [h('h3',{class:'dx-h',textContent:s('working')}),h('div',{class:'dx-bar'},h('i',{id:'dxBar'})),h('div',{class:'sub',id:'dxProg',style:'margin-top:6px'})];
    if(st==='done')return resultView();
    return [drop];
  }
  function build(){
    const b=$('#bkBox');if(!b)return;
    const stat=(k,lab)=>h('div',{class:'dx-stat'},h('b',{textContent:'0'}),h('span',{textContent:s(lab)}));
    const mkS=(k,lab)=>{const x=stat(k,lab);x.firstChild.dataset.k=k;return x;};
    const pw=h('input',{type:'password',placeholder:s('pwPh'),autocomplete:'off',value:el.pwv||'',oninput:e=>{el.pwv=e.target.value;}});el.pw=pw;
    const card=(cls,tt,dd,body,res)=>h('div',{class:'dx-card'+cls},h('h4',{},h('span',{textContent:tt}),cls?h('em',{class:'dx-tag',textContent:s('recT')}):''),h('p',{textContent:dd}),body,res||'');
    b.replaceChildren(
      ...secH(s('dOver')),
      h('div',{class:'dx-stats'},mkS('days','dDays'),mkS('extras','dExtra'),mkS('leaves','dLeaves'),mkS('exps','dExp'),mkS('tasks','dTasks'),mkS('mny','dMny')),
      h('div',{class:'dx-lines',style:'margin-top:10px'},h('div',{},h('b',{textContent:s('lastBk')+': '}),h('span',{id:'dxLast'})),h('div',{class:'dx-warn',id:'dxStale',hidden:true,textContent:'⚠ '+s('stale')}),h('div',{},h('b',{textContent:s('lastSync')+': '}),h('span',{id:'dxSync'}))),
      ...secH(s('expH'),s('expSub')).map((x,i)=>i===0?Object.assign(x,{style:'margin-top:22px'}):x),
      h('div',{class:'dx-grid'},
        card(' rec',s('e1T'),s('e1D'),h('button',{class:'pri',textContent:s('e1B'),onclick:exportJson}),ex.a),
        card('',s('e2T'),s('e2D'),h('div',{class:'row'},pw,h('button',{textContent:s('e2B'),onclick:exportEnc})),ex.b),
        card('',s('e3T'),s('e3D'),h('button',{textContent:s('e3B'),onclick:exportXlsx}),ex.c),
        card('',s('e4T'),s('e4D'),h('button',{textContent:s('e4B'),onclick:exportCsv}),ex.d)),
      ...secH(s('impH'),s('impSub')).map((x,i)=>i===0?Object.assign(x,{style:'margin-top:26px'}):x),
      h('div',{id:'dxImp'},...importView()),
      h('div',{id:'driveBox'}),h('div',{id:'snapBox'}),h('div',{id:'undoBox'}));
    try{window.WHX&&WHX.renderData();}catch(e){}
    updStats();if(imp.stage==='working')prog();
    b.dataset.sig=lang;
  }
  function draw(keepFocus){
    const had=keepFocus&&document.activeElement&&document.activeElement.tagName==='INPUT';
    build();
    if(had&&el.ipw&&imp.stage==='encrypted')el.ipw.focus();
  }
  renderBk=function(){const b=$('#bkBox');if(!b)return;if(!b.firstChild||b.dataset.sig!==lang)build();else updStats();};

  /* ---------- danger zone ---------- */
  renderRst=function(){
    const b=$('#rstBox');if(!b)return;
    b.className='dx-danger';
    b.replaceChildren(h('h3',{class:'dx-h',style:'margin-top:0',textContent:s('rstH')}),h('div',{class:'sub',textContent:t('rstN')}),h('div',{class:'sub',style:'margin-top:4px',textContent:s('rstAuto')}),
      h('div',{class:'row',style:'margin-top:10px'},
        h('button',{class:rstAsk?'out':'',textContent:rstAsk?t('rstSure'):t('rstBtn'),onclick:()=>{if(rstAsk){saveFile('before-reset-'+today()+'.json',bkData());markBk();setTimeout(resetBeforeToday,500);}else{rstAsk=true;renderRst();}}}),
        rstAsk?h('button',{textContent:t('xCancel'),onclick:()=>{rstAsk=false;renderRst();}}):''));
    const rb=$('#rstBar');if(rb){rb.hidden=true;rb.replaceChildren();}
  };

  /* ---------- start ---------- */
  const rn0=renderNav;
  renderNav=function(){rn0();if(sec==='set')requestAnimationFrame(()=>placeTab(true));};
  const al0=applyLang;
  applyLang=function(){al0();try{labels();renderAbout();}catch(e){}};
  window.WHS={showTab:id=>showTab(id),handleFile:f=>handleFile(f)};
  mount();renderAbout();renderSetExtra();renderThemeBox();renderBk();renderRst();labels();
  addEventListener('resize',()=>placeTab(true));
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>placeTab(true));
  if(sec==='set')requestAnimationFrame(()=>placeTab(true));
})();
