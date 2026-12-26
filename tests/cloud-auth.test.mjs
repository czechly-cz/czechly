import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const code=fs.readFileSync('apps/web/public/cloud.js','utf8');
function boot(settings={disable_signup:false,external:{email:true,google:false}}){
 const calls=[],store=new Map();
 const ctx={URLSearchParams,encodeURIComponent,Date,JSON,console,location:{hash:'',search:'',pathname:'/czechly/'},history:{replaceState(){}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},fetch:async(url,options)=>{
  calls.push({url,options});
  let value=url.endsWith('/settings')?settings:url.includes('/lessons?')?[]:url.includes('grant_type=password')||url.includes('username-login')?{access_token:'test',refresh_token:'refresh',expires_in:3600}:url.endsWith('/user')?{id:'00000000-0000-0000-0000-000000000001'}:url.includes('/roles?')||url.includes('/profiles?')?[]:{user:{id:'test'}};
  return {ok:true,status:200,json:async()=>value};
 }};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 return {c:ctx.CzechlyCloud,calls,store};
}
test('provider discovery, registration requires age confirmation and waits for email',async()=>{
 const {c,calls}=boot();await c.api('health');assert.equal(c.registration,true);assert.equal(c.google,false);assert.equal(c.sms,false);
 await assert.rejects(c.api('auth/register','POST',{email:'test@example.invalid',password:'example-password',age15:false}));
 const r=await c.api('auth/register','POST',{email:'test@example.invalid',password:'example-password',age15:true});assert.equal(r.pending,true);
 assert.match(calls.at(-1).url,/signup\?redirect_to=/);
});
test('username login uses private edge function; email uses Supabase Auth',async()=>{
 const {c,calls}=boot();await c.api('health');await c.api('auth/login','POST',{email:'testuser',password:'example-password'});
 assert.ok(calls.some(x=>x.url.endsWith('/functions/v1/czechly-username-login')));
 await c.api('auth/login','POST',{email:'test@example.invalid',password:'example-password'});
 assert.ok(calls.some(x=>x.url.includes('grant_type=password')));
});
test('disabled provider refuses signups and SMS',async()=>{
 const {c}=boot({disable_signup:true,external:{email:true,google:false,phone:true}});await c.api('health');
 await assert.rejects(c.api('auth/register','POST',{email:'test@example.invalid',password:'example-password',age15:true}));
 await assert.rejects(c.api('auth/sms','POST',{phone:'+420123456789',age15:true}));
});
