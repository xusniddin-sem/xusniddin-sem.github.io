/* Koreys tili platformasi — service worker v2: bir marta ochilgan narsa telefonda saqlanadi, keyingi safar internetsiz ham tez ochiladi */
const V='kp-v3',AU='kp-media-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==AU).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const put=(name,req,res)=>caches.open(name).then(c=>c.put(req,res)).catch(()=>{});
async function notify(){await new Promise(r=>setTimeout(r,2500));const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.postMessage({t:'upd'}))}
/* sahifa va ma'lumot fayllari: avval telefondagi nusxa (tez), orqada internetdan yangilanadi */
/* versiya: index.html ichidagi <meta name="app-ver" content="YYYYMMDDhhmm">. O'quvchi qancha vaqt kirmagan bo'lsa ham, faqat ENG OXIRGI versiya bir marta yuklanadi;
   eski nusxa (serverning boshqa nuqtasidan kelgan) hech qachon yangisining ustiga yozilmaydi va qayta-qayta «yangilanish» chiqmaydi */
const verOf=t=>{const m=/name="app-ver" content="(\d+)"/.exec(t);return m?+m[1]:0};
function swr(e,r){e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(r,{ignoreSearch:r.mode==='navigate'}),old=hit&&r.mode==='navigate'?hit.clone():null;
 const net=fetch(r,{cache:'no-cache'}).then(async res=>{if(res&&res.ok){if(old){try{const [a,b]=await Promise.all([old.text(),res.clone().text()]);const va=verOf(a),vb=verOf(b);
    if(va&&vb){if(vb<va)return res;if(vb>va){await c.put(r,res.clone());await notify();return res}}else if(a!==b){await c.put(r,res.clone());await notify();return res}}catch(x){}}await c.put(r,res.clone())}return res}).catch(()=>null);
 if(hit){e.waitUntil(net);return hit}
 const res=await net;if(res)return res;if(r.destination==='iframe')return Response.error();return (await c.match('./'))||(await c.match('index.html'))||Response.error()})())}
/* audio va PDF: birinchi marta internetdan, keyin telefondan (audio uchun «Range» so'rovlari ham qo'llanadi) */
function media(e,r){e.respondWith((async()=>{const c=await caches.open(AU),hit=await c.match(r.url);
 if(!hit){e.waitUntil(fetch(r.url).then(f=>{if(f.ok&&f.status===200)return c.put(r.url,f)}).catch(()=>{}));return fetch(r)}
 const range=r.headers.get('range');if(!range)return hit;
 const buf=await hit.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(range),size=buf.byteLength;let s=m&&m[1]?+m[1]:0,en=m&&m[2]?+m[2]:size-1;if(m&&!m[1]&&m[2]){s=size-(+m[2]);en=size-1}en=Math.min(en,size-1);
 return new Response(buf.slice(s,en+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${s}-${en}/${size}`,'Content-Length':String(en-s+1),'Accept-Ranges':'bytes'}})})())}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{if(res.ok)put(V,r,res.clone());return res})));return}
 if(u.origin!==location.origin)return;
 if(/\.(mp3|m4a|pdf)$/i.test(u.pathname))return media(e,r);
 if(r.mode==='navigate'||/\.(html|json|js)$/i.test(u.pathname)||u.pathname.endsWith('/'))return swr(e,r);
 if(/\.(png|jpg|jpeg|svg|webp|gif|woff2?)$/i.test(u.pathname))e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{if(res.ok)put(V,r,res.clone());return res})));
});
