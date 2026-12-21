-- Beri akses tabel ekonomi ke service_role.
-- RPC ekonomi berjalan sebagai security definer, tetapi beberapa route
-- (daily, jlpt, gacha) membaca/menulis tabel langsung dengan service client.
grant select, insert, update, delete on table
  public.fude_economy,
  public.fude_reward_claims,
  public.fude_verified_completions,
  public.fude_verified_jlpt,
  public.fude_owned_frames,
  public.fude_token_spends,
  public.fude_gacha_rolls
to service_role;

grant usage, select on sequence public.fude_gacha_rolls_id_seq to service_role;
