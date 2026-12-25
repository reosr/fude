-- RPC migrasi data lokal versi server.
--
-- fude_migrate_local_data_v2 memakai auth.uid() sehingga tidak bisa dipanggil
-- service_role (yang tidak membawa JWT pengguna). Route /api/sync/migrate
-- sudah memverifikasi sesi lewat cookie, lalu memanggil fungsi ini dengan
-- p_user_id eksplisit.
--
-- Hanya service_role yang boleh mengeksekusi; klien (anon/authenticated)
-- tetap tidak bisa memanggil migrasi langsung.
-- Idempoten: aman dijalankan ulang.

begin;

create or replace function public.fude_migrate_local_data_v2_server(
  p_user_id uuid,
  p_profile jsonb,
  p_current_bab integer,
  p_total_xp bigint,
  p_xp_base bigint,
  p_xp_events jsonb,
  p_xp_rewards jsonb,
  p_memorized_kanji jsonb,
  p_jlpt_results jsonb,
  p_irodori_progress jsonb,
  p_study_progress jsonb,
  p_gacha_data jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid;
  v_item jsonb;
  v_jlpt_count integer := 0;
  v_xp_event_total numeric := 0;
  v_xp_event_count bigint := 0;
  v_xp_event_distinct_count bigint := 0;
begin
  v_user_id := p_user_id;

  if v_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext(v_user_id::text)
  );

  if exists (
    select 1 from public.fude_profiles where user_id = v_user_id
  ) or exists (
    select 1 from public.fude_learning_progress where user_id = v_user_id
  ) or exists (
    select 1 from public.fude_jlpt_results where user_id = v_user_id
  ) or exists (
    select 1 from public.fude_irodori_progress where user_id = v_user_id
  ) or exists (
    select 1 from public.fude_study_progress where user_id = v_user_id
  ) or exists (
    select 1 from public.fude_gacha_data where user_id = v_user_id
  ) then
    return pg_catalog.jsonb_build_object('status', 'already_has_data');
  end if;

  if pg_catalog.jsonb_typeof(p_profile) is distinct from 'object'
    or p_current_bab is null
    or p_current_bab < 1
    or p_total_xp is null
    or p_total_xp < 0
    or p_xp_base is null
    or p_xp_base < 0
    or pg_catalog.jsonb_typeof(p_xp_events) is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_xp_rewards) is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_memorized_kanji) is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_jlpt_results) is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_irodori_progress) is distinct from 'object'
    or pg_catalog.jsonb_typeof(p_irodori_progress -> 'completed_lessons') is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_irodori_progress -> 'self_evaluations') is distinct from 'object'
    or pg_catalog.jsonb_typeof(p_study_progress) is distinct from 'object'
    or pg_catalog.jsonb_typeof(p_study_progress -> 'completed_practical_categories') is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_study_progress -> 'completed_stories') is distinct from 'array'
    or pg_catalog.jsonb_typeof(p_gacha_data) is distinct from 'object'
    or pg_catalog.jsonb_typeof(p_gacha_data -> 'inventory') is distinct from 'object'
    or pg_catalog.jsonb_typeof(p_gacha_data -> 'history') is distinct from 'array'
  then
    raise exception 'INVALID_MIGRATION_DATA';
  end if;

  if exists (
    select 1
    from pg_catalog.jsonb_array_elements(p_xp_events) as e(value)
    where pg_catalog.jsonb_typeof(e.value) is distinct from 'object'
      or pg_catalog.jsonb_typeof(e.value -> 'id') is distinct from 'string'
      or pg_catalog.btrim(e.value ->> 'id') = ''
      or pg_catalog.jsonb_typeof(e.value -> 'amount') is distinct from 'number'
      or (e.value ->> 'amount')::numeric <= 0
      or pg_catalog.trunc((e.value ->> 'amount')::numeric)
        <> (e.value ->> 'amount')::numeric
  ) then
    raise exception 'INVALID_XP_EVENTS';
  end if;

  select
    coalesce(pg_catalog.sum((e.value ->> 'amount')::numeric), 0),
    pg_catalog.count(*),
    pg_catalog.count(distinct e.value ->> 'id')
  into v_xp_event_total, v_xp_event_count, v_xp_event_distinct_count
  from pg_catalog.jsonb_array_elements(p_xp_events) as e(value);

  if v_xp_event_count <> v_xp_event_distinct_count
    or p_xp_base::numeric + v_xp_event_total <> p_total_xp::numeric
  then
    raise exception 'INVALID_XP_LEDGER';
  end if;

  if exists (
    select 1
    from pg_catalog.jsonb_array_elements(p_irodori_progress -> 'completed_lessons') as e(value)
    where pg_catalog.jsonb_typeof(e.value) is distinct from 'string'
  ) or exists (
    select 1
    from pg_catalog.jsonb_array_elements(p_study_progress -> 'completed_practical_categories') as e(value)
    where pg_catalog.jsonb_typeof(e.value) is distinct from 'string'
  ) or exists (
    select 1
    from pg_catalog.jsonb_array_elements(p_study_progress -> 'completed_stories') as e(value)
    where pg_catalog.jsonb_typeof(e.value) is distinct from 'string'
  ) then
    raise exception 'INVALID_STUDY_PROGRESS';
  end if;

  if exists (
    select 1
    from pg_catalog.jsonb_array_elements(p_jlpt_results) as e(value)
    where pg_catalog.jsonb_typeof(e.value) is distinct from 'object'
      or pg_catalog.jsonb_typeof(e.value -> 'setId') is distinct from 'string'
      or pg_catalog.btrim(e.value ->> 'setId') = ''
      or pg_catalog.jsonb_typeof(e.value -> 'result') is distinct from 'object'
  ) then
    raise exception 'INVALID_JLPT_RESULT';
  end if;

  insert into public.fude_profiles (user_id, profile)
  values (v_user_id, p_profile - 'photoDataUrl');

  insert into public.fude_learning_progress (
    user_id,
    current_bab,
    total_xp,
    xp_base,
    xp_events,
    xp_rewards,
    memorized_kanji
  )
  values (
    v_user_id,
    p_current_bab,
    p_total_xp,
    p_xp_base,
    p_xp_events,
    p_xp_rewards,
    p_memorized_kanji
  );

  for v_item in
    select e.value
    from pg_catalog.jsonb_array_elements(p_jlpt_results) as e(value)
  loop
    insert into public.fude_jlpt_results (user_id, set_id, result)
    values (v_user_id, v_item ->> 'setId', v_item -> 'result');

    v_jlpt_count := v_jlpt_count + 1;
  end loop;

  insert into public.fude_irodori_progress (
    user_id, completed_lessons, self_evaluations
  )
  values (
    v_user_id,
    p_irodori_progress -> 'completed_lessons',
    p_irodori_progress -> 'self_evaluations'
  );

  insert into public.fude_study_progress (
    user_id, completed_practical_categories, completed_stories
  )
  values (
    v_user_id,
    p_study_progress -> 'completed_practical_categories',
    p_study_progress -> 'completed_stories'
  );

  insert into public.fude_gacha_data (user_id, inventory, history)
  values (
    v_user_id,
    p_gacha_data -> 'inventory',
    p_gacha_data -> 'history'
  );

  return pg_catalog.jsonb_build_object(
    'status', 'migrated',
    'jlpt_sets', v_jlpt_count,
    'irodori_lessons',
      pg_catalog.jsonb_array_length(p_irodori_progress -> 'completed_lessons')
  );
end;
$function$;

revoke all on function public.fude_migrate_local_data_v2_server(
  uuid, jsonb, integer, bigint, bigint, jsonb, jsonb, jsonb, jsonb, jsonb, jsonb, jsonb
) from public, anon, authenticated;

grant execute on function public.fude_migrate_local_data_v2_server(
  uuid, jsonb, integer, bigint, bigint, jsonb, jsonb, jsonb, jsonb, jsonb, jsonb, jsonb
) to service_role;

-- Versi lama berbasis auth.uid() sudah tidak dipakai; hapus agar tidak ada
-- jalur panggilan yang membingungkan.
drop function if exists public.fude_migrate_local_data_v2(
  jsonb, integer, bigint, bigint, jsonb, jsonb, jsonb, jsonb, jsonb, jsonb, jsonb
);

commit;
