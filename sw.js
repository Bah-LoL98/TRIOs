const CACHE='trios-v3';
const GAME='./';
const CORE=[GAME,'manifest.webmanifest','icon-192.png','icon-512.png'];
const EXTRA=/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com)$/;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('trios-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const keep=async(key,res)=>{if(res.ok||res.type==='opaque'){const c=await caches.open(CACHE);await c.put(key,res.clone())}return res};
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);if(req.method!=='GET')return;
  if(url.origin===location.origin){
    /* open from the phone at once, then look for a newer version in the background */
    const page=req.mode==='navigate'&&/\/(index\.html)?$/.test(url.pathname),key=page?GAME:req;
    const fresh=fetch(page?new Request(GAME,{cache:'no-cache'}):req).then(r=>keep(key,r));
    e.waitUntil(fresh.catch(()=>{}));
    e.respondWith(caches.match(key,{ignoreSearch:true}).then(hit=>hit||fresh));
  }
  else if(EXTRA.test(url.hostname))e.respondWith(caches.match(req).then(r=>r||fetch(req).then(x=>keep(req,x))));
});
