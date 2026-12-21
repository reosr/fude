-- Server-authoritative economy for Fude.
-- XP and Tokens are owned by the server. Authenticated clients can only read
-- their mirrored values; every change goes through SECURITY DEFINER functions
-- that are executable by service_role only (called by verified Next.js routes).
-- All existing account balances start from zero per product decision.

begin;

create table if not exists public.fude_economy (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_xp bigint not null default 0 check (total_xp >= 0),
  token_balance bigint not null default 0 check (token_balance >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fude_reward_claims (
  user_id uuid not null references auth.users(id) on delete cascade,
  reward_id text not null,
  xp bigint not null default 0 check (xp >= 0),
  tokens bigint not null default 0 check (tokens >= 0),
  created_at timestamptz not null default now(),
  primary key (user_id, reward_id)
);

create table if not exists public.fude_verified_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('chapter', 'irodori', 'story', 'practical', 'vocab')),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

create table if not exists public.fude_verified_jlpt (
  user_id uuid not null references auth.users(id) on delete cascade,
  set_id text not null,
  level text not null,
  score_percent integer not null default 0 check (score_percent >= 0 and score_percent <= 100),
  total_correct integer not null default 0 check (total_correct >= 0),
  total_questions integer not null default 0 check (total_questions >= 0),
  is_finished boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, set_id)
);

create table if not exists public.fude_owned_frames (
  user_id uuid not null references auth.users(id) on delete cascade,
  frame_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, frame_id)
);

create table if not exists public.fude_token_spends (
  user_id uuid not null references auth.users(id) on delete cascade,
  action_id text not null,
  amount bigint not null check (amount > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, action_id)
);

create table if not exists public.fude_gacha_rolls (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  transaction_id text not null,
  cost integer not null check (cost > 0),
  rewards jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, transaction_id)
);

alter table public.fude_economy enable row level security;
alter table public.fude_reward_claims enable row level security;
alter table public.fude_verified_completions enable row level security;
alter table public.fude_verified_jlpt enable row level security;
alter table public.fude_owned_frames enable row level security;
alter table public.fude_token_spends enable row level security;
alter table public.fude_gacha_rolls enable row level security;

revoke all privileges on table
  public.fude_economy,
  public.fude_reward_claims,
  public.fude_verified_completions,
  public.fude_verified_jlpt,
  public.fude_owned_frames,
  public.fude_token_spends,
  public.fude_gacha_rolls
from public, anon, authenticated;

-- Zero start for every existing account.
update public.fude_learning_progress
set
  total_xp = 0,
  xp_base = 0,
  xp_events = '[]'::jsonb,
  xp_rewards = '[]'::jsonb,
  token_balance = 0,
  token_rewards = '[]'::jsonb,
  token_spends = '[]'::jsonb;

update public.fude_profiles
set profile = jsonb_set(profile, '{ownedGachaFrames}', '[]'::jsonb, true)
where profile ? 'ownedGachaFrames';

update public.fude_gacha_data
set
  inventory = '{"version":2,"badges":{},"newBadgeIds":[],"updatedAt":0}'::jsonb,
  history = '[]'::jsonb;

alter table public.fude_learning_progress
  alter column total_xp set default 0,
  alter column xp_base set default 0,
  alter column xp_events set default '[]'::jsonb,
  alter column xp_rewards set default '[]'::jsonb,
  alter column token_balance set default 0,
  alter column token_rewards set default '[]'::jsonb,
  alter column token_spends set default '[]'::jsonb;

create or replace function public.fude_level_for_xp(p_xp bigint)
returns integer
language sql
immutable
set search_path = ''
as $function$
  select greatest(
    1,
    pg_catalog.floor(
      (-450.0 + pg_catalog.sqrt(202500.0 + 200.0 * (case when coalesce(p_xp, 0) > 0 then coalesce(p_xp, 0) else 0 end)::double precision))
      / 100.0
    )::integer + 1
  );
$function$;

create or replace function public.fude_economy_state(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_xp bigint := 0;
  v_tokens bigint := 0;
  v_claims jsonb;
  v_spends jsonb;
  v_frames jsonb;
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;

  select e.total_xp, e.token_balance
    into v_xp, v_tokens
    from public.fude_economy e
    where e.user_id = p_user_id;

  if not found then
    v_xp := 0;
    v_tokens := 0;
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
    'level', public.fude_level_for_xp(v_xp),
    'claims', v_claims,
    'spends', v_spends,
    'owned_frames', v_frames
  );
end;
$function$;

-- Keep the legacy synced columns as a read-only mirror for cloud sync.
create or replace function public.fude_economy_mirror(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_xp bigint := 0;
  v_tokens bigint := 0;
  v_xp_ids jsonb;
  v_token_ids jsonb;
  v_spend_ids jsonb;
begin
  select e.total_xp, e.token_balance
    into v_xp, v_tokens
    from public.fude_economy e
    where e.user_id = p_user_id;

  if not found then
    v_xp := 0;
    v_tokens := 0;
  end if;

  select coalesce(pg_catalog.jsonb_agg(c.reward_id order by c.created_at, c.reward_id), '[]'::jsonb)
    into v_xp_ids
    from public.fude_reward_claims c
    where c.user_id = p_user_id and c.xp > 0;

  select coalesce(pg_catalog.jsonb_agg(c.reward_id order by c.created_at, c.reward_id), '[]'::jsonb)
    into v_token_ids
    from public.fude_reward_claims c
    where c.user_id = p_user_id and c.tokens > 0;

  select coalesce(pg_catalog.jsonb_agg(s.action_id order by s.created_at, s.action_id), '[]'::jsonb)
    into v_spend_ids
    from public.fude_token_spends s
    where s.user_id = p_user_id;

  update public.fude_learning_progress
  set
    total_xp = v_xp,
    xp_base = v_xp,
    xp_events = '[]'::jsonb,
    xp_rewards = v_xp_ids,
    token_balance = v_tokens,
    token_rewards = v_token_ids,
    token_spends = v_spend_ids
  where user_id = p_user_id;
end;
$function$;

create or replace function public.fude_economy_grant(
  p_user_id uuid,
  p_reward_id text,
  p_xp bigint,
  p_tokens bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_old_xp bigint := 0;
  v_new_xp bigint := 0;
  v_tokens bigint := 0;
  v_old_level integer;
  v_new_level integer;
  v_level integer;
  v_granted boolean := false;
  v_rewards jsonb := '[]'::jsonb;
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

  if p_xp is null or p_tokens is null
    or p_xp < 0 or p_tokens < 0
    or p_xp > 100000 or p_tokens > 10000
  then
    raise exception 'INVALID_REWARD_AMOUNT';
  end if;

  insert into public.fude_economy (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing;

  select e.total_xp, e.token_balance
    into v_old_xp, v_tokens
    from public.fude_economy e
    where e.user_id = p_user_id
    for update;

  insert into public.fude_reward_claims (user_id, reward_id, xp, tokens)
  values (p_user_id, p_reward_id, p_xp, p_tokens)
  on conflict (user_id, reward_id) do nothing;

  if found then
    v_granted := true;
    v_new_xp := v_old_xp + p_xp;
    v_tokens := v_tokens + p_tokens;
    v_rewards := v_rewards || pg_catalog.jsonb_build_object(
      'reward_id', p_reward_id,
      'xp', p_xp,
      'tokens', p_tokens
    );
  else
    v_new_xp := v_old_xp;
  end if;

  v_old_level := public.fude_level_for_xp(v_old_xp);
  v_new_level := public.fude_level_for_xp(v_new_xp);

  if v_granted and v_new_level > v_old_level then
    for v_level in (v_old_level + 1)..v_new_level loop
      insert into public.fude_reward_claims (user_id, reward_id, xp, tokens)
      values (p_user_id, 'level-up:' || v_level, 0, 5)
      on conflict (user_id, reward_id) do nothing;

      if found then
        v_tokens := v_tokens + 5;
        v_rewards := v_rewards || pg_catalog.jsonb_build_object(
          'reward_id', 'level-up:' || v_level,
          'xp', 0,
          'tokens', 5
        );
      end if;
    end loop;
  end if;

  update public.fude_economy
  set total_xp = v_new_xp, token_balance = v_tokens, updated_at = now()
  where user_id = p_user_id;

  perform public.fude_economy_mirror(p_user_id);

  return pg_catalog.jsonb_build_object(
    'granted', v_granted,
    'rewards', v_rewards
  ) || public.fude_economy_state(p_user_id);
end;
$function$;

create or replace function public.fude_record_completion(
  p_user_id uuid,
  p_kind text,
  p_item_id text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;

  if p_kind is null or p_kind not in ('chapter', 'irodori', 'story', 'practical', 'vocab') then
    raise exception 'INVALID_COMPLETION_KIND';
  end if;

  if p_item_id is null
    or pg_catalog.length(p_item_id) = 0
    or pg_catalog.length(p_item_id) > 200
    or p_item_id ~ '[[:cntrl:]]'
  then
    raise exception 'INVALID_COMPLETION_ITEM';
  end if;

  insert into public.fude_verified_completions (user_id, kind, item_id)
  values (p_user_id, p_kind, p_item_id)
  on conflict (user_id, kind, item_id) do nothing;

  return found;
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
  v_frame text;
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

  if p_rewards is null or pg_catalog.jsonb_typeof(p_rewards) <> 'array' then
    raise exception 'INVALID_GACHA_REWARDS';
  end if;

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
  set token_balance = token_balance - p_cost, updated_at = now()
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
revoke all on function public.fude_economy_mirror(uuid) from public, anon, authenticated;
revoke all on function public.fude_economy_grant(uuid, text, bigint, bigint) from public, anon, authenticated;
revoke all on function public.fude_record_completion(uuid, text, text) from public, anon, authenticated;
revoke all on function public.fude_gacha_commit(uuid, text, integer, jsonb, text[]) from public, anon, authenticated;

grant execute on function public.fude_economy_state(uuid) to service_role;
grant execute on function public.fude_economy_mirror(uuid) to service_role;
grant execute on function public.fude_economy_grant(uuid, text, bigint, bigint) to service_role;
grant execute on function public.fude_record_completion(uuid, text, text) to service_role;
grant execute on function public.fude_gacha_commit(uuid, text, integer, jsonb, text[]) to service_role;

-- Force client writes to keep server-owned economy and gacha frames.
create or replace function public.fude_guard_learning_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_xp bigint := 0;
  v_tokens bigint := 0;
  v_xp_ids jsonb;
  v_token_ids jsonb;
  v_spend_ids jsonb;
begin
  if coalesce(auth.role(), '') = 'service_role' then
    return NEW;
  end if;

  if NEW.user_id is null then
    return NEW;
  end if;

  select e.total_xp, e.token_balance
    into v_xp, v_tokens
    from public.fude_economy e
    where e.user_id = NEW.user_id;

  if not found then
    v_xp := 0;
    v_tokens := 0;
  end if;

  select coalesce(pg_catalog.jsonb_agg(c.reward_id order by c.created_at, c.reward_id), '[]'::jsonb)
    into v_xp_ids
    from public.fude_reward_claims c
    where c.user_id = NEW.user_id and c.xp > 0;

  select coalesce(pg_catalog.jsonb_agg(c.reward_id order by c.created_at, c.reward_id), '[]'::jsonb)
    into v_token_ids
    from public.fude_reward_claims c
    where c.user_id = NEW.user_id and c.tokens > 0;

  select coalesce(pg_catalog.jsonb_agg(s.action_id order by s.created_at, s.action_id), '[]'::jsonb)
    into v_spend_ids
    from public.fude_token_spends s
    where s.user_id = NEW.user_id;

  NEW.total_xp := v_xp;
  NEW.xp_base := v_xp;
  NEW.xp_events := '[]'::jsonb;
  NEW.xp_rewards := v_xp_ids;
  NEW.token_balance := v_tokens;
  NEW.token_rewards := v_token_ids;
  NEW.token_spends := v_spend_ids;

  return NEW;
end;
$function$;

drop trigger if exists fude_guard_learning_progress_trigger on public.fude_learning_progress;
create trigger fude_guard_learning_progress_trigger
  before insert or update on public.fude_learning_progress
  for each row execute function public.fude_guard_learning_progress();

create or replace function public.fude_guard_profile_frames()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_frames jsonb;
begin
  if coalesce(auth.role(), '') = 'service_role' then
    return NEW;
  end if;

  if NEW.user_id is null then
    return NEW;
  end if;

  select coalesce(pg_catalog.jsonb_agg(f.frame_id order by f.frame_id), '[]'::jsonb)
    into v_frames
    from public.fude_owned_frames f
    where f.user_id = NEW.user_id;

  NEW.profile := pg_catalog.jsonb_set(
    coalesce(NEW.profile, '{}'::jsonb),
    '{ownedGachaFrames}',
    v_frames,
    true
  );

  return NEW;
end;
$function$;

drop trigger if exists fude_guard_profile_frames_trigger on public.fude_profiles;
create trigger fude_guard_profile_frames_trigger
  before insert or update on public.fude_profiles
  for each row execute function public.fude_guard_profile_frames();

commit;
