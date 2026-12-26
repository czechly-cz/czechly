-- Private username lookup. Service-role only: never expose emails or phone numbers to browsers.
create unique index czechly_profiles_username_ci on public.czechly_profiles(lower(username));
grant select on public.czechly_profiles to service_role;
alter table public.czechly_profiles add constraint czechly_username_format check(username ~ '^[a-z0-9_]{3,30}$');
create table public.czechly_login_limits (
  bucket text primary key,
  window_start timestamptz not null default now(),
  attempts integer not null check(attempts>0)
);
alter table public.czechly_login_limits enable row level security;
revoke all on public.czechly_login_limits from public,anon,authenticated;
grant select,insert,update,delete on public.czechly_login_limits to service_role;
-- Atomic fixed-window limiter with cleanup; only service role can consume buckets.
create function public.czechly_login_attempt(p_bucket text,p_limit integer)
returns boolean language sql security invoker set search_path = ''
as $$
 with cleanup as (delete from public.czechly_login_limits where p_bucket='global' and window_start<now()-interval '1 day'), changed as (
   insert into public.czechly_login_limits(bucket,window_start,attempts)
   values(p_bucket,now(),1)
   on conflict(bucket) do update set
    attempts=case when public.czechly_login_limits.window_start<now()-interval '10 minutes' then 1 else public.czechly_login_limits.attempts+1 end,
    window_start=case when public.czechly_login_limits.window_start<now()-interval '10 minutes' then now() else public.czechly_login_limits.window_start end
   returning attempts
 ) select attempts<=p_limit from changed
$$;
revoke all on function public.czechly_login_attempt(text,integer) from public,anon,authenticated;
grant execute on function public.czechly_login_attempt(text,integer) to service_role;
-- Only a previously invited, confirmed project-owner address may be bootstrapped.
-- This does not grant admin to an ordinary email signup, and never relies on user_metadata.
create schema if not exists czechly_private;
revoke all on schema czechly_private from public,anon,authenticated;
create function czechly_private.activate_invited_owner() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
 if new.invited_at is not null and new.email_confirmed_at is not null
    and lower(new.email)='czechly.cz@gmail.com'
    and (old.email_confirmed_at is null or old.email_confirmed_at is distinct from new.email_confirmed_at)
    and not exists(select 1 from public.czechly_roles where role='admin')
 then
   insert into public.czechly_roles(user_id,role) values(new.id,'admin') on conflict(user_id) do nothing;
 end if;
 return new;
end
$$;
revoke all on function czechly_private.activate_invited_owner() from public,anon,authenticated;
create trigger czechly_activate_invited_owner after update of email_confirmed_at on auth.users
for each row execute function czechly_private.activate_invited_owner();

-- Explicitly deny client access to rate limit state.
create policy czechly_login_limits_deny on public.czechly_login_limits for all to anon,authenticated using(false) with check(false);
