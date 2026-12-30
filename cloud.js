/* Mohamed System runtime: login (Supabase Auth) + cloud sync, same API the app already uses.
   Local IndexedDB is a cache + offline outbox. Every change is queued and uploaded to the user's account. */
(function(){
  if(window.claude)return;
  window.WH_STANDALONE=true;
  const CFG=window.WH_CFG||{};
  const LS={get:k=>{try{return localStorage.getItem(k);}catch(e){return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}},del:k=>{try{localStorage.removeItem(k);}catch(e){}}};
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const clone=o=>JSON.parse(JSON.stringify(o));
  /* same content, whatever the order of the keys (the cloud returns them in its own order) */
  const isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  function eq(a,b){
    if(a===b)return true;
    if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>eq(x,b[i]));
    if(!isO(a)||!isO(b))return false;
    const ka=Object.keys(a).filter(k=>a[k]!==undefined),kb=Object.keys(b).filter(k=>b[k]!==undefined);
    return ka.length===kb.length&&ka.every(k=>k in b&&eq(a[k],b[k]));
  }
  /* base = what this device had, mine = edited here, theirs = the cloud copy: keep both sides' changes, mine wins on the same field */
  function merge3(base,mine,theirs){
    if(eq(mine,theirs)||eq(base,theirs))return mine;
    if(eq(base,mine))return theirs;
    if(!isO(mine)||!isO(theirs))return mine;
    const b=isO(base)?base:{},o={};
    new Set([...Object.keys(theirs),...Object.keys(mine)]).forEach(k=>{
      const im=k in mine,it=k in theirs,ib=k in b;
      if(im&&it)o[k]=merge3(b[k],mine[k],theirs[k]);
      else if(im){if(!ib||!eq(b[k],mine[k]))o[k]=mine[k];}
      else if(!ib||!eq(b[k],theirs[k]))o[k]=theirs[k];
    });
    return o;
  }
  if(!LS.get('whlang'))LS.set('whlang','en');
  let langToggled=false;
  const lang=()=>LS.get('whlang')==='ar'?'ar':'en';

  /* ---------- local storage (IndexedDB) ---------- */
  const openDb=()=>new Promise((res,rej)=>{const r=indexedDB.open('whapp',2);r.onupgradeneeded=()=>{const d=r.result;['docs','blobs','queue'].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n);});};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
  let dbp=null;const DB=()=>dbp||(dbp=openDb());
  async function idb(store,mode,fn){const db=await DB();return new Promise((res,rej)=>{const t=db.transaction(store,mode);let out;try{out=fn(t.objectStore(store));}catch(e){rej(e);return;}t.oncomplete=()=>{let v;try{v=out&&('result' in out)?out.result:undefined;}catch(e){}res(v);};t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});}
  async function persist(ops){if(!ops.length)return;const db=await DB();return new Promise((res,rej)=>{const t=db.transaction(['docs','queue'],'readwrite');ops.forEach(o=>{const s=t.objectStore(o.s);if(o.del)s.delete(o.k);else s.put(o.v,o.k);});t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});}
  async function clearAll(){const db=await DB();return new Promise((res,rej)=>{const t=db.transaction(['docs','queue','blobs'],'readwrite');['docs','queue','blobs'].forEach(n=>t.objectStore(n).clear());t.oncomplete=res;t.onerror=()=>rej(t.error);});}

  /* ---------- state ---------- */
  let sb=null,uid=null,email='',docs={},queue={},lastW={},fresh=false,early={},status='ok',offlineMode=false,lastErr='',chSt='-';
  const noteErr=e=>{lastErr=String((e&&e.message)||e||'');try{window.dispatchEvent(new Event('whcloud'));}catch(_){}};
  const subs=new Set();
  let resolveReady;const readyP=new Promise(r=>{resolveReady=r;});
  const ready=()=>readyP;
  const bc=('BroadcastChannel' in window)?new BroadcastChannel('whapp'):null;
  const snap=()=>({docs:Object.keys(docs).map(id=>({id:id,data:()=>clone(docs[id])}))});
  const fire=()=>{const s=snap();subs.forEach(cb=>{try{cb(s);}catch(e){}});};
  const bcast=()=>{if(bc)try{bc.postMessage('chg');}catch(e){}};
  const pending=()=>Object.keys(queue).length;
  function setSt(s){status=s;try{window.dispatchEvent(new Event('whcloud'));}catch(e){}}
  async function loadLocal(){
    docs={};queue={};
    const db=await DB();
    await new Promise((res,rej)=>{const t=db.transaction(['docs','queue'],'readonly');
      const c1=t.objectStore('docs').openCursor();c1.onsuccess=()=>{const c=c1.result;if(c){docs[c.key]=c.value;c.continue();}};
      const c2=t.objectStore('queue').openCursor();c2.onsuccess=()=>{const c=c2.result;if(c){queue[c.key]=c.value;c.continue();}};
      t.oncomplete=res;t.onerror=()=>rej(t.error);});
  }
  if(bc)bc.onmessage=async e=>{if(e.data==='chg'&&uid){await loadLocal();fire();}};

  /* ---------- texts ---------- */
  const TX={
    en:{sub:'Work hours, overtime, money',email:'Email',pw:'Password',login:'Log in',create:'Create account',toCreate:'No account yet? Create one',toLogin:'I already have an account',lang:'العربية',
        bad:'Wrong email or password.',exists:'This email already has an account. Log in instead.',short:'Password must be at least 8 characters.',offline:'No internet connection.',confirm:'Account created. Check your email to confirm it, then log in.',wait:'Please wait…',need:'Enter your email and password.',gen:'Something went wrong. Try again.',closed:'New accounts are turned off.',note:'Use the same email and password on your laptop and phone. Your data syncs automatically.'},
    ar:{sub:'ساعات العمل والأوفر تايم والفلوس',email:'الإيميل',pw:'كلمة السر',login:'دخول',create:'إنشاء حساب',toCreate:'معندكش حساب؟ أنشئ حساب',toLogin:'عندي حساب بالفعل',lang:'English',
        bad:'الإيميل أو كلمة السر غلط.',exists:'الإيميل ده عليه حساب بالفعل. سجل دخول.',short:'كلمة السر لازم تكون 8 حروف على الأقل.',offline:'مفيش اتصال بالإنترنت.',confirm:'اتعمل الحساب. افتح الإيميل وأكده وبعدين سجل دخول.',wait:'استنى شوية…',need:'اكتب الإيميل وكلمة السر.',gen:'حصلت مشكلة. جرب تاني.',closed:'إنشاء حسابات جديدة متوقف.',note:'استخدم نفس الإيميل وكلمة السر على اللاب توب والموبايل. بياناتك بتتزامن لوحدها.'}
  };

  /* ---------- login screen ---------- */
  let ov=null;
  function showLogin(initialMsg){
    if(ov)return;
    let mode='in',busy=false;
    const css=document.createElement('style');
    css.textContent='#whlogin{position:fixed;inset:0;z-index:2147483000;background:#0b1220;color:#e8edf7;display:flex;align-items:center;justify-content:center;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;overflow:auto}#whlogin .c{width:100%;max-width:380px;background:#121b2e;border:1px solid #24304a;border-radius:18px;padding:26px 22px;box-shadow:0 20px 60px rgba(0,0,0,.45)}#whlogin .lg{width:54px;height:54px;border-radius:15px;background:linear-gradient(135deg,#e6b84f,#b98a1c);color:#0b1220;font-weight:800;font-size:28px;display:flex;align-items:center;justify-content:center;margin:0 auto 12px}#whlogin h1{margin:0;text-align:center;font-size:22px}#whlogin .s{margin:4px 0 18px;text-align:center;color:#93a1bd;font-size:13px}#whlogin label{display:block;font-size:12px;color:#93a1bd;margin:12px 0 5px}#whlogin input{box-sizing:border-box;width:100%;padding:13px 12px;border-radius:11px;border:1px solid #2c3a58;background:#0b1220;color:#e8edf7;font-size:16px;outline:none}#whlogin input:focus{border-color:#e6b84f}#whlogin .pr{position:relative}#whlogin .eye{position:absolute;top:50%;right:8px;transform:translateY(-50%);background:none;border:0;color:#93a1bd;font-size:18px;cursor:pointer;padding:6px}#whlogin .go{width:100%;margin-top:18px;padding:14px;border:0;border-radius:12px;background:linear-gradient(135deg,#e6b84f,#c99a2a);color:#0b1220;font-weight:700;font-size:16px;cursor:pointer}#whlogin .go[disabled]{opacity:.6}#whlogin .lk{display:block;width:100%;margin-top:12px;background:none;border:0;color:#e6b84f;font-size:14px;cursor:pointer;padding:6px}#whlogin .er{min-height:20px;margin-top:12px;color:#ff8a8a;font-size:13px;text-align:center}#whlogin .nt{margin-top:8px;color:#6f7e9c;font-size:12px;text-align:center;line-height:1.5}#whlogin .lng{position:absolute;top:14px;right:14px;background:#121b2e;border:1px solid #24304a;color:#93a1bd;border-radius:9px;padding:6px 10px;font-size:13px;cursor:pointer}';
    ov=document.createElement('div');ov.id='whlogin';
    const mk=(tag,props,kids)=>{const e=document.createElement(tag);if(props)for(const k in props){if(k==='text')e.textContent=props[k];else if(k in e||k==='class')e[k==='class'?'className':k]=props[k];else e.setAttribute(k,props[k]);}(kids||[]).forEach(c=>e.appendChild(c));return e;};
    const logo=mk('div',{class:'lg',text:'M'});
    const title=mk('h1',{text:'Mohamed System'});
    const sub=mk('div',{class:'s'});
    const lblE=mk('label',{htmlFor:'whem'}),lblP=mk('label',{htmlFor:'whpw'});
    const inE=mk('input',{id:'whem',type:'email',name:'email',autocomplete:'username',inputMode:'email',autocapitalize:'none',spellcheck:false});
    const inP=mk('input',{id:'whpw',type:'password',name:'password'});
    const eye=mk('button',{type:'button',class:'eye',text:'👁'});
    const pr=mk('div',{class:'pr'},[inP,eye]);
    const err=mk('div',{class:'er'});
    const go=mk('button',{type:'submit',class:'go'});
    const tog=mk('button',{type:'button',class:'lk'});
    const note=mk('div',{class:'nt'});
    const lng=mk('button',{type:'button',class:'lng'});
    const form=mk('form',{noValidate:true},[lblE,inE,lblP,pr,err,go,tog,note]);
    const card=mk('div',{class:'c'},[logo,title,sub,form]);
    ov.appendChild(lng);ov.appendChild(card);
    function paint(){
      const x=TX[lang()];
      sub.textContent=x.sub;lblE.textContent=x.email;lblP.textContent=x.pw;
      go.textContent=busy?x.wait:(mode==='in'?x.login:x.create);
      tog.textContent=mode==='in'?x.toCreate:x.toLogin;note.textContent=x.note;lng.textContent=x.lang;
      inP.autocomplete=mode==='in'?'current-password':'new-password';
      ov.dir=lang()==='ar'?'rtl':'ltr';go.disabled=busy;
    }
    function say(m){err.textContent=m||'';}
    eye.onclick=()=>{inP.type=inP.type==='password'?'text':'password';};
    tog.onclick=()=>{mode=mode==='in'?'up':'in';say('');paint();};
    lng.onclick=()=>{LS.set('whlang',lang()==='ar'?'en':'ar');langToggled=true;paint();};
    function why(e){
      const x=TX[lang()],m=String((e&&e.message)||e||'').toLowerCase();
      if(!navigator.onLine||m.indexOf('failed to fetch')>=0||m.indexOf('network')>=0)return x.offline;
      if(m.indexOf('invalid login')>=0||m.indexOf('invalid credentials')>=0)return x.bad;
      if(m.indexOf('already')>=0)return x.exists;
      if(m.indexOf('at least')>=0||m.indexOf('weak')>=0)return x.short;
      if(m.indexOf('signups not allowed')>=0||m.indexOf('signup is disabled')>=0||m.indexOf('signups are disabled')>=0)return x.closed;
      if(m.indexOf('not confirmed')>=0)return x.confirm;
      return x.gen+' ('+(e&&e.message?e.message:'')+')';
    }
    form.onsubmit=async ev=>{
      ev.preventDefault();if(busy)return;
      const x=TX[lang()],em=inE.value.trim(),pw=inP.value;
      if(!em||!pw){say(x.need);return;}
      if(mode==='up'&&pw.length<8){say(x.short);return;}
      busy=true;say('');paint();
      try{
        const r=mode==='in'?await sb.auth.signInWithPassword({email:em,password:pw}):await sb.auth.signUp({email:em,password:pw});
        if(r.error)throw r.error;
        if(!r.data||!r.data.session){busy=false;say(x.confirm);paint();return;}
        if(langToggled){location.reload();return;}
        await enter(r.data.session);
      }catch(e){busy=false;say(why(e));paint();}
    };
    document.head.appendChild(css);ov._css=css;
    document.body.appendChild(ov);
    paint();if(initialMsg)say(initialMsg);
    setTimeout(()=>{try{inE.focus();}catch(e){}},50);
  }
  function hideLogin(){if(ov){try{ov._css.remove();ov.remove();}catch(e){}ov=null;}}

  /* ---------- sync: pull ---------- */
  async function pull(first){
    const t0=Date.now();
    let rows=[],from=0;
    for(;;){
      const r=await sb.from('docs').select('id,data').order('id').range(from,from+999);
      if(r.error)throw r.error;
      rows=rows.concat(r.data||[]);
      if(!r.data||r.data.length<1000)break;
      from+=1000;
    }
    const remote={};rows.forEach(r=>{remote[r.id]=r.data;});
    const localIds=Object.keys(docs);
    if(!first&&!rows.length&&localIds.length)first=true; /* safety: never wipe local data because the cloud looks empty */
    const ops=[],nw=[];let changed=false;
    const protectedId=id=>queue['d:'+id]||(lastW[id]&&lastW[id]>=t0);
    /* edited on this device before the cloud answered: join both copies instead of overwriting the other device's changes */
    Object.keys(early).forEach(id=>{
      if(!(id in remote)||!(id in docs))return;
      const m=merge3(early[id],docs[id],remote[id]);
      if(eq(m,docs[id]))return;
      docs[id]=clone(m);queue['d:'+id]={op:'set',ts:Date.now()};changed=true;
      ops.push({s:'docs',k:id,v:docs[id]},{s:'queue',k:'d:'+id,v:queue['d:'+id]});
    });
    early={};
    Object.keys(remote).forEach(id=>{
      if(protectedId(id))return;
      if(!eq(docs[id],remote[id])){docs[id]=remote[id];nw.push(remote[id]);ops.push({s:'docs',k:id,v:remote[id]});changed=true;}
    });
    localIds.forEach(id=>{
      if(id in remote||protectedId(id))return;
      if(first){queue['d:'+id]={op:'set',ts:Date.now()};ops.push({s:'queue',k:'d:'+id,v:queue['d:'+id]});}
      else{delete docs[id];ops.push({s:'docs',k:id,del:true});changed=true;}
    });
    await persist(ops);
    const was=fresh;fresh=true;
    if(changed){fire();bcast();}
    if(was&&nw.length)wantBlobs(nw).catch(()=>{}); /* the first read is followed by pullBlobs */
    if(!was)try{window.dispatchEvent(new Event('whfresh'));}catch(e){}
    return true;
  }

  /* ---------- sync: push ---------- */
  let flushing=false,again=false,retryT=null;
  async function flush(){
    if(!sb||!uid||offlineMode||!fresh)return; /* nothing goes up before the first read of the cloud */
    if(flushing){again=true;return;}
    flushing=true;again=false;
    let failed=false,ferr=null;
    try{
      if(!pending()){setSt('ok');return;}
      setSt('syncing');
      const keys=Object.keys(queue);
      /* docs: batch upserts */
      const sets=[],dels=[];
      keys.forEach(k=>{if(k.indexOf('d:')!==0)return;const id=k.slice(2),q=queue[k];if(q.op==='set'&&(id in docs))sets.push({k:k,q:q,id:id});else if(q.op==='set')dels.push({k:k,q:q,id:id});else dels.push({k:k,q:q,id:id});});
      for(let i=0;i<sets.length;i+=100){
        const part=sets.slice(i,i+100);
        const r=await sb.from('docs').upsert(part.map(p=>({user_id:uid,id:p.id,data:docs[p.id],updated_at:new Date().toISOString()})),{onConflict:'user_id,id'});
        if(r.error)throw r.error;
        for(const p of part){if(queue[p.k]===p.q){delete queue[p.k];await idb('queue','readwrite',s=>s.delete(p.k));}}
      }
      for(let i=0;i<dels.length;i+=100){
        const part=dels.slice(i,i+100);
        const r=await sb.from('docs').delete().eq('user_id',uid).in('id',part.map(p=>p.id));
        if(r.error)throw r.error;
        for(const p of part){if(queue[p.k]===p.q){delete queue[p.k];await idb('queue','readwrite',s=>s.delete(p.k));}}
      }
      /* files */
      for(const k of Object.keys(queue)){
        if(k.indexOf('b:')!==0)continue;
        const id=k.slice(2),q=queue[k];
        /* one file that fails must not hold back the others: go on, and try it again later */
        try{
        if(q.op==='set'){
          const o=await idb('blobs','readonly',s=>s.get(id));
          if(o&&o.blob){const r=await sb.storage.from('files').upload(uid+'/'+id,o.blob,{contentType:o.type||'application/octet-stream',upsert:true});if(r.error)throw r.error;}
        }else{
          const r=await sb.storage.from('files').remove([uid+'/'+id]);if(r.error)throw r.error;
        }
        if(queue[k]===q){delete queue[k];await idb('queue','readwrite',s=>s.delete(k));}
        }catch(e){ferr=e||new Error('file');}
      }
      if(ferr)throw ferr;
      setSt('ok');lastErr='';
    }catch(e){
      failed=true;noteErr(e);setSt(navigator.onLine===false?'offline':'error');
      clearTimeout(retryT);retryT=setTimeout(flush,15000);
    }finally{flushing=false;}
    if(!failed&&(again||pending()))setTimeout(flush,50);
  }
  let flushT=null;const flushSoon=()=>{clearTimeout(flushT);flushT=setTimeout(flush,300);if(sb&&uid)setSt(navigator.onLine===false?'offline':'syncing');};

  /* a change that arrives live may name a photo this device does not have yet: fetch it, and try again while the other device is still sending it */
  const wants={};let wantT=null;
  async function wantBlobs(data){
    if(!sb||!uid)return;
    const ids=JSON.stringify(data||{}).match(/"[0-9a-f]{32}"/g);if(!ids)return;
    const have=new Set((await idb('blobs','readonly',s=>s.getAllKeys()))||[]);let n=0;
    ids.forEach(x=>{const id=x.slice(1,-1);if(!have.has(id)&&!queue['b:'+id]&&!(id in wants)){wants[id]=0;n++;}});
    if(n){clearTimeout(wantT);wantT=setTimeout(getWants,1500);}
  }
  async function getWants(){
    let got=false,left=0;
    for(const id of Object.keys(wants)){
      try{const d=await sb.storage.from('files').download(uid+'/'+id);if(d.error||!d.data)throw d.error||0;
        await idb('blobs','readwrite',s=>s.put({blob:d.data,type:d.data.type||'application/octet-stream'},id));delete wants[id];got=true;}
      catch(e){if(++wants[id]>=6)delete wants[id];else left=Math.max(left,wants[id]);}
    }
    if(got)fire();
    clearTimeout(wantT);if(left)wantT=setTimeout(getWants,3000*left);
  }
  async function pullBlobs(){
    if(!sb||!uid)return;
    const r={data:[]};
    for(;;){const q=await sb.storage.from('files').list(uid,{limit:1000,offset:r.data.length});if(q.error||!q.data)return;r.data=r.data.concat(q.data);if(q.data.length<1000)break;}
    const have=new Set((await idb('blobs','readonly',s=>s.getAllKeys()))||[]);
    let got=false;
    for(const f of r.data){
      if(!f.name||have.has(f.name)||queue['b:'+f.name])continue;
      const d=await sb.storage.from('files').download(uid+'/'+f.name);
      if(d.error||!d.data)continue;
      await idb('blobs','readwrite',s=>s.put({blob:d.data,type:d.data.type||(f.metadata&&f.metadata.mimetype)||'application/octet-stream'},f.name));
      got=true;
    }
    if(got){fire();}
  }

  /* ---------- realtime ---------- */
  let channel=null;
  function subscribe(){
    if(!sb||!uid||channel)return;
    try{
      channel=sb.channel('wh-docs-'+uid).on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{
        try{
          const ev=p.eventType;
          if(ev==='DELETE'){
            const id=p.old&&p.old.id;if(!id||(p.old.user_id&&p.old.user_id!==uid)||queue['d:'+id]||!(id in docs))return;
            delete docs[id];persist([{s:'docs',k:id,del:true}]).then(()=>{fire();bcast();});
          }else{
            const id=p.new&&p.new.id;if(!id||(p.new.user_id&&p.new.user_id!==uid)||queue['d:'+id])return;
            if(eq(docs[id],p.new.data))return;
            docs[id]=p.new.data;persist([{s:'docs',k:id,v:p.new.data}]).then(()=>{fire();bcast();});wantBlobs(p.new.data).catch(()=>{});
          }
        }catch(e){}
      }).subscribe((s,e)=>{chSt=s+(e&&e.message?': '+e.message:'');try{window.dispatchEvent(new Event('whcloud'));}catch(_){}});
    }catch(e){noteErr(e);}
  }

  /* ---------- enter after login ---------- */
  async function enter(ses){
    uid=ses.user.id;email=ses.user.email||'';
    const prev=LS.get('wh_uid');
    if(prev&&prev!==uid){await clearAll();}
    const first=prev!==uid;
    await loadLocal();
    hideLogin();
    const pullP=pull(first).then(()=>{if(first){LS.set('wh_uid',uid);LS.set('wh_email',email);}setSt('ok');}).catch(e=>{noteErr(e);setSt(navigator.onLine===false?'offline':'error');});
    if(!first){LS.set('wh_uid',uid);LS.set('wh_email',email);}
    /* a device that already has the account's data opens from it at once; the cloud copy joins when it arrives */
    if(first||!Object.keys(docs).length)await Promise.race([pullP,sleep(5000)]);
    resolveReady();
    pullP.then(()=>{flush();pullBlobs().catch(()=>{});});
    subscribe();
  }

  /* ---------- db / assets / downloads ---------- */
  const markEarly=id=>{if(sb&&!fresh&&!(id in early)&&!queue['d:'+id])early[id]=id in docs?clone(docs[id]):null;};
  const col=()=>({
    doc:id=>({
      set:async d=>{await ready();markEarly(id);docs[id]=clone(d);lastW[id]=Date.now();queue['d:'+id]={op:'set',ts:Date.now()};await persist([{s:'docs',k:id,v:docs[id]},{s:'queue',k:'d:'+id,v:queue['d:'+id]}]);setTimeout(fire,0);bcast();flushSoon();},
      delete:async()=>{await ready();delete early[id];delete docs[id];lastW[id]=Date.now();queue['d:'+id]={op:'del',ts:Date.now()};await persist([{s:'docs',k:id,del:true},{s:'queue',k:'d:'+id,v:queue['d:'+id]}]);setTimeout(fire,0);bcast();flushSoon();},
      get:async()=>{await ready();return {exists:id in docs,data:()=>docs[id]};}
    }),
    onSnapshot:cb=>{subs.add(cb);ready().then(()=>cb(snap()));return ()=>subs.delete(cb);}
  });
  const assets={
    upload:async blob=>{
      await ready();
      const id=Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b=>b.toString(16).padStart(2,'0')).join('');
      await idb('blobs','readwrite',s=>s.put({blob:blob,type:blob.type||'application/octet-stream'},id));
      queue['b:'+id]={op:'set',ts:Date.now()};await persist([{s:'queue',k:'b:'+id,v:queue['b:'+id]}]);flushSoon();
      return {id:id,url:'/_blob/'+id,sizeBytes:blob.size,contentType:blob.type};
    },
    delete:async id=>{
      await ready();
      await idb('blobs','readwrite',s=>s.delete(id));
      queue['b:'+id]={op:'del',ts:Date.now()};await persist([{s:'queue',k:'b:'+id,v:queue['b:'+id]}]);flushSoon();
    },
    list:async()=>({assets:[],usage:{}})
  };
  const downloads={save:async o=>{const d=o.data;const blob=d instanceof Blob?d:new Blob([d],{type:'application/octet-stream'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=o.filename||'file';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);}};

  window.claude={use:async name=>{
    if(name==='user'){await ready();return {id:async()=>uid};}
    if(name==='db'){await ready();return {collection:()=>col()};}
    if(name==='assets'){await ready();return assets;}
    if(name==='downloads')return downloads;
    return null;
  }};

  /* ---------- account controls used by Settings ---------- */
  const enabled=!!(window.supabase&&CFG.url&&CFG.key);
  /* true once the account's own data was read (or there is no cloud): writes nobody asked for wait for it */
  window.WHfresh=()=>!enabled||fresh||offlineMode;
  window.WH_CLOUD={
    enabled:enabled,
    get email(){return email||LS.get('wh_email')||'';},
    get status(){return status;},
    get pending(){return pending();},
    get error(){return lastErr;},
    syncNow:async()=>{if(!sb||!uid)return;try{setSt('syncing');await pull(false);await flush();await pullBlobs();if(!pending())setSt('ok');}catch(e){noteErr(e);setSt(navigator.onLine===false?'offline':'error');}},
    diag:async()=>{const o={account:(uid||'').slice(0,8),email:email,local:Object.keys(docs).length,waiting:pending(),live:chSt,status:status,error:lastErr||'-',cloud:'?'};
      try{const r=await sb.from('docs').select('id',{count:'exact',head:true});o.cloud=r.error?('ERR '+r.error.message):(typeof r.count==='number'?r.count:(r.data?r.data.length:'?'));}catch(e){o.cloud='ERR '+((e&&e.message)||e);}
      return o;},
    changePassword:async pw=>{if(!sb)throw new Error('offline');const r=await sb.auth.updateUser({password:pw});if(r.error)throw r.error;},
    logout:async force=>{
      if(!sb)return {};
      try{await flush();}catch(e){}
      if(pending()&&!force)return {pending:pending()};
      try{await sb.auth.signOut();}catch(e){}
      try{await clearAll();}catch(e){}
      LS.del('wh_uid');LS.del('wh_email');
      location.reload();return {};
    }
  };

  /* ---------- boot ---------- */
  async function boot(){
    if(!enabled){uid='local';await loadLocal();resolveReady();return;}
    sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'wh-auth'}});
    try{sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&uid&&!window.__whOut){window.__whOut=1;LS.del('wh_uid');location.reload();}});}catch(e){}
    let ses=null;
    try{const r=await sb.auth.getSession();ses=r&&r.data&&r.data.session;}catch(e){}
    if(!ses&&navigator.onLine===false&&LS.get('wh_uid')){
      uid=LS.get('wh_uid');email=LS.get('wh_email')||'';offlineMode=true;
      await loadLocal();setSt('offline');resolveReady();
      window.addEventListener('online',()=>location.reload());
      return;
    }
    if(ses){try{await enter(ses);}catch(e){showLogin();}}else showLogin();
    window.addEventListener('online',()=>{if(uid)flush();});
    setInterval(()=>{if(!document.hidden&&uid&&sb&&!offlineMode&&navigator.onLine!==false){pull(false).then(()=>flush()).catch(noteErr);}},20000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&uid&&sb&&!offlineMode){pull(false).then(()=>flush()).catch(noteErr);}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

  if('serviceWorker' in navigator){
    const had=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){window.WHnewVer=true;window.dispatchEvent(new Event('whnewver'));}});
    window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{
      let at=Date.now();try{r.update().catch(()=>{});}catch(e){}
      document.addEventListener('visibilitychange',()=>{if(document.hidden||Date.now()-at<600000)return;at=Date.now();try{r.update().catch(()=>{});}catch(e){}});
    }).catch(()=>{}));
  }
})();
