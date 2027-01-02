import {assertPublicAssetCached} from './public-assets.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync('app.js','utf8');
function boot(){
 const r={innerHTML:'',addEventListener(){}};
 const ctx=vm.createContext({document:{querySelector:()=>r,documentElement:{}},window:{addEventListener(){}},location:{hostname:'localhost',search:'?lang=en'},URLSearchParams,localStorage:{getItem(){return null},setItem(){}},console});
 vm.runInContext(fs.readFileSync('clips-cs.js','utf8'),ctx);
 vm.runInContext(code.slice(0,code.lastIndexOf('\n(async()=>')),ctx);
 return s=>vm.runInContext(s,ctx);
}
test('six levels, translations, correct reference solutions, routes and images',()=>{
 const run=boot();assert.equal(run('books70.length'),6);
 for(let i=0;i<6;i++)for(const lang of ['en','cs','ru','uk']){
  run('lang='+JSON.stringify(lang)+';bookPick70='+i);
  assert.match(run('book70Page()'),/book70.webp/);
  assert.ok(run('books70[bookPick70][6][langIndex70()].length')>160);
 }
 for(const route of ['books','dictation','notifications','feedback'])assert.equal(run('routeList.some(x=>x[0]==='+JSON.stringify(route)+')'),true);
 assert.ok(fs.statSync('book70.webp').size>1000);
});
test('all 18 dictation prompts have a recorded clip and accents are checked',()=>{
 const run=boot();
 assert.equal(run('Object.values(dict70).flat().length'),18);
 assert.ok(run('Object.values(dict70).flat().every(s=>!!clip41(s))'));
 assert.notEqual(run('norm70("Jsem v Praze.")'),run('norm70("Jsem v Praze")'));
 assert.notEqual(run('norm70("Chtěl bych čaj.")'),run('norm70("Chtel bych caj.")'));
 assert.match(run('dictation70Page()'),/dictForm70/);
 assert.doesNotMatch(run('dictation70Page()'),/>Dnes pracuji doma\.</);
});
test('game validation refuses repeated answers, invalid index, and malformed lines',()=>{
 const run=boot();
 const content='Já ___ doma. | jsem | jsi | je | 1 | Osoba já\nMy ___ doma. | je | jsou | jsme | 3 | Osoba my';
 assert.equal(run('parseGame70('+JSON.stringify(content)+')[1].correct'),2);
 for(const invalid of ['x|a|a|c|1|hint\nx|a|b|c|1|hint','x|a|b|c|5|hint\nx|a|b|c|1|hint','single'])assert.throws(()=>run('parseGame70('+JSON.stringify(invalid)+')'));
});
test('feedback is signed-in only and backup omits private records',()=>{
 const run=boot();assert.match(run('feedback70Page()'),/Sign in and complete your profile/);assert.doesNotMatch(run('feedback70Page()'),/feedbackForm70/);
 const sql=fs.readFileSync('supabase/czechly-70.sql','utf8');assert.match(sql,/alter table public.czechly_feedback_70 enable row level security/);
 const snapshot=sql.split('create function czechly_private.snapshot_70()')[1];assert.doesNotMatch(snapshot,/auth\.users|czechly_progress|czechly_feedback_70/);assert.match(snapshot,/day < stamp-6/);
});
test('new offline assets are versioned and root / hosting copies match',()=>{
 const sw=fs.readFileSync('sw.js','utf8');assert.ok(sw.includes("'./book70.webp'"));for(const f of ['studio70.css','app.js','cloud.js','design90.css'])assertPublicAssetCached(f);
 for(const name of ['app.js','cloud.js','index.html','app.html','sw.js','book70.webp','studio70.css'])assert.equal(fs.readFileSync(name).compare(fs.readFileSync('apps/web/public/'+name)),0);
});
