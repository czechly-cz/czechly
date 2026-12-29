/* Vercel Web Analytics: opt-in, public routes only, no identifiers or query strings. */
(() => {
  'use strict';
  const key = 'czechly:analytics-consent-v1';
  const production = location.protocol === 'https:' && location.hostname === 'czechly-sigma.vercel.app';
  if (!production) return;
  document.documentElement.classList.add('analytics-available');
  const labels = {
    cs: ['Statistika návštěvnosti','Pomoz nám zlepšit Czechly anonymizovanou statistikou veřejných stránek. Je dobrovolná, bez reklam a bez analytických cookies. Pokud je ti alespoň 15 let, můžeš ji povolit.','Povolit','Nepovolit','Nastavení statistiky','Podrobnosti'],
    uk: ['Статистика відвідувань','Допоможи покращити Czechly завдяки знеособленій статистиці публічних сторінок. Це добровільно, без реклами й аналітичних cookies. Дозволяй лише якщо тобі є 15 років.','Дозволити','Не дозволяти','Налаштування статистики','Детальніше'],
    ru: ['Статистика посещений','Помоги улучшить Czechly с помощью обезличенной статистики публичных страниц. Это добровольно, без рекламы и аналитических cookies. Разрешай только если тебе уже 15 лет.','Разрешить','Не разрешать','Настройки статистики','Подробнее'],
    en: ['Visitor statistics','Help improve Czechly with de-identified statistics on public pages. Optional, no ads or analytics cookies. Only allow if you are at least 15.','Allow','Do not allow','Analytics settings','Details']
  };
  const tracked = new Set(['home','beginner','advanced','profi','materials','practice','dictionary','about','posts','life','pronunciation','games','calendar','mobile','privacy','terms']);
  let consent = null;
  try { const v=localStorage.getItem(key); if(v==='yes'||v==='no')consent=v; } catch {}
  let loaded=false, previous='', panel=null;
  const isEnglish=()=>/^\/en(?:\/|$)/.test(location.pathname);
  const words=()=>labels[isEnglish()?'en':document.querySelector('#lang')?.value || new URLSearchParams(location.search).get('lang') || document.documentElement.lang]||labels.uk;
  function route(){
    const u=new URL(location.href);
    // OAuth query strings and fragments are not analytics events.
    if ([...u.searchParams.keys()].some(k=>k!=='lang'))return null;
    const h=u.hash.slice(1);
    if(isEnglish()){
      if(!['/en','/en/','/en/index.html'].includes(u.pathname))return null;
      if(!h||h==='start'||h==='course')return '/en/';
      if(/^lesson-\d{1,2}$/.test(h))return '/en/lesson';
      return null;
    }
    if(!['/','/index.html','/app.html'].includes(u.pathname))return null;
    if(!h||h==='home')return '/';
    if(h==='lesson'||/^lesson\/[a-z0-9_-]+$/i.test(h))return '/learn/lesson';
    if(/^life\/[a-z0-9_-]+$/i.test(h))return '/learn/life';
    return tracked.has(h)?'/learn/'+h:null;
  }
  function safeReferrer(){
    if(!document.referrer)return true;
    try{const u=new URL(document.referrer);return u.pathname==='/'&&!u.search&&!u.hash}catch{return false}
  }
  function beforeSend(event){
    if(!permitted()||!safeReferrer()||event?.type!=='pageview')return null;
    const path=route();
    if(!path)return null;
    // Ignore original URL (potentially containing credentials, identifiers, answers).
    return {...event,url:location.origin+path};
  }
  function load(){
    if(loaded)return;
    loaded=true;
    window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
    window.va('beforeSend',beforeSend);
    const script=document.createElement('script');
    script.src='/_vercel/insights/script.js';
    script.dataset.disableAutoTrack='1';
    script.defer=true;
    script.referrerPolicy='no-referrer';
    script.onerror=()=>{loaded=false;previous='';script.remove()};
    document.head.appendChild(script);
  }
  function permitted(){
    return consent==='yes' && navigator.globalPrivacyControl!==true && navigator.doNotTrack!=='1';
  }
  function update(){
    const path=route();
    if(!path){previous='';return}
    if(!permitted()||!safeReferrer()||previous===path)return;
    load();
    previous=path;
    window.va('pageview',{path,route:path});
  }
  function choose(value){
    const was=consent;
    consent=value;
    try{localStorage.setItem(key,value)}catch{}
    panel?.remove();panel=null;
    previous='';
    if(value==='yes')update();
    else if(was==='yes'&&loaded)location.reload();
  }
  function open(){
    if(panel){panel.remove();panel=null}
    const [title,desc,yes,no,settings,more]=words();
    panel=document.createElement('section');
    panel.className='analytics-choice';
    panel.setAttribute('role','region');
    panel.setAttribute('aria-label',title);
    const heading=document.createElement('strong');heading.textContent=title;
    const info=document.createElement('p');info.textContent=desc;
    const actions=document.createElement('div');actions.className='analytics-buttons';
    for(const [text,value] of [[no,'no'],[yes,'yes']]){
      const b=document.createElement('button');b.type='button';b.textContent=text;
      if(value==='yes'&&(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'))b.disabled=true;
      b.addEventListener('click',()=>choose(value));actions.appendChild(b);
    }
    const a=document.createElement('a');a.textContent=more;a.href=isEnglish()?'/?lang=en#privacy':'#privacy';
    actions.appendChild(a);panel.append(heading,info,actions);document.body.appendChild(panel);
  }
  function setup(){
    document.addEventListener('click',e=>{if(e.target.closest('[data-analytics-settings]'))open()});
    const sync=()=>{if(!route()&&panel){panel.remove();panel=null}if(!consent&&!panel&&route()&&navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=='1')open();update()};
    window.addEventListener('hashchange',sync);
    window.addEventListener('popstate',sync);
    window.addEventListener('storage',e=>{
      if(e.key!==key)return;
      consent=e.newValue==='yes'?'yes':e.newValue==='no'?'no':null;
      if(consent!=='yes'&&loaded)location.reload();else update();
    });
    if(!consent&&route()&&navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=='1')open();
    update();
  }
  window.CzechlyAnalytics={open,update};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
