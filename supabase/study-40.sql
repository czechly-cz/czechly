-- Only the signed-in, age-confirmed learner can sync their own attempt.
-- SECURITY INVOKER preserves the existing row-level security policies.
create or replace function public.czechly_sync_attempt(
 p_lesson text, p_answers jsonb, p_prompts jsonb, p_completed timestamptz
) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
 uid uuid := auth.uid();
 qs jsonb; actual_prompts jsonb; total integer; correct integer; stamp timestamptz;
begin
 if uid is null or not exists(select 1 from public.czechly_profiles p where p.user_id=uid and p.age_confirmed) then
  raise exception 'Profile required' using errcode='42501';
 end if;
 if p_lesson is null or length(p_lesson)>150 or p_completed is null
    or p_completed > now()+interval '10 minutes' or p_completed < now()-interval '365 days'
    or jsonb_typeof(p_answers) is distinct from 'array' or jsonb_typeof(p_prompts) is distinct from 'array'
    or octet_length(p_answers::text)>100000 or octet_length(p_prompts::text)>100000 then
  raise exception 'Invalid attempt' using errcode='22023';
 end if;
 select l.payload->'questions' into qs from public.czechly_lessons l
 where l.id=p_lesson and l.published and (l.publish_at is null or l.publish_at<=now());
 if qs is null or jsonb_typeof(qs)<>'array' then return jsonb_build_object('status','unavailable'); end if;
 total:=jsonb_array_length(qs);
 if total<1 or total>200 then return jsonb_build_object('status','unavailable'); end if;
 select jsonb_agg(q->>'prompt' order by ord) into actual_prompts from jsonb_array_elements(qs) with ordinality as x(q,ord);
 if actual_prompts is distinct from p_prompts or jsonb_array_length(p_answers)<>total then return jsonb_build_object('status','changed'); end if;
 if exists(select 1 from jsonb_array_elements(p_answers) as x(v) where jsonb_typeof(v)<>'string' or length(v #>> '{}')>2000) then
  raise exception 'Invalid answers' using errcode='22023';
 end if;
 -- Same basic forgiving rules as the existing quiz: whitespace, casing, trailing punctuation.
 select count(*) into correct
 from jsonb_array_elements(qs) with ordinality x(q,ord)
 where exists(select 1 from jsonb_array_elements_text(x.q->'answers') a(v)
 where lower(regexp_replace(regexp_replace(btrim(a.v),'[.!?]$',''),'[[:space:]]+',' ','g')) =
 lower(regexp_replace(regexp_replace(btrim(p_answers->>((x.ord-1)::integer)),'[.!?]$',''),'[[:space:]]+',' ','g')));
 stamp:=least(p_completed,now());
 insert into public.czechly_progress(user_id,lesson_id,score,max_score,updated_at)
 values(uid,p_lesson,correct,total,stamp)
 on conflict (user_id,lesson_id) do update set score=excluded.score,max_score=excluded.max_score,updated_at=excluded.updated_at
 where public.czechly_progress.updated_at <= excluded.updated_at;
 if not found then return jsonb_build_object('status','superseded'); end if;
 return jsonb_build_object('status','saved','score',correct,'maxScore',total,'updatedAt',stamp);
end;
$$;
revoke all on function public.czechly_sync_attempt(text,jsonb,jsonb,timestamptz) from public, anon, authenticated;
grant execute on function public.czechly_sync_attempt(text,jsonb,jsonb,timestamptz) to authenticated;
