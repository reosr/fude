-- Progres bab (current_bab) dijadikan turunan dari penyelesaian bab yang
-- terverifikasi di server (fude_verified_completions). Klien tetap boleh
-- menulis baris progresnya sendiri untuk sinkronisasi cloud, tetapi nilai
-- current_bab selalu dihitung ulang server dari riwayat kuis bab yang lulus.
-- Pembukaan N3 (current_bab >= 51) pun mengikuti nilai server ini.

begin;

-- 1) Petakan progres sah yang sudah ada ke riwayat penyelesaian terverifikasi
--    supaya akun lama tidak terkunci. Hanya bab Minna (1-50) yang dipetakan;
--    progres > 50 berarti seluruh Minna selesai dan N3 sudah terbuka.
insert into public.fude_verified_completions (user_id, kind, item_id)
select
  p.user_id,
  'chapter',
  gs.n::text
from public.fude_learning_progress p
cross join lateral pg_catalog.generate_series(
  1,
  least(greatest(coalesce(p.current_bab, 1) - 1, 0), 50)
) as gs(n)
where p.current_bab > 1
on conflict (user_id, kind, item_id) do nothing;

-- 2) Progres resmi server: jumlah bab berurutan mulai bab 1 yang sudah
--    terverifikasi (maksimal 50), ditambah 1 untuk bab berikutnya; maksimal
--    51 (N3 terbuka setelah bab 50 lulus).
create or replace function public.fude_server_progress(p_user_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $function$
  select least(
    coalesce((
      select pg_catalog.max(series.n)
      from pg_catalog.generate_series(1, 50) as series(n)
      where (
        select pg_catalog.count(*)
        from public.fude_verified_completions c
        where c.user_id = p_user_id
          and c.kind = 'chapter'
          and c.item_id in (
            select pm.v::text
            from pg_catalog.generate_series(1, series.n) as pm(v)
          )
      ) = series.n
    ), 0) + 1,
    51
  );
$function$;

revoke all on function public.fude_server_progress(uuid) from public, anon, authenticated;
grant execute on function public.fude_server_progress(uuid) to service_role;

-- API server membaca current_bab resmi untuk gating konten N3.
grant select on table public.fude_learning_progress to service_role;

-- 3) Setiap bab yang lulus langsung memajukan current_bab di baris progres
--    yang sudah ada (tanpa mengubah updated_at agar kunci optimistis
--    sinkronisasi klien tidak bentrok).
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
declare
  v_inserted boolean := false;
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
  v_inserted := found;

  if p_kind = 'chapter' then
    update public.fude_learning_progress p
    set current_bab = greatest(
      p.current_bab,
      public.fude_server_progress(p_user_id)
    )
    where p.user_id = p_user_id;
  end if;

  return v_inserted;
end;
$function$;

revoke all on function public.fude_record_completion(uuid, text, text) from public, anon, authenticated;
grant execute on function public.fude_record_completion(uuid, text, text) to service_role;

-- 4) Trigger penjaga progres: pertahankan pengamanan XP/token yang lama, lalu
--    hitung ulang current_bab dari riwayat terverifikasi. Khusus INSERT
--    pertama (pemindahan progres tamu ke akun baru), progres awal dicatat
--    sekali sebagai bab terverifikasi agar progres yang sudah dicapai tidak
--    hilang.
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

  if TG_OP = 'INSERT' then
    insert into public.fude_verified_completions (user_id, kind, item_id)
    select NEW.user_id, 'chapter', gs.n::text
    from pg_catalog.generate_series(
      1,
      least(greatest(coalesce(NEW.current_bab, 1) - 1, 0), 50)
    ) as gs(n)
    on conflict (user_id, kind, item_id) do nothing;
  end if;

  NEW.current_bab := public.fude_server_progress(NEW.user_id);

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

commit;
