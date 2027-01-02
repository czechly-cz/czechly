import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('edu/library.js','utf8'),ctx);
const {books,filterBooks83,filterResources83}=ctx.CzechlyEDU;
test('Catalogue search ignores Czech diacritics; filters and ordering never expose ungranted books in personal views',()=>{
 const list=[...books].map(b=>({...b}));
 assert.equal(filterBooks83(list,{query:'ucebnice'})[0].id,'textbook');
 assert.equal(filterBooks83(list,{lang:'ru',query:'тетрадь'})[0].id,'workbook');
 assert.equal(filterBooks83(list,{sort:'pages'})[0].id,'textbook');
 assert.equal(filterBooks83(list,{filter:'mine',allowed:b=>b.id==='dictionary'})[0].id,'dictionary');
 assert.equal(filterBooks83(list,{filter:'started',allowed:b=>b.id==='dictionary',reading:{textbook:{page:15}}}).length,0);
 assert.equal(filterBooks83(list,{filter:'started',allowed:b=>b.id==='dictionary',reading:{dictionary:{page:15}}})[0].id,'dictionary');
 list[0].visible=false;
 assert.equal(filterBooks83(list).length,5);
 assert.equal(filterBooks83(list,{admin:true}).length,6);
 assert.equal(filterBooks83([...list,{id:'arbitrary',published:true,visible:true}]).length,5);
});
test('Every public material has a real, matching PDF and language/level filters',()=>{
 const all=filterResources83();assert.equal(all.length,20);
 for(const r of all){const p='pdf/czechly-'+r.id+'.pdf';assert.ok(fs.existsSync(p),p);assert.equal(fs.readFileSync(p).subarray(0,5).toString(),'%PDF-');assert.equal(fs.readFileSync(p).compare(fs.readFileSync('apps/web/public/'+p)),0)}
 assert.equal(filterResources83({type:'grammar',level:'profi'})[0].id,'v3-register');
 const practice=filterResources83({type:'practice',lang:'en',level:'beginner'});assert.equal(practice.length,2);
 assert.ok(practice.every(r=>r.lang==='en'));
 assert.equal(filterResources83({type:'nope'}).length,0);
});
test('Public cache and both hosting trees stay synchronized; private reader content remains uncached',()=>{
 for(const p of ['edu/library.js','edu/edu.css','edu/reader.js','edu/reader.html','edu/landing.js','edu/index.html','guide82.js','app.html','index.html','sw.js'])assert.equal(fs.readFileSync(p).compare(fs.readFileSync('apps/web/public/'+p)),0,p);
 const sw=fs.readFileSync('sw.js','utf8');assert.match(sw,/8\.7\.0-design90/);assert.doesNotMatch(sw,/edu\/reader\.html|edu\/audio-player|edu\/a1-b1\/audio\/|api\/coach/);
});

test('Each extended preview has three free companion pages with tasks and answers',()=>{
 for(const b of books){
  const pages=ctx.CzechlyEDU.previewPages841(b.id);
  assert.equal(pages.length,3);
  assert.ok(pages.every(p=>p.length===6&&p.every(x=>typeof x==='string'&&x.length>0)));
  assert.deepEqual(Array.from(pages,p=>p[0].slice(0,2)),b.id.endsWith('-b2-c2')?['B2','C1','C2']:['A1','A2','B1']);
 }
 assert.equal(ctx.CzechlyEDU.previewPages841('unknown').length,0);
 assert.equal(ctx.CzechlyEDU.previewPages841('__proto__').length,0);
});

test('First edition metadata matches the six finished publications',()=>{
 assert.deepEqual(Array.from(books,b=>[b.id,b.version,b.pages]),[['textbook','1.0',282],['workbook','1.0',215],['dictionary','1.0',242],['textbook-b2-c2','1.0',95],['workbook-b2-c2','1.0',185],['dictionary-b2-c2','1.0',45]]);
 for(const id of ['textbook','workbook','dictionary'])for(const kind of ['cover','sample']){const p='edu/'+id+'-'+kind+'.webp';assert.equal(fs.readFileSync(p).compare(fs.readFileSync('apps/web/public/'+p)),0,p);}
});

test('B2–C2 search and separate reader grants',()=>{
 const advanced=Array.from(filterBooks83(books,{query:'C2'}),b=>b.id);
 assert.deepEqual(advanced,['textbook-b2-c2','workbook-b2-c2','dictionary-b2-c2']);
 assert.equal(filterBooks83(books,{filter:'mine',allowed:b=>b.id==='textbook'}).length,1);
 for(const id of advanced){for(const kind of ['cover.webp','sample.webp','preview.pdf']){const p='edu/'+id+'-'+kind;assert.equal(fs.readFileSync(p).compare(fs.readFileSync('apps/web/public/'+p)),0,p);}}
});

test('The three B2–C2 books have public interactive companions as well as PDF previews; no private files cached',()=>{
 const source=fs.readFileSync('edu/library.js','utf8');
 assert.match(source,/Interaktivní ukázka/);
 for(const id of ['textbook','workbook','dictionary']){
  const p=id+'-b2-c2';
  assert.equal(ctx.CzechlyEDU.previewPages841(p).length,3);
  assert.ok(fs.readFileSync('sw.js','utf8').includes('./edu/'+p+'-sample.webp'));
 }
 assert.doesNotMatch(fs.readFileSync('sw.js','utf8'),/edu\/reader\.html|edu\/audio-player|edu\/a1-b1\/audio\//);
});
