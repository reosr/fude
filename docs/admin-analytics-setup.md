# Mengaktifkan Dashboard Analitik Fude

Dashboard berada di `/admin`. Data analitik baru mulai dihitung setelah migration Supabase ini diterapkan.

## 1. Tarik perubahan kode

Di folder proyek:

```powershell
git pull origin main
```

## 2. Jalankan migration Supabase

Buka Supabase Dashboard → SQL Editor. Jalankan seluruh isi file berikut secara berurutan (masing-masing satu kali):

1. `supabase/migrations/20261209000300_fude_visitor_analytics.sql`
2. `supabase/migrations/20261209000400_fude_analytics_engagement.sql`
3. `supabase/migrations/20261209000500_fude_analytics_realtime.sql`

Migration kedua menambahkan pengunjung baru/kembali, rata-rata halaman per sesi, sesi per pengunjung, dan daftar halaman yang sedang aktif. Migration ketiga menambahkan grafik realtime per menit selama 60 menit terakhir serta jumlah pengunjung aktif saat ini.

## 3. Daftarkan akun Google sebagai admin

Pastikan akun Google tersebut sudah pernah login ke Fude minimal satu kali. Di SQL Editor yang sama, jalankan query berikut setelah mengganti alamat email contoh dengan email Google milik pemilik Fude:

```sql
insert into public.fude_analytics_admins (user_id)
select id
from auth.users
where lower(email) = lower('EMAIL_GOOGLE_PEMILIK_FUDE')
on conflict (user_id) do nothing;
```

Query ini hanya menyimpan UUID akun ke tabel admin, bukan alamat emailnya. Pastikan hasil query memasukkan satu baris. Kalau tidak ada baris yang dimasukkan, periksa apakah akun tersebut sudah pernah login dengan project Supabase yang benar.

## 4. Buka dashboard

Jalankan aplikasi lokal dengan `npm run dev`, login memakai akun Google yang didaftarkan, lalu buka:

`http://localhost:3000/admin`

Untuk production, setelah perubahan kode dideploy dan migration diterapkan pada project Supabase production, buka `https://fude-jp.vercel.app/admin`.

## Data yang ditampilkan

- Pengunjung aktif dan sesi aktif (berdasarkan heartbeat sekitar setiap 15 detik; dianggap aktif selama 45 detik terakhir).
- Pengunjung unik hari ini dan dalam rentang 7, 30, atau 90 hari. Satu ID browser/perangkat pada domain yang sama dihitung satu pengunjung, meskipun membuat beberapa sesi.
- Pengunjung baru dan pengunjung kembali berdasarkan waktu pertama ID browser tercatat.
- Rata-rata durasi aktif per sesi, halaman per sesi, dan sesi per pengunjung.
- Jumlah tampilan halaman, halaman terpopuler, dan halaman yang sedang dibuka.
- Grafik aktivitas harian dan grafik realtime per menit selama 60 menit terakhir.

Dashboard memperbarui data melalui Supabase Realtime saat event masuk; polling 15 detik menjadi cadangan. Pengunjung aktif dihitung dari heartbeat 15 detik terakhir dan dianggap tidak aktif setelah 45 detik tanpa heartbeat. Halaman `/admin` sengaja dikecualikan dari pencatatan. ID pengunjung dibuat acak dan disimpan di localStorage per origin/domain; ID sesi disimpan di sessionStorage per tab. Karena itu, browser atau domain berbeda dapat menghasilkan ID pengunjung berbeda. Tracker tidak menyimpan alamat IP, email, query string URL, atau isi aktivitas belajar. Kunjungan ke halaman admin dan rute API/auth tidak dihitung.

Data sebelum migration diaktifkan tidak bisa dipulihkan secara retroaktif.
