import * as pdfjsLib from "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";

(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const bookId = params.get('bookId') || '';
  const message = byId('message');
  const say = (text, error = false) => {
    message.textContent = text;
    message.dataset.error = String(error);
    message.hidden = !text;
  };
  const api = (path, method = 'GET', data) => {
    if (!globalThis.CzechlyCloud?.trustedOrigin) throw new Error('Účet Czechly není dostupný na této adrese.');
    return globalThis.CzechlyCloud.api(path, method, data);
  };
  const lang = (() => {
    try {
      const saved = localStorage.getItem('czechly_edu_language');
      if (['cs','ru','uk','en'].includes(saved)) return saved;
    } catch (_) {}
    return 'cs';
  })();
  document.documentElement.lang = lang;
  const labels = {
    cs:{loading:'Načítám knihu…',access:'Obsah je dostupný pouze po ověření vašeho přístupu.',page:'Stránka',of:'z',previous:'Předchozí',next:'Další',bookmark:'Záložka',note:'Poznámka',loadError:'Knihu se nepodařilo načíst. Ověř přihlášení a přístup ve své knihovně.',saved:'Uloženo.',emptyBookmarks:'Zatím nemáš záložky.',emptyNotes:'Zatím nemáš poznámky.'},
    ru:{loading:'Загружаю книгу…',access:'Полный текст доступен после проверки вашего доступа.',page:'Страница',of:'из',previous:'Назад',next:'Далее',bookmark:'Закладка',note:'Заметка',loadError:'Не удалось загрузить книгу. Проверьте вход и доступ в библиотеке.',saved:'Сохранено.',emptyBookmarks:'Закладок пока нет.',emptyNotes:'Заметок пока нет.'},
    uk:{loading:'Завантажую книгу…',access:'Повний текст доступний після перевірки вашого доступу.',page:'Сторінка',of:'з',previous:'Назад',next:'Далі',bookmark:'Закладка',note:'Нотатка',loadError:'Не вдалося завантажити книгу. Перевірте вхід і доступ у бібліотеці.',saved:'Збережено.',emptyBookmarks:'Закладок поки немає.',emptyNotes:'Нотаток поки немає.'},
    en:{loading:'Loading book…',access:'Full content is available after your access is verified.',page:'Page',of:'of',previous:'Previous',next:'Next',bookmark:'Bookmark',note:'Note',loadError:'Could not load the book. Check your sign-in and library access.',saved:'Saved.',emptyBookmarks:'No bookmarks yet.',emptyNotes:'No notes yet.'}
  }[lang];
  let pdf = null, pageNumber = 1, scale = 1.25, product = null, editingNoteId = null;

  function titleFor(value, fallback) {
    if (typeof value === 'string') return value;
    return value?.[lang] || value?.cs || value?.en || value?.uk || value?.ru || fallback;
  }
  function updateToolbar() {
    byId('page-status').textContent = labels.page + ' ' + pageNumber + ' ' + labels.of + ' ' + pdf.numPages;
    byId('previous').disabled = pageNumber <= 1;
    byId('next').disabled = pageNumber >= pdf.numPages;
  }
  async function saveProgress() {
    try { await api('edu/progress','POST',{bookId,page:pageNumber}); } catch (_) {}
  }
  async function renderPage() {
    if (!pdf) return;
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const ratio = window.devicePixelRatio || 1;
    const canvas = byId('page-canvas');
    const context = canvas.getContext('2d',{alpha:false});
    canvas.width = Math.floor(viewport.width * ratio);
    canvas.height = Math.floor(viewport.height * ratio);
    canvas.style.width = Math.floor(viewport.width) + 'px';
    canvas.style.height = Math.floor(viewport.height) + 'px';
    context.setTransform(ratio,0,0,ratio,0,0);
    context.fillStyle = '#ffffff';
    context.fillRect(0,0,viewport.width,viewport.height);
    await page.render({canvasContext:context,viewport}).promise;
    updateToolbar();
    byId('page-wrap')?.scrollTo?.(0,0);
    await saveProgress();
  }
  async function goToPage(page) {
    if (!pdf) return;
    pageNumber = Math.max(1,Math.min(pdf.numPages,Number(page)||1));
    await renderPage();
  }
  function renderBookmarks(items) {
    const list = byId('bookmarks'); list.replaceChildren();
    if (!items.length) { list.append(document.createTextNode(labels.emptyBookmarks)); return; }
    for (const item of items) {
      const row = document.createElement('div'); row.className='item';
      const go = document.createElement('button'); go.className='secondary'; go.type='button';
      go.textContent = labels.page + ' ' + item.page_number + (item.label ? ' · ' + item.label : '');
      go.addEventListener('click',()=>goToPage(item.page_number));
      const remove = document.createElement('button'); remove.className='secondary'; remove.type='button'; remove.textContent='×';
      remove.addEventListener('click',async()=>{try{await api('edu/bookmarks/delete','POST',{id:item.id});await loadBookmarks();}catch(e){say(e?.message||'Delete failed',true);}});
      row.append(go,remove); list.append(row);
    }
  }
  async function loadBookmarks() {
    renderBookmarks(await api('edu/bookmarks','GET',{bookId}));
  }
  function renderNotes(items) {
    const list = byId('notes'); list.replaceChildren();
    if (!items.length) { list.append(document.createTextNode(labels.emptyNotes)); return; }
    for (const item of items) {
      const row = document.createElement('div'); row.className='item';
      const text = document.createElement('div');
      const strong = document.createElement('strong'); strong.textContent=labels.page+' '+item.page_number;
      const body = document.createElement('p'); body.textContent=item.note;
      text.append(strong,body);
      const actions = document.createElement('div');
      const edit = document.createElement('button'); edit.className='secondary'; edit.type='button'; edit.textContent='Upravit';
      edit.addEventListener('click',()=>{editingNoteId=item.id;pageNumber=item.page_number;byId('note-text').value=item.note;goToPage(item.page_number);});
      const remove = document.createElement('button'); remove.className='secondary'; remove.type='button'; remove.textContent='×';
      remove.addEventListener('click',async()=>{try{await api('edu/notes/delete','POST',{id:item.id});await loadNotes();}catch(e){say(e?.message||'Delete failed',true);}});
      actions.append(edit,remove); row.append(text,actions); list.append(row);
    }
  }
  async function loadNotes() {
    renderNotes(await api('edu/notes','GET',{bookId}));
  }

  byId('previous').addEventListener('click',()=>goToPage(pageNumber-1));
  byId('next').addEventListener('click',()=>goToPage(pageNumber+1));
  byId('zoom-in').addEventListener('click',async()=>{scale=Math.min(2.5,scale+0.15);await renderPage();});
  byId('zoom-out').addEventListener('click',async()=>{scale=Math.max(0.7,scale-0.15);await renderPage();});
  byId('bookmark-form').addEventListener('submit',async event=>{
    event.preventDefault();
    try{
      await api('edu/bookmarks','POST',{bookId,page:pageNumber,label:byId('bookmark-label').value.trim()});
      byId('bookmark-label').value='';await loadBookmarks();say(labels.saved);
    }catch(e){say(e?.message||'Bookmark could not be saved.',true);}
  });
  byId('note-new').addEventListener('click',()=>{editingNoteId=null;byId('note-text').value='';});
  byId('note-form').addEventListener('submit',async event=>{
    event.preventDefault();
    try{
      await api('edu/notes/save','POST',{id:editingNoteId||undefined,bookId,page:pageNumber,note:byId('note-text').value});
      editingNoteId=null;byId('note-text').value='';await loadNotes();say(labels.saved);
    }catch(e){say(e?.message||'Note could not be saved.',true);}
  });

  async function start() {
    if (!/^[a-f0-9-]{36}$/i.test(bookId)) throw new Error('Neplatná kniha.');
    const user = await api('me');
    if (!user?.id) throw new Error('Přihlas se ke svému účtu Czechly.');
    const library = await api('edu/library');
    const entry = library.find(item=>item.book_id===bookId);
    if (!entry?.book) throw new Error('Tuto knihu ve své knihovně nemáš.');
    product = entry.book;
    byId('book-title').textContent=titleFor(product.title,product.slug);
    byId('reader-subtitle').textContent=labels.access;
    const content = await api('edu/content-url','POST',{bookId,assetType:'book'});
    pdf = await pdfjsLib.getDocument({url:content.url}).promise;
    const progress = await api('edu/progress','GET',{bookId});
    pageNumber = Math.max(1,Math.min(pdf.numPages,progress?.last_page||1));
    byId('previous').disabled=false;byId('next').disabled=false;
    await renderPage();
    await Promise.all([loadBookmarks(),loadNotes()]);
  }

  start().catch(error=>say(error?.message||labels.loadError,true));
})();
