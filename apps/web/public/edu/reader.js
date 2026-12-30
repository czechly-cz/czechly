const {e,t,api,title}=globalThis.CzechlyEDU;
const q=new URLSearchParams(location.search),lang=['cs','ru','uk','en'].includes(q.get('lang'))?q.get('lang'):'cs',id=q.get('book');
const tr=i=>e(t(lang,i)),root=document.querySelector('#reader'),back=q.get('from')==='edu'||location.hostname==='czechly-edu.vercel.app'?'./index.html?lang='+lang:'../app.html?lang='+lang+'#books',data={book_id:id};
document.documentElement.lang=lang;
try{if(JSON.parse(localStorage.getItem('czechly:theme33'))==='dark')document.body.dataset.theme='dark'}catch{}
let doc=null,loading=null,b=null,me=null,page=1,bookmarks=[],notes={},renderTask=null,renderEpoch=0,zoom=1,stopped=false,saveQueue=Promise.resolve(),heartbeat=null;
const el=s=>root.querySelector(s),btn=(label,action)=>'<button type="button" class="edu-btn" data-r="'+action+'">'+label+'</button>';
// Distinguish auth failures from document/renderer errors without exposing tokens or server payloads.
const messages={
 cs:{auth:'Přihlas se ke svému účtu a zkus knihu otevřít znovu.',access:'Pro tuto publikaci nemáš potvrzený přístup. Pokud jsi testovací čtenář, obrať se na administrátora.',download:'Nepodařilo se načíst soubor knihy. Zkontroluj internet a zkus to znovu.',pdf:'Knihu se podařilo stáhnout, ale čtečka ji nedokázala otevřít. Zkus obnovit stránku nebo aktualizovat prohlížeč.',retry:'Zkusit znovu',loading:'Načítáme zabezpečenou publikaci…',changed:'Přihlášení nebo přístup se změnil. Otevři publikaci znovu.'},
 ru:{auth:'Войдите в аккаунт и попробуйте открыть книгу снова.',access:'Нет подтверждённого доступа к изданию. Обратитесь к администратору.',download:'Не удалось загрузить книгу. Проверьте интернет и повторите попытку.',pdf:'Книга загружена, но не открылась. Обновите страницу или браузер.',retry:'Повторить',loading:'Загружаем защищённое издание…',changed:'Сеанс или доступ изменился. Откройте книгу снова.'},
 uk:{auth:'Увійдіть у свій акаунт і спробуйте відкрити книжку знову.',access:'Немає підтвердженого доступу до видання. Зверніться до адміністратора.',download:'Не вдалося завантажити книжку. Перевірте інтернет і спробуйте ще раз.',pdf:'Книжку завантажено, але не вдалося відкрити. Оновіть сторінку або браузер.',retry:'Спробувати знову',loading:'Завантажуємо захищене видання…',changed:'Сеанс або доступ змінився. Відкрийте книжку знову.'},
 en:{auth:'Sign in to your account and try opening the book again.',access:'You do not have confirmed access to this edition. Contact the administrator.',download:'The book could not be loaded. Check your internet connection and try again.',pdf:'The book downloaded but the reader could not open it. Reload or update your browser.',retry:'Try again',loading:'Loading protected publication…',changed:'Your session or access changed. Open the book again.'}
};
const msg=messages[lang];
function stop(reason='changed'){
 stopped=true;clearInterval(heartbeat);renderEpoch++;
 try{renderTask?.cancel();loading?.destroy()}catch{}
 doc=null;root.innerHTML='<header class="edu-reader-top"><a class="edu-btn" href="'+back+'">‹ '+tr(41)+'</a></header><section class="edu-reader-error"><h2>'+tr(52)+'</h2><p>'+e(msg[reason]||msg.changed)+'</p><p>'+tr(53)+'</p><p class="edu-reader-recovery"><button type="button" class="edu-btn primary" id="edu-retry">'+e(msg.retry)+'</button> '+(reason==='auth'||reason==='changed'?'<a class="edu-btn" href="../app.html?lang='+lang+'#login">'+tr(11)+'</a>':'')+'</p><small>EDU-'+e(reason.toUpperCase())+'</small></section>';
 el('#edu-retry').onclick=()=>location.reload();
}

function shell(){
 root.innerHTML='<header class="edu-reader-top"><a class="edu-btn" href="'+back+'">‹ '+tr(41)+'</a><h1>Czechly EDU · '+e(title(b,lang))+'</h1><small>A1–B1 · v'+e(b.version)+'</small></header><p class="edu-notice">'+tr(54)+'</p><section class="edu-panel edu-reader-controls" style="display:flex">'+btn('‹ '+tr(43),'prev')+'<label>'+tr(42)+' <input class="edu-input" id="page" type="number" min="1" max="'+doc.numPages+'" value="'+page+'"> / '+doc.numPages+'</label>'+btn(tr(44)+' ›','next')+'<select class="edu-input" id="zoom" aria-label="Zoom"><option value="1">100% · Fit</option><option value="1.25">125%</option><option value="1.5">150%</option><option value="2">200%</option></select>'+btn(tr(45),'bookmark')+'</section><div class="edu-reader-area"><div><div class="edu-reader-paper"><canvas aria-label="'+tr(42)+'"></canvas></div><div class="edu-panel edu-reader-links" id="links" hidden></div></div><aside class="edu-reader-side"><section class="edu-panel"><details open><summary>'+({cs:'Obsah knihy',ru:'Содержание',uk:'Зміст',en:'Contents'}[lang])+'</summary><div id="outline" class="edu-reader-list"></div></details></section><section class="edu-panel"><h3>'+tr(47)+'</h3><div id="bookmarks" class="edu-reader-list"></div></section><section class="edu-panel"><h3>'+tr(48)+'</h3><textarea class="edu-input" id="note" maxlength="1500" aria-label="'+tr(48)+'"></textarea>'+btn(tr(49),'note')+'<p class="edu-status" id="status" role="status"></p></section><section class="edu-panel"><details><summary>'+tr(51)+'</summary><div id="text" class="edu-reader-text"></div></details><p><small>'+tr(53)+'</small></p><p><small>'+tr(58)+'</small></p>'+btn(tr(56),'reset')+'</section></aside></div>';
}
function save(){
 if(stopped||!doc)return;
 const payload={...data,expectedUser:me.id,version:b.version,page,bookmarks:[...bookmarks],notes:{...notes}};
 saveQueue=saveQueue.catch(()=>{}).then(async()=>{if(stopped)return;try{await api('edu/reading','PUT',payload);if(el('#status'))el('#status').textContent=t(lang,37)}catch{if(el('#status'))el('#status').textContent=t(lang,38)}});
}
function controls(){
 el('#page').value=page;
 el('#note').value=notes[page]||'';
 el('[data-r=prev]').disabled=page===1;el('[data-r=next]').disabled=page===doc.numPages;
 el('[data-r=bookmark]').textContent=t(lang,bookmarks.includes(page)?46:45);
 el('#bookmarks').innerHTML=bookmarks.sort((a,b)=>a-b).map(n=>btn(tr(42)+' '+n,'goto:'+n)).join('')||'—';
}
async function render(){
 if(stopped)return; let seq=++renderEpoch; const current=page;
 try{renderTask?.cancel();if(renderTask)await renderTask.promise.catch(()=>{})}catch{}
 if(seq!==renderEpoch||stopped)return;
 controls();const canvas=el('canvas'),paper=el('.edu-reader-paper');
 try{
  const p=await doc.getPage(current);
  if(seq!==renderEpoch||stopped)return;
  const natural=p.getViewport({scale:1}),fit=Math.min(900,Math.max(180,paper.clientWidth-26))/natural.width,viewport=p.getViewport({scale:fit*zoom});
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(viewport.width*dpr);canvas.height=Math.round(viewport.height*dpr);canvas.style.width=viewport.width+'px';
  renderTask=p.render({canvas,viewport,transform:dpr===1?undefined:[dpr,0,0,dpr,0,0]});
  await renderTask.promise;
  if(seq!==renderEpoch||stopped)return;
  const [text,ann]=await Promise.all([p.getTextContent(),p.getAnnotations()]);
  if(seq!==renderEpoch||stopped)return;
  el('#text').textContent=text.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('');
  const links=[...new Set(ann.flatMap(a=>{try{const u=new URL(a.url);return u.protocol==='https:'&&['czechly-sigma.vercel.app','czechly-cz.github.io'].includes(u.hostname)?[u.href]:[]}catch{return []}}))];
  el('#links').hidden=!links.length;el('#links').innerHTML='<h3>'+tr(50)+'</h3>'+links.map(u=>'<a class="edu-btn" href="'+e(u)+'" target="_blank" rel="noopener noreferrer">'+e(new URL(u).pathname.split('/').pop()||t(lang,19))+' ↗</a>').join('');
 }catch(err){if(seq===renderEpoch&&!stopped&&err?.name!=='RenderingCancelledException'){el('#status').textContent=t(lang,38);console.error('EDU page rendering failed',err?.name)}}
}
function go(n){
 if(!doc||stopped)return;
 const next=Math.max(1,Math.min(doc.numPages,Math.trunc(Number(n))||page));
 if(next===page){controls();return}
 page=next;void render();save();
}
root.addEventListener('click',ev=>{
 const a=ev.target.closest('[data-r]')?.dataset.r;if(!a||stopped||!doc)return;
 if(a==='prev')go(page-1);else if(a==='next')go(page+1);else if(a.startsWith('goto:'))go(a.slice(5));
 else if(a==='bookmark'){if(bookmarks.includes(page))bookmarks=bookmarks.filter(x=>x!==page);else if(bookmarks.length<150)bookmarks.push(page);controls();save()}
 else if(a==='reset'){if(!window.confirm(t(lang,57)))return;saveQueue=saveQueue.catch(()=>{}).then(async()=>{try{await api('edu/reading','DELETE',{...data,version:b.version});if(stopped)return;page=1;bookmarks=[];notes={};void render();el('#status').textContent=t(lang,37)}catch{if(el('#status'))el('#status').textContent=t(lang,38)}})}
 else if(a==='note'){const value=el('#note').value.trim();const next={...notes};if(value)next[page]=value;else delete next[page];if(new TextEncoder().encode(JSON.stringify(next)).length>20000){el('#status').textContent=t(lang,38);return}notes=next;save()}
});
root.addEventListener('change',ev=>{if(ev.target.id==='page')go(ev.target.value);if(ev.target.id==='zoom'){zoom=Number(ev.target.value);void render()}});
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(doc&&!stopped)void render()},200)});
window.addEventListener('storage',ev=>{if(ev.key==='czechly:cloud-session')stop()});
window.addEventListener('pagehide',()=>{stopped=true;clearInterval(heartbeat);try{renderTask?.cancel();loading?.destroy()}catch{};root.replaceChildren()});window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()});
async function start(){
 let stage='auth';
 try{
  if(!['textbook','workbook','dictionary'].includes(id)||!CzechlyCloud.trustedOrigin)throw Error('Unavailable');
  me=await api('me');if(!me?.id)throw Error('Not signed in');data.expectedUser=me.id;
  stage='download';root.querySelector('p').textContent=msg.loading;
  const result=await api('edu/open','POST',data);if(result.userId!==me.id||stopped)throw Error('Access changed');
  b=result.book;stage='pdf';
  const pdfjs=await import('./vendor/pdf.min.mjs?v=76');
  pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs?v=76',import.meta.url).href;
  if(stopped)return;
  loading=pdfjs.getDocument({data:result.bytes,isEvalSupported:false,useSystemFonts:true,enableXfa:false,disableFontFace:false});
  doc=await loading.promise;
  if(stopped||doc.numPages!==b.pages)throw Error('Edition mismatch');
  try{const saved=await api('edu/reading','GET',{...data,version:b.version});if(saved){page=Math.min(doc.numPages,Math.max(1,Number(saved.page)||1));bookmarks=Array.isArray(saved.bookmarks)?[...new Set(saved.bookmarks.filter(n=>Number.isInteger(n)&&n>=1&&n<=doc.numPages))].slice(0,150):[];notes=Object.fromEntries(Object.entries(saved.notes||{}).filter(([k,v])=>/^\d{1,4}$/.test(k)&&typeof v==='string'&&v.length<=1500))}}catch{}
  if(stopped)return;
  shell();await render();save();
  try{const items=await doc.getOutline()||[];const links=[];for(const item of items){const dest=typeof item.dest==='string'?await doc.getDestination(item.dest):item.dest;if(!Array.isArray(dest)||!dest[0])continue;const n=typeof dest[0]==='number'?dest[0]+1:await doc.getPageIndex(dest[0])+1;if(n>=1&&n<=doc.numPages)links.push(btn(e(item.title),'goto:'+n))}if(!stopped)el('#outline').innerHTML=links.join('')||'—'}catch{}
  // Recheck the live grant and edition regularly. It cannot retroactively erase data already seen.
  heartbeat=setInterval(async()=>{try{const u=await api('me');if(u.id!==me.id)throw Error('Session changed');const catalog=await api('edu/books');const current=catalog.find(x=>x.id===id);if(!current||current.file_path!==b.file_path||current.database_asset!==b.database_asset||current.version!==b.version||(u.role!=='admin'&&(!current.visible||!u.ageConfirmed||!(await api('edu/grants')).some(g=>g.book_id===id))))throw Error('Access changed')}catch{stop()}},60000);
 }catch(err){
  if(stopped)return;
  const reason=stage==='download'&&([401,403].includes(err?.status)||['Editorial access required','Book unavailable'].includes(err?.message))?'access':stage;
  console.warn('EDU reader failed',reason,err?.name||'Error');
  stop(reason);
 }
}
void start();
