-- Czechly EDU commerce and permanent library access foundation.
-- Apply only after reviewing against the production Supabase project.
-- Full files remain in a private bucket; browser clients never receive service-role access.

begin;

create table if not exists public.edu_publications (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 5000),
  language text not null default 'cs' check (language in ('cs','en','uk','ru')),
  level text,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);

create table if not exists public.edu_assets (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.edu_publications(id) on delete cascade,
  asset_kind text not null check (asset_kind in ('pdf','audio','cover','supplement')),
  access_level text not null default 'full' check (access_level in ('preview','full')),
  storage_path text not null unique check (storage_path !~ '^/|\.\.|^https?://'),
  mime_type text not null,
  byte_size bigint check (byte_size is null or byte_size > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.edu_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  product_kind text not null check (product_kind in ('book','bundle')),
  publication_id uuid references public.edu_publications(id) on delete restrict,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 5000),
  price_minor integer not null check (price_minor >= 0),
  currency char(3) not null default 'CZK' check (currency = 'CZK'),
  active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((product_kind = 'book' and publication_id is not null) or
         (product_kind = 'bundle' and publication_id is null))
);

create table if not exists public.edu_bundle_items (
  bundle_product_id uuid not null references public.edu_products(id) on delete cascade,
  publication_id uuid not null references public.edu_publications(id) on delete restrict,
  primary key (bundle_product_id, publication_id)
);

create table if not exists public.edu_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'pending_payment'
    check (status in ('pending_payment','paid','cancelled','refunded')),
  payment_method text not null check (payment_method in ('card','bank_transfer')),
  payment_provider text,
  provider_reference text,
  bank_transfer_reference text,
  currency char(3) not null default 'CZK' check (currency = 'CZK'),
  total_amount_minor integer not null check (total_amount_minor >= 0),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  cancelled_at timestamptz,
  refunded_at timestamptz,
  check ((status <> 'paid') or paid_at is not null)
);

create unique index if not exists edu_orders_provider_reference_uq
  on public.edu_orders(payment_provider, provider_reference)
  where provider_reference is not null;

create table if not exists public.edu_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.edu_orders(id) on delete cascade,
  product_id uuid references public.edu_products(id) on delete set null,
  product_title_snapshot text not null,
  unit_amount_minor integer not null check (unit_amount_minor >= 0),
  quantity integer not null default 1 check (quantity > 0),
  line_total_minor integer not null check (line_total_minor >= 0)
);

create table if not exists public.edu_access_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  publication_id uuid not null references public.edu_publications(id) on delete restrict,
  source text not null check (source in ('purchase','admin_grant','migration')),
  order_id uuid references public.edu_orders(id) on delete restrict,
  granted_by uuid references auth.users(id) on delete set null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  check ((source = 'purchase' and order_id is not null) or
         (source <> 'purchase'))
);

create unique index if not exists edu_access_grants_one_active_uq
  on public.edu_access_grants(user_id, publication_id)
  where revoked_at is null;

create table if not exists public.edu_audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null check (char_length(event_type) between 1 and 100),
  entity_type text not null check (char_length(entity_type) between 1 and 100),
  entity_id text,
  details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);

create index if not exists edu_assets_publication_idx
  on public.edu_assets(publication_id, sort_order);
create index if not exists edu_products_active_idx
  on public.edu_products(active, sort_order);
create index if not exists edu_orders_user_created_idx
  on public.edu_orders(user_id, created_at desc);
create index if not exists edu_grants_user_idx
  on public.edu_access_grants(user_id, publication_id)
  where revoked_at is null;
create index if not exists edu_audit_created_idx
  on public.edu_audit_events(created_at desc);

alter table public.edu_publications enable row level security;
alter table public.edu_assets enable row level security;
alter table public.edu_products enable row level security;
alter table public.edu_bundle_items enable row level security;
alter table public.edu_orders enable row level security;
alter table public.edu_order_items enable row level security;
alter table public.edu_access_grants enable row level security;
alter table public.edu_audit_events enable row level security;

-- Public catalogue metadata; publication files remain private in Storage.
grant select on public.edu_publications, public.edu_products,
  public.edu_bundle_items to anon, authenticated;
grant select on public.edu_assets to anon, authenticated;
grant select on public.edu_orders, public.edu_order_items,
  public.edu_access_grants, public.edu_audit_events to authenticated;

drop policy if exists edu_publications_published_read on public.edu_publications;
create policy edu_publications_published_read on public.edu_publications
  for select to anon, authenticated
  using (status = 'published' and published_at <= now());

drop policy if exists edu_publications_staff_all on public.edu_publications;
create policy edu_publications_staff_all on public.edu_publications
  for all to authenticated
  using (exists (select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')))
  with check (exists (select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')));

drop policy if exists edu_assets_preview_read on public.edu_assets;
create policy edu_assets_preview_read on public.edu_assets
  for select to anon, authenticated
  using (access_level = 'preview' and exists (
    select 1 from public.edu_publications p
    where p.id = publication_id and p.status = 'published' and p.published_at <= now()
  ));

drop policy if exists edu_assets_grant_read on public.edu_assets;
create policy edu_assets_grant_read on public.edu_assets
  for select to authenticated
  using (access_level = 'full' and exists (
    select 1 from public.edu_access_grants g
    where g.publication_id = publication_id
      and g.user_id = (select auth.uid()) and g.revoked_at is null
  ));

drop policy if exists edu_assets_staff_all on public.edu_assets;
create policy edu_assets_staff_all on public.edu_assets
  for all to authenticated
  using (exists (select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')))
  with check (exists (select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')));

drop policy if exists edu_products_active_read on public.edu_products;
create policy edu_products_active_read on public.edu_products
  for select to anon, authenticated
  using (active and (
    (product_kind = 'book' and exists (
      select 1 from public.edu_publications p
      where p.id = publication_id and p.status = 'published' and p.published_at <= now()
    ))
    or (product_kind = 'bundle' and exists (
      select 1 from public.edu_bundle_items bi
      join public.edu_publications p on p.id = bi.publication_id
      where bi.bundle_product_id = id and p.status = 'published' and p.published_at <= now()
    ))
  ));

drop policy if exists edu_products_staff_all on public.edu_products;
create policy edu_products_staff_all on public.edu_products
  for all to authenticated
  using (exists (select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')))
  with check (exists (select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')));

drop policy if exists edu_bundle_items_public_read on public.edu_bundle_items;
create policy edu_bundle_items_public_read on public.edu_bundle_items
  for select to anon, authenticated
  using (exists (
    select 1 from public.edu_products pr
    where pr.id = bundle_product_id and pr.product_kind = 'bundle' and pr.active
  ));

drop policy if exists edu_bundle_items_staff_all on public.edu_bundle_items;
create policy edu_bundle_items_staff_all on public.edu_bundle_items
  for all to authenticated
  using (exists (select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')))
  with check (exists (select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')));

drop policy if exists edu_orders_owner_or_staff_read on public.edu_orders;
create policy edu_orders_owner_or_staff_read on public.edu_orders
  for select to authenticated
  using (user_id = (select auth.uid()) or exists (
    select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ));

drop policy if exists edu_order_items_owner_or_staff_read on public.edu_order_items;
create policy edu_order_items_owner_or_staff_read on public.edu_order_items
  for select to authenticated
  using (exists (
    select 1 from public.edu_orders o
    where o.id = order_id and (
      o.user_id = (select auth.uid()) or exists (
        select 1 from public.czechly_roles r
        where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
      )
    )
  ));

drop policy if exists edu_access_grants_owner_or_staff_read on public.edu_access_grants;
create policy edu_access_grants_owner_or_staff_read on public.edu_access_grants
  for select to authenticated
  using (user_id = (select auth.uid()) or exists (
    select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ));

drop policy if exists edu_audit_events_staff_read on public.edu_audit_events;
create policy edu_audit_events_staff_read on public.edu_audit_events
  for select to authenticated
  using (exists (select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')));

-- No direct client writes to orders, payments, grants, or audit events.
-- Fulfilment, refunds, and signed URLs must run in a trusted server/Edge Function
-- after verifying the Supabase JWT and payment-provider webhook signature.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'czechly-edu-private',
  'czechly-edu-private',
  false,
  104857600,
  array['application/pdf','audio/mpeg','audio/mp4','audio/wav','audio/ogg']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists edu_private_storage_staff_read on storage.objects;
create policy edu_private_storage_staff_read on storage.objects
  for select to authenticated
  using (bucket_id = 'czechly-edu-private' and exists (
    select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ));

drop policy if exists edu_private_storage_staff_insert on storage.objects;
create policy edu_private_storage_staff_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'czechly-edu-private' and exists (
    select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ));

drop policy if exists edu_private_storage_staff_update on storage.objects;
create policy edu_private_storage_staff_update on storage.objects
  for update to authenticated
  using (bucket_id = 'czechly-edu-private' and exists (
    select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ))
  with check (bucket_id = 'czechly-edu-private' and exists (
    select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ));

drop policy if exists edu_private_storage_staff_delete on storage.objects;
create policy edu_private_storage_staff_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'czechly-edu-private' and exists (
    select 1 from public.czechly_roles r
    where r.user_id = (select auth.uid()) and r.role in ('admin','editor')
  ));

commit;
