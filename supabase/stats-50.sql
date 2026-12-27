-- Optional last-visit date only. No stream of clicks, IPs, device IDs or audio.
begin;
create table if not exists public.czechly_last_visit (
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 visited_on date not null default (now() at time zone 'Europe/Prague')::date
);
alter table public.czechly_last_visit enable row level security;
revoke all on public.czechly_last_visit from anon, authenticated, public;
grant select,insert,update(visited_on),delete on public.czechly_last_visit to authenticated;
create policy visits_read on public.czechly_last_visit for select to authenticated using
 (user_id=(select auth.uid()) or exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
create policy visits_own_insert on public.czechly_last_visit for insert to authenticated with check
 (user_id=(select auth.uid()) and visited_on=(now() at time zone 'Europe/Prague')::date
 and exists(select 1 from public.czechly_profiles where user_id=(select auth.uid()) and age_confirmed));
create policy visits_own_update on public.czechly_last_visit for update to authenticated using
 (user_id=(select auth.uid())) with check
 (user_id=(select auth.uid()) and visited_on=(now() at time zone 'Europe/Prague')::date);
create policy visits_own_delete on public.czechly_last_visit for delete to authenticated using (user_id=(select auth.uid()));

create or replace function public.czechly_visit_50(action text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); today date:=(now() at time zone 'Europe/Prague')::date;
begin
 if uid is null then raise insufficient_privilege; end if;
 if action='join' then
   insert into public.czechly_last_visit(user_id,visited_on) values(uid,today)
     on conflict(user_id) do update set visited_on=excluded.visited_on;
 elsif action='leave' then
   delete from public.czechly_last_visit where user_id=uid;
 elsif action='open' then
   update public.czechly_last_visit set visited_on=today where user_id=uid and visited_on<today;
 else raise invalid_parameter_value;
 end if;
 return exists(select 1 from public.czechly_last_visit where user_id=uid);
end;
$$;
create or replace function public.czechly_admin_stats_50() returns jsonb
language plpgsql stable security invoker set search_path='' as $$
declare today date:=(now() at time zone 'Europe/Prague')::date;
begin
 if not exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin')
   then raise insufficient_privilege; end if;
 return jsonb_build_object(
   'accounts',(select count(*) from public.czechly_profiles),
   'visitors',(select count(*) from public.czechly_last_visit where visited_on=today),
   'week',(select count(*) from public.czechly_last_visit where visited_on between today-6 and today),
   'students',(select count(distinct user_id) from public.czechly_progress where updated_at >= ((today-6)::timestamp at time zone 'Europe/Prague')),
   'results',(select count(*) from public.czechly_progress),
   'score',(select round(100.0*sum(score)/nullif(sum(max_score),0)) from public.czechly_progress));
end;
$$;
revoke all on function public.czechly_visit_50(text), public.czechly_admin_stats_50() from public, anon, authenticated;
grant execute on function public.czechly_visit_50(text), public.czechly_admin_stats_50() to authenticated;
commit;
