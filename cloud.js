'use strict';
// Publishable key is intentionally public. Authorization is enforced by Postgres RLS.
globalThis.CzechlyCloud=(()=>{
 const url='https://xpvwhxebkznkfanfzjpw.supabase.co', key="sb_publishable_kSW8B57BZSxaQZoIaXON2g_5vsHTZho";
 const registration=false, google=false, sms=false;
 let session=null;
 const storage='czechly:cloud-session';
 try{session=JSON.parse(localStorage.getItem(storage))}catch{}
 function persist(s){session=s;try{s?localStorage.setItem(storage,JSON.stringify(s)):localStorage.removeItem(storage)}catch{}}
 async function request(path,method='GET',body,extra={},auth=true){
  if(auth&&session?.refresh_token&&session.expires_at<Date.now()/1000+60&&path!='/auth/v1/token?grant_type=refresh_token'){
   try{let s=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:session.refresh_token},{},false);setSession(s)}catch{persist(null)}
  }
  const headers={apikey:key,'Content-Type':'application/json',...extra};
  if(auth&&session?.access_token)headers.Authorization='Bearer '+session.access_token;
  const r=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  if(!r.ok){let e=await r.json().catch(()=>({}));throw Error(e.msg||e.message||e.error_description||('HTTP '+r.status))}
  if(r.status===204)return null;return r.json();
 }
 function setSession(s){if(s?.access_token)persist({...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600)});}
 let onboarding=false;
 const callback=new URLSearchParams(location.hash.slice(1));
 if(callback.get('access_token')&&['invite','recovery','signup'].includes(callback.get('type'))){
  setSession({access_token:callback.get('access_token'),refresh_token:callback.get('refresh_token'),expires_in:Number(callback.get('expires_in')||3600)});
  onboarding=true;history.replaceState(null,'',location.pathname+location.search+'#login');
 }
 function rows(table,query=''){return request('/rest/v1/czechly_'+table+'?'+query)}
 async function user(){if(!session)return null;let u=await request('/auth/v1/user');let roles=await rows('roles','select=role&user_id=eq.'+u.id);let p=await rows('profiles','select=*&user_id=eq.'+u.id);return {id:u.id,role:roles[0]?.role||'student',username:p[0]?.username||'',ageConfirmed:!!p[0]}}
 async function api(path,method='GET',data){
  if(path==='health'){await rows('lessons','select=id&limit=1');return {ok:true,aiEnabled:false}}
  if(path==='me'){let u=await user();if(!u)throw Error('Not signed in');return u}
  if(path==='auth/password'){if(!session||!onboarding)throw Error('No invitation session');await request('/auth/v1/user','PUT',{password:data.password});onboarding=false;return user()}
  if(path==='auth/login'){let s=await request('/auth/v1/token?grant_type=password','POST',{email:data.email,password:data.password},{},false);setSession(s);return user()}
  if(path==='auth/register'){if(!registration)throw Error('Registration not yet open');if(!data.age15)throw Error('15+');let s=await request('/auth/v1/signup','POST',{email:data.email,password:data.password},{},false);setSession(s);return {pending:!s.access_token}}
  if(path==='auth/logout'){try{await request('/auth/v1/logout','POST')}finally{persist(null)}return {}}
  if(path==='lessons'||path==='admin/lessons'&&method==='GET'){let arr=await rows('lessons','select=id,payload,published&order=id');return arr.map(r=>({...r.payload,id:r.id,published:r.published})).filter(l=>path!=='lessons'||l.published)}
  if(path==='progress'){const u=await user();if(!u)return [];let arr=await rows('progress','select=*&user_id=eq.'+u.id);return arr.map(p=>({lessonId:p.lesson_id,score:p.score,maxScore:p.max_score,updatedAt:p.updated_at}))}
  if(path==='materials'){let arr=await rows('materials','select=*&order=created_at.desc');return arr.map(m=>({...m,href:url+'/storage/v1/object/public/czechly-pdf/'+encodeURIComponent(m.path)}))}
  if(path.startsWith('lessons/')&&(path.endsWith('/check')||path.endsWith('/complete'))){
   let id=path.split('/')[1];let a=await rows('lessons','select=payload&id=eq.'+encodeURIComponent(id)+'&published=eq.true');let l=a[0]?.payload;if(!l)throw Error('Lesson not found');
   const norm=x=>String(x).trim().replace(/[.!?]$/,'').replace(/\s+/g,' ').toLocaleLowerCase('cs');
   const check=(q,v)=>q.answers.some(a=>norm(a)===norm(v));
   if(path.endsWith('/check')){let q=l.questions[data.index];return {...q,correct:check(q,data.answer)}}
   let u=await user();if(!u?.ageConfirmed)throw Error('Complete profile first');let score=l.questions.filter((q,i)=>check(q,data.answers[i])).length;
   await request('/rest/v1/czechly_progress?on_conflict=user_id,lesson_id','POST',{user_id:u.id,lesson_id:id,score,max_score:l.questions.length,updated_at:new Date().toISOString()},{Prefer:'resolution=merge-duplicates'});return {score};
  }
  if(path==='profile/setup'){let u=await user();if(!u||!data.age15)throw Error('15+');await request('/rest/v1/czechly_profiles?on_conflict=user_id','POST',{user_id:u.id,username:data.username,age_confirmed:true},{Prefer:'resolution=merge-duplicates'});return user()}
  if(path==='admin/users'){return rows('profiles','select=username,created_at&order=created_at.desc')}
  if(path.startsWith('admin/lessons')){
   let id=path.split('/')[2]||crypto.randomUUID();
   if(method==='DELETE')return request('/rest/v1/czechly_lessons?id=eq.'+encodeURIComponent(id),'DELETE');
   let payload={...data,id};return request('/rest/v1/czechly_lessons?on_conflict=id','POST',{id,payload,published:!!data.published},{Prefer:'resolution=merge-duplicates'});
  }
  if(path==='admin/materials'&&method==='POST'){
   let u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   let bytes=Uint8Array.from(atob(data.base64),c=>c.charCodeAt(0));if(bytes.length>2097152||new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('Invalid PDF');
   let name=crypto.randomUUID()+'.pdf';let res=await fetch(url+'/storage/v1/object/czechly-pdf/'+name,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+session.access_token,'Content-Type':'application/pdf'},body:bytes});if(!res.ok)throw Error('Upload failed');
   try{return await request('/rest/v1/czechly_materials','POST',{title:data.title,filename:data.fileName,path:name})}catch(e){await request('/storage/v1/object/czechly-pdf/'+name,'DELETE').catch(()=>{});throw e}
  }
  if(path.startsWith('admin/materials/')&&method==='DELETE'){let id=path.split('/')[2];let r=await rows('materials','select=path&id=eq.'+encodeURIComponent(id));if(r[0]){await request('/storage/v1/object/czechly-pdf/'+encodeURIComponent(r[0].path),'DELETE');await request('/rest/v1/czechly_materials?id=eq.'+encodeURIComponent(id),'DELETE')}return {}}
  throw Error('Unsupported request');
 }
 return {api,registration,google,sms,get onboarding(){return onboarding}};
})();
