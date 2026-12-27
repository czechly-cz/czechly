import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const dir='apps/web/public/',read=f=>fs.readFileSync(dir+f,'utf8');
function boot(cloud=false){
 const root={addEventListener(){}},mem=new Map(),env=vm.createContext({
  location:{origin:'https://czechly-sigma.vercel.app',hostname:'localhost',search:'?lang=cs'},URLSearchParams,
  window:{addEventListener(){},scrollTo(){}},document:{documentElement:{},querySelector:s=>s==='#app'?root:null},
  localStorage:{getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)},CzechlyCloud:{trustedOrigin:cloud},
  data:JSON.parse(read('lessons.json')),console
 });
 const run=s=>vm.runInContext(s,env);
 for(const f of ['en/course.js','clips-cs.js','scenes.js','wordbank.js','sync51.js','extra51.js','coach.js','studio.js'])run(read(f));
 run(read('app.js').split('\n(async()=>')[0]);
 run("lessons=data;original=data;screen='conversation'");
 return {run,env,root}
}
test('English is a separate course, with 42 playable examples and 30 checks',()=>{
 const {env,run}=boot(),{letters,lessons}=env.FirstCzech;
 assert.equal(new Set(letters.map(x=>x[0])).size,42);
 assert.equal(lessons.length,10);
 for(const [,word] of letters)assert.ok(env.CzechlyClips[word],word);
 for(const l of lessons){
  for(const [text] of l.slice(3,6))assert.ok(env.CzechlyClips[text],text);
  assert.equal(l[6].length,3);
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
