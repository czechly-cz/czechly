import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const tracks=['beginner','advanced','profi'];
const old=JSON.parse(fs.readFileSync('apps/web/public/lessons.json','utf8'));
const newest=tracks.flatMap(k=>JSON.parse(fs.readFileSync('apps/web/public/lessons32-'+k+'.json','utf8')));
const data=[...old,...newest];
const code=fs.readFileSync('apps/web/public/app.js','utf8');
test('90 new lessons, 900 exercises, 150 distinct phrases, full four-language content',()=>{
 assert.equal(data.length,150);assert.equal(newest.length,90);assert.equal(new Set(data.map(l=>l.id)).size,150);
 assert.equal(new Set(newest.flatMap(l=>l.vocabulary.map(x=>x[0]))).size>=145,true);
 for(const l of newest){assert.equal(l.questions.length,10);assert.equal(l.examples.length,5);assert.equal(l.vocabulary.length,5);assert.ok(l.titleEn&&l.textCs&&l.textUk&&l.textRu&&l.textEn);for(const q of l.questions){assert.ok(q.explanationCs&&q.explanationUk&&q.explanationRu&&q.explanationEn);if(q.type==='choice')assert.ok(q.options.includes(q.answers[0]));}}
 for(const k of tracks){const track=data.filter(l=>l.track===k);assert.equal(track.length,50);const scheduled=track.filter(l=>l.publishAt).map(l=>l.publishAt);assert.equal(new Set(scheduled.map(x=>x.slice(0,10))).size,scheduled.length);assert.ok(scheduled.every(x=>x.includes('T06:00:00+01:00')))}
});
function runtime(){const root={innerHTML:'',addEventListener(){}};const ctx=vm.createContext({document:{querySelector:()=>root,documentElement:{}},window:{addEventListener(){}},location:{hostname:'localhost',search:'?lang=en'},URLSearchParams,localStorage:{getItem(){return null},setItem(){}},data,console});vm.runInContext(code.slice(0,code.lastIndexOf('\n(async()=>')),ctx);const run=s=>vm.runInContext(s,ctx);run('lessons=data;original=data');return {run,root}}
test('placement, listening, mobile navigation, calendar, dictionary and worksheet work',()=>{
 const {run,root}=runtime();assert.match(run('placementPage32()'),/18 short grammar questions/);
 assert.equal(run('placementResult32(placement32.map(q=>q[3])).last'),'C2');
 assert.equal(run('placementResult32([]).last'),'A1');run('listenStart32("beginner")');assert.equal(run('listen32.rounds.length'),10);assert.match(run('listeningPage32()'),/Play sentence/);
 assert.match(run('dictionaryResults("pracovat z domova")'),/work from home/);
 assert.match(run('current=data.find(l=>l.id==="v32-beginner-01");worksheetPage()'),/Answer key/);
 assert.match(run('morePage32()'),/Install Czechly/);
 run('online=true;me={role:"admin"};adminItems=data;admin32.track="profi";admin32.state="scheduled"');
 assert.ok(run('adminList32().every(l=>l.track==="profi"&&!due(l))'));
 assert.match(run('calendarPage32()'),/Publishing calendar/);
 assert.match(run('admin()'),/adminTrack32/);
});
test('new lesson data is hidden before release in public UI',()=>{const {run}=runtime();run('lessons=data.filter(l=>due(l,Date.parse("2026-12-26T20:00:00Z")))');assert.equal(run('lessons.length'),25);assert.doesNotMatch(run('dictionaryResults("pracovat z domova")'),/work from home/)});
