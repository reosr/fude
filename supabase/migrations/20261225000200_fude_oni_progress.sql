-- Progres duel Oni Kanji disimpan di server supaya hadiah arc/level tidak bisa
-- diklaim dengan melompati level. Klaim hanya diterima untuk level yang sudah
-- dicapai atau level berikutnya (level <= highest_level + 1).
--
-- Sekaligus membersihkan status "selesai" JLPT lama yang skornya di bawah 60%
-- (sebelumnya hadiah selesai hanya mensyaratkan separuh soal terisi).

begin;

create table if not exists public.fude_oni_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  highest_level integer not null default 0 check (highest_level >= 0),
  updated_at timestamptz not null default now()
);

alter table public.fude_oni_progress enable row level security;

revoke all privileges on table public.fude_oni_progress from public, anon, authenticated;
grant select, insert, update, delete on table public.fude_oni_progress to service_role;

update public.fude_verified_jlpt
set is_finished = false, updated_at = now()
where is_finished = true and score_percent < 60;

create or replace function public.fude_oni_progress_claim(
  p_user_id uuid,
  p_level integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_highest integer := 0;
  v_found boolean := false;
  v_allowed boolean := false;
begin
  if p_user_id is null then
    raise exception 'USER_REQUIRED';
  end if;

  if p_level is null or p_level < 1 or p_level > 100000 then
    raise exception 'INVALID_ONI_LEVEL';
  end if;

  select p.highest_level
    into v_highest
    from public.fude_oni_progress p
    where p.user_id = p_user_id
    for update;
  v_found := found;

  if not v_found then
    -- Akun lama: mulai dari kelipatan 10 klaim arc terakhir yang sudah
    -- tercatat, supaya progres yang sudah sah tidak hilang.
    select coalesce(max(
      pg_catalog.substring(c.reward_id, 9)::integer * 10
    ), 0)
      into v_highest
      from public.fude_reward_claims c
      where c.user_id = p_user_id
        and c.reward_id ~ '^oni-arc:[0-9]{1,6}$';

    if v_highest > 100000 then
      v_highest := 100000;
    end if;

    insert into public.fude_oni_progress (user_id, highest_level)
    values (p_user_id, 0)
    on conflict (user_id) do nothing;

    select p.highest_level
      into v_highest
      from public.fude_oni_progress p
      where p.user_id = p_user_id
      for update;
  end if;

  if p_level <= v_highest + 1 then
    v_allowed := true;
    if p_level > v_highest then
      update public.fude_oni_progress
      set highest_level = p_level, updated_at = now()
      where user_id = p_user_id;
      v_highest := p_level;
    end if;
  end if;

  return pg_catalog.jsonb_build_object(
    'allowed', v_allowed,
    'highest_level', v_highest
  );
end;
$function$;

revoke all on function public.fude_oni_progress_claim(uuid, integer) from public, anon, authenticated;
grant execute on function public.fude_oni_progress_claim(uuid, integer) to service_role;

commit;
