'use strict';
// The client sends a sparse set of known curriculum features only, never raw text.
globalThis.Coach50=(()=>{
 const topics={
  byt:'jsem jsi jsme jste jsou sloveso_byt byt_doma ja_jsem byt_byt быть бути verb_be to_be i_am they_are',
  mit:'mam mas mate mame maji mit иметь мати have has',
  sentence:'poradi slovosled veta vetu vet sklada skladat stavba skladba word_order sentence structure phrase порядок предложени реченн будова составить скласти',
  past:'minuly minulem vcera byl byla byli minulost past yesterday прошедш вчера минул вчора',
  future:'budouci budoucnu zitra budu budeme future tomorrow будущ завтра майбут',
  conditional:'bych bys byste bychom zdvoril prosba mohla_byste podminovaci would could polite вежлив условн ввічлив умовн',
  accusative:'akuzativ akuzativu ctvrty 4_pad koho_co accusative винительн знахiдн знахідн',
  instrumental:'instrumental instrumentalem sedmy 7_pad kym cim instrumental творительн орудн',
  dative:'dativ dativu komu cemu treti 3_pad dative дательн давальн',
  cases:'predlozk pady padu pad do_prahy v_praze skole preposition cases case окончания падеж вiдмiн відмін прийменник предлог',
  clitics:'se_si se_a si_a se_nebo se_vs zvratn clitic reflexive возврат зворот',
  modal:'chci chtit musim muset muzu moci umim umet modal can must want мочь хотеть могти хотіти',
  negation:'zapor nevim neni nejsme nejsem negative negation отрицан запереч',
  shopping:'obchode obchod nakup chleba kava kavu kafe kavarna kavarne coffee cafe shopping shop buy market магазин покуп кофе кава каву купити',
  appointments:'schuzk termin terminem schuzku schuzce lekar lekare appointment meeting встреч запис зустріч записатися',
  comparative:'stupnovani stupnov lepsi vetsi comparative superlative comparison сравнен ступен порівнян',
  aspect:'vid dokonavy nedokonavy aspect perfective несовершенн совершенны доконан',
  connectors:'aby abych protoze spojky spojka souveti because conjunction союз сполучник',
  pronouns:'zajmena zajmeno zajmen pronoun местоимен займенник',
  relative:'vztazn ktery ktera kterou relative придаточн підрядн',
  'v3-motion':'jit chodit jedu jezdit pohyb motion movement идти ходить йти ходити',
  'false-friends':'zradn cerstvy pozor false_friends false_friend ложн хибн'
 };
 const vocab=[...new Set(Object.values(topics).join(' ').split(' '))];
 const prototypes=Object.entries(topics).map(([id,line])=>[id,line.split(' ').map(w=>vocab.indexOf(w))]);
 function features(text){
  const words=String(text).slice(0,400).toLowerCase().replace(/[а-яіїєґё]+|[a-zá-ž]+/gu,w=>/^[а-яіїєґё]/.test(w)?w:w.normalize('NFD').replace(/\p{M}/gu,'')).match(/[\p{L}\d]+/gu)||[];
  const tokens=new Set([...words,...words.slice(1).map((w,i)=>words[i]+'_'+w)]);
  return vocab.flatMap((w,i)=>tokens.has(w)||(w.length>4&&words.some(tok=>tok.startsWith(w)))?[i]:[]).slice(0,24);
 }
 // Cosine nearest centroid over labelled Czech, Ukrainian, Russian and English topic features.
 function predict(ids){
  if(!Array.isArray(ids)||ids.length>24||ids.some(i=>!Number.isInteger(i)||i<0||i>=vocab.length))return null;
  const x=new Set(ids);
  if(!x.size)return null;
  return prototypes.map(([topic,p])=>({topic,score:p.filter(id=>x.has(id)).length/Math.sqrt(x.size*p.length)}))
    .filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0]?.topic||null;
 }
 return {features,predict,topics:Object.keys(topics)};
})();
if(typeof module!=='undefined')module.exports=globalThis.Coach50;
