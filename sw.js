const V='wh-v53',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','config.js','supabase.js','cloud.js','ui.css','ui.js','settings.js','features.js','shift.js','review.js','life.js','plan.js','quick.js','coms.js','custody.js','adhkar-data.js','zikr.js','chatparse.js','chat.js','tidy.js','boot.js','fonts/quran-arabic.woff2','fonts/naskh-arabic.woff2','rosterparse.js','shotparse.js','fonts/plex-arabic-400.woff2','fonts/plex-arabic-600.woff2','fonts/plex-arabic-700.woff2','fonts/plex-latin-400.woff2','fonts/plex-latin-600.woff2','fonts/plex-latin-700.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
function blobFromDb(id){return new Promise(res=>{const r=indexedDB.open('whapp');r.onerror=()=>res(null);r.onsuccess=()=>{try{const q=r.result.transaction('blobs','readonly').objectStore('blobs').get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null);}catch(e){res(null);}};});}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  const m=u.pathname.match(/\/_blob\/([0-9a-f]{32})$/);
  if(m){e.respondWith(blobFromDb(m[1]).then(o=>o?new Response(o.blob,{headers:{'Content-Type':o.type}}):new Response('',{status:404})));return;}
  if(e.request.method!=='GET')return;
  /* opens from the saved copy; a new version is saved whole in install (so V must change with every release) */
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'&&(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'))?'index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)).catch(()=>caches.match('index.html')));
});
self.addEventListener('notificationclick',e=>{e.notification.close();const g=(e.notification.data&&e.notification.data.go)||'';const url=self.registration.scope+(g?'#go='+g:'');
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c){if(g&&c.navigate)c.navigate(url).catch(()=>{});return c.focus();}}return self.clients.openWindow(url);}));});
