-- Perketat anti-cheat migrasi tamu -> akun.
--
-- 1) Trigger penjaga progres tidak lagi mencatat bab terverifikasi dari
--    current_bab kiriman klien saat INSERT pertama. Sebelumnya klien bisa
--    memasukkan current_bab = 51 ke fude_learning_progress (atau memanggil
--    RPC migrasi) untuk membuka seluruh bab Minna + N3 tanpa mengerjakan kuis.
--    Sekarang bab terverifikasi hanya dicatat server lewat fude_record_completion
--    (dari route /api/economy/migrate berdasarkan reward ID tervalidasi atau
--    dari route kuis bab).
--
-- 2) fude_migrate_local_data_v2 hanya boleh dipanggil service_role (route
--    /api/sync/migrate). Klien tidak bisa lagi mengirim snapshot karangan
--    langsung ke RPC.
--
-- Idempoten: aman dijalankan ulang.

begin;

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

  -- current_bab selalu turunan dari penyelesaian bab yang terverifikasi server.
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

-- RPC migrasi data lokal (semua versi) hanya untuk service_role.
do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as sig
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('fude_migrate_local_data', 'fude_migrate_local_data_v2')
  loop
    execute pg_catalog.format(
      'revoke all on function %s from public, anon, authenticated',
      fn.sig
    );
    execute pg_catalog.format(
      'grant execute on function %s to service_role',
      fn.sig
    );
  end loop;
end $$;

commit;
