'use strict';
// Created before the app boots. The functions below read the active user and language at render time.
globalThis.createStudio50=()=>{
 let transcribe=false,session=null,rec=null,url='',note='',ownPlaying=null,stats=null,visit=null,visitPending=false,visitOwner=null;
 const scenes=[...(globalThis.Scenes50||[]),...(globalThis.Scenes51||[])];
 const at=a=>a[transIndex()]||a[0];
 const labels={
  daily:()=>L('Denní výzva','Задание дня','Завдання дня','Daily challenge'),
  dict:()=>L('Diktát','Диктант','Диктант','Dictation'),
  review:()=>L('Moje chyby','Мои ошибки','Мої помилки','My mistakes'),
  local:()=>L('Jen v tomto prohlížeči','Только в этом браузере','Лише в цьому браузері','In this browser only'),
  try:()=>L('Zkusit znovu','Попробовать ещё раз','Спробувати ще раз','Try again'),
  answer:()=>L('Tvoje odpověď','Твой ответ','Твоя відповідь','Your answer'),
  title:()=>L('Mluv nahlas','Говори вслух','Говори вголос','Speak out loud'),
  play:()=>L('Poslechnout','Прослушать','Прослухати','Listen'),
  model:()=>L('Vzorová odpověď','Пример ответа','Зразок відповіді','Sample answer')
 };
 const icons={
  cafe:'M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm14 1h2a3 3 0 0 1 0 6h-2M7 3v2m5-2v2',
  shop:'M4 10h16l-1 11H5L4 10Zm4 1V7a4 4 0 1 1 8 0v4',
  train:'M6 17 4 21m14-4 2 4M8 3h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM5 10h14M8 14h1m6 0h1',
  school:'m2 9 10-5 10 5-10 5L2 9zm4 2v6q6 5 12 0v-6m4-2v7',
  doctor:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
  flat:'m2 11 10-8 10 8M5 10v11h5v-7h4v7h5V10',
  interview:'M3 7h18v13H3Zm5 0V4h8v3M3 12q9 5 18 0m-9 1v3',
  office:'M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
  debate:'M4 4h16v13H9l-5 4ZM8 9h8m-8 4h5',
  mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0Zm-4 6a7 7 0 0 0 14 0m-7 7v3'
 };
 const icon=k=>'<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
 const art='<svg class="art50" viewBox="0 0 240 154" fill="none" aria-hidden="true"><g transform="rotate(-8 94 65)"><path fill="#447af2" d="M25 67a49 49 0 0 1 49-49h46a49 49 0 1 1 0 98H75l-36 19 5-30A49 49 0 0 1 25 67"/><g stroke="white" stroke-width="7" stroke-linecap="round"><path d="M51 61v14m15-26v38m15-48v57m15-41v24m15-32v40m15-27v14"/></g></g><path fill="#fa394d" d="M140 47h38a37 37 0 0 1 26 63l5 23-26-12h-43a37 37 0 0 1 0-74"/><path d="M127 77v14m16-24v34m16-43v53m16-39v23m16-16v10" stroke="white" stroke-width="7" stroke-linecap="round"/><path d="m181 13 1 14m28-3-10 12m-189 73 13-7" stroke="#90c8ff" stroke-width="5" stroke-linecap="round"/></svg>';
 const normal=s=>String(s).normalize('NFC').toLocaleLowerCase('cs').replace(/[.!?,;:„“”"…]/g,' ').replace(/\s+/gu,' ').trim();
 const clean=s=>normal(s).replace(/^(dobrý den |prosím )| prosím$/g,'').trim();
 const key=()=>deviceKey33('practice50');
 const today=()=>day33(Date.now());
 const dateIndex=d=>Math.floor(Date.parse(d+'T12:00:00Z')/86400000);
 function data(){if(sync51)return sync51.data();
  const p=read(key(),{});
  return {xp:Number.isSafeInteger(p.xp)?p.xp:0,days:Array.isArray(p.days)?p.days:[],known:Array.isArray(p.known)?p.known:[],miss:Array.isArray(p.miss)?p.miss:[],scenes:Array.isArray(p.scenes)?p.scenes:[]}
 }
 function streak(p){
  const ds=new Set(p.days.map(dateIndex));let d=dateIndex(today()),n=0;
  if(!ds.has(d))d--;
  while(ds.has(d--))n++;
  return n
 }
 function mark(id,ok){if(sync51)return sync51.mark(id,ok);
  if(typeof id!=='string'||id.length>180)return;
  const p=data(),day=today();
  p.miss=p.miss.filter(k=>k!==id);
  if(!ok){p.miss.push(id);p.miss=p.miss.slice(-80)}
  else{
   if(p.days.at(-1)!==day){p.days=[...p.days.filter(d=>d!==day),day].slice(-730);p.known=[]}
   if(!p.known.includes(id)){p.xp+=10;p.known.push(id)}
  }
  write(key(),p)
 }
 function dailyScene(){
  const track=planPrefs40().track,level={beginner:'A',advanced:'B',profi:'C'}[track],p=data();
  const pool=scenes.filter(s=>s[1].startsWith(level)),k=deviceKey33('challenge51-'+track),day=today(),prior=read(k,{});
  let s=prior.day===day&&pool.find(x=>x[0]===prior.id);
  if(!s){
   const weak=pool.filter(x=>p.miss.some(q=>q.startsWith('s/'+x[0]+'/'))),fresh=pool.filter(x=>!p.scenes.includes(x[0]));
   const list=weak.length?weak:fresh.length?fresh:pool;s=list[dateIndex(day)%list.length];write(k,{day,id:s[0]})
  }
  return s
 }
 function sceneRows(s){
  return s[3].map(([cue,model,variants,goal,hint],i)=>({id:'s/'+s[0]+'/'+i,cue,model,variants,goal,hint,level:s[1],place:s[2],kind:'talk'}))
 }
 function entry(l,i,kind){
  const q=l.questions[i],x=l.examples[i];
  if(kind==='q'&&!q?.answers?.length||kind==='d'&&!x?.[0])return null;
  return {id:kind+'/'+l.id+'/'+i,level:levelName(l.track),lid:l.id,index:i,
    kind:kind==='d'?'dict':'quiz',model:kind==='d'?x[0]:q.answers[0],variants:kind==='d'?[]:q.answers.slice(1)}
 }
 function findRow(id){
  const [type,owner,idx]=String(id).split('/'),i=Number(idx);
  if(!Number.isInteger(i)||i<0)return null;
  if(type==='w')return extra51?.messageRow(owner);if(type==='s'){const scene=scenes.find(s=>s[0]===owner);return scene&&sceneRows(scene)[i]}
  const l=lessons.find(x=>x.id===owner);
  return l&&['q','d'].includes(type)?entry(l,i,type):null
 }
 function dailyBox(){
  const s=dailyScene(),p=data();p.miss=p.miss.filter(findRow);const done=p.days.at(-1)===today()?sceneRows(s).filter(q=>p.known.includes(q.id)).length:0;
  return '<section class="today50"><div><small>'+labels.daily()+' · '+s[1]+'</small><strong>'+esc(at(s[2]))+' · '+done+'/3</strong></div>'+btn(done===3?labels.try():t('start'),'xScene:'+s[0],'small')+(p.miss.length?btn(labels.review()+' ('+p.miss.length+')','xReview','outline small'):'')+'</section>'
 }
 function hub(){
  const p=data();
  return '<div class="studio50"><div class="hero50"><div><h1>'+labels.title()+'</h1><p>'+esc(L('Poslechni si otázku a odpověz česky. Svůj hlas můžeš porovnat s ukázkou.','Послушай вопрос и ответь по-чешски. Сравни свой голос с образцом.','Послухай запитання та відповідай чеською. Порівняй свій голос зі зразком.','Listen to a question and reply in Czech. Compare your voice with the example.'))+'</p></div>'+art+'</div>'+dailyBox()+'<h2>'+esc(L('Vyber situaci','Выбери ситуацию','Вибери ситуацію','Choose a situation'))+'</h2><div class="scene-grid50">'+scenes.slice(0,9).map(([id,level,name])=>'<button class="scene50" data-act="xScene:'+id+'"><span>'+icon(id)+'</span><span><small>'+level+(p.scenes.includes(id)?' ✓':'')+'</small><strong>'+esc(at(name))+'</strong></span><i aria-hidden="true">›</i></button>').join('')+'</div>'+(extra51?.promo()||'')+'<details class="quick50"><summary>'+esc(L('Rychlý trénink s výběrem odpovědi','Тренировка с выбором ответа','Тренування з вибором відповіді','Quick multiple-choice practice'))+'</summary>'+dialogue()+'</details></div>'
 }
 function dictMenu(){
  const list=tracks30.filter(k=>listenEntries41(k).length>=3);
  return list.length?'<section class="dict50"><div><h2>'+labels.dict()+'</h2><p>'+esc(L('Poslechni si pět vět a zapiš je i s diakritikou.','Запиши пять фраз со всеми чешскими знаками.','Запиши п’ять фраз з усіма чеськими знаками.','Listen and type five sentences, including Czech accents.'))+'</p></div><div class="row">'+list.map(k=>btn(levelName(k),'xDict:'+k,'outline')).join('')+'</div></section>':''
 }
 function start(rows,kind,id,linked=false){
  if(!rows.length){let item=$('.unavailable50');if(item)item.remove();$('#content')?.insertAdjacentHTML('afterbegin','<p class="notice unavailable50" role="alert">'+esc(L('Počkej na načtení lekcí nebo se připoj k internetu.','Дождись загрузки уроков или подключись к интернету.','Зачекай на завантаження уроків або підключися до інтернету.','Wait for the lessons to load or go online.'))+'</p>');return}
  reset();session={rows,kind,id,i:0,results:[],draft:'',feedback:null,owner:key(),linked};
  if(linked)return;
  if(screen!=='conversation'){screen='conversation';location.hash='conversation'}
  topRender()
 }
 function topRender(){render();window.scrollTo(0,0)}
 function reset(){cancelMic();discard();stop41();session=null;note=''}
 function startLink(id){
  const scene=scenes.find(s=>s[0]===id);if(!scene)return false;
  start(sceneRows(scene),'talk',id,true);return true
 }
 function page(){
  if(session&&session.owner!==key()){if(session.linked)startLink(session.id);else reset()}
  if(!session)return hub();
  const s=session,r=s.rows[s.i],name=s.kind==='review'?labels.review():s.kind==='dict'?labels.dict():at(s.rows[0].place);
  const title='<div class="head50">'+(extra51?.origin(s.id)||btn('‹ '+t('conversation'),'xClose','ghost small'))+'<b>'+esc(name)+'</b><span>'+Math.min(s.i+1,s.rows.length)+' / '+s.rows.length+'</span></div>';
  if(!r){
   const missed=s.rows.filter((_,i)=>!s.results[i]);
   return '<div class="play50">'+title+'<section class="card end50"><span class="label">'+esc(name)+'</span><h1>'+s.results.filter(Boolean).length+' / '+s.rows.length+'</h1><p>'+esc(missed.length?L('Vrať se k odpovědím, které potřebují další pokus.','Повтори ответы, которые ещё нужно отработать.','Повтори відповіді, які ще потрібно відпрацювати.','Try the items that need more practice.'):L('Hotovo! Teď zkus odpovědět bez nápovědy.','Готово! Попробуй без подсказок.','Готово! Спробуй без підказок.','Done! Try it again without hints.'))+'</p>'+(missed.length?btn(labels.review(),'xRetryAll'):btn(labels.try(),'xRepeat'))+' '+btn(t('profile'),'go:profile','outline')+'</section>'+dailyBox()+'</div>'
  }
  const talk=r.kind==='talk',dict=r.kind==='dict',l=lessons.find(l=>l.id===r.lid),q=l?.questions[r.index];
  const prompt=talk?r.cue:dict?L('Co slyšíš?','Что ты слышишь?','Що ти чуєш?','What do you hear?'):q?(lang==='en'?q.promptEn||q.prompt:q.prompt):'';
  const goal=talk?at(r.goal):dict?L('Zapiš přesně, co slyšíš.','Запиши фразу на слух.','Запиши фразу на слух.','Type exactly what you hear.'):q?.type==='order'?L('Sestav větu.','Составь предложение.','Склади речення.','Build the sentence.'):q?.options?.join('  ·  ')||t('answer');
  const hint=talk?at(r.hint):dict?(lang==='cs'?l?.title:l?.examples[r.index]?.[transIndex()]):q&&field(q,'explanation');
  const f=s.feedback;
  const feedback=!f?'':'<section class="result50 '+(f.ok?'right50':'')+'" role="status"><strong>'+esc(f.ok?t('correct'):f.accent?L('Zkontroluj délky a háčky.','Проверь диакритику.','Перевір діакритику.','Check your accents.'):talk?L('Porovnej svou větu se vzorem. Jiná odpověď může být také správně.','Сравни с образцом. Другие варианты тоже могут быть верными.','Порівняй зі зразком. Інші варіанти теж можуть бути правильними.','Compare with the example. Other answers may also work.'):t('incorrect'))+'</strong><p>'+labels.model()+'</p><b lang="cs">'+esc(r.model)+'</b> '+speakButton(r.model,labels.play())+'<p>'+esc(hint||'')+'</p></section>';
  return '<div class="play50">'+title+'<progress max="'+s.rows.length+'" value="'+(s.i+(f?1:0))+'"></progress><section class="cue50"><small>'+esc(r.level+' · '+(talk?at(r.place):dict?labels.dict():t('quiz')))+'</small><h2>'+esc(prompt)+'</h2>'+((talk||dict)&&!r.id.startsWith('w/')?'<div class="controls50"><button type="button" class="button play41" data-act="xHear"><i aria-hidden="true"></i>'+labels.play()+'</button><span>'+voices41[preferred41]+'</span>'+rates41.map(rate=>'<button class="tempo50" aria-pressed="'+(rate===rate41)+'" data-act="rate41:'+rate+'">'+rate.toLocaleString(lang)+'×</button>').join('')+'</div>':'')+'</section><div class="card reply50"><p>'+esc(goal)+'</p>'+(talk&&!r.id.startsWith('w/')?micPanel():'')+
   (talk&&!f?six?.builder(r)||'':'')+
   '<form id="answer50" ><label for="draft50">'+labels.answer()+'</label><textarea class="field" rows="2" lang="cs" spellcheck="false" autocorrect="off" autocomplete="off" maxlength="400" id="draft50" name="draft" required '+(f?'readonly':'')+'>'+esc(s.draft)+'</textarea>'+(!f?'<button type="submit" class="button">'+esc(t('check'))+'</button>':'')+'</form>'+feedback+
   (f?'<div class="row">'+(!f.ok?btn(labels.try(),'xAgain','outline'):'')+btn(t(s.i===s.rows.length-1?'finish':'next'),'xNext')+'</div>':'')+(talk?six?.help(r,f)||'':'')+'</div></div>'
 }
 function check(val){
  const s=session,r=s?.rows[s.i];
  if(!r||s.feedback||key()!==s.owner||!normal(val))return;
  cancelMic();stop41();ownPlaying?.pause();
  const convert=r.kind==='talk'&&r.variants.length!==1?clean:normal,answers=[r.model,...r.variants].map(convert),v=convert(val);
  const ok=!!v&&answers.includes(v);
  s.feedback={ok,accent:!ok&&answers.some(a=>strip40(a)===strip40(v))};s.draft=val.slice(0,400);
  s.results[s.i]=ok;
  mark(r.id,ok);render();$('.result50')?.scrollIntoView?.({block:'nearest'});
 }
 function next(){
  const s=session;if(!s?.feedback)return;
  cancelMic();discard();stop41();note='';s.feedback=null;s.draft='';s.i++;
  if(s.i===s.rows.length&&s.kind==='talk'&&s.results.every(Boolean)){
   const p=data();p.scenes=[...new Set([...p.scenes,s.id])];if(sync51)sync51.save(p);else write(key(),p)
  }
  topRender()
 }
 function micPanel(){
  const optional=typeof globalThis.SpeechRecognition?.available==='function'&&'processLocally' in SpeechRecognition.prototype;
  const toggle=optional?'<label class="online50"><input type="checkbox" id="localAsr50" '+(transcribe?'checked':'')+' '+(rec?'disabled':'')+'> '+esc(L('Zkusit místní přepis češtiny v tomto zařízení','Попробовать расшифровку чешского на устройстве','Спробувати розпізнавання чеської на пристрої','Try on-device Czech transcription'))+'</label>':'';
  const allowed=!!globalThis.navigator?.mediaDevices?.getUserMedia&&!!globalThis.MediaRecorder;
  const label=rec?.starting?L('Čekám na mikrofon…','Ожидаю микрофон…','Очікую на мікрофон…','Waiting for microphone…'):rec?L('Zastavit','Остановить','Зупинити','Stop'):L('Nahrát odpověď','Записать ответ','Записати відповідь','Record answer');
  const help=L('Až 20 sekund. Zvuk zůstane v zařízení do další otázky. Pokud chybí místní přepis, napiš svou odpověď.','До 20 секунд. Запись хранится на устройстве до следующего вопроса. Если нет локальной расшифровки, введи ответ.','До 20 секунд. Запис залишається на пристрої до наступного запитання. Без локальної транскрипції введи відповідь.','Up to 20 seconds. Audio stays on this device until the next question. Type your answer if local transcription is unavailable.');
  return '<div id="mic50">'+(allowed&&!session.feedback?'<button class="button '+(rec?'red':'outline')+'" data-act="xMic">'+icon('mic')+esc(label)+'</button><small>'+esc(help)+'</small>'+toggle:!allowed?'<small>'+esc(L('Mikrofon není dostupný. Odpověď můžeš napsat.','Микрофон недоступен. Напиши ответ.','Мікрофон недоступний. Напиши відповідь.','Microphone unavailable. Type your reply.'))+'</small>':'')+(url?'<audio id="myAudio50" aria-label="'+labels.answer()+'" controls controlslist="nodownload" src="'+esc(url)+'"></audio>'+btn(L('Smazat nahrávku','Удалить запись','Видалити запис','Delete recording'),'xDelete','ghost small'):'')+'<small role="status">'+esc(note)+'</small></div>'
 }
 function paintMic(){const el=$('#mic50');if(el&&session)el.outerHTML=micPanel()}
 function discard(){ownPlaying?.pause();ownPlaying=null;if(url)URL.revokeObjectURL(url);url=''}
 function shutdown(job){
  clearTimeout(job.timer);clearTimeout(job.finalTimer);
  try{job.asr?.abort()}catch{}
  try{if(job.recorder?.state==='recording')job.recorder.stop()}catch{}
  job.stream?.getTracks().forEach(t=>t.stop())
 }
 function cancelMic(){const job=rec;rec=null;if(job)shutdown(job)}
 function micError(job){
  if(rec!==job)return;
  cancelMic();note=L('Nahrávání se nespustilo. Zkontroluj oprávnění nebo napiš odpověď.','Проверь доступ к микрофону или напиши ответ.','Перевір дозвіл на мікрофон або введи відповідь.','Check microphone permission or type your answer.');paintMic()
 }
 async function startMic(){
  if(!session||session.feedback)return;
  stop41();discard();note='';
  const job=rec={starting:true,parts:[],initial:session.draft};paintMic();
  try{
   const engine=transcribe?globalThis.SpeechRecognition:null;
   const local=engine&&'processLocally' in engine.prototype&&typeof engine.available==='function'
    ?Promise.resolve().then(()=>engine.available({langs:['cs-CZ'],processLocally:true})).catch(()=>null):null;
   job.stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
   if(rec!==job){shutdown(job);return}
   const mr=job.recorder=new MediaRecorder(job.stream);
   mr.ondataavailable=e=>{if(rec===job&&e.data.size)job.parts.push(e.data)};
   mr.onerror=()=>micError(job);
   mr.onstop=()=>{
    if(rec!==job)return;
    if(!job.parts.length)return micError(job);
    url=URL.createObjectURL(new Blob(job.parts,{type:mr.mimeType||job.parts[0].type}));
    job.saved=true;
    if(!job.asr||job.ended)finishMic(job);
    else job.finalTimer=setTimeout(()=>finishMic(job),1300)
   };
   mr.start();job.starting=false;job.timer=setTimeout(()=>stopMic(job),20000);paintMic();
   if((await local)!=='available'||rec!==job||job.stopping)return;
   try{
    const asr=job.asr=new engine();asr.lang='cs-CZ';asr.processLocally=true;
    if(asr.processLocally!==true){job.asr=null;return}
    asr.onresult=event=>{if(rec===job)job.text=event.results[0]?.[0]?.transcript?.slice(0,400)};
    asr.onend=()=>{job.ended=true;if(rec===job&&job.saved)finishMic(job)};
    asr.onerror=()=>{job.ended=true};
    asr.start()
   }catch{job.asr=null}
  }catch{micError(job)}
 }
 function stopMic(job){
  if(rec!==job||!job)return;
  if(job.starting){cancelMic();paintMic();return}
  if(job.stopping)return;
  job.stopping=true;clearTimeout(job.timer);
  try{job.asr?.stop()}catch{}
  try{job.recorder.stop()}catch{micError(job)}
  job.stream.getTracks().forEach(t=>t.stop())
 }
 function finishMic(job){
  if(rec!==job)return;
  cancelMic();
  if(job.text&&session.draft===job.initial){
   session.draft=job.text;const box=$('#draft50');if(box){box.value=job.text;six?.syncTokens()}
   note=L('Ověř přepis před kontrolou.','Проверь расшифровку.','Перевір транскрипцію.','Check the transcript before submitting.')
  }else note=L('Přehraj si nahrávku a přepiš svou odpověď.','Прослушай запись и напиши свой ответ.','Прослухай запис і напиши відповідь.','Listen back and type your reply.');
  paintMic()
 }
 function handleAway(){if(rec){cancelMic();paintMic()}ownPlaying?.pause()}
 window.addEventListener('pagehide',()=>{reset()});
 window.addEventListener('pageshow',e=>{if(e.persisted&&screen==='conversation'){
   if(location.hash.startsWith('#conversation/'))startLink(location.hash.slice(14));
   render()
  }});
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)handleAway()});
 root.addEventListener('play',e=>{if(e.target.id==='myAudio50'){six?.pause();stop41();ownPlaying=e.target}},true);
 root.addEventListener('input',e=>{if(e.target.id==='draft50'&&session)session.draft=e.target.value});
 function personal(){
  const p=data(),n=streak(p);
  const badges=[[p.xp>=10,L('První krok','Первый шаг','Перший крок','First step')],[p.scenes.length>0,L('První rozhovor','Первый диалог','Перша розмова','First conversation')],[p.xp>=100,L('Stovka','Сотня','Сотня','Century')],[scenes.every(x=>p.scenes.includes(x[0])),L('Všechny situace','Все ситуации','Усі ситуації','All scenes')]];
  return '<section class="card xp50"><div><b>'+p.xp+' XP</b> · '+esc(L('Série dní','Дней подряд','Днів поспіль','Day streak'))+' '+n+'</div><p>'+esc(L('Za každou správnou úlohu získáš jednou denně 10 XP.','Каждое верное задание даёт 10 XP раз в день.','Кожне правильне завдання дає 10 XP раз на день.','Earn 10 XP once a day for each correct exercise.'))+' '+'<span id="sync51">'+esc(sync51?.notice()||labels.local())+'</span>'+'.</p><div class="row">'+badges.map(([earned,name])=>'<span class="badge50 '+(earned?'earned50':'')+'">'+(earned?'★ ':'☆ ')+esc(name)+'</span>').join('')+'</div>'+dailyBox()+'</section>'
 }
 function calendar(v){
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))return '';
  const d=new Date();d.setHours(+v.slice(0,2),+v.slice(3),0,0);if(d<=new Date())d.setDate(d.getDate()+1);
  const date=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Czechly//Daily 5//CS','BEGIN:VEVENT','UID:czechly-study-'+v.replace(':','')+'@czechly-sigma.vercel.app','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+date+'T'+v.replace(':','')+'00','DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:Czechly · '+labels.daily(),'URL:https://czechly-sigma.vercel.app/#conversation','DESCRIPTION:https://czechly-sigma.vercel.app/#conversation','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Czechly','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 }
 const visitsNote=()=>L('Volitelně sdílej datum poslední návštěvy účtu se správcem pro statistiky. Vypnutím záznam smažeš.','Можно делиться датой последнего визита с администратором для статистики. При отключении дата удаляется.','Можна ділитися датою останнього візиту з адміністратором для статистики. Вимкнення видаляє запис.','Optionally share the last account visit date with the administrator for statistics. Disable to delete it.');
 function prefs(){
  const ready=me?.id&&me.id===visitOwner&&typeof visit==='boolean';
  return '<section class="card form"><h2>'+esc(L('Pět minut denně','Пять минут в день','П’ять хвилин на день','Five minutes a day'))+'</h2><p>'+esc(L('Vyber místní čas a otevři soubor v kalendáři telefonu. Upozornění spravuje kalendář.','Выбери местное время и открой файл в календаре телефона. Он управляет уведомлениями.','Вибери місцевий час і відкрий файл у календарі телефона. Сповіщеннями керує календар.','Choose a local time and open the file in your phone calendar. Your calendar handles notifications.'))+'</p><label>'+labels.daily()+'<input id="clock50" type="time" value="18:00" required></label>'+btn(L('Přidat do kalendáře (.ics)','Добавить в календарь (.ics)','Додати до календаря (.ics)','Add to calendar (.ics)'),'xCalendar','outline')+'</section>'+
  (cloudMode&&online&&me?.ageConfirmed?'<section class="card" id="consent50"><h2>'+esc(L('Statistiky návštěv','Статистика посещений','Статистика відвідувань','Visit statistics'))+'</h2><p>'+visitsNote()+'</p><button class="button outline" data-act="xVisit" '+(visitPending?'disabled':'')+'>'+(ready?visit?L('Vypnout a smazat','Отключить и удалить','Вимкнути й видалити','Disable and delete'):L('Zapnout sdílení','Включить','Увімкнути','Enable sharing'):L('Načíst nastavení','Загрузить настройки','Завантажити налаштування','Load settings'))+'</button><p role="status" id="visitStatus50"></p></section>':'')
 }
 async function visits(change=false){
  if(!cloudMode||!online||!me?.ageConfirmed||visitPending)return;
  const id=me.id;
  const action=change&&visitOwner===id&&typeof visit==='boolean'?visit?'leave':'join':'open';
  visitPending=true;
  const button=$('[data-act=xVisit]');if(button)button.disabled=true;
  try{
   const ok=await api('stats/visit','POST',{action,expectedUser:id});
   if(me?.id!==id||typeof ok!=='boolean')return;
   visitOwner=id;visit=ok;
   if(screen==='account'&&$('#consent50')){
    const section=$('#consent50');
    const template=document.createElement('template');visitPending=false;
    template.innerHTML=prefs();section.replaceWith(template.content.querySelector('#consent50'))
   }
  }catch{const msg=$('#visitStatus50');if(msg)msg.textContent=L('Spojení se nezdařilo. Zkus to znovu.','Нет связи. Повтори попытку.','Немає зв’язку. Спробуй ще раз.','Connection failed. Try again.')}
  finally{visitPending=false;if(button)button.disabled=false}
 }
 async function loadStats(){
  stats=null;
  if(!cloudMode||!online||me?.role!=='admin')return;
  const id=me.id;
  try{const r=await api('admin/stats');if(me?.id===id)stats={id,r}}catch{}
 }
 function admin(){
  if(!cloudMode||!online||me?.role!=='admin')return '';
  if(stats?.id!==me.id)return btn(L('Načíst statistiky','Загрузить статистику','Завантажити статистику','Load statistics'),'xStats','outline');
  const r=stats.r;
  const pairs=[['accounts',L('Profily','Профили','Профілі','Profiles')],['visitors',L('Dnes na webu','Сегодня на сайте','Сьогодні на сайті','Visitors today')],['week',L('Návštěvníci za 7 dní','За 7 дней','За 7 днів','Visitors in 7 days')],['students',L('Studenti s výsledkem za 7 dní','С результатом за 7 дней','З результатом за 7 днів','Learners with scores in 7 days')],['results',L('Uložené výsledky','Результаты','Результати','Saved results')],['score',L('Úspěšnost','Успешность','Успішність','Accuracy')]];
  return '<div class="stats50">'+pairs.map(([k,label])=>'<div class="card"><small>'+esc(label)+'</small><b>'+(Number.isFinite(r[k])?r[k]+(k==='score'?' %':''):'—')+'</b></div>').join('')+'</div><p class="muted">'+esc(L('Návštěvy jen se souhlasem. Úspěšnost vychází z posledních výsledků každé lekce.','Посещения по согласию. Успешность по последним результатам уроков.','Відвідування за згодою. Успішність за останніми результатами уроків.','Only opted-in visitors. Accuracy uses the latest result per lesson.'))+'</p>'
 }
 function privacy(){return '<section><h2>'+t('conversation')+'</h2><p>'+esc(L('Mikrofon je volitelný. Aplikace zpracuje zvuk jen na zařízení a odstraní jej při změně úlohy nebo stránky. Na ověřeném účtu ukládáme do Supabase body, data cvičení, čísla úloh a čas posledního pokusu, chyby, splněné rozhovory, studijní cíl a vybranou ikonu. Data slouží k přenosu pokroku mezi zařízeními po dobu existence účtu. Fotka zůstává v tomto prohlížeči. Volitelný online pomocník posílá na vlastní server Vercel pouze kódy nebo číselné příznaky tématu, bez zvuku a původního dotazu.','Микрофон необязателен. Звук остаётся на устройстве до смены задания или страницы. Для синхронизации до удаления аккаунта Supabase хранит баллы, даты занятий, номера заданий, время и результат последней попытки, диалоги, цель и значок. Фото остаётся в браузере. Онлайн-помощник по выбору отправляет на сервер Vercel только коды или числовые признаки темы, без звука и текста вопроса.','Мікрофон необов’язковий. Звук залишається на пристрої до зміни завдання чи сторінки. До видалення облікового запису Supabase зберігає для синхронізації бали, дати занять, номери завдань, час і результат останньої спроби, діалоги, ціль та значок. Фото залишається в браузері. Онлайн-помічник за вибором надсилає на сервер Vercel лише коди або числові ознаки теми, без звуку й тексту запитання.','The microphone is optional. Audio stays on the device until the exercise or page changes. For sync until account deletion, Supabase stores points, study dates, task IDs, latest attempt times and outcomes, completed dialogues, your goal and icon. The photo stays in this browser. The optional online helper sends only topic codes or numerical features to our Vercel server, without audio or the original question.'))+' '+visitsNote()+'</p></section>'}
 function tech(){
  if(!['https://czechly-sigma.vercel.app','https://czechly-learn.vercel.app'].includes(location.origin))return '';
  return '<label class="online50"><input id="online50" type="checkbox" '+(network?'checked':'')+'> '+esc(L('Použít online průvodce Czechly. Odesílají se jen kódy témat, nikoli celý dotaz.','Онлайн-справка Czechly. Передаются только коды тем, не весь вопрос.','Онлайн-довідка Czechly. Передаються лише коди тем, не все запитання.','Use the Czechly online guide. Only topic codes, not the full question, are sent.'))+'</label>'
 }
 let network=false,seq=0;
 root.addEventListener('change',e=>{if(e.target.id==='online50')network=e.target.checked;if(e.target.id==='localAsr50')transcribe=e.target.checked});
 function correction(input){
  const q=clean(input);
  const known=q&&scenes.flatMap(sceneRows).find(r=>[r.model,...(r.variants.length===1?[]:r.variants)].some(x=>clean(x)===q));
  const row=known||(/^((já|ja) )?(chtít|chtit|chci|chtěl bych|chtěla bych) (jedn[au] )?(káv[ua]|kav[ua])$/.test(q)?sceneRows(scenes[0])[0]:/^(já )?(jedu v brně|jsem do brna)$/.test(q)?sceneRows(scenes[2])[0]:null);
  if(!row)return null;
  return {text:(known?t('correct')+'\n':'')+labels.model()+'\n'+row.model+'\n\n'+at(row.hint),id:null}
 }
 async function ask(input){
  const query=String(input||'').trim().slice(0,400);if(!query)return;
  const generation=++seq,reply=correction(query);
  if(reply){assistantMessages.push({query,response:reply});assistantMessages=assistantMessages.slice(-12);assistantLast=null;render();return}
  const g=globalThis.CzechlyGuide82,guide=g?.detect(query);
  if(guide){
   let response=g.reply(guide,lang);assistantLast=null;
   if(network&&['https://czechly-sigma.vercel.app','https://czechly-learn.vercel.app'].includes(location.origin)&&net10()){
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),3600);
    try{const r=await fetch('/api/coach',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal,body:JSON.stringify({guide,lang})});
     if(r.ok){const data=await r.json();if(data.guide===guide&&data.answer?.text===response.text){response={...response,source:'online-guide'}}}
    }catch{}finally{clearTimeout(timer)}
   }
   if(generation!==seq||screen!=='ai')return;
   assistantMessages.push({query,response});assistantMessages=assistantMessages.slice(-12);render();const list=$('#tutorMessages');if(list)list.scrollTop=list.scrollHeight;$('#tutorInput')?.focus();return;
  }
  const features=Coach50.features(query);
  let topic=Coach50.predict(features),remote=false;
  if(network&&topic&&['https://czechly-sigma.vercel.app','https://czechly-learn.vercel.app'].includes(location.origin)&&net10()){
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),3600);
   try{
    const r=await fetch('/api/coach',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal,body:JSON.stringify({features})});
    if(r.ok){const data=await r.json();if(Coach50.topics.includes(data.topic)){topic=data.topic;remote=true}}
   }catch{}finally{clearTimeout(timer)}
  }
  if(generation!==seq||screen!=='ai')return;
  const row=lessons.find(l=>l.id===topic);
  const response=tutorAnswer(query);
  if(row&&!response.id)Object.assign(response,tutorAnswer(title(row)));
  if(remote||network)response.text=(remote?L('Online · rozpoznání tématu','Онлайн · определение темы','Онлайн · визначення теми','Online · topic matching'):L('Místní výklad','Локальный ответ','Локальна відповідь','On-device answer'))+'\n\n'+response.text;
  assistantMessages.push({query,response});assistantMessages=assistantMessages.slice(-12);
  render();const list=$('#tutorMessages');if(list)list.scrollTop=list.scrollHeight;$('#tutorInput')?.focus()
 }
 function action(op,id,button){
  const s=session;
  if(op==='xMessage'){const r=extra51.messageRow(id);if(r)start([r],'talk','msg-'+id)}
  if(op==='xScene'){const scene=scenes.find(v=>v[0]===id);if(scene)start(sceneRows(scene),'talk',id)}
  if(op==='xDict'){
   const pool=shuffle41(listenEntries41(id));
   start(pool.slice(0,5).map(({x,l})=>entry(l,l.examples.indexOf(x),'d')),'dict',id)
  }
  if(op==='xReview')start(data().miss.map(findRow).filter(Boolean).slice(0,10),'review');
  if(op==='xClose'){reset();if(location.hash?.startsWith('#conversation/'))return go('conversation');topRender()}
  if(op==='xRepeat'&&s){start(s.rows,s.kind,s.id);session.linked=s.linked}
  if(op==='xRetryAll'&&s)start(s.rows.filter((_,i)=>!s.results[i]),'review');
  if(op==='xAgain'&&s){s.feedback=null;s.draft='';discard();note='';stop41();render();$('#draft50')?.focus()}
  if(op==='xHear'&&s){const r=s.rows[s.i];beforeAudio();speak32(r.cue||r.model,button)}
  if(op==='xMic'){six?.pause();return rec?stopMic(rec):startMic()}
  if(op==='xDelete'){discard();note='';paintMic()}
  if(op==='xNext')next();
  if(op==='xVisit')return visits(true);
  if(op==='xStats')return loadStats().then(()=>{if(screen==='admin')render()});
  if(op==='xCalendar'){
   const clock=$('#clock50'),text=calendar(clock.value);if(!text){clock.reportValidity();return}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));a.download='Czechly.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
 }
 function beforeAudio(){if(rec){cancelMic();paintMic()}ownPlaying?.pause()}
 function leave(){reset();seq++;network=false;transcribe=false}
 let visitDate="";function onAccount(){if(visitPending)return;const date=me?.id+today();if(date!==visitDate){visitDate=date;return visits()}}
 return {onAccount,page,dictMenu,personal,prefs,admin,loadStats,visits,privacy,action,check,reset,leave,dailyBox,tech,ask,beforeAudio,
   startLink,linked:()=>session?.linked?session.id:null,changedOwner:()=>session&&session.owner!==key(),active:()=>!!session,clearChat:()=>{seq++},mark,calendar,streak,correction,sceneRows,findRow,data}
};
