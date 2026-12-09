-- Live visitor timeline for the Fude analytics dashboard.
-- Produces rolling per-minute traffic buckets and current active visitor/session counts.

begin;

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
  ) as metrics on true;

  select pg_catalog.jsonb_build_object(
    'active_visitors', (
      select pg_catalog.count(distinct s.visitor_id)::integer
      from public.fude_analytics_sessions s
      where s.last_seen_at >= v_now - interval '45 seconds'
    ),
    'active_sessions', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_sessions s
      where s.last_seen_at >= v_now - interval '45 seconds'
    ),
    'minutes', v_series,
    'last_pageview_at', (
      select pg_catalog.max(p.viewed_at)
      from public.fude_analytics_pageviews p
      where p.viewed_at >= v_start_minute
    ),
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;

revoke all on function public.fude_admin_analytics_realtime(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_realtime(integer)
  to authenticated;

commit;
