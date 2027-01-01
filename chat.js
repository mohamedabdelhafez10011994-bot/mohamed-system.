/* Mohamed System v38: the assistant. One place to type or say anything: spent, received, paid an obligation, sent to Egypt, debts, custody,
   savings, a reminder, or a question. chatparse.js turns the sentence into an entry (key words and figures, no AI, nothing leaves the device);
   here it is shown first, saved only after he agrees, in the same records the pages use, with an undo on every saved card.
   The name shown in the menus is NAME. The conversation stays on this device (localStorage whchat); the entries themselves sync as always. */
(function(){
  const NAME={ar:'المساعد',en:'Assistant'};
  const L={
    ar:{hi:'اكتب أو قول اللي حصل، وأنا أوريك هيتسجل إيه قبل ما يتحفظ.',ph:'مثلاً: صرفت 5 على الأكل',send:'ابعت',mic:'اتكلم',stop:'وقف',clr:'امسح المحادثة',clrN:'الحاجات المتسجلة بتفضل مكانها',
      c1:'صرفت ',c2:'دفعت ',c3:'استلمت ',c4:'حوّلت لمصر ',c5:'صرفت كام الشهر ده؟',c6:'فاضل إيه من الالتزامات؟',c7:'أسجل إزاي؟',
      t_out:'مصروف',t_in:'فلوس جاتلك',t_ob:'دفع التزام',t_eg:'تحويل لمصر',t_debt_me:'سلّفت حد (ليك)',t_debt_they:'استلفت (عليك)',t_dp_they:'سداد دين عليك',t_dp_me:'حد رجّعلك دين',t_goal:'ادخار',t_move:'تحويل بين حساباتك',t_cusi:'فاتورة عهدة',t_cusb:'الشركة رجّعت فلوس العهدة',t_task:'مهمة',
      amt:'المبلغ',what:'على إيه',kind:'نوعه',date:'التاريخ',note:'ملاحظة',acc:'من حساب',accI:'على حساب',who:'مين',rate:'سعر الريال بالجنيه',mon:'عن شهر',whichOb:'أنهي التزام؟',whichD:'أنهي دين؟',whichG:'لأنهي هدف؟',title:'المهمة',time:'الساعة',handed:'سلّمتها للشركة',daily:'كل يوم',
      save:'سجّل',saveAll:'سجّل الكل ({n})',edit:'تعديل',cancel:'إلغاء',undo:'تراجع',open:'افتح {p}',goes:'هيتسجل في: {p}',ok:'اتسجل في {p}',no:'اتلغى، ما اتسجلش حاجة.',un:'اتراجعت عنه.',gone:'اتمسح من مكانه بعد ما اتسجل.',
      needAmt:'كام المبلغ؟',needWho:'مين؟',needKind:'الفلوس دي إيه؟',needOne:'اختار واحد',om:'ر.ع',eg:'ج.م',eq:'= {a} بسعر {r}',arr:'هيوصل {a} ج.م',costs:'هيتخصم {a}',
      dup:'⚠ في زيه متسجل يوم {d}: {a}. لو هو نفسه ماتسجلوش تاني.',paidB:'«{t}» متعلّم مدفوع يوم {d}.',cov:'«{t}» متغطي بالتحويل لمصر الشهر ده.',diff:'المبلغ في الالتزام {a}، وهيتسجل إنك دفعت {b} الشهر ده بس.',over:'الباقي من الدين {a}، فهيتسجل {a} بس.',
      pick:'تقصد إيه؟',p_spent:'مصروف',p_ob:'دفع التزام',p_in:'فلوس جاتلي',p_eg:'تحويل لمصر',obNone:'ملقتش التزام بالاسم ده. دي الالتزامات اللي لسه ما اتدفعتش:',obNone0:'ملقتش التزام بالاسم ده، ومفيش التزامات باقية الشهر ده.',dNone:'مفيش ديون متسجلة من النوع ده. سجّل الدين الأول، مثلاً: «استلفت من أحمد 20».',gNone:'مفيش أهداف ادخار لسه. ضيفها من صفحة خطتي.',
      no0:'مش متأكد إني فهمت، فما سجلتش حاجة. جرّب تكتبها كده:',noNeg:'تمام، ما سجلتش حاجة.',ex:['صرفت 5 على الأكل و2 تاكسي','دفعت أوريدو','استلمت الراتب 200','حوّلت 30 لمصر','سلّفت أحمد 10','صرفت كام على الأكل الشهر ده؟'],
      help:'قول الفعل والمبلغ والحاجة في جملة واحدة. دي أمثلة، دوس على أي واحدة:',photos:'الصور (السيستم، العمولات، شيك الراتب، الفواتير) بتترفع في صفحاتها.',opn:'دي الصفحة:',opnNo:'ملقتش صفحة بالاسم ده.',
      attN:'الحضور والأوفر تايم والإجازات بتتسجل من صفحتها:',today:'النهارده',yest:'امبارح',show:'👁 اظهر المبالغ',left:'باقي {a}',
      a_out:'صرفت {r}',a_cat:'صرفت على {c} {r}',a_none:'مفيش مصروفات متسجلة {r}.',a_obp:'والتزام «{t}» مدفوع لوحده',a_tot:'الإجمالي',a_in:'اللي دخلك في {m}',a_exp:'متوقع ولسه ما اتسجلش',a_inGot:'اتسجل إنه وصل',a_net:'حركة الفلوس في {m}',a_o:'خرج',a_now:'الفاضل من اللي وصل',a_obl:'التزامات لسه ما اتدفعتش',a_aft:'الفاضل بعد الالتزامات',a_sal:'راتب {m} المتوقع لحد دلوقتي',a_ot:'الأوفر تايم المتوقع في {m}',a_hrs:'{h} ساعة',a_ob:'التزامات {m}',a_obD:'كل التزامات {m} مدفوعة ✓',a_debt:'الديون',a_on:'عليك',a_for:'ليك',a_dN:'مفيش ديون مفتوحة ✓',a_acc:'رصيد {n}',a_eg:'حوّلت لمصر {r}',a_goal:'الادخار',a_gN:'مفيش أهداف ادخار لسه.',a_wb:'مصروف الأسبوع (أكل وشخصي)',a_wbS:'صرفت',a_wbL:'الحد',a_wbR:'الباقي',a_wbN:'مفيش حد أسبوعي متحدد، حدده من صفحة الميزانية.',a_last:'آخر المصروفات',a_sh:'الدوام',a_shO:'إجازة أسبوعية',a_shN:'الجدول لسه ما اترفعش',a_day:'عندك النهارده',a_cus:'العهدة',a_cusL:'الباقي معاك',a_cusO:'من فلوسك الشخصية',a_dN2:'مفيش حاجة مستنياك ✓',
      r_day:'يوم {d}',r_today:'النهارده',r_week:'الأسبوع ده',r_weekP:'الأسبوع اللي فات',r_month:'في {m}',r_year:'السنة دي',
      vT:'قبل ما أشغّل الصوت',vB:'المتصفح هو اللي بيحوّل كلامك لكتابة، وعشان كده بيبعت صوتك وقت الكلام بس لخدمة الصوت بتاعته (في Chrome بتبقى Google). من غير تكلفة ومن غير أي حساب. السيستم نفسه ما بيحفظش الصوت.',vY:'موافق، شغّله',vN:'لأ، هكتب بس',vOff:'🎤 الصوت شغال عن طريق المتصفح · اقفله',vL:'بسمعك…',vNo:'المتصفح ده ما بيدعمش الكلام. استخدم المايك اللي في الكيبورد.',vDen:'المايك مقفول للموقع ده. افتحه من إعدادات الموقع في المتصفح.',vNet:'خدمة الصوت مش متاحة دلوقتي. جرّب تاني أو اكتب.',vEmp:'ما سمعتش حاجة، جرّب تاني.'},
    en:{hi:'Type or say what happened. You see what will be saved before it is saved.',ph:'e.g. spent 5 on food',send:'Send',mic:'Speak',stop:'Stop',clr:'Clear the conversation',clrN:'Saved entries stay where they are',
      c1:'spent ',c2:'paid ',c3:'received ',c4:'sent to Egypt ',c5:'How much did I spend this month?',c6:'What obligations are left?',c7:'How to log?',
      t_out:'Expense',t_in:'Money received',t_ob:'Obligation paid',t_eg:'Sent to Egypt',t_debt_me:'You lent (owed to you)',t_debt_they:'You borrowed (you owe)',t_dp_they:'Paying back a debt',t_dp_me:'Someone paid you back',t_goal:'Savings',t_move:'Between your accounts',t_cusi:'Petty cash invoice',t_cusb:'Company paid petty cash back',t_task:'Task',
      amt:'Amount',what:'On what',kind:'Kind',date:'Date',note:'Note',acc:'From account',accI:'To account',who:'Who',rate:'EGP per rial',mon:'For month',whichOb:'Which obligation?',whichD:'Which debt?',whichG:'Which goal?',title:'Task',time:'Time',handed:'Handed to the company',daily:'Every day',
      save:'Save',saveAll:'Save all ({n})',edit:'Edit',cancel:'Cancel',undo:'Undo',open:'Open {p}',goes:'Goes to: {p}',ok:'Saved in {p}',no:'Cancelled, nothing was saved.',un:'Undone.',gone:'Deleted from its page after it was saved.',
      needAmt:'How much?',needWho:'Who?',needKind:'What is this money?',needOne:'Choose one',om:'OMR',eg:'EGP',eq:'= {a} at {r}',arr:'{a} EGP will arrive',costs:'Costs {a}',
      dup:'⚠ A similar one is saved on {d}: {a}. If it is the same one, do not save it again.',paidB:'"{t}" is already ticked as paid on {d}.',cov:'"{t}" is covered by the transfer to Egypt this month.',diff:'The obligation is {a}; {b} will be kept as paid for this month only.',over:'{a} is left of the debt, so only {a} will be saved.',
      pick:'What do you mean?',p_spent:'An expense',p_ob:'Paid an obligation',p_in:'Money I received',p_eg:'Sent to Egypt',obNone:'No obligation with that name. These are not paid yet:',obNone0:'No obligation with that name, and none is left this month.',dNone:'No debt of that kind is saved. Log it first, e.g. "borrowed 20 from Ahmed".',gNone:'No savings goals yet. Add them on the My plan page.',
      no0:'I am not sure I understood, so nothing was saved. Try it like this:',noNeg:'OK, nothing was saved.',ex:['spent 5 on food','paid Ooredoo','received salary 200','sent 30 to Egypt','how much did I spend on food this month?'],
      help:'Say the action, the amount and what it is in one sentence. Examples, tap any of them:',photos:'Photos (work system, commissions, payslip, invoices) are uploaded on their own pages.',opn:'This is the page:',opnNo:'No page with that name.',
      attN:'Attendance, overtime and leave are logged on their pages:',today:'Today',yest:'Yesterday',show:'👁 Show amounts',left:'{a} left',
      a_out:'Spent {r}',a_cat:'Spent on {c} {r}',a_none:'No expenses logged {r}.',a_obp:'Obligation "{t}", paid separately',a_tot:'Total',a_in:'Money in, {m}',a_exp:'Expected, not logged yet',a_inGot:'Logged as received',a_net:'Money flow, {m}',a_o:'Out',a_now:'Left of what arrived',a_obl:'Obligations not paid yet',a_aft:'Left after obligations',a_sal:'{m} salary expected so far',a_ot:'Expected overtime, {m}',a_hrs:'{h} hours',a_ob:'Obligations, {m}',a_obD:'All {m} obligations are paid ✓',a_debt:'Debts',a_on:'You owe',a_for:'Owed to you',a_dN:'No open debts ✓',a_acc:'Balance of {n}',a_eg:'Sent to Egypt {r}',a_goal:'Savings',a_gN:'No savings goals yet.',a_wb:'Weekly spending (food and personal)',a_wbS:'Spent',a_wbL:'Limit',a_wbR:'Left',a_wbN:'No weekly limit is set; set it on the Budget page.',a_last:'Latest expenses',a_sh:'Shifts',a_shO:'Day off',a_shN:'Roster not uploaded yet',a_day:'Today',a_cus:'Petty cash',a_cusL:'Left with you',a_cusO:'From your own money',a_dN2:'Nothing is waiting ✓',
      r_day:'on {d}',r_today:'today',r_week:'this week',r_weekP:'last week',r_month:'in {m}',r_year:'this year',
      vT:'Before turning voice on',vB:'The browser turns your speech into text. While you speak it sends the audio to its own speech service (Google in Chrome). No cost and no account. The app does not keep the audio.',vY:'Agree, turn it on',vN:'No, I will type',vOff:'🎤 Voice goes through the browser · turn off',vL:'Listening…',vNo:'This browser has no speech support. Use the microphone on your keyboard.',vDen:'The microphone is blocked for this site. Allow it in the browser site settings.',vNet:'The speech service is not available now. Try again or type.',vEmp:'Nothing was heard, try again.'}};
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k];if(x==null)x=k;if(v)Object.keys(v).forEach(n=>{x=x.split('{'+n+'}').join(v[n]);});return x;};
  const r3=v=>Math.round((+v||0)*1000)/1000,el=i=>document.getElementById(i),btn=(x,fn,c)=>h('button',{type:'button',class:c||'',textContent:x,onclick:fn});
  const plain=v=>r3(v).toFixed(3)+' '+curL(),egp=v=>Math.round(v).toLocaleString('en-US'),rate=()=>WHPlanD.rate();
  const mName=m=>new Date(+m.slice(0,4),+m.slice(5,7)-1,1).toLocaleDateString(t('loc2'),{month:'long',year:'numeric'});
  const dName=d=>d===today()?s('today'):new Date(d+'T12:00:00').toLocaleDateString(t('loc2'),{weekday:'long',day:'numeric',month:'long'});
  const pgN=id=>{const x=SECTIONS.find(y=>y.id===id);return x?t(x.k):id;};
  const ICON={food:'🍽️',transport:'🚕',shopping:'🛍️',bills:'🧾',health:'💊',fun:'🎮',other:'•',salary:'💰',ot:'⏱️',com:'💼',bonus:'🎉',gift:'🎁',loan:'🤝'};

  /* ---------- the conversation, kept on this device for the signed-in account ---------- */
  let H=[],who=null,pend=null;const run=Date.now();
  const key=()=>'whchat:'+((window.WH_CLOUD&&WH_CLOUD.email)||'');
  function load(){const k=key();if(who===k)return false;who=k;pend=null;try{H=JSON.parse(localStorage.getItem(k)||'[]');if(!Array.isArray(H))H=[];}catch(e){H=[];}return true;}
  function keep(){H=H.slice(-80);try{localStorage.setItem(who||key(),JSON.stringify(H));}catch(e){}}
  const say=m=>{const l=H.reduce((a,x)=>Math.max(a,x.at||0),0);H.push(Object.assign({at:Math.max(Date.now(),l+1)},m));}; // at is also the id of the message on the page

  /* ---------- what the sentence can refer to ---------- */
  const raw=(x,m)=>(x.e.paid||{})[x.e.rec?m:'o']||'';
  const dRem=i=>r3(mny[i].amt-dpOf(i));
  function ctx(){
    const m=today().slice(0,7),seen={},ob=[];
    [m,addM(m,1),addM(m,-1)].forEach(k=>expItems(k).forEach(x=>{if(seen[x.id]||x.e.cat==='daily')return;seen[x.id]=1;ob.push({id:x.id,title:x.e.title,amt:x.e.amt,eg:x.e.eg||0,pd:x.pd});}));
    return {today:today(),ob:ob,acc:mlist('ac').map(i=>({id:i,name:mny[i].name})),debts:mlist('db').filter(i=>dRem(i)>0.0005).map(i=>({id:i,who:mny[i].who,dir:mny[i].dir,rem:dRem(i)})),goals:mlist('gl').map(i=>({id:i,title:mny[i].title})),learn:P.chW||{}};
  }
  // months an obligation can be ticked for: this one, the one before, the next one
  const obMs=id=>{const m=today().slice(0,7);return [addM(m,-1),m,addM(m,1)].map(k=>({m:k,x:expItems(k).find(x=>x.id===id)})).filter(o=>o.x);};
  const obNow=c=>{const o=c.id&&obMs(c.id).find(z=>z.m===c.m);return o?o.x:null;};

  /* ---------- from a parsed sentence to a card ---------- */
  // amount without a currency: a big transfer to Egypt is pounds; an obligation kept in pounds near that figure is pounds
  function fix(c){
    c.a=c.amt==null?'':String(c.amt);delete c.amt;
    if(c.t==='eg'){if(!c.cur)c.cur=+c.a>=400?'eg':'om';c.rate=String(P.famRate||rate());c.who=c.who||P.famTo||'';c.acc=c.acc||P.famAcc||'';}
    if(c.t==='ob'){const l=(c.list||[]).map(x=>x.id);c.ids=l;if(l.length===1)obPick(c,l[0]);}
    if(c.t==='debtpay'||c.t==='goal'){c.ids=(c.list||[]).map(x=>x.id);if(c.ids.length===1)c.id=c.ids[0];}
    if(c.t==='in'&&c.cat==='ot'&&!c.m)c.m=prevM(c.date.slice(0,7));
    if(!c.cur)c.cur='om';delete c.list;return c;
  }
  function obPick(c,id){
    c.id=id;const ms=obMs(id),cm=today().slice(0,7),un=ms.filter(o=>!o.x.pd);
    c.m=c.m&&ms.some(o=>o.m===c.m)?c.m:((un.find(o=>o.m===cm)||ms.find(o=>o.m===cm)||un[0]||ms[0]||{}).m||cm);
    const e=(obNow(c)||{}).e;if(e&&e.eg>0&&c.a!==''&&!c.curSet&&c.cur!=='eg'&&Math.abs(+c.a-e.eg)<Math.abs(+c.a-e.amt))c.cur='eg';
  }
  const rials=c=>{const a=parseFloat(c.a);return a>0?r3(c.cur==='eg'?a/(c.t==='eg'?(parseFloat(c.rate)||rate()):rate()):a):0;};
  // what is still missing before it can be saved
  function need(c){
    if(c.t==='task')return c.title.trim()?'':'title';
    if(c.t==='ob'){if(!c.id)return 'one';const x=obNow(c);return !x||x.pd?'paid':(c.a!==''&&!(rials(c)>0)?'amt':'');}
    if((c.t==='debtpay'||c.t==='goal')&&!c.id)return 'one';
    if(!(rials(c)>0))return 'amt';
    if(c.t==='debt'&&!(c.who||'').trim())return 'who';
    if(c.t==='in'&&!c.cat)return 'kind';
    return '';
  }
  const page=c=>({out:'mon',in:'mon',ob:'mon',eg:'fam',debt:'acc',debtpay:'acc',goal:'plan',move:'mon',cus:'cu',task:'tk'})[c.t];
  const tName=c=>s(c.t==='debt'?'t_debt_'+c.dir:c.t==='debtpay'?'t_dp_'+c.dir:c.t==='cus'?(c.back?'t_cusb':'t_cusi'):'t_'+c.t);
  // the same thing logged a little earlier, so a salary or an expense is not saved twice
  function twin(c){
    const a=rials(c);if(c.t!=='out'&&c.t!=='in'&&c.t!=='eg')return null;
    if(c.t==='in'&&c.cat==='ot'){const g=window.WHOtGot&&WHOtGot.get(c.m);if(g>0){const o=WHOtGot.own(c.m);return {d:o?o.date:mName(c.m),a:g};}return null;}
    const big=c.t==='in'&&(c.cat==='salary'||c.cat==='com'),n=big?12:0;
    const i=mlist(c.t==='in'?'in':'ou').find(i=>{const x=mny[i];if(x.cat!==(c.t==='eg'?'fam':(c.cat||'other')))return false;const dd=Math.abs(new Date(x.date)-new Date(c.date))/864e5;return dd<=n&&(big||Math.abs(x.amt-a)<0.002);});
    return i?{d:mny[i].date,a:mny[i].amt}:null;
  }

  /* ---------- saving: the same records the pages write ---------- */
  async function put(c){
    const a=rials(c),egN=c.cur==='eg'&&c.t!=='eg'?egp(parseFloat(c.a))+' '+s('eg'):'',note=[(c.note||'').trim(),egN].filter(Boolean).join(' • ').slice(0,120);
    if(c.t==='out'){const id=mid();await saveM(id,{k:'ou',date:c.date,amt:a,acc:c.acc||'',cat:c.cat||'other',note:note});
      if(c.ch&&c.cat&&c.note&&c.note.trim().split(/\s+/).length===1){const w=ChatParse.strip(ChatParse.norm(c.note.trim())).slice(-1)[0];if(w.length>1){P.chW=Object.assign({},P.chW||{});P.chW[w]=c.cat;const k=Object.keys(P.chW);if(k.length>200)delete P.chW[k[0]];saveSettings();}}
      return {m:[id]};}
    if(c.t==='in'){
      if(c.cat==='ot'&&window.WHOtGot){const id='m-ot'+c.m.replace('-',''),pv=mny[id]?Object.assign({},mny[id]):null;await WHOtGot.set(c.m,a);const x=mny[id];if(x&&(x.date!==c.date||c.acc))await saveM(id,Object.assign({},x,{date:c.date,acc:c.acc||x.acc||''}));return {m:[id],pv:pv};}
      const id=mid();await saveM(id,{k:'in',date:c.date,amt:a,acc:c.acc||'',cat:c.cat,note:note});return {m:[id]};}
    if(c.t==='ob'){const e=JSON.parse(JSON.stringify(exps[c.id])),k=e.rec?c.m:'o';e.paid=e.paid||{};e.paid[k]=c.date;if(a>0&&Math.abs(a-e.amt)>0.002){e.pa=Object.assign({},e.pa);e.pa[k]=a;}await saveE(c.id,e);return {ob:c.id,k:k};}
    if(c.t==='eg'){const b4=new Set(mlist('ou')),r=parseFloat(c.rate)||rate();const ok=await WHLife.famAdd({date:c.date,omr:a,rate:r,egp:c.cur==='eg'?parseFloat(c.a):a*r,fee:0,to:(c.who||'').trim()||(lang==='ar'?'مصر':'Egypt'),via:P.famVia||'',acc:c.acc||'',note:''});
      if(!ok)throw 0;return {fam:mlist('ou').find(i=>!b4.has(i)&&mny[i].cat==='fam')};}
    if(c.t==='debt'){const id=mid();await saveM(id,{k:'db',who:c.who.trim().slice(0,60),dir:c.dir,amt:a,date:c.date,due:'',acc:c.acc||'',note:note});return {m:[id]};}
    if(c.t==='debtpay'){const id=mid();await saveM(id,{k:'dp',debt:c.id,date:c.date,amt:Math.min(a,dRem(c.id)),acc:c.acc||mny[c.id].acc||''});return {m:[id]};}
    if(c.t==='goal'){const id=mid();await saveM(id,{k:'gd',goal:c.id,date:c.date,amt:a,acc:c.acc||''});return {m:[id]};}
    if(c.t==='move'){const id=mid();await saveM(id,{k:'tr',date:c.date,amt:a,from:c.from,to:c.to,note:note});return {m:[id]};}
    if(c.t==='cus'){if(c.back){const id=nid('cf');await saveCx(id,{date:c.date,amt:a,note:note},'cf');return {cx:id};}
      const id=nid('ci');await saveCx(id,{date:c.date,no:'',note:note,amt:a,deliv:!!c.given,dd:c.given?c.date:''},'ci');return {cx:id};}
    if(c.t==='task'){const id=nid('t');await saveTask(id,{title:c.title.trim().slice(0,120),type:c.daily?'daily':'once',date:c.daily?'':c.date,tm:c.tm==null?540:c.tm,imp:false,note:'',fin:false,done:{},cd:today(),cn:Date.now()});return {tk:id};}
    throw 0;
  }
  const there=u=>!u?false:u.m?!!mny[u.m[0]]:u.fam?!!mny[u.fam]:u.ob?!!((exps[u.ob]||{}).paid||{})[u.k]:u.cx?!!(u.cx.indexOf('ci-')===0?cinv:cfund)[u.cx]:u.tk?!!tasks[u.tk]:false;
  async function back(u){
    if(!there(u))return;
    if(u.m){if(u.pv)await saveM(u.m[0],u.pv);else await delM(u.m);}
    else if(u.fam)await WHLife.famDel(u.fam);
    else if(u.ob){const e=JSON.parse(JSON.stringify(exps[u.ob]));delete e.paid[u.k];await saveE(u.ob,e);}
    else if(u.cx)await delCx(u.cx,u.cx.indexOf('ci-')===0?'ci':'cf');
    else if(u.tk)await delTask(u.tk);
  }
  const lock=new Set();
  async function commit(list){
    for(const m of list){if(lock.has(m)||m.st!=='ask'||need(m.c))continue;lock.add(m);
      try{m.u=await put(m.c);m.st='ok';m.ed=0;m.amt=rials(m.c);if(m.c.t==='ob'){const x=obNow(m.c);if(x)m.amt=x.e.amt;}}catch(e){console.error(e);}finally{lock.delete(m);}}
    if(pend&&pend.st!=='ask')pend=null;keep();draw();
  }

  /* ---------- a message comes in ---------- */
  function send(text){
    const x=String(text||'').trim().slice(0,400);if(!x)return;load();
    say({r:'u',x:x});
    // the answer to "how much?" on the card that is waiting
    if(pend&&pend.st==='ask'&&H.indexOf(pend)>=0){const n=need(pend.c),am=ChatParse.amountOf(x);
      if(n==='amt'&&am&&x.split(/\s+/).length<=5&&!/[؟?]/.test(x)&&ChatParse.parse(x,ctx()).every(q=>q.t==='pick')){pend.c.a=String(am.v);if(am.cur)pend.c.cur=am.cur;const i=H.indexOf(pend);H.splice(i,1);H.push(pend);if(need(pend.c)==='')pend=null;keep();draw(true);return;}
      if(n==='who'&&x.split(/\s+/).length<=3&&!am){pend.c.who=x;H.splice(H.indexOf(pend),1);H.push(pend);pend=null;keep();draw(true);return;}}
    const C=ctx();let R=[];try{R=ChatParse.parse(x,C);}catch(e){console.error(e);R=[{t:'none'}];}
    const g=R.length>1?Date.now():0;
    R.forEach(c=>{
      if(c.t==='ask')say(Object.assign({r:'a'},answer(c)));
      else if(c.t==='open')say(Object.assign({r:'a'},openA(c.q)));
      else if(c.t==='none'){const neg=/(^|\s)(ما\s?\S+ش|لسه ما|مش )/.test(ChatParse.norm(x)),pg=pagesFor(ChatParse.norm(x));say(neg?{r:'a',x:s('noNeg')}:pg.length?{r:'a',x:s('attN'),go:pg}:{r:'a',x:s('no0'),ex:1});}
      else card(c,g);
    });
    keep();draw(true);
  }
  function card(c,g){
    if(c.t==='pick'){const o=c.opts.filter(k=>k!=='ob'||(c.list&&c.list.length)||obLeft().length);
      say({r:'a',pk:o,c:Object.assign({},c,{list:(c.list||[]).map(x=>({id:x.id}))}),st:'ask'});return;}
    if(c.t==='ob'&&!(c.list||[]).length){const l=obLeft();if(!l.length){say({r:'a',x:s('obNone0')});return;}c.list=l.map(x=>({id:x.id}));c.nf=1;}
    if(c.t==='debtpay'&&!(c.list||[]).length){say({r:'a',x:s('dNone')});return;}
    if(c.t==='goal'&&!(c.list||[]).length){say({r:'a',x:s('gNone'),go:['plan']});return;}
    const m={r:'a',st:'ask',c:fix(c)};if(g)m.g=g;say(m);const M=H[H.length-1];if(!pend||pend.st!=='ask'||!g)pend=need(M.c)?M:null;
  }
  const obLeft=()=>expItems(today().slice(0,7)).filter(x=>!x.pd&&x.e.cat!=='daily');
  function choose(m,k){
    const c=Object.assign({},m.c);m.st='no';m.hide=1;
    const base={amt:c.amt,cur:c.cur,date:c.date,dated:c.dated,note:c.note,acc:c.acc||''};
    if(k==='spent')card(Object.assign(base,{t:'out',cat:c.cat||''}));
    else if(k==='in')card(Object.assign(base,{t:'in',cat:''}));
    else if(k==='eg')card(Object.assign(base,{t:'eg',who:'',note:''}));
    else card(Object.assign(base,{t:'ob',list:c.list||[],m:c.m||null}));
    keep();draw(true);
  }

  /* ---------- pages ---------- */
  const PG=[['spa',/حضور|بصم|انصراف|حضرت|مشيت|attendance/],['spx',/وقت اضافي|اوفر|overtime/],['cal2',/اجازه|مرضي|غياب|leave/],['com',/عمول|commission/],['sal',/راتب|مرتب|شيك|payslip|salary/],['sps',/صور|سيستم|photo/],['bud',/مصروف|ميزاني|budget|expens/],['plan',/خطه|خطتي|plan/],['acc',/دين|ديون|حساب|debt|account/],['rost',/جدول|شيفت|roster/],['tk',/مهم|task/],['cu',/عهد/],['fam',/مصر|تحويل|egypt/],['reps',/تقرير|تقارير|report/],['mon',/التزام|حركه|obligation|cash/]];
  const real=a=>a.filter((x,i)=>a.indexOf(x)===i&&SECTIONS.some(y=>y.id===x));
  const pagesFor=q=>real(PG.filter(p=>p[1].test(q)).map(p=>p[0])).slice(0,3);
  function openA(q){
    q=(q||'').replace(/^ال/,'');const nm=x=>ChatParse.norm(t(x.k)||'').replace(/(^|\s)ال/g,'$1');
    const gr=GROUPS.find(g=>g.id!=='chat'&&ChatParse.norm(t(g.k)||'').replace(/^ال/,'')===q);
    const vis=GROUPS.reduce((a,g)=>a.concat(g.tabs||g.items),[]),hit=q?SECTIONS.filter(x=>vis.indexOf(x.id)>=0&&x.id!=='chat'&&(nm(x)===q||nm(x).indexOf(q)>=0)).map(x=>x.id):[];
    const a=real((gr?[(gr.tabs||gr.items)[0]]:[]).concat(hit,q?pagesFor(q):[])).slice(0,3);
    return a.length?{x:s('opn'),go:a}:{x:s('opnNo')};
  }

  /* ---------- answers: figures come from the same functions the pages use. A row = [label, rials | {x:text}] ---------- */
  function span(q){
    const td=today(),wk=()=>{const W=WHLife.wb(),sh=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return ymd(x);};return q.wk?[sh(W.a,-7),sh(W.a,-1)]:[W.a,W.b];};
    if(q.range==='day'){const d=q.d||td;return {a:d,b:d,l:d===td?s('r_today'):s('r_day',{d:dName(d)})};}
    if(q.range==='week'){const w=wk();return {a:w[0],b:w[1],l:s(q.wk?'r_weekP':'r_week')};}
    if(q.range==='year')return {a:td.slice(0,4)+'-01-01',b:td.slice(0,4)+'-12-31',l:s('r_year')};
    const m=q.m||td.slice(0,7);return {m:m,a:m+'-01',b:m+'-31',l:s('r_month',{m:mName(m)})};
  }
  function outs(S){const a=[];for(let m=S.a.slice(0,7);m<=S.b.slice(0,7);m=addM(m,1))mvMonth(m).forEach(x=>{if(x.t==='ou'&&x.d.slice(0,7)>=S.a.slice(0,7)&&(S.m||(x.d>=S.a&&x.d<=S.b)))a.push(x);});return a;}
  function answer(q){
    const td=today(),cm=td.slice(0,7),m=q.m||(q.d?q.d.slice(0,7):cm),N=ChatParse.norm,R=[],sum=a=>r3(sumA(a));
    if(q.k==='help'){const pg=q.q?pagesFor(q.q):[];return pg.length?{x:s('opn'),go:pg}:{x:s('help'),ex:1,x2:s('photos')};}
    if(q.k==='out'){
      const S=span(q),all=outs(S);let a=all,l;
      if(q.cat||q.word){a=all.filter(x=>x.man&&(q.word?N(x.note).indexOf(q.word)>=0:x.cat===q.cat));l=q.word||mcL(q.cat);
        const ob=all.filter(x=>!x.man&&!x.dp&&N(x.note).indexOf(q.word||(q.cat==='food'?'اكل':N(mcL(q.cat))))>=0);
        if(a.length>1)a.slice(0,5).forEach(x=>R.push([(x.note||mcL(x.cat))+' • '+x.d.slice(5),x.amt]));
        ob.forEach(x=>R.push([s('a_obp',{t:x.note}),x.amt]));
        return {x:s('a_cat',{c:l,r:S.l}),big:sum(a),rows:R,go:['mon']};}
      if(!a.length)return {x:s('a_none',{r:S.l}),go:['mon']};
      const o=catTot(a);Object.keys(o).sort((x,y)=>o[y]-o[x]).slice(0,6).forEach(k=>R.push([(ICON[k]?ICON[k]+' ':'')+mcL(k),r3(o[k])]));
      return {x:s('a_out',{r:S.l}),big:sum(a),rows:R,go:['mon']};}
    if(q.k==='eg'){const S=span(q),a=outs(S).filter(x=>x.cat==='fam');a.slice(0,5).forEach(x=>R.push([x.d.slice(5)+(x.note?' • '+x.note:''),x.amt]));return {x:s('a_eg',{r:S.l}),big:sum(a),rows:R,go:['fam']};}
    if(q.k==='in'){const S=monSum(m);S.inM.forEach(x=>R.push([mcL(x.cat)+' • '+x.d.slice(5),x.amt]));if(S.salExp>0)R.push([s('a_exp'),r3(S.salExp)]);return {x:s('a_in',{m:mName(m)}),big:sum(S.inM),rows:R,go:['mon']};}
    if(q.k==='net'){const S=monSum(m),i=sum(S.inM),o=r3(S.tout),ob=r3(expStat(m).left);R.push([s('a_inGot'),i],[s('a_o'),o],[s('a_now'),r3(i-o)],[s('a_obl'),ob],[s('a_aft'),r3(i-o-ob)]);if(S.salExp>0)R.push([s('a_exp'),r3(S.salExp)]);return {x:s('a_net',{m:mName(m)}),rows:R,go:['mon']};}
    if(q.k==='sal')return {x:s('a_sal',{m:mName(m)}),big:hasPay()?r3(monthPay(m).total):0,go:['sal']};
    if(q.k==='ot'){const f=k=>{const c=WHSP.co(k);R.push([mName(k)+' • '+s('a_hrs',{h:WHSP.kit.hmm(c.paidMin)}),r3(c.paidMin/60*(+P.otRate||0))]);};if(!q.m&&+td.slice(8)<=5)f(prevM(cm));f(m);return {x:s('a_ot',{m:''}).replace(/\s*(في|,)\s*$/,''),rows:R,go:['sp']};}
    if(q.k==='ob'){const a=expItems(m).filter(x=>!x.pd&&x.e.cat!=='daily');if(!a.length)return {x:s('a_obD',{m:mName(m)}),go:['mon']};a.forEach(x=>R.push([x.e.title+' • '+x.due.slice(5),x.e.amt]));return {x:s('a_ob',{m:mName(m)}),big:sum(a.map(x=>x.e)),rows:R,go:['mon']};}
    if(q.k==='debt'){const a=mlist('db').filter(i=>dRem(i)>0.0005).sort((x,y)=>mny[x].dir<mny[y].dir?1:-1);if(!a.length)return {x:s('a_dN'),go:['acc']};a.forEach(i=>R.push([s(mny[i].dir==='me'?'a_for':'a_on')+' • '+mny[i].who,dRem(i)]));return {x:s('a_debt'),rows:R,go:['acc']};}
    if(q.k==='acc'&&mny[q.acc])return {x:s('a_acc',{n:mny[q.acc].name}),big:r3(accBal(q.acc)),go:['acc']};
    if(q.k==='goal'){const a=mlist('gl');if(!a.length)return {x:s('a_gN'),go:['plan']};a.slice(0,8).forEach(i=>R.push([mny[i].title,[r3(gdOf(i)),mny[i].target]]));return {x:s('a_goal'),rows:R,go:['plan']};}
    if(q.k==='wb'){const W=WHLife.wb();return W.lim>0?{x:s('a_wb'),rows:[[s('a_wbS'),r3(W.sp)],[s('a_wbL'),r3(W.lim)],[s('a_wbR'),r3(W.left)]],go:['bud']}:{x:s('a_wbN'),go:['bud']};}
    if(q.k==='last'){mlist('ou').sort((a,b)=>mny[b].date.localeCompare(mny[a].date)||b.localeCompare(a)).slice(0,6).forEach(i=>R.push([(mny[i].note||mcL(mny[i].cat))+' • '+mny[i].date.slice(5),mny[i].amt]));return R.length?{x:s('a_last'),rows:R,go:['mon']}:{x:s('a_none',{r:''}).replace(' .','.'),go:['mon']};}
    if(q.k==='cus'){const c=WHCus.stat();return {x:s('a_cus'),rows:[[s('a_cusL'),c.left],[s('a_cusO'),c.own]],go:['cu']};}
    const shift=d=>{const p=WHSP.kit.planOf(d);return !p?s('a_shN'):p.off||!p.p||!p.p.length?s('a_shO'):p.p.map(z=>hm(z.i)+' - '+hm(z.o)).join(' + ');};
    if(q.k==='shift'){const a=q.d?[q.d]:[td,ymd(new Date(new Date(td+'T12:00:00').getTime()+864e5))];return {x:s('a_sh'),rows:a.map(d=>[dName(d),{x:shift(d)}]),go:['rost']};}
    if(q.k==='day'){R.push([s('a_sh'),{x:shift(td)}]);obLeft().filter(x=>x.due<=td).forEach(x=>R.push(['💳 '+x.e.title,x.e.amt]));Object.keys(tasks).filter(i=>{const k=tasks[i];return (k.type==='daily'||k.date<=td)&&!tState(k,td).done;}).slice(0,8).forEach(i=>R.push(['✅ '+tasks[i].title,{x:hm(tmin(tasks[i]))}]));return {x:s('a_day'),rows:R,go:['tk']};}
    return {x:s('no0'),ex:1};
  }

  /* ---------- drawing ---------- */
  const old=m=>priv&&m.at<run; // amounts typed before this opening stay covered like the rest of the app
  const mask=x=>x.replace(/[0-9٠-٩]+([.,٫][0-9٠-٩]+)*/g,'•••');
  const goB=a=>(a||[]).filter(i=>SECTIONS.some(x=>x.id===i)).map(i=>btn(s('open',{p:pgN(i)}),()=>go(i),'chG'));
  const exB=()=>h('div',{class:'chEx'},(L[lang]||L.ar).ex.map(x=>btn(x,()=>{const i=el('chIn');i.value=x;i.focus();})));
  function fields(m){
    const c=m.c,up=()=>{keep();},re=()=>{keep();draw();},F=[],fld=(l,e)=>h('label',{class:'chF'},h('span',{textContent:l}),e);
    const inp=(k,ty,o)=>h('input',Object.assign({type:ty,value:c[k]==null?'':c[k],oninput:e=>{c[k]=e.target.value;up();sumUp(m);},onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();if(!need(c))commit([m]);}}},o||{}));
    if(c.t==='task'){F.push(fld(s('title'),inp('title','text',{maxLength:120})),c.daily?'':fld(s('date'),inp('date','date')),fld(s('time'),h('input',{type:'time',value:hm(c.tm==null?540:c.tm),onchange:e=>{const a=e.target.value.split(':');if(a.length===2)c.tm=+a[0]*60+ +a[1];up();}})),h('label',{class:'chK'},h('input',{type:'checkbox',checked:!!c.daily,onchange:e=>{c.daily=e.target.checked;re();}}),h('span',{textContent:s('daily')})));return F;}
    F.push(h('div',{class:'chF'},h('label',{htmlFor:'chA'+m.at,textContent:s('amt')}),h('div',{class:'chAm'},inp('a','number',{id:'chA'+m.at,min:0,step:'any',inputMode:'decimal',placeholder:c.t==='ob'&&obNow(c)?String(obNow(c).e.amt):'0'}),
      c.t==='cus'||c.t==='move'?h('b',{textContent:s('om')}):h('span',{class:'qsC'},['om','eg'].map(k=>h('button',{type:'button',class:c.cur===k?'on':'',ariaPressed:String(c.cur===k),textContent:s(k),onclick:()=>{c.cur=k;c.curSet=1;re();}}))))));
    F.push(fld(s('date'),h('input',{type:'date',value:c.date,max:today(),onchange:e=>{c.date=e.target.value&&e.target.value<=today()?e.target.value:today();re();}})));
    if(c.t==='eg')F.push(fld(s('rate'),inp('rate','number',{min:1,step:'any',inputMode:'decimal'})));
    if(c.t==='eg'||c.t==='debt')F.push(fld(s('who'),inp('who','text',{maxLength:40})));
    if(c.t==='out'||c.t==='in'||c.t==='cus'||c.t==='debt')F.push(fld(s('note'),inp('note','text',{maxLength:80})));
    if(c.t!=='ob'&&c.t!=='cus'&&c.t!=='move'&&mlist('ac').length)F.push(fld(s(c.t==='in'?'accI':'acc'),accSel(c.acc||'',v=>{c.acc=v;up();})));
    return F;
  }
  const chips=(l,a,on,fn)=>h('div',{class:'chC'},l?h('span',{class:'sub',textContent:l}):'',h('div',{},a.map(x=>h('button',{type:'button',class:on===x[0]?'on':'',ariaPressed:String(on===x[0]),textContent:x[1],onclick:()=>fn(x[0])}))));
  // the line that says what will be saved; refreshed while he types in the fields
  function lineOf(m){
    const c=m.c,a=rials(c),out=[];
    if(c.t==='task'){out.push(h('b',{class:'chB',textContent:c.title||'—'}),h('div',{class:'sub',textContent:(c.daily?s('daily'):dName(c.date))+' • '+hm(c.tm==null?540:c.tm)}));return out;}
    let am=m.st==='ok'&&m.amt?m.amt:a,w='';const ob=c.t==='ob'?obNow(c):null;
    if(c.t==='ob'&&!(am>0)&&ob)am=ob.e.amt;
    if(c.t==='out')w=[(ICON[c.cat]||'•')+' '+mcL(c.cat||'other'),c.note].filter(Boolean).join(' • ');
    else if(c.t==='in')w=[c.cat?(ICON[c.cat]||'')+' '+mcL(c.cat):'',c.cat==='ot'?mName(c.m):'',c.note].filter(Boolean).join(' • ');
    else if(c.t==='ob')w=c.id&&exps[c.id]?exps[c.id].title+(exps[c.id].rec?' • '+mName(c.m):''):'';
    else if(c.t==='eg')w=(c.who||'')+(c.cur==='eg'?'':(a>0?' • '+s('arr',{a:old(m)?'•••':egp(a*(parseFloat(c.rate)||rate()))}):''));
    else if(c.t==='debt')w=[c.who,c.note].filter(Boolean).join(' • ');
    else if(c.t==='debtpay')w=c.id&&mny[c.id]?mny[c.id].who:'';
    else if(c.t==='goal')w=c.id&&mny[c.id]?mny[c.id].title:'';
    else if(c.t==='move')w=(mny[c.from]||{}).name+' ← '+(mny[c.to]||{}).name;
    else w=[c.note,c.given?s('handed'):''].filter(Boolean).join(' • ');
    const eg=c.cur==='eg'&&+c.a>0?egp(+c.a)+' '+s('eg')+' ':'';
    out.push(h('b',{class:'chB'+(c.t==='in'||(c.t==='debtpay'&&c.dir==='me')||c.back?' ok':''),textContent:old(m)?money(am):(am>0?(eg&&m.st!=='ok'?eg+s('eq',{a:plain(am),r:c.t==='eg'?c.rate:rate()}):plain(am)):'—')}));
    out.push(h('div',{class:'chW',textContent:w}),h('div',{class:'sub',textContent:dName(c.date)}));
    return out;
  }
  function sumUp(m){const b=el('chL'+m.at);if(b)b.replaceChildren(...lineOf(m));const o=el('chO'+m.at);if(o)o.disabled=!!need(m.c);const n=el('chN'+m.at);if(n)n.replaceChildren(...notes(m));}
  function notes(m){
    const c=m.c,n=need(c),o=[],P1=(x,k)=>h('div',{class:k||'sub',textContent:x});
    if(n==='amt')o.push(P1(s('needAmt'),'chQ'));if(n==='who')o.push(P1(s('needWho'),'chQ'));if(n==='kind')o.push(P1(s('needKind'),'chQ'));
    if(c.t==='ob'&&c.id){const x=obNow(c);if(x&&x.pd)o.push(P1(x.cov&&!raw(x,c.m)?s('cov',{t:x.e.title}):s('paidB',{t:x.e.title,d:x.pd}),'wrnT'));else if(x&&rials(c)>0&&Math.abs(rials(c)-x.e.amt)>0.002)o.push(P1(s('diff',{a:old(m)?money(x.e.amt):plain(x.e.amt),b:old(m)?money(rials(c)):plain(rials(c))})));}
    if(c.t==='debtpay'&&c.id&&mny[c.id]&&rials(c)>dRem(c.id)+0.0005)o.push(P1(s('over',{a:plain(dRem(c.id))}),'wrnT'));
    if(!n){const d=twin(c);if(d)o.push(P1(s('dup',{d:d.d,a:priv?money(d.a):plain(d.a)}),'wrnT'));}
    return o;
  }
  function cardEl(m){
    const c=m.c,pg=page(c);
    if(m.st==='ok'){const on=there(m.u);return h('div',{class:'chCd done'},h('div',{class:'chT'},h('span',{textContent:tName(c)}),h('span',{class:on?'ok':'mut',textContent:on?'✓ '+s('ok',{p:pgN(pg)}):s('gone')})),h('div',{},lineOf(m)),
      h('div',{class:'chBt'},on?btn('↩ '+s('undo'),async e=>{e.currentTarget.disabled=true;await back(m.u);m.st='un';keep();draw();}):'',btn(s('open',{p:pgN(pg)}),()=>go(pg))));}
    if(m.st!=='ask')return h('div',{class:'chMs mut',textContent:(m.st==='un'?s('un')+' ':s('no')+' ')+(c.note||c.title||'')});
    const B=[],re=()=>{keep();draw();};
    if(c.t==='ob'){if(c.ids&&(c.ids.length>1||c.nf))B.push(c.nf?h('div',{class:'sub',textContent:s('obNone')}):'',chips(c.nf?'':s('whichOb'),c.ids.filter(i=>exps[i]).map(i=>[i,exps[i].title]),c.id,i=>{delete c.m;obPick(c,i);re();}));
      if(c.id&&exps[c.id]&&exps[c.id].rec){const ms=obMs(c.id).filter(o=>!o.x.pd);if(ms.length>1||(ms.length&&ms[0].m!==c.m))B.push(chips(s('mon'),ms.map(o=>[o.m,mName(o.m)]),c.m,v=>{c.m=v;re();}));}}
    if((c.t==='debtpay'||c.t==='goal')&&c.ids.length>1)B.push(chips(s(c.t==='goal'?'whichG':'whichD'),c.ids.filter(i=>mny[i]).map(i=>[i,mny[i].who||mny[i].title]),c.id,i=>{c.id=i;re();}));
    if(c.t==='out'&&(!c.sure||m.ed))B.push(chips(s('what'),MCATS.out.filter(k=>k!=='fam').map(k=>[k,(ICON[k]||'')+' '+mcL(k)]),c.cat||'other',k=>{c.cat=k;c.ch=1;re();}));
    if(c.t==='in'&&(!c.cat||m.ed))B.push(chips('',MCATS.in.map(k=>[k,(ICON[k]||'')+' '+mcL(k)]),c.cat,k=>{c.cat=k;if(k==='ot'&&!c.m)c.m=prevM(c.date.slice(0,7));re();}));
    if(c.t==='in'&&c.cat==='ot')B.push(chips(s('mon'),[0,1,2].map(n=>addM(today().slice(0,7),-n)).map(k=>[k,mName(k)]),c.m,v=>{c.m=v;re();}));
    if(c.t==='cus'&&!c.back)B.push(h('label',{class:'chK'},h('input',{type:'checkbox',checked:!!c.given,onchange:e=>{c.given=e.target.checked;re();}}),h('span',{textContent:s('handed')})));
    const n=need(c),open=m.ed||n==='amt'||n==='who';
    return h('div',{class:'chCd'},h('div',{class:'chT'},h('span',{textContent:tName(c)}),h('span',{class:'sub',textContent:s('goes',{p:pgN(pg)})})),h('div',{id:'chL'+m.at},lineOf(m)),B,open?h('div',{class:'chFs'},fields(m)):'',h('div',{id:'chN'+m.at,role:'status'},notes(m)),
      h('div',{class:'chBt'},h('button',{type:'button',class:'pri',id:'chO'+m.at,disabled:!!n,textContent:'✓ '+s('save'),onclick:()=>commit([m])}),open?'':btn(s('edit'),()=>{m.ed=1;re();}),btn(s('cancel'),()=>{m.st='no';if(pend===m)pend=null;re();})));
  }
  function msgEl(m){
    if(m.hide)return '';
    if(m.r==='u')return h('div',{class:'chMs me',textContent:old(m)?mask(m.x):m.x});
    if(m.pk)return h('div',{class:'chCd'},h('b',{textContent:s('pick')}),h('div',{class:'sub',textContent:[m.c.amt!=null&&!old(m)?String(m.c.amt):'',m.c.note].filter(Boolean).join(' • ')}),h('div',{class:'chBt'},m.pk.map(k=>btn(s('p_'+k),()=>choose(m,k))),btn(s('cancel'),()=>{m.st='no';m.hide=1;keep();draw();})));
    if(m.c)return cardEl(m);
    const V=v=>v&&v.x!=null?v.x:Array.isArray(v)?money(v[0])+' / '+money(v[1]):money(v),fig=m.big!=null||(m.rows||[]).some(r=>!(r[1]&&r[1].x!=null));
    return h('div',{class:'chMs'},h('div',{textContent:m.x}),m.big!=null?h('b',{class:'chB',textContent:money(m.big)}):'',(m.rows||[]).map(r=>h('div',{class:'sum'},h('span',{textContent:r[0]}),h('b',{textContent:V(r[1])}))),m.ex?exB():'',m.x2?h('div',{class:'sub',textContent:m.x2}):'',
      h('div',{class:'chBt'},fig&&priv?btn(s('show'),()=>setPriv(false)):'',goB(m.go)));
  }
  let sig='';
  const sigOf=()=>[lang,priv,H.length,H.map(m=>m.st==='ok'?(there(m.u)?1:0):'').join('')].join('|');
  function draw(end){
    const b=el('chLog');if(!b)return;const last={};H.forEach(m=>{if(m.g&&m.st==='ask')last[m.g]=(last[m.g]||[]).concat(m);});
    b.replaceChildren(h('div',{class:'chMs',textContent:s('hi')}),...H.map(m=>{const e=msgEl(m),a=m.g&&last[m.g];return a&&a.length>1&&a[a.length-1]===m?[e,h('div',{class:'chBt'},h('button',{type:'button',class:'pri',disabled:a.some(x=>need(x.c)),textContent:'✓ '+s('saveAll',{n:a.length}),onclick:()=>commit(a)}))]:[e];}).flat());
    sig=sigOf();const c=el('chClr');if(c)c.hidden=!H.length;
    if(end)requestAnimationFrame(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'auto'}));
  }

  /* ---------- voice ---------- */
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,vMsg='',ask=false;
  const vOk=()=>{try{return localStorage.getItem('whvoice')==='1';}catch(e){return false;}},vSet=v=>{try{if(v)localStorage.setItem('whvoice','1');else localStorage.removeItem('whvoice');}catch(e){}};
  const vLang=()=>lang==='ar'?'ar-EG':'en-US';
  // audio goes to the browser's own speech service, so the microphone starts only after he agrees, once per device.
  // (Chrome's on-device packs have no Arabic, components/soda/constants.cc, Jan 2027; asking for them also crashed a test browser.)
  function mic(){
    if(rec){rec.stop();return;}
    vMsg='';if(!SR){vMsg=s('vNo');foot();return;}
    if(!vOk()){ask=true;foot();return;}
    listen();
  }
  function listen(){
    if(rec)return;const i=el('chIn'),was=i.value.trim();let fin='',err='';const r=new SR();rec=r;
    r.lang=vLang();r.interimResults=true;r.maxAlternatives=1;
    r.onresult=e=>{let x='';for(let k=0;k<e.results.length;k++)x+=e.results[k][0].transcript+' ';fin=x.trim();const q=el('chIn');if(q)q.value=(was?was+' ':'')+fin;};
    r.onerror=e=>{err=e.error;};
    r.onend=()=>{if(rec!==r)return;rec=null;vMsg=err==='not-allowed'?s('vDen'):err==='no-speech'||(!err&&!fin)?s('vEmp'):err&&err!=='aborted'?s('vNet'):'';foot();const q=el('chIn');if(fin&&q&&!err&&sec==='chat'){const x=q.value;q.value='';send(x);}};
    try{r.start();}catch(e){rec=null;vMsg=s('vNet');}
    foot();
  }
  function foot(){
    const b=el('chV');if(!b)return;const m=el('chMic');if(m){m.classList.toggle('on',!!rec);m.textContent=rec?'⏹':'🎤';m.title=m.ariaLabel=s(rec?'stop':'mic');}
    b.replaceChildren(ask?h('div',{class:'chCd'},h('b',{textContent:s('vT')}),h('div',{class:'sub',textContent:s('vB')}),h('div',{class:'chBt'},btn(s('vY'),()=>{ask=false;vSet(true);listen();},'pri'),btn(s('vN'),()=>{ask=false;foot();}))):'',
      rec?h('div',{class:'sub',textContent:s('vL')}):vMsg?h('div',{class:'sub',textContent:vMsg}):vOk()?h('button',{type:'button',class:'chLk',textContent:s('vOff'),onclick:()=>{vSet(false);foot();}}):'');
  }

  /* ---------- mount ---------- */
  let built='';
  function render(){
    const c=el('chCard');if(!c)return;const nw=load();
    if(built!==lang){built=lang;const keepV=el('chIn')?el('chIn').value:'';
      const i=h('textarea',{id:'chIn',rows:1,maxLength:400,placeholder:s('ph'),ariaLabel:s('ph'),value:keepV,onkeydown:e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();fire();}}});
      const fire=()=>{const x=i.value;i.value='';send(x);};
      c.replaceChildren(h('div',{id:'chLog',role:'log'}),h('div',{id:'chBox'},h('div',{id:'chV'}),
        h('div',{class:'chQ2'},['c1','c2','c3','c4'].map(k=>btn(s(k).trim(),()=>{i.value=s(k);i.focus();i.setSelectionRange(i.value.length,i.value.length);})),['c5','c6','c7'].map(k=>btn(s(k),()=>send(s(k))))),
        h('div',{class:'chR'},i,h('button',{type:'button',id:'chMic',textContent:'🎤',title:s('mic'),ariaLabel:s('mic'),onclick:mic}),h('button',{type:'button',id:'chSend',class:'pri',textContent:s('send'),onclick:fire})),
        h('button',{type:'button',id:'chClr',class:'chLk',title:s('clrN'),textContent:s('clr')+' ('+s('clrN')+')',onclick:e=>cf2(e.currentTarget,()=>{H=[];pend=null;keep();draw();})})));
      foot();draw(true);return;}
    const f=document.activeElement;if(nw||(sig!==sigOf()&&!(f&&f.closest&&f.closest('#chLog')&&/INPUT|SELECT/.test(f.tagName))))draw();
  }
  const names=()=>['ar','en'].forEach(l=>{T[l].gChat=T[l].nChat=NAME[l];});
  names();el('cuCard').before(h('div',{class:'card lfCard',id:'chCard',hidden:true}));
  SECTIONS.push({id:'chat',icon:'💬',k:'nChat',cards:['chCard']});
  const hi=GROUPS.findIndex(g=>g.id==='home');GROUPS.splice(hi+1,0,{id:'chat',icon:'',k:'gChat',items:['chat'],tabs:['chat']});
  let prev='';const rn=renderNav;renderNav=function(){rn.apply(this,arguments);if(sec==='chat'){render();if(prev!=='chat')draw(true);}else if(rec)rec.abort();prev=sec;};
  const al=applyLang;applyLang=function(){names();al.apply(this,arguments);if(sec==='chat')render();};
  window.WHChat={send:send,log:()=>H};
})();
