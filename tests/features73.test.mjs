import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('app.js','utf8');
function boot(){const root={innerHTML:'',addEventListener(){}},mem=new Map();const ctx=vm.createContext({document:{querySelector:()=>root,documentElement:{}},window:{addEventListener(){}},location:{hostname:'czechly-sigma.vercel.app',search:'?lang=cs'},URLSearchParams,localStorage:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)},CzechlyCloud:{trustedOrigin:true},console});vm.runInContext(source.slice(0,source.lastIndexOf('\n(async()=>')),ctx);return s=>vm.runInContext(s,ctx)}
test('Complete localized information hub, public pages, actual legal drafts and release history',()=>{
 const run=boot();for(const lang of ['cs','ru','uk','en']){
  run('lang='+JSON.stringify(lang));
  const about=run('about61()');assert.match(about,/Czech Learning Platform/);
  for(const key of ['welcome','method','faq','contact','team','roadmap','status']){
   assert.ok(about.includes('href="#'+key+'"'),lang+' '+key);
   const html=run('infoPage73('+JSON.stringify(key)+')');
   assert.match(html,/<h1>/);assert.doesNotMatch(html,/undefined|\[object Object\]/);
  }
  assert.match(run('faq73()'),/<details class="card">/);
  assert.match(run('team73()'),/Oleksandr Kukushkin/);
  assert.match(run('contact73()'),/mailto:czechly.cz@gmail.com/);
  assert.match(run('contact73()'),/href="#feedback"/);
  assert.match(run('status73()'),/actions\/workflows\/health.yml/);
  assert.match(run('legalPage("privacy")'),/legalContents73/);
  assert.match(run('legalPage("terms")'),/legalSummary73/);
  assert.match(run('releases71Page()'),/7\.3\.0/);
 }
});
test('Managed public copy is isolated, bounded, and escaped; admin-only fields',()=>{
 const run=boot();run('info73=cleanInfo73({mission73_cs:"<script>alert(1)</script>",story73_cs:"x".repeat(1500),private:"bad"})');
 assert.equal(run('info73.story73_cs.length'),1200);assert.equal(run('Object.hasOwn(info73,"private")'),false);
 assert.match(run('about61()'),/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
 assert.doesNotMatch(run('about61()'),/<script>alert/);
 run('online=true;me={role:"admin"};siteLoaded71=true');
 assert.match(run('infoSettings73()'),/name="status73_en"/);
 assert.match(run('infoSettings73()'),/maxlength="1200"/);
 const sql=fs.readFileSync('supabase/czechly-73.sql','utf8');assert.match(sql,/GRANT UPDATE \(/);assert.doesNotMatch(sql,/disable row level security/i);assert.equal((sql.match(/ADD COLUMN IF NOT EXISTS/g)||[]).length,16);
});
test('Two hosting trees and all cache versions stay synchronized',()=>{
 for(const file of ['app.js','app.html','index.html','cloud.js','studio70.css','sw.js','manifest.webmanifest','en/index.html'])assert.equal(fs.readFileSync(file,'utf8'),fs.readFileSync('apps/web/public/'+file,'utf8'));
 assert.ok(fs.readFileSync('sw.js','utf8').includes('czechly-public-studio-'+fs.readFileSync('VERSION','utf8').trim()));assert.match(fs.readFileSync('README.md','utf8'),/Czechly – Czech Learning Platform/);
});
