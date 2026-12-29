"use strict";
// ئەپ: ئێكسەر ڤەدبیت و ل دەمێ ئینتەرنێت لاواز ژی كار دكەت. ژڤان و داتا چ جاران ل ڤێرێ ناهێنە پاراستن
const V="21ba73de",C="shop-"+V,CORE=["/","/barber","/logo.svg","/img/cover-4.webp","/fonts/Rabar_041.woff2","/fonts/Rabar_043.woff2","/fonts/Gilroy-Bold.woff2",...["style.css","config.js","ar.js","shared.js","art.js","flow.js","book.js","admin.js","app.js"].map(f=>"/"+f+"?v="+V)];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith("/api/"))return;
  if(r.mode==="navigate"){
    const k=u.pathname==="/barber"?"/barber":u.pathname==="/"?"/":null;if(!k)return;
    e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(k),net=fetch(r).then(x=>{if(x.ok&&!x.redirected)c.put(k,x.clone());return x});
      if(!old)return net;net.catch(()=>{});return Promise.race([net.catch(()=>old),new Promise(s=>setTimeout(()=>s(old.clone()),3000))])})());return}
  if(/^\/(img|fonts)\//.test(u.pathname)||u.search.startsWith("?v=")||u.pathname==="/logo.svg")
    e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(r);if(h)return h;const x=await fetch(r);if(x.ok)c.put(r,x.clone());return x})());
});
