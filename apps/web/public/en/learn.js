'use strict';
const $=q=>document.querySelector(q),root=$('#main'),{letters,lessons}=FirstCzech;
const L=(cs,ru,uk,en)=>en,tracks30=['beginner','advanced','profi'];
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('czechly:'+k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('czechly:'+k,JSON.stringify(v))}catch{}};
const day33=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Prague',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(d));
let me=null,online=false;
const deviceKey33=k=>k+':'+(me?.id||'guest'),cloudMode=CzechlyCloud.trustedOrigin,api=CzechlyCloud.api,net10=()=>navigator.onLine!==false;
const planPrefs40=()=>read(deviceKey33('plan40'),{track:'beginner',goal:1});
const screen='en',lab50=null,tracker=practice51();
let letter=0,audio=null,pos=0,feedback=null,complete=false,rate=1;
function status(){$('#sync51').textContent=me?.ageConfirmed?tracker.notice():'Progress saved on this browser'}
function done(i,scores){return [0,1,2].every(j=>scores['e/lesson'+i+'/'+j]>0)}
function current(){return Number(location.hash.match(/^#lesson-(\d+)$/)?.[1]||0)-1}
const play=(text,lab='Listen')=>'<button class="play" data-say="'+text+'" aria-label="'+lab+' to '+text+'"><span aria-hidden="true">▶</span> '+lab+'</button>';
function home(){
 const results=tracker.data().best,flags=lessons.map((_,i)=>done(i,results)),n=flags.filter(Boolean).length,idx=flags.indexOf(false);
 return '<section class="intro"><div><small>CZECH FOR ENGLISH SPEAKERS</small><h1>Your first words<br>in Czech.</h1><p>Start with the alphabet. Listen to one word at a time, then try three short questions. No prior Czech needed.</p><a class="cta" href="#lesson-'+(idx+1||1)+'">'+(idx<0?'Review the alphabet':n?'Continue lesson '+(idx+1):'Start with the alphabet')+' &nbsp; →</a></div><div class="tile"><b lang="cs">Č<span>č</span></b><strong lang="cs">čaj</strong>tea'+play('čaj')+'</div></section>'+
 '<section id="course"><div class="line"><h2>First steps</h2><strong>'+n+' / 10 complete</strong></div><progress max="10" value="'+n+'"></progress>'+
 lessons.map(([name],i)=>(i===0?'<h3>01 &nbsp; Letters and sounds</h3>':i===3?'<h3>02 &nbsp; Simple grammar and everyday talk</h3>':'')+'<a class="unit" href="#lesson-'+(i+1)+'"><span class="num '+(flags[i]?'ok':'')+'">'+(flags[i]?'✓':String(i+1).padStart(2,'0'))+'</span><strong>'+name+'</strong><span>→</span></a>').join('')+'</section><p class="end">Finished the course? <a href="../?lang=en#beginner">Continue to A1 lessons →</a></p>'
}
function detail(){const [a,w,g,h]=letters[letter];return '<div class="glyph" lang="cs">'+a+' '+a.toLocaleLowerCase('cs')+'</div><div><h2 lang="cs">'+w+' <span>· '+g+'</span></h2><p>'+h+'</p>'+play(w,'Replay')+'</div>'}
function alphabet(){return '<section class="letters"><h2>The 42 letters</h2><p>Pick a letter to hear it in a word. The sound may be at the beginning, in the middle or at the end.</p><div class="keys">'+letters.map(([a],i)=>'<button data-letter="'+i+'" aria-pressed="'+(letter===i)+'">'+a+'</button>').join('')+'</div><div id="letter" aria-live="polite">'+detail()+'</div></section>'}
let limit71=30;
function date71(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Prague',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function count71(){const v=read('guest71',{});return v?.date===date71()&&Number.isInteger(v.count)&&v.count>=0?v.count:0}
function gate71(){return '<h2>Daily trial limit reached</h2><p>Sign in for free or return tomorrow. Reading and listening remain available. Accounts are for ages 15+.</p><a class="cta" href="../?lang=en#login">Sign in or create an account →</a>'}
function limitBar71(){return cloudMode&&!me&&limit71>0?'<p class="trial71">Guest practice · '+Math.min(count71(),limit71)+' / '+limit71+' answers today</p>':''}
function quiz(i){
 if(cloudMode&&!me&&limit71>0&&count71()>=limit71&&feedback===null&&!complete)return gate71();
 if(complete)return '<h2>All three correct!</h2><p>You did it. Say one new sentence or word out loud before moving on.</p><a class="cta" href="'+(i===9?'#course':'#lesson-'+(i+2))+'">'+(i===9?'See your progress':'Next lesson →')+'</a>';
 const [q,a,b,c,h]=lessons[i][6][pos],order=[[b,a,c],[a,c,b],[c,b,a]][(pos+i)%3];
 return limitBar71()+'<small>QUICK CHECK &nbsp; '+(pos+1)+' / 3</small><h2>'+q+'</h2><div class="choices">'+order.map(x=>'<button data-answer="'+x+'" class="'+(feedback===x?x===a?'right':'retry':'')+'" '+(feedback===a?'disabled':'')+'>'+x+'</button>').join('')+'</div>'+(feedback?'<p role="status">'+(feedback===a?'Correct! ':'Try again. ')+h+'</p>'+(feedback===a?'<button class="cta" data-next>Continue →</button>':''):'')
}
function lesson(i){
 const row=lessons[i];return '<div class="line"><a href="#course">‹ All lessons</a><span>Lesson '+(i+1)+' of 10</span></div><h1>'+row[0]+'</h1><p class="lead">'+row[1]+'</p>'+(i===0?alphabet():'')+
 '<section class="guide"><small>HOW IT WORKS</small><p>'+row[2]+'</p></section><div class="line"><h2>Listen and repeat</h2><button id="speed">'+(rate===1?'Slow down':'Normal speed')+'</button></div>'+
 row.slice(3,6).map(([cs,en,tip])=>'<div class="example"><div><strong lang="cs">'+cs+'</strong><p>'+en+'</p><span>'+tip+'</span></div>'+play(cs)+'</div>').join('')+'<section class="check" id="quiz">'+quiz(i)+'</section>'
}
function render(){const i=current();root.innerHTML=(lessons[i]?lesson(i):home())+'<p id="warn" role="status"></p>';status()}
function navigate(){audio?.pause();pos=0;feedback=null;complete=false;render();if(location.hash==='#course')$('#course').scrollIntoView();else window.scrollTo(0,0)}
function say(t){
 const key=globalThis.CzechlyClips?.[t];audio?.pause();$('#warn').textContent='';
 if(!key){$('#warn').textContent='This example is unavailable. Reconnect and reload the page.';return}
 let v=read('voice41','kasandra')==='jirka'?'jirka':'kasandra';
 const a=audio=new Audio((location.hostname==='czechly-cz.github.io'?'../apps/web/public/':'../')+'audio/cs/'+v+'/'+key+'.mp3');a.playbackRate=rate;
 a.play().catch(()=>{if(audio===a){$('#warn').textContent='Connect to the internet to play this example for the first time.';$('#warn').scrollIntoView({block:'nearest'})}})
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset,i=current();
 if(d.say)return say(d.say);
 if(b.id==='speed'){rate=rate===1?.75:1;b.textContent=rate===1?'Slow down':'Normal speed';if(audio)audio.playbackRate=rate;return}
 if(d.letter!==undefined){letter=Number(d.letter);document.querySelectorAll('[data-letter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#letter').innerHTML=detail();say(letters[letter][1]);$('#letter').scrollIntoView({block:'nearest'});return}
 if(d.answer!==undefined){if(cloudMode&&!me&&limit71>0){const count=count71();if(count>=limit71){$('#quiz').innerHTML=gate71();return}write('guest71',{date:date71(),count:count+1})}feedback=d.answer;tracker.mark('e/lesson'+i+'/'+pos,feedback===lessons[i][6][pos][1]);status()}
 else if(d.next!==undefined){pos++;complete=pos===3;feedback=null}
 else return;
 $('#quiz').innerHTML=quiz(i);$('#quiz').scrollIntoView({block:'nearest'});
});
window.addEventListener('hashchange',navigate);
async function connect(){
 if(!cloudMode)return;
 try{
  const [account,settings]=await Promise.all([api('me').catch(()=>null),api('site71').catch(()=>null)]);me=account;online=true;if(Number.isInteger(settings?.guest_limit)&&settings.guest_limit>=0&&settings.guest_limit<=150)limit71=settings.guest_limit;if(!account){render();return}
  $('#login').href='../?lang=en#account';$('#login').textContent='My profile';
  if(account.ageConfirmed)await tracker.sync();
  if(current()<0)render();status()
 }catch{online=false;status()}
}
navigate();connect();window.addEventListener('online',connect);
window.addEventListener('offline',()=>{online=false;status()});
window.addEventListener('storage',e=>{
 if(e.key==='czechly:cloud-session'){
  const uid=s=>{try{return JSON.parse(s)?.user?.id}catch{return null}};
  if(!e.newValue||!e.oldValue||uid(e.newValue)!==uid(e.oldValue))location.reload()
 }
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
