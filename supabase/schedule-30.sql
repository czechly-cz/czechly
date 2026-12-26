-- Additive migration; existing student records and lesson IDs are unchanged.
alter table public.czechly_lessons add column if not exists publish_at timestamptz;
alter policy lessons_public on public.czechly_lessons using (published and (publish_at is null or publish_at <= now()));
