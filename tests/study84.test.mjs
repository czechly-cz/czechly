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


test('Global search matches published lesson titles and vocabulary, respects route permissions and supports all languages',()=>{
 const run=boot();run("lessons=[{id:'one',title:'Můj plán',titleRu:'Мой план',titleUk:'Мій план',titleEn:'My plan',track:'beginner',published:true,vocabulary:[['vlak','поезд','train']]},{id:'draft',title:'Tajný plán',track:'beginner',published:false}];lang='cs';me=null");
 assert.equal(run("quickResults86('muj plan').rows.some(r=>r.id==='one')"),true);
 assert.equal(run("quickResults86('vlak').rows.some(r=>r.id==='one')"),true);
 assert.equal(run("quickResults86('tajny').rows.some(r=>r.id==='draft')"),false);
 assert.equal(run("quickResults86('admin').rows.some(r=>r.id==='admin')"),false);
 assert.equal(run("quickResults86('zzzzxyz').total"),0);
 assert.equal(run("quickResults86('').rows.length"),6);
 assert.equal(run("quickResults86('slovnik').rows.some(r=>r.id==='dictionary')"),true);
 for(const lang of ['cs','ru','uk','en']){
  run('lang='+JSON.stringify(lang));assert.doesNotMatch(run('quickDialog86()+quickLinks86()+quickButton86()'),/undefined|\[object Object\]/);
 }
});
test('Saved filtering and sorting retain correct original lesson IDs and do not write progress',()=>{
 const run=boot();run("lessons=[{id:'z',title:'Zahrada',track:'beginner',examples:[['Zahrada']]},{id:'a',title:'Auto',track:'beginner',examples:[['Auto']]}];progress={};me=null;lang='cs';toggleLesson84('z')");
 assert.match(run("resultRows62('beginner',{q:'',filter:'saved',track:'all',sort:'course',limit:9})"),/lesson:z/);
 assert.doesNotMatch(run("resultRows62('beginner',{q:'',filter:'saved',track:'all',sort:'course',limit:9})"),/lesson:a/);
 const sorted=run("resultRows62('beginner',{q:'',filter:'all',track:'all',sort:'title',limit:9})");
 assert.ok(sorted.indexOf('lesson:a')<sorted.indexOf('lesson:z'));
 assert.equal(run('JSON.stringify(progress)'),'{}');
});

test('Progress overview uses only published catalog results, sorts recent and weak items and leaves original results untouched',()=>{
 const run=boot();run("lang='cs';lessons=[{id:'one',title:'Vlak',track:'beginner',published:true},{id:'two',title:'Auto',track:'advanced',published:true},{id:'three',title:'Dům',track:'beginner',published:true},{id:'draft',title:'Tajné',track:'beginner',published:false}];progress={one:{score:3,maxScore:10,updatedAt:'2026-12-31'},two:{score:9,maxScore:10,updatedAt:'2027-01-01'},draft:{score:0,maxScore:10,updatedAt:'2027-01-01'},removed:{score:4,maxScore:10}}");
 assert.equal(run("progress87Rows().levels[0].percent"),50);assert.equal(run("progress87Rows().recent[0].l.id"),'two');
 assert.equal(run("progress87Rows().review.length"),1);assert.equal(run("progress87Rows().review[0].l.id"),'one');
 const before=run('JSON.stringify(progress)');
 for(const lang of ['cs','ru','uk','en']){run('lang='+JSON.stringify(lang));const html=run('progress87()');assert.match(html,/go:beginner/);assert.match(html,/lesson:one/);assert.doesNotMatch(html,/Tajné|undefined|NaN/)}
 assert.equal(run('JSON.stringify(progress)'),before)
});

test('Study workspace has actual scores, excludes drafts and schedules, supports search and all languages',()=>{
 const run=boot();run("lang='cs';me=null;lessons=[{id:'one',title:'Můj vlak',track:'beginner',published:true},{id:'two',title:'Auto',track:'advanced',published:true},{id:'draft',title:'Tajné',track:'beginner',published:false},{id:'future',title:'Budoucí',track:'beginner',published:true,publishAt:'2099-01-01'}];progress={one:{score:3,maxScore:10,updatedAt:'2026-12-31'},two:{score:9,maxScore:10},draft:{score:0,maxScore:10}};for(const id of ['one','two','draft','future']){toggleLesson84(id);rememberLesson84(id)}");
 assert.equal(run('studyModel91().review.length'),1);assert.equal(run('studyModel91().state.saved.length'),2);
 const before=run('JSON.stringify(progress)');
 assert.match(run("studyLists91(studyModel91(),{query:'muj',track:'all'})"),/lesson:one/);
 assert.doesNotMatch(run("studyLists91(studyModel91(),{query:'muj',track:'all'})"),/lesson:two/);
 assert.doesNotMatch(run("studyLists91(studyModel91(),{query:'',track:'advanced'})"),/lesson:one/);
 for(const lang of ['cs','ru','uk','en']){run('lang='+JSON.stringify(lang));const html=run('studyPage84()');assert.match(html,/studyQuery91/);assert.match(html,/30 %/);assert.doesNotMatch(html,/Tajné|Budoucí|undefined|NaN/)}
 assert.equal(run('JSON.stringify(progress)'),before);
});
test('Study workspace ships synchronized and is available offline',()=>{
 for(const p of ['design91.css','app.js','app.html','index.html','sw.js'])assert.equal(fs.readFileSync(p,'utf8'),fs.readFileSync('apps/web/public/'+p,'utf8'),p);
 assert.match(fs.readFileSync('sw.js','utf8'),/design91.css\?v=91-1/);
});
