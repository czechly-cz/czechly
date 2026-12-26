import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const data=JSON.parse(fs.readFileSync('apps/web/public/lessons.json','utf8'));
const code=fs.readFileSync('apps/web/public/app.js','utf8');
test('all lessons and questions have English content',()=>{
 assert.equal(data.length,60);
 assert.equal(data.flatMap(l=>l.questions).length,600);
 for(const l of data){
  assert.ok(l.titleEn&&l.textEn,l.id);
  for(const x of l.examples) assert.ok(x[3],l.id);
  for(const q of l.questions) for(const key of ['promptEn','hintEn','explanationEn']) assert.ok(q[key],l.id+': '+key);
 }
});
test('English student UI renders lessons, hints, materials and game',()=>{
 const root={innerHTML:'',addEventListener(){}};
 const ctx=vm.createContext({document:{querySelector:()=>root,documentElement:{}},window:{addEventListener(){}},location:{hostname:'localhost',search:'?lang=en'},URLSearchParams,localStorage:{getItem(){return null},setItem(){}},data,console});
 vm.runInContext(code.slice(0,code.lastIndexOf('\n(async()=>')),ctx);
 const run=s=>vm.runInContext(s,ctx);
 assert.equal(run('lang'),'en');
 assert.match(run('lessons=data;home()'),/Speak Czech. Without fear./);
 run('shell(home())');
 assert.match(root.innerHTML,/English/);
 assert.match(run('catalog("beginner")'),/Sentence structure/);
 assert.match(run('current=lessons[0];lesson()'),/Today I work at home/);
 assert.match(run('checked={...current.questions[0],correct:true};question(current.questions[0])'),/Neutral word order/);
 assert.match(run('materialsPage()'),/czechly-beginner-en.pdf/);
 assert.match(run('materialsPage()'),/czechly-advanced-en.pdf/);
 assert.match(run('practicePdf()'),/czechly-practice24-en.pdf/);
 run('checked=null;gameAct("gameStart","beginner")');
 assert.equal(run('game.rounds.length'),10);
});
test('assistant uses curriculum, follow-ups, no unsupported fabricated answer, legal pages in four languages',()=>{
 const root={innerHTML:'',addEventListener(){}};
 const ctx=vm.createContext({document:{querySelector:()=>root,documentElement:{}},window:{addEventListener(){}},location:{hostname:'localhost',search:'?lang=en'},URLSearchParams,localStorage:{getItem(){return null},setItem(){}},data,console});
 vm.runInContext(code.slice(0,code.lastIndexOf('\n(async()=>')),ctx);
 const run=s=>vm.runInContext(s,ctx);
 run('lessons=data');
 assert.equal(run('tutorAnswer("How do I use jsem and jsi?").id'),'byt');
 assert.equal(run('tutorAnswer("Give more examples").id'),'byt');
 assert.equal(run('tutorAnswer("Explain the accusative").id'),'accusative');
 assert.equal(run('tutorAnswer("What is the weather tomorrow?").id'),null);
 assert.match(run('ai()'),/no generative AI/);
 for(const l of ['cs','ru','uk','en']){
  run('lang='+JSON.stringify(l));
  assert.match(run('legalPage("privacy")'),/czechly.cz@gmail.com/);
  assert.match(run('legalPage("terms")'),/czechly.cz@gmail.com/);
  assert.equal(run('legalDocs[lang].privacy[1].length'),9);
  assert.equal(run('legalDocs[lang].terms[1].length'),7);
 }
});
test('3.0 has balanced tracks and consistent publication, worksheets and dictionary',()=>{
 const root={innerHTML:'',addEventListener(){}};
 const ctx=vm.createContext({document:{querySelector:()=>root,documentElement:{}},window:{addEventListener(){}},location:{hostname:'localhost',search:'?lang=en'},URLSearchParams,localStorage:{getItem(){return null},setItem(){}},data,console});
 vm.runInContext(code.slice(0,code.lastIndexOf('\n(async()=>')),ctx);
 const run=s=>vm.runInContext(s,ctx);
 for(const t of ['beginner','advanced','profi'])assert.equal(data.filter(l=>l.track===t).length,20);
 assert.equal(data.filter(l=>l.publishAt).length,35);
 const future=data.find(l=>l.publishAt);
 assert.equal(run('due(data.find(l=>l.publishAt), Date.parse('+JSON.stringify(future.publishAt)+')-1)'),false);
 assert.equal(run('due(data.find(l=>l.publishAt), Date.parse('+JSON.stringify(future.publishAt)+'))'),true);
 assert.equal(run('parsePrague("2026-12-27T06:00")'),'2026-12-27T05:00:00.000Z');
 assert.equal(run('parsePrague("2027-07-01T06:00")'),'2027-07-01T04:00:00.000Z');
 run('lessons=data.filter(l=>due(l,Date.parse("2026-12-26T20:00:00Z")))');
 assert.equal(run('lessons.length'),25);
 assert.match(run('catalog("profi")'),/Formal and informal register/);
 assert.doesNotMatch(run('catalog("profi")'),/Concession and contrast/);
 assert.match(run('dictionaryResults("dům")'),/house/);
 assert.match(run('materialFolders()'),/czechly-v3-register.pdf/);
 assert.doesNotMatch(run('materialFolders()'),/v3-concession/);
 assert.match(run('current=lessons.find(l=>l.id==="v3-register");worksheetPage()'),/Answer key/);
 assert.match(run('editor(current)'),/datetime-local/);
});
