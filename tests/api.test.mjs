import test from 'node:test';
import assert from 'node:assert/strict';
const url=process.env.TEST_API_URL??'http://localhost:4000';
async function req(path,method='GET',body,cookie){
 const r=await fetch(url+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});
 return {status:r.status,data:await r.json().catch(()=>null),cookie:r.headers.get('set-cookie')?.split(';')[0]};
}
test('roles, published content, scoring and admin CRUD',async()=>{
 const health=await req('/health');assert.equal(health.status,200);
 const list=await req('/lessons');assert.equal(list.status,200);assert.ok(list.data[0].titleEn);assert.ok(!('explanationEn' in list.data[0].questions[0]));assert.ok(list.data.length>=8);assert.ok(!('answers' in list.data[0].questions[0]));
 assert.equal((await req('/admin/lessons')).status,401);
 let student=await req('/auth/register','POST',{email:'student-'+Date.now()+'@example.test',password:'only-test-123',age15:true,uiLang:'en'});assert.equal(student.status,201);
 assert.equal((await req('/admin/lessons','GET',null,student.cookie)).status,403);
 const checked=await req('/lessons/byt/check','POST',{index:0,answer:'jsme'});assert.equal(checked.data.correct,true);assert.ok(checked.data.explanationEn);
 const completion=await req('/lessons/byt/complete','POST',{answers:['jsme','je','jsem','jsi','je','jste','jsou','jsem','jsme','jsou']},student.cookie);assert.equal(completion.status,201);assert.equal(completion.data.score,10);
 const progress=await req('/progress','GET',null,student.cookie);assert.equal(progress.data[0].score,10);
 const admin=await req('/auth/login','POST',{email:'test-admin@example.test',password:'CI-admin-password-only'});assert.equal(admin.status,200);
 const entries=await req('/admin/lessons','GET',null,admin.cookie);assert.equal(entries.status,200);
 const lesson={...entries.data[0],title:'CI draft',published:false};delete lesson.id;
 const created=await req('/admin/lessons','POST',lesson,admin.cookie);assert.equal(created.status,201);
 assert.ok(!(await req('/lessons')).data.some(x=>x.id===created.data.id));
 assert.equal((await req('/admin/lessons/'+created.data.id,'PUT',{...lesson,published:true},admin.cookie)).status,200);
 assert.ok((await req('/lessons')).data.some(x=>x.id===created.data.id));
 assert.equal((await req('/admin/lessons/'+created.data.id,'DELETE',null,admin.cookie)).status,200);
 assert.equal((await req('/admin/materials','POST',{title:'invalid',fileName:'x.txt',base64:Buffer.from('bad').toString('base64')},admin.cookie)).status,400);
 const pdf=Buffer.from('%PDF-1.4\n%%EOF\n');
 const uploaded=await req('/admin/materials','POST',{title:'Test PDF',fileName:'test.pdf',base64:pdf.toString('base64')},admin.cookie);assert.equal(uploaded.status,201);
 const file=await fetch(url+'/materials/'+uploaded.data.id+'/download');assert.equal(file.status,200);assert.equal(file.headers.get('content-type'),'application/pdf');assert.deepEqual(Buffer.from(await file.arrayBuffer()),pdf);
 assert.equal((await req('/admin/materials/'+uploaded.data.id,'DELETE',null,admin.cookie)).status,200);
 const helper=await req('/ai/ask','POST',{question:'Jak používat jsem?',lang:'cs'},student.cookie);assert.equal(helper.status,201);assert.equal(helper.data.mode,'curriculum');assert.match(helper.data.answer,/Já jsem/);
 assert.equal((await req('/auth/logout','POST',null,student.cookie)).status,200);
 assert.equal((await req('/me','GET',null,student.cookie)).status,401);
});
