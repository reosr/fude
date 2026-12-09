-- Per-material learning analytics for Minna no Nihongo, Irodori and JLPT.
-- Stores only material IDs and aggregate activity; no answers or learning content.

begin;

-- Extend the existing aggregate event table with material open/completion events.
alter table public.fude_analytics_events
  drop constraint if exists fude_analytics_events_event_name_check,
  drop constraint if exists fude_analytics_events_category_check,
  drop constraint if exists fude_analytics_events_key_check;

alter table public.fude_analytics_events
  add constraint fude_analytics_events_event_name_check
    check (event_name in (
      'account_session',
      'account_created',
      'quiz_completed',
      'material_opened',
      'material_completed'
    )),
  add constraint fude_analytics_events_category_check
    check (
      (event_name = 'quiz_completed' and event_category in ('bab', 'jlpt'))
      or (event_name = 'material_opened' and event_category = 'bab')
      or (event_name = 'material_completed' and event_category = 'irodori')
      or (event_name in ('account_session', 'account_created') and event_category is null)
    ),
  add constraint fude_analytics_events_key_check
    check (
      (
        event_name in ('quiz_completed', 'material_opened', 'material_completed')
        and event_key is not null
        and pg_catalog.length(event_key) between 1 and 80
      )
      or (
        event_name in ('account_session', 'account_created')
        and event_key is null
      )
    );

-- Keep the existing browser/session identity model. Learning components send
-- only a category and a validated material key through the root tracker.
create or replace function public.fude_track_analytics_event(
  p_session_id uuid,
  p_visitor_id uuid,
  p_event_name text,
  p_event_category text default null,
  p_event_key text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_event_category text;
  v_event_key text;
begin
  if p_session_id is null or p_visitor_id is null then
    raise exception 'INVALID_ANALYTICS_SESSION';
  end if;

  if p_event_name is null or p_event_name not in (
    'account_session',
    'quiz_completed',
    'material_opened',
    'material_completed'
  ) then
    raise exception 'INVALID_ANALYTICS_EVENT';
  end if;

  -- Do not retain analytics events from an authenticated admin account.
  if auth.uid() is not null and exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = auth.uid()
  ) then
    delete from public.fude_analytics_sessions s
    where s.visitor_id = p_visitor_id;
    return;
  end if;

  if p_event_name = 'account_session' then
    if auth.uid() is null then
      raise exception 'AUTH_REQUIRED';
    end if;

    v_event_category := null;
    v_event_key := null;
  elsif p_event_name = 'quiz_completed' then
    if p_event_category is null
      or p_event_category not in ('bab', 'jlpt')
      or p_event_key is null
      or pg_catalog.length(p_event_key) > 80
      or p_event_key !~ '^[a-zA-Z0-9_-]+
    v_event_key := p_event_key;
  elsif p_event_name = 'material_opened' then
    if p_event_category is distinct from 'bab'
      or p_event_key is null
      or p_event_key !~ '^bab-(?:[1-9]|[1-7][0-9]|8[0-7])$'
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := 'bab';
    v_event_key := p_event_key;
  else
    if p_event_category is distinct from 'irodori'
      or p_event_key is null
      or p_event_key !~ '^(?:starter|elementary1|elementary2|preintermediate)-(?:0[1-9]|1[0-8])$'
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := 'irodori';
    v_event_key := p_event_key;
  end if;

  -- An event must belong to a visitor session already created by the tracker.
  if not exists (
    select 1
    from public.fude_analytics_sessions s
    where s.session_id = p_session_id
      and s.visitor_id = p_visitor_id
  ) then
    return;
  end if;

  insert into public.fude_analytics_events (
    session_id,
    visitor_id,
    event_name,
    event_category,
    event_key,
    occurred_at
  )
  values (
    p_session_id,
    p_visitor_id,
    p_event_name,
    v_event_category,
    v_event_key,
    v_now
  )
  on conflict do nothing;

  -- Infer a new Fude account from Supabase's created_at timestamp. The user ID
  -- is checked transiently and is never copied into the analytics table.
  if p_event_name = 'account_session' and exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and u.created_at >= v_now - interval '15 minutes'
      and u.created_at <= v_now
  ) then
    insert into public.fude_analytics_events (
      session_id,
      visitor_id,
      event_name,
      event_category,
      event_key,
      occurred_at
    )
    values (
      p_session_id,
      p_visitor_id,
      'account_created',
      null,
      null,
      v_now
    )
    on conflict do nothing;
  end if;
end;
$function$;

revoke all on function public.fude_track_analytics_event(uuid, uuid, text, text, text)
  from public;
grant execute on function public.fude_track_analytics_event(uuid, uuid, text, text, text)
  to anon, authenticated;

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
    -- Activity is filtered by event/pageview time below, not by when the
    -- browser session originally started.
    select s.session_id, s.visitor_id
    from public.fude_analytics_sessions s
  ),
  material_opens as (
    -- Bab opens are emitted when a learner enters a specific Bab detail view.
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

    -- Irodori lesson opens are derived from already-recorded lesson pageviews.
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

    -- JLPT set opens are derived from the set-specific quiz route.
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
      and p.path ~ '^/jlpt/n[1-5]/[^/]+$'
  ),
  material_completions as (
    -- Bab and JLPT completions use the existing quiz completion event.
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
      and e.event_key ~ '^bab-(?:[1-9]|[1-7][0-9]|8[0-7])$'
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
    -- A completion contributes to the completion ratio only when the same
    -- session opened that exact material during the selected reporting range.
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
    'total_materials', (
      select pg_catalog.count(*)::integer from aggregated
    ),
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

      or (
        p_event_category = 'bab'
        and p_event_key !~ '^bab-(?:[1-9]|[1-7][0-9]|8[0-7])
    v_event_key := p_event_key;
  elsif p_event_name = 'material_opened' then
    if p_event_category <> 'bab'
      or p_event_key is null
      or p_event_key !~ '^bab-(?:[1-9]|[1-7][0-9]|8[0-7])$'
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := 'bab';
    v_event_key := p_event_key;
  else
    if p_event_category <> 'irodori'
      or p_event_key is null
      or p_event_key !~ '^(?:starter|elementary1|elementary2|preintermediate)-(?:0[1-9]|1[0-8])$'
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := 'irodori';
    v_event_key := p_event_key;
  end if;

  -- An event must belong to a visitor session already created by the tracker.
  if not exists (
    select 1
    from public.fude_analytics_sessions s
    where s.session_id = p_session_id
      and s.visitor_id = p_visitor_id
  ) then
    return;
  end if;

  insert into public.fude_analytics_events (
    session_id,
    visitor_id,
    event_name,
    event_category,
    event_key,
    occurred_at
  )
  values (
    p_session_id,
    p_visitor_id,
    p_event_name,
    v_event_category,
    v_event_key,
    v_now
  )
  on conflict do nothing;

  -- Infer a new Fude account from Supabase's created_at timestamp. The user ID
  -- is checked transiently and is never copied into the analytics table.
  if p_event_name = 'account_session' and exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and u.created_at >= v_now - interval '15 minutes'
      and u.created_at <= v_now
  ) then
    insert into public.fude_analytics_events (
      session_id,
      visitor_id,
      event_name,
      event_category,
      event_key,
      occurred_at
    )
    values (
      p_session_id,
      p_visitor_id,
      'account_created',
      null,
      null,
      v_now
    )
    on conflict do nothing;
  end if;
end;
$function$;

revoke all on function public.fude_track_analytics_event(uuid, uuid, text, text, text)
  from public;
grant execute on function public.fude_track_analytics_event(uuid, uuid, text, text, text)
  to anon, authenticated;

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
    select s.session_id, s.visitor_id
    from public.fude_analytics_sessions s
    where s.started_at >= v_start
      and s.started_at <= v_now
  ),
  material_opens as (
    -- Bab opens are emitted when a learner enters a specific Bab detail view.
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

    -- Irodori lesson opens are derived from already-recorded lesson pageviews.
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

    -- JLPT set opens are derived from the set-specific quiz route.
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
      and p.path ~ '^/jlpt/n[1-5]/[^/]+$'
  ),
  material_completions as (
    -- Bab and JLPT completions use the existing quiz completion event.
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
      and e.event_key ~ '^bab-(?:[1-9]|[1-7][0-9]|8[0-7])$'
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
    -- A completion contributes to the completion ratio only when the same
    -- session opened that exact material during the selected reporting range.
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
    'total_materials', (
      select pg_catalog.count(*)::integer from aggregated
    ),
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

      )
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := p_event_category;
    v_event_key := p_event_key;
  elsif p_event_name = 'material_opened' then
    if p_event_category <> 'bab'
      or p_event_key is null
      or p_event_key !~ '^bab-(?:[1-9]|[1-7][0-9]|8[0-7])$'
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := 'bab';
    v_event_key := p_event_key;
  else
    if p_event_category <> 'irodori'
      or p_event_key is null
      or p_event_key !~ '^(?:starter|elementary1|elementary2|preintermediate)-(?:0[1-9]|1[0-8])$'
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

    v_event_category := 'irodori';
    v_event_key := p_event_key;
  end if;

  -- An event must belong to a visitor session already created by the tracker.
  if not exists (
    select 1
    from public.fude_analytics_sessions s
    where s.session_id = p_session_id
      and s.visitor_id = p_visitor_id
  ) then
    return;
  end if;

  insert into public.fude_analytics_events (
    session_id,
    visitor_id,
    event_name,
    event_category,
    event_key,
    occurred_at
  )
  values (
    p_session_id,
    p_visitor_id,
    p_event_name,
    v_event_category,
    v_event_key,
    v_now
  )
  on conflict do nothing;

  -- Infer a new Fude account from Supabase's created_at timestamp. The user ID
  -- is checked transiently and is never copied into the analytics table.
  if p_event_name = 'account_session' and exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and u.created_at >= v_now - interval '15 minutes'
      and u.created_at <= v_now
  ) then
    insert into public.fude_analytics_events (
      session_id,
      visitor_id,
      event_name,
      event_category,
      event_key,
      occurred_at
    )
    values (
      p_session_id,
      p_visitor_id,
      'account_created',
      null,
      null,
      v_now
    )
    on conflict do nothing;
  end if;
end;
$function$;

revoke all on function public.fude_track_analytics_event(uuid, uuid, text, text, text)
  from public;
grant execute on function public.fude_track_analytics_event(uuid, uuid, text, text, text)
  to anon, authenticated;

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
    select s.session_id, s.visitor_id
    from public.fude_analytics_sessions s
    where s.started_at >= v_start
      and s.started_at <= v_now
  ),
  material_opens as (
    -- Bab opens are emitted when a learner enters a specific Bab detail view.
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

    -- Irodori lesson opens are derived from already-recorded lesson pageviews.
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

    -- JLPT set opens are derived from the set-specific quiz route.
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
      and p.path ~ '^/jlpt/n[1-5]/[^/]+$'
  ),
  material_completions as (
    -- Bab and JLPT completions use the existing quiz completion event.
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
      and e.event_key ~ '^bab-(?:[1-9]|[1-7][0-9]|8[0-7])$'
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
    -- A completion contributes to the completion ratio only when the same
    -- session opened that exact material during the selected reporting range.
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
    'total_materials', (
      select pg_catalog.count(*)::integer from aggregated
    ),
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
