-- DRAFT ONLY: review and test against a disposable Supabase project before applying.
-- This migration is not applied to production. Keep private book/audio object paths
-- separate from public catalogue metadata. Purchases are fulfilled only by trusted SQL
-- functions; card payments require a separately implemented, verified provider webhook.

begin;

create table if not exists public.czechly_edu_products (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('book','bundle')),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,100}$'),
  title jsonb not null check (jsonb_typeof(title)='object'),
  description jsonb not null default '{}'::jsonb check (jsonb_typeof(description)='object'),
  cover_path text,
  sample_path text,
  level text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Full book and audio object names are never exposed by the public catalogue.
create table if not exists public.czechly_edu_private_assets (
  product_id uuid primary key references public.czechly_edu_products(id) on delete cascade,
  full_content_path text,
  audio_path text,
  updated_at timestamptz not null default now(),
  check (full_content_path is not null or audio_path is not null)
);

create table if not exists public.czechly_edu_product_prices (
  product_id uuid not null references public.czechly_edu_products(id) on delete cascade,
  currency char(3) not null check (currency in ('UAH','CZK','EUR','GBP')),
  amount_minor bigint not null check (amount_minor >= 0),
  compare_at_minor bigint check (compare_at_minor is null or compare_at_minor >= amount_minor),
  updated_at timestamptz not null default now(),
  primary key (product_id,currency)
);

-- Public bank-transfer instructions are configured by the owner, never hard-coded.
create table if not exists public.czechly_edu_payment_settings (
  currency char(3) primary key check (currency in ('UAH','CZK','EUR','GBP')),
  account_holder text not null,
  iban text not null,
  bic text,
  bank_name text,
  instructions jsonb not null default '{}'::jsonb,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.czechly_edu_bundle_items (
  bundle_id uuid not null references public.czechly_edu_products(id) on delete cascade,
  book_id uuid not null references public.czechly_edu_products(id) on delete restrict,
  primary key (bundle_id,book_id),
  check (bundle_id <> book_id)
);

create or replace function public.czechly_edu_validate_bundle_item()
returns trigger
language plpgsql
set search_path=public,pg_temp
as $$
declare v_bundle_kind text; v_book_kind text;
begin
  select kind into v_bundle_kind from public.czechly_edu_products where id=new.bundle_id;
  select kind into v_book_kind from public.czechly_edu_products where id=new.book_id;
  if v_bundle_kind is distinct from 'bundle' or v_book_kind is distinct from 'book' then
    raise exception 'bundle_must_contain_books_only' using errcode='23514';
  end if;
  return new;
end;
$$;
drop trigger if exists czechly_edu_bundle_item_kind_check on public.czechly_edu_bundle_items;
create trigger czechly_edu_bundle_item_kind_check
  before insert or update on public.czechly_edu_bundle_items
  for each row execute function public.czechly_edu_validate_bundle_item();

create table if not exists public.czechly_edu_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  order_number bigint generated always as identity unique,
  currency char(3) not null check (currency in ('UAH','CZK','EUR','GBP')),
  subtotal_minor bigint not null check (subtotal_minor >= 0),
  total_minor bigint not null check (total_minor >= 0 and total_minor = subtotal_minor),
  status text not null default 'pending_payment'
    check (status in ('pending_payment','payment_review','paid','cancelled','refunded')),
  payment_method text not null check (payment_method in ('bank_transfer','card')),
  payment_provider text check (payment_provider in ('stripe')),
  provider_reference text,
  payment_url text,
  customer_email text not null,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  cancelled_at timestamptz
);

create table if not exists public.czechly_edu_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.czechly_edu_orders(id) on delete cascade,
  product_id uuid references public.czechly_edu_products(id) on delete set null,
  product_kind text not null check (product_kind in ('book','bundle')),
  product_slug text not null,
  title_snapshot text not null,
  quantity integer not null default 1 check (quantity = 1),
  unit_amount_minor bigint not null check (unit_amount_minor >= 0),
  line_total_minor bigint not null check (line_total_minor = unit_amount_minor),
  currency char(3) not null check (currency in ('UAH','CZK','EUR','GBP'))
);

create table if not exists public.czechly_edu_access_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.czechly_edu_products(id) on delete restrict,
  order_id uuid references public.czechly_edu_orders(id) on delete set null,
  granted_by uuid references auth.users(id) on delete set null,
  source text not null check (source in ('purchase','bundle','manual','promotion')),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table if not exists public.czechly_edu_reading_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.czechly_edu_products(id) on delete cascade,
  last_page integer not null default 1 check (last_page >= 1),
  updated_at timestamptz not null default now(),
  primary key(user_id,book_id)
);

create table if not exists public.czechly_edu_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.czechly_edu_products(id) on delete cascade,
  page_number integer not null check (page_number >= 1),
  label text not null default '',
  created_at timestamptz not null default now(),
  unique(user_id,book_id,page_number)
);

create table if not exists public.czechly_edu_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  book_id uuid not null references public.czechly_edu_products(id) on delete cascade,
  page_number integer not null check (page_number >= 1),
  note text not null check (length(trim(note)) between 1 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.czechly_edu_audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  target_type text not null,
  target_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists czechly_edu_products_status_idx
  on public.czechly_edu_products(status,sort_order);
create index if not exists czechly_edu_orders_user_created_idx
  on public.czechly_edu_orders(user_id,created_at desc);
create index if not exists czechly_edu_grants_user_idx
  on public.czechly_edu_access_grants(user_id) where revoked_at is null;
create unique index if not exists czechly_edu_one_active_grant
  on public.czechly_edu_access_grants(user_id,book_id) where revoked_at is null;
create index if not exists czechly_edu_audit_created_idx
  on public.czechly_edu_audit_events(created_at desc);

alter table public.czechly_edu_products enable row level security;
alter table public.czechly_edu_private_assets enable row level security;
alter table public.czechly_edu_product_prices enable row level security;
alter table public.czechly_edu_bundle_items enable row level security;
alter table public.czechly_edu_payment_settings enable row level security;
alter table public.czechly_edu_orders enable row level security;
alter table public.czechly_edu_order_items enable row level security;
alter table public.czechly_edu_access_grants enable row level security;
alter table public.czechly_edu_reading_progress enable row level security;
alter table public.czechly_edu_bookmarks enable row level security;
alter table public.czechly_edu_notes enable row level security;
alter table public.czechly_edu_audit_events enable row level security;

revoke all on public.czechly_edu_products,public.czechly_edu_private_assets,
  public.czechly_edu_product_prices,public.czechly_edu_payment_settings,public.czechly_edu_bundle_items,
  public.czechly_edu_orders,public.czechly_edu_order_items,
  public.czechly_edu_access_grants,public.czechly_edu_reading_progress,public.czechly_edu_bookmarks,public.czechly_edu_notes,public.czechly_edu_audit_events
  from anon,authenticated;

grant select,insert,update,delete on public.czechly_edu_products,
  public.czechly_edu_private_assets,public.czechly_edu_product_prices,
  public.czechly_edu_bundle_items,public.czechly_edu_payment_settings to authenticated;
grant select on public.czechly_edu_products,public.czechly_edu_product_prices,
  public.czechly_edu_bundle_items,public.czechly_edu_payment_settings to anon;
grant select on public.czechly_edu_orders,public.czechly_edu_order_items,
  public.czechly_edu_access_grants to authenticated;
grant select,insert,update,delete on public.czechly_edu_reading_progress,
  public.czechly_edu_bookmarks,public.czechly_edu_notes to authenticated;
grant select on public.czechly_edu_audit_events to authenticated;
grant usage,select on sequence public.czechly_edu_audit_events_id_seq to authenticated;

-- Public catalogue only. Private object paths live in a separate staff-only table.
create policy edu_products_public_catalog on public.czechly_edu_products
  for select to anon,authenticated using (
    status='published' or (kind='book' and exists(
      select 1 from public.czechly_edu_access_grants g
      where g.book_id=czechly_edu_products.id and g.user_id=(select auth.uid()) and g.revoked_at is null)));
create policy edu_products_staff_manage on public.czechly_edu_products
  for all to authenticated
  using (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role in ('admin','editor')))
  with check (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));

create policy edu_private_assets_staff_manage on public.czechly_edu_private_assets
  for all to authenticated
  using (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role in ('admin','editor')))
  with check (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));

create policy edu_prices_public_catalog on public.czechly_edu_product_prices
  for select to anon,authenticated using (
    exists(select 1 from public.czechly_edu_products p
      where p.id=product_id and p.status='published'));
create policy edu_prices_staff_manage on public.czechly_edu_product_prices
  for all to authenticated
  using (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role in ('admin','editor')))
  with check (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));

create policy edu_payment_settings_public_read on public.czechly_edu_payment_settings
  for select to anon,authenticated using (enabled);
create policy edu_payment_settings_staff_manage on public.czechly_edu_payment_settings
  for all to authenticated
  using (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role='admin'))
  with check (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role='admin'));

create policy edu_bundle_items_public_catalog on public.czechly_edu_bundle_items
  for select to anon,authenticated using (
    exists(select 1 from public.czechly_edu_products b
      where b.id=bundle_id and b.kind='bundle' and b.status='published')
    and exists(select 1 from public.czechly_edu_products book
      where book.id=book_id and book.kind='book' and book.status='published'));
create policy edu_bundle_items_staff_manage on public.czechly_edu_bundle_items
  for all to authenticated
  using (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role in ('admin','editor')))
  with check (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));

create policy edu_orders_owner_or_admin_read on public.czechly_edu_orders
  for select to authenticated using (
    user_id=(select auth.uid()) or exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role='admin'));
create policy edu_order_items_owner_or_admin_read on public.czechly_edu_order_items
  for select to authenticated using (
    exists(select 1 from public.czechly_edu_orders o where o.id=order_id
      and (o.user_id=(select auth.uid()) or exists(select 1 from public.czechly_roles r
        where r.user_id=(select auth.uid()) and r.role='admin'))));
create policy edu_grants_owner_or_admin_read on public.czechly_edu_access_grants
  for select to authenticated using (
    user_id=(select auth.uid()) or exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role='admin'));
create policy edu_progress_owner on public.czechly_edu_reading_progress
  for all to authenticated
  using (user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_access_grants g
    where g.user_id=(select auth.uid()) and g.book_id=czechly_edu_reading_progress.book_id and g.revoked_at is null))
  with check (user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_access_grants g
    where g.user_id=(select auth.uid()) and g.book_id=czechly_edu_reading_progress.book_id and g.revoked_at is null));
create policy edu_bookmarks_owner on public.czechly_edu_bookmarks
  for all to authenticated
  using (user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_access_grants g
    where g.user_id=(select auth.uid()) and g.book_id=czechly_edu_bookmarks.book_id and g.revoked_at is null))
  with check (user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_access_grants g
    where g.user_id=(select auth.uid()) and g.book_id=czechly_edu_bookmarks.book_id and g.revoked_at is null));
create policy edu_notes_owner on public.czechly_edu_notes
  for all to authenticated
  using (user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_access_grants g
    where g.user_id=(select auth.uid()) and g.book_id=czechly_edu_notes.book_id and g.revoked_at is null))
  with check (user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_access_grants g
    where g.user_id=(select auth.uid()) and g.book_id=czechly_edu_notes.book_id and g.revoked_at is null));

create policy edu_audit_admin_read on public.czechly_edu_audit_events
  for select to authenticated using (exists(select 1 from public.czechly_roles r
    where r.user_id=(select auth.uid()) and r.role='admin'));

-- The private bucket is not public. Customers receive content only through a trusted
-- entitlement-checking server/Edge Function that issues a short-lived signed URL.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('czechly-edu-private','czechly-edu-private',false,104857600,
  array['application/pdf','audio/mpeg','audio/mp4','audio/ogg','audio/wav'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('czechly-edu-previews','czechly-edu-previews',true,26214400,
  array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=excluded.file_size_limit,
  allowed_mime_types=excluded.allowed_mime_types;

create policy edu_preview_storage_staff_insert on storage.objects
  for insert to authenticated with check (bucket_id='czechly-edu-previews'
    and exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));
create policy edu_preview_storage_staff_update on storage.objects
  for update to authenticated using (bucket_id='czechly-edu-previews'
    and exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role in ('admin','editor')))
  with check (bucket_id='czechly-edu-previews'
    and exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));
create policy edu_preview_storage_staff_delete on storage.objects
  for delete to authenticated using (bucket_id='czechly-edu-previews'
    and exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));

create policy edu_private_storage_staff_read on storage.objects
  for select to authenticated using (bucket_id='czechly-edu-private'
    and exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));
create policy edu_private_storage_staff_insert on storage.objects
  for insert to authenticated with check (bucket_id='czechly-edu-private'
    and exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));
create policy edu_private_storage_staff_update on storage.objects
  for update to authenticated using (bucket_id='czechly-edu-private'
    and exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role in ('admin','editor')))
  with check (bucket_id='czechly-edu-private'
    and exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));
create policy edu_private_storage_staff_delete on storage.objects
  for delete to authenticated using (bucket_id='czechly-edu-private'
    and exists(select 1 from public.czechly_roles r
      where r.user_id=(select auth.uid()) and r.role in ('admin','editor')));

-- A user may create only a bank-transfer order for a published product. Price and
-- product snapshots are loaded server-side from the catalogue, never from browser input.
create or replace function public.czechly_edu_create_bank_transfer_order(
  p_product_id uuid, p_currency text
) returns uuid
language plpgsql security definer
set search_path=public,pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_email text;
  v_product public.czechly_edu_products%rowtype;
  v_amount bigint;
  v_order_id uuid;
  v_lang text := coalesce(auth.jwt()->'user_metadata'->>'uiLang','cs');
begin
  if v_user_id is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if p_currency not in ('UAH','CZK','EUR','GBP') then
    raise exception 'unsupported_currency' using errcode='22023';
  end if;
  select email into v_email from auth.users where id=v_user_id;
  if v_email is null then raise exception 'verified_account_email_required' using errcode='22023'; end if;
  select * into v_product from public.czechly_edu_products
    where id=p_product_id and status='published' for share;
  if not found then raise exception 'product_unavailable' using errcode='P0002'; end if;
  if not exists(select 1 from public.czechly_edu_payment_settings
    where currency=p_currency and enabled=true) then
    raise exception 'bank_transfer_not_configured_for_currency' using errcode='P0002';
  end if;
  select amount_minor into v_amount from public.czechly_edu_product_prices
    where product_id=p_product_id and currency=p_currency;
  if not found then raise exception 'price_unavailable' using errcode='P0002'; end if;
  if v_amount <= 0 then raise exception 'paid_product_must_have_positive_price' using errcode='22023'; end if;
  if v_product.kind='bundle' and not exists(
    select 1 from public.czechly_edu_bundle_items bi
    join public.czechly_edu_products book on book.id=bi.book_id
    where bi.bundle_id=v_product.id and book.kind='book') then
    raise exception 'bundle_has_no_books' using errcode='22023';
  end if;
  insert into public.czechly_edu_orders
    (user_id,currency,subtotal_minor,total_minor,status,payment_method,customer_email)
  values (v_user_id,p_currency,v_amount,v_amount,'pending_payment','bank_transfer',v_email)
  returning id into v_order_id;
  insert into public.czechly_edu_order_items
    (order_id,product_id,product_kind,product_slug,title_snapshot,quantity,
     unit_amount_minor,line_total_minor,currency)
  values (v_order_id,v_product.id,v_product.kind,v_product.slug,
    coalesce(v_product.title->>v_lang,v_product.title->>'cs',v_product.slug),
    1,v_amount,v_amount,p_currency);
  return v_order_id;
end;
$$;
revoke all on function public.czechly_edu_create_bank_transfer_order(uuid,text) from public,anon;
grant execute on function public.czechly_edu_create_bank_transfer_order(uuid,text) to authenticated;

-- Only an administrator can confirm an incoming bank transfer. This transaction
-- marks the order paid and grants every book in the purchased product/bundle.
create or replace function public.czechly_edu_admin_confirm_bank_transfer(p_order_id uuid)
returns void
language plpgsql security definer
set search_path=public,pg_temp
as $$
declare
  v_actor uuid := auth.uid();
  v_order public.czechly_edu_orders%rowtype;
  v_item public.czechly_edu_order_items%rowtype;
  v_book_id uuid;
begin
  if v_actor is null or not exists(select 1 from public.czechly_roles r
    where r.user_id=v_actor and r.role='admin') then
    raise exception 'administrator_required' using errcode='42501';
  end if;
  select * into v_order from public.czechly_edu_orders
    where id=p_order_id for update;
  if not found then raise exception 'order_not_found' using errcode='P0002'; end if;
  if v_order.payment_method<>'bank_transfer' or v_order.status not in ('pending_payment','payment_review') then
    raise exception 'order_not_confirmable' using errcode='22023';
  end if;
  update public.czechly_edu_orders set status='paid',paid_at=now() where id=v_order.id;
  for v_item in select * from public.czechly_edu_order_items where order_id=v_order.id loop
    if v_item.product_id is null then raise exception 'purchased_product_missing' using errcode='P0002'; end if;
    if v_item.product_kind='book' then
      v_book_id := v_item.product_id;
      insert into public.czechly_edu_access_grants(user_id,book_id,order_id,granted_by,source)
      values(v_order.user_id,v_book_id,v_order.id,v_actor,'purchase')
      on conflict (user_id,book_id) where revoked_at is null do nothing;
    else
      for v_book_id in select book_id from public.czechly_edu_bundle_items where bundle_id=v_item.product_id loop
        insert into public.czechly_edu_access_grants(user_id,book_id,order_id,granted_by,source)
        values(v_order.user_id,v_book_id,v_order.id,v_actor,'bundle')
        on conflict (user_id,book_id) where revoked_at is null do nothing;
      end loop;
    end if;
  end loop;
  insert into public.czechly_edu_audit_events(actor_id,event_type,target_type,target_id,details)
  values(v_actor,'bank_transfer_confirmed','order',v_order.id::text,
    jsonb_build_object('order_number',v_order.order_number));
end;
$$;
revoke all on function public.czechly_edu_admin_confirm_bank_transfer(uuid) from public,anon;
grant execute on function public.czechly_edu_admin_confirm_bank_transfer(uuid) to authenticated;

-- Service-role-only card order creation. Called only after the Edge Function has
-- authenticated the user's Supabase JWT and validated the product/currency.
create or replace function public.czechly_edu_create_card_order(
  p_user_id uuid,p_product_id uuid,p_currency text,p_customer_email text
) returns uuid
language plpgsql security definer
set search_path=public,pg_temp
as $$
declare
  v_product public.czechly_edu_products%rowtype;
  v_amount bigint;
  v_order_id uuid;
  v_lang text := 'cs';
begin
  if p_user_id is null or p_customer_email is null or length(trim(p_customer_email))=0 then
    raise exception 'valid_customer_required' using errcode='22023';
  end if;
  if p_currency not in ('UAH','CZK','EUR','GBP') then
    raise exception 'unsupported_currency' using errcode='22023';
  end if;
  select * into v_product from public.czechly_edu_products
    where id=p_product_id and status='published' for share;
  if not found then raise exception 'product_unavailable' using errcode='P0002'; end if;
  select amount_minor into v_amount from public.czechly_edu_product_prices
    where product_id=p_product_id and currency=p_currency;
  if not found then raise exception 'price_unavailable' using errcode='P0002'; end if;
  if v_product.kind='bundle' and not exists(
    select 1 from public.czechly_edu_bundle_items bi
    join public.czechly_edu_products book on book.id=bi.book_id
    where bi.bundle_id=v_product.id and book.kind='book') then
    raise exception 'bundle_has_no_books' using errcode='22023';
  end if;
  insert into public.czechly_edu_orders
    (user_id,currency,subtotal_minor,total_minor,status,payment_method,payment_provider,customer_email)
  values (p_user_id,p_currency,v_amount,v_amount,'pending_payment','card','stripe',lower(trim(p_customer_email)))
  returning id into v_order_id;
  insert into public.czechly_edu_order_items
    (order_id,product_id,product_kind,product_slug,title_snapshot,quantity,
     unit_amount_minor,line_total_minor,currency)
  values (v_order_id,v_product.id,v_product.kind,v_product.slug,
    coalesce(v_product.title->>v_lang,v_product.title->>'cs',v_product.slug),
    1,v_amount,v_amount,p_currency);
  return v_order_id;
end;
$$;
revoke all on function public.czechly_edu_create_card_order(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.czechly_edu_create_card_order(uuid,uuid,text,text) to service_role;

-- Stripe webhook fulfillment. Execute permission is limited to the service_role used
-- by the signature-verified Edge Function; browser clients cannot mark orders paid.
create or replace function public.czechly_edu_mark_card_paid(p_order_id uuid,p_session_id text)
returns void
language plpgsql security definer
set search_path=public,pg_temp
as $$
declare
  v_order public.czechly_edu_orders%rowtype;
  v_item public.czechly_edu_order_items%rowtype;
  v_book_id uuid;
begin
  select * into v_order from public.czechly_edu_orders
    where id=p_order_id for update;
  if not found then raise exception 'order_not_found' using errcode='P0002'; end if;
  if v_order.payment_method<>'card' or v_order.payment_provider<>'stripe'
     or v_order.provider_reference is distinct from p_session_id then
    raise exception 'payment_session_mismatch' using errcode='22023';
  end if;
  if v_order.status='paid' then return; end if;
  if v_order.status<>'pending_payment' then
    raise exception 'order_not_payable' using errcode='22023';
  end if;
  update public.czechly_edu_orders set status='paid',paid_at=now() where id=v_order.id;
  for v_item in select * from public.czechly_edu_order_items where order_id=v_order.id loop
    if v_item.product_id is null then raise exception 'purchased_product_missing' using errcode='P0002'; end if;
    if v_item.product_kind='book' then
      v_book_id := v_item.product_id;
      insert into public.czechly_edu_access_grants(user_id,book_id,order_id,source)
      values(v_order.user_id,v_book_id,v_order.id,'purchase')
      on conflict (user_id,book_id) where revoked_at is null do nothing;
    else
      for v_book_id in select book_id from public.czechly_edu_bundle_items where bundle_id=v_item.product_id loop
        insert into public.czechly_edu_access_grants(user_id,book_id,order_id,source)
        values(v_order.user_id,v_book_id,v_order.id,'bundle')
        on conflict (user_id,book_id) where revoked_at is null do nothing;
      end loop;
    end if;
  end loop;
  insert into public.czechly_edu_audit_events(actor_id,event_type,target_type,target_id,details)
  values(null,'stripe_payment_confirmed','order',v_order.id::text,
    jsonb_build_object('order_number',v_order.order_number,'stripe_session_id',p_session_id));
end;
$$;
revoke all on function public.czechly_edu_mark_card_paid(uuid,text) from public,anon,authenticated;
grant execute on function public.czechly_edu_mark_card_paid(uuid,text) to service_role;

-- Full card refunds revoke only the access that is not backed by another paid order.
create or replace function public.czechly_edu_mark_card_refunded(
  p_order_id uuid,p_session_id text,p_refund_id text
) returns void
language plpgsql security definer
set search_path=public,pg_temp
as $$
declare
  v_order public.czechly_edu_orders%rowtype;
  v_grant public.czechly_edu_access_grants%rowtype;
begin
  select * into v_order from public.czechly_edu_orders
    where id=p_order_id for update;
  if not found then raise exception 'order_not_found' using errcode='P0002'; end if;
  if v_order.payment_method<>'card' or v_order.payment_provider<>'stripe'
     or v_order.provider_reference is distinct from p_session_id then
    raise exception 'payment_session_mismatch' using errcode='22023';
  end if;
  if v_order.status='refunded' then return; end if;
  if v_order.status<>'paid' then raise exception 'order_not_refundable' using errcode='22023'; end if;
  update public.czechly_edu_orders set status='refunded' where id=v_order.id;

  for v_grant in select * from public.czechly_edu_access_grants
    where order_id=v_order.id and revoked_at is null and source in ('purchase','bundle')
    for update
  loop
    if not exists(
      select 1 from public.czechly_edu_orders o
      join public.czechly_edu_order_items oi on oi.order_id=o.id
      where o.user_id=v_order.user_id and o.id<>v_order.id and o.status='paid'
        and (
          (oi.product_kind='book' and oi.product_id=v_grant.book_id)
          or (oi.product_kind='bundle' and exists(
            select 1 from public.czechly_edu_bundle_items bi
            where bi.bundle_id=oi.product_id and bi.book_id=v_grant.book_id))
        )
    ) then
      update public.czechly_edu_access_grants set revoked_at=now()
        where id=v_grant.id and revoked_at is null;
    end if;
  end loop;

  insert into public.czechly_edu_audit_events(actor_id,event_type,target_type,target_id,details)
  values(null,'stripe_card_refunded','order',v_order.id::text,
    jsonb_build_object('order_number',v_order.order_number,'stripe_session_id',p_session_id,'refund_id',p_refund_id));
end;
$$;
revoke all on function public.czechly_edu_mark_card_refunded(uuid,text,text) from public,anon,authenticated;
grant execute on function public.czechly_edu_mark_card_refunded(uuid,text,text) to service_role;

create or replace function public.czechly_edu_admin_grant_book(p_user_id uuid,p_book_id uuid)
returns uuid
language plpgsql security definer
set search_path=public,pg_temp
as $$
declare v_actor uuid := auth.uid(); v_grant_id uuid;
begin
  if v_actor is null or not exists(select 1 from public.czechly_roles r
    where r.user_id=v_actor and r.role='admin') then
    raise exception 'administrator_required' using errcode='42501';
  end if;
  if not exists(select 1 from public.czechly_edu_products p
    where p.id=p_book_id and p.kind='book') then
    raise exception 'book_not_found' using errcode='P0002';
  end if;
  insert into public.czechly_edu_access_grants(user_id,book_id,granted_by,source)
  values(p_user_id,p_book_id,v_actor,'manual')
  on conflict (user_id,book_id) where revoked_at is null do nothing
  returning id into v_grant_id;
  insert into public.czechly_edu_audit_events(actor_id,event_type,target_type,target_id,details)
  values(v_actor,'manual_book_grant','user',p_user_id::text,jsonb_build_object('book_id',p_book_id));
  return v_grant_id;
end;
$$;
revoke all on function public.czechly_edu_admin_grant_book(uuid,uuid) from public,anon;
grant execute on function public.czechly_edu_admin_grant_book(uuid,uuid) to authenticated;

create or replace function public.czechly_edu_admin_revoke_grant(p_grant_id uuid)
returns void
language plpgsql security definer
set search_path=public,pg_temp
as $$
declare v_actor uuid := auth.uid(); v_user uuid; v_book uuid;
begin
  if v_actor is null or not exists(select 1 from public.czechly_roles r
    where r.user_id=v_actor and r.role='admin') then
    raise exception 'administrator_required' using errcode='42501';
  end if;
  update public.czechly_edu_access_grants set revoked_at=now()
    where id=p_grant_id and revoked_at is null returning user_id,book_id into v_user,v_book;
  if v_user is null then raise exception 'active_grant_not_found' using errcode='P0002'; end if;
  insert into public.czechly_edu_audit_events(actor_id,event_type,target_type,target_id,details)
  values(v_actor,'access_grant_revoked','user',v_user::text,jsonb_build_object('book_id',v_book,'grant_id',p_grant_id));
end;
$$;
revoke all on function public.czechly_edu_admin_revoke_grant(uuid) from public,anon;
grant execute on function public.czechly_edu_admin_revoke_grant(uuid) to authenticated;

commit;
