-- Fix JLPT route matching regardless of the case used in the URL.
-- JLPT routes may be emitted as /jlpt/N5/... by the application.
begin;

create or replace function public.fude_admin_analytics_materials(p_days integer default 7)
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

  with tracked_sessions as (
    -- The reporting period is based on activity timestamps, not session start.
    select s.session_id, s.visitor_id
    from public.fude_analytics_sessions s
    where s.tracking_environment = 'production'
  ),
  material_opens as (
    select
      'bab'::text as material_type,
      e.event_key as material_key,
      case
        when pg_catalog.split_part(e.event_key, '-', 2)::integer between 51 and 87
          then 'N3 · Bab ' || (pg_catalog.split_part(e.event_key, '-', 2)::integer - 50)::text
        else 'Minna no Nihongo · Bab ' || pg_catalog.split_part(e.event_key, '-', 2)
      end as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'material_opened'
      and e.event_category = 'bab'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now

    union all

    select distinct
      'irodori'::text as material_type,
      pg_catalog.regexp_replace(pg_catalog.split_part(p.path, '/', 3), '[^a-z0-9]', '', 'g')
        || '-' ||
        pg_catalog.lpad(pg_catalog.regexp_replace(pg_catalog.split_part(p.path, '/', 4), '[^0-9]', '', 'g'), 2, '0')
        as material_key,
      case pg_catalog.split_part(p.path, '/', 3)
        when 'starter' then 'Starter'
        when 'elementary-1' then 'Elementary 1'
        when 'elementary-2' then 'Elementary 2'
        when 'pre-intermediate' then 'Pre-Intermediate'
        else 'Irodori'
      end || ' · Pelajaran ' ||
        pg_catalog.lpad(pg_catalog.regexp_replace(pg_catalog.split_part(p.path, '/', 4), '[^0-9]', '', 'g'), 2, '0')
        as material_label,
      s.visitor_id,
      p.session_id
    from public.fude_analytics_pageviews p
    inner join tracked_sessions s on s.session_id = p.session_id
    where p.viewed_at >= v_start
      and p.viewed_at <= v_now
      and p.path ~ '^/irodori/(starter|elementary-1|elementary-2|pre-intermediate)/lesson-[0-9]{1,2}$'

    union all

    select distinct
      'jlpt'::text as material_type,
      pg_catalog.split_part(p.path, '/', 4) as material_key,
      pg_catalog.upper(pg_catalog.split_part(p.path, '/', 3))
        || ' · ' || pg_catalog.split_part(p.path, '/', 4) as material_label,
      s.visitor_id,
      p.session_id
    from public.fude_analytics_pageviews p
    inner join tracked_sessions s on s.session_id = p.session_id
    where p.viewed_at >= v_start
      and p.viewed_at <= v_now
      and pg_catalog.lower(p.path) ~ '^/jlpt/n[1-5]/[^/]+
  ),
  material_completions as (
    select
      'bab'::text as material_type,
      e.event_key as material_key,
      case
        when pg_catalog.split_part(e.event_key, '-', 2)::integer between 51 and 87
          then 'N3 · Bab ' || (pg_catalog.split_part(e.event_key, '-', 2)::integer - 50)::text
        else 'Minna no Nihongo · Bab ' || pg_catalog.split_part(e.event_key, '-', 2)
      end as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.event_category = 'bab'
      and e.event_key ~ '^bab-([1-9]|[1-7][0-9]|8[0-7])$'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now

    union all

    select
      'irodori'::text as material_type,
      e.event_key as material_key,
      case pg_catalog.split_part(e.event_key, '-', 1)
        when 'starter' then 'Starter'
        when 'elementary1' then 'Elementary 1'
        when 'elementary2' then 'Elementary 2'
        when 'preintermediate' then 'Pre-Intermediate'
        else 'Irodori'
      end || ' · Pelajaran ' || pg_catalog.right(e.event_key, 2) as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'material_completed'
      and e.event_category = 'irodori'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now

    union all

    select
      'jlpt'::text as material_type,
      e.event_key as material_key,
      pg_catalog.upper(pg_catalog.split_part(e.event_key, '-', 1))
        || ' · ' || e.event_key as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.event_category = 'jlpt'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now
  ),
  matched_completions as (
    select distinct
      c.material_type,
      c.material_key,
      c.material_label,
      c.visitor_id,
      c.session_id
    from material_completions c
    inner join material_opens o
      on o.material_type = c.material_type
      and o.material_key = c.material_key
      and o.session_id = c.session_id
  ),
  material_activity as (
    select
      o.material_type,
      o.material_key,
      o.material_label,
      o.visitor_id,
      o.session_id,
      'opened'::text as activity
    from material_opens o

    union all

    select
      c.material_type,
      c.material_key,
      c.material_label,
      c.visitor_id,
      c.session_id,
      'completed'::text as activity
    from matched_completions c
  ),
  aggregated as (
    select
      a.material_type,
      a.material_key,
      a.material_label,
      pg_catalog.count(distinct a.visitor_id) filter (where a.activity = 'opened')::integer as opened_visitors,
      pg_catalog.count(distinct a.session_id) filter (where a.activity = 'opened')::integer as opened_sessions,
      pg_catalog.count(distinct a.visitor_id) filter (where a.activity = 'completed')::integer as completed_visitors,
      pg_catalog.count(distinct a.session_id) filter (where a.activity = 'completed')::integer as completed_sessions
    from material_activity a
    group by a.material_type, a.material_key, a.material_label
  )
  select pg_catalog.jsonb_build_object(
    'total_materials', (select pg_catalog.count(*)::integer from aggregated),
    'opened_materials', (
      select pg_catalog.count(*)::integer from aggregated where opened_sessions > 0
    ),
    'completed_materials', (
      select pg_catalog.count(*)::integer from aggregated where completed_sessions > 0
    ),
    'materials', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'category', a.material_type,
            'key', a.material_key,
            'label', a.material_label,
            'opened_visitors', a.opened_visitors,
            'opened_sessions', a.opened_sessions,
            'completed_visitors', a.completed_visitors,
            'completed_sessions', a.completed_sessions,
            'completion_rate', case
              when a.opened_sessions > 0
                then pg_catalog.round(100.0 * a.completed_sessions / a.opened_sessions, 1)
              else 0
            end
          )
          order by
            case a.material_type when 'bab' then 1 when 'irodori' then 2 else 3 end,
            a.opened_sessions desc,
            a.material_label
        )
        from aggregated a
      ),
      '[]'::jsonb
    ),
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;
  ),
  material_completions as (
    select
      'bab'::text as material_type,
      e.event_key as material_key,
      case
        when pg_catalog.split_part(e.event_key, '-', 2)::integer between 51 and 87
          then 'N3 · Bab ' || (pg_catalog.split_part(e.event_key, '-', 2)::integer - 50)::text
        else 'Minna no Nihongo · Bab ' || pg_catalog.split_part(e.event_key, '-', 2)
      end as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.event_category = 'bab'
      and e.event_key ~ '^bab-([1-9]|[1-7][0-9]|8[0-7])$'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now

    union all

    select
      'irodori'::text as material_type,
      e.event_key as material_key,
      case pg_catalog.split_part(e.event_key, '-', 1)
        when 'starter' then 'Starter'
        when 'elementary1' then 'Elementary 1'
        when 'elementary2' then 'Elementary 2'
        when 'preintermediate' then 'Pre-Intermediate'
        else 'Irodori'
      end || ' · Pelajaran ' || pg_catalog.right(e.event_key, 2) as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'material_completed'
      and e.event_category = 'irodori'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now

    union all

    select
      'jlpt'::text as material_type,
      e.event_key as material_key,
      pg_catalog.upper(pg_catalog.split_part(e.event_key, '-', 1))
        || ' · ' || e.event_key as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.event_category = 'jlpt'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now
  ),
  matched_completions as (
    select distinct
      c.material_type,
      c.material_key,
      c.material_label,
      c.visitor_id,
      c.session_id
    from material_completions c
    inner join material_opens o
      on o.material_type = c.material_type
      and o.material_key = c.material_key
      and o.session_id = c.session_id
  ),
  material_activity as (
    select
      o.material_type,
      o.material_key,
      o.material_label,
      o.visitor_id,
      o.session_id,
      'opened'::text as activity
    from material_opens o

    union all

    select
      c.material_type,
      c.material_key,
      c.material_label,
      c.visitor_id,
      c.session_id,
      'completed'::text as activity
    from matched_completions c
  ),
  aggregated as (
    select
      a.material_type,
      a.material_key,
      a.material_label,
      pg_catalog.count(distinct a.visitor_id) filter (where a.activity = 'opened')::integer as opened_visitors,
      pg_catalog.count(distinct a.session_id) filter (where a.activity = 'opened')::integer as opened_sessions,
      pg_catalog.count(distinct a.visitor_id) filter (where a.activity = 'completed')::integer as completed_visitors,
      pg_catalog.count(distinct a.session_id) filter (where a.activity = 'completed')::integer as completed_sessions
    from material_activity a
    group by a.material_type, a.material_key, a.material_label
  )
  select pg_catalog.jsonb_build_object(
    'total_materials', (select pg_catalog.count(*)::integer from aggregated),
    'opened_materials', (
      select pg_catalog.count(*)::integer from aggregated where opened_sessions > 0
    ),
    'completed_materials', (
      select pg_catalog.count(*)::integer from aggregated where completed_sessions > 0
    ),
    'materials', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'category', a.material_type,
            'key', a.material_key,
            'label', a.material_label,
            'opened_visitors', a.opened_visitors,
            'opened_sessions', a.opened_sessions,
            'completed_visitors', a.completed_visitors,
            'completed_sessions', a.completed_sessions,
            'completion_rate', case
              when a.opened_sessions > 0
                then pg_catalog.round(100.0 * a.completed_sessions / a.opened_sessions, 1)
              else 0
            end
          )
          order by
            case a.material_type when 'bab' then 1 when 'irodori' then 2 else 3 end,
            a.opened_sessions desc,
            a.material_label
        )
        from aggregated a
      ),
      '[]'::jsonb
    ),
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;

revoke all on function public.fude_admin_analytics_materials(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_materials(integer)
  to authenticated;

commit;

  ),
  material_completions as (
    select
      'bab'::text as material_type,
      e.event_key as material_key,
      case
        when pg_catalog.split_part(e.event_key, '-', 2)::integer between 51 and 87
          then 'N3 · Bab ' || (pg_catalog.split_part(e.event_key, '-', 2)::integer - 50)::text
        else 'Minna no Nihongo · Bab ' || pg_catalog.split_part(e.event_key, '-', 2)
      end as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.event_category = 'bab'
      and e.event_key ~ '^bab-([1-9]|[1-7][0-9]|8[0-7])$'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now

    union all

    select
      'irodori'::text as material_type,
      e.event_key as material_key,
      case pg_catalog.split_part(e.event_key, '-', 1)
        when 'starter' then 'Starter'
        when 'elementary1' then 'Elementary 1'
        when 'elementary2' then 'Elementary 2'
        when 'preintermediate' then 'Pre-Intermediate'
        else 'Irodori'
      end || ' · Pelajaran ' || pg_catalog.right(e.event_key, 2) as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'material_completed'
      and e.event_category = 'irodori'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now

    union all

    select
      'jlpt'::text as material_type,
      e.event_key as material_key,
      pg_catalog.upper(pg_catalog.split_part(e.event_key, '-', 1))
        || ' · ' || e.event_key as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.event_category = 'jlpt'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now
  ),
  matched_completions as (
    select distinct
      c.material_type,
      c.material_key,
      c.material_label,
      c.visitor_id,
      c.session_id
    from material_completions c
    inner join material_opens o
      on o.material_type = c.material_type
      and o.material_key = c.material_key
      and o.session_id = c.session_id
  ),
  material_activity as (
    select
      o.material_type,
      o.material_key,
      o.material_label,
      o.visitor_id,
      o.session_id,
      'opened'::text as activity
    from material_opens o

    union all

    select
      c.material_type,
      c.material_key,
      c.material_label,
      c.visitor_id,
      c.session_id,
      'completed'::text as activity
    from matched_completions c
  ),
  aggregated as (
    select
      a.material_type,
      a.material_key,
      a.material_label,
      pg_catalog.count(distinct a.visitor_id) filter (where a.activity = 'opened')::integer as opened_visitors,
      pg_catalog.count(distinct a.session_id) filter (where a.activity = 'opened')::integer as opened_sessions,
      pg_catalog.count(distinct a.visitor_id) filter (where a.activity = 'completed')::integer as completed_visitors,
      pg_catalog.count(distinct a.session_id) filter (where a.activity = 'completed')::integer as completed_sessions
    from material_activity a
    group by a.material_type, a.material_key, a.material_label
  )
  select pg_catalog.jsonb_build_object(
    'total_materials', (select pg_catalog.count(*)::integer from aggregated),
    'opened_materials', (
      select pg_catalog.count(*)::integer from aggregated where opened_sessions > 0
    ),
    'completed_materials', (
      select pg_catalog.count(*)::integer from aggregated where completed_sessions > 0
    ),
    'materials', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'category', a.material_type,
            'key', a.material_key,
            'label', a.material_label,
            'opened_visitors', a.opened_visitors,
            'opened_sessions', a.opened_sessions,
            'completed_visitors', a.completed_visitors,
            'completed_sessions', a.completed_sessions,
            'completion_rate', case
              when a.opened_sessions > 0
                then pg_catalog.round(100.0 * a.completed_sessions / a.opened_sessions, 1)
              else 0
            end
          )
          order by
            case a.material_type when 'bab' then 1 when 'irodori' then 2 else 3 end,
            a.opened_sessions desc,
            a.material_label
        )
        from aggregated a
      ),
      '[]'::jsonb
    ),
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;
  ),
  material_completions as (
    select
      'bab'::text as material_type,
      e.event_key as material_key,
      case
        when pg_catalog.split_part(e.event_key, '-', 2)::integer between 51 and 87
          then 'N3 · Bab ' || (pg_catalog.split_part(e.event_key, '-', 2)::integer - 50)::text
        else 'Minna no Nihongo · Bab ' || pg_catalog.split_part(e.event_key, '-', 2)
      end as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.event_category = 'bab'
      and e.event_key ~ '^bab-([1-9]|[1-7][0-9]|8[0-7])$'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now

    union all

    select
      'irodori'::text as material_type,
      e.event_key as material_key,
      case pg_catalog.split_part(e.event_key, '-', 1)
        when 'starter' then 'Starter'
        when 'elementary1' then 'Elementary 1'
        when 'elementary2' then 'Elementary 2'
        when 'preintermediate' then 'Pre-Intermediate'
        else 'Irodori'
      end || ' · Pelajaran ' || pg_catalog.right(e.event_key, 2) as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'material_completed'
      and e.event_category = 'irodori'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now

    union all

    select
      'jlpt'::text as material_type,
      e.event_key as material_key,
      pg_catalog.upper(pg_catalog.split_part(e.event_key, '-', 1))
        || ' · ' || e.event_key as material_label,
      e.visitor_id,
      e.session_id
    from public.fude_analytics_events e
    inner join tracked_sessions s on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.event_category = 'jlpt'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now
  ),
  matched_completions as (
    select distinct
      c.material_type,
      c.material_key,
      c.material_label,
      c.visitor_id,
      c.session_id
    from material_completions c
    inner join material_opens o
      on o.material_type = c.material_type
      and o.material_key = c.material_key
      and o.session_id = c.session_id
  ),
  material_activity as (
    select
      o.material_type,
      o.material_key,
      o.material_label,
      o.visitor_id,
      o.session_id,
      'opened'::text as activity
    from material_opens o

    union all

    select
      c.material_type,
      c.material_key,
      c.material_label,
      c.visitor_id,
      c.session_id,
      'completed'::text as activity
    from matched_completions c
  ),
  aggregated as (
    select
      a.material_type,
      a.material_key,
      a.material_label,
      pg_catalog.count(distinct a.visitor_id) filter (where a.activity = 'opened')::integer as opened_visitors,
      pg_catalog.count(distinct a.session_id) filter (where a.activity = 'opened')::integer as opened_sessions,
      pg_catalog.count(distinct a.visitor_id) filter (where a.activity = 'completed')::integer as completed_visitors,
      pg_catalog.count(distinct a.session_id) filter (where a.activity = 'completed')::integer as completed_sessions
    from material_activity a
    group by a.material_type, a.material_key, a.material_label
  )
  select pg_catalog.jsonb_build_object(
    'total_materials', (select pg_catalog.count(*)::integer from aggregated),
    'opened_materials', (
      select pg_catalog.count(*)::integer from aggregated where opened_sessions > 0
    ),
    'completed_materials', (
      select pg_catalog.count(*)::integer from aggregated where completed_sessions > 0
    ),
    'materials', coalesce(
      (
        select pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object(
            'category', a.material_type,
            'key', a.material_key,
            'label', a.material_label,
            'opened_visitors', a.opened_visitors,
            'opened_sessions', a.opened_sessions,
            'completed_visitors', a.completed_visitors,
            'completed_sessions', a.completed_sessions,
            'completion_rate', case
              when a.opened_sessions > 0
                then pg_catalog.round(100.0 * a.completed_sessions / a.opened_sessions, 1)
              else 0
            end
          )
          order by
            case a.material_type when 'bab' then 1 when 'irodori' then 2 else 3 end,
            a.opened_sessions desc,
            a.material_label
        )
        from aggregated a
      ),
      '[]'::jsonb
    ),
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;

revoke all on function public.fude_admin_analytics_materials(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_materials(integer)
  to authenticated;

commit;
