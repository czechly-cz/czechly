-- Private practice snapshots. Same owner and profile boundary as vocabulary.
begin;
create table public.czechly_practice_51 (
 user_id uuid primary key references auth.users(id) on delete cascade,
 state jsonb not null check (jsonb_typeof(state)='object' and octet_length(state::text)<=524288),
 revision uuid not null default gen_random_uuid()
);
alter table public.czechly_practice_51 enable row level security;
revoke all on public.czechly_practice_51 from public, anon, authenticated;
grant select,insert,update on public.czechly_practice_51 to authenticated;
create policy practice51_owner on public.czechly_practice_51 for all to authenticated
 using (user_id=(select auth.uid()) and exists(select from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed))
 with check (user_id=(select auth.uid()) and exists(select from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed));
commit;
