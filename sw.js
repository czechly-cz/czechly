'use strict';
// Cache only the explicitly public static application bundle. Never cache API,
// authentication callbacks, private student data or cross-origin responses.
const CACHE='czechly-public-3.3.2';
const PUBLIC=['./','./index.html','./app.html','./app.js?v=331','./style.css?v=332','./cloud.js?v=32','./manifest.webmanifest','./logo.webp','./lessons.json','./lessons32-beginner.json','./lessons32-advanced.json','./lessons32-profi.json'];
const publicUrls=new Set(PUBLIC.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(PUBLIC)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('czechly-public-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL('./index.html',self.registration.scope).pathname||u.pathname===new URL('./app.html',self.registration.scope).pathname)){
  if(u.searchParams.has('code')||u.searchParams.has('error')||u.searchParams.has('token'))return;
  event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;
 }
 if(!publicUrls.has(u.href))return;
 event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match(req))));
});
