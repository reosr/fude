-- Grant Gacha XP (EXP Hadiah) through the same idempotent claim ledger used by
-- fude_economy_grant. Needed by the Oni Kanji arc-end XP Scroll reward, which
-- is granted separately from the token reward (different reward_id).
-- Claims are recorded with xp = 0, tokens = 0 so the learning-XP ledger and
-- token claims stay untouched; gacha_xp lives on fude_economy.

begin;

create or replace function public.fude_gacha_xp_grant(
  p_user_id uuid,
  p_reward_id text,
  p_amount bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_granted boolean := false;
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;

  if p_reward_id is null
    or pg_catalog.length(p_reward_id) = 0
    or pg_catalog.length(p_reward_id) > 200
    or p_reward_id ~ '[[:cntrl:]]'
  then
    raise exception 'INVALID_REWARD_ID';
  end if;

  if p_amount is null or p_amount <= 0 or p_amount > 10000 then
    raise exception 'INVALID_REWARD_AMOUNT';
  end if;

  insert into public.fude_economy (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  perform 1
    from public.fude_economy e
    where e.user_id = p_user_id
    for update;

  insert into public.fude_reward_claims (user_id, reward_id, xp, tokens)
  values (p_user_id, p_reward_id, 0, 0)
  on conflict (user_id, reward_id) do nothing;

  if found then
    v_granted := true;
    update public.fude_economy
    set
      gacha_xp = gacha_xp + p_amount,
      updated_at = now()
    where user_id = p_user_id;

    perform public.fude_economy_mirror(p_user_id);
  end if;

  return pg_catalog.jsonb_build_object('granted', v_granted)
    || public.fude_economy_state(p_user_id);
end;
$function$;

revoke all on function public.fude_gacha_xp_grant(uuid, text, bigint) from public, anon, authenticated;
grant execute on function public.fude_gacha_xp_grant(uuid, text, bigint) to service_role;

commit;
