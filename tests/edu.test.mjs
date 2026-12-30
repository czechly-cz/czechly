import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = path => fs.readFileSync(path, 'utf8');
const page = read('apps/web/public/edu/index.html');
const adminPage = read('apps/web/public/edu/admin.html');
const client = read('apps/web/public/cloud.js');
const eduClient = read('apps/web/public/edu/edu.js');
const adminClient = read('apps/web/public/edu/admin.js');
const readerClient = read('apps/web/public/edu/reader.js').replace(/^import .*;\s*/m, '');
const readerPage = read('apps/web/public/edu/reader.html');
const schema = read('supabase/migrations/20261230_czechly_edu_commerce_draft.sql');
const contentFunction = read('supabase/functions/czechly-edu-content/index.ts');
const checkoutFunction = read('supabase/functions/czechly-edu-stripe-checkout/index.ts');
const webhookFunction = read('supabase/functions/czechly-edu-stripe-webhook/index.ts');

test('EDU browser scripts parse', () => {
  for (const source of [client, eduClient, adminClient, readerClient]) {
    assert.doesNotThrow(() => new vm.Script(source));
  }
});

test('EDU public page has four languages and loads shared Czechly Auth client', () => {
  for (const lang of ['cs','ru','uk','en']) assert.match(page, new RegExp('value="' + lang + '"'));
  assert.match(page, /id="edu-language"/);
  assert.match(page, /src="\/cloud\.js\?v=74"/);
  assert.match(page, /src="\/edu\/edu\.js\?v=1"/);
  assert.match(eduClient, /CzechlyCloud\.api/);
  assert.match(eduClient, /czechly_edu_language/);
  assert.match(eduClient, /sample_path/);
  assert.match(client, /eduUploadPreview/);
});

test('admin page is excluded from search and uses staff-role checks', () => {
  assert.match(adminPage, /noindex,nofollow/);
  assert.match(adminClient, /\['admin','editor'\]\.includes\(user\?\.role\)/);
  assert.match(client, /u\?\.role!=='admin'/);
});

test('EDU schema keeps private assets separate and restricts writes by role', () => {
  assert.match(schema, /czechly_edu_private_assets/);
  assert.match(schema, /czechly-edu-previews/);
  assert.match(schema, /public=true/);
  assert.match(schema, /public=false/);
  assert.match(schema, /r\.role in \('admin','editor'\)/);
  assert.match(schema, /r\.role='admin'/);
  assert.match(schema, /czechly_edu_create_bank_transfer_order/);
  assert.match(schema, /czechly_edu_create_card_order/);
  assert.match(schema, /czechly_edu_mark_card_paid/);
  assert.match(schema, /czechly_edu_mark_card_refunded/);
  assert.match(schema, /on conflict \(user_id,book_id\) where revoked_at is null do nothing/);
});

test('full book and audio URLs require an active grant and are short-lived', () => {
  assert.match(contentFunction, /auth\.getUser\(token\)/);
  assert.match(contentFunction, /czechly_edu_access_grants/);
  assert.match(contentFunction, /revoked_at/);
  assert.match(contentFunction, /createSignedUrl\(objectPath, expiresIn\)/);
  assert.match(contentFunction, /const expiresIn = 1800/);
});

test('Stripe checkout is server-priced and webhook signature verified', () => {
  assert.match(checkoutFunction, /czechly_edu_create_card_order/);
  assert.match(checkoutFunction, /price\.amount_minor/);
  assert.match(checkoutFunction, /idempotencyKey/);
  assert.match(checkoutFunction, /payment_method_types: \["card"\]/);
  assert.match(webhookFunction, /constructEventAsync/);
  assert.match(webhookFunction, /stripe-signature/);
  assert.match(webhookFunction, /payment_status !== "paid"/);
  assert.match(webhookFunction, /czechly_edu_mark_card_paid/);
  assert.match(webhookFunction, /charge.refunded/);
  assert.match(webhookFunction, /czechly_edu_mark_card_refunded/);
});

test('online reader persists progress, bookmarks and notes without a download control', () => {
  assert.match(readerPage, /id="page-canvas"/);
  assert.match(readerPage, /reader\.js/);
  assert.match(readerClient, /pdfjsLib\.getDocument/);
  assert.match(readerClient, /edu\/progress/);
  assert.match(readerClient, /edu\/bookmarks/);
  assert.match(readerClient, /edu\/notes\/save/);
  assert.doesNotMatch(readerPage, /download/i);
});

test('no service-role or live Stripe secrets are embedded in public browser files', () => {
  for (const source of [client, eduClient, adminClient, page, adminPage]) {
    assert.doesNotMatch(source, /SUPABASE_SERVICE_ROLE_KEY|sk_live_[A-Za-z0-9]+|whsec_[A-Za-z0-9]+/);
  }
});
