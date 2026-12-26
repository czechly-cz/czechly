create table public.czechly_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (char_length(username) between 2 and 40),
  age_confirmed boolean not null check (age_confirmed),
  created_at timestamptz not null default now()
);
create table public.czechly_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','editor'))
);
create table public.czechly_lessons (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,100}$'),
  payload jsonb not null check (jsonb_typeof(payload)='object' and payload->>'id'=id),
  published boolean not null default false,
  publish_at timestamptz
);
create table public.czechly_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.czechly_lessons(id) on delete cascade,
  score integer not null check(score>=0),
  max_score integer not null check(max_score>0 and score<=max_score),
  updated_at timestamptz not null default now(),
  primary key(user_id,lesson_id)
);
create table public.czechly_materials (
  id uuid primary key default gen_random_uuid(),
  title text not null check(char_length(title) between 1 and 100),
  filename text not null,
  path text not null unique,
  created_at timestamptz not null default now()
);
alter table public.czechly_profiles enable row level security;
alter table public.czechly_roles enable row level security;
alter table public.czechly_lessons enable row level security;
alter table public.czechly_progress enable row level security;
alter table public.czechly_materials enable row level security;
revoke all on public.czechly_profiles,public.czechly_roles,public.czechly_lessons,public.czechly_progress,public.czechly_materials from anon,authenticated;
grant select on public.czechly_roles to authenticated;
grant select,insert,update on public.czechly_profiles to authenticated;
grant select on public.czechly_lessons,public.czechly_materials to anon,authenticated;
grant insert,update,delete on public.czechly_lessons,public.czechly_materials to authenticated;
grant select,insert,update on public.czechly_progress to authenticated;
create policy roles_self on public.czechly_roles for select to authenticated using(user_id=(select auth.uid()));
create policy profiles_self_read on public.czechly_profiles for select to authenticated using(user_id=(select auth.uid()) or exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
create policy profiles_self_insert on public.czechly_profiles for insert to authenticated with check(user_id=(select auth.uid()) and age_confirmed);
create policy profiles_self_update on public.czechly_profiles for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and age_confirmed);
create policy lessons_public on public.czechly_lessons for select to anon,authenticated using(published and (publish_at is null or publish_at<=now()));
create policy lessons_admin_read on public.czechly_lessons for select to authenticated using(exists(select 1 from public.czechly_roles where user_id=(select auth.uid())));
create policy lessons_admin_write on public.czechly_lessons for all to authenticated using(exists(select 1 from public.czechly_roles where user_id=(select auth.uid()))) with check(exists(select 1 from public.czechly_roles where user_id=(select auth.uid())));
create policy progress_owner_read on public.czechly_progress for select to authenticated using(user_id=(select auth.uid()) or exists(select 1 from public.czechly_roles where user_id=(select auth.uid()) and role='admin'));
create policy progress_owner_insert on public.czechly_progress for insert to authenticated with check(user_id=(select auth.uid()) and exists(select 1 from public.czechly_profiles where user_id=(select auth.uid())));
create policy progress_owner_update on public.czechly_progress for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and exists(select 1 from public.czechly_profiles where user_id=(select auth.uid())));
create policy materials_read on public.czechly_materials for select to anon,authenticated using(true);
create policy materials_write on public.czechly_materials for all to authenticated using(exists(select 1 from public.czechly_roles where user_id=(select auth.uid()))) with check(exists(select 1 from public.czechly_roles where user_id=(select auth.uid())));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('czechly-pdf','czechly-pdf',true,2097152,array['application/pdf']);
create policy czechly_pdf_select on storage.objects for select to authenticated using(bucket_id='czechly-pdf' and exists(select 1 from public.czechly_roles where user_id=(select auth.uid())));
create policy czechly_pdf_insert on storage.objects for insert to authenticated with check(bucket_id='czechly-pdf' and exists(select 1 from public.czechly_roles where user_id=(select auth.uid())));
create policy czechly_pdf_delete on storage.objects for delete to authenticated using(bucket_id='czechly-pdf' and exists(select 1 from public.czechly_roles where user_id=(select auth.uid())));
