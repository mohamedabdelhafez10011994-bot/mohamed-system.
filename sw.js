const V='wh-v2',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','config.js','supabase.js','cloud.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
function blobFromDb(id){return new Promise(res=>{const r=indexedDB.open('whapp');r.onerror=()=>res(null);r.onsuccess=()=>{try{const q=r.result.transaction('blobs','readonly').objectStore('blobs').get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null);}catch(e){res(null);}};});}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  const m=u.pathname.match(/\/_blob\/([0-9a-f]{32})$/);
  if(m){e.respondWith(blobFromDb(m[1]).then(o=>o?new Response(o.blob,{headers:{'Content-Type':o.type}}):new Response('',{status:404})));return;}
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(ca=>ca.put(e.request,c));return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
