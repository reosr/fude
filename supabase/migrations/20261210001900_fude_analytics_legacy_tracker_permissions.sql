-- Retire direct public access to legacy analytics tracking RPCs.
-- The browser tracker uses v3; v3 calls v2 internally as SECURITY DEFINER.
-- Keep v3 and fude_track_analytics_event public because the client needs them.

begin;

revoke all on function public.fude_track_analytics(uuid, uuid, text, text)
  from public, anon, authenticated;

revoke all on function public.fude_track_analytics_v2(
  uuid, uuid, text, text, text, text, text, text, text, text
) from public, anon, authenticated;

commit;
