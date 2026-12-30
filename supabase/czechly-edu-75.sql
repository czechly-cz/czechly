-- A protected inline repository for existing editorial editions, not Storage metadata.
begin;
alter table public.czechly_edu_books add column if not exists database_asset uuid;
alter table public.czechly_edu_books add column if not exists database_sha256 text check (database_sha256 is null or database_sha256 ~ '^[0-9a-f]{64}$');
alter table public.czechly_edu_books add column if not exists database_bytes integer check (database_bytes is null or database_bytes between 1 and 5242880);
create table public.czechly_edu_pdf_chunks (
 asset_id uuid not null,
 book_id text not null references public.czechly_edu_books(id) on delete cascade,
 version text not null,
 part integer not null check (part between 0 and 150),
 payload text not null check (char_length(payload) between 4 and 120000 and char_length(payload)%4=0),
 primary key(asset_id,part)
);
alter table public.czechly_edu_pdf_chunks enable row level security;
revoke all on public.czechly_edu_pdf_chunks from public,anon,authenticated;
grant select on public.czechly_edu_pdf_chunks to authenticated;
create policy edu_pdf_chunk_read on public.czechly_edu_pdf_chunks for select to authenticated using (
 exists (
 select 1 from public.czechly_edu_books b
 where b.id=czechly_edu_pdf_chunks.book_id and b.version=czechly_edu_pdf_chunks.version
 and b.database_asset=czechly_edu_pdf_chunks.asset_id and b.file_path is null
 and (
 exists(select 1 from public.czechly_roles r where r.user_id=(select auth.uid()) and r.role='admin')
 or (b.visible and exists(select 1 from public.czechly_edu_grants g where g.book_id=b.id and g.user_id=(select auth.uid()))
 and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed))
 )
 )
);
-- Reading state is enabled for both real asset backends. UI uploads keep using Storage.
drop policy edu_reading_insert on public.czechly_edu_reading;
drop policy edu_reading_update on public.czechly_edu_reading;
create policy edu_reading_insert on public.czechly_edu_reading for insert to authenticated with check(
 user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_books b where b.id=book_id and b.version=czechly_edu_reading.version and (b.file_path is not null or b.database_asset is not null) and czechly_edu_reading.page<=b.pages and
 (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin') or (b.visible and exists(select 1 from public.czechly_edu_grants g where g.book_id=b.id and g.user_id=(select auth.uid())) and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed)))));
create policy edu_reading_update on public.czechly_edu_reading for update to authenticated using(user_id=(select auth.uid())) with check(
 user_id=(select auth.uid()) and exists(select 1 from public.czechly_edu_books b where b.id=book_id and b.version=czechly_edu_reading.version and (b.file_path is not null or b.database_asset is not null) and czechly_edu_reading.page<=b.pages and
 (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin') or (b.visible and exists(select 1 from public.czechly_edu_grants g where g.book_id=b.id and g.user_id=(select auth.uid())) and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed)))));
commit;
