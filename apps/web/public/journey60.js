'use strict';
globalThis.createCzechly60=()=>{
 const catalog=[...globalThis.Scenes50,...globalThis.Scenes51];
 const clips=['cafe','train','interview'];
 const scene=id=>catalog.find(s=>s[0]===id);
 const name=s=>s[2][transIndex()]||s[2][0];
 const direct=id=>'https://czechly-sigma.vercel.app/?lang='+lang+'#conversation/'+id;
 const actionLabel=()=>L('Zkusit rozhovor','Начать диалог','Почати діалог','Try the dialogue');
 const link=(id,text)=>'<a class="jump60" href="#conversation/'+id+'">'+esc(text)+' <span aria-hidden="true">→</span></a>';
 const avatar=()=>'<svg class="guide60" viewBox="0 0 64 64" aria-hidden="true"><path fill="#0753c9" d="M5 26C5 1 59 1 59 26v9q0 17-28 17L15 61l2-12Q5 45 5 35Z"/><rect x="11" y="19" width="42" height="25" rx="12" fill="white"/><g fill="#071b41"><rect x="20" y="26" width="5" height="8" rx="2.5"/><rect x="39" y="26" width="5" height="8" rx="2.5"/></g><path fill="none" stroke="#071b41" stroke-linecap="round" stroke-width="2.5" d="M28 36q4 4 8 0"/><path fill="#ed1735" d="M38 5 61 2 50 19l-2-9Z"/></svg>';
 const expl={
  cafe:()=>L('Káva je v této větě předmět. Ve 4. pádě řekni „jednu kávu“. Žena řekne „chtěla bych“.','Что я хочу? В винительном падеже jedna káva меняется на jednu kávu. Женщина скажет «chtěla bych».','Що я замовляю? У знахідному відмінку jedna káva змінюється на jednu kávu. Жінка скаже «chtěla bych».','As the object of the order, jedna káva becomes jednu kávu. A woman would say “chtěla bych”.'),
  train:()=>L('Kam jedeš? Do Brna. Kde jsi? V Brně. Směr a místo vyžadují různé tvary.','Куда? Do Brna — в Брно. Где? V Brně — в Брно. После do нужен родительный падеж.','Куди? Do Brna — до Брна. Де? V Brně — у Брні. Після do потрібен родовий відмінок.','Use do Brna for your destination. Use v Brně when you are already in Brno.'),
  interview:()=>L('Po „chci“ následuje infinitiv. Zkus „chci využít“ nebo zdvořilejší „rád bych využil“.','После chci нужен инфинитив. Скажи «chci využít» или мягче «rád bych využil».','Після chci вживай інфінітив. Скажи «chci využít» або м’якше «rád bych využil».','Follow chci with an infinitive. Chci využít means “I want to use”. Rád bych využil means “I would like to use”.')
 };
 function tutor(){
  return '<div class="guideRow60">'+avatar()+'<div><b>Čenda · '+esc(L('průvodce','помощник','помічник','guide'))+'</b><p>'+esc(L('Vyber větu, kterou chceš rozebrat.','Выбери фразу для разбора.','Обери фразу для розбору.','Choose a sentence to explore.'))+'</p></div></div><div class="picks60">'+clips.map(id=>btn(scene(id)[3][0][1],'jExplain:'+id,'outline small')).join('')+'</div><div id="tip60" aria-live="polite"></div>'
 }
 function player(id){
  if(!clips.includes(id))return '';
  const row=scene(id)[3][0];
  return '<details class="movie60"><summary>▶ &nbsp;'+esc(L('Přehrát ukázku','Смотреть пример','Подивитися приклад','Play example'))+' · CZ / RU</summary><video controls playsinline preload="none" poster="reels60/'+id+'.webp" aria-label="'+esc(name(scene(id)))+'" src="reels60/'+id+'.mp4"></video><p lang="cs">'+esc(row[0])+'<br>'+esc(row[1])+'</p><small>'+esc(L('Pokud se video nenačte, můžeš pokračovat podle textu.','Если видео не загрузилось, продолжай по тексту.','Якщо відео не завантажилося, продовжуй за текстом.','If the video does not load, continue with the text.'))+'</small></details>'
 }
 function shelf(posts=false){
  const done=lab50.data().scenes;
  return '<div class="section-title"><h2>'+esc(L('Čeština v situacích','Чешский в жизни','Чеська в житті','Real-life Czech'))+'</h2>'+(posts?'':btn(t('posts'),'go:posts','ghost small'))+'</div><div class="series60">'+clips.map((id,i)=>{
   const s=scene(id);
   return '<article class="watch60"><a href="#conversation/'+id+'"><img width="720" height="490" alt="" src="reels60/'+id+'.webp"><span>'+s[1]+' · 0'+(i+1)+(done.includes(id)?' ✓':'')+'</span><h3>'+esc(name(s))+'</h3></a><p lang="cs">'+esc(s[3][0][0])+'</p>'+link(id,actionLabel())+(posts?player(id):'')+'</article>'
  }).join('')+'</div>'
 }
 function plan(){
  const p=lab50.data(),done=new Set(p.scenes),miss=(p.miss||[]).find(x=>x.startsWith('s/')&&scene(x.split('/')[1]));
  const band={beginner:'A',advanced:'B',profi:'C'}[planPrefs40().track]||'A';
  const first=miss?.split('/')[1]||clips.find(id=>scene(id)[1][0]===band&&!done.has(id))||catalog.find(s=>s[1][0]===band&&!done.has(s[0]))?.[0]||catalog.find(s=>!done.has(s[0]))?.[0]||clips[0];
  const count=clips.filter(id=>done.has(id)).length;
  const day=Date.parse(day33(Date.now())+'T00:00:00Z');
  const weeks={};
  for(const [date,n] of Object.entries(p.scores||{})){
   const d=Date.parse(date+'T00:00:00Z');if(!Number.isFinite(d)||d>day)continue;
   const monday=d-(new Date(d).getUTCDay()+6)%7*86400000;
   weeks[monday]=(weeks[monday]||0)+10*n;
  }
  const now=weeks[day-(new Date(day).getUTCDay()+6)%7*86400000]||0;
  const best=Math.max(0,...Object.values(weeks));
  return '<section class="card plan60"><div class="guideRow60">'+avatar()+'<div><small>Čenda · '+esc(miss?L('Zopakuj si','Повтори','Повтори','Review'):L('Další krok','Следующий шаг','Наступний крок','Next step'))+'</small>'+link(first,name(scene(first)))+'</div></div><div><b>'+count+' / 3</b> '+esc(L('videolekce','видеоурока','відеоуроки','video lessons'))+(count===3?' ✓':'')+'<progress max="3" value="'+count+'"></progress></div><div><strong>'+now+' XP</strong> '+esc(L('tento týden','за неделю','за тиждень','this week'))+'<br><small>'+esc(L('Týdenní rekord','Личный рекорд за неделю','Рекорд за тиждень','Weekly best'))+' · '+best+' XP</small></div></section>'
 }
 function builder(r){
  if(!r.id.startsWith('s/'))return '';
  const words=r.model.trim().split(/\s+/);
  if(words.length<2)return '';
  const order=words.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){const j=(r.id.charCodeAt(i%r.id.length)*17+i*7)%i;[order[i],order[j]]=[order[j],order[i]]}
  return '<details class="build60"><summary>'+esc(L('Sestavit odpověď ze slov','Собрать ответ из слов','Скласти відповідь зі слів','Build an answer from words'))+'</summary><div class="picks60" lang="cs">'+order.map(i=>btn(words[i],'jPick:'+i,'outline small')).join('')+'</div>'+btn(L('Smazat odpověď','Очистить ответ','Очистити відповідь','Clear answer'),'jClear','ghost small')+'</details>'
 }
 function help(r,f){
  const id=r.id.split('/')[1];if(!r.id.startsWith('s/')||!clips.includes(id)||!r.id.endsWith('/0'))return '';
  const tip=id==='train'?L('Po předložce do použij 2. pád. Brno → do Brna, Praha → do Prahy.','После do нужен родительный падеж. Brno → do Brna, Praha → do Prahy.','Після do потрібен родовий відмінок. Brno → do Brna, Praha → do Prahy.','Use the genitive after do. Brno → do Brna, Praha → do Prahy.'):id==='cafe'?L('Změň objednávku. Co řekneš, když chceš čaj? „Chtěl bych jeden čaj, prosím.“','А если заказать чай? Вместо «jednu kávu» скажи «jeden čaj».','А якщо замовити чай? Замість «jednu kávu» скажи «jeden čaj».','What if you want tea? Swap “jednu kávu” for “jeden čaj”.'):expl[id]();
  return (f?'<div class="guideRow60">'+avatar()+'<p>'+esc(tip)+'</p></div>':'')+player(id)
 }
 function pause(except){root.querySelectorAll?.('.movie60 video').forEach(v=>{if(v!==except)v.pause()})}
 root.addEventListener('play',e=>{if(e.target.matches?.('.movie60 video')){stop41();lab50.beforeAudio();pause(e.target)}},true);
 root.addEventListener('toggle',e=>{if(e.target.matches?.('.movie60')&&!e.target.open)e.target.querySelector('video')?.pause()},true);
 function syncTokens(){
  const field=$('#draft50');if(!field)return;
  const words=field.value.trim().split(/\s+/);
  root.querySelectorAll?.('.build60 [data-act^="jPick:"]').forEach(b=>{const i=words.indexOf(b.textContent);b.disabled=i>=0;if(i>=0)words.splice(i,1)})
 }
 root.addEventListener('input',e=>{if(e.target.id==='draft50')syncTokens()});
 const shortcode=s=>String(s||'').trim().match(/^https:\/\/(?:www\.)?instagram\.com\/reel\/([A-Za-z0-9_-]{5,30})\/?(?:\?[^#\s]*)?$/)?.[1]||'';
 const instagram=code=>'https://www.instagram.com/reel/'+code+'/';
 let records=[],owner=null,selected='cafe',loaded=false;
 const staff=()=>cloudMode&&online&&me?.id&&['admin','editor'].includes(me.role);
 async function load(){
  const key=staff()?me.id:null;
  records=[];owner=null;loaded=false;
  if(!key)return;
  try{const rows=await api('admin/reels60');if(key===me?.id&&staff()){records=rows;owner=key;loaded=true}}catch{}
 }
 async function publicList(){
  const slot=$('#public60');if(!slot||!cloudMode||!online)return;
  try{
   const rows=await api('reels60');if(slot!==$('#public60'))return;
   slot.innerHTML=rows.filter(x=>scene(x.scene)&&/^[A-Za-z0-9_-]{5,30}$/.test(x.code)).map(x=>'<div class="card links60">'+link(x.scene,name(scene(x.scene)))+'<a class="jump60" target="_blank" rel="noopener noreferrer" href="'+instagram(x.code)+'">Instagram ↗</a></div>').join('')
  }catch{}
 }
 const ready=()=>staff()&&owner===me.id&&loaded;
 function edit(){
  const row=ready()?records.find(r=>r.scene===selected):null;
  return '<label>'+esc(L('Odkaz na cvičení','Ссылка на задание','Посилання на вправу','Exercise link'))+'<input class="field" id="url60" readonly value="'+esc(direct(selected))+'"></label><div class="links60">'+btn(L('Kopírovat','Копировать','Копіювати','Copy'),'jCopy','outline small')+btn(L('Stáhnout QR kód','Скачать QR-код','Завантажити QR-код','Download QR code'),'jQR','outline small')+link(selected,actionLabel())+'</div>'+
  (ready()?'<label>Instagram Reel<input class="field" id="post60" type="url" placeholder="https://www.instagram.com/reel/…" value="'+(row?esc(instagram(row.code)):'')+'"></label><label><input id="show60" type="checkbox" '+(row?.visible?'checked':'')+'> '+esc(L('Zobrazit v příspěvcích','Показать в публикациях','Показати в дописах','Show in Posts'))+'</label>'+btn(t('save'),'jSave','small'):'<p>'+esc(L('Ukládání odkazů na Instagram není dostupné.','Сохранение ссылок Instagram недоступно.','Збереження посилань Instagram недоступне.','Saving Instagram links is unavailable.'))+'</p>')+'<div role="status" id="status60"></div>'
 }
 function admin(){
  return '<details class="card manager60"><summary>'+esc(L('Rozhovory a videa','Диалоги и видео','Діалоги та відео','Dialogues and videos'))+'</summary><label>'+esc(t('conversation'))+'<select id="scene60" class="field">'+catalog.map(s=>'<option value="'+s[0]+'" '+(selected===s[0]?'selected':'')+'>'+s[1]+' · '+esc(name(s))+(ready()&&records.some(r=>r.scene===s[0]&&r.visible)?' ✓':'')+'</option>').join('')+'</select></label><div id="edit60">'+edit()+'</div></details>'
 }
 root.addEventListener('change',e=>{if(e.target.id==='scene60'&&scene(e.target.value)){selected=e.target.value;$('#edit60').innerHTML=edit()}});
 function drawQR([n,encoded],canvas){
  const bits=atob(encoded),size=24;
  if(!Number.isInteger(n)||n<21||n>177||bits.length!==Math.ceil(n*n/8))throw Error('Invalid QR');
  canvas.width=canvas.height=(n+8)*size;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#071a3e';
  for(let i=0;i<n*n;i++)if(bits.charCodeAt(i>>3)&(1<<(i%8)))ctx.fillRect(((i%n)+4)*size,(Math.floor(i/n)+4)*size,size,size);
  return canvas
 }
 async function action(op,id,b){
  if(op==='jPick'||op==='jClear'){
   const f=$('#draft50');if(!f||f.readOnly)return;
   f.value=op==='jClear'?'':(f.value.trim()+' '+b.textContent).trim().slice(0,400);f.dispatchEvent(new Event('input',{bubbles:true}));return
  }
  if(op==='jExplain'&&clips.includes(id)){
   $('#tip60').innerHTML='<div class="card"><p>'+esc(expl[id]())+'</p>'+link(id,actionLabel())+'</div>';return
  }
  if(op==='jQR'){
   const key=selected,locale=lang,status=$('#status60');
   b.disabled=true;
   try{
    const response=await fetch('./reels60/qr-'+locale+'.json',{credentials:'omit'});
    if(!response.ok)throw Error('QR unavailable');
    const matrix=(await response.json())[key];
    if(!b.isConnected||key!==selected||lang!==locale)return;
    const a=document.createElement('a');a.download='Czechly-'+key+'-'+locale+'.png';
    a.href=drawQR(matrix,document.createElement('canvas')).toDataURL('image/png');a.click()
   }catch{status.textContent=L('QR kód se nepodařilo načíst. Zkopíruj odkaz.','Не удалось загрузить QR-код. Скопируй ссылку.','Не вдалося завантажити QR-код. Скопіюй посилання.','QR code unavailable. Copy the link.')}finally{b.disabled=false}
   return
  }
  if(op==='jCopy'){const f=$('#url60');if(!f)return;f.select();try{await navigator.clipboard.writeText(f.value);$('#status60').textContent=L('Zkopírováno','Скопировано','Скопійовано','Copied')}catch{f.focus();f.select()}return}
  if(op==='jSave'&&ready()){
   const status=$('#status60'),code=shortcode($('#post60').value),visible=$('#show60').checked,item={scene:selected,code,visible},key=owner;
   if(!code){status.textContent=L('Vlož odkaz na Instagram Reel.','Вставь ссылку на Instagram Reel.','Встав посилання на Instagram Reel.','Paste an Instagram Reel link.');return}
   b.disabled=true;
   try{await api('admin/reels60','POST',item);if(ready()&&owner===key){records=records.filter(r=>r.scene!==item.scene).concat(item);status.textContent=L('Uloženo','Сохранено','Збережено','Saved');const option=$('#scene60')?.querySelector('option[value="'+item.scene+'"]');if(option)option.textContent=option.textContent.replace(/ ✓$/,'')+(visible?' ✓':'')}}
   catch{status.textContent=L('Změny se neuložily.','Не удалось сохранить.','Не вдалося зберегти.','Changes were not saved.')}finally{b.disabled=false}
  }
 }
 return {shelf,plan,drawQR,player,help,builder,tutor,action,pause,shortcode,load,admin,publicList,direct,syncTokens}
};
