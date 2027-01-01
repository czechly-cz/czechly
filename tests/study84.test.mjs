import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('app.js','utf8');
function boot(){const root={innerHTML:'',addEventListener(){}},mem=new Map(),ctx=vm.createContext({document:{querySelector:()=>root,documentElement:{}},window:{addEventListener(){}},location:{hostname:'czechly-sigma.vercel.app',search:'?lang=cs'},URLSearchParams,localStorage:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)},CzechlyCloud:{trustedOrigin:true},console});vm.runInContext(source.slice(0,source.lastIndexOf('\n(async()=>')),ctx);return code=>vm.runInContext(code,ctx)}
test('My lessons saves and removes, keeps unique recent IDs, isolates accounts and filters removed lessons',()=>{
 const run=boot();run("lessons=[{id:'one',title:'Jsem doma',track:'beginner'},{id:'two',title:'Můj plán',track:'advanced'}];me=null;lang='cs';toggleLesson84('one');rememberLesson84('one');rememberLesson84('two');rememberLesson84('one');toggleLesson84('invalid')");
 assert.equal(run('JSON.stringify(studyState84())'),'{"saved":["one"],"recent":["one","two"]}');
 assert.match(run('studyPage84()'),/Jsem doma/);assert.match(run('homeStudy84()'),/Jsem doma/);
 run("me={id:'a'}");assert.equal(run('JSON.stringify(studyState84())'),'{"saved":[],"recent":[]}');
 run("toggleLesson84('two');rememberLesson84('two');me={id:'b'}");assert.equal(run('studyState84().saved.length'),0);
 run("me=null;toggleLesson84('one');lessons=lessons.filter(l=>l.id!=='two')");assert.equal(run('JSON.stringify(studyState84())'),'{"saved":[],"recent":["one"]}');
});
test('Collaboration content and study navigation exist in all four languages',()=>{
 const run=boot();for(const lang of ['cs','ru','uk','en']){
  run('lang='+JSON.stringify(lang));assert.ok(run('about61()').includes('href="#cooperation"'));assert.ok(run('infoPage73("cooperation")').includes('href="#feedback"'));assert.doesNotMatch(run('infoPage73("cooperation")'),/undefined|\[object Object\]/);assert.ok(run('groups11().flatMap(x=>x.routes).includes("studylist")'));
 }
});
test('New resources do not grant book permissions or cache protected audio',()=>{
 const lib=fs.readFileSync('edu/library.js','utf8');assert.match(lib,/id="teachers84"/);assert.match(lib,/Přesnost, nebo srozumitelnost/);
 const audio=fs.readFileSync('edu/a1-b1/catalog84.js','utf8');assert.doesNotMatch(audio,/fetch\(|\.mp3|\.wav|createSignedUrl/);assert.match(audio,/section\.hidden/);
 for(const p of ['workspace84.css','app.js','edu/library.js','edu/a1-b1/catalog84.js','edu/a1-b1/catalog84.css','edu/a1-b1/index.html'])assert.equal(fs.readFileSync(p,'utf8'),fs.readFileSync('apps/web/public/'+p,'utf8'),p);
});

test('Weekly routine uses Prague calendar boundaries and keeps manual marks per account',()=>{
 const run=boot();run("lang='cs';me=null;lessons=[];progress={}");
 const at=Date.parse('2027-01-03T23:10:00Z');
 assert.equal(run('JSON.stringify(weekDays85('+at+'))'),'["2027-01-04","2027-01-05","2027-01-06","2027-01-07","2027-01-08","2027-01-09","2027-01-10"]');
 run('toggleRoutine85("lesson",'+at+');toggleRoutine85("words",'+at+');toggleRoutine85("bogus",'+at+')');
 assert.equal(run('JSON.stringify(routineState85('+at+'))'),'{"2027-01-04":["lesson","words"]}');
 assert.equal(run('JSON.stringify(progress)'),'{}');
 run('me={id:"test-account"}');assert.equal(run('JSON.stringify(routineState85('+at+'))'),'{}');
 run('toggleRoutine85("speak",'+at+');me=null;toggleRoutine85("lesson",'+at+')');
 assert.equal(run('JSON.stringify(routineState85('+at+'))'),'{"2027-01-04":["words"]}');
 assert.equal(run('JSON.stringify(routineState85('+Date.parse('2027-01-20T12:00Z')+'))'),'{}');
 for(const lang of ['cs','ru','uk','en']){
  run('lang='+JSON.stringify(lang));const markup=run('routinePanel85('+at+')');assert.match(markup,/1\/3/);assert.doesNotMatch(markup,/undefined|NaN/);assert.match(markup,/go:conversation/);
 }
});
