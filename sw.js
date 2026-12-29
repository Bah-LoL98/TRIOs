const CACHE='trios-v2';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const EXTRA=/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com)$/;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('trios-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const keep=(req,res)=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res};
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);if(req.method!=='GET')return;
  if(url.origin===location.origin)e.respondWith(fetch(req).then(r=>keep(req,r)).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
  else if(EXTRA.test(url.hostname))e.respondWith(caches.match(req).then(r=>r||fetch(req).then(x=>keep(req,x))));
});
