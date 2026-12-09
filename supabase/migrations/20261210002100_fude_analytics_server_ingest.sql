-- Server-side analytics ingestion and shared rate limiting.
-- Phase 1: add server-only primitives without disabling the existing browser RPC path.
-- The client will be migrated in a later step after this migration is applied and tested.

begin;

create table if not exists public.fude_analytics_rate_limits (
  bucket_key text primary key
    check (bucket_key ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  last_seen_at timestamptz not null
);

create index if not exists fude_analytics_rate_limits_last_seen_idx
  on public.fude_analytics_rate_limits (last_seen_at);

alter table public.fude_analytics_rate_limits enable row level security;

revoke all privileges on table public.fude_analytics_rate_limits
  from public, anon, authenticated, service_role;

create or replace function public.fude_analytics_rate_limit(
  p_bucket_key text,
  p_limit integer,
  p_window_seconds integer default 60
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_count integer;
begin
  if p_bucket_key is null
    or p_bucket_key !~ '^[0-9a-f]{64}$'
    or p_limit is null
    or p_limit < 1
    or p_limit > 10000
    or p_window_seconds is null
    or p_window_seconds < 1
    or p_window_seconds > 3600
  then
    return false;
  end if;

  insert into public.fude_analytics_rate_limits as current_bucket (
    bucket_key,
    window_started_at,
    request_count,
    last_seen_at
  )
  values (
    p_bucket_key,
    v_now,
    1,
    v_now
  )
  on conflict (bucket_key) do update
  set
    window_started_at = case
      when current_bucket.window_started_at
        <= v_now - pg_catalog.make_interval(secs => p_window_seconds)
      then v_now
      else current_bucket.window_started_at
    end,
    request_count = case
      when current_bucket.window_started_at
        <= v_now - pg_catalog.make_interval(secs => p_window_seconds)
      then 1
      else current_bucket.request_count + 1
    end,
    last_seen_at = v_now
  returning current_bucket.request_count into v_count;

  -- Opportunistic cleanup keeps the private rate-limit table bounded.
  delete from public.fude_analytics_rate_limits
  where last_seen_at < v_now - interval '1 day';

  return v_count <= p_limit;
end;
$function$;

revoke all on function public.fude_analytics_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.fude_analytics_rate_limit(text, integer, integer)
  to service_role;

-- Server-only counterpart to the browser-facing funnel function.
-- p_auth_user_id is supplied only by the trusted Next.js route after verifying
-- the signed Supabase session with the server-side client.
create or replace function public.fude_track_analytics_event_server(
  p_session_id uuid,
  p_visitor_id uuid,
  p_event_name text,
  p_event_category text,
  p_event_key text,
  p_auth_user_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_event_category text;
  v_event_key text;
begin
  if p_session_id is null or p_visitor_id is null then
    raise exception 'INVALID_ANALYTICS_SESSION';
  end if;

  if p_event_name is null or p_event_name not in (
    'account_session',
    'quiz_completed',
    'material_opened',
    'material_completed'
  ) then
    raise exception 'INVALID_ANALYTICS_EVENT';
  end if;

  -- Defense in depth: never retain events from an analytics administrator.
  if p_auth_user_id is not null and exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = p_auth_user_id
  ) then
    return;
  end if;

  if p_event_name = 'account_session' then
    if p_auth_user_id is null or not exists (
      select 1
      from auth.users u
      where u.id = p_auth_user_id
    ) then
      raise exception 'AUTH_REQUIRED';
    end if;

    v_event_category := null;
    v_event_key := null;

  elsif p_event_name = 'quiz_completed' then
    if p_event_category is null
      or p_event_category not in ('bab', 'jlpt')
      or p_event_key is null
      or pg_catalog.length(p_event_key) > 80
      or p_event_key !~ '^[a-zA-Z0-9_-]+$'
      or (
        p_event_category = 'bab'
        and p_event_key !~ '^bab-([1-9]|[1-7][0-9]|8[0-7])$'
      )
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := p_event_category;
    v_event_key := p_event_key;

  elsif p_event_name = 'material_opened' then
    if p_event_category is distinct from 'bab'
      or p_event_key is null
      or p_event_key !~ '^bab-([1-9]|[1-7][0-9]|8[0-7])$'
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := 'bab';
    v_event_key := p_event_key;

  else
    if p_event_category is distinct from 'irodori'
      or p_event_key is null
      or p_event_key !~ '^(starter|elementary1|elementary2|preintermediate)-(0[1-9]|1[0-8])$'
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := 'irodori';
    v_event_key := p_event_key;
  end if;

  -- Only accept funnel events for an already-created production session.
  if not exists (
    select 1
    from public.fude_analytics_sessions s
    where s.session_id = p_session_id
      and s.visitor_id = p_visitor_id
      and s.tracking_environment = 'production'
  ) then
    return;
  end if;

  insert into public.fude_analytics_events (
    session_id,
    visitor_id,
    event_name,
    event_category,
    event_key,
    occurred_at
  )
  values (
    p_session_id,
    p_visitor_id,
    p_event_name,
    v_event_category,
    v_event_key,
    v_now
  )
  on conflict do nothing;

  if p_event_name = 'account_session' and exists (
    select 1
    from auth.users u
    where u.id = p_auth_user_id
      and u.created_at >= v_now - interval '15 minutes'
      and u.created_at <= v_now
  ) then
    insert into public.fude_analytics_events (
      session_id,
      visitor_id,
      event_name,
      event_category,
      event_key,
      occurred_at
    )
    values (
      p_session_id,
      p_visitor_id,
      'account_created',
      null,
      null,
      v_now
    )
    on conflict do nothing;
  end if;
end;
$function$;

revoke all on function public.fude_track_analytics_event_server(
  uuid, uuid, text, text, text, uuid
) from public, anon, authenticated;
grant execute on function public.fude_track_analytics_event_server(
  uuid, uuid, text, text, text, uuid
) to service_role;

-- The existing v3 function calls v2 internally as its owner; only the server
-- route should be allowed to invoke v3 once the frontend migration is complete.
grant execute on function public.fude_track_analytics_v3(
  uuid, uuid, text, text, text, text, text, text, text, text, text, text
) to service_role;

commit;
