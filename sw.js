const CACHE='haram-trend-v2';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  // الصفحة و products.json: الشبكة أولاً (لتصل التحديثات) ثم النسخة المحفوظة
  const nav=req.mode==='navigate', isData=req.url.includes('products.json');
  if(nav||isData){
    const key=nav?'index.html':req;
    e.respondWith(fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(key,c));}return r;}).catch(()=>caches.match(key)));
    return;
  }
  // الصور والخطوط: من الذاكرة فوراً مع تحديثها في الخلفية
  e.respondWith(caches.match(req).then(hit=>{
    const net=fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c));}return r;}).catch(()=>hit);
    return hit||net;
  }));
});
