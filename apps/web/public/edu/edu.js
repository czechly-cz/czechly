(() => {
  'use strict';
  const currencyEl = document.getElementById('edu-currency');
  const booksEl = document.querySelector('.books');
  if (!currencyEl || !booksEl) return;

  const money = (minor, currency) => new Intl.NumberFormat(
    document.documentElement.lang || 'cs',
    { style: 'currency', currency, maximumFractionDigits: 2 }
  ).format(Number(minor) / 100);
  const lang = () => {
    const value = (document.documentElement.lang || 'cs').toLowerCase();
    return value.startsWith('uk') || value.startsWith('ua') ? 'uk'
      : value.startsWith('ru') ? 'ru' : value.startsWith('en') ? 'en' : 'cs';
  };
  const localized = (value, fallback = '') => {
    if (typeof value === 'string') return value;
    if (!value || typeof value !== 'object') return fallback;
    return value[lang()] || value.cs || value.en || value.uk || value.ru || fallback;
  };
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const api = (path, method = 'GET', data) => {
    if (!globalThis.CzechlyCloud?.trustedOrigin) throw new Error('Tento web není povolen pro přístup k účtu.');
    return globalThis.CzechlyCloud.api(path, method, data);
  };

  let notice = document.getElementById('edu-live-message');
  if (!notice) {
    notice = el('div', 'edu-live-message');
    notice.id = 'edu-live-message';
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    document.querySelector('main')?.prepend(notice);
  }
  const say = (message, isError = false) => {
    notice.textContent = message;
    notice.dataset.error = isError ? 'true' : 'false';
    notice.hidden = !message;
  };

  const paymentResult = new URLSearchParams(location.search).get('payment');
  

  const translations = {
    cs: {
      pageTitle:'Czechly EDU — Digitální knihovna',navLibrary:'Knihovna',navReading:'Jak se učí',currency:'Měna',language:'Jazyk',login:'Přihlásit se',
      heroEyebrow:'Digitální knihovna Czechly',heroTitle:'Čeština, která <em>otevírá</em> nové možnosti.',
      heroLead:'Promyšlené učebnice, praktické materiály a audio na jednom místě. Učte se vlastním tempem — od prvních kroků až po pokročilou češtinu.',
      explore:'Prozkoumat knihovnu ↗',audioLessons:'Otevřít audio lekce',chapters:'studijních kapitol',words:'slov a frází',recordings:'audio nahrávek',qrLinks:'QR odkazů v publikaci',
      catalogEyebrow:'Katalog publikací',catalogTitle:'Knihovna Czechly',catalogLead:'První edice pro systematické studium češtiny. Ukázky jsou veřejné; plný obsah redakčního vydání je určen přihlášeným čtenářům.',
      bookTag:'A1–B1 · Učebnice',book1Title:'Čeština krok za krokem',book1Desc:'Hlavní učebnice s 30 tematickými kapitolami a návazným procvičováním.',book1Meta:'278 stran · Díl I',lockedPreview:'Ukázka / přístup po přihlášení',
      workbookTag:'A1–B1 · Procvičování',book2Title:'Pracovní sešit',book2Desc:'Úlohy, opakování a prostor pro upevnění slovní zásoby i gramatiky.',book2Meta:'211 stran · Díl I',
      dictionaryTag:'A1–B1 · Příručka',book3Title:'Slovník a pravidla',book3Desc:'Přehled slovní zásoby, jazykových pravidel a praktických vysvětlení.',book3Meta:'240 stran · Díl I',
      comingTag:'Připravujeme · B1–C2',book4Title:'Díl II',book4Desc:'Navazující obsah pro pokročilé studenty. Publikace je ve vývoji.',book4Meta:'B1–C2',comingSoon:'Brzy v knihovně',
      readingEyebrow:'Čtení a studium',readingTitle:'Nejen číst. Rozumět, procvičit, zapamatovat si.',readingLead:'Digitální čtečka je navrhována pro pohodlné studium na počítači, tabletu i telefonu. Vaše poznámky a studijní pokrok mají zůstat dostupné po přihlášení.',
      tryAudio:'Vyzkoušet audio lekce ↗',bookmarks:'Osobní záložky',bookmarksText:'Vraťte se k místu, kde jste skončili.',notes:'Poznámky a zvýraznění',notesText:'Vlastní studijní poznámky.',audio:'Audio k lekcím',audioText:'Poslech a opakování výslovnosti.',progress:'Váš studijní pokrok',progressText:'Navazujte na různých zařízeních.',
      footer:'© Czechly EDU · Digitální knihovna',copyright:'Obsah knihovny je chráněn autorským právem.',
      book:'Digitální kniha',bundle:'Balíček',preview:'Zobrazit ukázku',noPrice:'Cena není dostupná',buyTransfer:'Objednat převodem',buyCard:'Zaplatit kartou',noProducts:'V této měně zatím nejsou publikované produkty.',
      bankTitle:'Objednávka čeká na bankovní převod',recipient:'Příjemce',bank:'Banka',iban:'IBAN',bic:'BIC / SWIFT',reference:'Variabilní symbol / reference',accessAfterPayment:'Přístup ke knize bude aktivován až po ověření přijaté platby.',close:'Zavřít',
      libraryTitle:'Moje knihovna',ordersTitle:'Moje objednávky',emptyLibrary:'Zatím nemáš zakoupené žádné knihy.',emptyOrders:'Zatím nemáš žádné objednávky.',openBook:'Otevřít knihu',playAudio:'Přehrát audio',
      paymentSuccess:'Děkujeme. Platba se ověřuje; přístup se objeví v knihovně po potvrzení platebním serverem.',paymentCancelled:'Platba nebyla dokončena. Objednávku můžeš zkusit znovu.',
      catalogError:'Katalog se nyní nepodařilo načíst. Databázová část Czechly EDU ještě nemusí být nasazena.',
      signInRequired:'Přihlas se ke svému účtu Czechly a potom nákup opakuj.',bankUnavailable:'Bankovní převod v této měně zatím není aktivní. Objednávku jsme nevytvořili.'
    },
    ru: {
      pageTitle:'Czechly EDU — Цифровая библиотека',navLibrary:'Библиотека',navReading:'Как учиться',currency:'Валюта',language:'Язык',login:'Войти',
      heroEyebrow:'Цифровая библиотека Czechly',heroTitle:'Чешский язык, который <em>открывает</em> новые возможности.',
      heroLead:'Продуманные учебники, практические материалы и аудио в одном месте. Учитесь в собственном темпе — от первых шагов до продвинутого чешского.',
      explore:'Открыть библиотеку ↗',audioLessons:'Открыть аудиоуроки',chapters:'учебных глав',words:'слов и выражений',recordings:'аудиозаписей',qrLinks:'QR-ссылок в издании',
      catalogEyebrow:'Каталог изданий',catalogTitle:'Библиотека Czechly',catalogLead:'Первое издание для систематического изучения чешского языка. Образцы доступны всем; полный материал предназначен для вошедших читателей.',
      bookTag:'A1–B1 · Учебник',book1Title:'Чешский шаг за шагом',book1Desc:'Основной учебник с 30 тематическими главами и практическими упражнениями.',book1Meta:'278 страниц · Том I',lockedPreview:'Образец / доступ после входа',
      workbookTag:'A1–B1 · Практика',book2Title:'Рабочая тетрадь',book2Desc:'Задания, повторение и закрепление словарного запаса и грамматики.',book2Meta:'211 страниц · Том I',
      dictionaryTag:'A1–B1 · Справочник',book3Title:'Словарь и правила',book3Desc:'Словарный запас, языковые правила и практические объяснения.',book3Meta:'240 страниц · Том I',
      comingTag:'Готовится · B1–C2',book4Title:'Том II',book4Desc:'Продолжение для продвинутых учащихся. Издание находится в разработке.',book4Meta:'B1–C2',comingSoon:'Скоро в библиотеке',
      readingEyebrow:'Чтение и обучение',readingTitle:'Не просто читать. Понимать, практиковаться и запоминать.',readingLead:'Цифровая читалка создаётся для удобного обучения на компьютере, планшете и телефоне. Ваши заметки и прогресс будут доступны после входа.',
      tryAudio:'Попробовать аудиоуроки ↗',bookmarks:'Личные закладки',bookmarksText:'Возвращайтесь к месту, где остановились.',notes:'Заметки и выделения',notesText:'Ваши учебные заметки.',audio:'Аудио к урокам',audioText:'Слушайте и повторяйте произношение.',progress:'Ваш прогресс',progressText:'Продолжайте обучение на разных устройствах.',
      footer:'© Czechly EDU · Цифровая библиотека',copyright:'Содержимое библиотеки защищено авторским правом.',
      book:'Электронная книга',bundle:'Комплект',preview:'Открыть образец',noPrice:'Цена недоступна',buyTransfer:'Заказать переводом',buyCard:'Оплатить картой',noProducts:'В этой валюте пока нет опубликованных товаров.',
      bankTitle:'Заказ ожидает банковского перевода',recipient:'Получатель',bank:'Банк',iban:'IBAN',bic:'BIC / SWIFT',reference:'Назначение / номер заказа',accessAfterPayment:'Доступ к книге будет открыт после подтверждения поступления оплаты.',close:'Закрыть',
      libraryTitle:'Моя библиотека',ordersTitle:'Мои заказы',emptyLibrary:'У вас пока нет купленных книг.',emptyOrders:'У вас пока нет заказов.',openBook:'Открыть книгу',playAudio:'Воспроизвести аудио',
      paymentSuccess:'Спасибо. Платёж проверяется; книга появится в библиотеке после подтверждения сервером.',paymentCancelled:'Оплата не завершена. Вы можете попробовать ещё раз.',
      catalogError:'Не удалось загрузить каталог. Возможно, база данных Czechly EDU ещё не подключена.',
      signInRequired:'Войдите в свою учётную запись Czechly и повторите покупку.',bankUnavailable:'Банковский перевод в этой валюте пока не активирован. Заказ не создан.'
    },
    uk: {
      pageTitle:'Czechly EDU — Цифрова бібліотека',navLibrary:'Бібліотека',navReading:'Як навчатися',currency:'Валюта',language:'Мова',login:'Увійти',
      heroEyebrow:'Цифрова бібліотека Czechly',heroTitle:'Чеська мова, що <em>відкриває</em> нові можливості.',
      heroLead:'Продумані підручники, практичні матеріали й аудіо в одному місці. Навчайтеся у власному темпі — від перших кроків до поглибленої чеської.',
      explore:'Переглянути бібліотеку ↗',audioLessons:'Відкрити аудіоуроки',chapters:'навчальних розділів',words:'слів і фраз',recordings:'аудіозаписів',qrLinks:'QR-посилань у виданні',
      catalogEyebrow:'Каталог видань',catalogTitle:'Бібліотека Czechly',catalogLead:'Перше видання для систематичного вивчення чеської. Зразки відкриті для всіх; повний матеріал доступний зареєстрованим читачам.',
      bookTag:'A1–B1 · Підручник',book1Title:'Чеська крок за кроком',book1Desc:'Основний підручник із 30 тематичними розділами та практичними вправами.',book1Meta:'278 сторінок · Том I',lockedPreview:'Зразок / доступ після входу',
      workbookTag:'A1–B1 · Практика',book2Title:'Робочий зошит',book2Desc:'Завдання, повторення та закріплення словникового запасу й граматики.',book2Meta:'211 сторінок · Том I',
      dictionaryTag:'A1–B1 · Довідник',book3Title:'Словник і правила',book3Desc:'Словниковий запас, мовні правила та практичні пояснення.',book3Meta:'240 сторінок · Том I',
      comingTag:'Готується · B1–C2',book4Title:'Том II',book4Desc:'Продовження для досвідчених студентів. Видання ще розробляється.',book4Meta:'B1–C2',comingSoon:'Незабаром у бібліотеці',
      readingEyebrow:'Читання й навчання',readingTitle:'Не лише читати. Розуміти, практикувати й запам’ятовувати.',readingLead:'Цифрову читалку створюємо для зручного навчання на комп’ютері, планшеті й телефоні. Ваші нотатки та прогрес будуть доступні після входу.',
      tryAudio:'Спробувати аудіоуроки ↗',bookmarks:'Особисті закладки',bookmarksText:'Повертайтеся до місця, де зупинилися.',notes:'Нотатки й виділення',notesText:'Ваші навчальні нотатки.',audio:'Аудіо до уроків',audioText:'Слухайте й повторюйте вимову.',progress:'Ваш навчальний прогрес',progressText:'Продовжуйте навчання на різних пристроях.',
      footer:'© Czechly EDU · Цифрова бібліотека',copyright:'Вміст бібліотеки захищено авторським правом.',
      book:'Електронна книга',bundle:'Комплект',preview:'Відкрити зразок',noPrice:'Ціна недоступна',buyTransfer:'Замовити переказом',buyCard:'Оплатити карткою',noProducts:'У цій валюті поки немає опублікованих товарів.',
      bankTitle:'Замовлення очікує на банківський переказ',recipient:'Отримувач',bank:'Банк',iban:'IBAN',bic:'BIC / SWIFT',reference:'Призначення / номер замовлення',accessAfterPayment:'Доступ до книги буде відкрито після підтвердження надходження оплати.',close:'Закрити',
      libraryTitle:'Моя бібліотека',ordersTitle:'Мої замовлення',emptyLibrary:'У вас поки немає придбаних книг.',emptyOrders:'У вас поки немає замовлень.',openBook:'Відкрити книгу',playAudio:'Відтворити аудіо',
      paymentSuccess:'Дякуємо. Платіж перевіряється; книга з’явиться в бібліотеці після підтвердження сервером.',paymentCancelled:'Оплату не завершено. Ви можете спробувати ще раз.',
      catalogError:'Не вдалося завантажити каталог. Можливо, базу даних Czechly EDU ще не підключено.',
      signInRequired:'Увійдіть до свого облікового запису Czechly та повторіть покупку.',bankUnavailable:'Банківський переказ у цій валюті поки не активований. Замовлення не створено.'
    },
    en: {
      pageTitle:'Czechly EDU — Digital Library',navLibrary:'Library',navReading:'How it works',currency:'Currency',language:'Language',login:'Sign in',
      heroEyebrow:'Czechly digital library',heroTitle:'Czech that <em>opens</em> new opportunities.',
      heroLead:'Thoughtful textbooks, practical materials and audio in one place. Learn at your own pace — from first steps to advanced Czech.',
      explore:'Explore the library ↗',audioLessons:'Open audio lessons',chapters:'study chapters',words:'words and phrases',recordings:'audio recordings',qrLinks:'QR links in the publication',
      catalogEyebrow:'Publication catalogue',catalogTitle:'Czechly Library',catalogLead:'The first edition for systematic Czech study. Samples are public; full editorial content is for signed-in readers.',
      bookTag:'A1–B1 · Textbook',book1Title:'Czech step by step',book1Desc:'The main textbook with 30 themed chapters and connected practice.',book1Meta:'278 pages · Volume I',lockedPreview:'Preview / sign-in required',
      workbookTag:'A1–B1 · Practice',book2Title:'Workbook',book2Desc:'Exercises, revision and space to strengthen vocabulary and grammar.',book2Meta:'211 pages · Volume I',
      dictionaryTag:'A1–B1 · Reference',book3Title:'Dictionary and rules',book3Desc:'Vocabulary, language rules and practical explanations.',book3Meta:'240 pages · Volume I',
      comingTag:'Coming soon · B1–C2',book4Title:'Volume II',book4Desc:'Follow-up content for advanced learners. This publication is in development.',book4Meta:'B1–C2',comingSoon:'Coming to the library soon',
      readingEyebrow:'Reading and study',readingTitle:'Not just read. Understand, practise and remember.',readingLead:'The digital reader is being designed for comfortable study on computers, tablets and phones. Your notes and study progress will be available after sign-in.',
      tryAudio:'Try audio lessons ↗',bookmarks:'Personal bookmarks',bookmarksText:'Return to where you left off.',notes:'Notes and highlights',notesText:'Your own study notes.',audio:'Lesson audio',audioText:'Listen and practise pronunciation.',progress:'Your study progress',progressText:'Continue across your devices.',
      footer:'© Czechly EDU · Digital Library',copyright:'Library content is protected by copyright.',
      book:'Digital book',bundle:'Bundle',preview:'View sample',noPrice:'Price unavailable',buyTransfer:'Order by bank transfer',buyCard:'Pay by card',noProducts:'No products are published in this currency yet.',
      bankTitle:'Order awaiting bank transfer',recipient:'Account holder',bank:'Bank',iban:'IBAN',bic:'BIC / SWIFT',reference:'Payment reference',accessAfterPayment:'Book access will be activated after the incoming payment is confirmed.',close:'Close',
      libraryTitle:'My library',ordersTitle:'My orders',emptyLibrary:'You have not purchased any books yet.',emptyOrders:'You have no orders yet.',openBook:'Open book',playAudio:'Play audio',
      paymentSuccess:'Thank you. Your payment is being verified; the book will appear in your library after server confirmation.',paymentCancelled:'Payment was not completed. You can try again.',
      catalogError:'The catalogue could not be loaded. The Czechly EDU database may not be deployed yet.',
      signInRequired:'Sign in to your Czechly account and then try the purchase again.',bankUnavailable:'Bank transfer is not enabled for this currency yet. No order was created.'
    }
  };
  const t = key => (translations[lang()] || translations.cs)[key] || translations.cs[key] || key;
  function applyLanguage() {
    const copy = translations[lang()] || translations.cs;
    document.querySelectorAll('[data-i18n]').forEach(node => {
      const key = node.dataset.i18n;
      if (copy[key]) node.textContent = copy[key];
    });
    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) heroTitle.innerHTML = copy.heroTitle;
    document.title = copy.pageTitle;
  }
  const languagePicker = document.getElementById('edu-language');
  if (languagePicker) {
    languagePicker.value = lang();
    languagePicker.addEventListener('change', () => {
      const selected = ['cs','ru','uk','en'].includes(languagePicker.value) ? languagePicker.value : 'cs';
      document.documentElement.lang = selected;
      try { localStorage.setItem('czechly_edu_language', selected); } catch (_) {}
      let savedCurrency = null;
      try { savedCurrency = localStorage.getItem('czechly_edu_currency'); } catch (_) {}
      if (!savedCurrency) {
        currencyEl.value = selected === 'uk' ? 'UAH' : selected === 'cs' ? 'CZK' : selected === 'en' ? 'GBP' : 'EUR';
        document.documentElement.dataset.currency = currencyEl.value;
      }
      applyLanguage();
  if (paymentResult === 'success') say(t('paymentSuccess'));
  else if (paymentResult === 'cancelled') say(t('paymentCancelled'), true);
      loadCatalog();
      loadPrivate();
    });
  }
  applyLanguage();

  let paymentPanel = document.getElementById('edu-payment-panel');
  if (!paymentPanel) {
    paymentPanel = el('section', 'edu-payment-panel');
    paymentPanel.id = 'edu-payment-panel';
    paymentPanel.hidden = true;
    paymentPanel.setAttribute('aria-live', 'polite');
    document.querySelector('main')?.append(paymentPanel);
  }

  function showPayment(order, settings) {
    paymentPanel.replaceChildren();
    paymentPanel.hidden = false;
    paymentPanel.append(el('h2', '', t('bankTitle')));
    paymentPanel.append(el('p', '', 'Objednávka č. ' + order.order_number));
    paymentPanel.append(el('p', '', 'Částka: ' + money(order.total_minor, order.currency)));
    const fields = [
      [t('recipient'), settings.account_holder],
      [t('bank'), settings.bank_name],
      [t('iban'), settings.iban],
      [t('bic'), settings.bic],
      [t('reference'), String(order.order_number)]
    ];
    for (const [label, value] of fields) {
      if (!value) continue;
      const line = el('p', 'edu-payment-line');
      line.append(el('strong', '', label + ': '), document.createTextNode(String(value)));
      paymentPanel.append(line);
    }
    const instructions = localized(settings.instructions, '');
    if (instructions) paymentPanel.append(el('p', '', instructions));
    paymentPanel.append(el('p', '', t('accessAfterPayment')));
    const close = el('button', 'secondary', t('close'));
    close.type = 'button';
    close.addEventListener('click', () => { paymentPanel.hidden = true; });
    paymentPanel.append(close);
    paymentPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderCatalog(products, currency) {
    booksEl.replaceChildren();
    if (!products.length) {
      booksEl.append(el('p', '', t('noProducts')));
      return;
    }
    for (const product of products) {
      const card = el('article', 'bookcard');
      const kind = product.kind === 'bundle' ? t('bundle') : t('book');
      if (product.cover_path && globalThis.CzechlyCloud?.eduPublicUrl) {
        try {
          const cover = el('img', 'edu-cover');
          cover.src = globalThis.CzechlyCloud.eduPublicUrl(product.cover_path);
          cover.alt = localized(product.title, product.slug);
          card.append(cover);
        } catch (_) {}
      }
      card.append(el('span', 'tag', product.level ? product.level + ' · ' + kind : kind));
      card.append(el('h3', '', localized(product.title, product.slug)));
      card.append(el('p', '', localized(product.description, 'Digitální publikace Czechly EDU.')));
      if (product.sample_path && globalThis.CzechlyCloud?.eduPublicUrl) {
        try {
          const preview = el('a', 'secondary edu-preview', t('preview'));
          preview.href = globalThis.CzechlyCloud.eduPublicUrl(product.sample_path);
          preview.target = '_blank';
          preview.rel = 'noopener noreferrer';
          card.append(preview);
        } catch (_) {}
      }
      const bottom = el('div', 'cardbottom');
      const price = product.price
        ? money(product.price.amount_minor, currency)
        : t('noPrice');
      bottom.append(el('strong', '', price));
      const actions = el('div', 'edu-actions');
      const button = el('button', 'primary edu-buy', product.price ? t('buyTransfer') : t('noPrice'));
      button.type = 'button';
      button.disabled = !product.price;
      button.addEventListener('click', async () => {
        button.disabled = true;
        say('');
        try {
          const user = await api('me');
          if (!user?.id) throw new Error(t('signInRequired'));
          const settings = await api('edu/payment-settings', 'GET', { currency });
          if (!settings) throw new Error(t('bankUnavailable'));
          const orderId = await api('edu/create-order', 'POST', { productId: product.id, currency });
          const order = await api('edu/order-detail', 'GET', { orderId });
          if (!order) throw new Error('Objednávku se nepodařilo načíst.');
          showPayment(order, settings);
          await loadPrivate();
        } catch (error) {
          say(error?.message || 'Objednávku se nepodařilo vytvořit.', true);
          if (/Přihlas se/.test(error?.message || '')) {
            const login = el('a', 'secondary', 'Přihlásit se');
            login.href = '/#login';
            notice.append(' ', login);
          }
        } finally {
          button.disabled = !product.price;
        }
      });
      const cardButton = el('button', 'secondary edu-buy', t('buyCard'));
      cardButton.type = 'button';
      cardButton.disabled = !product.price;
      cardButton.addEventListener('click', async () => {
        cardButton.disabled = true;
        say('');
        try {
          const user = await api('me');
          if (!user?.id) throw new Error('Přihlas se ke svému účtu Czechly a potom nákup opakuj.');
          const checkout = await api('edu/card-checkout', 'POST', { productId: product.id, currency });
          if (!checkout?.checkoutUrl) throw new Error('Platební brána nevrátila odkaz.');
          window.location.assign(checkout.checkoutUrl);
        } catch (error) {
          say(error?.message || 'Platbu kartou se nepodařilo připravit.', true);
          cardButton.disabled = !product.price;
        }
      });
      actions.append(button, cardButton);
      bottom.append(actions);
      card.append(bottom);
      booksEl.append(card);
    }
  }

  async function loadCatalog() {
    try {
      const currency = currencyEl.value;
      const products = await api('edu/catalog', 'GET', { currency });
      renderCatalog(products, currency);
      say('');
    } catch {
      say(t('catalogError'), true);
    }
  }

  async function loadPrivate() {
    let user;
    try { user = await api('me'); } catch { user = null; }
    let area = document.getElementById('edu-personal-area');
    if (!area) {
      area = el('section', 'edu-personal-area');
      area.id = 'edu-personal-area';
      area.append(el('h2', '', t('libraryTitle')));
      const library = el('div', 'edu-library-list');
      library.id = 'edu-library-list';
      area.append(library);
      area.append(el('h3', '', t('ordersTitle')));
      const orders = el('div', 'edu-orders-list');
      orders.id = 'edu-orders-list';
      area.append(orders);
      document.querySelector('main')?.append(area);
    }
    if (!user?.id) {
      area.hidden = true;
      return;
    }
    area.hidden = false;
    if (['admin','editor'].includes(user.role) && !document.getElementById('edu-admin-link')) {
      const link = el('a', 'secondary', 'Administrace EDU');
      link.id = 'edu-admin-link';
      link.href = '/edu/admin.html';
      document.querySelector('nav')?.append(link);
    }
    const libraryEl = area.querySelector('#edu-library-list');
    const ordersEl = area.querySelector('#edu-orders-list');
    libraryEl.replaceChildren();
    ordersEl.replaceChildren();
    try {
      const [library, orders] = await Promise.all([api('edu/library'), api('edu/orders')]);
      if (!library.length) libraryEl.append(el('p', '', t('emptyLibrary')));
      for (const item of library) {
        const row = el('div', 'edu-library-item');
        row.append(el('strong', '', localized(item.book.title, item.book.slug)));
        const open = el('button', 'secondary', t('openBook'));
        open.type = 'button';
        open.addEventListener('click', () => {
          window.location.assign('/edu/reader.html?bookId=' + encodeURIComponent(item.book_id));
        });
        row.append(open);
        const audioButton = el('button', 'secondary', t('playAudio'));
        audioButton.type = 'button';
        audioButton.addEventListener('click', async () => {
          audioButton.disabled = true;
          try {
            const result = await api('edu/content-url', 'POST', { bookId: item.book_id, assetType: 'audio' });
            let player = row.querySelector('audio');
            if (!player) {
              player = document.createElement('audio');
              player.controls = true;
              player.preload = 'none';
              player.style.width = '100%';
              row.append(player);
            }
            player.src = result.url;
            await player.play();
          } catch (error) {
            say(error?.message || 'Audio se nepodařilo přehrát.', true);
          } finally { audioButton.disabled = false; }
        });
        row.append(audioButton);
        libraryEl.append(row);
      }
      if (!orders.length) ordersEl.append(el('p', '', t('emptyOrders')));
      for (const order of orders) {
        ordersEl.append(el('p', '', 'Objednávka č. ' + order.order_number + ' · ' +
          money(order.total_minor, order.currency) + ' · ' + order.status));
      }
    } catch {
      libraryEl.append(el('p', '', 'Osobní knihovnu se nepodařilo načíst.'));
    }
  }

  currencyEl.addEventListener('change', loadCatalog);
  window.addEventListener('czechly:currency-change', loadCatalog);
  loadCatalog();
  loadPrivate();
})();
