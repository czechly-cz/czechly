-- Czechly EDU: editorial access only. No payments, public full PDFs or service keys.
begin;
create table if not exists public.czechly_edu_books (
 id text primary key check (id in ('textbook','workbook','dictionary')),
 title text not null check (char_length(title) between 1 and 120),
 description text not null check (char_length(description) between 1 and 1000),
 version text not null default '0.4' check (version ~ '^[0-9]+\.[0-9]+(\.[0-9]+)?$' and char_length(version)<=16),
 pages integer not null check (pages between 1 and 1000),
 visible boolean not null default true,
 file_path text check (file_path is null or (file_path ~ '^(textbook|workbook|dictionary)/[0-9a-f-]{36}\.pdf$' and split_part(file_path,'/',1)=id)),
 updated_at timestamptz not null default now()
);
create table if not exists public.czechly_edu_grants (
 user_id uuid not null references auth.users(id) on delete cascade,
 book_id text not null references public.czechly_edu_books(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(user_id,book_id)
);
create index if not exists edu_grants_book_idx on public.czechly_edu_grants(book_id);
create table if not exists public.czechly_edu_reading (
 user_id uuid not null references auth.users(id) on delete cascade,
 book_id text not null references public.czechly_edu_books(id) on delete cascade,
 version text not null check (version ~ '^[0-9]+\.[0-9]+(\.[0-9]+)?$' and char_length(version)<=16),
 page integer not null default 1 check (page between 1 and 1000),
 bookmarks jsonb not null default '[]'::jsonb check (jsonb_typeof(bookmarks)='array' and jsonb_array_length(bookmarks)<=150 and octet_length(bookmarks::text)<=6000),
 notes jsonb not null default '{}'::jsonb check (jsonb_typeof(notes)='object' and octet_length(notes::text)<=24000),
 updated_at timestamptz not null default now(),
 primary key(user_id,book_id,version)
);
alter table public.czechly_edu_books enable row level security;
alter table public.czechly_edu_grants enable row level security;
alter table public.czechly_edu_reading enable row level security;
revoke all on public.czechly_edu_books,public.czechly_edu_grants,public.czechly_edu_reading from public,anon,authenticated;
grant select on public.czechly_edu_books to anon,authenticated;
grant update(title,description,version,pages,visible,file_path,updated_at) on public.czechly_edu_books to authenticated;
grant select,insert,delete on public.czechly_edu_grants to authenticated;
grant select,insert,update,delete on public.czechly_edu_reading to authenticated;
create policy edu_catalog on public.czechly_edu_books for select to anon,authenticated using(visible);
create policy edu_admin_catalog on public.czechly_edu_books for select to authenticated using(exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
create policy edu_admin_edit on public.czechly_edu_books for update to authenticated using(exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin')) with check(exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
create policy edu_grant_read on public.czechly_edu_grants for select to authenticated using (user_id=(select auth.uid()) or exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
create policy edu_grant_insert on public.czechly_edu_grants for insert to authenticated with check(exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin') and exists(select 1 from public.czechly_profiles p where p.user_id=czechly_edu_grants.user_id and p.age_confirmed));
create policy edu_grant_delete on public.czechly_edu_grants for delete to authenticated using(exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
-- Reading data remains personal, including after an entitlement is revoked. No admin read.
create policy edu_reading_select on public.czechly_edu_reading for select to authenticated using(user_id=(select auth.uid()));
create policy edu_reading_delete on public.czechly_edu_reading for delete to authenticated using(user_id=(select auth.uid()));
create policy edu_reading_insert on public.czechly_edu_reading for insert to authenticated with check(
 user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_books b where b.id=book_id and b.version=czechly_edu_reading.version and b.file_path is not null and czechly_edu_reading.page<=b.pages and
 (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin') or (b.visible and exists(select 1 from public.czechly_edu_grants g where g.book_id=b.id and g.user_id=(select auth.uid())) and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed)))));
create policy edu_reading_update on public.czechly_edu_reading for update to authenticated using(user_id=(select auth.uid())) with check(
 user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_books b where b.id=book_id and b.version=czechly_edu_reading.version and b.file_path is not null and czechly_edu_reading.page<=b.pages and
 (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin') or (b.visible and exists(select 1 from public.czechly_edu_grants g where g.book_id=b.id and g.user_id=(select auth.uid())) and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed)))));
-- Separate private bucket: do not modify the existing public materials bucket.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('czechly-edu-private','czechly-edu-private',false,5242880,array['application/pdf'])
 on conflict(id) do nothing;
create policy edu_storage_read on storage.objects for select to authenticated using(
 bucket_id='czechly-edu-private' and
 (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin')
 or exists(select 1 from public.czechly_edu_books b join public.czechly_edu_grants g on g.book_id=b.id
 where b.file_path=storage.objects.name and b.visible and g.user_id=(select auth.uid()) and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed)))
);
create policy edu_storage_insert on storage.objects for insert to authenticated with check(
 bucket_id='czechly-edu-private' and name ~ '^(textbook|workbook|dictionary)/[0-9a-f-]{36}\.pdf$'
 and exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
-- No UPDATE or DELETE on storage from browser clients: immutable edition assets.
insert into public.czechly_edu_books(id,title,description,pages) values
 ('textbook','Učebnice','30 kapitol, dialogy, čtení, gramatika, poslech a komunikace.',278),
 ('workbook','Pracovní sešit','Praktické úlohy, řešení, překlady a závěrečné sebehodnoticí testy.',211),
 ('dictionary','Slovník a pravidla','2 054 různých hesel a frází, tematická slovní zásoba a gramatické přehledy.',240)
 on conflict(id) do nothing;
commit;
