-- Account-private vocabulary, optimistic concurrency (revision).
create table public.czechly_vocab (
 user_id uuid primary key references auth.users(id) on delete cascade,
 entries jsonb not null default '{}'::jsonb check (jsonb_typeof(entries)='object' and octet_length(entries::text)<=200000),
 revision uuid not null default gen_random_uuid()
);
alter table public.czechly_vocab enable row level security;
revoke all on public.czechly_vocab from public, anon, authenticated;
grant select,insert,update on public.czechly_vocab to authenticated;
create policy vocab_owner_read on public.czechly_vocab for select to authenticated
 using (user_id=(select auth.uid()) and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed));
create policy vocab_owner_insert on public.czechly_vocab for insert to authenticated
 with check (user_id=(select auth.uid()) and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed));
create policy vocab_owner_update on public.czechly_vocab for update to authenticated
 using (user_id=(select auth.uid()) and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed))
 with check (user_id=(select auth.uid()) and exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed));
