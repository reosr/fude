-- Learning retention is based on returning to learning routes, not general Fude visits.
-- Material revisit summaries use material IDs and activity dates only.

begin;

-- The earlier uniqueness rule only allowed one matching event for the lifetime
-- of a tab session. Include the Jakarta calendar date so a returning learner
-- can complete/open the same material again on a later day.
drop index if exists public.fude_analytics_events_session_unique_idx;

create unique index if not exists fude_analytics_events_session_daily_unique_idx
  on public.fude_analytics_events (
    session_id,
    event_name,
    (coalesce(event_category, '')),
    (coalesce(event_key, '')),
    ((occurred_at at time zone 'Asia/Jakarta')::date)
  );

create index if not exists fude_analytics_events_session_occurred_idx
  on public.fude_analytics_events (session_id, occurred_at desc);

create or replace function public.fude_admin_analytics_learning_retention(p_days integer default 30)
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

  with tracked_sessions as (
    select s.session_id, s.visitor_id
    from public.fude_analytics_sessions s
    where s.tracking_environment = 'production'
  ),
  learning_activity_days as (
    -- A learning day requires at least one view of a learning module.
    -- Admin, home, profile, and other general pages are deliberately excluded.
    select distinct
      s.visitor_id,
      (p.viewed_at at time zone 'Asia/Jakarta')::date as activity_date
    from public.fude_analytics_pageviews p
    inner join tracked_sessions s on s.session_id = p.session_id
    where p.viewed_at <= v_now
      and (
        p.path = '/belajar' or p.path like '/belajar/%'
        or p.path = '/irodori' or p.path like '/irodori/%'
        or p.path = '/jlpt' or p.path like '/jlpt/%'
        or p.path = '/bentuk-kata' or p.path like '/bentuk-kata/%'
        or p.path = '/kosakata' or p.path like '/kosakata/%'
        or p.path = '/konjugasi' or p.path like '/konjugasi/%'
        or p.path = '/flashcard' or p.path like '/flashcard/%'
        or p.path = '/baca' or p.path like '/baca/%'
        or p.path = '/terjemahan' or p.path like '/terjemahan/%'
        or p.path = '/ungkapan-praktis' or p.path like '/ungkapan-praktis/%'
      )
  ),
  quiz_activity_days as (
    select distinct
      e.visitor_id,
      (e.occurred_at at time zone 'Asia/Jakarta')::date as activity_date
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.occurred_at <= v_now
  ),
  first_learning_day as (
    select
      a.visitor_id,
      min(a.activity_date) as cohort_date
    from learning_activity_days a
    group by a.visitor_id
  ),
  cohort_activity as (
    select
      f.visitor_id,
      f.cohort_date,
      (f.cohort_date + 1 < v_today) as day_1_matured,
      exists (
        select 1 from learning_activity_days a
        where a.visitor_id = f.visitor_id
          and a.activity_date = f.cohort_date + 1
      ) as day_1_active,
      exists (
        select 1 from quiz_activity_days q
        where q.visitor_id = f.visitor_id
          and q.activity_date = f.cohort_date + 1
      ) as day_1_quiz,
      (f.cohort_date + 7 < v_today) as day_7_matured,
      exists (
        select 1 from learning_activity_days a
        where a.visitor_id = f.visitor_id
          and a.activity_date = f.cohort_date + 7
      ) as day_7_active,
      exists (
        select 1 from quiz_activity_days q
        where q.visitor_id = f.visitor_id
          and q.activity_date = f.cohort_date + 7
      ) as day_7_quiz,
      (f.cohort_date + 30 < v_today) as day_30_matured,
      exists (
        select 1 from learning_activity_days a
        where a.visitor_id = f.visitor_id
          and a.activity_date = f.cohort_date + 30
      ) as day_30_active,
      exists (
        select 1 from quiz_activity_days q
        where q.visitor_id = f.visitor_id
          and q.activity_date = f.cohort_date + 30
      ) as day_30_quiz
    from first_learning_day f
    where f.cohort_date >= v_start
      and f.cohort_date <= v_today
  ),
  cohort_stats as (
    select
      c.cohort_date,
      pg_catalog.count(*)::integer as cohort_size,
      pg_catalog.count(*) filter (
        where c.day_1_matured
      )::integer as day_1_eligible,
      pg_catalog.count(*) filter (
        where c.day_1_matured and c.day_1_active
      )::integer as day_1_retained,
      pg_catalog.count(*) filter (
        where c.day_1_matured and c.day_1_quiz
      )::integer as day_1_quiz_visitors,
      pg_catalog.count(*) filter (
        where c.day_7_matured
      )::integer as day_7_eligible,
      pg_catalog.count(*) filter (
        where c.day_7_matured and c.day_7_active
      )::integer as day_7_retained,
      pg_catalog.count(*) filter (
        where c.day_7_matured and c.day_7_quiz
      )::integer as day_7_quiz_visitors,
      pg_catalog.count(*) filter (
        where c.day_30_matured
      )::integer as day_30_eligible,
      pg_catalog.count(*) filter (
        where c.day_30_matured and c.day_30_active
      )::integer as day_30_retained,
      pg_catalog.count(*) filter (
        where c.day_30_matured and c.day_30_quiz
      )::integer as day_30_quiz_visitors
    from cohort_activity c
    group by c.cohort_date
  ),
  cohort_totals as (
    select
      pg_catalog.count(*)::integer as cohort_count,
      coalesce(pg_catalog.sum(c.cohort_size), 0)::integer as cohort_visitors,
      coalesce(pg_catalog.sum(c.day_1_eligible), 0)::integer as day_1_eligible,
      coalesce(pg_catalog.sum(c.day_1_retained), 0)::integer as day_1_retained,
      coalesce(pg_catalog.sum(c.day_1_quiz_visitors), 0)::integer as day_1_quiz_visitors,
      coalesce(pg_catalog.sum(c.day_7_eligible), 0)::integer as day_7_eligible,
      coalesce(pg_catalog.sum(c.day_7_retained), 0)::integer as day_7_retained,
      coalesce(pg_catalog.sum(c.day_7_quiz_visitors), 0)::integer as day_7_quiz_visitors,
      coalesce(pg_catalog.sum(c.day_30_eligible), 0)::integer as day_30_eligible,
      coalesce(pg_catalog.sum(c.day_30_retained), 0)::integer as day_30_retained,
      coalesce(pg_catalog.sum(c.day_30_quiz_visitors), 0)::integer as day_30_quiz_visitors
    from cohort_stats c
  ),
  material_visits as (
    -- Bab opens are tied to the material event rather than the generic /belajar URL.
    select
      'bab'::text as category,
      e.event_key as material_key,
      case
        when pg_catalog.split_part(e.event_key, '-', 2)::integer between 51 and 87
          then 'N3 · Bab ' || (pg_catalog.split_part(e.event_key, '-', 2)::integer - 50)::text
        else 'Minna no Nihongo · Bab ' || pg_catalog.split_part(e.event_key, '-', 2)
      end as label,
      e.visitor_id,
      (e.occurred_at at time zone 'Asia/Jakarta')::date as activity_date
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'material_opened'
      and e.event_category = 'bab'
      and e.occurred_at >= (v_start::timestamp at time zone 'Asia/Jakarta')
      and e.occurred_at <= v_now

    union all

    select distinct
      'irodori'::text as category,
      pg_catalog.regexp_replace(pg_catalog.split_part(p.path, '/', 3), '[^a-z0-9]', '', 'g')
        || '-' ||
        pg_catalog.lpad(
          pg_catalog.regexp_replace(pg_catalog.split_part(p.path, '/', 4), '[^0-9]', '', 'g'),
          2,
          '0'
        ) as material_key,
      case pg_catalog.split_part(pg_catalog.lower(p.path), '/', 3)
        when 'starter' then 'Irodori Starter'
        when 'elementary-1' then 'Irodori Elementary 1'
        when 'elementary-2' then 'Irodori Elementary 2'
        when 'pre-intermediate' then 'Irodori Pre-Intermediate'
        else 'Irodori'
      end || ' · Pelajaran ' ||
        pg_catalog.lpad(
          pg_catalog.regexp_replace(pg_catalog.split_part(p.path, '/', 4), '[^0-9]', '', 'g'),
          2,
          '0'
        ) as label,
      s.visitor_id,
      (p.viewed_at at time zone 'Asia/Jakarta')::date as activity_date
    from public.fude_analytics_pageviews p
    inner join tracked_sessions s on s.session_id = p.session_id
    where p.viewed_at >= (v_start::timestamp at time zone 'Asia/Jakarta')
      and p.viewed_at <= v_now
      and p.path ~* '^/irodori/(starter|elementary-1|elementary-2|pre-intermediate)/lesson-[0-9]{1,2}$'

    union all

    select distinct
      'jlpt'::text as category,
      pg_catalog.split_part(p.path, '/', 4) as material_key,
      pg_catalog.upper(pg_catalog.split_part(p.path, '/', 3))
        || ' · ' || pg_catalog.split_part(p.path, '/', 4) as label,
      s.visitor_id,
      (p.viewed_at at time zone 'Asia/Jakarta')::date as activity_date
    from public.fude_analytics_pageviews p
    inner join tracked_sessions s on s.session_id = p.session_id
    where p.viewed_at >= (v_start::timestamp at time zone 'Asia/Jakarta')
      and p.viewed_at <= v_now
      and pg_catalog.split_part(pg_catalog.lower(p.path), '/', 2) = 'jlpt'
      and pg_catalog.split_part(pg_catalog.lower(p.path), '/', 3) in ('n1', 'n2', 'n3', 'n4', 'n5')
      and pg_catalog.split_part(p.path, '/', 4) <> ''
      and pg_catalog.split_part(p.path, '/', 5) = ''
  ),
  material_visitor_days as (
    select
      m.category,
      m.material_key,
      m.label,
      m.visitor_id,
      pg_catalog.count(distinct m.activity_date)::integer as active_days
    from material_visits m
    group by m.category, m.material_key, m.label, m.visitor_id
  ),
  repeated_materials as (
    select
      m.category,
      m.material_key,
      m.label,
      pg_catalog.count(*) filter (where m.active_days > 1)::integer as repeat_visitors,
      coalesce(
        pg_catalog.sum(m.active_days - 1) filter (where m.active_days > 1),
        0
      )::integer as revisit_days,
      pg_catalog.count(*)::integer as unique_visitors
    from material_visitor_days m
    group by m.category, m.material_key, m.label
    having pg_catalog.count(*) filter (where m.active_days > 1) > 0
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
      end,
      'quiz_visitors', t.day_1_quiz_visitors,
      'quiz_rate', case
        when t.day_1_eligible > 0
          then pg_catalog.round(100.0 * t.day_1_quiz_visitors / t.day_1_eligible, 1)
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
      end,
      'quiz_visitors', t.day_7_quiz_visitors,
      'quiz_rate', case
        when t.day_7_eligible > 0
          then pg_catalog.round(100.0 * t.day_7_quiz_visitors / t.day_7_eligible, 1)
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
      end,
      'quiz_visitors', t.day_30_quiz_visitors,
      'quiz_rate', case
        when t.day_30_eligible > 0
          then pg_catalog.round(100.0 * t.day_30_quiz_visitors / t.day_30_eligible, 1)
        else null
      end
    ),
    'cohorts', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'date', c.cohort_date::text,
            'cohort_size', c.cohort_size,
            'day_1', case
              when c.day_1_eligible > 0
                then pg_catalog.round(100.0 * c.day_1_retained / c.day_1_eligible, 1)
              else null
            end,
            'day_7', case
              when c.day_7_eligible > 0
                then pg_catalog.round(100.0 * c.day_7_retained / c.day_7_eligible, 1)
              else null
            end,
            'day_30', case
              when c.day_30_eligible > 0
                then pg_catalog.round(100.0 * c.day_30_retained / c.day_30_eligible, 1)
              else null
            end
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
    'repeat_materials', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'category', r.category,
            'key', r.material_key,
            'label', r.label,
            'repeat_visitors', r.repeat_visitors,
            'revisit_days', r.revisit_days,
            'unique_visitors', r.unique_visitors
          )
          order by r.repeat_visitors desc, r.revisit_days desc, r.label
        )
        from (
          select *
          from repeated_materials
          order by repeat_visitors desc, revisit_days desc, label
          limit 8
        ) r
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

revoke all on function public.fude_admin_analytics_learning_retention(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_learning_retention(integer)
  to authenticated;

commit;
