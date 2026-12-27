'use strict';
// Public assets only. Never cache requests to API, Supabase or OAuth callbacks.
const CACHE='czechly-public-mobile-1.0', PDF_CACHE='czechly-pdf-mobile-1';
const PUBLIC=['./','./index.html','./app.html','./app.js?v=mobile10','./style.css?v=mobile10','./cloud.js?v=mobile10','./manifest.webmanifest','./logo.webp','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./lessons.json','./lessons32-beginner.json','./lessons32-advanced.json','./lessons32-profi.json'];
const PDF=['beginner-ru','beginner-uk','beginner-en','advanced-ru','advanced-uk','advanced-en','practice24-ru','practice24-uk','practice24-en','v3-register','v3-motion','v3-gender'].map(x=>'./pdf/czechly-'+x+'.pdf');
const publicUrls=new Set(PUBLIC.map(p=>new URL(p,self.registration.scope).href)),pdfUrls=new Set(PDF.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(PUBLIC)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('czechly-public-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL('./index.html',self.registration.scope).pathname||u.pathname===new URL('./app.html',self.registration.scope).pathname)){
  if(u.searchParams.has('code')||u.searchParams.has('error')||u.searchParams.has('token'))return;
  event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;
 }
 if(pdfUrls.has(u.href)){event.respondWith(fetch(req).catch(()=>caches.open(PDF_CACHE).then(c=>c.match(u.href)).then(r=>r||new Response('PDF not downloaded for offline use',{status:503}))));return}
 if(!publicUrls.has(u.href))return;
 event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match(req))));
});
