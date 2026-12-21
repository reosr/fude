-- Buat bucket foto profil (jika belum ada) dan atur akses per pengguna.
insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', false)
on conflict (id) do nothing;

-- Pengguna hanya bisa membaca foto miliknya sendiri.
drop policy if exists "Users can read own profile photo" on storage.objects;
create policy "Users can read own profile photo"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Pengguna hanya bisa mengunggah/memperbarui foto miliknya sendiri.
drop policy if exists "Users can upload own profile photo" on storage.objects;
create policy "Users can upload own profile photo"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own profile photo" on storage.objects;
create policy "Users can update own profile photo"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Pengguna hanya bisa menghapus foto miliknya sendiri.
drop policy if exists "Users can delete own profile photo" on storage.objects;
create policy "Users can delete own profile photo"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );