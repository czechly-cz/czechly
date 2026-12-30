import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const dir='apps/web/public/',read=f=>fs.readFileSync(dir+f,'utf8');
function boot(cloud=false){
 const root={addEventListener(){}},mem=new Map(),env=vm.createContext({
  atob,location:{origin:'https://czechly-sigma.vercel.app',hostname:'localhost',search:'?lang=cs'},URLSearchParams,
  window:{addEventListener(){},scrollTo(){}},document:{documentElement:{},querySelector:s=>s==='#app'?root:null},
  localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)},CzechlyCloud:{trustedOrigin:cloud},
  data:JSON.parse(read('lessons.json')),console
 });
 const run=s=>vm.runInContext(s,env);
 for(const f of ['en/course.js','clips-cs.js','scenes.js','wordbank.js','sync51.js','extra51.js','coach.js','studio.js','journey60.js'])run(read(f));
 run(read('app.js').split('\n(async()=>')[0]);
 run("lessons=data;original=data;screen='conversation'");
 return {run,env,root}
}
test('English is a separate course, with 42 playable letters and 90 checks',()=>{
 const {env,run}=boot(),{letters,lessons}=env.FirstCzech;
 assert.equal(new Set(letters.map(x=>x[0])).size,42);
 assert.equal(lessons.length,22);
 assert.equal(lessons.reduce((n,l)=>n+l[6].length,0),90);
 for(const [,word] of letters)assert.ok(env.CzechlyClips[word],word);
 for(const [i,l] of lessons.entries()){ 
  for(const [text] of l.slice(3,6))assert.ok(env.CzechlyClips[text],text);
  assert.equal(l[6].length,i<10?3:5);
  for(const [q,a,b,c,h] of l[6]){assert.equal(new Set([a,b,c]).size,3);assert.ok(q&&h)}
 }
 for(const f of ['en/course.js','en/index.html','en/learn.css','en/learn.js','wordbank.js','extra51.js','sync51.js']){
  assert.equal(read(f),fs.readFileSync(f,'utf8'));assert.ok(read('sw.js').includes(f))
 }
 assert.match(run("location.hostname='czechly-cz.github.io';clip41('čaj')"),/apps\/web\/public\/audio/);
});
test('51 new scenes, writing, sheets, games, posts and 3000 dictionary entries',async()=>{
 const {run,env,root}=boot();
 assert.equal(env.Life51.length,8);assert.equal(env.Scenes51.length,51);
 assert.equal(new Set(env.WordBank51.map(x=>x[0])).size,3000);
 assert.equal(new Set(env.Life51.flatMap(x=>x.ids)).size,51);
 for(const o of env.Life51){
  const f='pdf/czechly-life-'+o.key+'.pdf';
  assert.equal(read(f).slice(0,5),'%PDF-');assert.ok(fs.readFileSync(dir+f).equals(fs.readFileSync(f)));
  await run("go('life/"+o.key+"')");assert.ok(root.innerHTML.includes(f));
  run("lab50.action('xMessage','"+o.key+"');lab50.check(extra51.messageRow('"+o.key+"').variants[0])");
  assert.match(root.innerHTML,/right50/);
 }
 for(const [,level,,lines] of env.Scenes51){
  assert.match(level,/^[ABC][12]$/);assert.equal(lines.length,3);
  for(const [cue,model,[word]] of lines){assert.ok(env.CzechlyClips[cue]&&env.CzechlyClips[model]);assert.ok(model.includes(word))}
 }
 for(const lang of ['cs','ru','uk','en']){
  run("lang='"+lang+"'");
  for(const page of ['posts','life','account','profile','dictionary','materials','exam','games','conversation']){
   await run("go('"+page+"')");
   assert.doesNotMatch(root.innerHTML,/\[object Object\]|>undefined</);
   if(page==='posts')assert.equal(root.innerHTML.match(/instagram.com\/czechly.cz\/p\//g)?.length,3);
   if(page==='dictionary')assert.match(root.innerHTML,/CC BY-SA/)
  }
 }
 for(const mode of ['A2','B1','B2','ear','gap']){
  await run("go('"+(mode.length===2?'exam':'games')+"')");
  run("extra51.action('zRound','"+mode+"')");
  for(let i=0;i<(mode.length===2?10:5);i++){
   assert.equal(root.innerHTML.match(/data-act="zPick:/g)?.length,3);
   run("extra51.action('zPick','0');extra51.action('zNext')");
  }
  assert.doesNotMatch(root.innerHTML,/zPick:/)
 }
});
test('XP merges across devices, resolves retries, transfers legacy data and isolates accounts',async()=>{
 const {run,env}=boot(true);
 run("sync51.mark('s/work1/0',true);sync51.mark('s/work1/0',true);sync51.mark('e/lesson0/0',false)");
 assert.equal(run('sync51.data().xp'),10);
 const guest=run("sync51.data()");
 assert.equal(guest.miss.length,1);
 run("me={id:'a',ageConfirmed:true};online=true;screen='dictionary'");
 assert.equal(run("sync51.data().xp"),0);
 run("sync51.mark('s/work1/0',true);sync51.mark('s/work1/1',true);sync51.mark('e/lesson0/0',true)");
 let state=guest,count=0;
 env.CzechlyCloud.api=async(path,method,p)=>{
  assert.equal(p.expectedUser,'a');
  if(method==='GET')return {state,revision:'rev'+count};
  if(++count===1)return {conflict:true};
  state=p.state;return {conflict:false}
 };
 assert.equal(await run('sync51.sync()'),true);
 assert.equal(count,2);assert.equal(state.xp,30);assert.equal(state.miss.length,0);
 assert.equal(run("sync51.merge({xp:100,days:[day33(Date.now())],known:['s/work1/0']},sync51.data()).xp"),120);
 env.CzechlyCloud.api=async()=>{run("me={id:'b',ageConfirmed:true}");return {state,revision:'rev'}};
 assert.equal(await run('sync51.sync()'),false);
 assert.equal(run('sync51.data().xp'),0);
 assert.equal(run("me=null;sync51.data().xp"),10);
 for(const [k,l] of [['beginner','A'],['advanced','B'],['profi','C']]){
  assert.match(run("write(deviceKey33('plan40'),{track:'"+k+"',goal:1});lab50.dailyBox()"),new RegExp('· '+l+'[12]'))
 }
});
test('Exact millisecond ties merge deterministically across devices',()=>{
 const {run}=boot();
 run("globalThis.tieA={v:51,best:{'s/work1/0':-1700000000000}};globalThis.tieB={v:51,best:{'s/work1/0':1700000000000}}");
 assert.equal(run('sync51.merge(tieA,tieB).miss.length'),0);
 assert.equal(run('sync51.merge(tieB,tieA).miss.length'),0);
});
test('60 deep links resolve and all 180 model answers reach the result screen',async()=>{
 const {env,run,root}=boot();
 const all=[...env.Scenes50,...env.Scenes51];
 assert.equal(new Set(all.map(s=>s[0])).size,60);
 for(const [id,,,lines] of all){
  await run("go('conversation/"+id+"')");
  assert.equal(run('lab50.linked()'),id);
  for(const [q,a] of lines){
   assert.ok(root.innerHTML.includes(q),id+' / '+q);
   if(a.trim().includes(' '))assert.match(root.innerHTML,/class="build60"/);
   run("lab50.check("+JSON.stringify(a)+")");
   assert.match(root.innerHTML,/result50 right50/);
   await run("act('xNext')");
  }
  assert.match(root.innerHTML,/end50/);
 }
 assert.equal(run('lab50.data().scenes.length'),60);
 assert.match(run('six.plan()'),/3 \/ 3/);
 await run("go('conversation/train');lab50.action('xClose')");
 assert.equal(run('lab50.active()'),false);
 await run("go('conversation/<img>')");
 assert.doesNotMatch(root.innerHTML,/conversation\/<img>/);
 assert.equal(run('lab50.active()'),false);
});
test('video entries, guidance and authenticated links are available in all interface languages',async()=>{
 const {run,root}=boot();
 for(const lang of ['ru','uk','cs','en']){
  run("lang='"+lang+"'");
  for(const page of ['home','profile','posts','ai','conversation/train','conversation/interview','conversation/cafe']){
   await run("go('"+page+"')");
   assert.doesNotMatch(root.innerHTML,/\[object Object\]|>undefined</);
   if(page==='home')assert.equal(root.innerHTML.match(/class="watch60"/g).length,3);
   if(page==='posts')assert.equal(root.innerHTML.match(/<video controls playsinline preload="none"/g).length,3);
   if(page==='ai')assert.equal(root.innerHTML.match(/jExplain:/g).length,3);
   if(page.startsWith('conversation/')){
    assert.ok(root.innerHTML.includes('reels60/'+page.slice(13)+'.mp4'));
    assert.equal(run("six.direct('"+page.slice(13)+"')"),'https://czechly-sigma.vercel.app/?lang='+lang+'#'+page);
   }
  }
 }
 assert.equal(run('six.admin().match(/<option /g).length'),60);
 assert.equal(run("six.shortcode('https://www.instagram.com/reel/CZ_12-x/?igsh=abc')"),'CZ_12-x');
 for(const url of ['https://instagram.com.evil.invalid/reel/CZ_12-x/','javascript:alert(1)','https://example.org','https://instagram.com/reel/../x','https://www.instagram.com/reel/a?igsh=aaa'])assert.equal(run('six.shortcode('+JSON.stringify(url)+')'),'');
 for(const f of ['journey60.css','journey60.js',...fs.readdirSync('reels60').map(f=>'reels60/'+f)]){
  assert.ok(fs.readFileSync(f).equals(fs.readFileSync(dir+f)),f);
  if(!f.endsWith('.mp4'))assert.ok(read('sw.js').includes(f))
 }
});
test('the guide follows the selected level, prioritizes a missed turn, and separates accounts',async()=>{
 const {run,root}=boot();
 run("write(deviceKey33('plan40'),{track:'profi',goal:1})");
 assert.match(run('six.plan()'),/conversation\/[a-z0-9]+/);
 const id=run("six.plan().match(/conversation\\/([a-z0-9]+)/)[1]");
 assert.equal(run("[...Scenes50,...Scenes51].find(s=>s[0]==='"+id+"')[1][0]"),'C');
 await run("go('conversation/train')");
 run("lab50.check('Chyba')");
 assert.match(run('six.plan()'),/conversation\/train/);
 run("me={id:'different'};paintStartup40()");
 assert.equal(run('lab50.linked()'),'train');
 assert.doesNotMatch(root.innerHTML,/Chyba|result50/);
 assert.equal(run('lab50.data().miss.length'),0);
 assert.equal(run('lab50.correction("zaměstnání")'),null);
});
test('admin QR export covers every exercise and language with a quiet zone',()=>{
 const {env,run}=boot();
 for(const lang of ['ru','uk','cs','en']){
  const matrices=JSON.parse(read('reels60/qr-'+lang+'.json'));
  assert.equal(Object.keys(matrices).length,60);
  for(const [id] of [...env.Scenes50,...env.Scenes51]){
   let rects=[];
   env.sheet={getContext:()=>({fillRect:(...args)=>rects.push(args)})};
   env.qr=matrices[id];run('six.drawQR(qr,sheet)');
   assert.equal(env.sheet.width,env.sheet.height);
   assert.ok(rects.length>200);
   assert.ok(rects.slice(1).every(([x,y,w,h])=>x>=96&&y>=96&&x+w<=env.sheet.width-96&&y+h<=env.sheet.height-96));
  }
 }
});

test('6.2: 150 context checks in four languages preserve graded answers and publication rules',()=>{
 const {env,run}=boot();
 env.ext=['beginner','advanced','profi'].flatMap(k=>JSON.parse(read('lessons32-'+k+'.json')));
 assert.equal(run('contrasts62.size'),60);
 assert.equal(run('contexts62.length'),30);
 for(const l of [...env.data,...env.ext]){
  env.sample=l;
  const task=run('task62(sample)');
  assert.equal(task.length,8,l.id);
  assert.notEqual(task[2],task[3]);
  assert.ok(task.every(x=>typeof x==='string'&&x.trim().length),l.id);
  for(const lang of ['cs','ru','uk','en']){
   env.locale=lang;
   assert.ok(run('lang=locale;paper62(sample,true)').includes(task[4+run('transIndex()')]),l.id);
   assert.equal(run('(micro62(sample).match(/data-try62/g)||[]).length'),2);
  }
  assert.equal(run('JSON.stringify(refine62(sample).questions.map(x=>[x.options,x.answers]))'),JSON.stringify(l.questions.map(x=>[x.options,x.answers])));
  if(l.id.startsWith('v32-'))assert.equal(run('new Set(refine62(sample).questions.map(x=>x.prompt)).size'),10,l.id);
 }
 assert.equal(run("new Set(ext.flatMap(l=>refine62(l).questions.map(q=>q.prompt))).size"),900);
 assert.equal(run("ext.every(l=>refine62(l).questions.slice(0,5).every(q=>q.prompt.endsWith(')')))"),true);
 assert.equal(run('ext.every(l=>JSON.stringify(refine62(l))===JSON.stringify(refine62(refine62(l))))'),true);
 assert.equal(run("ext.every(l=>refine62(l).questions.slice(0,5).every((q,i)=>q.prompt.split(' (')[0].replace('___',q.answers[0])===refine62(l).examples[i][0]))"),true);
 assert.equal(run('refine62(ext[1]).examples[0][0]'),'Ty si můžeš vybrat zboží.');
 assert.equal(run('refine62(ext[1]).questions[0].prompt'),'Ty si ___ vybrat zboží. (moci)');
 assert.equal(run("lang='cs';lessons=data.filter(l=>due(l,Date.parse('2026-12-26T20:00:00Z')));resultRows62('practice',fresh62()).includes('v32-')"),false);
 assert.equal(run("lessons=data;resultRows62('practice',{...fresh62(),q:'Sloveso byt'}).includes('lesson:byt')"),true);
 assert.equal(run("sheetResults62('sloveso byt').includes('worksheet:byt')"),true);
 assert.equal(run("progress={byt:{score:10}};resultRows62('practice',{...fresh62(),filter:'done'}).includes('lesson:sentence')"),false);
});
test('6.2: admin roles, paging, drafts, editor and review stay separate',()=>{
 const {run}=boot(true);
 run("screen='admin';online=true;me={role:'student'};adminItems=data");
 assert.doesNotMatch(run("admin()"),/deskNav62|adminSearch32|studentSearch/);
 run("me={role:'editor'};deskTab62='students'");
 assert.doesNotMatch(run("admin()"),/studentSearch|data-tab62="students"/);
 assert.equal(run('deskRows62().match(/class="deskRow62 /g).length'),10);
 assert.match(run("admin()"),/data-act="edit:byt"/);
 assert.match(run("admin32.search='sloveso byt';deskRows62()"),/edit:byt/);
 assert.doesNotMatch(run("deskRows62()"),/edit:mit/);
 assert.match(run("deskTab62='review';admin()"),/export33/);
 assert.match(run("me={role:'admin',id:'test'};deskTab62='students';admin()"),/studentSearch/);
 assert.match(run("editing=data[1];admin()"),/data-move62/);
 assert.doesNotMatch(run("online=false;admin()"),/data-move62|studentSearch/);
});
test('6.3 course outlines, review queue and operations respect access boundaries',()=>{
 const {env,run}=boot(true);
 for(const locale of ['cs','ru','uk','en']){
  run('lang='+JSON.stringify(locale));
  for(const [t,a,b] of [['beginner','A1','A2'],['advanced','B1','B2'],['profi','C1','C2']]){
   const html=run('outline63('+JSON.stringify(t)+')');
   assert.ok(html.includes(a+' ·')&&html.includes(b+' ·'));assert.match(html,/CEFR/);
  }
 }
 run("lang='cs';progress={byt:{score:1,maxScore:10},mit:{score:10,maxScore:10}}");
 assert.match(run("reviewQueue63('beginner')"),/lesson:byt/);
 assert.doesNotMatch(run("reviewQueue63('beginner')"),/lesson:mit/);
 assert.equal(run("reviewQueue63('profi')"),'');
 run("online=true;me={role:'editor'};deskTab62='ops'");
 assert.doesNotMatch(run('adminDesk62()'),/data-tab62="ops"/);
 run("me={role:'admin'};deskTab62='ops'");
 assert.match(run('adminDesk62()'),/vercel\.com\/czechly1\/czechly\/analytics/);
});
