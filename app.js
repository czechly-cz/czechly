'use strict';
const $=s=>document.querySelector(s), root=$('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('czechly:'+k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('czechly:'+k,JSON.stringify(v))}catch{}};
const tr={
 cs:{home:'Studovna',beginner:'Začátečníci',advanced:'Pokročilí',practice:'Procvičování',materials:'Materiály',ai:'Jazykový pomocník',profile:'Můj pokrok',admin:'Administrace',about:'O projektu',legal:'Soukromí a podmínky',login:'Přihlásit',logout:'Odhlásit',hero:'Mluv česky. Bez strachu.',intro:'Praktická čeština pro každodenní život. Skládej vlastní věty, trénuj gramatiku a uč se vlastním tempem.',start:'Začít se učit',choose:'Vyber svou cestu',basic:'Postav pevné základy. Zájmena, slovesa, věty a časy.',adv:'Mluv přirozeněji. Pády, slovosled a zdvořilé konverzace.',lessons:'Lekce',continue:'Otevřít lekci',today:'Doporučené lekce',free:'Výuka zdarma',demo:'Náhled GitHub Pages: pokrok se ukládá pouze v tomto prohlížeči. Účty a publikování vyžadují server.',examples:'Příklady',quiz:'Procvič si to',check:'Zkontrolovat',next:'Další otázka',finish:'Dokončit test',correct:'Správně!',incorrect:'Zkus si to zapamatovat.',result:'Výsledek',back:'Zpět',answer:'Odpověď',reset:'Vymazat',completed:'Dokončené lekce',total:'Celkem lekcí',empty:'Zatím zde nic není.',email:'E-mail',password:'Heslo (min. 8 znaků)',age:'Je mi alespoň 15 let.',register:'Vytvořit účet',switch:'Změnit přihlášení / registraci',server:'Server není dostupný nebo požadavek nebyl povolen.',ask:'Polož otázku o češtině',send:'Zeptat se',privacy:'Nevkládej osobní údaje. Odpovědi nemusí být vždy správné.',helper:'Lokální vysvětlovač používá připravené lekce. Externí AI není zapnuta.',save:'Uložit',publish:'Publikováno',draft:'Koncept',new:'Nová lekce',edit:'Upravit',delete:'Smazat',upload:'Nahrát PDF',download:'Stáhnout',signFirst:'Pro správu se přihlas jako administrátor.',adminDemo:'Lokální ukázka administrace. Změny nejsou publikované na skutečném webu.',aboutText:'Czechly pomáhá lidem nejen poznávat česká slova, ale také tvořit vlastní věty a mluvit s jistotou. Chyby jsou přirozenou součástí výuky.',legalText:'Toto je vývojová verze. Bez reklam a sledovací analytiky. Náhled ukládá jazyk a pokrok lokálně. Serverový režim používá přihlašovací relaci a ukládá e-mail a výsledky. Veřejná registrace je vypnuta, dokud provozovatel nedoplní kontakty, skutečné zásady zpracování údajů a podmínky. AI je ve výchozím stavu vypnutá.',search:'Hledat lekce',all:'Všechny lekce',done:'Hotovo',practiceDesc:'Vyber lekci a ověř si znalosti. Správné řešení se ukáže až po odevzdání.',tryAdmin:'Vyzkoušet lokální editor'},
 uk:{home:'Навчання',beginner:'Початківці',advanced:'Поглиблений рівень',practice:'Практика',materials:'Матеріали',ai:'Мовний помічник',profile:'Мій прогрес',admin:'Адміністрування',about:'Про проєкт',legal:'Конфіденційність та умови',login:'Увійти',logout:'Вийти',hero:'Говори чеською. Без страху.',intro:'Практична чеська для щоденного життя. Будуй власні речення, тренуй граматику та навчайся у своєму темпі.',start:'Почати навчання',choose:'Обери свій шлях',basic:'Міцна основа: займенники, дієслова, речення та часи.',adv:'Говори природніше: відмінки, порядок слів і ввічливі розмови.',lessons:'Уроки',continue:'Відкрити урок',today:'Рекомендовані уроки',free:'Безкоштовне навчання',demo:'Демонстрація GitHub Pages: прогрес зберігається лише в цьому браузері. Акаунти та публікація потребують сервера.',examples:'Приклади',quiz:'Перевір себе',check:'Перевірити',next:'Наступне питання',finish:'Завершити тест',correct:'Правильно!',incorrect:'Запам’ятай правильний варіант.',result:'Результат',back:'Назад',answer:'Відповідь',reset:'Очистити',completed:'Завершені уроки',total:'Усього уроків',empty:'Поки нічого немає.',email:'Електронна пошта',password:'Пароль (мін. 8 символів)',age:'Мені виповнилося 15 років.',register:'Створити акаунт',switch:'Змінити вхід / реєстрацію',server:'Сервер недоступний або запит не дозволено.',ask:'Постав питання про чеську',send:'Запитати',privacy:'Не вводь персональні дані. Відповіді можуть містити помилки.',helper:'Локальний помічник використовує готові уроки. Зовнішній ШІ не підключено.',save:'Зберегти',publish:'Опубліковано',draft:'Чернетка',new:'Новий урок',edit:'Редагувати',delete:'Видалити',upload:'Завантажити PDF',download:'Завантажити',signFirst:'Увійди як адміністратор.',adminDemo:'Локальна демонстрація редактора. Зміни не публікуються на справжньому сайті.',aboutText:'Czechly допомагає не лише вивчати слова, а й будувати власні речення та впевнено говорити. Помилки — природна частина навчання.',legalText:'Це версія в розробці. Без реклами та аналітики стеження. Демоверсія зберігає мову і прогрес локально. Сервер використовує сесію входу та зберігає електронну пошту й результати. Реєстрація вимкнена до підготовки даних оператора, політики конфіденційності та умов. ШІ за замовчуванням вимкнено.',search:'Пошук уроків',all:'Усі уроки',done:'Готово',practiceDesc:'Обери урок і перевір знання. Правильна відповідь з’явиться після перевірки.',tryAdmin:'Спробувати локальний редактор'},
 ru:{home:'Обучение',beginner:'Начинающие',advanced:'Продвинутые',practice:'Практика',materials:'Материалы',ai:'Языковой помощник',profile:'Мой прогресс',admin:'Администрирование',about:'О проекте',legal:'Конфиденциальность и условия',login:'Войти',logout:'Выйти',hero:'Говори по-чешски. Без страха.',intro:'Практический чешский для повседневной жизни. Строй свои предложения, тренируй грамматику и учись в своём темпе.',start:'Начать обучение',choose:'Выбери свой путь',basic:'Крепкая основа: местоимения, глаголы, предложения и времена.',adv:'Говори естественнее: падежи, порядок слов и вежливое общение.',lessons:'Уроки',continue:'Открыть урок',today:'Рекомендуемые уроки',free:'Бесплатное обучение',demo:'Демонстрация GitHub Pages: прогресс хранится только в этом браузере. Аккаунты и публикация требуют сервера.',examples:'Примеры',quiz:'Проверь себя',check:'Проверить',next:'Следующий вопрос',finish:'Завершить тест',correct:'Правильно!',incorrect:'Запомни правильный вариант.',result:'Результат',back:'Назад',answer:'Ответ',reset:'Очистить',completed:'Пройденные уроки',total:'Всего уроков',empty:'Здесь пока ничего нет.',email:'Электронная почта',password:'Пароль (мин. 8 символов)',age:'Мне исполнилось 15 лет.',register:'Создать аккаунт',switch:'Переключить вход / регистрацию',server:'Сервер недоступен или запрос запрещён.',ask:'Задай вопрос о чешском',send:'Спросить',privacy:'Не вводи персональные данные. В ответах возможны ошибки.',helper:'Локальный помощник использует готовые уроки. Внешний ИИ не подключён.',save:'Сохранить',publish:'Опубликовано',draft:'Черновик',new:'Новый урок',edit:'Редактировать',delete:'Удалить',upload:'Загрузить PDF',download:'Скачать',signFirst:'Войди как администратор.',adminDemo:'Локальная демонстрация редактора. Изменения не публикуются на настоящем сайте.',aboutText:'Czechly помогает не только запоминать слова, но и строить собственные предложения и говорить уверенно. Ошибки — естественная часть обучения.',legalText:'Это версия в разработке. Без рекламы и отслеживающей аналитики. Демо хранит язык и прогресс локально. Сервер использует сессию входа и хранит почту и результаты. Регистрация отключена до заполнения данных оператора, политики конфиденциальности и условий. ИИ по умолчанию выключен.',search:'Поиск уроков',all:'Все уроки',done:'Готово',practiceDesc:'Выбери урок и проверь знания. Правильный ответ появится после проверки.',tryAdmin:'Попробовать локальный редактор'},
 en:{"home": "Study room", "beginner": "Beginners", "advanced": "Advanced", "practice": "Practice", "materials": "Materials", "ai": "Language assistant", "profile": "My progress", "admin": "Administration", "about": "About", "legal": "Privacy and terms", "login": "Sign in", "logout": "Sign out", "hero": "Speak Czech. Without fear.", "intro": "Practical Czech for everyday life. Build your own sentences, practice grammar, and learn at your own pace.", "start": "Start learning", "choose": "Choose your path", "basic": "Build a solid foundation: pronouns, verbs, sentences and tenses.", "adv": "Speak more naturally: cases, word order and polite conversations.", "lessons": "Lessons", "continue": "Open lesson", "today": "Recommended lessons", "free": "Free learning", "demo": "Offline preview: progress is stored only in this browser. Accounts and publishing require a server.", "examples": "Examples", "quiz": "Practice what you learned", "check": "Check answer", "next": "Next question", "finish": "Finish quiz", "correct": "Correct!", "incorrect": "Remember the correct form.", "result": "Result", "back": "Back", "answer": "Answer", "reset": "Clear", "completed": "Completed lessons", "total": "Total lessons", "empty": "Nothing here yet.", "email": "Email", "password": "Password (at least 8 characters)", "age": "I am at least 15 years old.", "register": "Create an account", "switch": "Switch sign-in / registration", "server": "The server is unavailable or the request was not allowed.", "ask": "Ask a question about Czech", "send": "Ask", "privacy": "Do not enter personal information. Answers may not always be correct.", "helper": "The local language assistant uses prepared lessons. External AI is not enabled.", "save": "Save", "publish": "Published", "draft": "Draft", "new": "New lesson", "edit": "Edit", "delete": "Delete", "upload": "Upload PDF", "download": "Download", "signFirst": "Sign in as an administrator to manage content.", "adminDemo": "Local administration preview. Your changes are not published to the live website.", "aboutText": "Czechly helps learners go beyond vocabulary, build their own sentences, and speak with confidence. Mistakes are a natural part of learning.", "legalText": "This is a development version, without ads or tracking analytics. The preview stores language and progress locally. Server mode uses a login session and stores email and results. Public registration depends on the provider configuration. External AI is disabled by default.", "search": "Search lessons", "all": "All lessons", "done": "Done", "practiceDesc": "Choose a lesson and test your knowledge. The correct answer appears after you submit.", "tryAdmin": "Try the local editor", "game": "Translation game"}
};
const requestedLang=new URLSearchParams(location.search).get('lang');
let lang=Object.hasOwn(tr,requestedLang)?requestedLang:read('lang','uk'); if(!Object.hasOwn(tr,lang))lang='uk'; if(Object.hasOwn(tr,requestedLang))write('lang',lang);
let users=[],lessons=[],original=[],progress=read('progress',{}),online=false,aiEnabled=false,me=null,screen='home',current=null,qi=0,score=0,chosen=[],checked=null,register=false,adminItems=[],adminDemo=false,editing=null,materials=[],busy=false;
const cloudMode=!!globalThis.CzechlyCloud?.trustedOrigin;
const L=(cs,ru,uk,en)=>({cs,ru,uk,en}[lang]??cs);
const t=k=>labels70(k)??publicLabel73(k)??(k==='studylist'?studyLabel84():null)??(k==='life'?L('Život v Česku','Жизнь в Чехии','Життя в Чехії','Life in Czechia'):k==='posts'?L('Příspěvky','Публикации','Дописи','Posts'):k==='mobile'?mobileLabel10():k==='pronunciation'?L('Poslech a výslovnost','Аудирование и произношение','Аудіювання та вимова','Listening & pronunciation'):k==='account'?L('Můj profil','Мой профиль','Мій профіль','My profile'):labels33(k)??label32(k)??({profi:L('Profi','Профи','Профі','Pro'),dictionary:L('Slovník','Словарь','Словник','Dictionary'),worksheet:L('Pracovní list','Рабочий лист','Робочий аркуш','Worksheet')}[k]??tr[lang][k])??(k==='game'?L('Překladová hra','Игра перевода','Гра перекладу','Translation game'):k)), field=(obj,k)=>obj[k+({cs:'Cs',uk:'Uk',ru:'Ru',en:'En'}[lang])]||obj[k+'Cs']||obj[k], title=l=>lang==='cs'?l.title:field(l,'title'), transIndex=()=>({cs:0,ru:1,uk:2,en:3}[lang]);
const btn=(label,action,style='')=>'<button type="button" class="button '+style+'" data-act="'+esc(action)+'">'+esc(label)+'</button>';
const notice=s=>'<div class="notice">'+esc(s)+'</div>';
// All destinations come from one list. Pinned destinations move out of their groups.
const mobileTabs11=['home','studylist','practice','books','more'];
const canShowAdmin11=()=>!cloudMode?!online||['admin','editor'].includes(me?.role):['admin','editor'].includes(me?.role);
const groups11=()=>[
 {key:'courses',title:L('Kurzy češtiny','Курсы чешского','Курси чеської','Czech courses'),routes:['beginner','advanced','profi','life','studylist']},
 {key:'train',title:L('Trénink a testy','Практика и тесты','Практика й тести','Practice & tests'),routes:['practice','conversation','pronunciation','dictation','games','placement','exam']},
 {key:'resources',title:L('Knihovna','Библиотека','Бібліотека','Library'),routes:['books','dictionary','saved','materials','posts','ai']},
 {key:'personal',title:L('Účet a aplikace','Аккаунт и приложение','Акаунт і застосунок','Account & app'),routes:['account','profile','notifications','feedback','mobile','share','releases',...(canShowAdmin11()?['admin']:[])]}
];
const routeList=['home',...groups11().flatMap(g=>g.routes),'more','about','admin'].filter((v,i,a)=>a.indexOf(v)===i).map(k=>[k]);
function studyLabel84(){return L('Moje lekce','Мои уроки','Мої уроки','My lessons')}
function menuLabel11(k){return k==='home'?L('Přehled','Обзор','Огляд','Overview'):k==='books'?'Czechly EDU':k==='saved'?L('Uložené fráze','Сохранённые фразы','Збережені фрази','Saved phrases'):t(k)}
function currentRoute11(){return ['lesson','worksheet'].includes(screen)?(current?.track||'home'):screen==='game'?'games':screen==='calendar'?'admin':screen}
const symbols61={
 calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-14 5h3m4 0h3',
 pencil:'m4 16 13-13 4 4L8 20l-5 1zM14 6l4 4',
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 bin:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7',

 bolt:'m14 2-11 12h8l-1 8 11-13h-8z',
 headphones:'M3 16v-4a9 9 0 0 1 18 0v4M3 14h4v7H5a2 2 0 0 1-2-2zm18 0h-4v7h2a2 2 0 0 0 2-2z',
 folder:'M2 7V5a1 1 0 0 1 1-1h6l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7zm0 3h20',
 download:'M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5',
 moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm-5-11v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 right:'M4 12h16m-7-7 7 7-7 7',
 home:'M3 10 12 3l9 7v10H15v-7H9v7H3z',
 courses:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 train:'M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4 8-8m-4 0h4v4',
 resources:'M4 4h3v16H4zm6 0h3v16h-3zm6 1 3-1 3 15-3 1z',
 personal:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',
 conversation:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10l-6 4v-4a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2Zm2 5h10M7 13h6',
 ai:'M10 4 12.5 10 19 13l-6.5 2.5L10 22l-2.5-6.5L1 13l6.5-3zM19 2v5m-2.5-2.5h5',
 about:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.5',
 practice:'M19 11v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h9M8 11l4 4L22 4',
 saved:'M5 3h14v18l-7-4-7 4z',
 profile:'M4 20v-6m7 6V9m7 11V4',
 more:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 find:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
 arrow:'m9 6 6 6-6 6'
};
Object.assign(symbols61,{studylist:symbols61.saved,books:symbols61.resources,dictionary:symbols61.courses});
const navIcon11=k=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+symbols61[k]+'"/></svg>';
function navButton11(k,kind){
 const route=aboutRoutes73.includes(screen)?'about':currentRoute11(),mobile=kind==='mobile',row=kind==='row';
 const mobileCurrent=['beginner','advanced','profi'].includes(route)?'home':mobileTabs11.includes(route)?route:route==='login'?'more':'more';
 const active=mobile?mobileCurrent===k:route===k;
 const label=mobile?short10(k):menuLabel11(k),level=['beginner','advanced','profi'].includes(k)?levelName(k):'';
 return '<button type="button" class="'+(row?'menu-row11 ':'')+(active?'active':'')+'" data-act="go:'+k+'"'+(active?' aria-current="'+(screen===k?'page':'location')+'"':'')+'>'+(row?'':'<span class="ico nav-icon11" aria-hidden="true">'+navIcon11(k)+'</span>')+'<span class="nav-label11">'+esc(label)+'</span>'+(level?'<span class="nav-level11">'+esc(level)+'</span>':'')+'</button>';
}
const pinned61=['home','studylist','practice','dictionary','books','ai','profile','about'];
const fold61={desktop:{route:'',open:''},more:{route:'',open:''}};
function group61(g,where){
 const mobile=where==='more',state=fold61[where],route=currentRoute11();
 const items=g.routes.filter(k=>!(mobile?mobileTabs11:pinned61).includes(k));
 const current=items.includes(route),open=state.route===route?state.open===g.key:current;
 const id=where+'-'+g.key;
 const hints={courses:'A1 – C2',train:L('Hry, poslech, testy','Игры, аудио, тесты','Ігри, аудіо, тести','Games, audio, tests'),resources:L('Slovník, PDF, Čenda','Словарь, PDF, Ченда','Словник, PDF, Ченда','Dictionary, PDFs, Čenda'),personal:L('Profil, offline režim','Профиль, офлайн','Профіль, офлайн','Profile, offline mode')};
 return '<section class="'+(mobile?'menu-section11':'nav-group11')+' fold61'+(current?' inside61':'')+'"><h2><button class="toggle61" type="button" data-fold="'+g.key+'" aria-controls="'+id+'" aria-expanded="'+open+'"><span class="nav-icon11">'+navIcon11(g.key)+'</span><span class="nav-label11">'+esc(g.title)+(mobile?'<small>'+esc(hints[g.key])+'</small>':'')+'</span><span class="arrow61">'+navIcon11('arrow')+'</span></button></h2><div class="menu-list11" id="'+id+'"'+(open?'':' hidden')+'>'+items.map(k=>navButton11(k,'row')).join('')+'</div></section>'
}
function nav(mobile=false){
 if(mobile)return mobileTabs11.map(k=>navButton11(k,'mobile')).join('');
 const groups=groups11().map(g=>group61(g,'desktop'));
 return navButton11('home','desktop')+navButton11('studylist','desktop')+groups[0]+navButton11('practice','desktop')+groups[1]+navButton11('dictionary','desktop')+navButton11('ai','desktop')+navButton11('books','desktop')+groups[2]+navButton11('profile','desktop')+groups[3]+'<div class="aboutLink61">'+navButton11('about','desktop')+'</div>'
}
function open61(box,button){
 const wasOpen=button?.getAttribute('aria-expanded')==='true';
 const state=fold61[box.classList.contains('nav11')?'desktop':'more'];
 state.route=currentRoute11();state.open=wasOpen?'':button?.dataset.fold||'';
 for(const item of box.querySelectorAll('.toggle61')){
  const show=state.open===item.dataset.fold;
  item.setAttribute('aria-expanded',String(show));item.closest('section').querySelector('.menu-list11').hidden=!show
 }
}
root.addEventListener('click',e=>{
 const button=e.target.closest('[data-fold]');if(!button)return;
 const box=button.closest('.nav11,.menu-grid11');
 if(box.querySelector('.filtering61'))return;
 open61(box,button);
 if(button.getAttribute('aria-expanded')==='true')button.closest('section').scrollIntoView?.({block:'nearest'});
});
root.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 const box=e.target.closest('.nav11,.menu-grid11');
 if(!box)return;
 const expanded=box.querySelector('.toggle61[aria-expanded=true]');
 if(!expanded||box.querySelector('.filtering61'))return;
 e.preventDefault();open61(box,null);expanded.focus()
});
const filterText61=v=>v.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
root.addEventListener('input',e=>{
 if(e.target.id!=='menuSearch61')return;
 const q=filterText61(e.target.value),box=$('.menu-grid11');
 let matches=0;
 for(const section of box.querySelectorAll('.fold61')){
  const title=section.querySelector('.toggle61'),list=section.querySelector('.menu-list11');
  const all=filterText61(title.querySelector('.nav-label11').firstChild.textContent).includes(q);
  let count=0;
  for(const item of list.children){
   item.hidden=!all&&!filterText61(item.textContent).includes(q);
   if(!item.hidden)count++
  }
  matches+=count;section.hidden=!count;section.classList.toggle('filtering61',!!q);
  title.disabled=!!q;
  const show=q?count>0:fold61.more.open===title.dataset.fold;
  title.setAttribute('aria-expanded',String(show));list.hidden=!show
 }
 const about=box.querySelector('.aboutLink61');
 about.hidden=!filterText61(about.textContent).includes(q);
 $('#empty61').hidden=!!matches||!about.hidden
});
function shell(html){
 const prevQuery=screen==='more'?$('#menuSearch61')?.value:'';
 const navScroll=$(".nav11")?.scrollTop||0;document.documentElement.lang=lang;theme33();root.innerHTML='<div class="shell"><aside><a class="brand" href="#home"><img src="logo.webp" alt=""><div><strong>Czechly</strong><small>'+esc(L('Čeština každý den','Чешский каждый день','Чеська щодня','Czech every day'))+'</small></div></a><nav class="nav nav11" aria-label="'+esc(L('Hlavní navigace','Главное меню','Головне меню','Main navigation'))+'">'+nav()+'</nav><div class="aside-bottom nav-end11"><p>'+esc(t('free'))+' <span>·</span> A1–C2</p></div></aside><div class="workspace"><header class="topbar">' +path62()+'<a class="mobile-brand" href="#home"><img src="logo.webp" alt=""><strong>Czechly</strong></a><div class="top-actions">'+quickButton86()+'<select aria-label="Language" class="lang" id="lang"><option value="uk" '+(lang==='uk'?'selected':'')+'>Українська</option><option value="ru" '+(lang==='ru'?'selected':'')+'>Русский</option><option value="cs" '+(lang==='cs'?'selected':'')+'>Čeština</option><option value="en" '+(lang==='en'?'selected':'')+'>English</option></select>'+themeButton62()+(canShowAdmin11()&&me?'<button type="button" class="button outline small adminQuick80" data-act="go:admin">'+esc(t('admin'))+'</button>':'')+btn(me?t('logout'):t('login'),me?'logout':'go:login','outline small')+'</div></header><main id="content" class="content" data-page="'+esc(screen)+'">'+banner71()+guestBar71()+html+(!online?notice(L('Místní režim: změny se nesynchronizují s účtem.','Локальный режим: без синхронизации.','Локальний режим: без синхронізації.','Local mode: changes are not synced to an account.')):'')+'<footer class="footer footer11"><span>© Czechly · Czech Learning Platform</span>'+(lang==='en'?'<a href="./en/">English course ↗</a>':'')+'<div class="footer-links11">'+infolink73('about')+infolink73('contact')+infolink73('cooperation')+infolink73('faq')+infolink73('status')+(!['login','privacy','terms','legal'].includes(screen)?'<button data-act="go:privacy">'+esc(legalTitle('privacy'))+'</button><button data-act="go:terms">'+esc(legalTitle('terms'))+'</button>':'')+publicSocial71()+'<button data-analytics-settings>'+esc(L('Nastavení statistiky','Настройки статистики','Налаштування статистики','Analytics settings'))+'</button></div></footer></main></div><nav class="mobile-nav" aria-label="'+esc(L('Mobilní navigace','Мобильная навигация','Мобільна навігація','Mobile navigation'))+'">'+nav(true)+'</nav></div>'+quickDialog86();const navEl=$('.nav11');if(navEl)navEl.scrollTop=navScroll;
 if(prevQuery){const field=$('#menuSearch61');if(field){field.value=prevQuery;field.dispatchEvent(new Event('input',{bubbles:true}))}}
}
const tracks30=['beginner','advanced','profi'];
const levelName=k=>({beginner:'A1–A2',advanced:'B1–B2',profi:'C1–C2'}[k]||'');
const trackDesc=k=>k==='profi'?L('Argumentace, přesnost a formální styl.','Аргументация, точность и официальный стиль.','Аргументація, точність і формальний стиль.','Argumentation, precision and formal style.'):t(k==='beginner'?'basic':'adv');
const due=(l,now=Date.now())=>!!l.published&&(!l.publishAt||Date.parse(l.publishAt)<=now);
function pragueInput(value){if(!value)return '';const d=new Date(value);if(!Number.isFinite(d.getTime()))return '';const p=Object.fromEntries(new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Prague',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day+'T'+p.hour+':'+p.minute}
function parsePrague(value){if(!value)return null;const wall=Date.parse(value+'Z');if(!Number.isFinite(wall))throw Error('Invalid date');let candidate=wall;for(let i=0;i<3;i++){const observed=Date.parse(pragueInput(candidate)+'Z');candidate+=wall-observed}if(pragueInput(candidate)!==value)throw Error('Invalid Prague time');return new Date(candidate).toISOString()}
const dictionaryWords30=[
 ['sentence','věta','предложение','речення','sentence'],['sentence','sloveso','глагол','дієслово','verb'],['sentence','podmět','подлежащее','підмет','subject'],['byt','být','быть','бути','to be'],['mit','mít','иметь','мати','to have'],['past','včera','вчера','учора','yesterday'],['future','zítra','завтра','завтра','tomorrow'],['modal','muset','быть должным','мусити','must'],['modal','umět','уметь','уміти','to know how'],['shopping','účtenka','чек','чек','receipt'],['shopping','sleva','скидка','знижка','discount'],['shopping','cena','цена','ціна','price'],['appointments','termín','назначенное время','призначений час','appointment date'],['appointments','domluvit se','договориться','домовитися','to arrange'],['false-friends','čerstvý','свежий','свіжий','fresh'],['false-friends','pozor','внимание','увага','attention'],['v3-gender','dům','дом','будинок','house'],['v3-gender','škola','школа','школа','school'],['v3-gender','město','город','місто','city'],['v3-motion','chodit','ходить пешком','ходити пішки','to walk regularly'],['v3-motion','jezdit','ездить','їздити','to travel regularly'],['v3-motion','vlak','поезд','потяг','train'],['v3-register','podklady','материалы','матеріали','supporting materials'],['v3-register','návrh','предложение','пропозиція','proposal'],['v3-register','požádat','попросить','попросити','to request'],['v3-argument','výhoda','преимущество','перевага','advantage'],['v3-argument','nevýhoda','недостаток','недолік','drawback'],['v3-argument','závěr','вывод','висновок','conclusion'],['v3-collocations','opatření','мера','захід','measure'],['v3-complaint','zásilka','посылка','посилка','parcel'],['v3-complaint','doklad','документ','документ','document'],['v3-complaint','výměna','замена','заміна','replacement'],['v3-summary','zjištění','вывод, результат','висновок, результат','finding'],['v3-precision','zdůvodnit','обосновать','обґрунтувати','justify'],['v3-precision','doporučit','рекомендовать','рекомендувати','recommend']
];
function dictionaryResults(query=''){const q=strip40(query.trim());const found=[];const seen=new Set(dictType40==='all'?lex40.map(x=>x[0]):[]);for(const l of lessons)for(const x of (l.vocabulary||[])){if(seen.has(x[0])||!x.some(v=>strip40(v).includes(q)))continue;seen.add(x[0]);found.push('<article class="card dictionary-item"><strong>'+esc(x[0])+'</strong>'+(lang==='cs'?'':'<p>'+esc(x[transIndex()])+'</p>')+'<small>'+esc(levelName(l.track)+' · '+title(l))+'</small><div class="dictionary-actions">'+speakButton(x[0])+saveBtn33(x[0])+btn(t('continue'),'lesson:'+l.id,'ghost small')+'</div></article>')}for(const [id,...x] of dictionaryWords30){const l=lessons.find(l=>l.id===id);if(!l||seen.has(x[0])||!x.some(v=>strip40(v).includes(q)))continue;seen.add(x[0]);found.push('<article class="card dictionary-item"><strong>'+esc(x[0])+'</strong>'+(lang==='cs'?'':'<p>'+esc(x[transIndex()])+'</p>')+'<small>'+esc(levelName(l.track)+' · '+title(l))+'</small><div class="dictionary-actions">'+speakButton(x[0])+saveBtn33(x[0])+btn(t('continue'),'lesson:'+l.id,'ghost small')+'</div></article>')}for(const l of lessons)for(const x of l.examples){if(seen.has(x[0])||!x.some(v=>strip40(v).includes(q)))continue;seen.add(x[0]);found.push('<article class="card dictionary-item"><strong>'+esc(x[0])+'</strong>'+(lang==='cs'?'': '<p>'+esc(x[transIndex()]||x[0])+'</p>')+'<small>'+esc(levelName(l.track)+' · '+title(l))+'</small><div class="dictionary-actions">'+speakButton(x[0])+saveBtn33(x[0])+btn(t('continue'),'lesson:'+l.id,'ghost small')+'</div></article>')}return found.length?found.slice(0,100).join('')+(found.length>100?notice(L('Zobrazeno prvních 100 výsledků. Zpřesni hledání.','Первые 100 результатов. Уточни поиск.','Перші 100 результатів. Уточни пошук.','Showing the first 100 results. Refine your search.')):''):notice(t('empty'))}
// The same destination, progress and level names are used on the dashboard and in each course.
const levelArt62=k=>{
 const drawings={
  beginner:'<g transform="rotate(-9 47 43)"><path fill="#2469df" d="M7 23h78v47H7z"/><path fill="#1044ab" d="M46 23h39v47H46z"/><path fill="#fff" d="M12 16q17-4 34 6v43q-15-9-34-6z"/><path fill="#d2e8ff" d="M80 16q-17-4-34 6v43q15-9 34-6z"/><path d="M21 27q9 0 17 4m-17 5q9 0 17 4m-17 5q9 0 14 3m19-17q7-4 17-4m-17 13q7-4 17-4m-17 13q7-4 17-4" stroke="#699eef" fill="none" stroke-width="3" stroke-linecap="round"/><path fill="#fa4647" d="M61 18v19l5-4 5 2V15z"/></g>',
  advanced:'<path fill="#f35a42" d="M43 32h33q12 0 12 12v10q0 11-11 11v12L61 65H43q-12 0-12-11V44q0-12 12-12Z"/><path fill="#0c489d" d="M31 54V43q0-11 12-11h23v10q0 12-13 12H31Z"/><path fill="#2469df" d="M17 10h34q13 0 13 13v13q0 13-13 13H33L16 62V49Q5 48 5 36V23q0-13 12-13Z"/><g fill="#fff"><circle cx="20" cy="30" r="3.3"/><circle cx="34" cy="30" r="3.3"/><circle cx="48" cy="30" r="3.3"/></g><path stroke="white" d="M69 43h10M56 55h23" stroke-width="3.5" stroke-linecap="round"/>',
  profi:'<path d="m31 41-15 33 16-4 8 10 8-29 10 29 7-11 16 3-17-35Z" fill="#184eac"/><path d="M30 50 21 70l12-4 5 7 6-24M64 46l11 22-11-3-5 8-9-24" fill="#3981ef"/><circle cx="47" cy="32" r="29" fill="#f39121"/><circle cx="47" cy="30" r="27" fill="#ffc554"/><circle cx="47" cy="30" r="21" fill="none" stroke="#ffedac" stroke-width="2.5"/><path d="m47 13 5 11 12 2-9 8 2 11-10-6-10 6 2-11-9-8 12-2Z" fill="#fff8d8"/>',
  practice:'<circle cx="42" cy="44" r="34" fill="#326ad6"/><circle cx="42" cy="44" r="25" fill="white"/><circle cx="42" cy="44" r="16" fill="#fc6251"/><circle cx="42" cy="44" r="7" fill="white"/><path d="M42 44 78 8" stroke="#0a214d" stroke-width="5" stroke-linecap="round"/><path d="M61 26V13l13-11v12l13-1-12 13Z" fill="#ef453b"/>'
 };
 return '<svg class="art62" aria-hidden="true" viewBox="0 0 94 84" width="94" height="84">'+(drawings[k]||drawings.practice)+'</svg>'
};
const levelStats62=k=>{
 const all=lessons.filter(l=>k==='practice'||l.track===k);
 return {total:all.length,n:all.filter(l=>progress[l.id]).length}
};
function meter62(n,total){
 return '<progress aria-label="'+esc(t('completed'))+'" max="'+Math.max(1,total)+'" value="'+n+'"></progress>'
}
function heading62(text,to,label){
 return '<div class="section-title"><h2>'+esc(text)+'</h2>'+(to?'<button class="link62" data-act="go:'+to+'">'+esc(label)+navIcon11('arrow')+'</button>':'')+'</div>'
}
function destination62(target,icon,text,action='go'){
 return '<button class="dest62" type="button" data-act="'+action+':'+target+'"><span class="spot62">'+navIcon11(icon)+'</span><span>'+esc(text)+'</span>'+navIcon11('arrow')+'</button>'
}
function themeButton62(){
 const dark=read('theme33','light')==='dark',label=dark?L('Světlý režim','Светлая тема','Світла тема','Light mode'):L('Tmavý režim','Тёмная тема','Темна тема','Dark mode');
 return '<button type="button" data-act="theme33" class="theme62" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+navIcon11(dark?'sun':'moon')+'</button>'
}
function path62(){
 const k=currentRoute11(),group=groups11().find(g=>g.routes.includes(k));
 const text=['privacy','terms','legal'].includes(screen)?legalTitle(screen==='terms'?'terms':'privacy'):t(k);
 return '<div class="desktop-title path62">'+(group&&!pinned61.includes(k)?'<span>'+esc(group.title)+'</span>'+navIcon11('arrow'):'')+'<strong>'+esc(text)+'</strong></div>'
}
function home(){
 const prefs=planPrefs40(),next=plan40(prefs)[0],track=prefs.track;
 const today=day33(Date.now()),hits=lessons.filter(l=>{
  const time=progress[l.id]?.updatedAt;
  return time&&Number.isFinite(Date.parse(time))&&day33(time)===today
 }).length;
 const data=lab50?.data(),xp=data?.xp||0;
 const picks=next?(next.review?L('K zopakování','Повтори','Повтори','Review'):L('Další lekce','Следующий урок','Наступний урок','Next lesson')):L('Tvůj kurz','Твой курс','Твій курс','Your course');
 const action=next?.review?L('Zopakovat lekci','Повторить урок','Повторити урок','Review lesson'):next?t('continue'):t('start');
 const classes=tracks30.map(k=>{
  const {n,total}=levelStats62(k);
  return '<button type="button" class="course62 '+k+'" data-act="go:'+k+'"><span class="artbox62">'+levelArt62(k)+'</span><span class="info62"><small>'+levelName(k)+'</small><strong>'+esc(t(k))+'</strong></span>'+navIcon11('arrow')+'<span class="courseMeter62"><span>'+esc(t('completed'))+'</span><b>'+n+' / '+total+'</b>'+meter62(n,total)+'</span></button>'
 }).join('');
 const mission='<section class="banner62" aria-labelledby="nextLesson90"><div class="copy62"><div class="over62"><i class="flag62" aria-hidden="true"></i>'+esc(picks)+' &nbsp;·&nbsp; '+levelName(track)+'</div><h2 id="nextLesson90">'+esc(next?title(next.l):L('Začni se učit česky','Начни учить чешский','Почни вивчати чеську','Start learning Czech'))+'</h2><p>'+esc(next?L('Pokračuj ve svém studijním plánu.','Продолжай свой учебный план.','Продовжуй свій навчальний план.','Continue your study plan.'):t(track))+'</p><button class="button red start62" data-act="'+(next?'lesson:'+esc(next.l.id):'go:'+track)+'">'+esc(action)+navIcon11('right')+'</button></div></section>';
 const collection=L('Kurzy češtiny','Курсы чешского','Курси чеської','Czech courses');
 return '<div class="room62"><header class="overview90"><div><h1>'+esc(L('Tvoje studium','Твоя учёба','Твоє навчання','Your learning'))+'</h1><p>'+esc(L('Vyber další krok a sleduj svůj pokrok.','Выбери следующий шаг и следи за прогрессом.','Обери наступний крок і стеж за прогресом.','Choose your next step and track your progress.'))+'</p></div>'+btn(L('Studijní plán','Учебный план','Навчальний план','Study plan'),'go:profile','outline')+'</header><div class="heroGrid90">'+mission+learningSnapshot90(prefs,hits,xp)+'</div>'+quickLinks86()+heading62(collection,'placement',label32('placement'))+'<div class="courses62">'+classes+'</div>'+(lab50?.dailyBox()||'')+routinePanel85()+homeStudy84()+
 '<div class="welcomeStrip73"><div><strong>'+esc(L('Jsi tu poprvé?','Ты здесь впервые?','Ти тут уперше?','New to Czechly?'))+'</strong><p>'+esc(L('Vyber si kurz a nauč se česky pro život v Česku.','Выбери курс и учи чешский для жизни в Чехии.','Обери курс і вивчай чеську для життя в Чехії.','Choose a course and learn Czech for daily life in Czechia.'))+'</p></div>'+infolink73('welcome',null,'button outline')+'</div>'+
 (lang==='en'?'<a class="entry51" href="./en/">New to Czech? Start with the alphabet →</a>':'')+
 '<section class="eduBridge82"><img src="brand/czechly-edu.webp" alt=""><div><strong>Czechly EDU</strong><p>'+esc(L('Učebnice, pracovní sešit, slovník a poslechové materiály.','Учебник, рабочая тетрадь, словарь и аудиоматериалы.','Підручник, робочий зошит, словник і аудіоматеріали.','Textbook, workbook, dictionary and companion audio.'))+'</p></div>'+btn(L('Digitální knihovna','Цифровая библиотека','Цифрова бібліотека','Digital library'),'go:books','outline')+'</section>'+
 (six?.shelf()||'')+heading62(L('Další možnosti','Ещё для учёбы','Ще для навчання','More ways to learn'))+
 '<div class="links62">'+destination62('materials','resources',t('materials'))+destination62('games','train',t('games'))+destination62('pronunciation','headphones',t('pronunciation'))+destination62('ai','ai',t('ai'))+'</div></div>'
}
// Dashboard statistics are derived solely from available lessons and recorded results.
function learningSnapshot90(prefs,hits,xp=0){
 const {levels,recent,review}=progress87Rows();
 const done=levels.reduce((n,x)=>n+x.done,0),total=levels.reduce((n,x)=>n+x.total,0);
 const days=weekDays85(),today=day33(Date.now()),counts=days.map(day=>recent.filter(x=>x.date&&day33(x.date)===day).length),max=Math.max(1,...counts);
 const dayLabels=L('Po,Út,St,Čt,Pá,So,Ne','Пн,Вт,Ср,Чт,Пт,Сб,Вс','Пн,Вт,Ср,Чт,Пт,Сб,Нд','M,T,W,T,F,S,S').split(',');
 const week=counts.map((n,i)=>'<div class="weekDay90'+(days[i]===today?' current90':'')+'"><div class="weekTrack90"><i style="--height90:'+Math.round(n/max*100)+'%"></i></div><b>'+n+'</b><small>'+esc(dayLabels[i])+'</small></div>').join('');
 const pct=Math.min(100,Math.round(hits/Math.max(1,prefs.goal)*100));
 return '<section class="snapshot90" aria-labelledby="snapshotTitle90"><div class="snapshotTop90"><h2 id="snapshotTitle90">'+esc(L('Tento týden','На этой неделе','Цього тижня','This week'))+'</h2><span>'+esc(L('Lekce','Уроки','Уроки','Lessons'))+'</span></div><div class="weekChart90" aria-label="'+esc(L('Počet lekcí podle posledního výsledku','Уроки по дате последнего результата','Уроки за датою останнього результату','Lessons by latest result date'))+'">'+week+'</div><div class="goalLine90"><span>'+esc(L('Dnešní cíl','Цель дня','Мета дня','Daily goal'))+'</span><strong>'+hits+' / '+prefs.goal+'</strong></div><progress max="100" value="'+pct+'" aria-label="'+esc(L('Dnešní cíl','Цель дня','Мета дня','Daily goal'))+'">'+pct+'%</progress><div class="snapshotStats90"><div><strong>'+done+' / '+total+'</strong><small>'+esc(t('completed'))+'</small></div><div><strong>'+review.length+'</strong><small>'+esc(L('K opakování','Повторить','Повторити','To review'))+'</small></div><div><strong>'+xp+'</strong><small>XP</small></div></div>'+btn(L('Podrobný pokrok','Подробный прогресс','Докладний прогрес','View progress'),'go:profile','outline small')+'</section>';
}
// Filters work only on the lessons already available for this learner.
const all62=()=>L('Vše','Все','Усі','All');
const noMatch62=()=>L('Nic jsme nenašli. Zkus jiné slovo nebo změň filtr.','Ничего не найдено. Измени запрос или фильтр.','Нічого не знайдено. Зміни запит або фільтр.','No matches. Try another word or filter.');
const match62=(l,q)=>!q||lessonSearchText86(l).includes(q);
function search62(id,label,value=''){
 return '<label class="find62">'+navIcon11('find')+'<input autocomplete="off" type="search" id="'+id+'" aria-label="'+esc(label)+'" placeholder="'+esc(label)+'" value="'+esc(value)+'"></label>'
}
const fresh62=()=>({q:'',filter:'all',track:'all',sort:'course',limit:9});
let browse62=fresh62(),sheetQuery62='';
function resultRows62(k,criteria){
 const q=filterText61(criteria.q);
 const base=lessons.filter(l=>k==='practice'||l.track===k);
 const saved=criteria.filter==='saved'?new Set(studyState84().saved):null;
 const rows=base.map((l,i)=>({l,i})).filter(({l})=>(k!=='practice'||criteria.track==='all'||l.track===criteria.track)&&match62(l,q)&&
  (criteria.filter==='all'||(criteria.filter==='saved'?saved.has(l.id):Boolean(progress[l.id])===(criteria.filter==='done'))));
 if(criteria.sort==='title')rows.sort((a,b)=>title(a.l).localeCompare(title(b.l),lang));
 if(criteria.sort==='recent')rows.sort((a,b)=>(Date.parse(progress[b.l.id]?.updatedAt)||0)-(Date.parse(progress[a.l.id]?.updatedAt)||0));
 const next=rows.length>criteria.limit;
 const meta='<div class="results62" role="status">'+esc(t('lessons'))+' <b>'+rows.length+' / '+base.length+'</b></div>';
 if(!rows.length)return meta+notice(noMatch62())+btn(t('reset'),'reset62','outline small');
 return meta+'<div class="grid3 lessons62">'+rows.slice(0,criteria.limit).map(({l,i})=>card(l,i)).join('')+'</div>'+
 (next?btn(L('Další lekce','Ещё уроки','Ще уроки','Show more lessons')+'  ·  '+criteria.limit+' / '+rows.length,'more62','outline more62'):'')
}
function card(l,i){
 const p=progress[l.id],index=String(i+1).padStart(2,'0');
 const display=title(l),note=display===l.title?l.examples[0]?.[0]:l.title;
 return '<article class="card lesson-card '+esc(l.track)+'"><div class="top62"><span class="num62">'+index+'</span><span>'+levelName(l.track)+'</span>'+(p?'<b>✓ '+esc(t('done'))+'</b>':'')+'</div><h3>'+esc(display)+'</h3><p class="muted" lang="cs">'+esc(note)+'</p><button class="open62" data-act="lesson:'+esc(l.id)+'">'+esc(t('continue'))+navIcon11('right')+'</button></article>'
}
function cards(list){return '<div class="grid3 lessons62">'+list.map(card).join('')+'</div>'}
function outline63(track){
 const syllabus=[
 ['A1',L('První věty a každodenní situace','Первые фразы и бытовые ситуации','Перші речення та побутові ситуації','First sentences and everyday situations'),L('Představit se, říct odkud jsi, objednat si, zeptat se na cestu.','Представиться, рассказать, откуда ты, сделать заказ, спросить дорогу.','Представитися, сказати, звідки ти, зробити замовлення, запитати дорогу.','Introduce yourself, say where you are from, order food and ask for directions.'),L('Být, mít, osobní zájmena, přítomný čas, rod, 1. a 4. pád.','Být, mít, личные местоимения, настоящее время, род, 1-й и 4-й падежи.','Být, mít, особові займенники, теперішній час, рід, 1-й і 4-й відмінки.','Být, mít, personal pronouns, present tense, gender, nominative and accusative.'),'Dobrý den, chtěl bych jednu kávu.'],
 ['A2',L('Samostatně zvládat praktické situace','Самостоятельно справляться с бытовыми ситуациями','Самостійно давати раду побутовим ситуаціям','Handle practical situations independently'),L('Domluvit termín, popsat včerejšek a plány, koupit jízdenku, požádat o pomoc.','Договориться о встрече, рассказать о вчерашнем дне и планах, купить билет, попросить помощи.','Домовитися про зустріч, розповісти про вчора та плани, купити квиток, попросити допомоги.','Arrange an appointment, describe yesterday and plans, buy a ticket and ask for help.'),L('Minulý a budoucí čas, pády s předložkami, zvratná slovesa, porovnávání.','Прошедшее и будущее время, падежи с предлогами, возвратные глаголы, сравнение.','Минулий і майбутній час, відмінки з прийменниками, зворотні дієслова, порівняння.','Past and future, prepositions and cases, reflexives, comparisons.'),'Včera jsem byl v práci, zítra pojedu do Brna.'],
 ['B1',L('Vyprávět a řešit problémy','Рассказывать и решать проблемы','Розповідати й розв’язувати проблеми','Tell stories and solve problems'),L('Popsat zkušenost, vysvětlit potíž, vyjádřit názor a stručně ho zdůvodnit.','Описать опыт, объяснить проблему, выразить и кратко обосновать мнение.','Описати досвід, пояснити проблему, висловити й коротко обґрунтувати думку.','Describe an experience, explain a problem and give a brief reason for an opinion.'),L('Slovesný vid, vedlejší věty, podmiňovací způsob, krátká zájmena a slovosled.','Вид глагола, придаточные предложения, условное наклонение и порядок слов.','Вид дієслова, підрядні речення, умовний спосіб і порядок слів.','Verb aspect, subordinate clauses, conditional, clitics and word order.'),'Kdyby mi ujel autobus, zavolal bych do práce.'],
 ['B2',L('Plynulá diskuse a práce s textem','Свободная дискуссия и работа с текстом','Вільна дискусія й робота з текстом','Fluent discussion and text'),L('Srovnat možnosti, udržet rozhovor o známém tématu a napsat přehledný formální e-mail.','Сопоставить варианты, поддержать разговор и написать понятное официальное письмо.','Порівняти варіанти, підтримати розмову й написати зрозумілий офіційний лист.','Compare options, maintain a discussion and write a clear formal email.'),L('Vazby sloves, trpný rod, souvětí, spojovací výrazy, formální a neformální styl.','Управление глаголов, страдательный залог, сложные предложения, связки и регистр.','Керування дієслів, пасивний стан, складні речення, сполучні вирази й регістр.','Verb government, passive voice, complex sentences, connectors and register.'),'Přestože je první řešení levnější, druhé může být spolehlivější.'],
 ['C1',L('Přesné a strukturované vyjadřování','Точное и структурированное выражение мыслей','Точне й структуроване висловлення думок','Precise and structured expression'),L('Shrnout delší text, obhájit stanovisko, reagovat na námitku a upravit styl podle situace.','Кратко изложить длинный текст, обосновать позицию, ответить на возражение и подобрать стиль.','Стисло викласти довгий текст, обґрунтувати позицію, відповісти на заперечення й дібрати стиль.','Summarize longer texts, defend a position, answer objections and adapt register.'),L('Návaznost textu, nominalizace, významové odstíny, idiomy a stylistická volba.','Связность, номинализация, оттенки смысла, идиомы и стилистический выбор.','Зв’язність, номіналізація, відтінки значення, ідіоми та стилістичний вибір.','Cohesion, nominalization, nuances, idioms and stylistic choice.'),'Z dostupných podkladů nelze vyvodit jednoznačný závěr.'],
 ['C2',L('Jemné rozdíly, přesnost a pružnost','Тонкие различия, точность и гибкость','Тонкі відмінності, точність і гнучкість','Subtle distinctions, accuracy and flexibility'),L('Vystihnout nevyřčený význam, parafrázovat složitý argument a přesně volit míru formálnosti.','Улавливать подтекст, переформулировать сложный аргумент и точно выбирать степень формальности.','Уловлювати підтекст, перефразовувати складний аргумент і точно добирати рівень формальності.','Interpret implied meaning, paraphrase a complex argument and choose an appropriate degree of formality.'),L('Pragmatika, obrazná řeč, kolokace, důraz, jemné rozdíly ve významu a stylu.','Прагматика, образность, сочетаемость, акценты и тонкие различия смысла и стиля.','Прагматика, образність, сполучуваність, акценти й тонкі відмінності значення та стилю.','Pragmatics, figurative language, collocation, emphasis and subtle stylistic differences.'),'Nejde ani tak o samotný výsledek jako spíše o způsob, jímž jsme k němu dospěli.']
 ];
 const list=syllabus.slice(tracks30.indexOf(track)*2,tracks30.indexOf(track)*2+2);
 return '<details class="card outline63"><summary>'+esc(L('Osnova a cíle kurzu','План и цели курса','План і цілі курсу','Course outline and goals'))+'</summary><p class="muted">'+esc(L('Orientační plán výuky. Není oficiálním hodnocením CEFR; jednotlivé lekce pokrývají cíle postupně.','Ориентировочный план, не официальная оценка CEFR; темы изучаются постепенно.','Орієнтовний план, не офіційне оцінювання CEFR; теми вивчаються поступово.','A suggested learning plan, not an official CEFR assessment. Lessons cover objectives progressively.'))+'</p><div class="grid2">'+list.map(([level,heading,goal,grammar,sample])=>'<section class="item"><div><strong>'+esc(level+' · '+heading)+'</strong><p>'+esc(goal)+'</p><p><b>'+esc(L('Gramatika','Грамматика','Граматика','Grammar'))+':</b> '+esc(grammar)+'</p><p lang="cs"><b>'+esc(sample)+'</b></p></div></section>').join('')+'</div></details>'
}
function reviewQueue63(k){
 const rows=lessons.filter(l=>(k==='practice'||k===l.track)&&progress[l.id]&&progress[l.id].maxScore>0&&progress[l.id].score/progress[l.id].maxScore<.7).sort((a,b)=>progress[a.id].score/progress[a.id].maxScore-progress[b.id].score/progress[b.id].maxScore);
 if(!rows.length)return '';
 return '<section class="card outline63"><h2>'+esc(L('Procvič si slabší lekce','Повтори сложные уроки','Повтори складні уроки','Review weaker lessons'))+'</h2><p class="muted">'+esc(L('Výběr podle tvých posledních výsledků, nikoli nová známka.','Подбор по последним результатам, не новая оценка.','Добір за останніми результатами, не нова оцінка.','Selected from your latest results, not a new grade.'))+'</p>'+rows.slice(0,4).map(l=>'<div class="item"><div><strong>'+esc(title(l))+'</strong><p>'+Math.round(progress[l.id].score/progress[l.id].maxScore*100)+' % · '+levelName(l.track)+'</p></div>'+btn(L('Zopakovat','Повторить','Повторити','Review'),'lesson:'+l.id,'outline small')+'</div>').join('')+'</section>'
}
function catalog(k){
 const practice=k==='practice',state=browse62,{n,total}=levelStats62(k);
 const filters=[['all',all62()],['open',L('Nedokončené','Не пройдены','Незавершені','Unfinished')],['done',L('Hotové','Пройдены','Завершені','Completed')],['saved',L('Uložené','Сохранённые','Збережені','Saved')]];
 const intro='<header class="courseHead62 '+k+'"><div><small>'+(practice?'A1–C2':levelName(k))+'</small><h1>'+esc(t(k))+'</h1><p>'+esc(practice?t('practiceDesc'):trackDesc(k))+'</p><div class="headMeter62">'+meter62(n,total)+'<b>'+n+' / '+total+'</b></div></div>'+levelArt62(k)+'</header>';
 const shortcuts=practice?(lab50?.dailyBox()||'')+'<div class="links62 actions62">'+destination62('conversation','conversation',t('conversation'))+destination62('materials','resources',t('materials'))+destination62('game','train',t('game'))+'</div>':'';
 const levels=practice?'<select id="level62" aria-label="'+esc(L('Úroveň','Уровень','Рівень','Level'))+'"><option value="all">'+esc(L('Všechny úrovně','Все уровни','Усі рівні','All levels'))+'</option>'+tracks30.map(v=>'<option value="'+v+'" '+(state.track===v?'selected':'')+'>'+levelName(v)+'</option>').join('')+'</select>':'';
 return intro+(!practice?outline63(k):'')+reviewQueue63(k)+shortcuts+'<div class="filters62">'+search62('search',t('search'),state.q)+levels+sortControl86(state)+'<div class="chips62">'+filters.map(([id,text])=>'<button type="button" aria-pressed="'+(state.filter===id)+'" data-status62="'+id+'">'+esc(text)+'</button>').join('')+'</div></div><div id="catalog">'+resultRows62(k,state)+'</div>'
}
function refreshResults62(expand=false){
 const list=$('#catalog');
 if(!list)return;
 const count=list.querySelectorAll('.lesson-card').length;
 browse62.limit=expand?browse62.limit+9:9;
 list.innerHTML=resultRows62(screen,browse62);
 if(expand)list.querySelectorAll('.open62')[count]?.focus()
}
root.addEventListener('click',e=>{
 const chip=e.target.closest('[data-status62]');
 if(chip){
  browse62.filter=chip.dataset.status62;
  for(const b of chip.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===chip));
  refreshResults62()
 }
 const jump=e.target.closest('[data-jump62]');
 if(jump){
  const node=document.getElementById(jump.dataset.jump62);
  if(node){node.focus({preventScroll:true});node.scrollIntoView({block:'start'})}
 }
});
root.addEventListener('change',e=>{
 if(e.target.id==='level62'){browse62.track=e.target.value;refreshResults62()}
 if(e.target.id==='sort86'){browse62.sort=e.target.value;refreshResults62()}
});
root.addEventListener('input',e=>{
 if(e.target.id==='search'){browse62.q=e.target.value;refreshResults62()}
 if(e.target.id==='sheetSearch62'){sheetQuery62=e.target.value;$('#sheets62').innerHTML=sheetResults62(sheetQuery62)}
});

function jump62(items){
 return '<div class="jumps62">'+items.map(([id,label])=>'<button type="button" class="button ghost small" data-jump62="'+id+'">'+esc(label)+'</button>').join('')+'</div>'
}
function lesson(){
 if(!current)return notice(t('empty'));
 const l=current,q=l.questions[qi],count=l.questions.length;
 const actions='<div class="row leadActions62">'+btn('‹ '+t(l.track),'go:'+l.track,'outline small')+btn(t('worksheet'),'worksheet:'+l.id,'outline small')+lessonSave84(l)+'</div>';
 const header='<header class="lessonHead62"><small>'+levelName(l.track)+'</small><h1>'+esc(title(l))+'</h1>'+(title(l)!==l.title?'<p lang="cs">'+esc(l.title)+'</p>':'')+jump62([['samples62',t('examples')],['recall62',L('Opakování','Повторение','Повторення','Review')],['quiz62',t('quiz')]])+'</header>';
 const text=String(field(l,'text')||'').trim().split(/\n+/).map(p=>'<p>'+esc(p)+'</p>').join('');
 const rows=l.examples.map(x=>'<div class="example"><div><strong lang="cs">'+esc(x[0])+'</strong>'+(lang==='cs'?'':'<span>'+esc(x[transIndex()])+'</span>')+'</div>'+speakButton(x[0])+'</div>').join('');
 const examples='<section class="card lessonBody62"><div class="prose62">'+text+'</div><h2 tabindex="-1" id="samples62">'+esc(t('examples'))+'</h2><div class="examples">'+rows+'</div></section>';
 const recap='<div tabindex="-1" id="recall62">'+recall40(l)+btn(L('Sdílet lekci','Поделиться уроком','Поширити урок','Share lesson'),'shareLesson:'+l.id,'outline small')+'</div>';
 const quiz='<section class="card quiz" id="quiz62" tabindex="-1"><div class="row"><span class="label">'+esc(t('quiz'))+'</span><span id="questionCounter" aria-live="polite">'+(qi+1)+' / '+count+'</span></div><progress id="quizMeter62" aria-label="'+esc(t('quiz'))+'" max="'+count+'" value="'+(qi+Number(!!checked))+'"></progress><h2 id="questionPrompt">'+esc(lang==='en'?(q.promptEn||q.prompt):q.prompt)+'</h2><p id="questionHint" class="muted">'+esc(lang==='en'?q.hintEn||'':'')+'</p><div id="question">'+question(q)+'</div></section>';
 return '<div class="panel reader62">'+actions+header+micro62(l)+examples+recap+quiz+'</div>'
}
function sheetResults62(value){
 const q=filterText61(value);
 return tracks30.map(k=>{
  const list=lessons.filter(l=>l.track===k&&match62(l,q));
  if(!list.length)return '';
  const rows=list.map(l=>'<div class="item"><strong>'+esc(title(l))+'</strong>'+btn(t('worksheet'),'worksheet:'+l.id,'outline small')+(['v3-gender','v3-motion','v3-register'].includes(l.id)?'<a class="button ghost small" href="pdf/czechly-'+esc(l.id)+'.pdf" target="_blank" rel="noopener">PDF</a>':'')+'</div>');
  return '<details class="card folder '+k+'" '+(q?'open':'')+'><summary><span class="spot62">'+navIcon11('folder')+'</span><span><b>'+esc(t(k))+'</b><small>'+levelName(k)+'</small></span><span class="count62">'+list.length+'</span>'+navIcon11('arrow')+'</summary><div class="list">'+rows.join('')+'</div></details>'
 }).join('')||notice(q?noMatch62():t('empty'))
}
function materialFolders(){
 const h=L('Pracovní listy k lekcím','Рабочие листы к урокам','Робочі аркуші до уроків','Lesson worksheets');
 const tip=L('Najdi lekci, otevři pracovní list a vytiskni ho nebo ulož jako PDF.','Найди урок и открой рабочий лист. Его можно распечатать или сохранить в PDF.','Знайди урок і відкрий робочий аркуш. Його можна надрукувати або зберегти у PDF.','Find a lesson and open its worksheet to print or save as a PDF.');
 return '<h1>'+esc(t('materials'))+'</h1><p>'+esc(tip)+'</p><section class="sheets62"><div class="sheetHead62"><h2>'+esc(h)+'</h2>'+search62('sheetSearch62',t('search'),sheetQuery62)+'</div><div class="folder-list" id="sheets62">'+sheetResults62(sheetQuery62)+'</div></section>'
}
function practicePdf(){
 const archives=L('Pracovní sešity','Рабочие тетради','Робочі зошити','Workbooks');
 const practice=L('Situace z praxe','Жизненные ситуации','Життєві ситуації','Everyday situations');
 const sets=[['beginner',t('beginner'),'A1–A2'],['advanced',t('advanced'),'B1–B2'],['practice24',practice,'A1–B2']];
 const languages=[['uk','Українська'],['ru','Русский'],['en','English']];
 const list=sets.map(([file,h,level])=>'<article class="card workbook62"><small>'+level+' · PDF</small><h3>'+esc(h)+'</h3>'+languages.map(([k,label])=>'<a href="pdf/czechly-'+file+'-'+k+'.pdf" target="_blank" rel="noopener" lang="'+k+'">'+label+navIcon11('download')+'</a>').join('')+'</article>').join('');
 return heading62(archives)+'<div class="courses62">'+list+'</div>'
}
function materialsPage(){
 const other=!materials.length?'':heading62(L('Další materiály','Дополнительные материалы','Додаткові матеріали','More materials'))+'<div class="card list">'+materials.map(m=>'<div class="item"><strong>'+esc(m.title)+'</strong><a class="button ghost" href="'+esc(m.href||('/api/materials/'+encodeURIComponent(m.id)+'/download'))+'" target="_blank" rel="noopener">'+esc(t('download'))+'</a></div>').join('')+'</div>';
 return materialFolders()+(extra51?.pdfs()||'')+practicePdf()+other
}
function dictionaryPage(){
 const search=L('Hledat slovo nebo frázi','Найти слово или фразу','Знайти слово або фразу','Find a word or phrase');
 const top='<div class="strip51"><h1>'+esc(t('dictionary'))+'</h1>'+btn(labels33('saved'),'go:saved','outline small')+'</div>';
 const types=['all','verb','noun','adjective','other','phrase'].map(k=>'<option value="'+k+'" '+(dictType40===k?'selected':'')+'>'+esc(cat40(k))+'</option>').join('');
 return top+'<div class="filters62 dict-filter40">'+search62('dictionarySearch',search,dictQuery40)+'<select id="dictType40" aria-label="'+esc(L('Kategorie','Категория','Категорія','Category'))+'">'+types+'</select></div><div id="dictionaryResults" class="dictionary-list">'+dictionaryCombined40(dictQuery40)+'</div>'
}

function worksheetPage(){const l=current;if(!l||!lessons.some(x=>x.id===l.id))return notice(t('empty'));return '<article class="worksheet"><div class="row no-print">'+btn(t('back'),'go:materials','outline')+' '+btn(L('Tisk / uložit PDF','Печать / сохранить PDF','Друк / зберегти PDF','Print / save PDF'),'print')+'</div><img class="worksheet-logo" src="logo.webp" alt="Czechly"><h1>'+esc(title(l))+'</h1><p>'+esc(levelName(l.track)+' · '+l.title)+'</p><div class="worksheet-text">'+esc(field(l,'text')).replace(/\n/g,'<br>')+'</div><h2>'+esc(t('examples'))+'</h2>'+l.examples.map(x=>'<p><strong>'+esc(x[0])+'</strong> — '+esc(x[transIndex()]||'')+'</p>').join('')+paper62(l)+'<h2>'+esc(t('quiz'))+'</h2>'+l.questions.map((q,i)=>'<div class="worksheet-question"><b>'+(i+1)+'. '+esc(q.prompt)+'</b>'+(q.options.length?'<p>'+esc(q.options.join(' / '))+'</p>':'')+'<p>________________________________________</p></div>').join('')+(l.questions.every(q=>Array.isArray(q.answers))?'<section class="worksheet-key"><h2>'+esc(L('Řešení','Ответы','Відповіді','Answer key'))+'</h2>'+paper62(l,true)+l.questions.map((q,i)=>'<p>'+(i+1)+'. '+esc(q.answers.join(' / '))+'</p>').join('')+'</section>':'')+'</article>'}
function question(q){let control=q.type==='fill'?'<input id="fill" class="field" aria-label="'+esc(t('answer'))+'" value="'+esc(chosen[0]??'')+'" '+(checked?'disabled':'')+'>':q.type==='order'?'<div class="options" aria-label="'+esc(t('answer'))+'">'+chosen.map((x,i)=>'<button class="option selected" data-act="remove:'+i+'" '+(checked?'disabled':'')+'>'+esc(x)+'</button>').join('')+'</div><div class="options">'+q.options.map((x,i)=>{const used=chosen.filter(v=>v===x).length;const idx=q.options.slice(0,i+1).filter(v=>v===x).length;return '<button class="option" data-act="pick:'+i+'" '+(checked||used>=idx?'disabled':'')+'>'+esc(x)+'</button>'}).join('')+'</div>'+(!checked?btn(t('reset'),'clear','outline small'):''): '<div class="options">'+q.options.map((x,i)=>'<button class="option '+(chosen[0]===x?'selected':'')+'" data-act="pick:'+i+'" '+(checked?'disabled':'')+'>'+esc(x)+'</button>').join('')+'</div>';return control+(checked?'<div class="feedback" role="status"><strong>'+esc(t(checked.correct?'correct':'incorrect'))+'</strong><p>'+esc(checked.answers.join(' / '))+'</p>'+esc(field(checked,'explanation'))+'</div>'+btn(t(qi+1===current.questions.length?'finish':'next'),'next'): '<div style="margin-top:15px">'+btn(t('check'),'check')+'</div>')}
function progress87Rows(catalog=lessons,results=progress){
 catalog=catalog.filter(l=>l.published!==false);
 const score=l=>{const r=results[l.id];return r&&Number.isFinite(r.score)&&Number.isFinite(r.maxScore)&&r.maxScore>0?Math.max(0,Math.min(100,Math.round(r.score/r.maxScore*100))):null};
 const levels=tracks30.map(track=>{const list=catalog.filter(l=>l.track===track),done=list.filter(l=>score(l)!==null);return {track,total:list.length,done:done.length,percent:list.length?Math.round(done.length/list.length*100):0}});
 const recent=catalog.filter(l=>score(l)!==null).map(l=>({l,score:score(l),date:Date.parse(results[l.id].updatedAt)||0})).sort((a,b)=>b.date-a.date);
 return {levels,recent,review:recent.filter(r=>r.score<70).sort((a,b)=>a.score-b.score||b.date-a.date)};
}
function progress87(){
 const {levels,recent,review}=progress87Rows();
 const label=L('Pokrok podle úrovní','Прогресс по уровням','Прогрес за рівнями','Progress by level');
 const row=r=>'<div class="progressRow87"><div><small>'+esc(levelName(r.l.track))+'</small><strong>'+esc(title(r.l))+'</strong></div><span class="result87 '+(r.score<70?'weak87':'')+'">'+r.score+' %</span>'+btn(L('Zopakovat','Повторить','Повторити','Review'),'lesson:'+r.l.id,'outline small')+'</div>';
 return '<section class="progress87" aria-labelledby="progressTitle87"><div class="progressHead87"><div><h2 id="progressTitle87">'+esc(label)+'</h2><p>'+esc(L('Přehled skutečných výsledků tvých zveřejněných lekcí.','Обзор реальных результатов опубликованных уроков.','Огляд справжніх результатів опублікованих уроків.','Your actual results for published lessons.'))+'</p></div></div><div class="levels87">'+levels.map(x=>'<article><div><span class="levelTag87">'+esc(levelName(x.track))+'</span><strong>'+x.done+' / '+x.total+'</strong></div><h3>'+esc(t(x.track))+'</h3><progress value="'+x.percent+'" max="100" aria-label="'+esc(levelName(x.track)+' '+label)+'">'+x.percent+'%</progress><small>'+x.percent+' % '+esc(L('dokončeno','завершено','завершено','complete'))+'</small>'+btn(L('Otevřít kurz','Открыть курс','Відкрити курс','Open course'),'go:'+x.track,'outline small')+'</article>').join('')+'</div><div class="progressLists87"><div><h3>'+esc(L('Doporučené opakování','Рекомендуемое повторение','Рекомендоване повторення','Recommended review'))+'</h3>'+(review.length?review.slice(0,4).map(row).join(''):'<p class="muted">'+esc(L('Zatím nemáš výsledek pod 70 %.','Пока нет результатов ниже 70 %.','Поки немає результатів нижче 70 %.','No results below 70% yet.'))+'</p>')+'</div><div><h3>'+esc(L('Poslední výsledky','Последние результаты','Останні результати','Latest results'))+'</h3>'+(recent.length?recent.slice(0,4).map(row).join(''):'<p class="muted">'+esc(L('Dokonči první lekci a její výsledek se zde zobrazí.','Заверши первый урок, и результат появится здесь.','Заверши перший урок, і результат з’явиться тут.','Complete your first lesson to see its result here.'))+'</p>')+'</div></div></section>';
}
function profile(){const done=lessons.filter(l=>progress[l.id]);return '<h1>'+esc(t('profile'))+'</h1>'+'<div class="welcomeStrip73"><div><strong>'+esc(L('Jsi tu poprvé?','Ты здесь впервые?','Ти тут уперше?','New to Czechly?'))+'</strong><p>'+esc(L('Vyber si kurz a nauč se česky pro život v Česku.','Выбери курс и учи чешский для жизни в Чехии.','Обери курс і вивчай чеську для життя в Чехії.','Choose a course and learn Czech for daily life in Czechia.'))+'</p></div>'+infolink73('welcome',null,'button outline')+'</div>'+
 (lang==='en'?'<a class="entry51" href="./en/">Return to English course →</a>':'')+(cloudMode&&me?.username?'<p class="muted">@'+esc(me.username)+'</p>':'')+(online&&!me?notice({cs:'Přihlas se pro trvalé uložení pokroku.',uk:'Увійди, щоб зберігати прогрес.',ru:'Войди, чтобы сохранять прогресс.',en:'Sign in to save your progress.'}[lang]):'')+(cloudMode&&me&&!me.ageConfirmed?'<form class="card form" id="setupProfile"><h2>'+esc(L('Dokonči nastavení účtu','Заверши настройку аккаунта','Заверши налаштування акаунта',"Complete your account setup"))+'</h2><p class="muted">'+esc(L('Vyber si uživatelské jméno (3–30 písmen bez diakritiky, číslic nebo podtržítek). Po potvrzení věku budeme ukládat tvůj pokrok.','Выбери имя пользователя (3–30 латинских букв, цифр или знаков подчёркивания). После подтверждения возраста будет сохраняться прогресс.','Обери ім’я користувача (3–30 латинських літер, цифр або знаків підкреслення). Після підтвердження віку прогрес зберігатиметься.',"Choose a username (3–30 letters without accents, digits or underscores). After you confirm your age, we will save your progress."))+'</p><label>'+esc(L('Uživatelské jméno','Имя пользователя','Ім’я користувача',"Username"))+'<input name="username" minlength="3" maxlength="30" pattern="[a-zA-Z0-9_]{3,30}" required autocomplete="username"></label><label class="checkbox"><input type="checkbox" name="age" required>'+esc(t('age'))+'</label><button class="button">'+esc(t('save'))+'</button><p id="status"></p></form>':'')+dashboard40()+progress87()+(six?.plan()||'')+'<div class="summary62">'+(lab50?.personal()||'')+(extra51?.chart()||'')+'</div>'+'<p class="muted">'+esc(t('result'))+': '+done.reduce((a,l)=>a+progress[l.id].score,0)+' / '+done.reduce((a,l)=>a+progress[l.id].maxScore,0)+'</p>'+'<div class="section-title"><h2>'+esc(t('completed'))+'</h2></div>'+ (done.length?cards(done):notice(t('empty')))}
let cloudAuthScreen='login';
function cloudLogin(){
 const c=CzechlyCloud;
 const migration87=location.origin==='https://czechly-learn.vercel.app';
 const legacy87='<a class="button outline" href="https://czechly-sigma.vercel.app/?lang='+encodeURIComponent(lang)+'#login">'+esc(L('Přejít na ověřené přihlášení','Перейти к проверенному входу','Перейти до перевіреного входу','Open verified sign-in'))+'</a>';
 const age='<label class="checkbox"><input type="checkbox" name="age" required>'+esc(t('age'))+'</label>';
 const email='<label>'+esc(t('email'))+'<input type="email" name="email" required autocomplete="email"></label>';
 const pw=(fresh=false)=>'<label>'+esc(t('password'))+'<span class="password80"><input type="password" name="password" minlength="'+(fresh?8:1)+'" maxlength="256" required autocomplete="'+(fresh?'new-password':'current-password')+'"><button type="button" class="button outline small" data-password80 aria-pressed="false">'+esc(L('Zobrazit','Показать','Показати','Show'))+'</button></span></label>';
 const privacy='<p class="muted">'+esc(L('V účtu ukládáme identifikátor přihlášení, přezdívku a pokrok. Bez reklamy. Účet je pro věk 15+.','В аккаунте храним идентификатор входа, имя пользователя и прогресс. Без рекламы. Для возраста 15+.','В акаунті зберігаємо ідентифікатор входу, ім’я користувача та прогрес. Без реклами. Вік 15+.',"Your account stores a login identifier, username and progress. No advertising. Accounts are for ages 15 and older."))+' <a href="#legal">'+esc(t('legal'))+'</a></p>';
 const back=btn(t('back'),'authScreen:login','ghost');
 if(c.onboarding)return '<div class="panel card"><h1>'+esc(L('Nastav vlastní heslo','Установи пароль','Встанови пароль',"Set your password"))+'</h1><form class="form" id="invitePassword"><label>'+esc(L('Nové heslo (nejméně 12 znaků)','Новый пароль (минимум 12 символов)','Новий пароль (мінімум 12 символів)',"New password (at least 12 characters)"))+'<input name="password" type="password" minlength="12" maxlength="256" required autocomplete="new-password"></label><button class="button">'+esc(t('save'))+'</button><p id="status"></p></form></div>';
 let html='';
 if(migration87&&cloudAuthScreen!=='login'){
  html='<h1>'+esc(t('login'))+'</h1>'+notice(L('Registrace, Google a obnovení hesla zatím fungují na původní adrese.','Регистрация, Google и восстановление пароля пока доступны на прежнем адресе.','Реєстрація, Google і відновлення пароля поки доступні за попередньою адресою.','Registration, Google and password recovery currently use the original address.'))+legacy87+back;
 }else if(cloudAuthScreen==='register'){
  html='<h1>'+esc(t('register'))+'</h1>'+(!c.registration?notice(L('Registrace čeká na aktivaci poskytovatele e-mailu.','Регистрация ожидает настройки почты.','Реєстрація очікує налаштування пошти.',"Registration is waiting for the email provider to be configured.")):'<form class="form" id="cloudRegister">'+email+pw(true)+age+privacy+'<button class="button">'+esc(t('register'))+'</button></form>')+back;
 }else if(cloudAuthScreen==='recover'){
  html='<h1>'+esc(L('Obnovení hesla','Восстановление пароля','Відновлення пароля',"Reset password"))+'</h1><form class="form" id="cloudRecover">'+email+'<button class="button">'+esc(L('Poslat odkaz','Отправить ссылку','Надіслати посилання',"Send link"))+'</button></form>'+back;
 }else{
  html='<div class="authIntro71"><img src="logo.webp" alt=""><h1>'+esc(t('login'))+'</h1><p>'+text70('Pokračuj ve svém studiu češtiny.','Продолжай изучать чешский.','Продовжуй вивчати чеську.','Continue your Czech studies.')+'</p></div><div class="authMethods71"><section class="authMethod71"><h2>'+text70('E-mail a heslo','Почта и пароль','Пошта і пароль','Email and password')+'</h2><form class="form" id="auth"><label>'+esc(L('E-mail nebo uživatelské jméno','Email или имя пользователя','Email або ім’я користувача',"Email or username"))+'<input type="text" name="email" required autocomplete="username"></label>'+pw()+'<button class="button">'+esc(t('login'))+'</button></form>'+btn(L('Zapomenuté heslo','Забыли пароль','Забули пароль',"Forgot password?"),'authScreen:recover','ghost small')+'</section><section class="authMethod71"><h2>'+text70('Přihlášení přes Google','Вход через Google','Вхід через Google','Sign in with Google')+'</h2><form class="form" id="cloudGoogle">'+age+'<button type="submit" class="button outline" '+(c.google?'':'disabled')+'><span class="googleMark71" aria-hidden="true">G</span> Google'+(c.google?'':' · '+esc(L('čeká na konfiguraci','ожидает настройки','очікує налаштування',"waiting for configuration")))+'</button></form></section></div><div class="authNew71"><strong>'+text70('Ještě nemáš účet?','Ещё нет аккаунта?','Ще немає акаунта?','New to Czechly?')+'</strong>'+btn(t('register'),'authScreen:register','outline')+'</div>'+privacy;
 }
 if(migration87&&cloudAuthScreen==='login')html+='<div class="card"><p>'+esc(L('Na nové adrese se přihlas e-mailem nebo uživatelským jménem a heslem. Google, registrace a obnova hesla zatím používají původní adresu.','На новом адресе входи по почте или имени пользователя и паролю. Google, регистрация и восстановление пока на прежнем адресе.','На новій адресі входь за поштою або іменем користувача та паролем. Google, реєстрація та відновлення поки на попередній адресі.','On the new address, sign in with email or username and password. Google, registration and recovery still use the original address.'))+'</p>'+legacy87+'</div>';
 return '<div class="authWorkspace80"><section class="authBrand80"><img src="logo.webp" alt=""><strong>Czechly</strong><h2>'+esc(L('Čeština do života.','Чешский для жизни.','Чеська для життя.','Czech for everyday life.'))+'</h2><p>'+esc(L('Lekce od A1 do C2, poslech, cvičení a osobní studijní pokrok.','Уроки A1–C2, аудирование, задания и личный прогресс.','Уроки A1–C2, аудіювання, вправи й особистий прогрес.','A1–C2 lessons, listening, exercises and personal progress.'))+'</p></section><div class="panel card authPanel71">'+html+'<p id="status" role="status">'+esc(({callback_error:L('Přihlášení bylo zrušeno nebo se nepodařilo. Zkus to znovu.','Вход отменён или не удался. Попробуй ещё раз.','Вхід скасовано або не вдався. Спробуй ще раз.',"Sign-in was canceled or failed. Try again."),oauth_expired:L('Platnost přihlášení vypršela. Začni znovu ve stejné kartě.','Срок входа истёк. Начни заново в той же вкладке.','Термін входу минув. Почни знову в тій самій вкладці.',"Your sign-in expired. Start again in the same tab."),oauth_failed:L('Google přihlášení se nepodařilo. Zkus to znovu.','Не удалось войти через Google. Попробуй ещё раз.','Не вдалося увійти через Google. Спробуй ще раз.',"Google sign-in failed. Try again.")})[c.callbackMessage]||'')+'</p></div></div>';
}

root.addEventListener('click',ev=>{const b=ev.target.closest('[data-password80]');if(!b)return;const field=b.parentElement.querySelector('input');const show=field.type==='password';field.type=show?'text':'password';b.setAttribute('aria-pressed',String(show));b.textContent=show?L('Skrýt','Скрыть','Приховати','Hide'):L('Zobrazit','Показать','Показати','Show')});
function login(){if(cloudMode)return cloudLogin()+legalLinks();return '<div class="panel"><div class="card"><h1>'+esc(t(register?'register':'login'))+'</h1>'+(!online?notice(t('demo')):'<form class="form" id="auth"><label>'+esc(t('email'))+'<input type="email" name="email" required autocomplete="email"></label><label>'+esc(t('password'))+'<input type="password" name="password" required minlength="8" autocomplete="'+(register?'new-password':'current-password')+'"></label>'+(register?'<label class="checkbox"><input type="checkbox" name="age" required>'+esc(t('age'))+'</label>':'')+'<button class="button">'+esc(t(register?'register':'login'))+'</button></form><p id="status" role="status"></p>'+btn(t('switch'),'switch','ghost'))+'</div></div>'}
const dialogues=[{place:['V obchodě','В магазине','У магазині','In a shop'],prompt:'Dobrý den, co si přejete?',options:['Prosím jeden chléb.','Já včera chléb.','Mít chléb vy.'],answer:0,reply:'Tady máte. Ještě něco?'},{place:['Na nádraží','На вокзале','На вокзалі','At the train station'],prompt:'Kam jedete?',options:['Jsem do Brna.','Jedu do Brna.','Jedu v Brně.'],answer:1,reply:'Vlak odjíždí v deset hodin.'},{place:['Ve škole','В школе','У школі','At school'],prompt:'Rozumíte úkolu?',options:['Ano, rozumím.','Ano, rozumět.','Ano, rozumí já.'],answer:0,reply:'Výborně. Zkuste napsat dvě věty.'},{place:['Domluva schůzky','Встреча','Зустріч','Making an appointment'],prompt:'Můžete přijít zítra?',options:['Zítra nemohl.','Zítra můžu přijít.','Zítra jsem přijít.'],answer:1,reply:'Skvělé, domluveno.'}];
let di=0,df=null;
function dialogue(){let d=dialogues[di];return '<section class="card"><span class="label">'+esc(d.place[transIndex()])+'</span><h2>'+esc(L('Konverzační trénink','Тренировка диалога','Тренування діалогу',"Conversation practice"))+'</h2><p><strong>'+esc(d.prompt)+'</strong></p>'+speakButton(d.prompt)+'<div class="options">'+d.options.map((x,i)=>btn(x,'dialog:'+i,'outline')).join('')+'</div>'+(df===null?'':notice(df===d.answer?d.reply:L('Zkus to znovu.','Попробуй ещё раз.','Спробуй ще раз.',"Try again.")))+(df===d.answer?speakButton(d.options[d.answer],L('Moje odpověď','Мой ответ','Моя відповідь','My answer'))+' '+speakButton(d.reply,L('Reakce','Ответ','Репліка','Reply')):'')+btn(L('Další situace','Следующая ситуация','Наступна ситуація',"Next situation"),'dialogNext','ghost')+'</section>'}
// A private, in-browser study assistant: retrieval from published lessons, not a generative model.
let assistantMessages=[],assistantLast=null;
const simplify=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const tutorTopics={
 sentence:/slovosled|sklad|word order|sentence|порядок|предложени|реченн|порядок слів/,
 byt:/\b(jsem|jsi|jsme|jste|jsou|byt|быть|бути|am|are)\b|verb to be|дієслово бути/,
 mit:/\b(mam|mas|mit|have|has)\b|иметь|мати/,
 past:/minuly|minulý|past tense|прошедш|минулий/,
 cases:/predlozk|preposition|падеж|відмін|pady|padu|předlož/,
 clitics:/\bse\s*(a|nebo|vs|,|and)\s*si\b|clitic|zvratn|возврат|зворот/,
 aspect:/vid sloves|slovesny vid|aspect|совершенн|доконан/,
 conditional:/podmin|conditional|would|условн|умовн|bych/,
 pronouns:/zajmen|pronoun|местоимен|займен/,
 negation:/zapor|negat|отрицан|запереч|neni|nejsme/,
 future:/budouc|future tense|будущ|майбут/,
 modal:/modal|muset|mohu|muzu|chci|must|мочь|могти/,
 accusative:/akuzativ|accusative|винительн|знахідн/,
 dative:/dativ|dative|дательн|давальн/,
 instrumental:/instrument|творительн|орудн/,
 comparative:/stupnov|comparative|superlative|степени|ступен|lepsi/,
 connectors:/spojk|conjunction|союз|сполучник/,
 relative:/vztazn|relative pronoun|относительн|відносн/,
 'questions-daily':/otazk|question word|where|when|вопрос|питан/,
 shopping:/nakup|shopping|market|магазин|покуп|крамниц/,
 appointments:/termin|appointment|schuzk|встреч|зустріч/,
 'false-friends':/zradn|false friend|ложн|хибн|pozor|cerstvy/
};
function tutorFind(query,previous=null){
 const q=simplify(query);
 if(!q.trim())return null;
 const matches=lessons.filter(l=>l.published!==false);
 const exact=matches.find(l=>[l.title,l.titleRu,l.titleUk,l.titleEn].filter(Boolean).some(x=>q.includes(simplify(x))));
 if(exact)return exact;
 // Specific cases trump generic mentions of cases.
 for(const id of ['accusative','dative','instrumental','relative','conditional',...Object.keys(tutorTopics)]){
  if(tutorTopics[id]?.test(q)){const found=matches.find(l=>l.id===id);if(found)return found}
 }
 if(previous&&/priklad|example|пример|приклад|more|dalsi|еще|ще|vice|більше/.test(q))return matches.find(l=>l.id===previous)||null;
 return null;
}
function tutorAnswer(query){
 const g=globalThis.CzechlyGuide82;
 const help=g?.detect(query);if(help){assistantLast=null;return g.reply(help,lang)}
 const l=tutorFind(query,assistantLast)||((g?.findLessons(query,lessons)||[]).map(x=>lessons.find(l=>l.id===x.id)).find(Boolean));
 if(!l)return {text:L('Zkus přesněji pojmenovat téma z výuky nebo otázku o webu Czechly, například akuzativ, minulý čas či přístup do knihovny.','Пока я объясняю темы уроков Czechly. Попробуй указать тему: винительный падеж, прошедшее время или глагол být.','Поки я пояснюю теми уроків Czechly. Спробуй назвати тему: знахідний відмінок, минулий час або дієслово být.','I can explain topics from the Czechly curriculum. Try a lesson name, such as accusative, past tense or the verb to be.'),id:null};
 assistantLast=l.id;
 const examples=(l.examples||[]).map(x=>lang==='cs'?x[0]:x[0]+' — '+(x[transIndex()]||x[0])).join('\n');
 const onlyExamples=/priklad|example|пример|приклад/.test(simplify(query));
 return {text:(onlyExamples?'':field(l,'text')+'\n\n')+L('Příklady','Примеры','Приклади','Examples')+':\n'+examples,id:l.id,title:title(l)};
}
function tutorSend(query){
 query=String(query||'').trim().slice(0,400);if(!query)return;
 assistantMessages.push({query,response:tutorAnswer(query)});if(assistantMessages.length>12)assistantMessages.shift();
 render();const list=$('#tutorMessages');if(list)list.scrollTop=list.scrollHeight;$('#tutorInput')?.focus();
}
function guideLinks82(response){
 const routes=new Set(['welcome','placement','beginner','advanced','profi','books','contact','login','account','pronunciation','dictation','conversation','mobile','materials','privacy','terms','feedback','status','en']);
 const links=(response.links||[]).filter(k=>routes.has(k));if(!links.length)return '';
 const source=response.source==='online-guide'?L('Zdroj: Czechly · online','Источник: Czechly · онлайн','Джерело: Czechly · онлайн','Source: Czechly · online'):L('Zdroj: Czechly · místní průvodce','Источник: Czechly · локальный помощник','Джерело: Czechly · локальний помічник','Source: Czechly · offline guide');
 return '<div class="tutor-guide-links82">'+links.map(k=>k==='en'?'<a class="button outline small" href="./en/">English</a>':btn(t(k),'go:'+k,'outline small')).join('')+'</div><small class="tutor-guide-source82">'+esc(source)+'</small>';
}
function ai(){
 const topics=[
 [L('Jak použít jsem a jsi?','Как использовать jsem и jsi?','Як використовувати jsem і jsi?','How do I use jsem and jsi?'),'byt'],
 [L('Jak skládat větu?','Как строить предложение?','Як будувати речення?','How is a sentence structured?'),'sentence'],
 [L('Vysvětli akuzativ','Объясни винительный падеж','Поясни знахідний відмінок','Explain the accusative'),'accusative'],
 [L('Jak mluvit v minulém čase?','Как говорить в прошедшем времени?','Як говорити в минулому часі?','How do I use the past tense?'),'past']
 ];
 return '<div class="tutor"><div class="tutor-heading"><div><h1>Czechly '+esc(L('asistent','помощник','помічник','assistant'))+'</h1><p>'+esc(L('Ptej se na češtinu, lekce, knihovnu nebo používání Czechly.','Спрашивай о чешском, уроках, библиотеке и работе Czechly.','Запитуй про чеську, уроки, бібліотеку та роботу Czechly.','Ask about Czech, lessons, the library or using Czechly.'))+'</p></div>'+btn(L('Nový chat','Новый чат','Новий чат','New chat'),'tutorReset','outline small')+'</div><div class="tutor-top62">'+(six?.tutor()||'')+'</div><div class="tutor-layout"><section class="card tutor-chat"><div class="tutor-status"><span class="status-dot"></span>'+esc(L('Výuka a průvodce Czechly · bez generativní AI','Уроки и справка Czechly · без генеративного ИИ','Уроки та довідка Czechly · без генеративного ШІ','Czechly curriculum and guide · no generative AI'))+'</div>'+(lab50?.tech()||'')+'<div id="tutorMessages" class="tutor-messages" aria-live="polite">'+(assistantMessages.length?assistantMessages.map(m=>'<div class="tutor-user">'+esc(m.query)+'</div><div class="tutor-reply"><strong>Czechly</strong><div class="chat-answer">'+esc(m.response.text)+'</div>'+guideLinks82(m.response)+(m.response.id?btn(L('Otevřít lekci','Открыть урок','Відкрити урок','Open lesson')+' · '+m.response.title,'lesson:'+m.response.id,'ghost small'):'')+'</div>').join(''):'<div class="tutor-welcome"><img src="logo.webp" alt=""><h2>'+esc(L('Co si dnes procvičíme?','Что сегодня потренируем?','Що сьогодні потренуємо?','What shall we practice today?'))+'</h2><p>'+esc(L('Vyber téma nebo napiš vlastní otázku.','Выбери тему или задай свой вопрос.','Обери тему або напиши своє запитання.','Choose a topic or enter a question.'))+'</p></div>')+'</div><form class="tutor-form" id="ask"><label class="sr-only" for="tutorInput">'+esc(t('ask'))+'</label><textarea id="tutorInput" name="question" maxlength="400" required placeholder="'+esc(L('Napiš otázku o češtině…','Напиши вопрос о чешском…','Напиши запитання про чеську…','Ask a question about Czech…'))+'"></textarea><button class="button">'+esc(t('send'))+' <span aria-hidden="true">↑</span></button></form><p class="tutor-note">'+esc(L('Dotazy zůstávají v této stránce do obnovení. Nevkládej osobní údaje.','Вопросы остаются на этой странице до обновления. Не вводи личные данные.','Запитання залишаються на цій сторінці до оновлення. Не вводь особисті дані.','Questions stay on this page until reload. Do not enter personal information.'))+'</p></section><aside class="card tutor-topics"><h2>'+esc(L('Zkus se zeptat','Попробуй спросить','Спробуй запитати','Try asking'))+'</h2>'+topics.map(([label,id])=>btn(label,'tutorTopic:'+id,'outline')).join('')+btn(L('Jak najdu knihovnu?','Где библиотека?','Де бібліотека?','Where is the library?'),'guide82:books','outline')+btn(L('Jak se přihlásit?','Как войти?','Як увійти?','How do I sign in?'),'guide82:account','outline')+'<hr><h3>'+esc(L('Jak asistent funguje','Как работает помощник','Як працює помічник','How it works'))+'</h3><p class="muted">'+esc(L('Vyhledá odpovídající publikovanou lekci a nabídne vysvětlení i příklady. Neumí spolehlivě opravovat libovolný text ani odpovídat mimo osnovu.','Находит опубликованный урок и показывает объяснения и примеры. Не исправляет произвольные тексты и не отвечает за пределами программы.','Знаходить опублікований урок і показує пояснення та приклади. Не виправляє довільні тексти й не відповідає поза програмою.','Finds a published lesson and shows its explanations and examples. It cannot reliably correct arbitrary text or answer beyond the curriculum.'))+'</p></aside></div></div>';
}

let game=null;
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function gameAct(op,id){
 if(op==='gameStart'){const pool=lessons.filter(l=>id==='all'||l.track===id).flatMap(l=>l.examples).filter(x=>x[0]&&x[['en','cs'].includes(lang)?3:lang==='uk'?2:1]);const unique=[...new Map(pool.map(x=>[x[0],x])).values()];const rounds=shuffle(unique).slice(0,10).map(x=>({example:x,options:shuffle([x[0],...shuffle(unique.filter(y=>y[0]!==x[0]&&y[['en','cs'].includes(lang)?3:lang==='uk'?2:1]!==x[['en','cs'].includes(lang)?3:lang==='uk'?2:1])).slice(0,3).map(y=>y[0])])}));game={rounds,index:0,score:0,answer:null};return render()}
 if(op==='gameAnswer'&&game&&game.answer===null&&game.index<game.rounds.length){const q=game.rounds[game.index];game.answer=Number(id);if(q.options[game.answer]===q.example[0])game.score++;return render()}
 if(op==='gameNext'&&game&&game.answer!==null){game.index++;game.answer=null;return render()}
 if(op==='gameReset'){game=null;return render()}
}
function gamePage(){
 const heading='<h1>'+esc(L('Hra: překlad vět','Игра: перевод фраз','Гра: переклад фраз',"Game: Translate sentences"))+'</h1><p class="muted">'+esc(L('Vyber správný český překlad z angličtiny. Deset kol, bez časového limitu.','Выбери правильный чешский перевод. Десять раундов без ограничения времени.','Обери правильний чеський переклад. Десять раундів без обмеження часу.',"Choose the correct Czech translation. Ten rounds, with no time limit."))+'</p>';
 if(!game)return heading+'<div class="grid2">'+['beginner','advanced','profi','all'].map(k=>'<div class="card"><h2>'+esc(k==='all'?t('all'):t(k))+'</h2>'+btn(t('start'),'gameStart:'+k)+'</div>').join('')+'</div>';
 if(game.index>=game.rounds.length)return heading+'<div class="card"><h2>'+esc(t('result'))+': '+game.score+' / '+game.rounds.length+'</h2>'+btn(L('Hrát znovu','Играть снова','Грати знову',"Play again"),'gameReset')+'</div>';
 const q=game.rounds[game.index];
 return heading+'<div class="card"><div class="row"><span class="label">'+(game.index+1)+' / '+game.rounds.length+'</span><span>'+esc(t('result'))+': '+game.score+'</span></div><h2>'+esc(q.example[['en','cs'].includes(lang)?3:lang==='uk'?2:1])+'</h2><div class="options">'+q.options.map((a,i)=>'<button class="option '+(game.answer===i?'selected':'')+'" data-act="gameAnswer:'+i+'" '+(game.answer!==null?'disabled':'')+'>'+esc(a)+'</button>').join('')+'</div>'+(game.answer===null?'':'<div class="feedback" role="status"><strong>'+esc(t(q.options[game.answer]===q.example[0]?'correct':'incorrect'))+'</strong><p>'+esc(q.example[0])+'</p></div>'+btn(t('next'),'gameNext'))+' '+btn(t('back'),'gameReset','outline small')+'</div>';
}
function oldMaterialsPage(){return '<h1>'+esc(t('materials'))+'</h1>'+(!materials.length?notice(t('empty')):'<div class="list card">'+materials.map(m=>'<div class="item"><div><strong>'+esc(m.title)+'</strong><div class="muted">PDF</div></div><a class="button ghost" href="/api/materials/'+encodeURIComponent(m.id)+'/download">'+esc(t('download'))+'</a></div>').join('')+'</div>')}
let studentPage=0,studentSearch='',studentDetail=null,adminLessonFilter='';
async function loadStudents(){users=await api('admin/users','GET',{page:studentPage,search:studentSearch});studentDetail=null;}
let deskTab62='lessons',page62=0,sort62='base',recent62=null;
const scheduleName62=()=>L('Naplánováno','Запланировано','Заплановано','Scheduled');
const liveName62=()=>L('Zveřejněno','Опубликовано','Опубліковано','Published');
const qualityName62=()=>L('Kontrola obsahu','Проверка контента','Перевірка контенту','Content review');
const issues62=l=>[
 l.questions.length<10&&L('Méně než 10 otázek','Меньше 10 вопросов','Менш ніж 10 запитань','Fewer than 10 questions'),
 (!l.titleEn?.trim()||!l.textEn?.trim()||l.examples.some(x=>!x[3]?.trim())||l.questions.some(x=>!x.explanationEn?.trim()))&&L('Neúplná angličtina','Неполный перевод на английский','Неповний переклад англійською','Incomplete English'),
 l.questions.some((q,i,all)=>all.slice(0,i).some(p=>filterText61(p.prompt)===filterText61(q.prompt)))&&L('Stejné zadání','Повтор задания','Повтор завдання','Repeated prompt'),
 l.questions.some(q=>!q.answers?.length||q.type==='choice'&&q.answers.some(a=>!q.options.includes(a)))&&L('Ověřit odpovědi','Проверить ответы','Перевірити відповіді','Check answers')
].filter(Boolean);
function afterSave62(l){
 recent62={id:l.id,title:l.title};deskTab62='lessons';page62=0;sort62='base';
 admin32={state:'all',track:'all',search:''}
}
function deskCards62(){
 const n=adminItems.filter(l=>due(l)).length,d=adminItems.filter(l=>!l.published).length;
 return '<div class="metrics62">'+[['all',t('lessons'),adminItems.length,'courses'],['published',liveName62(),n,'practice'],['scheduled',scheduleName62(),adminItems.length-n-d,'calendar'],['draft',t('draft'),d,'pencil']].map(([key,label,count,icon])=>'<button data-state62="'+key+'" class="metric62 '+key+'" aria-pressed="'+(deskTab62==='lessons'&&admin32.state===key)+'">'+navIcon11(icon)+'<span>'+esc(label)+'</span><b>'+count+'</b></button>').join('')+'</div>'
}
function deskRows62(){
 const all=adminList32();
 if(sort62==='title')all.sort((a,b)=>a.title.localeCompare(b.title,'cs'));
 if(sort62==='date')all.sort((a,b)=>(Date.parse(a.publishAt)||Infinity)-(Date.parse(b.publishAt)||Infinity));
 if(sort62==='base'&&recent62){
  const n=all.findIndex(l=>recent62.id?l.id===recent62.id:l.title===recent62.title);
  if(n>0)all.unshift(...all.splice(n,1))
 }
 const size=10,pages=Math.ceil(all.length/size);
 page62=Math.max(0,Math.min(pages-1,page62));
 if(!all.length)return notice(noMatch62())+'<button class="button outline" data-clear62>'+esc(t('reset'))+'</button>';
 const items=all.slice(size*page62,size*(page62+1)).map(l=>{
  const stage=!l.published?'draft':due(l)?'published':'scheduled';
  const date=l.publishAt?pragueInput(l.publishAt).replace('T',' '):'';
  const meta=levelName(l.track)+' · '+l.questions.length+' '+L('otázek','вопр.','зап.','questions');
  return '<article class="deskRow62 '+esc(l.track)+'"><span class="spot62">'+navIcon11('courses')+'</span><div><strong>'+esc(l.title)+'</strong><small>'+esc(meta)+'</small></div><div><span class="tag62 '+stage+'">'+esc(stage==='draft'?t('draft'):stage==='scheduled'?scheduleName62():liveName62())+'</span>'+(date?'<small>'+esc(date)+' · Praha</small>':'')+'</div><div class="deskActions62">'+btn(t('edit'),'edit:'+l.id,'ghost small')+
   [['duplicate','copy',L('Kopie','Копия','Копія','Duplicate')],['delete','bin',t('delete')]].map(([action,icon,label])=>'<button type="button" class="icon62" aria-label="'+esc(label+' · '+l.title)+'" title="'+esc(label)+'" data-act="'+action+':'+esc(l.id)+'">'+navIcon11(icon)+'</button>').join('')+'</div></article>'
 }).join('');
 const pager=pages<2?'':'<div class="pager62"><button class="button outline small" data-page62="-1" '+(!page62?'disabled':'')+' aria-label="'+esc(t('back'))+'">←</button><b>'+(page62+1)+' / '+pages+'</b><button class="button outline small" data-page62="1" '+(page62===pages-1?'disabled':'')+' aria-label="'+esc(t('next'))+'">→</button></div>';
 return '<div class="results62" role="status">'+esc(t('lessons'))+' <b>'+(size*page62+1)+'–'+Math.min(size*(page62+1),all.length)+' / '+all.length+'</b></div><div class="deskList62">'+items+'</div>'+pager
}
function deskLibrary62(){
 const sort=[['base',L('Výchozí pořadí','По умолчанию','Типовий порядок','Default order')],['title','A → Z'],['date',L('Datum vydání','Дата публикации','Дата публікації','Publication date')]];
 return '<section class="card library62" id="library62">'+
 '<div class="filters62">'+search62('adminSearch32',t('search'),admin32.search)+'<select id="adminTrack32" aria-label="'+esc(L('Úroveň','Уровень','Рівень','Level'))+'"><option value="all">'+esc(L('Všechny úrovně','Все уровни','Усі рівні','All levels'))+'</option>'+tracks30.map(k=>'<option value="'+k+'" '+(admin32.track===k?'selected':'')+'>'+levelName(k)+'</option>').join('')+'</select><select id="sort62" aria-label="'+esc(L('Seřadit','Сортировка','Сортування','Sort'))+'">'+sort.map(([v,label])=>'<option value="'+v+'" '+(sort62===v?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select><button class="link62" data-clear62>'+esc(t('reset'))+'</button></div><div id="rows62">'+deskRows62()+'</div></section>'
}
function admin33(){
 if(!(online&&['admin','editor'].includes(me?.role)||!cloudMode&&adminDemo))return '';
 const list=adminItems.map(l=>[l,issues62(l)]).filter(([,issues])=>issues.length);
 return '<div class="card review62"><div class="strip51"><h2>'+esc(qualityName62())+' · '+list.length+'</h2>'+btn(L('Export lekcí (JSON)','Экспорт уроков (JSON)','Експорт уроків (JSON)','Export lessons (JSON)'),'export33','outline small')+'</div>'+
 (list.map(([l,issues])=>'<div class="item"><div><strong>'+esc(l.title)+'</strong><p>'+esc(issues.join(' · '))+'</p></div>'+btn(t('edit'),'edit:'+l.id,'ghost small')+'</div>').join('')||notice(L('Kontrola nenašla žádné upozornění.','Замечаний нет.','Зауважень немає.','No issues found.')))+'</div>'
}
function adminDesk62(){
 const tabs=[['lessons',t('lessons'),'courses'],['calendar',label32('calendar'),'calendar'],['files',t('materials'),'folder'],['media',L('Videa a rozhovory','Видео и диалоги','Відео й діалоги','Video and dialogue'),'conversation'],['review',qualityName62(),'practice']];
 const staff=cloudMode&&online&&me?.role==='admin';
 if(staff)tabs.unshift(['overview80',L('Přehled','Обзор','Огляд','Overview'),'home']);
 tabs.push(['games70',L('Editor her','Редактор игр','Редактор ігор','Game editor'),'practice']);
 if(staff)tabs.push(['inbox70',t('feedback'),'personal'],['stats70',L('Výsledky lekcí','Итоги уроков','Результати уроків','Lesson results'),'practice']);
 if(staff)tabs.push(['site71',L('Nastavení a kontakty','Настройки и контакты','Налаштування й контакти','Settings & contacts'),'personal'],['releases71',t('releases'),'calendar']);
 if(staff)tabs.push(['edu74','Czechly EDU','folder'],['audio80',L('Doprovodné audio','Аудио к книгам','Аудіо до книжок','Book audio'),'headphones']);
 if(staff)tabs.push(['ops',L('Provoz webu','Работа сайта','Робота сайту','Site operations'),'practice']);
 if(staff)tabs.splice(1,0,['students',L('Studenti','Ученики','Учні','Students'),'personal']);
 if(!tabs.some(([key])=>key===deskTab62))deskTab62='lessons';
 const tab=deskTab62;
 const header='<div class="strip51 deskTitle62"><h1>'+esc(t('admin'))+'</h1>'+(editing?'<button class="button outline small" data-back62>‹ '+esc(t('back'))+'</button>':tab==='lessons'?btn('＋ '+t('new'),'new'):'')+'</div>';
 if(editing)return header+editor(editing);
 const nav=adminNav71(tabs,tab);
 const body=tab==='overview80'&&staff?adminOverview80(tabs):tab==='audio80'&&staff?adminAudio80():tab==='edu74'&&staff?'<div id="eduAdmin74"></div>':tab==='site71'&&staff?settings71()+infoSettings73():tab==='releases71'&&staff?releases71Page():tab==='games70'?gameEditor70():tab==='inbox70'&&staff?inbox70Page():tab==='stats70'&&staff?stats70Page():tab==='ops'&&staff?operations63():tab==='students'&&staff?(lab50?.admin()||'')+adminStudents():tab==='files'?(online?adminFiles62():materialFolders()):tab==='media'?(six?.admin()||'').replace('<details ','<details open '):tab==='review'?admin33():tab==='calendar'?calendarBody62():deskLibrary62();
 return '<div class="adminWorkspace80">'+header+(!online?notice(t('adminDemo')):'')+'<div class="adminLayout71">'+nav+'<div class="deskBody62"><header class="adminSection80"><h2>'+esc(tabs.find(x=>x[0]===tab)?.[1]||t('admin'))+'</h2><span>'+esc(staff?L('Administrátor','Администратор','Адміністратор','Administrator'):L('Editor','Редактор','Редактор','Editor'))+'</span></header>'+(['overview80','lessons'].includes(tab)?deskCards62():'')+body+'</div></div></div>'
}

function adminOverview80(tabs){
 const show=tabs.filter(([key])=>key!=='overview80');
 const total=adminItems.reduce((sum,l)=>sum+(Array.isArray(l.questions)?l.questions.length:0),0);

 const words=L('Otázky v lekcích','Вопросы в уроках','Питання в уроках','Lesson questions');
 return '<section class="adminHero80 card"><div><h2>'+esc(L('Centrum Czechly','Центр Czechly','Центр Czechly','Czechly control centre'))+'</h2><p>'+esc(L('Spravuj výuku, publikace a účty z jednoho místa.','Управляйте уроками, изданиями и аккаунтами в одном месте.','Керуйте уроками, виданнями й акаунтами в одному місці.','Manage learning, publications and accounts in one place.'))+'</p></div><div><strong>'+total.toLocaleString(lang==='uk'?'uk-UA':lang==='ru'?'ru-RU':lang==='en'?'en-US':'cs-CZ')+'</strong><span>'+esc(words)+'</span></div></section><div class="adminModules80">'+show.map(([key,label,icon])=>'<button type="button" class="adminModule80 card" data-tab62="'+key+'">'+navIcon11(icon)+'<strong>'+esc(label)+'</strong>'+navIcon11('right')+'</button>').join('')+'</div>';
}
function adminAudio80(){return '<section class="card"><h3>'+esc(L('Poslechy k edici A1–B1','Аудио к изданию A1–B1','Аудіо до видання A1–B1','A1–B1 companion audio'))+'</h3><p>'+esc(L('30 stop. Nový přehrávač kontroluje redakční oprávnění. Původní veřejné soubory čekají na odstranění po ověření nasazení.','30 записей. Новый плеер проверяет права доступа. Старые публичные файлы пока ожидают удаления после проверки.','30 записів. Новий плеєр перевіряє права доступу. Старі відкриті файли очікують видалення після перевірки.','30 recordings. The new player checks editorial access. Old public files are retained pending deployment verification.'))+'</p><div class="row"><button class="button outline" data-tab62="edu74">Czechly EDU</button><a class="button outline" href="./edu/a1-b1/index.html">'+esc(L('Katalog stop','Каталог записей','Каталог записів','Track catalogue'))+'</a></div></section><section class="card"><h3>'+esc(L('Běžná výslovnost','Обычное произношение','Звичайна вимова','General pronunciation'))+'</h3><p>'+esc(L('Výukové nahrávky mimo edici zůstávají oddělené.','Обычные учебные записи остаются отдельными.','Звичайні навчальні записи залишаються окремими.','General learning recordings remain separate.'))+'</p>'+btn(L('Poslech a výslovnost','Аудирование и произношение','Аудіювання й вимова','Listening & pronunciation'),'go:pronunciation','outline')+'</section>'}
root.addEventListener('input',ev=>{if(ev.target.id!=='adminFind80')return;const q=filterText61(ev.target.value);for(const group of ev.target.closest('nav').querySelectorAll('.adminGroup71')){let any=false;for(const b of group.querySelectorAll('button')){b.hidden=!filterText61(group.querySelector('h3').textContent+' '+b.textContent).includes(q);any||=!b.hidden}group.hidden=!any}});

function operations63(){
 const items=[
 ['https://vercel.com/czechly1/czechly/analytics',L('Návštěvnost','Посещения','Відвідування','Visitor statistics'),L('Návštěvníci, zobrazení a zdroje návštěv. Údaje pouze od lidí, kteří povolili měření.','Посетители, просмотры и источники. Только по согласию.','Відвідувачі, перегляди й джерела. Лише за згодою.','Visitors, views and sources, for opted-in visitors only.')],
 ['https://github.com/czechly-cz/czechly/actions',L('Testy a provoz','Тесты и работа','Тести й робота','Tests and uptime'),L('Výsledky nasazení, pravidelná kontrola dostupnosti a logy.','Результаты сборок, проверка доступности и журналы.','Результати збірок, перевірка доступності й журнали.','Build results, availability checks and logs.')],
 ['https://github.com/czechly-cz/czechly/issues',L('Hlášení problémů','Сообщения о проблемах','Повідомлення про проблеми','Incident reports'),L('Automatická hlášení selhání hlavní větve a produkčního webu.','Автоматические отчёты об ошибках основной ветки и сайта.','Автоматичні звіти про помилки основної гілки й сайту.','Automatic reports for main-branch and production failures.')],
 ['https://github.com/czechly-cz/czechly/pulls',L('Aktualizace a opravy','Обновления и исправления','Оновлення й виправлення','Updates and fixes'),L('Návrhy aktualizací Dependabot a opravy ke kontrole.','Обновления Dependabot и исправления для проверки.','Оновлення Dependabot і виправлення для перевірки.','Dependabot updates and fixes for review.')],
 ['https://github.com/czechly-cz/czechly/security/code-scanning',L('Bezpečnost','Безопасность','Безпека','Security'),L('Výsledky CodeQL a dostupné návrhy Copilot Autofix.','Результаты CodeQL и доступные исправления Copilot Autofix.','Результати CodeQL і доступні виправлення Copilot Autofix.','CodeQL results and available Copilot Autofix suggestions.')]
 ];
 return '<section class="card"><h2>'+esc(L('Provoz a údržba','Работа и обслуживание','Робота й обслуговування','Operations and maintenance'))+'</h2><p class="muted">'+esc(L('Živé výsledky jsou v GitHubu a Vercelu. Odkazy vyžadují oprávněný účet.','Актуальные результаты в GitHub и Vercel; нужен доступ.','Актуальні результати в GitHub і Vercel; потрібен доступ.','Live results are on GitHub and Vercel; authorized access is required.'))+'</p>'+items.map(([url,label,description])=>'<div class="item"><div><strong>'+esc(label)+'</strong><p>'+esc(description)+'</p></div><a class="button outline small" href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(L('Otevřít','Открыть','Відкрити','Open'))+'</a></div>').join('')+'</section>';
}
function calendarBody62(){
 const items=calendarPage32();
 return items.slice(items.indexOf('<div class="folder-list">'))+(adminItems.some(l=>l.published&&!due(l))?'':notice(L('Žádná lekce nečeká na vydání.','Нет запланированных уроков.','Немає запланованих уроків.','No lessons scheduled.')))
}
function refreshDesk62(){
 const rows=$('#rows62');page62=0;
 if(rows)rows.innerHTML=deskRows62()
}
function numberRows62(){
 for(const area of ['questionRows','exampleRows']){
  const rows=$('#'+area);if(!rows)return;
  Array.from(rows.children).forEach((el,i)=>{
   el.querySelector('legend span').textContent=String(i+1);
   el.querySelector('[data-move62="-1"]').disabled=i===0;
   el.querySelector('[data-move62="1"]').disabled=i===rows.children.length-1;
   el.querySelector('[data-act=removeRow]').disabled=rows.children.length===1;
  });
  $('#count-'+area).textContent=String(rows.children.length)
 }
}
function tools62(){
 const up=L('Posunout nahoru','Переместить выше','Перемістити вище','Move up'),down=L('Posunout dolů','Переместить ниже','Перемістити нижче','Move down');
 return '<div class="row sortTools62"><button type="button" class="button outline small" data-move62="-1" aria-label="'+esc(up)+'">↑</button><button type="button" class="button outline small" data-move62="1" aria-label="'+esc(down)+'">↓</button><button type="button" class="button outline small" data-act="removeRow">'+esc(t('delete'))+'</button></div>'
}
function rememberEdits62(){
 const form=$('#editor');if(!editing||!form?.elements)return;
 const data=new FormData(form);
 Object.assign(editing,Object.fromEntries(data),editorData(),{published:data.get('published')==='on'})
}
root.addEventListener('input',e=>{
 if(e.target.id==='adminSearch32'){admin32.search=e.target.value;refreshDesk62()}
 if(e.target.closest('#editor')){const p=$('#editorPreview40');if(p)p.innerHTML=''}
});
root.addEventListener('change',e=>{
 if(e.target.id==='sort62'){sort62=e.target.value;refreshDesk62()}
 if(['lang','planTrack40','planGoal40'].includes(e.target.id))rememberEdits62()
});
root.addEventListener('click',e=>{
 if(screen!=='admin')return;
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(d.act==='theme33')rememberEdits62();
 if(d.move62){
  const item=b.closest('fieldset'),up=d.move62==='-1',adjacent=up?item.previousElementSibling:item.nextElementSibling;
  if(adjacent){if(up)adjacent.before(item);else adjacent.after(item);numberRows62();item.querySelector('input,select')?.focus();$('#editorPreview40').innerHTML=''}
 }
 if('back62' in d){editing=null;render();return}
 if(d.tab62){deskTab62=d.tab62;render();return}
 if(d.page62){page62+=Number(d.page62);$('#rows62').innerHTML=deskRows62();$('#library62').scrollIntoView();return}
 if('clear62' in d){admin32={state:'all',track:'all',search:''};sort62='base';page62=0;render();return}
 if(d.state62){deskTab62='lessons';admin32.state=d.state62;page62=0;render()}
});
root.addEventListener('invalid',e=>{
 const panel=e.target.closest('#editor details');if(panel)panel.open=true
},true);
root.addEventListener('input',e=>{
 if(e.target.matches('[data-q="prompt"],[data-example="0"]')){
  const label=e.target.closest('fieldset').querySelector('summary');
  label.textContent=e.target.value||t('new')
 }
});
function manageRows62(){
 numberRows62();
 $('#editorPreview40').innerHTML=''
}
function validateRows62(l){
 for(const [i,q] of l.questions.entries()){
  const invalid=!q.answers.length||q.type!=='fill'&&q.options.length<2||
   q.type==='choice'&&q.answers.some(a=>!q.options.includes(a));
  if(!invalid)continue;
  const panel=$('#questionRows').children[i].querySelector('details');
  panel.open=true;panel.querySelector('[data-q=answers]').focus();
  throw Error(L('Zkontroluj možnosti a správnou odpověď u otázky','Проверь варианты и ответ на вопрос','Перевір варіанти й відповідь на запитання','Check options and answer for question')+' '+(i+1))
 }
}

function adminStudents(){
 const list=users.slice(0,25),hasNext=users.length>25;
 return '<div class="section-title"><h2>'+esc(L('Studenti','Ученики','Учні',"Students"))+'</h2></div><div class="card"><form class="form" id="studentSearch"><label>'+esc(L('Hledat uživatelské jméno','Поиск имени пользователя','Пошук імені користувача',"Search username"))+'<input name="search" value="'+esc(studentSearch)+'" maxlength="30" pattern="[a-zA-Z0-9_]*"></label><button class="button">'+esc(L('Vyhledat','Найти','Знайти',"Search"))+'</button></form><div class="list">'+(list.length?list.map(u=>'<div class="item"><div><strong>@'+esc(u.username)+'</strong><p class="muted">'+esc(new Date(u.created_at).toLocaleDateString(lang==='uk'?'uk-UA':lang==='ru'?'ru-RU':lang==='en'?'en-US':'cs-CZ'))+'</p></div>'+btn(L('Pokrok','Прогресс','Прогрес',"Progress"),'student:'+u.user_id,'ghost small')+'</div>').join(''):notice(t('empty')))+'</div><div class="row">'+(studentPage?btn('←','studentPrev','outline small'):'')+'<span>'+esc(L('Strana','Страница','Сторінка',"Page"))+' '+(studentPage+1)+'</span>'+(hasNext?btn('→','studentNext','outline small'):'')+'</div></div>'+(studentDetail?'<div class="card"><h3>@'+esc(studentDetail.username)+'</h3><p>'+esc(L('Dokončené lekce (nejvýše 100 nejnovějších)','Завершённые уроки (до 100 последних)','Завершені уроки (до 100 останніх)',"Completed lessons (up to 100 most recent)"))+': '+studentDetail.progress.length+'</p>'+studentDetail.progress.map(p=>'<div class="item"><strong>'+esc(title(lessons.find(l=>l.id===p.lesson_id)||{title:p.lesson_id}))+'</strong><span>'+p.score+' / '+p.max_score+'</span></div>').join('')+'</div>':'');
}
function admin(){if(cloudMode&&!online)return '<h1>'+esc(t('admin'))+'</h1>'+notice(L('Administrace vyžaduje internet.','Для управления нужен интернет.','Адміністрування потребує інтернету.','Administration requires internet.'));if(cloudMode&&!['admin','editor'].includes(me?.role))return '<h1>'+esc(t('admin'))+'</h1>'+notice(t('signFirst'))+btn(t('login'),'go:login');if(!online&&!adminDemo)return '<h1>'+esc(t('admin'))+'</h1>'+notice(t('adminDemo'))+btn(t('tryAdmin'),'demoAdmin');if(online&&!['admin','editor'].includes(me?.role))return '<h1>'+esc(t('admin'))+'</h1>'+notice(t('signFirst'))+btn(t('login'),'go:login');return adminDesk62()}
function adminFiles62(){return (online?'<div class="section-title"><h2>'+esc(t('materials'))+'</h2></div><div class="card"><form class="form" id="upload"><label>PDF — název<input name="title" maxlength="100" required></label><label>PDF (max. 2 MB)<input name="file" type="file" accept="application/pdf" required></label><button class="button">'+esc(t('upload'))+'</button></form><p id="uploadstatus" role="status"></p><div class="list">'+materials.map(m=>'<div class="item"><strong>'+esc(m.title)+'</strong>'+btn(t('delete'),'deletefile:'+m.id,'outline small')+'</div>').join('')+'</div></div>':'')}
function editor(l){
 const intro=L('Obsah','Содержание','Зміст','Content'),release=L('Publikace','Публикация','Публікація','Publication');
 const jumps=jump62([['contentStart62',intro],['exampleStart62',t('examples')],['testStart62',t('quiz')],['releaseStart62',release]]);
 return '<div class="section-title"><h2>'+esc(t(l.id?'edit':'new'))+'</h2>'+jumps+'</div><form class="card form" id="editor"><h3 id="contentStart62" tabindex="-1">'+esc(intro)+'</h3><label>Úroveň / Level<select name="track"><option value="beginner">A1–A2</option><option value="advanced" '+(l.track==='advanced'?'selected':'')+'>B1–B2</option><option value="profi" '+(l.track==='profi'?'selected':'')+'>C1–C2</option></select></label>'+[['title','Název CZ'],['titleRu','Название RU'],['titleUk','Назва UK'],['titleEn','Title EN'],['textCs','Výklad CZ'],['textRu','Объяснение RU'],['textUk','Пояснення UK'],['textEn','Explanation EN']].map(([k,label])=>'<label>'+label+(k.startsWith('text')?'<textarea name="'+k+'" '+(k.endsWith('En')?'':'required')+'>'+esc(l[k])+'</textarea>':'<input name="'+k+'" '+(k.endsWith('En')?'':'required')+' value="'+esc(l[k])+'">')+'</label>').join('')+'<h3 id="exampleStart62" tabindex="-1">'+esc(t('examples'))+' <span id="count-exampleRows"></span></h3><div id="exampleRows">'+l.examples.map((x,i)=>exampleEditor(x,i)).join('')+'</div><button type="button" class="button ghost" data-act="addExample">+ Příklad</button><h3 id="testStart62" tabindex="-1">'+esc(t('quiz'))+' <span id="count-questionRows"></span></h3><div id="questionRows">'+l.questions.map((q,i)=>questionEditor(q,i)).join('')+'</div><button type="button" class="button ghost" data-act="addQuestion">+ Otázka</button><h3 id="releaseStart62" tabindex="-1">'+esc(release)+'</h3><label>'+esc(L('Datum a čas zveřejnění (Praha; prázdné = ihned)','Дата и время публикации (Прага; пусто = сразу)','Дата й час публікації (Прага; порожнє = зараз)','Publication date and time (Prague; blank = now)'))+'<input type="datetime-local" name="schedule" value="'+esc(l.schedule??pragueInput(l.publishAt))+'"></label><label class="checkbox"><input name="published" type="checkbox" '+(l.published?'checked':'')+'>'+esc(t('publish'))+'</label><div class="row"><button type="button" class="button outline" data-act="adminPreview40">'+esc(L('Náhled bez uložení','Предпросмотр без сохранения','Попередній перегляд без збереження','Preview without saving'))+'</button><button class="button" type="submit">'+esc(t('save'))+'</button></div><div id="editorPreview40"></div><p id="editstatus" role="status"></p></form>'}
function exampleEditor(x,i){return '<fieldset class="form"><legend><span>'+ (i+1)+'</span></legend><details '+(!i||!x[0]?'open':'')+'><summary>'+esc(x[0]||t('new'))+'</summary>'+['CZ','RU','UK','EN'].map((k,j)=>'<label>'+k+'<input data-example="'+j+'" value="'+esc(x[j])+'" '+(j===3?'':'required')+'></label>').join('')+'</details>'+tools62()+'</fieldset>'}
function questionEditor(q,i){return '<fieldset class="form"><legend><span>'+(i+1)+'</span></legend><details '+(!i||!q.prompt?'open':'')+'><summary>'+esc(q.prompt||t('new'))+'</summary><label>Typ<select data-q="type">'+[['choice','Výběr odpovědi'],['order','Skládání věty'],['fill','Doplňování']].map(([v,n])=>'<option value="'+v+'" '+(q.type===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Otázka<input data-q="prompt" required value="'+esc(q.prompt)+'"></label><label>Možnosti / slova (každý řádek zvlášť, u doplňování prázdné)<textarea data-q="options">'+esc(q.options.join('\n'))+'</textarea></label><label>Správné odpovědi (každá na samostatném řádku)<textarea data-q="answers" required>'+esc(q.answers.join('\n'))+'</textarea></label>'+[['explanationCs','Vysvětlení CZ'],['explanationRu','Объяснение RU'],['explanationUk','Пояснення UK'],...[['explanationEn','Feedback EN'],['promptEn','Czech prompt (EN view)'],['hintEn','English meaning / hint']]].map(([k,n])=>'<label>'+n+'<input data-q="'+k+'" '+(k.endsWith('En')?'':'required')+' value="'+esc(q[k])+'"></label>').join('')+'</details>'+tools62()+'</fieldset>'}
function editorData(){let examples=[...document.querySelectorAll('#exampleRows fieldset')].map(e=>[...e.querySelectorAll('[data-example]')].map(x=>x.value.trim()));let questions=[...document.querySelectorAll('#questionRows fieldset')].map(e=>Object.fromEntries([...e.querySelectorAll('[data-q]')].map(x=>[x.dataset.q,['options','answers'].includes(x.dataset.q)?x.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean):x.value.trim()])));return {examples,questions}}
const legalDocs={"cs":{"privacy":["Zásady zpracování a ochrany osobních údajů",[["1. Správce a kontakt","Czechly je bezplatný výukový projekt. Projektový kontakt: czechly.cz@gmail.com. Úplná identifikace odpovědného správce a případného zástupce musí být ještě potvrzena; tento dokument je pracovní návrh, nikoli potvrzení úplného splnění GDPR."],["2. Jaké údaje zpracováváme","Veřejné lekce můžeš číst bez účtu. Při přihlášení či registraci se zpracovává e-mail, identifikátor účtu, autentizační údaje (heslo není veřejně přístupné), uživatelské jméno, potvrzení věku 15+, výsledky lekcí a čas vytvoření či aktualizace záznamů. Google při zvoleném přihlášení předá údaje potřebné k ověření identity. Hosting a autentizace mohou zaznamenávat IP adresu, technické a bezpečnostní informace."],["3. Účely a právní základy","Navržený právní základ pro účet, přihlášení a uložení pokroku je plnění podmínek služby podle čl. 6 odst. 1 písm. b) GDPR; ochrana účtů a prevence zneužití oprávněný zájem podle písm. f). Zákonné povinnosti mohou vyžadovat zpracování podle písm. c). K účtu jsou potřebné identifikační údaje; veřejná výuka účet nevyžaduje."],["4. Příjemci a přenosy","Web hostují GitHub Pages a Vercel; databázi, přihlášení a úložiště zajišťuje Supabase. Google přihlášení je volitelné. K přezdívkám a pokroku mají přístup oprávnění správci. Databáze je umístěna v EU, avšak poskytovatelé mohou zpracovávat technická data i mimo EHP. Je nutné ověřit smlouvy se zpracovateli, příjemce a záruky mezinárodního předávání; Supabase uvádí standardní smluvní doložky ve svých podmínkách."],["5. Doba uložení","Účet a pokrok se nyní ukládají do doby výmazu; automatický výmaz neaktivních účtů není nastaven. Po žádosti o výmaz se řeší odstranění aktivních údajů a případné zákonné důvody dalšího uložení. Přesná retenční pravidla technických logů a záloh závisí na poskytovatelích a musí být potvrzena."],["6. Cookies a lokální úložiště","Czechly nepřidává reklamní ani analytické cookies. V prohlížeči se ukládá jazyk, lokální pokrok a přihlašovací relace; při Google přihlášení se dočasně ukládá bezpečnostní ověřovací údaj. Tyto údaje lze odstranit v nastavení webu/prohlížeče; přihlášení nebo lokální pokrok pak mohou zaniknout. Volitelný Google login se řídí také pravidly Googlu."],["7. Jazykový asistent","Asistent vyhledává v publikovaných lekcích. Text dotazu neodesílá externímu AI modelu a chat uchovává jen v paměti stránky do obnovení nebo vymazání chatu. Nezadávej osobní údaje. Výsledky cvičení nejsou rozhodnutím s právními nebo obdobně významnými účinky."],["8. Tvá práva","Můžeš žádat přístup, opravu, výmaz, omezení, případně přenositelnost údajů nebo vznést námitku; podle příslušného právního základu lze odvolat souhlas. Napiš na projektový kontakt. Žádosti se zpravidla vyřizují do jednoho měsíce podle čl. 12 GDPR; lze podat stížnost u Úřadu pro ochranu osobních údajů nebo jiného příslušného dozorového úřadu."],["9. Bezpečnost a děti","Účty jsou určeny osobám od 15 let. Věk 15+ není univerzální právní základ; před otevřením služby je potřeba potvrdit pravidla pro nezletilé a odpovědného správce. Přístup k účtu chraň heslem a nesdílej jej."],["10. Dobrovolná statistika návštěvnosti","Na produkčním webu se Vercel Web Analytics načte pouze po dobrovolném povolení osoby od 15 let. Účelem je zjistit návštěvnost a zlepšit veřejné stránky. Vercel měří zobrazení, přibližnou zemi a údaje o zařízení a prohlížeči; návštěvu odlišuje dočasným hashem požadavku, který zahazuje po 24 hodinách. Nepoužívá analytické cookies. Czechly před odesláním vynechává soukromé sekce, parametry URL a konkrétní identifikátory lekcí. Souhlas (čl. 6 odst. 1 písm. a) GDPR) lze kdykoli změnit přes Nastavení statistiky. Volbu ukládáme v prohlížeči do změny nebo vymazání dat webu. Bez souhlasu zůstávají všechny funkce dostupné. Zobrazení statistik na tarifu Hobby pokrývá jeden měsíc; to samo o sobě neurčuje dobu uchování všech technických dat poskytovatele."]]],"terms":["Obchodní podmínky / podmínky používání",[["1. O projektu","Czechly je bezplatná vzdělávací platforma pro procvičování češtiny. Kontakt: czechly.cz@gmail.com. Tento návrh upravuje používání bezplatné služby, nikoli nákup zboží či placené výuky. Identifikace odpovědného provozovatele musí být potvrzena."],["2. Přístup a účty","Veřejné lekce jsou bez registrace. Účet je určen pro věk 15+; uváděj pravdivé informace a chraň své přihlašovací údaje. Přístup prostřednictvím Googlu je dobrovolný a závisí na nastavení poskytovatele. Nejsou zavedena předplatná ani platby."],["3. Pravidla používání","Používej službu k učení. Nepokoušej se získat přístup k cizím účtům, obcházet omezení, narušovat dostupnost ani nahrávat nebezpečný či protiprávní obsah. Při zneužití může být přístup omezen v přiměřeném rozsahu."],["4. Výukové materiály","Lekce, testy a PDF slouží k osobnímu vzdělávání. Stahování a tisk k učení je dovoleno; další šíření a komerční využití jen se souhlasem příslušných držitelů práv, pokud zákon nestanoví jinak."],["5. Asistent a výsledky","Asistent vychází z výukových lekcí, může nerozpoznat otázku a není generativní AI. Výsledky jsou orientační, nejsou oficiální jazykovou zkouškou ani certifikátem. Pokud zjistíš chybu, napiš nám."],["6. Dostupnost a ukončení","Služba je ve vývoji a může být dočasně nedostupná. Účet lze přestat používat nebo požádat o výmaz. O významných změnách budou uživatelé informováni přiměřeným způsobem; zákonná práva uživatelů nejsou těmito podmínkami dotčena."],["7. Ochrana údajů a dotazy","Podrobnosti jsou v zásadách zpracování osobních údajů. Podněty, chyby a žádosti pošli na projektový e-mail."]]]},"en":{"privacy":["Privacy and personal data protection policy",[["1. Controller and contact","Czechly is a free educational project. Project contact: czechly.cz@gmail.com. The full identity of the responsible data controller and any representative must still be confirmed. This is a working draft, not a declaration of full GDPR compliance."],["2. Data we process","Public lessons are available without an account. Sign-in and registration process email, account identifier, authentication data (passwords are not publicly accessible), username, age-15+ confirmation, results and record timestamps. Choosing Google sign-in shares information needed to authenticate you. Hosting and authentication providers may log IP addresses and technical/security information."],["3. Purposes and legal bases","The proposed basis for account access and progress storage is performance of the service terms under GDPR Article 6(1)(b); account security and abuse prevention rely on legitimate interests under (f). Legal obligations may require processing under (c). Identifying data is needed for accounts; public learning does not require one."],["4. Recipients and transfers","GitHub Pages and Vercel host the website; Supabase provides database, authentication and storage. Google sign-in is optional. Authorized administrators can access usernames and progress. The database is in the EU, but technical data may be processed outside the EEA. Processor agreements, recipients and international safeguards must be confirmed; Supabase describes standard contractual clauses in its terms."],["5. Retention","Account and progress records are currently retained until deletion; automatic removal of inactive accounts is not configured. Deletion requests are handled with regard to active records and any legal retention duties. Exact technical-log and backup retention depends on providers and must be confirmed."],["6. Cookies and browser storage","Czechly adds no advertising or analytics cookies. Browser storage retains language preference, local progress and sign-in sessions; Google sign-in temporarily stores a security verifier. Clear site data in your browser to remove these items, which may sign you out or erase local progress. Optional Google sign-in also follows Google’s policies."],["7. Study assistant","The assistant searches published lessons. Questions are not sent to an external AI model and the chat remains only in page memory until reload or reset. Do not enter personal data. Exercise scores are not decisions with legal or similarly significant effects."],["8. Your rights","You can request access, rectification, erasure, restriction and, where applicable, portability or object to processing. Where consent applies, you can withdraw it. Contact the project email. GDPR Article 12 generally provides one month for responding; you may complain to the Czech Office for Personal Data Protection or another competent authority."],["9. Security and children","Accounts are intended for users aged 15 and older. Age 15+ is not a universal legal basis; rules for minors and the responsible controller must be confirmed before full operation. Protect your password and do not share it."],["10. Optional visitor statistics","On the production site, Vercel Web Analytics loads only after voluntary opt-in by a visitor aged 15 or older. Its purpose is to understand traffic and improve public pages. Vercel measures views, approximate country and device/browser information and distinguishes visits using a temporary request hash discarded after 24 hours. No analytics cookies are used. Czechly excludes private sections, URL parameters and individual lesson identifiers before sending page views. Consent (GDPR Article 6(1)(a)) can be withdrawn at any time using Analytics settings. Your preference is stored in this browser until changed or site data is cleared. All features remain available without consent. The Hobby reporting window is one month; this does not establish retention of all provider technical data."]]],"terms":["Terms of use",[["1. About Czechly","Czechly is a free platform for practising Czech. Contact: czechly.cz@gmail.com. This draft concerns use of the free service, not purchases or paid tuition. The responsible operator’s full identity must be confirmed."],["2. Access and accounts","Public lessons require no registration. Accounts are intended for ages 15+. Provide accurate information and keep credentials safe. Google sign-in is optional and depends on provider settings. There are no subscriptions or payments."],["3. Acceptable use","Use Czechly for learning. Do not access other accounts, bypass restrictions, disrupt the service or upload harmful or unlawful content. Abuse may result in proportionate access restrictions."],["4. Learning materials","Lessons, tests and PDFs are for personal study. You may download and print them for learning; further distribution and commercial use require permission from the relevant rights holders unless the law provides otherwise."],["5. Assistant and results","The assistant retrieves lesson content, may misunderstand questions and is not generative AI. Scores are practice results, not official exams or certificates. Please report errors."],["6. Availability and termination","Czechly is under development and may be temporarily unavailable. You may stop using your account or request deletion. Significant changes will be communicated appropriately; these terms do not limit statutory rights."],["7. Privacy and requests","See the privacy policy for personal data details. Send feedback, error reports and requests to the project email."]]]},"ru":{"privacy":["Политика обработки и защиты персональных данных",[["1. Ответственное лицо","Czechly — бесплатный учебный проект. Контакт: czechly.cz@gmail.com. Полное наименование ответственного контролёра данных и его представителя ещё требуется подтвердить. Это рабочий проект документа, а не подтверждение полного соответствия GDPR."],["2. Какие данные обрабатываются","Уроки доступны без аккаунта. При регистрации и входе обрабатываются электронная почта, идентификатор аккаунта, данные аутентификации, имя пользователя, подтверждение возраста 15+, результаты и время записей. При входе через Google передаются данные для подтверждения личности. Хостинг и система входа могут записывать IP-адрес и технические данные безопасности."],["3. Цели и основания","Предлагаемое основание для аккаунта и прогресса — исполнение условий сервиса (ст. 6(1)(b) GDPR); безопасность и предотвращение злоупотреблений — законный интерес (f); законные обязанности — (c). Для аккаунта нужны идентификационные данные, для открытых уроков — нет."],["4. Получатели и передача","GitHub Pages и Vercel размещают сайт, Supabase предоставляет базу, вход и хранилище. Google — добровольный способ входа. Уполномоченные администраторы видят имена пользователей и прогресс. База находится в ЕС, технические данные могут обрабатываться за пределами ЕЭЗ. Договоры с обработчиками и гарантии международной передачи ещё нужно подтвердить; Supabase описывает стандартные договорные положения."],["5. Хранение","Аккаунт и прогресс пока хранятся до удаления. Автоматическое удаление неактивных аккаунтов не настроено. Запросы на удаление учитывают законные обязанности хранения. Точные сроки хранения технических журналов и резервных копий зависят от провайдеров и требуют подтверждения."],["6. Cookies и память браузера","Czechly не добавляет рекламные и аналитические cookies. В браузере сохраняются язык, локальный прогресс и сессия; Google-вход временно сохраняет параметр безопасности. Очистка данных сайта может удалить прогресс и завершить вход. При Google-входе действуют также правила Google."],["7. Учебный помощник","Помощник ищет информацию в опубликованных уроках. Вопросы не передаются внешней AI-модели, чат хранится в памяти страницы до обновления или сброса. Не вводи личные данные. Результаты не являются решениями с правовыми или аналогичными значительными последствиями."],["8. Твои права","Можно запросить доступ, исправление, удаление, ограничение, при наличии оснований переносимость данных или возразить против обработки. Если применяется согласие, его можно отозвать. Пиши на контакт проекта. По ст. 12 GDPR ответ обычно даётся в течение месяца. Можно обратиться в чешский или другой компетентный надзорный орган."],["9. Безопасность и дети","Аккаунты предназначены для возраста 15+. Этот возраст не является универсальным правовым основанием. Правила для несовершеннолетних и ответственное лицо необходимо подтвердить. Не делись паролем."],["10. Добровольная статистика посещений","На основном сайте Vercel Web Analytics загружается только по добровольному согласию посетителя от 15 лет. Цель — понимать посещаемость и улучшать публичные страницы. Vercel измеряет просмотры, примерную страну и данные устройства и браузера, различая посещения временным хешем запроса, который удаляется через 24 часа. Аналитические cookies не используются. Czechly исключает личные разделы, параметры URL и идентификаторы конкретных уроков. Согласие (ст. 6(1)(a) GDPR) можно отозвать в настройках статистики. Выбор сохраняется в браузере до изменения или очистки данных. Без согласия все функции доступны. На тарифе Hobby отчёты охватывают месяц; это не устанавливает срок хранения всех технических данных провайдера."]]],"terms":["Условия использования",[["1. О проекте","Czechly — бесплатная платформа для практики чешского языка. Контакт: czechly.cz@gmail.com. Этот проект условий относится к бесплатному сервису, а не к покупке товаров или платным занятиям. Ответственного оператора ещё нужно подтвердить."],["2. Доступ и аккаунты","Открытые уроки доступны без аккаунта. Аккаунты предназначены для возраста 15+. Указывай верные данные, защищай пароль. Вход через Google доброволен. Подписок и платежей нет."],["3. Правила","Используй сервис для обучения. Нельзя входить в чужие аккаунты, обходить ограничения, нарушать работу сайта или загружать опасный и незаконный контент. При злоупотреблениях доступ может быть соразмерно ограничен."],["4. Материалы","Уроки, тесты и PDF предназначены для личного обучения. Разрешены загрузка и печать для учёбы; дальнейшее распространение и коммерческое использование требуют разрешения правообладателей, если закон не предусматривает иное."],["5. Помощник и результаты","Помощник использует уроки, может не распознать вопрос и не является генеративным ИИ. Баллы — результат практики, а не официальный экзамен или сертификат. Сообщай об ошибках."],["6. Доступность","Проект развивается и может временно быть недоступен. Можно прекратить использование аккаунта или запросить его удаление. О существенных изменениях сообщим подходящим способом. Законные права пользователей сохраняются."],["7. Данные и обращения","Подробнее — в политике конфиденциальности. Вопросы и сообщения об ошибках направляй на email проекта."]]]},"uk":{"privacy":["Політика обробки та захисту персональних даних",[["1. Відповідальна особа","Czechly — безплатний навчальний проєкт. Контакт: czechly.cz@gmail.com. Повну ідентифікацію відповідального контролера даних та його представника ще потрібно підтвердити. Це робочий проєкт документа, а не підтвердження повної відповідності GDPR."],["2. Які дані обробляються","Відкриті уроки доступні без акаунта. Під час реєстрації та входу обробляються електронна пошта, ідентифікатор акаунта, дані автентифікації, ім’я користувача, підтвердження віку 15+, результати й час записів. Вхід через Google передає дані для підтвердження особи. Хостинг та система входу можуть записувати IP-адресу й технічні дані безпеки."],["3. Мета й правові підстави","Запропонована підстава для акаунта та прогресу — виконання умов сервісу (ст. 6(1)(b) GDPR); безпека та протидія зловживанням — законний інтерес (f); законні обов’язки — (c). Для акаунта потрібні ідентифікаційні дані, для відкритих уроків — ні."],["4. Отримувачі й передача","GitHub Pages та Vercel розміщують сайт, Supabase забезпечує базу, вхід та сховище. Google-вхід добровільний. Уповноважені адміністратори бачать імена користувачів і прогрес. База розташована в ЄС, технічні дані можуть оброблятися за межами ЄЕЗ. Договори й гарантії міжнародної передачі ще потрібно підтвердити; Supabase описує стандартні договірні положення."],["5. Зберігання","Акаунт і прогрес поки зберігаються до видалення. Автоматичне видалення неактивних акаунтів не налаштовано. Запити враховують законні обов’язки зберігання. Точні строки зберігання технічних журналів і резервних копій залежать від провайдерів та потребують підтвердження."],["6. Cookies і пам’ять браузера","Czechly не додає рекламні чи аналітичні cookies. У браузері зберігаються мова, локальний прогрес і сесія; Google-вхід тимчасово зберігає параметр безпеки. Очищення даних сайту може видалити прогрес і завершити вхід. Для Google-входу діють також правила Google."],["7. Навчальний помічник","Помічник шукає інформацію в опублікованих уроках. Запитання не надсилаються зовнішній AI-моделі, чат залишається в пам’яті сторінки до оновлення або скидання. Не вводь особисті дані. Результати не є рішеннями з правовими чи подібними значними наслідками."],["8. Твої права","Можна запросити доступ, виправлення, видалення, обмеження, за наявності підстав переносимість даних або заперечити проти обробки. Якщо застосовується згода, її можна відкликати. Пиши на контакт проєкту. За ст. 12 GDPR відповідь зазвичай надається протягом місяця. Можна звернутися до чеського або іншого компетентного наглядового органу."],["9. Безпека й діти","Акаунти призначені для віку 15+. Це не універсальна правова підстава. Правила для неповнолітніх і відповідальну особу потрібно підтвердити. Не передавай пароль."],["10. Добровільна статистика відвідувань","На основному сайті Vercel Web Analytics завантажується лише за добровільною згодою відвідувача віком від 15 років. Мета — зрозуміти відвідуваність і покращити публічні сторінки. Vercel вимірює перегляди, приблизну країну й дані пристрою та браузера; відвідування розрізняються тимчасовим хешем запиту, який видаляється через 24 години. Аналітичні cookies не використовуються. Czechly вилучає приватні розділи, параметри URL та ідентифікатори конкретних уроків. Згоду (ст. 6(1)(a) GDPR) можна відкликати в налаштуваннях статистики. Вибір зберігається в браузері до зміни або очищення даних. Без згоди всі функції доступні. Тариф Hobby показує звіти за місяць; це не визначає строки зберігання всіх технічних даних провайдера."]]],"terms":["Умови використання",[["1. Про проєкт","Czechly — безплатна платформа для практики чеської. Контакт: czechly.cz@gmail.com. Цей проєкт умов стосується безплатного сервісу, а не купівлі товарів чи платних занять. Відповідального оператора ще потрібно підтвердити."],["2. Доступ і акаунти","Відкриті уроки доступні без акаунта. Акаунти призначені для віку 15+. Надавай правдиві дані й захищай пароль. Вхід через Google добровільний. Підписок і платежів немає."],["3. Правила","Використовуй сервіс для навчання. Не можна входити в чужі акаунти, обходити обмеження, порушувати роботу сайту або завантажувати небезпечний чи незаконний вміст. За зловживання доступ може бути пропорційно обмежений."],["4. Матеріали","Уроки, тести та PDF призначені для особистого навчання. Дозволено завантаження й друк для навчання; подальше поширення та комерційне використання потребують дозволу правовласників, якщо закон не передбачає іншого."],["5. Помічник і результати","Помічник використовує уроки, може не розпізнати питання й не є генеративним ШІ. Бали — результат практики, не офіційний іспит чи сертифікат. Повідомляй про помилки."],["6. Доступність","Проєкт розвивається й може бути тимчасово недоступним. Можна припинити використання акаунта або попросити видалити його. Про значні зміни повідомимо належним способом. Законні права користувачів зберігаються."],["7. Дані та звернення","Детальніше — у політиці конфіденційності. Запитання та повідомлення про помилки надсилай на email проєкту."]]]}};

function legalTitle(kind){return (legalDocs[lang]||legalDocs.cs)[kind][0]}
function legalLinks(){return '<div class="auth-links"><a href="#privacy">'+esc(legalTitle('privacy'))+'</a> · <a href="#terms">'+esc(legalTitle('terms'))+'</a></div>'}
function legalPage(kind){
 const [heading,sections]=(legalDocs[lang]||legalDocs.cs)[kind];
 const sources=kind==='privacy'?'<h2>'+esc(L('Další informace','Дополнительная информация','Додаткова інформація','Further information'))+'</h2><p><a href="https://uoou.gov.cz/" target="_blank" rel="noopener noreferrer">ÚOOÚ</a> · <a href="https://eur-lex.europa.eu/eli/reg/2016/679/oj" target="_blank" rel="noopener noreferrer">GDPR (EU 2016/679)</a> · <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub</a> · <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">Supabase</a> · <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">Vercel Web Analytics</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google</a></p>':'';
 return '<article class="card legal-doc"><a href="#about">'+esc(t('about'))+' /</a><div class="legal-links">'+btn(legalTitle('privacy'),'go:privacy',kind==='privacy'?'':'outline')+btn(legalTitle('terms'),'go:terms',kind==='terms'?'':'outline')+'</div><p class="legal-meta">'+esc(L('Pracovní verze · 29. 12. 2026','Рабочая версия · 29.12.2026','Робоча версія · 29.12.2026','Draft · 29 December 2026'))+'</p><h1>'+esc(heading)+'</h1><div class="legalSummary73"><strong>'+esc(L('Stručně','Кратко','Коротко','In brief'))+'</strong><p>'+esc(kind==='privacy'?L('Veřejné lekce lze číst bez účtu. Účet ukládá studijní pokrok; statistika návštěvnosti je dobrovolná. Žádosti a dotazy vyřizujeme přes projektový kontakt.','Публичные уроки можно читать без аккаунта. Аккаунт хранит прогресс; статистика посещений добровольная. Запросы направляй на почту проекта.','Публічні уроки можна читати без акаунта. Акаунт зберігає прогрес; статистика відвідувань добровільна. Запити надсилай на пошту проєкту.','Public lessons are readable without an account. Accounts save progress; visitor statistics are optional. Send requests to the project contact.'):L('Czechly je bezplatné. Účty jsou od 15 let. Výukové výsledky jsou orientační; nejde o akreditovanou jazykovou zkoušku.','Czechly бесплатный. Аккаунты с 15 лет. Результаты ориентировочные; это не аккредитованный экзамен.','Czechly безплатний. Акаунти від 15 років. Результати орієнтовні; це не акредитований іспит.','Czechly is free. Accounts are for ages 15+. Learning results are indicative, not an accredited exam.'))+'</p>'+publicContact71()+'</div><nav class="legalContents73" aria-label="'+esc(L('Obsah','Содержание','Зміст','Contents'))+'">'+sections.map(([h],i)=>'<button type="button" data-legal73="'+i+'">'+esc(h)+'</button>').join('')+'</nav>'+sections.map(([h,b],i)=>'<section id="legal73-'+i+'"><h2>'+esc(h)+'</h2><p>'+esc(b.replaceAll('czechly.cz@gmail.com',site71.contact_email))+'</p></section>').join('')+(kind==='privacy'?'<section><h2>'+esc(L('Studijní pomůcky na zařízení','Учебные инструменты на устройстве','Навчальні інструменти на пристрої','On-device study tools'))+'</h2><p>'+esc(L('Motiv a slovník se ukládají do prohlížeče odděleně podle účtu nebo hosta. U přihlášených studentů se fráze a termíny opakování synchronizují do Supabase; změny mohou čekat na připojení. Offline cache obsahuje pouze veřejné soubory. Dokončené testy přihlášeného studenta mohou čekat na odeslání; odpovědi se při synchronizaci vyhodnotí a uloží se výsledek. Vymazání dat webu odstraní místní kopii, nikoli údaje účtu. O odstranění údajů účtu lze požádat na kontaktním e-mailu.','Тема и словарь хранятся отдельно для аккаунта или гостя. У вошедших студентов фразы и сроки повторения синхронизируются с Supabase. Офлайн-кэш содержит только публичные файлы. Завершённые тесты вошедшего студента могут ждать отправки; при синхронизации ответы оцениваются, сохраняется результат. Очистка данных сайта удаляет местную копию, но не данные аккаунта; их удаление можно запросить по контактному email.','Тема й словник зберігаються окремо для акаунта або гостя. У студентів, які ввійшли, фрази й терміни повторення синхронізуються з Supabase. Офлайн-кеш містить лише публічні файли. Завершені тести авторизованого студента можуть чекати надсилання; під час синхронізації відповіді оцінюються, зберігається результат. Очищення даних сайту видаляє місцеву копію, а не дані акаунта; їх видалення можна запитати за контактним email.','Theme and vocabulary are stored separately by account or guest. Signed-in students’ phrases and review dates sync to Supabase; changes may wait for a connection. Offline cache holds public files only. Completed signed-in quizzes may wait for upload; answers are evaluated during sync and the result is stored. Clearing site data removes the local copy, not account data; request account-data deletion via the contact email.'))+'</p></section>':'')+(kind==='privacy'?lab50?.privacy()||'':'')+'<p><a href="mailto:czechly.cz@gmail.com">czechly.cz@gmail.com</a></p>'+sources+'</article>';
}
function about61(){
 const cards=[
  ['courses',L('Začínám od nuly','Начинаю с нуля','Починаю з нуля','I’m starting from zero'),
   L('V první lekci spojíš známá slova do věty. Podívej se, kam patří sloveso, a zkus změnit čas nebo místo.','На первом уроке ты составишь фразу из знакомых слов. Посмотри, где стоит глагол, а потом измени время или место.','На першому уроці ти складеш речення зі знайомих слів. Подивися, де стоїть дієслово, а потім зміни час або місце.','Start with the alphabet, listen to each sound and build your first Czech sentences with explanations in English.'),
   lang==='en'?'./en/':'#lesson/sentence',L('Otevřít první lekci','Открыть первый урок','Відкрити перший урок','Start with the alphabet')],
  ['conversation',L('Chci mluvit','Хочу говорить','Хочу говорити','I want to speak'),
   L('Poslechni si otázku v kavárně. Zkus odpovědět nahlas, napiš svou větu nebo ji slož ze slov. Nakonec si odpověď porovnej s ukázkou.','Послушай вопрос в кафе. Ответь вслух, напиши фразу или собери её из слов. Потом сравни свой ответ с примером.','Послухай запитання в кав’ярні. Дай відповідь уголос, напиши речення або склади його зі слів. Потім порівняй відповідь зі зразком.','Listen to a question at a café, say your reply aloud and type it or build it from words. Then compare it with the example.'),
   '#conversation/cafe',L('Objednat si kávu','Заказать кофе','Замовити каву','Order a coffee')],
  ['train',L('Už se domluvím','Я уже говорю по-чешски','Я вже розмовляю чеською','I already speak some Czech'),
   L('Zkus krátký rozřazovací test. Pomůže ti vybrat úroveň od A1 do C2 a navázat tam, kde potřebuješ praxi.','Пройди короткий тест. Он поможет выбрать уровень от A1 до C2 и понять, что стоит потренировать.','Пройди короткий тест. Він допоможе обрати рівень від A1 до C2 і зрозуміти, що варто потренувати.','Take a short placement test to choose a level from A1 to C2 and see what to work on next.'),
   '#placement',L('Zjistit úroveň','Узнать свой уровень','Дізнатися свій рівень','Find my level')]
 ];
 return '<article class="about61"><header class="intro61"><div><div class="eyebrow">'+esc(t('about'))+'</div><h1>Czechly <span>– Czech Learning Platform</span></h1><p>'+esc(L('Znáš slova „jedna“ a „káva“, ale u pultu váháš? V Czechly si v klidu vyzkoušíš, jak říct „Chtěl bych jednu kávu, prosím.“','Знаешь слова «jedna» и «káva», но у стойки теряешься? В Czechly можно спокойно потренироваться и сказать «Chtěl bych jednu kávu, prosím.»','Знаєш слова «jedna» і «káva», але біля стійки губишся? У Czechly можна спокійно потренуватися і сказати «Chtěl bych jednu kávu, prosím.»','You know the words “jedna” and “káva”. How do you put them together at the counter? Practise saying “Chtěl bych jednu kávu, prosím.” at your own pace.'))+'</p></div><img src="logo.webp" width="160" height="160" alt=""></header>'+
 '<p class="mission61">'+esc(mission73())+'</p>'+
 '<h2>'+esc(L('Kde chceš začít?','С чего хочешь начать?','З чого хочеш почати?','Where would you like to start?'))+'</h2><div class="paths61">'+cards.map(([icon,h,p,href,a])=>'<section><span class="nav-icon11">'+navIcon11(icon)+'</span><h3>'+esc(h)+'</h3><p>'+esc(p)+'</p><a href="'+href+'">'+esc(a)+' →</a></section>').join('')+'</div>'+
 '<section class="study61"><h2>'+esc(L('Uč se vlastním tempem','Учись в своём темпе','Навчайся у власному темпі','Learn at your own pace'))+'</h2><p>'+esc(L('K rozhovorům se můžeš vracet, ukládat si fráze a sledovat vlastní pokrok. Lekce si vyzkoušíš i bez přihlášení. Účet pro synchronizaci mezi zařízeními je od 15 let.','Возвращайся к диалогам, сохраняй фразы и следи за своим прогрессом. Уроки можно попробовать без регистрации. Аккаунт для синхронизации между устройствами доступен с 15 лет.','Повертайся до діалогів, зберігай фрази та стеж за власним прогресом. Уроки можна спробувати без реєстрації. Обліковий запис для синхронізації між пристроями доступний з 15 років.','Repeat dialogues, save phrases and track your own progress. Try lessons without signing in. Accounts for syncing across devices are available from age 15.'))+'</p><div class="aboutLinks61">'+(lang!=='en'?'<a href="./en/" lang="en">English course ↗</a>':'')+'<a href="#mobile">'+esc(t('mobile'))+'</a><a href="#posts">'+esc(t('posts'))+'</a></div></section>'+
 '<div class="by61"><div><small>'+esc(L('Autor projektu','Автор проекта','Автор проєкту','Project creator'))+'</small><strong>Oleksandr Kukushkin</strong></div><div><small>'+esc(L('Nápady a zpětná vazba','Идеи и отзывы','Ідеї та відгуки','Ideas and feedback'))+'</small>'+publicContact71()+'</div></div>'+publicHub73()+'</article>'
}
function render(){shell(({home,studylist:studyPage84,cooperation:()=>infoPage73('cooperation'),releases:releases71Page,books:book70Page,dictation:dictation70Page,notifications:notifications70Page,feedback:feedback70Page,life:()=>extra51.life(),posts:()=>extra51.posts(),saved:savedPage33,games:gameHub33,exam:examPage33,conversation:()=>lab50?.page()??dialogue(),pronunciation:pronunciationPage40,account:accountPage40,share:sharePage33,placement:placementPage32,more:morePage32,mobile:mobilePage10,calendar:calendarPage32,beginner:()=>catalog('beginner'),advanced:()=>catalog('advanced'),profi:()=>catalog('profi'),dictionary:dictionaryPage,worksheet:worksheetPage,practice:()=>catalog('practice'),game:gamePage,lesson,profile,login:()=>login()+(cloudMode?'':legalLinks()),ai:()=>ai(),materials:materialsPage,admin,about:about61,welcome:()=>infoPage73('welcome'),method:()=>infoPage73('method'),faq:()=>infoPage73('faq'),contact:()=>infoPage73('contact'),team:()=>infoPage73('team'),roadmap:()=>infoPage73('roadmap'),status:()=>infoPage73('status'),legal:()=>legalPage('privacy'),privacy:()=>legalPage('privacy'),terms:()=>legalPage('terms')}[screen]??home)());if(screen==='admin'&&editing&&$('#editor')?.elements)numberRows62();if(screen==='posts')void six?.publicList();if(screen==='conversation')six?.syncTokens();if(screen==='books')globalThis.CzechlyEDU?.mount($('#eduMount74'),{lang,me,cloudMode,online});if(screen==='admin'&&$('#eduAdmin74'))globalThis.CzechlyEDU?.admin($('#eduAdmin74'),{lang,me})}
async function api(path,method='GET',data){if(cloudMode)return CzechlyCloud.api(path,method,data);let res=await fetch('/api/'+path,{method,headers:data?{'Content-Type':'application/json'}:{},credentials:'same-origin',body:data?JSON.stringify(data):undefined});if(!res.ok)throw Error(String(res.status));return res.json()}
async function refresh(){if(online){lessons=(await api('lessons')).filter(l=>due(l));if(cloudMode){const ordering=new Map(original.map((l,i)=>[l.id,i]));lessons.sort((a,b)=>(ordering.get(a.id)??10000)-(ordering.get(b.id)??10000))}materials=await api('materials');if(me){let p=await api('progress');progress=Object.fromEntries(p.map(x=>[x.lessonId,x]))}else progress=read('progress',{});if(cloudMode&&me?.ageConfirmed){void lab50?.onAccount();void sync51?.sync(true);overlayProgress40();void syncVocab10();if(Object.values(currentQueue40()).some(a=>!a.problem))void syncAttempts40()}}else{lessons=read('demoLessons',original.map(x=>({...x}))).filter(l=>due(l));progress=me&&cloudMode?progress:read('progress',{});overlayProgress40()}lessons=lessons.map(refine62)}
async function go(k){stop41();six?.pause();const route51=k;
 if(k.startsWith('conversation/'))fold61.desktop.route='';
 if(k.startsWith('conversation/')){
  const id=k.slice(13);
  lab50?.leave();extra51?.away();screen='conversation';editing=null;
  if(lab50?.startLink(id)){
   if(location.hash!=='#'+k)location.hash=k;
   render();window.scrollTo(0,0);return
  }
  k='conversation'
 }
 if(k==='conversation'&&lab50?.linked())lab50.reset();
 if(k==='life'||k.startsWith('life/')){extra51?.select(k.slice(5));k='life'}
 if(k!==screen){if(k==='studylist')studyFilter91={query:'',track:'all'};if(k!=='lesson'&&screen!=='lesson')browse62=fresh62();if(k!=='worksheet'&&screen!=='worksheet')sheetQuery62='';fold61.desktop.route='';fold61.more.open='';lab50?.leave();extra51?.away()}if(k==='listening')k='pronunciation';if(k.startsWith('lesson/')){let id;try{id=decodeURIComponent(k.slice(7))}catch{}if(lessons.some(l=>l.id===id))return act('lesson:'+id);k='home'}screen=k;editing=null;if(k==='mobile')void inspectPack10();if(k==='admin'||k==='calendar'){if(k==='admin'&&cloudMode&&me?.role==='admin'&&deskTab62==='lessons'&&!recent62)deskTab62='overview80';if(online&&['admin','editor'].includes(me?.role)){adminItems=(await api('admin/lessons')).map(refine62);if(k==='admin')await six?.load();if(cloudMode&&me.role==='admin')await Promise.all([loadStudents(),lab50?.loadStats()]);}else if(!online&&!cloudMode)adminItems=read('demoLessons',original.map(x=>({...x}))).map(refine62)}const hash=k==='life'?route51:k;if(location.hash!=='#'+hash)location.hash=hash;render();window.scrollTo(0,0)}
const norm=s=>String(s).trim().replace(/[.!?]$/,'').replace(/\s+/g,' ').toLocaleLowerCase('cs');
async function act(a,button){const [op,id]=a.split(':');
 if(op==='u71register'){cloudAuthScreen='register';return go('login')}
 if(op==='u71load'){await loadSite71();return render()}
 if(!guestAction71(op,id))return;
 if(op==='routine85'){if(toggleRoutine85(id)){render();root.querySelector('[data-act="routine85:'+id+'"]')?.focus();}return}
 if(op==='saveLesson84'){toggleLesson84(id);render();if(screen==='studylist'){const same=[...root.querySelectorAll('.saveLesson84')].find(el=>el.dataset.act===a);(same||$('#studyQuery91'))?.focus();}return}
 if(op.startsWith('u70'))return ops70(op,id);
 if(op==='reset62'){browse62=fresh62();render();$('#search')?.focus();return}
 if(op==='more62')return refreshResults62(true);
 if(op==='guide82'){const q=id==='books'?L('Kde je knihovna?','Где библиотека?','Де бібліотека?','Where is the library?'):L('Jak se přihlásit?','Как войти?','Як увійти?','How do I sign in?');return lab50?lab50.ask(q):tutorSend(q)}if(op.startsWith('j')&&six)return six.action(op,id,button);if(op==='xHear'||op==='speak')six?.pause();if(op.startsWith('z')&&extra51)return extra51.action(op,id,button);if(op.startsWith('x')&&lab50)return lab50.action(op,id,button);if(op.startsWith('mobile'))return mobileAction10(op);if(['theme33','vsave','vreview','vreveal','vrate','export33','shareLesson'].includes(op)||op.startsWith('puzzle')||op.startsWith('exam'))return action33(op,id);if(op==='rate41')return setRate41(id);if(op==='voice41')return voiceChoice41(id,button);if(op==='speak'){lab50?.beforeAudio();return speak32(decodeURIComponent(id),button)}if(op.startsWith('listen')&&op!=='listenPlay')stop41();if(op==='listenStart'){if(!tracks30.includes(id))return;listenStart32(id);return render()}if(op==='listenReset'){listen32=null;return render()}if(op==='listenPlay'){const r=listen32?.rounds[listen32.index];if(r)speak32(r.x[0],button);return}if(op==='listenPick'){const r=listen32?.rounds[listen32.index];if(!r||listen32.picked!==null||!r.options[Number(id)])return;listen32.picked=Number(id);const good=r.options[listen32.picked]===r.x[0];if(good)listen32.correct++;lab50?.mark('d/'+r.l.id+'/'+r.l.examples.indexOf(r.x),good);return render()}if(op==='listenNext'){if(listen32&&listen32.picked!==null){listen32.index++;listen32.picked=null;return render()}return}if(op==='placePick'){const q=placement32[place32.index];if(!q||!q[2][Number(id)])return;place32.answers.push(q[2][Number(id)]);place32.index++;return render()}if(op==='placeReset'){place32={index:0,answers:[]};return render()}if(op==='calendarEdit'){if(screen!=='admin')await go('admin');return act('edit:'+id)}if(op==='worksheet'){current=lessons.find(x=>x.id===id);if(current)return go('worksheet');return}if(op==='print'){window.print();return}if(op==='tutorReset'){lab50?.clearChat();assistantMessages=[];assistantLast=null;return render()}if(op==='tutorTopic'){const l=lessons.find(x=>x.id===id);return l&&tutorSend(title(l))}if(op==='studentNext'||op==='studentPrev'){studentPage=Math.max(0,studentPage+(op==='studentNext'?1:-1));await loadStudents();return render()}if(op==='student'){const u=users.find(u=>u.user_id===id);if(!u)return;studentDetail={username:u.username,progress:await api('admin/user-progress','GET',{id})};return render()}if(op.startsWith('game'))return gameAct(op,id);if(op==='authScreen'){cloudAuthScreen=id;return render()}if(op==='dialog'){df=Number(id);return render()}if(op==='dialogNext'){di=(di+1)%dialogues.length;df=null;return render()}if(op==='go')return go(id);if(op==='lesson'){current=lessons.find(x=>x.id===id);if(!current)return;rememberLesson84(id);qi=score=0;chosen=[];checked=null;current._answers=[];quizOwner40=cloudMode&&me?.ageConfirmed?me.id:null;return go('lesson')}if(['pick','remove','clear','check','next'].includes(op)){if(!current||busy)return;const q=current.questions[qi];if(op==='pick'&&!checked){if(q.type==='order')chosen.push(q.options[Number(id)]);else chosen=[q.options[Number(id)]]}if(op==='remove'&&!checked)chosen.splice(Number(id),1);if(op==='clear'&&!checked)chosen=[];if(op==='check'&&!checked){if(q.type==='fill')chosen=[$('#fill').value];let answer=chosen.join(' ');if(!answer.trim())return;busy=true;try{checked=localCheck40(q,answer);if(online&&!cloudMode)try{checked=await api('lessons/'+encodeURIComponent(current.id)+'/check','POST',{index:qi,answer})}catch{};if(checked.correct)score++;if(quizOwner40===(me?.ageConfirmed?me.id:null))lab50?.mark('q/'+current.id+'/'+qi,checked.correct);(current._answers??=[])[qi]=answer}finally{busy=false}}if(op==='next'&&checked){if(qi+1===current.questions.length){if(cloudMode&&me?.ageConfirmed&&quizOwner40===me.id){if(!queueAttempt40(current,current._answers,score)){alert(L('Výsledek se nepodařilo uložit do zařízení. Zkus uvolnit úložiště nebo synchronizovat frontu.','Не удалось сохранить результат. Освободи место или синхронизируй очередь.','Не вдалося зберегти результат. Звільни місце або синхронізуй чергу.','Could not save result locally. Free storage or sync the queue.'));return}if(online)await syncAttempts40()}else if(online&&me&&!cloudMode){await api('lessons/'+encodeURIComponent(current.id)+'/complete','POST',{answers:current._answers});await refresh()}else{if(cloudMode&&quizOwner40!==null)return go('profile');const local=read('progress',{});Object.defineProperty(local,current.id,{value:{score,maxScore:current.questions.length,updatedAt:now33()},writable:true,enumerable:true,configurable:true});write('progress',local);progress=local}return go('profile')}qi++;chosen=[];checked=null;$('#questionCounter').textContent=(qi+1)+' / '+current.questions.length;$('#questionPrompt').textContent=lang==='en'?(current.questions[qi].promptEn||current.questions[qi].prompt):current.questions[qi].prompt;$('#questionHint').textContent=lang==='en'?current.questions[qi].hintEn||'':''}$('#question').innerHTML=question(current.questions[qi]);const meter=$('#quizMeter62');if(meter)meter.value=qi+Number(!!checked);return}
if(op==='syncAttempts40'){await syncAttempts40();return render()}if(op==='dropAttempt40'){const lessonId=decodeURIComponent(id),q=currentQueue40();if(me?.ageConfirmed&&q[lessonId]?.problem){delete q[lessonId];saveQueue40(me.id,q);render()}return}if(op==='adminPreview40')return previewEditor40();if(op==='switch'){register=!register;return render()}if(op==='logout'){deskTab62='lessons';recent62=null;studentSearch='';studentPage=0;studentDetail=null;users=[];admin32={state:'all',track:'all',search:''};extra51?.away();lab50?.leave();review33=null;exam33=null;puzzle33=null;assistantMessages=[];assistantLast=null;cloudAuthScreen='login';try{await api('auth/logout','POST')}catch{}finally{me=null;quizOwner40=null;progress=read('progress',{});syncState10='idle';adminItems=[]};return go('home')}if(cloudMode&&!online&&['demoAdmin','new','edit','duplicate','delete','deletefile','calendarEdit','export33'].includes(op))return;if(op==='demoAdmin'){adminDemo=true;return go('admin')}if(op==='duplicate'){let l=structuredClone(adminItems.find(l=>l.id===id));if(!l)return;delete l.id;delete l.publishAt;l.published=false;editing=l;render();$('#editor')?.scrollIntoView();return}if(op==='new'||op==='edit'){editing=op==='edit'?structuredClone(adminItems.find(l=>l.id===id)):{track:'beginner',title:'',titleRu:'',titleUk:'',textCs:'',textRu:'',textUk:'',examples:[['Jsem doma.','Я дома.','Я вдома.']],questions:[{type:'choice',prompt:'Já ___ doma.',options:['jsem','jsi'],answers:['jsem'],explanationCs:'Já jsem.',explanationRu:'Já jsem.',explanationUk:'Já jsem.'}],published:false};render();$('#editor')?.scrollIntoView();return}if(op==='delete'){if(!confirm(t('delete')+' „'+(adminItems.find(l=>l.id===id)?.title||'')+'“?'))return;if(online){await api('admin/lessons/'+encodeURIComponent(id),'DELETE');await refresh();await go('admin')}else{adminItems=adminItems.filter(l=>l.id!==id);write('demoLessons',adminItems);await refresh();await go('admin')}return}if(op==='deletefile'){if(!confirm(t('delete')+'?'))return;await api('admin/materials/'+encodeURIComponent(id),'DELETE');await refresh();render()}}
root.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(!b||b.disabled)return;if(b.dataset.act==='addExample'){$('#exampleRows').insertAdjacentHTML('beforeend',exampleEditor(['','',''],$('#exampleRows').children.length));manageRows62();$('#exampleRows').lastElementChild.querySelector('input')?.focus();return}if(b.dataset.act==='addQuestion'){$('#questionRows').insertAdjacentHTML('beforeend',questionEditor({type:'choice',prompt:'',options:[],answers:[],explanationCs:'',explanationRu:'',explanationUk:''},$('#questionRows').children.length));manageRows62();$('#questionRows').lastElementChild.querySelector('input')?.focus();return}if(b.dataset.act==='removeRow'){b.closest('fieldset').remove();manageRows62();return}act(b.dataset.act,b).catch(()=>alert(t('server')))});
root.addEventListener('change',e=>{if(e.target.id==='planTrack40'||e.target.id==='planGoal40'){const p=planPrefs40();if(e.target.id==='planTrack40'&&tracks30.includes(e.target.value))p.track=e.target.value;if(e.target.id==='planGoal40'&&[1,2,3].includes(Number(e.target.value)))p.goal=Number(e.target.value);write(deviceKey33('plan40'),p);if(sync51){const state=sync51.data();state.plan=[Date.now(),p.track,p.goal];sync51.save(state)}return render()}if(e.target.id==='dictType40'){dictType40=e.target.value;extra51?.resetWords();return render()}if(e.target.id==='adminTrack32'){admin32.track=e.target.value;return refreshDesk62()}if(e.target.id==='lang'){if(e.target.value==='en'&&lang!=='en'){location.assign('./en/');return}lab50?.beforeAudio();lab50?.clearChat();lang=e.target.value;assistantMessages=[];assistantLast=null;write('lang',lang);if(requestedLang){const u=new URL(location.href);u.searchParams.delete('lang');history.replaceState(null,'',u.href)}game=null;render()}});
root.addEventListener('input',e=>{if(e.target.id==='dictionarySearch'){extra51?.resetWords();dictQuery40=e.target.value;$('#dictionaryResults').innerHTML=dictionaryCombined40(dictQuery40);return}});
function validLesson(l){return ['beginner','advanced','profi'].includes(l.track)&&['title','titleRu','titleUk','textCs','textRu','textUk'].every(k=>typeof l[k]==='string'&&l[k].trim())&&Array.isArray(l.examples)&&l.examples.length>0&&l.examples.every(x=>Array.isArray(x)&&[3,4].includes(x.length)&&x.every(s=>typeof s==='string'))&&Array.isArray(l.questions)&&l.questions.length>0&&l.questions.every(q=>['choice','order','fill'].includes(q.type)&&typeof q.prompt==='string'&&Array.isArray(q.options)&&q.options.every(x=>typeof x==='string')&&Array.isArray(q.answers)&&q.answers.length>0&&q.answers.every(x=>typeof x==='string')&&(q.type==='fill'||q.options.length>=2)&&(q.type!=='choice'||q.answers.every(a=>q.options.includes(a)))&&['explanationCs','explanationRu','explanationUk'].every(k=>typeof q[k]==='string'))}
root.addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target);let b=e.target.querySelector('button[type=submit],button:not([type])');if(b)b.disabled=true;try{if(e.target.id==='answer50'){lab50?.check(String(f.get('draft')||''))}else if(e.target.id==='accountName40'){if(!online||!me?.ageConfirmed)throw Error('Profile required');me=await api('profile/setup','POST',{username:f.get('username'),age15:true});await go('account')}else if(e.target.id==='studentSearch'){studentSearch=String(f.get('search')).trim().toLowerCase();studentPage=0;await loadStudents();render()}else if(e.target.id==='cloudRegister'){await api('auth/register','POST',{email:f.get('email'),password:f.get('password'),age15:f.get('age')==='on'});$('#status').textContent=L('Pokud registrace proběhla, zkontroluj e-mail a potvrď odkaz.','Если регистрация прошла, проверь почту и подтверди ссылку.','Якщо реєстрація пройшла, перевір пошту й підтвердь посилання.',"If registration succeeded, check your email and confirm the link.")}
else if(e.target.id==='cloudRecover'){await api('auth/recover','POST',{email:f.get('email')});$('#status').textContent=L('Pokud účet existuje, obdržíš odkaz.','Если аккаунт существует, придёт ссылка.','Якщо акаунт існує, надійде посилання.',"If an account exists, you will receive a link.")}
else if(e.target.id==='cloudGoogle'){await api('auth/google','POST',{age15:f.get('age')==='on'})}
else if(e.target.id==='invitePassword'){me=await api('auth/password','PUT',{password:f.get('password')});await go('profile')}else if(e.target.id==='setupProfile'){me=await api('profile/setup','POST',{username:f.get('username'),age15:f.get('age')==='on'});await refresh();await go('profile')}else if(e.target.id==='auth'){await api('auth/'+(!cloudMode&&register?'register':'login'),'POST',{email:f.get('email'),password:f.get('password'),...(!cloudMode&&register?{age15:f.get('age')==='on',uiLang:lang}:{})});me=await api('me');await refresh();await go(cloudMode&&!me.ageConfirmed?'profile':'home')}else if(e.target.id==='ask'){if(lab50)await lab50.ask(f.get('question'));else tutorSend(f.get('question'))}else if(e.target.id==='editor'){let l={...editing,...Object.fromEntries(f),published:f.get('published')==='on',publishAt:parsePrague(f.get('schedule')),examples:editorData().examples,questions:editorData().questions};delete l.schedule;validateRows62(l);if(!validLesson(l))throw Error('Invalid lesson');if(online){await api('admin/lessons'+(l.id?'/'+encodeURIComponent(l.id):''),l.id?'PUT':'POST',l);afterSave62(l);await refresh();await go('admin')}else{if(!l.id)l.id=crypto.randomUUID();afterSave62(l);adminItems=[...adminItems.filter(x=>x.id!==l.id),l];write('demoLessons',adminItems);await refresh();editing=null;render()}}else if(e.target.id==='upload'){let file=f.get('file');if(file.size>2*1024*1024)throw Error('File too large');let bytes=new Uint8Array(await file.arrayBuffer());let data='';for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.slice(i,i+8192));await api('admin/materials','POST',{title:f.get('title'),fileName:file.name,base64:btoa(data)});await refresh();render()}}catch(err){const el=$('#status')||$('#editstatus')||$('#uploadstatus')||$('#response');if(el)el.textContent=/invalid login credentials/i.test(err.message)?L('Neplatný e-mail nebo heslo. Zkus obnovu hesla.','Неверный логин или пароль. Попробуй восстановить пароль.','Невірний логін або пароль. Спробуй відновити пароль.','Invalid login or password. Try password recovery.'):t('server')+' ('+err.message+')';else alert(t('server'))}finally{if(b)b.disabled=false}});
window.addEventListener('hashchange',()=>{let k=location.hash.slice(1);if(screen==='conversation'&&lab50?.linked()&&k==='conversation/'+lab50.linked())return;if((k!==screen||k==='life'||(k==='conversation'&&lab50?.linked()))&&k!=='lesson')go(k||'home').catch(()=>{screen='home';render()})});
// Czechly 3.2: local-only pronunciation, placement self-check, improved navigation and administration.
const label32=(key)=>({placement:L('Rozřazovací test','Тест уровня','Тест рівня','Placement test'),listening:L('Poslech','Аудирование','Аудіювання','Listening'),more:L('Více','Ещё','Більше','More'),calendar:L('Plán publikování','План публикаций','План публікацій','Publishing calendar')}[key]);
// Fixed, same-origin recordings. The manifest contains only static public phrases.
const demo41='Příští středu pojedu vlakem do Brna.';
const voices41={jirka:'Jirka',kasandra:'Kasandra'};
const rates41=[0.75,1,1.15];
let preferred41=read('voice41','kasandra'),rate41=read('rate41',1);
if(typeof preferred41!=='string'||!Object.hasOwn(voices41,preferred41))preferred41='kasandra';
if(!rates41.includes(rate41))rate41=1;
function clip41(text,voice=preferred41){
 const key=String(text).normalize('NFC').trim(),index=globalThis.CzechlyClips;
 if(!index||!Object.hasOwn(index,key)||!Object.hasOwn(voices41,voice)||!/^[a-f0-9]{20}$/.test(index[key]))return '';
 return (location.hostname==='czechly-cz.github.io'?'./apps/web/public/':'./')+'audio/cs/'+voice+'/'+index[key]+'.mp3';
}
function speakButton(text,label){
 const clip=clip41(text);
 if(!clip&&!(voice40()&&typeof SpeechSynthesisUtterance!=='undefined'))return '';
 const title=label||L('Přehrát','Прослушать','Прослухати','Play');
 const extra=clip?'':L(' · zařízení',' · устройство',' · пристрій',' · device');
 return '<button type="button" class="button outline small play41" data-act="speak:'+esc(encodeURIComponent(text))+'"><i aria-hidden="true"></i>'+esc(title+extra)+'</button>';
}
let playing41=null;
function stop41(){
 const old=playing41;
 if(!old)return;
 playing41=null;
 if(old.player){old.player.onended=old.player.onerror=old.player.onplaying=null;old.player.pause();old.player.removeAttribute('src');old.player.load()}
 else globalThis.speechSynthesis?.cancel();
 if(old.button){old.button.classList.remove('loading41','playing41');old.button.removeAttribute('aria-busy')}
}
function speak32(text,button){
 if(playing41&&button&&playing41.button===button){stop41();return}
 stop41();
 document.querySelectorAll?.('.speech-error41').forEach(el=>el.remove());
 const task=playing41={button};
 const finish=()=>{if(playing41===task)stop41()};
 const fail=()=>{
  if(playing41!==task)return;
  finish();
  const msg=document.createElement('p');msg.setAttribute('role','alert');msg.className='speech-error41';
  msg.textContent=L('Zvuk se nepodařilo přehrát. Připoj se k internetu a zkus to znovu.','Не удалось воспроизвести запись. Проверь подключение и повтори попытку.','Не вдалося відтворити запис. Перевір з’єднання та спробуй ще раз.','Audio could not play. Check your connection and try again.');
  if(button?.isConnected)button.after(msg);else $('#content')?.prepend(msg);
 };
 const started=()=>{if(task===playing41&&button){button.classList.remove('loading41');button.removeAttribute('aria-busy');button.classList.add('playing41')}};
 try{
  const path=clip41(text);
  if(button){button.classList.add('loading41');button.setAttribute('aria-busy','true')}
  if(path){
   const el=task.player=new Audio();
   el.onended=finish;el.onerror=fail;el.onplaying=started;
   el.src=path;el.preservesPitch=true;el.defaultPlaybackRate=rate41;el.playbackRate=rate41;
   // Start inside the click handler, including on iOS. Never autoplay on page load.
   el.play()?.catch(fail);return;
  }
  // An editor can add new text before its recording exists. Offer only an
  // explicitly labelled local Czech voice for those texts.
  const voice=voice40();
  if(!voice||typeof SpeechSynthesisUtterance==='undefined')return fail();
  const u=new SpeechSynthesisUtterance(String(text).slice(0,400));
  u.voice=voice;u.lang=voice.lang;u.rate=rate41;u.onstart=started;u.onend=finish;u.onerror=fail;
  globalThis.speechSynthesis.speak(u);
 }catch{fail()}
}
function voiceChoice41(name,button){
 if(!Object.hasOwn(voices41,name))return;
 preferred41=name;write('voice41',name);
 document.querySelectorAll?.('[data-act^="voice41:"]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.act==='voice41:'+name)));
 const sentence=listen32?.rounds[listen32.index]?.x[0]||demo41;
 speak32(sentence,button);
}
function setRate41(value){
 const rate=Number(value);
 if(!rates41.includes(rate))return;
 rate41=rate;write('rate41',rate);
 if(playing41?.player)playing41.player.playbackRate=rate;
 document.querySelectorAll?.('[data-act^="rate41:"]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.act==='rate41:'+rate)));
}
function voicePanel41(){
 const choice=L('Vyber hlas a poslechni si ukázku','Выбери голос и послушай пример','Вибери голос і послухай приклад','Choose a voice to hear a sample');
 const speed=L('Rychlost','Скорость','Швидкість','Speed');
 const test=listen32?.rounds[listen32.index];
 const prompt=test?L('Vyber hlas a přehraj větu','Выбери голос и прослушай фразу','Вибери голос і прослухай речення','Choose a voice to hear the sentence'):choice;
 const picker=Object.entries(voices41).map(([k,name])=>'<button type="button" class="pick41" data-act="voice41:'+k+'" aria-pressed="'+(preferred41===k)+'"><i aria-hidden="true"></i>'+name+'</button>').join('');
 const rates=rates41.map(r=>'<button type="button" data-act="rate41:'+r+'" aria-pressed="'+(r===rate41)+'">'+r.toLocaleString(lang)+'×</button>').join('');
 return '<section class="voice-panel41"><div><p>'+esc(prompt)+'</p>'+(test?'':'<h2 lang="cs">'+esc(demo41)+'</h2>')+'<div role="group" aria-label="'+esc(prompt)+'" class="voice-picks41">'+picker+'</div></div><div class="speed41"><p>'+esc(speed)+'</p><div role="group" aria-label="'+esc(speed)+'">'+rates+'</div></div></section>';
}
function credits41(){
 return '<details class="credits41"><summary>'+esc(L('O syntetických hlasech','О синтезированных голосах','Про синтезовані голоси','About the synthetic voices'))+'</summary><p>'+esc(L('Nahrávky pro Czechly vznikly předem pomocí Piperu. Volba hlasu a rychlost se ukládají do tohoto prohlížeče.','Записи для Czechly созданы заранее с помощью Piper. Голос и скорость сохраняются в этом браузере.','Записи для Czechly створено заздалегідь за допомогою Piper. Голос і швидкість зберігаються в цьому браузері.','Czechly audio was generated in advance using Piper. Voice and speed are saved in this browser.'))+'</p><p><a href="https://huggingface.co/rhasspy/piper-voices/tree/main/cs/cs_CZ/jirka/medium" target="_blank" rel="noopener noreferrer">Jirka · Piper</a> · <a href="https://huggingface.co/rhasspy/piper-voices/tree/main/cs/cs_CZ/kasandra/medium" target="_blank" rel="noopener noreferrer">Kasandra · Ondřej Šimek</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p></details>';
}
let listen32=null;
function listenEntries41(track){
 const seen=new Set(),out=[];
 for(const l of lessons)if(l.track===track)for(const x of l.examples){
  if(clip41(x[0])&&!seen.has(x[0])){out.push({x,l});seen.add(x[0])}
 }
 return out;
}
function shuffle41(items){
 for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}
 return items;
}
function listenStart32(track){
 const entries=shuffle41(listenEntries41(track));
 if(entries.length<3)return;
 const rounds=entries.slice(0,10).map(entry=>{
  const rest=entries.filter(y=>y!==entry);
  const same=rest.filter(y=>y.l===entry.l);
  const alternatives=shuffle41(same.length>=2?same:rest).slice(0,2);
  return {...entry,options:shuffle41([entry.x[0],...alternatives.map(y=>y.x[0])])};
 });
 listen32={rounds,index:0,correct:0,picked:null};
}
function listeningPage32(){
 const heading='<h2>'+esc(L('Kterou větu slyšíš?','Какую фразу ты слышишь?','Яке речення ти чуєш?','Which sentence do you hear?'))+'</h2>';
 if(!listen32){
  const cards=tracks30.filter(k=>listenEntries41(k).length>=3).map(k=>'<div class="card"><span class="label">'+levelName(k)+'</span><h3>'+esc(t(k))+'</h3>'+btn(t('start'),'listenStart:'+k)+'</div>').join('');
  return cards?heading+'<div class="grid3">'+cards+'</div>':'';
 }
 const r=listen32.rounds[listen32.index];
 if(!r)return '<div class="card"><h2>'+listen32.correct+' / '+listen32.rounds.length+'</h2>'+btn(t('reset'),'listenReset')+'</div>';
 const ok=r.options[listen32.picked]===r.x[0];
 const feedback=listen32.picked===null?'':'<div role="status" class="feedback"><b>'+esc(ok?L('Správně!','Верно!','Правильно!','Correct!'):L('Správná věta','Правильный ответ','Правильне речення','Correct sentence'))+'</b><p lang="cs">'+esc(r.x[0])+'</p>'+(lang==='cs'?'':'<p>'+esc(r.x[transIndex()])+'</p>')+'</div>'+btn(t('next'),'listenNext');
 return heading+'<div class="card quiz"><div class="row"><span class="label">'+(listen32.index+1)+' / '+listen32.rounds.length+'</span><span>'+listen32.correct+' ✓</span></div><button type="button" class="button play41" data-act="listenPlay"><i aria-hidden="true"></i>'+esc(L('Přehrát větu','Прослушать фразу','Прослухати речення','Play sentence'))+'</button><div class="options">'+r.options.map((x,i)=>'<button class="option" lang="cs" data-act="listenPick:'+i+'" '+(listen32.picked!==null?'disabled':'')+'>'+esc(x)+'</button>').join('')+'</div>'+feedback+' '+btn(t('back'),'listenReset','outline')+'</div>';
}
const placement32=[
['A1','Já ___ doma. (být)',['jsem','jsi','je'],'jsem'],['A1','To ___ moje kniha.',['je','jsou','jste'],'je'],['A1','___ se jmenuješ?',['Jak','Kde','Kdy'],'Jak'],
['A2','Jdu do ___. (škola)',['škola','školy','školu'],'školy'],['A2','Včera jsem ___ doma. (pracovat, muž)',['pracuji','pracoval','pracovat'],'pracoval'],['A2','Chci ___ lístek. (koupit)',['koupím','koupil','koupit'],'koupit'],
['B1','Kdybych měl čas, ___ bych.',['přišel','přijdu','přijít'],'přišel'],['B1','Přemýšlím ___ tom, co dál.',['na','o','z'],'o'],['B1','Přišel jsem, ___ pomohl. (účel, já)',['abych','abys','aby'],'abych'],
['B2','Přestože pršelo, ___. (minulost, my)',['šli jsme ven','jdeme ven','jít ven'],'šli jsme ven'],['B2','To je člověk, ___ jsem mluvil.',['s ním','s kterým','kterého'],'s kterým'],['B2','Ještě než odejdu, ___ úkol. (dokončit, já)',['dokončím','dokončí','dokončit'],'dokončím'],
['C1','S ohledem ___ okolnosti žádáme o změnu.',['na','k','u'],'na'],['C1','V návaznosti ___ jednání zasíláme podklady.',['na','do','od'],'na'],['C1','Nelze ___, že se situace změní.',['vyloučit','vyloučení','vyloučím'],'vyloučit'],
['C2','Za předpokladu, ___ se podmínky nezmění, lze postup schválit.',['že','aby','jež'],'že'],['C2','Namísto ___ závěru je třeba posoudit důkazy.',['unáhlený','unáhleného','unáhleným'],'unáhleného'],['C2','Je vhodné rozlišovat příčinu ___ pouhé časové souvislosti.',['od','do','pro'],'od']
];
let place32={index:0,answers:[]};
function placementResult32(answers){const levels=['A1','A2','B1','B2','C1','C2'];let last='A1',scores={};for(const l of levels)scores[l]=placement32.reduce((n,q,i)=>n+(q[0]===l&&answers[i]===q[3]?1:0),0);for(const l of levels){if(scores[l]<2)break;last=l;}return {last,scores}}
function placementPage32(){
 const headline='<h1>'+esc(label32('placement'))+'</h1><p>'+esc(L('18 krátkých gramatických otázek. Výsledek je orientační doporučení, nikoli certifikát A1–C2 ani posouzení všech jazykových dovedností.','18 коротких вопросов по грамматике. Результат — ориентир, не сертификат A1–C2 и не оценка всех навыков.','18 коротких запитань із граматики. Результат — орієнтир, не сертифікат A1–C2 і не оцінка всіх навичок.','18 short grammar questions. The result is a starting-point recommendation, not an A1–C2 certificate or a full skills assessment.'))+'</p>';
 const q=placement32[place32.index];if(!q){const res=placementResult32(place32.answers);return headline+'<div class="card"><h2>'+esc(L('Doporučený začátek','Рекомендуемое начало','Рекомендований початок','Suggested starting point'))+': '+res.last+'</h2><div class="grid3">'+Object.entries(res.scores).map(([k,v])=>'<p><strong>'+k+'</strong> '+v+'/3</p>').join('')+'</div>'+btn(t('start'),'go:'+(res.last[0]==='A'?'beginner':res.last[0]==='B'?'advanced':'profi'))+' '+btn(t('reset'),'placeReset','outline')+'</div>'}
 return headline+'<div class="card quiz"><div class="row"><span class="label">'+q[0]+'</span><span>'+(place32.index+1)+' / '+placement32.length+'</span></div><progress max="'+placement32.length+'" value="'+place32.index+'"></progress><h2>'+esc(q[1])+'</h2><div class="options">'+q[2].map((x,i)=>'<button class="option" data-act="placePick:'+i+'">'+esc(x)+'</button>').join('')+'</div></div>';
}
let admin32={track:'all',state:'all',search:''};
function adminList32(){return adminItems.filter(l=>(admin32.track==='all'||l.track===admin32.track)&&(admin32.state==='all'||(admin32.state==='draft'?!l.published:admin32.state==='scheduled'?l.published&&!due(l):due(l)))&&match62(l,filterText61(admin32.search)))}
function calendarPage32(){if(cloudMode&&!['admin','editor'].includes(me?.role))return notice(t('signFirst'));if(!online&&!adminDemo)return notice(t('signFirst'));
 const grouped=new Map();for(const l of adminItems.filter(l=>l.published&&l.publishAt&&!due(l)).sort((a,b)=>Date.parse(a.publishAt)-Date.parse(b.publishAt))){const day=pragueInput(l.publishAt).slice(0,10);if(!grouped.has(day))grouped.set(day,[]);grouped.get(day).push(l);}
 return '<h1>'+esc(label32('calendar'))+'</h1>'+btn(t('back'),'go:admin','outline')+'<div class="folder-list">'+[...grouped].map(([day,ls])=>'<article class="card"><h2>'+esc(day)+'</h2>'+ls.map(l=>'<div class="item"><span class="label">'+levelName(l.track)+'</span><strong>'+esc(title(l))+'</strong><small>'+esc(pragueInput(l.publishAt).slice(11))+' · Praha</small>'+btn(t('edit'),'calendarEdit:'+l.id,'outline small')+'</div>').join('')+'</article>').join('')+'</div>'}
function morePage32(){
 const find=L('Hledat v nabídce','Поиск по меню','Пошук у меню','Search this menu');
 return '<div class="menu-page11"><h1>'+esc(label32('more'))+'</h1><label class="find61">'+navIcon11('find')+'<input type="search" autocomplete="off" id="menuSearch61" aria-label="'+esc(find)+'" placeholder="'+esc(find)+'"></label><div class="menu-grid11">'+groups11().map(g=>group61(g,'more')).join('')+'<div class="aboutLink61">'+navButton11('about','desktop')+'</div></div><p id="empty61" role="status" hidden>'+esc(L('Nic nenalezeno. Zkus jiné slovo.','Ничего не найдено. Попробуй другое слово.','Нічого не знайдено. Спробуй інше слово.','No matches. Try another word.'))+'</p></div>'
}
// Czechly 3.3: device-local study tools; no external AI or social tracking.
const labels33=k=>({saved:L('Můj slovník','Мой словарь','Мій словник','My vocabulary'),games:L('Výukové hry','Учебные игры','Навчальні ігри','Study games'),exam:L('Závěrečný test','Итоговый тест','Підсумковий тест','Review test'),conversation:L('Konverzace','Диалоги','Діалоги','Conversation'),share:L('Sdílení lekcí','Поделиться уроками','Поширення уроків','Share lessons')}[k]);
const deviceKey33=k=>k+':'+(me?.id||'guest');
const saved33=()=>read(deviceKey33('saved33'),{});
const now33=()=>new Date().toISOString();
const day33=d=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Prague',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(d));
const local33=()=>cloudMode&&me?.ageConfirmed?status10():L('Pouze v tomto prohlížeči; nesynchronizuje se s účtem.','Только в этом браузере, без синхронизации.','Лише в цьому браузері, без синхронізації.','This browser only; not synced to your account.');
function words33(){const m=new Map(globalThis.WordBank51?.map(x=>[x[0],x.slice(0,4)])||[]);for(const x of (globalThis.Life51||[]).flatMap(t=>t.words))m.set(x[0],x);for(const x of lex40)m.set(x[0],x.slice(0,4));for(const l of lessons){for(const x of [...(l.vocabulary||[]),...l.examples])if(!m.has(x[0]))m.set(x[0],x)}for(const [id,...x] of dictionaryWords30)if(lessons.some(l=>l.id===id)&&!m.has(x[0]))m.set(x[0],x);return m}
function saveBtn33(x){
 const saved=Object.hasOwn(saved33(),x),name=L('Uložit do slovníku','Сохранить в словарь','Зберегти до словника','Save to vocabulary');
 return '<button class="button outline small star62" data-act="vsave:'+esc(encodeURIComponent(x))+'" aria-label="'+esc(name+' · '+x)+'" aria-pressed="'+saved+'">'+(saved?'★':'☆')+'</button>'
}
function savedPage33(){const lookup=words33(),items=Object.entries(saved33()).filter(([k])=>lookup.has(k));const due=items.filter(([,v])=>v.due<=Date.now());return '<h1>'+esc(labels33('saved'))+'</h1><p>'+esc(local33())+'</p>'+syncPanel10()+'<div class="grid2"><div class="card stat33"><strong>'+items.length+'</strong><p>'+esc(L('Uložené fráze','Сохранённые фразы','Збережені фрази','Saved phrases'))+'</p></div><div class="card stat33"><strong>'+due.length+'</strong><p>'+esc(L('K opakování','К повторению','До повторення','Due for review'))+'</p></div></div>'+btn(t('dictionary'),'go:dictionary')+' '+(due.length?btn(L('Opakovat','Повторить','Повторити','Review'),'vreview','outline'):'')+(review33?reviewCard33():'')+'<div class="dictionary-list">'+items.map(([k,v])=>'<article class="card"><strong>'+esc(k)+'</strong><p>'+esc(lookup.get(k)[transIndex()])+'</p><small>'+esc(day33(v.due))+'</small><div>'+speakButton(k)+saveBtn33(k)+'</div></article>').join('')+'</div>'}
let review33=null;
function reviewCard33(){const word=review33.word,x=words33().get(word);if(!x)return '';return '<section class="card"><h2>'+esc(word)+'</h2>'+speakButton(word)+(review33.revealed?'<p>'+esc(x[lang==='cs'?1:transIndex()]||x[0])+'</p>'+btn(L('Ještě neumím','Не знаю','Не знаю','Again'),'vrate:0','outline')+' '+btn(L('Umím','Знаю','Знаю','Know it'),'vrate:1'):btn(L('Ukázat překlad','Показать перевод','Показати переклад','Reveal translation'),'vreveal'))+'</section>'}
function stats33(){const rows=lessons.filter(l=>progress[l.id]);const days=new Set(rows.map(l=>progress[l.id].updatedAt).filter(x=>x&&Number.isFinite(Date.parse(x))).map(day33));const today=day33(Date.now());let streak=0;for(let i=0;i<366;i++){let d=day33(Date.now()-i*86400000);if(!days.has(d))break;streak++}const next=lessons.find(l=>!progress[l.id]);return '<div class="grid3 dashboard33"><div class="card stat33"><strong>'+rows.filter(l=>progress[l.id].updatedAt&&day33(progress[l.id].updatedAt)===today).length+'/1</strong><p>'+esc(L('Dnešní cíl','Цель сегодня','Мета сьогодні','Daily goal'))+'</p></div><div class="card stat33"><strong>'+streak+'</strong><p>'+esc(L('Dny s dokončenou lekcí v řadě','Дней подряд с уроком','Днів поспіль з уроком','Consecutive study days'))+'</p></div><div class="card stat33"><strong>'+Object.keys(saved33()).length+'</strong><p>'+esc(labels33('saved'))+'</p>'+btn(t('continue'),'go:saved','outline small')+'</div></div><div class="card"><h2>'+esc(L('Pokrok podle úrovně','Прогресс по уровням','Прогрес за рівнями','Progress by level'))+'</h2>'+tracks30.map(k=>{const all=lessons.filter(l=>l.track===k),done=all.filter(l=>progress[l.id]).length;return '<p>'+esc(levelName(k))+' · '+done+'/'+all.length+'</p><progress max="'+Math.max(1,all.length)+'" value="'+done+'"></progress>'}).join('')+'<p class="muted">'+esc(L('Série vychází z dat posledních pokusů, ne z úplné historie.','Серия основана на последних попытках.','Серія базується на останніх спробах.','Streak uses dates of latest attempts, not complete history.'))+'</p>'+(next?btn(L('Doporučená lekce','Следующий урок','Наступний урок','Recommended lesson')+' · '+title(next),'lesson:'+next.id):'')+'</div>'}
let puzzle33=null;
function puzzleStart33(track){const entries=[...new Set(lessons.filter(l=>l.track===track).flatMap(l=>l.examples.map(x=>x[0])))].filter(x=>x.trim().split(/\s+/).length>=3);puzzle33={rounds:shuffle(entries).slice(0,10),i:0,correct:0,picked:[],checked:false,tokens:[]};puzzleTokens33()}
function puzzleTokens33(){if(puzzle33.rounds[puzzle33.i])puzzle33.tokens=shuffle(puzzle33.rounds[puzzle33.i].trim().split(/\s+/));puzzle33.picked=[];puzzle33.checked=false}
function gameHub33(){let h='<h1>'+esc(labels33('games'))+'</h1>'+customGames70()+(extra51?.game()||'')+'<div class="card"><h2>'+esc(L('Překlad vět','Перевод предложений','Переклад речень','Sentence translation'))+'</h2>'+btn(t('start'),'go:game')+'</div><h2>'+esc(L('Skládání vět','Составление предложений','Складання речень','Sentence builder'))+'</h2>';if(!puzzle33)return h+'<div class="grid3">'+tracks30.map(k=>'<div class="card"><h3>'+levelName(k)+'</h3>'+btn(t('start'),'puzzleStart:'+k)+'</div>').join('')+'</div>';const q=puzzle33.rounds[puzzle33.i];if(!q)return h+'<div class="card"><h2>'+puzzle33.correct+' / '+puzzle33.rounds.length+'</h2>'+btn(t('reset'),'puzzleReset')+'</div>';const p=puzzle33;return h+'<div class="card quiz"><p>'+ (p.i+1)+' / '+p.rounds.length+'</p><div class="options">'+p.picked.map((n,i)=>btn(p.tokens[n],'puzzleRemove:'+i,'outline')).join('')+'</div><hr><div class="options">'+p.tokens.map((x,i)=>'<button class="option" data-act="puzzlePick:'+i+'" '+(p.picked.includes(i)||p.checked?'disabled':'')+'>'+esc(x)+'</button>').join('')+'</div>'+(p.checked?'<div class="feedback">'+esc(q)+'</div>'+btn(t('next'),'puzzleNext'):btn(t('check'),'puzzleCheck'))+' '+btn(t('reset'),'puzzleReset','outline')+'</div>'}
let exam33=null;
function examStart33(track){const rows=lessons.filter(l=>l.track===track);const pool=rows.flatMap(l=>l.questions.filter(q=>q.type==='choice'||q.type==='fill').map(q=>({q,l})));exam33={track,rounds:shuffle(pool).slice(0,20),index:0,score:0,answers:[]}}
function examPage33(){const disclaimer=L('Interní test z publikovaného učiva. Nejde o oficiální zkoušku CEFR. Pro osvědčení je nutných 20 otázek a alespoň 80 %. Výsledek je pouze místní, bez ověření identity.','Внутренний тест по опубликованным урокам, не официальный экзамен CEFR. Для свидетельства нужно 20 вопросов и 80%. Результат локальный.','Внутрішній тест за опублікованими уроками, не офіційний іспит CEFR. Для свідоцтва потрібно 20 питань і 80%. Результат локальний.','Internal curriculum test, not an official CEFR exam. A 20-question test and 80% are required for an informal certificate. Results are local; identity is not verified.');const h='<h1>'+esc(labels33('exam'))+'</h1><p>'+esc(disclaimer)+'</p>';if(!exam33)return h+(extra51?.prep()||'')+'<div class="grid3">'+tracks30.map(k=>'<div class="card"><h2>'+levelName(k)+'</h2>'+btn(t('start'),'examStart:'+k)+'</div>').join('')+'</div>';const e=exam33,r=e.rounds[e.index];if(!r)return h+'<article class="card certificate33"><img src="logo.webp" width="72" alt="Czechly"><h2>'+esc(e.rounds.length===20&&e.score>=16?L('Osvědčení o výsledku','Свидетельство о результате','Свідоцтво про результат','Certificate of practice result'):t('result'))+'</h2><p>'+levelName(e.track)+' · '+e.score+' / '+e.rounds.length+' · '+esc(day33(Date.now()))+'</p><p>'+esc(disclaimer)+'</p>'+(e.rounds.length===20&&e.score>=16?btn(L('Tisk / PDF','Печать / PDF','Друк / PDF','Print / PDF'),'print','no-print'):'')+' '+btn(t('reset'),'examReset','outline no-print')+'</article>';const q=r.q;return h+'<section class="card quiz"><p>'+ (e.index+1)+' / '+e.rounds.length+'</p><h2>'+esc(lang==='en'?q.promptEn||q.prompt:q.prompt)+'</h2>'+(q.type==='choice'?'<div class="options">'+q.options.map((x,i)=>btn(x,'examPick:'+i,'outline')).join('')+'</div>':'<input class="field" id="examFill" aria-label="'+esc(t('answer'))+'">'+btn(t('next'),'examFill'))+'</section>'}
function examAnswer33(answer){const e=exam33,r=e?.rounds[e.index];if(!r||!String(answer).trim())return;const ok=r.q.answers.some(x=>norm(x)===norm(answer));e.score+=Number(ok);e.answers.push(ok);if(r.l?.questions?.includes(r.q))lab50?.mark('q/'+r.l.id+'/'+r.l.questions.indexOf(r.q),ok);e.index++}
function sharePage33(){return '<h1>'+esc(labels33('share'))+'</h1><p>'+esc(L('Vyber publikovanou lekci a zkopíruj odkaz nebo text pro Instagram. Nic se nepublikuje automaticky.','Выбери урок и скопируй ссылку или текст. Публикация вручную.','Обери урок і скопіюй посилання або текст. Публікація вручну.','Choose a published lesson and copy its link or caption. Nothing is posted automatically.'))+'</p><div class="folder-list">'+lessons.slice().reverse().map(l=>'<div class="card item"><strong>'+esc(title(l))+'</strong>'+btn(L('Kopírovat','Копировать','Копіювати','Copy'),'shareLesson:'+l.id,'outline small')+'</div>').join('')+'</div>'}
// One contrast per core lesson. Text is plain data in CS, RU, UK and EN order.
const contrasts62=new Map([
 ["sentence", ["Kde pracuješ? → Pracuji doma.", "Dnes ___ doma. (já)", "pracuji", "pracuješ", "Koncovka -i už říká, že mluvím o sobě. V odpovědi na „Kde?“ nechám nové místo na konci.", "По окончанию -i видно, что говорю о себе. В ответе на «где?» новое место обычно ставим в конце.", "Закінчення -i вказує, що я говорю про себе. У відповіді на «де?» нове місце зазвичай ставимо в кінці.", "The -i ending already means I. When answering “where?”, put the new location at the end."]],
 ["byt", ["Já jsem doma. Ty jsi v práci.", "Kde ___ teď? (ty)", "jsi", "jsem", "Ptám se jednoho kamaráda, proto jsi. V odpovědi o sobě řekne jsem.", "Обращаюсь к другу на «ты», поэтому jsi. О себе он ответит jsem. В чешском связку сохраняем.", "Звертаюся до друга на «ти», тому jsi. Про себе він відповість jsem. У чеській зв’язку зберігаємо.", "Use jsi to ask one friend. Your friend switches to jsem to answer about themselves."]],
 ["mit", ["Mám čas. Máš chvilku?", "Promiňte, ___ minutku? (vy)", "máte", "máš", "Promiňte signalizuje vykání nebo více lidí. Proto i druhé sloveso končí na -te.", "Promiňte указывает на «вы». У второго глагола тоже будет окончание -te.", "Promiňte вказує на «ви». Друге дієслово теж має закінчення -te.", "Promiňte addresses someone politely or a group. Match it with the -te ending on máte."]],
 ["past", ["Petr přišel. Eva přišla.", "Včera jsem ___ pozdě. (Eva)", "přišla", "přišel", "Jsem označuje první osobu. Koncovku minulého času vybíráme podle mluvčího. Eva řekne přišla.", "Jsem указывает на первое лицо. В прошедшем времени важен род говорящего. Ева скажет přišla.", "Jsem вказує на першу особу. У минулому часі важливий рід мовця. Єва скаже přišla.", "Jsem marks first person. The past participle agrees with the speaker, so Eva uses přišla."]],
 ["cases", ["Kam jedeš? Do Prahy. Kde jsi? V Praze.", "Už bydlím ___ Praze.", "v", "do", "Bydlím popisuje místo. Po v tu stojí šestý pád, Praha se změní na Praze.", "Bydlím описывает место. После v нужен местный падеж. Сравни Praha → v Praze.", "Bydlím описує місце. Після v потрібен місцевий відмінок. Порівняй Praha → v Praze.", "Bydlím gives a location. Use v and the locative, so Praha becomes Praze."]],
 ["clitics", ["Učím se. Každé ráno se učím.", "Každé ráno ___ učím česky.", "se", "si", "Každé ráno tvoří jeden celek. Krátké se patří za celý tento úsek. Učit se znamená získávat znalosti.", "Každé ráno — одна смысловая группа. Ставим se после всей группы. Učit se значит «учиться».", "Každé ráno — одна смислова група. Ставимо se після всієї групи. Učit se означає «вчитися».", "Každé ráno is one time expression. The short se comes after that whole unit. Učit se means to learn."]],
 ["aspect", ["Psal jsem dopis. Napsal jsem dopis.", "Hodinu jsem ho ___, ale nedopsal jsem ho.", "psal", "napsal", "Hodina popisuje průběh. Dopis není hotový, takže výsledek vyjádřený slovem napsal by nedával smysl.", "Важен процесс в течение часа. Письмо не закончено, поэтому результат napsal здесь не подходит.", "Важливий процес протягом години. Лист не завершено, тому результат napsal тут не підходить.", "The hour describes work in progress. Napsal would imply a finished letter, contradicting the second clause."]],
 ["conditional", ["Můžeš mi pomoct? Mohl byste mi pomoct?", "Promiňte, mohl ___ mi poradit? (vy)", "byste", "by jste", "Ve zdvořilé žádosti je byste jediný tvar. Samostatné jste patří například do věty „Kde jste byl?“", "В вежливой просьбе byste пишется слитно. Отдельное jste есть, например, в Kde jste byl?", "У ввічливому проханні byste пишемо разом. Окреме jste є, наприклад, у Kde jste byl?", "The polite conditional uses one word, byste. Jste stands alone in a past question such as Kde jste byl?"]],
 ["pronouns", ["Petr a já jsme tady. Anna a ty jste tam.", "___ dva jsme připraveni.", "My", "Vy", "Jsme zahrnuje mluvčího. Když oslovuji dva další lidi, použiju vy jste.", "Jsme включает говорящего. Обращаясь к двум другим людям, говорим vy jste.", "Jsme включає мовця. Звертаючись до двох інших людей, кажемо vy jste.", "Jsme includes the speaker. To address two other people, use vy jste."]],
 ["negation", ["Mám čas. Nemám čas.", "Dnes ___ doma. (já, zápor)", "nejsem", "nejsi", "U být si zapamatuj dvojici jsem → nejsem. Nejsi je záporný tvar pro ty.", "Запомни пару jsem → nejsem. Nejsi — отрицательная форма для «ты».", "Запам’ятай пару jsem → nejsem. Nejsi — заперечна форма для «ти».", "Memorise jsem → nejsem as a pair. Nejsi is the negative form for you."]],
 ["future", ["Dnes pracuji. Zítra budu pracovat.", "Zítra budu ___ doma.", "pracovat", "pracuji", "Osobu vyjadřuje budu. Druhé sloveso proto zůstává v infinitivu na -t.", "Лицо уже выражено словом budu. Второй глагол остаётся в инфинитиве на -t.", "Особу вже передає слово budu. Друге дієслово залишається в інфінітиві на -t.", "Budu carries the person and tense. The second verb stays in its -t infinitive form."]],
 ["modal", ["Umím plavat. Musím odejít.", "Chci se ___ česky.", "učit", "učím", "Chci už je v první osobě. Infinitiv učit si ponechá své se, které se přesune za chci.", "Chci уже в первом лице. У инфинитива učit se частица se переходит на место после chci.", "Chci вже в першій особі. В інфінітиві učit se частка se переходить на місце після chci.", "Chci already means I want. Keep učit in the infinitive and move its se just after chci."]],
 ["accusative", ["To je káva. Dám si kávu.", "Prosím jednu ___ s mlékem.", "kávu", "káva", "Ptám se „Dám si co?“ U slova káva se ve čtvrtém pádě mění -a na -u. Stejně voda → vodu.", "Задаём вопрос «что закажу?». У káva в винительном -a меняется на -u. Так же voda → vodu.", "Запитуємо «що замовлю?». У káva в знахідному -a змінюється на -u. Так само voda → vodu.", "Káva is the object of the order. The accusative changes -a to -u. Compare voda → vodu."]],
 ["dative", ["Vidím bratra. Volám bratrovi.", "Zítra zavolám ___.", "Petrovi", "Petra", "Česky voláme komu, proto třetí pád. Petra by byl správný tvar ve větě „Vidím Petra.“", "В чешском звонят кому. Нужен дательный Petrovi. Винительный Petra подойдёт после vidím.", "Чеською телефонують кому. Потрібен давальний Petrovi. Знахідний Petra підійде після vidím.", "Volat takes a recipient in the dative, Petrovi. Use Petra as the object of vidím."]],
 ["instrumental", ["Jedu autem. Jdu s kamarádkou.", "Pojedu tam ___. (vlak)", "vlakem", "vlaku", "Dopravní prostředek odpovídá na otázku čím. Sedmý pád tu nepotřebuje předložku.", "На вопрос «на чём?» отвечаем творительным без предлога. Vlak → vlakem.", "На запитання «чим?» відповідаємо орудним без прийменника. Vlak → vlakem.", "To name a means of transport, use the instrumental without a preposition. Vlak becomes vlakem."]],
 ["comparative", ["Dobrý → lepší → nejlepší.", "Tento plán je ___ než první. (dobrý)", "lepší", "nejlepší", "Než uvádí druhý člen srovnání. Nejlepší vybírá jeden plán z celé skupiny.", "Než вводит второй объект сравнения. Nejlepší выделяет лучший план из всей группы.", "Než вводить другий об’єкт порівняння. Nejlepší виділяє найкращий план з усієї групи.", "Než introduces the comparison. Nejlepší singles out the best plan in an entire group."]],
 ["connectors", ["Prší, proto zůstanu doma.", "Zůstanu doma, ___ prší.", "protože", "proto", "Po protože následuje příčina. Po proto by následoval důsledek, tedy že zůstanu doma.", "После protože идёт причина. После proto шло бы следствие — останусь дома.", "Після protože йде причина. Після proto був би наслідок — залишуся вдома.", "Protože introduces the reason. Proto introduces the result, here staying home."]],
 ["relative", ["To je kniha, která mě baví.", "To je kniha, ___ čtu.", "kterou", "která", "Čtu co? Knihu. Stejný čtvrtý pád potřebuje i zájmeno kterou.", "Читаю что? Knihu. Местоимение kterou тоже стоит в винительном.", "Читаю що? Knihu. Займенник kterou теж стоїть у знахідному.", "The book is the object of čtu. Use the same feminine accusative in the pronoun, kterou."]],
 ["questions-daily", ["Kde jsi? V práci. Kam jdeš? Do práce.", "___ jedeš? Do Brna.", "Kam", "Kde", "Odpověď do Brna označuje cíl cesty. Na kde by odpověď zněla v Brně.", "Do Brna — направление. Ответом на kde было бы v Brně.", "Do Brna — напрямок. Відповіддю на kde було б v Brně.", "Do Brna is a destination. A reply to kde would be v Brně."]],
 ["shopping", ["Jeden rohlík. Dva rohlíky.", "Prosím pět ___.", "rohlíků", "rohlíky", "Po pěti použij druhý pád množného čísla. Porovnej čtyři rohlíky a pět rohlíků.", "После пяти нужен родительный множественного числа. Сравни čtyři rohlíky и pět rohlíků.", "Після п’яти потрібен родовий множини. Порівняй čtyři rohlíky і pět rohlíků.", "After five, use the genitive plural. Compare čtyři rohlíky and pět rohlíků."]],
 ["appointments", ["Hodí se vám pondělí? Ano, v devět.", "Můžeme se sejít ___ středu v devět?", "ve", "do", "Ve středu je den schůzky. Do středy by znamenalo nejpozději ve středu.", "Ve středu — день встречи. Do středy значит «не позднее среды».", "Ve středu — день зустрічі. Do středy означає «не пізніше середи».", "Ve středu names the day of the meeting. Do středy means by Wednesday."]],
 ["false-friends", ["Čerstvý chléb voní. Starý chléb tvrdne.", "Právě ho upekli. Je ___.", "čerstvý", "tvrdý", "Čerstvý v češtině označuje něco nového, třeba chléb právě z pece.", "Чешское čerstvý значит «свежий». Русское «чёрствый» о хлебе можно передать как tvrdý.", "Чеське čerstvý означає «свіжий». Українське «черствий» про хліб можна передати як tvrdý.", "Čerstvý means fresh, as in bread straight out of the oven. Tvrdý means hard."]],
 ["v3-gender", ["Ten dům. Ta ulice. To město.", "Kde je ___ nádraží?", "to", "ta", "Nádraží je středního rodu. Pamatuj si celý pár to nádraží.", "Nádraží среднего рода. Учи пару to nádraží целиком.", "Nádraží середнього роду. Вчи пару to nádraží разом.", "Nádraží is neuter. Learn the whole pair to nádraží."]],
 ["v3-adjectives", ["Nový byt. Nová škola. Nové okno.", "Tady je ___ lékárna.", "nová", "nové", "Lékárna je ženského rodu jako škola. Proto obě přídavná jména končí na -á.", "Lékárna женского рода, как škola. Поэтому у прилагательного окончание -á.", "Lékárna жіночого роду, як škola. Тому прикметник має закінчення -á.", "Lékárna is feminine like škola. Both take the adjective ending -á."]],
 ["v3-numbers", ["Dva lístky. Dvě místa.", "Máte ___ volné židle?", "dvě", "dva", "Židle je ženského rodu. Dvě patří i ke střednímu rodu, dva k mužskému.", "Židle женского рода. Dvě также идёт со средним родом, dva — с мужским.", "Židle жіночого роду. Dvě також вживаємо із середнім родом, dva — з чоловічим.", "Use dvě with feminine židle and neuter místa. Dva is masculine."]],
 ["v3-time", ["Půl osmé = 7.30.", "Je 8.30. Je půl ___.", "deváté", "osmé", "Po půl počítej k hodině, která teprve přijde. Po osmé je další devátá.", "После půl называем следующий час. После восьми наступит девятый.", "Після půl називаємо наступну годину. Після восьмої буде дев’ята.", "Půl points to the coming hour. Half past eight is halfway to nine."]],
 ["v3-locative", ["Praha → v Praze. Škola → ve škole.", "Sedím v ___. (knihovna)", "knihovně", "knihovnu", "Na otázku kde použij v a šestý pád. Koncové -na se tu změní na -ně.", "Для ответа на kde нужны v и местный падеж. Здесь -na меняется на -ně.", "Для відповіді на kde потрібні v та місцевий відмінок. Тут -na змінюється на -ně.", "For location, v takes the locative. Here the ending changes from -na to -ně."]],
 ["v3-genitive", ["Káva s mlékem. Káva bez mléka.", "Dám si čaj bez ___.", "cukru", "cukrem", "Bez vyžaduje druhý pád. S cukrem naopak označuje, co v čaji je.", "После bez нужен родительный. S cukrem означает, что сахар есть.", "Після bez потрібен родовий. S cukrem означає, що цукор є.", "Bez takes the genitive. S cukrem means the sugar is included."]],
 ["v3-directions", ["Jděte rovně. Na rohu zahněte vlevo.", "Kam mám odbočit? ___! (→)", "Vpravo", "Vlevo", "Šipka míří k pravé ruce. Vpravo popisuje směr i polohu.", "Стрелка направлена направо. Vpravo значит «направо» или «справа».", "Стрілка вказує праворуч. Vpravo означає «направо» або «справа».", "The arrow points right. Vpravo can name both direction and location."]],
 ["v3-plural", ["Student → studenti. Město → města.", "Tady jsou dvě nová ___.", "okna", "okny", "Okno má v prvním pádě množného čísla -a. Okny je sedmý pád.", "У okno во множественном именительном окончание -a. Okny — творительный.", "У okno в називному множини закінчення -a. Okny — орудний.", "The nominative plural of okno ends in -a. Okny is instrumental."]],
 ["v3-imperative", ["Počkej chvíli. Počkejte chvíli.", "Pane Nováku, ___ dál.", "pojďte", "pojď", "Při vykání přidáváme k rozkazu -te, i když jde o jednu osobu.", "При обращении на «вы» добавь -te, даже если перед тобой один человек.", "Коли звертаєшся на «ви», додай -te навіть до однієї особи.", "Polite commands take -te even when speaking to just one person."]],
 ["v3-motion", ["Právě jdu pěšky. Obvykle chodím pěšky.", "Už rok každé pondělí ___ na kurz.", "chodím", "půjdu", "Každé pondělí popisuje zvyk. Pro jednu konkrétní cestu zítra použij půjdu.", "Každé pondělí указывает на привычку. Для одной поездки пешком завтра подойдёт půjdu.", "Každé pondělí вказує на звичку. Для разового походу завтра підійде půjdu.", "Každé pondělí signals a habit. For one future trip on foot use půjdu."]],
 ["v3-passive", ["Úřad žádost přijal. Žádost byla přijata.", "Obě žádosti byly ___.", "přijaty", "přijata", "Příčestí v trpném rodě se shoduje s podmětem. Žádosti jsou v množném čísle ženského rodu.", "Страдательное причастие согласуется с подлежащим. Žádosti — женский род, множественное число.", "Пасивний дієприкметник узгоджується з підметом. Žádosti — жіночий рід, множина.", "The passive participle agrees with the subject. Žádosti is feminine plural."]],
 ["v3-reported", ["„Kdy přijdeš?“ → Ptá se, kdy přijdu.", "„Přijdeš?“ → Ptá se, ___ přijdu.", "jestli", "kdo", "Na původní otázku stačí ano nebo ne. Nepřímou otázku proto uvádíme slovem jestli nebo zda.", "На прямой вопрос можно ответить «да» или «нет». В косвенном используем jestli или zda.", "На пряме запитання можна відповісти «так» чи «ні». У непрямому вживаємо jestli або zda.", "For a yes-or-no question, use jestli or zda to mean whether."]],
 ["v3-purpose", ["Jdu dřív, abych stihl vlak.", "Spěcháme, ___ stihli vlak.", "abychom", "abych", "Účel se vztahuje k nám. Koncovka -chom nese první osobu množného čísla.", "Цель относится к нам. Окончание -chom обозначает первое лицо множественного числа.", "Мета стосується нас. Закінчення -chom позначає першу особу множини.", "The purpose applies to us, so the linker takes first-person plural -chom."]],
 ["v3-condition", ["Kdybych věděl, zavolal bych.", "___ měla čas, přišla bys? (ty)", "Kdybys", "Kdyby jsi", "U ty je osoba už ve tvaru kdybys. Druhá část věty také používá zkrácené bys.", "Значение «ты» уже в kdybys. Во второй части ему соответствует bys.", "Значення «ти» вже є в kdybys. У другій частині йому відповідає bys.", "Kdybys already encodes you. The main clause uses the matching bys."]],
 ["v3-possessive", ["Petr našel svůj klíč. Petr našel jeho klíč.", "Anna si vzala ___ kabát. (patří Anně)", "svůj", "její", "Vlastník je zároveň podmětem. Svůj odkazuje na Annu, tvar se řídí slovem kabát.", "Владелец совпадает с подлежащим. Svůj отсылает к Анне, а форму определяет kabát.", "Власник збігається з підметом. Svůj вказує на Анну, а форму визначає kabát.", "The owner is the subject. Svůj refers to Anna but agrees with kabát."]],
 ["v3-wordform", ["Učit → učitel → učitelka.", "Jak se nazývá žena, která překládá texty?", "překladatelka", "překlad", "Přípona -ka tvoří ženské označení povolání. Překlad je výsledek práce.", "Суффикс -ka обозначает женщину по профессии. Překlad — результат работы.", "Суфікс -ka утворює назву професії в жіночому роді. Překlad — результат роботи.", "The suffix -ka forms the feminine job title. Překlad names the result."]],
 ["v3-vocative", ["To je Pavel. Ahoj, Pavle!", "Dobrý den, pane ___! (Novák)", "Nováku", "Novák", "Při přímém oslovení skloňujeme titul i příjmení. Po k tu následuje -u.", "В обращении склоняются и титул, и фамилия. После k здесь ставим -u.", "У звертанні відмінюємо і титул, і прізвище. Після k тут пишемо -u.", "Direct address changes both the title and surname. Here k takes the ending -u."]],
 ["v3-frequency", ["Občas přijdu pozdě. Nikdy nechodím pozdě.", "Nikdy ___ kávu.", "nepiju", "piju", "Nikdy vyžaduje záporný tvar slovesa. Podobně nikdo nepřišel.", "С nikdy нужен глагол с отрицанием. Сравни nikdo nepřišel.", "З nikdy потрібне дієслово із запереченням. Порівняй nikdo nepřišel.", "Czech pairs never with a negative verb. Compare nikdo nepřišel, nobody came."]],
 ["v3-register", ["Pošli mi to. → Mohl byste mi to poslat?", "Vážená paní Nová, ___ mi prosím návrh?", "zaslala byste", "pošleš", "Po formálním oslovení pokračujeme vykáním. Příčestí zaslala přitom zůstává v ženském rodě jednotného čísla.", "После официального обращения сохраняем «вы». Zaslala согласуется с одной женщиной.", "Після офіційного звертання зберігаємо «ви». Zaslala узгоджується з однією жінкою.", "A formal greeting calls for polite byste. Zaslala still agrees with one female recipient."]],
 ["v3-concession", ["Přestože pršelo, šli jsme ven.", "___ je návrh drahý, přesto ho podpoříme.", "Ačkoli", "Protože", "Podpora odporuje očekávání. Ačkoli uvádí překážku, protože by z ceny udělalo důvod podpory.", "Поддержка неожиданна. Ačkoli вводит препятствие, protože сделало бы цену причиной поддержки.", "Підтримка несподівана. Ačkoli вводить перешкоду, protože зробило б ціну причиною підтримки.", "Support is unexpected. Ačkoli introduces an obstacle, whereas protože would make the cost a reason to support it."]],
 ["v3-argument", ["Tvrzení → důkaz → závěr.", "Počet chyb klesl ze 40 na 10, ___ o 75 %.", "tedy", "například", "Druhá část vyčísluje tentýž pokles. Tedy uvádí odvozený údaj, nikoli další příklad.", "Вторая часть вычисляет то же снижение. Tedy вводит вывод из цифр, а не новый пример.", "Друга частина обчислює те саме зменшення. Tedy вводить висновок із чисел, а не новий приклад.", "The percentage restates the same drop. Tedy signals a deduction, not an additional example."]],
 ["v3-hedging", ["Je to příčina. → Může jít o příčinu.", "Máme jen předběžná data. Výsledek ___ souvisí s věkem. (opatrně)", "patrně", "nepochybně", "Patrně připouští nejistotu. Nepochybně by vyloučilo pochybnosti, které předběžné údaje zatím neřeší.", "Patrně оставляет место сомнениям. Nepochybně выражает уверенность, которой пока нет.", "Patrně залишає місце для сумнівів. Nepochybně виражає впевненість, якої поки немає.", "Patrně leaves room for uncertainty. Nepochybně would claim certainty the preliminary data cannot support."]],
 ["v3-nominal", ["Po schválení plánu → Jakmile plán schválíme", "Po ___ smlouvy začne kurz.", "podpisu", "podepsat", "Po vyžaduje v časovém významu šestý pád. Chceme-li sloveso, použijeme větu „Až smlouvu podepíšeme…“", "После временного po нужен местный падеж. С глаголом скажем Až smlouvu podepíšeme…", "Після часового po потрібен місцевий відмінок. З дієсловом скажемо Až smlouvu podepíšeme…", "Temporal po takes a locative noun. To use a verb, say Až smlouvu podepíšeme…"]],
 ["v3-participles", ["Žádost byla schválena. Schválená žádost platí.", "Přikládám ___ žádost.", "schválenou", "schválena", "Před předmětem žádost potřebujeme přídavné jméno ve čtvrtém pádě. Krátký tvar patří k byla.", "Перед дополнением žádost нужно прилагательное в винительном. Краткая форма сочетается с byla.", "Перед додатком žádost потрібен прикметник у знахідному. Коротка форма поєднується з byla.", "The object žádost needs an accusative adjective. The short form would go with byla."]],
 ["v3-transgressive", ["Usmívajíc se, odešla. → Odešla s úsměvem.", "Kdo se usmíval ve větě „Usmívajíc se, odešla“?", "ona", "oni", "Knižní přechodník na -íc zde sdílí podmět se slovesem odešla. V běžné řeči řekni „Odcházela a usmívala se.“", "Книжная форма на -íc относится к тому же лицу, что и odešla. В речи проще Odcházela a usmívala se.", "Книжна форма на -íc стосується тієї ж особи, що й odešla. У розмові простіше Odcházela a usmívala se.", "The literary -íc form shares the subject of odešla. In conversation say Odcházela a usmívala se."]],
 ["v3-punctuation", ["Vím, že přijde. Vím to jistě.", "Dopis, který hledáš___ leží tady.", ",", "∅", "Vložená věta který hledáš vyžaduje čárku na obou stranách. Bez ní zbude „Dopis leží tady.“", "Вставленное придаточное který hledáš выделяется с двух сторон. Основа — Dopis leží tady.", "Вставлену підрядну частину který hledáš виділяємо з обох боків. Основа — Dopis leží tady.", "Set off the embedded relative clause on both sides. The main clause is Dopis leží tady."]],
 ["v3-agreement", ["Studentky přišly. Studenti přišli.", "Eva a Petr už ___.", "odešli", "odešly", "Petr je jméno mužského životného rodu. Ve spojení dvou jmen před přísudkem rozhodne o koncovce -i.", "Petr — одушевлённое существительное мужского рода. В этой группе перед сказуемым оно определяет -i.", "Petr — іменник чоловічого роду, назва істоти. У цій групі перед присудком він визначає -i.", "Petr is masculine animate. In this combined subject before the verb, that determines the ending -i."]],
 ["v3-relativecase", ["To je kolega, kterému věřím.", "To je kolega, s ___ pracuji.", "kterým", "kterému", "Tvar určí vazba pracovat s někým. Předložka s tu vyžaduje sedmý pád.", "Форма определяется оборотом pracovat s někým. После s здесь нужен творительный.", "Форму визначає зворот pracovat s někým. Після s тут потрібен орудний.", "Work with someone is pracovat s někým, so s calls for the instrumental."]],
 ["v3-collocations", ["Podat žádost. Vznést námitku.", "Výbor ___ jednomyslné rozhodnutí.", "přijal", "uzavřel", "Rozhodnutí přijímáme. Uzavřít můžeme dohodu nebo smlouvu.", "С rozhodnutí сочетается přijmout. Uzavřít употребляют с dohoda или smlouva.", "З rozhodnutí вживаємо přijmout. Uzavřít поєднується з dohoda або smlouva.", "Přijmout goes with a decision. Uzavřít goes with a deal or contract."]],
 ["v3-idioms", ["Hodil flintu do žita. → Vzdal to.", "„Držím ti palce!“ znamená, že ti ___.", "přeju úspěch", "něco vyčítám", "Tento obrat vyjadřuje podporu před zkouškou nebo jinou výzvou.", "Так желают удачи перед экзаменом или другим испытанием.", "Так бажають успіху перед іспитом чи іншим випробуванням.", "This idiom expresses support before a challenge, like keeping your fingers crossed."]],
 ["v3-precision", ["Půjčím ti knihu. Půjčím si knihu.", "Knihu chci na týden od tebe. Můžu si ji ___?", "půjčit", "vrátit", "Půjčit si popisuje přijetí věci na čas. Vrátit by znamenalo předat ji zpět.", "Půjčit si — взять на время. Vrátit — отдать обратно.", "Půjčit si — взяти на певний час. Vrátit — віддати назад.", "Půjčit si means to borrow for a while. Vrátit means to return."]],
 ["v3-textcohesion", ["Dorazila odpověď. Ta nás překvapila.", "Přišel dopis. ___ však neobsahoval podpis.", "Ten", "Ta", "Zájmeno navazuje na mužský rod slova dopis a propojí věty bez opakování.", "Местоимение отсылает к слову dopis мужского рода и связывает фразы без повтора.", "Займенник відсилає до слова dopis чоловічого роду та пов’язує речення без повтору.", "The pronoun refers back to masculine dopis and links the sentences without repeating it."]],
 ["v3-summary", ["Z 80 oslovených odpovědělo 20 lidí.", "Odpověděla ___ oslovených.", "čtvrtina", "většina", "Dvacet z osmdesáti je čtvrtina. Shrnutí musí zachovat velikost i směr údaje.", "Двадцать из восьмидесяти — четверть. Краткое изложение должно сохранять пропорцию.", "Двадцять із вісімдесяти — чверть. Стислий виклад має зберігати пропорцію.", "Twenty out of eighty is one quarter. Preserve the proportion in your summary."]],
 ["v3-quotation", ["„Přijdu,“ řekla Eva. → Eva slíbila, že přijde.", "Podle autorky může cena klesnout. Jde o ___.", "parafrázi", "přímou citaci", "Zdroj je přiznaný, ale text neuvádí přesná slova v uvozovkách.", "Источник указан, но дословных слов в кавычках нет.", "Джерело зазначене, але дослівних слів у лапках немає.", "The source is credited but no exact words appear in quotation marks."]],
 ["v3-meeting", ["To je nesmysl. → Vidím tu jedno riziko.", "___ rozumím vašemu návrhu, mám výhradu k termínu.", "Přestože", "Jestli", "Přestože potvrzuje porozumění a uvádí výhradu. Jestli by z porozumění udělalo podmínku.", "Přestože признаёт понимание и вводит возражение. Jestli превратило бы понимание в условие.", "Přestože підтверджує розуміння і вводить заперечення. Jestli перетворило б розуміння на умову.", "Přestože acknowledges the point before a polite objection. Jestli would make understanding a condition."]],
 ["v3-complaint", ["Bota je špatná. → Po týdnu se odlepila podrážka.", "Žádám ___ výměnu zboží.", "o", "na", "Žádat o něco se pojí se čtvrtým pádem. Přesně pojmenuj vadu i požadované řešení.", "Žádat o něco требует винительного. Укажи конкретный дефект и желаемое решение.", "Žádat o něco вимагає знахідного. Вкажи конкретний дефект і бажане рішення.", "Žádat o takes an accusative object. State both the specific fault and the remedy you want."]],
 ["v3-prefixes", ["Dopsat text. Přepsat text.", "Chybí jen poslední věta. Stačí ji ___.", "dopsat", "odepsat", "Do- značí dokončení. Odepsat někomu znamená poslat písemnou odpověď.", "Do- указывает на завершение. Odepsat někomu значит «ответить письменно».", "Do- вказує на завершення. Odepsat někomu означає «відповісти письмово».", "Do- marks completion. Odepsat někomu means to write back."]],
 ["v3-stylistics", ["V současné době → nyní", "Která varianta je stručnější bez ztráty významu?", "vrátit se", "vrátit se zpět", "Sloveso vrátit se už vyjadřuje směr zpátky. V úsporném textu lze příslovce vypustit.", "Vrátit se уже означает движение обратно. Для краткости можно убрать наречие.", "Vrátit se вже означає рух назад. Для стислості можна прибрати прислівник.", "Vrátit se already expresses coming back. You can drop the adverb in concise writing."]]
]);
const contexts62=[
 ["pracovat z domova", "směnu", "změnu pracovní doby"],
 ["zaplatit kartou", "účtenku", "vrácení peněz"],
 ["najít správné nástupiště", "jízdenku", "náhradu jízdného"],
 ["najít levnější byt", "smlouvu", "prohlídku bytu"],
 ["odevzdat úkol", "učebnici", "prodloužení termínu"],
 ["uvařit večeři", "polévku", "jídelní lístek"],
 ["jít ven", "vstupenku", "rezervaci místa"],
 ["zavolat později", "zprávu", "aktivaci služby"],
 ["vrátit knihy", "knihu", "prodloužení výpůjčky"],
 ["změnit termín", "žádanku", "nový termín"],
 ["navštívit Prahu", "letenku", "potvrzení rezervace"],
 ["jít do divadla", "vstupenku", "program představení"],
 ["zůstat doma", "předpověď", "aktuální předpověď"],
 ["pozdravit sousedy", "pozvánku", "dodržování nočního klidu"],
 ["vyzvednout zásilku", "zásilku", "opravu spotřebiče"],
 ["vyplnit formulář", "žádost", "vydání potvrzení"],
 ["zasadit strom", "sazenici", "povolení ke kácení"],
 ["najít radnici", "mapu", "informace o dopravě"],
 ["mluvit česky", "otázku", "upřesnění otázky"],
 ["přijít včas", "schůzku", "přesunutí schůzky"],
 ["uklidit kuchyň", "poličku", "opravu topení"],
 ["jít běhat", "láhev", "pronájem hřiště"],
 ["odeslat e-mail", "přílohu", "potvrzení přijetí"],
 ["rozdělit úkoly", "poradu", "spolupráci"],
 ["ověřit zdroj", "zprávu", "ověření údaje"],
 ["třídit odpad", "tašku", "odvoz odpadu"],
 ["ukázat graf", "prezentaci", "zaslání prezentace"],
 ["vysvětlit svůj názor", "námitku", "zdůvodnění návrhu"],
 ["najít řešení", "chybu", "odstranění závady"],
 ["začít nový kurz", "přihlášku", "studijní plán"]
];
const scenarios62=[
 ["přesunout poradu", "domluvit termín", "Rozvrh směn", "směn", "nový rozpis směn", "organizace práce"],
 ["porovnat ceny", "uschovat účtenku", "Vrácení zboží", "reklamací", "záruční podmínky", "péče o zákazníky"],
 ["změnit rezervaci", "ověřit čas odjezdu", "Změna spoje", "přestupů", "náhradní autobus", "dopravního spojení"],
 ["zkontrolovat smlouvu", "domluvit prohlídku", "Oprava bytu", "oprav", "výši nájmu", "stavu domu"],
 ["dokončit referát", "zkontrolovat zadání", "Změna rozvrhu", "výuky", "náhradní termín", "výuky"],
 ["upravit recept", "nakoupit suroviny", "Úprava jídelníčku", "alergenů", "složení pokrmů", "kvality jídel"],
 ["naplánovat výlet", "najít vhodný termín", "Sobotní výlet", "volného času", "předpověď počasí", "programu pro děti"],
 ["nastavit heslo", "zkontrolovat připojení", "Obnova připojení", "ochrany dat", "výpadky sítě", "pokrytí signálem"],
 ["prodloužit výpůjčku", "zjistit otevírací dobu", "Nákup knih", "výpůjček", "čekací dobu", "dostupnosti knih"],
 ["potvrdit návštěvu", "zavolat do ordinace", "Změna termínu", "objednávání", "ordinační dobu", "organizace návštěv"],
 ["zarezervovat pokoj", "ověřit adresu", "Změna rezervace", "ubytování", "cenu ubytování", "služeb pro hosty"],
 ["koupit vstupenky", "vybrat představení", "Páteční představení", "vstupného", "kapacitu sálu", "kulturní nabídky"],
 ["zkontrolovat předpověď", "zavřít okna", "Přesun akce do haly", "bezpečnosti", "silný vítr", "přesnosti předpovědi"],
 ["pozvat sousedy", "ztišit hudbu", "Domovní schůze", "nočního klidu", "stížnosti sousedů", "sousedských vztahů"],
 ["objednat opravu", "popsat závadu", "Výměna zařízení", "záručních oprav", "délku opravy", "zákaznické podpory"],
 ["podat žádost", "ověřit podpis", "Vyřízení žádosti", "správních lhůt", "chybějící údaje", "přehlednosti formuláře"],
 ["zalít záhony", "připravit půdu", "Výsadba stromů", "údržby zeleně", "období sucha", "stavu parku"],
 ["projít centrum", "najít nejbližší zastávku", "Uzavření náměstí", "pěší dopravy", "opravu chodníku", "orientace ve městě"],
 ["položit otázku", "vysvětlit nejasnosti", "Společné jednání", "komunikace", "jazykovou bariéru", "vzájemného porozumění"],
 ["změnit plán", "ověřit termín", "Přesun schůzky", "časových možností", "vaše časové možnosti", "plánování směn"],
 ["opravit polici", "uklidit nářadí", "Oprava topení", "provozu domu", "spotřebu energie", "tepelné izolace"],
 ["rezervovat hřiště", "zjistit cenu pronájmu", "Odpolední trénink", "sportovního vybavení", "stav hřiště", "podmínek pro trénink"],
 ["poslat přílohu", "zkontrolovat adresu", "Rozeslání pozvánek", "ochrany osobních údajů", "velikost přílohy", "srozumitelnosti zprávy"],
 ["připravit podklady", "určit vedoucího týmu", "Rozdělení práce", "týmové spolupráce", "počet členů týmu", "spolupráce mezi týmy"],
 ["porovnat dva články", "najít původní zprávu", "Oprava článku", "přesnosti údajů", "nová zjištění", "kvality zpravodajství"],
 ["šetřit vodou", "omezit množství odpadu", "Zavedení třídění", "ochrany přírody", "množství odpadu", "kvality ovzduší"],
 ["vysvětlit výsledky", "vyzkoušet projektor", "Závěrečná prezentace", "čitelnosti grafů", "délku vystoupení", "názornosti výkladu"],
 ["obhájit návrh", "uvést konkrétní příklad", "Hlasování o návrhu", "věcné správnosti", "předložené námitky", "kvality diskuse"],
 ["ověřit postup", "odhalit příčinu chyby", "Změna postupu", "řízení rizik", "opakované chyby", "spolehlivosti systému"],
 ["dokončit kurz", "stanovit další cíl", "Zahájení kurzu", "dalšího vzdělávání", "výsledky zkoušky", "studijních výsledků"]
];
// Alternate between two actions and a formal situation from the same topic.
function transfer62(l,answer){
 const index=Number(l.id.slice(-2))-1;
 const scenario=scenarios62[index];
 if(!scenario||!contexts62[index])return '';
 const [a,b,event,area,factor,benefit]=scenario;
 const [eventStart,...tail]=event;
 const subject=eventStart.toLocaleLowerCase('cs')+tail.join('');
 const prompts={
  beginner:{
   chci:'Už vím, co udělám. Já ___ '+a+'.',
   můžeš:'Ty mi ___ pomoct. Zkus prosím '+b+'.',
   musíme:'Máme málo času. My ___ '+a+' ještě dnes.',
   umí:'Zeptej se Evy. Ona ___ '+b+'.',
   máte:'Vy ___ za úkol '+a+'.',
   chtějí:'Oni ___ nejdřív '+b+'. A co vy?',
   potřebuji:'Já ještě ___ '+a+'. Pak můžeme jít.',
   chce:'Petr má jiný plán. On ___ '+b+'.'
  },
  advanced:{
   mohl:'Kdybych měl víc času, ___ bych ještě '+b+'. (já ♂)',
   kdybys:'Pomohlo by mi, ___ zvládl '+a+'. (ty)',
   zda:'Ptají se, ___ už můžeme '+b+'.',
   abych:'Nechal jsem si půl hodiny, ___ stihl '+a+'.',
   'o tom':'Přemýšlíme ___, jak nejlépe '+b+'.',
   toho:'Místo ___, abych čekal na ostatní, zkusím '+a+'.',
   musel:'Minulý týden jsem ___ '+b+' sám.',
   potřebuji:'Ještě než začnu, ___ '+a+'. (já)'
  },
  profi:{
   hlediska:'Z ___ '+area+' je tato změna zásadní.',
   na:'S ohledem ___ '+factor+' navrhujeme změnu.',
   žádoucí:'Je ___ předem '+b+'.',
   vyloučit:'Nelze ___, že '+subject+' bude vyžadovat více času.',
   předpokladu:'Za ___, že dostaneme souhlas, můžeme '+a+'.',
   návaznosti:'V ___ na vaši zprávu navrhujeme '+b+'.',
   unáhleného:'Namísto ___ rozhodnutí o dalším postupu doporučujeme '+a+'.',
   zlepšení:'Za účelem ___ '+benefit+' navrhujeme nový postup.'
  }
 };
 return prompts[l.track]?.[answer]||''
}
const cues62={
 beginner:{chci:'chtít',můžeš:'moci',musíme:'muset',umí:'umět',máte:'mít',chtějí:'chtít',potřebuji:'potřebovat · -uji',chce:'chtít'},
 advanced:{mohl:'moci · já ♂',kdybys:'kdyby + ty',zda:'z… · 3',abych:'aby + já','o tom':'o + to',toho:'to · 2. p.',musel:'muset · já ♂',potřebuji:'potřebovat · -uji'},
 profi:{hlediska:'hledisko',na:'n… · 2',žádoucí:'žád…',vyloučit:'vylouč…',předpokladu:'předpoklad',návaznosti:'návaznost',unáhleného:'unáhlený',zlepšení:'zlepš…'}
};
function natural62(s,track){
 if(track==='beginner')return s.replace(/^(Já|Ty|My|Ona|Vy|Oni|On) (\S+) (\S+) (si|se) /u,'$1 $4 $2 $3 ');
 if(track==='advanced')return s
  .replace(/(bych|abych|___) ((?:mohl )?\S+t) (si|se) /u,'$1 $3 $2 ')
  .replace(/jak co nejlépe (\S+) (si|se) /u,'jak $2 co nejlépe $1 ')
  .replace(/, potřebuji (\S+t) (si|se) /u,', potřebuji $2 $1 ');
 return s.replace(/, lze (\S+) (si|se) /u,', lze $2 $1 ')
}
// Preserve question IDs, options, accepted answers and order for existing progress.
function refine62(l){
 if(!/^v32-(beginner|advanced|profi)-\d\d$/.test(l.id)||l.questions?.length!==10)return l;
 const fix=s=>natural62(s,l.track);
 const examples=l.examples.map(([cz,...rest])=>[fix(cz),...rest]);
 const questions=l.questions.map((q,i)=>{
  const prior=l.questions[i-5],answer=q.answers?.[0];
  const replace=i>=5&&q.type==='choice'&&q.prompt===prior.prompt&&answer===prior.answers?.[0]&&q.prompt.replace('___',answer)===l.examples[i-5]?.[0];
  const newer=replace&&transfer62(l,answer);
  if(newer)return {...q,prompt:newer,promptEn:newer,hintEn:''};
  const cue=q.type==='fill'&&i<5&&answer&&q.prompt.replace('___',answer)===l.examples[i]?.[0]&&cues62[l.track]?.[answer];
  const note=cue?' ('+cue+')':'';
  return {...q,prompt:fix(q.prompt)+note,promptEn:q.promptEn&&fix(q.promptEn)+note}
 });
 return {...l,examples,questions}
}
function task62(l){
 const base=contrasts62.get(l.id);
 if(base)return base;
 const id=/^v32-(beginner|advanced|profi)-(\d\d)$/.exec(l.id);
 const words=id&&contexts62[Number(id[2])-1];
 if(!words)return null;
 const [goal,object,request]=words;
 const n=Number(id[2])%5;
 if(l.track==='beginner'){
  if(n===1)return ['Můžu '+goal+'?','Promiňte, ___ '+goal+'? (já)','můžu','můžeš',
  'O svolení žádám já, proto můžu. Promiňte oslovuje druhého člověka. Spisovná možnost je i mohu.',
  'Разрешения прошу я, поэтому můžu. Promiňte обращено к собеседнику. Можно также сказать mohu.',
  'Дозволу прошу я, тому můžu. Promiňte звернено до співрозмовника. Можна також сказати mohu.',
  'I am asking for permission, so use můžu. Promiňte addresses the listener. Mohu works too.'];
  if(n===2)return ['Dnes chci '+goal+'.','Včera jsem ___ '+goal+'. (Jana)','chtěla','chtěl',
  'Včera nás posune do minulosti. Jana řekne chtěla jsem, Jan by řekl chtěl jsem.',
  'Včera переносит нас в прошлое. Яна скажет chtěla jsem, Ян — chtěl jsem.',
  'Včera переносить нас у минуле. Яна скаже chtěla jsem, Ян — chtěl jsem.',
  'Včera moves us to the past. Jana says chtěla jsem, while Jan would say chtěl jsem.'];
  if(n===3)return ['Máš čas '+goal+'?','Pane Nováku, ___ čas '+goal+'?','máte','máš',
  'Pane Nováku je zdvořilé oslovení. Změň máš na máte, ale infinitiv na konci zůstane stejný.',
  'Pane Nováku — вежливое обращение. Замени máš на máte, сохрани инфинитив в конце.',
  'Pane Nováku — ввічливе звертання. Заміни máš на máte, збережи інфінітив у кінці.',
  'Pane Nováku is a polite address. Switch máš to máte and keep the infinitive at the end.'];
  if(n===4)return ['Chceme '+goal+'.','Oni ale ___ '+goal+'. (zápor)','nechtějí','nechceme',
  'Oni jsou jiní lidé než my. K tvaru chtějí připoj ne- a napiš jedno slovo.',
  'Oni — это «они». К форме chtějí добавь ne- и пиши слитно.',
  'Oni — це «вони». До форми chtějí додай ne- і напиши разом.',
  'Oni means they. Add ne- to chtějí and write the result as one word.'];
 }
 if(l.track==='advanced'){
  if(n===1)return ['Mám v plánu '+goal+'.','Ráda ___ zkusila něco jiného. (já)','bych','by',
  'Ráda vyjadřuje ženský rod, ale osobu nese bych. O jiné ženě bys řekl „Ráda by zkusila…“',
  'Ráda указывает на женский род, а bych — на первое лицо. О другой женщине скажем Ráda by zkusila…',
  'Ráda вказує на жіночий рід, а bych — на першу особу. Про іншу жінку скажемо Ráda by zkusila…',
  'Ráda marks the speaker as female. Bych means I would. For she would, say Ráda by zkusila…'];
  if(n===2)return ['Chtěl jsem '+goal+'.','Kdybych měl víc času, ___ bych to udělat. (muž)','mohl','můžu',
  'Kdybych uvádí hypotézu. V následku použij příčestí mohl s bych. Můžu naopak mluví o skutečné možnosti.',
  'Kdybych вводит условие. Дальше нужно mohl bych. Můžu обозначает реальную возможность.',
  'Kdybych вводить умову. Далі потрібно mohl bych. Můžu означає реальну можливість.',
  'Kdybych sets up a hypothetical. Use mohl bych for its consequence. Můžu describes a real possibility.'];
  if(n===3)return ['Plán je jasný. Chceme '+goal+'.','Připravili jsme si vše, ___ to zvládli. (my)','abychom','abyste',
  'Kdo se připravil a kdo to má zvládnout? Obojí se týká nás. Abyste by odkazovalo na adresáty.',
  'Кто подготовился и кто должен справиться? В обоих случаях «мы». Abyste указывало бы на «вы».',
  'Хто підготувався і хто має впоратися? В обох випадках «ми». Abyste вказувало б на «ви».',
  'Who prepared, and who needs to succeed? Both refer to us. Abyste would shift the purpose to you.'];
  if(n===4)return ['Mluvili jsme o tom včera. Pamatuješ na tu '+object+'?','Připomeneš mi ___ zítra? (tu věc)','ji','ní',
  'Mi už označuje příjemce. Přímý předmět zastoupí ji. Po předložce se j mění na n, například „na ni“.',
  'Mi уже обозначает адресата. Прямое дополнение — ji. После предлога j переходит в n, например na ni.',
  'Mi вже позначає адресата. Прямий додаток — ji. Після прийменника j переходить у n, наприклад na ni.',
  'Mi already names the recipient. Use ji for the object. After a preposition j changes to n, as in na ni.'];
 }
 if(l.track==='profi'){
  if(n===1)return ['Žádáme o '+request+'.','Prosíme ___ vyřízení žádosti do pátku.','o','za',
  'Prosit o označuje předmět žádosti. Za patří k poděkování za to, co adresát udělal.',
  'Prosit o вводит предмет просьбы. Za нужно, когда благодарят за выполненное действие.',
  'Prosit o вказує на предмет прохання. Za вживаємо, коли дякуємо за виконану дію.',
  'Prosit o names the request. Use za when thanking someone for an action already taken.'];
  if(n===2)return ['Rádi bychom požádali o '+request+'.','___ na náš telefonát zasíláme podklady.','V návaznosti','V důsledku',
  'V návaznosti na odkazuje na předchozí jednání. V důsledku by vyžadovalo druhý pád bez na a vyjadřovalo by příčinu.',
  'V návaznosti na отсылает к предыдущему разговору. V důsledku выражает причину и требует родительного без na.',
  'V návaznosti na відсилає до попередньої розмови. V důsledku виражає причину й вимагає родового без na.',
  'V návaznosti na refers back to a conversation. V důsledku expresses cause and takes a genitive noun without na.'];
  if(n===3)return ['Naším cílem je '+goal+'.','___ bude možné plán dodržet, zatím není jisté.','Zda','Přestože',
  'Zda otevírá nepřímou otázku s odpovědí ano nebo ne. Přestože by předpokládalo, že už odpověď známe.',
  'Zda вводит косвенный вопрос с ответом «да» или «нет». Přestože представило бы условие как известный факт.',
  'Zda вводить непряме запитання з відповіддю «так» чи «ні». Přestože подало б умову як відомий факт.',
  'Zda introduces an open yes-or-no question. Přestože would present the statement as an established fact.'];
  if(n===4)return ['Klient žádá o '+request+'.','___ jeho žádosti rozhodneme do týdne.','O','Na',
  'Rozhodnout o něčem vyžaduje šestý pád. Se čtvrtým pádem by na fungovalo v jiné vazbě „odpovědět na žádost“.',
  'Rozhodnout o требует местного падежа. Сравни оборот с винительным odpovědět na žádost.',
  'Rozhodnout o вимагає місцевого відмінка. Порівняй зворот зі знахідним odpovědět na žádost.',
  'Rozhodnout o takes the locative. Compare odpovědět na žádost, where na takes the accusative.'];
 }

 if(l.track==='beginner')return ['Co chceš dělat? Chci '+goal+'.','A my? My ___ '+goal+'.','chceme','chcete',
 'V odpovědi za skupinu použij my chceme. Druhé sloveso se nemění. Zkus se pak zeptat celé skupiny „Co chcete dělat?“',
 'От лица группы скажи my chceme. Второй глагол не меняется. А теперь спроси всю группу «Co chcete dělat?»',
 'Від імені групи скажи my chceme. Друге дієслово не змінюється. Тепер запитай усю групу «Co chcete dělat?»',
 'Speak for your group with my chceme. The other verb stays in the infinitive. Now ask the whole group Co chcete dělat?'];
 if(l.track==='advanced')return ['Vidíš tu '+object+'? Ano, vidím ji.','Hledám tu '+object+'. Nemůžu ___ najít.','ji','jí',
 'Najít koho nebo co? Předmět ve čtvrtém pádě nahraď krátkým ji. Dlouhé jí patří například do věty „Pomůžu jí.“',
 'Найти что? В винительном падеже ставь короткое ji. Долгое jí встречается в Pomůžu jí — «я ей помогу».',
 'Знайти що? У знахідному відмінку вживай коротке ji. Довге jí є у Pomůžu jí — «я їй допоможу».',
 'Find what? Use short ji for the direct object. Long jí occurs in Pomůžu jí, meaning I will help her.'];
 return ['Prosím o '+request+'.','Obracím se na vás ___ žádostí o '+request+'.','se','ze',
 'Neutrální prosbu měníme ve formální dopis. Se žádostí je sedmý pád. Ze by znamenalo například původ informace ve spojení „vyplývá ze žádosti“.',
 'В официальном письме se žádostí значит «с просьбой», творительный падеж. Сравни vyplývá ze žádosti — «следует из заявления».',
 'В офіційному листі se žádostí означає «з проханням», орудний відмінок. Порівняй vyplývá ze žádosti — «випливає із заяви».',
 'Turn the request into a formal letter. Se žádostí means with a request, in the instrumental. Contrast vyplývá ze žádosti, follows from the application.']
}
const challengeName62=()=>L('Použij češtinu v praxi','Применяй чешский на практике','Застосуй чеську на практиці','Use Czech in practice');
function micro62(l){
 const task=task62(l);if(!task)return '';
 const [model,prompt,answer,other]=task;
 const options=(model.length+prompt.length)%2?[other,answer]:[answer,other];
 return '<section class="micro62 practice33" aria-labelledby="drillTitle62"><small id="drillTitle62">'+esc(challengeName62())+'</small><p lang="cs">'+esc(model)+'</p><h3 lang="cs">'+esc(prompt)+'</h3><div class="row">'+options.map(x=>'<button type="button" class="button outline" lang="cs" data-try62 aria-pressed="false">'+esc(x)+'</button>').join('')+'</div><div role="status" aria-live="polite"></div></section>'
}
root.addEventListener('click',e=>{
 const button=e.target.closest('[data-try62]');if(!button||screen!=='lesson'||!current)return;
 const [,,answer,,...why]=task62(current),ok=button.textContent===answer;
 const panel=button.closest('.micro62');
 for(const b of panel.querySelectorAll('[data-try62]'))b.setAttribute('aria-pressed',String(b===button));
 panel.dataset.result=ok?'right':'retry';
 const msg=ok?L('Přesně tak.','Верно.','Правильно.','Exactly.'):L('Zkus to ještě jednou.','Попробуй ещё раз.','Спробуй ще раз.','Try again.');
 panel.querySelector('[role=status]').innerHTML='<p><b>'+esc(msg)+'</b> '+esc(L(...why))+'</p>'
});
function paper62(l,key=false){
 const task=task62(l);if(!task)return '';
 const [model,prompt,answer,other,...why]=task;
 return key?'<p><b>★ '+esc(answer)+'</b> — '+esc(L(...why))+'</p>':'<div class="worksheet-question"><h2>★ '+esc(challengeName62())+'</h2><p>'+esc(model)+'</p><strong>'+esc(prompt)+'</strong><p>'+esc([answer,other].sort().join(' / '))+'</p></div>'
}

function lessonExtra33(l){return micro62(l)}

function theme33(){if(document.documentElement.dataset)document.documentElement.dataset.theme=read('theme33','light')}
async function action33(op,id){if(op==='theme33'){write('theme33',read('theme33','light')==='dark'?'light':'dark');theme33();render();return}if(op==='vsave'){const k=decodeURIComponent(id),items=saved33();if(Object.hasOwn(items,k))delete items[k];else if(words33().has(k)&&Object.keys(items).length<500)Object.defineProperty(items,k,{value:{due:Date.now(),stage:0},enumerable:true,configurable:true,writable:true});saveVocab10(items,k);render();return}if(op==='vreview'){const saved=saved33(),words=words33(),k=Object.keys(saved).find(k=>words.has(k)&&saved[k].due<=Date.now());review33=k?{word:k,revealed:false}:null;render();return}if(op==='vreveal'){if(review33)review33.revealed=true;render();return}if(op==='vrate'){const items=saved33(),k=review33?.word;if(k&&items[k]&&review33.revealed){let stage=id==='1'?Math.min(5,items[k].stage+1):0;items[k]={stage,due:Date.now()+[600000,86400000,259200000,604800000,1209600000,2592000000][stage]};saveVocab10(items,k)}review33=null;render();return}if(op==='puzzleStart'){puzzleStart33(id);render();return}if(op==='puzzleReset'){puzzle33=null;render();return}if(op.startsWith('puzzle')&&puzzle33){const p=puzzle33,n=Number(id);if(op==='puzzlePick'&&!p.checked&&p.tokens[n]&&!p.picked.includes(n))p.picked.push(n);if(op==='puzzleRemove'&&!p.checked)p.picked.splice(n,1);if(op==='puzzleCheck'&&!p.checked&&p.picked.length===p.tokens.length){p.checked=true;p.correct+=Number(p.picked.map(i=>p.tokens[i]).join(' ')===p.rounds[p.i])}if(op==='puzzleNext'&&p.checked){p.i++;puzzleTokens33()}render();return}if(op==='examStart'){examStart33(id);render();return}if(op==='examReset'){exam33=null;render();return}if(op==='examPick'||op==='examFill'){const q=exam33?.rounds[exam33.index]?.q;if(q)examAnswer33(op==='examPick'?q.options[Number(id)]:$('#examFill')?.value);render();return}if(op==='shareLesson'){const l=lessons.find(x=>x.id===id);if(!l)return;const url='https://czechly-sigma.vercel.app/#lesson/'+encodeURIComponent(l.id);const s='Czechly · '+levelName(l.track)+'\n'+title(l)+'\n'+(l.examples[0]?.[0]||'')+'\n'+url;try{await navigator.clipboard.writeText(s);alert(t('save')+' ✓')}catch{prompt(L('Zkopíruj text','Скопируй текст','Скопіюй текст','Copy text'),s)}return}if(op==='export33'&&(online&&['admin','editor'].includes(me?.role)||!cloudMode&&adminDemo)){const url=URL.createObjectURL(new Blob([JSON.stringify(adminItems,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='czechly-lessons.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}

dialogues.push(
{place:['V knihovně','В библиотеке','У бібліотеці','At the library'],prompt:'Hledáte nějakou konkrétní knihu?',options:['Ano, hledám učebnici češtiny.','Ano, hledat jsem učebnice.','Hledám do učebnice.'],answer:0,reply:'Podívejte se do oddělení jazyků.'},
{place:['Na poště','На почте','На пошті','At the post office'],prompt:'Chcete poslat dopis doporučeně?',options:['Dopis doporučení být.','Ano, prosím, doporučeně.','Ano, poslal dnes včera.'],answer:1,reply:'Vyplňte prosím tento formulář.'},
{place:['V práci','На работе','На роботі','At work'],prompt:'Stihnete úkol do pátku?',options:['Ano, dokončím ho ve čtvrtek.','Ano, dokončit on čtvrtek.','Já stihl ho zítra včera.'],answer:0,reply:'Děkuji, dejte mi prosím vědět.'},
{place:['Na úřadě','В учреждении','В установі','At an office'],prompt:'Máte s sebou potřebné dokumenty?',options:['Dokumenty jsem jsou.','Ano, mám je u sebe.','Mít dokumenty se mnou mám.'],answer:1,reply:'Výborně, můžeme pokračovat.'},
{place:['V kavárně','В кафе','У кав’ярні','At a café'],prompt:'Dáte si ještě něco?',options:['Ne, děkuji. Můžu zaplatit?','Ne, platím včera.','Zaplatit jsem můžete.'],answer:0,reply:'Jistě, přinesu vám účet.'},
{place:['Při diskusi','В дискуссии','Під час дискусії','In a discussion'],prompt:'Proč s tímto návrhem nesouhlasíte?',options:['Nesouhlasím, protože nezohledňuje náklady.','Nesouhlasím, protože náklady nezohlednit já.','Návrh nesouhlasili já.'],answer:0,reply:'Rozumím, pojďme porovnat jiné možnosti.'}
);
// Czechly Mobile 1.0: account-scoped, conflict-aware vocabulary sync and public offline package.
const mobileLabel10=()=>L('Mobilní aplikace a offline','Мобильное приложение и офлайн','Мобільний застосунок та офлайн','Mobile app & offline');
const short10=k=>({studylist:L('Moje lekce','Уроки','Уроки','My lessons'),books:'EDU',home:L('Studium','Учёба','Навчання','Study'),practice:L('Cvičení','Практика','Практика','Practice'),saved:L('Uložené','Фразы','Фрази','Saved'),profile:L('Pokrok','Прогресс','Прогрес','Progress'),more:L('Více','Ещё','Більше','More')}[k]||t(k));
const pack10=['beginner-ru','beginner-uk','beginner-en','advanced-ru','advanced-uk','advanced-en','practice24-ru','practice24-uk','practice24-en','v3-register','v3-motion','v3-gender','life-office','life-doctor','life-work','life-flat','life-phone','life-school','life-casual','life-extra'].map(x=>'./pdf/czechly-'+x+'.pdf');
let install10=null, packState10='unknown', syncState10='idle', syncFlight10=null;
const net10=()=>typeof navigator==='undefined'||navigator.onLine!==false;
const status10=()=>!me?L('Host · pouze na zařízení','Гость · только на устройстве','Гість · тільки на пристрої','Guest · on this device only'):!me.ageConfirmed?L('Dokonči profil','Заполни профиль','Заповни профіль','Complete profile'):!online||!net10?L('Offline · změny čekají','Офлайн · изменения ожидают','Офлайн · зміни очікують','Offline · changes pending'):syncState10==='working'?L('Synchronizuji…','Синхронизация…','Синхронізація…','Syncing…'):syncState10==='ok'?L('Slovník synchronizován','Словарь синхронизирован','Словник синхронізовано','Vocabulary synced'):syncState10==='error'?L('Slovník čeká na synchronizaci','Словарь ожидает синхронизации','Словник очікує синхронізації','Vocabulary awaiting sync'):L('Slovník účtu','Словарь аккаунта','Словник акаунта','Account vocabulary');
const pending10=id=>read('vocabPending10:'+id,{});
const validEntry10=v=>v&&Number.isSafeInteger(v.due)&&v.due>=0&&Number.isInteger(v.stage)&&v.stage>=0&&v.stage<=5;
function clean10(obj){return Object.fromEntries(Object.entries(obj||{}).filter(([k,v])=>k.length<=400&&validEntry10(v)).map(([k,v])=>[k,{due:v.due,stage:v.stage}]))}
function merge10(remote,local,operations,importLocal){const out=Object.assign(Object.create(null),clean10(remote));if(importLocal)for(const [k,v] of Object.entries(clean10(local)))if(!Object.hasOwn(out,k))out[k]=v;for(const [k,v] of Object.entries(operations||{})){if(v===null)delete out[k];else if(k.length<=400&&validEntry10(v))out[k]=v}return out}
function paintSync10(){const el=$('#sync10');if(el)el.textContent=status10()}
function saveVocab10(items,word){write(deviceKey33('saved33'),items);if(!cloudMode||!me?.ageConfirmed)return;const id=me.id,pending=Object.assign(Object.create(null),pending10(id));pending[word]=Object.hasOwn(items,word)?items[word]:null;write('vocabPending10:'+id,pending);void syncVocab10()}
async function syncVocab10(){
 if(!cloudMode||!online||!net10()||!me?.ageConfirmed)return false;
 const id=me.id;if(syncFlight10)return syncFlight10;
 syncState10='working';paintSync10();
 syncFlight10=(async()=>{try{
  for(let i=0;i<5;i++){
   const snapshot=pending10(id),local=read('saved33:'+id,{}),importLocal=!read('vocabImported10:'+id,false);
   const remote=await api('vocabulary','GET',{expectedUser:id});if(me?.id!==id)return false;
   const merged=merge10(remote.entries,local,snapshot,importLocal);
   if(Object.keys(merged).length>500)throw Error('Vocabulary limit');
   if(Object.keys(snapshot).length||importLocal&&Object.keys(local).length){
    const res=await api('vocabulary','PUT',{expectedUser:id,entries:merged,revision:remote.revision});
    if(res.conflict)continue;
   }
   if(me?.id!==id)return false;
   const remaining=Object.assign(Object.create(null),pending10(id));
   for(const [k,v] of Object.entries(snapshot))if(Object.hasOwn(remaining,k)&&JSON.stringify(remaining[k])===JSON.stringify(v))delete remaining[k];
   write('vocabPending10:'+id,remaining);write('vocabImported10:'+id,true);write('saved33:'+id,merge10(merged,{},remaining,false));
   if(!Object.keys(remaining).length){syncState10='ok';if(screen==='saved')render();else paintSync10();return true}
  }
  throw Error('Sync busy');
 }catch{if(me?.id===id){syncState10='error';paintSync10()}return false}})();
 try{return await syncFlight10}finally{syncFlight10=null}
}
function syncPanel10(){return '<div class="sync-panel10"><span id="sync10" role="status">'+esc(status10())+'</span> '+(me&&online&&me.ageConfirmed?btn(L('Synchronizovat','Синхронизировать','Синхронізувати','Sync now'),'mobileSync','outline small'):'')+'</div>'}
async function inspectPack10(){try{const c=await caches.open('czechly-pdf-mobile-1');packState10=(await Promise.all(pack10.map(x=>c.match(x)))).every(Boolean)?'ready':'missing'}catch{packState10='unsupported'}if(screen==='mobile')render()}
function mobilePage10(){const standalone=typeof matchMedia==='function'&&matchMedia('(display-mode: standalone)').matches||typeof navigator!=='undefined'&&navigator.standalone===true;return '<h1>'+esc(mobileLabel10())+'</h1><div class="card mobile-card10"><img src="logo.webp" width="72" height="72" alt="Czechly"><div><h2>Czechly Mobile 6.0</h2><p>'+esc(L('Bezplatná webová aplikace pro iOS a Android.','Бесплатное веб-приложение для iOS и Android.','Безкоштовний вебзастосунок для iOS та Android.','Free web app for iOS and Android.'))+'</p></div></div><div class="card"><h2>'+esc(L('Instalace','Установка','Встановлення','Install'))+'</h2><p>'+esc(standalone?L('Aplikace je otevřená samostatně.','Приложение открыто отдельно.','Застосунок відкрито окремо.','App is running standalone.'):L('iPhone: Safari → Sdílet → Přidat na plochu. Android: Chrome → nabídka → Instalovat aplikaci / Přidat na plochu.','iPhone: Safari → Поделиться → На экран «Домой». Android: Chrome → меню → Установить приложение.','iPhone: Safari → Поділитися → На початковий екран. Android: Chrome → меню → Встановити застосунок.','iPhone: Safari → Share → Add to Home Screen. Android: Chrome → menu → Install app / Add to Home screen.'))+'</p>'+(!standalone&&install10?btn(L('Nainstalovat Czechly','Установить Czechly','Встановити Czechly','Install Czechly'),'mobileInstall'):'')+'</div><div class="card"><h2>'+esc(L('Lekce a PDF bez internetu','Уроки и PDF без интернета','Уроки та PDF без інтернету','Offline lessons & PDFs'))+'</h2><p>'+esc(L('Veřejné vestavěné lekce jsou dostupné po prvním úspěšném načtení. Stáhni 20 vestavěných PDF. Materiály přidané správcem a nové online lekce vyžadují internet. Prohlížeč může úložiště vymazat.','Встроенные публичные уроки доступны после первой загрузки. Скачай 20 PDF. Новые онлайн-уроки и материалы администратора требуют интернета. Браузер может очистить хранилище.','Вбудовані публічні уроки доступні після першого завантаження. Завантаж 20 PDF. Нові онлайн-уроки й матеріали адміністратора потребують інтернету. Браузер може очистити сховище.','Built-in public lessons are available after a successful first load. Download 20 built-in PDFs. New online lessons and uploaded materials require internet. Browsers may clear storage.'))+'</p><p role="status">'+esc(packState10==='ready'?L('PDF balíček připraven','PDF готов','PDF готові','PDF pack ready'):packState10==='loading'?L('Stahuji…','Загрузка…','Завантаження…','Downloading…'):packState10==='error'?L('Stažení se nezdařilo. Zkus online.','Не удалось скачать. Попробуй онлайн.','Не вдалося завантажити. Спробуй онлайн.','Download failed. Try online.'):L('Balíček není ověřen jako připravený.','Готовность пакета не подтверждена.','Готовність пакета не підтверджено.','Pack not confirmed ready.'))+'</p>'+btn(L('Stáhnout PDF','Скачать PDF','Завантажити PDF','Download PDF pack'),'mobileDownload')+' '+btn(t('materials'),'go:materials','outline')+'</div><div class="card"><h2>'+esc(L('Účet a synchronizace','Аккаунт и синхронизация','Акаунт і синхронізація','Account & sync'))+'</h2>'+syncPanel10()+'<p>'+esc(L('Slovník a termíny opakování se synchronizují mezi zařízeními přihlášeného studenta. Dokončené testy přihlášeného studenta se uloží na zařízení a odešlou po připojení. Po offline spuštění bez ověřené relace se učíš jako host.','Словарь и сроки повторения синхронизируются между устройствами. Тесты вошедшего студента сохраняются локально и отправляются после подключения. При офлайн-запуске без подтверждённой сессии доступен гостевой режим.','Словник і терміни повторення синхронізуються між пристроями. Тести авторизованого студента зберігаються локально й надсилаються після підключення. Під час офлайн-запуску без перевіреної сесії доступний гостьовий режим.','Vocabulary and review dates sync across signed-in devices. Signed-in completed quizzes are stored locally and uploaded after reconnection. Offline startup without a verified session uses guest mode.'))+'</p></div>'}
async function mobileAction10(op){
 if(op==='mobileSync'){await sync51?.sync();await syncVocab10();await syncAttempts40();render();return}
 if(op==='mobileInstall'&&install10){const p=install10;install10=null;await p.prompt();render();return}
 if(op==='mobileDownload'){if(packState10==='loading')return;packState10='loading';render();try{if(!net10())throw Error('offline');const c=await caches.open('czechly-pdf-mobile-1');await c.addAll(pack10);packState10='ready'}catch{packState10='error'}render()}
}
window.addEventListener('pagehide',stop41);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install10=e;if(screen==='mobile')render()});
window.addEventListener('appinstalled',()=>{install10=null;if(screen==='mobile')render()});
window.addEventListener('offline',()=>{if(!cloudMode)return;online=false;adminItems=[];editing=null;paintSync10();if(['admin','calendar','mobile','saved'].includes(screen))render()});
window.addEventListener('online',async()=>{if(!cloudMode)return;try{const h=await api('health');online=h.ok===true;try{me=await api('me')}catch{me=null}await refresh();if(screen!=='lesson')render()}catch{online=false;paintSync10()}});

// Czechly 4.0: account-bound quiz queue, adaptive recommendations, study dashboard.
let attemptFlight40=null,quizOwner40=null;
const pendingKey40=id=>'attempts40:'+id;
function pending40(id){return read(pendingKey40(id),{})}
function saveQueue40(id,q){try{localStorage.setItem('czechly:'+pendingKey40(id),JSON.stringify(q));return true}catch{return false}}
function currentQueue40(){return cloudMode&&me?.ageConfirmed?pending40(me.id):{}}
function overlayProgress40(){const q=currentQueue40();for(const [id,a] of Object.entries(q))if(!a.problem&&(!progress[id]||Date.parse(progress[id].updatedAt)<=Date.parse(a.completedAt)))Object.defineProperty(progress,id,{value:{score:a.score,maxScore:a.answers.length,updatedAt:a.completedAt,pending:true},enumerable:true,writable:true,configurable:true})}
function queueAttempt40(l,answers,score40){
 if(!cloudMode||!me?.ageConfirmed||quizOwner40!==me.id)return false;
 const id=me.id,q=Object.assign(Object.create(null),pending40(id));
 if(!Object.hasOwn(q,l.id)&&Object.keys(q).length>=150)return false;
 if(answers.length!==l.questions.length||answers.some(x=>typeof x!=='string'||x.length>2000))return false;
 q[l.id]={answers:[...answers],prompts:l.questions.map(x=>x.prompt),score:score40,completedAt:now33()};
 if(!saveQueue40(id,q))return false;overlayProgress40();return true
}
async function syncAttempts40(){
 if(!cloudMode||!online||!net10()||!me?.ageConfirmed)return false;
 const id=me.id;if(attemptFlight40)return attemptFlight40;
 attemptFlight40=(async()=>{try{
  const snapshot=pending40(id);
  for(const [lessonId,a] of Object.entries(snapshot)){
   if(me?.id!==id)return false;if(a.problem)continue;
   const result=await api('progress/sync','POST',{expectedUser:id,lessonId,answers:a.answers,prompts:a.prompts,completedAt:a.completedAt});
   if(me?.id!==id)return false;
   const remaining=Object.assign(Object.create(null),pending40(id));
   if(Object.hasOwn(remaining,lessonId)&&remaining[lessonId].completedAt===a.completedAt){
    if(['saved','superseded'].includes(result.status))delete remaining[lessonId];
    else if(['changed','unavailable'].includes(result.status))remaining[lessonId]={...a,problem:result.status};
    else throw Error('Unknown sync result');
    if(!saveQueue40(id,remaining))return false;
   }
  }
  if(me?.id!==id)return false;const rows=await api('progress');
  if(me?.id!==id)return false;progress=Object.fromEntries(rows.map(x=>[x.lessonId,x]));overlayProgress40();return true;
 }catch{return false}})();
 try{return await attemptFlight40}finally{attemptFlight40=null}
}
function localCheck40(q,answer){return {correct:q.answers.some(x=>norm(x)===norm(answer)),answers:q.answers,explanationCs:q.explanationCs,explanationRu:q.explanationRu,explanationUk:q.explanationUk,explanationEn:q.explanationEn}}
function attemptStatus40(){
 const q=Object.entries(currentQueue40()),ready=q.filter(([,a])=>!a.problem),problems=q.filter(([,a])=>a.problem);
 return '<div class="card queue40"><h3>'+esc(L('Synchronizace výsledků','Синхронизация результатов','Синхронізація результатів','Result sync'))+'</h3><p role="status">'+esc(L('Čeká na odeslání','Ожидают отправки','Очікують надсилання','Pending upload'))+': '+ready.length+'</p>'+ (ready.length&&online?btn(L('Synchronizovat výsledky','Синхронизировать результаты','Синхронізувати результати','Sync results'),'syncAttempts40','outline small'):'')+problems.map(([id,a])=>'<div class="item"><span>'+esc(lessons.find(l=>l.id===id)?title(lessons.find(l=>l.id===id)):id)+' · '+esc(L('Lekce se změnila nebo není dostupná. Zopakuj ji.','Урок изменился или недоступен. Повтори его.','Урок змінився або недоступний. Повтори його.','Lesson changed or is unavailable. Try it again.'))+'</span>'+btn(L('Odebrat z fronty','Убрать из очереди','Прибрати з черги','Remove from queue'),'dropAttempt40:'+encodeURIComponent(id),'outline small')+'</div>').join('')+'<p class="muted">'+esc(L('Po přihlášení lze dokončené testy odeslat i po výpadku internetu. Úlohy hosta se automaticky nepřipojují k účtu.','После входа завершённые тесты отправляются и после сбоя сети. Гостевые задания не привязываются автоматически.','Після входу завершені тести надсилаються й після втрати інтернету. Гостьові завдання не прив’язуються автоматично.','Signed-in quiz results can upload after connection returns. Guest work never automatically joins an account.'))+'</p></div>'
}
function planPrefs40(){const p=read(deviceKey33('plan40'),{});return {track:tracks30.includes(p.track)?p.track:'beginner',goal:[1,2,3].includes(p.goal)?p.goal:1}}
function plan40(prefs=planPrefs40()){
 const all=lessons.filter(l=>l.track===prefs.track),weak=all.filter(l=>progress[l.id]&&progress[l.id].score/Math.max(1,progress[l.id].maxScore)<.7).sort((a,b)=>progress[a.id].score/progress[a.id].maxScore-progress[b.id].score/progress[b.id].maxScore);
 const fresh=all.filter(l=>!progress[l.id]);return [...weak.map(l=>({l,review:true})),...fresh.map(l=>({l,review:false}))].slice(0,prefs.goal)
}
function dates40(){return Array.from({length:7},(_,i)=>day33(Date.now()-(6-i)*86400000))}
function dashboard40(){
 const p=planPrefs40(),rows=lessons.filter(l=>progress[l.id]),days=dates40(),counts=days.map(day=>rows.filter(l=>progress[l.id].updatedAt&&day33(progress[l.id].updatedAt)===day).length),today=counts.at(-1),correct=rows.reduce((s,l)=>s+progress[l.id].score,0),total=rows.reduce((s,l)=>s+progress[l.id].maxScore,0),plan=plan40(p);
 const daily=L('Dnešní studijní plán','План на сегодня','План на сьогодні',"Today's study plan");
 return '<section class="study-dashboard40"><div class="study-hero40"><div><p>'+esc(L('TVŮJ STUDIJNÍ PLÁN','ТВОЙ ПЛАН','ТВІЙ ПЛАН','YOUR STUDY PLAN'))+'</p><h2>'+esc(daily)+'</h2><p>'+esc(L('Nejdřív zopakuj slabší lekce, potom pokračuj novou látkou.','Повтори слабые темы, затем продолжай новое.','Повтори слабкі теми, потім переходь до нового.','Review weaker lessons before moving on.'))+'</p></div><div class="goal40"><strong>'+today+'/'+p.goal+'</strong><span>'+esc(L('dnešní cíl','цель дня','мета дня','daily goal'))+'</span></div></div><div class="card plan-controls40"><label>'+esc(L('Studijní úroveň','Уровень обучения','Рівень навчання','Study level'))+'<select id="planTrack40">'+tracks30.map(k=>'<option value="'+k+'" '+(p.track===k?'selected':'')+'>'+esc(levelName(k)+' · '+t(k))+'</option>').join('')+'</select></label><label>'+esc(L('Lekcí denně','Уроков в день','Уроків на день','Lessons per day'))+'<select id="planGoal40">'+[1,2,3].map(n=>'<option value="'+n+'" '+(n===p.goal?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div><div class="plan-list40">'+(plan.length?plan.map(({l,review})=>'<article class="card plan-item40"><div><span class="label">'+esc(review?L('Opakování','Повторение','Повторення','Review'):L('Nová lekce','Новый урок','Новий урок','New lesson'))+'</span><h3>'+esc(title(l))+'</h3><p class="muted">'+esc(review?L('Poslední výsledek','Последний результат','Останній результат','Latest result')+' '+Math.round(100*progress[l.id].score/progress[l.id].maxScore)+' %':l.questions.length+' '+L('otázek','вопросов','запитань','questions'))+'</p></div>'+btn(t('start'),'lesson:'+l.id)+'</article>').join(''):notice(L('V této úrovni nemáš žádné slabší ani nedokončené publikované lekce.','На этом уровне нет слабых или незавершённых опубликованных уроков.','На цьому рівні немає слабких або незавершених опублікованих уроків.','No weak or unfinished published lessons at this level.')))+'</div><div class="grid3 dashboard40"><div class="card stat33"><strong>'+rows.length+'/'+lessons.length+'</strong><p>'+esc(t('completed'))+'</p></div><div class="card stat33"><strong>'+(total?Math.round(correct/total*100):0)+'%</strong><p>'+esc(L('Úspěšnost posledních pokusů','Точность последних попыток','Успішність останніх спроб','Latest attempt accuracy'))+'</p></div><div class="card stat33"><strong>'+correct+'</strong><p>'+esc(L('Správné odpovědi','Верные ответы','Правильні відповіді','Correct answers'))+'</p></div></div><div class="card"><h2>'+esc(L('Posledních 7 dní','Последние 7 дней','Останні 7 днів','Last 7 days'))+'</h2><div class="activity40">'+counts.map((n,i)=>'<div aria-label="'+days[i]+': '+n+'"><div class="day-bar40" aria-hidden="true"><span style="height:'+Math.max(4,n/Math.max(1,...counts)*100)+'%"></span></div><strong>'+n+'</strong><small>'+esc(days[i].slice(8)+'.'+days[i].slice(5,7))+'</small></div>').join('')+'</div><p class="muted">'+esc(L('Graf vychází z posledních výsledků každé lekce, nikoli úplné historie všech pokusů. Nastavení plánu je místní pro toto zařízení.','График по последним результатам каждого урока, не полной истории. План хранится на устройстве.','Графік за останніми результатами кожного уроку, не повною історією. План зберігається на пристрої.','Chart uses the latest result per lesson, not full attempt history. Plan preferences stay on this device.'))+'</p></div>'+ (cloudMode&&me?.ageConfirmed?attemptStatus40():'')+'</section>'
}

const lex40=[
 ['být','быть','бути','to be','verb','jsem · jsi · je · jsme · jste · jsou','Jsem dnes doma.'],
 ['mít','иметь','мати','to have','verb','mám · máš · má · máme · máte · mají','Máme nový plán.'],
 ['jít','идти пешком','йти пішки','to go on foot','verb','jdu · jdeš · jde · jdeme · jdete · jdou','Jdu do školy.'],
 ['jet','ехать','їхати','to travel by vehicle','verb','jedu · jedeš · jede · jedeme · jedete · jedou','Jedu vlakem do Brna.'],
 ['chtít','хотеть','хотіти','to want','verb','chci · chceš · chce · chceme · chcete · chtějí','Chci se učit česky.'],
 ['moci','мочь','могти','can / be able to','verb','mohu/můžu · můžeš · může · můžeme · můžete · mohou/můžou','Můžete mi pomoct?'],
 ['muset','быть должным','мусити','must / have to','verb','musím · musíš · musí · musíme · musíte · musí','Musím odejít včas.'],
 ['umět','уметь','вміти','to know how to','verb','umím · umíš · umí · umíme · umíte · umějí/umí','Umím číst česky.'],
 ['vědět','знать (факт)','знати (факт)','to know a fact','verb','vím · víš · ví · víme · víte · vědí','Vím, kde je nádraží.'],
 ['znát','знать (быть знакомым)','знати (бути знайомим)','to be familiar with','verb','znám · znáš · zná · známe · znáte · znají','Znám tuto ulici.'],
 ['rozumět','понимать','розуміти','to understand','verb','rozumím · rozumíš · rozumí · rozumíme · rozumíte · rozumějí/rozumí; + 3. pád','Rozumím otázce.'],
 ['potřebovat','нуждаться','потребувати','to need','verb','potřebuji/potřebuju · potřebuješ · potřebuje · potřebujeme · potřebujete · potřebují/potřebujou','Potřebuji nový sešit.'],
 ['pracovat','работать','працювати','to work','verb','pracuji/pracuju · pracuješ · pracuje · pracujeme · pracujete · pracují/pracujou','Pracuji v kanceláři.'],
 ['učit se','учиться','вчитися','to learn','verb','učím se · učíš se · učí se · učíme se · učíte se · učí se','Učím se nové výrazy.'],
 ['dům','дом','будинок','house','noun','ten dům · domu · domu · dům · dome · domě · domem','Bydlím v domě.'],
 ['škola','школа','школа','school','noun','ta škola · školy · škole · školu · školo · škole · školou','Jdu do školy.'],
 ['město','город','місто','city','noun','to město · města · městu · město · město · městě · městem','Žiji ve městě.'],
 ['kniha','книга','книга','book','noun','ta kniha · knihy · knize · knihu · kniho · knize · knihou','Čtu zajímavou knihu.'],
 ['práce','работа','робота','work','noun','ta práce · práce · práci · práci · práce · práci · prací','Vrátím se z práce.'],
 ['nádraží','вокзал','вокзал','train station','noun','to nádraží · nádraží · nádraží · nádraží · nádraží · nádraží · nádražím','Sejdeme se na nádraží.'],
 ['člověk','человек','людина','person','noun','ten člověk · člověka · člověku/člověkovi · člověka · člověče · člověku/člověkovi · člověkem; mn. lidé','Potkal jsem člověka, kterého znám.'],
 ['žena','женщина','жінка','woman','noun','ta žena · ženy · ženě · ženu · ženo · ženě · ženou','Mluvím s tou ženou.'],
 ['dobrý','хороший','добрий','good','adjective','dobrý · dobrá · dobré; lepší · nejlepší','To je dobrá zpráva.'],
 ['malý','маленький','малий','small','adjective','malý · malá · malé; menší · nejmenší','Máme menší byt.'],
 ['velký','большой','великий','big','adjective','velký · velká · velké; větší · největší','Brno je velké město.'],
 ['důležitý','важный','важливий','important','adjective','důležitý · důležitá · důležité; důležitější · nejdůležitější','To je důležitá otázka.'],
 ['brzy','скоро / рано','скоро / рано','soon / early','other','brzy · dříve · nejdříve','Přijdu brzy.'],
 ['přestože','хотя','хоча','although','other','přestože + vedlejší věta','Přestože prší, jdeme ven.'],
 ['protože','потому что','бо / тому що','because','other','protože + vedlejší věta','Zůstanu doma, protože pracuji.'],
 ['pokud','если','якщо','if','other','pokud + vedlejší věta','Pokud budeš mít čas, zavolej.'],
 ['zejména','особенно','особливо','especially','other','zejména / především','Zajímá mě zejména čeština.'],
 ['nicméně','тем не менее','проте / однак','nevertheless','other','nicméně / přesto','Je to náročné, nicméně to zvládneme.'],
 ['vzhledem k','ввиду / с учётом','з огляду на','in view of / given','other','vzhledem k + 3. pád','Vzhledem k počasí zůstaneme doma.'],
 ['navzdory','несмотря на','попри','despite','other','navzdory + 3. pád','Navzdory problémům jsme pokračovali.'],
 ['údajně','якобы / по сообщениям','нібито / за повідомленнями','reportedly','other','údajně = informace není ověřená mluvčím','Vlak má údajně zpoždění.'],
 ['předpokládat','предполагать','припускати','to assume','verb','předpokládám · předpokládáš · předpokládá','Předpokládám, že dorazí včas.']
];
let dictType40='all',dictQuery40='';
const cat40=k=>({all:L('Vše','Все','Усі','All'),verb:L('Slovesa','Глаголы','Дієслова','Verbs'),noun:L('Podstatná jména','Существительные','Іменники','Nouns'),adjective:L('Přídavná jména','Прилагательные','Прикметники','Adjectives'),other:L('Další výrazy','Другие выражения','Інші вирази','Other expressions'),phrase:L('Fráze z lekcí','Фразы из уроков','Фрази з уроків','Lesson phrases')}[k]||k);
const strip40=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase();
function lexResults40(query=''){
 const terms=strip40(query).trim().split(/\s+/).filter(Boolean);
 const rows=lex40.filter(x=>(dictType40==='all'||dictType40===x[4])&&terms.every(q=>strip40(x.join(' ')).includes(q)));
 return rows.map(x=>'<article class="card lex40"><div><span class="label">'+esc(cat40(x[4]))+'</span><h3>'+esc(x[0])+'</h3>'+(lang==='cs'?'':'<p>'+esc(x[transIndex()])+'</p>')+'<p class="lex-example40">'+esc(x[6])+'</p></div><div><small>'+esc(x[4]==='noun'?L('Pády 1–7 (jednotné číslo)','Падежи 1–7 (ед. число)','Відмінки 1–7 (однина)','Cases 1–7 (singular)'):x[4]==='verb'?L('Časování / vazba','Спряжение / управление','Дієвідміна / керування','Conjugation / usage'):L('Tvary / použití','Формы / употребление','Форми / вживання','Forms / usage'))+'</small><p>'+esc(x[5])+'</p>'+speakButton(x[0],L('Slovo','Слово','Слово','Word'))+' '+speakButton(x[6],L('Věta','Фраза','Речення','Sentence'))+' '+saveBtn33(x[0])+'</div></article>').join('')
}
function dictionaryCombined40(query=''){
 const lex=dictType40==='phrase'?'':lexResults40(query);
 const phrases=['all','phrase'].includes(dictType40)?dictionaryResults(query):'';
 const bank=extra51?.words(query)||'';
 const samples=phrases===notice(t('empty'))?'':phrases;
 if(!bank&&!lex&&!samples)return notice(noMatch62());
 const forms=L('Tvary a použití','Формы и употребление','Форми та вживання','Forms and usage');
 const section=(name,body,open)=>body?'<details class="wordGroup62" '+(open?'open':'')+'><summary>'+esc(name)+'</summary>'+body+'</details>':'';
 const groups=section(forms,lex,!!query.trim()||!bank)+section(cat40('phrase'),samples,!bank&&!lex);
 return query.trim()?groups+bank:bank+groups
}
// Additional non-graded transfer exercise for every lesson, with the lesson's own real sentences.
function accountPage40(){
 const name=me?.username||L('Host','Гость','Гість','Guest'),p=planPrefs40();
 return '<div class="panel"><h1>'+esc(t('account'))+'</h1><div class="card account-hero40"><div class="avatar40" aria-hidden="true">'+(extra51?.face(name)||esc(name.slice(0,2).toLocaleUpperCase()))+'</div><div><h2>'+esc(name)+'</h2><p>'+esc(me?L('Studijní účet','Учебный аккаунт','Навчальний акаунт','Student account'):L('Režim hosta','Гостевой режим','Гостьовий режим','Guest mode'))+'</p></div></div>'+(me&&cloudMode&&me.ageConfirmed&&online?'<form class="card form" id="accountName40"><h2>'+esc(L('Uživatelské jméno','Имя пользователя','Ім’я користувача','Username'))+'</h2><label>'+esc(L('3–30 latinských písmen, číslic nebo podtržítek','3–30 латинских букв, цифр или подчёркиваний','3–30 латинських літер, цифр або підкреслень','3–30 Latin letters, digits or underscores'))+'<input name="username" required minlength="3" maxlength="30" pattern="[a-zA-Z0-9_]{3,30}" value="'+esc(me.username||'')+'"></label><button class="button" type="submit">'+esc(t('save'))+'</button><p id="status" role="status"></p></form>':!me?'<div class="card"><p>'+esc(L('Přihlas se, pokud chceš synchronizovat studijní pokrok a slovník.','Войди, чтобы синхронизировать прогресс и словарь.','Увійди, щоб синхронізувати прогрес і словник.','Sign in to sync progress and vocabulary.'))+'</p>'+btn(t('login'),'go:login')+'</div>':me&&!me.ageConfirmed?btn(L('Dokončit profil','Завершить профиль','Завершити профіль','Complete profile'),'go:profile'):'')+(extra51?.stats()||'')+(lab50?.personal()||'')+(lab50?.prefs()||'')+'<div class="card form"><h2>'+esc(L('Moje nastavení výuky','Мои настройки обучения','Мої налаштування навчання','My study preferences'))+'</h2><label>'+esc(L('Úroveň','Уровень','Рівень','Level'))+'<select id="planTrack40">'+tracks30.map(k=>'<option value="'+k+'" '+(p.track===k?'selected':'')+'>'+esc(levelName(k)+' · '+t(k))+'</option>').join('')+'</select></label><label>'+esc(L('Denní cíl','Цель на день','Денна мета','Daily goal'))+'<select id="planGoal40">'+[1,2,3].map(n=>'<option value="'+n+'" '+(p.goal===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label><p class="muted">'+esc(L('Nastavení je uložené v tomto prohlížeči. Profil není veřejný.','Настройки хранятся в этом браузере. Профиль не публичный.','Налаштування зберігаються в цьому браузері. Профіль не публічний.','Settings are stored in this browser. The profile is not public.'))+'</p>'+btn(t('profile'),'go:profile','outline')+'</div>'+ (me?'<div class="card">'+btn(t('logout'),'logout','outline')+'</div>':'')+'</div>'
}
function previewEditor40(){
 if(cloudMode&&(!online||!['admin','editor'].includes(me?.role)))return;
 const form=$('#editor'),out=$('#editorPreview40');if(!form||!out)return;
 const f=new FormData(form),l={...editing,...Object.fromEntries(f),...editorData(),published:f.get('published')==='on',publishAt:parsePrague(f.get('schedule'))};
 out.innerHTML='<section class="card admin-preview40"><span class="label">'+esc(L('NÁHLED · NEULOŽENO','ПРЕДПРОСМОТР · НЕ СОХРАНЕНО','ПЕРЕГЛЯД · НЕ ЗБЕРЕЖЕНО','PREVIEW · NOT SAVED'))+'</span><h2>'+esc(title(l)||l.title||'—')+'</h2><p>'+esc(field(l,'text')||'').replace(/\n/g,'<br>')+'</p>'+l.examples.map(x=>'<div class="example"><strong>'+esc(x[0])+'</strong>'+esc(x[transIndex()])+'</div>').join('')+'<p>'+esc(L('Otázky','Вопросы','Запитання','Questions'))+': '+l.questions.length+'</p>'+l.questions.slice(0,10).map(q=>'<details><summary>'+esc(q.prompt)+'</summary><p>'+esc(q.answers.join(' / '))+'</p><p>'+esc(field(q,'explanation'))+'</p></details>').join('')+'</section>';
 out.scrollIntoView?.({block:'nearest'});
}

function recall40(l){
 const rows=l.examples.slice(0,4);return '<section class="card recall40"><h2>'+esc(L('Přenos do praxe: zkus bez nápovědy','Практика без подсказки','Практика без підказки','Transfer practice: try without hints'))+'</h2><p>'+esc(L('Přelož význam do češtiny nebo doplň chybějící slovo. Potom rozbal vzor a porovnej svou větu. Různé přirozené formulace mohou být správné.','Переведи смысл на чешский или дополни слово. Открой образец и сравни. Возможны разные правильные формулировки.','Переклади зміст чеською або доповни слово. Відкрий зразок і порівняй. Можливі різні правильні формулювання.','Translate the meaning into Czech or fill the gap, then reveal the model. Other natural formulations may also be correct.'))+'</p>'+rows.map((x,i)=>{const words=x[0].split(/\s+/);const idx=Math.min(1,words.length-1);const clue=lang==='cs'?words.map((w,j)=>j===idx?'___':w).join(' '):(x[transIndex()]||x[0]);return '<details class="recall-row40"><summary><span>'+ (i+1)+'. '+esc(clue)+'</span></summary><p><strong>'+esc(x[0])+'</strong></p>'+speakButton(x[0])+'</details>'}).join('')+'<h3>'+esc(L('Rozbor správné odpovědi','Разбор правильного ответа','Розбір правильної відповіді','Worked answer analysis'))+'</h3>'+l.questions.slice(0,2).map(q=>'<details class="recall-row40"><summary>'+esc(lang==='en'?(q.promptEn||q.prompt):q.prompt)+'</summary><p><strong>'+esc(q.answers.join(' / '))+'</strong></p><p>'+esc(field(q,'explanation'))+'</p></details>').join('')+'</section>'
}

const voice40=()=>globalThis.speechSynthesis?.getVoices?.().find(v=>/^cs(?:-|$)/i.test(v.lang)&&v.localService===true);
const pronunciation40=()=>[
 ['a × á','rada × ráda',L('Délka samohlásky mění význam. Á vyslov déle, ne hlasitěji.','Долгота гласной меняет значение: á произноси дольше, не громче.','Довгота голосної змінює значення: á вимовляй довше, не голосніше.','Vowel length changes meaning. Hold á longer, not louder.')],
 ['i/y × í/ý','byt × být',L('Krátké a dlouhé i/y se liší délkou.','Краткие и долгие i/y различаются длительностью.','Короткі й довгі i/y відрізняються тривалістю.','Short and long i/y differ in length.')],
 ['ch','chléb, chodím',L('Ch je jeden zvuk, jako ukrajinské či ruské х.','Ch — один звук, как русское х.','Ch — один звук, як українське х.','Ch is one sound, like the ch in Scottish loch.')],
 ['ř','řeka, tři, dobře',L('Začni českým r; ř je odlišný třený zvuk. Uč se jej postupně, bez tlaku na dokonalost.','Начни с чешского r; ř — отдельный звук с трением. Тренируй постепенно.','Почни з чеського r; ř — окремий звук із тертям. Тренуй поступово.','Start with Czech r; ř is a distinct fricated sound. Practise gradually.')],
 ['ď / ť / ň','děkuji, tělo, něco',L('Před ě se d, t, n vyslovují měkce.','Перед ě d, t, n произносятся мягко.','Перед ě d, t, n вимовляються м’яко.','Before ě, d, t and n are palatalized.')],
 ['přízvuk','Pracuji. Do školy.',L('Přízvuk je zpravidla na první slabice přízvukového celku; krátká předložka často tvoří celek s následujícím slovem.','Ударение обычно на первом слоге группы; короткий предлог часто входит в эту группу.','Наголос зазвичай на першому складі групи; короткий прийменник часто входить у цю групу.','Stress is normally on the first syllable of the stress group; a short preposition often forms a group with the following word.')]
];
function pronunciationPage40(){
 const ready=!!clip41(demo41);
 const heading='<h1>'+esc(t('pronunciation'))+'</h1>';
 const panel=ready?voicePanel41():'<p class="notice" role="status">'+esc(L('České nahrávky se načítají. Pokud se nezobrazí, obnov stránku s připojením k internetu.','Загружаем записи. Если они не появятся, обнови страницу при подключении к сети.','Завантажуємо записи. Якщо вони не з’являться, онови сторінку з підключенням до мережі.','Loading Czech audio. If it does not appear, refresh when online.'))+'</p>';
 const sounds=listen32?'':'<h2>'+esc(L('Výslovnost českých hlásek','Чешские звуки','Чеські звуки','Czech sounds'))+'</h2><div class="grid2">'+pronunciation40().map(([name,example,desc])=>'<article class="card sound-card41"><h3 lang="cs">'+esc(name)+'</h3><p lang="cs"><strong>'+esc(example)+'</strong></p><p>'+esc(desc)+'</p>'+speakButton(example)+'</article>').join('')+'</div>';
 return '<div class="listen41">'+heading+panel+(ready?listeningPage32():'')+(ready&&!listen32?lab50?.dictMenu()||'':'')+sounds+credits41()+'</div>';
}
// Async index must never hold up the app shell or steal focus from a form.
if(!globalThis.CzechlyClips)$('#cs-clips')?.addEventListener?.('load',()=>{
 if(!lab50?.active()&&['pronunciation','dictionary','saved','conversation','ai','lesson'].includes(screen)&&!document.activeElement?.matches('input,textarea,select'))render()
});
if(typeof navigator!=='undefined'&&'serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

// Paint the interface before network requests. Large content and connectivity
// checks must never leave the app on its initial loading screen.
const fetchPublic40=async(name)=>{
 const ctl=typeof AbortController==='function'?new AbortController():null;
 const timer=ctl?setTimeout(()=>ctl.abort(),15000):null;
 try{const r=await fetch('./'+name,ctl?{signal:ctl.signal}:undefined);if(!r.ok)throw Error('Content unavailable');return await r.json()}
 finally{if(timer!==null)clearTimeout(timer)}
};
function paintStartup40(){
 if(screen==='books'&&document.querySelector('.edu-preview[open]'))return;
 if(lab50?.changedOwner?.()&&screen==='conversation'){render();return}
 if(lab50?.active()||['lesson','worksheet','game'].includes(screen)||playing41||document.activeElement?.matches('input,textarea,select'))return;
 render()
}
async function connect40(){
 if(location.protocol==='file:'||globalThis.CZECHLY_PREVIEW_DATA)return;
 try{
  const h=await api('health');online=h.ok===true;aiEnabled=h.aiEnabled===true;
  if(online){try{me=await api('me')}catch{me=null}await Promise.all([refresh(),loadSite71()])}
 }catch{online=false;me=null;materials=[];await refresh()}
 if(screen==='admin'&&cloudMode&&online&&['admin','editor'].includes(me?.role)){await go('admin');return}
 // OAuth may have updated the hash during the background connection.
 const route=location.hash.slice(1);
 if(['login','profile'].includes(route)&&route!==screen){await go(route);return}
 paintStartup40()
}
const sync51=globalThis.practice51?.(),extra51=globalThis.createExtra51?.();
const lab50=globalThis.createStudio50?.();
const six=globalThis.createCzechly60?.();
// Czechly 7.0 — study books, dictations and editorial workflow.
const books70=[
 ['A1','beginner','Být a základní věta','Глагол být и простое предложение','Дієслово být та просте речення','The verb být and simple sentences',
 ['V češtině je sloveso ve větě důležité. Často vynecháváme osobní zájmeno, protože tvar slovesa označuje osobu. Jsem = já, jsi = ty, je = on/ona/ono, jsme = my, jste = vy, jsou = oni. Zápor tvoříme předponou ne-: nejsem, nejsi, není, nejsme, nejste, nejsou. Pozor na nepravidelné není.','В чешском глагол в предложении важен. Местоимение часто опускается: форма глагола показывает лицо. Jsem — я, jsi — ты, je — он/она/оно, jsme — мы, jste — вы, jsou — они. Отрицание: nejsem, nejsi, není, nejsme, nejste, nejsou. Обратите внимание на форму není.','У чеській дієслово важливе. Займенник часто пропускаємо, бо форма дієслова вказує на особу. Jsem — я, jsi — ти, je — він/вона/воно, jsme — ми, jste — ви, jsou — вони. Заперечення: nejsem, nejsi, není, nejsme, nejste, nejsou. Зверніть увагу на форму není.','Czech sentences normally need a verb. The subject pronoun can often be omitted because the verb shows who is speaking: jsem = I am, jsi = you are, je = he/she/it is, jsme = we are, jste = you are, jsou = they are. Negatives: nejsem, nejsi, není, nejsme, nejste, nejsou. Notice irregular není.'],
 [['Jsem doma.','Я дома.','Я вдома.','I am at home.'],['Jsme studenti.','Мы студенты.','Ми студенти.','We are students.'],['Ona není doma.','Она не дома.','Вона не вдома.','She is not home.']],['Já ___ doma. / My ___ tady. / Ona ___ doma (–).','jsem / jsme / není']],
 ['A2','beginner','Minulý čas','Прошедшее время','Минулий час','Past tense',
 ['Minulý čas má příčestí na -l a v 1. a 2. osobě pomocné být. Příčestí se mění podle rodu a čísla: pracoval, pracovala, pracovali. Ve 3. osobě další pomocné sloveso nepíšeme. Krátká slova jsem, jsi, jsme, jste obvykle stojí za prvním větným členem: Včera jsem pracoval.','Прошедшее время состоит из формы на -l и вспомогательного být в 1-м и 2-м лице. Форма меняется по роду и числу: pracoval, pracovala, pracovali. В 3-м лице вспомогательный глагол отсутствует. Краткие формы jsem, jsi, jsme, jste обычно стоят после первого члена предложения.','Минулий час має форму на -l і допоміжне být у 1-й та 2-й особі. Форма залежить від роду й числа: pracoval, pracovala, pracovali. У 3-й особі допоміжного дієслова немає. Короткі форми jsem, jsi, jsme, jste зазвичай стоять після першого члена речення.','Use the -l participle and auxiliary být for first and second person. The participle agrees with gender and number. Third person uses no auxiliary. Short forms like jsem usually follow the first sentence constituent, as in Včera jsem pracoval.'],
 [['Včera jsem pracovala.','Вчера я работала.','Учора я працювала.','I worked yesterday (female speaker).'],['Petr pracoval doma.','Петр работал дома.','Петр працював удома.','Petr worked at home.'],['Co jste dělali?','Что вы делали?','Що ви робили?','What did you do?']],['Včera / já (žena) / pracovat. → ___','Včera jsem pracovala.']],
 ['B1','advanced','Pád po slovese','Падеж после глагола','Відмінок після дієслова','Case governed by verbs',
 ['Pád nevolíme pouze podle překladu. Uč se sloveso spolu s otázkou a vazbou: hledat koho/co (4. pád), pomáhat komu (3. pád), rozumět komu/čemu (3. pád). U ženského vzoru žena je např. 4. pád ženu, 3. pád ženě.','Падеж выбирают не только по переводу. Учите глагол вместе с вопросом: hledat koho/co (винительный), pomáhat komu (дательный), rozumět komu/čemu (дательный). У žena: ženu (винительный), ženě (дательный).','Відмінок обираємо не лише за перекладом. Вчіть дієслово з питанням: hledat koho/co (знахідний), pomáhat komu (давальний), rozumět komu/čemu (давальний). У žena: ženu (знахідний), ženě (давальний).','Learn a verb together with its required case: hledat takes the accusative, pomáhat and rozumět take the dative. Feminine žena becomes ženu in accusative and ženě in dative. Do not rely on a word-for-word translation.'],
 [['Hledám sestru.','Я ищу сестру.','Я шукаю сестру.','I am looking for my sister.'],['Pomáhám sestře.','Я помогаю сестре.','Я допомагаю сестрі.','I help my sister.'],['Rozumím otázce.','Я понимаю вопрос.','Я розумію запитання.','I understand the question.']],['Pomáhám ___ (kamarádka). Hledám ___ (kamarádka).','kamarádce / kamarádku']],
 ['B2','profi','Podmínka a následek','Условие и следствие','Умова й наслідок','Condition and consequence',
 ['Když vyjadřuje skutečnou nebo očekávanou podmínku: Když budu mít čas, přijdu. Kdyby vyjadřuje hypotetickou podmínku; použijeme podmiňovací způsob: Kdybych měl čas, přišel bych. Tvary bych, bys, by, bychom, byste, by spojujeme s příčestím. Vedlejší větu oddělujeme čárkou.','Když выражает реальное или ожидаемое условие. Kdyby — гипотетическое: Kdybych měl čas, přišel bych. Формы bych, bys, by, bychom, byste, by сочетаются с причастием. Придаточное отделяем запятой.','Když виражає реальну чи очікувану умову. Kdyby — гіпотетичну: Kdybych měl čas, přišel bych. Форми bych, bys, by, bychom, byste, by поєднуємо з дієприкметниковою формою. Підрядне речення відокремлюємо комою.','Když expresses a real or expected condition; kdyby introduces a hypothetical one. Use the conditional particle bych, bys, by, bychom, byste, by with the -l participle. Separate subordinate clauses with a comma.'],
 [['Když budu mít čas, přijdu.','Если будет время, приду.','Якщо матиму час, прийду.','If I have time, I will come.'],['Kdybych měl čas, přišel bych.','Если бы было время, я бы пришёл.','Якби я мав час, то прийшов би.','If I had time, I would come.'],['Kdybyste mohli, pomohli byste nám?','Если бы могли, помогли бы нам?','Якби могли, допомогли б нам?','If you could, would you help us?']],['Převeď do hypotetické podmínky: Když budu mít peníze, koupím knihu.','Kdybych měl/měla peníze, koupil/koupila bych knihu.']],
 ['C1','profi','Argumentace a protiklad','Аргументация и контраст','Аргументація та протиставлення','Argument and contrast',
 ['V argumentaci nejprve formuluj tvrzení, potom důkaz a nakonec omezení. Ačkoli a přestože uvádějí přípustkovou větu; přesto spojuje samostatná tvrzení. Výraz naopak vyjadřuje obrácený vztah, zatímco porovnává. Pozor na dvojí zápor a na nepodložené závěry.','В аргументации сначала сформулируйте тезис, затем доказательство и ограничение. Ačkoli и přestože вводят уступительное придаточное; přesto связывает самостоятельные утверждения. Naopak — обратное отношение, zatímco — сопоставление.','В аргументації спочатку формулюємо тезу, потім доказ та обмеження. Ačkoli і přestože вводять допустове речення; přesto поєднує окремі твердження. Naopak означає зворотний зв’язок, zatímco — порівняння.','State a claim, evidence and a limitation. Ačkoli and přestože introduce concessive clauses; přesto connects independent statements. Naopak reverses the relationship, while zatímco contrasts two facts. Avoid unsupported conclusions.'],
 [['Ačkoli pršelo, výlet se konal.','Хотя шёл дождь, поездка состоялась.','Хоча йшов дощ, поїздка відбулася.','Although it rained, the trip took place.'],['Pršelo. Přesto jsme vyrazili.','Шёл дождь. Тем не менее мы отправились.','Йшов дощ. Попри це ми вирушили.','It rained. Nevertheless, we set out.'],['První návrh je levný, zatímco druhý je rychlejší.','Первое предложение дешёвое, тогда как второе быстрее.','Перша пропозиція дешева, тоді як друга швидша.','The first proposal is cheap, while the second is faster.']],['Spoj věty pomocí „ačkoli“: Úkol je obtížný. Dokončíme ho.','Ačkoli je úkol obtížný, dokončíme ho.']],
 ['C2','profi','Přesnost a odstín významu','Точность и оттенки смысла','Точність і відтінки значення','Precision and nuance',
 ['Volba slovesa ovlivňuje míru jistoty. „Prokázat“ vyžaduje silný důkaz; „naznačovat“ popisuje slabší oporu; „nevylučovat“ znamená pouze připouštět možnost. Při formálním přeformulování zachovej původní míru jistoty. Rozlišuj tvrzení autora od vlastního závěru.','Выбор глагола определяет степень уверенности. Prokázat требует сильного доказательства; naznačovat обозначает более слабую опору; nevylučovat лишь допускает возможность. При переформулировке сохраняйте степень уверенности и различайте мнение автора и свой вывод.','Вибір дієслова визначає ступінь упевненості. Prokázat потребує сильного доказу; naznačovat означає слабшу підставу; nevylučovat лише допускає можливість. Під час перефразування зберігайте ступінь упевненості та відрізняйте думку автора від власного висновку.','Verb choice changes certainty. Prokázat implies strong evidence; naznačovat indicates weaker evidence; nevylučovat merely leaves a possibility open. Preserve the degree of certainty when paraphrasing and distinguish the author’s claim from your own conclusion.'],
 [['Údaje naznačují zlepšení.','Данные указывают на возможное улучшение.','Дані вказують на можливе покращення.','The data suggest an improvement.'],['Výsledek nevylučuje chybu.','Результат не исключает ошибку.','Результат не виключає помилки.','The result does not rule out an error.'],['Podle autora je změna dlouhodobá.','По мнению автора, изменение долгосрочное.','На думку автора, зміна довгострокова.','According to the author, the change is long-term.']],['Je „Údaje naznačují změnu“ totéž co „Údaje prokazují změnu“?','Ne. „Prokazují“ vyjadřuje silnější důkaz.']]
];
let bookPick70=0,dictTrack70='beginner',dictIndex70=0,dictAnswer70=null,dictScore70=0;
const dict70={
 beginner:['Dnes pracuji doma.','Jsem doma.','Mám hlad.','Včera jsem pracovala.','Zítra budu pracovat.','Chtěla bych jednu housku.'],
 advanced:['Dnes se učím česky.','Mohl byste mi pomoci?','Pomáhám sestře.','Zůstanu doma, protože prší.','Kniha, kterou čtu, je zajímavá.','Kdybych měl čas, přišel bych.'],
 profi:['Rádi bychom Vás požádali o informace.','Ačkoli pršelo, výlet se konal.','Na jedné straně je řešení levné, na druhé straně pomalé.','Výsledek je pravděpodobně správný, ale ověříme ho.','Po vyhodnocení údajů rozhodneme.','Podle autora je změna dlouhodobá.']
};
function labels70(k){return ({releases:L('Nové verze','Новые версии','Нові версії','Releases'),books:'Czechly EDU',dictation:L('Diktáty','Диктанты','Диктанти','Dictation'),notifications:L('Novinky','Уведомления','Сповіщення','Updates'),feedback:L('Zpětná vazba','Обратная связь','Зворотний зв’язок','Feedback')}[k])}
const langIndex70=()=>({cs:0,ru:1,uk:2,en:3}[lang]);
const pick70=a=>a[langIndex70()];
const text70=(cs,ru,uk,en)=>esc(L(cs,ru,uk,en));
function book70Page(){
 const b=books70[bookPick70],i=langIndex70();
 return '<section id="eduMount74"></section><details class="edu-legacy"><summary>'+text70('Krátké kapitoly A1–C2','Краткие главы A1–C2','Короткі розділи A1–C2','Short chapters A1–C2')+'</summary><section class="bookHero70"><div><p class="eyebrow70">A1–C2 · Czechly</p><h1>'+esc(t('books'))+'</h1><p>'+text70('Šest kapitol: pravidlo, příklady, vlastní věta.','Шесть глав: правило, примеры, собственная фраза.','Шість розділів: правило, приклади, власне речення.','Six chapters: rule, examples, and your own sentence.')+'</p></div><img src="./book70.webp" alt=""></section><div class="picker70">'+books70.map((x,j)=>'<button data-act="u70book:'+j+'" class="pill70" aria-pressed="'+(j===bookPick70)+'">'+esc(x[0])+' · '+esc(x[2+i])+'</button>').join('')+'</div><article class="card bookArticle70"><span class="level70">'+b[0]+'</span><h2>'+esc(b[2+i])+'</h2><p class="bookExplain70">'+esc(b[6][i])+'</p><h3>'+esc(t('examples'))+'</h3>'+b[7].map(x=>'<div class="quote70"><strong>'+esc(x[0])+'</strong>'+(i?'<p>'+esc(x[i])+'</p>':'')+speakButton(x[0])+'</div>').join('')+'<h3>'+esc(t('quiz'))+'</h3><div class="quote70"><p>'+esc(b[8][0])+'</p><details><summary>'+text70('Ukázat řešení','Показать ответ','Показати відповідь','Show answer')+'</summary><p>'+esc(b[8][1])+'</p></details></div><div class="picker70">'+btn(t(b[1]),'go:'+b[1])+btn(L('Tisk','Печать','Друк','Print'),'print','outline')+'</div></article></details>'
}
const norm70=s=>String(s).normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('cs');
function dictation70Page(){
 const list=dict70[dictTrack70],sentence=list[dictIndex70],done=!sentence;
 return '<h1>'+esc(t('dictation'))+'</h1><p class="muted">'+text70('Poslechni a napiš větu včetně háčků, čárek a interpunkce.','Прослушай и напиши фразу с диакритикой и пунктуацией.','Прослухай і напиши речення з діакритикою та пунктуацією.','Listen and type the sentence, including accents and punctuation.')+'</p><div class="picker70">'+Object.keys(dict70).map(k=>btn(t(k),'u70dict:'+k,k===dictTrack70?'':'outline')).join('')+'</div><section class="card"><p class="eyebrow70">'+esc(t(dictTrack70))+' · '+Math.min(dictIndex70+1,list.length)+' / '+list.length+'</p>'+(done?'<h2>'+dictScore70+' / '+list.length+'</h2>'+btn(t('again'),'u70dict:'+dictTrack70):'<h2>'+text70('Poslechni a napiš','Слушай и пиши','Слухай і пиши','Listen and type')+'</h2>'+ (speakButton(sentence)||notice(L('Zvuk se načítá. Otevři diktát znovu, pokud není dostupný.','Звук загружается. Открой диктант ещё раз.','Звук завантажується. Відкрий диктант знову.','Audio is loading. Reopen the exercise if needed.')))+'<form id="dictForm70"><label class="sr-only">'+text70('Tvoje věta','Твоя фраза','Твоє речення','Your sentence')+'</label><textarea name="answer" required rows="3" maxlength="250" autocorrect="off" spellcheck="false" aria-label="'+text70('Tvoje věta','Твоя фраза','Твоє речення','Your sentence')+'" '+(dictAnswer70!==null?'disabled':'')+'>'+esc(dictAnswer70??'')+'</textarea>'+(dictAnswer70===null?'<button type="submit" class="button">'+esc(t('check'))+'</button>':'<div class="quote70"><strong>'+esc(norm70(dictAnswer70)===norm70(sentence)?t('correct'):t('incorrect'))+'</strong><p>'+esc(sentence)+'</p></div>'+btn(t('next'),'u70dictNext'))+'</form>')+'</section>'
}
let data70={},scope70='',gameEdit70=null,gamePlay70=null;
const scopeKey70=()=>[online,me?.id||'guest',me?.role||'guest'].join('/');
function syncScope70(){const key=scopeKey70();if(key!==scope70){scope70=key;data70={};gameEdit70=null;gamePlay70=null}}
const endpoints70={games:'games70',editor:'admin/games70',feedback:'feedback70',inbox:'admin/feedback70',stats:'admin/stats70'};
const canCloud70=()=>cloudMode&&online;
function loadButton70(k){return btn(L('Načíst / obnovit','Загрузить / обновить','Завантажити / оновити','Load / refresh'),'u70load:'+k,'outline')}
async function load70(k){
 if(!Object.hasOwn(endpoints70,k)||!canCloud70())return;
 syncScope70();const key=scope70,route=screen;
 try{const result=await api(endpoints70[k]);if(scopeKey70()===key){data70[k]=result;if(screen===route)render()}}catch{if(scopeKey70()===key){data70[k]=null;if(screen===route)render()}}
}
const status70=s=>({new:L('Nové','Новое','Нове','New'),reviewing:L('Řeší se','В работе','В роботі','In review'),resolved:L('Vyřešeno','Решено','Вирішено','Resolved')}[s]||s);
const cats70=()=>({lesson:t('lessons'),translation:L('Překlad','Перевод','Переклад','Translation'),audio:t('pronunciation'),technical:L('Technický problém','Техническая проблема','Технічна проблема','Technical problem'),idea:L('Nápad','Идея','Ідея','Suggestion')});
function state70(k){return data70[k]===null?notice(t('server')):data70[k]===undefined?notice(L('Načti aktuální data.','Загрузи актуальные данные.','Завантаж актуальні дані.','Load current data.')):''}
function feedback70Page(){
 syncScope70();let h='<h1>'+esc(t('feedback'))+'</h1><p>'+text70('Pomoz zlepšit Czechly. Nepiš osobní údaje ani kontakty. Zprávy vidí pouze ty a administrátor.','Помоги улучшить Czechly. Не указывай личные данные и контакты. Сообщения видны только тебе и администратору.','Допоможи покращити Czechly. Не вказуй особисті дані та контакти. Повідомлення бачиш лише ти й адміністратор.','Help improve Czechly. Do not include personal data or contact details. Only you and the administrator can see your messages.')+'</p>';
 if(!canCloud70()||!me?.ageConfirmed)return h+notice(L('Přihlas se a dokonči profil.','Войди и заполни профиль.','Увійди й заповни профіль.','Sign in and complete your profile.'))+btn(t('account'),'go:account');
 const rows=data70.feedback;h+=loadButton70('feedback')+state70('feedback');if(!Array.isArray(rows))return h;
 const slot=[1,2,3].find(n=>!rows.some(x=>x.slot===n));
 return h+'<div class="card"><h2>'+esc(L('Moje hlášení','Мои сообщения','Мої повідомлення','My reports'))+' · '+rows.length+'/3</h2>'+ rows.map(x=>'<div class="item"><div><strong>'+esc(cats70()[x.category])+' · '+esc(status70(x.status))+'</strong><p>'+esc(x.message)+'</p></div>'+btn(L('Smazat','Удалить','Видалити','Delete'),'u70del:'+x.slot,'outline small')+'</div>').join('')+'</div>'+(slot?'<form class="card" id="feedbackForm70"><h2>'+text70('Nové hlášení','Новое сообщение','Нове повідомлення','New report')+'</h2><label>'+text70('Kategorie','Категория','Категорія','Category')+'<select name="category">'+Object.entries(cats70()).map(([k,v])=>'<option value="'+k+'">'+esc(v)+'</option>').join('')+'</select></label><label>'+esc(t('lessons'))+'<select name="lesson_id"><option value="">—</option>'+lessons.filter(l=>due(l)).map(l=>'<option value="'+esc(l.id)+'">'+esc(title(l))+'</option>').join('')+'</select></label><label>'+text70('Zpráva (5–500 znaků)','Сообщение (5–500 символов)','Повідомлення (5–500 символів)','Message (5–500 characters)')+'<textarea name="message" minlength="5" maxlength="500" required rows="4"></textarea></label><button class="button" type="submit">'+text70('Odeslat','Отправить','Надіслати','Send')+'</button><p role="status" id="formStatus70"></p></form>':notice(L('Máš tři hlášení. Jedno můžeš smazat.','У тебя три сообщения. Можно удалить одно.','Маєш три повідомлення. Одне можна видалити.','You have three reports. You can delete one.')))
}
function notifications70Page(){
 syncScope70();const now=Date.now(),recent=lessons.filter(l=>l.publishAt&&due(l)&&Date.parse(l.publishAt)>now-7*86400000).sort((a,b)=>Date.parse(b.publishAt)-Date.parse(a.publishAt));
 return '<h1>'+esc(t('notifications'))+'</h1>'+(site71['banner_'+lang]?textPanel73(L('Oznámení','Объявление','Оголошення','Announcement'),site71['banner_'+lang]):'')+'<section class="card infoText73"><h2>'+esc(t('releases'))+'</h2>'+infolink73('releases',L('Přehled aktualizací','История обновлений','Історія оновлень','Update history'))+'</section><section class="card"><h2>'+text70('Nové lekce · 7 dní','Новые уроки · 7 дней','Нові уроки · 7 днів','New lessons · 7 days')+'</h2>'+ (recent.length?recent.map(l=>'<div class="item"><div><strong>'+esc(title(l))+'</strong><p>'+esc(t(l.track))+'</p></div>'+btn(t('continue'),'lesson:'+l.id,'outline small')+'</div>').join(''):notice(L('Žádné nové lekce za posledních 7 dní.','Нет новых уроков за 7 дней.','Немає нових уроків за 7 днів.','No new lessons in the past 7 days.')))+'</section><section class="card"><h2>'+esc(t('feedback'))+'</h2>'+btn(t('feedback'),'go:feedback')+(me?.ageConfirmed&&canCloud70()?loadButton70('feedback')+state70('feedback')+(data70.feedback||[]).map(x=>'<p>'+esc(cats70()[x.category])+' · '+esc(status70(x.status))+'</p>').join(''):'')+'</section>'
}
function validGame70(g){return g&&Number.isInteger(g.slot)&&g.slot>=1&&g.slot<=12&&typeof g.title==='string'&&['beginner','advanced','profi'].includes(g.track)&&Array.isArray(g.items)&&g.items.length>=2&&g.items.length<=10&&g.items.every(x=>x&&typeof x.prompt==='string'&&Array.isArray(x.options)&&x.options.length===3&&x.options.every(a=>typeof a==='string')&&Number.isInteger(x.correct)&&x.correct>=0&&x.correct<3&&typeof x.explanation==='string')}
function customGames70(){
 syncScope70();let h='<section class="card"><h2>'+text70('Hry od lektorů','Игры от преподавателей','Ігри від викладачів','Teacher-created games')+'</h2>';
 if(!canCloud70())return h+notice(L('Online hry jsou dostupné po připojení.','Игры доступны онлайн.','Ігри доступні онлайн.','These games are available online.'))+'</section>';
 if(gamePlay70){const p=gamePlay70,q=p.game.items[p.index];return h+'<p>'+esc(p.game.title)+' · '+Math.min(p.index+1,p.game.items.length)+'/'+p.game.items.length+'</p>'+(q?'<h3>'+esc(q.prompt)+'</h3><div class="picker70">'+q.options.map((a,i)=>'<button class="button outline" data-act="u70gameAnswer:'+i+'" '+(p.answer!==null?'disabled':'')+'>'+esc(a)+'</button>').join('')+'</div>'+(p.answer!==null?'<div class="quote70"><strong>'+esc(p.answer===q.correct?t('correct'):t('incorrect'))+'</strong><p>'+esc(q.options[q.correct])+' · '+esc(q.explanation)+'</p></div>'+btn(t('next'),'u70gameNext'):''): '<h3>'+p.score+' / '+p.game.items.length+'</h3>')+btn(t('back'),'u70gameExit','outline')+'</section>'}
 return h+loadButton70('games')+state70('games')+(data70.games||[]).filter(validGame70).map(g=>'<div class="item"><div><strong>'+esc(g.title)+'</strong><p>'+esc(t(g.track))+' · '+g.items.length+'</p></div>'+btn(t('start'),'u70game:'+g.slot,'outline small')+'</div>').join('')+'</section>'
}
function gameEditor70(){
 syncScope70();const rows=data70.editor;if(!canCloud70())return notice(L('Editor je dostupný po přihlášení do administrace.','Редактор доступен после входа администратора.','Редактор доступний після входу адміністратора.','The editor requires online staff sign-in.'));
 let h='<h2>'+text70('Editor výukových her','Редактор учебных игр','Редактор навчальних ігор','Learning game editor')+'</h2>'+loadButton70('editor')+state70('editor');if(!Array.isArray(rows))return h;
 h+='<div class="card">'+rows.filter(validGame70).map(g=>'<div class="item"><div><strong>'+esc(g.title)+'</strong><p>'+esc(t(g.track))+' · '+(g.published?'✓':'○')+'</p></div>'+btn(L('Upravit','Изменить','Редагувати','Edit'),'u70edit:'+g.slot,'outline small')+btn(L('Smazat','Удалить','Видалити','Delete'),'u70erase:'+g.slot,'outline small')+'</div>').join('')+'</div>';
 const free=Array.from({length:12},(_,i)=>i+1).find(n=>!rows.some(g=>g.slot===n));
 const g=gameEdit70||{slot:free,title:'',track:'beginner',published:false,items:[]};if(!g.slot)return h+notice('12/12');
 return h+'<form class="card" id="gameForm70"><h3>'+text70('Nová hra nebo úprava','Новая игра или правка','Нова гра або редагування','Create or edit a game')+' · '+g.slot+'/12</h3><label>'+text70('Název','Название','Назва','Title')+'<input name="title" required maxlength="100" value="'+esc(g.title)+'"></label><label>'+text70('Úroveň','Уровень','Рівень','Level')+'<select name="track">'+Object.keys(dict70).map(k=>'<option value="'+k+'" '+(g.track===k?'selected':'')+'>'+esc(t(k))+'</option>').join('')+'</select></label><label>'+text70('2–10 řádků. Otázka | odpověď A | B | C | správná 1–3 | vysvětlení','2–10 строк. Вопрос | A | B | C | верная 1–3 | пояснение','2–10 рядків. Питання | A | B | C | правильна 1–3 | пояснення','2–10 lines. Question | answer A | B | C | correct 1–3 | explanation')+'<textarea name="items" rows="8" required maxlength="9500" placeholder="Já ___ doma. | jsem | jsi | je | 1 | Já → jsem">'+esc(g.items.map(x=>[x.prompt,...x.options,x.correct+1,x.explanation].join(' | ')).join('\n'))+'</textarea></label><label class="picker70"><input type="checkbox" name="published" '+(g.published?'checked':'')+'> '+text70('Publikovat','Опубликовать','Опублікувати','Publish')+'</label><button class="button" type="submit">'+text70('Uložit','Сохранить','Зберегти','Save')+'</button>'+btn(t('new'),'u70edit:0','outline')+'<p id="formStatus70" role="status"></p></form>'
}
function parseGame70(value){
 const lines=value.trim().split(/\r?\n/).filter(x=>x.trim());
 if(lines.length<2||lines.length>10)throw Error('2–10');
 return lines.map(line=>{const parts=line.split('|').map(x=>x.trim());const [prompt,a,b,c,n,explanation]=parts;if(parts.length!==6||!prompt||prompt.length>250||[a,b,c].some(x=>!x||x.length>150)||new Set([a,b,c]).size!==3||!['1','2','3'].includes(n)||explanation.length>350)throw Error('Invalid format');return {prompt,options:[a,b,c],correct:Number(n)-1,explanation}})
}
function inbox70Page(){syncScope70();return '<h2>'+esc(t('feedback'))+'</h2>'+loadButton70('inbox')+state70('inbox')+(data70.inbox||[]).map(x=>'<section class="card"><strong>'+esc(cats70()[x.category])+' · '+esc(status70(x.status))+'</strong><p>'+esc(x.message)+'</p><p class="muted">'+esc(x.lesson_id||'')+'</p><div class="picker70">'+['new','reviewing','resolved'].map(s=>btn(status70(s),'u70status:'+x.user_id+','+x.slot+','+s,'outline small')).join('')+btn(L('Smazat','Удалить','Видалити','Delete'),'u70inboxdel:'+x.user_id+','+x.slot,'outline small')+'</div></section>').join('')}
function stats70Page(){syncScope70();const s=data70.stats||{},heading=L('Výsledky podle lekcí','Итоги по урокам','Результати за уроками','Results by lesson');return '<h2>'+esc(heading)+'</h2>'+loadButton70('stats')+state70('stats')+'<div class="metrics70">'+(s.tracks||[]).map(x=>'<div class="card"><p>'+esc(t(x.track))+'</p><h2>'+esc(x.score??'—')+'%</h2><p>'+esc(x.results)+' '+text70('výsledků','результатов','результатів','results')+' · '+esc(x.students)+' '+text70('studentů','учеников','учнів','students')+'</p></div>').join('')+'</div><div class="card">'+(s.lessons||[]).map(x=>'<div class="item"><div><strong>'+esc(x.title)+'</strong><p>'+esc(x.results)+' '+text70('výsledků','результатов','результатів','results')+'</p></div><strong>'+esc(x.score??'—')+'%</strong></div>').join('')+'</div>'}
async function ops70(op,id){
 syncScope70();
 if(op==='u70book'){const i=Number(id);if(books70[i])bookPick70=i}
 else if(op==='u70dict'){if(!Object.hasOwn(dict70,id))return;dictTrack70=id;dictIndex70=0;dictScore70=0;dictAnswer70=null}
 else if(op==='u70dictNext'){if(dictAnswer70!==null){dictIndex70++;dictAnswer70=null}}
 else if(op==='u70load')return load70(id);
 else if(op==='u70game'){const game=(data70.games||[]).find(x=>x.slot===Number(id)&&validGame70(x));if(game)gamePlay70={game,index:0,score:0,answer:null}}
 else if(op==='u70gameExit')gamePlay70=null;
 else if(op==='u70gameAnswer'){const p=gamePlay70,n=Number(id),q=p?.game.items[p.index];if(q&&p.answer===null&&[0,1,2].includes(n)){p.answer=n;if(n===q.correct)p.score++}}
 else if(op==='u70gameNext'){if(gamePlay70?.answer!==null&&gamePlay70){gamePlay70.index++;gamePlay70.answer=null}}
 else if(op==='u70edit')gameEdit70=(data70.editor||[]).find(x=>x.slot===Number(id))||null;
 else if(op==='u70erase'||op==='u70del'||op==='u70inboxdel'){
  if(!confirm(L('Opravdu smazat?','Удалить?','Видалити?','Delete permanently?')))return;
  const [user_id,slot]=op==='u70inboxdel'?id.split(','):[null,id];const k=op==='u70erase'?'editor':op==='u70del'?'feedback':'inbox';await api(endpoints70[k],'DELETE',{slot:Number(slot),user_id});if(k==='editor')gameEdit70=null;return load70(k)
 }else if(op==='u70status'){const [user_id,slot,status]=id.split(',');await api(endpoints70.inbox,'PATCH',{user_id,slot:Number(slot),status});return load70('inbox')}
 render()
}
root.addEventListener('submit',async e=>{
 const form=e.target;if(!['dictForm70','feedbackForm70','gameForm70'].includes(form.id))return;if(form.id==='dictForm70'&&dictAnswer70===null&&!takeGuest71()){e.preventDefault();e.stopImmediatePropagation();return}
 e.preventDefault();e.stopImmediatePropagation();const fd=new FormData(form),button=form.querySelector('button[type="submit"]');if(button)button.disabled=true;
 try{
  if(form.id==='dictForm70'&&dictAnswer70===null){dictAnswer70=String(fd.get('answer'));if(norm70(dictAnswer70)===norm70(dict70[dictTrack70][dictIndex70]))dictScore70++;return render()}
  syncScope70();
  if(form.id==='feedbackForm70'){const slot=[1,2,3].find(n=>!data70.feedback?.some(x=>x.slot===n));if(!slot)throw Error('Full');await api('feedback70','POST',{slot,category:fd.get('category'),lesson_id:fd.get('lesson_id'),message:fd.get('message')});return load70('feedback')}
  if(form.id==='gameForm70'){const slot=gameEdit70?.slot||Array.from({length:12},(_,i)=>i+1).find(n=>!data70.editor?.some(x=>x.slot===n));if(!slot)throw Error('Full');const items=parseGame70(String(fd.get('items')));await api('admin/games70','PUT',{slot,title:fd.get('title'),track:fd.get('track'),published:fd.get('published')==='on',items});gameEdit70=null;return load70('editor')}
 }catch{const status=form.querySelector('[role=status]');if(status)status.textContent=L('Uložení se nezdařilo. Zkontroluj formát, přihlášení a připojení.','Не удалось сохранить. Проверь формат, вход и соединение.','Не вдалося зберегти. Перевір формат, вхід і з’єднання.','Could not save. Check the format, sign-in and connection.');}finally{if(button)button.disabled=false}
},true);

for(const [locale,entry] of Object.entries({
cs:['11. Hlášení a výukové statistiky','Ověřený účet může uložit nejvýše tři soukromá hlášení. Vidí je uživatel a administrátor; uživatel je může smazat. Nevkládejte osobní údaje do textu. Administrátor vidí souhrnné výsledky lekcí. Denní sedmidenní zálohy obsahují jen výukový obsah a metadata materiálů, nikoli hlášení, účty či pokrok.'],
ru:['11. Сообщения и учебная статистика','Подтверждённый аккаунт может хранить до трёх приватных сообщений. Их видят пользователь и администратор; пользователь может удалить их. Не указывайте личные данные. Администратор видит сводные результаты уроков. Ежедневные резервные копии за семь дней содержат только учебные материалы и метаданные, не аккаунты, сообщения или прогресс.'],
uk:['11. Повідомлення та навчальна статистика','Підтверджений акаунт може зберігати до трьох приватних повідомлень. Їх бачать користувач і адміністратор; користувач може видалити їх. Не вказуйте персональні дані. Адміністратор бачить зведені результати уроків. Щоденні резервні копії за сім днів містять лише навчальний вміст і метадані, не акаунти, повідомлення чи прогрес.'],
en:['11. Feedback and learning statistics','Confirmed accounts may store up to three private reports. Only the user and administrator can see them; the user can delete them. Do not enter personal data. Administrators see aggregated lesson results. Daily seven-day backups contain educational content and material metadata only, not accounts, feedback or progress.']
}))legalDocs[locale].privacy[1].push(entry);

// Public site configuration contains no personal student information.
const defaults71=Object.freeze({contact_email:'czechly.cz@gmail.com',instagram_url:'https://www.instagram.com/czechly.cz/',guest_limit:30,banner_cs:'',banner_ru:'',banner_uk:'',banner_en:''});
let site71=sanitize71(read('site71',defaults71)),siteLoaded71=false;
function sanitize71(s){
 const out={...defaults71};
 if(s&&typeof s==='object'){
  if(typeof s.contact_email==='string'&&s.contact_email.length<=120&&/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(s.contact_email))out.contact_email=s.contact_email;
  if(s.instagram_url===''||typeof s.instagram_url==='string'&&/^https:\/\/www\.instagram\.com\/[A-Za-z0-9_.]{1,30}\/?$/.test(s.instagram_url))out.instagram_url=s.instagram_url;
  if(Number.isInteger(s.guest_limit)&&s.guest_limit>=0&&s.guest_limit<=150)out.guest_limit=s.guest_limit;
  for(const k of ['cs','ru','uk','en'])if(typeof s['banner_'+k]==='string')out['banner_'+k]=s['banner_'+k].slice(0,240);
 }return out
}
async function loadSite71(){if(!cloudMode||!online)return;try{const result=await api('site71');if(result){site71=sanitize71(result);info73=cleanInfo73(result);siteLoaded71=true;write('site71',site71);write('info73',info73)}}catch{}}
function settings71(){
 if(!cloudMode||!online||me?.role!=='admin')return notice(L('Nastavení je dostupné pouze administrátorovi online.','Настройки доступны администратору онлайн.','Налаштування доступні адміністратору онлайн.','Settings require an online administrator.'));
 if(!siteLoaded71)return '<div class="card">'+notice(t('server'))+btn(L('Načíst nastavení','Загрузить настройки','Завантажити налаштування','Load settings'),'u71load')+'</div>';
 return '<form id="siteForm71" class="card form settings71"><h2>'+text70('Veřejné kontakty','Публичные контакты','Публічні контакти','Public contacts')+'</h2><p class="muted">'+text70('Pouze projektový e-mail. Tyto údaje budou veřejně viditelné; nezadávej osobní telefon ani adresu.','Только адрес проекта. Данные публичны; не вводи личный номер или адрес.','Лише пошта проєкту. Дані публічні; не вводь особистий номер чи адресу.','Use the project email only. These details are public; do not enter a personal phone or address.')+'</p><label>E-mail<input type="email" name="contact_email" required maxlength="120" value="'+esc(site71.contact_email)+'"></label><label>Instagram URL<input type="url" name="instagram_url" placeholder="https://www.instagram.com/czechly.cz/" value="'+esc(site71.instagram_url)+'"></label><hr><h2>'+text70('Zkušební režim','Пробный режим','Пробний режим','Guest practice')+'</h2><label>'+text70('Počet odpovědí bez účtu za den (0 = neomezeně)','Ответов без аккаунта в день (0 = без лимита)','Відповідей без акаунта за день (0 = без ліміту)','Daily guest answers (0 = unlimited)')+'<input type="number" min="0" max="150" step="1" name="guest_limit" required value="'+site71.guest_limit+'"></label><p class="muted">'+text70('Limit se ukládá jen v prohlížeči. Čtení lekcí, slovník a materiály zůstávají volně dostupné. Účty jsou zdarma od 15 let.','Лимит хранится в браузере. Чтение, словарь и материалы остаются доступны. Аккаунт бесплатный с 15 лет.','Ліміт зберігається у браузері. Читання, словник і матеріали доступні. Акаунт безплатний від 15 років.','The limit is stored in this browser. Reading, dictionary and materials stay free. Accounts are free for ages 15+.')+'</p><hr><h2>'+text70('Oznámení na webu','Объявление на сайте','Оголошення на сайті','Website announcement')+'</h2><p class="muted">'+text70('Prázdné pole oznámení skryje.','Пустое поле скрывает объявление.','Порожнє поле приховає оголошення.','Leave a field empty to hide the announcement.')+'</p>'+['cs','ru','uk','en'].map(k=>'<label>'+k.toUpperCase()+'<textarea name="banner_'+k+'" rows="2" maxlength="240">'+esc(site71['banner_'+k])+'</textarea></label>').join('')+'<button class="button" type="submit">'+esc(t('save'))+'</button><p role="status" id="settingsStatus71"></p></form>'
}
function publicContact71(){return '<a href="mailto:'+esc(site71.contact_email)+'">'+esc(site71.contact_email)+'</a>'}
function publicSocial71(){return site71.instagram_url?'<a href="'+esc(site71.instagram_url)+'" target="_blank" rel="noopener noreferrer">Instagram</a>':''}
function banner71(){const text=site71['banner_'+lang];return text&&screen==='home'?'<div class="announce71" role="status"><span>ⓘ</span><p>'+esc(text)+'</p></div>':''}
function guestDate71(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Prague',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function count71(){const v=read('guest71',{});return v?.date===guestDate71()&&Number.isInteger(v.count)&&v.count>=0?v.count:0}
function guestEnabled71(){return cloudMode&&!me&&site71.guest_limit>0}
function guestPaywall71(){return '<section class="card gate71"><span class="gateIcon71">↗</span><h2>'+text70('Denní zkušební limit dosažen','Дневной пробный лимит исчерпан','Денний пробний ліміт вичерпано','Daily trial limit reached')+'</h2><p>'+text70('Přihlas se zdarma nebo se vrať zítra. Čtení a materiály jsou stále dostupné. Účet je od 15 let.','Войди бесплатно или вернись завтра. Чтение и материалы доступны. Аккаунт с 15 лет.','Увійди безплатно або повернися завтра. Читання та матеріали доступні. Акаунт від 15 років.','Sign in for free or return tomorrow. Reading and materials remain available. Accounts are for ages 15+.')+'</p><div class="picker70">'+btn(t('login'),'go:login')+btn(t('register'),'u71register','outline')+btn(t('materials'),'go:materials','outline')+'</div></section>'}
function takeGuest71(){
 if(!guestEnabled71())return true;const n=count71();
 if(n>=site71.guest_limit){const el=$('#gate71');if(el){el.innerHTML=guestPaywall71();el.scrollIntoView({block:'center'});el.querySelector('button')?.focus()}return false}
 write('guest71',{date:guestDate71(),count:n+1});return true
}
function guestBar71(){
 if(!guestEnabled71()||!['lesson','game','games','practice','dictation','pronunciation','conversation','exam','placement','life','saved'].includes(screen))return '';
 const n=Math.min(count71(),site71.guest_limit);return '<div id="gate71">'+(n>=site71.guest_limit?guestPaywall71():'<div class="trial71"><div><strong>'+text70('Výuka bez účtu','Учёба без аккаунта','Навчання без акаунта','Guest practice')+'</strong><span>'+n+' / '+site71.guest_limit+' '+text70('odpovědí dnes','ответов сегодня','відповідей сьогодні','answers today')+'</span></div><progress max="'+site71.guest_limit+'" value="'+n+'"></progress></div>')+'</div>'
}
function guestAction71(op,id){
 const ops=new Set(['check','gameAnswer','listenPick','placePick','dialog','puzzleCheck','examPick','examFill','zPick','jPick','u70gameAnswer','vrate']);
 // Only real answer submissions, not browsing and playback.
 if(op==='check'&&(!current||checked||!chosen.length&&!$('#fill')?.value?.trim()))return true;
 return !ops.has(op)||screen==='admin'||takeGuest71()
}
function adminNav71(tabs,active){
 const groups=[
 [L('Centrum správy','Центр управления','Центр керування','Management centre'),['overview80']],
 [L('Výuka','Обучение','Навчання','Learning'),['lessons','calendar','games70','review']],
 [L('Knihovna a média','Библиотека и медиа','Бібліотека й медіа','Library & media'),['edu74','audio80','files','media']],
 [L('Studenti a podpora','Ученики и поддержка','Учні й підтримка','Students & support'),['students','stats70','inbox70']],
 [L('Web a provoz','Сайт и работа','Веб і робота','Website & operations'),['site71','ops','releases71']]
 ];
 return '<nav class="adminNav71" aria-label="'+esc(t('admin'))+'"><label class="adminFind80">'+navIcon11('find')+'<input id="adminFind80" type="search" aria-label="'+esc(t('search'))+'" placeholder="'+esc(t('search'))+'"></label>'+groups.map(([label,keys])=>{const visible=tabs.filter(x=>keys.includes(x[0]));return visible.length?'<div class="adminGroup71"><h3>'+esc(label)+'</h3>'+visible.map(([key,name,icon])=>'<button type="button" data-tab62="'+key+'" aria-current="'+(active===key?'page':'false')+'" aria-pressed="'+(active===key)+'">'+navIcon11(icon)+'<span>'+esc(name)+'</span></button>').join('')+'</div>':''}).join('')+'</nav>'
}
function releases71Page(){return '<h1>'+text70('Nové verze Czechly','Новые версии Czechly','Нові версії Czechly','Czechly releases')+'</h1><article class="card"><span class="level70">8.6.0</span><h2>'+esc(L('Přehlednější studovna','Удобная учебная зона','Зручніша навчальна зона','Improved study room'))+'</h2><p>'+esc(L('Rychlé vyhledávání lekcí a sekcí, lepší navigace, řazení a uložené lekce. Czechly EDU A1–B1 ve vydání 1.0.','Быстрый поиск уроков и разделов, навигация, сортировка и сохранённые уроки. Czechly EDU A1–B1, издание 1.0.','Швидкий пошук уроків і розділів, навігація, сортування та збережені уроки. Czechly EDU A1–B1, видання 1.0.','Quick search for lessons and sections, better navigation, sorting and saved lessons. Czechly EDU A1–B1 first edition 1.0.'))+'</p></article><article class="card"><span class="level70">7.4.0</span><h2>Czechly EDU</h2><p>'+text70('Digitální knihovna: ukázky, soukromé redakční vydání, čtečka a správa čtenářských oprávnění.','Цифровая библиотека: фрагменты, закрытое редакционное издание, чтение и права доступа.','Цифрова бібліотека: уривки, закрите редакційне видання, читання й права доступу.','Digital library: previews, private editorial editions, reader and access management.')+'</p>'+btn('Czechly EDU','go:books')+'</article>'+releaseCards73()+'<article class="card"><span class="level70">7.1.0</span><h2>'+text70('Studijní centrum a správa webu','Учебный центр и управление сайтом','Навчальний центр і керування сайтом','Learning hub and site controls')+'</h2><ul>'+[L('Učebnice A1–C2 a 18 diktátů','Учебники A1–C2 и 18 диктантов','Підручники A1–C2 і 18 диктантів','A1–C2 textbook chapters and 18 dictations'),L('Editor her, zpětná vazba a statistiky','Редактор игр, обратная связь и статистика','Редактор ігор, відгуки та статистика','Game editor, feedback and statistics'),L('Kontakty, oznámení, limit hostů a nové přihlášení','Контакты, объявления, лимит гостей и новый вход','Контакти, оголошення, ліміт гостей і новий вхід','Contacts, announcements, guest trial and new sign-in')].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><div class="picker70"><a class="button outline" href="https://github.com/czechly-cz/czechly/releases" target="_blank" rel="noopener noreferrer">GitHub Releases ↗</a><a class="button outline" href="https://czechly-cz.github.io/czechly/" target="_blank" rel="noopener noreferrer">GitHub Pages ↗</a></div></article>'}
root.addEventListener('submit',async e=>{
 const form=e.target;if(form.id==='answer50'){if(!takeGuest71()){e.preventDefault();e.stopImmediatePropagation()}return}
 if(form.id!=='siteForm71')return;e.preventDefault();e.stopImmediatePropagation();const fd=new FormData(form),button=form.querySelector('button[type=submit]');button.disabled=true;
 try{const values=Object.fromEntries(['contact_email','instagram_url','guest_limit','banner_cs','banner_ru','banner_uk','banner_en'].map(k=>[k,k==='guest_limit'?Number(fd.get(k)):String(fd.get(k)).trim()]));
 const clean=sanitize71(values);if(JSON.stringify(clean)!==JSON.stringify(values))throw Error('invalid');
 await api('admin/site71','PUT',clean);await loadSite71();render();const status=$('#settingsStatus71');if(status)status.textContent=L('Uloženo.','Сохранено.','Збережено.','Saved.');
 }catch{const status=form.querySelector('[role=status]');if(status)status.textContent=t('server')}finally{button.disabled=false}
},true);

for(const [locale,copy] of Object.entries({
 cs:'Počet vyhodnocených odpovědí hosta a datum se ukládají do místního úložiště prohlížeče, aby fungoval denní zkušební režim. Tento údaj se neposílá do databáze.',
 ru:'Число проверенных ответов гостя и дата хранятся локально в браузере для ежедневного пробного режима. Эти данные не отправляются в базу.',
 uk:'Кількість перевірених відповідей гостя й дата зберігаються локально у браузері для щоденного пробного режиму. Ці дані не передаються в базу.',
 en:'The guest answer count and date are stored locally in the browser to provide the daily trial. This information is not sent to the database.'
}))legalDocs[locale].privacy[1].at(-1)[1]+=' '+copy;

// Czechly 7.3 — public information. All managed copy is plain text.
const infoKeys73=['mission','story','roadmap','status'].flatMap(k=>['cs','ru','uk','en'].map(l=>k+'73_'+l));
const infoDefaults73=Object.fromEntries(infoKeys73.map(k=>[k,'']));
function cleanInfo73(value){return Object.fromEntries(infoKeys73.map(k=>[k,typeof value?.[k]==='string'?value[k].slice(0,1200):'']))}
let info73=cleanInfo73(read('info73',infoDefaults73));
const copy73=(key,fallback)=>info73[key+'73_'+lang]?.trim()||fallback;
const infoNames73=()=>({
 cooperation:cooperationLabel84(),
 welcome:L('Jak začít','Как начать','Як почати','Getting started'),
 about:t('about'),method:L('Metodika výuky','Методика обучения','Методика навчання','Learning method'),
 faq:L('Časté dotazy','Частые вопросы','Часті запитання','FAQ'),
 contact:L('Kontakt a podpora','Контакты и поддержка','Контакти й підтримка','Contact & support'),
 team:L('Příběh a autor','История и автор','Історія та автор','Story & founder'),
 roadmap:L('Plán vývoje','План развития','План розвитку','Roadmap'),
 releases:t('releases'),notifications:t('notifications'),status:L('Stav služeb','Состояние сервисов','Стан сервісів','Service status'),
 privacy:legalTitle('privacy'),terms:legalTitle('terms')
});
function publicLabel73(k){return ({cooperation:cooperationLabel84(),
 welcome:L('Jak začít','Как начать','Як почати','Getting started'),method:L('Metodika výuky','Методика обучения','Методика навчання','Learning method'),faq:L('Časté dotazy','Частые вопросы','Часті запитання','FAQ'),contact:L('Kontakt a podpora','Контакты и поддержка','Контакти й підтримка','Contact & support'),team:L('Příběh a autor','История и автор','Історія та автор','Story & founder'),roadmap:L('Plán vývoje','План развития','План розвитку','Roadmap'),status:L('Stav služeb','Состояние сервисов','Стан сервісів','Service status')}[k])}
function label73(k){return infoNames73()[k]}
const aboutRoutes73=['welcome','method','faq','contact','team','roadmap','status','cooperation'];
const infolink73=(route,label,style='')=>'<a class="'+style+'" href="#'+route+'">'+esc(label||label73(route))+'</a>';
const pageHead73=(k,lead)=>'<div class="infohead73"><a href="#about">'+esc(t('about'))+' /</a><h1>'+esc(label73(k))+'</h1><p>'+esc(lead)+'</p></div>';
const infoCard73=(title,body,route,label)=>'<article class="card infoCard73"><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p>'+(route?infolink73(route,label,'infoLink73'):'')+'</article>';
const textPanel73=(title,body)=>'<section class="card infoText73"><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p></section>';
function infoNav73(){const n=infoNames73();return '<nav class="infoNav73" aria-label="'+esc(t('about'))+'">'+['about',...aboutRoutes73,'notifications','releases','privacy','terms'].map(k=>'<a href="#'+k+'"'+(screen===k?' aria-current="page"':'')+'>'+esc(n[k])+'</a>').join('')+'</nav>'}
function mission73(){return copy73('mission',L(
'Czechly – Czech Learning Platform je nezávislá bezplatná vzdělávací platforma. Pomáhá především lidem, kteří žijí v České republice, zvládnout češtinu pro každodenní život. Chceme, aby dokázali mluvit s větší jistotou ve škole, v práci, při nakupování i při běžných rozhovorech.',
'Czechly – Czech Learning Platform — независимая бесплатная образовательная платформа. Она помогает прежде всего тем, кто живёт в Чехии, освоить чешский для повседневной жизни: учёбы, работы, покупок и общения. Наша цель — помочь говорить увереннее.',
'Czechly – Czech Learning Platform — незалежна безплатна освітня платформа. Вона допомагає насамперед людям, які живуть у Чехії, опанувати чеську для повсякденного життя: навчання, роботи, покупок та спілкування. Наша мета — допомогти говорити впевненіше.',
'Czechly – Czech Learning Platform is an independent, free learning platform. It focuses on people living in Czechia who need Czech for everyday life, school, work, shopping and conversations. Our goal is to help learners communicate with more confidence.'))}
function publicHub73(){const n=infoNames73();return '<section class="infoHub73"><h2>'+esc(L('Informace o Czechly','Информация о Czechly','Інформація про Czechly','About Czechly'))+'</h2><div class="infoGrid73">'+[
 ['welcome',L('První kroky, výběr kurzu a studijní účet.','Первые шаги, выбор курса и аккаунт.','Перші кроки, вибір курсу й акаунт.','First steps, choosing your course and your account.')],
 ['method',L('Jak fungují lekce, úrovně a zpětná vazba.','Как устроены уроки, уровни и обратная связь.','Як працюють уроки, рівні й зворотний зв’язок.','How lessons, levels and feedback work.')],
 ['team',L('Od výukových příspěvků k nezávislé platformě.','От учебных публикаций к независимой платформе.','Від навчальних дописів до незалежної платформи.','From learning posts to an independent platform.')],
 ['faq',L('Odpovědi na nejčastější otázky.','Ответы на частые вопросы.','Відповіді на часті запитання.','Answers to common questions.')],
 ['cooperation',L('Nápady pro výuku, lektory, školy a dobrovolnou pomoc.','Идеи для обучения, преподавателей, школ и добровольной помощи.','Ідеї для навчання, викладачів, шкіл і волонтерської допомоги.','Ideas for learning, teachers, schools and volunteering.')],
 ['contact',L('Hlášení chyb, nápady a projektový kontakt.','Сообщения об ошибках, идеи и контакты.','Повідомлення про помилки, ідеї й контакти.','Report errors, suggest ideas and contact the project.')],
 ['roadmap',L('Co chceme dále rozvíjet.','Что мы хотим развивать дальше.','Що плануємо розвивати далі.','What we plan to improve next.')],
 ['notifications',L('Aktuální oznámení a nové lekce.','Текущие объявления и новые уроки.','Поточні оголошення й нові уроки.','Current announcements and new lessons.')],
 ['releases',L('Historie ověřených aktualizací.','История проверенных обновлений.','Історія перевірених оновлень.','History of published updates.')],
 ['status',L('Připojení, údržba a postup při výpadku.','Подключение, обслуживание и действия при сбое.','Підключення, обслуговування й дії при збої.','Connectivity, maintenance and what to do if something fails.')]
 ].map(([k,p])=>infoCard73(n[k],p,k,L('Otevřít','Открыть','Відкрити','Open'))).join('')+'</div><div class="infoLegal73">'+infolink73('privacy')+infolink73('terms')+'</div></section>'}
function welcome73(){return pageHead73('welcome',L('Začni tam, kde právě jsi. Nemusíš umět všechno najednou.','Начни с того, что уже знаешь. Не нужно учить всё сразу.','Почни з того, що вже знаєш. Не потрібно вчити все одразу.','Start where you are. You do not need to learn everything at once.'))+'<div class="infoGrid73">'+[
 [L('1. Vyber jazyk vysvětlení','1. Выбери язык объяснений','1. Обери мову пояснень','1. Choose an explanation language'),L('Čeština, ukrajinština, ruština nebo samostatný anglický kurz od abecedy.','Чешский, украинский, русский или отдельный английский курс с алфавита.','Чеська, українська, російська або окремий англійський курс від абетки.','Czech, Ukrainian, Russian or a dedicated English course starting with the alphabet.'),'about'],
 [L('2. Najdi svou úroveň','2. Определи свой уровень','2. Визнач свій рівень','2. Find your level'),L('Rozřazovací test pomůže vybrat vhodné téma. Není oficiální zkouškou.','Тест поможет выбрать подходящую тему. Это не официальный экзамен.','Тест допоможе обрати відповідну тему. Це не офіційний іспит.','The placement test helps you choose a suitable topic. It is not an official exam.'),'placement'],
 [L('3. Procvičuj a mluv','3. Практикуйся и говори','3. Практикуйся й говори','3. Practise and speak'),L('Přečti si vysvětlení, poslechni příklad, odpověz a vrať se k chybám.','Прочитай объяснение, послушай пример, ответь и вернись к ошибкам.','Прочитай пояснення, послухай приклад, дай відповідь і повернися до помилок.','Read the explanation, hear an example, answer and revisit your mistakes.'),'practice'],
 [L('4. Ukládej pokrok','4. Сохраняй прогресс','4. Зберігай прогрес','4. Save progress'),L('Bezplatný účet od 15 let umožňuje synchronizaci studia. Veřejné materiály jsou i bez účtu.','Бесплатный аккаунт с 15 лет позволяет синхронизировать учёбу. Публичные материалы доступны без аккаунта.','Безплатний акаунт від 15 років дає змогу синхронізувати навчання. Публічні матеріали доступні без акаунта.','A free account for ages 15+ enables study sync. Public resources are available without an account.'),'account']
 ].map(([h,p,r])=>infoCard73(h,p,r,r==='about'?t('about'):t(r))).join('')+'</div><a class="button" href="./en/">English course →</a>'}
function method73(){const levels=[
 ['A0',L('Úplný začátek','С нуля','З нуля','Absolute beginner'),L('Abeceda, výslovnost a první věty. V samostatném anglickém kurzu.','Алфавит, произношение и первые фразы в отдельном английском курсе.','Абетка, вимова й перші речення в окремому англійському курсі.','Alphabet, sounds and first sentences in the separate English course.'),'./en/#alphabet'],
 ['A1–A2',L('Základy','Основы','Основи','Foundations'),L('Jednoduché věty, otázky, každodenní slovní zásoba a základní pády.','Простые фразы, вопросы, повседневная лексика и основные падежи.','Прості речення, запитання, повсякденна лексика й основні відмінки.','Simple sentences, questions, everyday vocabulary and basic cases.'),'#beginner'],
 ['B1–B2',L('Samostatná komunikace','Самостоятельное общение','Самостійне спілкування','Independent communication'),L('Souvislé vyprávění, názory, detailnější gramatika a situace z práce či školy.','Связный рассказ, мнения, более сложная грамматика и ситуации на работе или учёбе.','Зв’язна розповідь, думки, складніша граматика й ситуації на роботі або навчанні.','Connected speech, opinions, more detailed grammar and work or school situations.'),'#advanced'],
 ['C1–C2',L('Preciznost a styl','Точность и стиль','Точність і стиль','Precision and style'),L('Náročnější texty, výrazové odstíny, argumentace a formálnější projev.','Более сложные тексты, оттенки смысла, аргументация и официальный стиль.','Складніші тексти, відтінки значень, аргументація та формальніше мовлення.','More demanding texts, nuances, argumentation and formal language.'),'#profi']
 ];return pageHead73('method',L('Nejdřív pochop pravidlo, pak ho použij. Trénink je navržen tak, aby ses nebál dělat chyby.','Сначала пойми правило, потом примени его. Ошибки — часть обучения.','Спочатку зрозумій правило, потім застосуй його. Помилки — частина навчання.','Understand the rule, then use it. Mistakes are part of learning.'))+'<div class="card methodSteps73">'+[
 L('Pochop','Пойми','Зрозумій','Understand'),L('Poslechni','Послушай','Послухай','Listen'),L('Použij','Примени','Застосуй','Use'),L('Zopakuj','Повтори','Повтори','Review')].map((x,i)=>'<div><span>'+ (i+1)+'</span><strong>'+esc(x)+'</strong></div>').join('')+'</div><div class="infoGrid73">'+levels.map(([level,title,desc,path])=>'<article class="card infoCard73"><span class="level70">'+level+'</span><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p><a class="infoLink73" href="'+path+'">'+esc(L('Prozkoumat','Открыть','Переглянути','Explore'))+' →</a></article>').join('')+'</div>'+textPanel73(L('Úrovně jsou orientační','Уровни ориентировочные','Рівні орієнтовні','Levels are indicative'),L('Czechly využívá označení A1–C2 podle společného evropského rámce jako tematickou orientaci. A0 je neformální označení začátku. Lekce ani testy samy o sobě nepotvrzují dosažení úrovně a nenahrazují akreditovanou zkoušku. Anglický samostatný kurz aktuálně pokrývá vybraná témata do B2.','Czechly использует обозначения A1–C2 по общеевропейской шкале как ориентир. A0 — неформальное обозначение начального этапа. Уроки и тесты не подтверждают уровень и не заменяют аккредитованный экзамен. Отдельный английский курс пока охватывает отдельные темы до B2.','Czechly використовує позначення A1–C2 за загальноєвропейською шкалою як орієнтир. A0 — неформальне позначення початку. Уроки й тести не підтверджують рівень і не замінюють акредитований іспит. Окремий англійський курс наразі охоплює вибрані теми до B2.','Czechly uses CEFR A1–C2 labels as a guide to topics. A0 is an informal label for starting out. Lessons and tests do not certify proficiency or replace an accredited exam. The dedicated English course currently covers selected topics up to B2.'))}
function faq73(){const pairs=[
 [L('Je Czechly zdarma?','Czechly бесплатный?','Czechly безплатний?','Is Czechly free?'),L('Ano. Projekt je bezplatný, bez placeného předplatného. Některé funkce mají provozní nebo denní limity.','Да. Платной подписки нет. Для некоторых функций действуют технические или дневные лимиты.','Так. Платної підписки немає. Деякі функції мають технічні або денні ліміти.','Yes. There is no paid subscription. Some features have technical or daily limits.')],
 [L('Musím mít účet?','Нужен ли аккаунт?','Чи потрібен акаунт?','Do I need an account?'),L('Lekce a materiály lze prohlížet bez účtu. Denní limit odpovědí hosta je nastavitelný; po dosažení lze pokračovat po přihlášení nebo další den. Účty jsou od 15 let.','Уроки и материалы можно читать без аккаунта. Дневной лимит ответов гостя настраивается; после его достижения можно войти или продолжить на следующий день. Аккаунты с 15 лет.','Уроки та матеріали можна читати без акаунта. Денний ліміт відповідей гостя налаштовується; після його досягнення можна увійти або продовжити наступного дня. Акаунти від 15 років.','Read lessons and materials without an account. The daily guest answer limit is configurable; after reaching it, sign in or return the next day. Accounts are for ages 15+.')],
 [L('Mohu studovat úplně od nuly?','Можно начать с нуля?','Чи можна почати з нуля?','Can I start from zero?'),L('Ano. Anglický kurz začíná abecedou; hlavní studovna nabízí začátečnické lekce a vysvětlení také v češtině, ruštině a ukrajinštině.','Да. Английский курс начинается с алфавита; в основной платформе есть уроки для начинающих и объяснения на чешском, русском и украинском.','Так. Англійський курс починається з абетки; у головній студії є уроки для початківців і пояснення чеською, російською й українською.','Yes. The English course starts with the alphabet; the main platform also provides beginner lessons and Czech, Russian and Ukrainian explanations.')],
 [L('Funguje Czechly na telefonu a offline?','Работает на телефоне и офлайн?','Чи працює на телефоні й офлайн?','Does Czechly work on mobile and offline?'),L('Web lze přidat na plochu jako PWA. Připravené veřejné materiály mohou být dostupné offline po stažení; přihlášení a synchronizace vyžadují internet.','Веб-приложение можно добавить на главный экран как PWA. Загруженные публичные материалы могут работать офлайн; для входа и синхронизации нужен интернет.','Вебзастосунок можна додати на головний екран як PWA. Завантажені публічні матеріали можуть працювати офлайн; для входу й синхронізації потрібен інтернет.','Install the web app as a PWA. Downloaded public resources may work offline; sign-in and sync need an internet connection.')],
 [L('Je jazykový pomocník generativní AI?','Помощник — генеративный ИИ?','Помічник — генеративний ШІ?','Is the assistant generative AI?'),L('Aktuální pomocník vychází z připraveného učiva. Může vysvětlovat známé otázky, ale nemusí rozumět každému dotazu. Nevkládej osobní údaje.','Текущий помощник использует учебные материалы. Он объясняет знакомые темы, но может не понять любой вопрос. Не вводи личные данные.','Поточний помічник використовує навчальні матеріали. Він пояснює відомі теми, але може не зрозуміти кожне запитання. Не вводь персональні дані.','The current assistant uses prepared learning content. It can explain familiar topics but may not understand every question. Do not enter personal data.')],
 [L('Dostanu oficiální certifikát?','Я получу официальный сертификат?','Чи отримаю офіційний сертифікат?','Will I receive an official certificate?'),L('Ne. Výsledky a případná studijní osvědčení slouží pouze k vlastní orientaci. Czechly nenahrazuje oficiální jazykovou zkoušku.','Нет. Результаты и учебные свидетельства служат для самооценки. Czechly не заменяет официальный языковой экзамен.','Ні. Результати й навчальні свідоцтва є лише орієнтиром. Czechly не замінює офіційний мовний іспит.','No. Results and any learning certificates are for guidance only. Czechly does not replace an official language exam.')],
 [L('Jak nahlásím chybu nebo smažu účet?','Как сообщить об ошибке или удалить аккаунт?','Як повідомити про помилку чи видалити акаунт?','How do I report an error or delete my account?'),L('Použij kontaktní stránku. Z ověřeného účtu můžeš odeslat soukromé hlášení; žádosti o výmaz údajů pošli na projektový e-mail.','Открой страницу контактов. Из подтверждённого аккаунта можно отправить приватное сообщение; запрос на удаление данных направь на почту проекта.','Відкрий сторінку контактів. З підтвердженого акаунта можна надіслати приватне повідомлення; запит на видалення даних надішли на пошту проєкту.','Open the contact page. A confirmed account can send private feedback; email the project to request data deletion.')]
 ];return pageHead73('faq',L('Vše důležité pro studium na jednom místě.','Всё важное для обучения в одном месте.','Усе важливе для навчання в одному місці.','Everything you need to know about studying with Czechly.'))+'<div class="faq73">'+pairs.map(([q,a])=>'<details class="card"><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')+'</div>'+infolink73('contact',null,'button outline')}
function contact73(){return pageHead73('contact',L('Dotazy, návrhy a chyby nám pomáhají Czechly zlepšovat.','Вопросы, идеи и сообщения об ошибках помогают улучшать Czechly.','Запитання, ідеї й повідомлення про помилки допомагають покращувати Czechly.','Questions, ideas and error reports help improve Czechly.'))+
 '<div class="infoGrid73"><article class="card infoCard73"><h2>'+esc(L('Projektový e-mail','Почта проекта','Пошта проєкту','Project email'))+'</h2><p>'+esc(L('Obecné dotazy, přístup k účtu a soukromí. Neposílej hesla ani citlivé dokumenty.','Общие вопросы, доступ к аккаунту и конфиденциальность. Не отправляй пароли и конфиденциальные документы.','Загальні запитання, доступ до акаунта й приватність. Не надсилай паролі та конфіденційні документи.','General questions, account access and privacy. Do not send passwords or sensitive documents.'))+'</p>'+publicContact71()+'</article>'+
 infoCard73(L('Soukromá zpětná vazba','Приватная обратная связь','Приватний зворотний зв’язок','Private feedback'),L('Přihlášený student s dokončeným profilem může poslat formulář správci.','Пользователь с заполненным профилем может отправить сообщение администратору.','Користувач із заповненим профілем може надіслати повідомлення адміністратору.','A signed-in learner with a completed profile can send a report to the administrator.'),'feedback',t('feedback'))+
 infoCard73(L('Technický problém','Техническая проблема','Технічна проблема','Technical problem'),L('Podívej se na stav služeb a návod k řešení potíží.','Посмотри состояние сервисов и рекомендации по устранению проблем.','Переглянь стан сервісів і поради щодо усунення проблем.','Check service information and troubleshooting steps.'),'status')+
 infoCard73(L('Ochrana osobních údajů','Защита персональных данных','Захист персональних даних','Data privacy'),L('Informace o údajích, žádostech a nastavení statistiky.','Информация о данных, запросах и настройках статистики.','Інформація про дані, запити й налаштування статистики.','Information about data, requests and analytics settings.'),'privacy',L('Zobrazit zásady','Открыть политику','Переглянути політику','Read privacy policy'))+'</div>'}
function team73(){return pageHead73('team',L('Proč Czechly vzniklo a kam směřuje.','Как возник Czechly и куда развивается.','Як виник Czechly і куди розвивається.','How Czechly began and where it is going.'))+'<section class="card founder73"><img src="logo.webp" width="100" height="100" alt="Czechly"><div><small>'+esc(L('Zakladatel projektu','Основатель проекта','Засновник проєкту','Project founder'))+'</small><h2>Oleksandr Kukushkin</h2><p>'+esc(L('Samostatný vzdělávací projekt Czechly.','Независимый образовательный проект Czechly.','Незалежний освітній проєкт Czechly.','Independent learning project Czechly.'))+'</p></div></section>'+textPanel73(L('Od příspěvků k platformě','От публикаций к платформе','Від дописів до платформи','From posts to a platform'),copy73('story',L('Czechly začalo jako nápad na krátké výukové příspěvky a pracovní listy pro lidi, kteří znají česká slova, ale obtížně je spojují do vět. Z tohoto nápadu vznikla interaktivní studovna s lekcemi, cvičeními a materiály. Dnes projekt rozvíjí vícejazyčné vysvětlení a samostatnou anglickou cestu od abecedy.','Czechly начался с идеи коротких учебных публикаций и рабочих листов для тех, кто знает чешские слова, но с трудом строит фразы. Из идеи выросла интерактивная платформа с уроками, упражнениями и материалами. Сейчас проект развивает многоязычные объяснения и отдельный английский курс с алфавита.','Czechly почався з ідеї коротких навчальних дописів і робочих аркушів для тих, хто знає чеські слова, але має труднощі зі складанням речень. З ідеї виросла інтерактивна студія з уроками, вправами й матеріалами. Нині проєкт розвиває багатомовні пояснення та окремий англійський курс від абетки.','Czechly began as an idea for short educational posts and worksheets for people who know Czech words but struggle to assemble sentences. It grew into an interactive study platform with lessons, exercises and resources. Today it develops multilingual explanations and a dedicated English path starting with the alphabet.')))+textPanel73(L('Na čem nám záleží','Что для нас важно','Що для нас важливо','What matters to us'),mission73())+infolink73('contact',null,'button outline')}
function roadmap73(){return pageHead73('roadmap',L('Směr vývoje bez slibů pevných termínů. Funkce zveřejňujeme po přípravě a ověření.','Направление развития без обещаний точных сроков. Функции публикуются после подготовки и проверки.','Напрям розвитку без обіцянок точних строків. Функції публікуються після підготовки й перевірки.','Development priorities, not promised dates. Features are published after preparation and testing.'))+
 textPanel73(L('Priorita','Приоритет','Пріоритет','Current priority'),copy73('roadmap',L('Zlepšovat kvalitu vysvětlení, rozšiřovat praktická cvičení a postupně doplňovat anglickou studovnu.','Повышать качество объяснений, расширять практические упражнения и постепенно дополнять английский курс.','Покращувати якість пояснень, розширювати практичні вправи та поступово доповнювати англійську студію.','Improve explanations, expand practical exercises and gradually build out the English study room.')))+'<div class="infoGrid73">'+[
 [L('Výuka a konverzace','Уроки и разговоры','Уроки й розмови','Lessons and conversation'),L('Více originálních úloh, živé situace a srozumitelná gramatika.','Больше оригинальных заданий, бытовых ситуаций и понятной грамматики.','Більше оригінальних завдань, життєвих ситуацій і зрозумілої граматики.','More original exercises, real-life situations and clear grammar.')],
 [L('Přístupnost a mobilní verze','Доступность и мобильная версия','Доступність і мобільна версія','Accessibility and mobile'),L('Přehledná navigace, čitelnost, spolehlivější offline režim.','Удобная навигация, читаемость и надёжный офлайн-режим.','Зручна навігація, читабельність і надійніший офлайн-режим.','Clear navigation, readability and more reliable offline use.')],
 [L('Správa obsahu','Управление контентом','Керування вмістом','Content management'),L('Snazší údržba, kontrola správnosti a přehledné publikování.','Удобнее редактировать, проверять и публиковать материалы.','Зручніше редагувати, перевіряти й публікувати матеріали.','Easier editing, quality checks and publishing.')],
 [L('Podpora studentů','Поддержка учащихся','Підтримка учнів','Learner support'),L('Lepší pomoc s chybami a postupné přizpůsobení studijní cesty.','Помощь с ошибками и постепенная адаптация учебного пути.','Допомога з помилками та поступове налаштування навчального шляху.','Better support with mistakes and a gradually tailored study path.')]
 ].map(([h,p])=>infoCard73(h,p)).join('')+'</div>'+infolink73('releases',null,'button outline')}
function status73(){const msg=copy73('status','')||site71['banner_'+lang];return pageHead73('status',L('Přehled připojení a veřejných kontrol. Nejde o nepřetržité měření dostupnosti.','Информация о подключении и публичных проверках. Это не круглосуточный мониторинг.','Інформація про підключення й публічні перевірки. Це не цілодобовий моніторинг.','Connectivity and public checks. This is not continuous uptime monitoring.'))+
 '<div class="infoGrid73">'+infoCard73(L('Tato studovna','Эта учебная страница','Ця навчальна сторінка','This study room'),L('Stránka se načetla. Může být zobrazena i z lokální cache.','Страница открылась. Она может быть загружена из локального кэша.','Сторінка відкрилася. Вона може бути завантажена з локального кешу.','This page loaded; it may have been served from local cache.'))+
 infoCard73(L('Účet a databáze','Аккаунт и база данных','Акаунт і база даних','Account and database'),online&&cloudMode?L('Připojení této relace bylo ověřeno.','Подключение этой сессии проверено.','Підключення цієї сесії перевірено.','Connectivity was verified for this session.'):L('Online připojení této relace zatím není ověřeno.','Онлайн-подключение этой сессии пока не подтверждено.','Онлайн-підключення цієї сесії наразі не підтверджено.','Online connectivity for this session has not been verified.'))+
 '<article class="card infoCard73"><h2>'+esc(L('Automatické kontroly','Автоматические проверки','Автоматичні перевірки','Automated checks'))+'</h2><p>'+esc(L('Historie kontrol a nasazení je na GitHubu.','История проверок и развёртываний доступна на GitHub.','Історія перевірок і розгортань доступна на GitHub.','Check and deployment history is available on GitHub.'))+'</p><a href="https://github.com/czechly-cz/czechly/actions/workflows/health.yml" target="_blank" rel="noopener noreferrer">GitHub Actions ↗</a></article></div>'+
 (msg?textPanel73(L('Oznámení správce','Сообщение администратора','Повідомлення адміністратора','Administrator notice'),msg):'')+
 textPanel73(L('Co dělat při potížích','Что делать при сбое','Що робити при збої','What to do if something fails'),L('Ověř připojení, obnov stránku a zkus znovu otevřít lekci. Pokud chyba trvá, napiš projektovému kontaktu, uveď zařízení, prohlížeč a stránku. Neposílej heslo ani osobní údaje.','Проверь подключение, обнови страницу и открой урок снова. Если ошибка сохраняется, напиши на почту проекта, укажи устройство, браузер и страницу. Не отправляй пароль и личные данные.','Перевір підключення, онови сторінку та відкрий урок знову. Якщо помилка не зникає, напиши на пошту проєкту, зазнач пристрій, браузер і сторінку. Не надсилай пароль чи персональні дані.','Check your connection, refresh and reopen the lesson. If the problem persists, contact the project with your device, browser and page. Do not send your password or personal data.'))+infolink73('contact',null,'button outline')}
function infoPage73(k){return '<div class="infoPage73">'+infoNav73()+({welcome:welcome73,method:method73,faq:faq73,contact:contact73,team:team73,roadmap:roadmap73,status:status73,cooperation:cooperationPage84}[k]||welcome73)()+'</div>'}
function infoSettings73(){
 if(!cloudMode||!online||me?.role!=='admin'||!siteLoaded71)return '';
 return '<form id="infoForm73" class="card form settings71"><h2>'+esc(L('Veřejné informace a příběh','Публичная информация и история','Публічна інформація й історія','Public information and story'))+'</h2><p class="muted">'+esc(L('Tyto texty jsou veřejné. Prázdné pole vrátí výchozí text; prázdné oznámení o stavu se nezobrazí. Nevkládej osobní údaje, hesla ani adresy.','Эти тексты публичны. Пустое поле вернёт исходный текст; пустое сообщение о состоянии скрывается. Не вводи личные данные, пароли и адреса.','Ці тексти публічні. Порожнє поле поверне початковий текст; порожнє повідомлення про стан не показується. Не вводь персональні дані, паролі й адреси.','These texts are public. Empty fields restore default copy; empty status notices are hidden. Do not enter personal data, passwords or addresses.'))+'</p>'+
 [['mission',L('Poslání','Миссия','Місія','Mission')],['story',label73('team')],['roadmap',label73('roadmap')],['status',label73('status')]].map(([k,h])=>'<details class="infoEdit73"><summary>'+esc(h)+'</summary>'+['cs','ru','uk','en'].map(l=>'<label>'+l.toUpperCase()+'<textarea name="'+k+'73_'+l+'" maxlength="1200" rows="3">'+esc(info73[k+'73_'+l])+'</textarea></label>').join('')+'</details>').join('')+
 '<button type="submit" class="button">'+esc(t('save'))+'</button><p id="infoStatus73" role="status"></p></form>'
}
root.addEventListener('submit',async e=>{
 const form=e.target;if(form.id!=='infoForm73')return;
 e.preventDefault();e.stopImmediatePropagation();if(!cloudMode||!online||me?.role!=='admin'||!siteLoaded71)return;
 const fd=new FormData(form),button=form.querySelector('button[type=submit]');button.disabled=true;
 try{const values=Object.fromEntries(infoKeys73.map(k=>[k,String(fd.get(k)||'').trim()]));const clean=cleanInfo73(values);if(JSON.stringify(values)!==JSON.stringify(clean))throw Error('Invalid text');
 await api('admin/info73','PUT',clean);await loadSite71();render();const status=$('#infoStatus73');if(status)status.textContent=L('Uloženo.','Сохранено.','Збережено.','Saved.');
 }catch{const status=form.querySelector('[role=status]');if(status)status.textContent=t('server')}finally{button.disabled=false}
},true);


function releaseCards73(){
 const entries=[
 ['7.3.0',L('Projekt a veřejné informace','Проект и публичная информация','Проєкт і публічна інформація','Project and public information'),L('Nová identita, příběh, metodika, FAQ, podpora, stav služeb a správa veřejných textů.','Новая идентичность, история, методика, FAQ, поддержка, состояние сервисов и управление публичными текстами.','Нова ідентичність, історія, методика, FAQ, підтримка, стан сервісів і керування публічними текстами.','New identity, story, learning method, FAQ, support, service information and managed public copy.')],
 ['7.2.0',L('Anglická studovna','Английский курс','Англійська студія','English Study Room'),L('22 lekcí s 90 kontrolními otázkami, poslech, slovník a mobilní navigace.','22 урока и 90 вопросов, аудирование, словарь и мобильная навигация.','22 уроки й 90 запитань, аудіювання, словник і мобільна навігація.','22 lessons, 90 checks, listening, vocabulary and mobile navigation.')]];
 return '<div class="releaseList73">'+entries.map(([v,h,p])=>'<article class="card infoText73"><span class="level70">'+v+'</span><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p><a href="https://github.com/czechly-cz/czechly/releases" target="_blank" rel="noopener noreferrer">GitHub Releases ↗</a></article>').join('')+'</div>'
}
root.addEventListener('click',e=>{const b=e.target.closest('[data-legal73]');if(!b)return;const n=Number(b.dataset.legal73);if(Number.isInteger(n)&&n>=0)$('#legal73-'+n)?.scrollIntoView({block:'start'})},true);
for(const [locale,copy] of Object.entries({
 cs:'Denní počet odpovědí hosta může být omezen. Čtení lekcí a veřejné materiály zůstávají bezplatné i bez účtu.',
 ru:'Число ответов гостя в день может быть ограничено. Чтение уроков и публичные материалы остаются бесплатными и без аккаунта.',
 uk:'Денна кількість відповідей гостя може бути обмежена. Читання уроків і публічні матеріали залишаються безплатними й без акаунта.',
 en:'Daily guest answers may be limited. Reading lessons and public resources remain free without an account.'
}))legalDocs[locale].terms[1][1][1]+=' '+copy;

for(const [locale,copy] of Object.entries({
 cs:'Při čtení v Czechly EDU ukládáme identifikátor uživatele, oprávnění k publikaci, číslo vydání, poslední stranu, záložky a vlastní poznámky. Poznámky a pokrok může čtenář vymazat ve čtečce. Plné knihy nejsou součástí offline mezipaměti.',
 ru:'В Czechly EDU сохраняются идентификатор пользователя, права доступа, версия издания, последняя страница, закладки и заметки. Читатель может удалить заметки и прогресс в читалке. Полные книги не сохраняются в офлайн-кеше.',
 uk:'У Czechly EDU зберігаються ідентифікатор користувача, права доступу, версія видання, остання сторінка, закладки та нотатки. Читач може видалити нотатки й прогрес у читалці. Повні книжки не зберігаються в офлайн-кеші.',
 en:'Czechly EDU stores user identifiers, publication permissions, edition, last page, bookmarks and personal notes. Readers can delete notes and reading progress in the reader. Complete books are not stored in the offline cache.'
}))legalDocs[locale].privacy[1][1][1]+=' '+copy;

// 8.4: device-only study lists; only identifiers of currently visible lessons.
function studyState84(){
 const v=read(deviceKey33('study84'),{})||{};
 const clean=(a,max)=>Array.isArray(a)?[...new Set(a.filter(id=>typeof id==='string'&&lessons.some(l=>l.id===id)))].slice(0,max):[];
 return {saved:clean(v.saved,200),recent:clean(v.recent,8)};
}
function rememberLesson84(id){
 if(!lessons.some(l=>l.id===id))return;
 const v=studyState84();v.recent=[id,...v.recent.filter(x=>x!==id)].slice(0,8);write(deviceKey33('study84'),v);
}
function toggleLesson84(id){
 if(!lessons.some(l=>l.id===id))return;
 const v=studyState84();v.saved=v.saved.includes(id)?v.saved.filter(x=>x!==id):[id,...v.saved].slice(0,200);write(deviceKey33('study84'),v);
}
function lessonSave84(l){
 const saved=studyState84().saved.includes(l.id);
 return '<button type="button" class="button outline small saveLesson84" aria-pressed="'+saved+'" data-act="saveLesson84:'+esc(l.id)+'">'+navIcon11('saved')+esc(saved?L('Odebrat z mých lekcí','Убрать из моих уроков','Вилучити з моїх уроків','Remove from my lessons'):L('Uložit lekci','Сохранить урок','Зберегти урок','Save lesson'))+'</button>';
}
function studyLocal84(){return L('Seznam se ukládá jen v tomto prohlížeči, ne na serveru.','Список хранится только в этом браузере, не на сервере.','Список зберігається лише в цьому браузері, не на сервері.','This list is saved in this browser only, not on the server.')}
function homeStudy84(){
 const state=studyState84(),recent=lessons.find(l=>l.id===state.recent[0]);
 return '<section class="studyHub84" aria-labelledby="studyHubTitle84"><div class="studyHead84"><h2 id="studyHubTitle84">'+esc(L('Tvoje studovna','Твоя учебная зона','Твоя навчальна зона','Your study space'))+'</h2>'+btn(studyLabel84(),'go:studylist','outline small')+'</div><div class="studyGrid84"><article class="studyTile84"><span class="studyIcon84">'+navIcon11('courses')+'</span><div><small>'+esc(L('Naposledy otevřeno','Последний открытый урок','Останній відкритий урок','Last opened lesson'))+'</small><h3>'+esc(recent?title(recent):L('Vyber si první lekci','Выбери первый урок','Обери перший урок','Choose your first lesson'))+'</h3></div>'+btn(recent?L('Znovu otevřít','Открыть снова','Відкрити знову','Open again'):t('start'),recent?'lesson:'+recent.id:'go:beginner','outline small')+'</article><article class="studyTile84"><span class="studyIcon84">'+navIcon11('saved')+'</span><div><small>'+esc(studyLabel84())+'</small><h3>'+state.saved.length+' '+esc(L('v seznamu','в списке','у списку','in your list'))+'</h3></div>'+btn(L('Zobrazit','Показать','Показати','View'),'go:studylist','outline small')+'</article><article class="studyTile84"><span class="studyIcon84">'+navIcon11('train')+'</span><div><small>'+esc(L('Trénink','Тренировка','Тренування','Practice'))+'</small><h3>'+esc(L('Upevni si češtinu','Закрепи чешский','Закріпи чеську','Strengthen your Czech'))+'</h3></div>'+btn(t('practice'),'go:practice','outline small')+'</article></div></section>';
}
// Czechly 9.1 — student workspace. No additional persistence or permissions.
let studyFilter91={query:'',track:'all'};
function studyVisible91(l,now=Date.now()){return l.published!==false&&(!l.publishAt||Date.parse(l.publishAt)<=now)}
function studyModel91(){
 const catalog=lessons.filter(l=>studyVisible91(l)),state=studyState84(),ids=new Set(catalog.map(l=>l.id));
 const {recent,review,levels}=progress87Rows(catalog,progress),prefs=planPrefs40();
 const next=plan40(prefs).find(x=>ids.has(x.l.id));
 const scores=new Map(recent.map(x=>[x.l.id,x.score]));
 return {catalog,state:{saved:state.saved.filter(id=>ids.has(id)),recent:state.recent.filter(id=>ids.has(id))},review,levels,next,scores,prefs};
}
function studyMatches91(l,filter){
 const q=filterText61(String(filter.query||'').slice(0,120));
 return (filter.track==='all'||l.track===filter.track)&&(!q||q.split(/\s+/).every(word=>lessonSearchText86(l).includes(word)));
}
function studyLists91(model=studyModel91(),filter=studyFilter91){
 const lookup=new Map(model.catalog.map(l=>[l.id,l]));
 const groups=[
  [L('Uložené lekce','Сохранённые уроки','Збережені уроки','Saved lessons'),model.state.saved,L('Otevři lekci a použij tlačítko Uložit lekci.','Открой урок и нажми «Сохранить урок».','Відкрий урок і натисни «Зберегти урок».','Open a lesson and select Save lesson.')],
  [L('Naposledy otevřené lekce','Последние открытые уроки','Останні відкриті уроки','Recently opened lessons'),model.state.recent,L('Zatím jsi neotevřel žádnou lekci.','Пока нет открытых уроков.','Поки немає відкритих уроків.','No lessons opened yet.')]
 ];
 return groups.map(([label,ids,empty])=>{
  const rows=ids.map(id=>lookup.get(id)).filter(l=>l&&studyMatches91(l,filter));
  const content=rows.map(l=>{
   const score=model.scores.get(l.id);
   return '<article class="card studyRow84"><div><small>'+esc(levelName(l.track))+'</small><h3>'+esc(title(l))+'</h3>'+(score!==undefined?'<small class="studyResult91">'+esc(L('Poslední výsledek','Последний результат','Останній результат','Latest result'))+' · '+score+' %</small>':'')+'</div><div class="studyActions84">'+btn(t('continue'),'lesson:'+l.id,'outline small')+lessonSave84(l)+'</div></article>';
  }).join('');
  return '<section class="studyListSection91"><h2>'+esc(label)+' <span>'+rows.length+'</span></h2>'+(rows.length?'<div class="studyRows84">'+content+'</div>':notice(ids.length?noMatch62():empty))+'</section>';
 }).join('');
}
function studyPage84(){
 const model=studyModel91(),{state,review,next,levels,prefs}=model;
 const done=levels.reduce((n,x)=>n+x.done,0),total=levels.reduce((n,x)=>n+x.total,0);
 const stats=[[state.saved.length,L('Uložené lekce','Сохранённые уроки','Збережені уроки','Saved lessons'),'saved'],[review.length,L('K opakování','К повторению','До повторення','To review'),'train'],[done+' / '+total,L('Dokončené lekce','Завершённые уроки','Завершені уроки','Completed lessons'),'courses']];
 const nextTitle=next?title(next.l):L('Vyber další lekci','Выбери следующий урок','Обери наступний урок','Choose your next lesson');
 const reason=next?.review?L('Doporučené opakování','Рекомендованное повторение','Рекомендоване повторення','Recommended review'):L('Tvůj studijní plán','Твой учебный план','Твій навчальний план','Your study plan');
 return '<section class="studyPage84 studyPage91"><header class="studyPageHead84 studyHeader91"><div><h1>'+esc(L('Moje studium','Моя учёба','Моє навчання','My learning'))+'</h1><p>'+esc(studyLocal84())+'</p></div>'+btn(L('Nastavit plán','Настроить план','Налаштувати план','Edit study plan'),'go:profile','outline')+'</header><div class="studyStats91">'+stats.map(([value,label,icon])=>'<article><span aria-hidden="true">'+navIcon11(icon)+'</span><div><strong>'+esc(String(value))+'</strong><small>'+esc(label)+'</small></div></article>').join('')+'</div><div class="studyFeature91"><section class="studyNext91"><div><small>'+esc(reason)+' · '+esc(levelName(prefs.track))+'</small><h2>'+esc(nextTitle)+'</h2></div>'+btn(next?t('continue'):t('start'),next?'lesson:'+next.l.id:'go:'+prefs.track)+'</section><section class="studyReview91"><h2>'+esc(L('Doporučené opakování','Рекомендуемое повторение','Рекомендоване повторення','Recommended review'))+'</h2>'+(review.length?review.slice(0,3).map(r=>'<div class="studyReviewRow91"><div><strong>'+esc(title(r.l))+'</strong><small>'+esc(levelName(r.l.track))+' · '+r.score+' %</small></div>'+btn(t('continue'),'lesson:'+r.l.id,'outline small')+'</div>').join(''):'<p>'+esc(L('Zatím tu nejsou výsledky pod 70 %.','Пока нет результатов ниже 70 %.','Поки немає результатів нижче 70 %.','No results below 70% yet.'))+'</p>')+'</section></div><div class="studyToolbar91"><label>'+esc(L('Hledat v mých lekcích','Поиск в моих уроках','Пошук у моїх уроках','Search my lessons'))+'<input id="studyQuery91" type="search" maxlength="120" value="'+esc(studyFilter91.query)+'" autocomplete="off"></label><label>'+esc(L('Úroveň','Уровень','Рівень','Level'))+'<select id="studyTrack91">'+[['all',all62()],...tracks30.map(k=>[k,levelName(k)])].map(([k,label])=>'<option value="'+k+'" '+(studyFilter91.track===k?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label></div><div id="studyLists91" aria-live="polite">'+studyLists91(model)+'</div></section>';
}
function updateStudy91(){
 const list=$('#studyLists91');if(list)list.innerHTML=studyLists91();
}
root.addEventListener('input',e=>{if(e.target.id==='studyQuery91'){studyFilter91.query=e.target.value.slice(0,120);updateStudy91()}});
root.addEventListener('change',e=>{if(e.target.id==='studyTrack91'){studyFilter91.track=['all',...tracks30].includes(e.target.value)?e.target.value:'all';updateStudy91()}});


 // Czechly weekly routine: voluntary personal checklist, separate from test scores and XP.
 const routineKeys85=['lesson','words','speak'];
 function shiftDate85(day,n){
  const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);
 }
 function weekDays85(now=Date.now()){
  const today=day33(now),weekday=(new Date(today+'T12:00:00Z').getUTCDay()+6)%7;
  return Array.from({length:7},(_,i)=>shiftDate85(today,i-weekday));
 }
 function routineState85(now=Date.now()){
  const today=day33(now),cutoff=shiftDate85(today,-13),raw=read(deviceKey33('routine85'),{}),out={};
  if(raw&&typeof raw==='object'&&!Array.isArray(raw))for(const [date,items] of Object.entries(raw)){
   if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>=cutoff&&date<=today&&Array.isArray(items)){
    const valid=routineKeys85.filter(k=>items.includes(k));if(valid.length)out[date]=valid;
   }
  }
  return out;
 }
 function toggleRoutine85(id,now=Date.now()){
  if(!routineKeys85.includes(id))return false;
  const state=routineState85(now),today=day33(now),done=state[today]||[];
  const next=done.includes(id)?done.filter(k=>k!==id):[...done,id];
  if(next.length)state[today]=next;else delete state[today];
  write(deviceKey33('routine85'),state);return true;
 }
 function routineLocal85(){return L('Zaškrtni, co jsi opravdu procvičil/a. Přehled se ukládá jen v tomto prohlížeči a nemění výsledky testů.','Отмечай только то, что действительно выполнил(а). Список хранится только в этом браузере и не влияет на результаты тестов.','Позначай лише те, що справді виконав/ла. Список зберігається лише в цьому браузері та не змінює результати тестів.','Mark the activities you actually practised. Your checklist stays in this browser and does not change quiz results.')}
 function routinePanel85(now=Date.now()){
  const state=routineState85(now),today=day33(now),done=state[today]||[],days=weekDays85(now),prefs=planPrefs40(),next=plan40(prefs)[0];
  const tasks=[
   ['lesson',L('Jedna lekce','Один урок','Один урок','One lesson'),next?title(next.l):L('Vyber lekci ve své úrovni.','Выбери урок своего уровня.','Обери урок свого рівня.','Choose a lesson at your level.'),next?'lesson:'+next.l.id:'go:'+prefs.track,'courses'],
   ['words',L('Pět slov','Пять слов','П’ять слів','Five words'),L('Zopakuj 5 slov a použij je ve větách.','Повтори 5 слов и составь с ними предложения.','Повтори 5 слів і склади з ними речення.','Review 5 words and use them in sentences.'),'go:dictionary','saved'],
   ['speak',L('Krátká konverzace','Короткий разговор','Коротка розмова','Short conversation'),L('Vyzkoušej jeden rozhovor nahlas.','Попробуй один диалог вслух.','Спробуй один діалог уголос.','Try one conversation out loud.'),'go:conversation','train']
  ];
  const weekday=L(['Po','Út','St','Čt','Pá','So','Ne'],['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],['Пн','Вт','Ср','Чт','Пт','Сб','Нд'],['Mon','Tue','Wed','Thu','Fri','Sat','Sun']);
  const marked=days.filter(d=>d<=today&&state[d]?.length).length,completed=days.filter(d=>d<=today&&state[d]?.length===3).length;
  return '<section class="routine85" aria-labelledby="routine-title85"><header class="routine-head85"><div><h2 id="routine-title85">'+esc(L('Dnes si procvič','Практика на сегодня','Практика на сьогодні','Your practice today'))+'</h2><p>'+esc(L('Tři malé kroky k češtině','Три маленьких шага к чешскому','Три маленькі кроки до чеської','Three small steps in Czech'))+'</p></div><div class="routine-score85" aria-live="polite"><strong>'+done.length+'/3</strong><small>'+esc(L('splněno','выполнено','виконано','completed'))+'</small></div></header><progress class="routine-meter85" value="'+done.length+'" max="3" aria-label="'+esc(L('Dnešní checklist','Список на сегодня','Список на сьогодні','Today’s checklist'))+'"></progress><div class="routine-layout85"><div class="routine-tasks85">'+tasks.map(([id,label,desc,action,icon])=>'<article class="routine-task85"><button class="routine-check85" type="button" aria-pressed="'+done.includes(id)+'" aria-label="'+esc(label)+'" data-act="routine85:'+id+'"><span aria-hidden="true">'+(done.includes(id)?'✓':'')+'</span></button><div class="routine-task-text85"><h3>'+esc(label)+'</h3><p>'+esc(desc)+'</p></div>'+btn(L('Otevřít','Открыть','Відкрити','Open'),action,'outline small')+'</article>').join('')+'</div><div class="routine-week85"><h3>'+esc(L('Tento týden','На этой неделе','Цього тижня','This week'))+'</h3><div class="routine-days85">'+days.map((d,i)=>{const count=state[d]?.length||0;return '<div class="routine-day85 '+(d===today?'current85':'')+(d>today?' future85':'')+'"'+(d===today?' aria-current="date"':'')+' aria-label="'+esc(weekday[i]+' '+d+' · '+count+'/3')+'"><small>'+esc(weekday[i])+'</small><span class="routine-dot85" data-count="'+count+'">'+(count===3?'✓':count||'–')+'</span><small>'+Number(d.slice(8))+'</small></div>'}).join('')+'</div><p class="routine-week-summary85"><strong>'+marked+'/7</strong> '+esc(L('aktivních dní','активных дней','активних днів','active days'))+' · <strong>'+completed+'</strong> '+esc(L('plně splněných','полностью выполненных','повністю виконаних','fully completed'))+'</p>'+btn(L('Nastavení studijního cíle','Настройка учебной цели','Налаштування навчальної мети','Study goal settings'),'go:profile','outline small')+'</div></div><p class="routine-note85">'+esc(routineLocal85())+'</p></section>';
 }

function cooperationLabel84(){return L('Spolupráce','Сотрудничество','Співпраця','Collaboration')}
function cooperationPage84(){
 const content=[
 [L('Pro lektory a školy','Для преподавателей и школ','Для викладачів і шкіл','For teachers and schools'),L('Využívejte bezplatná cvičení jako doplněk výuky. Můžete navrhnout témata, která vašim studentům v běžném životě chybí.','Используйте бесплатные упражнения как дополнение к занятиям. Предлагайте темы, которых не хватает учащимся в повседневной жизни.','Використовуйте безплатні вправи як доповнення до навчання. Пропонуйте теми, яких учням бракує в повсякденному житті.','Use free exercises as classroom supplements. Suggest everyday topics that your learners need.'),'method'],
 [L('Jazyková a obsahová zpětná vazba','Языковые и учебные замечания','Мовні та навчальні зауваження','Language and content feedback'),L('Našli jste chybný překlad, nejasnou otázku nebo nevhodný příklad? Uveďte název lekce a navrhněte srozumitelnější znění.','Нашли ошибку в переводе, неясный вопрос или неудачный пример? Укажите урок и предложите более понятную формулировку.','Знайшли помилку в перекладі, незрозуміле питання чи невдалий приклад? Зазначте урок і запропонуйте зрозуміліше формулювання.','Found a translation error, unclear question or weak example? Name the lesson and suggest a clearer version.'),'feedback'],
 [L('Dostupnost vzdělávání','Доступность образования','Доступність освіти','Accessible learning'),L('Pomozte nám odhalit problémy s čitelností, navigací nebo přístupností materiálů na různých zařízeních.','Помогите найти проблемы с читаемостью, навигацией или доступностью материалов на разных устройствах.','Допоможіть знайти проблеми з читабельністю, навігацією чи доступністю матеріалів на різних пристроях.','Help identify readability, navigation or accessibility issues across devices.'),'contact']
 ];
 return pageHead73('cooperation',L('Společně můžeme udělat výuku češtiny srozumitelnější a dostupnější.','Вместе сделаем изучение чешского понятнее и доступнее.','Разом зробимо вивчення чеської зрозумілішим і доступнішим.','Together we can make Czech learning clearer and more accessible.'))+'<div class="cooperationGrid84">'+content.map(([h,p,r])=>infoCard73(h,p,r,r==='feedback'?L('Poslat zpětnou vazbu','Отправить отзыв','Надіслати відгук','Send feedback'):undefined)).join('')+'</div>'+textPanel73(L('Jak poslat návrh','Как отправить предложение','Як надіслати пропозицію','How to send a suggestion'),L('Popište oblast, konkrétní lekci a očekávaný výsledek. Nezasílejte hesla, údaje studentů ani jiné soukromé informace.','Опишите тему, конкретный урок и ожидаемый результат. Не отправляйте пароли, данные учеников или другие личные сведения.','Опишіть тему, конкретний урок та очікуваний результат. Не надсилайте паролі, дані учнів чи іншу приватну інформацію.','Describe the topic, specific lesson and desired result. Do not send passwords, student data or other private information.'))+infolink73('contact',null,'button outline');
}

// Czechly 8.6: accessible global search and quick access, restricted to published learner content.
function searchLabel86(){return L('Hledat v Czechly','Поиск в Czechly','Пошук у Czechly','Search Czechly')}
function quickButton86(){
 const label=searchLabel86();
 return '<button class="quickSearch86" type="button" data-search-open86 aria-haspopup="dialog" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+navIcon11('find')+'<span>'+esc(label)+'</span><kbd>Ctrl K</kbd></button>';
}
function quickLinks86(){
 const links=[['practice','practice',t('practice')],['conversation','conversation',t('conversation')],['dictionary','courses',t('dictionary')],['books','resources',L('Knihovna EDU','Библиотека EDU','Бібліотека EDU','EDU library')]];
 return '<section class="quickLinks86" aria-label="'+esc(L('Rychlý přístup','Быстрый доступ','Швидкий доступ','Quick access'))+'">'+links.map(([route,icon,label])=>'<button type="button" data-act="go:'+route+'"><span class="quickIcon86">'+navIcon11(icon)+'</span><strong>'+esc(label)+'</strong>'+navIcon11('arrow')+'</button>').join('')+'</section>';
}
function lessonSearchText86(l){
 const chunks=[l.title,l.titleRu,l.titleUk,l.titleEn,l.track,levelName(l.track)];
 if(Array.isArray(l.vocabulary))for(const v of l.vocabulary.slice(0,40)){if(Array.isArray(v))chunks.push(...v.filter(x=>typeof x==='string'));else if(typeof v==='string')chunks.push(v)}
 if(Array.isArray(l.examples))for(const v of l.examples.slice(0,8)){if(Array.isArray(v))chunks.push(...v.filter(x=>typeof x==='string'))}
 return filterText61(chunks.filter(x=>typeof x==='string').join(' '));
}
function sortControl86(state){
 const choices=[['course',L('Pořadí kurzu','Порядок курса','Порядок курсу','Course order')],['title',L('Podle názvu','По названию','За назвою','By title')],['recent',L('Naposledy procvičené','Недавно пройденные','Нещодавно пройдені','Recently practised')]];
 const label=L('Seřadit lekce','Сортировать уроки','Сортувати уроки','Sort lessons');
 return '<select id="sort86" aria-label="'+esc(label)+'">'+choices.map(([id,text])=>'<option value="'+id+'" '+(state.sort===id?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select>';
}
function quickResults86(raw='',limit=12){
 const q=filterText61(String(raw).slice(0,120)),tokens=q.split(/\s+/).filter(Boolean);
 const isMatch=v=>tokens.every(x=>v.includes(x));
 const routes=[...new Set(['home','beginner','advanced','profi','practice','conversation','dictionary','books','studylist','placement',...groups11().flatMap(g=>g.routes),'cooperation','about','faq','contact','status'])].filter(k=>k!=='admin'||['admin','editor'].includes(me?.role));
 const preferred=['beginner','practice','conversation','dictionary','books','studylist'];
 const routeRows=routes.map(k=>{
  const label=menuLabel11(k),group=groups11().find(g=>g.routes.includes(k)),description=group?.title||L('Sekce','Раздел','Розділ','Section');
  const words=filterText61([label,description,k,levelName(k)].join(' '));
  return {kind:'route',id:k,label,description,words,rank:filterText61(label).startsWith(q)?0:2};
 }).filter(x=>q?isMatch(x.words):preferred.includes(x.id));
 if(!q)routeRows.sort((a,b)=>preferred.indexOf(a.id)-preferred.indexOf(b.id));
 const lessonRows=q?lessons.filter(l=>due(l)).map(l=>{
  const label=title(l),description=levelName(l.track)+' · '+l.title;
  return {kind:'lesson',id:l.id,label,description,words:lessonSearchText86(l),rank:filterText61([label,l.title].join(' ')).includes(q)?1:3};
 }).filter(x=>isMatch(x.words)):[];
 const all=[...routeRows,...lessonRows].sort((a,b)=>a.rank-b.rank);
 return {total:all.length,rows:all.slice(0,limit)};
}
function quickDialog86(){
 return '<dialog id="quickDialog86" class="quickDialog86" aria-labelledby="quickTitle86"><header class="quickHeader86"><h2 id="quickTitle86">'+esc(searchLabel86())+'</h2><button class="quickClose86" type="button" data-search-close86 aria-label="'+esc(L('Zavřít','Закрыть','Закрити','Close'))+'">×</button></header><label class="quickField86">'+navIcon11('find')+'<input type="search" id="quickInput86" maxlength="120" autocomplete="off" placeholder="'+esc(L('Lekce, slova, sekce…','Уроки, слова, разделы…','Уроки, слова, розділи…','Lessons, words, sections…'))+'" aria-label="'+esc(searchLabel86())+'"></label><p class="quickMeta86" id="quickMeta86" role="status" aria-live="polite"></p><div id="quickResults86" class="quickResults86"></div></dialog>';
}
let quickTrigger86=null;
function paintQuick86(){
 const input=$('#quickInput86'),out=$('#quickResults86'),meta=$('#quickMeta86');if(!input||!out||!meta)return;
 const q=input.value.trim(),r=quickResults86(q);
 meta.textContent=q?L('Výsledky','Результаты','Результати','Results')+': '+r.rows.length+' / '+r.total:L('Rychlý přístup','Быстрый доступ','Швидкий доступ','Quick access');
 out.innerHTML=r.rows.length?r.rows.map(x=>'<button type="button" class="quickResult86" data-quick-kind86="'+x.kind+'" data-quick-id86="'+esc(x.id)+'"><span class="quickResultIcon86">'+navIcon11(x.kind==='lesson'?'courses':'more')+'</span><span><strong>'+esc(x.label)+'</strong><small>'+esc(x.description)+'</small></span>'+navIcon11('arrow')+'</button>').join(''):'<p class="quickEmpty86">'+esc(noMatch62())+'</p>';
}
function openQuick86(trigger){
 const d=$('#quickDialog86');if(!d||d.open||typeof d.showModal!=='function')return;
 quickTrigger86=trigger||document.activeElement;d.showModal();const input=$('#quickInput86');input.value='';paintQuick86();input.focus();
}
function closeQuick86(restore=true){
 const d=$('#quickDialog86');if(!d?.open)return;
 d.close();if(restore&&quickTrigger86?.isConnected)quickTrigger86.focus();quickTrigger86=null;
}
root.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-search-open86]');if(trigger){openQuick86(trigger);return;}
 const close=e.target.closest('[data-search-close86]');if(close){closeQuick86();return;}
 const result=e.target.closest('[data-quick-kind86]');
 if(result){const kind=result.dataset.quickKind86,id=result.dataset.quickId86;
  if(!quickResults86($('#quickInput86').value).rows.some(x=>x.kind===kind&&x.id===id))return;
  closeQuick86(false);void act((kind==='lesson'?'lesson:':'go:')+id);return;
 }
 if(e.target.id==='quickDialog86')closeQuick86();
});
root.addEventListener('input',e=>{if(e.target.id==='quickInput86')paintQuick86()});
root.addEventListener('keydown',e=>{
 const dialog=$('#quickDialog86');if(!dialog?.open)return;
 if(e.key==='Escape'){e.preventDefault();closeQuick86();return;}
 if(!['ArrowDown','ArrowUp','Enter'].includes(e.key))return;
 const rows=[...dialog.querySelectorAll('.quickResult86')];if(!rows.length)return;
 const i=rows.indexOf(document.activeElement);
 if(e.key==='Enter'&&document.activeElement!==$('#quickInput86'))return;
 e.preventDefault();
 if(e.key==='Enter')rows[0].click();
 else if(e.key==='ArrowDown')rows[Math.min(rows.length-1,i+1)].focus();
 else if(i<=0)$('#quickInput86').focus();else rows[i-1].focus();
});
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey){e.preventDefault();openQuick86($('.quickSearch86'))}
});


(async()=>{
 try{
  const requested=location.hash.slice(1)||'home',deep=requested.startsWith('lesson/');
  // A direct lesson link is resolved only after the content arrives.
  if(deep){screen='home';render()}else await go(['lesson','worksheet'].includes(requested)?'home':requested);
  if(globalThis.CZECHLY_PREVIEW_DATA){original=globalThis.CZECHLY_PREVIEW_DATA;await refresh();paintStartup40()}
  else{
   const extras=['lessons32-beginner.json','lessons32-advanced.json','lessons32-profi.json'].map(n=>fetchPublic40(n).catch(()=>[]));
   original=await fetchPublic40('lessons.json').catch(()=>[]);
   if(!online)await refresh();
   if(deep&&location.hash==='#'+requested&&lessons.some(l=>'lesson/'+encodeURIComponent(l.id)===requested))await go(requested);else paintStartup40();
   const rest=(await Promise.all(extras)).flat();original=[...original,...rest];
   if(!online)await refresh();
   if(deep&&location.hash==='#'+requested)await go(requested);else paintStartup40();
  }
  await connect40();
  if(typeof setInterval==='function')setInterval(async()=>{
   if(!online&&cloudMode&&navigator.onLine!==false){try{await connect40()}catch{}return}
   if(['account','profile','conversation'].includes(screen))void sync51?.sync(true);if(!['home','beginner','advanced','profi','materials','dictionary','practice','pronunciation'].includes(screen)||document.activeElement?.matches('input,textarea,select'))return;
   try{const before=lessons.map(l=>l.id).join(',');await refresh();if(before!==lessons.map(l=>l.id).join(','))render()}catch{}
  },60000)
 }catch{try{screen='home';render()}catch{root.textContent='Czechly: '+t('server')}}
})();

