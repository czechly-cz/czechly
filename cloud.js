'use strict';
// Publishable key is intentionally public. Authorization is enforced by Postgres RLS.
globalThis.CzechlyCloud=(()=>{
 const url='https://xpvwhxebkznkfanfzjpw.supabase.co', key="sb_publishable_kSW8B57BZSxaQZoIaXON2g_5vsHTZho";
 let registration=false, google=false, sms=false;
 const trustedRedirects=Object.freeze({
  'https://czechly-cz.github.io':'https://czechly-cz.github.io/czechly/',
  'https://czechly-sigma.vercel.app':'https://czechly-sigma.vercel.app/',
  'https://czechly-edu.vercel.app':'https://czechly-edu.vercel.app/',
  'https://czechly-learn.vercel.app':'https://czechly-learn.vercel.app/'
 });
 const redirect=Object.hasOwn(trustedRedirects,location.origin)?trustedRedirects[location.origin]:null;
 const trustedOrigin=redirect!==null;
 const verifiedCallback=trustedOrigin&&!['https://czechly-edu.vercel.app','https://czechly-learn.vercel.app'].includes(location.origin);
 if(!trustedOrigin)return Object.freeze({trustedOrigin:false});
 const enc=encodeURIComponent;
 let session=null;
 const storage='czechly:cloud-session';
 try{session=JSON.parse(localStorage.getItem(storage))}catch{}
 function persist(s){session=s;try{s?localStorage.setItem(storage,JSON.stringify(s)):localStorage.removeItem(storage)}catch{}}
 async function request(path,method='GET',body,extra={},auth=true){
  if(auth&&session?.refresh_token&&session.expires_at<Date.now()/1000+60&&path!='/auth/v1/token?grant_type=refresh_token'){
   try{let s=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:session.refresh_token},{},false);setSession(s)}catch(e){if([400,401,403].includes(e.status))persist(null);else throw e}
  }
  const headers={apikey:key,'Content-Type':'application/json',...extra};
  if(auth&&session?.access_token)headers.Authorization='Bearer '+session.access_token;
  const ctl=typeof AbortController==='function'?new AbortController():null;
  const timer=ctl?setTimeout(()=>ctl.abort(),12000):null;
  try{
   const r=await fetch(url+path,{method,headers,cache:'no-store',body:body===undefined?undefined:JSON.stringify(body),...(ctl?{signal:ctl.signal}:{})});
   if(!r.ok){let e=await r.json().catch(()=>({}));const error=Error(e.msg||e.message||e.error_description||('HTTP '+r.status));error.status=r.status;throw error}
   if(r.status===204)return null;const payload=await r.text();return payload.trim()?JSON.parse(payload):null;
  }finally{if(timer!==null)clearTimeout(timer)}
 }
 function setSession(s){if(s?.access_token)persist({...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600)});}
 let onboarding=false,callbackMessage='';
 const callback=new URLSearchParams(location.hash.slice(1));
 const callbackQuery=new URLSearchParams(location.search);
 const callbackError=callback.get('error')||callbackQuery.get('error')||callback.get('error_code')||callbackQuery.get('error_code');
 if(callback.get('access_token')&&['invite','recovery','signup','magiclink'].includes(callback.get('type'))){
  setSession({access_token:callback.get('access_token'),refresh_token:callback.get('refresh_token'),expires_in:Number(callback.get('expires_in')||3600)});
  onboarding=['invite','recovery'].includes(callback.get('type'));history.replaceState(null,'',location.pathname+location.search+(onboarding?'#login':'#profile'));
 }
 if(callbackError){callbackMessage='callback_error';try{sessionStorage.removeItem('czechly:pkce')}catch{}history.replaceState(null,'',location.pathname+'#login')}
 async function authSettings(){
  try{const a=await request('/auth/v1/settings','GET',undefined,{},false);
  registration=a.disable_signup===false&&a.external?.email===true;
  google=a.external?.google===true&&verifiedCallback;
  if(!verifiedCallback)registration=false; // use original verified callback domain for registration/recovery/Google
  // SMS deliberately disabled until provider and budget approved separately.
  sms=false;
  }catch{}
 }
 let callbackCode=callbackError?null:callbackQuery.get('code');
 async function finishOAuth(){
  if(!callbackCode)return;
  const code=callbackCode;callbackCode=null;
  let verifier;try{verifier=sessionStorage.getItem('czechly:pkce');sessionStorage.removeItem('czechly:pkce')}catch{}
  history.replaceState(null,'',location.pathname+'#login');
  if(!verifier){callbackMessage='oauth_expired';return}
  try{const result=await request('/auth/v1/token?grant_type=pkce','POST',{auth_code:code,code_verifier:verifier},{},false);if(!result?.access_token||!result?.refresh_token)throw Error('Missing session');setSession(result);history.replaceState(null,'',location.pathname+'#profile')}
  catch{callbackMessage='oauth_failed'}
 }
 async function startGoogle(){
  callbackMessage='';
  if(!google)throw Error('Google provider not configured');
  const bytes=crypto.getRandomValues(new Uint8Array(32));const verifier=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
  const challenge=btoa(String.fromCharCode(...hash)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  sessionStorage.setItem('czechly:pkce',verifier);
  location.assign(url+'/auth/v1/authorize?provider=google&redirect_to='+enc(redirect)+'&code_challenge='+enc(challenge)+'&code_challenge_method=s256');
 }
 function rows(table,query=''){return request('/rest/v1/czechly_'+table+'?'+query)}
 async function user(){if(!session)return null;let u=await request('/auth/v1/user');let roles=await rows('roles','select=role&user_id=eq.'+u.id);let p=await rows('profiles','select=*&user_id=eq.'+u.id);return {id:u.id,role:roles[0]?.role||'student',username:p[0]?.username||'',ageConfirmed:p[0]?.age_confirmed===true}}
 async function api(path,method='GET',data){
  // EDU uses authenticated Storage requests and database RLS; no public document URLs.
  if(path.startsWith('edu/')){
   const ids=['textbook','workbook','dictionary','textbook-b2-c2','workbook-b2-c2','dictionary-b2-c2'], id=data?.book_id, bookOK=ids.includes(id);
   const endpoint='/rest/v1/czechly_edu_', uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
   const byBook='?id=eq.'+enc(id);
   if(path==='edu/books'&&method==='GET')return rows('edu_books','select=*&order=id');
   const u=await user(); if(!u)throw Error('Not signed in');
   if(data?.expectedUser&&data.expectedUser!==u.id)throw Error('Session changed');
   if(path.startsWith('edu/admin/')&&u.role!=='admin')throw Error('Forbidden');
   if(path==='edu/grants'&&method==='GET')return rows('edu_grants','select=book_id&user_id=eq.'+enc(u.id));
   if(path==='edu/admin/users'&&method==='GET')return rows('profiles','select=user_id,username&age_confirmed=eq.true&order=username&limit=1000');
   if(path==='edu/admin/grants'){
    if(method==='GET')return rows('edu_grants','select=user_id,book_id&limit=1000');
    if(!bookOK||!uuid.test(data?.user_id))throw Error('Invalid grant');
    if(method==='POST')return request(endpoint+'grants','POST',{book_id:id,user_id:data.user_id},{Prefer:'resolution=ignore-duplicates,return=minimal'});
    if(method==='DELETE')return request(endpoint+'grants?book_id=eq.'+enc(id)+'&user_id=eq.'+enc(data.user_id),'DELETE');
   }
   if(path==='edu/audio'&&method==='GET'){
    const track=Number(data?.track);
    if(!Number.isInteger(track)||track<1||track>30)throw Error('Invalid audio track');
    if(u.role!=='admin'){
     if(!u.ageConfirmed)throw Error('Age confirmation required');
     const grants=await rows('edu_grants','select=book_id&user_id=eq.'+enc(u.id)+'&book_id=in.(textbook,workbook)');
     if(!grants.some(g=>g.book_id==='textbook'||g.book_id==='workbook'))throw Error('Editorial access required');
    }
    const token=session?.access_token;
    const records=await request(endpoint+'audio?select=track,transcript,audio_b64,byte_count,sha256&track=eq.'+track);
    if(session?.access_token!==token)throw Error('Session changed');
    const row=Array.isArray(records)?records[0]:null;
    if(!row||row.track!==track||typeof row.transcript!=='string'||row.transcript.length<1||row.transcript.length>10000||typeof row.audio_b64!=='string'||row.audio_b64.length>2666668||
       !Number.isInteger(row.byte_count)||row.byte_count<1||row.byte_count>2000000||
       !/^[a-f0-9]{64}$/.test(row.sha256||''))throw Error('Audio unavailable');
    const raw=atob(row.audio_b64);
    if(raw.length!==row.byte_count)throw Error('Audio size check failed');
    const bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
    if(digest!==row.sha256||session?.access_token!==token)throw Error('Audio integrity check failed');
    return {track,bytes,transcript:row.transcript};
   }
   if(!bookOK)throw Error('Invalid book');
   const getBook=async()=>{const b=(await rows('edu_books','select=*&id=eq.'+enc(id)))[0];if(!b)throw Error('Book unavailable');return b};
   if(path==='edu/admin/edit'&&method==='PATCH'){
    const {title,description,visible}=data;
    if(typeof title!=='string'||!title.trim()||title.length>120||typeof description!=='string'||!description.trim()||description.length>1000||typeof visible!=='boolean')throw Error('Invalid metadata');
    const changed=await request(endpoint+'books'+byBook,'PATCH',{title:title.trim(),description:description.trim(),visible,updated_at:new Date().toISOString()},{Prefer:'return=representation'});
    if(changed?.length!==1)throw Error('Not saved');return changed[0];
   }
   async function storagePDF(objectPath,method='GET',file){
    if(!new RegExp('^'+id+'/[a-f0-9-]{36}\\.pdf$','i').test(objectPath))throw Error('Invalid asset');
    const token=session?.access_token;if(!token)throw Error('Not signed in');
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),45000);
    try{
     const r=await fetch(url+'/storage/v1/object/'+(method==='GET'?'authenticated/':'')+'czechly-edu-private/'+objectPath.split('/').map(enc).join('/'),{method,headers:{apikey:key,Authorization:'Bearer '+token,...(method==='POST'?{'Content-Type':'application/pdf','x-upsert':'false','cache-control':'no-store'}:{})},...(file?{body:file}:{}),signal:ctl.signal,cache:'no-store'});
     if(!r.ok)throw Error('Storage access denied / unavailable ('+r.status+')');
     if(method==='POST')return;
     const bytes=new Uint8Array(await r.arrayBuffer());
     if(bytes.length>5242880||String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('Invalid document');
     if(session?.access_token!==token)throw Error('Session changed');return bytes;
    }finally{clearTimeout(timer)}
   }
   if(path==='edu/admin/upload'&&method==='POST'){
    const {file,version,pages}=data;
    if(!(file instanceof File)||file.size<5||file.size>5242880||!/^\d+\.\d+(\.\d+)?$/.test(version)||version.length>16||!Number.isInteger(pages)||pages<1||pages>1000)throw Error('Invalid PDF or edition');
    if(String.fromCharCode(...new Uint8Array(await file.slice(0,5).arrayBuffer()))!=='%PDF-')throw Error('Invalid PDF');
    const old=await getBook();
    if((old.file_path||old.database_asset)&&old.version===version)throw Error('Use a new edition number for replacement');
    const objectPath=id+'/'+crypto.randomUUID()+'.pdf';
    await storagePDF(objectPath,'POST',file);
    const changed=await request(endpoint+'books'+byBook,'PATCH',{file_path:objectPath,version,pages,updated_at:new Date().toISOString()},{Prefer:'return=representation'});
    if(changed?.length!==1)throw Error('File uploaded privately, but edition was not linked');return changed[0];
   }
   if(path==='edu/open'&&method==='POST'){
    const b=await getBook();
    if((!b.file_path&&!b.database_asset)||(!b.visible&&u.role!=='admin')||(!u.ageConfirmed&&u.role!=='admin'))throw Error('Book unavailable');
    if(u.role!=='admin'&&!(await rows('edu_grants','select=book_id&book_id=eq.'+enc(id)+'&user_id=eq.'+enc(u.id))).length)throw Error('Editorial access required');
    if(b.file_path)return {book:b,bytes:await storagePDF(b.file_path),userId:u.id};
    if(!uuid.test(b.database_asset)||!Number.isInteger(b.database_bytes)||b.database_bytes<5||b.database_bytes>5242880||!/^[a-f0-9]{64}$/.test(b.database_sha256||''))throw Error('Invalid edition metadata');
    const token=session?.access_token,bytes=new Uint8Array(b.database_bytes),partSize=45000,total=Math.ceil(bytes.length/partSize);
    // Each batch is independently protected by RLS; no unauthenticated URL.
    for(let start=0;start<total;start+=5){
     const rowsBatch=await request(endpoint+'pdf_chunks?select=part,payload&asset_id=eq.'+enc(b.database_asset)+'&book_id=eq.'+enc(id)+'&version=eq.'+enc(b.version)+'&part=gte.'+start+'&part=lt.'+Math.min(start+5,total)+'&order=part','GET');
     if(!Array.isArray(rowsBatch)||rowsBatch.length!==Math.min(5,total-start)||session?.access_token!==token)throw Error('Edition unavailable or session changed');
     for(let i=0;i<rowsBatch.length;i++){
      const row=rowsBatch[i],part=start+i,expected=Math.min(partSize,bytes.length-part*partSize);
      if(row.part!==part||typeof row.payload!=='string'||row.payload.length!==Math.ceil(expected/3)*4)throw Error('Invalid PDF segment');
      const chunk=Uint8Array.from(atob(row.payload),c=>c.charCodeAt(0));
      if(chunk.length!==expected)throw Error('Invalid PDF segment size');bytes.set(chunk,part*partSize);
     }
    }
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
    if(digest!==b.database_sha256||String.fromCharCode(...bytes.slice(0,5))!=='%PDF-'||session?.access_token!==token)throw Error('PDF integrity check failed');
    return {book:b,bytes,userId:u.id};
   }
   if(path==='edu/reading'){
    const version=data?.version;
    if(typeof version!=='string'||!/^\d+\.\d+(\.\d+)?$/.test(version)||version.length>16)throw Error('Invalid edition');
    const filter='?user_id=eq.'+enc(u.id)+'&book_id=eq.'+enc(id)+'&version=eq.'+enc(version);
    if(method==='GET')return (await request(endpoint+'reading'+filter))[0]||null;
    if(method==='DELETE')return request(endpoint+'reading'+filter,'DELETE');
    if(method==='PUT'){
     const {page,bookmarks,notes}=data;
     if(!Number.isInteger(page)||page<1||page>1000||!Array.isArray(bookmarks)||bookmarks.length>150||!bookmarks.every(x=>Number.isInteger(x)&&x>=1&&x<=1000)||!notes||Object.getPrototypeOf(notes)!==Object.prototype||!Object.entries(notes).every(([k,v])=>/^\d{1,4}$/.test(k)&&typeof v==='string'&&v.length<=1500)||new TextEncoder().encode(JSON.stringify(notes)).length>20000)throw Error('Invalid reading state');
     return request(endpoint+'reading','POST',{user_id:u.id,book_id:id,version,page,bookmarks:[...new Set(bookmarks)],notes,updated_at:new Date().toISOString()},{Prefer:'resolution=merge-duplicates,return=minimal'});
    }
   }
   throw Error('Unsupported EDU operation');
  }
  if(path==='admin/info73'&&method==='PUT'){
   const u=await user();if(u?.role!=='admin')throw Error('Forbidden');
   const keys=['mission','story','roadmap','status'].flatMap(k=>['cs','ru','uk','en'].map(l=>k+'73_'+l));
   if(!data||Object.keys(data).length!==keys.length||keys.some(k=>typeof data[k]!=='string'||data[k].length>1200))throw Error('Invalid public text');
   const body=Object.fromEntries(keys.map(k=>[k,data[k]]));
   const result=await request('/rest/v1/czechly_site_71?id=eq.1','PATCH',body,{Prefer:'return=representation'});
   if(!Array.isArray(result)||result.length!==1)throw Error('Not saved');
   return result[0];
  }
  if(path==='site71'&&method==='GET'){const a=await rows('site_71','select=*&id=eq.1');return a[0]||null}
  if(path==='admin/site71'&&method==='PUT'){
   const u=await user();if(u?.role!=='admin')throw Error('Forbidden');
   const {contact_email,instagram_url,guest_limit,banner_cs,banner_ru,banner_uk,banner_en}=data||{};
   if(typeof contact_email!=='string'||contact_email.length>120||!(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(contact_email))||typeof instagram_url!=='string'||(instagram_url&&!/^https:\/\/www\.instagram\.com\/[A-Za-z0-9_.]{1,30}\/?$/.test(instagram_url))||!Number.isInteger(guest_limit)||guest_limit<0||guest_limit>150||[banner_cs,banner_ru,banner_uk,banner_en].some(x=>typeof x!=='string'||x.length>240))throw Error('Invalid settings');
   return request('/rest/v1/czechly_site_71?id=eq.1','PATCH',{contact_email,instagram_url,guest_limit,banner_cs,banner_ru,banner_uk,banner_en},{Prefer:'return=representation'});
  }
  if(path==='games70'&&method==='GET')return rows('games_70','select=slot,title,track,items,published&published=eq.true&order=slot');
  if(path==='admin/games70'){
   const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   if(method==='GET')return rows('games_70','select=*&order=slot');
   const slot=Number(data?.slot);if(!Number.isInteger(slot)||slot<1||slot>12)throw Error('Invalid slot');
   if(method==='DELETE')return request('/rest/v1/czechly_games_70?slot=eq.'+slot,'DELETE');
   if(method==='PUT'){
    const {title,track,items,published}=data;
    if(typeof title!=='string'||title.trim().length<1||title.length>100||!['beginner','advanced','profi'].includes(track)||!Array.isArray(items)||items.length<2||items.length>10||!items.every(x=>typeof x.prompt==='string'&&x.prompt.length>0&&x.prompt.length<=250&&Array.isArray(x.options)&&x.options.length===3&&x.options.every(a=>typeof a==='string'&&a.length>0&&a.length<=150)&&new Set(x.options).size===3&&Number.isInteger(x.correct)&&x.correct>=0&&x.correct<3&&typeof x.explanation==='string'&&x.explanation.length<=350))throw Error('Invalid game');
    if(JSON.stringify(items).length>12000)throw Error('Game too large');
    return request('/rest/v1/czechly_games_70','POST',{slot,title:title.trim(),track,items,published:published===true},{Prefer:'resolution=merge-duplicates,return=minimal'});
   }
  }
  if(path==='feedback70'||path==='admin/feedback70'){
   const u=await user(),admin=path.startsWith('admin/');if(!u?.ageConfirmed||(admin&&u.role!=='admin'))throw Error('Forbidden');
   if(method==='GET')return rows('feedback_70','select=slot,category,lesson_id,message,status,created_at'+(admin?',user_id':'&user_id=eq.'+enc(u.id))+'&order=created_at.desc&limit='+ (admin?'50':'3'));
   const slot=Number(data?.slot);if(!Number.isInteger(slot)||slot<1||slot>3)throw Error('Invalid slot');
   const id=admin?String(data.user_id):u.id;if(!/^[a-f0-9-]{36}$/i.test(id))throw Error('Invalid ID');
   const dest='/rest/v1/czechly_feedback_70?user_id=eq.'+enc(id)+'&slot=eq.'+slot;
   if(method==='DELETE')return request(dest,'DELETE');
   if(admin&&method==='PATCH'&&['new','reviewing','resolved'].includes(data.status))return request(dest,'PATCH',{status:data.status});
   if(!admin&&method==='POST'){
    const category=data.category,message=String(data.message??'').trim(),lesson_id=data.lesson_id||null;
    if(!['lesson','translation','audio','technical','idea'].includes(category)||message.length<5||message.length>500||(lesson_id!==null&&!/^[A-Za-z0-9_-]{1,100}$/.test(lesson_id)))throw Error('Invalid feedback');
    return request('/rest/v1/czechly_feedback_70','POST',{slot,category,message,lesson_id});
   }
  }
  if(path==='admin/stats70'&&method==='GET'){
   const u=await user();if(u?.role!=='admin')throw Error('Forbidden');
   return request('/rest/v1/rpc/czechly_content_stats_70','POST',{});
  }
  if(path==='reels60'&&method==='GET')return rows('reels_60','select=scene,code&visible=eq.true&order=scene');
  if(path==='admin/reels60'){
   const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   if(method==='GET')return rows('reels_60','select=scene,code,visible');
   if(method!=='POST'||typeof data?.scene!=='string'||typeof data.code!=='string'||!/^[a-zA-Z0-9_-]{1,50}$/.test(data.scene)||!/^[a-zA-Z0-9_-]{5,30}$/.test(data.code)||typeof data.visible!=='boolean')throw Error('Invalid video');
   return request('/rest/v1/czechly_reels_60?on_conflict=scene','POST',{scene:data.scene,code:data.code,visible:data.visible},{Prefer:'resolution=merge-duplicates,return=representation'})
  }
  if(path==='health'){await authSettings();await finishOAuth();await rows('lessons','select=id&limit=1');return {ok:true,aiEnabled:false}}
  if(path==='me'){let u=await user();if(!u)throw Error('Not signed in');return u}
  if(path==='auth/password'){if(!session||!onboarding)throw Error('No invitation session');await request('/auth/v1/user','PUT',{password:data.password});onboarding=false;return user()}
  if(path==='auth/google'){if(!data.age15)throw Error('15+');return startGoogle()}
  if(path==='auth/sms'){if(!sms||!data.age15)throw Error('SMS provider not enabled');if(!/^\+[1-9]\d{7,14}$/.test(data.phone))throw Error('International phone number required');return request('/auth/v1/otp','POST',{phone:data.phone,create_user:registration},{},false)}
  if(path==='auth/verify-sms'){if(!sms)throw Error('SMS provider not enabled');let result=await request('/auth/v1/verify','POST',{phone:data.phone,token:data.code,type:'sms'},{},false);setSession(result);return user()}
  if(path==='auth/recover'){if(!verifiedCallback)throw Error('Use the original Czechly website for recovery');await request('/auth/v1/recover?redirect_to='+enc(redirect),'POST',{email:data.email},{},false);return {}}
  if(path==='auth/login'&&!String(data.email).includes('@')){const result=await request('/functions/v1/czechly-username-login','POST',{username:data.email,password:data.password},{},false);setSession(result);return user()}
  if(path==='auth/login'){let s=await request('/auth/v1/token?grant_type=password','POST',{email:data.email,password:data.password},{},false);setSession(s);return user()}
  if(path==='auth/register'){if(!registration)throw Error('Registration not yet open');if(!data.age15)throw Error('15+');if(data.password.length<8)throw Error('Password must have at least 8 characters');let s=await request('/auth/v1/signup?redirect_to='+enc(redirect),'POST',{email:data.email,password:data.password,data:{age15:true}},{},false);if(s.access_token){persist(null);throw Error('Email verification must be enabled in Supabase')}return {pending:true}}
  if(path==='auth/logout'){try{await request('/auth/v1/logout','POST')}finally{persist(null)}return {}}
  if(path==='lessons'||path==='admin/lessons'&&method==='GET'){let arr=await rows('lessons','select=id,payload,published,publish_at&order=id'+(path==='lessons'?'&published=eq.true&or=(publish_at.is.null,publish_at.lte.'+enc(new Date().toISOString())+')':''));return arr.map(r=>({...r.payload,id:r.id,published:r.published,publishAt:r.publish_at}))}
  if(path==='practice51'){
   const u=await user();if(!u?.ageConfirmed||data?.expectedUser!==u.id)throw Error('Account changed');
   const path51='/rest/v1/czechly_practice_51',filter='user_id=eq.'+enc(u.id);
   if(method==='GET'){const rows=await request(path51+'?select=state,revision&'+filter);return rows[0]||{state:{},revision:null}}
   if(method!=='PUT'||!data.state||data.state.v!==51||!Array.isArray(data.state.scenes)||JSON.stringify(data.state).length>510000)throw Error('Invalid snapshot');
   const revision=crypto.randomUUID(),state=data.state;let result;
   if(data.revision===null)result=await request(path51+'?on_conflict=user_id','POST',{user_id:u.id,state,revision},{Prefer:'resolution=ignore-duplicates,return=representation'});
   else {
    if(!/^[a-f0-9-]{36}$/i.test(data.revision||''))throw Error('Revision needed');
    result=await request(path51+'?'+filter+'&revision=eq.'+enc(data.revision),'PATCH',{state,revision},{Prefer:'return=representation'});
   }
   return result?.[0]||{conflict:true};
  }
  if(path==='vocabulary'){
   const u=await user();if(!u?.ageConfirmed||data?.expectedUser!==u.id)throw Error('Account changed or profile incomplete');
   const filter='user_id=eq.'+enc(u.id);
   if(method==='GET'){const a=await rows('vocab','select=entries,revision&'+filter);return a[0]||{entries:{},revision:null}}
   if(method!=='PUT'||!data.entries||Array.isArray(data.entries)||typeof data.entries!=='object')throw Error('Invalid vocabulary');
   const items=Object.entries(data.entries);
   if(items.length>500||items.some(([k,v])=>!k||k.length>400||!v||!Number.isSafeInteger(v.due)||v.due<0||!Number.isInteger(v.stage)||v.stage<0||v.stage>5))throw Error('Invalid vocabulary entries');
   const entries=Object.fromEntries(items.map(([k,v])=>[k,{due:v.due,stage:v.stage}]));
   const revision=crypto.randomUUID();let result;
   if(data.revision===null)result=await request('/rest/v1/czechly_vocab?on_conflict=user_id','POST',{user_id:u.id,entries,revision},{Prefer:'resolution=ignore-duplicates,return=representation'});
   else {
    if(!/^[a-f0-9-]{36}$/i.test(data.revision||''))throw Error('Invalid revision');
    result=await request('/rest/v1/czechly_vocab?'+filter+'&revision=eq.'+enc(data.revision),'PATCH',{entries,revision},{Prefer:'return=representation'});
   }
   return result?.[0]||{conflict:true};
  }
  if(path==='progress/sync'&&method==='POST'){
   const u=await user();if(!u?.ageConfirmed||data?.expectedUser!==u.id)throw Error('Account changed or profile incomplete');
   if(typeof data.lessonId!=='string'||data.lessonId.length>150||!Array.isArray(data.answers)||!Array.isArray(data.prompts)||data.answers.length!==data.prompts.length||data.answers.length>200||data.answers.some(x=>typeof x!=='string'||x.length>2000)||!Number.isFinite(Date.parse(data.completedAt)))throw Error('Invalid attempt');
   return request('/rest/v1/rpc/czechly_sync_attempt','POST',{p_lesson:data.lessonId,p_answers:data.answers,p_prompts:data.prompts,p_completed:data.completedAt});
  }
  if(path==='progress'){const u=await user();if(!u)return [];let arr=await rows('progress','select=*&user_id=eq.'+u.id);return arr.map(p=>({lessonId:p.lesson_id,score:p.score,maxScore:p.max_score,updatedAt:p.updated_at}))}
  if(path==='materials'){let arr=await rows('materials','select=*&order=created_at.desc');return arr.map(m=>({...m,href:url+'/storage/v1/object/public/czechly-pdf/'+encodeURIComponent(m.path)}))}
  if(path.startsWith('lessons/')&&(path.endsWith('/check')||path.endsWith('/complete'))){
   let id=path.split('/')[1];let a=await rows('lessons','select=payload&id=eq.'+encodeURIComponent(id)+'&published=eq.true&or=(publish_at.is.null,publish_at.lte.'+enc(new Date().toISOString())+')');let l=a[0]?.payload;if(!l)throw Error('Lesson not found');
   const norm=x=>String(x).trim().replace(/[.!?]$/,'').replace(/\s+/g,' ').toLocaleLowerCase('cs');
   const check=(q,v)=>q.answers.some(a=>norm(a)===norm(v));
   if(path.endsWith('/check')){let q=l.questions[data.index];return {...q,correct:check(q,data.answer)}}
   let u=await user();if(!u?.ageConfirmed)throw Error('Complete profile first');let score=l.questions.filter((q,i)=>check(q,data.answers[i])).length;
   await request('/rest/v1/czechly_progress?on_conflict=user_id,lesson_id','POST',{user_id:u.id,lesson_id:id,score,max_score:l.questions.length,updated_at:new Date().toISOString()},{Prefer:'resolution=merge-duplicates'});return {score};
  }
  if(path==='profile/setup'){let u=await user();if(!u||!data.age15)throw Error('15+');await request('/rest/v1/czechly_profiles?on_conflict=user_id','POST',{user_id:u.id,username:String(data.username).toLowerCase(),age_confirmed:true},{Prefer:'resolution=merge-duplicates'});return user()}
  if(path==='admin/stats'){
   const u=await user();if(u?.role!=='admin')throw Error('Forbidden');
   return request('/rest/v1/rpc/czechly_admin_stats_50','POST',{});
  }
  if(path==='stats/visit'){
   const u=await user();
   if(!u?.ageConfirmed||data?.expectedUser!==u.id||!['open','join','leave'].includes(data.action))throw Error('Forbidden');
   return request('/rest/v1/rpc/czechly_visit_50','POST',{action:data.action});
  }
  if(path==='admin/users'){
   let u=await user();if(u?.role!=='admin')throw Error('Forbidden');
   let page=Number(data?.page||0),search=String(data?.search||'').trim().toLowerCase();
   if(!Number.isSafeInteger(page)||page<0||page>10000||!/^([a-z0-9_]{0,30})$/.test(search))throw Error('Invalid search');
   return rows('profiles','select=user_id,username,created_at&order=created_at.desc,user_id.asc&limit=26&offset='+page*25+(search?'&username=ilike.*'+enc(search)+'*':''));
  }
  if(path==='admin/user-progress'){
   let u=await user();if(u?.role!=='admin')throw Error('Forbidden');
   let id=String(data?.id||'');if(!/^[a-f0-9-]{36}$/i.test(id))throw Error('Invalid user');
   return rows('progress','select=lesson_id,score,max_score,updated_at&user_id=eq.'+enc(id)+'&order=updated_at.desc&limit=100');
  }
  if(path.startsWith('admin/lessons')){
   let id=path.split('/')[2]||crypto.randomUUID();
   if(method==='DELETE')return request('/rest/v1/czechly_lessons?id=eq.'+encodeURIComponent(id),'DELETE');
   let payload={...data,id};return request('/rest/v1/czechly_lessons?on_conflict=id','POST',{id,payload,published:!!data.published,publish_at:data.publishAt||null},{Prefer:'resolution=merge-duplicates'});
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
 return {trustedOrigin,api,get registration(){return registration},get google(){return google},get sms(){return sms},get callbackMessage(){return callbackMessage},get onboarding(){return onboarding}};
})();
