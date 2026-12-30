'use strict';
// Daily sets prevent double awards. Latest answer decides what is due to retry.
// No login details, original answers, messages, pictures or microphone data.
globalThis.practice51=()=>{
 const valid=k=>typeof k==='string'&&/^[a-z][a-z0-9_-]*\/[a-zA-Z0-9_.-]+\/[0-9]{1,5}$/.test(k)&&k.length<=180;
 const day=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d));
 const unique=(arr,fn)=>Array.isArray(arr)?[...new Set(arr.filter(fn))].sort():[];
 const today=()=>day33(Date.now());
 const key=()=>deviceKey33('practice50');
 const stamp=()=>Date.now();
 function merge(a={},b={}){
  const events={},scores={},best={},dates=[],topics=[],wins=[];
  let old=0,avatar=[0,''],plan=[0,'beginner',1];
  for(const src of [a,b]){
   if(!src||typeof src!=='object')continue;
   dates.push(...unique(src.days,day));topics.push(...unique(src.scenes,x=>typeof x==='string'&&/^[a-z0-9_-]{1,50}$/i.test(x)));
   wins.push(...unique(src.wins,x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)));
   if(Number.isSafeInteger(src.avatar?.[0])&&src.avatar[0]>avatar[0]&&typeof src.avatar[1]==='string'&&/^[a-z]{1,12}$/.test(src.avatar[1]))avatar=src.avatar.slice(0,2);
   if(Number.isSafeInteger(src.plan?.[0])&&src.plan[0]>plan[0]&&tracks30.includes(src.plan[1])&&[1,2,3].includes(src.plan[2]))plan=src.plan.slice(0,3);
   for(const [d,ids] of Object.entries(src.events||{}))if(day(d))events[d]=unique([...(events[d]||[]),...unique(ids,valid)],valid);
   for(const [d,n] of Object.entries(src.scores||{}))if(day(d)&&Number.isSafeInteger(n)&&n>=0)scores[d]=Math.max(scores[d]||0,n);
   // Simultaneous events from separate devices are resolved deterministically: a correct answer wins an exact timestamp tie.
   for(const [id,n] of Object.entries(src.best||{}))if(valid(id)&&Number.isSafeInteger(n)&&Math.abs(n)<=Date.now()+86400000&&(Math.abs(n)>Math.abs(best[id]||0)||(Math.abs(n)===Math.abs(best[id]||0)&&n>(best[id]||0))))best[id]=n;
   if(src.v!==51){
    const d=Array.isArray(src.days)&&src.days.at(-1),known=day(d)?unique(src.known,valid):[];
    if(known.length)events[d]=unique([...(events[d]||[]),...known],valid);
    for(const id of unique(src.miss,valid))if(!best[id])best[id]=-1;
    old=Math.max(old,Number.isSafeInteger(src.xp)?src.xp-known.length*10:0);
   }else if(Number.isSafeInteger(src.old))old=Math.max(old,src.old);
  }
  const last=today(),cut=day33(Date.now()-35*86400000);
  for(const d of Object.keys(events)){scores[d]=Math.max(scores[d]||0,events[d].length);if(d<cut)delete events[d]}
  const days=unique([...dates,...Object.keys(scores)],day).slice(-730);
  const recent=Object.entries(best).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,2500);
  return {v:51,old,scores,events,best:Object.fromEntries(recent),days,scenes:[...new Set(topics)].sort(),avatar,plan,wins:unique(wins,day),
    miss:recent.filter(x=>x[1]<0).map(x=>x[0]).slice(0,80),known:events[last]||[],xp:old+10*Object.values(scores).reduce((a,b)=>a+b,0)}
 }
 const data=()=>merge(read(key(),{}));
 let timer,flight=null,status='',owner='',lastPull=0;
 function save(p){
  const out=merge(p);write(key(),out);
  if(me?.ageConfirmed&&cloudMode){
   write(deviceKey33('dirty51'),true);
   if(typeof setTimeout==='function'){clearTimeout(timer);timer=setTimeout(()=>sync(),600)}
  }
 }
 function mark(id,ok){
  if(!valid(id))return;
  const p=data(),d=today();p.best[id]=(ok?1:-1)*Math.max(stamp(),Math.abs(p.best[id]||0)+1);
  if(ok)(p.events[d]??=[]).push(id);
  save(p)
 }
 function notice(){
  if(!cloudMode||!me?.ageConfirmed)return L('Jen v tomto prohlížeči','Только в этом браузере','Тільки в цьому браузері','On this browser only');
  if(!net10()||!online||owner!==me.id||status==='wait'||read(deviceKey33('dirty51'),false))return L('Čeká na synchronizaci','Ожидает синхронизации','Очікує синхронізації','Waiting to sync');
  return status==='ok'?L('Pokrok synchronizován','Прогресс синхронизирован','Прогрес синхронізовано','Progress synced'):L('Synchronizuji…','Синхронизация…','Синхронізація…','Syncing…')
 }
 function paint(){
  const item=$('#sync51');if(item)item.textContent=notice()
 }
 async function sync(auto=false){
  if(!me?.ageConfirmed||!cloudMode||!online||!net10()){paint();return false}
  const id=me.id,k=key(),dirty=deviceKey33('dirty51');
  if(flight){const prior=owner;await flight;if(me?.id!==id)return false;if(prior===id&&status==='ok'&&!read(dirty,false))return true}
  if(auto&&status==='ok'&&owner===id&&stamp()-lastPull<45000&&!read(dirty,false))return true;
  owner=id;status='run';paint();
  const promise=(async()=>{
   try{
    for(let i=0;i<4;i++){
     const rem=await api('practice51','GET',{expectedUser:id});if(me?.id!==id)return false;
     const start=read(k,{}),prefs=planPrefs40(),combined=merge(start,rem.state);
     if(!combined.plan[0])combined.plan=[1,tracks30.includes(prefs?.track)?prefs.track:'beginner',[1,2,3].includes(prefs?.goal)?prefs.goal:1];
     if(JSON.stringify(merge(rem.state))!==JSON.stringify(combined)||!rem.revision){
      const response=await api('practice51','PUT',{expectedUser:id,revision:rem.revision,state:combined});
      if(me?.id!==id)return false;if(response.conflict)continue
     }
     if(JSON.stringify(start)!==JSON.stringify(read(k,{})))continue;
     write(k,combined);write(deviceKey33('plan40'),{track:combined.plan[1],goal:combined.plan[2]});write(dirty,false);lastPull=stamp();status='ok';
     if(['profile','account','conversation','practice','home'].includes(screen)&&!lab50?.active()&&!document.activeElement?.matches('input,textarea,select')&&JSON.stringify(start)!==JSON.stringify(combined))render();
     return true
    }
   }catch{}
   status='wait';return false
  })();flight=promise;
  try{return await promise}finally{if(flight===promise)flight=null;paint()}
 }
 return {data,save,mark,merge,notice,sync,paint}
};
