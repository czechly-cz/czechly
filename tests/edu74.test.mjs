import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash, webcrypto } from 'node:crypto';
const code=fs.readFileSync('cloud.js','utf8');
const book={id:'textbook',title:'Učebnice',version:'0.4',pages:278,visible:true,file_path:'textbook/12345678-1234-1234-1234-123456789abc.pdf'};
const audioFixture=Buffer.from([0x49,0x44,0x33,0x04,0x00,0x00,0x43,0x7a]);
const audioRow={track:1,transcript:'Testovací přepis chráněné nahrávky.',audio_b64:audioFixture.toString('base64'),byte_count:audioFixture.length,sha256:createHash('sha256').update(audioFixture).digest('hex')};
function boot({role='student',grant=false,ageConfirmed=true,loggedIn=true}={}){
 const calls=[];
 const ctx=vm.createContext({URLSearchParams,URL,TextEncoder,Uint8Array,AbortController,setTimeout,clearTimeout,atob,crypto:webcrypto,console,location:{origin:'https://czechly-sigma.vercel.app',hash:'',search:''},localStorage:{getItem:()=>loggedIn?JSON.stringify({access_token:'test-session',expires_at:99999999999}):null},fetch:async(url,options)=>{
  calls.push({url,options});
  let value=url.endsWith('/user')?{id:'00000000-0000-0000-0000-000000000001'}:url.includes('czechly_roles?')?[{role}]:url.includes('czechly_profiles?')?[{age_confirmed:ageConfirmed}]:url.includes('czechly_edu_books?')?[book]:url.includes('czechly_edu_grants?')?(grant?[{book_id:'textbook'}]:[]):url.includes('czechly_edu_audio?')?[audioRow]:[];
  return {ok:true,status:200,text:async()=>JSON.stringify(value),arrayBuffer:async()=>new Uint8Array([37,80,68,70,45,49]).buffer};
 }});
 vm.runInContext(code,ctx);return {c:ctx.CzechlyCloud,calls};
}
test('Public catalogue does not request protected files; guest, ungranted, and unconfirmed readers denied',async()=>{
 for(const config of [{loggedIn:false},{grant:false},{grant:true,ageConfirmed:false}]){
  const {c,calls}=boot(config);await c.api('edu/books');await assert.rejects(c.api('edu/open','POST',{book_id:'textbook'}));assert.ok(!calls.some(x=>x.url.includes('/storage/')));
 }
});
test('Granted reader and administrator use token-authenticated private storage, not public paths or signed links',async()=>{
 for(const config of [{grant:true},{role:'admin',grant:false}]){
  const {c,calls}=boot(config);const r=await c.api('edu/open','POST',{book_id:'textbook'});assert.equal(r.bytes.length,6);
  const a=calls.at(-1);assert.match(a.url,/\/storage\/v1\/object\/authenticated\/czechly-edu-private\/textbook\//);assert.equal(a.options.cache,'no-store');assert.equal(a.options.headers.Authorization,'Bearer test-session');
 }
});
test('A non-admin cannot grant rights or change the catalogue; wrong-user requests fail',async()=>{
 const {c,calls}=boot({grant:true});
 await assert.rejects(c.api('edu/admin/grants','POST',{book_id:'textbook',user_id:'00000000-0000-0000-0000-000000000001'}));
 await assert.rejects(c.api('edu/admin/edit','PATCH',{book_id:'textbook',title:'test'}));
 await assert.rejects(c.api('edu/open','POST',{book_id:'textbook',expectedUser:'other'}));
 assert.ok(!calls.some(x=>x.options.method==='PATCH'||x.options.method==='POST'));
});
test('Database, cache and public hosting copies are isolated',()=>{
 const sql=fs.readFileSync('supabase/czechly-edu-74.sql','utf8');
 assert.equal((sql.match(/enable row level security/g)||[]).length,3);
 assert.match(sql,/czechly-edu-private','czechly-edu-private',false/);
 assert.match(sql,/edu_storage_read[\s\S]+g.user_id=\(select auth.uid\(\)\)/);
 assert.match(sql,/edu_reading_select[^\n]+user_id=\(select auth.uid\(\)\)/);
 assert.doesNotMatch(fs.readFileSync('sw.js','utf8'),/edu\/reader\.html|czechly-edu-private|edu\/vendor/);
 for(const p of ['edu/library.js','edu/reader.js','edu/reader.html','edu/edu.css','edu/index.html','edu/vendor/pdf.min.mjs','edu/vendor/pdf.worker.min.mjs','edu/vendor/LICENSE.pdfjs','edu/textbook-cover.webp','edu/workbook-cover.webp','edu/dictionary-cover.webp','edu/textbook-sample.webp','edu/workbook-sample.webp','edu/dictionary-sample.webp'])assert.equal(fs.readFileSync(p).compare(fs.readFileSync('apps/web/public/'+p)),0,p);
 assert.deepEqual(fs.readdirSync('edu').filter(x=>x.endsWith('.pdf')).sort(),['dictionary-b2-c2-preview.pdf','textbook-b2-c2-preview.pdf','workbook-b2-c2-preview.pdf']);
 const ctx=vm.createContext({});vm.runInContext(fs.readFileSync('edu/library.js','utf8'),ctx);for(const l of ['cs','ru','uk','en'])for(let i=0;i<59;i++)assert.equal(typeof ctx.CzechlyEDU.t(l,i),'string');
});

test('Editorial audio is served only to admins or age-confirmed users with a textbook/workbook grant and is integrity-checked',async()=>{
 for(const config of [{loggedIn:false},{grant:false},{grant:true,ageConfirmed:false}]){
  const {c,calls}=boot(config);
  await assert.rejects(c.api('edu/audio','GET',{track:1}));
  assert.ok(!calls.some(x=>x.url.includes('czechly_edu_audio?')));
 }
 for(const config of [{grant:true},{role:'admin',grant:false,ageConfirmed:false}]){
  const {c,calls}=boot(config);
  const result=await c.api('edu/audio','GET',{track:1});
  assert.equal(result.track,1);
  assert.equal(result.transcript,'Testovací přepis chráněné nahrávky.');
  assert.deepEqual(Array.from(result.bytes),Array.from(audioFixture));
  const audioCall=calls.find(x=>x.url.includes('czechly_edu_audio?'));
  assert.ok(audioCall);
  assert.equal(audioCall.options.headers.Authorization,'Bearer test-session');
 }
 const {c}=boot({grant:true});
 await assert.rejects(c.api('edu/audio','GET',{track:31}));
});
test('Editorial listening pages no longer embed or link public MP3 files and remain mirrored',()=>{
 for(let n=1;n<=30;n++){
  const id=String(n).padStart(2,'0');
  const root=fs.readFileSync('edu/a1-b1/'+id+'.html','utf8');
  const web=fs.readFileSync('apps/web/public/edu/a1-b1/'+id+'.html','utf8');
  assert.equal(root,web,id);
  assert.match(root,new RegExp('data-track="'+n+'"'));
  assert.match(root,/audio-player\.js/);
  assert.match(root,/data-edu-transcript/);
  assert.doesNotMatch(root,/<details><summary>Přepis \/ Расшифровка<\/summary><p>[^<]{20,}/);
  assert.doesNotMatch(root,/(?:src|href)="audio\/\d{2}\.mp3"/);
 }
 for(const p of ['edu/a1-b1/index.html','apps/web/public/edu/a1-b1/index.html']){
  const html=fs.readFileSync(p,'utf8');
  assert.doesNotMatch(html,/volně přístupné, bez účtu/);
 }
});



test('EDU administration offers live reader search by username or account ID',()=>{
 const source=fs.readFileSync('edu/library.js','utf8');
 assert.match(source,/data-edu-user-search/);
 assert.match(source,/data-edu-user-row/);
 assert.match(source,/data-edu-user-empty/);
 assert.match(source,/readerQuery=ev\.target\.value/);
 assert.match(source,/row\.dataset\.search\.includes\(readerQuery\)/);
 assert.match(source,/const applyReaderFilter=\(\)=>/);
 assert.match(source,/applyReaderFilter\(\);/);
 const styles=fs.readFileSync('apps/web/public/edu/edu.css','utf8');
 assert.match(styles, /\.edu-reader-search\{display:grid/);
 assert.match(styles, /\.edu-user-empty/);
});
