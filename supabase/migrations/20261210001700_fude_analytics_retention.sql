-- Cohort-based visitor retention using production pageviews by Jakarta calendar day.
-- Uses random browser IDs already stored by the analytics tracker; no new personal data.

begin;

create index if not exists fude_analytics_pageviews_session_viewed_at_idx
  on public.fude_analytics_pageviews (session_id, viewed_at desc);

create or replace function public.fude_admin_analytics_retention(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_days integer := case when p_days in (7, 30, 90) then p_days else 30 end;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_today date;
  v_start date;
  v_result jsonb;
begin
  if auth.uid() is null or not exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = auth.uid()
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  v_today := (v_now at time zone 'Asia/Jakarta')::date;
  v_start := v_today - (v_days - 1);

  with activity_days as (
    -- Pageviews are the durable daily activity signal. Session IDs may remain
    -- in sessionStorage across multiple days, so they are not used as a return signal.
    select distinct
      s.visitor_id,
      (p.viewed_at at time zone 'Asia/Jakarta')::date as activity_date
    from public.fude_analytics_sessions s
    inner join public.fude_analytics_pageviews p
      on p.session_id = s.session_id
    where s.tracking_environment = 'production'
      and p.viewed_at <= v_now
  ),
  first_seen as (
    select
      d.visitor_id,
      min(d.activity_date) as cohort_date
    from activity_days d
    group by d.visitor_id
  ),
  cohort_activity as (
    select
      f.visitor_id,
      f.cohort_date,
      (f.cohort_date + 1 < v_today) as day_1_matured,
      exists (
        select 1
        from activity_days d
        where d.visitor_id = f.visitor_id
          and d.activity_date = f.cohort_date + 1
      ) as day_1_returned,
      (f.cohort_date + 7 < v_today) as day_7_matured,
      exists (
        select 1
        from activity_days d
        where d.visitor_id = f.visitor_id
          and d.activity_date = f.cohort_date + 7
      ) as day_7_returned,
      (f.cohort_date + 30 < v_today) as day_30_matured,
      exists (
        select 1
        from activity_days d
        where d.visitor_id = f.visitor_id
          and d.activity_date = f.cohort_date + 30
      ) as day_30_returned
    from first_seen f
    where f.cohort_date >= v_start
      and f.cohort_date <= v_today
  ),
  cohort_stats as (
    select
      a.cohort_date,
      pg_catalog.count(*)::integer as cohort_size,
      pg_catalog.count(*) filter (
        where a.day_1_matured and a.day_1_returned
      )::integer as day_1_retained,
      pg_catalog.count(*) filter (
        where a.day_1_matured
      )::integer as day_1_eligible,
      pg_catalog.count(*) filter (
        where a.day_7_matured and a.day_7_returned
      )::integer as day_7_retained,
      pg_catalog.count(*) filter (
        where a.day_7_matured
      )::integer as day_7_eligible,
      pg_catalog.count(*) filter (
        where a.day_30_matured and a.day_30_returned
      )::integer as day_30_retained,
      pg_catalog.count(*) filter (
        where a.day_30_matured
      )::integer as day_30_eligible
    from cohort_activity a
    group by a.cohort_date
  ),
  cohort_totals as (
    select
      pg_catalog.count(*)::integer as cohort_count,
      coalesce(pg_catalog.sum(c.cohort_size), 0)::integer as cohort_visitors,
      coalesce(pg_catalog.sum(c.day_1_retained), 0)::integer as day_1_retained,
      coalesce(pg_catalog.sum(c.day_1_eligible), 0)::integer as day_1_eligible,
      coalesce(pg_catalog.sum(c.day_7_retained), 0)::integer as day_7_retained,
      coalesce(pg_catalog.sum(c.day_7_eligible), 0)::integer as day_7_eligible,
      coalesce(pg_catalog.sum(c.day_30_retained), 0)::integer as day_30_retained,
      coalesce(pg_catalog.sum(c.day_30_eligible), 0)::integer as day_30_eligible
    from cohort_stats c
  )
  select pg_catalog.jsonb_build_object(
    'days', v_days,
    'cohort_start', v_start::text,
    'cohort_end', v_today::text,
    'cohort_count', t.cohort_count,
    'cohort_visitors', t.cohort_visitors,
    'day_1', pg_catalog.jsonb_build_object(
      'eligible_visitors', t.day_1_eligible,
      'retained_visitors', t.day_1_retained,
      'rate', case
        when t.day_1_eligible > 0
          then pg_catalog.round(100.0 * t.day_1_retained / t.day_1_eligible, 1)
        else null
      end
    ),
    'day_7', pg_catalog.jsonb_build_object(
      'eligible_visitors', t.day_7_eligible,
      'retained_visitors', t.day_7_retained,
      'rate', case
        when t.day_7_eligible > 0
          then pg_catalog.round(100.0 * t.day_7_retained / t.day_7_eligible, 1)
        else null
      end
    ),
    'day_30', pg_catalog.jsonb_build_object(
      'eligible_visitors', t.day_30_eligible,
      'retained_visitors', t.day_30_retained,
      'rate', case
        when t.day_30_eligible > 0
          then pg_catalog.round(100.0 * t.day_30_retained / t.day_30_eligible, 1)
        else null
      end
    ),
    'cohorts', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'date', c.cohort_date::text,
            'cohort_size', c.cohort_size,
            'day_1', pg_catalog.jsonb_build_object(
              'eligible_visitors', case when c.day_1_eligible > 0 then c.day_1_eligible else null end,
              'retained_visitors', case when c.day_1_eligible > 0 then c.day_1_retained else null end,
              'rate', case
                when c.day_1_eligible > 0
                  then pg_catalog.round(100.0 * c.day_1_retained / c.day_1_eligible, 1)
                else null
              end
            ),
            'day_7', pg_catalog.jsonb_build_object(
              'eligible_visitors', case when c.day_7_eligible > 0 then c.day_7_eligible else null end,
              'retained_visitors', case when c.day_7_eligible > 0 then c.day_7_retained else null end,
              'rate', case
                when c.day_7_eligible > 0
                  then pg_catalog.round(100.0 * c.day_7_retained / c.day_7_eligible, 1)
                else null
              end
            ),
            'day_30', pg_catalog.jsonb_build_object(
              'eligible_visitors', case when c.day_30_eligible > 0 then c.day_30_eligible else null end,
              'retained_visitors', case when c.day_30_eligible > 0 then c.day_30_retained else null end,
              'rate', case
                when c.day_30_eligible > 0
                  then pg_catalog.round(100.0 * c.day_30_retained / c.day_30_eligible, 1)
                else null
              end
            )
          )
          order by c.cohort_date desc
        )
        from (
          select *
          from cohort_stats
          order by cohort_date desc
          limit 14
        ) c
      ),
      '[]'::jsonb
    ),
    'updated_at', v_now
  )
  into v_result
  from cohort_totals t;

  return v_result;
end;
$function$;

revoke all on function public.fude_admin_analytics_retention(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_retention(integer)
  to authenticated;

commit;
