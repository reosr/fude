-- Keep Gacha XP Scroll rewards server-authoritative and separate from learning XP.
-- XP is computed from the server-approved reward payload and applied in the same
-- transaction as the token spend, frame ownership, and gacha roll record.

begin;

alter table public.fude_economy
  add column if not exists gacha_xp bigint not null default 0
  check (gacha_xp >= 0);

create or replace function public.fude_economy_state(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_xp bigint := 0;
  v_tokens bigint := 0;
  v_gacha_xp bigint := 0;
  v_claims jsonb;
  v_spends jsonb;
  v_frames jsonb;
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;

  select e.total_xp, e.token_balance, e.gacha_xp
    into v_xp, v_tokens, v_gacha_xp
    from public.fude_economy e
    where e.user_id = p_user_id;

  if not found then
    v_xp := 0;
    v_tokens := 0;
    v_gacha_xp := 0;
  end if;

  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'reward_id', c.reward_id,
        'xp', c.xp,
        'tokens', c.tokens,
        'created_at', c.created_at
      )
      order by c.created_at, c.reward_id
    ),
    '[]'::jsonb
  )
  into v_claims
  from public.fude_reward_claims c
  where c.user_id = p_user_id;

  select coalesce(
    pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'action_id', s.action_id,
        'amount', s.amount,
        'created_at', s.created_at
      )
      order by s.created_at desc, s.action_id
    ),
    '[]'::jsonb
  )
  into v_spends
  from public.fude_token_spends s
  where s.user_id = p_user_id;

  select coalesce(
    pg_catalog.jsonb_agg(f.frame_id order by f.frame_id),
    '[]'::jsonb
  )
  into v_frames
  from public.fude_owned_frames f
  where f.user_id = p_user_id;

  return pg_catalog.jsonb_build_object(
    'total_xp', v_xp,
    'token_balance', v_tokens,
    'gacha_xp', v_gacha_xp,
    'level', public.fude_level_for_xp(v_xp),
    'claims', v_claims,
    'spends', v_spends,
    'owned_frames', v_frames
  );
end;
$function$;

create or replace function public.fude_gacha_commit(
  p_user_id uuid,
  p_transaction_id text,
  p_cost integer,
  p_rewards jsonb,
  p_frames text[]
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_balance bigint := 0;
  v_roll_gacha_xp bigint := 0;
  v_frame text;
  v_reward_frames text[] := array[]::text[];
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;

  if p_transaction_id is null
    or pg_catalog.length(p_transaction_id) < 8
    or pg_catalog.length(p_transaction_id) > 80
    or p_transaction_id !~ '^[a-zA-Z0-9_-]+$'
  then
    raise exception 'INVALID_TRANSACTION_ID';
  end if;

  if p_cost is null or p_cost not in (1, 10) then
    raise exception 'INVALID_GACHA_COST';
  end if;

  if p_rewards is null or pg_catalog.jsonb_typeof(p_rewards) <> 'array'
    or pg_catalog.jsonb_array_length(p_rewards) <> p_cost
  then
    raise exception 'INVALID_GACHA_REWARDS';
  end if;

  -- Accept only the reward IDs and XP amounts defined by the server-side pool.
  if exists (
    select 1
    from pg_catalog.jsonb_array_elements(p_rewards) as item(reward)
    where not coalesce(
      (
        item.reward->>'kind' = 'frame'
        and item.reward->>'id' ~ '^frame:(dark|cute|cyber|ice):([1-9]|1[0-3])$'
      )
      or (
        item.reward->>'kind' = 'xp-scroll'
        and (
          (item.reward->>'id' = 'xp-scroll:small' and item.reward->>'size' = 'small' and item.reward->>'xp' = '100')
          or (item.reward->>'id' = 'xp-scroll:medium' and item.reward->>'size' = 'medium' and item.reward->>'xp' = '300')
          or (item.reward->>'id' = 'xp-scroll:large' and item.reward->>'size' = 'large' and item.reward->>'xp' = '1000')
        )
      ),
      false
    )
  ) then
    raise exception 'INVALID_GACHA_REWARD_ITEM';
  end if;

  select coalesce(
    pg_catalog.array_agg(item.reward->>'id' order by item.ordinality),
    array[]::text[]
  )
  into v_reward_frames
  from pg_catalog.jsonb_array_elements(p_rewards) with ordinality as item(reward, ordinality)
  where item.reward->>'kind' = 'frame';

  if coalesce(p_frames, array[]::text[]) <> v_reward_frames then
    raise exception 'INVALID_GACHA_FRAMES';
  end if;

  select coalesce(
    pg_catalog.sum(
      case
        when item.reward->>'kind' = 'xp-scroll' then (item.reward->>'xp')::bigint
        else 0
      end
    ),
    0
  )
  into v_roll_gacha_xp
  from pg_catalog.jsonb_array_elements(p_rewards) as item(reward);

  insert into public.fude_economy (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  select e.token_balance
    into v_balance
    from public.fude_economy e
    where e.user_id = p_user_id
    for update;

  if exists (
    select 1 from public.fude_token_spends s
    where s.user_id = p_user_id and s.action_id = 'gacha:' || p_transaction_id
  ) then
    return pg_catalog.jsonb_build_object('ok', true, 'replayed', true)
      || public.fude_economy_state(p_user_id);
  end if;

  if v_balance < p_cost then
    return pg_catalog.jsonb_build_object(
      'ok', false,
      'reason', 'insufficient-tokens'
    ) || public.fude_economy_state(p_user_id);
  end if;

  insert into public.fude_token_spends (user_id, action_id, amount)
  values (p_user_id, 'gacha:' || p_transaction_id, p_cost);

  update public.fude_economy
  set
    token_balance = token_balance - p_cost,
    gacha_xp = gacha_xp + v_roll_gacha_xp,
    updated_at = now()
  where user_id = p_user_id;

  if p_frames is not null then
    foreach v_frame in array p_frames loop
      if v_frame ~ '^frame:(dark|cute|cyber|ice):([1-9]|1[0-3])$' then
        insert into public.fude_owned_frames (user_id, frame_id)
        values (p_user_id, v_frame)
        on conflict (user_id, frame_id) do nothing;
      end if;
    end loop;
  end if;

  insert into public.fude_gacha_rolls (user_id, transaction_id, cost, rewards)
  values (p_user_id, p_transaction_id, p_cost, p_rewards)
  on conflict (user_id, transaction_id) do nothing;

  perform public.fude_economy_mirror(p_user_id);

  return pg_catalog.jsonb_build_object('ok', true)
    || public.fude_economy_state(p_user_id);
end;
$function$;

revoke all on function public.fude_economy_state(uuid) from public, anon, authenticated;
revoke all on function public.fude_gacha_commit(uuid, text, integer, jsonb, text[]) from public, anon, authenticated;
grant execute on function public.fude_economy_state(uuid) to service_role;
grant execute on function public.fude_gacha_commit(uuid, text, integer, jsonb, text[]) to service_role;

commit;
