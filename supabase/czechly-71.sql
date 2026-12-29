begin;
-- Anonymous game reads cannot refer to the private roles table.
drop policy if exists games70_read on public.czechly_games_70;
drop policy if exists games70_anon_read on public.czechly_games_70;
create policy games70_anon_read on public.czechly_games_70 for select to anon using (published);
create policy games70_read on public.czechly_games_70 for select to authenticated using (published or exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role in ('admin','editor')));

-- One public settings record; the application must not store secrets here.
create table public.czechly_site_71 (
 id smallint primary key default 1 check(id=1),
 contact_email text not null default 'czechly.cz@gmail.com' check(length(contact_email)<=120 and contact_email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
 instagram_url text not null default 'https://www.instagram.com/czechly.cz/' check(instagram_url='' or instagram_url ~ '^https://www\.instagram\.com/[A-Za-z0-9_.]{1,30}/?$'),
 guest_limit integer not null default 30 check(guest_limit between 0 and 150),
 banner_cs text not null default '' check(length(banner_cs)<=240),
 banner_ru text not null default '' check(length(banner_ru)<=240),
 banner_uk text not null default '' check(length(banner_uk)<=240),
 banner_en text not null default '' check(length(banner_en)<=240)
);
alter table public.czechly_site_71 enable row level security;
revoke all on public.czechly_site_71 from public,anon,authenticated;
grant select on public.czechly_site_71 to anon,authenticated;
grant update(contact_email,instagram_url,guest_limit,banner_cs,banner_ru,banner_uk,banner_en) on public.czechly_site_71 to authenticated;
create policy site71_read on public.czechly_site_71 for select to anon,authenticated using (true);
create policy site71_admin_update on public.czechly_site_71 for update to authenticated using
 (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'))
 with check (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
insert into public.czechly_site_71(id) values(1);
commit;
