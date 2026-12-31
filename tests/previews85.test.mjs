import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync('edu/library.js','utf8'),ctx);
test('Each original edition has exactly seven real pages, with public files mirrored on both hosts',()=>{
 const files=fs.readdirSync('edu/previews').sort(),expected=[];
 for(const [book,pages] of Object.entries(ctx.CzechlyEDU.preview85)){
  assert.equal(pages.length,7);
  assert.deepEqual([...new Set(pages.map(r=>r[1]))],['A1','A2','B1']);
  assert.equal(new Set(pages.map(r=>r[0])).size,7);
  for(const [page] of pages){
   assert.ok(Number.isInteger(page)&&page>=1&&page<=ctx.CzechlyEDU.books.find(b=>b.id===book).pages);
   const name=book+'-'+String(page).padStart(3,'0')+'.webp';expected.push(name);
   const file=fs.readFileSync('edu/previews/'+name);
   assert.equal(file.subarray(8,12).toString(),'WEBP');
   assert.ok(file.length>5000&&file.length<300000);
   assert.equal(file.compare(fs.readFileSync('apps/web/public/edu/previews/'+name)),0);
  }
 }
 assert.deepEqual(files,expected.sort());
});
test('Versioned public preview UI stays separate from the protected reader',()=>{
 const source=fs.readFileSync('edu/library.js','utf8');
 assert.match(source,/const src=base\+'previews\/'/);
 assert.match(source,/data-preview-prev/);assert.match(source,/ArrowRight/);
 for(const p of ['app.html','index.html','edu/index.html','edu/reader.html','edu/library.js','edu/edu.css','sw.js'])assert.equal(fs.readFileSync(p,'utf8'),fs.readFileSync('apps/web/public/'+p,'utf8'),p);
 const sw=fs.readFileSync('sw.js','utf8');
 assert.match(sw,/8\.5\.0/);assert.doesNotMatch(sw,/edu\/reader\.html|edu\/a1-b1\/audio\/|edu\/audio-player|edu\/previews/);
});
