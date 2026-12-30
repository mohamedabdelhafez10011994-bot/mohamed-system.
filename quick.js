/* Mohamed System — the three quick entries in the "+" menu: spent, sent to Egypt, paid an obligation. Amounts in rials or pounds. */
(function(){
  const L={
    ar:{qSp:'صرفت',qEg:'حوّلت لمصر',qOb:'دفعت التزام',amt:'المبلغ',om:'ر.ع',eg:'ج.م',cat:'على إيه؟',date:'التاريخ',note:'ملاحظة (اختياري)',acc:'من حساب',rate:'سعر الريال بالجنيه',to:'لمين',save:'حفظ',close:'إغلاق',bad:'اكتب المبلغ',ok:'اتسجل ✓',
      eq:'= {a}',got:'هيوصل {a} ج.م',cost:'هيتخصم {a}',more:'تفاصيل أكتر',pay:'علّم على اللي دفعته.',none:'مفيش التزامات في الشهر ده.',left:'باقي {a}',done:'كله اتدفع ✓',toDef:'مصر',covd:'متغطي بالتحويل',exN:'المبلغ بالجنيه بيتحول بسعر {r}'},
    en:{qSp:'I spent',qEg:'I sent to Egypt',qOb:'I paid an obligation',amt:'Amount',om:'OMR',eg:'EGP',cat:'On what?',date:'Date',note:'Note (optional)',acc:'From account',rate:'EGP per rial',to:'To whom',save:'Save',close:'Close',bad:'Enter the amount',ok:'Logged ✓',
      eq:'= {a}',got:'{a} EGP will arrive',cost:'Costs {a}',more:'More details',pay:'Tick what you have paid.',none:'No obligations this month.',left:'{a} left',done:'All paid ✓',toDef:'Egypt',covd:'Covered by the transfer',exN:'Pounds are converted at {r}'}};
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k]||k;if(v)Object.keys(v).forEach(n=>{x=x.split('{'+n+'}').join(v[n]);});return x;};
  const n3=v=>Math.round((+v||0)*1000)/1000,fld=(l,el)=>h('div',{class:'fld'},h('label',{textContent:l}),el);
  // what he is typing now is shown even while amounts are hidden
  const omr=v=>n3(v).toFixed(3)+' '+curL(),egp=v=>Math.round(v).toLocaleString('en-US');
  const ICON={food:'🍽️',transport:'🚕',shopping:'🛍️',bills:'🧾',health:'💊',fun:'🎮',other:'•'};
  let bg=null,f=null,msg='',busy=false,obM='';
  function close(){if(bg){bg.remove();bg=null;document.removeEventListener('keydown',esc);}}
  function esc(e){if(e.key==='Escape')close();}
  function open(k){
    close();msg='';busy=false;obM='';
    f={k:k,a:'',c:'om',cat:'food',date:today(),note:'',acc:k==='eg'?(P.famAcc||''):'',rate:String(P.famRate||WHPlanD.rate()),to:P.famTo||s('toDef')};
    bg=h('div',{id:'qsBg',onclick:e=>{if(e.target===bg)close();}},h('div',{id:'qs',role:'dialog',ariaModal:'true'}));
    document.body.append(bg);document.addEventListener('keydown',esc);draw();
    const i=bg.querySelector('#qsA');if(i)i.focus();
  }
  const accs=()=>mlist('ac').length?fld(s('acc'),accSel(f.acc,v=>{f.acc=v;})):'';
  const foot=(go2)=>h('div',{class:'row',style:'margin-top:14px'},h('button',{type:'button',class:'pri',id:'qsOk',disabled:busy,textContent:s('save'),onclick:go2}),h('button',{type:'button',textContent:s('close'),onclick:close}),
    f.k==='eg'?h('button',{type:'button',textContent:s('more'),onclick:()=>{close();go('fam');}}):'',h('span',{class:'lfMsg bad',textContent:msg}));
  const rials=()=>{const a=parseFloat(f.a);return a>0?n3(f.c==='eg'?a/(f.k==='eg'?parseFloat(f.rate):WHPlanD.rate()):a):0;};
  function amtBox(hint){
    const out=h('div',{class:'sub',id:'qsH'}),up=()=>{out.textContent=rials()>0?hint():'';};
    const seg=h('div',{class:'qsC'},['om','eg'].map(c=>h('button',{type:'button',class:f.c===c?'on':'',ariaPressed:String(f.c===c),textContent:s(c),onclick:()=>{f.c=c;draw();}})));
    const x=h('div',{},h('div',{class:'qsR'},h('input',{type:'number',id:'qsA',min:0,step:'any',inputmode:'decimal',placeholder:'0',ariaLabel:s('amt'),value:f.a,oninput:e=>{f.a=e.target.value;up();},onkeydown:e=>{if(e.key==='Enter'){const b=bg.querySelector('#qsOk');if(b)b.click();}}}),seg),out);
    up();x.up=up;return x;
  }
  function spent(){
    const save=async()=>{const a=rials();if(!(a>0)){msg=s('bad');draw();return;}if(busy)return;busy=true;
      const eg=f.c==='eg'?egp(parseFloat(f.a))+' '+s('eg'):'';
      await saveM(mid(),{k:'ou',date:f.date||today(),amt:a,acc:f.acc,cat:f.cat,note:[f.note.trim(),eg].filter(Boolean).join(' • ').slice(0,120)});fin();};
    return [amtBox(()=>f.c==='eg'?s('eq',{a:omr(rials())})+' • '+s('exN',{r:WHPlanD.rate()}):''),
      h('div',{class:'sub',style:'margin:12px 0 6px',textContent:s('cat')}),
      h('div',{class:'qsG'},MCATS.out.filter(c=>c!=='fam').map(c=>h('button',{type:'button',class:f.cat===c?'on':'',ariaPressed:String(f.cat===c),onclick:()=>{f.cat=c;draw();}},h('span',{textContent:ICON[c]||'•'}),h('span',{textContent:mcL(c)})))),
      h('div',{class:'grid2',style:'margin-top:12px'},fld(s('date'),h('input',{type:'date',value:f.date,onchange:e=>{f.date=e.target.value||today();}})),fld(s('note'),h('input',{type:'text',maxLength:80,value:f.note,oninput:e=>{f.note=e.target.value;}})),accs()),foot(save)];
  }
  function sent(){
    const save=async()=>{const a=rials();if(!(a>0)){msg=s('bad');draw();return;}if(busy)return;busy=true;
      const r=parseFloat(f.rate),ok=await WHLife.famAdd({date:f.date,omr:a,rate:r,egp:f.c==='eg'?parseFloat(f.a):a*r,fee:0,to:f.to,via:P.famVia||'',acc:f.acc,note:''});
      if(ok)fin();else{busy=false;msg=s('bad');draw();}};
    const ab=amtBox(()=>f.c==='eg'?s('cost',{a:omr(rials())}):s('got',{a:egp(rials()*parseFloat(f.rate))}));
    return [ab,h('div',{class:'grid2',style:'margin-top:12px'},fld(s('rate'),h('input',{type:'number',min:1,step:0.01,inputmode:'decimal',value:f.rate,oninput:e=>{f.rate=e.target.value;ab.up();}})),
      fld(s('to'),h('input',{type:'text',maxLength:40,value:f.to,oninput:e=>{f.to=e.target.value;}})),fld(s('date'),h('input',{type:'date',value:f.date,onchange:e=>{f.date=e.target.value||today();}})),accs()),foot(save)];
  }
  const step=(m,d)=>{const x=new Date(+m.slice(0,4),+m.slice(5,7)-1+d,1);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');};
  function paid(){
    const its=m=>expItems(m).filter(x=>x.e.cat!=='daily');
    if(!obM){obM=today().slice(0,7);if(!its(obM).some(x=>!x.pd)&&its(step(obM,1)).length)obM=step(obM,1);}
    const m=obM,a=its(m),left=a.filter(x=>!x.pd).reduce((t2,x)=>t2+x.e.amt,0);
    const nb=d=>h('button',{type:'button',class:'lfNb',textContent:(lang==='ar')===(d<0)?'›':'‹',onclick:()=>{obM=step(m,d);draw();}});
    return [h('div',{class:'row sp'},h('div',{class:'row lfMp'},nb(-1),h('b',{textContent:new Date(+m.slice(0,4),+m.slice(5,7)-1,1).toLocaleDateString(t('loc2'),{month:'long',year:'numeric'})}),nb(1)),a.length?h('b',{class:left>0?'':'okc',textContent:left>0?s('left',{a:money(left)}):s('done')}):''),
      h('div',{class:'sub',style:'margin:6px 0',textContent:a.length?s('pay'):s('none')}),
      h('div',{class:'qsL'},a.map((x,i)=>{const hd=!i||(a[i-1].e.loc==='eg')!==(x.e.loc==='eg')?h('b',{class:'qsGr',textContent:t(x.e.loc==='eg'?'expEg':'expOm')}):'';const cov=!!(x.cov&&!(x.e.paid||{})[x.e.rec?m:'o']);return [hd,h('label',{class:x.pd?'pd':''},h('input',{type:'checkbox',checked:!!x.pd,disabled:cov,onchange:()=>{togPaid(x.id,m);draw();}}),h('span',{class:'n'},h('b',{textContent:x.e.title}),cov?h('span',{class:'sub',textContent:s('covd')}):''),
        h('span',{class:'v'},h('b',{textContent:money(x.e.amt)}),x.e.eg>0&&!priv?h('span',{class:'sub',textContent:egp(x.e.eg)+' '+s('eg')}):''))];}).flat()),
      h('div',{class:'row',style:'margin-top:14px'},h('button',{type:'button',textContent:s('close'),onclick:close}))];
  }
  function fin(){const b=bg&&bg.querySelector('#qs');if(!b)return;b.replaceChildren(h('div',{class:'qsD',role:'status',textContent:s('ok')}));const me=bg;let w=null;try{if(f.k==='sp'&&window.WHLife&&WHLife.wbMsg)w=WHLife.wbMsg();}catch(e){}if(w)b.append(h('div',{class:'qsW '+w.c,textContent:w.x}));setTimeout(()=>{if(bg===me)close();},w?2600:900);}
  function draw(){
    const b=bg&&bg.querySelector('#qs');if(!b)return;const T2={sp:['🧾','qSp',spent],eg:['💌','qEg',sent],ob:['✅','qOb',paid]}[f.k];
    b.replaceChildren(h('h3',{textContent:T2[0]+' '+s(T2[1])}),...T2[2]().filter(Boolean));b.setAttribute('aria-label',s(T2[1]));msg='';
  }
  window.WHQuickX=[['🧾',()=>s('qSp'),()=>open('sp')],['💌',()=>s('qEg'),()=>open('eg')],['✅',()=>s('qOb'),()=>open('ob')]].concat(window.WHQuickX||[]);
  window.WHQuick={open:open,close:close};
})();
