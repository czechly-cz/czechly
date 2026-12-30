-- Editorial companion audio. Free, individually approved book readers only;
-- independent of any payment or commerce mechanism. Never commit audio payloads.
begin;
create table if not exists public.czechly_edu_audio (
 track smallint primary key check (track between 1 and 30),
 transcript text not null check (length(transcript) between 1 and 10000),
 byte_count integer not null check (byte_count between 1 and 2000000),
 sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
 audio_b64 text not null check (length(audio_b64)=(4*((byte_count+2)/3)))
);
alter table public.czechly_edu_audio enable row level security;
revoke all on public.czechly_edu_audio from public,anon,authenticated;
grant select on public.czechly_edu_audio to authenticated;
create policy edu_audio_read on public.czechly_edu_audio for select to authenticated using (
 exists(select 1 from public.czechly_roles r where r.user_id=(select auth.uid()) and r.role='admin')
 or (
   exists(select 1 from public.czechly_profiles p where p.user_id=(select auth.uid()) and p.age_confirmed)
   and exists(select 1 from public.czechly_edu_grants g join public.czechly_edu_books b on b.id=g.book_id
     where g.user_id=(select auth.uid()) and g.book_id in ('textbook','workbook') and b.visible
   )
 )
);
commit;
