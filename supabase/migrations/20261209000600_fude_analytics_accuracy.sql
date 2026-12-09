-- Improve visitor accuracy:
-- 1. Exclude currently authenticated analytics admins from all tracked routes.
-- 2. Classify new vs returning visitors by distinct recorded sessions.
-- 3. Report unique visitors and total page views across the full rolling realtime window.

begin;

create or replace function public.fude_track_analytics(
  p_session_id uuid,
  p_visitor_id uuid,
  p_path text,
  p_event text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_path text;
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

  -- Store only the pathname; query strings/fragments may contain private data.
  v_path := pg_catalog.split_part(pg_catalog.split_part(p_path, '?', 1), '#', 1);

  -- Admin accounts are excluded from analytics on every page, not only /admin.
  -- This check is server-side and cannot be bypassed by client-side tracker changes.
  if auth.uid() is not null and exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = auth.uid()
  ) then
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
      duration_seconds
    )
    values (
      p_session_id,
      p_visitor_id,
      v_now,
      v_now,
      v_path,
      1,
      0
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

create or replace function public.fude_admin_analytics_engagement(p_days integer default 7)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_days integer := case when p_days in (7, 30, 90) then p_days else 7 end;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_start timestamptz;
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

  with first_seen as (
    select
      s.visitor_id,
      pg_catalog.min(s.started_at) as first_seen_at
    from public.fude_analytics_sessions s
    group by s.visitor_id
  ),
  period_sessions as (
    select
      s.session_id,
      s.visitor_id,
      pg_catalog.count(p.id)::integer as page_views
    from public.fude_analytics_sessions s
    join public.fude_analytics_pageviews p
      on p.session_id = s.session_id
    where p.viewed_at >= v_start
      and p.viewed_at <= v_now
    group by s.session_id, s.visitor_id
  )
  select pg_catalog.jsonb_build_object(
    'new_visitors', (
      select pg_catalog.count(*)::integer
      from first_seen f
      where f.first_seen_at >= v_start
        and f.first_seen_at <= v_now
        and exists (
          select 1
          from period_sessions ps
          where ps.visitor_id = f.visitor_id
        )
    ),
    'returning_visitors', (
      select pg_catalog.count(*)::integer
      from first_seen f
      where f.first_seen_at < v_start
        and exists (
          select 1
          from period_sessions ps
          where ps.visitor_id = f.visitor_id
        )
    ),
    'average_pages_per_session', (
      select coalesce(pg_catalog.round(pg_catalog.avg(ps.page_views)::numeric, 1), 0)
      from period_sessions ps
    ),
    'sessions_per_visitor', (
      select coalesce(
        pg_catalog.round(
          pg_catalog.count(*)::numeric
          / nullif(pg_catalog.count(distinct ps.visitor_id), 0),
          1
        ),
        0
      )
      from period_sessions ps
    ),
    'active_pages', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'path', ranked.path,
            'visitors', ranked.visitors,
            'sessions', ranked.sessions
          )
          order by ranked.sessions desc, ranked.path
        )
        from (
          select
            s.last_path as path,
            pg_catalog.count(distinct s.visitor_id)::integer as visitors,
            pg_catalog.count(*)::integer as sessions
          from public.fude_analytics_sessions s
          where s.last_seen_at >= v_now - interval '45 seconds'
            and s.last_seen_at <= v_now
          group by s.last_path
          order by pg_catalog.count(*) desc, s.last_path
          limit 6
        ) as ranked
      ),
      '[]'::jsonb
    )
  )
  into v_result;

  return v_result;
end;
$function$;

create or replace function public.fude_admin_analytics_realtime(p_minutes integer default 60)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_minutes integer := case
    when p_minutes between 15 and 120 then p_minutes
    else 60
  end;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_current_minute timestamptz;
  v_start_minute timestamptz;
  v_series jsonb;
  v_result jsonb;
begin
  if auth.uid() is null or not exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = auth.uid()
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  v_current_minute := pg_catalog.date_trunc('minute', v_now);
  v_start_minute := v_current_minute - ((v_minutes - 1) * interval '1 minute');

  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'time', pg_catalog.to_char(bucket.minute at time zone 'Asia/Jakarta', 'HH24:MI'),
        'visitors', coalesce(metrics.visitors, 0),
        'sessions', coalesce(metrics.sessions, 0),
        'page_views', coalesce(metrics.page_views, 0)
      )
      order by bucket.minute
    ),
    '[]'::jsonb
  )
  into v_series
  from pg_catalog.generate_series(
    v_start_minute,
    v_current_minute,
    interval '1 minute'
  ) as bucket(minute)
  left join lateral (
    select
      pg_catalog.count(distinct s.visitor_id)::integer as visitors,
      pg_catalog.count(distinct p.session_id)::integer as sessions,
      pg_catalog.count(p.id)::integer as page_views
    from public.fude_analytics_pageviews p
    join public.fude_analytics_sessions s
      on s.session_id = p.session_id
    where p.viewed_at >= bucket.minute
      and p.viewed_at < bucket.minute + interval '1 minute'
      and p.viewed_at <= v_now
  ) as metrics on true;

  select pg_catalog.jsonb_build_object(
    'active_visitors', (
      select pg_catalog.count(distinct s.visitor_id)::integer
      from public.fude_analytics_sessions s
      where s.last_seen_at >= v_now - interval '45 seconds'
        and s.last_seen_at <= v_now
    ),
    'active_sessions', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_sessions s
      where s.last_seen_at >= v_now - interval '45 seconds'
        and s.last_seen_at <= v_now
    ),
    'unique_visitors_60m', (
      select pg_catalog.count(distinct s.visitor_id)::integer
      from public.fude_analytics_sessions s
      where s.last_seen_at >= v_start_minute
        and s.last_seen_at <= v_now
    ),
    'page_views_60m', (
      select pg_catalog.count(p.id)::integer
      from public.fude_analytics_pageviews p
      where p.viewed_at >= v_start_minute
        and p.viewed_at <= v_now
    ),
    'sessions_60m', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_sessions s
      where s.last_seen_at >= v_start_minute
        and s.last_seen_at <= v_now
    ),
    'minutes', v_series,
    'last_pageview_at', (
      select pg_catalog.max(p.viewed_at)
      from public.fude_analytics_pageviews p
      where p.viewed_at >= v_start_minute
        and p.viewed_at <= v_now
    ),
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;

revoke all on function public.fude_track_analytics(uuid, uuid, text, text)
  from public;
grant execute on function public.fude_track_analytics(uuid, uuid, text, text)
  to anon, authenticated;

revoke all on function public.fude_admin_analytics_engagement(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_engagement(integer)
  to authenticated;

revoke all on function public.fude_admin_analytics_realtime(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_realtime(integer)
  to authenticated;

commit;
