-- Privacy-conscious visitor analytics for the Fude admin dashboard.
-- Random browser/session IDs only. No IP address, email, or learning activity is stored.

begin;

create table if not exists public.fude_analytics_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.fude_analytics_sessions (
  session_id uuid primary key,
  visitor_id uuid not null,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  last_path text not null default '/',
  page_views integer not null default 0 check (page_views >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0)
);

create index if not exists fude_analytics_sessions_started_at_idx
  on public.fude_analytics_sessions (started_at desc);
create index if not exists fude_analytics_sessions_last_seen_at_idx
  on public.fude_analytics_sessions (last_seen_at desc);
create index if not exists fude_analytics_sessions_visitor_id_idx
  on public.fude_analytics_sessions (visitor_id);

create table if not exists public.fude_analytics_pageviews (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.fude_analytics_sessions(session_id) on delete cascade,
  path text not null,
  viewed_at timestamptz not null default now()
);

create index if not exists fude_analytics_pageviews_viewed_at_idx
  on public.fude_analytics_pageviews (viewed_at desc);
create index if not exists fude_analytics_pageviews_path_viewed_at_idx
  on public.fude_analytics_pageviews (path, viewed_at desc);

alter table public.fude_analytics_admins enable row level security;
alter table public.fude_analytics_sessions enable row level security;
alter table public.fude_analytics_pageviews enable row level security;

revoke all privileges on table
  public.fude_analytics_admins,
  public.fude_analytics_sessions,
  public.fude_analytics_pageviews
from public, anon, authenticated;

grant select on table
  public.fude_analytics_admins,
  public.fude_analytics_sessions,
  public.fude_analytics_pageviews
to authenticated;

drop policy if exists "Fude analytics admins can read own access"
  on public.fude_analytics_admins;
create policy "Fude analytics admins can read own access"
  on public.fude_analytics_admins
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Fude admins can read analytics sessions"
  on public.fude_analytics_sessions;
create policy "Fude admins can read analytics sessions"
  on public.fude_analytics_sessions
  for select to authenticated
  using (
    exists (
      select 1
      from public.fude_analytics_admins a
      where a.user_id = (select auth.uid())
    )
  );

drop policy if exists "Fude admins can read analytics pageviews"
  on public.fude_analytics_pageviews;
create policy "Fude admins can read analytics pageviews"
  on public.fude_analytics_pageviews
  for select to authenticated
  using (
    exists (
      select 1
      from public.fude_analytics_admins a
      where a.user_id = (select auth.uid())
    )
  );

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

revoke all on function public.fude_track_analytics(uuid, uuid, text, text)
  from public;
grant execute on function public.fude_track_analytics(uuid, uuid, text, text)
  to anon, authenticated;

create or replace function public.fude_admin_analytics_summary(p_days integer default 7)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_days integer := case when p_days in (7, 30, 90) then p_days else 7 end;
  v_now timestamptz := pg_catalog.now();
  v_start timestamptz;
  v_today_start timestamptz;
  v_daily jsonb;
  v_top_pages jsonb;
  v_result jsonb;
begin
  if auth.uid() is null or not exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = auth.uid()
  ) then
    raise exception 'ADMIN_REQUIRED';
  end if;

  v_today_start :=
    pg_catalog.date_trunc('day', v_now at time zone 'Asia/Jakarta')
    at time zone 'Asia/Jakarta';
  v_start :=
    (((v_now at time zone 'Asia/Jakarta')::date - (v_days - 1))::timestamp)
    at time zone 'Asia/Jakarta';

  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'date', (days.day at time zone 'Asia/Jakarta')::date::text,
        'visitors', stats.visitors,
        'sessions', stats.sessions,
        'page_views', page_stats.page_views
      )
      order by days.day
    ),
    '[]'::jsonb
  )
  into v_daily
  from pg_catalog.generate_series(
    v_start,
    v_today_start,
    interval '1 day'
  ) as days(day)
  cross join lateral (
    select
      pg_catalog.count(distinct s.visitor_id)::integer as visitors,
      pg_catalog.count(*)::integer as sessions
    from public.fude_analytics_sessions s
    where s.started_at >= days.day
      and s.started_at < days.day + interval '1 day'
  ) as stats
  cross join lateral (
    select pg_catalog.count(*)::integer as page_views
    from public.fude_analytics_pageviews p
    where p.viewed_at >= days.day
      and p.viewed_at < days.day + interval '1 day'
  ) as page_stats;

  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'path', ranked.path,
        'views', ranked.views
      )
      order by ranked.views desc, ranked.path
    ),
    '[]'::jsonb
  )
  into v_top_pages
  from (
    select p.path, pg_catalog.count(*)::integer as views
    from public.fude_analytics_pageviews p
    where p.viewed_at >= v_start
    group by p.path
    order by views desc, p.path
    limit 8
  ) as ranked;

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
    'today_visitors', (
      select pg_catalog.count(distinct s.visitor_id)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_today_start
    ),
    'today_sessions', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_today_start
    ),
    'today_page_views', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_pageviews p
      where p.viewed_at >= v_today_start
    ),
    'period_visitors', (
      select pg_catalog.count(distinct s.visitor_id)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_start
    ),
    'period_sessions', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_start
    ),
    'period_page_views', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_pageviews p
      where p.viewed_at >= v_start
    ),
    'total_visitors', (
      select pg_catalog.count(distinct s.visitor_id)::integer
      from public.fude_analytics_sessions s
    ),
    'total_sessions', (
      select pg_catalog.count(*)::integer
      from public.fude_analytics_sessions s
    ),
    'average_duration_seconds', (
      select coalesce(
        pg_catalog.round(
          pg_catalog.avg(
            s.duration_seconds
            + case
                when s.last_seen_at >= v_now - interval '45 seconds'
                then least(
                  30,
                  greatest(
                    0,
                    floor(
                      extract(epoch from (v_now - s.last_seen_at))
                    )::integer
                  )
                )
                else 0
              end
          )
        ),
        0
      )::integer
      from public.fude_analytics_sessions s
      where s.started_at >= v_start
    ),
    'daily', v_daily,
    'top_pages', v_top_pages,
    'updated_at', v_now
  )
  into v_result;

  return v_result;
end;
$function$;

revoke all on function public.fude_admin_analytics_summary(integer)
  from public, anon;
grant execute on function public.fude_admin_analytics_summary(integer)
  to authenticated;

-- Realtime changes are broadcast only to authenticated sessions allowed by RLS.
do $$
begin
  if exists (
    select 1
    from pg_catalog.pg_publication
    where pubname = 'supabase_realtime'
  ) then
    if not exists (
      select 1
      from pg_catalog.pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'fude_analytics_sessions'
    ) then
      alter publication supabase_realtime
        add table public.fude_analytics_sessions;
    end if;

    if not exists (
      select 1
      from pg_catalog.pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'fude_analytics_pageviews'
    ) then
      alter publication supabase_realtime
        add table public.fude_analytics_pageviews;
    end if;
  end if;
end
$$;

commit;
