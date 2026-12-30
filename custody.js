/* Mohamed System v32: custody page. Upload the invoice photos, type one number, choose: handed to the company, or the company paid it back.
   Same records as before: ci-* = invoices (aid = first photo, im = more photos), cf-* = money from the company (can carry photos too). */
(function(){
  const L={
    ar:{t:'👛 العهدة',sub:'ارفع صورة الفاتورة، اكتب الرقم، واختار.',add:'صور الفواتير',ph:'📷 ارفع صور',amt:'المبلغ',date:'التاريخ',give:'سلّمته للشركة',back:'الشركة رجّعته ليا',
      left:'الباقي معاك من العهدة',own:'دفعت من فلوسك الشخصية',ownS:'زيادة عن العهدة، لحد ما الشركة ترجّعها',ownN:'العهدة مغطية كل الفواتير',base:'العهدة اللي مستلمها',chg:'تعديل',gs:'إجمالي الفواتير',split:'لو فاتورة: {a} من العهدة، و{b} من فلوسك الشخصية',allOwn:'لو فاتورة: العهدة خلصت، المبلغ كله من فلوسك الشخصية',kept:'الصور اتحفظت ✓ اكتب المبلغ واختار',wait:'الصور دي محفوظة ومستنية المبلغ.',bs:'الشركة رجّعت',un:'فواتير لسه ما سلّمتهاش',
      bad:'اكتب المبلغ الأول',up:'جاري الحفظ…',ok:'اتسجل واتحفظت الصور ✓',ok0:'اتسجل ✓',fail:'الصورة ما اتحفظتش، جرّب تاني',type:'الملف ده مش صورة ولا PDF',
      list:'السجل',none:'لسه مفيش حاجة مسجلة.',f0:'الكل',f1:'سلّمته',f2:'رجعلي',addP:'أضف صورة',edit:'تعديل المبلغ',save:'حفظ',del:'مسح',hand:'سلّمتها دلوقتي',pend:'لسه ما اتسلمتش',old:'تفاصيل أكتر: قيمة العهدة الأساسية، رقم الفاتورة والبيان، والكشوف',q:'عهدة: صورة فاتورة',pn:'صورة {n}',rm:'شيل الصورة'},
    en:{t:'👛 Petty cash',sub:'Upload the invoice photo, type the number, and choose.',add:'Invoice photos',ph:'📷 Upload photos',amt:'Amount',date:'Date',give:'Handed to the company',back:'Company paid me back',
      left:'Left of the petty cash',own:'Paid from your own money',ownS:'Above the petty cash, until the company pays it back',ownN:'The petty cash covers all invoices',base:'Petty cash you received',chg:'Change',gs:'Total invoices',split:'As an invoice: {a} from the petty cash, {b} from your own money',allOwn:'As an invoice: the petty cash is used up, all of it is your own money',kept:'Photos saved ✓ Type the amount and choose',wait:'These photos are saved and waiting for the amount.',bs:'Paid back by the company',un:'Invoices not handed in yet',
      bad:'Enter the amount first',up:'Saving…',ok:'Logged, photos saved ✓',ok0:'Logged ✓',fail:'The photo was not saved, try again',type:'This file is not a photo or a PDF',
      list:'History',none:'Nothing logged yet.',f0:'All',f1:'Handed in',f2:'Paid back',addP:'Add photo',edit:'Edit amount',save:'Save',del:'Delete',hand:'Handed in now',pend:'Not handed in yet',old:'More details: base amount, invoice number and description, statements',q:'Petty cash: invoice photo',pn:'Photo {n}',rm:'Remove photo'}};
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k]||k;if(v)Object.keys(v).forEach(n=>{x=x.split('{'+n+'}').join(v[n]);});return x;};
  const n3=v=>Math.round((+v||0)*1000)/1000,ID=/^[0-9a-f]{32}$/;
  // photos of an entry: [id, isPdf]
  const phs=x=>[].concat(x.aid?[[x.aid,x.ct==='application/pdf']]:[],(x.im||[]).filter(i=>i&&ID.test(i.id)).map(i=>[i.id,i.ct==='application/pdf']));
  const mp=id=>id.indexOf('ci-')===0?cinv:cfund,kd=id=>id.indexOf('ci-')===0?'ci':'cf';
  // the float (cusBase) is used up first; what is above it is his own money until the company pays it back
  function stat(){
    const c=cusStat();let b=0;Object.values(cfund).forEach(x=>{b+=x.amt;});
    return {base:n3(cusBase()),spent:n3(c.spent),back:n3(b),left:n3(c.left),own:n3(c.pers),un:n3(c.un),nu:c.n-c.nd};
  }
  let F={amt:'',date:today()},msg='',busy=false,flt=0,ed='',shown=30,be=false;
  const okType=f=>f.type==='application/pdf'||/^image\//.test(f.type);
  // photos are kept the moment they are picked: they wait on a record without a number (dr:1) until he types it
  const draft=()=>Object.keys(cinv).filter(i=>cinv[i].dr).sort()[0]||'';
  async function put(files){
    if(busy)return;const fs=files.filter(okType);
    if(!fs.length){msg='!'+s('type');drawForm();return;}
    busy=true;msg=s('up');drawForm();let n=0;
    try{const A=await claude.use('assets');
      for(const f of fs){const o=await keep(A,f),id=draft()||nid('ci');await saveCx(id,withPh(cinv[id]||{date:today(),no:'',note:'',amt:0,deliv:false,dd:'',dr:1},[o]),'ci');n++;}
      msg=fs.length<files.length?'!'+s('type'):s('kept');}
    catch(e){msg='!'+s('fail')+(n?' ('+n+'/'+fs.length+')':'');}
    finally{busy=false;drawForm();}
  }
  async function keep(A,f){const pdf=f.type==='application/pdf',r=await A.upload(pdf?f:await shrink(f));return {id:r.id,ct:pdf?'application/pdf':'image'};}
  // puts new photos on a record without touching the ones it has
  const withPh=(x,a)=>{const k=Object.assign({},x);a=a.slice();if(!k.aid&&a.length){const o=a.shift();k.aid=o.id;k.ct=o.ct;}if(a.length)k.im=(k.im||[]).concat(a);return k;};
  // takes one photo off the waiting record, only when he presses its x
  async function drop(pid){
    const id=draft();if(!id)return;const x=cinv[id],a=phs(x).filter(p=>p[0]!==pid).map(p=>({id:p[0],ct:p[1]?'application/pdf':'image'}));
    if(a.length){const k=Object.assign({},x);delete k.aid;delete k.ct;delete k.im;await saveCx(id,withPh(k,a),'ci');}else await delCx(id,'ci');
    try{const A=await claude.use('assets');await A.delete(pid);}catch(e){}
    drawForm();
  }
  async function add(kind){
    if(busy)return;const a=parseFloat(F.amt);
    if(!(a>0)){msg='!'+s('bad');drawForm();const i=document.getElementById('cuA');if(i)i.focus();return;}
    busy=true;const di=draft(),dx=di?cinv[di]:null,d=F.date||today(),ph=dx?phs(dx).map(p=>({id:p[0],ct:p[1]?'application/pdf':'image'})):[];
    F={amt:'',date:today()};msg=s(ph.length?'ok':'ok0');
    try{
      if(kind==='ci'){const x=Object.assign({date:d,no:'',note:''},dx||{},{date:d,amt:n3(a),deliv:true,dd:d});delete x.dr;await saveCx(di||nid('ci'),x,'ci');}
      else{await saveCx(nid('cf'),withPh({date:d,amt:n3(a),note:''},ph),'cf');if(di)await delCx(di,'ci');}
    }finally{busy=false;drawForm();drawRest();}
  }
  async function addPh(id,files){
    const fs=files.filter(okType);if(!fs.length){msg='!'+s('type');drawForm();return;}
    try{const A=await claude.use('assets');for(const f of fs){const o=await keep(A,f),x=mp(id)[id];if(x)await saveCx(id,withPh(x,[o]),kd(id));}}catch(e){msg='!'+s('fail');drawForm();}
  }
  // photos stay in the store after a delete, so "undo" brings the entry back with them
  const del=id=>delCx(id,kd(id));
  const pick=(label,cls,fn)=>h('label',{class:'cuPk '+cls},label,h('input',{type:'file',accept:'image/*,application/pdf',multiple:true,onchange:e=>{const f=[...e.target.files];e.target.value='';if(f.length)fn(f);}}));
  function drawTh(){
    const b=document.getElementById('cuDr');if(!b)return;const id=draft(),a=id?phs(cinv[id]):[];
    b.replaceChildren(a.length?h('div',{class:'cuTh'},a.map((p,i)=>h('div',{class:'cuTw'},th(p,i),h('button',{type:'button',class:'cuX',ariaLabel:s('rm'),title:s('rm'),disabled:busy,textContent:'✕',onclick:()=>drop(p[0])})))):'',a.length?h('div',{class:'sub',textContent:s('wait')}):'');
  }
  // how a new invoice of this amount splits between the float and his own money
  function hint(){
    const b=document.getElementById('cuH');if(!b)return;const a=n3(parseFloat(F.amt)),l=n3(cusStat().left),own=n3(a-l);
    b.textContent=a>0&&own>0?(l>0?s('split',{a:plain(l),b:plain(own)}):s('allOwn')):'';
  }
  const plain=v=>n3(v).toFixed(3)+' '+curL();
  function drawForm(){
    const b=document.getElementById('cuForm');if(!b)return;
    const bad=msg[0]==='!';
    b.replaceChildren(
      pick(s('ph'),'big',put),h('div',{id:'cuDr'}),
      h('div',{class:'cuIn'},h('input',{type:'number',id:'cuA',min:0,step:'any',inputmode:'decimal',placeholder:s('amt'),ariaLabel:s('amt'),value:F.amt,oninput:e=>{F.amt=e.target.value;hint();}}),h('span',{textContent:curL()}),
        h('input',{type:'date',ariaLabel:s('date'),value:F.date,onchange:e=>{F.date=e.target.value||today();}})),
      h('div',{class:'sub',id:'cuH'}),
      h('div',{class:'cuBt'},h('button',{type:'button',class:'pri',id:'cuGive',disabled:busy,textContent:'📤 '+s('give'),onclick:()=>add('ci')}),h('button',{type:'button',class:'cuBk',id:'cuBack',disabled:busy,textContent:'📥 '+s('back'),onclick:()=>add('cf')})),
      h('div',{class:'lfMsg '+(bad?'bad':'ok'),role:'status',textContent:msg.replace(/^!/,'')}));
    drawTh();hint();
  }
  function th(p,i){
    const n=s('pn',{n:i+1});if(p[1])return h('a',{class:'cuT',href:'/_blob/'+p[0],target:'_blank',rel:'noopener',textContent:'📎 PDF'});
    const im=h('img',{alt:n,loading:'lazy'});WHRS.img(p[0]).then(u=>{if(u)im.src=u;});return h('button',{type:'button',class:'cuT',ariaLabel:n,onclick:()=>WHImg(p[0])},im);
  }
  function row(id){
    const x=mp(id)[id],inv=kd(id)==='ci',pend=inv&&!x.deliv,P2=phs(x);let ei=null;
    return h('div',{class:'cuR'},
      h('div',{class:'row sp'},h('span',{class:'cuK '+(pend?'p':inv?'g':'b'),textContent:pend?s('pend'):inv?'📤 '+s('give'):'📥 '+s('back')}),h('b',{textContent:money(x.amt)})),
      h('div',{class:'sub',textContent:[x.date,x.no?'#'+x.no:'',x.note].filter(Boolean).join(' • ')}),
      P2.length?h('div',{class:'cuTh'},P2.map(th)):'',
      ed===id?h('div',{class:'row'},ei=h('input',{type:'number',min:0,step:'any',inputmode:'decimal',ariaLabel:s('amt'),value:x.amt,style:'width:120px'}),h('button',{type:'button',class:'pri',textContent:s('save'),onclick:()=>{const a=parseFloat(ei.value);if(!(a>0))return;ed='';saveCx(id,Object.assign({},mp(id)[id],{amt:n3(a)}),kd(id));}})):'',
      h('div',{class:'row cuAc'},pend?h('button',{type:'button',textContent:s('hand'),onclick:()=>saveCx(id,Object.assign({},x,{deliv:true,dd:today()}),'ci')}):'',
        pick('📷 '+s('addP'),'sm',f=>addPh(id,f)),h('button',{type:'button',textContent:s('edit'),onclick:()=>{ed=ed===id?'':id;drawRest();}}),h('button',{type:'button',textContent:s('del'),onclick:e=>cf2(e.currentTarget,()=>del(id))})));
  }
  function drawRest(){
    const a=document.getElementById('cuSum'),b=document.getElementById('cuList');if(!a||!b)return;
    const S=stat(),ln=(l,v,c)=>h('div',{class:'sum'},h('span',{textContent:l}),h('b',{class:c||'',textContent:money(v)}));
    let bi=null;
    a.replaceChildren(h('div',{class:'cuBig'},h('span',{textContent:s('left')}),h('b',{id:'cuLeft',class:S.left>0?'ok':'bad',textContent:money(S.left)})),
      h('div',{class:'cuBig'},h('span',{},s('own'),h('div',{class:'sub',textContent:s(S.own>0?'ownS':'ownN')})),h('b',{id:'cuOwn',class:S.own>0?'bad':'',textContent:money(S.own)})),
      be?h('div',{class:'row'},h('span',{textContent:s('base')}),bi=h('input',{type:'number',id:'cuB',min:0,step:'any',inputmode:'decimal',ariaLabel:s('base'),value:S.base,style:'width:110px'}),h('button',{type:'button',class:'pri',textContent:s('save'),onclick:()=>{const v=parseFloat(bi.value);if(!(v>=0))return;be=false;P.cus=n3(v);saveSettings();renderCus();hint();}}))
        :h('div',{class:'sum'},h('span',{},s('base')+' ',h('button',{type:'button',class:'cuE',textContent:s('chg'),onclick:()=>{be=true;drawRest();}})),h('b',{textContent:money(S.base)})),
      ln(s('gs'),S.spent),ln(s('bs'),S.back),S.nu?ln(s('un')+' ('+S.nu+')',S.un,'bad'):'');
    const ids=(flt===2?[]:Object.keys(cinv).filter(i=>!cinv[i].dr)).concat(flt===1?[]:Object.keys(cfund)).sort((p,q)=>mp(q)[q].date.localeCompare(mp(p)[p].date)||q.slice(3).localeCompare(p.slice(3)));
    b.replaceChildren(h('h3',{textContent:s('list')+' ('+ids.length+')'}),h('div',{class:'seg2'},[0,1,2].map(i=>h('button',{type:'button',class:flt===i?'sel':'',textContent:s('f'+i),onclick:()=>{flt=i;shown=30;drawRest();}}))),
      ...(ids.length?ids.slice(0,shown).map(row):[h('div',{class:'mut',textContent:s('none')})]),
      ids.length>shown?h('button',{type:'button',textContent:'+ '+(ids.length-shown),onclick:()=>{shown+=30;drawRest();}}):'');
  }
  let built='';
  function render(){
    const c=document.getElementById('cuCard');if(!c)return;
    // the form is built once per language, so a sync coming in never wipes what he is typing
    if(built!==lang){built=lang;if(!busy)msg='';c.replaceChildren(h('h2',{textContent:s('t')}),h('div',{class:'sub',textContent:s('sub')}),h('div',{id:'cuForm'}),h('div',{id:'cuSum'}),h('div',{id:'cuList'}));drawForm();}
    drawTh();hint();
    if(!c.querySelector('.cuR input[type=number]:focus,#cuB:focus'))drawRest();
  }
  // the earlier custody card stays whole, folded under the new one
  let oldOpen=false;
  const rc0=renderCus;renderCus=function(){rc0.apply(this,arguments);const c=document.getElementById('cusCard');
    if(c){const k=[...c.childNodes];c.replaceChildren(h('details',{open:oldOpen,ontoggle:e=>{oldOpen=e.target.open;}},h('summary',{textContent:s('old')}),...k));}
    if(sec==='cu')render();};
  const names=()=>['ar','en'].forEach(l=>{T[l].nCu=T[l].nCus;});
  names();
  document.getElementById('cusCard').before(h('div',{class:'card lfCard',id:'cuCard',hidden:true}));
  SECTIONS.push({id:'cu',icon:'👛',k:'nCu',cards:['cuCard','cusCard']});
  const g=GROUPS.find(x=>x.id==='me');if(g)[g.items,g.tabs].forEach(a=>{if(!a||a.indexOf('cu')>=0)return;const i=a.indexOf('mon');a.splice(i>=0?i+1:a.length,0,'cu');});
  const go0=go;go=function(id){return go0.call(this,id==='cus'?'cu':id);};
  let last='';const rn=renderNav;renderNav=function(){rn.apply(this,arguments);if(sec!==last){last=sec;msg='';if(sec==='cu'){built='';render();}}};
  const al=applyLang;applyLang=function(){names();al.apply(this,arguments);if(sec==='cu')render();};
  window.WHQuickX=(window.WHQuickX||[]).concat([['👛',()=>s('q'),()=>{go('cu');window.scrollTo(0,0);}]]);
  window.WHCus={stat:stat,photos:phs};
})();
