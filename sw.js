/* Koreys tili platformasi — service worker: tez ochilish, yangilanishlar avtomatik */
const V='kp-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(/\.(mp3|pdf)$/i.test(u.pathname))return; /* audio/pdf — brauzerning o'zi */
 if(r.mode==='navigate'||/\.(html|json)$/i.test(u.pathname)||u.pathname.endsWith('/')){
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(h=>h||caches.match('./'))));return}
 if(/\.(png|jpg|jpeg|svg|webp|woff2?)$/i.test(u.pathname))e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
