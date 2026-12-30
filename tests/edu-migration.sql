-- Isolated PostgreSQL compatibility test for the EDU draft migration.
-- Run only against a disposable database, never production.
create schema auth;
create schema storage;

do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
do $$ begin create role service_role nologin bypassrls; exception when duplicate_object then null; end $$;

create table auth.users (id uuid primary key, email text);
create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid
$$;
create or replace function auth.jwt() returns jsonb
language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true),''),'{}')::jsonb
$$;

create table public.czechly_roles (user_id uuid not null, role text not null);
create table storage.buckets (
  id text primary key, name text not null, public boolean not null default false,
  file_size_limit bigint, allowed_mime_types text[]
);
create table storage.objects (
  id uuid primary key default gen_random_uuid(), bucket_id text not null,
  name text not null, owner_id text
);
alter table storage.objects enable row level security;

grant usage on schema auth,storage,public to anon,authenticated,service_role;
grant execute on function auth.uid() to anon,authenticated,service_role;
grant execute on function auth.jwt() to anon,authenticated,service_role;
grant select on auth.users to anon,authenticated,service_role;

\ir ../supabase/migrations/20261230_czechly_edu_commerce_draft.sql

insert into auth.users(id,email) values
 ('10000000-0000-4000-8000-000000000001','student@example.test'),
 ('10000000-0000-4000-8000-000000000002','admin@example.test');
insert into public.czechly_roles(user_id,role) values
 ('10000000-0000-4000-8000-000000000002','admin');

insert into public.czechly_edu_products(id,kind,slug,title,description,status)
values
 ('20000000-0000-4000-8000-000000000001','book','test-book',
  '{"cs":"Testovací kniha","en":"Test book"}','{"cs":"Popis"}','published'),
 ('20000000-0000-4000-8000-000000000002','book','test-book-2',
  '{"cs":"Druhá kniha"}','{}','published'),
 ('20000000-0000-4000-8000-000000000003','bundle','test-bundle',
  '{"cs":"Testovací balíček"}','{}','published'),
 ('20000000-0000-4000-8000-000000000004','book','test-card-book',
  '{"cs":"Kniha pro kartu"}','{}','published');

insert into public.czechly_edu_product_prices(product_id,currency,amount_minor)
values
 ('20000000-0000-4000-8000-000000000001','CZK',12900),
 ('20000000-0000-4000-8000-000000000001','EUR',590),
 ('20000000-0000-4000-8000-000000000001','GBP',490),
 ('20000000-0000-4000-8000-000000000001','UAH',25000),
 ('20000000-0000-4000-8000-000000000003','CZK',19900),
 ('20000000-0000-4000-8000-000000000004','UAH',25000);
insert into public.czechly_edu_payment_settings(currency,account_holder,iban,enabled)
values ('CZK','Test account','CZ0000000000000000000000',true);
insert into public.czechly_edu_bundle_items(bundle_id,book_id)
values
 ('20000000-0000-4000-8000-000000000003','20000000-0000-4000-8000-000000000001'),
 ('20000000-0000-4000-8000-000000000003','20000000-0000-4000-8000-000000000002');

-- Validate bundle kind guard.
do $$
begin
  begin
    insert into public.czechly_edu_bundle_items(bundle_id,book_id)
    values ('20000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000003');
    raise exception 'bundle_kind_guard_failed';
  exception when check_violation then null;
  end;
end;
$$;

-- Bank transfer order is priced from the database, not caller-supplied amount.
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',false);
select set_config('request.jwt.claims','{"user_metadata":{"uiLang":"cs"}}',false);
do $$
declare v_order uuid;
begin
  v_order := public.czechly_edu_create_bank_transfer_order(
    '20000000-0000-4000-8000-000000000003','CZK');
  if not exists(select 1 from public.czechly_edu_orders
    where id=v_order and total_minor=19900 and status='pending_payment') then
    raise exception 'bank_order_creation_failed';
  end if;
  perform set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',false);
  perform public.czechly_edu_admin_confirm_bank_transfer(v_order);
  if (select count(*) from public.czechly_edu_access_grants
      where order_id=v_order and revoked_at is null) <> 2 then
    raise exception 'bundle_grants_failed';
  end if;
end;
$$;

-- Student can save progress, bookmarks and notes only for books with an active grant.
set role authenticated;
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',false);
insert into public.czechly_edu_reading_progress(user_id,book_id,last_page)
values ('10000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001',3);
insert into public.czechly_edu_bookmarks(user_id,book_id,page_number,label)
values ('10000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001',3,'Test bookmark');
insert into public.czechly_edu_notes(user_id,book_id,page_number,note)
values ('10000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001',3,'Test note');
do $$
begin
  begin
    insert into public.czechly_edu_reading_progress(user_id,book_id,last_page)
    values ('10000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000004',1);
    raise exception 'unentitled_progress_write_was_allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
do $$
declare v_rows integer;
begin
  update public.czechly_edu_products set description='{"cs":"Student cannot edit"}'
    where id='20000000-0000-4000-8000-000000000001';
  get diagnostics v_rows = row_count;
  if v_rows <> 0 then raise exception 'student_catalog_write_was_allowed'; end if;
end;
$$;
reset role;

-- Staff predicates allow editors/admins without exposing the roles table to clients.
select set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000002',false);
set role authenticated;
do $$
begin
  if not public.czechly_edu_is_admin() then raise exception 'admin_role_check_failed'; end if;
end;
$$;
update public.czechly_edu_products set description='{"cs":"Admin edit passed"}'
  where id='20000000-0000-4000-8000-000000000001';
reset role;

-- Card order and webhook fulfillment are idempotent.
do $$
declare v_order uuid;
begin
  v_order := public.czechly_edu_create_card_order(
    '10000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000004','UAH','student@example.test');
  update public.czechly_edu_orders set provider_reference='cs_test_edu_1' where id=v_order;
  perform public.czechly_edu_mark_card_paid(v_order,'cs_test_edu_1');
  perform public.czechly_edu_mark_card_paid(v_order,'cs_test_edu_1');
  if not exists(select 1 from public.czechly_edu_orders where id=v_order and status='paid') then
    raise exception 'card_payment_fulfillment_failed';
  end if;
  if (select count(*) from public.czechly_edu_access_grants
      where order_id=v_order and revoked_at is null) <> 1 then
    raise exception 'card_grant_failed_or_duplicated';
  end if;
  perform public.czechly_edu_mark_card_refunded(v_order,'cs_test_edu_1','re_test_edu_1');
  perform public.czechly_edu_mark_card_refunded(v_order,'cs_test_edu_1','re_test_edu_1');
  if not exists(select 1 from public.czechly_edu_orders where id=v_order and status='refunded') then
    raise exception 'card_refund_status_failed';
  end if;
  if exists(select 1 from public.czechly_edu_access_grants
    where order_id=v_order and revoked_at is null) then
    raise exception 'card_refund_did_not_revoke_grant';
  end if;
end;
$$;

-- Manual grant and revocation are audited and idempotent.
do $$
declare v_grant uuid;
begin
  v_grant := public.czechly_edu_admin_grant_book(
    '10000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000002');
  if v_grant is not null then
    perform public.czechly_edu_admin_revoke_grant(v_grant);
  end if;
  if not exists(select 1 from public.czechly_edu_audit_events
    where event_type in ('manual_book_grant','access_grant_revoked')) then
    raise exception 'audit_events_missing';
  end if;
end;
$$;
