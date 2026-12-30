(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const api = (path, method = 'GET', data) => {
    if (!globalThis.CzechlyCloud?.trustedOrigin) throw new Error('Tento web není povolen pro přístup k účtu.');
    return globalThis.CzechlyCloud.api(path, method, data);
  };
  const message = byId('message');
  const say = (text, error = false) => {
    message.textContent = text;
    message.dataset.error = String(error);
    message.hidden = !text;
  };
  const value = id => byId(id).value.trim();
  const uuid = value => /^[a-f0-9-]{36}$/i.test(value);
  const titleOf = p => p.title?.cs || p.title?.en || p.slug;

  function fillProduct(p) {
    byId('product-id').value = p.id || '';
    byId('product-kind').value = p.kind;
    byId('product-slug').value = p.slug;
    byId('product-level').value = p.level || '';
    byId('product-status').value = p.status;
    byId('product-sort').value = p.sort_order ?? 0;
    for (const lang of ['cs','ru','uk','en']) {
      byId('title-'+lang).value = p.title?.[lang] || '';
      byId('desc-'+lang).value = p.description?.[lang] || '';
    }
    byId('price-product').value = p.id;
    byId('asset-product').value = p.id;
    byId('product-cover-path').value = p.cover_path || '';
    byId('product-sample-path').value = p.sample_path || '';
    byId('product-cover-file').value = '';
    byId('product-sample-file').value = '';
  }

  async function loadProducts() {
    const products = await api('edu/admin/products');
    const list = byId('products');
    list.replaceChildren();
    if (!products.length) {
      list.append(document.createTextNode('Zatím nejsou vytvořené žádné produkty.'));
      return;
    }
    for (const p of products) {
      const row = document.createElement('div');
      row.className = 'item';
      const text = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = titleOf(p);
      const small = document.createElement('small');
      small.textContent = p.kind + ' · ' + p.status + ' · ' + p.id;
      text.append(strong, small);
      const edit = document.createElement('button');
      edit.type = 'button'; edit.className = 'secondary'; edit.textContent = 'Upravit';
      edit.addEventListener('click', () => fillProduct(p));
      row.append(text, edit); list.append(row);
    }
  }

  async function loadBankSettings() {
    const rows = await api('edu/admin/payment-settings');
    const setting = rows.find(x => x.currency === value('bank-currency'));
    byId('bank-holder').value = setting?.account_holder || '';
    byId('bank-name').value = setting?.bank_name || '';
    byId('bank-iban').value = setting?.iban || '';
    byId('bank-bic').value = setting?.bic || '';
    byId('bank-enabled').checked = setting?.enabled === true;
    for (const lang of ['cs','ru','uk','en']) {
      byId('bank-instructions-'+lang).value = setting?.instructions?.[lang] || '';
    }
  }

  async function loadOrders() {
    if (byId('orders-panel').hidden) return;
    const orders = await api('edu/admin/orders');
    const list = byId('orders'); list.replaceChildren();
    if (!orders.length) {
      list.append(document.createTextNode('Zatím nejsou žádné objednávky.'));
      return;
    }
    for (const order of orders) {
      const row = document.createElement('div'); row.className = 'item';
      const text = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = 'Objednávka č. ' + order.order_number + ' · ' + (order.total_minor / 100).toFixed(2) + ' ' + order.currency;
      const small = document.createElement('small');
      small.textContent = order.status + ' · ' + order.payment_method + ' · ' + order.customer_email;
      text.append(strong, small);
      row.append(text);
      if (order.payment_method === 'bank_transfer' && ['pending_payment','payment_review'].includes(order.status)) {
        const confirm = document.createElement('button');
        confirm.type = 'button'; confirm.className = 'primary'; confirm.textContent = 'Potvrdit přijatou platbu';
        confirm.addEventListener('click', async () => {
          confirm.disabled = true;
          try {
            await api('edu/admin/confirm-transfer', 'POST', { orderId: order.id });
            say('Platba potvrzena a přístup přidělen.');
            await loadOrders();
          } catch (e) { say(e?.message || 'Platbu se nepodařilo potvrdit.', true); confirm.disabled = false; }
        });
        row.append(confirm);
      }
      list.append(row);
    }
  }

  byId('product-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const id = value('product-id');
      if (id && !uuid(id)) throw new Error('Neplatné ID produktu.');
      let cover_path = value('product-cover-path') || null;
      let sample_path = value('product-sample-path') || null;
      const coverFile = byId('product-cover-file').files[0];
      const sampleFile = byId('product-sample-file').files[0];
      if (coverFile) {
        if (!['image/jpeg','image/png','image/webp'].includes(coverFile.type)) throw new Error('Obálka musí být JPG, PNG nebo WebP.');
        cover_path = await globalThis.CzechlyCloud.eduUploadPreview(coverFile);
      }
      if (sampleFile) {
        if (sampleFile.type !== 'application/pdf') throw new Error('Ukázka musí být PDF.');
        sample_path = await globalThis.CzechlyCloud.eduUploadPreview(sampleFile);
      }
      const payload = {
        ...(id ? { id } : {}),
        cover_path,
        sample_path,
        kind: value('product-kind'),
        slug: value('product-slug'),
        level: value('product-level') || null,
        status: value('product-status'),
        sort_order: Number(value('product-sort') || 0),
        title: Object.fromEntries(['cs','ru','uk','en'].map(l => [l, value('title-'+l)]).filter(x => x[1])),
        description: Object.fromEntries(['cs','ru','uk','en'].map(l => [l, value('desc-'+l)]).filter(x => x[1]))
      };
      if (!Number.isInteger(payload.sort_order)) throw new Error('Pořadí musí být celé číslo.');
      await api('edu/admin/save-product', 'POST', payload);
      say('Produkt uložen.'); await loadProducts();
    } catch (e) { say(e?.message || 'Produkt se nepodařilo uložit.', true); }
  });

  byId('reset-product').addEventListener('click', () => {
    byId('product-form').reset();
    byId('product-id').value = '';
    byId('product-sort').value = '0';
    byId('product-cover-path').value = '';
    byId('product-sample-path').value = '';
    byId('product-cover-file').value = '';
    byId('product-sample-file').value = '';
  });

  byId('price-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const amount = Number(value('price-amount'));
      if (!uuid(value('price-product')) || !Number.isFinite(amount) || amount < 0 || Math.round(amount*100) > Number.MAX_SAFE_INTEGER)
        throw new Error('Zkontroluj ID produktu a cenu.');
      await api('edu/admin/save-price','POST',{
        product_id:value('price-product'),currency:value('price-currency'),
        amount_minor:Math.round(amount*100)
      });
      say('Cena uložena.');
    } catch(e) { say(e?.message || 'Cenu se nepodařilo uložit.', true); }
  });

  byId('asset-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const productId = value('asset-product');
      if (!uuid(productId)) throw new Error('Zadej platné ID produktu.');
      const pdf = byId('asset-pdf').files[0], audio = byId('asset-audio').files[0];
      if (!pdf && !audio) throw new Error('Vyber PDF nebo audio soubor.');
      const paths = { product_id: productId };
      if (pdf) {
        if (pdf.type !== 'application/pdf') throw new Error('Plná kniha musí být PDF.');
        paths.full_content_path = await globalThis.CzechlyCloud.eduUpload(pdf);
      }
      if (audio) {
        if (!audio.type.startsWith('audio/')) throw new Error('Vyber audio soubor.');
        paths.audio_path = await globalThis.CzechlyCloud.eduUpload(audio);
      }
      await api('edu/admin/save-assets','POST',paths);
      say('Soubor uložen do privátního úložiště.');
      byId('asset-form').reset();
    } catch(e) { say(e?.message || 'Soubor se nepodařilo nahrát.', true); }
  });

  byId('bank-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const payload = {
        currency:value('bank-currency'), account_holder:value('bank-holder'),
        bank_name:value('bank-name') || null, iban:value('bank-iban'),
        bic:value('bank-bic') || null, enabled:byId('bank-enabled').checked,
        instructions:Object.fromEntries(['cs','ru','uk','en'].map(l=>[l,value('bank-instructions-'+l)]).filter(x=>x[1]))
      };
      await api('edu/admin/save-payment-settings','POST',payload);
      say('Bankovní údaje uloženy. Převody v této měně jsou ' + (payload.enabled ? 'aktivní.' : 'vypnuté.'));
    } catch(e) { say(e?.message || 'Bankovní údaje se nepodařilo uložit.', true); }
  });

  byId('grant-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      if (!uuid(value('grant-user')) || !uuid(value('grant-book'))) throw new Error('Zadej platná UUID.');
      await api('edu/admin/grant','POST',{user_id:value('grant-user'),book_id:value('grant-book')});
      say('Trvalý přístup byl přidělen.');
    } catch(e) { say(e?.message || 'Přístup se nepodařilo přidělit.', true); }
  });

  byId('revoke-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      if (!uuid(value('revoke-id'))) throw new Error('Zadej platné ID oprávnění.');
      await api('edu/admin/revoke','POST',{grant_id:value('revoke-id')});
      say('Přístup byl odebrán.');
    } catch(e) { say(e?.message || 'Přístup se nepodařilo odebrat.', true); }
  });

  async function loadBundleItems() {
    const [items, products] = await Promise.all([api('edu/admin/bundle-items'), api('edu/admin/products')]);
    const list = byId('bundle-items'); list.replaceChildren();
    const names = new Map(products.map(p => [p.id, titleOf(p)]));
    for (const item of items) {
      const row = document.createElement('div'); row.className = 'item';
      const text = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = (names.get(item.bundle_id) || item.bundle_id) + ' ← ' + (names.get(item.book_id) || item.book_id);
      const small = document.createElement('small');
      small.textContent = 'Balíček: ' + item.bundle_id + ' · Kniha: ' + item.book_id;
      text.append(strong, small);
      const remove = document.createElement('button'); remove.type = 'button';
      remove.className = 'secondary'; remove.textContent = 'Odebrat';
      remove.addEventListener('click', async () => {
        remove.disabled = true;
        try {
          await api('edu/admin/remove-bundle-item','POST',item);
          say('Kniha odebrána z balíčku.'); await loadBundleItems();
        } catch(e) { say(e?.message || 'Položku se nepodařilo odebrat.', true); remove.disabled = false; }
      });
      row.append(text,remove); list.append(row);
    }
    if (!items.length) list.append(document.createTextNode('Zatím nejsou vytvořené žádné vazby balíčků.'));
  }

  byId('bundle-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const bundle_id = value('bundle-id'), book_id = value('bundle-book-id');
      if (!uuid(bundle_id) || !uuid(book_id) || bundle_id === book_id) throw new Error('Zadej dvě různá platná UUID.');
      await api('edu/admin/add-bundle-item','POST',{bundle_id,book_id});
      say('Kniha byla přidána do balíčku.'); await loadBundleItems();
    } catch(e) { say(e?.message || 'Položku se nepodařilo přidat.', true); }
  });

  (async () => {
    try {
      const user = await api('me');
      if (!['admin','editor'].includes(user?.role)) {
        byId('denied').hidden = false;
        return;
      }
      byId('admin').hidden = false;
      if (user.role === 'admin') {
        byId('bank-currency').addEventListener('change', () => loadBankSettings().catch(e => say(e?.message || 'Bankovní údaje se nepodařilo načíst.', true)));
        await loadBankSettings();
        byId('bank-panel').hidden = false;
        byId('orders-panel').hidden = false;
        byId('grant-panel').hidden = false;
      }
      await loadProducts();
      await loadOrders();
      await loadBundleItems();
    } catch {
      byId('denied').hidden = false;
    }
  })();
})();
