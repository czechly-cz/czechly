'use strict';
// All public content is maintained here or in scenes.js. Instagram is linked, never embedded.
globalThis.createExtra51=()=>{
 const local=a=>a[transIndex()]||a[0], scene=id=>Scenes51.find(x=>x[0]===id);
 let topic='',limit=24,round=null;
 const topics=Life51;
 const signs=['01','02','03','04','05','06','07','08'];
 const street='<svg aria-hidden="true" viewBox="0 0 280 146" fill="none"><circle cx="185" cy="58" r="52" fill="#ffdb9a"/><path d="M1 137H279" stroke="#90b5fc" stroke-width="2"/><path d="M99 48L140 10L181 48Z" fill="#f34148"/><path d="M106 48H174V136H106Z" fill="#dbe8ff"/><path d="M172 74L209 40L246 74Z" fill="#abc7f7"/><path d="M177 74H241V136H177Z" fill="#fff"/><path d="M18 88H90V136H18Z" fill="#769eea"/><path d="M14 85L26 58H82L94 85Z" fill="#fff"/><g stroke="#162e5a" stroke-width="9" stroke-dasharray="11 9"><path d="M119 60H167M119 79H167M119 98H167M186 86H232M186 103H232M30 101H82M30 120H82"/></g><path d="M132 136V115A8 8 0 0 1 148 115V136" fill="#e52b43"/><g stroke="#fff" stroke-width="2"><path d="M262 86V136M9 34H45M54 34H70M200 14H241"/></g><path fill="#f34148" d="M247 70H277V96H247Z"/><path stroke="#fff" stroke-width="3" d="M252 83H272M264 76L271 83L264 90"/></svg>';
 const wrap=(h,body)=>'<section class="card zone51"><h2>'+esc(h)+'</h2>'+body+'</section>';
 const sheet=o=>'<a class="button outline small" href="./pdf/czechly-life-'+o.key+'.pdf" target="_blank" rel="noopener">'+esc(local(o.name))+' · PDF ↗</a>';
 function pdfs(){return wrap(t('life'),'<div class="row">'+topics.map(sheet).join('')+'</div>')}
 const intro=()=>L('Vyber situaci, vyzkoušej si rozhovor a napiš krátkou zprávu.','Выбери ситуацию, потренируй диалог и напиши короткое сообщение.','Вибери ситуацію, потренуй діалог і напиши коротке повідомлення.','Choose a situation, practice a conversation and write a short message.');
 function promo(){return '<div class="card strip51"><div><h2>'+esc(t('life'))+'</h2><p>'+esc(intro())+'</p></div>'+btn(t('start')+' →','go:life')+'</div>'}
 const messages={
  office:['Dobrý den, kde mohu podat žádost?','podat','podat žádost · submit an application'],
  doctor:['Dobrý den, potřebuji změnit termín prohlídky.','změnit','změnit termín · reschedule'],
  work:['Dobrý den, potvrzuji účast na pohovoru.','účast','potvrdit účast · confirm attendance'],
  flat:['Dobrý den, mám zájem o prohlídku bytu.','zájem','mít zájem o · be interested in'],
  phone:['Teď nemůžu mluvit, zavolám ti později.','později','později · later'],
  school:['Dobrý den, do kdy máme odevzdat úkol?','odevzdat','odevzdat úkol · turn in homework'],
  casual:['Ahoj, přijdu o deset minut později.','minut','deset minut · ten minutes'],
  extra:['Vlak má zpoždění, přestup nestihnu.','zpoždění','mít zpoždění · be delayed']
 };
 const msg=()=>L('Krátká zpráva','Короткое сообщение','Коротке повідомлення','Short message');
 function messageRow(id){
  const o=topics.find(x=>x.key===id);if(!o)return;
  const [model,word,help]=messages[id],gap=model.replace(word,'____');
  return {id:'w/'+id+'/0',level:'A2',kind:'talk',place:o.name,cue:gap,goal:['Doplň chybějící slovo nebo napiš celou zprávu.','Вставь слово или напиши всё сообщение.','Встав слово або напиши все повідомлення.','Fill in the missing word or type the entire message.'].map(x=>x+' ('+word[0]+'…)'),model,variants:[word],hint:o.note.map(x=>help+' · '+x)}
 }
 function origin(id){
  const o=topics.find(t=>t.ids.includes(id)||id==='msg-'+t.key);
  return o?btn('‹ '+local(o.name),'zReturn:'+o.key,'ghost small'):''
 }
 function life(){
  const o=topics.find(x=>x.key===topic),p=sync51.data();
  if(!o)return '<header class="street51"><div><small>CZECHLY &nbsp; / &nbsp; A1 – C2</small><h1>'+esc(t('life'))+'</h1><p>'+esc(intro())+'</p></div>'+street+'</header><div class="topics51">'+topics.map((x,i)=>{
   const n=x.ids.filter(id=>p.scenes.includes(id)).length,levels=[...new Set(x.ids.map(id=>scene(id)[1]))];
   return '<button class="card area51" data-act="zTopic:'+x.key+'"><span><small>'+signs[i]+' &nbsp; / &nbsp; '+levels[0]+(levels.length>1?' – '+levels.at(-1):'')+'</small><b>↗</b></span><strong>'+esc(local(x.name))+'</strong><span lang="cs">'+esc(x.words.map(w=>w[0]).join(' · '))+'</span><span><progress max="'+x.ids.length+'" value="'+n+'"></progress>'+n+' / '+x.ids.length+'</span></button>'
  }).join('')+'</div>';
  return '<div class="strip51">'+btn('‹ '+t('life'),'zBack','ghost small')+sheet(o)+'</div><h1>'+esc(local(o.name))+'</h1><p class="tip51">'+esc(local(o.note))+'</p>'+
   '<div class="grid3">'+o.words.map(w=>'<article class="card"><strong lang="cs">'+esc(w[0])+'</strong><p>'+esc(lang==='cs'?w[3]:local(w))+'</p><div class="row">'+speakButton(w[0])+saveBtn33(w[0])+'</div></article>').join('')+'</div>'+
   '<h2>'+esc(t('conversation'))+'</h2><div class="topics51">'+o.ids.map(id=>{
    const [,level,title,turns]=scene(id);
    return '<button class="card area51" data-act="xScene:'+id+'"><span><small>'+level+'</small><b>'+(p.scenes.includes(id)?'✓':'→')+'</b></span><strong lang="cs">'+esc(title[0])+'</strong><span lang="cs">'+esc(turns[0][0])+'</span></button>'
   }).join('')+'<button class="card area51 write51" data-act="xMessage:'+o.key+'"><span><small>A2</small><b>'+(p.scenes.includes('msg-'+o.key)?'✓':'→')+'</b></span><strong>'+esc(msg())+'</strong><span>'+esc(messageRow(o.key).cue)+'</span></button></div>'
 }
 function posts(){
  const profile='https://www.instagram.com/czechly.cz/';
  const items=[
   ['DhbKTSDga61','Ahoj','Говори по-чешски без страха',L('Seznam se s Czechly','Знакомство с Czechly','Знайомство з Czechly','Meet Czechly')],
   ['DhbfBxlAADJ','Aa','Jak postavit českou větu',L('Pořadí slov ve větě','Порядок слов в предложении','Порядок слів у реченні','Czech word order')],
   ['DhafBXCA01G','!','Ahoj! = Привет!',L('Neformální pozdrav','Неформальное приветствие','Неформальне привітання','An informal greeting')]
  ];
  return '<header class="strip51"><h1>'+esc(t('posts'))+'</h1><a href="'+profile+'" target="_blank" rel="noopener noreferrer" class="button outline">@czechly.cz ↗</a></header>'+(globalThis.createCzechly60?six.shelf(true):'')+'<div id="public60"></div><div class="grid3">'+items.map(([id,mark,title,note])=>'<a class="card post51" href="'+profile+'p/'+id+'/" target="_blank" rel="noopener noreferrer"><div aria-hidden="true">'+mark+'</div><small>26. 12. 2026 &nbsp; · &nbsp; RU</small><h2>'+esc(title)+'</h2><p>'+esc(note)+'</p><b>Instagram ↗</b></a>').join('')+'</div>'
 }
 const legacy=new Set(lex40.map(x=>x[0]));
 const bank=WordBank51.filter(x=>!legacy.has(x[0])).map(w=>[w,strip40(w.slice(0,4).join(' '))]);
 const credit='<small class="credit51"><a href="https://github.com/MethodoxTech/Multilingualism" target="_blank" rel="noopener noreferrer">Multilingualism · Wiktionary contributors</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> · Czechly</small>';
 function words(query){
  if(dictType40==='phrase')return '';
  const terms=strip40(query).trim().split(/\s+/).filter(Boolean);
  const hits=bank.filter(([w,k])=>(dictType40==='all'||dictType40===w[4])&&terms.every(z=>k.includes(z)));
  if(!hits.length)return '';
  if(terms.length)hits.sort((a,b)=>Number(strip40(b[0][0])===terms.join(' '))-Number(strip40(a[0][0])===terms.join(' ')));
  return '<div class="zone51">'+credit+'<div class="grid2">'+hits.slice(0,limit).map(([w])=>'<article class="card word51"><div><small>'+esc(cat40(w[4]))+'</small><strong lang="cs">'+esc(w[0])+'</strong><span>'+esc(lang==='cs'?w.slice(1,4).join(' · '):local(w))+'</span></div><div class="row">'+speakButton(w[0])+saveBtn33(w[0])+'</div></article>').join('')+'</div>'+(hits.length>limit?btn(L('Další slova','Ещё слова','Ще слова','Show more')+' · '+limit+' / '+hits.length,'zMore','outline'):'')+'</div>'
 }
 const icons={fox:'🦊',bear:'🐻',panda:'🐼',owl:'🦉',cat:'🐱',train:'🚋'};
 const photoKey=()=>deviceKey33('portrait51');
 function face(name){
  const photo=read(photoKey(),'');
  if(typeof photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo))return '<img class="pic51" src="'+photo+'" alt="">';
  const id=sync51.data().avatar[1];
  return Object.hasOwn(icons,id)?icons[id]:esc(name.slice(0,2).toLocaleUpperCase())
 }
 function stats(){
  const photo=read(photoKey(),''),selected=photo?'':sync51.data().avatar[1];
  return '<details class="card zone51"><summary>'+esc(L('Profilový obrázek','Фото профиля','Фото профілю','Profile picture'))+'</summary><div class="row">'+Object.entries(icons).map(([id,emoji])=>'<button class="pick51" aria-pressed="'+(selected===id)+'" data-act="zFace:'+id+'">'+emoji+'</button>').join('')+btn(L('Iniciály','Инициалы','Ініціали','Initials'),'zFace:initial','outline small')+'</div><p>'+esc(L('Fotka zůstane jen v tomto prohlížeči. Výběrem ikony ji smažeš.','Фото хранится только в этом браузере. Выбери значок, чтобы удалить его.','Фото лишається тільки в цьому браузері. Вибери значок, щоб видалити його.','Your photo stays in this browser. Choosing an icon removes it.'))+'</p><input type="file" id="photo51" accept="image/jpeg,image/png,image/webp" aria-label="'+esc(t('account'))+'"><p id="photoError51" role="status"></p></details>'
 }
 async function portrait(file){
  if(!file)return;
  const k=photoKey();let bitmap;
  try{
   if(file.size>8*1024*1024||!['image/jpeg','image/webp','image/png'].includes(file.type))throw Error();
   bitmap=await createImageBitmap(file);
   if(k!==photoKey())return;
   const c=document.createElement('canvas'),s=Math.min(bitmap.width,bitmap.height);c.width=c.height=160;
   c.getContext('2d').drawImage(bitmap,(bitmap.width-s)/2,(bitmap.height-s)/2,s,s,0,0,160,160);
   const v=c.toDataURL('image/jpeg',.84);write(k,v);if(read(k,'')!==v)throw Error();render()
  }catch{const e=$('#photoError51');if(e)e.textContent=L('Fotku nelze uložit. Zkus JPG nebo PNG do 8 MB.','Не удалось сохранить. Попробуй JPG или PNG до 8 МБ.','Не вдалося зберегти. Спробуй JPG або PNG до 8 МБ.','Could not save this photo. Try a JPG or PNG up to 8 MB.')}
  finally{bitmap?.close()}
 }
 root.addEventListener('change',e=>{if(e.target.id==='photo51')void portrait(e.target.files?.[0])});
 function chart(){
  const p=sync51.data(),now=Date.parse(day33(Date.now())+'T12:00Z'),dates=Array.from({length:30},(_,i)=>new Date(now-(29-i)*86400000).toISOString().slice(0,10));
  const xp=dates.map(k=>10*(p.scores[k]||0)),sum=a=>a.reduce((x,y)=>x+y,0),thisWeek=sum(xp.slice(-7)),last=sum(xp.slice(-14,-7)),peak=Math.max(...xp,10);
  const due=p.miss.filter(id=>id.startsWith('e/')),n=Number(due[0]?.split('/')[1].slice(6));
  return wrap(L('Trénink za 30 dní','Тренировки за 30 дней','Тренування за 30 днів','30 days of practice'),'<div class="strip51"><b>'+sum(xp)+' XP</b><span>'+xp.filter(Boolean).length+' / 30 '+esc(L('dní','дней','днів','days'))+'</span></div><div class="chart51">'+xp.map((v,i)=>'<i style="height:'+Math.max(4,100*v/peak)+'%" title="'+dates[i]+' · '+v+' XP"></i>').join('')+'</div><div class="strip51"><small>'+dates[0]+'</small><small>'+dates[29]+'</small></div><h3>'+esc(L('Překonej svůj předchozí týden','Превзойди прошлую неделю','Переверш минулий тиждень','Beat your last week'))+'</h3><div class="strip51"><span>'+esc(L('Posledních 7 dní','За 7 дней','За 7 днів','Last 7 days'))+' · '+thisWeek+' / '+(last+10)+' XP '+(thisWeek>last?'✓':'')+'</span>'+btn(t('conversation'),'go:conversation','ghost small')+'</div>'+(Number.isInteger(n)&&n>=0&&n<10?'<a class="entry51" href="./en/#lesson-'+(n+1)+'">Review English course · '+due.length+' →</a>':''))
 }
 const modes={gap:()=>L('Chybějící slovo','Пропущенное слово','Пропущене слово','Missing word'),ear:()=>L('Co slyšíš?','Что слышишь?','Що чуєш?','What do you hear?')};
 const examLabel=()=>L('Cvičná sada','Тренировочный набор','Тренувальний набір','Practice set');
 function start(code){
  const exam=['A2','B1','B2'].includes(code);if(!exam&&!Object.hasOwn(modes,code))return;
  const level={beginner:'A',advanced:'B',profi:'C'}[planPrefs40().track];
  const pool=Scenes51.filter(s=>exam?s[1]===code:s[1][0]===level).flatMap(s=>s[3].map(([cue,model,[word]],i)=>({id:'s/'+s[0]+'/'+i,cue,model,word,level:s[1]})));
  const rows=shuffle(pool).slice(0,exam?10:5).map((r,i)=>{
   const listen=code==='ear'||(exam&&i%3===1);
   const key=listen?'model':'word',answer=r[key],wrong=shuffle([...new Set(pool.map(x=>x[key]).filter(a=>a!==answer))]).slice(0,2);
   return {...r,listen,answer,opts:shuffle([answer,...wrong])}
  });
  round={code,rows,exam,i:0,correct:0,pick:null,owner:deviceKey33('round')}
 }
 const tasks={
  A2:['Napiš spolužákovi, že přijdeš později. Uveď důvod a čas.','Ahoj, ujel mi autobus. Přijdu v půl deváté.'],
  B1:['Přesuň schůzku. Omluv se, vysvětli proč a navrhni dva termíny.','Omlouvám se, ve středu mám školení. Můžeme se sejít ve čtvrtek ráno nebo v pátek odpoledne?'],
  B2:['Srovnej práci doma a v kanceláři. Zdůvodni svou volbu a uznej jednu nevýhodu.','Doma se lépe soustředím, zatímco v kanceláři snadněji proberu nápady s kolegy. Přestože mi občas chybí osobní kontakt, na psaní dávám přednost klidu doma.']
 };
 function play(){
  const {code,rows,i,correct,exam,pick}=round,r=rows[i],name=exam?examLabel()+' · '+code:modes[code]();
  const top='<section class="card zone51 round51"><div class="strip51"><strong>'+esc(name)+'</strong>'+btn('× '+L('Zavřít','Закрыть','Закрити','Close'),'zStop','outline small')+'</div>';
  if(!r)return top+'<h2>'+correct+' / '+rows.length+'</h2>'+(exam?'<p>'+esc(L('Napiš odpověď na papír a pak ji řekni nahlas. Porovnej se vzorem.','Запиши ответ и произнеси вслух. Сравни с примером.','Запиши відповідь і скажи вголос. Порівняй зі зразком.','Write an answer on paper, say it aloud and compare with the sample.'))+'</p><b lang="cs">'+esc(tasks[code][0])+'</b><details><summary>'+esc(L('Ukázka','Пример','Приклад','Sample'))+'</summary>'+esc(tasks[code][1])+'</details>':'')+btn('↻ '+name,'zRound:'+code)+'</section>';
  return top+'<p>'+r.level+' · '+(i+1)+' / '+rows.length+'</p><h2 lang="cs">'+esc(r.listen?modes.ear():r.cue)+'</h2>'+(r.listen?(speakButton(r.model)||'<details><summary>'+esc(L('Zobrazit větu','Показать фразу','Показати фразу','Show sentence'))+'</summary>'+esc(r.model)+'</details>'):'<p lang="cs">'+esc(r.model.replace(r.word,'____'))+'</p>')+'<div class="choices51">'+r.opts.map((a,j)=>'<button class="button outline '+(pick!==null?a===r.answer?'yes51':pick===j?'no51':'':'')+'" data-act="zPick:'+j+'" '+(pick!==null?'disabled':'')+'>'+esc(a)+'</button>').join('')+'</div>'+(pick!==null?'<p role="status">'+(r.opts[pick]===r.answer?'✓ '+esc(t('correct')):'↻')+' · '+esc(r.model)+'</p>'+btn(t(i===rows.length-1?'finish':'next'),'zNext'):'')+'</section>'
 }
 function prep(){
  if(round&&round.owner!==deviceKey33('round'))round=null;
  if(round?.exam)return play();
  return wrap(examLabel()+' · 10', '<p>'+esc(L('Doplňování slov, poslech a samostatný úkol se vzorem. Tyto sady jsou na procvičení bez osvědčení.','Пропуски, аудирование и задание с примером. Без сертификата.','Пропуски, аудіювання і завдання зі зразком. Без сертифіката.','Fill gaps, listen and try a writing prompt with a sample answer. Practice only, no certificate.'))+'</p><div class="row">'+Object.keys(tasks).map(x=>btn(x,'zRound:'+x)).join('')+'</div>')
 }
 function game(){
  if(round&&round.owner!==deviceKey33('round'))round=null;
  if(round&&!round.exam)return play();
  return wrap(L('Rychlá pětka','Быстрая пятёрка','Швидка п’ятірка','Quick five'),'<div class="row">'+Object.keys(modes).map(k=>btn(modes[k](),'zRound:'+k)).join('')+'</div>')
 }
 function action(op,id){
  if(op==='zReturn'||op==='zTopic')return go('life/'+id);
  if(op==='zBack')return go('life');
  if(op==='zMore'){
   limit+=24;$('#dictionaryResults').innerHTML=dictionaryCombined40(dictQuery40);return
  }
  if(op==='zFace'){
   if(id!=='initial'&&!Object.hasOwn(icons,id))return;
   write(photoKey(),'');const p=sync51.data();p.avatar=[Date.now(),id];sync51.save(p);render();return
  }
  if(round&&round.owner!==deviceKey33('round'))round=null;
  if(op==='zRound')start(id);
  if(op==='zStop')round=null;
  if(op==='zPick'&&round&&round.pick===null){
   const r=round.rows[round.i];if(!r||!Object.hasOwn(r.opts,id)||!/^\d$/.test(id))return;
   round.pick=Number(id);const ok=r.opts[id]===r.answer;if(ok)round.correct++;sync51.mark(r.id,ok)
  }
  if(op==='zNext'&&round&&round.pick!==null){round.i++;round.pick=null}
  stop41();render();$('.round51')?.scrollIntoView?.({block:'nearest'})
 }
 return {select:id=>{topic=topics.some(x=>x.key===id)?id:''},life,posts,pdfs,promo,words,resetWords:()=>{limit=24},stats,face,chart,prep,game,action,away:()=>{round=null},messageRow,origin}
};
