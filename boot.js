/* Mohamed System v26: one opening. Loaded last.
   While the app starts, every part asks for a full redraw as its own data arrives. Here those redraws are held back,
   all the parts read their data once, the page is drawn once, and only then the opening cover is lifted. */
(function(){
  const r=document.documentElement,t0=performance.now(),MAX=4000;
  const draw=renderAll;let open=false;
  renderAll=function(){if(!open)return;return draw.apply(this,arguments);};
  const sleep=ms=>new Promise(z=>setTimeout(z,ms));
  function lift(){
    if(open)return;open=true;
    try{renderNav();}catch(e){console.error(e);}
    try{renderAll();}catch(e){console.error(e);}
    requestAnimationFrame(()=>requestAnimationFrame(()=>r.classList.remove('boot')));
  }
  (async()=>{
    const late=()=>performance.now()-t0>MAX,login=()=>!!document.getElementById('whlogin');
    while(!late()&&!login()&&!(typeof col!=='undefined'&&col&&syncAt>0))await sleep(40);
    if(!login()&&!late())await Promise.race([Promise.all((window.WHTicks||[]).map(f=>Promise.resolve().then(f).catch(()=>{}))),sleep(1500)]);
    lift();
  })().catch(lift);

  /* a new version was saved in the background: it shows after a reload, when the person wants */
  const TX={ar:['في نسخة جديدة جاهزة','حدّث','بعدين'],en:['A new version is ready','Update','Later']};
  function bar(){
    if(document.getElementById('newVer'))return;const x=TX[lang]||TX.ar;
    const b=h('div',{id:'newVer',role:'status'},h('span',{textContent:x[0]}),h('button',{class:'pri',type:'button',textContent:x[1],onclick:()=>location.reload()}),h('button',{type:'button',textContent:x[2],onclick:()=>b.remove()}));
    document.body.append(b);
  }
  window.addEventListener('whnewver',bar);if(window.WHnewVer)bar();
})();
