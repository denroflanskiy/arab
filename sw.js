// Сначала сеть (чтобы приходили обновления). Если за 2,5 секунды ответа нет, берём сохранённую копию
const C='arab-2',WAIT=2500;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-180.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^arab-\d+$/.test(k)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const font=/fonts\.(googleapis|gstatic)\.com$/.test(new URL(e.request.url).hostname);
 const net=()=>fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r});
 const saved=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):undefined));
 if(font){e.respondWith(caches.match(e.request).then(r=>r||net()));return}
 const n=net();
 const late=new Promise(ok=>setTimeout(ok,WAIT)).then(saved).then(r=>r||n);
 e.waitUntil(n.catch(()=>{}));
 e.respondWith(Promise.race([n,late]).catch(()=>saved().then(r=>r||Response.error())));
});
