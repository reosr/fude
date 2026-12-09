-- Restrict Fude account tables to the minimum privileges used by the client.
-- RLS policies remain responsible for restricting each authenticated user to
-- their own rows. Table-wide privileges such as TRUNCATE are not constrained
-- by RLS, so neither client role should receive them.

begin;

revoke all privileges on table
  public.fude_profiles,
  public.fude_learning_progress,
  public.fude_jlpt_results,
  public.fude_irodori_progress,
  public.fude_study_progress,
  public.fude_gacha_data
from public, anon, authenticated;

grant select, insert, update on table
  public.fude_profiles,
  public.fude_learning_progress,
  public.fude_jlpt_results,
  public.fude_irodori_progress,
  public.fude_study_progress,
  public.fude_gacha_data
to authenticated;

commit;
