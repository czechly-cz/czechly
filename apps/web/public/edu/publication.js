'use strict';

(()=>{
 const edu=globalThis.CzechlyEDU;
 if(!edu)return;
 const qs=new URLSearchParams(location.search);
 const lang=['cs','ru','uk','en'].includes(qs.get('lang'))?qs.get('lang'):'cs';
 const id=['textbook','workbook','dictionary'].includes(qs.get('book'))?qs.get('book'):'';
 const root=document.querySelector('#publication');
 document.documentElement.lang=lang;

 const copy={
  cs:{back:'Zpět do katalogu',edition:'Edice',level:'CEFR úroveň',language:'Jazyk vydání',pages:'ověřených stran',contents:'Obsah',preview:'Veřejná ukázka',access:'Přístup',available:'Dostupné pro oprávněné čtenáře',previewOnly:'Veřejná ukázka',signIn:'Přihlásit se',read:'Otevřít čtení',continue:'Pokračovat ve čtení',reading:'Čtecí pokrok',related:'Související publikace',materials:'Doplňkové materiály',audio:'Poslech k publikaci',missing:'Publikace nebyla nalezena.',previewHint:'Ukázka obsahuje původní veřejné pracovní materiály, nikoli výňatek z chráněné knihy.',notAvailable:'Materiál bude dostupný po vydání edice.',progress:'Strana'},
  ru:{back:'Назад в каталог',edition:'Издание',level:'Уровень CEFR',language:'Язык издания',pages:'проверенных страниц',contents:'Содержание',preview:'Открытый фрагмент',access:'Доступ',available:'Доступно авторизованным читателям',previewOnly:'Открытый фрагмент',signIn:'Войти',read:'Открыть чтение',continue:'Продолжить чтение',reading:'Прогресс чтения',related:'Связанные издания',materials:'Дополнительные материалы',audio:'Аудио к изданию',missing:'Издание не найдено.',previewHint:'Фрагмент состоит из оригинальных открытых упражнений, а не из защищённой книги.',notAvailable:'Материал будет доступен после выхода издания.',progress:'Страница'},
  uk:{back:'Назад до каталогу',edition:'Видання',level:'Рівень CEFR',language:'Мова видання',pages:'перевірених сторінок',contents:'Зміст',preview:'Відкритий уривок',access:'Доступ',available:'Доступно авторизованим читачам',previewOnly:'Відкритий уривок',signIn:'Увійти',read:'Відкрити читання',continue:'Продовжити читання',reading:'Прогрес читання',related:'Пов’язані видання',materials:'Додаткові матеріали',audio:'Аудіо до видання',missing:'Видання не знайдено.',previewHint:'Уривок містить оригінальні відкриті вправи, а не фрагмент захищеної книжки.',notAvailable:'Матеріал стане доступним після виходу видання.',progress:'Сторінка'},
  en:{back:'Back to catalogue',edition:'Edition',level:'CEFR level',language:'Language edition',pages:'verified pages',contents:'Table of contents',preview:'Public preview',access:'Access',available:'Available to authorised readers',previewOnly:'Public preview',signIn:'Sign in',read:'Open reader',continue:'Continue reading',reading:'Reading progress',related:'Related publications',materials:'Companion materials',audio:'Companion audio',missing:'Publication not found.',previewHint:'The preview contains original public exercises, not an extract from the protected book.',notAvailable:'This material will be available after the edition is released.',progress:'Page'}
 }[lang];

 const metadata={
  textbook:{cefr:'A1–B1',language:lang==='ru'?'Čeština / русский':lang==='uk'?'Čeština / українська':lang==='en'?'Czech / Russian':'Čeština / ruština',contents:['A1 · Seznamování','A1 · Každodenní situace','A2 · Příprava a cestování','B1 · Komunikace v práci','B1 · Veřejné služby','B1 · Gramatika a shrnutí']},
  workbook:{cefr:'A1–B1',language:lang==='ru'?'Čeština / русский':lang==='uk'?'Čeština / українська':lang==='en'?'Czech / Russian':'Čeština / ruština',contents:['A1 · Slovesa být a mít','A1 · Rod a číslo','A2 · Pády a předložky','A2 · Příprava na cestu','B1 · Souvětí','B1 · Sebehodnocení']},
  dictionary:{cefr:'A1–B1',language:lang==='ru'?'Čeština / русский':lang==='uk'?'Čeština / українська':lang==='en'?'Czech / Russian':'Čeština / ruština',contents:['Lidé a domov','Nakupování a služby','Doprava','Práce a vzdělávání','Veřejné instituce','Gramatické přehledy']}
 };

 function e(v){return edu.e(v)}
 function title(book){return edu.title(book,lang)}
 function description(book){return edu.description(book,lang)}

 async function load(){
  let me=null,grants=[],catalog=[],reading=null;
  try{me=await edu.api('me')}catch{}
  try{catalog=await edu.api('edu/books')}catch{}
  const book=catalog.find(x=>x.id===id)||edu.books.find(x=>x.id===id);
   if(!book||(book.visible===false&&me?.role!=='admin')){root.innerHTML='<section class="edu-panel"><h1>'+e(copy.missing)+'</h1><a class="edu-btn" href="./index.html?lang='+e(lang)+'">'+e(copy.back)+'</a></section>';return}
  if(me){
   try{grants=(await edu.api('edu/grants')).map(x=>x.book_id)}catch{}
   try{reading=await edu.api('edu/reading','GET',{book_id:id,version:book.version,expectedUser:me.id})}catch{}
  }
  const meta=metadata[id],allowed=me?.role==='admin'||(me?.ageConfirmed&&grants.includes(id));
  const pages=edu.previewPages841(id);
  const related=edu.books.filter(x=>x.id!==id);
  const bookHref='./reader.html?book='+encodeURIComponent(id)+'&lang='+encodeURIComponent(lang)+'&from=edu';
  document.title=title(book)+' — Czechly EDU';
   const pageCount=Number(book.pages)||edu.books.find(x=>x.id===id)?.pages||0;
   const progress=reading&&reading.page?`<div class="edu-read-progress83"><span>${e(copy.reading)}: ${e(copy.progress)} ${e(reading.page)} / ${e(pageCount)}</span><progress max="${e(pageCount)}" value="${e(reading.page)}"></progress></div>`:'';
   const action=allowed?`<a class="edu-btn primary" href="${bookHref}">${e(reading&&reading.page?copy.continue:copy.read)}</a>`:(me?'<button type="button" class="edu-btn" disabled>'+e(copy.previewOnly)+'</button>':`<a class="edu-btn primary" href="../app.html?lang=${e(lang)}#login">${e(copy.signIn)}</a>`);
   const answerLabel=lang==='ru'?'Показать ответ':lang==='uk'?'Показати відповідь':lang==='en'?'Show answer':'Zobrazit řešení';
   const pagesLabel=lang==='en'?'pages':lang==='ru'?'страниц':lang==='uk'?'сторінок':'stran';
   const contents=meta.contents.map(x=>'<li>'+e(x)+'</li>').join('');
   const preview=pages.map((p,i)=>`<article class="edu-panel"><small>${e(copy.preview)} · ${i+1} / ${pages.length}</small><h3 lang="cs">${e(p[1])}</h3><p lang="cs">${e(p[2])}</p><div class="edu-sample-hint841" lang="ru">${e(p[3])}</div><details><summary>${e(answerLabel)}</summary><p lang="cs">${e(p[5])}</p></details></article>`).join('');
   const relatedHtml=related.map(r=>`<a class="edu-resource83" href="./publication.html?book=${e(r.id)}&lang=${e(lang)}"><strong>${e(title(r))}</strong><span>${e(r.pages)} ${e(pagesLabel)} · ${e(metadata[r.id].cefr)}</span></a>`).join('');
   root.innerHTML=`<header class="edu-landing-top"><a class="edu-landing-brand" href="./index.html?lang=${e(lang)}"><img src="../brand/czechly-edu.webp" alt="" width="44" height="44"><div>Czechly <b>EDU</b><small>Digital publishing</small></div></a><a class="edu-btn" href="./index.html?lang=${e(lang)}">← ${e(copy.back)}</a></header><section class="edu-detail90"><div class="edu-detail-cover90"><img src="./${e(id)}-cover.webp" alt="${e(title(book))}"></div><div class="edu-detail-main90"><span class="edu-tag">${e(copy.edition)} ${e(book.version||'1.0')}</span><h1>${e(title(book))}</h1><p>${e(description(book))}</p><dl class="edu-detail-meta90"><div><dt>${e(copy.level)}</dt><dd>${e(meta.cefr)}</dd></div><div><dt>${e(copy.language)}</dt><dd>${e(meta.language)}</dd></div><div><dt>${e(copy.pages)}</dt><dd>${e(pageCount)}</dd></div><div><dt>${e(copy.access)}</dt><dd>${e(allowed?copy.available:copy.previewOnly)}</dd></div></dl>${progress}<div class="edu-detail-actions90">${action}</div></div></section><section class="edu-detail-layout90"><aside class="edu-panel"><h2>${e(copy.contents)}</h2><ol>${contents}</ol></aside><div><h2>${e(copy.preview)}</h2><p>${e(copy.previewHint)}</p><div class="edu-detail-preview90">${preview}</div></div></section><section class="edu-detail-related90"><h2>${e(copy.related)}</h2><div>${relatedHtml}</div></section><section class="edu-detail-materials90 edu-panel"><h2>${e(copy.materials)}</h2><p><strong>${e(copy.audio)}</strong> — ${e(copy.notAvailable)}</p></section><footer class="edu-landing-footer"><a href="./index.html?lang=${e(lang)}">Czechly EDU</a><span>© Czechly</span></footer>`;
 }

 void load();
})();
