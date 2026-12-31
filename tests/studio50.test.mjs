import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import predict from '../api/coach.js';
import classifier from '../coach.js';
const source=name=>fs.readFileSync('apps/web/public/'+name,'utf8');
const lessons=JSON.parse(source('lessons.json'));
function load(){
 const root={addEventListener(){}},mem=new Map(),req=[];
 const context=vm.createContext({document:{querySelector:s=>s==='#app'?root:null,documentElement:{}},location:{origin:'https://czechly-sigma.vercel.app',hostname:'localhost',search:'?lang=cs'},window:{addEventListener(){},scrollTo(){}},URLSearchParams,localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)},data:lessons,console});
 const run=s=>vm.runInContext(s,context);
 for(const f of ['clips-cs.js','coach.js','scenes.js','studio.js'])run(source(f));
 run(source('app.js').split('\n(async()=>')[0]);
 run("lessons=data;original=data;screen='conversation'");
 return {run,root,mem}
}
test('9 scenarios, 27 fully voiced turns, translations, flexible input and completion',()=>{
 const {run,root}=load();
 for(const lang of ['cs','uk','ru','en']){
  run('lang="'+lang+'";render()');assert.equal((root.innerHTML.match(/class="scene50"/g)||[]).length,9);
  assert.doesNotMatch(root.innerHTML,/undefined|NaN/);
 }
 assert.equal(run('Scenes50.flatMap(lab50.sceneRows).length'),27);
 assert.ok(run('Scenes50.flatMap(lab50.sceneRows).every(r=>clip41(r.model)&&clip41(r.cue)&&[r.place,r.hint,r.goal].every(v=>v.length===4&&v.every(Boolean)))'));
 for(let i=0;i<9;i++){
  run('lab50.action("xScene",Scenes50['+i+'][0])');
  for(let j=0;j<3;j++){
   run('lab50.check(Scenes50['+i+'][3]['+j+'][2][0])');
   assert.match(root.innerHTML,/right50/);
   run("lab50.action('xNext')");
  }
  assert.match(root.innerHTML,/3 \/ 3/);run("lab50.action('xClose')");
 }
 assert.equal(run("lab50.data().xp"),270);assert.equal(run("lab50.data().scenes.length"),9);
});
test('review does not store raw replies or transfer mistakes and points to another account',()=>{
 const {run,root,mem}=load();
 run("lab50.action('xScene','cafe');lab50.check('Já chtít jednu kávu. <img>')");
 assert.match(root.innerHTML,/Chtěl bych jednu kávu/);
 assert.doesNotMatch(root.innerHTML,/<img>/);assert.ok(![...mem.values()].join().includes('chtít'));
 run("lab50.action('xClose');lab50.action('xReview');lab50.check('Chtěla bych jednu kávu.')");
 assert.equal(run('lab50.data().miss.length'),0);
 assert.equal(run("lab50.data().xp"),10);
 run("lab50.mark('s/cafe/0',true);lab50.mark('q/sentence/0',false);lab50.mark('d/sentence/0',false)");
 assert.equal(run('lab50.data().xp'),10);
 run("lab50.action('xReview');lab50.check('Dnes pracuji doma.');lab50.action('xNext');lab50.check('Dnes pracuji doma')");
 assert.equal(run('lab50.data().miss.length'),0);
 run("me={id:'someone'}");assert.equal(run('lab50.data().xp'),0);
 assert.equal(run("lab50.findRow('q/no-lesson/1')"),null);
 assert.ok(run("lab50.calendar('06:20')").includes('RRULE:FREQ=DAILY\r\n'));
 assert.equal(run("lab50.calendar('25:99')"),'');
 assert.equal(run("lab50.streak({days:[day33(Date.now())]})"),1);
});
test('5-item dictations in each track, diacritics and case',()=>{
 const {run,root}=load();
 for(const k of ['beginner','advanced','profi']){
  run("lab50.action('xDict','"+k+"')");assert.match(root.innerHTML,/1 \/ 5/);
  run("lab50.action('xClose')");
 }
 run("lab50.mark('d/sentence/0',false);lab50.action('xReview');lab50.check('Dnes prácuji doma.')");assert.match(root.innerHTML,/háčky/);
 run("lab50.action('xAgain');lab50.check('dnes PRACUJI doma')");assert.match(root.innerHTML,/right50/);
 assert.match(run("lab50.correction('já chtít jednu kávu').text"),/Chtěl bych/);
});
test('matching server accepts bounded feature ids only, validates origin and has no access to answers',()=>{
 const response=(body,origin='https://czechly-sigma.vercel.app')=>{
  const res={setHeader(){},end(){return this},status(s){this.s=s;return this},json(obj){return obj}};
  return predict({method:'POST',headers:{origin,'content-type':'application/json'},body},res)
 };
 for(const [text,topic] of [['Jak se skládá věta?', 'sentence'],['как строить предложение','sentence'],['Як будувати речення','sentence'],['how to use past tense','past']]){
  assert.equal(response({features:classifier.features(text)}).topic,topic)
 }
 assert.equal(response({features:['text']}).s,400);
 assert.equal(response({features:[99999]}).s,400);
 assert.equal(response({features:[0]},'https://example.org').s,403);
 assert.equal(response({features:Array(25).fill(0)}).s,400);
});
test('navigation and mobile offline assets include all studio files',()=>{
 const sw=source('sw.js');
 for(const name of ['scenes.js','studio.js','app.js','coach.js','cloud.js','style.css']){
  assert.ok(sw.includes(name+(name==='app.js'?'?v=84':name==='studio.js'?'?v=82':name==='cloud.js'?'?v=81':'?v=studio62')));
  assert.ok(source('index.html').includes(name+(name==='app.js'?'?v=84':name==='studio.js'?'?v=82':name==='cloud.js'?'?v=81':'?v=studio62')));
  assert.equal(source(name),fs.readFileSync(name,'utf8'))
 }
 assert.doesNotMatch(sw,/api\/coach/);
});
