-- Align journey analysis with sessions that actually started inside the selected period.
-- The last recorded page is not treated as proof that a visitor exited the site.

begin;

create or replace function public.fude_admin_analytics_journey(p_days integer default 7)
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

  with period_sessions as (
    select s.session_id
    from public.fude_analytics_sessions s
    where s.started_at >= v_start
      and s.started_at <= v_now
  ),
  period_pageviews as (
    -- Include the complete pageview sequence for sessions started in this period,
    -- not merely the subset of pageviews that happened after the date boundary.
    select
      p.id,
      p.session_id,
      p.path,
      p.viewed_at
    from public.fude_analytics_pageviews p
    inner join period_sessions s
      on s.session_id = p.session_id
    where p.viewed_at <= v_now
  ),
  page_sequence as (
    select
      p.session_id,
      p.path,
      pg_catalog.row_number() over (
        partition by p.session_id
        order by p.viewed_at, p.id
      ) as page_order,
      pg_catalog.lead(p.path) over (
        partition by p.session_id
        order by p.viewed_at, p.id
      ) as next_path
    from period_pageviews p
  )
  select pg_catalog.jsonb_build_object(
    'total_sessions', (
      select pg_catalog.count(*)::integer
      from period_sessions
    ),
    'transitions', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'from_path', t.from_path,
            'to_path', t.to_path,
            'visits', t.visits,
            'sessions', t.sessions
          )
          order by t.sessions desc, t.visits desc, t.from_path, t.to_path
        )
        from (
          select
            p.path as from_path,
            p.next_path as to_path,
            pg_catalog.count(*)::integer as visits,
            pg_catalog.count(distinct p.session_id)::integer as sessions
          from page_sequence p
          where p.next_path is not null
            and p.path <> p.next_path
          group by p.path, p.next_path
          order by
            pg_catalog.count(distinct p.session_id) desc,
            pg_catalog.count(*) desc,
            p.path,
            p.next_path
          limit 10
        ) as t
      ),
      '[]'::jsonb
    ),
    'entry_pages', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'path', e.path,
            'sessions', e.sessions
          )
          order by e.sessions desc, e.path
        )
        from (
          select
            p.path,
            pg_catalog.count(distinct p.session_id)::integer as sessions
          from page_sequence p
          where p.page_order = 1
          group by p.path
          order by pg_catalog.count(distinct p.session_id) desc, p.path
          limit 8
        ) as e
      ),
      '[]'::jsonb
    ),
    'last_pages', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'path', x.path,
            'sessions', x.sessions
          )
          order by x.sessions desc, x.path
        )
        from (
          select
            p.path,
            pg_catalog.count(distinct p.session_id)::integer as sessions
          from page_sequence p
          where p.next_path is null
          group by p.path
          order by pg_catalog.count(distinct p.session_id) desc, p.path
          limit 8
        ) as x
      ),
      '[]'::jsonb
    ),
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;

revoke all on function public.fude_admin_analytics_journey(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_journey(integer)
  to authenticated;

commit;
