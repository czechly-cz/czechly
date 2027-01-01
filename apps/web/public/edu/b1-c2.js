'use strict';

(()=>{
 const lang=new URLSearchParams(location.search).get('lang');
 const selected=['cs','ru','uk','en'].includes(lang)?lang:'cs';
 const copy={
  cs:{library:'← Knihovna',architecture:'Integrovaná ediční architektura',architectureText:'Každá kapitola má jeden stabilní identifikátor napříč učebnicí, pracovním sešitem, slovníkovou a gramatickou příručkou i doprovodným audio.',editionFirst:'CZ–RU · první vydání',editionUk:'UK · připravuje se',editionEn:'EN · připravuje se',footer:'© Czechly EDU · Redakční ukázka, leden 2027. Nejde o akreditovanou zkoušku ani o hotové vydání.'},
  ru:{library:'← Библиотека',architecture:'Интегрированная редакционная архитектура',architectureText:'У каждой главы есть один стабильный идентификатор для учебника, рабочей тетради, словаря с грамматикой и аудиоматериалов.',editionFirst:'CZ–RU · первое издание',editionUk:'UK · готовится',editionEn:'EN · готовится',footer:'© Czechly EDU · Редакционный фрагмент, январь 2027. Не является аккредитованным экзаменом или завершённым изданием.'},
  uk:{library:'← Бібліотека',architecture:'Інтегрована редакційна архітектура',architectureText:'Кожна глава має один стабільний ідентифікатор для підручника, робочого зошита, словника з граматикою та аудіоматеріалів.',editionFirst:'CZ–RU · перше видання',editionUk:'UK · готується',editionEn:'EN · готується',footer:'© Czechly EDU · Редакційний уривок, січень 2027. Це не акредитований іспит і не завершене видання.'},
  en:{library:'← Library',architecture:'Integrated editorial architecture',architectureText:'Every chapter has one stable identifier across the textbook, workbook, dictionary and grammar reference, and companion audio.',editionFirst:'CZ–RU · first edition',editionUk:'UK · in preparation',editionEn:'EN · in preparation',footer:'© Czechly EDU · Editorial preview, January 2027. This is not an accredited examination or a finished publication.'}
 }[selected];
 document.querySelectorAll('[data-i18n]').forEach(el=>{
  const key=el.dataset.i18n;
  if(copy[key]){el.textContent=copy[key];el.lang=selected}
 });
 document.querySelectorAll('.language-nav a').forEach(link=>{
  link.setAttribute('aria-current',link.lang===selected?'true':'false');
 });
})();
