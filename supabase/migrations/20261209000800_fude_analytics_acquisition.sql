-- Capture privacy-conscious acquisition source and device category per browser session.
-- Only normalized source metadata and coarse device categories are stored.
-- Full referrer URLs, raw user-agent strings, IP addresses and query strings are never stored.

begin;

alter table public.fude_analytics_sessions
  add column if not exists source_category text not null default 'unknown',
  add column if not exists source_detail text,
  add column if not exists medium text,
  add column if not exists campaign text,
  add column if not exists referrer_host text,
  add column if not exists device_type text not null default 'unknown';

do $constraints$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'fude_analytics_sessions_source_category_check'
      and conrelid = 'public.fude_analytics_sessions'::regclass
  ) then
    alter table public.fude_analytics_sessions
      add constraint fude_analytics_sessions_source_category_check
      check (source_category in ('direct', 'search', 'social', 'referral', 'campaign', 'unknown'));
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'fude_analytics_sessions_device_type_check'
      and conrelid = 'public.fude_analytics_sessions'::regclass
  ) then
    alter table public.fude_analytics_sessions
      add constraint fude_analytics_sessions_device_type_check
      check (device_type in ('mobile', 'tablet', 'desktop', 'unknown'));
  end if;
end;
$constraints$;

create index if not exists fude_analytics_sessions_source_started_idx
  on public.fude_analytics_sessions (source_category, started_at desc);

create index if not exists fude_analytics_sessions_device_started_idx
  on public.fude_analytics_sessions (device_type, started_at desc);

create or replace function public.fude_track_analytics_v2(
  p_session_id uuid,
  p_visitor_id uuid,
  p_path text,
  p_event text,
  p_source_category text default 'unknown',
  p_source_detail text default null,
  p_medium text default null,
  p_campaign text default null,
  p_referrer_host text default null,
  p_device_type text default 'unknown'
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_path text;
  v_source_category text;
  v_device_type text;
  v_source_detail text;
  v_medium text;
  v_campaign text;
  v_referrer_host text;
  v_saved_session uuid;
begin
  if p_session_id is null or p_visitor_id is null then
    raise exception 'INVALID_ANALYTICS_SESSION';
  end if;

  if p_event is null or p_event not in ('pageview', 'heartbeat', 'pause') then
    raise exception 'INVALID_ANALYTICS_EVENT';
  end if;

  if p_path is null
    or pg_catalog.left(p_path, 1) <> '/'
    or pg_catalog.length(p_path) > 300
    or p_path ~ '[[:cntrl:]]'
  then
    raise exception 'INVALID_ANALYTICS_PATH';
  end if;

  v_source_category := case
    when p_source_category in ('direct', 'search', 'social', 'referral', 'campaign', 'unknown')
    then p_source_category
    else 'unknown'
  end;

  v_device_type := case
    when p_device_type in ('mobile', 'tablet', 'desktop', 'unknown')
    then p_device_type
    else 'unknown'
  end;

  -- Accept only short normalized labels; never store a full URL or arbitrary text.
  v_source_detail := nullif(
    pg_catalog.left(
      pg_catalog.regexp_replace(pg_catalog.lower(coalesce(p_source_detail, '')), '[^a-z0-9._-]', '', 'g'),
      80
    ),
    ''
  );
  v_medium := nullif(
    pg_catalog.left(
      pg_catalog.regexp_replace(pg_catalog.lower(coalesce(p_medium, '')), '[^a-z0-9._-]', '', 'g'),
      80
    ),
    ''
  );
  v_campaign := nullif(
    pg_catalog.left(
      pg_catalog.regexp_replace(pg_catalog.lower(coalesce(p_campaign, '')), '[^a-z0-9._-]', '', 'g'),
      80
    ),
    ''
  );
  v_referrer_host := nullif(
    pg_catalog.left(
      pg_catalog.regexp_replace(pg_catalog.lower(coalesce(p_referrer_host, '')), '[^a-z0-9.-]', '', 'g'),
      120
    ),
    ''
  );

  -- Store only the pathname; query strings/fragments may contain private data.
  v_path := pg_catalog.split_part(pg_catalog.split_part(p_path, '?', 1), '#', 1);

  -- Admin accounts are excluded on every route, and their old browser ID
  -- is removed from this analytics dataset when the tracker next calls in.
  if auth.uid() is not null and exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = auth.uid()
  ) then
    delete from public.fude_analytics_sessions s
    where s.visitor_id = p_visitor_id;
    return;
  end if;

  if v_path = '/admin' or v_path like '/admin/%'
    or v_path = '/api' or v_path like '/api/%'
    or v_path = '/auth' or v_path like '/auth/%'
  then
    return;
  end if;

  if p_event = 'pageview' then
    insert into public.fude_analytics_sessions (
      session_id,
      visitor_id,
      started_at,
      last_seen_at,
      last_path,
      page_views,
      duration_seconds,
      source_category,
      source_detail,
      medium,
      campaign,
      referrer_host,
      device_type
    )
    values (
      p_session_id,
      p_visitor_id,
      v_now,
      v_now,
      v_path,
      1,
      0,
      v_source_category,
      v_source_detail,
      v_medium,
      v_campaign,
      v_referrer_host,
      v_device_type
    )
    on conflict (session_id) do update
    set
      last_seen_at = v_now,
      last_path = excluded.last_path,
      page_views = public.fude_analytics_sessions.page_views + 1,
      duration_seconds = public.fude_analytics_sessions.duration_seconds
        + case
            when v_now - public.fude_analytics_sessions.last_seen_at <= interval '45 seconds'
            then least(
              30,
              greatest(
                0,
                floor(
                  extract(
                    epoch from (v_now - public.fude_analytics_sessions.last_seen_at)
                  )
                )::integer
              )
            )
            else 0
          end,
      source_category = case
        when public.fude_analytics_sessions.source_category = 'unknown'
        then excluded.source_category
        else public.fude_analytics_sessions.source_category
      end,
      source_detail = coalesce(public.fude_analytics_sessions.source_detail, excluded.source_detail),
      medium = coalesce(public.fude_analytics_sessions.medium, excluded.medium),
      campaign = coalesce(public.fude_analytics_sessions.campaign, excluded.campaign),
      referrer_host = coalesce(public.fude_analytics_sessions.referrer_host, excluded.referrer_host),
      device_type = case
        when public.fude_analytics_sessions.device_type = 'unknown'
        then excluded.device_type
        else public.fude_analytics_sessions.device_type
      end
    where public.fude_analytics_sessions.visitor_id = excluded.visitor_id
    returning session_id into v_saved_session;

    -- A caller cannot update another visitor's session by guessing its UUID.
    if v_saved_session is null then
      return;
    end if;

    insert into public.fude_analytics_pageviews (session_id, path, viewed_at)
    values (p_session_id, v_path, v_now);
  else
    update public.fude_analytics_sessions
    set
      last_seen_at = case
        when p_event = 'pause' then v_now - interval '1 minute'
        else v_now
      end,
      duration_seconds = public.fude_analytics_sessions.duration_seconds
        + case
            when v_now - public.fude_analytics_sessions.last_seen_at <= interval '45 seconds'
            then least(
              30,
              greatest(
                0,
                floor(
                  extract(
                    epoch from (v_now - public.fude_analytics_sessions.last_seen_at)
                  )
                )::integer
              )
            )
            else 0
          end
    where session_id = p_session_id
      and visitor_id = p_visitor_id;
  end if;
end;
$function$;

create or replace function public.fude_admin_analytics_acquisition(p_days integer default 7)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_days integer := case when p_days in (7, 30, 90) then p_days else 7 end;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_start timestamptz;
  v_sources jsonb;
  v_devices jsonb;
  v_result jsonb;
begin
  if auth.uid() is null or not exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = auth.uid()
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  v_start :=
    (((v_now at time zone 'Asia/Jakarta')::date - (v_days - 1))::timestamp)
    at time zone 'Asia/Jakarta';

  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'category', source_rows.source_category,
        'detail', source_rows.source_detail,
        'medium', source_rows.medium,
        'campaign', source_rows.campaign,
        'sessions', source_rows.sessions,
        'visitors', source_rows.visitors
      )
      order by source_rows.sessions desc, source_rows.source_category, source_rows.source_detail
    ),
    '[]'::jsonb
  )
  into v_sources
  from (
    select
      s.source_category,
      s.source_detail,
      s.medium,
      s.campaign,
      pg_catalog.count(*)::integer as sessions,
      pg_catalog.count(distinct s.visitor_id)::integer as visitors
    from public.fude_analytics_sessions s
    where s.started_at >= v_start
      and s.started_at <= v_now
    group by s.source_category, s.source_detail, s.medium, s.campaign
  ) as source_rows;

  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'device_type', device_rows.device_type,
        'sessions', device_rows.sessions,
        'visitors', device_rows.visitors
      )
      order by device_rows.sessions desc, device_rows.device_type
    ),
    '[]'::jsonb
  )
  into v_devices
  from (
    select
      s.device_type,
      pg_catalog.count(*)::integer as sessions,
      pg_catalog.count(distinct s.visitor_id)::integer as visitors
    from public.fude_analytics_sessions s
    where s.started_at >= v_start
      and s.started_at <= v_now
    group by s.device_type
  ) as device_rows;

  select pg_catalog.jsonb_build_object(
    'total_sessions', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_start and s.started_at <= v_now
    ),
    'total_visitors', (
      select pg_catalog.count(distinct s.visitor_id)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_start and s.started_at <= v_now
    ),
    'sources', v_sources,
    'devices', v_devices,
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;

revoke all on function public.fude_track_analytics_v2(uuid, uuid, text, text, text, text, text, text, text, text)
  from public;
grant execute on function public.fude_track_analytics_v2(uuid, uuid, text, text, text, text, text, text, text, text)
  to anon, authenticated;

revoke all on function public.fude_admin_analytics_acquisition(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_acquisition(integer)
  to authenticated;

commit;
