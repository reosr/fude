-- Extended engagement metrics for the Fude visitor analytics dashboard.
begin;

create or replace function public.fude_admin_analytics_engagement(p_days integer default 7)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_days integer := case when p_days in (7, 30, 90) then p_days else 7 end;
  v_now timestamptz := pg_catalog.now();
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

  select pg_catalog.jsonb_build_object(
    'new_visitors', (
      select pg_catalog.count(*)::integer
      from (
        select s.visitor_id, pg_catalog.min(s.started_at) as first_seen_at
        from public.fude_analytics_sessions s
        group by s.visitor_id
      ) as first_seen
      where first_seen.first_seen_at >= v_start
        and first_seen.first_seen_at <= v_now
    ),
    'returning_visitors', (
      select pg_catalog.count(*)::integer
      from (
        select s.visitor_id, pg_catalog.min(s.started_at) as first_seen_at
        from public.fude_analytics_sessions s
        group by s.visitor_id
      ) as first_seen
      where first_seen.first_seen_at < v_start
        and exists (
          select 1
          from public.fude_analytics_sessions period_session
          where period_session.visitor_id = first_seen.visitor_id
            and period_session.started_at >= v_start
            and period_session.started_at <= v_now
        )
    ),
    'average_pages_per_session', (
      select coalesce(pg_catalog.round(pg_catalog.avg(s.page_views)::numeric, 1), 0)
      from public.fude_analytics_sessions s
      where s.started_at >= v_start
        and s.started_at <= v_now
    ),
    'sessions_per_visitor', (
      select coalesce(
        pg_catalog.round(
          pg_catalog.count(*)::numeric
          / nullif(pg_catalog.count(distinct s.visitor_id), 0),
          1
        ),
        0
      )
      from public.fude_analytics_sessions s
      where s.started_at >= v_start
        and s.started_at <= v_now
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

revoke all on function public.fude_admin_analytics_engagement(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_engagement(integer)
  to authenticated;

commit;
