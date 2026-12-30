'use strict';
// This player fetches private editorial assets only and never falls back to public files.
(async()=>{
 const panel=document.querySelector('[data-edu-audio]');if(!panel)return;
 const track=Number(panel.dataset.track),status=panel.querySelector('[data-audio-status]'),player=panel.querySelector('[data-audio-player]'),transcriptPanel=document.querySelector('[data-edu-transcript]'),transcriptText=transcriptPanel?.querySelector('[data-transcript-text]');
 let objectUrl=null,stopped=false,userId=null,timer=null;
 const loginHref='../../app.html?lang=cs#login',denied='Tato nahrávka je dostupná pouze administrátorovi a oprávněným testovacím čtenářům. / Запись доступна только администратору и читателям с разрешением.';
 function lock(message,login=false){
  stopped=true;clearInterval(timer);player.pause();player.removeAttribute('src');player.load();player.hidden=true;
  if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null;
  if(transcriptPanel)transcriptPanel.hidden=true;if(transcriptText)transcriptText.textContent='';
  status.textContent=message;
  if(login){const a=document.createElement('a');a.className='btn primary';a.href=loginHref;a.textContent='Přihlásit se / Войти';status.append(document.createTextNode(' '),a)}
 }
 async function permitted(me){
  if(!me?.id||me.id!==userId)return false;if(me.role==='admin')return true;if(!me.ageConfirmed)return false;
  const [grants,books]=await Promise.all([CzechlyCloud.api('edu/grants'),CzechlyCloud.api('edu/books')]);
  return grants.some(g=>['textbook','workbook'].includes(g.book_id)&&books.some(b=>b.id===g.book_id&&b.visible));
 }
 addEventListener('storage',ev=>{if(ev.key==='czechly:cloud-session')lock(denied,true)});
 addEventListener('pagehide',()=>lock(denied,true));addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()});
 try{
  if(!Number.isInteger(track)||track<1||track>30)throw Error('Invalid audio track');
  if(!globalThis.CzechlyCloud?.trustedOrigin)throw Error('Not signed in');
  const me=await CzechlyCloud.api('me');userId=me?.id;
  if(!await permitted(me)||stopped)throw Error(me?.id?'Editorial access required':'Not signed in');
  status.textContent='Ověřuji přístup k nahrávce… / Проверяю доступ к записи…';
  const result=await CzechlyCloud.api('edu/audio','GET',{track,expectedUser:userId});
  if(stopped||result?.track!==track||!(result.bytes instanceof Uint8Array)||!result.bytes.length||typeof result.transcript!=='string'||!result.transcript.trim())throw Error('Audio unavailable');
  if(transcriptPanel&&transcriptText){transcriptText.textContent=result.transcript;transcriptPanel.hidden=false;}
  objectUrl=URL.createObjectURL(new Blob([result.bytes],{type:'audio/mpeg'}));player.src=objectUrl;player.hidden=false;
  status.textContent='Přístup ověřen. / Доступ подтверждён.';
  timer=setInterval(async()=>{try{if(!await permitted(await CzechlyCloud.api('me')))lock(denied,true)}catch{lock(denied,true)}},45000);
 }catch(error){if(!stopped)lock(error?.message==='Not signed in'?'Pro přehrávání se přihlas ke svému účtu. / Войдите в аккаунт, чтобы слушать запись.':denied,true)}
})();
