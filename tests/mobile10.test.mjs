import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const base='apps/web/public/';
const source=fs.readFileSync(base+'app.js','utf8');
function env(){
 const memory=new Map(),root={innerHTML:'',addEventListener(){}};
 let row={entries:{server:{due:100,stage:2}},revision:'one'},calls=0;
 const ctx=vm.createContext({document:{querySelector:s=>s==='#app'?root:null,documentElement:{dataset:{}}},window:{addEventListener(){}},location:{hostname:'localhost',search:'?lang=en'},URLSearchParams,localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},navigator:{onLine:true},CzechlyCloud:{trustedOrigin:true,async api(path,method,data){assert.equal(path,'vocabulary');assert.equal(data.expectedUser,'account-a');if(method==='GET')return structuredClone(row);calls++;if(calls===1){row.entries.other={due:200,stage:1};row.revision='two';return {conflict:true}}assert.equal(data.revision,row.revision);row={entries:structuredClone(data.entries),revision:'three'};return structuredClone(row)}},console});
 vm.runInContext(source.slice(0,source.lastIndexOf('\n(async()=>')),ctx);
 const run=s=>vm.runInContext(s,ctx);return {run,row:()=>row,calls:()=>calls};
}
test('mobile menu, manifest, offline PDFs and versioned public assets',()=>{
 const {run}=env();assert.match(run('nav(true)'),/go:saved/);assert.match(run('mobilePage10()'),/Czechly Mobile 6.0/);assert.match(run('mobilePage10()'),/Signed-in completed quizzes are stored locally/);assert.match(run('mobilePage10()'),/App update/);
 const m=JSON.parse(fs.readFileSync(base+'manifest.webmanifest','utf8'));assert.equal(m.display,'standalone');assert.equal(m.scope,'./');assert.deepEqual(m.display_override,['window-controls-overlay','standalone','minimal-ui','browser']);assert.ok(m.categories.includes('education'));assert.deepEqual(m.icons.map(i=>i.sizes),['192x192','512x512']);for(const i of m.icons)assert.ok(fs.existsSync(base+i.src));
 assert.equal(run('pack10.length'),20);for(const p of JSON.parse(run('JSON.stringify(pack10)')))assert.ok(fs.existsSync(base+p.slice(2)));
 const sw=fs.readFileSync(base+'sw.js','utf8');assert.match(sw,/pdfUrls.has/);assert.match(sw,/publicUrls.has/);assert.match(sw,/searchParams.has\('code'\)/);
 assert.match(sw,/offline\.html/);  assert.match(sw,/SKIP_WAITING/);assert.match(sw,/publicUrls\.has\(shellUrl\)/);assert.match(sw,/9\.0\.0-pwa/);assert.doesNotMatch(sw,/c\.put\(|then\(\(\)=>self\.skipWaiting\(\)\)/);
 assert.ok(fs.existsSync(base+'offline.html'));
 assert.equal(fs.readFileSync('offline.html').compare(fs.readFileSync(base+'offline.html')),0);
 assert.match(source,/reg\.installing/);
 assert.match(source,/updateActivationRequested/);
 assert.match(fs.readFileSync(base+'offline.html','utf8'),/czechly:lang/);
 for(const name of ['app.js','cloud.js','style.css','scenes.js','studio.js','coach.js'])assert.ok(sw.includes(name+(name==='app.js'?'?v=87':name==='studio.js'?'?v=87':name==='cloud.js'?'?v=87':'?v=studio62')));
});
test('offline queue is per account, retries conflict without overwriting other device, removal syncs',async()=>{
 const {run,row,calls}=env();run('me={id:"account-a",ageConfirmed:true};online=false;saveVocab10({local:{due:123,stage:1}},"local")');assert.equal(run('pending10("account-a").local.stage'),1);
 run('me={id:"account-b",ageConfirmed:true}');assert.equal(run('Object.keys(saved33()).length'),0);assert.equal(run('Object.keys(pending10("account-b")).length'),0);
 run('me={id:"account-a",ageConfirmed:true};online=true');assert.equal(await run('syncVocab10()'),true);assert.equal(calls(),2);assert.equal(row().entries.local.stage,1);assert.equal(row().entries.other.stage,1);assert.equal(row().entries.server.stage,2);assert.equal(run('Object.keys(pending10("account-a")).length'),0);
 run('online=false;const v10=saved33();delete v10.local;saveVocab10(v10,"local");online=true');assert.equal(await run('syncVocab10()'),true);assert.equal(Object.hasOwn(row().entries,'local'),false);assert.equal(Object.keys(row().entries).length,2);
});
test('migration grants only owner access; no service key or private caching',()=>{
 const sql=fs.readFileSync('supabase/mobile-10.sql','utf8');assert.match(sql,/enable row level security/);assert.match(sql,/revoke all .* anon, authenticated/);assert.equal((sql.match(/user_id=\(select auth.uid\(\)\)/g)||[]).length,8);
 assert.doesNotMatch(fs.readFileSync(base+'sw.js','utf8'),/c\.put\(/);
});
test('navigation groups cover every destination once; mobile More excludes the persistent tabs',()=>{
 const {run}=env();
 const routes=html=>[...html.matchAll(/data-act="go:([^"]+)"/g)].map(m=>m[1]);
 for(const lang of ['cs','uk','ru','en']){
  run('lang='+JSON.stringify(lang));
  const desktop=routes(run('nav()')),tabs=routes(run('nav(true)')),more=routes(run('morePage32()'));
  assert.equal(new Set(desktop).size,desktop.length);
  assert.equal(new Set([...tabs,...more]).size,tabs.length+more.length);
  assert.deepEqual(tabs,['home','practice','saved','profile','more']);
  assert.deepEqual([...desktop].sort(),[...tabs.filter(x=>x!=='more'),...more].sort());
  assert.ok(!desktop.includes('admin'));assert.ok(!desktop.includes('listening'));
  assert.match(run('nav()'),/nav-group11/);assert.match(run('morePage32()'),/menu-list11/);
 }
 run('me={role:"admin"}');assert.ok(routes(run('nav()')).includes('admin'));assert.ok(routes(run('morePage32()')).includes('admin'));
 run('me=null;screen="dictionary"');assert.match(run('nav(true)'),/class="active" data-act="go:more" aria-current="location"/);
 run('screen="beginner"');assert.match(run('nav(true)'),/class="active" data-act="go:home" aria-current="location"/);
});
test('compact menu keeps just one branch open, with direct access to the project and exercise',()=>{
 const {run}=env();
 const expanded=s=>[...s.matchAll(/data-fold="(\w+)" aria-controls="[^"]+" aria-expanded="true"/g)].map(m=>m[1]);
 for(const [route,wanted] of [['home',[]],['beginner',['courses']],['life',['courses']],['exam',['train']],['account',['personal']],['dictionary',['resources']],['conversation',[]],['about',[]]]){
  run('screen='+JSON.stringify(route));
  assert.deepEqual(expanded(run('nav()')),wanted);
 }
 run('screen="home"');
 assert.equal(run('nav()').match(/class="toggle61"/g).length,4);
 assert.equal(run('nav()').match(/class="menu-list11" id="desktop-\w+" hidden/g).length,4);
 assert.doesNotMatch(run('nav()'),/d="undefined"/);
 run('screen="more"');
 assert.equal(run('morePage32()').match(/class="menu-list11" id="more-\w+" hidden/g).length,4);
 assert.match(run('morePage32()'),/id="menuSearch61"/);
 assert.equal(run('filterText61("  PŘÍSPĚVKY ")'),'prispevky');
});
test('four localized About pages credit the creator and lead to actionable exercises',()=>{
 const {run}=env();
 for(const [lang,prompt] of [['cs','Kde chceš začít?'],['en','Where would you like to start?'],['uk','З чого хочеш почати?'],['ru','С чего хочешь начать?']]){
  run("lang='"+lang+"'");
  const about=run('about61()');
  assert.ok(about.includes(prompt));
  assert.match(about,/Oleksandr Kukushkin/);
  assert.match(about,/mailto:czechly.cz@gmail.com/);
  assert.match(about,/href="#conversation\/cafe"/);
  assert.match(about,/href="#placement"/);
  assert.match(about,/href=".\/en\/"/);
  assert.doesNotMatch(about,/undefined|\[object Object\]/);
 }
});
