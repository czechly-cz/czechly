import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync('apps/web/public/analytics.js','utf8');
function boot({path='/?lang=cs#home',consent=null,referrer='',privacy=false,host='czechly-sigma.vercel.app'}={}){
 const windowEvents={},docEvents={},queued=[],scripts=[];
 const location=new URL('https://'+host+path);location.reload=()=>{};
 function element(){return {dataset:{},children:[],appendChild(v){this.children.push(v)},append(...v){this.children.push(...v)},setAttribute(){},addEventListener(){},remove(){}}}
 const document={documentElement:{lang:'cs',classList:{add(){}}},head:{appendChild(v){scripts.push(v)}},body:element(),readyState:'complete',referrer,querySelector(){return null},createElement:element,addEventListener(n,f){docEvents[n]=f}};
 const window={addEventListener(n,f){windowEvents[n]=f},va(op,value){queued.push([op,value])}};
 const ctx=vm.createContext({window,document,location,navigator:{globalPrivacyControl:privacy},localStorage:{getItem:()=>consent,setItem(){}},URL,URLSearchParams});
 vm.runInContext(source,ctx);
 return {queued,scripts,window,windowEvents,document,location};
}
test('analytics is consent gated, filtered, and not loaded in previews',()=>{
 for(const r of [boot(),boot({consent:'no'}),boot({consent:'yes',privacy:true}),boot({consent:'yes',host:'localhost'}),boot({consent:'yes',path:'/?code=secret#home'}),boot({consent:'yes',path:'/#admin'}),boot({consent:'yes',referrer:'https://other.example/private?token=redacted'})]){
  assert.equal(r.scripts.length,0);
  assert.equal(r.queued.length,0);
 }
 const r=boot({consent:'yes'});
 assert.equal(r.scripts[0].src,'/_vercel/insights/script.js');
 assert.equal(r.scripts[0].dataset.disableAutoTrack,'1');
 const filter=r.queued[0][1];
 assert.equal(filter({type:'pageview',url:'https://sensitive.example/?token=secret'}).url,'https://czechly-sigma.vercel.app/');
 assert.equal(filter({type:'event',url:'https://sensitive.example/'}),null);
 r.location.hash='login';r.windowEvents.hashchange();assert.equal(filter({type:'pageview'}),null);assert.equal(r.queued.length,2);
 r.location.hash='lesson';r.windowEvents.hashchange();
 assert.equal(r.queued.at(-1)[1].path,'/learn/lesson');
 assert.equal(filter({type:'pageview',url:'https://sensitive.example/'}).url,'https://czechly-sigma.vercel.app/learn/lesson');
 r.location.hash='lesson/private-id';r.windowEvents.hashchange();assert.equal(r.queued.length,3);
 r.location.hash='profile';r.windowEvents.hashchange();assert.equal(filter({type:'pageview'}),null);
});
