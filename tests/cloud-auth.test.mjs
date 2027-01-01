import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
const code=fs.readFileSync('apps/web/public/cloud.js','utf8');
function boot(settings={disable_signup:false,external:{email:true,google:false}},opts={}){
 const calls=[],store=new Map(),sessionStore=new Map(Object.entries(opts.session||{})),locations=[];
 const ctx={URLSearchParams,encodeURIComponent,Date,JSON,console,crypto:webcrypto,TextEncoder,Uint8Array,btoa,location:{origin:opts.origin??'https://czechly-cz.github.io',hash:'',search:opts.search||'',pathname:opts.pathname??'/czechly/',assign:v=>locations.push(v)},history:{replaceState:(_,__,v)=>locations.push(v)},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},sessionStorage:{getItem:k=>sessionStore.get(k),setItem:(k,v)=>sessionStore.set(k,v),removeItem:k=>sessionStore.delete(k)},fetch:async(url,options)=>{
  calls.push({url,options});
  let value=url.endsWith('/settings')?settings:url.includes('/czechly_lessons?')?[]:url.includes('grant_type=password')||url.includes('grant_type=pkce')||url.includes('username-login')?{access_token:'test',refresh_token:'refresh',expires_in:3600}:url.endsWith('/user')?{id:'00000000-0000-0000-0000-000000000001'}:url.includes('/czechly_roles?')?(opts.role?[{role:opts.role}]:[]):url.includes('/czechly_profiles?')?(opts.ageConfirmed?[{age_confirmed:true}]:[]):url.includes('/czechly_vocab?')?(opts.vocab||[]):{user:{id:'test'}};
  return {ok:true,status:options.method==='POST'&&url.includes('/rest/v1/czechly_profiles?')?201:200,json:async()=>value,text:async()=>options.method==='POST'&&url.includes('/rest/v1/czechly_profiles?')?'':JSON.stringify(value)};
 }};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 return {c:ctx.CzechlyCloud,calls,store,sessionStore,locations};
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

test('enabled Google uses PKCE and requires age confirmation',async()=>{
 const {c,sessionStore,locations}=boot({disable_signup:false,external:{email:true,google:true}});await c.api('health');
 assert.equal(c.google,true);await assert.rejects(c.api('auth/google','POST',{age15:false}));
 await c.api('auth/google','POST',{age15:true});
 const u=new URL(locations.at(-1)),v=sessionStore.get('czechly:pkce');
 assert.equal(u.searchParams.get('provider'),'google');assert.equal(u.searchParams.get('code_challenge_method'),'s256');
 assert.equal(u.searchParams.get('redirect_to'),'https://czechly-cz.github.io/czechly/');
 assert.equal(u.searchParams.get('code_challenge'),Buffer.from(await webcrypto.subtle.digest('SHA-256',new TextEncoder().encode(v))).toString('base64url'));
});
test('OAuth callback exchanges code only once and clears verifier',async()=>{
 const {c,calls,sessionStore,locations,store}=boot(undefined,{search:'?code=example',session:{'czechly:pkce':'example-verifier'}});
 await c.api('health');await c.api('health');
 const exchange=calls.filter(x=>x.url.includes('grant_type=pkce'));assert.equal(exchange.length,1);
 assert.deepEqual(JSON.parse(exchange[0].options.body),{auth_code:'example',code_verifier:'example-verifier'});
 assert.equal(sessionStore.has('czechly:pkce'),false);assert.equal(locations.at(-1),'/czechly/#profile');
 assert.equal(JSON.parse(store.get('czechly:cloud-session')).access_token,'test');
});
test('cancelled or expired Google callback returns to login without exchange',async()=>{
 for(const [search,expected] of [['?error=access_denied','callback_error'],['?code=expired','oauth_expired']]){
 const {c,calls,locations}=boot(undefined,{search});await c.api('health');assert.equal(c.callbackMessage,expected);
 assert.equal(locations.at(-1),'/czechly/#login');assert.equal(calls.some(x=>x.url.includes('grant_type=pkce')),false);
 }
});
test('empty PostgREST response does not break profile save',async()=>{
 const {c,calls}=boot();await c.api('auth/login','POST',{email:'test@example.invalid',password:'example-password'});
 await c.api('profile/setup','POST',{username:'test_user',age15:true});
 assert.ok(calls.some(x=>x.url.includes('/rest/v1/czechly_profiles?on_conflict=')&&x.options.method==='POST'));
});

test('student directory and progress endpoints deny ordinary students',async()=>{
 const {c}=boot();await c.api('auth/login','POST',{email:'test@example.invalid',password:'example-password'});
 await assert.rejects(c.api('admin/users','GET',{page:0,search:''}),/Forbidden/);
 await assert.rejects(c.api('admin/user-progress','GET',{id:'00000000-0000-0000-0000-000000000001'}),/Forbidden/);
});
test('admin search uses bounded pages and validated input',async()=>{
 const {c,calls}=boot(undefined,{role:'admin'});await c.api('auth/login','POST',{email:'test@example.invalid',password:'example-password'});
 await c.api('admin/users','GET',{page:1,search:'test'});assert.match(calls.at(-1).url,/limit=26&offset=25&username=ilike\.\*test\*/);
 await assert.rejects(c.api('admin/users','GET',{page:0,search:'a&role=admin'}),/Invalid search/);
 await c.api('admin/user-progress','GET',{id:'00000000-0000-0000-0000-000000000001'});
 assert.match(calls.at(-1).url,/czechly_progress\?select=lesson_id,score,max_score,updated_at&user_id=eq\./);
});

test('Vercel login, signup and recovery use the exact production callback on the same origin',async()=>{
 const settings={disable_signup:false,external:{email:true,google:true}};
 const {c,calls,locations}=boot(settings,{origin:'https://czechly-sigma.vercel.app',pathname:'/'});
 assert.equal(c.trustedOrigin,true);await c.api('health');
 await c.api('auth/google','POST',{age15:true});
 assert.equal(new URL(locations.at(-1)).searchParams.get('redirect_to'),'https://czechly-sigma.vercel.app/');
 await c.api('auth/register','POST',{email:'test@example.invalid',password:'example-password',age15:true});
 assert.equal(new URL(calls.at(-1).url).searchParams.get('redirect_to'),'https://czechly-sigma.vercel.app/');
 await c.api('auth/recover','POST',{email:'test@example.invalid'});
 assert.equal(new URL(calls.at(-1).url).searchParams.get('redirect_to'),'https://czechly-sigma.vercel.app/');
});
test('unrelated Vercel deployments and GitHub Pages origins cannot initiate cloud authentication',()=>{
 for(const origin of ['https://czechly-preview.vercel.app','https://other.github.io','http://localhost:8765','http://czechly-sigma.vercel.app']){
  const {c,calls}=boot(undefined,{origin});assert.equal(c.trustedOrigin,false);assert.equal(c.api,undefined);assert.equal(calls.length,0);
 }
});
test('Vercel PKCE callback stays at the root on the same origin',async()=>{
 const {c,locations}=boot(undefined,{origin:'https://czechly-sigma.vercel.app',pathname:'/',search:'?code=example',session:{'czechly:pkce':'example-verifier'}});
 await c.api('health');assert.equal(locations.at(-1),'/#profile');
});

test('vocabulary uses verified account, revision check, and never accepts a different account',async()=>{
 const id='00000000-0000-0000-0000-000000000001',revision='00000000-0000-0000-0000-000000000002';
 const {c,calls}=boot(undefined,{ageConfirmed:true,vocab:[{entries:{},revision}]});
 await assert.rejects(c.api('vocabulary','GET',{expectedUser:id}),/Account changed/);
 await c.api('auth/login','POST',{email:'test@example.invalid',password:'example-password'});
 await assert.rejects(c.api('vocabulary','GET',{expectedUser:'other'}),/Account changed/);
 assert.equal((await c.api('vocabulary','GET',{expectedUser:id})).revision,revision);
 await c.api('vocabulary','PUT',{expectedUser:id,entries:{test:{due:123,stage:1}},revision});
 const call=calls.at(-1);assert.equal(call.options.method,'PATCH');assert.match(call.url,/user_id=eq\./);assert.match(call.url,/revision=eq\./);
 await assert.rejects(c.api('vocabulary','PUT',{expectedUser:id,entries:{test:{due:123,stage:99}},revision}),/Invalid vocabulary entries/);
});
test('statistics require admin, visits require matching confirmed account',async()=>{
 const id='00000000-0000-0000-0000-000000000001';
 const {c,calls}=boot(undefined,{ageConfirmed:true});
 await c.api('auth/login','POST',{email:'test@example.invalid',password:'example-password'});
 await assert.rejects(c.api('admin/stats'),/Forbidden/);
 await assert.rejects(c.api('stats/visit','POST',{expectedUser:'other',action:'join'}),/Forbidden/);
 await assert.rejects(c.api('stats/visit','POST',{expectedUser:id,action:'other'}),/Forbidden/);
 await c.api('stats/visit','POST',{expectedUser:id,action:'leave'});
 assert.equal(calls.at(-1).options.body,'{"action":"leave"}');
 const admin=boot(undefined,{role:'admin'});
 await admin.c.api('auth/login','POST',{email:'test@example.invalid',password:'example-password'});
 await admin.c.api('admin/stats');
 assert.match(admin.calls.at(-1).url,/rpc\/czechly_admin_stats_50$/);
});
test('public feed requests visible rows only, staff can link and hide a reel',async()=>{
 const entry={scene:'train',code:'Demo_x7',visible:false};
 for(const role of ['student','editor','admin']){
  const {c,calls}=boot(undefined,{role});
  await c.api('reels60');assert.match(calls.at(-1).url,/visible=eq.true/);
  await assert.rejects(c.api('admin/reels60','POST',entry),/Forbidden/);
  await c.api('auth/login','POST',{email:'test@example.invalid',password:'example-password'});
  if(role==='student'){await assert.rejects(c.api('admin/reels60','POST',entry),/Forbidden/);continue}
  for(const code of ['../foo','https://bad.invalid','<image>','',undefined])await assert.rejects(c.api('admin/reels60','POST',{...entry,code}),/Invalid video/);
  for(const visible of [true,false]){
   await c.api('admin/reels60','POST',{...entry,visible,owner:'discard'});
   const last=calls.at(-1);
   assert.match(last.url,/czechly_reels_60\?on_conflict=scene$/);
   assert.deepEqual(JSON.parse(last.options.body),{...entry,visible});
   assert.match(last.options.headers.Prefer,/merge-duplicates/);
  }
 }
});

test('New production address allows password login but callback-dependent actions stay on the original verified address',async()=>{
 const {c,calls}=boot({disable_signup:false,external:{email:true,google:true}},{origin:'https://czechly-learn.vercel.app',pathname:'/'});
 assert.equal(c.trustedOrigin,true);await c.api('health');assert.equal(c.google,false);assert.equal(c.registration,false);
 await c.api('auth/login','POST',{email:'test@example.invalid',password:'example-password'});
 assert.ok(calls.some(x=>x.url.includes('grant_type=password')));
 await assert.rejects(c.api('auth/google','POST',{age15:true}));await assert.rejects(c.api('auth/recover','POST',{email:'test@example.invalid'}));
});
