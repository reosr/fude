# Audit Otomatis Latihan Kalimat Fude

Jalankan dari root repository:

    npm run audit:sentences

Untuk menyimpan seluruh hasil, termasuk contoh benturan marker, ke file JSON:

    npm run audit:sentences -- --json reports/sentence-practice-audit.json

## Cakupan

Audit membaca seluruh materi N5 Bab 1–25, N4 Bab 26–50, dan N3 Bab 1–4. Pemeriksaan meliputi:

- kelengkapan judul, formula, arti, penjelasan, contoh Jepang, terjemahan, dan kosakata;
- kecocokan satu per satu antara pola grammar materi dan registry grammar;
- metadata ragam bahasa, level/bab, marker, dan entri kosakata;
- referensi kategori, peran, dan relasi pada katalog generator;
- generator N5 Bab 1 secara langsung, termasuk variasi tanpa 私 pada pernyataan/negatif, pertanyaan tanpa subjek 私, serta larangan menghilangkan subjek orang ketiga;
- generator contoh untuk seluruh 358 pola grammar, memastikan setiap pola memiliki pool latihan, ID unik, prompt, jawaban Jepang, dan bacaan kana;
- klasifikasi otomatis setiap soal sebagai **Pernyataan** atau **Pertanyaan** berdasarkan bentuk kalimat Jepang; label **Konjugasi** dipakai untuk soal perubahan bentuk;
- pemeriksaan dua arah yang menolak jawaban pertanyaan pada soal pernyataan dan jawaban pernyataan pada soal pertanyaan, dengan diagnosis yang menjelaskan perbedaan fungsi kalimat;
- audit terpisah per kelompok lima bab, berisi jumlah pola, contoh, latihan yang dihasilkan, kosakata, dan duplikasi kosakata dalam satu bab;
- pemeriksaan tag furigana yang tidak seimbang/kosong, serta kanji di luar tag ruby;
- pemeriksaan keselarasan jenis kalimat antara contoh Jepang dan terjemahan Indonesia setelah dialog dipecah per giliran;
- pemeriksaan Romaji untuk setiap entri kosakata dalam kelompok lima bab dengan mengonversinya kembali ke kana; pemeriksaan menangani vokal panjang Katakana, batas mora ん sebelum bunyi y, は/わ, を/お, づ/ず, dan sokuon akhir seperti えっ;
- uji regresi Romaji pada kalimat latihan dan bentuk grammar yang sudah dipelajari agar tidak salah dianggap pola baru;
- pemecahan dialog menjadi giliran pendek dan latihan konjugasi untuk contoh perubahan bentuk;
- kecocokan seluruh 860 pasangan kosakata–bacaan dengan daftar kosakata bab serta ketepatan bab pengenalan pertama, agar kamus kumulatif mengikuti urutan N5 → N4 → N3;
- kandidat benturan ketika marker grammar masa depan muncul sebagai substring di contoh bab sebelumnya.

## Arti status

- **PASS**: pemeriksaan otomatis tidak menemukan masalah.
- **PASS_WITH_REVIEW**: struktur dan kontrak lulus, tetapi ada kandidat yang perlu tinjauan.
- **FAIL**: ada masalah struktural atau kontrak generator yang harus diperbaiki.

Kandidat benturan marker adalah peringatan, bukan vonis bahwa contoh materi salah. Deteksi bahasa memakai aturan dan marker, bukan pemahaman semantik penuh. Kalimat yang ditandai perlu ditinjau; audit tidak mengklaim dapat memastikan seluruh terjemahan terdengar alami. Untuk pola selain N5 Bab 1, latihan saat ini diacak dari contoh terjemahan yang sudah tersimpan pada pola tersebut; kamus kosakata kumulatif dipakai untuk mengenali kosakata yang telah dipelajari dan mendeteksi kosakata dari bab berikutnya, bukan untuk merangkai kombinasi kalimat bebas.

Workflow GitHub Actions menjalankan audit ini otomatis saat materi, generator, atau pemeriksa latihan berubah pada branch utama maupun pull request.
