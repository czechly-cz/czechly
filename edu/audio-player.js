'use strict';
(()=> {
 const panel=document.querySelector('[data-edu-audio]');
 if(!panel)return;
 const track=Number(panel.dataset.track);
 const status=panel.querySelector('[data-audio-status]');
 const player=panel.querySelector('[data-audio-player]');
 const transcriptPanel=document.querySelector('[data-edu-transcript]');
 const transcriptText=transcriptPanel?.querySelector('[data-transcript-text]');
 let objectUrl=null;
 const loginHref='../../app.html?lang=cs#login';
 function statusText(value){status.textContent=value}
 function loginLink(){
  const link=document.createElement('a');
  link.className='btn primary';link.href=loginHref;
  link.textContent='Přihlásit se / Войти';
  status.append(document.createTextNode(' '),link);
 }
 async function start(){
  if(!Number.isInteger(track)||track<1||track>30){statusText('Neplatná stopa. / Неверная запись.');return}
  if(!globalThis.CzechlyCloud?.trustedOrigin||typeof globalThis.CzechlyCloud.api!=='function'){
   statusText('Přehrávání je dostupné na oficiálním webu Czechly. / Воспроизведение доступно на официальном сайте Czechly.');
   return;
  }
  try{
   await CzechlyCloud.api('me');
   statusText('Ověřuji přístup k nahrávce… / Проверяю доступ к записи…');
   const result=await CzechlyCloud.api('edu/audio','GET',{track});
   if(result?.track!==track||!(result.bytes instanceof Uint8Array)||!result.bytes.length||typeof result.transcript!=='string'||!result.transcript.trim())throw Error('Audio unavailable');
   if(transcriptPanel&&transcriptText){transcriptText.textContent=result.transcript;transcriptPanel.hidden=false;}
   objectUrl=URL.createObjectURL(new Blob([result.bytes],{type:'audio/mpeg'}));
   player.src=objectUrl;player.hidden=false;
   statusText('Přístup ověřen. / Доступ подтверждён.');
  }catch(error){
   if(error?.message==='Not signed in'||[401,403].includes(error?.status)){
    statusText('Pro přehrávání se přihlas ke svému účtu. / Войдите в аккаунт, чтобы слушать запись.');
    loginLink();
   }else{
    statusText('Tato nahrávka je dostupná pouze administrátorovi a oprávněným testovacím čtenářům. / Запись доступна только администратору и читателям с разрешением.');
   }
  }
 }
 window.addEventListener('pagehide',()=>{if(objectUrl)URL.revokeObjectURL(objectUrl)},{once:true});
 void start();
})();
