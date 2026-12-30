import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto,createHash} from 'node:crypto';
const code=fs.readFileSync('cloud.js','utf8');
const bytes=Buffer.concat([Buffer.from('%PDF-1.7\n'),Buffer.alloc(270001,42)]);
const chunks=Array.from({length:Math.ceil(bytes.length/45000)},(_,part)=>({part,payload:bytes.subarray(part*45000,(part+1)*45000).toString('base64')}));
const b={id:'textbook',title:'Učebnice',version:'0.4',pages:278,visible:true,file_path:null,database_asset:'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',database_bytes:bytes.length,database_sha256:createHash('sha256').update(bytes).digest('hex')};
function boot({role='student',grant=false,loggedIn=true,ageConfirmed=true,malformed=false,origin='https://czechly-sigma.vercel.app',badHash=false}={}){
 const calls=[];
 const ctx=vm.createContext({URLSearchParams,URL,TextEncoder,Uint8Array,AbortController,setTimeout,clearTimeout,console,crypto:webcrypto,atob,location:{origin,hash:'',search:''},localStorage:{getItem:()=>loggedIn?JSON.stringify({access_token:'test-session',expires_at:99999999999}):null},fetch:async(url,options)=>{
  calls.push({url,options});const q=new URL(url).searchParams;
  let value=url.endsWith('/user')?{id:'00000000-0000-0000-0000-000000000001'}:url.includes('czechly_roles?')?[{role}]:url.includes('czechly_profiles?')?[{age_confirmed:ageConfirmed}]:url.includes('czechly_edu_books?')?[badHash?{...b,database_sha256:'a'.repeat(64)}:b]:url.includes('czechly_edu_grants?')?(grant?[{book_id:'textbook'}]:[]):url.includes('czechly_edu_pdf_chunks?')?chunks.slice(Number(q.get('part')?.slice(4)),Number(q.getAll('part')[1]?.slice(3))):[];
  if(malformed&&url.includes('czechly_edu_pdf_chunks?'))value=value.slice(0,-1);
  return {ok:true,status:200,text:async()=>JSON.stringify(value)};
 }});
 vm.runInContext(code,ctx);return {c:ctx.CzechlyCloud,calls};
}
test('real private database PDF path fetches every segment in order and checks SHA-256',async()=>{
 for(const config of [{role:'admin'},{grant:true},{role:'admin',origin:'https://czechly-edu.vercel.app'}]){
  const {c,calls}=boot(config);const r=await c.api('edu/open','POST',{book_id:'textbook'});
  assert.equal(Buffer.from(r.bytes).compare(bytes),0);
  assert.equal(calls.filter(x=>x.url.includes('czechly_edu_pdf_chunks?')).length,2);
  assert.ok(calls.filter(x=>x.url.includes('czechly_edu_pdf_chunks?')).every(x=>x.options.cache==='no-store'&&x.options.headers.Authorization==='Bearer test-session'));
 }
});
test('anonymous, unauthorized, malformed chunks and mismatched hashes fail closed',async()=>{
 for(const config of [{loggedIn:false},{grant:false},{grant:true,ageConfirmed:false},{role:'admin',malformed:true},{role:'admin',badHash:true}]){
  const {c,calls}=boot(config);await assert.rejects(c.api('edu/open','POST',{book_id:'textbook'}));
  if(!config.malformed&&!config.badHash)assert.ok(!calls.some(x=>x.url.includes('pdf_chunks?')));
 }
});
test('new alias is narrowly allowlisted, root redirect is conditional, page and reader are independent',()=>{
 assert.equal(boot({origin:'https://czechly-edu.vercel.app'}).c.trustedOrigin,true);
 assert.equal(boot({origin:'https://other.vercel.app'}).c.trustedOrigin,false);
 const config=JSON.parse(fs.readFileSync('vercel.json','utf8'));
 assert.deepEqual(config.redirects[0].has,[{type:'host',value:'czechly-edu.vercel.app'}]);
 const html=fs.readFileSync('edu/index.html','utf8');assert.match(html,/edu-library/);assert.doesNotMatch(html,/http-equiv="refresh"/);
 const schema=fs.readFileSync('supabase/czechly-edu-75.sql','utf8');assert.match(schema,/enable row level security/);assert.match(schema,/grant select on public.czechly_edu_pdf_chunks to authenticated/);assert.match(schema,/g.user_id=\(select auth.uid\(\)\)/);assert.doesNotMatch(schema,/insert into public.czechly_edu_pdf_chunks/i);
 for(const p of ['cloud.js','edu/index.html','edu/landing.js','edu/library.js','edu/edu.css','edu/reader.js','edu/reader.html'])assert.equal(fs.readFileSync(p).compare(fs.readFileSync('apps/web/public/'+p)),0,p);
});
