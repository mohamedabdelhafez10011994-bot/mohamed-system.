/* Mohamed System: website-style navigation, click animations, page transitions.
   Loaded after the main script; it replaces renderNav() and go(). */
(function(){
  const ICONS={"g_chat": "<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\" /> <path d=\"M8 12h.01M12 12h.01M16 12h.01\" />", "chat": "<path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\" /> <path d=\"M8 12h.01M12 12h.01M16 12h.01\" />", "cu": "<path d=\"M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z\" /> <path d=\"M9 8h6M9 12h6\" />", "plan": "<path d=\"M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z\" /> <path d=\"M9 3v15M15 6v15\" />", "g_zk": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />", "zkm": "<circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4\" />", "zkw": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 8v4M12 16h.01\" />", "zkd": "<path d=\"M12 7v14\" /> <path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\" />", "zkr": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" />", "cal2": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M16 2v4M8 2v4M3 10h18\" /> <path d=\"M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01\" />", "lvb": "<path d=\"M2 22h20\" /> <path d=\"M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z\" />", "bud": "<path d=\"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z\" /> <path d=\"M21.21 15.89A10 10 0 1 1 8 2.83\" />", "fam": "<path d=\"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z\" /> <path d=\"m21.854 2.147-10.94 10.939\" />", "ana": "<path d=\"M16 7h6v6\" /> <path d=\"m22 7-8.5 8.5-5-5L2 17\" />", "wky": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M16 2v4M8 2v4M3 10h18\" /> <path d=\"M7 15h10\" />", "g_home": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />", "g_rep": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M18 17V9\" /> <path d=\"M13 17V5\" /> <path d=\"M8 17v-3\" />", "reps": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />", "spa": "<circle cx=\"12\" cy=\"12\" r=\"9\" /> <path d=\"M12 7v5l3 2\" />", "spx": "<path d=\"M12 6v6l3.644 1.822\" /> <path d=\"M16 19h6\" /> <path d=\"M19 16v6\" /> <path d=\"M21.92 13.267a10 10 0 1 0-8.653 8.653\" />", "sp": "<path d=\"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\" /> <path d=\"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\" /> <path d=\"M7 21h10\" /> <path d=\"M12 3v18\" /> <path d=\"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2\" />", "sps": "<path d=\"M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /> <path d=\"M3 3v5h5\" /> <path d=\"M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16\" /> <path d=\"M16 16h5v5\" />", "com": "<circle cx=\"12\" cy=\"12\" r=\"9\" /> <path d=\"M15 9.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2s1.3 1.8 3 2 3 .9 3 2-1.3 2-3 2c-1.3 0-2.4-.5-3-1.5M12 6v2M12 16v2\" />","rost": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M16 2v4M8 2v4M3 10h18M8 15h3M13 15h3\" />","dash": "<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" />", "day": "<path d=\"M13 21h8\" /> <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" />", "extra": "<path d=\"M12 6v6l3.644 1.822\" /> <path d=\"M16 19h6\" /> <path d=\"M19 16v6\" /> <path d=\"M21.92 13.267a10 10 0 1 0-8.653 8.653\" />", "tk": "<path d=\"M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344\" /> <path d=\"m9 11 3 3L22 4\" />", "month": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M16 2v3\" /> <path d=\"M3 9h18\" /> <path d=\"M8 2v3\" /> <path d=\"M17 13h-6\" /> <path d=\"M13 17H7\" /> <path d=\"M7 13h.01\" /> <path d=\"M17 17h.01\" />", "cal": "<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"M8 13h.01\" /> <path d=\"M12 13h.01\" /> <path d=\"M16 13h.01\" /> <path d=\"M8 17h.01\" /> <path d=\"M12 17h.01\" /> <path d=\"M16 17h.01\" />", "lv": "<path d=\"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4\" /> <path d=\"M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3\" /> <path d=\"M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35\" /> <path d=\"M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14\" />", "sal": "<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M6 12h.01M18 12h.01\" />", "cus": "<path d=\"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17\" /> <path d=\"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\" /> <path d=\"m2 16 6 6\" /> <circle cx=\"16\" cy=\"9\" r=\"2.9\" /> <circle cx=\"6\" cy=\"5\" r=\"3\" />", "rep": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />", "mon": "<path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" /> <path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />", "exp": "<path d=\"M13 16H8\" /> <path d=\"M14 8H8\" /> <path d=\"M16 12H8\" /> <path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\" />", "acc": "<path d=\"M10 18v-7\" /> <path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\" /> <path d=\"M14 18v-7\" /> <path d=\"M18 18v-7\" /> <path d=\"M3 22h18\" /> <path d=\"M6 18v-7\" />", "dbt": "<path d=\"m11 17 2 2a1 1 0 1 0 3-3\" /> <path d=\"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4\" /> <path d=\"m21 3 1 11h-2\" /> <path d=\"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3\" /> <path d=\"M3 4h8\" />", "gl": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <circle cx=\"12\" cy=\"12\" r=\"6\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" />", "yr": "<path d=\"M16 7h6v6\" /> <path d=\"m22 7-8.5 8.5-5-5L2 17\" />", "set": "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "g_work": "<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />", "g_me": "<circle cx=\"12\" cy=\"8\" r=\"5\" /> <path d=\"M20 21a8 8 0 0 0-16 0\" />", "g_set": "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />"};
  const all=s=>Array.from(document.querySelectorAll(s));
  const reduce=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
  const ico=(k,sz)=>{const s=document.createElement('span');s.className='ico';s.innerHTML='<svg viewBox="0 0 24 24" width="'+(sz||20)+'" height="'+(sz||20)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(ICONS[k]||'')+'</svg>';return s;};
  const retrig=(el,c)=>{if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);};
  let built='',firstPlace=true,openG=null,lastG=null,lastSec=null;const gOpen={};
  const chev=()=>{const s=document.createElement('span');s.className='chev';s.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';return s;};

  /* sliding highlight: moves to the active item */
  function place(box,pill,btn,instant){
    if(!box||!pill||!btn||!btn.offsetParent)return;
    if(instant)pill.classList.add('nt');
    pill.style.width=btn.offsetWidth+'px';pill.style.height=btn.offsetHeight+'px';
    pill.style.transform='translate('+btn.offsetLeft+'px,'+btn.offsetTop+'px)';
    if(instant){void pill.offsetWidth;pill.classList.remove('nt');}
  }
  function placeAll(instant){
    place($('#rnav'),$('#rnav .pill'),$('#rnav .ri.sel'),instant);
    place($('#grp'),$('#grp .pill'),$('#grp .gb.sel'),instant);
  }

  /* v17: the side menu holds the four sections only (home, work, accounts, reports); settings sits alone at the bottom.
     Pages inside a section are tabs at the top of the page; on a phone the sections sit in a bar at the bottom. */
  const tabsOf=g=>(g.tabs||g.items).filter(id=>SECTIONS.some(s=>s.id===id));
  const parentOf=id=>(window.WHNavParent&&WHNavParent[id])||id;
  // the page last open in a section; pages move between sections while the app starts, so check it still belongs there
  const openSec=g=>{const l=lastIn[g.id];go(l&&(g.items.indexOf(l)>=0||tabsOf(g).indexOf(l)>=0)?l:(tabsOf(g)[0]||g.items[0]));};
  function buildNav(){
    const rn=$('#rnav'),gp=$('#grp');if(!rn||!gp)return;
    rn.replaceChildren(h('i',{class:'pill','aria-hidden':'true'}));
    const box=h('div',{class:'rg one'}),bot=h('div',{class:'rg one rbot'});
    GROUPS.forEach(g=>{
      const b=h('button',{class:'ri',type:'button',onclick:()=>{openSec(g);document.body.classList.remove('navopen');}},ico('g_'+g.id,20),h('span',{class:'tx',textContent:t(g.k)}));
      b.dataset.g=g.id;
      (g.id==='set'?bot:box).append(h('div',{class:'rb'},h('div',{class:'rin'},b)));
    });
    rn.append(box,bot);
    gp.replaceChildren(h('i',{class:'pill','aria-hidden':'true'}),...GROUPS.map(g=>{
      const b=h('button',{class:'gb',type:'button',onclick:()=>openSec(g)},ico('g_'+g.id,22),h('span',{class:'tx',textContent:t(g.k)}));
      b.dataset.g=g.id;return b;
    }));
  }
  /* v35: a section with many pages shows a few sets (window.WHSets, tidy.js); the pages of the open set are the row under them */
  const setsOf=g=>{const S=window.WHSets&&WHSets[g.id];if(!S)return null;const tb=tabsOf(g),r=S.map(x=>({id:x.id,k:x.k,ic:x.ic,p:x.p.filter(i=>tb.indexOf(i)>=0)})).filter(x=>x.p.length);
    tb.forEach(i=>{if(!r.some(x=>x.p.indexOf(i)>=0))r.push({id:i,p:[i]});});return r;};
  const lastP={};
  function setRow(g,p){
    let r=$('#sideS');const sd=$('#side');if(!r){r=h('nav',{id:'sideS',class:'side2 sideS'});sd.parentNode.insertBefore(r,sd.nextSibling);}
    const S=setsOf(g),c=S&&S.find(x=>x.p.indexOf(p)>=0);if(c)lastP[c.id]=p;
    if(!c||c.p.length<2){r.hidden=true;r.replaceChildren();return;}
    r.hidden=false;r.replaceChildren(...c.p.map(id=>{const x=SECTIONS.find(q=>q.id===id);return h('button',{class:'chip2'+(id===p?' sel':''),type:'button',onclick:()=>go(id)},ico(id,16),h('span',{textContent:t(x.k)}));}));
  }
  let kidSel={};window.WHKidSel=(p,k)=>{kidSel[p]=k;};
  function subTabs(){
    let r=$('#side2');const sh=$('#shell');if(!sh)return;
    const p=parentOf(sec),kids=(window.WHNavKids&&WHNavKids[p])||[];
    if(!r){r=h('nav',{id:'side2',class:'side2'});const c=$('#content');c.parentNode.insertBefore(r,c);}
    if(!kids.length||sec!==p){r.hidden=true;r.replaceChildren();return;}
    r.hidden=false;
    const ks=kidSel[p]||'';
    r.replaceChildren(h('button',{class:'chip2'+(ks?'':' sel'),type:'button',onclick:()=>{kidSel[p]='';go(p);renderNav();}},h('span',{textContent:(T[lang]&&T[lang].kAll)||(lang==='ar'?'الكل':'All')})),
      ...kids.map(k=>h('button',{class:'chip2'+(ks===k[0]?' sel':''),type:'button',onclick:()=>{kidSel[p]=k[0];if(k[3]){if(sec!==p)go(p);else renderNav();window.scrollTo(0,0);}else{k[2]();subTabs();}}},h('span',{textContent:k[1]()}))));
  }
  function applyOpen(){
    all('#rnav .rg').forEach(b=>{const on=b.classList.contains('one')||b.dataset.g===openG;b.classList.toggle('open',on);const hd=b.querySelector('.rh');if(hd)hd.setAttribute('aria-expanded',on?'true':'false');});
    const sel=$('#rnav .ri.sel'),pl=$('#rnav .pill');
    if(pl)pl.classList.toggle('hid',!(sel&&sel.closest('.rg.open')));
  }
  function toggleG(id){
    openG=openG===id?null:id;applyOpen();
    setTimeout(()=>placeAll(false),390);
  }
  function foot(){
    const f=$('#rfoot');if(!f)return;
    const C=window.WH_CLOUD,on=!!(C&&C.enabled),em=on?(C.email||''):'';
    const st=on?((C.status==='error'||C.status==='offline')?'bad':((C.status==='syncing'||C.pending)?'wait':'ok')):'ok';
    const sig=em+'|'+st+'|'+lang;if(f.dataset.sig===sig)return;f.dataset.sig=sig;
    const nm=t('title')||'';
    f.replaceChildren(h('button',{class:'acct',type:'button',onclick:()=>go('set')},
      h('span',{class:'av',textContent:(em[0]||nm[0]||'M').toUpperCase()}),
      h('span',{class:'am'},h('b',{textContent:nm}),h('span',{class:'sub',textContent:em||t('sub')})),
      h('i',{class:'dot '+st})));
  }
  window.addEventListener('whcloud',foot);

  renderNav=function(){
    if(!SECTIONS.some(s=>s.id===sec))sec='dash';
    const g=grpOf(sec);lastIn[g.id]=sec;
    SECTIONS.forEach(s=>s.cards.forEach(c=>{const e=$('#'+c);if(e)e.hidden=s.id!==sec;}));
    try{const ks=kidSel[sec],k=ks&&((window.WHNavKids&&WHNavKids[sec])||[]).find(x=>x[0]===ks);if(k&&k[3]){const S=SECTIONS.find(x=>x.id===sec);S.cards.forEach(c=>{const e=$('#'+c);if(e)e.hidden=c!==k[3];});}}catch(e){}
    const items=tabsOf(g).map(id=>SECTIONS.find(s=>s.id===id)).filter(Boolean),ps0=parentOf(sec);
    document.documentElement.setAttribute('data-g',g.id);document.documentElement.setAttribute('data-s',sec);
    if(lastSec!==sec){Object.keys(kidSel).forEach(k=>{if(k!==sec)kidSel[k]='';});lastSec=sec;}
    $('#shell').classList.toggle('one',items.length<2);
    const bk=lang+'|'+GROUPS.map(x=>x.id+':'+x.items.join(',')).join(';');if(built!==bk){buildNav();built=bk;firstPlace=true;}
    all('#rnav .ri').forEach(b=>{const on=b.dataset.g?b.dataset.g===g.id:b.dataset.id===sec;b.classList.toggle('sel',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    all('#grp .gb').forEach(b=>b.classList.toggle('sel',b.dataset.g===g.id));
    applyOpen();
    const sets=setsOf(g);setRow(g,ps0);
    $('#side').replaceChildren(...sets?sets.map(x=>{const on=x.p.indexOf(ps0)>=0,one=x.p.length===1?SECTIONS.find(q=>q.id===x.p[0]):null;
      return h('button',{class:'chip'+(on?' sel':''),type:'button',onclick:()=>{if(!on)go(lastP[x.id]&&x.p.indexOf(lastP[x.id])>=0?lastP[x.id]:x.p[0]);}},ico(x.ic||x.p[0],17),h('span',{textContent:x.k?t(x.k):t(one.k)}));}):items.map(s=>h('button',{class:'chip'+(s.id===ps0?' sel':''),type:'button',onclick:()=>go(s.id)},ico(s.id,17),h('span',{textContent:t(s.k)}))));
    const cur=SECTIONS.find(s=>s.id===sec);
    const pt=$('#pgT');if(pt&&cur&&pt.textContent!==t(cur.k))pt.textContent=t(cur.k);
    const ps=$('#pgS');
    if(ps){try{ps.textContent=new Date().toLocaleDateString(lang==='ar'?'ar-u-nu-latn':'en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});}catch(e){ps.textContent='';}}
    foot();subTabs();
    requestAnimationFrame(()=>{
      placeAll(firstPlace);firstPlace=false;setTimeout(()=>placeAll(false),390);
      const sd=$('#side'),c=$('#side .chip.sel');
      if(c&&sd&&sd.offsetParent&&sd.scrollWidth>sd.clientWidth)c.scrollIntoView({inline:'center',block:'nearest'});
    });
  };

  go=function(id){
    const old=sec,a=SECTIONS.findIndex(s=>s.id===old),b=SECTIONS.findIndex(s=>s.id===id);
    sec=id;try{localStorage.setItem('whsec',id);}catch(e){}
    renderNav();
    if(id===old)return;
    window.scrollTo({top:0,behavior:'auto'});
    if(reduce())return;
    const c=$('#content');
    c.style.setProperty('--dx',String((b>a?1:-1)*(lang==='ar'?-1:1)));
    Array.from(c.children).filter(e=>!e.hidden).forEach((e,i)=>{
      e.style.setProperty('--i',i);retrig(e,'enter');
      e.addEventListener('animationend',ev=>{if(ev.target===e)e.classList.remove('enter');},{once:false});
    });
    retrig($('#pgT'),'swap');
    all('.ri.sel .ico,.gb.sel .ico,.chip.sel .ico').forEach(i=>retrig(i,'pop'));
  };

  /* ripple from the point of touch, on every button */
  document.addEventListener('pointerdown',e=>{
    if(e.button>0||reduce())return;
    const b=e.target&&e.target.closest?e.target.closest('button'):null;
    if(!b||b.disabled)return;
    const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2;
    const s=document.createElement('span');s.className='rpl';
    s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
    b.append(s);s.addEventListener('animationend',()=>s.remove());
    setTimeout(()=>{if(s.isConnected)s.remove();},900);
  },{passive:true});

  addEventListener('resize',()=>placeAll(true));
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>placeAll(true));
    /* v17 themes: emerald, AMOLED black, violet night, glass (first in the list) */
  try{
    const NEW={
      jade:{n:['زمردي','Emerald'],c:['#16a34a','#4ade80'],bg:['#eef7f1','#0f1a14'],dm:1,v:[{},{card:'#16261d',bd:'#22382b',tx:'#e8f6ee',mut:'#93b3a0',onpri:'#052e14'}]},
      amoled:{n:['أسود AMOLED','AMOLED black'],c:['#ea580c','#fb923c'],bg:['#fafafa','#000000'],dm:1,v:[{},{card:'#111111',bd:'#222222',tx:'#f5f5f5',mut:'#9a9a9a',onpri:'#1a0a00'}]},
      violet:{n:['بنفسجي ليلي','Violet night'],c:['#a21caf','#f0abfc'],bg:['#f7f2fb','#1e1b4b'],dm:1,fx:'violet',v:[{},{card:'rgba(255,255,255,.10)',bd:'rgba(255,255,255,.16)',tx:'#f5f3ff',mut:'#c9bff5',onpri:'#2e0533'}]},
      glass:{n:['زجاجي','Glass'],c:['#0891b2','#22d3ee'],bg:['#eef6f9','#0b1324'],dm:1,fx:'glass',v:[{},{card:'rgba(255,255,255,.08)',bd:'rgba(255,255,255,.16)',tx:'#eef6ff',mut:'#a7b8cc',onpri:'#04222b'}]}};
    const old=Object.assign({},THEMES);Object.keys(THEMES).forEach(k=>delete THEMES[k]);Object.assign(THEMES,NEW,old);
    const at0=applyTheme;applyTheme=function(){at0.apply(this,arguments);try{const dk=document.documentElement.getAttribute('data-theme')==='dark',th=THEMES[pal]||{};
      if(dk&&th.fx)document.documentElement.setAttribute('data-fx',th.fx);else document.documentElement.removeAttribute('data-fx');
      try{localStorage.setItem('whfx',dk&&th.fx?th.fx:'');}catch(e){}}catch(e){}};
    try{const th=JSON.parse(localStorage.getItem('whtheme')||'null');if(th&&NEW[th.pal]){pal=th.pal;}}catch(e){}
    applyTheme();
  }catch(e){}
renderNav();
})();
