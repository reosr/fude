-- Privacy-conscious usage funnel for Fude.
-- Stores random visitor/session IDs and coarse event categories only.
-- No email, auth user ID, answer content, IP address or raw user-agent is stored.

begin;

create table if not exists public.fude_analytics_events (
  event_id bigint generated always as identity primary key,
  session_id uuid not null
    references public.fude_analytics_sessions(session_id) on delete cascade,
  visitor_id uuid not null,
  event_name text not null
    check (event_name in ('account_session', 'account_created', 'quiz_completed')),
  event_category text,
  event_key text,
  occurred_at timestamptz not null default pg_catalog.clock_timestamp(),
  constraint fude_analytics_events_category_check
    check (
      (event_name = 'quiz_completed' and event_category is not null and event_category in ('bab', 'jlpt'))
      or (event_name <> 'quiz_completed' and event_category is null)
    ),
  constraint fude_analytics_events_key_check
    check (
      (event_name = 'quiz_completed' and event_key is not null and pg_catalog.length(event_key) between 1 and 80)
      or (event_name <> 'quiz_completed' and event_key is null)
    )
);

create index if not exists fude_analytics_events_occurred_at_idx
  on public.fude_analytics_events (occurred_at desc);
create index if not exists fude_analytics_events_visitor_name_idx
  on public.fude_analytics_events (visitor_id, event_name, occurred_at desc);
create index if not exists fude_analytics_events_category_idx
  on public.fude_analytics_events (event_category, occurred_at desc);

-- A visitor can complete the same quiz set once per session in this aggregate.
create unique index if not exists fude_analytics_events_session_unique_idx
  on public.fude_analytics_events (
    session_id,
    event_name,
    coalesce(event_category, ''),
    coalesce(event_key, '')
  );

-- Do not store more than one "new account" signal for the same browser ID.
create unique index if not exists fude_analytics_events_account_created_visitor_idx
  on public.fude_analytics_events (visitor_id)
  where event_name = 'account_created';

alter table public.fude_analytics_events enable row level security;
revoke all privileges on table public.fude_analytics_events from public, anon, authenticated;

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

  if p_event_name is null or p_event_name not in ('account_session', 'quiz_completed') then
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
  else
    v_event_category := case
      when p_event_category in ('bab', 'jlpt') then p_event_category
      else null
    end;

    if v_event_category is null
      or p_event_key is null
      or pg_catalog.length(p_event_key) > 80
      or p_event_key !~ '^[a-zA-Z0-9_-]+$'
    then
      raise exception 'INVALID_ANALYTICS_EVENT_METADATA';
    end if;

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

create or replace function public.fude_admin_analytics_funnel(p_days integer default 7)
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
    select s.session_id, s.visitor_id
    from public.fude_analytics_sessions s
    where s.started_at >= v_start
      and s.started_at <= v_now
  ),
  visitor_totals as (
    select
      pg_catalog.count(distinct s.visitor_id)::integer as visitors,
      pg_catalog.count(*)::integer as sessions
    from period_sessions s
  ),
  login_visitors as (
    select pg_catalog.count(distinct e.visitor_id)::integer as visitors
    from public.fude_analytics_events e
    inner join period_sessions s
      on s.session_id = e.session_id
    where e.event_name = 'account_session'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now
  ),
  account_creations as (
    select pg_catalog.count(distinct e.visitor_id)::integer as visitors
    from public.fude_analytics_events e
    inner join period_sessions s
      on s.session_id = e.session_id
    where e.event_name = 'account_created'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now
  ),
  learning_visitors as (
    select pg_catalog.count(distinct s.visitor_id)::integer as visitors
    from public.fude_analytics_pageviews p
    inner join period_sessions s
      on s.session_id = p.session_id
    where p.viewed_at >= v_start
      and p.viewed_at <= v_now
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
  quiz_visitors as (
    select pg_catalog.count(distinct e.visitor_id)::integer as visitors
    from public.fude_analytics_events e
    inner join period_sessions s
      on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now
  ),
  quiz_totals as (
    select
      pg_catalog.count(*) filter (where e.event_category = 'bab')::integer as bab_completions,
      pg_catalog.count(*) filter (where e.event_category = 'jlpt')::integer as jlpt_completions,
      pg_catalog.count(*)::integer as total_completions
    from public.fude_analytics_events e
    inner join period_sessions s
      on s.session_id = e.session_id
    where e.event_name = 'quiz_completed'
      and e.occurred_at >= v_start
      and e.occurred_at <= v_now
  ),
  returning_visitors as (
    select pg_catalog.count(*)::integer as visitors
    from (
      select s.visitor_id
      from period_sessions s
      group by s.visitor_id
      having pg_catalog.count(distinct s.session_id) > 1
    ) returning_ids
  )
  select pg_catalog.jsonb_build_object(
    'visitors', (select visitors from visitor_totals),
    'sessions', (select sessions from visitor_totals),
    'logged_in_visitors', (select visitors from login_visitors),
    'new_accounts', (select visitors from account_creations),
    'learning_visitors', (select visitors from learning_visitors),
    'quiz_visitors', (select visitors from quiz_visitors),
    'quiz_completions', (select total_completions from quiz_totals),
    'bab_quiz_completions', (select bab_completions from quiz_totals),
    'jlpt_quiz_completions', (select jlpt_completions from quiz_totals),
    'returning_visitors', (select visitors from returning_visitors),
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;

revoke all on function public.fude_admin_analytics_funnel(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_funnel(integer)
  to authenticated;

-- Extend the admin-only reset to include the new funnel event table.
create or replace function public.fude_admin_analytics_reset()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_reset_at timestamptz := pg_catalog.clock_timestamp();
begin
  if auth.uid() is null or not exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = auth.uid()
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  truncate table
    public.fude_analytics_events,
    public.fude_analytics_pageviews,
    public.fude_analytics_sessions
  restart identity;

  return pg_catalog.jsonb_build_object(
    'reset', true,
    'reset_at', v_reset_at
  );
end;
$function$;

revoke all on function public.fude_admin_analytics_reset()
  from public, anon;
grant execute on function public.fude_admin_analytics_reset()
  to authenticated;

commit;
