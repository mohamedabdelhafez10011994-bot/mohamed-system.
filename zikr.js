/* Mohamed System v21: Adhkar section (morning and evening, well-known but weak, best supplications, ruqyah).
   Texts live in adhkar-data.js (window.WHADK). Every item has its own tap counter and a button that opens its
   chain and sources. Counts live in the synced doc "zikr" (no date field): {day, c:{key:n}} and restart each day. */
(function(){
  const D=window.WHADK;if(!D)return;
  const L={
    ar:{gZk:'الأذكار',nZkm:'الصباح والمساء',nZkw:'مشهورة وفيها ضعف',nZkd:'أفضل الأدعية',nZkr:'الرقية الشرعية',
      mT:'أذكار الصباح والمساء',mS:'دوس على الزرار بعد كل مرة تقول فيها الذكر. العداد بيبدأ من جديد كل يوم لوحده.',
      wT:'أذكار مشهورة ضعّفها المحدّثون',wS:'أذكار متداولة، لكن العلماء اتكلموا في ثبوتها. السبب مكتوب تحت كل ذكر.',
      dT:'أفضل الأدعية من القرآن والسنة',dS:'أدعية قرآنية بنص الآية، وأدعية نبوية بمصدرها.',
      rT:'الرقية الشرعية',rS:'اقرأها على نفسك أو على المريض، وعدّ كل مرة من الزرار.',
      rN:'الرقية سبب والشفاء من الله وحده، ولا بأس بها ما لم يكن فيها شرك (مسلم 2200). وهي لا تغني عن الطبيب والدواء.',
      am:'🌅 الصباح',pm:'🌙 المساء',hAll:'صباحًا ومساءً',hAm:'في الصباح بس',hPm:'في المساء بس',hDay:'في اليوم كله',
      hQ:'من القرآن الكريم',hSn:'من السنة النبوية',hR1:'الرقية من القرآن والسنة',hR2:'آيات تُقرأ لعلاج السحر',hR2s:'اختيار من أهل العلم (ابن باز)، مش حديث بنصها.',
      q:'القرآن',sn:'السنة',src:'الأسانيد والمصادر',hide:'إخفاء الأسانيد والمصادر',lM:'المصدر',lG:'الدرجة',lI:'السند',noI:'اسم الصحابي مذكور في المصدر. نص السند الكامل مش متوفر هنا.',
      tap:'اضغط للعد',of:'من',free:'من غير عدد محدد',done:'تم',times:'{n} مرات',once:'مرة واحدة',t100:'100 مرة',minus:'نقّص واحدة',zero:'صفّر العداد',
      prog:'خلصت {a} من {b}',all:'خلصت أذكار {w} ✓ تقبل الله',wAm:'الصباح',wPm:'المساء',reset:'↺ ابدأ من الأول',sure:'متأكد؟ دوس تاني',big:'كبّر الخط',small:'صغّر الخط'},
    en:{gZk:'Adhkar',nZkm:'Morning & evening',nZkw:'Known but weak',nZkd:'Best supplications',nZkr:'Ruqyah',
      mT:'Morning and evening adhkar',mS:'Tap the button each time you say it. The counters restart by themselves every day.',
      wT:'Well-known adhkar graded weak',wS:'Widely shared, but hadith scholars questioned them. The reason is under each one.',
      dT:'Best supplications from the Quran and Sunnah',dS:'Quranic supplications in the words of the verse, and prophetic ones with their source.',
      rT:'Ruqyah',rS:'Read it over yourself or the sick person and count each time with the button.',
      rN:'Ruqyah is a means and healing is from Allah alone. It is allowed as long as it has no shirk (Muslim 2200). It does not replace a doctor or medicine.',
      am:'🌅 Morning',pm:'🌙 Evening',hAll:'Morning and evening',hAm:'Morning only',hPm:'Evening only',hDay:'Any time of the day',
      hQ:'From the Quran',hSn:'From the Sunnah',hR1:'Ruqyah from the Quran and Sunnah',hR2:'Verses read against magic',hR2s:'Chosen by scholars (Ibn Baz), not named in a hadith.',
      q:'Quran',sn:'Sunnah',src:'Chain and sources',hide:'Hide chain and sources',lM:'Source',lG:'Grade',lI:'Chain',noI:'The companion is named in the source. The full chain is not available here.',
      tap:'Tap to count',of:'of',free:'No set number',done:'Done',times:'{n} times',once:'Once',t100:'100 times',minus:'Take one off',zero:'Reset counter',
      prog:'{a} of {b} done',all:'{w} adhkar done ✓',wAm:'Morning',wPm:'Evening',reset:'↺ Start over',sure:'Sure? Tap again',big:'Larger text',small:'Smaller text'}};
  const s=(k,v)=>{let x=(L[lang]||L.ar)[k];if(x==null)x=L.ar[k];if(v)Object.keys(v).forEach(n=>{x=x.split('{'+n+'}').join(v[n]);});return x;};
  const safe=f=>function(){try{return f.apply(this,arguments);}catch(e){console.error(e);}};
  const buzz=p=>{try{if(navigator.vibrate)navigator.vibrate(p);}catch(e){}};

  /* ---------- counters (doc "zikr") ---------- */
  let Z={day:'',c:{}},rev=0,touched=0,sT=null,saving=0;
  const norm=d=>{const o={day:String((d&&d.day)||''),c:{}};const c=(d&&d.c)||{};Object.keys(c).forEach(k=>{const n=Math.floor(+c[k]);if(n>0&&n<1e6)o.c[k]=n;});return o;};
  const fresh=()=>{if(Z.day!==today()){Z={day:today(),c:{}};rev++;}};
  // a copy on this device shows the counts at once and keeps a tap made just before the app is closed
  const LK='whzikr';let ready=false,dirty=false;
  const mirror=()=>{try{localStorage.setItem(LK,JSON.stringify({day:Z.day,c:Z.c,d:dirty?1:0}));}catch(e){}};
  try{const m=JSON.parse(localStorage.getItem(LK)||'null');if(m&&m.day===today()){Z=norm(m);dirty=!!m.d;}}catch(e){}
  async function load(){
    if(typeof col==='undefined'||!col||saving||(ready&&sT))return false;const t0=touched;
    try{
      const g=await col.doc('zikr').get();if(saving||t0!==touched)return false;
      const first=!ready;ready=true;
      const n=norm(g.exists?g.data():null),same=n.day===today();
      if(first&&dirty){ // taps not stored yet: keep the larger count of each
        if(same&&Z.day===n.day)Object.keys(n.c).forEach(k=>{Z.c[k]=Math.max(Z.c[k]||0,n.c[k]);});
        rev++;save();return true;}
      if(!same||(n.day===Z.day&&JSON.stringify(n.c)===JSON.stringify(Z.c)))return false;
      Z=n;rev++;mirror();return true;
    }catch(e){return false;}
  }
  async function save(){
    clearTimeout(sT);sT=null;if(!ready)return;saving++;const t0=touched;
    try{await col.doc('zikr').set({day:Z.day,c:Object.assign({},Z.c)});if(t0===touched){dirty=false;mirror();}}
    catch(e){try{setStatus('saveerr','bad');}catch(_){}}finally{saving--;}
  }
  const soon=()=>{touched++;dirty=true;mirror();clearTimeout(sT);sT=setTimeout(save,700);};
  const cnt=k=>Z.day===today()?(Z.c[k]||0):0;
  function put(k,n){fresh();if(n>0)Z.c[k]=n;else delete Z.c[k];soon();}

  /* ---------- view state ---------- */
  let when=null,dTab='q';const open={};
  const autoWhen=()=>{const x=new Date().getHours();return x>=3&&x<15?'am':'pm';};
  const W=()=>when||autoWhen();
  const SZ=[20,23,26,30,34];let sz=1;try{const v=parseInt(localStorage.getItem('whzksz'),10);if(v>=0&&v<SZ.length)sz=v;}catch(e){}
  const applySz=()=>document.documentElement.style.setProperty('--zk',SZ[sz]+'px');
  function setSz(n){sz=Math.max(0,Math.min(SZ.length-1,n));try{localStorage.setItem('whzksz',String(sz));}catch(e){}applySz();document.querySelectorAll('.zkSz button').forEach((b,i)=>{b.disabled=i?sz>=SZ.length-1:sz<=0;});}
  const szBox=()=>h('div',{class:'zkSz'},
    h('button',{type:'button',textContent:lang==='ar'?'أ−':'A−',title:s('small'),ariaLabel:s('small'),disabled:sz<=0,onclick:()=>setSz(sz-1)}),
    h('button',{type:'button',textContent:lang==='ar'?'أ+':'A+',title:s('big'),ariaLabel:s('big'),disabled:sz>=SZ.length-1,onclick:()=>setSz(sz+1)}));
  const head=(a,b)=>h('div',{class:'zkHd'},h('div',{},h('h2',{style:'margin:0 0 2px',textContent:a}),h('div',{class:'sub',textContent:b})),szBox());
  const goal=n=>!n?s('free'):n===1?s('once'):n>=11?(lang==='ar'?n+' مرة':n+' times'):s('times',{n:n});

  /* one item: text, note, big counter, then the chain and sources behind a button */
  function item(o,m,after){
    const key=o.w==='day'||!m?o.k:m+'.'+o.k,rows=(m&&o[m==='pm'?'p':'a'])||o.x;
    const box=h('article',{class:'zk',id:'zk_'+key.replace('.','_')});
    const num=h('b',{class:'zkN'}),lab=h('span',{class:'zkL'}),bar=h('i',{class:'zkB','aria-hidden':'true'});
    const tap=h('button',{type:'button',class:'zkTap'},bar,num,lab);
    const less=h('button',{type:'button',class:'zkS',textContent:'−1',title:s('minus'),ariaLabel:s('minus')});
    const zero=h('button',{type:'button',class:'zkS',textContent:'↺',title:s('zero'),ariaLabel:s('zero')});
    const paint=()=>{const n=cnt(key),g=o.n,d=g>0&&n>=g;box.classList.toggle('zkDone',d);
      num.textContent=g>0?n+' / '+g:String(n);lab.textContent=d?'✓ '+s('done'):s('tap');
      bar.style.width=(g>0?Math.min(100,n/g*100):0)+'%';less.disabled=zero.disabled=!n;
      tap.setAttribute('aria-label',o.t+': '+n+(g>0?' '+s('of')+' '+g:'')+'. '+s('tap'));};
    const step=n=>{put(key,n);paint();if(after)after();};
    tap.addEventListener('click',()=>{const n=cnt(key)+1;step(n);buzz(o.n>0&&n===o.n?[60,50,90]:12);});
    less.addEventListener('click',()=>step(Math.max(0,cnt(key)-1)));
    zero.addEventListener('click',()=>step(0));
    const row=(l,v)=>v?h('p',{},h('b',{textContent:l+': '}),h('span',{textContent:v})):'';
    const more=h('div',{class:'zkM',id:box.id+'_m',hidden:!open[key]},row(s('lM'),o.m),row(s('lG'),o.g),
      o.i?h('p',{class:'zkI'},h('b',{textContent:s('lI')+': '}),h('span',{textContent:o.i})):(o.g?row(s('lI'),s('noI')):''),o.ix?h('p',{class:'sub',textContent:o.ix}):'');
    const mb=h('button',{type:'button',class:'zkSrc'});
    const mp=()=>{more.hidden=!open[key];mb.textContent=(open[key]?'▴ ':'▾ ')+(open[key]?s('hide'):s('src'));mb.setAttribute('aria-expanded',open[key]?'true':'false');};
    mb.setAttribute('aria-controls',more.id);mb.addEventListener('click',()=>{open[key]=!open[key];mp();});mp();
    box.append(h('header',{},h('h3',{textContent:o.t}),h('span',{class:'zkG',textContent:goal(o.n)})),
      ...rows.map(r=>h('p',{class:'zkT'+(r[0]?' q':''),lang:'ar',dir:'rtl',textContent:r[1]})),
      o.f?h('p',{class:'zkF',lang:'ar',dir:'rtl',textContent:o.f}):'',
      h('div',{class:'zkC'},tap,less,zero),mb,more);
    paint();return box;
  }
  const sect=(t,sub)=>h('div',{class:'zkH'},h('h3',{textContent:t}),sub?h('div',{class:'sub',textContent:sub}):'');
  const seg=(opts,val,cb)=>h('div',{class:'lfSeg zkSeg',role:'group'},...opts.map(x=>{const b=h('button',{type:'button',class:x[0]===val?'sel':'',textContent:x[1],onclick:()=>cb(x[0])});b.setAttribute('aria-pressed',x[0]===val?'true':'false');return b;}));
  const kOf=(o,m)=>o.w==='day'||!m?o.k:m+'.'+o.k;

  /* progress line + "start over" (two taps) for a list */
  function progress(list,m,msg){
    const tx=h('b',{}),fill=h('i',{}),rs=h('button',{type:'button',class:'zkR',textContent:s('reset')});let arm=0;
    const count=list.filter(o=>o.n>0);
    const up=()=>{const a=count.filter(o=>cnt(kOf(o,m))>=o.n).length;tx.textContent=a===count.length?msg():s('prog',{a:a,b:count.length});fill.style.width=(count.length?a/count.length*100:0)+'%';rs.disabled=!list.some(o=>cnt(kOf(o,m))>0);};
    rs.addEventListener('click',()=>{if(!arm){arm=1;rs.textContent=s('sure');setTimeout(()=>{arm=0;rs.textContent=s('reset');},3000);return;}
      fresh();list.forEach(o=>{delete Z.c[kOf(o,m)];});soon();rev++;renderMine();});
    up();return {el:h('div',{class:'zkP'},h('div',{class:'zkPr'},tx,rs),h('div',{class:'zkPb'},fill)),up:up};
  }
  const R={
    zkm(c){const m=W(),A=D.am.filter(o=>!o.w||o.w===m||o.w==='day'),core=A.filter(o=>o.w!=='day');
      const pg=progress(core,m,()=>s('all',{w:m==='am'?s('wAm'):s('wPm')}));
      const G=(t,l)=>l.length?[sect(t),...l.map(o=>item(o,m,pg.up))]:[];
      c.replaceChildren(head(s('mT'),s('mS')),seg([['am',s('am')],['pm',s('pm')]],m,v=>{when=v;renderMine();}),pg.el,
        ...G(s('hAll'),A.filter(o=>!o.w)),...G(m==='am'?s('hAm'):s('hPm'),A.filter(o=>o.w===m)),...G(s('hDay'),A.filter(o=>o.w==='day')));},
    zkw(c){const m=W();c.replaceChildren(head(s('wT'),s('wS')),seg([['am',s('am')],['pm',s('pm')]],m,v=>{when=v;renderMine();}),
        ...D.weak.map(o=>{const b=item(o,m);const f=b.querySelector('.zkF');const g=h('p',{class:'zkW',lang:'ar',dir:'rtl',textContent:'⚠ '+o.g});if(f)f.before(g);return b;}));},
    zkd(c){c.replaceChildren(head(s('dT'),s('dS')),seg([['q',s('q')+' ('+D.q.length+')'],['s',s('sn')+' ('+D.s.length+')']],dTab,v=>{dTab=v;renderMine();}),
        sect(dTab==='q'?s('hQ'):s('hSn')),...D[dTab].map(o=>item(o,'')));},
    zkr(c){const pg=progress(D.rq,'',()=>s('prog',{a:D.rq.length,b:D.rq.length})+' ✓');
      c.replaceChildren(head(s('rT'),s('rS')),h('p',{class:'zkNote',textContent:s('rN')}),pg.el,sect(s('hR1')),...D.rq.filter(o=>!o.w).map(o=>item(o,'',pg.up)),
        sect(s('hR2'),s('hR2s')),...D.rq.filter(o=>o.w).map(o=>item(o,'',pg.up)));}};
  const PG=[['zkm','nZkm','zkMc'],['zkw','nZkw','zkWc'],['zkd','nZkd','zkDc'],['zkr','nZkr','zkRc']];
  // rebuilt only when something it shows changed, so an open "sources" box and the scroll place stay
  const sig={};
  const renderMine=safe(function(){const p=PG.find(x=>x[0]===sec);if(!p)return;const c=document.getElementById(p[2]);if(!c)return;fresh();
    const k=[lang,Z.day,rev,W(),dTab].join('|');if(sig[p[0]]===k&&c.childElementCount)return;sig[p[0]]=k;R[p[0]](c);});

  function names(){['ar','en'].forEach(l=>{T[l].gZk=L[l].gZk;PG.forEach(p=>{T[l][p[1]]=L[l][p[1]];});});}
  function mount(){
    names();applySz();const cont=$('#content');
    PG.forEach(p=>{if(!document.getElementById(p[2]))cont.append(h('div',{class:'card lfCard zkCard',id:p[2],hidden:true}));
      if(!SECTIONS.some(x=>x.id===p[0]))SECTIONS.push({id:p[0],icon:'',k:p[1],cards:[p[2]]});});
    if(!GROUPS.some(g=>g.id==='zk')){const i=GROUPS.findIndex(g=>g.id==='set'),ids=PG.map(p=>p[0]);GROUPS.splice(i<0?GROUPS.length:i,0,{id:'zk',icon:'',k:'gZk',items:ids,tabs:ids.slice()});}
  }
  const ra=renderAll;renderAll=function(){ra.apply(this,arguments);renderMine();};
  const rn=renderNav;renderNav=function(){rn.apply(this,arguments);renderMine();};
  const al=applyLang;applyLang=function(){names();al.apply(this,arguments);renderMine();};
  // backups carry the counters too
  const bk0=bkData;bkData=function(){const o=JSON.parse(bk0.apply(this,arguments));o.docs=o.docs||{};o.docs.zikr=Z;return JSON.stringify(o);};
  const dr0=window.WHDocsRestore;window.WHDocsRestore=async function(d){if(dr0)await dr0.apply(this,arguments);try{if(d&&d.zikr&&d.zikr.day===today()){Z=norm(d.zikr);rev++;soon();await save();renderMine();}}catch(e){}};
  safe(mount)();
  const tick=()=>{load().then(ch=>{if(ch)renderMine();});};
  tick();setInterval(tick,5000);const wt=setInterval(()=>{if(ready)clearInterval(wt);else tick();},400);
  setInterval(renderMine,30000); // a new day, or morning turning to evening
  const flush=()=>{if(sT)save();};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else{tick();renderMine();}});addEventListener('pagehide',flush);
  setTimeout(()=>{try{renderNav();}catch(e){}},520);
  window.WHZikr={get:()=>Z,load:load,save:save};
})();
