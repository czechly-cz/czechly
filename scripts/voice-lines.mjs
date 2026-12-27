// Public curriculum only. This script never reads accounts, answers or Supabase.
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const base='apps/web/public/';
const source=fs.readFileSync(base+'app.js','utf8');
const root={innerHTML:'',addEventListener(){}};
const ctx=vm.createContext({document:{querySelector:()=>root,documentElement:{}},window:{addEventListener(){}},location:{hostname:'localhost',search:'?lang=cs'},URLSearchParams,localStorage:{getItem(){return null},setItem(){}}});
const stop=source.lastIndexOf('\n(async()=>');
if(stop<0)throw Error('Missing app boot boundary');
vm.runInContext(source.slice(0,stop),ctx);
const lines=new Set(['Příští středu pojedu vlakem do Brna.']);
const extra=vm.runInContext('[...lex40.flatMap(x=>[x[0],x[6]]),...dictionaryWords30.map(x=>x[1]),...pronunciation40().map(x=>x[1]),...dialogues.flatMap(d=>[d.prompt,d.options[d.answer],d.reply])]',ctx);
for(const line of extra)lines.add(line);
vm.runInContext(fs.readFileSync(base+'scenes.js','utf8'),ctx);
for(const scene of [...ctx.Scenes50,...ctx.Scenes51])for(const [cue,response] of scene[3]){lines.add(cue);lines.add(response)}
for(const file of ['lessons.json','lessons32-beginner.json','lessons32-advanced.json','lessons32-profi.json']){
 for(const lesson of JSON.parse(fs.readFileSync(base+file,'utf8'))){
  if(!lesson.published)continue;
  for(const [text] of [...lesson.examples,...(lesson.vocabulary||[])])lines.add(text);
 }
}
vm.runInContext(fs.readFileSync(base+"en/course.js","utf8"),ctx);
for(const r of ctx.FirstCzech.letters)lines.add(r[1]);
for(const lesson of ctx.FirstCzech.lessons)for(const r of lesson.slice(3,6))lines.add(r[0]);
const index={};
for(const line of lines){
 if(typeof line!=='string'||!line.trim()||line.length>300)throw Error('Invalid public speech line');
 const text=line.normalize('NFC').trim();
 index[text]=createHash('sha256').update(text).digest('hex').slice(0,20);
}
if(new Set(Object.values(index)).size!==Object.keys(index).length)throw Error('Duplicate audio path');
const js="'use strict';\nglobalThis.CzechlyClips=Object.freeze("+JSON.stringify(index,null,1)+");\n";
if(process.argv.includes('--check')){
 if(fs.readFileSync(base+'clips-cs.js','utf8')!==js)throw Error('Rerun node scripts/voice-lines.mjs');
}else{
 for(const prefix of ['',base])fs.writeFileSync(prefix+'clips-cs.js',js);
}
console.log('Public Czech voice lines:',Object.keys(index).length);
