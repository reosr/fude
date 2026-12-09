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
4. `supabase/migrations/20261209000600_fude_analytics_accuracy.sql`
5. `supabase/migrations/20261209000700_fude_analytics_admin_cleanup.sql`
6. `supabase/migrations/20261209000800_fude_analytics_acquisition.sql`
7. `supabase/migrations/20261209000900_fude_analytics_period_comparison.sql`
8. `supabase/migrations/20261209001000_fude_analytics_journey.sql`
9. `supabase/migrations/20261209001100_fude_analytics_reset.sql`
10. `supabase/migrations/20261209001200_fude_analytics_journey_accuracy.sql`
11. `supabase/migrations/20261209001300_fude_analytics_funnel.sql`

Migration kedua menambahkan metrik engagement. Migration ketiga menambahkan grafik realtime per menit. Migration keempat mengecualikan semua akun admin yang sedang login dari pencatatan di seluruh halaman, memperjelas kategori pengunjung baru/kembali, dan menghitung total pengunjung unik serta tampilan halaman untuk seluruh jendela realtime 60 menit. Migration kelima membersihkan data analitik lama milik ID browser admin saat admin membuka Fude, tanpa menghapus data pengunjung lain. Migration keenam menambahkan sumber traffic, parameter kampanye yang dibersihkan, dan kategori perangkat. Migration ketujuh menambahkan perbandingan pengunjung unik, sesi, tampilan halaman, dan durasi rata-rata terhadap periode sebelumnya dengan durasi waktu yang sama. Migration kedelapan menambahkan ringkasan halaman awal, halaman akhir, dan perpindahan antarhalaman dari urutan pageview yang tercatat.

Migration lama yang sudah dijalankan tidak perlu diulang. Jalankan hanya migration baru yang belum diterapkan. Migration 007 hanya menghapus sesi dan pageview untuk ID browser admin yang sedang digunakan; data ID pengunjung lain tetap dipertahankan. Migration 008 tidak menghapus atau mengubah data pengunjung lama; sesi lama akan memiliki kategori sumber dan perangkat `unknown` karena informasi tersebut belum pernah direkam. Migration 009 hanya menambahkan fungsi perbandingan dan tidak mengubah data analitik. Migration 010 hanya menambahkan fungsi ringkasan perjalanan halaman dan tidak mengubah data analitik. Migration 011 menambahkan fungsi reset khusus admin yang menghapus seluruh sesi dan pageview analitik serta mengulang ID pageview; daftar admin, akun pengguna, progres belajar, XP, dan hasil JLPT tidak disentuh. Migration 012 menyelaraskan analitik perjalanan dengan sesi yang benar-benar dimulai dalam rentang tanggal terpilih dan mengembalikan halaman terakhir yang tercatat tanpa menganggapnya sebagai halaman keluar. Migration 013 menambahkan funnel penggunaan, pencatatan sesi login, sinyal akun baru, serta penyelesaian kuis Bab dan JLPT. Migration ini juga memperluas fungsi reset agar menghapus event funnel bersama sesi dan pageview. Tracker juga menunggu pemulihan sesi Supabase sebelum mengirim pageview pertama agar akun admin tidak sempat dicatat sebagai pengunjung anonim saat status login masih dimuat.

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
- Pengunjung baru (ID pertama kali tercatat dalam rentang tanggal yang dipilih) dan pengunjung kembali (ID sudah tercatat sebelum rentang itu dan membuka halaman lagi dalam periode). Kedua kategori tidak tumpang tindih.
- Rata-rata durasi aktif per sesi, halaman per sesi, dan sesi per pengunjung.
- Jumlah tampilan halaman, halaman terpopuler, dan halaman yang sedang dibuka.
- Grafik aktivitas harian dan grafik realtime per menit selama 60 menit terakhir. Total realtime menghitung ID browser unik yang memiliki aktivitas/heartbeat dalam jendela tersebut, bukan menjumlahkan hitungan pengunjung pada setiap batang; total tampilan halaman dihitung terpisah.
- Perjalanan halaman: pasangan halaman yang paling sering dibuka secara berurutan, halaman pertama dalam sesi, dan pageview terakhir yang tercatat. Analisis memakai sesi yang dimulai dalam rentang tanggal terpilih; halaman terakhir tidak otomatis berarti pengunjung meninggalkan situs.
- Funnel penggunaan: pengunjung unik, sesi yang login dengan Google, pengunjung yang membuka fitur belajar, dan pengunjung yang menyelesaikan kuis Bab/JLPT. Menampilkan juga kunjungan berulang dan pendaftaran baru yang terdeteksi dari `auth.users.created_at` dalam 15 menit pertama. Statistik pendaftaran dihitung dari ID browser, bukan jumlah akun yang diverifikasi satu per satu.
- Sumber traffic per sesi: Direct, Search, Social, Referral, dan Campaign. Domain perujuk dicatat sebagai host saja; parameter UTM disaring menjadi label pendek.
- Jenis perangkat per sesi: Mobile, Tablet, Desktop, atau Unknown. Klasifikasi ini merupakan perkiraan dari informasi browser, bukan identifikasi perangkat yang pasti.
- Perbandingan periode: pengunjung unik, sesi, tampilan halaman, dan durasi rata-rata dibandingkan rentang sebelumnya yang sama panjang. Rentang berjalan berakhir pada waktu saat dashboard diperbarui, sehingga hari ini tidak dibandingkan dengan hari sebelumnya yang sudah lengkap.

Dashboard memperbarui data melalui Supabase Realtime saat event masuk; polling 15 detik menjadi cadangan. Pengunjung aktif dihitung dari heartbeat 15 detik terakhir dan dianggap tidak aktif setelah 45 detik tanpa heartbeat. Halaman `/admin` dan semua aktivitas dari akun yang terdaftar sebagai admin saat login dikecualikan dari pencatatan oleh fungsi database. ID pengunjung dibuat acak dan disimpan di localStorage per origin/domain; ID sesi disimpan di sessionStorage per tab. Event funnel hanya menyimpan ID acak tersebut, nama event, kategori kuis, kunci set/bab, dan waktu event; tidak menyimpan email, user ID Google, isi jawaban, atau token login. Karena itu, browser atau domain berbeda dapat menghasilkan ID pengunjung berbeda. Tracker tidak menyimpan alamat IP, email, URL perujuk lengkap, query string URL, user-agent mentah, atau isi aktivitas belajar. Hanya host perujuk, label UTM yang sudah dibersihkan, dan kategori perangkat yang disimpan. Kunjungan ke halaman admin dan rute API/auth tidak dihitung. Admin dapat memakai tombol Reset data di dashboard `/admin` setelah membaca dialog konfirmasi; reset menghapus data di tabel analitik sesi, pageview, dan event funnel.

Data sebelum migration diaktifkan tidak bisa dipulihkan secara retroaktif.
