-- Kunci inventori badge Gacha di server.
-- Hadiah Gacha yang aktif (frame + XP Scroll) sudah sepenuhnya ditentukan
-- server lewat fude_gacha_commit dan fude_owned_frames. Tabel fude_gacha_data
-- adalah sisa sistem badge lama yang tidak lagi dipakai UI, jadi klien tidak
-- boleh menulis ke tabel ini. Klien tetap boleh membaca barisnya sendiri.
-- Idempoten: aman dijalankan ulang.

begin;

revoke insert, update, delete on table public.fude_gacha_data from authenticated;

drop policy if exists "Users can insert own Gacha data" on public.fude_gacha_data;
drop policy if exists "Users can update own Gacha data" on public.fude_gacha_data;
drop policy if exists "Users can delete own Gacha data" on public.fude_gacha_data;

-- Tulisan apa pun yang bukan dari service_role (misalnya lewat RPC migrasi
-- akun) selalu disimpan kosong, sehingga inventori/riwayat badge tidak bisa
-- disisipkan dari klien.
create or replace function public.fude_guard_gacha_data()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    NEW.inventory := '{"version":2,"badges":{},"newBadgeIds":[],"updatedAt":0}'::jsonb;
    NEW.history := '[]'::jsonb;
  end if;

  return NEW;
end;
$function$;

revoke all on function public.fude_guard_gacha_data() from public, anon, authenticated;

drop trigger if exists fude_guard_gacha_data_trigger on public.fude_gacha_data;
create trigger fude_guard_gacha_data_trigger
  before insert or update on public.fude_gacha_data
  for each row execute function public.fude_guard_gacha_data();

commit;
