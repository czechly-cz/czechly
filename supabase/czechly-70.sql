begin;
-- Twelve bounded editor-created game packs. Questions have a fixed data shape in the
-- client and a database check for overall size; published exercises are public.
create table public.czechly_games_70 (
 slot smallint primary key check(slot between 1 and 12),
 title text not null check(length(btrim(title)) between 1 and 100),
 track text not null check(track in ('beginner','advanced','profi')),
 items jsonb not null check(jsonb_typeof(items)='array' and jsonb_array_length(items) between 2 and 10 and octet_length(items::text)<=20000),
 published boolean not null default false
);
alter table public.czechly_games_70 enable row level security;
revoke all on public.czechly_games_70 from public,anon,authenticated;
grant select on public.czechly_games_70 to anon,authenticated;
grant insert,update,delete on public.czechly_games_70 to authenticated;
create policy games70_read on public.czechly_games_70 for select to anon,authenticated using
 (published or exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role in ('admin','editor')));
create policy games70_staff on public.czechly_games_70 for all to authenticated
 using (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role in ('admin','editor')))
 with check (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role in ('admin','editor')));

-- Three simultaneous private feedback reports per confirmed account, no anonymous free text.
create table public.czechly_feedback_70 (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 slot smallint not null check(slot between 1 and 3),
 category text not null check(category in ('lesson','translation','audio','technical','idea')),
 lesson_id text check(lesson_id is null or (length(lesson_id)<=100 and lesson_id ~ '^[A-Za-z0-9_-]+$')),
 message text not null check(length(btrim(message)) between 5 and 500),
 status text not null default 'new' check(status in ('new','reviewing','resolved')),
 created_at timestamptz not null default now(),
 primary key(user_id,slot)
);
alter table public.czechly_feedback_70 enable row level security;
revoke all on public.czechly_feedback_70 from public,anon,authenticated;
grant select,delete on public.czechly_feedback_70 to authenticated;
grant insert(slot,category,lesson_id,message), update(status) on public.czechly_feedback_70 to authenticated;
create policy feedback70_read on public.czechly_feedback_70 for select to authenticated using
 (user_id=(select auth.uid()) or exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
create policy feedback70_insert on public.czechly_feedback_70 for insert to authenticated with check
 (user_id=(select auth.uid()) and status='new' and exists(select 1 from public.czechly_profiles where user_id=(select auth.uid()) and age_confirmed));
create policy feedback70_delete on public.czechly_feedback_70 for delete to authenticated using
 (user_id=(select auth.uid()) or exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
create policy feedback70_update on public.czechly_feedback_70 for update to authenticated using
 (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'))
 with check (exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));

create or replace function public.czechly_content_stats_70() returns jsonb
language plpgsql stable security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin') then raise insufficient_privilege; end if;
 return jsonb_build_object(
 'tracks',coalesce((select jsonb_agg(to_jsonb(x)) from
    (select l.payload->>'track' as track,count(*) as results,count(distinct p.user_id) as students,
        round(100.0*sum(p.score)/nullif(sum(p.max_score),0)) as score
     from public.czechly_progress p join public.czechly_lessons l on l.id=p.lesson_id
     group by l.payload->>'track')x),'[]'::jsonb),
 'lessons',coalesce((select jsonb_agg(to_jsonb(x)) from
    (select l.id,l.payload->>'title' as title,count(*) as results,
       round(100.0*sum(p.score)/nullif(sum(p.max_score),0)) as score
     from public.czechly_progress p join public.czechly_lessons l on l.id=p.lesson_id
     group by l.id,l.payload->>'title' order by count(*) desc,l.id limit 100)x),'[]'::jsonb),
 'feedback',(select count(*) from public.czechly_feedback_70 where status='new'));
end; $$;
revoke all on function public.czechly_content_stats_70() from public,anon,authenticated;
grant execute on function public.czechly_content_stats_70() to authenticated;

-- Content-only backups; no auth, users, scores, feedback or Storage object bytes.
create schema if not exists czechly_private;
revoke all on schema czechly_private from public,anon,authenticated;
create table czechly_private.content_backups_70 (
 day date primary key,
 generated_at timestamptz not null default now(),
 snapshot jsonb not null check(octet_length(snapshot::text)<=5000000)
);
alter table czechly_private.content_backups_70 enable row level security;
revoke all on czechly_private.content_backups_70 from public,anon,authenticated;
create function czechly_private.snapshot_70() returns void
language plpgsql security invoker set search_path='' as $$
declare stamp date := (now() at time zone 'Europe/Prague')::date; data jsonb;
begin
 select jsonb_build_object(
 'version',70,'created_at',now(),
 'lessons',coalesce((select jsonb_agg(to_jsonb(l) order by l.id) from public.czechly_lessons l),'[]'::jsonb),
 'games',coalesce((select jsonb_agg(to_jsonb(g) order by g.slot) from public.czechly_games_70 g),'[]'::jsonb),
 'materials',coalesce((select jsonb_agg(to_jsonb(m) order by m.id) from public.czechly_materials m),'[]'::jsonb)) into data;
 if octet_length(data::text)>5000000 then raise exception 'Content snapshot exceeds 5 MB'; end if;
 insert into czechly_private.content_backups_70(day,snapshot) values(stamp,data)
 on conflict(day) do update set snapshot=excluded.snapshot,generated_at=now();
 delete from czechly_private.content_backups_70 where day < stamp-6;
end; $$;
revoke all on function czechly_private.snapshot_70() from public,anon,authenticated;
commit;
