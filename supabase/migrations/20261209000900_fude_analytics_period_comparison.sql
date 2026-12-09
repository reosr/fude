-- Compare the selected reporting window with the immediately preceding window
-- of exactly the same elapsed duration. Date boundaries follow Asia/Jakarta.

begin;

create or replace function public.fude_admin_analytics_comparison(p_days integer default 7)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_days integer := case when p_days in (7, 30, 90) then p_days else 7 end;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_start timestamptz;
  v_previous_start timestamptz;
  v_elapsed interval;
  v_current jsonb;
  v_previous jsonb;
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

  -- Compare equal elapsed durations so today's partial data is not compared
  -- against a previous full day.
  v_elapsed := v_now - v_start;
  v_previous_start := v_start - v_elapsed;

  select pg_catalog.jsonb_build_object(
    'visitors', (
      select pg_catalog.count(distinct s.visitor_id)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_start
        and s.started_at <= v_now
    ),
    'sessions', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_start
        and s.started_at <= v_now
    ),
    'page_views', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_pageviews p
      where p.viewed_at >= v_start
        and p.viewed_at <= v_now
    ),
    'average_duration_seconds', (
      select coalesce(pg_catalog.round(pg_catalog.avg(s.duration_seconds)), 0)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_start
        and s.started_at <= v_now
    )
  )
  into v_current;

  select pg_catalog.jsonb_build_object(
    'visitors', (
      select pg_catalog.count(distinct s.visitor_id)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_previous_start
        and s.started_at < v_start
    ),
    'sessions', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_previous_start
        and s.started_at < v_start
    ),
    'page_views', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_pageviews p
      where p.viewed_at >= v_previous_start
        and p.viewed_at < v_start
    ),
    'average_duration_seconds', (
      select coalesce(pg_catalog.round(pg_catalog.avg(s.duration_seconds)), 0)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_previous_start
        and s.started_at < v_start
    )
  )
  into v_previous;

  select pg_catalog.jsonb_build_object(
    'days', v_days,
    'current', v_current,
    'previous', v_previous,
    'current_start', v_start,
    'current_end', v_now,
    'previous_start', v_previous_start,
    'previous_end', v_start,
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;

revoke all on function public.fude_admin_analytics_comparison(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_comparison(integer)
  to authenticated;

commit;
