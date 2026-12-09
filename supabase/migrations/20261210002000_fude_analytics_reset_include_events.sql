-- Include all Analytics child tables when resetting visitor data.
-- Avoid TRUNCATE ... CASCADE so unrelated referencing tables are never cleared.

begin;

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

  -- Explicitly include both child tables and the parent table.
  -- RESTART IDENTITY resets the identity sequences for events and pageviews.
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
