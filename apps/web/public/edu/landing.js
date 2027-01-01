'use strict';
(()=>{
 const query=new URLSearchParams(location.search),main='https://czechly-sigma.vercel.app',alias=location.origin==='https://czechly-edu.vercel.app';
 const locales=['cs','uk','ru','en'];let lang=query.get('lang')||'cs';if(!locales.includes(lang))lang='cs';
 const copy={
 cs:['Studovna','Katalog','Poslechy','Účet','Odhlásit','Přihlásit e-mailem','Přihlášení Google / hlavní web','Administrátor','Čtenář / student','Připravujeme · Díl II','B1–C2','Po vydání A1–B1 připravujeme navazující edici B1–C2. Dosud není vydaná.','Ochrana osobních údajů','Podmínky','Přihlášení se na této adrese může vyžadovat znovu. Pokud už jsi přihlášený na hlavním webu nebo používáš Google, otevři stejnou knihovnu tam.','Správa publikací','otevřít knihovnu na hlavním webu'],
 ru:['Обучение','Каталог','Аудио','Аккаунт','Выйти','Войти по email','Вход Google / основной сайт','Администратор','Читатель / ученик','Планируем · Том II','B1–C2','После выпуска A1–B1 готовится продолжение B1–C2. Пока не опубликовано.','Конфиденциальность','Условия','На этом адресе может понадобиться повторный вход. Если вы уже вошли на основном сайте или используете Google, откройте ту же библиотеку там.','Управление изданиями','Открыть библиотеку на основном сайте'],
 uk:['Навчання','Каталог','Аудіо','Акаунт','Вийти','Увійти через email','Вхід Google / основний сайт','Адміністратор','Читач / учень','Плануємо · Том II','B1–C2','Після випуску A1–B1 готуємо продовження B1–C2. Ще не видане.','Конфіденційність','Умови','На цій адресі може знадобитися повторний вхід. Якщо ви вже увійшли на основному сайті або користуєтеся Google, відкрийте ту саму бібліотеку там.','Керування виданнями','Відкрити бібліотеку на основному сайті'],
 en:['Study room','Catalogue','Audio','Account','Sign out','Sign in with email','Google sign-in / main website','Administrator','Reader / student','Planned · Volume II','B1–C2','Following the release of A1–B1, Volume II B1–C2 is planned and not yet published.','Privacy','Terms','This address may require signing in again. If you already signed in on the main website or use Google, open the same library there.','Manage publications','Open the library on the main website']};
 const c=copy[lang],e=CzechlyEDU.e,t=n=>e(CzechlyEDU.t(lang,n)),link=(href,label,cl='')=>'<a class="edu-btn '+cl+'" href="'+e(href)+'">'+e(label)+'</a>',app='../app.html?lang='+lang,mainLibrary=main+'/edu/index.html?lang='+lang,login=app+'#login';
 const nav83={cs:['Edice','Materiály','Magazín'],ru:['Серии','Материалы','Журнал'],uk:['Серії','Матеріали','Журнал'],en:['Series','Materials','Magazine']}[lang];
 const $=s=>document.querySelector(s),account=$('#edu-account'),mount=$('#edu-library'),trusted=!!CzechlyCloud.trustedOrigin;let me=null;
 document.documentElement.lang=lang;document.title='Czechly EDU — '+CzechlyEDU.t(lang,0);$('#edu-lang').value=lang;$('#edu-lang').onchange=ev=>location.assign('./index.html?lang='+ev.target.value);
 try{if(JSON.parse(localStorage.getItem('czechly:theme33'))==='dark')document.documentElement.dataset.theme='dark'}catch{}
 $('#edu-nav').innerHTML=link(app+'#home',c[0])+link('#catalog83',c[1])+link('#editions83',nav83[0])+link('#resources83',nav83[1])+link('#magazine83',nav83[2])+link('#teachers84',({cs:'Pro lektory',ru:'Преподавателям',uk:'Викладачам',en:'For teachers'})[lang])+link('./a1-b1/index.html?lang='+lang,c[2]);
 $('#edu-next').innerHTML='<small>'+e(c[9])+'</small><h2>'+e(c[10])+'</h2><p>'+e(c[11])+'</p><a class="edu88-link"  href="./b1-c2.html?lang='+e(lang)+'">'+e(({cs:'Číst ukázky',ru:'Читать фрагменты',uk:'Читати уривки',en:'Read samples'})[lang])+'</a>';
 $('#edu-footer').innerHTML='<span>© Czechly EDU · Czech Learning Platform</span><div>'+link(app+'#cooperation',({cs:'Spolupráce',ru:'Сотрудничество',uk:'Співпраця',en:'Collaboration'})[lang])+link(app+'#privacy',c[12])+link(app+'#terms',c[13])+'</div>';
 function draw(){
  account.innerHTML=me?'<div><strong>'+e(me.username||c[3])+'</strong><small>'+e(me.role==='admin'?c[7]:c[8])+'</small></div><div class="edu-account-actions">'+(me.role==='admin'?link(app+'#admin',c[15]):'')+link(app+'#profile',c[3])+'<button type="button" class="edu-btn" id="edu-logout">'+e(c[4])+'</button></div>':'<div><strong>'+t(12)+'</strong><small>'+t(14)+'</small></div><div class="edu-account-actions">'+link(login,c[5],'primary')+(alias?link(mainLibrary,c[6]):'')+'</div>';
  if(alias)account.insertAdjacentHTML('beforeend','<p class="edu-account-info">'+e(c[14])+' <a href="'+e(mainLibrary)+'">'+e(c[16])+' ↗</a></p>');
  const logout=$('#edu-logout');if(logout)logout.onclick=async()=>{try{await CzechlyEDU.api('auth/logout','POST')}catch{}location.reload()};
  CzechlyEDU.mount(mount,{lang,me,cloudMode:trusted,online:trusted,assetBase:'./',loginHref:login,standalone:true});
 }
 window.addEventListener('storage',ev=>{if(ev.key==='czechly:cloud-session')location.reload()});
 draw();if(trusted)void(async()=>{try{me=await CzechlyEDU.api('me')}catch{}if(me)draw()})();
})();
