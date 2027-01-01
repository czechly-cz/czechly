import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync('app.js','utf8');
test('Administration and login add real controls in all interface languages',()=>{
 const root={innerHTML:'',addEventListener(){}},mem=new Map(),ctx=vm.createContext({document:{querySelector:()=>root,documentElement:{}},window:{addEventListener(){}},location:{hostname:'czechly-sigma.vercel.app',search:'?lang=cs'},URLSearchParams,localStorage:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)},CzechlyCloud:{trustedOrigin:true},console});
 vm.runInContext(code.slice(0,code.lastIndexOf('\n(async()=>')),ctx);
 const run=s=>vm.runInContext(s,ctx);
 for(const l of ['cs','ru','uk','en']){
  run('lang='+JSON.stringify(l)+';online=true;me={role:"admin"};deskTab62="overview80";adminItems=[]');
  const html=run('adminDesk62()');for(const selector of ['adminFind80','adminWorkspace80','adminHero80','data-tab62="edu74"','data-tab62="audio80"','data-tab62="students"','data-tab62="site71"','data-tab62="ops"'])assert.ok(html.includes(selector),l+': '+selector);
  assert.doesNotMatch(html,/undefined|NaN/);
 }
 run('me={role:"editor"};deskTab62="lessons"');
 assert.doesNotMatch(run('adminDesk62()'),/data-tab62="audio80"|data-tab62="students"|data-tab62="site71"/);
});
test('Visual refresh and cached assets are versioned consistently',()=>{
 const assets=['app.js','app.html','index.html','cloud.js','visual81.css','studio80.css','sw.js','edu/edu.css','edu/library.js','edu/publication.js','edu/publication.html','edu/reader.js','edu/reader.html','edu/index.html','edu/audio-player.js','edu/a1-b1/style.css','en/index.html'];
 for(const f of assets)assert.equal(fs.readFileSync(f).compare(fs.readFileSync('apps/web/public/'+f)),0,f);
 const sw=fs.readFileSync('sw.js','utf8');
 for(const f of ['cloud.js','visual81.css','studio80.css'])assert.ok(sw.includes(f+(f==='cloud.js'?'?v=87':'?v=81')),f);
 for(const f of ['app.js','edu/library.js','edu/publication.js','edu/edu.css','brand82.css','guide82.js'])assert.ok(sw.includes(f+(f==='app.js'?'?v=87':f==='edu/library.js'||f==='edu/publication.js'?f==='edu/publication.js'?'?v=90':'?v=90':f==='edu/edu.css'?'?v=90':f==='guide82.js'?'?v=83':'?v=82')),f);
 assert.doesNotMatch(sw,/edu\/audio-player|edu\/a1-b1\/audio\/|edu\/reader\.html/);
 assert.equal(fs.readFileSync('VERSION','utf8').trim(),'9.0.0');
});
