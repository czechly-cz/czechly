import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const base='apps/web/public/';
const source=fs.readFileSync(base+'app.js','utf8');
const clips=fs.readFileSync(base+'clips-cs.js','utf8');
const data=['lessons.json','lessons32-beginner.json','lessons32-advanced.json','lessons32-profi.json'].flatMap(f=>JSON.parse(fs.readFileSync(base+f,'utf8')));
function runtime(){
 const root={innerHTML:'',addEventListener(){}},memory=new Map(),plays=[];
 class Audio{
  play(){plays.push(this);this.onplaying();return Promise.resolve()}
  pause(){this.paused=true}
  removeAttribute(){}
  load(){}
 }
 const env=vm.createContext({document:{querySelector:s=>s==='#app'?root:null,documentElement:{},querySelectorAll:()=>[]},window:{addEventListener(){},scrollTo(){}},location:{hostname:'localhost',search:'?lang=cs'},URLSearchParams,localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},Audio,data,console});
 const run=s=>vm.runInContext(s,env);
 run(clips);
 run(source.slice(0,source.lastIndexOf('\n(async()=>')));
 run('lessons=data;original=data');
 return {run,plays,memory};
}
test('Both Czech tracks cover lesson examples, dialogue replies, pronunciation and dictionary',()=>{
 const {run}=runtime();
 assert.ok(run('Object.keys(CzechlyClips).length')>=967);
 assert.ok(run('data.every(l=>[...l.examples,...(l.vocabulary||[])].every(([x])=>clip41(x)))'));
 assert.ok(run('pronunciation40().every(x=>clip41(x[1]))&&lex40.every(x=>clip41(x[0])&&clip41(x[6]))'));
 assert.ok(run('dialogues.every(d=>[d.prompt,d.options[d.answer],d.reply].every(t=>clip41(t)))'));
 assert.equal(run('clip41("__proto__")'),'');
 assert.equal(run('clip41(demo41,"../../other")'),'');
 assert.equal(run('speakButton("unrecorded")'),'');
 for(const lang of ['cs','uk','ru','en']){
  const page=run('lang="'+lang+'";pronunciationPage40()');
  assert.match(page,/Jirka/);assert.match(page,/Kasandra/);
  assert.match(page,/CC BY 4\.0/);assert.match(page,/Ondřej Šimek/);
  assert.equal((page.match(/data-act="listenStart:/g)||[]).length,3);
 }
});
test('Selected voice and speed persist, switching stops the old clip, no speech engine needed',async()=>{
 const {run,plays,memory}=runtime();
 assert.equal(plays.length,0);
 await run('act("speak:"+encodeURIComponent(demo41))');
 assert.match(plays[0].src,/^\.\/audio\/cs\/kasandra\/[0-9a-f]{20}\.mp3$/);
 await run('act("rate41:0.75")');
 assert.equal(plays[0].playbackRate,.75);
 await run('act("voice41:jirka")');
 assert.equal(plays[0].paused,true);
 assert.equal(plays[1].src,plays[0].src.replace('kasandra','jirka'));
 assert.equal(plays[1].playbackRate,.75);
 assert.equal(memory.get('czechly:voice41'),'"jirka"');
 assert.equal(memory.get('czechly:rate41'),'0.75');
 await run('act("rate41:55");act("voice41:invalid")');
 assert.equal(plays.length,2);
 await run('go("home")');assert.equal(plays[1].paused,true);
});
test('All three listening quizzes have distinct recorded answers and the right score',async()=>{
 const {run,plays}=runtime();
 run('lessons=data.filter(l=>due(l,Date.parse("2026-12-27T09:00:00Z")))');
 for(const track of ['beginner','advanced','profi']){
  await run('act("listenStart:'+track+'")');
  assert.equal(run('listen32.rounds.length'),10);
  assert.equal(run('new Set(listen32.rounds.map(r=>r.x[0])).size'),10);
  assert.ok(run('listen32.rounds.every(r=>new Set(r.options).size===3&&r.options.includes(r.x[0])&&clip41(r.x[0]))'));
  for(let i=0;i<10;i++){
   await run('act("listenPlay")');
   assert.equal(plays.at(-1).src,run('clip41(listen32.rounds[listen32.index].x[0])'));
   await run('act("listenPick:"+listen32.rounds[listen32.index].options.indexOf(listen32.rounds[listen32.index].x[0]))');
   await run('act("listenNext")');
  }
  assert.equal(run('listen32.correct'),10);await run('act("listenReset")');
 }
});
test('PWA caches only complete public recordings and serves Safari byte ranges offline',async()=>{
 const store=new Map(),scope='https://example.test/czechly/',bytes=Uint8Array.from([1,2,3,4,5]);
 let requests=0;
 const env=vm.createContext({URL,Response,Request,console,
  registration:{scope},location:{origin:new URL(scope).origin},addEventListener(){},
  caches:{open:async()=>({match:async k=>store.get(k)?.clone(),put:async(k,v)=>store.set(k,v)})},
  fetch:async()=>{if(++requests>1)throw Error('offline');return new Response(bytes,{headers:{'Content-Type':'audio/mpeg'}})},
  importScripts(){vm.runInContext(clips,env)}
 });
 env.self=env;
 vm.runInContext(fs.readFileSync(base+'sw.js','utf8'),env);
 const url=scope+'audio/cs/jirka/'+Object.values(env.CzechlyClips)[0]+'.mp3';
 assert.equal(env.publicClip41(url),true);
 for(const bad of [url+'?code=x',url.replace('jirka','other'),url.replace('example.test','evil.test'),url.replace(/[a-f0-9]{20}\.mp3/,'aaaaaaaaaaaaaaaaaaaa.mp3'),scope+'api/auth'])assert.equal(env.publicClip41(bad),false);
 const fetchRange=r=>env.playClip41(new Request(url,r?{headers:{Range:'bytes='+r}}:{}));
 const first=await fetchRange('0-1');assert.equal(first.status,206);
 assert.equal(first.headers.get('Content-Range'),'bytes 0-1/5');
 assert.deepEqual([...new Uint8Array(await first.arrayBuffer())],[1,2]);
 assert.deepEqual([...new Uint8Array(await (await fetchRange('2-')).arrayBuffer())],[3,4,5]);
 assert.deepEqual([...new Uint8Array(await (await fetchRange('-2')).arrayBuffer())],[4,5]);
 assert.equal((await fetchRange('7-8')).status,416);
 assert.equal((await fetchRange()).status,200);
 assert.equal(requests,1);
});
test('only the three public video previews can be cached and replayed offline with ranges',async()=>{
 const scope='https://example.test/',cache=new Map(),env=vm.createContext({URL,Response,Request,console,
  registration:{scope},location:{origin:new URL(scope).origin},addEventListener(){},
  caches:{open:async()=>({match:async k=>cache.get(k)?.clone(),put:async(k,v)=>cache.set(k,v)})},
  fetch:async url=>new Response(fs.readFileSync(base+new URL(url).pathname),{headers:{'Content-Type':'video/mp4'}}),
  importScripts(){vm.runInContext(clips,env)}
 });
 env.self=env;vm.runInContext(fs.readFileSync(base+'sw.js','utf8'),env);
 assert.equal(vm.runInContext('video60.size',env),3);
 for(const id of ['train','cafe','interview']){
  const url=scope+'reels60/'+id+'.mp4';
  assert.equal(vm.runInContext('video60.has('+JSON.stringify(url)+')',env),true);
  const response=await env.playClip41(new Request(url));
  assert.equal(response.status,200);assert.ok(cache.has(url));
 }
 env.fetch=async()=>{throw Error('offline')};
 const r=await env.playClip41(new Request(scope+'reels60/train.mp4',{headers:{Range:'bytes=4-7'}}));
 assert.equal(r.status,206);assert.equal(r.headers.get('Content-Type'),'video/mp4');assert.equal(await r.text(),'ftyp');
});
