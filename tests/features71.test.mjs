import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync('app.js','utf8');
function boot(){
 const r={innerHTML:'',addEventListener(){}},storage=new Map();
 const ctx=vm.createContext({document:{querySelector:()=>r,documentElement:{}},window:{addEventListener(){}},location:{hostname:'czechly-sigma.vercel.app',search:'?lang=en'},URLSearchParams,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},CzechlyCloud:{trustedOrigin:true,registration:true,google:true},console});
 vm.runInContext(code.slice(0,code.lastIndexOf('\n(async()=>')),ctx);
 return s=>vm.runInContext(s,ctx);
}
test('guest gets 30 responses per Prague day, then a free account or next day',()=>{
 const run=boot();assert.equal(run('count71()'),0);run('online=true');
 for(let i=0;i<30;i++)assert.equal(run('takeGuest71()'),true);
 // no DOM available in this unit fixture: test state and paywall content
 assert.equal(run('count71()'),30);assert.match(run('screen="lesson";guestBar71()'),/Daily trial limit reached/);
 assert.equal(run('me={id:"test",ageConfirmed:true};guestEnabled71()'),false);
 assert.equal(run('takeGuest71()'),true);run('me=null;site71.guest_limit=0');
 assert.equal(run('guestEnabled71()'),false);
 run('write("guest71",{date:"2000-01-01",count:30})');assert.equal(run('count71()'),0);
});
test('site settings allow only project contacts and safe public links',()=>{
 const run=boot();
 assert.equal(run('sanitize71({instagram_url:"javascript:alert(1)",guest_limit:-1}).guest_limit'),30);
 assert.equal(run('sanitize71({instagram_url:"https://www.instagram.com/a/",guest_limit:10}).instagram_url'),'https://www.instagram.com/a/');
 assert.equal(run('sanitize71({instagram_url:""}).instagram_url'),'');
 assert.match(run('site71=sanitize71({contact_email:"hello@example.org"});publicContact71()'),/hello@example.org/);
});
test('login separates email and Google, settings and release routes are available',()=>{
 const run=boot();assert.match(run('cloudLogin()'),/Email and password/);assert.match(run('cloudLogin()'),/Sign in with Google/);
 assert.match(run('cloudLogin()'),/id="auth"/);assert.match(run('cloudLogin()'),/id="cloudGoogle"/);
 assert.match(run('online=true;me={role:"admin"};siteLoaded71=true;settings71()'),/guest_limit/);
 assert.match(run('adminDesk62()'),/adminNav71/);
 assert.match(run('releases71Page()'),/github.com\/czechly-cz\/czechly\/releases/);
});
test('dynamic settings update is authenticated and RLS gated; public release only on successful CI',()=>{
 const sql=fs.readFileSync('supabase/czechly-71.sql','utf8'),workflow=fs.readFileSync('.github/workflows/release-71.yml','utf8');
 assert.match(sql,/enable row level security/);assert.match(sql,/role='admin'/);assert.match(sql,/grant update\(contact_email/);assert.match(workflow,/conclusion == 'success'/);
 assert.match(workflow,/head_branch == 'main'/);assert.match(workflow,/branch.data.commit.sha!==run.head_sha/);
});
