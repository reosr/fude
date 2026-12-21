-- Pastikan RLS aktif dan setiap pengguna hanya bisa membaca/menulis barisnya
-- sendiri pada tabel akun utama. Idempoten: aman dijalankan ulang.

begin;

alter table public.fude_profiles enable row level security;
alter table public.fude_learning_progress enable row level security;
alter table public.fude_jlpt_results enable row level security;

-- fude_profiles
drop policy if exists "Users can read own profile" on public.fude_profiles;
create policy "Users can read own profile"
  on public.fude_profiles for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own profile" on public.fude_profiles;
create policy "Users can insert own profile"
  on public.fude_profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own profile" on public.fude_profiles;
create policy "Users can update own profile"
  on public.fude_profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- fude_learning_progress
drop policy if exists "Users can read own learning progress" on public.fude_learning_progress;
create policy "Users can read own learning progress"
  on public.fude_learning_progress for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own learning progress" on public.fude_learning_progress;
create policy "Users can insert own learning progress"
  on public.fude_learning_progress for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own learning progress" on public.fude_learning_progress;
create policy "Users can update own learning progress"
  on public.fude_learning_progress for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- fude_jlpt_results
drop policy if exists "Users can read own JLPT results" on public.fude_jlpt_results;
create policy "Users can read own JLPT results"
  on public.fude_jlpt_results for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own JLPT results" on public.fude_jlpt_results;
create policy "Users can insert own JLPT results"
  on public.fude_jlpt_results for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own JLPT results" on public.fude_jlpt_results;
create policy "Users can update own JLPT results"
  on public.fude_jlpt_results for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

commit;
