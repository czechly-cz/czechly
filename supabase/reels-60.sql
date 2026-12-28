-- Only public Instagram shortcodes and exercise IDs. No student data.
create table public.czechly_reels_60 (
  scene text primary key check (scene ~ '^[A-Za-z0-9_-]{1,50}$'),
  code text not null check (code ~ '^[a-zA-Z0-9_-]{5,30}$'),
  visible boolean not null default false
);
alter table public.czechly_reels_60 enable row level security;
revoke all on table public.czechly_reels_60 from public, anon, authenticated;
grant select on table public.czechly_reels_60 to anon, authenticated;
grant insert, update on table public.czechly_reels_60 to authenticated;
create policy reels_public on public.czechly_reels_60 for select to anon, authenticated using (visible);
create policy reels_staff on public.czechly_reels_60 for all to authenticated
  using (exists (select 1 from public.czechly_roles where user_id = (select auth.uid()) and role in ('admin','editor')))
  with check (exists (select 1 from public.czechly_roles where user_id = (select auth.uid()) and role in ('admin','editor')));
