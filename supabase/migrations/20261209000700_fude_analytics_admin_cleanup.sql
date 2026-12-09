-- Remove historical analytics rows belonging to the current admin browser ID.
-- The random browser ID is not linked to a real-world identity.
-- Existing non-admin visitor records are preserved.

begin;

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

  -- Exclude admins on every route and purge this browser ID's earlier test data.
  -- Child pageview rows are deleted through the session foreign-key cascade.
  if auth.uid() is not null and exists (
    select 1
    from public.fude_analytics_admins a
    where a.user_id = auth.uid()
  ) then
    delete from public.fude_analytics_sessions s
    where s.visitor_id = p_visitor_id;

    return;
  end if;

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

commit;
