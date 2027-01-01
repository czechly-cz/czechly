'use strict';
// Public assets only. Never cache requests to API, Supabase or OAuth callbacks.
const CACHE='czechly-public-studio-9.0.0-pwa', PDF_CACHE='czechly-pdf-mobile-1';
const PUBLIC=['./offline.html','./design88.css?v=1','./workspace84.css?v=87','./brand82.css?v=82','./guide82.js?v=83','./brand/czechly-edu.webp','./brand/czechly.webp','./visual81.css?v=81','./studio80.css?v=81','./edu/edu.css?v=90','./edu/library.js?v=90','./edu/b1-c2.html','./edu/b1-c2.js?v=90','./edu/publication.html','./edu/publication.js?v=90','./edu/textbook-cover.webp','./edu/workbook-cover.webp','./edu/dictionary-cover.webp','./edu/textbook-sample.webp','./edu/workbook-sample.webp','./edu/dictionary-sample.webp','./studio70.css?v=73','./book70.webp','./analytics.js?v=63','./analytics.css?v=63','./','./index.html','./app.html','./app.js?v=87','./style.css?v=studio62','./cloud.js?v=87','./clips-cs.js?v=studio62','./studio.js?v=87','./scenes.js?v=studio62','./coach.js?v=studio62','./sync51.js?v=82','./extra51.js?v=studio62','./wordbank.js?v=studio62','./en/index.html','./en/learn.css?v=82','./en/learn.js?v=72','./en/course.js?v=72','./manifest.webmanifest','./logo.webp','./prague.webp','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./journey60.js?v=studio62','./journey60.css?v=studio62','./reels60/qr-cs.json','./reels60/qr-ru.json','./reels60/qr-uk.json','./reels60/qr-en.json','./reels60/city.webp','./reels60/cafe.webp','./reels60/train.webp','./reels60/interview.webp','./lessons.json','./lessons32-beginner.json','./lessons32-advanced.json','./lessons32-profi.json'];
const PDF=['beginner-ru','beginner-uk','beginner-en','advanced-ru','advanced-uk','advanced-en','practice24-ru','practice24-uk','practice24-en','v3-register','v3-motion','v3-gender','life-office','life-doctor','life-work','life-flat','life-phone','life-school','life-casual','life-extra'].map(x=>'./pdf/czechly-'+x+'.pdf');
const publicUrls=new Set(PUBLIC.map(p=>new URL(p,self.registration.scope).href)),pdfUrls=new Set(PDF.map(p=>new URL(p,self.registration.scope).href));
// Only the public, manifest-listed files get stored after first playback.
// Fetch a complete short MP3 once, then serve byte ranges for mobile players.
importScripts('./clips-cs.js?v=studio62');
const speechIds41=new Set(Object.values(self.CzechlyClips));
const speechRoot41=new URL(self.location.hostname==='czechly-cz.github.io'?'./apps/web/public/audio/cs/':'./audio/cs/',self.registration.scope).href;
function publicClip41(url){
 if(!url.startsWith(speechRoot41))return false;
 const match=/^(?:kasandra|jirka)\/([a-f0-9]{20})\.mp3$/.exec(url.slice(speechRoot41.length));
 return !!match&&speechIds41.has(match[1]);
}
const video60=new Set(['cafe','train','interview'].map(id=>new URL('./reels60/'+id+'.mp4',self.registration.scope).href));
const inFlight41=new Map();
async function wholeClip41(url){
 let store;
 try{
  store=await caches.open(video60.has(url)?CACHE:'czechly-speech-41');
  const hit=await store.match(url);
  if(hit)return hit;
 }catch{}
 const full=await fetch(url,{credentials:'omit',redirect:'error'});
 if(full.status===200&&(video60.has(url)?/^video\/mp4\b/i:/^audio\/(mpeg|mp3)\b/i).test(full.headers.get('Content-Type')||'')){
  try{if(store)await store.put(url,full.clone())}catch{}
 }
 return full;
}
async function playClip41(req){
 const url=req.url;
 if(!inFlight41.has(url))inFlight41.set(url,wholeClip41(url).finally(()=>inFlight41.delete(url)));
 let res;
 try{res=(await inFlight41.get(url)).clone()}catch{return new Response(null,{status:503})}
 const spec=req.headers.get('Range');
 if(!spec||res.status!==200)return res;
 const m=/^bytes=(\d*)-(\d*)$/i.exec(spec);
 if(!m||(!m[1]&&!m[2]))return res;
 const bytes=await res.arrayBuffer(),n=bytes.byteLength;
 const first=m[1]?Number(m[1]):Math.max(0,n-Number(m[2]));
 const last=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1;
 if(first>last||first>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return new Response(bytes.slice(first,last+1),{status:206,headers:{
  'Content-Range':'bytes '+first+'-'+last+'/'+n,'Content-Length':String(last-first+1),
  'Content-Type':video60.has(url)?'video/mp4':'audio/mpeg','Accept-Ranges':'bytes'
 }});
}
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(PUBLIC))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('czechly-public-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING')self.skipWaiting();
});
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&['./en/','./en/index.html','./en'].some(x=>u.pathname===new URL(x,self.registration.scope).pathname)&&!u.search){event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match('./en/index.html'))));return}
 if(publicClip41(u.href)||video60.has(u.href)){event.respondWith(playClip41(req));return}
 if(req.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL('./index.html',self.registration.scope).pathname||u.pathname===new URL('./app.html',self.registration.scope).pathname)){
  if(u.searchParams.has('code')||u.searchParams.has('error')||u.searchParams.has('token'))return;
  event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;
 }
 if(req.mode==='navigate'&&u.pathname===new URL('./edu/publication.html',self.registration.scope).pathname){
  event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match('./edu/publication.html'))));return;
 }
 if(req.mode==='navigate'&&u.pathname===new URL('./edu/b1-c2.html',self.registration.scope).pathname){
  event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match('./edu/b1-c2.html'))));return;
 }
 if(pdfUrls.has(u.href)){event.respondWith(fetch(req).catch(()=>caches.open(PDF_CACHE).then(c=>c.match(u.href)).then(r=>r||new Response('PDF not downloaded for offline use',{status:503}))));return}
 if(req.mode==='navigate'){
  const protectedPath=/\/(?:api|auth|rest|storage|admin)(?:\/|$)|\/edu\/(?:reader\.html|a1-b1\/)/.test(u.pathname);
  if(!protectedPath&&(!u.search||u.searchParams.has('lang')||u.searchParams.has('book'))){
   const shellUrl=new URL(u.pathname,self.registration.scope).href;
   event.respondWith(
    fetch(req).catch(()=>caches.open(CACHE).then(async c=>{
     if(publicUrls.has(shellUrl))return await c.match(shellUrl);
     return await c.match('./offline.html');
    }))
   );return;
  }
 }
 if(!publicUrls.has(u.href))return;
 event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match(req))));
});

