/* Mohamed System v22: "My plan". Monthly obligations (Oman / Egypt) and the things to pay or buy, in order.
   Nothing is stored twice: obligations are normal fixed expenses (e-*, extra fields loc / fam / eco), the steps are the
   existing savings goals (gl) and debts I owe (db), money put aside is a normal goal deposit (gd) or debt payment (dp).
   Doc "plan" (no date field) only keeps the order, the expected income and per-step options. Loaded after life.js. */
(function(){
  const L={
    ar:{
      dpT:'ممكن يكونوا نفس الالتزام',dpS:'لو هما حاجة واحدة، خلّيهم التزام واحد. اللي اتعلّم مدفوع بيفضل.',dpK:'خلّي {t} بس',dpN:'لا، مختلفين',impOne:'بقى التزام واحد: {t}، {a} يوم {d} ✓',
      frT:'القسط اللي يخلص يتحوّل تحويش',frS:'بعد آخر قسط، نفس المبلغ بيروح للحاجة اللي عليها الدور في خطتك.',frR:'آخر قسط {e}، ومن {m} يتحوّش {a} كل شهر',frD:'خلص، وبيتحوّش {a} كل شهر',frTt:'لما يخلصوا كلهم: {a} تحويش كل شهر',frN:'أقساط خلصت: {x}. حوّل {a} من مرتب {m} للتحويش.',frB:'حوّلتهم، سجّل {a}',frK:'اتسجل تحويش {m} ✓',frM:'منها {a} من أقساط خلصت',frH:'🎯 {x} خلص، حوّش {a}',
      nPlan:'خطتي',T:'خطتي',S:'التزاماتك كل شهر، واللي بيفضل بيروح للحاجات اللي عليها الدور بالترتيب.',
      inc:'الدخل المتوقع',out:'الالتزامات',left:'فاضل للتحويش',end:'الخطة تخلص',never:'مش هتخلص بالدخل ده',
      nowT:'المطلوب في {m}',nowPay:'سدّد {t}: {a}',nowSave:'حوّش لـ {t}: {a}',nowNone:'مفيش فاضل للتحويش في {m}. الالتزامات أكتر من الدخل بـ {a}.',nowEmpty:'ضيف حاجة في الترتيب عشان تظهر الخطة.',
      need:'عشان تلحق كل المواعيد محتاج {a} زيادة كل شهر (عمولة أو أوفر تايم زيادة).',needT:'أول ميعاد هيتأخر: {t}. عشان تلحقه لوحده محتاج {a} زيادة كل شهر.',okAll:'ماشي على المواعيد كلها ✓',
      dT:'حوّشت كام دلوقتي؟',dS:'اكتب المبلغ، والأبلكيشن يوزعه على الحاجة اللي عليها الدور.',dB:'وزّع',dOk:'سجّل كده',dNo:'إلغاء',dPay:'سداد {t}',dSave:'تحويش {t}',dLeft:'{a} زيادة، مفيش حاجة تروح لها',dBad:'اكتب مبلغ صحيح',dDone:'اتسجل ✓',
      iT:'اللي عاوزين نعمله',iS:'الحاجة اللي فوق بتاخد الفلوس الأول. غيّر الترتيب بالأسهم.',iRent:'محسوب مع الالتزامات',gPd:'اتدفع {a} من {n}',gOpen:'اضغط تشوف البنود وتعلّم على اللي اتدفع',iNone:'مفيش حاجة في الخطة لسه.',iOf:'{a} من {b}',iFin:'متوقع {m}',iBy:'ميعادها {m}',iLate:'هتتأخر عن ميعادها ({m})',iReady:'المبلغ جاهز',iNo:'مش هتكمل بالدخل ده',iDebt:'دين',
      iUp:'قدّم',iDn:'أخّر',iEd:'تعديل',iAmt:'المبلغ',iByL:'الميعاد',iMx:'أقصى مبلغ في الشهر',iNt:'ملاحظة',iBuy:'اشتريتها',iKeep:'خلصت',oT2:'الاختيارات',oS2:'الخطة محسوبة على اللي متعلّم عليه بس.',oLk:'صفحة المحل',oAdd:'أضف اختيار',oLkL:'لينك المحل (اختياري)',iDel:'حذف',iBuyN:'"اشتريتها" بتسجّل السعر مصروف في الشهر ده.',iDoneL:'خلصت',iBack:'رجّعها',iDebtN:'السداد والحذف من الحسابات ← الديون.',
      aT:'أضف حاجة للخطة',aN:'اسم الحاجة',aB:'إضافة',aBad:'اكتب الاسم والمبلغ',
      mT:'شهر بشهر',mM:'الشهر',mI:'الدخل',mO:'الالتزامات',mL:'للتحويش',mG:'بيروح لـ',mAll:'كل الشهور ({n})',mLess:'أول 6 شهور',mShort:'عجز {a}',
      oT:'الالتزامات الشهرية',oS:'علّم على اللي اتدفع. اللي مكتوب هنا هو نفسه المصروفات الثابتة في الحسابات.',om:'في عمان',eg:'في مصر',omT:'التزامات عمان',egT:'التزامات مصر',oNone:'مفيش التزامات',oTot:'الإجمالي',oEco:'وقت التوفير',oDay:'يوم {d}',oOnce:'مرة واحدة',oTo:'لحد {m}',oFam:'سجّل التحويل',oFamN:'بيتعلّم مدفوع لوحده لما تسجّل تحويل في صفحة تحويلات الأهل.',
      oA:'أضف التزام',oN:'الاسم',oAmt:'المبلغ',oD:'يوم الدفع',oW:'فين',oF:'تحويل للأهل',oEnd:'آخر شهر (اختياري)',oStop:'إيقاف',
      sT:'أرقام الخطة',sInc:'المرتب الصافي في الشهر',sExt:'أوفر تايم وعمولة متوقعين في الشهر',sFrom:'الخطة تبدأ من',sEco:'وضع التوفير',sEcoTo:'التوفير لحد شهر',sN:'لو سجلت دخل أكبر من المتوقع في الشهر الحالي، الخطة بتتحسب عليه لوحدها. وضع التوفير بيغيّر حساب الخطة بس، مش المصروفات المتسجلة.',
      oSumN:'مجموع: {x}',oEgp:'بالجنيه',oCur:'العملة',oRial:'ريال عماني',oPnd:'جنيه مصري',oRep:'بيتكرر',oM1:'كل شهر',oEv:'كل {n} شهور',oRate:'سعر الريال بالجنيه',oRateN:'التزامات مصر المكتوبة بالجنيه بتتحول بالسعر ده.',oRateL:'استخدم آخر سعر حوّلت بيه ({r})',oFamP:'لما تسجّل تحويل لمصر، بيتعلّم مدفوع على قد المبلغ اللي حوّلته.',mKeep:'محجوز للشهر الجاي {a}',impOth:'التزامات تانية متسجلة عندك من قبل كده وداخلة في المجموع، امسح اللي مش محتاجه: {x}',impOk2:'الخطة والالتزامات اتحدّثت ✓',
      sEcoN:'بيوفّر {a} في {m}',home:'🧭 عليه الدور: {t}، باقي {a}',rep:'تقرير الخطة',repS:'الالتزامات والترتيب وشهر بشهر',
      impOk:'اتضافت الالتزامات والخطة ✓',impHad:'كان متسجل عندك قبل كده فمتكررش: {x}'
    },
    en:{
      dpT:'These may be the same obligation',dpS:'If they are one thing, keep one. What is ticked as paid stays.',dpK:'Keep only {t}',dpN:'No, they differ',impOne:'Now one obligation: {t}, {a} on day {d} ✓',
      frT:'Finished instalments become savings',frS:'After the last instalment, the same amount goes to the next thing in your plan.',frR:'Last one {e}, then {a} saved every month from {m}',frD:'Finished, {a} saved every month',frTt:'Once all are finished: {a} saved every month',frN:'Finished instalments: {x}. Move {a} of your {m} salary to savings.',frB:'Moved it, log {a}',frK:'{m} savings logged ✓',frM:'{a} of it from finished instalments',frH:'🎯 {x} finished, save {a}',
      nPlan:'My plan',T:'My plan',S:'Your monthly obligations, and what is left goes to the next thing in line.',
      inc:'Expected income',out:'Obligations',left:'Left to save',end:'Plan ends',never:'Not reachable on this income',
      nowT:'To do in {m}',nowPay:'Pay {t}: {a}',nowSave:'Save for {t}: {a}',nowNone:'Nothing left to save in {m}. Obligations exceed income by {a}.',nowEmpty:'Add something to the list to see the plan.',
      need:'To meet every date you need {a} more each month (commission or extra overtime).',needT:'First date that slips: {t}. To meet that one alone you need {a} more each month.',okAll:'On track for every date ✓',
      dT:'How much did you put aside?',dS:'Type the amount and the app gives it to the next thing in line.',dB:'Split it',dOk:'Log this',dNo:'Cancel',dPay:'Pay {t}',dSave:'Save for {t}',dLeft:'{a} left over with nowhere to go',dBad:'Enter a valid amount',dDone:'Logged ✓',
      iT:'What we want to do',iRent:'Counted with the obligations',gPd:'{a} of {n} paid',gOpen:'Tap to see the items and tick what is paid',iS:'The top item gets the money first. Use the arrows to reorder.',iNone:'Nothing in the plan yet.',iOf:'{a} of {b}',iFin:'Expected {m}',iBy:'Wanted by {m}',iLate:'Will miss its date ({m})',iReady:'Money ready',iNo:'Not reachable on this income',iDebt:'Debt',
      iUp:'Move up',iDn:'Move down',iEd:'Edit',iAmt:'Amount',iByL:'Wanted by',iMx:'Most per month',iNt:'Note',iBuy:'Bought it',iKeep:'Done',oT2:'Options',oS2:'The plan counts only the ticked one.',oLk:'Shop page',oAdd:'Add an option',oLkL:'Shop link (optional)',iDel:'Delete',iBuyN:'"Bought it" logs the price as an expense this month.',iDoneL:'Done',iBack:'Bring back',iDebtN:'Pay or delete it from Accounts → Debts.',
      aT:'Add to the plan',aN:'Name',aB:'Add',aBad:'Enter a name and an amount',
      mT:'Month by month',mM:'Month',mI:'Income',mO:'Obligations',mL:'To save',mG:'Goes to',mAll:'All months ({n})',mLess:'First 6 months',mShort:'Short by {a}',
      oT:'Monthly obligations',oS:'Tick what you have paid. These are the same fixed expenses shown in Accounts.',om:'In Oman',eg:'In Egypt',omT:'Oman obligations',egT:'Egypt obligations',oNone:'No obligations',oTot:'Total',oEco:'When saving',oDay:'Day {d}',oOnce:'Once',oTo:'until {m}',oFam:'Log transfer',oFamN:'Ticked by itself once you log a transfer on the Family transfers page.',
      oA:'Add obligation',oN:'Name',oAmt:'Amount',oD:'Due day',oW:'Where',oF:'Family transfer',oEnd:'Last month (optional)',oStop:'Stop',
      sT:'Plan numbers',sInc:'Net salary per month',sExt:'Expected overtime and commission per month',sFrom:'Plan starts',sEco:'Saving mode',sEcoTo:'Saving mode until',sN:'If you log more income than expected this month, the plan uses it. Saving mode only changes the plan, not logged expenses.',
      oSumN:'Adds up: {x}',oEgp:'In EGP',oCur:'Currency',oRial:'Omani rial',oPnd:'Egyptian pound',oRep:'Repeats',oM1:'Every month',oEv:'Every {n} months',oRate:'EGP per Omani rial',oRateN:'Egypt obligations written in pounds are converted at this rate.',oRateL:'Use the rate of my last transfer ({r})',oFamP:'When you log a transfer to Egypt, these are ticked as paid up to the amount sent.',mKeep:'Kept for next month {a}',impOth:'Other obligations you already had are in the total too, delete what you do not need: {x}',impOk2:'Plan and obligations updated ✓',
      sEcoN:'Saves {a} in {m}',home:'🧭 Next in line: {t}, {a} to go',rep:'Plan report',repS:'Obligations, order and month by month',
      impOk:'Obligations and plan added ✓',impHad:'Already in the app, so not added twice: {x}'
    }};
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k];if(x==null)x=L.ar[k];if(x==null)return k;if(v)Object.keys(v).forEach(n=>{x=x.split('{'+n+'}').join(v[n]);});return x;};
  const safe=f=>function(){try{return f.apply(this,arguments);}catch(e){console.error(e);}};
  const n3=v=>Math.round((+v||0)*1000)/1000,YM=/^\d{4}-\d{2}$/,DT=/^\d{4}-\d{2}-\d{2}$/;
  const thisM=()=>today().slice(0,7);
  const mName=mk=>new Date(+mk.slice(0,4),+mk.slice(5,7)-1,1).toLocaleDateString(t('loc2'),{month:'long',year:'numeric'});
  const clone=o=>JSON.parse(JSON.stringify(o));
  const fld=(l,el)=>h('div',{class:'fld'},h('label',{textContent:l}),el);
  const num=(v,cb,w)=>typeof priv!=='undefined'&&priv&&v!==''&&v!=null?h('b',{class:'plHid',textContent:'•••'}):h('input',{type:'number',min:0,step:0.5,inputmode:'decimal',value:v===''||v==null?'':v,style:w?'width:'+w+'px':'',onchange:e=>{const n=parseFloat(e.target.value);cb(n>=0?n3(n):null);}});
  const sepc=()=>lang==='ar'?'، ':', ';

  // alternatives for one step (e.g. two laptops): the chosen one sets the goal's price, so only one is ever counted
  const opts=a=>(Array.isArray(a)?a:[]).filter(x=>x&&x.t&&x.a>0).slice(0,6).map(x=>{const o={t:String(x.t).slice(0,60),a:n3(x.a)};if(x.n)o.n=String(x.n).slice(0,200);if(/^https:\/\/[^\s"<>]{4,300}$/.test(x.u||''))o.u=x.u;return o;});

  /* ---------- the "plan" doc ---------- */
  let PL={ord:[],m:{}},ready='',note='';
  // where the plan is kept right now: 'c' the account, 'l' this device only, '' the account has not answered yet.
  // Until it has, nothing may be written: an empty plan would replace the saved one.
  const src=()=>typeof col!=='undefined'&&col?(syncAt>0?'c':''):(window.claude&&!whWhy?'':'l');
  const isR=()=>!!ready&&ready===src();
  const norm=d=>{d=d&&typeof d==='object'?d:{};const o={ord:Array.isArray(d.ord)?d.ord.filter(x=>/^m-[0-9a-z]+$/.test(x)):[],m:{}};
    ['inc','ext'].forEach(k=>{if(typeof d[k]==='number'&&d[k]>=0)o[k]=d[k];});['from','ecoTo'].forEach(k=>{if(YM.test(d[k]||''))o[k]=d[k];});o.eco=d.eco?1:0;if(d.rate>=1&&d.rate<=10000)o.rate=+d.rate;if(Array.isArray(d.nd)){const f=d.nd.filter(x=>typeof x==='string'&&x.length<90).slice(-60);if(f.length)o.nd=f;}if(Array.isArray(d.fr)){const f=d.fr.filter(x=>YM.test(x)).slice(-24);if(f.length)o.fr=f;}
    Object.keys(d.m||{}).forEach(i=>{if(!/^m-[0-9a-z]+$/.test(i))return;const x=d.m[i]||{},r={};if(x.mx>0)r.mx=+x.mx;if(DT.test(x.by||''))r.by=x.by;if(x.n)r.n=String(x.n).slice(0,200);if(x.kp)r.kp=1;const op=opts(x.op);if(op.length){r.op=op;if(Number.isInteger(x.o)&&op[x.o])r.o=x.o;}if(DT.test(x.done||''))r.done=x.done;if(/^m-[0-9a-z]+$/.test(x.exp||''))r.exp=x.exp;o.m[i]=r;});
    return o;};
  async function load(){
    try{let d=null;const w=src();if(!w)return false;
      if(w==='c'){const g=await col.doc('plan').get();d=g.exists?g.data():null;}
      else d=JSON.parse(localStorage.getItem('whplan')||'null');
      ready=w;if(!d)return false;const n=norm(d);if(JSON.stringify(n)===JSON.stringify(PL))return false;PL=n;return true;
    }catch(e){return false;}
  }
  async function save(){
    if(!isR()){await load();if(!isR())return;}
    PL=norm(PL);render();
    try{if(typeof col!=='undefined'&&col)await col.doc('plan').set(PL);else localStorage.setItem('whplan',JSON.stringify(PL));}catch(e){try{setStatus('saveerr','bad');}catch(_){}}
  }
  const meta=id=>PL.m[id]||(PL.m[id]={});
  // obligations written in pounds: e.eg is what he typed, e.amt is always the rials every other page reads
  const rate=()=>PL.rate||140,toOmr=g=>Math.max(0.001,n3(g/rate()));
  async function setRate(v){if(!(v>=1&&v<=10000))return;PL.rate=Math.round(v*100)/100;await save();for(const i of Object.keys(exps)){const e=exps[i];if(e.eg>0&&e.amt!==toOmr(e.eg)){const k=clone(e);k.amt=toOmr(e.eg);await saveE(i,k);}}}

  /* ---------- a transfer logged on the family page pays the "family" obligation of that month, and is never counted twice ---------- */
  // with several such obligations, the money sent covers them in due order, fixed ones before changing ones, until it runs out (e.lo: the least a changing one needs)
  function famCov(m,r){
    const a=mlist('ou').filter(i=>mny[i].cat==='fam'&&mny[i].date.slice(0,7)===m),c={};if(!a.length)return c;
    const f=r.filter(x=>x.e.fam).sort((x,y)=>x.due.localeCompare(y.due)||(x.e.lo?1:0)-(y.e.lo?1:0)||y.e.amt-x.e.amt),d=mny[a[0]].date;let left=a.reduce((t,i)=>t+mny[i].amt,0);
    f.forEach(x=>{if(f.length===1||left>=(x.e.lo||x.e.amt)*0.97){c[x.id]=d;left=Math.max(0,left-x.e.amt);}});return c;
  }
  const ei0=expItems;expItems=function(m){const r=ei0.apply(this,arguments);if(!r.some(x=>x.e.fam))return r;const c=famCov(m,r);r.forEach(x=>{if(c[x.id]){x.cov=1;if(!x.pd)x.pd=c[x.id];}});return r;};
  const mv0=mvMonth;mvMonth=function(m){const r=mv0.apply(this,arguments);const c={};expItems(m).forEach(x=>{if(x.cov)c[x.id]=1;});return r.filter(x=>x.man||!c[x.id]);};

  /* ---------- the calculation ---------- */
  const incF=()=>PL.inc!=null?PL.inc:(+P.salary||0);
  const start=()=>{const a=PL.from||addM(thisM(),1),b=thisM();return a>b?a:b;};
  const ecoOn=m=>!!PL.eco&&(!PL.ecoTo||m<=PL.ecoTo);
  const amtOf=(e,m)=>ecoOn(m)&&typeof e.eco==='number'?e.eco:e.amt;
  const outOf=m=>n3(expItems(m).reduce((a,x)=>a+amtOf(x.e,m),0));
  function inOf(m){
    const base=n3(incF()+(PL.ext||0));if(m!==thisM())return base;
    return Math.max(base,n3(mlist('in').map(i=>mny[i]).filter(x=>x.date.slice(0,7)===m&&x.cat!=='loan').reduce((a,x)=>a+x.amt,0)));
  }
  function items(){
    const a={};
    mlist('gl').forEach(i=>{const g=mny[i],q=PL.m[i]||{};if(q.done)return;a[i]={id:i,k:'gl',t:g.title,tot:g.target,got:gdOf(i),by:g.date||'',q:q};});
    mlist('db').forEach(i=>{const d=mny[i],q=PL.m[i]||{};if(d.dir!=='they')return;a[i]={id:i,k:'db',t:d.who||'—',tot:d.amt,got:dpOf(i),by:d.due||q.by||'',q:q};});
    Object.keys(a).forEach(i=>{a[i].rem=Math.max(0,n3(a[i].tot-a[i].got));if(a[i].k==='db'&&a[i].rem<=0)delete a[i];});
    const o=PL.ord.filter(i=>a[i]);
    // new ones: debts first, then goals, dated before undated
    const rest=Object.keys(a).filter(i=>o.indexOf(i)<0).sort((x,y)=>(a[x].k==='db'?0:1)-(a[y].k==='db'?0:1)||(a[x].by||'9').localeCompare(a[y].by||'9'));
    return o.concat(rest).map(i=>a[i]);
  }
  const putIn=m=>mlist('gd').concat(mlist('dp').filter(i=>(mny[mny[i].debt]||{}).dir==='they')).map(i=>mny[i]).filter(x=>x.date.slice(0,7)===m).reduce((a,x)=>a+x.amt,0);
  function calc(){
    const it=items(),rem={},fin={},rows=[],m0=start();let m=m0,carry=0;
    it.forEach(x=>{rem[x.id]=x.rem;if(x.rem<=0)fin[x.id]='ok';});
    const open=()=>it.some(x=>rem[x.id]>0);
    for(let k=0;k<120&&(k<1||open());k++,m=addM(m,1)){
      const inn=inOf(m),out=outOf(m),av=n3(inn-out),had=m===thisM()?putIn(m):0;let pool=n3(carry+av-had),hold=0;const parts=[];
      // a coming month that is short (a first rent) is covered before anything goes to the list
      for(let j=1,c2=0,q=m;j<=3;j++){q=addM(q,1);c2+=inOf(q)-outOf(q);hold=Math.max(hold,-c2);}
      hold=n3(Math.min(Math.max(0,pool),hold));pool=n3(pool-hold);
      if(pool>0)it.forEach(x=>{if(!(rem[x.id]>0)||pool<=0)return;const g=n3(Math.min(rem[x.id],pool,x.q.mx>0?x.q.mx:Infinity));if(!(g>0))return;rem[x.id]=n3(rem[x.id]-g);pool=n3(pool-g);if(!(rem[x.id]>0))fin[x.id]=m;parts.push({x:x,a:g,f:!(rem[x.id]>0)});});
      carry=n3(pool+hold);rows.push({m:m,inn:inn,out:out,av:av,parts:parts,carry:carry,hold:hold});
    }
    // how much more a month is needed for the dates to hold
    let need=0,first=null;
    const dated=it.filter(x=>x.by&&x.rem>0);
    dated.forEach((x,i)=>{
      const bm=x.by.slice(0,7)<m0?m0:x.by.slice(0,7);let cum=0;it.slice(0,it.indexOf(x)+1).forEach(y=>{if(y===x||(y.by&&y.rem>0))cum+=y.rem;});
      let av=0,n=0;for(let q=m0;q<=bm&&n<120;q=addM(q,1)){av+=inOf(q)-outOf(q)-(q===thisM()?putIn(q):0);n++;}
      x.ex=Math.max(0,(cum-av)/n);x.late=!fin[x.id]||(fin[x.id]!=='ok'&&fin[x.id]>bm);
      need=Math.max(need,x.ex);if(x.late&&!first)first=x;});
    const up=v=>v>0.01?Math.ceil(v*2-1e-6)/2:0;
    return {it:it,fin:fin,rows:rows,need:up(need),first:first,firstNeed:first?up(first.ex):0,end:open()?'':(rows.filter(r=>r.parts.length).slice(-1)[0]||{m:''}).m,m0:m0};
  }
  // an instalment with a last month: from the month after, its amount is money to save
  const insts=()=>Object.keys(exps).map(i=>exps[i]).filter(e=>e.rec&&e.cat==='inst'&&YM.test(e.em||'')&&e.em>=(PL.from||'2027-01')&&e.amt>0&&(e.sm||'')<=e.em).map(e=>({t:e.title,em:e.em,fm:addM(e.em,1),a:n3(e.amt/(e.ev||1))})).sort((a,b)=>a.em.localeCompare(b.em));
  const freedIn=m=>insts().filter(x=>x.fm<=m);
  const sumF=a=>n3(a.reduce((r,x)=>r+x.a,0));
  // what is still to be moved this month: nothing once logged, and never more than the list can take
  function freeNow(){const m=thisM();if((PL.fr||[]).indexOf(m)>=0)return null;const f=freedIn(m);if(!f.length)return null;const sp=split(sumF(f)).parts,a=n3(sp.reduce((r,p)=>r+p.a,0));return a>0?{m:m,x:f.map(y=>y.t).join(sepc()),a:a,parts:sp}:null;}
  async function putParts(ps){for(const p of ps)await saveM(mid(),p.x.k==='db'?{k:'dp',debt:p.x.id,date:today(),amt:p.a,acc:mny[p.x.id].acc||''}:{k:'gd',goal:p.x.id,date:today(),amt:p.a,acc:''});}
  let frBusy=false;
  async function moveFree(){const F=freeNow();if(!F||frBusy||!isR())return;frBusy=true;try{PL.fr=(PL.fr||[]).concat(F.m).slice(-24);await save();await putParts(F.parts);}finally{frBusy=false;render();}}
  function freeBox(){
    const a=insts();if(!a.length)return '';const m=thisM(),F=freeNow();
    return h('div',{class:'lfBox',id:'plFr'},h('h3',{textContent:s('frT')}),h('div',{class:'sub',textContent:s('frS')}),
      F?h('div',{class:'plNow',style:'margin-top:8px'},h('div',{textContent:s('frN',{x:F.x,a:money(F.a),m:mName(F.m)})}),F.parts.map(p=>h('div',{class:'plNl',textContent:s(p.x.k==='db'?'dPay':'dSave',{t:p.x.t})+': '+money(p.a)})),h('button',{type:'button',class:'pri',style:'margin-top:8px',textContent:s('frB',{a:money(F.a)}),onclick:moveFree})):((PL.fr||[]).indexOf(m)>=0?h('div',{class:'okc',style:'margin-top:6px',textContent:s('frK',{m:mName(m)})}):''),
      a.map(x=>h('div',{class:'plFrR'},h('b',{textContent:(x.fm<=m?'✓ ':'')+x.t}),h('div',{class:'sub',textContent:x.fm<=m?s('frD',{a:money(x.a)}):s('frR',{e:mName(x.em),m:mName(x.fm),a:money(x.a)})}))),
      a.length>1?h('b',{class:'okc',textContent:s('frTt',{a:money(sumF(a))})}):'');
  }
  function split(a){const parts=[];let p=n3(a);items().forEach(x=>{if(p<=0||x.rem<=0)return;const g=n3(Math.min(x.rem,p,x.q.mx>0?x.q.mx:Infinity));p=n3(p-g);parts.push({x:x,a:g});});return {parts:parts,left:p};}

  /* ---------- page ---------- */
  const stat=(l,v,cls,sub)=>h('div',{class:'lfS '+(cls||'')},h('small',{textContent:l}),h('b',{textContent:v}),sub?h('span',{class:'sub',textContent:sub}):'');
  let dep='',depP=null,depMsg='',all=false,ed='',obM='',nf={t:'',a:'',by:''},of={t:'',a:'',d:1,l:'om',f:false,em:'',c:'om',r:'1'},nMsg='',oMsg='';
  function move(id,by){const o=items().map(x=>x.id),i=o.indexOf(id),j=i+by;if(j<0||j>=o.length)return;o.splice(j,0,o.splice(i,1)[0]);PL.ord=o;save();}
  async function bought(x){
    const q=meta(x.id);q.done=today();
    if(!q.kp){const id=mid();q.exp=id;await saveM(id,{k:'ou',date:today(),amt:n3(x.tot),acc:'',cat:'shopping',note:(x.t+(q.op&&q.op[q.o]?' — '+q.op[q.o].t:'')).slice(0,120)});}
    await save();try{if(window.WHok)WHok();}catch(e){}
  }
  async function unbuy(id){const q=meta(id),e=q.exp;delete q.done;delete q.exp;if(e&&mny[e])await delM([e]);await save();}
  async function pick(id,i){const q=meta(id),o=(q.op||[])[i];if(!o)return;q.o=i;const g=clone(mny[id]);g.target=o.a;await saveM(id,g);await save();}
  let no={t:'',a:'',u:''};
  function optBox(x){
    const op=x.q.op||[];if(x.k!=='gl'||(!op.length&&ed!==x.id))return '';
    return h('div',{class:'plE plOp'},op.length?[h('b',{textContent:s('oT2')}),h('div',{class:'sub',textContent:s('oS2')})]:'',
      op.map((o,i)=>h('div',{class:'plOr'+(x.q.o===i?' sel':'')},
        h('label',{},h('input',{type:'radio',name:'plo-'+x.id,checked:x.q.o===i,onchange:()=>pick(x.id,i)}),h('span',{class:'plOn'},h('b',{textContent:o.t}),o.n?h('span',{class:'sub',textContent:o.n}):''),h('b',{textContent:money(o.a)})),
        h('div',{class:'row'},o.u?h('a',{href:o.u,target:'_blank',rel:'noopener noreferrer',textContent:s('oLk')+' ↗'}):'',
          ed===x.id?h('button',{type:'button',textContent:s('iDel'),onclick:ev=>cf2(ev.currentTarget,()=>{const q=meta(x.id);q.op.splice(i,1);if(q.o===i)delete q.o;else if(q.o>i)q.o--;save();})}):''))),
      ed===x.id?h('div',{},h('div',{class:'grid2',style:'margin-top:8px'},fld(s('aN'),h('input',{type:'text',maxLength:60,value:no.t,oninput:e=>{no.t=e.target.value;}})),fld(s('iAmt'),h('input',{type:'number',min:0,step:0.5,inputmode:'decimal',value:no.a,oninput:e=>{no.a=e.target.value;}})),fld(s('oLkL'),h('input',{type:'url',value:no.u,oninput:e=>{no.u=e.target.value.trim();}}))),
        h('button',{type:'button',style:'margin-top:8px',textContent:'+ '+s('oAdd'),onclick:()=>{if(!no.t.trim()||!(+no.a>0))return;const q=meta(x.id);q.op=(q.op||[]).concat({t:no.t.trim(),a:+no.a,u:no.u});no={t:'',a:'',u:''};save();}})):'');
  }
  function itemRow(x,i,n,C){
    const f=C.fin[x.id],p=Math.min(100,x.tot>0?x.got/x.tot*100:0),rdy=x.rem<=0;
    const st=rdy?s('iReady'):(!f?s('iNo'):s('iFin',{m:mName(f)}));
    const ar=(tx,l,d,off)=>h('button',{type:'button',class:'plA',title:l,ariaLabel:l+': '+x.t,textContent:tx,disabled:off,onclick:()=>move(x.id,d)});
    const ob=optBox(x),box=h('div',{class:'plI'+(rdy?' rdy':'')},
      h('div',{class:'plN',textContent:String(i+1)}),
      h('div',{class:'plB'},
        h('div',{class:'row sp'},h('b',{textContent:x.t}),h('b',{textContent:money(x.tot)})),
        h('div',{class:'pbar'},h('i',{class:'okc',style:'width:'+p.toFixed(1)+'%'})),
        h('div',{class:'plM'},x.k==='db'?h('span',{class:'tag',textContent:s('iDebt')}):'',x.got>0?h('span',{textContent:s('iOf',{a:money(x.got),b:money(x.tot)})}):'',
          h('span',{class:rdy?'okc':(f?'':'bad'),textContent:st}),x.by&&!rdy?h('span',{class:x.late?'wrn':'',textContent:s(x.late?'iLate':'iBy',{m:mName(x.by.slice(0,7))})}):''),
        x.q.n?h('div',{class:'sub',textContent:x.q.n}):''),
      h('div',{class:'plC'},ar('▲',s('iUp'),-1,i===0),ar('▼',s('iDn'),1,i===n-1),h('button',{type:'button',class:'plA',title:s('iEd'),ariaLabel:s('iEd')+': '+x.t,textContent:'✎',onclick:()=>{ed=ed===x.id?'':x.id;no={t:'',a:'',u:''};render();}})),ob);
    if(ed!==x.id&&!(rdy&&x.k==='gl'))return box;
    const acts=x.k==='gl'?[h('button',{type:'button',class:rdy?'pri':'',textContent:s(x.q.kp?'iKeep':'iBuy'),onclick:ev=>cf2(ev.currentTarget,()=>bought(x))})]:[];
    if(ed!==x.id){box.append(h('div',{class:'plE'},h('div',{class:'row'},acts)));return box;}
    const g=x.k==='gl'?mny[x.id]:null;
    if(g)acts.push(h('button',{type:'button',textContent:s('iDel'),onclick:ev=>cf2(ev.currentTarget,async()=>{delete PL.m[x.id];PL.ord=PL.ord.filter(y=>y!==x.id);ed='';await delM([x.id].concat(mlist('gd').filter(y=>mny[y].goal===x.id)));await save();})}));
    box.append(h('div',{class:'plE'},h('div',{class:'grid2'},
      g?fld(s('iAmt'),num(g.target,v=>{if(v>0){const k=clone(g),q=x.q;k.target=v;if(q.op&&q.op[q.o]&&q.op[q.o].a!==v){delete q.o;save();}saveM(x.id,k);}})):'',
      fld(s('iByL'),h('input',{type:'date',value:x.by,onchange:e=>{const v=e.target.value||'',k=clone(mny[x.id]);if(g)k.date=v;else k.due=v;saveM(x.id,k);}})),
      fld(s('iMx'),num(x.q.mx||'',v=>{const q=meta(x.id);if(v>0)q.mx=v;else delete q.mx;save();})),
      fld(s('iNt'),h('input',{type:'text',maxLength:200,value:x.q.n||'',onchange:e=>{meta(x.id).n=e.target.value.trim();save();}}))),
      h('div',{class:'row',style:'margin-top:8px'},acts),h('div',{class:'sub',textContent:g?(x.q.kp?'':s('iBuyN')):s('iDebtN')})));
    return box;
  }
  const gOpen={};
  function obBox(){
    const m=obM&&obM>=thisM()?obM:(obM||start()),its=expItems(m).filter(x=>x.e.cat!=='daily');
    const grp=lo=>{const a=its.filter(x=>(x.e.loc==='eg'?'eg':'om')===lo),tot=a.reduce((r,x)=>r+amtOf(x.e,m),0);
      return h('details',{class:'plG',open:!!gOpen[lo],ontoggle:e=>{gOpen[lo]=e.currentTarget.open;}},h('summary',{},h('span',{class:'plN',textContent:lo==='om'?'1':'2'}),h('span',{class:'plOt'},h('b',{textContent:s(lo+'T')}),a.length?h('span',{class:'sub',textContent:s('gPd',{a:a.filter(x=>x.pd).length,n:a.length})}):''),h('b',{textContent:money(tot)})),
        a.length>1?h('div',{class:'sub',textContent:s('oSumN',{x:a.map(x=>x.e.title+(priv?'':' '+n3(amtOf(x.e,m)))).join(' + ')})}):'',
        a.length?a.map(x=>{const e=x.e,ec=ecoOn(m)&&typeof e.eco==='number';
          return h('div',{class:'plO'+(x.pd?' pd':'')},
            h('input',{type:'checkbox',checked:!!x.pd,disabled:!!(x.cov&&!(e.paid||{})[e.rec?m:'o']),ariaLabel:e.title,onchange:()=>togPaid(x.id,m)}),
            h('div',{class:'plOt'},h('b',{textContent:e.title}),h('span',{class:'sub',textContent:[e.rec?s('oDay',{d:e.day||1}):s('oOnce')+' '+e.date,e.ev>1?s('oEv',{n:e.ev}):'',e.em?s('oTo',{m:mName(e.em)}):'',e.note||''].filter(Boolean).join(' • ')})),
            h('label',{class:'plV'+(ec?' off':'')},h('small',{textContent:s(e.eg>0?'oEgp':'oAmt')}),e.eg>0?num(e.eg,v=>{if(v>0){const k=clone(exps[x.id]);k.eg=v;k.amt=toOmr(v);saveE(x.id,k);}},86):num(e.amt,v=>{if(v>0){const k=clone(exps[x.id]);k.amt=v;saveE(x.id,k);}},86)),
            e.eg>0?h('div',{class:'plV'},h('small',{textContent:s('oAmt')}),h('b',{textContent:money(e.amt)})):'',
            e.rec&&(PL.eco||typeof e.eco==='number')?h('label',{class:'plV'+(ec?'':' off')},h('small',{textContent:s('oEco')}),num(e.eco,v=>{const k=clone(exps[x.id]);if(v==null)delete k.eco;else k.eco=v;saveE(x.id,k);},86)):'',
            h('div',{class:'row plOb'},e.fam&&!x.pd?h('button',{type:'button',textContent:'💌 '+s('oFam'),onclick:()=>go('fam')}):'',
              h('button',{type:'button',textContent:e.rec?s('oStop'):s('iDel'),onclick:ev=>cf2(ev.currentTarget,()=>{if(!e.rec||(e.sm||'')>=m){delE(x.id);return;}const k=clone(exps[x.id]);k.em=addM(m,-1);saveE(x.id,k);})})));}):h('div',{class:'mut',textContent:s('oNone')}));};
    const sv=its.reduce((r,x)=>r+x.e.amt-amtOf(x.e,m),0),sel=h('select',{onchange:e=>{of.l=e.target.value;}},h('option',{value:'om',textContent:s('om')}),h('option',{value:'eg',textContent:s('eg')}));sel.value=of.l;
    const pickS=(k,o)=>{const x=h('select',{onchange:e=>{of[k]=e.target.value;}},o.map(v=>h('option',{value:v[0],textContent:v[1]})));x.value=of[k];return x;};
    const nb=d=>h('button',{type:'button',class:'lfNb',ariaLabel:mName(addM(m,d)),textContent:(lang==='ar')===(d<0)?'›':'‹',onclick:()=>{obM=addM(m,d);render();}});
    return h('div',{class:'lfBox',id:'plOb'},h('div',{class:'row sp'},h('h3',{textContent:s('oT')}),h('div',{class:'row lfMp'},nb(-1),h('b',{textContent:mName(m)}),nb(1))),
      h('div',{class:'sub',textContent:s('gOpen')}),dupBox(),grp('om'),grp('eg'),
      h('div',{class:'sum'},h('b',{textContent:s('oTot')}),h('b',{class:'bad',textContent:money(outOf(m))})),sv>0?h('div',{class:'sub okc',textContent:s('sEcoN',{a:money(sv),m:mName(m)})}):'',
      its.some(x=>x.e.fam)?h('div',{class:'sub',textContent:'💌 '+s(its.filter(x=>x.e.fam).length>1?'oFamP':'oFamN')}):'',
      Object.keys(exps).some(i=>exps[i].eg>0)?h('div',{class:'plE',style:'margin-top:12px'},h('div',{class:'row',style:'align-items:flex-end'},fld(s('oRate'),h('input',{type:'number',min:1,step:0.01,inputmode:'decimal',value:rate(),style:'width:110px',onchange:e=>setRate(parseFloat(e.target.value))})),
        P.famRate>0&&Math.abs(P.famRate-rate())>0.05?h('button',{type:'button',textContent:s('oRateL',{r:P.famRate}),onclick:()=>setRate(+P.famRate)}):''),h('div',{class:'sub',textContent:s('oRateN')})):'',
      h('details',{open:!!(oMsg||of.t)},h('summary',{textContent:'+ '+s('oA')}),h('div',{class:'grid2'},
        fld(s('oN'),h('input',{type:'text',maxLength:60,value:of.t,oninput:e=>{of.t=e.target.value;}})),fld(s('oAmt'),h('input',{type:'number',min:0,step:0.5,inputmode:'decimal',value:of.a,oninput:e=>{of.a=e.target.value;}})),
        fld(s('oD'),h('input',{type:'number',min:1,max:31,value:of.d,oninput:e=>{of.d=e.target.value;}})),fld(s('oCur'),pickS('c',[['om',s('oRial')],['eg',s('oPnd')]])),fld(s('oRep'),pickS('r',[['1',s('oM1')],['2',s('oEv',{n:2})],['3',s('oEv',{n:3})],['6',s('oEv',{n:6})],['0',s('oOnce')]])),fld(s('oW'),sel),fld(s('oEnd'),h('input',{type:'month',value:of.em,onchange:e=>{of.em=e.target.value;}})),
        h('label',{class:'lfCk'},h('input',{type:'checkbox',checked:of.f,onchange:e=>{of.f=e.target.checked;}}),h('span',{textContent:s('oF')}))),
        h('div',{class:'row',style:'margin-top:8px'},h('button',{type:'button',class:'pri',textContent:s('aB'),onclick:()=>{const a=parseFloat(of.a);if(!of.t.trim()||!(a>0)){oMsg=s('aBad');render();return;}
          const dy=Math.min(31,Math.max(1,+of.d||1)),e={title:of.t.trim(),cat:'commit',amt:of.c==='eg'?toOmr(a):n3(a),rec:of.r!=='0',note:'',paid:{},cd:today(),loc:of.l};if(of.c==='eg')e.eg=n3(a);if(of.f)e.fam=1;
          if(e.rec){e.day=dy;e.sm=m;if(+of.r>1)e.ev=+of.r;if(YM.test(of.em)&&of.em>=m)e.em=of.em;}else e.date=m+'-'+String(Math.min(dy,dim(m))).padStart(2,'0');
          of={t:'',a:'',d:1,l:of.l,f:false,em:'',c:of.c,r:'1'};oMsg='';saveE('e-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),e);}}),h('span',{class:'lfMsg bad',textContent:oMsg}))));
  }
  // a one-time home payment (the first rent) is an obligation, but it is also one of the things on the way: shown in its place, after the steps wanted by that month
  function withRent(C){
    const rows=C.it.map((x,i)=>itemRow(x,i,C.it.length,C)),at={};
    Object.keys(exps).forEach(i=>{const e=exps[i];if(e.rec||e.cat!=='home'||e.loc==='eg'||(e.paid||{}).o||!e.date||e.date.slice(0,7)<thisM())return;
      let k=-1;C.it.forEach((x,j)=>{if(x.by&&x.by.slice(0,7)<=e.date.slice(0,7))k=j;});
      (at[k]=at[k]||[]).push(h('div',{class:'plI plRt'},h('div',{class:'plN',textContent:'🏠'}),h('div',{class:'plB'},h('div',{class:'row sp'},h('b',{textContent:e.title}),h('b',{textContent:money(e.amt)})),h('div',{class:'sub',textContent:s('iBy',{m:mName(e.date.slice(0,7))})+' • '+s('iRent')}))));});
    const o=(at[-1]||[]).slice();rows.forEach((r,j)=>{o.push(r);(at[j]||[]).forEach(z=>o.push(z));});return o;
  }
  function render(){
    const c=$('#plCard');if(!c||sec!=='plan')return;
    // never rebuild under his fingers: a background sync must not wipe what he is typing
    const ae=document.activeElement;if(ae&&c.contains(ae)&&/^(INPUT|SELECT)$/.test(ae.tagName)&&ae.type!=='checkbox'&&render.bg)return;
    const C=calc(),r0=C.rows[0],rows=all?C.rows:C.rows.slice(0,6);
    const now=h('div',{class:'plNow'},h('b',{textContent:s('nowT',{m:mName(r0.m)})}),
      !C.it.length?h('div',{textContent:s('nowEmpty')}):(r0.parts.length?r0.parts.map(p=>h('div',{class:'plNl',textContent:s(p.x.k==='db'?'nowPay':'nowSave',{t:p.x.t,a:money(p.a)})})):h('div',{class:r0.carry<0?'bad':'',textContent:r0.carry<0?s('nowNone',{m:mName(r0.m),a:money(-r0.carry)}):s('okAll')})),
      C.it.some(x=>x.by&&x.rem>0)?(C.first?[h('div',{class:'wrn',textContent:s('needT',{t:C.first.t,a:money(C.firstNeed)})}),C.need>C.firstNeed?h('div',{class:'wrn',textContent:s('need',{a:money(C.need)})}):'']:h('div',{class:'okc',textContent:s('okAll')})):'');
    const depBox=h('div',{class:'lfBox'},h('h3',{textContent:s('dT')}),h('div',{class:'sub',textContent:s('dS')}),
      h('div',{class:'row',style:'margin-top:8px'},h('input',{type:'number',min:0,step:0.5,inputmode:'decimal',ariaLabel:s('dT'),value:dep,style:'width:130px',oninput:e=>{dep=e.target.value;}}),
        h('button',{type:'button',class:'pri',textContent:s('dB'),onclick:()=>{const a=parseFloat(dep);depMsg='';if(!(a>0)){depMsg='!'+s('dBad');depP=null;}else depP=split(a);render();}}),
        h('span',{class:'lfMsg '+(depMsg[0]==='!'?'bad':'ok'),textContent:depMsg.replace(/^!/,'')})),
      depP?h('div',{class:'plSp'},depP.parts.map(p=>h('div',{class:'row sp'},h('span',{textContent:s(p.x.k==='db'?'dPay':'dSave',{t:p.x.t})}),h('b',{textContent:money(p.a)}))),depP.left>0?h('div',{class:'sub',textContent:s('dLeft',{a:money(depP.left)})}):'',
        h('div',{class:'row',style:'margin-top:8px'},depP.parts.length?h('button',{type:'button',class:'pri',textContent:s('dOk'),onclick:async()=>{const ps=depP.parts;depP=null;dep='';depMsg=s('dDone');await putParts(ps);depMsg='';}}):'',
          h('button',{type:'button',textContent:s('dNo'),onclick:()=>{depP=null;render();}}))):'');
    const done=mlist('gl').filter(i=>(PL.m[i]||{}).done);
    c.replaceChildren(h('h2',{style:'margin:0 0 2px',textContent:s('T')}),h('div',{class:'sub',style:'margin-bottom:12px',textContent:s('S')}),
      note?h('div',{class:'lfMsg ok',style:'margin-bottom:10px',textContent:note}):'',
      now,
      h('div',{class:'lfStats'},stat(s('inc'),money(r0.inn),'c1',mName(r0.m)),stat(s('out'),money(r0.out),'c4',['om','eg'].map(l=>s(l)+' '+money(expItems(r0.m).filter(x=>(x.e.loc==='eg'?'eg':'om')===l).reduce((a,x)=>a+amtOf(x.e,r0.m),0))).join(' • ')),stat(s('left'),money(r0.av),r0.av<0?'bad':'okc',mName(r0.m)),C.it.length?stat(s('end'),C.end?mName(C.end):'—','c2',C.end?'':s('never')):''),
      obBox(),
      h('div',{class:'lfBox',id:'plIt'},h('h3',{class:'plH'},h('span',{class:'plN',textContent:'3'}),s('iT')),h('div',{class:'sub',textContent:s('iS')}),C.it.length?withRent(C):h('div',{class:'mut',textContent:s('iNone')}),
        done.length?h('details',{},h('summary',{textContent:s('iDoneL')+' ('+done.length+')'}),done.map(i=>h('div',{class:'row sp',style:'padding:6px 0'},h('span',{textContent:'✓ '+mny[i].title+' • '+PL.m[i].done}),h('button',{type:'button',textContent:s('iBack'),onclick:()=>unbuy(i)})))):'',
        h('details',{open:!!(nMsg||nf.t)},h('summary',{textContent:'+ '+s('aT')}),h('div',{class:'grid2'},fld(s('aN'),h('input',{type:'text',maxLength:60,value:nf.t,oninput:e=>{nf.t=e.target.value;}})),fld(s('iAmt'),h('input',{type:'number',min:0,step:0.5,inputmode:'decimal',value:nf.a,oninput:e=>{nf.a=e.target.value;}})),fld(s('iByL'),h('input',{type:'date',value:nf.by,onchange:e=>{nf.by=e.target.value;}}))),
          h('div',{class:'row',style:'margin-top:8px'},h('button',{type:'button',class:'pri',textContent:s('aB'),onclick:async()=>{const a=parseFloat(nf.a);if(!nf.t.trim()||!(a>0)){nMsg=s('aBad');render();return;}
            const id=mid();PL.ord=items().map(x=>x.id).concat(id);const g={k:'gl',title:nf.t.trim().slice(0,60),target:n3(a),date:nf.by};nf={t:'',a:'',by:''};nMsg='';await saveM(id,g);await save();}}),h('span',{class:'lfMsg bad',textContent:nMsg})))),
      freeBox(),
      depBox,
      h('div',{class:'lfBox'},h('h3',{textContent:s('mT')}),
        h('div',{class:'plR'},rows.map(r=>h('div',{class:'plMr'},h('div',{class:'row sp'},h('b',{textContent:mName(r.m)}),h('b',{class:r.av<0?'bad':'okc',textContent:money(r.av)})),
          h('div',{class:'sub',textContent:s('mI')+' '+money(r.inn)+' • '+s('mO')+' '+money(r.out)}),r.av>0&&freedIn(r.m).length?h('div',{class:'sub okc',textContent:s('frM',{a:money(Math.min(r.av,sumF(freedIn(r.m))))})}):'',
          r.parts.map(p=>h('div',{class:'row sp plP'},h('span',{textContent:(p.f?'✓ ':'')+p.x.t}),h('span',{textContent:money(p.a)}))),r.hold>0?h('div',{class:'sub',textContent:s('mKeep',{a:money(r.hold)})}):'',r.carry<0?h('div',{class:'bad',textContent:s('mShort',{a:money(-r.carry)})}):''))),
        C.rows.length>6?h('button',{type:'button',style:'margin-top:8px',textContent:all?s('mLess'):s('mAll',{n:C.rows.length}),onclick:()=>{all=!all;render();}}):''),
      h('div',{class:'lfBox'},h('h3',{textContent:s('sT')}),h('div',{class:'grid2'},
        fld(s('sInc'),num(incF()||'',v=>{PL.inc=v==null?undefined:v;save();})),fld(s('sExt'),num(PL.ext||'',v=>{PL.ext=v||0;save();})),
        fld(s('sFrom'),h('input',{type:'month',value:PL.from||addM(thisM(),1),onchange:e=>{if(e.target.value){PL.from=e.target.value;save();}}})),
        fld(s('sEcoTo'),h('input',{type:'month',value:PL.ecoTo||'',onchange:e=>{PL.ecoTo=e.target.value;save();}})),
        h('label',{class:'lfCk'},h('input',{type:'checkbox',checked:!!PL.eco,onchange:e=>{PL.eco=e.target.checked?1:0;save();}}),h('span',{textContent:s('sEco')}))),
        h('div',{class:'sub',style:'margin-top:8px',textContent:s('sN')})));
  }
  const renderBg=()=>{render.bg=true;try{render();}finally{render.bg=false;}};
  function report(){
    const K=window.WHRepKit;if(!K)return '';const C=calc(),m=C.m0,E=K.E,B=K.B,ob=expItems(m).filter(x=>x.e.cat!=='daily');
    const tb=(hd,rs)=>'<table><thead><tr>'+hd.map(x=>'<th>'+E(x)+'</th>').join('')+'</tr></thead><tbody>'+(rs.join('')||'<tr><td colspan="'+hd.length+'">'+E(s('oNone'))+'</td></tr>')+'</tbody></table>';
    return K.doc(s('rep'),'<div class="rp2">'+K.head(s('rep'),t('title'),mName(m))+'<div class="ks">'+K.kk(s('inc'),money(C.rows[0].inn))+K.kk(s('out'),money(C.rows[0].out))+K.kk(s('left'),money(C.rows[0].av))+K.kk(s('end'),C.end?mName(C.end):'—')+'</div>'
      +'<h3>'+E(s('oT'))+'</h3>'+tb([s('oN'),s('oW'),s('oAmt')],ob.map(x=>'<tr><td>'+E(x.e.title)+'</td><td>'+E(s(x.e.loc==='eg'?'eg':'om'))+'</td><td class="n">'+B(money(amtOf(x.e,m)))+'</td></tr>'))
      +'<h3>'+E(s('iT'))+'</h3>'+tb(['#',s('aN'),s('iAmt'),t('expLeft'),s('iByL'),s('end')],C.it.map((x,i)=>'<tr><td>'+(i+1)+'</td><td>'+E(x.t)+'</td><td class="n">'+B(money(x.tot))+'</td><td class="n">'+B(money(x.rem))+'</td><td>'+E(x.by?mName(x.by.slice(0,7)):'—')+'</td><td>'+E(x.rem<=0?s('iReady'):(C.fin[x.id]?mName(C.fin[x.id]):'—'))+'</td></tr>'))
      +'<h3>'+E(s('mT'))+'</h3>'+tb([s('mM'),s('mI'),s('mO'),s('mL'),s('mG')],C.rows.slice(0,24).map(r=>'<tr><td>'+E(mName(r.m))+'</td><td class="n">'+B(money(r.inn))+'</td><td class="n">'+B(money(r.out))+'</td><td class="n">'+B(money(r.av))+'</td><td>'+E(r.parts.map(p=>p.x.t+' '+money(p.a)).join(sepc()))+'</td></tr>'))+'</div>');
  }
  function homeChip(){
    const x=$('#lfHome');if(!x||sec!=='dash')return;const o=$('#plHome');if(o)o.remove();
    const n=items().find(y=>y.rem>0);const f0=$('#plHomeF');if(f0)f0.remove();if(!n)return;x.hidden=false;const F=freeNow();if(F)x.append(h('button',{type:'button',class:'lfHi',id:'plHomeF',textContent:s('frH',{x:F.x,a:money(F.a)}),onclick:()=>{go('plan');const e=$('#plFr');if(e)e.scrollIntoView({block:'center'});}}));
    x.append(h('button',{type:'button',class:'lfHi',id:'plHome',textContent:s('home',{t:n.t,a:money(n.rem)}),onclick:()=>go('plan')}));
  }

  /* ---------- data sent as a private link ("fin" part of the update code). Something already logged by hand is kept, not doubled ---------- */
  const nz=x=>String(x||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
  const words=x=>nz(x).split(/[^\w\u0621-\u064A]+/).filter(w=>w.length>2);
  const share=(a,b)=>{const w=words(b);return words(a).some(x=>w.indexOf(x)>=0);};
  const S=(v,n)=>String(v==null?'':v).slice(0,n);
  // the same obligation under two entries (typed by hand and sent in a link, or an old name and a new one)
  const GEN=['فاتوره','اشتراك','قسط','ايجار','شحن','مصاريف','مصروف','تحويل','شهري','شهر','bill','monthly','rent','subscription'];
  const TEL=['تليفون','تلفون','موبايل','محمول','اوريدو','ooredoo','phone','mobile'];
  const keyW=x=>words(x).map(w=>w.length>4?w.replace(/^ال/,''):w).map(w=>TEL.indexOf(w)>=0?'tel':w).filter(w=>GEN.indexOf(w)<0);
  const near=(a,b)=>Math.abs(a-b)<=0.4*Math.max(a,b);
  const alike=(a,b)=>(a.loc==='eg')===(b.loc==='eg')&&(a.cat==='inst')===(b.cat==='inst')&&near(a.amt,b.amt)&&(nz(a.title).trim()===nz(b.title).trim()||keyW(a.title).some(w=>keyW(b.title).indexOf(w)>=0));
  // "id" gives way to the entry e: months before e starts stay as they were, months ticked after that move to e
  async function giveWay(id,e){
    const k=clone(exps[id]),last=addM(e.sm,-1);e.paid=e.paid||{};
    Object.keys(k.paid||{}).forEach(m=>{if(m>=e.sm){if(!e.paid[m])e.paid[m]=k.paid[m];delete k.paid[m];}});if(k.acc&&!e.acc)e.acc=k.acc;
    if((k.sm||'')<=last){if(!k.em||k.em>last)k.em=last;await saveE(id,k);}else await delE(id);
  }
  const live=()=>Object.keys(exps).filter(i=>{const e=exps[i];return e.rec&&e.cat!=='daily'&&(!e.em||e.em>=thisM());});
  const over=(a,b)=>(!a.em||a.em>=(b.sm||''))&&(!b.em||b.em>=(a.sm||''));
  function dups(){
    const a=live(),r=[];a.forEach((i,n)=>a.slice(n+1).forEach(j=>{const x=exps[i],y=exps[j];if(!over(x,y)||!(alike(x,y)||((x.loc==='eg')===(y.loc==='eg')&&x.cat===y.cat&&Math.abs(x.amt-y.amt)<0.0005&&!(i.indexOf('e-pl')===0&&j.indexOf('e-pl')===0))))return;
      const k=[i,j].sort().join('|');if((PL.nd||[]).indexOf(k)<0)r.push({k:k,a:i,b:j});}));return r;
  }
  function dupBox(){
    const D=dups();if(!D.length)return '';
    const keep=(i,j)=>async()=>{const e=clone(exps[i]);if(!e.sm)e.sm=thisM();await giveWay(j,e);await saveE(i,e);render();};
    return h('div',{class:'plNow',id:'plDup',style:'margin:8px 0'},h('b',{textContent:s('dpT')}),h('div',{class:'sub',textContent:s('dpS')}),D.slice(0,4).map(d=>h('div',{class:'plFrR'},[d.a,d.b].map(i=>h('div',{class:'row sp'},h('span',{textContent:exps[i].title+' • '+s('oDay',{d:exps[i].day||1})}),h('b',{textContent:money(exps[i].amt)}))),
      h('div',{class:'row',style:'margin-top:6px;gap:6px;flex-wrap:wrap'},[[d.a,d.b],[d.b,d.a]].map(p=>h('button',{type:'button',textContent:s('dpK',{t:exps[p[0]].title+' ('+money(exps[p[0]].amt)+')'}),onclick:keep(p[0],p[1])})),h('button',{type:'button',textContent:s('dpN'),onclick:()=>{PL.nd=(PL.nd||[]).concat(d.k);save();}})))));
  }
  function readFin(f){
    if(!f||typeof f!=='object')return null;const r={exp:[],it:[]},key=v=>/^[a-z0-9]{1,16}$/.test(v||'');if(f.rate>=1&&f.rate<=10000)r.rate=+f.rate;if(f.re){r.re=1;r.rm=(f.rm||[]).filter(key).map(k=>'e-pl'+k);}
    (f.exp||[]).forEach(x=>{if(!x||!key(x.k)||!x.t)return;if(x.g>0)x=Object.assign({},x,{a:n3(x.g/(r.rate||rate()))});if(!(x.a>0))return;const e={title:S(x.t,80),cat:['inst','commit','home'].indexOf(x.c)>=0?x.c:'commit',amt:n3(x.a),note:S(x.n,200),paid:{},cd:today(),loc:x.l==='eg'?'eg':'om'};
      if(DT.test(x.dt||'')){e.rec=false;e.date=x.dt;}else{e.rec=true;e.day=Math.min(31,Math.max(1,+x.d||1));e.sm=YM.test(x.sm||'')?x.sm:thisM();if(YM.test(x.em||''))e.em=x.em;}
      if(x.g>0){e.eg=n3(x.g);if(x.lo>0)e.lo=n3(x.lo/(r.rate||rate()));}if(e.rec&&x.ev>1&&x.ev<=12)e.ev=Math.round(x.ev);if(x.f)e.fam=1;if(typeof x.e==='number'&&x.e>=0)e.eco=n3(x.e);const o={id:'e-pl'+x.k,e:e};if(e.rec&&Array.isArray(x.one))o.one=x.one.filter(w=>typeof w==='string'&&w.length>2).slice(0,12).map(nz);r.exp.push(o);});
    (f.it||[]).forEach(x=>{if(!x||!key(x.k)||!x.t||!(x.a>0))return;const by=DT.test(x.by||'')?x.by:'',m={};if(x.mx>0)m.mx=n3(x.mx);if(x.n)m.n=S(x.n,200);if(x.kp)m.kp=1;if(by)m.by=by;
      const op=opts(x.o);if(op.length){m.op=op;m.o=Math.max(0,op.findIndex(o=>Math.abs(o.a-x.a)<0.0005));}
      r.it.push({id:'m-pl'+x.k,m:m,up:x.up?1:0,v:x.r==='db'?{k:'db',who:S(x.t,60),dir:'they',amt:n3(x.a),date:today(),due:by,acc:'',note:''}:{k:'gl',title:S(x.t,60),target:n3(x.a),date:by}});});
    ['inc','ext'].forEach(k=>{if(f[k]>=0)r[k]=+f[k];});['from','ecoTo'].forEach(k=>{if(YM.test(f[k]||''))r[k]=f[k];});
    return r.exp.length||r.it.length?r:null;
  }
  async function applyFin(r){
    for(let i=0;i<60;i++){await load();if(isR())break;await new Promise(z=>setTimeout(z,1000));}
    if(!isR())throw new Error('sync');
    const had=[],ord=[],one=[];
    // "re": a newer version of his plan. Obligations are brought to the new amounts and months (what he ticked as paid stays), the listed old ones go,
    // the steps take the new order and dates, and a step he had deleted or finished is not brought back.
    const mineB=r.re&&Object.keys(mny).some(i=>i.indexOf('m-pl')===0&&i!=='m-pllaptop');
    if(r.rate&&(r.re||!PL.rate))PL.rate=r.rate;
    if(r.re)for(const i of r.rm)if(exps[i]){if(Object.keys(exps[i].paid||{}).length&&exps[i].rec){const k=clone(exps[i]);k.em=Object.keys(k.paid).sort().pop();await saveE(i,k);}else await delE(i);}
    for(const x of r.exp){
      // "one": this obligation must stand alone, so other names of it give way
      if(x.one){const e=clone(x.e),c=exps[x.id];if(c){e.paid=clone(c.paid||{});e.cd=c.cd||e.cd;if(c.acc)e.acc=c.acc;}
        for(const i of live())if(i!==x.id&&i.indexOf('e-pl')!==0&&exps[i].loc!=='eg'===(e.loc!=='eg')&&exps[i].cat!=='inst'&&near(exps[i].amt,e.amt)&&x.one.some(w=>nz(exps[i].title).indexOf(w)>=0))await giveWay(i,e);
        // the same bill typed as a one-time payment in a month this one already covers
        for(const i of Object.keys(exps)){const o=exps[i],m=(o.date||'').slice(0,7);if(o.rec||!m||m<e.sm||o.loc==='eg'||!near(o.amt,e.amt)||!x.one.some(w=>nz(o.title).indexOf(w)>=0))continue;if((o.paid||{}).o&&!e.paid[m])e.paid[m]=o.paid.o;await delE(i);}
        await saveE(x.id,e);one.push(s('impOne',{t:e.title,a:money(e.amt),d:e.day}));continue;}
      // a newer plan with an amount he had under his own entry: that entry gives way, otherwise both would show
      if(r.re&&x.e.rec){const e=clone(x.e),c=exps[x.id];if(c)e.paid=clone(c.paid||{});let n=0;for(const i of live())if(i!==x.id&&i.indexOf('e-pl')!==0&&alike(exps[i],e)){await giveWay(i,e);n++;}
        if(n){e.cd=(c&&c.cd)||e.cd;if(c&&c.acc)e.acc=c.acc;await saveE(x.id,e);continue;}}
      if(exps[x.id]){if(r.re){const k=clone(x.e);k.paid=exps[x.id].paid||{};k.cd=exps[x.id].cd||k.cd;if(exps[x.id].acc)k.acc=exps[x.id].acc;await saveE(x.id,k);}continue;}
      const old=x.e.rec&&Object.keys(exps).find(i=>exps[i].rec&&!exps[i].em&&Math.abs(exps[i].amt-x.e.amt)<0.0005&&share(exps[i].title,x.e.title));
      if(old){const k=clone(exps[old]);k.loc=x.e.loc;if(x.e.fam)k.fam=1;if(x.e.eco!=null&&k.eco==null)k.eco=x.e.eco;had.push(k.title);await saveE(old,k);}else await saveE(x.id,x.e);}
    for(const x of r.it){let id=x.id;
      if(!mny[id]){
        const c=mlist(x.v.k).filter(i=>i.indexOf('m-pl')!==0&&ord.indexOf(i)<0);
        const old=x.v.k==='db'?(c.filter(i=>mny[i].dir==='they'&&mny[i].amt-dpOf(i)>0.0005).find(i=>share(mny[i].who,x.v.who))||c.filter(i=>mny[i].dir==='they'&&mny[i].amt-dpOf(i)>0.0005).find(i=>Math.abs(mny[i].amt-x.v.amt)<0.0005)):c.find(i=>nz(mny[i].title)===nz(x.v.title)||(x.up&&share(mny[i].title,x.v.title)));
        if(old){id=old;if(!x.up)had.push(x.v.k==='db'?mny[old].who:mny[old].title);}else if(mineB)continue;else await saveM(id,x.v);}
      if(r.re&&mny[id]){const g=clone(mny[id]),q=meta(id),d=x.v.k==='db'?'due':'date';if(g[d]!==x.v[d]){g[d]=x.v[d];await saveM(id,g);}['mx','by'].forEach(k=>{if(x.m[k]!=null)q[k]=x.m[k];else delete q[k];});}
      // "up": the link changes a step that is already there (name, price, options); its place, date and savings stay
      if(x.up&&mny[id]&&mny[id].k==='gl'){const g=clone(mny[id]);g.title=x.v.title;g.target=x.v.target;await saveM(id,g);const q=meta(id);['op','o','n'].forEach(k=>{if(x.m[k]!=null)q[k]=x.m[k];else delete q[k];});}
      ord.push(id);if(!PL.m[id]||!Object.keys(PL.m[id]).length)PL.m[id]=x.m;}
    PL.ord=r.re?ord.concat(PL.ord.filter(i=>ord.indexOf(i)<0)):PL.ord.length?PL.ord.concat(ord.filter(i=>PL.ord.indexOf(i)<0)):ord;
    ['inc','ext','from','ecoTo'].forEach(k=>{if(r[k]!=null&&PL[k]==null)PL[k]=r[k];});if(r.ecoTo)PL.eco=1;else if(r.re)PL.eco=0;
    const oth=r.re?expItems(addM(thisM(),1)).filter(x=>x.e.cat!=='daily'&&!r.exp.some(y=>y.id===x.id)&&had.indexOf(x.e.title)<0).map(x=>x.e.title):[];
    note=(one.length&&one.length===r.exp.length&&!r.it.length?one.join(' '):s(r.re?'impOk2':'impOk'))+(had.length?' '+s('impHad',{x:had.join(sepc())}):'')+(oth.length?' '+s('impOth',{x:oth.join(sepc())}):'');obM='';
    await save();
  }

  /* ---------- mount ---------- */
  function names(){['ar','en'].forEach(l=>{T[l].nPlan=L[l].nPlan;});}
  function mount(){
    names();
    if(!$('#plCard'))$('#content').append(h('div',{class:'card lfCard',id:'plCard',hidden:true}));
    if(!SECTIONS.some(x=>x.id==='plan'))SECTIONS.push({id:'plan',icon:'',k:'nPlan',cards:['plCard']});
    const g=GROUPS.find(x=>x.id==='me');if(g)[g.items,g.tabs].forEach(a=>{if(!a||a.indexOf('plan')>=0)return;const i=a.indexOf('com');a.splice(i>=0?i+1:a.length,0,'plan');});
    window.WHPageRep=Object.assign(window.WHPageRep||{},{plan:'plan2'});
    window.WHRepX=(window.WHRepX||[]).filter(r=>r[0]!=='plan2').concat([['plan2','🧭',()=>s('rep'),()=>s('repS'),()=>report(),()=>'plan-'+today()+'.html']]);
  }
  const ra=renderAll;renderAll=function(){ra.apply(this,arguments);safe(renderBg)();safe(homeChip)();};
  let last='';const rn=renderNav;renderNav=function(){rn.apply(this,arguments);if(sec!==last){if(last==='plan')note='';last=sec;safe(render)();safe(homeChip)();}};
  const al=applyLang;applyLang=function(){names();al.apply(this,arguments);if(!isR())tick();safe(renderBg)();safe(homeChip)();};
  const bk0=bkData;bkData=function(){const o=JSON.parse(bk0.apply(this,arguments));o.docs=o.docs||{};o.docs.plan=PL;return JSON.stringify(o);};
  const dr0=window.WHDocsRestore;window.WHDocsRestore=async function(d){if(dr0)await dr0.apply(this,arguments);try{if(d&&d.plan&&typeof d.plan==='object'){PL=norm(d.plan);await save();renderAll();}}catch(e){}};
  safe(mount)();
  const tick=()=>load().then(ch=>{if(ch){try{renderAll();}catch(e){}}});
  tick();setTimeout(tick,3000);setInterval(tick,15000);window.WHTicks=(window.WHTicks||[]).concat(tick);
  window.WHPlanD={get:()=>PL,calc:calc,items:items,split:split,readFin:readFin,applyFin:applyFin,report:report,rate:rate,freeMsg:()=>{const F=isR()?freeNow():null;return F?s('frN',{x:F.x,a:money(F.a),m:mName(F.m)}):'';},boughtIds:()=>{const o={};Object.keys(PL.m).forEach(i=>{if(PL.m[i].exp)o[PL.m[i].exp]=1;});return o;}};
})();
