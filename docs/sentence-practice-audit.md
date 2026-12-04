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
- kandidat benturan ketika marker grammar masa depan muncul sebagai substring di contoh bab sebelumnya.

## Arti status

- **PASS**: pemeriksaan otomatis tidak menemukan masalah.
- **PASS_WITH_REVIEW**: struktur dan kontrak lulus, tetapi ada kandidat yang perlu tinjauan.
- **FAIL**: ada masalah struktural atau kontrak generator yang harus diperbaiki.

Kandidat benturan marker adalah peringatan, bukan vonis bahwa contoh materi salah. Deteksi bahasa memakai aturan dan marker, bukan pemahaman semantik penuh. Kalimat yang ditandai perlu ditinjau; audit tidak mengklaim dapat memastikan seluruh terjemahan terdengar alami.

Workflow GitHub Actions menjalankan audit ini otomatis saat materi, generator, atau pemeriksa latihan berubah pada branch utama maupun pull request.
