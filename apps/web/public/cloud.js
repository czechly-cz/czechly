'use strict';
// Publishable key is intentionally public. Authorization is enforced by Postgres RLS.
globalThis.CzechlyCloud=(()=>{
 const url='https://xpvwhxebkznkfanfzjpw.supabase.co', key="sb_publishable_kSW8B57BZSxaQZoIaXON2g_5vsHTZho";
 let registration=false, google=false, sms=false;
 const trustedRedirects=Object.freeze({
  'https://czechly-cz.github.io':'https://czechly-cz.github.io/czechly/',
  'https://czechly-sigma.vercel.app':'https://czechly-sigma.vercel.app/'
 });
 const previewOrigin=location.protocol==='https:'&&location.hostname.startsWith('czechly-')&&location.hostname.endsWith('.vercel.app')?location.origin+'/':null;
 const redirect=Object.hasOwn(trustedRedirects,location.origin)?trustedRedirects[location.origin]:previewOrigin;
 const trustedOrigin=redirect!==null;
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
   const r=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),...(ctl?{signal:ctl.signal}:{})});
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
  google=a.external?.google===true;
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
  if(path==='auth/recover'){await request('/auth/v1/recover?redirect_to='+enc(redirect),'POST',{email:data.email},{},false);return {}}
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
  if(path==='edu/catalog'&&method==='GET'){
   const currency=String(data?.currency||'CZK').toUpperCase();
   if(!['UAH','CZK','EUR','GBP'].includes(currency))throw Error('Unsupported currency');
   const [products,prices,bundles]=await Promise.all([
    request('/rest/v1/czechly_edu_products?select=id,kind,slug,title,description,cover_path,sample_path,level,status,sort_order&status=eq.published&order=sort_order.asc','GET',undefined,{},false),
    request('/rest/v1/czechly_edu_product_prices?select=product_id,currency,amount_minor,compare_at_minor&currency=eq.'+enc(currency),'GET',undefined,{},false),
    request('/rest/v1/czechly_edu_bundle_items?select=bundle_id,book_id','GET',undefined,{},false)
   ]);
   return products.map(p=>({...p,price:prices.find(x=>x.product_id===p.id)||null,books:bundles.filter(x=>x.bundle_id===p.id).map(x=>x.book_id)}));
  }
  if(path==='edu/card-checkout'&&method==='POST'){
   const u=await user();if(!u)throw Error('Sign in required');
   const productId=String(data?.productId||''),currency=String(data?.currency||'').toUpperCase();
   if(!/^[a-f0-9-]{36}$/i.test(productId)||!['UAH','CZK','EUR','GBP'].includes(currency))throw Error('Invalid order');
   return request('/functions/v1/czechly-edu-stripe-checkout','POST',{productId,currency});
  }
  if(path==='edu/create-order'&&method==='POST'){
   const u=await user();if(!u)throw Error('Sign in required');
   const productId=String(data?.productId||''),currency=String(data?.currency||'').toUpperCase();
   if(!/^[a-f0-9-]{36}$/i.test(productId)||!['UAH','CZK','EUR','GBP'].includes(currency))throw Error('Invalid order');
   return request('/rest/v1/rpc/czechly_edu_create_bank_transfer_order','POST',{p_product_id:productId,p_currency:currency});
  }
  if(path==='edu/payment-settings'&&method==='GET'){
   const currency=String(data?.currency||'CZK').toUpperCase();
   if(!['UAH','CZK','EUR','GBP'].includes(currency))throw Error('Unsupported currency');
   const rows=await request('/rest/v1/czechly_edu_payment_settings?select=currency,account_holder,iban,bic,bank_name,instructions&currency=eq.'+enc(currency)+'&enabled=eq.true','GET',undefined,{},false);
   return rows[0]||null;
  }
  if(path==='edu/order-detail'&&method==='GET'){
   const u=await user();if(!u)throw Error('Sign in required');
   const orderId=String(data?.orderId||'');if(!/^[a-f0-9-]{36}$/i.test(orderId))throw Error('Invalid order');
   const rows=await request('/rest/v1/czechly_edu_orders?select=id,order_number,currency,total_minor,status,payment_method,created_at&id=eq.'+enc(orderId),'GET');
   return rows[0]||null;
  }
  if(path==='edu/orders'&&method==='GET'){
   const u=await user();if(!u)throw Error('Sign in required');
   return request('/rest/v1/czechly_edu_orders?select=id,order_number,currency,total_minor,status,payment_method,created_at,paid_at&order=created_at.desc','GET');
  }
  if(path==='edu/library'&&method==='GET'){
   const u=await user();if(!u)throw Error('Sign in required');
   const grants=await request('/rest/v1/czechly_edu_access_grants?select=id,book_id,granted_at&revoked_at=is.null&order=granted_at.desc','GET');
   if(!grants.length)return [];
   const ids=[...new Set(grants.map(x=>x.book_id))];
   const products=await request('/rest/v1/czechly_edu_products?select=id,slug,title,description,cover_path,level&id=in.('+ids.map(enc).join(',')+')','GET');
   return grants.map(g=>({...g,book:products.find(p=>p.id===g.book_id)||null})).filter(g=>g.book);
  }
  if(path==='edu/progress'&&method==='GET'){
   const u=await user();if(!u)throw Error('Sign in required');
   const bookId=String(data?.bookId||'');if(!/^[a-f0-9-]{36}$/i.test(bookId))throw Error('Invalid book');
   const rows=await request('/rest/v1/czechly_edu_reading_progress?select=last_page,updated_at&user_id=eq.'+enc(u.id)+'&book_id=eq.'+enc(bookId),'GET');
   return rows[0]||null;
  }
  if(path==='edu/progress'&&method==='POST'){
   const u=await user();if(!u)throw Error('Sign in required');
   const bookId=String(data?.bookId||''),page=Number(data?.page);
   if(!/^[a-f0-9-]{36}$/i.test(bookId)||!Number.isInteger(page)||page<1)throw Error('Invalid reading position');
   return request('/rest/v1/czechly_edu_reading_progress?on_conflict=user_id,book_id','POST',
    {user_id:u.id,book_id:bookId,last_page:page,updated_at:new Date().toISOString()},
    {Prefer:'resolution=merge-duplicates,return=representation'});
  }
  if(path==='edu/bookmarks'&&method==='GET'){
   const u=await user();if(!u)throw Error('Sign in required');
   const bookId=String(data?.bookId||'');if(!/^[a-f0-9-]{36}$/i.test(bookId))throw Error('Invalid book');
   return request('/rest/v1/czechly_edu_bookmarks?select=id,page_number,label,created_at&user_id=eq.'+enc(u.id)+'&book_id=eq.'+enc(bookId)+'&order=page_number.asc','GET');
  }
  if(path==='edu/bookmarks'&&method==='POST'){
   const u=await user();if(!u)throw Error('Sign in required');
   const bookId=String(data?.bookId||''),page=Number(data?.page),label=String(data?.label||'').slice(0,160);
   if(!/^[a-f0-9-]{36}$/i.test(bookId)||!Number.isInteger(page)||page<1)throw Error('Invalid bookmark');
   return request('/rest/v1/czechly_edu_bookmarks?on_conflict=user_id,book_id,page_number','POST',
    {user_id:u.id,book_id:bookId,page_number:page,label},{Prefer:'resolution=ignore-duplicates,return=representation'});
  }
  if(path==='edu/bookmarks/delete'&&method==='POST'){
   const u=await user();if(!u)throw Error('Sign in required');
   const id=String(data?.id||'');if(!/^[a-f0-9-]{36}$/i.test(id))throw Error('Invalid bookmark');
   return request('/rest/v1/czechly_edu_bookmarks?id=eq.'+enc(id)+'&user_id=eq.'+enc(u.id),'DELETE');
  }
  if(path==='edu/notes'&&method==='GET'){
   const u=await user();if(!u)throw Error('Sign in required');
   const bookId=String(data?.bookId||'');if(!/^[a-f0-9-]{36}$/i.test(bookId))throw Error('Invalid book');
   return request('/rest/v1/czechly_edu_notes?select=id,page_number,note,created_at,updated_at&user_id=eq.'+enc(u.id)+'&book_id=eq.'+enc(bookId)+'&order=page_number.asc','GET');
  }
  if(path==='edu/notes/save'&&method==='POST'){
   const u=await user();if(!u)throw Error('Sign in required');
   const bookId=String(data?.bookId||''),id=String(data?.id||''),page=Number(data?.page),note=String(data?.note||'').trim();
   if(!/^[a-f0-9-]{36}$/i.test(bookId)||!Number.isInteger(page)||page<1||!note||note.length>10000)throw Error('Invalid note');
   if(id){
    if(!/^[a-f0-9-]{36}$/i.test(id))throw Error('Invalid note ID');
    return request('/rest/v1/czechly_edu_notes?id=eq.'+enc(id)+'&user_id=eq.'+enc(u.id),'PATCH',
     {page_number:page,note,updated_at:new Date().toISOString()},{Prefer:'return=representation'});
   }
   return request('/rest/v1/czechly_edu_notes','POST',
    {user_id:u.id,book_id:bookId,page_number:page,note},{Prefer:'return=representation'});
  }
  if(path==='edu/notes/delete'&&method==='POST'){
   const u=await user();if(!u)throw Error('Sign in required');
   const id=String(data?.id||'');if(!/^[a-f0-9-]{36}$/i.test(id))throw Error('Invalid note ID');
   return request('/rest/v1/czechly_edu_notes?id=eq.'+enc(id)+'&user_id=eq.'+enc(u.id),'DELETE');
  }
  if(path==='edu/content-url'&&method==='POST'){
   const u=await user();if(!u)throw Error('Sign in required');
   const bookId=String(data?.bookId||''),assetType=data?.assetType||'book';
   if(!/^[a-f0-9-]{36}$/i.test(bookId)||!['book','audio'].includes(assetType))throw Error('Invalid content request');
   return request('/functions/v1/czechly-edu-content','POST',{bookId,assetType});
  }
  if(path==='edu/admin/confirm-transfer'&&method==='POST'){
   const u=await user();if(u?.role!=='admin')throw Error('Administrator required');
   const orderId=String(data?.orderId||'');if(!/^[a-f0-9-]{36}$/i.test(orderId))throw Error('Invalid order');
   return request('/rest/v1/rpc/czechly_edu_admin_confirm_bank_transfer','POST',{p_order_id:orderId});
  }
  if(path==='edu/admin/products'&&method==='GET'){
   const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   return request('/rest/v1/czechly_edu_products?select=*&order=sort_order.asc,created_at.desc','GET');
  }
  if(path==='edu/admin/payment-settings'&&method==='GET'){
   const u=await user();if(u?.role!=='admin')throw Error('Administrator required');
   return request('/rest/v1/czechly_edu_payment_settings?select=*&order=currency','GET');
  }
  if(path==='edu/admin/orders'&&method==='GET'){
   const u=await user();if(u?.role!=='admin')throw Error('Forbidden');
   return request('/rest/v1/czechly_edu_orders?select=*&order=created_at.desc&limit=100','GET');
  }
  if(path==='edu/admin/save-product'&&method==='POST'){
   const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   const p=data||{};
   if(typeof p.slug!=='string'||!/^[a-z0-9-]{2,100}$/.test(p.slug)||!['book','bundle'].includes(p.kind)||!['draft','published','archived'].includes(p.status)||!p.title||typeof p.title!=='object'||typeof p.description!=='object')throw Error('Invalid product');
   if(p.cover_path&&!/^[a-f0-9-]{36}\\.(jpg|jpeg|png|webp)$/i.test(p.cover_path))throw Error('Invalid cover path');
   if(p.sample_path&&!/^[a-f0-9-]{36}\\.pdf$/i.test(p.sample_path))throw Error('Invalid sample path');
   return request('/rest/v1/czechly_edu_products?on_conflict=id','POST',p,{Prefer:'resolution=merge-duplicates,return=representation'});
  }
  if(path==='edu/admin/bundle-items'&&method==='GET'){
   const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   return request('/rest/v1/czechly_edu_bundle_items?select=bundle_id,book_id','GET');
  }
  if(path==='edu/admin/add-bundle-item'&&method==='POST'){
   const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   if(!/^[a-f0-9-]{36}$/i.test(String(data?.bundle_id||''))||!/^[a-f0-9-]{36}$/i.test(String(data?.book_id||''))||data.bundle_id===data.book_id)throw Error('Invalid bundle item');
   return request('/rest/v1/czechly_edu_bundle_items','POST',{bundle_id:data.bundle_id,book_id:data.book_id},{Prefer:'resolution=ignore-duplicates,return=representation'});
  }
  if(path==='edu/admin/remove-bundle-item'&&method==='POST'){
   const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   if(!/^[a-f0-9-]{36}$/i.test(String(data?.bundle_id||''))||!/^[a-f0-9-]{36}$/i.test(String(data?.book_id||'')))throw Error('Invalid bundle item');
   return request('/rest/v1/czechly_edu_bundle_items?bundle_id=eq.'+enc(data.bundle_id)+'&book_id=eq.'+enc(data.book_id),'DELETE');
  }
  if(path==='edu/admin/save-price'&&method==='POST'){
   const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   const p=data||{};
   if(!/^[a-f0-9-]{36}$/i.test(String(p.product_id||''))||!['UAH','CZK','EUR','GBP'].includes(p.currency)||!Number.isSafeInteger(p.amount_minor)||p.amount_minor<0)throw Error('Invalid price');
   return request('/rest/v1/czechly_edu_product_prices?on_conflict=product_id,currency','POST',p,{Prefer:'resolution=merge-duplicates,return=representation'});
  }
  if(path==='edu/admin/save-payment-settings'&&method==='POST'){
   const u=await user();if(u?.role!=='admin')throw Error('Administrator required');
   const p=data||{};
   if(!['UAH','CZK','EUR','GBP'].includes(p.currency)||typeof p.account_holder!=='string'||p.account_holder.length>160||typeof p.iban!=='string'||p.iban.length>64||typeof p.enabled!=='boolean'||!p.instructions||typeof p.instructions!=='object')throw Error('Invalid bank details');
   return request('/rest/v1/czechly_edu_payment_settings?on_conflict=currency','POST',p,{Prefer:'resolution=merge-duplicates,return=representation'});
  }
  if(path==='edu/admin/save-assets'&&method==='POST'){
   const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
   const p=data||{};
   if(!/^[a-f0-9-]{36}$/i.test(String(p.product_id||''))||(!p.full_content_path&&!p.audio_path))throw Error('Invalid asset');
   return request('/rest/v1/czechly_edu_private_assets?on_conflict=product_id','POST',p,{Prefer:'resolution=merge-duplicates,return=representation'});
  }
  if(path==='edu/admin/grant'&&method==='POST'){
   const u=await user();if(u?.role!=='admin')throw Error('Administrator required');
   if(!/^[a-f0-9-]{36}$/i.test(String(data?.user_id||''))||!/^[a-f0-9-]{36}$/i.test(String(data?.book_id||'')))throw Error('Invalid grant');
   return request('/rest/v1/rpc/czechly_edu_admin_grant_book','POST',{p_user_id:data.user_id,p_book_id:data.book_id});
  }
  if(path==='edu/admin/revoke'&&method==='POST'){
   const u=await user();if(u?.role!=='admin')throw Error('Administrator required');
   if(!/^[a-f0-9-]{36}$/i.test(String(data?.grant_id||'')))throw Error('Invalid grant');
   return request('/rest/v1/rpc/czechly_edu_admin_revoke_grant','POST',{p_grant_id:data.grant_id});
  }
  throw Error('Unsupported request');
 }
 async function eduUpload(file){
  const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
  if(!(file instanceof File)||!['application/pdf','audio/mpeg','audio/mp4','audio/ogg','audio/wav'].includes(file.type)||file.size<1||file.size>100*1024*1024)throw Error('Unsupported file or file too large');
  const ext=file.type==='application/pdf'?'pdf':file.type==='audio/mpeg'?'mp3':file.type==='audio/mp4'?'m4a':file.type==='audio/ogg'?'ogg':'wav';
  const name=crypto.randomUUID()+'.'+ext;
  const r=await fetch(url+'/storage/v1/object/czechly-edu-private/'+name,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+session.access_token,'Content-Type':file.type,'x-upsert':'false'},body:file});
  if(!r.ok)throw Error('Upload failed');
  return name;
 }
 async function eduUploadPreview(file){
  const u=await user();if(!['admin','editor'].includes(u?.role))throw Error('Forbidden');
  const types={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
  if(!(file instanceof File)||!types[file.type]||file.size<1||file.size>25*1024*1024)throw Error('Unsupported preview file or file too large');
  const name=crypto.randomUUID()+'.'+types[file.type];
  const r=await fetch(url+'/storage/v1/object/czechly-edu-previews/'+name,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+session.access_token,'Content-Type':file.type,'x-upsert':'false'},body:file});
  if(!r.ok)throw Error('Preview upload failed');
  return name;
 }
 function eduPublicUrl(path){
  if(typeof path!=='string'||!/^[a-f0-9-]{36}\\.(pdf|jpg|jpeg|png|webp)$/i.test(path))throw Error('Invalid preview path');
  return url+'/storage/v1/object/public/czechly-edu-previews/'+path;
 }
 return {trustedOrigin,api,eduUpload,eduUploadPreview,eduPublicUrl,get registration(){return registration},get google(){return google},get sms(){return sms},get callbackMessage(){return callbackMessage},get onboarding(){return onboarding}};
})();
