'use strict';
(() => {
 const lang=new URLSearchParams(location.search).get('lang')||'cs';
 const copy={
 cs:['Vyhledat nahrávku','Číslo nebo název kapitoly','Úroveň','Všechny úrovně','Zobrazit vše','Nahrávky','Zpět do katalogu','Žádná nahrávka neodpovídá hledání.'],
 ru:['Поиск записи','Номер или название главы','Уровень','Все уровни','Сбросить','Записи','Назад в каталог','Ничего не найдено.'],
 uk:['Пошук запису','Номер або назва розділу','Рівень','Усі рівні','Скинути','Записи','Назад до каталогу','Нічого не знайдено.'],
 en:['Find a recording','Track number or Czech title','Level','All levels','Clear filters','Recordings','Back to catalogue','No recordings match your search.']
 }[lang]||null;
 const c=copy||['Vyhledat nahrávku','Číslo nebo název kapitoly','Úroveň','Všechny úrovně','Zobrazit vše','Nahrávky','Zpět do katalogu','Žádná nahrávka neodpovídá hledání.'];
 const sections=[...document.querySelectorAll('section.level')],tracks=sections.flatMap(section=>[...section.querySelectorAll('a.track')].map(a=>({a,section,key:a.textContent+' '+a.getAttribute('href'),level:section.querySelector('h2').textContent.trim()})));
 const root=document.querySelector('#audioCatalog84');
 const form=document.createElement('form');form.className='audioFilters84';
 const label=document.createElement('label'),q=document.createElement('input');label.textContent=c[0];q.type='search';q.placeholder=c[1];q.maxLength=100;label.append(q);
 const levelLabel=document.createElement('label'),sel=document.createElement('select');levelLabel.textContent=c[2];
 for(const [v,t] of [['all',c[3]],['A1','A1'],['A2','A2'],['B1','B1']])sel.add(new Option(t,v));levelLabel.append(sel);
 const clear=document.createElement('button');clear.type='button';clear.textContent=c[4];
 const back=document.createElement('a');back.href='../index.html?lang='+encodeURIComponent(['cs','ru','uk','en'].includes(lang)?lang:'cs');back.textContent=c[6];
 const count=document.createElement('p');count.setAttribute('role','status');
 form.append(label,levelLabel,clear,back);root.append(form,count);
 const normalize=x=>String(x).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
 function filter(){
  let n=0;const needle=normalize(q.value);
  for(const t of tracks){const match=(sel.value==='all'||sel.value===t.level)&&normalize(t.key).includes(needle);t.a.hidden=!match;if(match)n++}
  for(const section of sections)section.hidden=!tracks.some(t=>t.section===section&&!t.a.hidden);
  count.textContent=n?c[5]+': '+n+' / '+tracks.length:c[7];
 }
 for(const {a} of tracks){const u=new URL(a.getAttribute('href'),location.href);u.searchParams.set('lang',['cs','ru','uk','en'].includes(lang)?lang:'cs');a.href=u.href}
 q.addEventListener('input',filter);sel.addEventListener('change',filter);form.addEventListener('submit',e=>e.preventDefault());clear.addEventListener('click',()=>{q.value='';sel.value='all';filter();q.focus()});filter();
})();
