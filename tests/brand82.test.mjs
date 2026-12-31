import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import guide from '../guide82.js';
import coach from '../api/coach.js';
const read=f=>fs.readFileSync(f,'utf8');
test('Distinct, consistent Czechly and EDU symbols and archived legacy image',()=>{
 for(const name of ['logo.webp','brand/czechly.webp','brand/czechly-edu.webp','brand/czechly-lockup.png','brand/czechly-edu-lockup.png','brand/logo-original.webp','icon-192.png','icon-512.png','apple-touch-icon.png']){
  assert.ok(fs.statSync(name).size>5000);assert.equal(fs.readFileSync(name).compare(fs.readFileSync('apps/web/public/'+name)),0,name);
 }
 assert.notEqual(fs.readFileSync('brand/czechly.webp').compare(fs.readFileSync('brand/czechly-edu.webp')),0);
 for(const name of ['edu/index.html','edu/reader.html',...fs.readdirSync('edu/a1-b1').filter(x=>x.endsWith('.html')).map(x=>'edu/a1-b1/'+x)])assert.match(read(name),/brand\/czechly-edu\.webp/,name);
 for(const name of ['index.html','app.html','en/index.html','guide82.js','brand82.css','edu/library.js','edu/edu.css','sw.js','app.js'])assert.equal(read(name),read('apps/web/public/'+name),name);
 assert.match(read('sw.js'),/8\.4\.0/);assert.match(read('sw.js'),/brand82\.css\?v=82/);assert.match(read('sw.js'),/guide82\.js\?v=83/);assert.doesNotMatch(read('sw.js'),/edu\/audio-player|edu\/a1-b1\/audio\/|edu\/reader\.html|api\/coach/);
});
test('Guide knows platform, is multilingual, and exposes only predefined public routes',()=>{
 const queries=[['Jak se přihlásit?','account'],['Kde najdu knihovnu?','books'],['Jak začít od nuly?','start'],['Как войти?','account'],['Де підручник?','books'],['How do I install the app?','offline'],['Where is the library?','books'],['Jak funguje výslovnost?','listening'],['GDPR','privacy'],['Как связаться с поддержкой?','support'],['Який рівень?','levels']];
 for(const [q,topic] of queries)assert.equal(guide.detect(q),topic,q);
 for(const lang of ['cs','ru','uk','en'])for(const id of guide.topics){const r=guide.reply(id,lang);assert.ok(r.text.length>50);assert.ok(r.links.length>1);assert.equal(r.source,'guide');assert.equal(r.id,null);assert.ok(r.links.every(x=>/^[a-z]+$/.test(x)))}
 assert.equal(guide.reply('__proto__','cs'),null);assert.equal(guide.reply('account','bad'),null);
 const res=(body,origin='https://czechly-sigma.vercel.app')=>{const r={setHeader(){},end(){return this},status(s){this.s=s;return this},json(obj){return obj}};return coach({method:'POST',headers:{origin,'content-type':'application/json'},body},r)};
 assert.equal(res({guide:'books',lang:'cs'}).answer.source,'guide');assert.match(res({guide:'books',lang:'uk'}).answer.text,/підручника/);assert.equal(res({guide:'nope',lang:'cs'}).s,400);assert.equal(res({guide:'books',lang:'cs',question:'private'}).s,400);assert.equal(res({guide:'books',lang:'cs'},'https://unknown.example').s,403);
});
test('Curriculum retrieval finds actual lessons, excludes drafts and scheduled lessons',()=>{
 const lessons=JSON.parse(read('lessons.json'));
 assert.equal(guide.findLessons('Stavba české věty',lessons)[0].id,'sentence');
 const items=[{id:'secret',published:false,title:'tajne unikátní'},{id:'future',published:true,publishAt:'2099-01-01',title:'tajne unikátní'},{id:'ok',published:true,title:'tajne unikátní'}];
 assert.deepEqual(guide.findLessons('tajne unikátní',items).map(x=>x.id),['ok']);
});
