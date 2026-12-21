-- Close direct public access to the legacy browser analytics RPCs.
-- The Next.js /api/analytics route calls these with the server-only service role
-- key after origin checks, size limits and rate limiting. Direct anon access
-- would bypass those protections and allow unthrottled analytics pollution.

begin;

revoke all on function public.fude_track_analytics_v3(
  uuid, uuid, text, text, text, text, text, text, text, text, text, text
) from public, anon, authenticated;

grant execute on function public.fude_track_analytics_v3(
  uuid, uuid, text, text, text, text, text, text, text, text, text, text
) to service_role;

revoke all on function public.fude_track_analytics_event(
  uuid, uuid, text, text, text
) from public, anon, authenticated;

grant execute on function public.fude_track_analytics_event(
  uuid, uuid, text, text, text
) to service_role;

commit;
