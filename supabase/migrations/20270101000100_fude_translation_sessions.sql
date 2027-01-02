-- Progres sesi Latihan Terjemahan per bab per akun.
-- Hanya diakses lewat route server dengan service_role.
-- Satu baris per (user, bab); simpan hanya menimpa bila versi masuk lebih baru.
begin;

create table if not exists public.fude_translation_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  bab smallint not null check (bab between 1 and 200),
  session jsonb not null check (pg_catalog.jsonb_typeof(session) = 'object'),
  updated_at_ms bigint not null check (updated_at_ms >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, bab)
);

alter table public.fude_translation_sessions enable row level security;

revoke all privileges on table public.fude_translation_sessions from public, anon, authenticated;
grant select, insert, update, delete on table public.fude_translation_sessions to service_role;

create or replace function public.fude_translation_session_save(
  p_user_id uuid,
  p_bab smallint,
  p_session jsonb,
  p_updated_at_ms bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_existing jsonb;
  v_existing_ms bigint;
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;
  if p_bab is null or p_bab < 1 or p_bab > 200 then
    raise exception 'INVALID_BAB';
  end if;
  if p_session is null or pg_catalog.jsonb_typeof(p_session) <> 'object' then
    raise exception 'INVALID_SESSION';
  end if;
  if p_updated_at_ms is null or p_updated_at_ms < 0 then
    raise exception 'INVALID_TIMESTAMP';
  end if;

  -- Serialisasi per akun+bab supaya dua tab/perangkat tidak saling menimpa.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user_id::text || ':session:' || p_bab::text, 0)
  );

  select s.session, s.updated_at_ms
    into v_existing, v_existing_ms
    from public.fude_translation_sessions s
    where s.user_id = p_user_id
      and s.bab = p_bab;

  if v_existing_ms is not null and v_existing_ms > p_updated_at_ms then
    return pg_catalog.jsonb_build_object(
      'saved', false,
      'session', v_existing,
      'updatedAt', v_existing_ms
    );
  end if;

  insert into public.fude_translation_sessions (user_id, bab, session, updated_at_ms)
  values (p_user_id, p_bab, p_session, p_updated_at_ms)
  on conflict (user_id, bab) do update
    set session = excluded.session,
        updated_at_ms = excluded.updated_at_ms,
        updated_at = pg_catalog.now();

  return pg_catalog.jsonb_build_object(
    'saved', true,
    'session', p_session,
    'updatedAt', p_updated_at_ms
  );
end;
$function$;

revoke all on function public.fude_translation_session_save(uuid, smallint, jsonb, bigint) from public, anon, authenticated;
grant execute on function public.fude_translation_session_save(uuid, smallint, jsonb, bigint) to service_role;

commit;
