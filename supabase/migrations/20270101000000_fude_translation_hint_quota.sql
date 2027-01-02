-- Kuota petunjuk Latihan Terjemahan: 10 petunjuk per hari (tanggal WIB) per akun.
-- Hanya diakses lewat route server dengan service_role.
begin;

create table if not exists public.fude_translation_hints (
  user_id uuid not null references auth.users(id) on delete cascade,
  hint_date date not null,
  question_id text not null check (char_length(question_id) between 1 and 64),
  hint_level smallint not null check (hint_level between 1 and 2),
  created_at timestamptz not null default now(),
  primary key (user_id, hint_date, question_id, hint_level)
);

alter table public.fude_translation_hints enable row level security;

revoke all privileges on table public.fude_translation_hints from public, anon, authenticated;
grant select, insert, update, delete on table public.fude_translation_hints to service_role;

create or replace function public.fude_translation_hint_status(
  p_user_id uuid,
  p_hint_date date,
  p_limit smallint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_used integer := 0;
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;
  if p_hint_date is null then
    raise exception 'INVALID_DATE';
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 100 then
    raise exception 'INVALID_LIMIT';
  end if;

  select pg_catalog.count(*)::integer
    into v_used
    from public.fude_translation_hints h
    where h.user_id = p_user_id
      and h.hint_date = p_hint_date;

  return pg_catalog.jsonb_build_object(
    'used', v_used,
    'limit', p_limit,
    'remaining', pg_catalog.greatest(p_limit - v_used, 0)
  );
end;
$function$;

create or replace function public.fude_translation_hint_claim(
  p_user_id uuid,
  p_hint_date date,
  p_question_id text,
  p_hint_level smallint,
  p_limit smallint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_used integer := 0;
  v_already boolean := false;
  v_granted boolean := false;
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;
  if p_hint_date is null then
    raise exception 'INVALID_DATE';
  end if;
  if p_question_id is null
    or pg_catalog.length(p_question_id) = 0
    or pg_catalog.length(p_question_id) > 64
  then
    raise exception 'INVALID_QUESTION';
  end if;
  if p_hint_level is null or p_hint_level < 1 or p_hint_level > 2 then
    raise exception 'INVALID_HINT_LEVEL';
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 100 then
    raise exception 'INVALID_LIMIT';
  end if;

  -- Serialisasi per akun+tanggal supaya dua permintaan bersamaan tidak lolos kuota.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user_id::text || ':' || p_hint_date::text, 0)
  );

  select pg_catalog.count(*)::integer
    into v_used
    from public.fude_translation_hints h
    where h.user_id = p_user_id
      and h.hint_date = p_hint_date;

  select exists (
    select 1
      from public.fude_translation_hints h
      where h.user_id = p_user_id
        and h.hint_date = p_hint_date
        and h.question_id = p_question_id
        and h.hint_level = p_hint_level
  )
  into v_already;

  if not v_already then
    if v_used >= p_limit then
      return pg_catalog.jsonb_build_object(
        'granted', false,
        'alreadyUsed', false,
        'exhausted', true,
        'used', v_used,
        'limit', p_limit,
        'remaining', 0
      );
    end if;

    insert into public.fude_translation_hints (user_id, hint_date, question_id, hint_level)
    values (p_user_id, p_hint_date, p_question_id, p_hint_level)
    on conflict (user_id, hint_date, question_id, hint_level) do nothing;

    if found then
      v_granted := true;
      v_used := v_used + 1;
    else
      v_already := true;
    end if;
  end if;

  return pg_catalog.jsonb_build_object(
    'granted', v_granted,
    'alreadyUsed', v_already,
    'exhausted', false,
    'used', v_used,
    'limit', p_limit,
    'remaining', pg_catalog.greatest(p_limit - v_used, 0)
  );
end;
$function$;

revoke all on function public.fude_translation_hint_status(uuid, date, smallint) from public, anon, authenticated;
grant execute on function public.fude_translation_hint_status(uuid, date, smallint) to service_role;
revoke all on function public.fude_translation_hint_claim(uuid, date, text, smallint, smallint) from public, anon, authenticated;
grant execute on function public.fude_translation_hint_claim(uuid, date, text, smallint, smallint) to service_role;

commit;