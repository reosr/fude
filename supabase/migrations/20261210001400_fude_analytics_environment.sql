-- Separate local development activity from production visitor analytics.
-- Store only the deployment category and whether the visitor ID persisted in localStorage.

begin;

alter table public.fude_analytics_sessions
  add column if not exists tracking_environment text not null default 'unknown',
  add column if not exists visitor_id_storage text not null default 'unknown';

do $constraints$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'fude_analytics_sessions_tracking_environment_check'
      and conrelid = 'public.fude_analytics_sessions'::regclass
  ) then
    alter table public.fude_analytics_sessions
      add constraint fude_analytics_sessions_tracking_environment_check
      check (tracking_environment in ('development', 'production', 'unknown'));
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'fude_analytics_sessions_visitor_id_storage_check'
      and conrelid = 'public.fude_analytics_sessions'::regclass
  ) then
    alter table public.fude_analytics_sessions
      add constraint fude_analytics_sessions_visitor_id_storage_check
      check (visitor_id_storage in ('local_storage', 'memory_fallback', 'unknown'));
  end if;
end;
$constraints$;

create index if not exists fude_analytics_sessions_environment_started_idx
  on public.fude_analytics_sessions (tracking_environment, started_at desc);

create index if not exists fude_analytics_sessions_visitor_storage_started_idx
  on public.fude_analytics_sessions (visitor_id_storage, started_at desc);

comment on column public.fude_analytics_sessions.tracking_environment is
  'Deployment category reported by the tracker. Existing rows remain unknown.';
comment on column public.fude_analytics_sessions.visitor_id_storage is
  'Whether the browser visitor ID persisted in localStorage or used an in-memory fallback.';

-- The v3 endpoint refuses development traffic as a second layer of protection.
-- Production traffic is recorded through the existing v2 implementation.
create or replace function public.fude_track_analytics_v3(
  p_session_id uuid,
  p_visitor_id uuid,
  p_path text,
  p_event text,
  p_source_category text,
  p_source_detail text,
  p_medium text,
  p_campaign text,
  p_referrer_host text,
  p_device_type text,
  p_tracking_environment text,
  p_visitor_id_storage text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_visitor_id_storage text;
begin
  if p_tracking_environment is null
    or p_tracking_environment not in ('development', 'production')
  then
    raise exception 'INVALID_ANALYTICS_ENVIRONMENT';
  end if;

  -- Never allow local development requests to enter production analytics.
  if p_tracking_environment = 'development' then
    return;
  end if;

  v_visitor_id_storage := case
    when p_visitor_id_storage in ('local_storage', 'memory_fallback')
    then p_visitor_id_storage
    else 'unknown'
  end;

  perform public.fude_track_analytics_v2(
    p_session_id,
    p_visitor_id,
    p_path,
    p_event,
    p_source_category,
    p_source_detail,
    p_medium,
    p_campaign,
    p_referrer_host,
    p_device_type
  );

  update public.fude_analytics_sessions
  set
    tracking_environment = 'production',
    visitor_id_storage = v_visitor_id_storage
  where session_id = p_session_id
    and visitor_id = p_visitor_id;
end;
$function$;

revoke all on function public.fude_track_analytics_v3(
  uuid, uuid, text, text, text, text, text, text, text, text, text, text
) from public;

grant execute on function public.fude_track_analytics_v3(
  uuid, uuid, text, text, text, text, text, text, text, text, text, text
) to anon, authenticated;

commit;
