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
  if (paymentResult === 'success') say('Děkujeme. Platba se ověřuje; přístup se objeví v knihovně po potvrzení platebním serverem.');
  else if (paymentResult === 'cancelled') say('Platba nebyla dokončena. Objednávku můžeš zkusit znovu.', true);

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
    paymentPanel.append(el('h2', '', 'Objednávka čeká na bankovní převod'));
    paymentPanel.append(el('p', '', 'Objednávka č. ' + order.order_number));
    paymentPanel.append(el('p', '', 'Částka: ' + money(order.total_minor, order.currency)));
    const fields = [
      ['Příjemce', settings.account_holder],
      ['Banka', settings.bank_name],
      ['IBAN', settings.iban],
      ['BIC / SWIFT', settings.bic],
      ['Variabilní symbol / reference', String(order.order_number)]
    ];
    for (const [label, value] of fields) {
      if (!value) continue;
      const line = el('p', 'edu-payment-line');
      line.append(el('strong', '', label + ': '), document.createTextNode(String(value)));
      paymentPanel.append(line);
    }
    const instructions = localized(settings.instructions, '');
    if (instructions) paymentPanel.append(el('p', '', instructions));
    paymentPanel.append(el('p', '', 'Přístup ke knize bude aktivován až po ověření přijaté platby.'));
    const close = el('button', 'secondary', 'Zavřít');
    close.type = 'button';
    close.addEventListener('click', () => { paymentPanel.hidden = true; });
    paymentPanel.append(close);
    paymentPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderCatalog(products, currency) {
    booksEl.replaceChildren();
    if (!products.length) {
      booksEl.append(el('p', '', 'V této měně zatím nejsou publikované produkty.'));
      return;
    }
    for (const product of products) {
      const card = el('article', 'bookcard');
      const kind = product.kind === 'bundle' ? 'Balíček' : 'Digitální kniha';
      card.append(el('span', 'tag', product.level ? product.level + ' · ' + kind : kind));
      card.append(el('h3', '', localized(product.title, product.slug)));
      card.append(el('p', '', localized(product.description, 'Digitální publikace Czechly EDU.')));
      const bottom = el('div', 'cardbottom');
      const price = product.price
        ? money(product.price.amount_minor, currency)
        : 'Cena není dostupná';
      bottom.append(el('strong', '', price));
      const actions = el('div', 'edu-actions');
      const button = el('button', 'primary edu-buy', product.price ? 'Objednat převodem' : 'Není v prodeji');
      button.type = 'button';
      button.disabled = !product.price;
      button.addEventListener('click', async () => {
        button.disabled = true;
        say('');
        try {
          const user = await api('me');
          if (!user?.id) throw new Error('Přihlas se ke svému účtu Czechly a potom nákup opakuj.');
          const settings = await api('edu/payment-settings', 'GET', { currency });
          if (!settings) throw new Error('Bankovní převod v této měně zatím není aktivní. Objednávku jsme nevytvořili.');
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
      const cardButton = el('button', 'secondary edu-buy', 'Zaplatit kartou');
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
      say('Katalog se nyní nepodařilo načíst. Databázová část Czechly EDU ještě nemusí být nasazena.', true);
    }
  }

  async function loadPrivate() {
    let user;
    try { user = await api('me'); } catch { user = null; }
    let area = document.getElementById('edu-personal-area');
    if (!area) {
      area = el('section', 'edu-personal-area');
      area.id = 'edu-personal-area';
      area.append(el('h2', '', 'Moje knihovna'));
      const library = el('div', 'edu-library-list');
      library.id = 'edu-library-list';
      area.append(library);
      area.append(el('h3', '', 'Moje objednávky'));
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
      if (!library.length) libraryEl.append(el('p', '', 'Zatím nemáš zakoupené žádné knihy.'));
      for (const item of library) {
        const row = el('div', 'edu-library-item');
        row.append(el('strong', '', localized(item.book.title, item.book.slug)));
        const open = el('button', 'secondary', 'Otevřít knihu');
        open.type = 'button';
        open.addEventListener('click', async () => {
          open.disabled = true;
          const popup = window.open('about:blank', '_blank');
          if (popup) popup.opener = null;
          try {
            const result = await api('edu/content-url', 'POST', { bookId: item.book_id });
            if (popup) popup.location.href = result.url;
            else window.location.assign(result.url);
          } catch (error) {
            if (popup) popup.close();
            say(error?.message || 'Knihu se nepodařilo otevřít.', true);
          } finally { open.disabled = false; }
        });
        row.append(open);
        const audioButton = el('button', 'secondary', 'Přehrát audio');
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
      if (!orders.length) ordersEl.append(el('p', '', 'Zatím nemáš žádné objednávky.'));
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
