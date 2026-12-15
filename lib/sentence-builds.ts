import type {
  GrammarColorSegment,
  GrammarRole,
  GrammarSentenceBuild,
} from "@/components/GrammarPatternDisplay";

// Cara menyusun kalimat bertahap per pola, kuncinya sama dengan MINNA_GRAMMAR_VISUALS ("bab:indeks").
// Langkah pertama = inti kalimat; tiap langkah berikutnya menambah satu bagian,
// semakin tinggi bab semakin banyak pola lama yang dipakai ulang (lihat `reuse`).
// Peran warna harus muncul di baris Jepang DAN baris Indonesia pada langkah yang sama.

const j = (text: string, role?: GrammarRole): GrammarColorSegment => ({
  text,
  ...(role ? { role } : {}),
});

export const SENTENCE_BUILDS: Record<string, GrammarSentenceBuild> = {
  // Bab 1 — KB1 は KB2 の KB3 です
  "1:3": {
    intro: "Mulai dari kalimat paling pendek, lalu tambahkan satu bagian di tiap langkah.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        hint: "Topik + は + kata benda + です.",
        reuse: ["Bab 1"],
        japanese: [j("ミラーさんは", "topic"), j("社員", "predicate"), j("です。", "predicate")],
        translation: [j("Miller adalah", "topic"), j(" seorang", "complement"), j(" karyawan.", "predicate")],
      },
      {
        label: "Langkah 2 · Jelaskan kata bendanya dengan の",
        hint: "Taruh asal atau pemilik + の tepat di depan kata benda yang diterangkan. Dalam bahasa Indonesia urutannya terbalik: kata benda dulu, baru keterangannya.",
        japanese: [j("ミラーさんは", "topic"), j("IMCの", "modifier"), j("社員", "predicate"), j("です。", "predicate")],
        translation: [j("Miller adalah", "topic"), j(" karyawan", "predicate"), j(" IMC.", "modifier")],
      },
      {
        label: "Langkah 3 · Jadikan pertanyaan",
        hint: "Ganti です。 dengan ですか。 tanpa mengubah urutan kata lainnya.",
        reuse: ["Bab 1"],
        japanese: [j("ミラーさんは", "topic"), j("IMCの", "modifier"), j("社員", "predicate"), j("ですか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" Miller", "topic"), j(" karyawan", "predicate"), j(" IMC?", "modifier")],
      },
    ],
  },

  // Bab 4 — KB1 は KB2から KB3まで KK
  "4:4": {
    intro: "Bangun kalimat dari kata kerja, lalu tambahkan waktu dan topiknya.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        hint: "Kata kerja bentuk ます sudah cukup menjadi satu kalimat.",
        japanese: [j("働きます。", "action")],
        translation: [j("Saya", "complement"), j(" bekerja.", "action")],
      },
      {
        label: "Langkah 2 · Tambah rentang waktu",
        hint: "Waktu mulai + から, waktu selesai + まで, lalu kata kerja.",
        japanese: [j("九時から", "time"), j("五時まで", "time"), j("働きます。", "action")],
        translation: [j("Saya", "complement"), j(" bekerja", "action"), j(" dari jam 9", "time"), j(" sampai jam 5.", "time")],
      },
      {
        label: "Langkah 3 · Tambah kebiasaan",
        hint: "Kata seperti 毎日 diletakkan sebelum rentang waktu.",
        japanese: [j("毎日", "time"), j("九時から", "time"), j("五時まで", "time"), j("働きます。", "action")],
        translation: [j("Setiap hari", "time"), j(" saya", "complement"), j(" bekerja", "action"), j(" dari jam 9", "time"), j(" sampai jam 5.", "time")],
      },
      {
        label: "Langkah 4 · Tambah topik",
        hint: "Terakhir, sebutkan siapa yang dibicarakan di awal kalimat dengan は.",
        reuse: ["Bab 1"],
        japanese: [j("私は", "topic"), j("毎日", "time"), j("九時から", "time"), j("五時まで", "time"), j("働きます。", "action")],
        translation: [j("Saya", "topic"), j(" bekerja", "action"), j(" setiap hari", "time"), j(" dari jam 9", "time"), j(" sampai jam 5.", "time")],
      },
    ],
  },

  // Bab 5 — KB へ 行きます／来ます／帰ります
  "5:0": {
    intro: "Mulai dari kata kerja gerak, lalu tambahkan tujuan, kebiasaan, dan waktu.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi.", "action")],
      },
      {
        label: "Langkah 2 · Tambah tujuan dengan へ",
        hint: "Tempat tujuan + へ diletakkan tepat sebelum kata kerja gerak.",
        japanese: [j("学校へ", "destination"), j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke sekolah.", "destination")],
      },
      {
        label: "Langkah 3 · Tambah kebiasaan",
        japanese: [j("毎日", "time"), j("学校へ", "destination"), j("行きます。", "action")],
        translation: [j("Setiap hari", "time"), j(" saya", "complement"), j(" pergi", "action"), j(" ke sekolah.", "destination")],
      },
      {
        label: "Langkah 4 · Tambah jam dan topik",
        hint: "Jam memakai に. Topik 私は diletakkan paling depan.",
        reuse: ["Bab 1", "Bab 4"],
        japanese: [j("私は", "topic"), j("毎朝", "time"), j("八時に", "time"), j("学校へ", "destination"), j("行きます。", "action")],
        translation: [j("Saya", "topic"), j(" pergi", "action"), j(" ke sekolah", "destination"), j(" setiap pagi", "time"), j(" jam 8.", "time")],
      },
    ],
  },

  // Bab 5 — KB1 は 何 で KB2 へ KK
  "5:6": {
    intro: "Susun kalimat dengan sarana transportasi, lalu ubah menjadi pertanyaan.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi.", "action")],
      },
      {
        label: "Langkah 2 · Tambah sarana dengan で",
        hint: "Alat atau kendaraan + で menjawab \"dengan apa\".",
        japanese: [j("バスで", "method"), j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" naik bus.", "method")],
      },
      {
        label: "Langkah 3 · Tambah tujuan dengan へ",
        reuse: ["Bab 5"],
        japanese: [j("バスで", "method"), j("学校へ", "destination"), j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke sekolah", "destination"), j(" naik bus.", "method")],
      },
      {
        label: "Langkah 4 · Tanyakan sarananya",
        hint: "Ganti sarana dengan 何で dan akhiri dengan か.",
        japanese: [j("毎日", "time"), j("何で", "question"), j("学校へ", "destination"), j("行きますか。", "qmark")],
        translation: [j("Setiap hari", "time"), j(" Anda", "complement"), j(" pergi", "action"), j(" ke sekolah", "destination"), j(" naik apa?", "question")],
      },
    ],
  },

  // Bab 5 — KB は だれ と KK
  "5:7": {
    intro: "Tambahkan teman, tujuan, dan waktu satu per satu.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi.", "action")],
      },
      {
        label: "Langkah 2 · Tambah teman dengan と",
        hint: "Orang yang menemani + と.",
        japanese: [j("友達と", "relation"), j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" bersama teman.", "relation")],
      },
      {
        label: "Langkah 3 · Tambah tujuan dengan へ",
        reuse: ["Bab 5"],
        japanese: [j("友達と", "relation"), j("東京へ", "destination"), j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke Tokyo", "destination"), j(" bersama teman.", "relation")],
      },
      {
        label: "Langkah 4 · Tambah hari",
        reuse: ["Bab 4"],
        japanese: [j("日曜日に", "time"), j("友達と", "relation"), j("東京へ", "destination"), j("行きます。", "action")],
        translation: [j("Hari Minggu", "time"), j(" saya", "complement"), j(" pergi", "action"), j(" ke Tokyo", "destination"), j(" bersama teman.", "relation")],
      },
    ],
  },

  // Bab 6 — KB1 は KB2 を KK
  "6:0": {
    intro: "Mulai dari kata kerja, lalu tambahkan objek, waktu, dan teman.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan.", "action")],
      },
      {
        label: "Langkah 2 · Tambah objek dengan を",
        hint: "Benda yang dikenai tindakan + を, tepat sebelum kata kerja.",
        japanese: [j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan", "action"), j(" roti.", "object")],
      },
      {
        label: "Langkah 3 · Tambah kebiasaan",
        japanese: [j("毎朝", "time"), j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Setiap pagi", "time"), j(" saya", "complement"), j(" makan", "action"), j(" roti.", "object")],
      },
      {
        label: "Langkah 4 · Tambah teman dan topik",
        hint: "Pakai ulang と dari Bab 5 dan は dari Bab 1.",
        reuse: ["Bab 1", "Bab 5"],
        japanese: [j("私は", "topic"), j("毎朝", "time"), j("友達と", "relation"), j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Saya", "topic"), j(" makan", "action"), j(" roti", "object"), j(" bersama teman", "relation"), j(" setiap pagi.", "time")],
      },
    ],
  },

  // Bab 6 — KB1 は KB2 で KB3 を KK
  "6:2": {
    intro: "Tambahkan tempat kejadian di antara objek dan keterangan lain.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        reuse: ["Bab 6"],
        japanese: [j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan", "action"), j(" roti.", "object")],
      },
      {
        label: "Langkah 2 · Tambah tempat dengan で",
        hint: "Tempat berlangsungnya tindakan + で, diletakkan sebelum objek.",
        japanese: [j("食堂で", "location"), j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan", "action"), j(" roti", "object"), j(" di kantin.", "location")],
      },
      {
        label: "Langkah 3 · Tambah waktu",
        japanese: [j("毎朝", "time"), j("食堂で", "location"), j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Setiap pagi", "time"), j(" saya", "complement"), j(" makan", "action"), j(" roti", "object"), j(" di kantin.", "location")],
      },
      {
        label: "Langkah 4 · Tambah teman dan topik",
        reuse: ["Bab 1", "Bab 5"],
        japanese: [j("私は", "topic"), j("毎朝", "time"), j("友達と", "relation"), j("食堂で", "location"), j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Saya", "topic"), j(" makan", "action"), j(" roti", "object"), j(" di kantin", "location"), j(" bersama teman", "relation"), j(" setiap pagi.", "time")],
      },
    ],
    note: "Urutan keterangan seperti waktu, teman, dan tempat boleh bergeser, asalkan kata kerja tetap di akhir kalimat.",
  },

  // Bab 6 — KKp ませんか
  "6:3": {
    intro: "Susun ajakan dari kalimat biasa.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("映画を", "object"), j("見ます。", "action")],
        translation: [j("Saya", "complement"), j(" menonton", "action"), j(" film.", "object")],
      },
      {
        label: "Langkah 2 · Jadikan ajakan",
        hint: "Ganti ます menjadi ませんか.",
        japanese: [j("映画を", "object"), j("見ませんか。", "qmark")],
        translation: [j("Maukah", "qmark"), j(" kamu", "complement"), j(" menonton", "action"), j(" film?", "object")],
      },
      {
        label: "Langkah 3 · Tambah いっしょに",
        hint: "いっしょに menegaskan bahwa kamu mengajak lawan bicara.",
        japanese: [j("いっしょに", "relation"), j("映画を", "object"), j("見ませんか。", "qmark")],
        translation: [j("Maukah", "qmark"), j(" kita", "relation"), j(" menonton", "action"), j(" film?", "object")],
      },
      {
        label: "Langkah 4 · Tambah waktu",
        reuse: ["Bab 4"],
        japanese: [j("日曜日に", "time"), j("いっしょに", "relation"), j("映画を", "object"), j("見ませんか。", "qmark")],
        translation: [j("Maukah", "qmark"), j(" kita", "relation"), j(" menonton", "action"), j(" film", "object"), j(" hari Minggu?", "time")],
      },
    ],
  },

  // Bab 7 — KB1 は KB2 に KB3 を あげます
  "7:3": {
    intro: "Tambahkan penerima, pemberi, dan waktu pada kalimat memberi.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("花を", "object"), j("あげます。", "action")],
        translation: [j("Saya", "complement"), j(" memberikan", "action"), j(" bunga.", "object")],
      },
      {
        label: "Langkah 2 · Tambah penerima dengan に",
        hint: "Orang yang menerima + に diletakkan sebelum benda yang diberikan.",
        japanese: [j("母に", "destination"), j("花を", "object"), j("あげます。", "action")],
        translation: [j("Saya", "complement"), j(" memberikan", "action"), j(" bunga", "object"), j(" kepada ibu.", "destination")],
      },
      {
        label: "Langkah 3 · Tambah pemberi",
        reuse: ["Bab 1"],
        japanese: [j("私は", "topic"), j("母に", "destination"), j("花を", "object"), j("あげます。", "action")],
        translation: [j("Saya", "topic"), j(" memberikan", "action"), j(" bunga", "object"), j(" kepada ibu.", "destination")],
      },
      {
        label: "Langkah 4 · Tambah waktu",
        reuse: ["Bab 4"],
        japanese: [j("私は", "topic"), j("母の日に", "time"), j("母に", "destination"), j("花を", "object"), j("あげます。", "action")],
        translation: [j("Saya", "topic"), j(" memberikan", "action"), j(" bunga", "object"), j(" kepada ibu", "destination"), j(" pada Hari Ibu.", "time")],
      },
    ],
  },

  // Bab 8 — Kalimat 1 ですが、 Kalimat 2
  "8:6": {
    intro: "Gabungkan dua kalimat yang isinya berlawanan menjadi satu.",
    steps: [
      {
        label: "Langkah 1 · Kalimat pertama",
        japanese: [j("日本の食べ物は", "topic"), j("おいしいです。", "predicate")],
        translation: [j("Makanan Jepang", "topic"), j(" enak.", "predicate")],
      },
      {
        label: "Langkah 2 · Kalimat kedua",
        japanese: [j("高いです。", "predicate")],
        translation: [j("Harganya", "complement"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 3 · Gabungkan dengan ですが、",
        hint: "Ganti です。 pada kalimat pertama menjadi ですが、 lalu sambung dengan kalimat kedua.",
        japanese: [j("日本の食べ物は", "topic"), j("おいしいですが、", "relation"), j("高いです。", "predicate")],
        translation: [j("Makanan Jepang", "topic"), j(" enak,", "predicate"), j(" tetapi", "relation"), j(" harganya", "complement"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 4 · Perkuat dengan とても",
        reuse: ["Bab 8"],
        japanese: [j("日本の食べ物は", "topic"), j("おいしいですが、", "relation"), j("とても", "quantity"), j("高いです。", "predicate")],
        translation: [j("Makanan Jepang", "topic"), j(" enak,", "predicate"), j(" tetapi", "relation"), j(" harganya", "complement"), j(" sangat", "quantity"), j(" mahal.", "predicate")],
      },
    ],
  },

  // Bab 8 — Kalimat 1。 そして、 Kalimat 2
  "8:7": {
    intro: "Sambung dua sifat yang sama-sama positif menjadi dua kalimat berurutan.",
    steps: [
      {
        label: "Langkah 1 · Kalimat pertama",
        japanese: [j("ミラーさんは", "topic"), j("ハンサムです。", "predicate")],
        translation: [j("Miller", "topic"), j(" tampan.", "predicate")],
      },
      {
        label: "Langkah 2 · Kalimat kedua",
        japanese: [j("親切です。", "predicate")],
        translation: [j("Dia", "complement"), j(" baik hati.", "predicate")],
      },
      {
        label: "Langkah 3 · Sambung dengan そして、",
        hint: "Taruh そして、 di awal kalimat kedua.",
        japanese: [j("ミラーさんは", "topic"), j("ハンサムです。", "predicate"), j("そして、", "relation"), j("親切です。", "predicate")],
        translation: [j("Miller", "topic"), j(" tampan.", "predicate"), j(" Dan", "relation"), j(" dia", "complement"), j(" baik hati.", "predicate")],
      },
      {
        label: "Langkah 4 · Perkuat dengan とても",
        reuse: ["Bab 8"],
        japanese: [j("ミラーさんは", "topic"), j("ハンサムです。", "predicate"), j("そして、", "relation"), j("とても", "quantity"), j("親切です。", "predicate")],
        translation: [j("Miller", "topic"), j(" tampan.", "predicate"), j(" Dan", "relation"), j(" dia", "complement"), j(" sangat", "quantity"), j(" baik hati.", "predicate")],
      },
    ],
  },

  // ===== Pola baru: Bab 1–10 =====

  // Bab 1 — KB1 は KB2 です
  "1:0": {
    intro: "Mulai dari kata benda + です, lalu tambahkan topik dan penjelasan.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        hint: "Kata benda + です sudah menjadi kalimat paling dasar.",
        japanese: [j("学生", "predicate"), j("です。", "predicate")],
        translation: [j("Dia", "complement"), j(" pelajar.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah topik dengan は",
        hint: "Siapa yang dibicarakan + は diletakkan di awal. は dibaca “wa”.",
        japanese: [j("私は", "topic"), j("学生", "predicate"), j("です。", "predicate")],
        translation: [j("Saya adalah", "topic"), j(" pelajar.", "predicate")],
      },
      {
        label: "Langkah 3 · Ganti topiknya",
        hint: "Topik bisa orang lain. Tambahkan さん di belakang nama orang lain (bukan nama sendiri).",
        japanese: [j("ミラーさんは", "topic"), j("会社員", "predicate"), j("です。", "predicate")],
        translation: [j("Miller adalah", "topic"), j(" karyawan perusahaan.", "predicate")],
      },
    ],
  },

  // Bab 1 — KB1 は KB2 じゃありません
  "1:1": {
    intro: "Ubah kalimat positif menjadi negatif.",
    steps: [
      {
        label: "Langkah 1 · Kalimat positif",
        hint: "Mulai dari pola dasar.",
        reuse: ["Bab 1"],
        japanese: [j("私は", "topic"), j("学生", "predicate"), j("です。", "predicate")],
        translation: [j("Saya adalah", "topic"), j(" pelajar.", "predicate")],
      },
      {
        label: "Langkah 2 · Ganti です jadi じゃありません",
        hint: "Hanya bagian akhir yang berubah. Versi formal: ではありません.",
        japanese: [j("私は", "topic"), j("学生", "predicate"), j("じゃありません。", "qmark")],
        translation: [j("Saya", "topic"), j(" bukan", "qmark"), j(" seorang", "complement"), j(" pelajar.", "predicate")],
      },
      {
        label: "Langkah 3 · Ganti topik dan kata benda",
        hint: "Strukturnya tetap, hanya isinya berbeda.",
        japanese: [j("ミラーさんは", "topic"), j("医者", "predicate"), j("じゃありません。", "qmark")],
        translation: [j("Miller", "topic"), j(" bukan", "qmark"), j(" seorang", "complement"), j(" dokter.", "predicate")],
      },
    ],
  },

  // Bab 1 — KB1 は KB2 ですか
  "1:2": {
    intro: "Jadikan kalimat pernyataan menjadi pertanyaan, lalu jawab.",
    steps: [
      {
        label: "Langkah 1 · Kalimat pernyataan",
        reuse: ["Bab 1"],
        japanese: [j("ミラーさんは", "topic"), j("会社員", "predicate"), j("です。", "predicate")],
        translation: [j("Miller adalah", "topic"), j(" karyawan perusahaan.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah か",
        hint: "Ganti 。 di akhir dengan か。 Urutan kata tidak berubah.",
        japanese: [j("ミラーさんは", "topic"), j("会社員", "predicate"), j("ですか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" Miller", "topic"), j(" karyawan perusahaan?", "predicate")],
      },
      {
        label: "Langkah 3 · Jawab pertanyaannya",
        hint: "Jawab dengan はい (ya) atau いいえ (bukan), lalu ulangi pola dasarnya.",
        reuse: ["Bab 1"],
        japanese: [j("はい、", "relation"), j("会社員", "predicate"), j("です。", "predicate")],
        translation: [j("Ya,", "relation"), j(" dia", "complement"), j(" karyawan perusahaan.", "predicate")],
      },
    ],
  },

  // Bab 1 — KB1 も KB2 です
  "1:4": {
    intro: "Tambahkan も untuk berarti “juga”.",
    steps: [
      {
        label: "Langkah 1 · Kalimat pertama",
        reuse: ["Bab 1"],
        japanese: [j("サントスさんは", "topic"), j("社員", "predicate"), j("です。", "predicate")],
        translation: [j("Santos adalah", "topic"), j(" karyawan.", "predicate")],
      },
      {
        label: "Langkah 2 · Ganti は dengan も",
        hint: "も menggantikan は, bukan ditambahkan setelahnya.",
        japanese: [j("ミラーさんも", "topic"), j("社員", "predicate"), j("です。", "predicate")],
        translation: [j("Miller juga", "topic"), j(" karyawan.", "predicate")],
      },
      {
        label: "Langkah 3 · Perjelas dengan の",
        hint: "Tambahkan asal organisasi dengan の seperti pola sebelumnya.",
        reuse: ["Bab 1"],
        japanese: [j("ミラーさんも", "topic"), j("IMCの", "modifier"), j("社員", "predicate"), j("です。", "predicate")],
        translation: [j("Miller juga", "topic"), j(" seorang", "complement"), j(" karyawan", "predicate"), j(" IMC.", "modifier")],
      },
    ],
  },

  // Bab 1 — KB は angka＋歳です
  "1:5": {
    intro: "Dari menyebut umur sampai menanyakannya.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        hint: "Angka + 歳 + です.",
        japanese: [j("十歳", "predicate"), j("です。", "predicate")],
        translation: [j("Dia", "complement"), j(" sepuluh tahun.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("妹は", "topic"), j("十歳", "predicate"), j("です。", "predicate")],
        translation: [j("Adik perempuan saya", "topic"), j(" berumur sepuluh tahun.", "predicate")],
      },
      {
        label: "Langkah 3 · Jadikan pertanyaan",
        hint: "Ganti angka dengan 何歳 dan akhiri dengan か.",
        reuse: ["Bab 1"],
        japanese: [j("お兄さんは", "topic"), j("何歳", "question"), j("ですか。", "question")],
        translation: [j("Berapa umur", "question"), j(" kakak laki-laki Anda?", "topic")],
      },
    ],
  },

  // Bab 2 — これ／それ／あれ は KB です
  "2:0": {
    intro: "Mulai dari menunjuk benda, tanyakan namanya, lalu terangkan jenisnya.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        hint: "これ = dekat pembicara, それ = dekat lawan bicara, あれ = jauh dari keduanya.",
        reuse: ["Bab 1"],
        japanese: [j("これは", "topic"), j("本", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" sebuah", "complement"), j(" buku.", "predicate")],
      },
      {
        label: "Langkah 2 · Tanyakan namanya",
        hint: "Ganti benda dengan 何 dan tambahkan か.",
        reuse: ["Bab 1"],
        japanese: [j("これは", "topic"), j("何", "question"), j("ですか。", "qmark")],
        translation: [j("Ini", "topic"), j(" apa?", "question")],
      },
      {
        label: "Langkah 3 · Terangkan jenisnya dengan の",
        hint: "Jenis atau bidang + の diletakkan di depan benda.",
        reuse: ["Bab 1"],
        japanese: [j("これは", "topic"), j("日本語の", "modifier"), j("本", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" sebuah", "complement"), j(" buku", "predicate"), j(" bahasa Jepang.", "modifier")],
      },
    ],
  },

  // Bab 2 — KB1 ですか、KB2 ですか
  "2:1": {
    intro: "Gabungkan dua pertanyaan menjadi pertanyaan pilihan.",
    steps: [
      {
        label: "Langkah 1 · Pertanyaan biasa",
        reuse: ["Bab 1", "Bab 2"],
        japanese: [j("これは", "topic"), j("本", "predicate"), j("ですか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" ini", "topic"), j(" buku?", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah pilihan kedua",
        hint: "Ulangi ですか setelah tiap pilihan, dipisah koma.",
        japanese: [j("これは", "topic"), j("本", "predicate"), j("ですか、", "qmark"), j("ノート", "predicate"), j("ですか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" ini", "topic"), j(" buku", "predicate"), j(" atau", "qmark"), j(" buku catatan?", "predicate")],
      },
      {
        label: "Langkah 3 · Jawab dengan pilihan yang benar",
        hint: "Jawab dengan menyebut benda yang benar saja.",
        reuse: ["Bab 1"],
        japanese: [j("ノート", "predicate"), j("です。", "predicate")],
        translation: [j("Ini", "complement"), j(" buku catatan.", "predicate")],
      },
    ],
  },

  // Bab 2 — KB1 の KB2（jenis）
  "2:2": {
    intro: "Terangkan kata benda dengan kata benda lain.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("本", "predicate"), j("です。", "predicate")],
        translation: [j("Ini", "complement"), j(" buku.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah jenis dengan の",
        hint: "KB penjelas + の diletakkan tepat di depan KB yang diterangkan. Urutan Indonesia terbalik.",
        japanese: [j("日本語の", "modifier"), j("本", "predicate"), j("です。", "predicate")],
        translation: [j("Buku", "predicate"), j(" bahasa Jepang.", "modifier")],
      },
      {
        label: "Langkah 3 · Jadikan kalimat lengkap",
        reuse: ["Bab 1", "Bab 2"],
        japanese: [j("これは", "topic"), j("日本語の", "modifier"), j("本", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" sebuah", "complement"), j(" buku", "predicate"), j(" bahasa Jepang.", "modifier")],
      },
    ],
  },

  // Bab 2 — KB1 の KB2（kepemilikan）
  "2:3": {
    intro: "Dari satu benda menjadi “milik siapa”.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("かばん", "predicate"), j("です。", "predicate")],
        translation: [j("Ini", "complement"), j(" tas.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah pemilik dengan の",
        hint: "Pemilik + の tepat di depan benda.",
        japanese: [j("私の", "modifier"), j("かばん", "predicate"), j("です。", "predicate")],
        translation: [j("Tas", "predicate"), j(" saya.", "modifier")],
      },
      {
        label: "Langkah 3 · Tambah topik",
        reuse: ["Bab 2"],
        japanese: [j("これは", "topic"), j("私の", "modifier"), j("かばん", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" tas", "predicate"), j(" milik", "complement"), j(" saya.", "modifier")],
      },
      {
        label: "Langkah 4 · Tanyakan pemiliknya",
        hint: "Ganti pemilik dengan だれの.",
        reuse: ["Bab 2"],
        japanese: [j("これは", "topic"), j("だれの", "question"), j("かばん", "predicate"), j("ですか。", "qmark")],
        translation: [j("Ini", "topic"), j(" tas", "predicate"), j(" siapa?", "question")],
      },
    ],
  },

  // Bab 2 — KB1 は KB2 のです
  "2:4": {
    intro: "Lewati kata benda yang sudah jelas.",
    steps: [
      {
        label: "Langkah 1 · Kalimat lengkap",
        reuse: ["Bab 2"],
        japanese: [j("これは", "topic"), j("私の", "modifier"), j("かばん", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" tas", "predicate"), j(" milik", "complement"), j(" saya.", "modifier")],
      },
      {
        label: "Langkah 2 · Hilangkan kata bendanya",
        hint: "Kalau benda sudah jelas, cukup tulis pemilik + のです.",
        japanese: [j("これは", "topic"), j("私の", "modifier"), j("です。", "modifier")],
        translation: [j("Ini adalah", "topic"), j(" milik saya.", "modifier")],
      },
      {
        label: "Langkah 3 · Pakai untuk bertanya",
        reuse: ["Bab 2"],
        japanese: [j("あのかばんは", "topic"), j("田中さんの", "modifier"), j("ですか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" tas itu", "topic"), j(" milik Tanaka?", "modifier")],
      },
    ],
  },

  // Bab 2 — この／その／あの KB は KB2 のです
  "2:5": {
    intro: "Gabungkan penunjuk dengan kata benda.",
    steps: [
      {
        label: "Langkah 1 · Pola dasar",
        reuse: ["Bab 2"],
        japanese: [j("本は", "topic"), j("私の", "modifier"), j("です。", "modifier")],
        translation: [j("Buku", "topic"), j(" itu", "complement"), j(" milik saya.", "modifier")],
      },
      {
        label: "Langkah 2 · Tambah この",
        hint: "この／その／あの selalu diikuti kata benda.",
        japanese: [j("この本は", "topic"), j("私の", "modifier"), j("です。", "modifier")],
        translation: [j("Buku ini", "topic"), j(" milik saya.", "modifier")],
      },
      {
        label: "Langkah 3 · Jadikan pertanyaan",
        reuse: ["Bab 2"],
        japanese: [j("この傘は", "topic"), j("だれの", "question"), j("ですか。", "qmark")],
        translation: [j("Payung ini", "topic"), j(" milik siapa?", "question")],
      },
    ],
  },

  // Bab 3 — ここは KB です
  "3:0": {
    intro: "Menyebutkan tempat.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        hint: "ここ = tempat dekat pembicara.",
        japanese: [j("ここ", "topic"), j("です。", "topic")],
        translation: [j("Di sini.", "topic")],
      },
      {
        label: "Langkah 2 · Tambah nama tempat",
        reuse: ["Bab 1"],
        japanese: [j("ここは", "topic"), j("食堂", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" sebuah", "complement"), j(" kantin.", "predicate")],
      },
      {
        label: "Langkah 3 · Terangkan tempatnya dengan の",
        reuse: ["Bab 2"],
        japanese: [j("ここは", "topic"), j("会社の", "modifier"), j("食堂", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" sebuah", "complement"), j(" kantin", "predicate"), j(" perusahaan.", "modifier")],
      },
    ],
  },

  // Bab 3 — KB は ここ／そこ／あそこ です
  "3:1": {
    intro: "Menyebutkan dan menanyakan lokasi.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("ここ", "location"), j("です。", "location")],
        translation: [j("Di sini.", "location")],
      },
      {
        label: "Langkah 2 · Tambah benda yang dicari",
        reuse: ["Bab 1"],
        japanese: [j("トイレは", "topic"), j("ここ", "location"), j("です。", "location")],
        translation: [j("Toilet", "topic"), j(" ada", "complement"), j(" di sini.", "location")],
      },
      {
        label: "Langkah 3 · Tanyakan lokasinya",
        hint: "Ganti ここ dengan どこ.",
        japanese: [j("トイレは", "topic"), j("どこ", "question"), j("ですか。", "qmark")],
        translation: [j("Toilet", "topic"), j(" ada", "complement"), j(" di mana?", "question")],
      },
      {
        label: "Langkah 4 · Perjelas bendanya",
        reuse: ["Bab 2"],
        japanese: [j("会社の", "modifier"), j("トイレは", "topic"), j("あそこ", "location"), j("です。", "location")],
        translation: [j("Toilet", "topic"), j(" kantor", "modifier"), j(" ada", "complement"), j(" di sana.", "location")],
      },
    ],
  },

  // Bab 3 — KB は [nama tempat] です
  "3:2": {
    intro: "Menyebutkan lokasi dengan nama tempat atau lantai.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("一階", "location"), j("です。", "location")],
        translation: [j("Di", "complement"), j(" lantai satu.", "location")],
      },
      {
        label: "Langkah 2 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("食堂は", "topic"), j("一階", "location"), j("です。", "location")],
        translation: [j("Kantin", "topic"), j(" ada", "complement"), j(" di lantai satu.", "location")],
      },
      {
        label: "Langkah 3 · Tanyakan lokasinya",
        reuse: ["Bab 3"],
        japanese: [j("食堂は", "topic"), j("どこ", "question"), j("ですか。", "qmark")],
        translation: [j("Kantin", "topic"), j(" ada", "complement"), j(" di mana?", "question")],
      },
      {
        label: "Langkah 4 · Perjelas dengan の",
        reuse: ["Bab 2"],
        japanese: [j("会社の", "modifier"), j("食堂は", "topic"), j("地下一階", "location"), j("です。", "location")],
        translation: [j("Kantin", "topic"), j(" perusahaan", "modifier"), j(" ada", "complement"), j(" di lantai basement satu.", "location")],
      },
    ],
  },

  // Bab 3 — KB は こちら／そちら／あちら です
  "3:3": {
    intro: "Versi sopan untuk lokasi dan arah.",
    steps: [
      {
        label: "Langkah 1 · Pola dasar",
        reuse: ["Bab 3"],
        japanese: [j("受付は", "topic"), j("あそこ", "location"), j("です。", "location")],
        translation: [j("Resepsionis", "topic"), j(" ada", "complement"), j(" di sana.", "location")],
      },
      {
        label: "Langkah 2 · Ganti dengan versi sopan",
        hint: "あそこ → あちら, そこ → そちら, ここ → こちら.",
        japanese: [j("受付は", "topic"), j("あちら", "location"), j("です。", "location")],
        translation: [j("Resepsionis", "topic"), j(" ada", "complement"), j(" di sebelah sana.", "location")],
      },
      {
        label: "Langkah 3 · Tanya dengan どちら",
        japanese: [j("受付は", "topic"), j("どちら", "question"), j("ですか。", "qmark")],
        translation: [j("Resepsionis", "topic"), j(" ada", "complement"), j(" di sebelah mana?", "question")],
      },
    ],
  },

  // Bab 3 — どこの KB ですか
  "3:4": {
    intro: "Menanyakan dan menjawab asal.",
    steps: [
      {
        label: "Langkah 1 · Pernyataan sederhana",
        reuse: ["Bab 2"],
        japanese: [j("これは", "topic"), j("車", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" mobil.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah asal dengan の",
        hint: "Negara atau perusahaan + の.",
        reuse: ["Bab 2"],
        japanese: [j("これは", "topic"), j("日本の", "modifier"), j("車", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" mobil", "predicate"), j(" buatan", "complement"), j(" Jepang.", "modifier")],
      },
      {
        label: "Langkah 3 · Tanyakan asalnya",
        hint: "Ganti negara dengan どこの.",
        japanese: [j("これは", "topic"), j("どこの", "question"), j("車", "predicate"), j("ですか。", "qmark")],
        translation: [j("Mobil ini", "topic"), j(" buatan", "complement"), j(" mana?", "question")],
      },
    ],
  },

  // Bab 3 — KB1 の KB2（asal）
  "3:5": {
    intro: "Asal dan pembuat dalam satu kalimat.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("時計", "predicate"), j("です。", "predicate")],
        translation: [j("Ini", "complement"), j(" jam.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah asal",
        reuse: ["Bab 2"],
        japanese: [j("スイスの", "modifier"), j("時計", "predicate"), j("です。", "predicate")],
        translation: [j("Jam", "predicate"), j(" buatan", "complement"), j(" Swiss.", "modifier")],
      },
      {
        label: "Langkah 3 · Jadikan kalimat lengkap",
        reuse: ["Bab 2", "Bab 3"],
        japanese: [j("これは", "topic"), j("スイスの", "modifier"), j("時計", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" jam", "predicate"), j(" buatan", "complement"), j(" Swiss.", "modifier")],
      },
    ],
  },

  // Bab 3 — KB は いくらですか
  "3:6": {
    intro: "Dari harga hingga pertanyaan harga.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        hint: "Angka + 円 + です.",
        japanese: [j("千円", "predicate"), j("です。", "predicate")],
        translation: [j("Harganya", "complement"), j(" seribu yen.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("これは", "topic"), j("千円", "predicate"), j("です。", "predicate")],
        translation: [j("Ini", "topic"), j(" seribu yen.", "predicate")],
      },
      {
        label: "Langkah 3 · Tanyakan harganya",
        hint: "Ganti angka dengan いくら.",
        japanese: [j("これは", "topic"), j("いくら", "question"), j("ですか。", "qmark")],
        translation: [j("Ini", "topic"), j(" berapa harganya?", "question")],
      },
      {
        label: "Langkah 4 · Perjelas bendanya",
        reuse: ["Bab 2", "Bab 3"],
        japanese: [j("その", "modifier"), j("日本の", "modifier"), j("本は", "topic"), j("千円", "predicate"), j("です。", "predicate")],
        translation: [j("Buku", "topic"), j(" Jepang", "modifier"), j(" itu", "modifier"), j(" seribu yen.", "predicate")],
      },
    ],
  },

  // Bab 4 — 今 ～時 ～分です
  "4:0": {
    intro: "Dari jam, menit, sampai pertanyaan jam.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("七時", "time"), j("です。", "time")],
        translation: [j("Sekarang", "complement"), j(" jam tujuh.", "time")],
      },
      {
        label: "Langkah 2 · Tambah menit",
        hint: "Angka + 分. Untuk 30 menit boleh pakai 半.",
        japanese: [j("七時半", "time"), j("です。", "time")],
        translation: [j("Sekarang", "complement"), j(" jam setengah delapan.", "time")],
      },
      {
        label: "Langkah 3 · Tambah 今",
        reuse: ["Bab 1"],
        japanese: [j("今", "topic"), j("七時半", "time"), j("です。", "time")],
        translation: [j("Sekarang", "topic"), j(" jam setengah delapan.", "time")],
      },
      {
        label: "Langkah 4 · Tanyakan jamnya",
        japanese: [j("今", "topic"), j("何時", "question"), j("ですか。", "question")],
        translation: [j("Sekarang", "topic"), j(" jam berapa?", "question")],
      },
    ],
  },

  // Bab 4 — N は 曜日です
  "4:1": {
    intro: "Menyebut dan menanyakan hari.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("月曜日", "time"), j("です。", "time")],
        translation: [j("Hari ini", "complement"), j(" hari Senin.", "time")],
      },
      {
        label: "Langkah 2 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("今日は", "topic"), j("月曜日", "time"), j("です。", "time")],
        translation: [j("Hari ini", "topic"), j(" Senin.", "time")],
      },
      {
        label: "Langkah 3 · Tanyakan harinya",
        japanese: [j("今日は", "topic"), j("何曜日", "question"), j("ですか。", "question")],
        translation: [j("Hari ini", "topic"), j(" hari apa?", "question")],
      },
    ],
  },

  // Bab 4 — KB は から まで です
  "4:2": {
    intro: "Menyebut jam buka sampai tutup.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        hint: "から = mulai dari, まで = sampai.",
        japanese: [j("九時から", "time"), j("五時まで", "time"), j("です。", "time")],
        translation: [j("Buka", "complement"), j(" dari jam sembilan", "time"), j(" sampai jam lima.", "time")],
      },
      {
        label: "Langkah 2 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("銀行は", "topic"), j("九時から", "time"), j("三時まで", "time"), j("です。", "time")],
        translation: [j("Bank", "topic"), j(" buka", "complement"), j(" dari jam sembilan", "time"), j(" sampai jam tiga.", "time")],
      },
      {
        label: "Langkah 3 · Tanyakan jamnya",
        reuse: ["Bab 4"],
        japanese: [j("銀行は", "topic"), j("何時から", "question"), j("何時まで", "question"), j("ですか。", "question")],
        translation: [j("Bank", "topic"), j(" buka", "complement"), j(" dari jam berapa", "question"), j(" sampai jam berapa?", "question")],
      },
    ],
  },

  // Bab 4 — KB に Vます
  "4:3": {
    intro: "Melakukan kegiatan pada jam tertentu.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("起きます。", "action")],
        translation: [j("Saya", "complement"), j(" bangun.", "action")],
      },
      {
        label: "Langkah 2 · Tambah jam dengan に",
        hint: "Jam tepat + に, diletakkan sebelum kata kerja.",
        japanese: [j("六時に", "time"), j("起きます。", "action")],
        translation: [j("Saya", "complement"), j(" bangun", "action"), j(" jam enam.", "time")],
      },
      {
        label: "Langkah 3 · Tambah kebiasaan",
        reuse: ["Bab 4"],
        japanese: [j("毎朝", "time"), j("六時に", "time"), j("起きます。", "action")],
        translation: [j("Setiap pagi", "time"), j(" saya", "complement"), j(" bangun", "action"), j(" jam enam.", "time")],
      },
      {
        label: "Langkah 4 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("私は", "topic"), j("毎朝", "time"), j("六時に", "time"), j("起きます。", "action")],
        translation: [j("Saya", "topic"), j(" bangun", "action"), j(" jam enam", "time"), j(" setiap pagi.", "time")],
      },
    ],
  },

  // Bab 4 — Vます／Vません／Vました／Vませんでした
  "4:5": {
    intro: "Empat bentuk kata kerja dalam satu kalimat.",
    steps: [
      {
        label: "Langkah 1 · Positif (sekarang)",
        japanese: [j("働きます。", "action")],
        translation: [j("Saya", "complement"), j(" bekerja.", "action")],
      },
      {
        label: "Langkah 2 · Negatif (sekarang)",
        hint: "ます → ません.",
        japanese: [j("働きません。", "action")],
        translation: [j("Saya", "complement"), j(" tidak bekerja.", "action")],
      },
      {
        label: "Langkah 3 · Positif (lampau)",
        hint: "ます → ました.",
        japanese: [j("働きました。", "action")],
        translation: [j("Saya", "complement"), j(" sudah bekerja.", "action")],
      },
      {
        label: "Langkah 4 · Negatif (lampau) + keterangan",
        hint: "ません → ませんでした.",
        reuse: ["Bab 1", "Bab 4"],
        japanese: [j("私は", "topic"), j("昨日", "time"), j("働きませんでした。", "action")],
        translation: [j("Saya", "topic"), j(" tidak bekerja", "action"), j(" kemarin.", "time")],
      },
    ],
  },

  // Bab 5 — KB で 行きます
  "5:1": {
    intro: "Kendaraan di depan kata kerja gerak.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi.", "action")],
      },
      {
        label: "Langkah 2 · Tambah kendaraan dengan で",
        japanese: [j("バスで", "method"), j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" naik bus.", "method")],
      },
      {
        label: "Langkah 3 · Tambah tujuan",
        reuse: ["Bab 5"],
        japanese: [j("バスで", "method"), j("会社へ", "destination"), j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke kantor", "destination"), j(" naik bus.", "method")],
      },
      {
        label: "Langkah 4 · Tambah kebiasaan dan topik",
        reuse: ["Bab 1", "Bab 4"],
        japanese: [j("私は", "topic"), j("毎日", "time"), j("バスで", "method"), j("会社へ", "destination"), j("行きます。", "action")],
        translation: [j("Saya", "topic"), j(" pergi", "action"), j(" ke kantor", "destination"), j(" naik bus", "method"), j(" setiap hari.", "time")],
      },
    ],
    note: "Kalau berjalan kaki, pakai 歩いて (tanpa で).",
  },

  // Bab 5 — KB と 行きます
  "5:2": {
    intro: "Tambahkan teman perjalanan.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("来ました。", "action")],
        translation: [j("Saya", "complement"), j(" datang.", "action")],
      },
      {
        label: "Langkah 2 · Tambah teman dengan と",
        japanese: [j("友達と", "relation"), j("来ました。", "action")],
        translation: [j("Saya", "complement"), j(" datang", "action"), j(" bersama teman.", "relation")],
      },
      {
        label: "Langkah 3 · Tambah tujuan",
        reuse: ["Bab 5"],
        japanese: [j("友達と", "relation"), j("日本へ", "destination"), j("来ました。", "action")],
        translation: [j("Saya", "complement"), j(" datang", "action"), j(" ke Jepang", "destination"), j(" bersama teman.", "relation")],
      },
      {
        label: "Langkah 4 · Tambah waktu dan topik",
        reuse: ["Bab 1", "Bab 4"],
        japanese: [j("私は", "topic"), j("去年", "time"), j("友達と", "relation"), j("日本へ", "destination"), j("来ました。", "action")],
        translation: [j("Saya", "topic"), j(" datang", "action"), j(" ke Jepang", "destination"), j(" bersama teman", "relation"), j(" tahun lalu.", "time")],
      },
    ],
    note: "Kalau sendirian, pakai 一人で (bukan と).",
  },

  // Bab 5 — Waktu に 行きます
  "5:3": {
    intro: "Waktu khusus (tanggal, jam) memakai に.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        reuse: ["Bab 5"],
        japanese: [j("日本へ", "destination"), j("来ます。", "action")],
        translation: [j("Saya", "complement"), j(" datang", "action"), j(" ke Jepang.", "destination")],
      },
      {
        label: "Langkah 2 · Tambah bulan dengan に",
        reuse: ["Bab 4"],
        japanese: [j("七月に", "time"), j("日本へ", "destination"), j("来ます。", "action")],
        translation: [j("Saya", "complement"), j(" datang", "action"), j(" ke Jepang", "destination"), j(" bulan Juli.", "time")],
      },
      {
        label: "Langkah 3 · Perjelas tanggalnya",
        japanese: [j("七月十五日に", "time"), j("日本へ", "destination"), j("来ます。", "action")],
        translation: [j("Saya", "complement"), j(" datang", "action"), j(" ke Jepang", "destination"), j(" tanggal 15 Juli.", "time")],
      },
      {
        label: "Langkah 4 · Tambah teman dan topik",
        reuse: ["Bab 1", "Bab 5"],
        japanese: [j("私は", "topic"), j("七月十五日に", "time"), j("家族と", "relation"), j("日本へ", "destination"), j("来ます。", "action")],
        translation: [j("Saya", "topic"), j(" datang", "action"), j(" ke Jepang", "destination"), j(" bersama keluarga", "relation"), j(" tanggal 15 Juli.", "time")],
      },
    ],
  },

  // Bab 5 — 誕生日は ～月 ～日です
  "5:4": {
    intro: "Menyebut dan menanyakan ulang tahun.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("三月", "time"), j("です。", "time")],
        translation: [j("Ulang tahun saya", "complement"), j(" bulan Maret.", "time")],
      },
      {
        label: "Langkah 2 · Tambah topik",
        reuse: ["Bab 2"],
        japanese: [j("私の", "modifier"), j("誕生日は", "topic"), j("三月", "time"), j("です。", "time")],
        translation: [j("Ulang tahun", "topic"), j(" saya", "modifier"), j(" bulan Maret.", "time")],
      },
      {
        label: "Langkah 3 · Tambah tanggal",
        japanese: [j("私の", "modifier"), j("誕生日は", "topic"), j("三月二十日", "time"), j("です。", "time")],
        translation: [j("Ulang tahun", "topic"), j(" saya", "modifier"), j(" tanggal 20 Maret.", "time")],
      },
      {
        label: "Langkah 4 · Tanyakan tanggalnya",
        japanese: [j("お兄さんの", "modifier"), j("誕生日は", "topic"), j("何月何日", "question"), j("ですか。", "question")],
        translation: [j("Kapan", "question"), j(" ulang tahun", "topic"), j(" kakak laki-laki Anda?", "modifier")],
      },
    ],
  },

  // Bab 5 — いつ Vますか
  "5:5": {
    intro: "Menanyakan kapan.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi.", "action")],
      },
      {
        label: "Langkah 2 · Tambah tujuan",
        reuse: ["Bab 5"],
        japanese: [j("日本へ", "destination"), j("行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke Jepang.", "destination")],
      },
      {
        label: "Langkah 3 · Tanyakan waktunya",
        hint: "いつ diletakkan sebelum tujuan.",
        japanese: [j("いつ", "question"), j("日本へ", "destination"), j("行きますか。", "qmark")],
        translation: [j("Kapan", "question"), j(" Anda", "complement"), j(" pergi", "action"), j(" ke Jepang?", "destination")],
      },
      {
        label: "Langkah 4 · Tambah teman",
        reuse: ["Bab 5"],
        japanese: [j("いつ", "question"), j("友達と", "relation"), j("日本へ", "destination"), j("行きますか。", "qmark")],
        translation: [j("Kapan", "question"), j(" Anda", "complement"), j(" pergi", "action"), j(" ke Jepang", "destination"), j(" bersama teman?", "relation")],
      },
    ],
  },

  // Bab 6 — KB を します
  "6:1": {
    intro: "Kegiatan sebagai objek dari します.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("します。", "action")],
        translation: [j("Saya", "complement"), j(" melakukannya.", "action")],
      },
      {
        label: "Langkah 2 · Tambah kegiatan dengan を",
        japanese: [j("テニスを", "object"), j("します。", "action")],
        translation: [j("Saya", "complement"), j(" bermain", "action"), j(" tenis.", "object")],
      },
      {
        label: "Langkah 3 · Tambah hari",
        reuse: ["Bab 4"],
        japanese: [j("日曜日に", "time"), j("テニスを", "object"), j("します。", "action")],
        translation: [j("Saya", "complement"), j(" bermain", "action"), j(" tenis", "object"), j(" hari Minggu.", "time")],
      },
      {
        label: "Langkah 4 · Tambah teman dan topik",
        reuse: ["Bab 1", "Bab 5"],
        japanese: [j("私は", "topic"), j("日曜日に", "time"), j("友達と", "relation"), j("テニスを", "object"), j("します。", "action")],
        translation: [j("Saya", "topic"), j(" bermain", "action"), j(" tenis", "object"), j(" bersama teman", "relation"), j(" hari Minggu.", "time")],
      },
    ],
  },

  // Bab 6 — Vましょう
  "6:4": {
    intro: "Dari kalimat biasa menjadi ajakan “ayo”.",
    steps: [
      {
        label: "Langkah 1 · Kalimat biasa",
        japanese: [j("食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan.", "action")],
      },
      {
        label: "Langkah 2 · Ganti ます jadi ましょう",
        japanese: [j("食べ", "action"), j("ましょう。", "qmark")],
        translation: [j("Ayo", "qmark"), j(" makan.", "action")],
      },
      {
        label: "Langkah 3 · Tambah objek",
        reuse: ["Bab 6"],
        japanese: [j("昼ごはんを", "object"), j("食べ", "action"), j("ましょう。", "qmark")],
        translation: [j("Ayo", "qmark"), j(" makan", "action"), j(" siang.", "object")],
      },
      {
        label: "Langkah 4 · Tambah tempat dan いっしょに",
        reuse: ["Bab 6"],
        japanese: [j("食堂で", "location"), j("いっしょに", "relation"), j("昼ごはんを", "object"), j("食べ", "action"), j("ましょう。", "qmark")],
        translation: [j("Ayo", "qmark"), j(" makan", "action"), j(" siang", "object"), j(" di kantin", "location"), j(" bersama-sama.", "relation")],
      },
    ],
  },

  // Bab 6 — それから
  "6:5": {
    intro: "Rangkai dua kegiatan secara berurutan.",
    steps: [
      {
        label: "Langkah 1 · Kalimat pertama",
        reuse: ["Bab 6"],
        japanese: [j("朝ごはんを", "object"), j("食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan", "action"), j(" sarapan.", "object")],
      },
      {
        label: "Langkah 2 · Kalimat kedua",
        reuse: ["Bab 6"],
        japanese: [j("新聞を", "object"), j("読みます。", "action")],
        translation: [j("Saya", "complement"), j(" membaca", "action"), j(" koran.", "object")],
      },
      {
        label: "Langkah 3 · Gabungkan dengan それから",
        hint: "それから dipasang di awal kalimat kedua.",
        japanese: [j("朝ごはんを", "object"), j("食べます。", "action"), j("それから、", "relation"), j("新聞を", "object"), j("読みます。", "action")],
        translation: [j("Saya", "complement"), j(" makan", "action"), j(" sarapan,", "object"), j(" setelah itu,", "relation"), j(" membaca", "action"), j(" koran.", "object")],
      },
      {
        label: "Langkah 4 · Tambah kebiasaan dan topik",
        reuse: ["Bab 1", "Bab 4"],
        japanese: [j("私は", "topic"), j("毎朝", "time"), j("朝ごはんを", "object"), j("食べます。", "action"), j("それから、", "relation"), j("新聞を", "object"), j("読みます。", "action")],
        translation: [j("Saya", "topic"), j(" setiap pagi", "time"), j(" makan", "action"), j(" sarapan,", "object"), j(" setelah itu,", "relation"), j(" saya", "complement"), j(" membaca", "action"), j(" koran.", "object")],
      },
    ],
  },

  // Bab 6 — 何も／どこへも ～ません
  "6:6": {
    intro: "Menyangkal total dengan kata tanya + も.",
    steps: [
      {
        label: "Langkah 1 · Kalimat negatif",
        reuse: ["Bab 4"],
        japanese: [j("食べません。", "action")],
        translation: [j("Saya", "complement"), j(" tidak makan.", "action")],
      },
      {
        label: "Langkah 2 · Tambah 何も",
        hint: "何も selalu diikuti kata kerja negatif.",
        japanese: [j("何も", "object"), j("食べません。", "action")],
        translation: [j("Saya", "complement"), j(" tidak makan", "action"), j(" apa pun.", "object")],
      },
      {
        label: "Langkah 3 · Tambah waktu",
        reuse: ["Bab 4"],
        japanese: [j("今日は", "time"), j("何も", "object"), j("食べません。", "action")],
        translation: [j("Hari ini", "time"), j(" saya", "complement"), j(" tidak makan", "action"), j(" apa pun.", "object")],
      },
      {
        label: "Langkah 4 · Ganti dengan どこへも",
        reuse: ["Bab 5"],
        japanese: [j("日曜日は", "time"), j("どこへも", "destination"), j("行きません。", "action")],
        translation: [j("Hari Minggu", "time"), j(" saya", "complement"), j(" tidak pergi", "action"), j(" ke mana pun.", "destination")],
      },
    ],
  },

  // Bab 7 — KB で Vます（alat）
  "7:0": {
    intro: "Alat atau sarana di depan kata kerja.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("書きます。", "action")],
        translation: [j("Saya", "complement"), j(" menulis.", "action")],
      },
      {
        label: "Langkah 2 · Tambah alat dengan で",
        japanese: [j("ペンで", "method"), j("書きます。", "action")],
        translation: [j("Saya", "complement"), j(" menulis", "action"), j(" dengan pena.", "method")],
      },
      {
        label: "Langkah 3 · Tambah objek",
        reuse: ["Bab 6"],
        japanese: [j("ペンで", "method"), j("手紙を", "object"), j("書きます。", "action")],
        translation: [j("Saya", "complement"), j(" menulis", "action"), j(" surat", "object"), j(" dengan pena.", "method")],
      },
      {
        label: "Langkah 4 · Tambah kebiasaan dan topik",
        reuse: ["Bab 1", "Bab 4"],
        japanese: [j("私は", "topic"), j("毎日", "time"), j("ペンで", "method"), j("手紙を", "object"), j("書きます。", "action")],
        translation: [j("Saya", "topic"), j(" menulis", "action"), j(" surat", "object"), j(" dengan pena", "method"), j(" setiap hari.", "time")],
      },
    ],
  },

  // Bab 7 — 言語 で Vます
  "7:1": {
    intro: "Bahasa yang dipakai di depan kata kerja.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("話します。", "action")],
        translation: [j("Saya", "complement"), j(" berbicara.", "action")],
      },
      {
        label: "Langkah 2 · Tambah bahasa dengan で",
        japanese: [j("日本語で", "method"), j("話します。", "action")],
        translation: [j("Saya", "complement"), j(" berbicara", "action"), j(" dalam bahasa Jepang.", "method")],
      },
      {
        label: "Langkah 3 · Tambah teman",
        reuse: ["Bab 5"],
        japanese: [j("友達と", "relation"), j("日本語で", "method"), j("話します。", "action")],
        translation: [j("Saya", "complement"), j(" berbicara", "action"), j(" dalam bahasa Jepang", "method"), j(" bersama teman.", "relation")],
      },
      {
        label: "Langkah 4 · Tambah tempat dan topik",
        reuse: ["Bab 1", "Bab 6"],
        japanese: [j("私は", "topic"), j("会社で", "location"), j("友達と", "relation"), j("日本語で", "method"), j("話します。", "action")],
        translation: [j("Saya", "topic"), j(" berbicara", "action"), j(" dalam bahasa Jepang", "method"), j(" bersama teman", "relation"), j(" di kantor.", "location")],
      },
    ],
  },

  // Bab 7 — 「A」は 言語で「B」です
  "7:2": {
    intro: "Menyebut padanan kata dalam bahasa lain.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("「ありがとう」は", "topic"), j("「Thank you」", "predicate"), j("です。", "predicate")],
        translation: [j("“Arigatou” adalah", "topic"), j(" “Thank you”.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah bahasanya dengan で",
        japanese: [j("「ありがとう」は", "topic"), j("英語で", "method"), j("「Thank you」", "predicate"), j("です。", "predicate")],
        translation: [j("“Arigatou” dalam", "topic"), j(" bahasa Inggris", "method"), j(" adalah “Thank you”.", "predicate")],
      },
      {
        label: "Langkah 3 · Tanyakan padanannya",
        reuse: ["Bab 2"],
        japanese: [j("「ありがとう」は", "topic"), j("英語で", "method"), j("何", "question"), j("ですか。", "qmark")],
        translation: [j("“Arigatou”", "topic"), j(" dalam bahasa Inggris", "method"), j(" disebut", "complement"), j(" apa?", "question")],
      },
    ],
  },

  // Bab 7 — A は B に N を もらいます
  "7:4": {
    intro: "Menerima sesuatu dari seseorang.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        reuse: ["Bab 6"],
        japanese: [j("花を", "object"), j("もらいます。", "action")],
        translation: [j("Saya", "complement"), j(" menerima", "action"), j(" bunga.", "object")],
      },
      {
        label: "Langkah 2 · Tambah pemberi dengan に",
        japanese: [j("友達に", "relation"), j("花を", "object"), j("もらいます。", "action")],
        translation: [j("Saya", "complement"), j(" menerima", "action"), j(" bunga", "object"), j(" dari teman.", "relation")],
      },
      {
        label: "Langkah 3 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("私は", "topic"), j("友達に", "relation"), j("花を", "object"), j("もらいます。", "action")],
        translation: [j("Saya", "topic"), j(" menerima", "action"), j(" bunga", "object"), j(" dari teman.", "relation")],
      },
      {
        label: "Langkah 4 · Tambah waktu",
        reuse: ["Bab 4", "Bab 7"],
        japanese: [j("私は", "topic"), j("誕生日に", "time"), j("友達に", "relation"), j("花を", "object"), j("もらいました。", "action")],
        translation: [j("Saya", "topic"), j(" menerima", "action"), j(" bunga", "object"), j(" dari teman", "relation"), j(" saat ulang tahun.", "time")],
      },
    ],
  },

  // Bab 7 — もう Vました／まだです
  "7:5": {
    intro: "Menanyakan dan menjawab “sudah?”.",
    steps: [
      {
        label: "Langkah 1 · Kalimat lampau",
        reuse: ["Bab 4"],
        japanese: [j("食べました。", "action")],
        translation: [j("Saya", "complement"), j(" sudah makan.", "action")],
      },
      {
        label: "Langkah 2 · Tambah objek",
        reuse: ["Bab 6"],
        japanese: [j("昼ごはんを", "object"), j("食べました。", "action")],
        translation: [j("Saya", "complement"), j(" sudah makan", "action"), j(" siang.", "object")],
      },
      {
        label: "Langkah 3 · Tanyakan dengan もう",
        reuse: ["Bab 1"],
        japanese: [j("もう", "time"), j("昼ごはんを", "object"), j("食べました", "action"), j("か。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" kamu", "complement"), j(" sudah", "time"), j(" makan", "action"), j(" siang?", "object")],
      },
      {
        label: "Langkah 4 · Jawab",
        hint: "Sudah: はい、もう〜ました. Belum: いいえ、まだです.",
        japanese: [j("いいえ、まだです。", "predicate")],
        translation: [j("Belum.", "predicate")],
      },
    ],
  },

  // Bab 8 — KB は KS です
  "8:0": {
    intro: "Predikat positif dengan kata sifat.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("高いです。", "predicate")],
        translation: [j("Ini", "complement"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah topik",
        reuse: ["Bab 1", "Bab 2"],
        japanese: [j("この車は", "topic"), j("高いです。", "predicate")],
        translation: [j("Mobil ini", "topic"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 3 · Pakai な-adjektiva",
        hint: "な-adjektiva berbeda sedikit, tetapi urutannya sama.",
        japanese: [j("この町は", "topic"), j("静かです。", "predicate")],
        translation: [j("Kota ini", "topic"), j(" tenang.", "predicate")],
      },
    ],
  },

  // Bab 8 — い-adj くないです／な-adj じゃありません
  "8:1": {
    intro: "Bentuk negatif kata sifat.",
    steps: [
      {
        label: "Langkah 1 · Positif",
        reuse: ["Bab 8"],
        japanese: [j("この車は", "topic"), j("高いです。", "predicate")],
        translation: [j("Mobil ini", "topic"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 2 · Negatif い-adj",
        hint: "い → くないです.",
        japanese: [j("この車は", "topic"), j("高くないです。", "qmark")],
        translation: [j("Mobil ini", "topic"), j(" tidak mahal.", "qmark")],
      },
      {
        label: "Langkah 3 · Negatif な-adj",
        hint: "な-adj memakai じゃありません (Bab 1).",
        reuse: ["Bab 1"],
        japanese: [j("この町は", "topic"), j("静かじゃありません。", "qmark")],
        translation: [j("Kota ini", "topic"), j(" sama sekali", "complement"), j(" tidak tenang.", "qmark")],
      },
    ],
  },

  // Bab 8 — KS＋KB／な-adj な＋KB
  "8:2": {
    intro: "Kata sifat menerangkan kata benda.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("本です。", "predicate")],
        translation: [j("Ini", "complement"), j(" buku.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah い-adj",
        hint: "い-adj langsung di depan kata benda.",
        japanese: [j("高い", "modifier"), j("本です。", "predicate")],
        translation: [j("Buku", "predicate"), j(" yang", "complement"), j(" mahal.", "modifier")],
      },
      {
        label: "Langkah 3 · Pakai な-adj",
        hint: "な-adj perlu な di depan kata benda.",
        japanese: [j("静かな", "modifier"), j("町です。", "predicate")],
        translation: [j("Kota", "predicate"), j(" yang", "complement"), j(" tenang.", "modifier")],
      },
      {
        label: "Langkah 4 · Jadikan kalimat lengkap",
        reuse: ["Bab 2", "Bab 8"],
        japanese: [j("これは", "topic"), j("高い", "modifier"), j("本です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" buku", "predicate"), j(" yang", "complement"), j(" mahal.", "modifier")],
      },
    ],
  },

  // Bab 8 — とても／あまり
  "8:3": {
    intro: "Tambahkan tingkat pada kata sifat.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        reuse: ["Bab 8"],
        japanese: [j("高いです。", "predicate")],
        translation: [j("Ini", "complement"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah とても",
        japanese: [j("とても", "modifier"), j("高いです。", "predicate")],
        translation: [j("Ini", "complement"), j(" sangat", "modifier"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 3 · Ganti あまり + negatif",
        hint: "あまり selalu diikuti bentuk negatif.",
        reuse: ["Bab 8"],
        japanese: [j("あまり", "modifier"), j("高くないです。", "predicate")],
        translation: [j("Ini", "complement"), j(" tidak terlalu", "modifier"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 4 · Tambah topik",
        reuse: ["Bab 2"],
        japanese: [j("この車は", "topic"), j("あまり", "modifier"), j("高くないです。", "predicate")],
        translation: [j("Mobil ini", "topic"), j(" tidak terlalu", "modifier"), j(" mahal.", "predicate")],
      },
    ],
  },

  // Bab 8 — KB は どうですか
  "8:4": {
    intro: "Meminta kesan.",
    steps: [
      {
        label: "Langkah 1 · Pernyataan",
        reuse: ["Bab 8"],
        japanese: [j("日本の生活は", "topic"), j("楽しいです。", "predicate")],
        translation: [j("Hidup di Jepang", "topic"), j(" menyenangkan.", "predicate")],
      },
      {
        label: "Langkah 2 · Ganti dengan どう",
        japanese: [j("日本の生活は", "topic"), j("どう", "question"), j("ですか。", "question")],
        translation: [j("Bagaimana", "question"), j(" rasanya", "complement"), j(" hidup di Jepang?", "topic")],
      },
      {
        label: "Langkah 3 · Jawab dengan とても",
        reuse: ["Bab 8"],
        japanese: [j("日本の生活は", "topic"), j("とても", "modifier"), j("楽しいです。", "predicate")],
        translation: [j("Hidup di Jepang", "topic"), j(" sangat", "modifier"), j(" menyenangkan.", "predicate")],
      },
    ],
  },

  // Bab 8 — KB1 は どんな KB2 ですか
  "8:5": {
    intro: "Menanyakan jenis atau karakteristik.",
    steps: [
      {
        label: "Langkah 1 · Pernyataan",
        reuse: ["Bab 2"],
        japanese: [j("これは", "topic"), j("本", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" sebuah", "complement"), j(" buku.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah kata sifat",
        reuse: ["Bab 8"],
        japanese: [j("これは", "topic"), j("面白い", "modifier"), j("本", "predicate"), j("です。", "predicate")],
        translation: [j("Ini adalah", "topic"), j(" buku", "predicate"), j(" yang", "complement"), j(" menarik.", "modifier")],
      },
      {
        label: "Langkah 3 · Tanyakan dengan どんな",
        japanese: [j("これは", "topic"), j("どんな", "question"), j("本", "predicate"), j("ですか。", "qmark")],
        translation: [j("Ini", "topic"), j(" buku", "predicate"), j(" seperti apa?", "question")],
      },
    ],
  },

  // Bab 8 — どれ／どの
  "8:8": {
    intro: "Menanyakan “yang mana”.",
    steps: [
      {
        label: "Langkah 1 · Pernyataan",
        reuse: ["Bab 2"],
        japanese: [j("私の傘は", "topic"), j("これ", "predicate"), j("です。", "predicate")],
        translation: [j("Payung saya", "topic"), j(" yang", "complement"), j(" ini.", "predicate")],
      },
      {
        label: "Langkah 2 · Tanyakan dengan どれ",
        japanese: [j("私の傘は", "topic"), j("どれ", "question"), j("ですか。", "question")],
        translation: [j("Payung saya", "topic"), j(" yang mana?", "question")],
      },
      {
        label: "Langkah 3 · Tambah どの + benda",
        hint: "どの selalu diikuti kata benda.",
        japanese: [j("どの傘が", "question"), j("あなたのですか。", "qmark")],
        translation: [j("Payung yang mana", "question"), j(" milik Anda?", "qmark")],
      },
    ],
  },

  // Bab 9 — KB が 好きです／嫌いです
  "9:0": {
    intro: "Menyatakan suka atau tidak suka.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("好きです。", "predicate")],
        translation: [j("Saya", "complement"), j(" suka.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah objek dengan が",
        hint: "Pada pola ini objek ditandai が, bukan を.",
        japanese: [j("りんごが", "object"), j("好きです。", "predicate")],
        translation: [j("Saya", "complement"), j(" suka", "predicate"), j(" apel.", "object")],
      },
      {
        label: "Langkah 3 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("私は", "topic"), j("りんごが", "object"), j("好きです。", "predicate")],
        translation: [j("Saya", "topic"), j(" suka", "predicate"), j(" apel.", "object")],
      },
      {
        label: "Langkah 4 · Tambah tingkat",
        reuse: ["Bab 8"],
        japanese: [j("私は", "topic"), j("りんごが", "object"), j("とても", "modifier"), j("好きです。", "predicate")],
        translation: [j("Saya", "topic"), j(" sangat", "modifier"), j(" suka", "predicate"), j(" apel.", "object")],
      },
    ],
  },

  // Bab 9 — KB が 上手です／下手です
  "9:1": {
    intro: "Menyatakan kemahiran.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("上手です。", "predicate")],
        translation: [j("Dia", "complement"), j(" mahir.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah bidang dengan が",
        japanese: [j("料理が", "object"), j("上手です。", "predicate")],
        translation: [j("Dia", "complement"), j(" mahir", "predicate"), j(" memasak.", "object")],
      },
      {
        label: "Langkah 3 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("田中さんは", "topic"), j("料理が", "object"), j("上手です。", "predicate")],
        translation: [j("Tanaka", "topic"), j(" mahir", "predicate"), j(" memasak.", "object")],
      },
      {
        label: "Langkah 4 · Tambah とても",
        reuse: ["Bab 8"],
        japanese: [j("田中さんは", "topic"), j("料理が", "object"), j("とても", "modifier"), j("上手です。", "predicate")],
        translation: [j("Tanaka", "topic"), j(" sangat", "modifier"), j(" mahir", "predicate"), j(" memasak.", "object")],
      },
    ],
  },

  // Bab 9 — KB が 分かります
  "9:2": {
    intro: "Menyatakan pemahaman.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("分かります。", "action")],
        translation: [j("Saya", "complement"), j(" mengerti.", "action")],
      },
      {
        label: "Langkah 2 · Tambah objek dengan が",
        japanese: [j("日本語が", "object"), j("分かります。", "action")],
        translation: [j("Saya", "complement"), j(" mengerti", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 3 · Tambah topik",
        reuse: ["Bab 1"],
        japanese: [j("私は", "topic"), j("日本語が", "object"), j("分かります。", "action")],
        translation: [j("Saya", "topic"), j(" mengerti", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 4 · Tambah tingkat",
        reuse: ["Bab 8"],
        japanese: [j("私は", "topic"), j("日本語が", "object"), j("少し", "modifier"), j("分かります。", "action")],
        translation: [j("Saya", "topic"), j(" sedikit", "modifier"), j(" mengerti", "action"), j(" bahasa Jepang.", "object")],
      },
    ],
  },

  // Bab 9 — KB が あります
  "9:3": {
    intro: "Menyatakan memiliki atau ada kegiatan.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("あります。", "action")],
        translation: [j("Ada.", "action")],
      },
      {
        label: "Langkah 2 · Tambah benda dengan が",
        japanese: [j("時間が", "object"), j("あります。", "action")],
        translation: [j("Saya", "complement"), j(" punya", "action"), j(" waktu.", "object")],
      },
      {
        label: "Langkah 3 · Tambah topik dan waktu",
        reuse: ["Bab 1", "Bab 4"],
        japanese: [j("私は", "topic"), j("今日", "time"), j("時間が", "object"), j("あります。", "action")],
        translation: [j("Saya", "topic"), j(" punya", "action"), j(" waktu", "object"), j(" hari ini.", "time")],
      },
      {
        label: "Langkah 4 · Ganti dengan kegiatan",
        reuse: ["Bab 4"],
        japanese: [j("私は", "topic"), j("日曜日に", "time"), j("約束が", "object"), j("あります。", "action")],
        translation: [j("Saya", "topic"), j(" punya", "action"), j(" janji", "object"), j(" pada hari Minggu.", "time")],
      },
    ],
  },

  // Bab 9 — Alasan から、Akibat
  "9:4": {
    intro: "Menyambungkan alasan dengan から.",
    steps: [
      {
        label: "Langkah 1 · Kalimat alasan",
        reuse: ["Bab 8"],
        japanese: [j("今日は", "time"), j("忙しいです。", "predicate")],
        translation: [j("Hari ini", "time"), j(" saya", "complement"), j(" sibuk.", "predicate")],
      },
      {
        label: "Langkah 2 · Kalimat akibat",
        reuse: ["Bab 5"],
        japanese: [j("行きません。", "action")],
        translation: [j("Saya", "complement"), j(" tidak pergi.", "action")],
      },
      {
        label: "Langkah 3 · Gabungkan dengan から",
        hint: "から ditaruh setelah alasan, lalu sambung dengan akibat.",
        japanese: [j("今日は", "time"), j("忙しい", "predicate"), j("ですから、", "reason"), j("行きません。", "action")],
        translation: [j("Hari ini", "time"), j(" saya", "complement"), j(" sibuk,", "predicate"), j(" karena itu", "reason"), j(" saya", "complement"), j(" tidak pergi.", "action")],
      },
      {
        label: "Langkah 4 · Tanyakan alasan",
        japanese: [j("どうして", "question"), j("行きませんか。", "qmark")],
        translation: [j("Mengapa", "question"), j(" Anda", "complement"), j(" tidak pergi?", "qmark")],
      },
    ],
  },

  // Bab 10 — Tempat に Benda が あります
  "10:0": {
    intro: "Menyatakan keberadaan benda.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        reuse: ["Bab 9"],
        japanese: [j("机が", "object"), j("あります。", "action")],
        translation: [j("Ada", "action"), j(" sebuah", "complement"), j(" meja.", "object")],
      },
      {
        label: "Langkah 2 · Tambah tempat dengan に",
        japanese: [j("部屋に", "location"), j("机が", "object"), j("あります。", "action")],
        translation: [j("Di kamar", "location"), j(" ada", "action"), j(" sebuah", "complement"), j(" meja.", "object")],
      },
      {
        label: "Langkah 3 · Tambah kata sifat",
        reuse: ["Bab 8"],
        japanese: [j("部屋に", "location"), j("大きい", "modifier"), j("机が", "object"), j("あります。", "action")],
        translation: [j("Di kamar", "location"), j(" ada", "action"), j(" sebuah", "complement"), j(" meja", "object"), j(" besar.", "modifier")],
      },
      {
        label: "Langkah 4 · Tanyakan bendanya",
        reuse: ["Bab 2"],
        japanese: [j("部屋に", "location"), j("何が", "question"), j("ありますか。", "qmark")],
        translation: [j("Apa yang", "question"), j(" ada", "action"), j(" di kamar?", "location")],
      },
    ],
  },

  // Bab 10 — Tempat に Orang／Hewan が います
  "10:1": {
    intro: "Menyatakan keberadaan makhluk hidup.",
    steps: [
      {
        label: "Langkah 1 · Inti kalimat",
        japanese: [j("犬が", "object"), j("います。", "action")],
        translation: [j("Ada", "action"), j(" seekor", "complement"), j(" anjing.", "object")],
      },
      {
        label: "Langkah 2 · Tambah tempat",
        reuse: ["Bab 10"],
        japanese: [j("庭に", "location"), j("犬が", "object"), j("います。", "action")],
        translation: [j("Di halaman", "location"), j(" ada", "action"), j(" seekor", "complement"), j(" anjing.", "object")],
      },
      {
        label: "Langkah 3 · Tambah kata sifat",
        reuse: ["Bab 8"],
        japanese: [j("庭に", "location"), j("小さい", "modifier"), j("犬が", "object"), j("います。", "action")],
        translation: [j("Di halaman", "location"), j(" ada", "action"), j(" seekor", "complement"), j(" anjing", "object"), j(" kecil.", "modifier")],
      },
      {
        label: "Langkah 4 · Tanyakan siapa",
        japanese: [j("庭に", "location"), j("だれが", "question"), j("いますか。", "qmark")],
        translation: [j("Siapa yang", "question"), j(" ada", "action"), j(" di halaman?", "location")],
      },
    ],
  },

  // Bab 10 — N の 上／下／中 に あります
  "10:2": {
    intro: "Menyebut posisi yang lebih rinci.",
    steps: [
      {
        label: "Langkah 1 · Pola dasar",
        reuse: ["Bab 10"],
        japanese: [j("部屋に", "location"), j("机が", "object"), j("あります。", "action")],
        translation: [j("Di kamar", "location"), j(" ada", "action"), j(" sebuah", "complement"), j(" meja.", "object")],
      },
      {
        label: "Langkah 2 · Tambah posisi",
        hint: "Kata posisi (上, 下, 中, 前, 後ろ) dihubungkan dengan の.",
        reuse: ["Bab 2"],
        japanese: [j("机の上に", "location"), j("本が", "object"), j("あります。", "action")],
        translation: [j("Di atas meja", "location"), j(" ada", "action"), j(" sebuah", "complement"), j(" buku.", "object")],
      },
      {
        label: "Langkah 3 · Gabungkan dengan tempat besar",
        reuse: ["Bab 2", "Bab 10"],
        japanese: [j("部屋の", "modifier"), j("机の上に", "location"), j("本が", "object"), j("あります。", "action")],
        translation: [j("Di atas meja", "location"), j(" di kamar", "modifier"), j(" ada", "action"), j(" sebuah", "complement"), j(" buku.", "object")],
      },
    ],
  },

  // Bab 10 — KB は Tempat に あります
  "10:3": {
    intro: "Topik diletakkan di depan karena sudah diketahui.",
    steps: [
      {
        label: "Langkah 1 · Pola dasar",
        reuse: ["Bab 10"],
        japanese: [j("机の上に", "location"), j("本が", "object"), j("あります。", "action")],
        translation: [j("Di atas meja", "location"), j(" ada", "action"), j(" sebuah", "complement"), j(" buku.", "object")],
      },
      {
        label: "Langkah 2 · Jadikan benda sebagai topik",
        hint: "Bendanya sudah jelas, jadi ditulis di depan dengan は.",
        reuse: ["Bab 1"],
        japanese: [j("本は", "topic"), j("机の上に", "location"), j("あります。", "action")],
        translation: [j("Buku", "topic"), j(" itu", "complement"), j(" ada", "action"), j(" di atas meja.", "location")],
      },
      {
        label: "Langkah 3 · Tanyakan lokasi",
        reuse: ["Bab 3"],
        japanese: [j("本は", "topic"), j("どこに", "question"), j("ありますか。", "qmark")],
        translation: [j("Buku", "topic"), j(" itu", "complement"), j(" ada", "action"), j(" di mana?", "question")],
      },
      {
        label: "Langkah 4 · Tambah pemilik dan tempat besar",
        reuse: ["Bab 2", "Bab 10"],
        japanese: [j("私の", "modifier"), j("本は", "topic"), j("部屋の", "modifier"), j("机の上に", "location"), j("あります。", "action")],
        translation: [j("Buku", "topic"), j(" saya", "modifier"), j(" ada", "action"), j(" di atas meja", "location"), j(" di kamar.", "modifier")],
      },
    ],
  },

  // Bab 10 — KB は Tempat に います
  "10:4": {
    intro: "Menyebut lokasi orang atau hewan.",
    steps: [
      {
        label: "Langkah 1 · Pola dasar",
        reuse: ["Bab 10"],
        japanese: [j("会社に", "location"), j("田中さんが", "object"), j("います。", "action")],
        translation: [j("Di kantor", "location"), j(" ada", "action"), j(" Tanaka.", "object")],
      },
      {
        label: "Langkah 2 · Jadikan orang sebagai topik",
        reuse: ["Bab 1"],
        japanese: [j("田中さんは", "topic"), j("会社に", "location"), j("います。", "action")],
        translation: [j("Tanaka", "topic"), j(" ada", "action"), j(" di kantor.", "location")],
      },
      {
        label: "Langkah 3 · Tanyakan lokasi",
        reuse: ["Bab 3"],
        japanese: [j("田中さんは", "topic"), j("どこに", "question"), j("いますか。", "qmark")],
        translation: [j("Tanaka", "topic"), j(" sekarang", "complement"), j(" ada", "action"), j(" di mana?", "question")],
      },
    ],
  },

  // Bab 10 — N1 や N2 など
  "10:5": {
    intro: "Menyebut beberapa contoh.",
    steps: [
      {
        label: "Langkah 1 · Satu benda",
        reuse: ["Bab 10"],
        japanese: [j("机が", "object"), j("あります。", "action")],
        translation: [j("Ada", "action"), j(" sebuah", "complement"), j(" meja.", "object")],
      },
      {
        label: "Langkah 2 · Tambah contoh dengan や",
        hint: "や dipakai untuk memberi beberapa contoh, bukan semuanya.",
        japanese: [j("机や椅子が", "object"), j("あります。", "action")],
        translation: [j("Ada", "action"), j(" beberapa", "complement"), j(" meja dan kursi.", "object")],
      },
      {
        label: "Langkah 3 · Tambah など",
        hint: "など berarti “dan sebagainya”.",
        japanese: [j("机や椅子などが", "object"), j("あります。", "action")],
        translation: [j("Ada", "action"), j(" beberapa", "complement"), j(" meja, kursi, dan sebagainya.", "object")],
      },
      {
        label: "Langkah 4 · Tambah tempat",
        reuse: ["Bab 10"],
        japanese: [j("部屋に", "location"), j("机や椅子などが", "object"), j("あります。", "action")],
        translation: [j("Di kamar", "location"), j(" ada", "action"), j(" beberapa", "complement"), j(" meja, kursi, dan sebagainya.", "object")],
      },
    ],
  },

  // Bab 11 — Penghitung benda, orang, dan mesin
  "11:0": {
    intro: "Mulai dari menyebut jumlah benda, lalu pakai penghitung yang sesuai untuk orang, benda datar, dan kendaraan.",
    steps: [
      {
        label: "Langkah 1 · Benda umum dengan 〜つ",
        hint: "Untuk benda umum, jumlah + 〜つ diletakkan sebelum あります.",
        reuse: ["Bab 10"],
        japanese: [j("りんごが", "subject"), j(" 三つ", "quantity"), j(" あります。", "action")],
        translation: [j("Ada", "action"), j(" tiga buah", "quantity"), j(" apel.", "subject")],
      },
      {
        label: "Langkah 2 · Orang dengan 〜人",
        hint: "Untuk menghitung orang, ganti penghitungnya menjadi 〜人.",
        japanese: [j("子どもが", "subject"), j(" 二人", "quantity"), j(" います。", "action")],
        translation: [j("Ada", "action"), j(" dua orang", "quantity"), j(" anak.", "subject")],
      },
      {
        label: "Langkah 3 · Benda datar dengan 〜枚",
        hint: "Pada kalimat tindakan, jumlah + penghitung diletakkan setelah objek + を.",
        reuse: ["Bab 4"],
        japanese: [j("切手を", "object"), j(" 五枚", "quantity"), j(" 買いました。", "action")],
        translation: [j("Saya", "complement"), j(" membeli", "action"), j(" lima lembar", "quantity"), j(" perangko.", "object")],
      },
      {
        label: "Langkah 4 · Tanyakan jumlah orang",
        hint: "Kata tanya jumlah orang adalah 何人, lalu akhiri dengan いますか.",
        reuse: ["Bab 3", "Bab 10"],
        japanese: [j("教室に", "location"), j(" 学生が", "subject"), j(" 何人", "question"), j(" いますか。", "qmark")],
        translation: [j("Ada", "action"), j(" berapa orang", "question"), j(" pelajar", "subject"), j(" di kelas?", "location")],
      },
    ],
  },

  // Bab 11 — Posisi jumlah dalam kalimat
  "11:1": {
    intro: "Kata jumlah tidak selalu di depan; posisinya mengikuti jenis kalimatnya.",
    steps: [
      {
        label: "Langkah 1 · Kalimat keberadaan",
        hint: "Benda/orang + が + jumlah + あります／います.",
        reuse: ["Bab 10"],
        japanese: [j("本が", "subject"), j(" 三冊", "quantity"), j(" あります。", "action")],
        translation: [j("Ada", "action"), j(" tiga", "quantity"), j(" buku.", "subject")],
      },
      {
        label: "Langkah 2 · Tambah tempat",
        hint: "Tempat + に diletakkan paling depan, lalu jumlah tetap setelah benda + が.",
        reuse: ["Bab 2", "Bab 10"],
        japanese: [j("机の上に", "location"), j(" 本が", "subject"), j(" 三冊", "quantity"), j(" あります。", "action")],
        translation: [j("Di atas meja", "location"), j(" ada", "action"), j(" tiga", "quantity"), j(" buku.", "subject")],
      },
      {
        label: "Langkah 3 · Kalimat tindakan",
        hint: "Untuk kalimat tindakan: objek + を + jumlah + kata kerja.",
        reuse: ["Bab 4"],
        japanese: [j("切手を", "object"), j(" 五枚", "quantity"), j(" 買いました。", "action")],
        translation: [j("Saya", "complement"), j(" membeli", "action"), j(" lima lembar", "quantity"), j(" perangko.", "object")],
      },
      {
        label: "Langkah 4 · Jumlah menerangkan kata benda",
        hint: "Jumlah + の menerangkan kata benda di belakangnya, misalnya 80円の切手.",
        reuse: ["Bab 2"],
        japanese: [j("80円の", "modifier"), j(" 切手を", "object"), j(" 一枚", "quantity"), j(" ください。", "action")],
        translation: [j("Tolong beri", "action"), j(" saya", "complement"), j(" satu lembar", "quantity"), j(" perangko", "object"), j(" seharga 80 yen.", "modifier")],
      },
      {
        label: "Langkah 5 · Tanyakan jumlah",
        reuse: ["Bab 3", "Bab 10"],
        japanese: [j("会議室に", "location"), j(" 何人", "question"), j(" いますか。", "qmark")],
        translation: [j("Ada", "action"), j(" berapa orang", "question"), j(" di ruang rapat?", "location")],
      },
    ],
  },

  // Bab 11 — Frekuensi: periode + に + jumlah + 回
  "11:2": {
    intro: "Mulai dari kegiatan, lalu tambahkan berapa kali dan dalam periode apa.",
    steps: [
      {
        label: "Langkah 1 · Kegiatan",
        reuse: ["Bab 4"],
        japanese: [j("テニスを", "object"), j(" します。", "action")],
        translation: [j("Saya", "complement"), j(" bermain", "action"), j(" tenis.", "object")],
      },
      {
        label: "Langkah 2 · Tambah frekuensi dan periode",
        hint: "Periode + に menunjukkan “dalam ...”, lalu jumlah + 回 menunjukkan berapa kali.",
        reuse: ["Bab 4"],
        japanese: [j("一週間に", "time"), j(" 一回", "quantity"), j(" テニスを", "object"), j(" します。", "action")],
        translation: [j("Saya", "complement"), j(" bermain", "action"), j(" tenis", "object"), j(" satu kali", "quantity"), j(" seminggu.", "time")],
      },
      {
        label: "Langkah 3 · Ganti kegiatan dan periode",
        japanese: [j("一か月に", "time"), j(" 二回", "quantity"), j(" 映画を", "object"), j(" 見ます。", "action")],
        translation: [j("Saya", "complement"), j(" menonton", "action"), j(" film", "object"), j(" dua kali", "quantity"), j(" sebulan.", "time")],
      },
      {
        label: "Langkah 4 · Tanyakan frekuensi",
        hint: "Ganti jumlah dengan 何回, lalu akhiri dengan ますか.",
        reuse: ["Bab 3"],
        japanese: [j("一週間に", "time"), j(" 何回", "question"), j(" 日本語を", "object"), j(" 勉強しますか。", "action")],
        translation: [j("Berapa kali", "question"), j(" seminggu", "time"), j(" kamu", "complement"), j(" belajar", "action"), j(" bahasa Jepang?", "object")],
      },
    ],
  },

  // Bab 11 — Durasi kegiatan
  "11:3": {
    intro: "Kegiatan diberi keterangan berapa lama, lalu ditambah tempat dan kebiasaan.",
    steps: [
      {
        label: "Langkah 1 · Kegiatan",
        reuse: ["Bab 4"],
        japanese: [j("日本語を", "object"), j(" 勉強しました。", "action")],
        translation: [j("Saya", "complement"), j(" belajar", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 2 · Tambah lama kegiatan",
        hint: "Lama waktu diletakkan sebelum kata kerja, tanpa partikel.",
        japanese: [j("三か月", "time"), j(" 日本語を", "object"), j(" 勉強しました。", "action")],
        translation: [j("Saya", "complement"), j(" belajar", "action"), j(" bahasa Jepang", "object"), j(" selama tiga bulan.", "time")],
      },
      {
        label: "Langkah 3 · Tambah tempat dengan で",
        reuse: ["Bab 4"],
        japanese: [j("日本で", "location"), j(" 三か月", "time"), j(" 日本語を", "object"), j(" 勉強しました。", "action")],
        translation: [j("Saya", "complement"), j(" belajar", "action"), j(" bahasa Jepang", "object"), j(" selama tiga bulan", "time"), j(" di Jepang.", "location")],
      },
      {
        label: "Langkah 4 · Ubah ke kebiasaan",
        japanese: [j("毎日", "time"), j(" 二時間", "time"), j(" 日本語を", "object"), j(" 勉強します。", "action")],
        translation: [j("Saya", "complement"), j(" belajar", "action"), j(" bahasa Jepang", "object"), j(" selama dua jam", "time"), j(" setiap hari.", "time")],
      },
    ],
  },

  // Bab 11 — A から B まで waktu かかります
  "11:4": {
    intro: "Mulai dari waktu tempuh, lalu lengkapi titik awal, tujuan, dan kendaraan.",
    steps: [
      {
        label: "Langkah 1 · Waktu tempuh",
        japanese: [j("七時間", "time"), j(" かかります。", "action")],
        translation: [j("Perlu waktu", "action"), j(" tujuh jam.", "time")],
      },
      {
        label: "Langkah 2 · Tambah titik awal dan tujuan",
        hint: "Titik awal + から, titik akhir + まで, lalu waktu + かかります.",
        japanese: [j("国から", "location"), j(" 日本まで", "destination"), j(" 七時間", "time"), j(" かかります。", "action")],
        translation: [j("Dari negara asal", "location"), j(" ke Jepang", "destination"), j(" memerlukan waktu", "action"), j(" tujuh jam.", "time")],
      },
      {
        label: "Langkah 3 · Tambah kendaraan",
        hint: "Kendaraan/alat + で diletakkan sebelum lama waktu.",
        reuse: ["Bab 5"],
        japanese: [j("国から", "location"), j(" 日本まで", "destination"), j(" 飛行機で", "method"), j(" 七時間", "time"), j(" かかります。", "action")],
        translation: [j("Dari negara asal", "location"), j(" ke Jepang", "destination"), j(" memerlukan waktu", "action"), j(" tujuh jam", "time"), j(" dengan pesawat.", "method")],
      },
      {
        label: "Langkah 4 · Tambah kepemilikan",
        reuse: ["Bab 2"],
        japanese: [j("私の国から", "location"), j(" 日本まで", "destination"), j(" 飛行機で", "method"), j(" 七時間", "time"), j(" かかります。", "action")],
        translation: [j("Dari negara", "location"), j(" saya", "modifier"), j(" ke Jepang", "destination"), j(" memerlukan waktu", "action"), j(" tujuh jam", "time"), j(" dengan pesawat.", "method")],
      },
      {
        label: "Langkah 5 · Tanyakan lama perjalanan",
        reuse: ["Bab 3"],
        japanese: [j("家から", "location"), j(" 学校まで", "destination"), j(" どのくらい", "question"), j(" かかりますか。", "qmark")],
        translation: [j("Berapa lama", "question"), j(" waktu yang diperlukan", "action"), j(" dari rumah", "location"), j(" ke sekolah?", "destination")],
      },
    ],
  },

  // Bab 11 — Kira-kira dengan ぐらい
  "11:5": {
    intro: "Tambahkan ぐらい untuk menyatakan perkiraan pada jumlah atau waktu.",
    steps: [
      {
        label: "Langkah 1 · Waktu tempuh",
        reuse: ["Bab 11"],
        japanese: [j("十分", "time"), j(" かかります。", "action")],
        translation: [j("Perlu waktu", "action"), j(" sepuluh menit.", "time")],
      },
      {
        label: "Langkah 2 · Beri perkiraan",
        hint: "Letakkan ぐらい setelah jumlah/satuan waktu.",
        japanese: [j("十分ぐらい", "time"), j(" かかります。", "action")],
        translation: [j("Perlu waktu", "action"), j(" sekitar sepuluh menit.", "time")],
      },
      {
        label: "Langkah 3 · Gabungkan dengan pola から〜まで",
        reuse: ["Bab 11"],
        japanese: [j("駅から", "location"), j(" 学校まで", "destination"), j(" 二十分ぐらい", "time"), j(" かかります。", "action")],
        translation: [j("Dari stasiun", "location"), j(" ke sekolah", "destination"), j(" perlu waktu", "action"), j(" sekitar dua puluh menit.", "time")],
      },
      {
        label: "Langkah 4 · Perkiraan frekuensi",
        reuse: ["Bab 11"],
        japanese: [j("一週間に", "time"), j(" 二回ぐらい", "quantity"), j(" 映画を", "object"), j(" 見ます。", "action")],
        translation: [j("Saya", "complement"), j(" menonton", "action"), j(" film", "object"), j(" sekitar dua kali", "quantity"), j(" seminggu.", "time")],
      },
      {
        label: "Langkah 5 · Perkiraan jumlah orang",
        reuse: ["Bab 11"],
        japanese: [j("今日は", "time"), j(" 友達が", "subject"), j(" 五人ぐらい", "quantity"), j(" 来ます。", "action")],
        translation: [j("Hari ini", "time"), j(" sekitar lima orang", "quantity"), j(" teman", "subject"), j(" akan datang.", "action")],
      },
    ],
  },

  // Bab 11 — Hanya dengan だけ
  "11:6": {
    intro: "Batasi benda atau jumlahnya dengan だけ.",
    steps: [
      {
        label: "Langkah 1 · Kegiatan biasa",
        reuse: ["Bab 4"],
        japanese: [j("りんごを", "object"), j(" 買いました。", "action")],
        translation: [j("Saya", "complement"), j(" membeli", "action"), j(" apel.", "object")],
      },
      {
        label: "Langkah 2 · Batasi jumlahnya",
        hint: "Jumlah + だけ diletakkan setelah objek + を.",
        reuse: ["Bab 11"],
        japanese: [j("りんごを", "object"), j(" 三つだけ", "quantity"), j(" 買いました。", "action")],
        translation: [j("Saya", "complement"), j(" hanya", "quantity"), j(" membeli", "action"), j(" tiga buah", "quantity"), j(" apel.", "object")],
      },
      {
        label: "Langkah 3 · Batasi bendanya",
        hint: "Kata benda + だけ berarti “hanya ... itu saja”.",
        japanese: [j("水だけ", "object"), j(" 飲みます。", "action")],
        translation: [j("Saya", "complement"), j(" hanya", "quantity"), j(" minum", "action"), j(" air.", "object")],
      },
      {
        label: "Langkah 4 · Batasi waktu",
        reuse: ["Bab 11"],
        japanese: [j("毎日", "time"), j(" 二時間だけ", "time"), j(" 勉強します。", "action")],
        translation: [j("Saya", "complement"), j(" belajar", "action"), j(" hanya dua jam", "time"), j(" setiap hari.", "time")],
      },
      {
        label: "Langkah 5 · Batasi topik",
        reuse: ["Bab 1"],
        japanese: [j("休みは", "topic"), j(" 日曜日だけ", "predicate"), j(" です。", "polite")],
        translation: [j("Hari libur saya", "topic"), j(" hanya hari Minggu.", "predicate")],
      },
    ],
  },

  // Bab 12 — Bentuk lampau kata sifat dan kata benda
  "12:0": {
    intro: "Mulai dari kalimat keadaan, lalu ubah ke bentuk lampau positif dan negatif.",
    steps: [
      {
        label: "Langkah 1 · KS-い lampau positif",
        hint: "Untuk KS-い lampau positif, ganti い menjadi かったです.",
        reuse: ["Bab 8"],
        japanese: [j("昨日は", "time"), j(" 寒かったです。", "predicate")],
        translation: [j("Kemarin", "time"), j(" dingin.", "predicate")],
      },
      {
        label: "Langkah 2 · KS-い lampau negatif",
        hint: "Untuk negatif lampau, ganti い menjadi くなかったです.",
        japanese: [j("昨日は", "time"), j(" 寒くなかったです。", "predicate")],
        translation: [j("Kemarin", "time"), j(" tidak dingin.", "predicate")],
      },
      {
        label: "Langkah 3 · KS-な lampau positif",
        hint: "KS-な + でした untuk lampau positif.",
        japanese: [j("京都は", "topic"), j(" 静かでした。", "predicate")],
        translation: [j("Kyoto", "topic"), j(" dulu", "complement"), j(" tenang.", "predicate")],
      },
      {
        label: "Langkah 4 · Kata benda lampau positif",
        hint: "Kata benda + でした.",
        reuse: ["Bab 1"],
        japanese: [j("昨日は", "time"), j(" 休みでした。", "predicate")],
        translation: [j("Kemarin", "time"), j(" hari libur.", "predicate")],
      },
      {
        label: "Langkah 5 · Gabungkan dengan の dan いい",
        hint: "天気 (cuaca) + の, lalu いい berubah menjadi よかったです.",
        reuse: ["Bab 2", "Bab 8"],
        japanese: [j("昨日の", "modifier"), j(" 天気は", "topic"), j(" よかったです。", "predicate")],
        translation: [j("Cuaca", "topic"), j(" kemarin", "modifier"), j(" bagus.", "predicate")],
      },
    ],
  },

  // Bab 12 — Perbandingan dengan より
  "12:1": {
    intro: "Mulai dari sifat dasarnya, lalu tambahkan pembanding dengan より.",
    steps: [
      {
        label: "Langkah 1 · Sifat dasar",
        reuse: ["Bab 8"],
        japanese: [j("電車は", "topic"), j(" 速いです。", "predicate")],
        translation: [j("Kereta", "topic"), j(" cepat.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah pembanding",
        hint: "N2 + より diletakkan sebelum kata sifat; dalam bahasa Indonesia menjadi “daripada N2”.",
        japanese: [j("電車は", "topic"), j(" バスより", "relation"), j(" 速いです。", "predicate")],
        translation: [j("Kereta", "topic"), j(" lebih cepat", "predicate"), j(" daripada bus.", "relation")],
      },
      {
        label: "Langkah 3 · Ganti topik dan pembanding",
        japanese: [j("新幹線は", "topic"), j(" バスより", "relation"), j(" 速いです。", "predicate")],
        translation: [j("Shinkansen", "topic"), j(" lebih cepat", "predicate"), j(" daripada bus.", "relation")],
      },
      {
        label: "Langkah 4 · Bandingkan musim",
        japanese: [j("夏は", "topic"), j(" 冬より", "relation"), j(" 暑いです。", "predicate")],
        translation: [j("Musim panas", "topic"), j(" lebih panas", "predicate"), j(" daripada musim dingin.", "relation")],
      },
      {
        label: "Langkah 5 · Bandingkan waktu",
        japanese: [j("今日は", "topic"), j(" 昨日より", "relation"), j(" 暖かいです。", "predicate")],
        translation: [j("Hari ini", "topic"), j(" lebih hangat", "predicate"), j(" daripada kemarin.", "relation")],
      },
    ],
  },

  // Bab 12 — Perbandingan negatif dengan ほど
  "12:2": {
    intro: "Bentuk negatifnya dulu, lalu tambahkan N2 + ほど untuk arti “tidak se-...”.",
    steps: [
      {
        label: "Langkah 1 · Sifat negatif",
        hint: "KS-い negatif: hilangkan い lalu tambahkan くないです.",
        reuse: ["Bab 8"],
        japanese: [j("バスは", "topic"), j(" 速くないです。", "predicate")],
        translation: [j("Bus", "topic"), j(" tidak cepat.", "predicate")],
      },
      {
        label: "Langkah 2 · Tambah ほど",
        hint: "N2 + ほど + sifat negatif berarti “tidak se-... N2”.",
        japanese: [j("バスは", "topic"), j(" 新幹線ほど", "relation"), j(" 速くないです。", "predicate")],
        translation: [j("Bus", "topic"), j(" tidak secepat", "predicate"), j(" Shinkansen.", "relation")],
      },
      {
        label: "Langkah 3 · Contoh lain (KS-い)",
        japanese: [j("この店は", "topic"), j(" 高くないです。", "predicate")],
        translation: [j("Toko ini", "topic"), j(" tidak mahal.", "predicate")],
      },
      {
        label: "Langkah 4 · Lengkapi dengan pembanding",
        reuse: ["Bab 2"],
        japanese: [j("この店は", "topic"), j(" あの店ほど", "relation"), j(" 高くないです。", "predicate")],
        translation: [j("Toko ini", "topic"), j(" tidak semahal", "predicate"), j(" toko itu.", "relation")],
      },
      {
        label: "Langkah 5 · KS-な dengan じゃありません",
        reuse: ["Bab 8"],
        japanese: [j("このホテルは", "topic"), j(" あのホテルほど", "relation"), j(" 便利じゃありません。", "predicate")],
        translation: [j("Hotel ini", "topic"), j(" tidak sepraktis", "predicate"), j(" hotel itu.", "relation")],
      },
    ],
  },

  // Bab 12 — Memilih di antara dua hal dengan どちら
  "12:3": {
    intro: "Mulai dari menyatakan kesukaan, lalu tanyakan pilihan dan jawab dengan のほうが.",
    steps: [
      {
        label: "Langkah 1 · Pernyataan kesukaan",
        reuse: ["Bab 9"],
        japanese: [j("コーヒーが", "subject"), j(" 好きです。", "predicate")],
        translation: [j("Saya", "complement"), j(" suka", "predicate"), j(" kopi.", "subject")],
      },
      {
        label: "Langkah 2 · Tanyakan pilihan",
        hint: "N1 + と + N2 + と + どちらが ... ですか.",
        reuse: ["Bab 3", "Bab 9"],
        japanese: [
          j("コーヒーと", "subject"),
          j(" 紅茶と", "subject"),
          j(" どちらが", "question"),
          j(" 好きですか。", "predicate"),
        ],
        translation: [
          j("Mana yang", "question"),
          j(" lebih", "predicate"),
          j(" kamu", "complement"),
          j(" sukai,", "predicate"),
          j(" kopi", "subject"),
          j(" atau teh?", "subject"),
        ],
      },
      {
        label: "Langkah 3 · Jawab dengan のほうが",
        hint: "Sebutkan pilihan + のほうが + sifat.",
        japanese: [j("コーヒーのほうが", "subject"), j(" 好きです。", "predicate")],
        translation: [j("Saya", "complement"), j(" lebih suka", "predicate"), j(" kopi.", "subject")],
      },
      {
        label: "Langkah 4 · Jawab “keduanya”",
        hint: "どちらも berarti “keduanya”.",
        japanese: [j("どちらも", "subject"), j(" 好きです。", "predicate")],
        translation: [j("Saya", "complement"), j(" suka", "predicate"), j(" keduanya.", "subject")],
      },
    ],
  },

  // Bab 12 — Superlatif dengan いちばん
  "12:4": {
    intro: "Tentukan kelompoknya, lalu pilih yang paling dengan いちばん.",
    steps: [
      {
        label: "Langkah 1 · Suka sesuatu",
        reuse: ["Bab 9"],
        japanese: [j("マンゴーが", "subject"), j(" 好きです。", "predicate")],
        translation: [j("Saya", "complement"), j(" suka", "predicate"), j(" mangga.", "subject")],
      },
      {
        label: "Langkah 2 · Tambah kelompok",
        hint: "Kelompok + で berarti “di antara ...”. ",
        japanese: [j("果物で", "location"), j(" マンゴーが", "subject"), j(" 好きです。", "predicate")],
        translation: [j("Di antara buah-buahan,", "location"), j(" saya", "complement"), j(" suka", "predicate"), j(" mangga.", "subject")],
      },
      {
        label: "Langkah 3 · Tambah いちばん",
        hint: "いちばん diletakkan sebelum kata sifat.",
        japanese: [j("果物で", "location"), j(" マンゴーが", "subject"), j(" いちばん", "relation"), j(" 好きです。", "predicate")],
        translation: [j("Di antara buah-buahan,", "location"), j(" saya", "complement"), j(" paling", "relation"), j(" suka", "predicate"), j(" mangga.", "subject")],
      },
      {
        label: "Langkah 4 · Tanyakan yang paling",
        reuse: ["Bab 3"],
        japanese: [
          j("クラスで", "location"),
          j(" だれが", "question"),
          j(" いちばん", "relation"),
          j(" 背が高いですか。", "predicate"),
        ],
        translation: [
          j("Siapa yang", "question"),
          j(" paling", "relation"),
          j(" tinggi", "predicate"),
          j(" di kelas?", "location"),
        ],
      },
      {
        label: "Langkah 5 · Tanyakan waktu yang paling",
        japanese: [
          j("一年で", "location"),
          j(" いつが", "question"),
          j(" いちばん", "relation"),
          j(" 暑いですか。", "predicate"),
        ],
        translation: [
          j("Dalam setahun,", "location"),
          j(" kapan", "question"),
          j(" paling", "relation"),
          j(" panas?", "predicate"),
        ],
      },
    ],
  },

  // Bab 12 — Masih / belum dengan まだ
  "12:5": {
    intro: "Tambahkan まだ pada kalimat positif atau negatif untuk nuansa “masih” atau “belum”.",
    steps: [
      {
        label: "Langkah 1 · Kalimat keadaan",
        reuse: ["Bab 8"],
        japanese: [j("寒いです。", "predicate")],
        translation: [j("Dingin.", "predicate")],
      },
      {
        label: "Langkah 2 · Masih ...",
        hint: "まだ + kalimat positif = masih ...",
        japanese: [j("まだ", "relation"), j(" 寒いです。", "predicate")],
        translation: [j("Masih", "relation"), j(" dingin.", "predicate")],
      },
      {
        label: "Langkah 3 · Belum ...",
        hint: "まだ + kalimat negatif = belum ...",
        japanese: [j("まだ", "relation"), j(" 暑くないです。", "predicate")],
        translation: [j("Belum", "relation"), j(" panas.", "predicate")],
      },
      {
        label: "Langkah 4 · Belum melakukan sesuatu",
        reuse: ["Bab 1", "Bab 4"],
        japanese: [j("兄は", "topic"), j(" まだ", "relation"), j(" 帰っていません。", "action")],
        translation: [j("Kakak laki-laki saya", "topic"), j(" belum", "relation"), j(" pulang.", "action")],
      },
      {
        label: "Langkah 5 · Masih menjadi sesuatu",
        reuse: ["Bab 1"],
        japanese: [j("まだ", "relation"), j(" 学生です。", "predicate")],
        translation: [j("Saya", "complement"), j(" masih", "relation"), j(" pelajar.", "predicate")],
      },
    ],
  },

  // ===== Bab 13–20 =====

  // Bab 13 — N が ほしいです
  "13:0": {
    intro: "Mulai dari keinginan sederhana, lalu tambahkan sifat, waktu, dan bentuk negatif/lampau.",
    steps: [
      {
        label: "Langkah 1 · Ingin sesuatu",
        hint: "Benda + が + ほしいです menyatakan ingin memiliki benda itu.",
        reuse: ["Bab 4"],
        japanese: [j("自転車が", "subject"), j(" ほしいです。", "predicate")],
        translation: [j("Saya", "complement"), j(" ingin", "predicate"), j(" sepeda.", "subject")],
      },
      {
        label: "Langkah 2 · Tambah sifat benda",
        reuse: ["Bab 8"],
        japanese: [j("新しい", "modifier"), j(" 自転車が", "subject"), j(" ほしいです。", "predicate")],
        translation: [j("Saya", "complement"), j(" ingin", "predicate"), j(" sepeda", "subject"), j(" baru.", "modifier")],
      },
      {
        label: "Langkah 3 · Bentuk negatif",
        hint: "ほしいです → ほしくないです.",
        japanese: [j("今は", "time"), j(" 車が", "subject"), j(" ほしくないです。", "predicate")],
        translation: [j("Sekarang", "time"), j(" saya", "complement"), j(" tidak ingin", "predicate"), j(" mobil.", "subject")],
      },
      {
        label: "Langkah 4 · Lampau",
        hint: "ほしいです → ほしかったです.",
        reuse: ["Bab 12"],
        japanese: [j("去年は", "time"), j(" 新しい", "modifier"), j(" 自転車が", "subject"), j(" ほしかったです。", "predicate")],
        translation: [j("Tahun lalu", "time"), j(" saya", "complement"), j(" ingin", "predicate"), j(" sepeda", "subject"), j(" baru.", "modifier")],
      },
    ],
  },

  // Bab 13 — Vます-stem + たいです
  "13:1": {
    intro: "Tempelkan たいです pada pangkal ます untuk menyatakan ingin melakukan sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Ingin pergi",
        reuse: ["Bab 5"],
        japanese: [j("日本へ", "destination"), j(" 行きたいです。", "action")],
        translation: [j("Saya", "complement"), j(" ingin pergi", "action"), j(" ke Jepang.", "destination")],
      },
      {
        label: "Langkah 2 · Tambah waktu dan bentuk negatif",
        hint: "行きたいです → 行きたくないです.",
        reuse: ["Bab 4"],
        japanese: [j("今日は", "time"), j(" 働きたくないです。", "action")],
        translation: [j("Hari ini", "time"), j(" saya", "complement"), j(" tidak ingin bekerja.", "action")],
      },
      {
        label: "Langkah 3 · Bentuk lampau",
        reuse: ["Bab 12"],
        japanese: [j("昨日は", "time"), j(" 友達に", "object"), j(" 会いたかったです。", "action")],
        translation: [j("Kemarin", "time"), j(" saya", "complement"), j(" ingin bertemu", "action"), j(" teman.", "object")],
      },
      {
        label: "Langkah 4 · Tanyakan keinginan",
        reuse: ["Bab 3"],
        japanese: [j("何を", "question"), j(" 食べたいですか。", "qmark")],
        translation: [j("Kamu", "complement"), j(" ingin makan", "action"), j(" apa?", "question")],
      },
    ],
  },

  // Bab 13 — 目的地へ Vます-stem／N に 行きます
  "13:2": {
    intro: "Gabungkan pergi ke tempat dengan pola ます-stem + に untuk menyebut tujuannya.",
    steps: [
      {
        label: "Langkah 1 · Pergi ke tempat",
        reuse: ["Bab 5"],
        japanese: [j("京都へ", "destination"), j(" 行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke Kyoto.", "destination")],
      },
      {
        label: "Langkah 2 · Tambah tujuan melihat bunga",
        hint: "Vます tanpa ます + に menyatakan tujuan.",
        reuse: ["Bab 4"],
        japanese: [j("京都へ", "destination"), j(" 花を", "object"), j(" 見に", "relation"), j(" 行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke Kyoto", "destination"), j(" untuk", "relation"), j(" melihat", "action"), j(" bunga.", "object")],
      },
      {
        label: "Langkah 3 · Ganti tujuan dan tempat",
        japanese: [j("スーパーへ", "destination"), j(" 牛乳を", "object"), j(" 買いに", "relation"), j(" 行きます。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke supermarket", "destination"), j(" untuk", "relation"), j(" membeli", "action"), j(" susu.", "object")],
      },
      {
        label: "Langkah 4 · Orang lain datang",
        reuse: ["Bab 7"],
        japanese: [j("友達が", "subject"), j(" うちへ", "destination"), j(" 遊びに", "relation"), j(" 来ます。", "action")],
        translation: [j("Teman", "subject"), j(" datang", "action"), j(" ke rumah", "destination"), j(" untuk", "relation"), j(" bermain.", "action")],
      },
    ],
  },

  // Bab 13 — 何か／どこか／だれか
  "13:3": {
    intro: "Pakai 何か, どこか, dan だれか kalau sesuatu/tempat/orangnya tidak disebut spesifik.",
    steps: [
      {
        label: "Langkah 1 · Sesuatu",
        reuse: ["Bab 13"],
        japanese: [j("何か", "object"), j(" 食べたいです。", "action")],
        translation: [j("Saya", "complement"), j(" ingin makan", "action"), j(" sesuatu.", "object")],
      },
      {
        label: "Langkah 2 · Suatu tempat",
        reuse: ["Bab 13"],
        japanese: [j("週末、", "time"), j("どこかへ", "destination"), j(" 遊びに", "relation"), j(" 行きませんか。", "qmark")],
        translation: [j("Akhir pekan,", "time"), j(" mau", "relation"), j(" pergi bermain", "action"), j(" ke suatu tempat?", "destination")],
      },
      {
        label: "Langkah 3 · Seseorang",
        reuse: ["Bab 3"],
        japanese: [j("だれか", "subject"), j(" 来ましたか。", "qmark")],
        translation: [j("Ada", "complement"), j(" yang datang?", "action")],
      },
      {
        label: "Langkah 4 · Ajakan dengan 何か",
        reuse: ["Bab 6"],
        japanese: [j("何か", "object"), j(" 飲みませんか。", "qmark")],
        translation: [j("Mau", "relation"), j(" minum", "action"), j(" sesuatu?", "object")],
      },
    ],
  },

  // Bab 14 — Bentuk て
  "14:0": {
    intro: "Bentuk て dibuat dari bentuk ます; kelompoknya menentukan perubahan bunyi di akhir.",
    steps: [
      {
        label: "Langkah 1 · Kelompok I (い → って)",
        japanese: [j("買います", "action"), j(" → ", "relation"), j("買って", "action")],
        translation: [j("membeli", "action"), j(" → ", "relation"), j("membeli (bentuk て)", "action")],
      },
      {
        label: "Langkah 2 · Kelompok I (ち → って)",
        japanese: [j("待ちます", "action"), j(" → ", "relation"), j("待って", "action")],
        translation: [j("menunggu", "action"), j(" → ", "relation"), j("menunggu (bentuk て)", "action")],
      },
      {
        label: "Langkah 3 · Kelompok I (り → って)",
        japanese: [j("帰ります", "action"), j(" → ", "relation"), j("帰って", "action")],
        translation: [j("pulang", "action"), j(" → ", "relation"), j("pulang (bentuk て)", "action")],
      },
      {
        label: "Langkah 4 · Kelompok II (ます → て)",
        japanese: [j("食べます", "action"), j(" → ", "relation"), j("食べて", "action")],
        translation: [j("makan", "action"), j(" → ", "relation"), j("makan (bentuk て)", "action")],
      },
    ],
    note: "Kelompok III: します → して, 来ます → 来て. Kelompok I dengan み／び／に berubah menjadi んで, dan き menjadi いて.",
  },

  // Bab 14 — Vてください
  "14:1": {
    intro: "Bentuk て + ください dipakai untuk meminta lawan bicara melakukan sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Permintaan sederhana",
        hint: "Pertama-tama, cukup bentuk て + ください.",
        japanese: [j("待ってください。", "action")],
        translation: [j("Tolong", "polite"), j(" tunggu.", "action")],
      },
      {
        label: "Langkah 2 · Tambah tempat dan objek",
        reuse: ["Bab 4", "Bab 5"],
        japanese: [j("ここに", "location"), j(" 名前を", "object"), j(" 書いてください。", "action")],
        translation: [j("Tolong", "polite"), j(" tulis", "action"), j(" nama", "object"), j(" di sini.", "location")],
      },
      {
        label: "Langkah 3 · Tambah ちょっと",
        reuse: ["Bab 7"],
        japanese: [j("ちょっと", "time"), j(" 待ってください。", "action")],
        translation: [j("Tolong", "polite"), j(" tunggu", "action"), j(" sebentar.", "time")],
      },
      {
        label: "Langkah 4 · Tunjuukkan benda tertentu",
        reuse: ["Bab 2"],
        japanese: [j("この", "modifier"), j(" パンを", "object"), j(" 買ってください。", "action")],
        translation: [j("Tolong", "polite"), j(" beli", "action"), j(" roti", "object"), j(" ini.", "modifier")],
      },
    ],
  },

  // Bab 14 — Vましょうか
  "14:2": {
    intro: "ます-stem + ましょうか dipakai untuk menawarkan bantuan.",
    steps: [
      {
        label: "Langkah 1 · Menawarkan bantuan",
        reuse: ["Bab 6"],
        japanese: [j("持ちましょうか。", "action")],
        translation: [j("Mau", "relation"), j(" saya", "complement"), j(" bawakan?", "action")],
      },
      {
        label: "Langkah 2 · Sebutkan barangnya",
        reuse: ["Bab 4"],
        japanese: [j("荷物を", "object"), j(" 持ちましょうか。", "action")],
        translation: [j("Mau", "relation"), j(" saya", "complement"), j(" bawakan", "action"), j(" barangnya?", "object")],
      },
      {
        label: "Langkah 3 · Benda lain",
        reuse: ["Bab 4"],
        japanese: [j("ドアを", "object"), j(" 開けましょうか。", "action")],
        translation: [j("Mau", "relation"), j(" saya", "complement"), j(" bukakan", "action"), j(" pintunya?", "object")],
      },
      {
        label: "Langkah 4 · Ganti objek",
        japanese: [j("窓を", "object"), j(" 閉めましょうか。", "action")],
        translation: [j("Mau", "relation"), j(" saya", "complement"), j(" tutup", "action"), j(" jendelanya?", "object")],
      },
    ],
  },

  // Bab 14 — Vて います (sedang berlangsung)
  "14:3": {
    intro: "Vて + います menyatakan kegiatan yang sedang berlangsung sekarang.",
    steps: [
      {
        label: "Langkah 1 · Kegiatan berlangsung",
        reuse: ["Bab 4"],
        japanese: [j("本を", "object"), j(" 読んでいます。", "action")],
        translation: [j("Saya", "complement"), j(" sedang membaca", "action"), j(" buku.", "object")],
      },
      {
        label: "Langkah 2 · Tambah waktu",
        reuse: ["Bab 5"],
        japanese: [j("今", "time"), j(" 本を", "object"), j(" 読んでいます。", "action")],
        translation: [j("Sekarang", "time"), j(" saya", "complement"), j(" sedang membaca", "action"), j(" buku.", "object")],
      },
      {
        label: "Langkah 3 · Kegiatan dengan alat",
        reuse: ["Bab 5"],
        japanese: [j("田中さんは", "topic"), j(" 電話で", "method"), j(" 話しています。", "action")],
        translation: [j("Tanaka", "topic"), j(" sedang berbicara", "action"), j(" lewat telepon.", "method")],
      },
      {
        label: "Langkah 4 · Kegiatan di tempat",
        reuse: ["Bab 5"],
        japanese: [j("子どもたちは", "topic"), j(" 公園で", "location"), j(" 遊んでいます。", "action")],
        translation: [j("Anak-anak", "topic"), j(" sedang bermain", "action"), j(" di taman.", "location")],
      },
    ],
  },

  // Bab 14 — Vます-stem + 方
  "14:4": {
    intro: "Ubah ます menjadi 方 (かた) untuk menyebut cara melakukan sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Cara membaca",
        reuse: ["Bab 14"],
        japanese: [j("読み方を", "object"), j(" 教えてください。", "action")],
        translation: [j("Tolong", "polite"), j(" ajari", "action"), j(" saya", "complement"), j(" cara membaca.", "object")],
      },
      {
        label: "Langkah 2 · Tambah kata yang dibaca",
        reuse: ["Bab 2"],
        japanese: [j("この", "modifier"), j(" 漢字の", "modifier"), j(" 読み方を", "object"), j(" 教えてください。", "action")],
        translation: [j("Tolong", "polite"), j(" ajari", "action"), j(" saya", "complement"), j(" cara membaca", "object"), j(" kanji ini.", "modifier")],
      },
      {
        label: "Langkah 3 · Cara menggunakan",
        japanese: [j("パソコンの", "modifier"), j(" 使い方が", "topic"), j(" 分かりません。", "predicate")],
        translation: [j("Saya", "complement"), j(" tidak mengerti", "predicate"), j(" cara menggunakan", "topic"), j(" komputer.", "modifier")],
      },
      {
        label: "Langkah 4 · Tanyakan cara membuat",
        reuse: ["Bab 3"],
        japanese: [j("この", "modifier"), j(" 料理の", "modifier"), j(" 作り方を", "object"), j(" 知っていますか。", "qmark")],
        translation: [j("Kamu", "complement"), j(" tahu", "action"), j(" cara membuat", "object"), j(" masakan ini?", "modifier")],
      },
    ],
  },

  // Bab 14 — Vてくださいませんか
  "14:5": {
    intro: "Tambah くださいませんか pada bentuk て agar permintaan terdengar lebih halus.",
    steps: [
      {
        label: "Langkah 1 · Minta bantuan halus",
        reuse: ["Bab 14"],
        japanese: [j("手伝ってくださいませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" Anda", "complement"), j(" membantu?", "action")],
      },
      {
        label: "Langkah 2 · Sebutkan objeknya",
        reuse: ["Bab 4"],
        japanese: [j("この", "modifier"), j(" 漢字を", "object"), j(" 説明してくださいませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" Anda", "complement"), j(" menjelaskan", "action"), j(" kanji ini?", "object")],
      },
      {
        label: "Langkah 3 · Tambah cara dan pengulangan",
        reuse: ["Bab 7"],
        japanese: [j("もう", "time"), j(" 一度", "quantity"), j(" ゆっくり", "method"), j(" 言ってくださいませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" Anda", "complement"), j(" mengatakannya", "action"), j(" sekali lagi", "time"), j(" dengan pelan?", "method")],
      },
      {
        label: "Langkah 4 · Awali dengan permisi",
        japanese: [j("すみません、", "relation"), j("この", "modifier"), j(" 漢字を", "object"), j(" 説明してくださいませんか。", "action")],
        translation: [j("Permisi,", "relation"), j(" bisakah", "relation"), j(" Anda", "complement"), j(" menjelaskan", "action"), j(" kanji ini?", "object")],
      },
    ],
  },

  // Bab 15 — Vてもいいですか
  "15:0": {
    intro: "Bentuk て + も + いいですか dipakai untuk meminta izin.",
    steps: [
      {
        label: "Langkah 1 · Minta izin sederhana",
        reuse: ["Bab 14"],
        japanese: [j("写真を", "object"), j(" 撮ってもいいですか。", "qmark")],
        translation: [j("Bolehkah", "relation"), j(" saya", "complement"), j(" mengambil", "action"), j(" foto?", "object")],
      },
      {
        label: "Langkah 2 · Tambah tempat",
        reuse: ["Bab 5"],
        japanese: [j("ここで", "location"), j(" 写真を", "object"), j(" 撮ってもいいですか。", "qmark")],
        translation: [j("Bolehkah", "relation"), j(" saya", "complement"), j(" mengambil", "action"), j(" foto", "object"), j(" di sini?", "location")],
      },
      {
        label: "Langkah 3 · Ganti objek dan kegunaan",
        reuse: ["Bab 2", "Bab 4"],
        japanese: [j("この", "modifier"), j(" 本を", "object"), j(" 借りてもいいですか。", "qmark")],
        translation: [j("Bolehkah", "relation"), j(" saya", "complement"), j(" meminjam", "action"), j(" buku", "object"), j(" ini?", "modifier")],
      },
      {
        label: "Langkah 4 · Menjawab izin",
        japanese: [j("はい、", "relation"), j("ここで", "location"), j(" 食べてもいいです。", "action")],
        translation: [j("Ya,", "relation"), j(" boleh", "action"), j(" makan", "action"), j(" di sini.", "location")],
      },
    ],
  },

  // Bab 15 — Vてはいけません
  "15:1": {
    intro: "Bentuk て + は + いけません menyatakan larangan.",
    steps: [
      {
        label: "Langkah 1 · Larangan dasar",
        reuse: ["Bab 14"],
        japanese: [j("たばこを", "object"), j(" 吸ってはいけません。", "action")],
        translation: [j("Tidak boleh", "action"), j(" merokok.", "action")],
      },
      {
        label: "Langkah 2 · Tambah tempat",
        reuse: ["Bab 5"],
        japanese: [j("ここで", "location"), j(" たばこを", "object"), j(" 吸ってはいけません。", "action")],
        translation: [j("Di sini", "location"), j(" tidak boleh", "action"), j(" merokok.", "action")],
      },
      {
        label: "Langkah 3 · Tambah waktu",
        reuse: ["Bab 5"],
        japanese: [j("授業中に", "time"), j(" 話してはいけません。", "action")],
        translation: [j("Tidak boleh", "action"), j(" berbicara", "action"), j(" saat pelajaran berlangsung.", "time")],
      },
      {
        label: "Langkah 4 · Larangan masuk",
        reuse: ["Bab 4"],
        japanese: [j("この", "modifier"), j(" 部屋に", "destination"), j(" 入ってはいけません。", "action")],
        translation: [j("Tidak boleh", "action"), j(" masuk", "action"), j(" ke ruangan", "destination"), j(" ini.", "modifier")],
      },
    ],
  },

  // Bab 15 — Vています (keadaan hasil)
  "15:2": {
    intro: "Vて + います juga menyatakan keadaan hasil yang masih berlangsung.",
    steps: [
      {
        label: "Langkah 1 · Tempat tinggal",
        reuse: ["Bab 14"],
        japanese: [j("ジャカルタに", "location"), j(" 住んでいます。", "action")],
        translation: [j("Saya", "complement"), j(" tinggal", "action"), j(" di Jakarta.", "location")],
      },
      {
        label: "Langkah 2 · Tambah topik 私は",
        reuse: ["Bab 1"],
        japanese: [j("私は", "topic"), j(" ジャカルタに", "location"), j(" 住んでいます。", "action")],
        translation: [j("Saya", "topic"), j(" tinggal", "action"), j(" di Jakarta.", "location")],
      },
      {
        label: "Langkah 3 · Keadaan sudah menikah",
        reuse: ["Bab 1"],
        japanese: [j("山田さんは", "topic"), j(" 結婚しています。", "predicate")],
        translation: [j("Yamada", "topic"), j(" sudah menikah.", "predicate")],
      },
      {
        label: "Langkah 4 · Keadaan benda",
        reuse: ["Bab 10"],
        japanese: [j("窓が", "subject"), j(" 開いています。", "predicate")],
        translation: [j("Jendelanya", "subject"), j(" terbuka.", "predicate")],
      },
    ],
  },

  // Bab 15 — Vています (kebiasaan/pekerjaan)
  "15:3": {
    intro: "Vて + います juga dipakai untuk pekerjaan atau kegiatan yang rutin.",
    steps: [
      {
        label: "Langkah 1 · Bekerja di tempat",
        reuse: ["Bab 5"],
        japanese: [j("銀行で", "location"), j(" 働いています。", "action")],
        translation: [j("Saya", "complement"), j(" bekerja", "action"), j(" di bank.", "location")],
      },
      {
        label: "Langkah 2 · Tambah topik orang lain",
        reuse: ["Bab 1"],
        japanese: [j("父は", "topic"), j(" 銀行で", "location"), j(" 働いています。", "action")],
        translation: [j("Ayah", "topic"), j(" bekerja", "action"), j(" di bank.", "location")],
      },
      {
        label: "Langkah 3 · Mengajar bahasa Jepang",
        reuse: ["Bab 4", "Bab 5"],
        japanese: [j("姉は", "topic"), j(" 大学で", "location"), j(" 日本語を", "object"), j(" 教えています。", "action")],
        translation: [j("Kakak perempuan saya", "topic"), j(" mengajar", "action"), j(" bahasa Jepang", "object"), j(" di universitas.", "location")],
      },
      {
        label: "Langkah 4 · Ganti orang dan tempat",
        japanese: [j("ミラーさんは", "topic"), j(" IMCで", "location"), j(" 働いています。", "action")],
        translation: [j("Miller", "topic"), j(" bekerja", "action"), j(" di IMC.", "location")],
      },
    ],
  },

  // Bab 15 — N を知っています
  "15:4": {
    intro: "Pola 知っています dipakai untuk tahu/mengenal orang atau benda.",
    steps: [
      {
        label: "Langkah 1 · Tanya kenal seseorang",
        reuse: ["Bab 3"],
        japanese: [j("山田さんを", "object"), j(" 知っていますか。", "qmark")],
        translation: [j("Kamu", "complement"), j(" mengenal", "action"), j(" Yamada?", "object")],
      },
      {
        label: "Langkah 2 · Jawaban positif",
        reuse: ["Bab 1"],
        japanese: [j("はい、", "relation"), j("知っています。", "action")],
        translation: [j("Ya,", "relation"), j(" saya", "complement"), j(" mengenalnya.", "action")],
      },
      {
        label: "Langkah 3 · Tanya tentang tempat",
        reuse: ["Bab 2"],
        japanese: [j("あの", "modifier"), j(" 店を", "object"), j(" 知っていますか。", "qmark")],
        translation: [j("Kamu", "complement"), j(" tahu", "predicate"), j(" toko", "object"), j(" itu?", "modifier")],
      },
      {
        label: "Langkah 4 · Pernyataan tahu",
        japanese: [j("田中さんの", "modifier"), j(" 電話番号を", "object"), j(" 知っています。", "predicate")],
        translation: [j("Saya", "complement"), j(" tahu", "predicate"), j(" nomor telepon", "object"), j(" Tanaka.", "modifier")],
      },
    ],
  },

  // Bab 16 — Vて、Vて (urutan kegiatan)
  "16:0": {
    intro: "Rangkai beberapa bentuk て untuk menyebut beberapa kegiatan berurutan.",
    steps: [
      {
        label: "Langkah 1 · Satu kegiatan",
        reuse: ["Bab 4"],
        japanese: [j("朝ご飯を", "object"), j(" 食べます。", "action")],
        translation: [j("Saya", "complement"), j(" sarapan.", "action")],
      },
      {
        label: "Langkah 2 · Dua kegiatan",
        reuse: ["Bab 14"],
        japanese: [j("朝ご飯を", "object"), j(" 食べて、", "action"), j(" 学校へ", "destination"), j(" 行きます。", "action")],
        translation: [j("Saya", "complement"), j(" sarapan,", "action"), j(" lalu", "relation"), j(" pergi", "action"), j(" ke sekolah.", "destination")],
      },
      {
        label: "Langkah 3 · Tiga kegiatan",
        japanese: [j("朝ご飯を", "object"), j(" 食べて、", "action"), j(" 歯を", "object"), j(" 磨いて、", "action"), j(" 学校へ", "destination"), j(" 行きます。", "action")],
        translation: [j("Saya", "complement"), j(" sarapan,", "action"), j(" menyikat", "action"), j(" gigi,", "object"), j(" lalu", "relation"), j(" pergi", "action"), j(" ke sekolah.", "destination")],
      },
      {
        label: "Langkah 4 · Rangkaian lampau",
        reuse: ["Bab 12"],
        japanese: [j("昨日", "time"), j(" デパートへ", "destination"), j(" 行って、", "action"), j(" 服を", "object"), j(" 買って、", "action"), j(" 友達に", "object"), j(" 会いました。", "action")],
        translation: [j("Kemarin", "time"), j(" saya", "complement"), j(" pergi", "action"), j(" ke department store,", "destination"), j(" membeli", "action"), j(" pakaian,", "object"), j(" lalu", "relation"), j(" bertemu", "action"), j(" teman.", "object")],
      },
    ],
  },

  // Bab 16 — V1てから V2
  "16:1": {
    intro: "Vて + から menekankan bahwa V1 selesai dulu sebelum V2 dilakukan.",
    steps: [
      {
        label: "Langkah 1 · Kegiatan yang akan dilakukan",
        reuse: ["Bab 4"],
        japanese: [j("宿題を", "object"), j(" します。", "action")],
        translation: [j("Saya", "complement"), j(" mengerjakan", "action"), j(" PR.", "object")],
      },
      {
        label: "Langkah 2 · Urutkan dua kegiatan",
        reuse: ["Bab 14"],
        japanese: [j("宿題を", "object"), j(" してから", "relation"), j(" テレビを", "object"), j(" 見ます。", "action")],
        translation: [j("Saya", "complement"), j(" menonton", "action"), j(" televisi", "object"), j(" setelah", "relation"), j(" mengerjakan", "action"), j(" PR.", "object")],
      },
      {
        label: "Langkah 3 · Cuci tangan dulu",
        japanese: [j("手を", "object"), j(" 洗ってから、", "relation"), j(" ご飯を", "object"), j(" 食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan", "action"), j(" setelah", "relation"), j(" mencuci", "action"), j(" tangan.", "object")],
      },
      {
        label: "Langkah 4 · Setelah pekerjaan selesai",
        reuse: ["Bab 7"],
        japanese: [j("仕事が", "subject"), j(" 終わってから、", "relation"), j(" 飲みに", "relation"), j(" 行きます。", "action")],
        translation: [j("Setelah", "relation"), j(" pekerjaan", "subject"), j(" selesai,", "action"), j(" saya", "complement"), j(" pergi", "action"), j(" minum.", "action")],
      },
    ],
  },

  // Bab 16 — KS-い くて／KS-な で／N で
  "16:2": {
    intro: "Ubah kata sifat ke bentuk sambung (くて／で) untuk menggabungkan dua sifat.",
    steps: [
      {
        label: "Langkah 1 · Sifat pertama",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 店は", "topic"), j(" 安いです。", "predicate")],
        translation: [j("Toko", "topic"), j(" ini", "modifier"), j(" murah.", "predicate")],
      },
      {
        label: "Langkah 2 · Sambung dua KS-い",
        japanese: [j("この", "modifier"), j(" 店は", "topic"), j(" 安くて、", "predicate"), j(" おいしいです。", "predicate")],
        translation: [j("Toko", "topic"), j(" ini", "modifier"), j(" murah", "predicate"), j(" dan", "relation"), j(" enak.", "predicate")],
      },
      {
        label: "Langkah 3 · Sambung dua KS-な",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 町は", "topic"), j(" 静かで、", "predicate"), j(" きれいです。", "predicate")],
        translation: [j("Kota", "topic"), j(" ini", "modifier"), j(" tenang", "predicate"), j(" dan", "relation"), j(" indah.", "predicate")],
      },
      {
        label: "Langkah 4 · Ganti subjek",
        japanese: [j("山田さんは", "topic"), j(" 親切で、", "predicate"), j(" 元気です。", "predicate")],
        translation: [j("Yamada", "topic"), j(" baik hati", "predicate"), j(" dan", "relation"), j(" bersemangat.", "predicate")],
      },
    ],
  },

  // Bab 16 — N1 は N2 が A です
  "16:3": {
    intro: "Pola N1 は N2 が A です dipakai untuk menyebut sifat bagian dari N1.",
    steps: [
      {
        label: "Langkah 1 · Tentang Karina",
        reuse: ["Bab 1", "Bab 8"],
        japanese: [j("カリナさんは", "topic"), j(" 背が", "subject"), j(" 高いです。", "predicate")],
        translation: [j("Karina", "topic"), j(" berbadan tinggi.", "predicate")],
      },
      {
        label: "Langkah 2 · Tentang Miller",
        japanese: [j("ミラーさんは", "topic"), j(" 髪が", "subject"), j(" 黒いです。", "predicate")],
        translation: [j("Rambut", "topic"), j(" Miller", "modifier"), j(" berwarna hitam.", "predicate")],
      },
      {
        label: "Langkah 3 · Tentang Tokyo",
        japanese: [j("東京は", "topic"), j(" 人が", "subject"), j(" 多いです。", "predicate")],
        translation: [j("Penduduk", "topic"), j(" Tokyo", "modifier"), j(" banyak.", "predicate")],
      },
      {
        label: "Langkah 4 · Tentang diri sendiri",
        reuse: ["Bab 1"],
        japanese: [j("私は", "topic"), j(" 目が", "subject"), j(" 悪いです。", "predicate")],
        translation: [j("Penglihatan", "topic"), j(" saya", "modifier"), j(" buruk.", "predicate")],
      },
    ],
  },

  // Bab 16 — Vて、～ (alasan/pemicu reaksi)
  "16:4": {
    intro: "Bentuk て juga bisa menunjukkan sebab atau pemicu perasaan/kejadian berikutnya.",
    steps: [
      {
        label: "Langkah 1 · Reaksi setelah kejadian",
        reuse: ["Bab 14"],
        japanese: [j("ニュースを", "object"), j(" 聞いて、", "reason"), j(" びっくりしました。", "predicate")],
        translation: [j("Saya", "complement"), j(" terkejut", "predicate"), j(" setelah", "relation"), j(" mendengar", "action"), j(" berita itu.", "object")],
      },
      {
        label: "Langkah 2 · Sebab sakit",
        japanese: [j("風邪を", "object"), j(" ひいて、", "reason"), j(" 学校を", "object"), j(" 休みました。", "action")],
        translation: [j("Saya", "complement"), j(" tidak masuk sekolah", "action"), j(" karena", "reason"), j(" terkena flu.", "reason")],
      },
      {
        label: "Langkah 3 · Sebab perasaan senang",
        reuse: ["Bab 13"],
        japanese: [j("友達に", "object"), j(" 会えて、", "reason"), j(" うれしかったです。", "predicate")],
        translation: [j("Saya", "complement"), j(" senang", "predicate"), j(" bisa bertemu", "reason"), j(" teman.", "object")],
      },
      {
        label: "Langkah 4 · Tambah とても",
        reuse: ["Bab 8"],
        japanese: [j("友達に", "object"), j(" 会えて、", "reason"), j(" とても", "quantity"), j(" うれしかったです。", "predicate")],
        translation: [j("Saya", "complement"), j(" sangat", "quantity"), j(" senang", "predicate"), j(" bisa bertemu", "reason"), j(" teman.", "object")],
      },
    ],
  },

  // Bab 17 — Vないでください
  "17:0": {
    intro: "Ubah kata kerja ke bentuk ない lalu tambahkan でください untuk melarang dengan sopan.",
    steps: [
      {
        label: "Langkah 1 · Larangan sopan dasar",
        reuse: ["Bab 14"],
        japanese: [j("たばこを", "object"), j(" 吸わないでください。", "action")],
        translation: [j("Tolong", "polite"), j(" jangan", "qmark"), j(" merokok.", "action")],
      },
      {
        label: "Langkah 2 · Tambah tempat",
        reuse: ["Bab 5"],
        japanese: [j("ここで", "location"), j(" たばこを", "object"), j(" 吸わないでください。", "action")],
        translation: [j("Tolong", "polite"), j(" jangan", "qmark"), j(" merokok", "action"), j(" di sini.", "location")],
      },
      {
        label: "Langkah 3 · Jangan lupa sesuatu",
        reuse: ["Bab 4"],
        japanese: [j("パスポートを", "object"), j(" 忘れないでください。", "action")],
        translation: [j("Tolong", "polite"), j(" jangan", "qmark"), j(" lupa", "action"), j(" paspor.", "object")],
      },
      {
        label: "Langkah 4 · Larangan di kelas",
        reuse: ["Bab 5"],
        japanese: [j("教室で", "location"), j(" 写真を", "object"), j(" 撮らないでください。", "action")],
        translation: [j("Tolong", "polite"), j(" jangan", "qmark"), j(" mengambil foto", "action"), j(" di kelas.", "location")],
      },
    ],
  },

  // Bab 17 — Vなければなりません
  "17:1": {
    intro: "Bentuk ない + なければなりません menyatakan kewajiban.",
    steps: [
      {
        label: "Langkah 1 · Kewajiban minum obat",
        reuse: ["Bab 17"],
        japanese: [j("薬を", "object"), j(" 飲まなければなりません。", "action")],
        translation: [j("Saya", "complement"), j(" harus", "action"), j(" minum", "action"), j(" obat.", "object")],
      },
      {
        label: "Langkah 2 · Tambah waktu",
        reuse: ["Bab 11"],
        japanese: [j("今日", "time"), j(" 薬を", "object"), j(" 飲まなければなりません。", "action")],
        translation: [j("Hari ini", "time"), j(" saya", "complement"), j(" harus", "action"), j(" minum", "action"), j(" obat.", "object")],
      },
      {
        label: "Langkah 3 · Batas waktu pengumpulan",
        reuse: ["Bab 17"],
        japanese: [j("明日までに", "time"), j(" レポートを", "object"), j(" 出さなければなりません。", "action")],
        translation: [j("Paling lambat besok,", "time"), j(" saya", "complement"), j(" harus", "action"), j(" mengumpulkan", "action"), j(" laporan.", "object")],
      },
      {
        label: "Langkah 4 · Kewajiban rutin",
        reuse: ["Bab 4", "Bab 5"],
        japanese: [j("毎日", "time"), j(" 日本語を", "object"), j(" 勉強しなければなりません。", "action")],
        translation: [j("Setiap hari", "time"), j(" saya", "complement"), j(" harus", "action"), j(" belajar", "action"), j(" bahasa Jepang.", "object")],
      },
    ],
  },

  // Bab 17 — Vなくてもいいです
  "17:2": {
    intro: "Bentuk ない + くてもいいです menyatakan tidak perlu melakukan sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Tidak perlu datang awal",
        reuse: ["Bab 17"],
        japanese: [j("明日は", "time"), j(" 早く", "time"), j(" 来なくてもいいです。", "action")],
        translation: [j("Besok", "time"), j(" tidak perlu", "action"), j(" datang", "action"), j(" lebih awal.", "time")],
      },
      {
        label: "Langkah 2 · Negatif dari kewajiban",
        reuse: ["Bab 17"],
        japanese: [j("全部", "quantity"), j(" 食べなくてもいいです。", "action")],
        translation: [j("Tidak perlu", "action"), j(" makan", "action"), j(" semuanya.", "quantity")],
      },
      {
        label: "Langkah 3 · Tidak perlu menulis nama",
        reuse: ["Bab 4"],
        japanese: [j("名前を", "object"), j(" 書かなくてもいいです。", "action")],
        translation: [j("Tidak perlu", "action"), j(" menulis", "action"), j(" nama.", "object")],
      },
      {
        label: "Langkah 4 · Bandingkan dengan kewajiban",
        reuse: ["Bab 17"],
        japanese: [j("明日", "time"), j(" 来なくてもいいです。", "action"), j("でも、", "relation"), j("今日は", "time"), j(" 来なければなりません。", "action")],
        translation: [j("Besok", "time"), j(" tidak perlu", "action"), j(" datang,", "action"), j(" tetapi", "relation"), j(" hari ini", "time"), j(" saya", "complement"), j(" harus", "action"), j(" datang.", "action")],
      },
    ],
  },

  // Bab 17 — N は (pengambilan/pertentangan)
  "17:3": {
    intro: "Partikel は setelah topik bisa menekankan perbandingan: kalau N, ...",
    steps: [
      {
        label: "Langkah 1 · Kalau hari Minggu",
        reuse: ["Bab 4"],
        japanese: [j("日曜日は", "topic"), j(" 働きません。", "action")],
        translation: [j("Kalau hari Minggu,", "topic"), j(" saya", "complement"), j(" tidak bekerja.", "action")],
      },
      {
        label: "Langkah 2 · Bandingkan dua minuman",
        japanese: [j("コーヒーは", "topic"), j(" 飲みません。", "action"), j("お茶は", "topic"), j(" 飲みます。", "action")],
        translation: [j("Kalau kopi,", "topic"), j(" saya", "complement"), j(" tidak minum.", "action"), j(" Kalau teh,", "topic"), j(" saya", "complement"), j(" minum.", "action")],
      },
      {
        label: "Langkah 3 · Untuk laporan",
        reuse: ["Bab 3", "Bab 4"],
        japanese: [j("レポートは", "topic"), j(" 明日", "time"), j(" 出します。", "action")],
        translation: [j("Untuk laporan,", "topic"), j(" saya", "complement"), j(" akan mengumpulkannya", "action"), j(" besok.", "time")],
      },
      {
        label: "Langkah 4 · Bandingkan hari libur",
        japanese: [j("日曜日は", "topic"), j(" 休みますが、", "relation"), j("土曜日は", "topic"), j(" 働きます。", "action")],
        translation: [j("Hari Minggu", "topic"), j(" saya", "complement"), j(" libur,", "action"), j(" tetapi", "relation"), j(" hari Sabtu", "topic"), j(" saya", "complement"), j(" bekerja.", "action")],
      },
    ],
  },

  // Bab 17 — までに
  "17:4": {
    intro: "までに menandai batas waktu paling lambat.",
    steps: [
      {
        label: "Langkah 1 · Batas waktu pengumpulan",
        reuse: ["Bab 14"],
        japanese: [j("金曜日までに", "time"), j(" レポートを", "object"), j(" 出してください。", "action")],
        translation: [j("Tolong", "polite"), j(" kumpulkan", "action"), j(" laporan", "object"), j(" paling lambat hari Jumat.", "time")],
      },
      {
        label: "Langkah 2 · Batas waktu datang",
        reuse: ["Bab 5", "Bab 14"],
        japanese: [j("八時までに", "time"), j(" 学校へ", "destination"), j(" 来てください。", "action")],
        translation: [j("Tolong", "polite"), j(" datang", "action"), j(" ke sekolah", "destination"), j(" paling lambat pukul delapan.", "time")],
      },
      {
        label: "Langkah 3 · Batas waktu kirim email",
        japanese: [j("明日の", "time"), j(" 朝までに、", "time"), j(" メールを", "object"), j(" 送ってください。", "action")],
        translation: [j("Tolong", "polite"), j(" kirim", "action"), j(" email", "object"), j(" paling lambat besok pagi.", "time")],
      },
      {
        label: "Langkah 4 · Gabungkan dengan kewajiban",
        reuse: ["Bab 17"],
        japanese: [j("明日までに", "time"), j(" レポートを", "object"), j(" 出さなければなりません。", "action")],
        translation: [j("Paling lambat besok,", "time"), j(" saya", "complement"), j(" harus", "action"), j(" mengumpulkan", "action"), j(" laporan.", "object")],
      },
    ],
  },

  // Bab 17 — Vないで (tanpa melakukan)
  "17:5": {
    intro: "Vないで + V menyatakan tindakan utama dilakukan tanpa melakukan V sebelumnya.",
    steps: [
      {
        label: "Langkah 1 · Pergi tanpa sarapan",
        reuse: ["Bab 17"],
        japanese: [j("朝ご飯を", "object"), j(" 食べないで、", "relation"), j(" 学校へ", "destination"), j(" 行きました。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke sekolah", "destination"), j(" tanpa", "relation"), j(" sarapan.", "action")],
      },
      {
        label: "Langkah 2 · Tanpa kamus",
        reuse: ["Bab 4"],
        japanese: [j("辞書を", "object"), j(" 使わないで、", "relation"), j(" 日本語の", "modifier"), j(" 新聞を", "object"), j(" 読みました。", "action")],
        translation: [j("Saya", "complement"), j(" membaca", "action"), j(" koran bahasa Jepang", "object"), j(" tanpa", "relation"), j(" menggunakan kamus.", "action")],
      },
      {
        label: "Langkah 3 · Tanpa mematikan lampu",
        japanese: [j("電気を", "object"), j(" 消さないで、", "relation"), j(" 部屋を", "object"), j(" 出ました。", "action")],
        translation: [j("Saya", "complement"), j(" keluar kamar", "action"), j(" tanpa", "relation"), j(" mematikan lampu.", "action")],
      },
      {
        label: "Langkah 4 · Bandingkan dengan Vて",
        reuse: ["Bab 16"],
        japanese: [j("朝ご飯を", "object"), j(" 食べて、", "action"), j(" 学校へ", "destination"), j(" 行きました。", "action")],
        translation: [j("Saya", "complement"), j(" sarapan,", "action"), j(" lalu", "relation"), j(" pergi", "action"), j(" ke sekolah.", "destination")],
      },
    ],
  },

  // Bab 18 — N ができます／Vことができます
  "18:0": {
    intro: "Pola できます dipakai untuk kemampuan; kata kerja perlu diubah ke bentuk kamus + こと.",
    steps: [
      {
        label: "Langkah 1 · Kemampuan dengan kata benda",
        reuse: ["Bab 9"],
        japanese: [j("日本語が", "subject"), j(" できます。", "predicate")],
        translation: [j("Saya", "complement"), j(" bisa", "predicate"), j(" bahasa Jepang.", "subject")],
      },
      {
        label: "Langkah 2 · Kemampuan memasak",
        japanese: [j("料理が", "subject"), j(" できます。", "predicate")],
        translation: [j("Saya", "complement"), j(" bisa", "predicate"), j(" memasak.", "subject")],
      },
      {
        label: "Langkah 3 · Kemampuan dengan kata kerja",
        hint: "Bentuk kamus + ことができます.",
        reuse: ["Bab 18"],
        japanese: [j("ひらがなを", "object"), j(" 読むことが", "subject"), j(" できます。", "predicate")],
        translation: [j("Saya", "complement"), j(" bisa", "predicate"), j(" membaca", "action"), j(" hiragana.", "object")],
      },
      {
        label: "Langkah 4 · Tanyakan kemampuan",
        reuse: ["Bab 3"],
        japanese: [j("何が", "question"), j(" できますか。", "qmark")],
        translation: [j("Kamu", "complement"), j(" bisa", "predicate"), j(" apa?", "question")],
      },
    ],
  },

  // Bab 18 — Vことができます (kemungkinan situasional)
  "18:1": {
    intro: "Bentuk kamus + ことができます juga menyatakan sesuatu yang bisa dilakukan di tempat/kondisi tertentu.",
    steps: [
      {
        label: "Langkah 1 · Bisa memfotokopi",
        reuse: ["Bab 18"],
        japanese: [j("ここで", "location"), j(" コピーを", "object"), j(" することが", "subject"), j(" できます。", "predicate")],
        translation: [j("Di sini", "location"), j(" kita", "complement"), j(" bisa", "predicate"), j(" memfotokopi.", "object")],
      },
      {
        label: "Langkah 2 · Bisa meminjam buku",
        reuse: ["Bab 5"],
        japanese: [j("この", "modifier"), j(" 図書館で", "location"), j(" 本を", "object"), j(" 借りることが", "subject"), j(" できます。", "predicate")],
        translation: [j("Di perpustakaan", "location"), j(" ini", "modifier"), j(" kita", "complement"), j(" bisa", "predicate"), j(" meminjam", "action"), j(" buku.", "object")],
      },
      {
        label: "Langkah 3 · Bentuk negatif",
        japanese: [j("この", "modifier"), j(" 部屋で", "location"), j(" 食べることは", "subject"), j(" できません。", "predicate")],
        translation: [j("Di ruangan", "location"), j(" ini", "modifier"), j(" kita", "complement"), j(" tidak bisa", "predicate"), j(" makan.", "action")],
      },
      {
        label: "Langkah 4 · Tanyakan di tempat ini",
        reuse: ["Bab 3"],
        japanese: [j("ここで", "location"), j(" 写真を", "object"), j(" 撮ることが", "subject"), j(" できますか。", "qmark")],
        translation: [j("Di sini", "location"), j(" apakah", "qmark"), j(" bisa", "predicate"), j(" mengambil foto?", "object")],
      },
    ],
  },

  // Bab 18 — 趣味は N／Vことです
  "18:2": {
    intro: "Sebutkan hobi dengan kata benda, atau dengan bentuk kamus + ことです.",
    steps: [
      {
        label: "Langkah 1 · Hobi berupa kata benda",
        reuse: ["Bab 1"],
        japanese: [j("趣味は", "topic"), j(" 写真です。", "predicate")],
        translation: [j("Hobi", "topic"), j(" saya", "complement"), j(" adalah", "polite"), j(" fotografi.", "predicate")],
      },
      {
        label: "Langkah 2 · Hobi berupa kegiatan",
        reuse: ["Bab 18"],
        japanese: [j("私の", "modifier"), j(" 趣味は", "topic"), j(" 写真を", "object"), j(" 撮ることです。", "predicate")],
        translation: [j("Hobi", "topic"), j(" saya", "modifier"), j(" adalah", "polite"), j(" memotret.", "predicate")],
      },
      {
        label: "Langkah 3 · Hobi mendengarkan musik",
        japanese: [j("趣味は", "topic"), j(" 音楽を", "object"), j(" 聞くことです。", "predicate")],
        translation: [j("Hobi", "topic"), j(" saya", "complement"), j(" adalah", "polite"), j(" mendengarkan", "action"), j(" musik.", "object")],
      },
      {
        label: "Langkah 4 · Tanyakan hobi",
        reuse: ["Bab 3"],
        japanese: [j("趣味は", "topic"), j(" 何ですか。", "qmark")],
        translation: [j("Apa", "question"), j(" hobimu?", "topic")],
      },
    ],
  },

  // Bab 18 — V bentuk kamus + 前に
  "18:3": {
    intro: "Sebelum melakukan V, gunakan bentuk kamus + 前に; untuk kata benda pakai N の 前に.",
    steps: [
      {
        label: "Langkah 1 · Sebelum tidur",
        reuse: ["Bab 18"],
        japanese: [j("寝る", "time"), j(" 前に、", "relation"), j(" 歯を", "object"), j(" 磨きます。", "action")],
        translation: [j("Sebelum", "relation"), j(" tidur,", "time"), j(" saya", "complement"), j(" menyikat", "action"), j(" gigi.", "object")],
      },
      {
        label: "Langkah 2 · Sebelum makan (kata benda)",
        japanese: [j("食事の", "time"), j(" 前に、", "relation"), j(" 手を", "object"), j(" 洗います。", "action")],
        translation: [j("Sebelum", "relation"), j(" makan,", "time"), j(" saya", "complement"), j(" mencuci", "action"), j(" tangan.", "object")],
      },
      {
        label: "Langkah 3 · Sebelum rapat",
        japanese: [j("会議の", "time"), j(" 前に、", "relation"), j(" 資料を", "object"), j(" 読みます。", "action")],
        translation: [j("Sebelum", "relation"), j(" rapat,", "time"), j(" saya", "complement"), j(" membaca", "action"), j(" materi rapat.", "object")],
      },
      {
        label: "Langkah 4 · Gabungkan dua kegiatan",
        reuse: ["Bab 16"],
        japanese: [j("寝る", "time"), j(" 前に、", "relation"), j(" 歯を", "object"), j(" 磨いて、", "action"), j(" 本を", "object"), j(" 読みます。", "action")],
        translation: [j("Sebelum", "relation"), j(" tidur,", "time"), j(" saya", "complement"), j(" menyikat", "action"), j(" gigi", "object"), j(" lalu", "relation"), j(" membaca", "action"), j(" buku.", "object")],
      },
    ],
  },

  // Bab 19 — Vた形
  "19:0": {
    intro: "Bentuk た adalah bentuk lampau biasa; perubahan bunyinya sejalan dengan bentuk て.",
    steps: [
      {
        label: "Langkah 1 · Kelompok I (う → った)",
        reuse: ["Bab 14"],
        japanese: [j("買います", "action"), j(" → ", "relation"), j("買った", "action")],
        translation: [j("membeli", "action"), j(" → ", "relation"), j("membeli (lampau biasa)", "action")],
      },
      {
        label: "Langkah 2 · Kelompok I (つ → った)",
        japanese: [j("待ちます", "action"), j(" → ", "relation"), j("待った", "action")],
        translation: [j("menunggu", "action"), j(" → ", "relation"), j("menunggu (lampau biasa)", "action")],
      },
      {
        label: "Langkah 3 · Kelompok I (る → った)",
        japanese: [j("帰ります", "action"), j(" → ", "relation"), j("帰った", "action")],
        translation: [j("pulang", "action"), j(" → ", "relation"), j("pulang (lampau biasa)", "action")],
      },
      {
        label: "Langkah 4 · Pakai dalam kalimat",
        reuse: ["Bab 4"],
        japanese: [j("昨日、", "time"), j("パンを", "object"), j(" 買った。", "action")],
        translation: [j("Kemarin", "time"), j(" saya", "complement"), j(" membeli", "action"), j(" roti.", "object")],
      },
    ],
    note: "Kelompok II: 食べます → 食べた. Kelompok III: します → した, 来ます → 来た.",
  },

  // Bab 19 — Vたことがあります
  "19:1": {
    intro: "Bentuk た + ことがあります menyatakan pernah melakukan sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Pernah mendaki Fuji",
        reuse: ["Bab 19"],
        japanese: [j("富士山に", "destination"), j(" 登ったことが", "subject"), j(" あります。", "action")],
        translation: [j("Saya", "complement"), j(" pernah", "time"), j(" mendaki", "action"), j(" Gunung Fuji.", "destination")],
      },
      {
        label: "Langkah 2 · Pernah ke Jepang",
        japanese: [j("日本へ", "destination"), j(" 行ったことが", "subject"), j(" あります。", "action")],
        translation: [j("Saya", "complement"), j(" pernah", "time"), j(" pergi", "action"), j(" ke Jepang.", "destination")],
      },
      {
        label: "Langkah 3 · Belum pernah",
        japanese: [j("わたしは", "topic"), j(" 馬に", "object"), j(" 乗ったことが", "subject"), j(" ありません。", "action")],
        translation: [j("Saya", "topic"), j(" belum pernah", "time"), j(" menunggang", "action"), j(" kuda.", "object")],
      },
      {
        label: "Langkah 4 · Tanyakan pengalaman",
        reuse: ["Bab 3"],
        japanese: [j("日本へ", "destination"), j(" 行ったことが", "subject"), j(" ありますか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" kamu", "complement"), j(" pernah", "time"), j(" pergi", "action"), j(" ke Jepang?", "destination")],
      },
    ],
  },

  // Bab 19 — Vたり、Vたりします
  "19:2": {
    intro: "Bentuk た + り dipakai untuk menyebut beberapa kegiatan contoh.",
    steps: [
      {
        label: "Langkah 1 · Dua kegiatan saat libur",
        reuse: ["Bab 19"],
        japanese: [j("休みの", "time"), j(" 日は", "time"), j(" 映画を", "object"), j(" 見たり、", "action"), j(" 本を", "object"), j(" 読んだりします。", "action")],
        translation: [j("Saat libur,", "time"), j(" saya", "complement"), j(" melakukan hal-hal seperti", "action"), j(" menonton", "action"), j(" film", "object"), j(" dan", "relation"), j(" membaca", "action"), j(" buku.", "object")],
      },
      {
        label: "Langkah 2 · Bersih-bersih dan mencuci",
        japanese: [j("日曜日は", "time"), j(" 掃除を", "object"), j(" したり、", "action"), j(" 洗濯を", "object"), j(" したりします。", "action")],
        translation: [j("Pada hari Minggu,", "time"), j(" saya", "complement"), j(" melakukan hal-hal seperti", "action"), j(" bersih-bersih", "object"), j(" dan", "relation"), j(" mencuci.", "object")],
      },
      {
        label: "Langkah 3 · Kegiatan kemarin",
        reuse: ["Bab 12"],
        japanese: [j("昨日は", "time"), j(" 買い物を", "object"), j(" したり、", "action"), j(" 友達に", "object"), j(" 会ったりしました。", "action")],
        translation: [j("Kemarin", "time"), j(" saya", "complement"), j(" melakukan hal-hal seperti", "action"), j(" berbelanja", "object"), j(" dan", "relation"), j(" bertemu", "action"), j(" teman.", "object")],
      },
      {
        label: "Langkah 4 · Tambah waktu rutin",
        reuse: ["Bab 11"],
        japanese: [j("週末は", "time"), j(" 映画を", "object"), j(" 見たり、", "action"), j(" 本を", "object"), j(" 読んだりします。", "action")],
        translation: [j("Akhir pekan,", "time"), j(" saya", "complement"), j(" melakukan hal-hal seperti", "action"), j(" menonton", "action"), j(" film", "object"), j(" dan", "relation"), j(" membaca", "action"), j(" buku.", "object")],
      },
    ],
  },

  // Bab 19 — KS-い くなります／KS-な・N になります
  "19:3": {
    intro: "Ubah kata sifat/kata benda dengan なります untuk menyatakan perubahan.",
    steps: [
      {
        label: "Langkah 1 · Menjadi dingin (KS-い)",
        reuse: ["Bab 8"],
        japanese: [j("寒く", "predicate"), j(" なりました。", "action")],
        translation: [j("Cuaca", "complement"), j(" menjadi", "action"), j(" dingin.", "predicate")],
      },
      {
        label: "Langkah 2 · Menjadi mahir (KS-な)",
        japanese: [j("日本語が", "subject"), j(" 上手に", "predicate"), j(" なりました。", "action")],
        translation: [j("Kemampuan bahasa Jepang", "subject"), j(" saya", "complement"), j(" menjadi", "action"), j(" lebih baik.", "predicate")],
      },
      {
        label: "Langkah 3 · Menjadi dokter (N)",
        reuse: ["Bab 1"],
        japanese: [j("息子は", "topic"), j(" 医者に", "predicate"), j(" なりました。", "action")],
        translation: [j("Anak laki-laki", "topic"), j(" saya", "complement"), j(" menjadi", "action"), j(" dokter.", "predicate")],
      },
      {
        label: "Langkah 4 · Tambah waktu",
        reuse: ["Bab 5"],
        japanese: [j("去年、", "time"), j("日本語が", "subject"), j(" 上手に", "predicate"), j(" なりました。", "action")],
        translation: [j("Tahun lalu,", "time"), j(" kemampuan bahasa Jepang", "subject"), j(" saya", "complement"), j(" menjadi", "action"), j(" lebih baik.", "predicate")],
      },
    ],
  },

  // Bab 20 — Kata kerja 普通形
  "20:0": {
    intro: "Bentuk biasa (普通形) dipakai dalam percakapan akrab; ubah dari bentuk ます.",
    steps: [
      {
        label: "Langkah 1 · Nonlampau positif",
        reuse: ["Bab 4"],
        japanese: [j("毎日", "time"), j(" 学校へ", "destination"), j(" 行く。", "action")],
        translation: [j("Setiap hari", "time"), j(" saya", "complement"), j(" pergi", "action"), j(" ke sekolah.", "destination")],
      },
      {
        label: "Langkah 2 · Nonlampau negatif",
        reuse: ["Bab 4"],
        japanese: [j("日曜日は", "time"), j(" 働かない。", "action")],
        translation: [j("Hari Minggu", "time"), j(" saya", "complement"), j(" tidak bekerja.", "action")],
      },
      {
        label: "Langkah 3 · Lampau positif",
        reuse: ["Bab 19"],
        japanese: [j("昨日", "time"), j(" 映画を", "object"), j(" 見た。", "action")],
        translation: [j("Kemarin", "time"), j(" saya", "complement"), j(" menonton", "action"), j(" film.", "object")],
      },
      {
        label: "Langkah 4 · Bandingkan dengan bentuk sopan",
        reuse: ["Bab 1"],
        japanese: [j("毎日", "time"), j(" 学校へ", "destination"), j(" 行きます。", "action")],
        translation: [j("Setiap hari", "time"), j(" saya", "complement"), j(" pergi", "action"), j(" ke sekolah.", "destination")],
      },
    ],
    note: "Bentuk ます lebih sopan; bentuk biasa dipakai kepada teman/keluarga atau di dalam kutipan.",
  },

  // Bab 20 — KS-い 普通形
  "20:1": {
    intro: "Kata sifat い memiliki bentuk biasa sendiri untuk positif, negatif, dan lampau.",
    steps: [
      {
        label: "Langkah 1 · Positif",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 本は", "topic"), j(" 高い。", "predicate")],
        translation: [j("Buku", "topic"), j(" ini", "modifier"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 2 · Negatif",
        japanese: [j("この", "modifier"), j(" 本は", "topic"), j(" 高くない。", "predicate")],
        translation: [j("Buku", "topic"), j(" ini", "modifier"), j(" tidak mahal.", "predicate")],
      },
      {
        label: "Langkah 3 · Lampau positif",
        reuse: ["Bab 12"],
        japanese: [j("この", "modifier"), j(" 本は", "topic"), j(" 高かった。", "predicate")],
        translation: [j("Buku", "topic"), j(" ini", "modifier"), j(" dahulu mahal.", "predicate")],
      },
      {
        label: "Langkah 4 · Lampau negatif",
        japanese: [j("この", "modifier"), j(" 本は", "topic"), j(" 高くなかった。", "predicate")],
        translation: [j("Buku", "topic"), j(" ini", "modifier"), j(" dahulu tidak mahal.", "predicate")],
      },
    ],
  },

  // Bab 20 — KS-な 普通形
  "20:2": {
    intro: "Kata sifat な memakai だ／じゃない／だった dalam bentuk biasa.",
    steps: [
      {
        label: "Langkah 1 · Positif",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 町は", "topic"), j(" 静かだ。", "predicate")],
        translation: [j("Kota", "topic"), j(" ini", "modifier"), j(" tenang.", "predicate")],
      },
      {
        label: "Langkah 2 · Negatif",
        japanese: [j("この", "modifier"), j(" 町は", "topic"), j(" 静かじゃない。", "predicate")],
        translation: [j("Kota", "topic"), j(" ini", "modifier"), j(" tidak tenang.", "predicate")],
      },
      {
        label: "Langkah 3 · Lampau positif",
        reuse: ["Bab 12"],
        japanese: [j("昨日の", "time"), j(" 試験は", "topic"), j(" 簡単だった。", "predicate")],
        translation: [j("Ujian", "topic"), j(" kemarin", "time"), j(" mudah.", "predicate")],
      },
      {
        label: "Langkah 4 · Lampau negatif",
        japanese: [j("昨日の", "time"), j(" 試験は", "topic"), j(" 簡単じゃなかった。", "predicate")],
        translation: [j("Ujian", "topic"), j(" kemarin", "time"), j(" tidak mudah.", "predicate")],
      },
    ],
  },

  // Bab 20 — Kata benda 普通形
  "20:3": {
    intro: "Kata benda dalam bentuk biasa memakai だ, じゃない, dan だった.",
    steps: [
      {
        label: "Langkah 1 · Positif",
        reuse: ["Bab 1"],
        japanese: [j("わたしは", "topic"), j(" 学生だ。", "predicate")],
        translation: [j("Saya", "topic"), j(" pelajar.", "predicate")],
      },
      {
        label: "Langkah 2 · Negatif",
        japanese: [j("わたしは", "topic"), j(" 先生じゃない。", "predicate")],
        translation: [j("Saya", "topic"), j(" bukan", "qmark"), j(" guru.", "predicate")],
      },
      {
        label: "Langkah 3 · Lampau",
        reuse: ["Bab 12"],
        japanese: [j("昨日は", "time"), j(" 休みだった。", "predicate")],
        translation: [j("Kemarin", "time"), j(" adalah", "polite"), j(" hari libur.", "predicate")],
      },
      {
        label: "Langkah 4 · Tanya dengan bentuk biasa",
        reuse: ["Bab 3"],
        japanese: [j("明日は", "time"), j(" 休み？", "qmark")],
        translation: [j("Besok", "time"), j(" libur?", "predicate")],
      },
    ],
  },

  // Bab 20 — 普通体 dalam percakapan
  "20:4": {
    intro: "Dalam percakapan akrab, pertanyaan dan jawaban memakai bentuk biasa.",
    steps: [
      {
        label: "Langkah 1 · Tanya kegiatan akhir pekan",
        reuse: ["Bab 20"],
        japanese: [j("週末、", "time"), j("何を", "question"), j(" する？", "qmark")],
        translation: [j("Akhir pekan,", "time"), j(" kamu", "complement"), j(" mau melakukan", "action"), j(" apa?", "question")],
      },
      {
        label: "Langkah 2 · Jawab dengan bentuk biasa",
        reuse: ["Bab 4"],
        japanese: [j("友達と", "object"), j(" 映画を", "object"), j(" 見る。", "action")],
        translation: [j("Menonton", "action"), j(" film", "object"), j(" bersama teman.", "object")],
      },
      {
        label: "Langkah 3 · Pertanyaan negatif",
        japanese: [j("明日、", "time"), j("学校へ", "destination"), j(" 行く？", "qmark")],
        translation: [j("Besok", "time"), j(" kamu", "complement"), j(" pergi", "action"), j(" ke sekolah?", "destination")],
      },
      {
        label: "Langkah 4 · Jawaban singkat",
        japanese: [j("ううん、", "relation"), j("行かない。", "action")],
        translation: [j("Tidak,", "relation"), j(" aku", "complement"), j(" tidak pergi.", "action")],
      },
    ],
  },

  // ===== Bab 21–30 =====

  // Bab 21 — 普通形と 思います (dugaan)
  "21:0": {
    intro: "Ubah kalimat ke bentuk biasa, lalu tambahkan と思います untuk menyatakan dugaan.",
    steps: [
      {
        label: "Langkah 1 · Dugaan tentang cuaca",
        reuse: ["Bab 20"],
        japanese: [j("明日は", "time"), j(" 雨が", "subject"), j(" 降ると", "action"), j(" 思います。", "predicate")],
        translation: [j("Saya", "complement"), j(" pikir", "predicate"), j(" besok", "time"), j(" akan turun", "action"), j(" hujan.", "subject")],
      },
      {
        label: "Langkah 2 · Dugaan tentang orang",
        reuse: ["Bab 20", "Bab 1"],
        japanese: [j("田中さんは", "subject"), j(" 来ないと", "action"), j(" 思います。", "predicate")],
        translation: [j("Saya", "complement"), j(" rasa", "predicate"), j(" Tanaka", "subject"), j(" tidak akan datang.", "action")],
      },
      {
        label: "Langkah 3 · Dugaan dengan kata sifat",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 料理は", "subject"), j(" おいしいと", "predicate"), j(" 思います。", "predicate")],
        translation: [j("Saya", "complement"), j(" pikir", "predicate"), j(" masakan", "subject"), j(" ini", "modifier"), j(" enak.", "predicate")],
      },
      {
        label: "Langkah 4 · Dugaan negatif",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 問題は", "subject"), j(" 難しくないと", "predicate"), j(" 思います。", "predicate")],
        translation: [j("Saya", "complement"), j(" rasa", "predicate"), j(" soal", "subject"), j(" ini", "modifier"), j(" tidak sulit.", "predicate")],
      },
    ],
  },

  // Bab 21 — 普通形と 思います (pendapat)
  "21:1": {
    intro: "Pola yang sama dipakai untuk bertanya dan menyampaikan pendapat.",
    steps: [
      {
        label: "Langkah 1 · Tanyakan pendapat",
        reuse: ["Bab 21"],
        japanese: [j("日本の", "modifier"), j(" 生活について", "relation"), j(" どう", "question"), j(" 思いますか。", "qmark")],
        translation: [j("Bagaimana", "question"), j(" pendapat", "predicate"), j(" Anda", "complement"), j(" tentang", "relation"), j(" kehidupan", "relation"), j(" di Jepang?", "modifier")],
      },
      {
        label: "Langkah 2 · Jawab dengan KS-な",
        reuse: ["Bab 8"],
        japanese: [j("便利だと", "predicate"), j(" 思います。", "predicate")],
        translation: [j("Saya", "complement"), j(" pikir", "predicate"), j(" itu", "complement"), j(" praktis.", "predicate")],
      },
      {
        label: "Langkah 3 · Berpendapat tentang film",
        japanese: [j("この", "modifier"), j(" 映画は", "subject"), j(" おもしろいと", "predicate"), j(" 思います。", "predicate")],
        translation: [j("Saya", "complement"), j(" berpendapat", "predicate"), j(" film", "subject"), j(" ini", "modifier"), j(" menarik.", "predicate")],
      },
      {
        label: "Langkah 4 · Menyetujui",
        japanese: [j("わたしも", "topic"), j(" そう", "predicate"), j(" 思います。", "predicate")],
        translation: [j("Saya", "topic"), j(" juga", "relation"), j(" berpikir", "predicate"), j(" begitu.", "predicate")],
      },
    ],
  },

  // Bab 21 — 「文」／普通形と 言います
  "21:2": {
    intro: "Kutip langsung dengan 「 」 atau kutip tidak langsung dengan bentuk biasa + と言います.",
    steps: [
      {
        label: "Langkah 1 · Kutipan langsung",
        reuse: ["Bab 20"],
        japanese: [j("田中さんは", "topic"), j("「明日 休みます」", "relation"), j("と", "relation"), j(" 言いました。", "action")],
        translation: [j("Tanaka", "topic"), j(" berkata,", "action"), j(" “Besok saya libur.”", "relation")],
      },
      {
        label: "Langkah 2 · Kutipan tidak langsung",
        japanese: [j("田中さんは", "topic"), j(" 明日", "time"), j(" 休むと", "action"), j(" 言いました。", "action")],
        translation: [j("Tanaka", "topic"), j(" berkata", "action"), j(" bahwa", "relation"), j(" besok", "time"), j(" dia", "complement"), j(" libur.", "action")],
      },
      {
        label: "Langkah 3 · Kutipan perintah",
        reuse: ["Bab 14"],
        japanese: [j("先生は", "topic"), j("「宿題を してください」", "relation"), j("と", "relation"), j(" 言いました。", "action")],
        translation: [j("Guru", "topic"), j(" berkata,", "action"), j(" “Tolong kerjakan PR.”", "relation")],
      },
      {
        label: "Langkah 4 · Kutipan negatif",
        japanese: [j("田中さんは", "topic"), j(" 明日", "time"), j(" 来ないと", "action"), j(" 言いました。", "action")],
        translation: [j("Tanaka", "topic"), j(" berkata", "action"), j(" bahwa", "relation"), j(" besok", "time"), j(" dia", "complement"), j(" tidak datang.", "action")],
      },
    ],
  },

  // Bab 21 — 普通形で しょう？
  "21:3": {
    intro: "Bentuk biasa + でしょう？ dipakai untuk meminta persetujuan dalam percakapan.",
    steps: [
      {
        label: "Langkah 1 · Tentang hari libur",
        reuse: ["Bab 20"],
        japanese: [j("明日は", "time"), j(" 休みでしょう？", "qmark")],
        translation: [j("Besok", "time"), j(" libur,", "predicate"), j(" kan?", "qmark")],
      },
      {
        label: "Langkah 2 · Tentang masakan",
        reuse: ["Bab 20"],
        japanese: [j("この", "modifier"), j(" 料理は", "topic"), j(" おいしいでしょう？", "qmark")],
        translation: [j("Masakan", "topic"), j(" ini", "modifier"), j(" enak,", "predicate"), j(" kan?", "qmark")],
      },
      {
        label: "Langkah 3 · Tentang suasana",
        japanese: [j("この", "modifier"), j(" 町は", "topic"), j(" 静かでしょう？", "qmark")],
        translation: [j("Kota", "topic"), j(" ini", "modifier"), j(" tenang,", "predicate"), j(" kan?", "qmark")],
      },
      {
        label: "Langkah 4 · Tentang orang",
        japanese: [j("田中さんは", "topic"), j(" 来るでしょう？", "qmark")],
        translation: [j("Tanaka", "topic"), j(" akan datang,", "action"), j(" kan?", "qmark")],
      },
    ],
  },

  // Bab 21 — Nについて
  "21:4": {
    intro: "について menempel pada kata benda untuk menyatakan topik pembicaraan/penelitian.",
    steps: [
      {
        label: "Langkah 1 · Meneliti sesuatu",
        reuse: ["Bab 21"],
        japanese: [j("日本の", "modifier"), j(" 文化について", "relation"), j(" 調べます。", "action")],
        translation: [j("Saya", "complement"), j(" meneliti", "action"), j(" tentang", "relation"), j(" budaya", "object"), j(" Jepang.", "modifier")],
      },
      {
        label: "Langkah 2 · Membicarakan masalah",
        reuse: ["Bab 6"],
        japanese: [j("その", "modifier"), j(" 問題について", "relation"), j(" 話しましょう。", "action")],
        translation: [j("Mari", "relation"), j(" kita", "complement"), j(" bicara", "action"), j(" mengenai", "relation"), j(" masalah itu.", "object")],
      },
      {
        label: "Langkah 3 · Menanyakan pendapat",
        reuse: ["Bab 21"],
        japanese: [j("将来について", "relation"), j(" どう", "question"), j(" 思いますか。", "qmark")],
        translation: [j("Bagaimana", "question"), j(" pendapatmu", "predicate"), j(" tentang", "relation"), j(" masa depan?", "object")],
      },
      {
        label: "Langkah 4 · Popularitas produk",
        japanese: [j("この", "modifier"), j(" 商品は", "topic"), j("使いやすいという 点で", "relation"), j(" 人気が", "subject"), j(" あります。", "action")],
        translation: [j("Produk", "topic"), j(" ini", "modifier"), j(" populer", "predicate"), j(" dari segi", "relation"), j(" kemudahan penggunaannya.", "reason")],
      },
    ],
  },

  // Bab 21 — N1 は N2 が Adj／V
  "21:5": {
    intro: "Bahas bagian tertentu dari topik dengan menaruh N2 + が sebelum sifat/kata kerja.",
    steps: [
      {
        label: "Langkah 1 · Tentang gajah",
        reuse: ["Bab 16"],
        japanese: [j("ぞうは", "topic"), j(" 鼻が", "subject"), j(" 長いです。", "predicate")],
        translation: [j("Gajah", "topic"), j(" memiliki", "predicate"), j(" belalai", "subject"), j(" yang panjang.", "predicate")],
      },
      {
        label: "Langkah 2 · Tentang Tokyo",
        japanese: [j("東京は", "topic"), j(" 人が", "subject"), j(" 多いです。", "predicate")],
        translation: [j("Tokyo", "topic"), j(" memiliki", "predicate"), j(" banyak", "quantity"), j(" penduduk.", "subject")],
      },
      {
        label: "Langkah 3 · Tentang penglihatan",
        reuse: ["Bab 8"],
        japanese: [j("私は", "topic"), j(" 目が", "subject"), j(" 悪いです。", "predicate")],
        translation: [j("Penglihatan", "topic"), j(" saya", "complement"), j(" buruk.", "predicate")],
      },
      {
        label: "Langkah 4 · Tentang toko di kota",
        japanese: [j("この", "modifier"), j(" 町は", "topic"), j(" 店が", "subject"), j(" 多いです。", "predicate")],
        translation: [j("Kota", "topic"), j(" ini", "modifier"), j(" ada", "action"), j(" banyak", "quantity"), j(" toko.", "subject")],
      },
    ],
  },

  // Bab 22 — ～は［文＋N］です
  "22:0": {
    intro: "Klausa bentuk biasa bisa menerangkan kata benda: N yang ... / N tempat ...",
    steps: [
      {
        label: "Langkah 1 · Tempat tinggal",
        reuse: ["Bab 20", "Bab 15"],
        japanese: [j("わたしが", "subject"), j(" 住んでいる", "modifier"), j(" 町は", "topic"), j(" 静かです。", "predicate")],
        translation: [j("Kota", "topic"), j(" tempat", "modifier"), j(" saya", "subject"), j(" tinggal", "modifier"), j(" tenang.", "predicate")],
      },
      {
        label: "Langkah 2 · Tempat kerja ayah",
        reuse: ["Bab 15"],
        japanese: [j("父が", "subject"), j(" 働いている", "modifier"), j(" 会社は", "topic"), j(" 大きいです。", "predicate")],
        translation: [j("Perusahaan", "topic"), j(" tempat", "modifier"), j(" ayah", "subject"), j(" bekerja", "modifier"), j(" besar.", "predicate")],
      },
      {
        label: "Langkah 3 · Orang yang ditemui",
        reuse: ["Bab 19"],
        japanese: [j("わたしが", "subject"), j(" 昨日", "time"), j(" 会った", "modifier"), j(" 人は", "topic"), j(" 田中さんです。", "predicate")],
        translation: [j("Orang", "topic"), j(" yang", "modifier"), j(" saya", "subject"), j(" temui", "modifier"), j(" kemarin", "time"), j(" adalah", "polite"), j(" Tanaka.", "predicate")],
      },
      {
        label: "Langkah 4 · Masakan buatan ibu",
        reuse: ["Bab 19"],
        japanese: [j("母が", "subject"), j(" 作った", "modifier"), j(" 料理は", "topic"), j(" おいしいです。", "predicate")],
        translation: [j("Masakan", "topic"), j(" yang", "modifier"), j(" dibuat", "modifier"), j(" ibu", "subject"), j(" enak.", "predicate")],
      },
    ],
  },

  // Bab 22 — ［文＋N］は ～です
  "22:1": {
    intro: "Frasa [klausa + N] bisa menjadi topik kalimat.",
    steps: [
      {
        label: "Langkah 1 · Buku yang dibeli kemarin",
        reuse: ["Bab 19"],
        japanese: [j("昨日", "time"), j(" 買った", "modifier"), j(" 本は", "topic"), j(" 面白いです。", "predicate")],
        translation: [j("Buku", "topic"), j(" yang", "modifier"), j(" saya", "complement"), j(" beli", "modifier"), j(" kemarin", "time"), j(" menarik.", "predicate")],
      },
      {
        label: "Langkah 2 · Kota tempat tinggal",
        reuse: ["Bab 15"],
        japanese: [j("私が", "subject"), j(" 住んでいる", "modifier"), j(" 町は", "topic"), j(" 静かです。", "predicate")],
        translation: [j("Kota", "topic"), j(" tempat", "modifier"), j(" saya", "subject"), j(" tinggal", "modifier"), j(" tenang.", "predicate")],
      },
      {
        label: "Langkah 3 · Orang yang sedang berbicara",
        reuse: ["Bab 14"],
        japanese: [j("あそこで", "location"), j(" 話している", "modifier"), j(" 人は", "topic"), j(" 田中さんです。", "predicate")],
        translation: [j("Orang", "topic"), j(" yang", "modifier"), j(" sedang berbicara", "modifier"), j(" di sana", "location"), j(" adalah", "polite"), j(" Tanaka.", "predicate")],
      },
      {
        label: "Langkah 4 · Perusahaan tempat ayah bekerja",
        japanese: [j("父が", "subject"), j(" 働いている", "modifier"), j(" 会社は", "topic"), j(" 大きいです。", "predicate")],
        translation: [j("Perusahaan", "topic"), j(" tempat", "modifier"), j(" ayah", "subject"), j(" bekerja", "modifier"), j(" besar.", "predicate")],
      },
    ],
  },

  // Bab 22 — ［文＋N］を Vます
  "22:2": {
    intro: "Klausa penerang juga bisa diikuti partikel を untuk menjadi objek tindakan.",
    steps: [
      {
        label: "Langkah 1 · Kue buatan saya",
        reuse: ["Bab 19", "Bab 14"],
        japanese: [j("わたしが", "subject"), j(" 作った", "modifier"), j(" ケーキを", "object"), j(" 食べてください。", "action")],
        translation: [j("Tolong", "polite"), j(" makan", "action"), j(" kue", "object"), j(" yang", "modifier"), j(" saya", "subject"), j(" buat.", "modifier")],
      },
      {
        label: "Langkah 2 · Buku yang dibeli kemarin",
        reuse: ["Bab 19"],
        japanese: [j("昨日", "time"), j(" 買った", "modifier"), j(" 本を", "object"), j(" 読みました。", "action")],
        translation: [j("Saya", "complement"), j(" membaca", "action"), j(" buku", "object"), j(" yang", "modifier"), j(" saya", "complement"), j(" beli", "modifier"), j(" kemarin.", "time")],
      },
      {
        label: "Langkah 3 · Foto yang diambil di Jepang",
        reuse: ["Bab 19", "Bab 14"],
        japanese: [j("日本で", "location"), j(" 撮った", "modifier"), j(" 写真を", "object"), j(" 見せてください。", "action")],
        translation: [j("Tolong", "polite"), j(" perlihatkan", "action"), j(" foto", "object"), j(" yang", "modifier"), j(" diambil", "modifier"), j(" di Jepang.", "location")],
      },
      {
        label: "Langkah 4 · Kamus pinjaman teman",
        reuse: ["Bab 15"],
        japanese: [j("友達が", "subject"), j(" 貸してくれた", "modifier"), j(" 辞書を", "object"), j(" 使っています。", "action")],
        translation: [j("Saya", "complement"), j(" sedang menggunakan", "action"), j(" kamus", "object"), j(" yang", "modifier"), j(" dipinjamkan", "modifier"), j(" teman.", "subject")],
      },
    ],
  },

  // Bab 22 — ［文＋N］が Aです／Vます
  "22:3": {
    intro: "Frasa [klausa + N] juga bisa menjadi subjek dengan partikel が.",
    steps: [
      {
        label: "Langkah 1 · Suka kota tempat tinggal",
        reuse: ["Bab 9"],
        japanese: [j("わたしが", "subject"), j(" 住んでいる", "modifier"), j(" 町が", "subject"), j(" 好きです。", "predicate")],
        translation: [j("Saya", "complement"), j(" suka", "predicate"), j(" kota", "subject"), j(" tempat", "modifier"), j(" saya", "subject"), j(" tinggal.", "modifier")],
      },
      {
        label: "Langkah 2 · Masakan buatan Tanaka",
        reuse: ["Bab 19", "Bab 8"],
        japanese: [j("田中さんが", "subject"), j(" 作った", "modifier"), j(" 料理が", "subject"), j(" おいしいです。", "predicate")],
        translation: [j("Masakan", "subject"), j(" yang", "modifier"), j(" dibuat", "modifier"), j(" Tanaka", "subject"), j(" enak.", "predicate")],
      },
      {
        label: "Langkah 3 · Orang yang bernyanyi",
        reuse: ["Bab 14"],
        japanese: [j("あそこで", "location"), j(" 歌っている", "modifier"), j(" 人は", "topic"), j(" 田中さんです。", "predicate")],
        translation: [j("Orang", "topic"), j(" yang", "modifier"), j(" sedang bernyanyi", "modifier"), j(" di sana", "location"), j(" adalah", "polite"), j(" Tanaka.", "predicate")],
      },
      {
        label: "Langkah 4 · Banyak orang dekat stasiun",
        reuse: ["Bab 10"],
        japanese: [j("駅の", "modifier"), j(" 近くに", "location"), j(" 住んでいる", "modifier"), j(" 人が", "subject"), j(" 多いです。", "predicate")],
        translation: [j("Banyak", "quantity"), j(" orang", "subject"), j(" yang", "modifier"), j(" tinggal", "modifier"), j(" dekat stasiun.", "location")],
      },
    ],
  },

  // Bab 22 — Vる＋N が あります
  "22:4": {
    intro: "V bentuk kamus + N menyatakan N untuk melakukan V, misalnya waktu/kesempatan/janji.",
    steps: [
      {
        label: "Langkah 1 · Tidak punya waktu",
        reuse: ["Bab 4", "Bab 10"],
        japanese: [j("今日は", "time"), j(" 買い物を", "object"), j(" する", "modifier"), j(" 時間が", "subject"), j(" ありません。", "action")],
        translation: [j("Hari ini", "time"), j(" saya", "complement"), j(" tidak punya", "action"), j(" waktu", "subject"), j(" untuk", "relation"), j(" berbelanja.", "object")],
      },
      {
        label: "Langkah 2 · Punya janji",
        japanese: [j("明日は", "time"), j(" 友達に", "object"), j(" 会う", "modifier"), j(" 約束が", "subject"), j(" あります。", "action")],
        translation: [j("Besok", "time"), j(" saya", "complement"), j(" punya", "action"), j(" janji", "subject"), j(" untuk", "relation"), j(" bertemu", "action"), j(" teman.", "object")],
      },
      {
        label: "Langkah 3 · Ingin punya waktu",
        reuse: ["Bab 13"],
        japanese: [j("日本語を", "object"), j(" 勉強する", "modifier"), j(" 時間が", "subject"), j(" ほしいです。", "predicate")],
        translation: [j("Saya", "complement"), j(" ingin memiliki", "predicate"), j(" waktu", "subject"), j(" untuk", "relation"), j(" belajar", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 4 · Rencana ke rumah sakit",
        japanese: [j("来週は", "time"), j(" 病院へ", "destination"), j(" 行く", "modifier"), j(" 予定が", "subject"), j(" あります。", "action")],
        translation: [j("Minggu depan", "time"), j(" saya", "complement"), j(" punya", "action"), j(" rencana", "subject"), j(" pergi", "action"), j(" ke rumah sakit.", "destination")],
      },
    ],
  },

  // Bab 23 — Vる／Vない + とき
  "23:0": {
    intro: "とき setelah bentuk kamus/negatif menyatakan saat sebelum atau ketika tidak melakukan V.",
    steps: [
      {
        label: "Langkah 1 · Sebelum ke Jepang",
        reuse: ["Bab 13"],
        japanese: [j("日本へ", "destination"), j(" 行くとき、", "time"), j(" パスポートを", "object"), j(" 確認します。", "action")],
        translation: [j("Ketika", "time"), j(" akan pergi", "action"), j(" ke Jepang,", "destination"), j(" saya", "complement"), j(" memeriksa", "action"), j(" paspor.", "object")],
      },
      {
        label: "Langkah 2 · Sebelum tidur",
        japanese: [j("寝るとき、", "time"), j(" 電気を", "object"), j(" 消します。", "action")],
        translation: [j("Ketika", "time"), j(" akan tidur,", "action"), j(" saya", "complement"), j(" mematikan", "action"), j(" lampu.", "object")],
      },
      {
        label: "Langkah 3 · Ketika tidak mengemudi",
        reuse: ["Bab 5"],
        japanese: [j("車を", "object"), j(" 運転しないときは、", "time"), j(" バスで", "method"), j(" 行きます。", "action")],
        translation: [j("Ketika", "time"), j(" tidak mengemudikan", "action"), j(" mobil,", "object"), j(" saya", "complement"), j(" pergi", "action"), j(" naik bus.", "method")],
      },
      {
        label: "Langkah 4 · Ketika tidak digunakan",
        reuse: ["Bab 14"],
        japanese: [j("使わないときは、", "time"), j(" ドアを", "object"), j(" 閉めてください。", "action")],
        translation: [j("Ketika", "time"), j(" tidak digunakan,", "action"), j(" tolong", "polite"), j(" tutup", "action"), j(" pintunya.", "object")],
      },
    ],
  },

  // Bab 23 — Vる／Vた + とき
  "23:1": {
    intro: "Bentuk kamus menyatakan sebelum/akan V; bentuk た menyatakan setelah V terjadi.",
    steps: [
      {
        label: "Langkah 1 · Sebelum pulang",
        reuse: ["Bab 23"],
        japanese: [j("国へ", "destination"), j(" 帰るとき、", "time"), j(" 友達に", "object"), j(" 電話します。", "action")],
        translation: [j("Ketika", "time"), j(" akan pulang", "action"), j(" ke negara asal,", "destination"), j(" saya", "complement"), j(" menelepon", "action"), j(" teman.", "object")],
      },
      {
        label: "Langkah 2 · Setelah pulang",
        reuse: ["Bab 19"],
        japanese: [j("国へ", "destination"), j(" 帰ったとき、", "time"), j(" 家族に", "object"), j(" 会いました。", "action")],
        translation: [j("Ketika", "time"), j(" sudah pulang", "action"), j(" ke negara asal,", "destination"), j(" saya", "complement"), j(" bertemu", "action"), j(" keluarga.", "object")],
      },
      {
        label: "Langkah 3 · Saat datang ke Jepang",
        reuse: ["Bab 5"],
        japanese: [j("日本へ", "destination"), j(" 来るとき、", "time"), j(" 飛行機で", "method"), j(" 来ました。", "action")],
        translation: [j("Saat", "time"), j(" datang", "action"), j(" ke Jepang,", "destination"), j(" saya", "complement"), j(" datang", "action"), j(" dengan pesawat.", "method")],
      },
      {
        label: "Langkah 4 · Keadaaan saat tiba",
        reuse: ["Bab 14"],
        japanese: [j("日本へ", "destination"), j(" 来たとき、", "time"), j(" 雪が", "subject"), j(" 降っていました。", "action")],
        translation: [j("Ketika", "time"), j(" saya", "complement"), j(" tiba", "action"), j(" di Jepang,", "destination"), j(" sedang turun", "action"), j(" salju.", "subject")],
      },
    ],
  },

  // Bab 23 — Nのとき／KSなとき／KSいとき
  "23:2": {
    intro: "とき juga bisa mengikuti kata benda atau kata sifat.",
    steps: [
      {
        label: "Langkah 1 · Ketika kecil (N)",
        reuse: ["Bab 23"],
        japanese: [j("子供のとき、", "time"), j(" よく", "time"), j(" 川で", "location"), j(" 泳ぎました。", "action")],
        translation: [j("Ketika", "time"), j(" kecil,", "predicate"), j(" saya", "complement"), j(" sering", "time"), j(" berenang", "action"), j(" di sungai.", "location")],
      },
      {
        label: "Langkah 2 · Ketika senggang (KS-な)",
        reuse: ["Bab 8"],
        japanese: [j("暇なとき、", "time"), j(" 本を", "object"), j(" 読みます。", "action")],
        translation: [j("Ketika", "time"), j(" senggang,", "predicate"), j(" saya", "complement"), j(" membaca", "action"), j(" buku.", "object")],
      },
      {
        label: "Langkah 3 · Ketika masih muda (KS-い)",
        japanese: [j("若いとき、", "time"), j(" よく", "time"), j(" 旅行しました。", "action")],
        translation: [j("Ketika", "time"), j(" masih muda,", "predicate"), j(" saya", "complement"), j(" sering", "time"), j(" bepergian.", "action")],
      },
      {
        label: "Langkah 4 · Saat sakit (lampau)",
        reuse: ["Bab 12"],
        japanese: [j("病気だったとき、", "time"), j(" 母は", "subject"), j(" 毎日", "time"), j(" 来ました。", "action")],
        translation: [j("Saat", "time"), j(" saya", "complement"), j(" sakit,", "predicate"), j(" ibu", "subject"), j(" datang", "action"), j(" setiap hari.", "time")],
      },
    ],
  },

  // Bab 23 — Vると、～ (kondisi otomatis)
  "23:3": {
    intro: "V bentuk kamus + と menyatakan akibat yang otomatis terjadi atau kondisi umum.",
    steps: [
      {
        label: "Langkah 1 · Tombol dan pintu",
        reuse: ["Bab 23"],
        japanese: [j("この", "modifier"), j(" ボタンを", "object"), j(" 押すと、", "relation"), j(" ドアが", "subject"), j(" 開きます。", "action")],
        translation: [j("Jika", "relation"), j(" tombol", "object"), j(" ini", "modifier"), j(" ditekan,", "action"), j(" pintu", "subject"), j(" akan terbuka.", "action")],
      },
      {
        label: "Langkah 2 · Musim semi",
        reuse: ["Bab 8"],
        japanese: [j("春に", "time"), j(" なると、", "relation"), j(" 桜が", "subject"), j(" 咲きます。", "action")],
        translation: [j("Ketika", "relation"), j(" musim semi", "time"), j(" tiba,", "action"), j(" bunga sakura", "subject"), j(" bermekaran.", "action")],
      },
      {
        label: "Langkah 3 · Petunjuk arah",
        reuse: ["Bab 5", "Bab 10"],
        japanese: [j("この", "modifier"), j(" 道を", "object"), j(" まっすぐ", "method"), j(" 行くと、", "relation"), j(" 右に", "location"), j(" 銀行が", "subject"), j(" あります。", "action")],
        translation: [j("Jika", "relation"), j(" mengikuti jalan", "object"), j(" ini", "modifier"), j(" lurus,", "method"), j(" di sebelah kanan", "location"), j(" ada", "action"), j(" bank.", "subject")],
      },
      {
        label: "Langkah 4 · Suhu malam",
        japanese: [j("夜に", "time"), j(" なると、", "relation"), j(" 気温が", "subject"), j(" 下がります。", "action")],
        translation: [j("Ketika", "relation"), j(" malam", "time"), j(" tiba,", "action"), j(" suhu", "subject"), j(" menurun.", "action")],
      },
    ],
  },

  // Bab 24 — Nをくれます
  "24:0": {
    intro: "くれます menyatakan orang lain memberi sesuatu kepada saya atau kelompok saya.",
    steps: [
      {
        label: "Langkah 1 · Teman memberi bunga",
        reuse: ["Bab 4"],
        japanese: [j("友達は", "subject"), j(" わたしに", "relation"), j(" 花を", "object"), j(" くれました。", "action")],
        translation: [j("Teman", "subject"), j(" memberi", "action"), j(" bunga", "object"), j(" kepada saya.", "relation")],
      },
      {
        label: "Langkah 2 · Guru memberi adik buku",
        reuse: ["Bab 1"],
        japanese: [j("先生は", "subject"), j(" 妹に", "relation"), j(" 本を", "object"), j(" くれました。", "action")],
        translation: [j("Guru", "subject"), j(" memberi", "action"), j(" buku", "object"), j(" kepada adik perempuan saya.", "relation")],
      },
      {
        label: "Langkah 3 · Ayah memberi jam",
        japanese: [j("父は", "subject"), j(" わたしに", "relation"), j(" 時計を", "object"), j(" くれました。", "action")],
        translation: [j("Ayah", "subject"), j(" memberi", "action"), j(" jam", "object"), j(" kepada saya.", "relation")],
      },
      {
        label: "Langkah 4 · Tetangga memberi sayuran",
        japanese: [j("隣の", "modifier"), j(" 人が", "subject"), j(" 私たちに", "relation"), j(" 野菜を", "object"), j(" くれました。", "action")],
        translation: [j("Tetangga", "subject"), j(" memberi", "action"), j(" kami", "relation"), j(" sayuran.", "object")],
      },
    ],
  },

  // Bab 24 — Vて もらいます
  "24:1": {
    intro: "Vて + もらいます menyatakan saya menerima bantuan tindakan dari seseorang.",
    steps: [
      {
        label: "Langkah 1 · Dibantu mengoreksi karangan",
        reuse: ["Bab 14"],
        japanese: [j("わたしは", "topic"), j(" 先生に", "relation"), j(" 作文を", "object"), j(" 直してもらいました。", "action")],
        translation: [j("Saya", "topic"), j(" mendapat bantuan", "action"), j(" koreksi", "object"), j(" karangan", "object"), j(" dari guru.", "relation")],
      },
      {
        label: "Langkah 2 · Diantar ke stasiun",
        reuse: ["Bab 5"],
        japanese: [j("友達に", "relation"), j(" 駅まで", "destination"), j(" 送ってもらいました。", "action")],
        translation: [j("Saya", "complement"), j(" diantar", "action"), j(" teman", "relation"), j(" sampai stasiun.", "destination")],
      },
      {
        label: "Langkah 3 · Minta kakak memperbaiki sepeda",
        japanese: [j("わたしは", "topic"), j(" 兄に", "relation"), j(" 自転車を", "object"), j(" 修理してもらいます。", "action")],
        translation: [j("Saya", "topic"), j(" meminta", "action"), j(" kakak laki-laki", "relation"), j(" memperbaiki", "action"), j(" sepeda", "object"), j(" untuk saya.", "complement")],
      },
      {
        label: "Langkah 4 · Diantar ibu ke rumah sakit",
        japanese: [j("母に", "relation"), j(" 病院へ", "destination"), j(" 連れて 行ってもらいました。", "action")],
        translation: [j("Saya", "complement"), j(" diantar", "action"), j(" ibu", "relation"), j(" ke rumah sakit.", "destination")],
      },
    ],
  },

  // Bab 24 — Vて くれます
  "24:2": {
    intro: "Vて + くれます menyatakan seseorang berbaik hati melakukan sesuatu untuk saya.",
    steps: [
      {
        label: "Langkah 1 · Diajari bahasa Jepang",
        reuse: ["Bab 14"],
        japanese: [j("友達が", "subject"), j(" わたしに", "relation"), j(" 日本語を", "object"), j(" 教えてくれました。", "action")],
        translation: [j("Teman", "subject"), j(" mengajari", "action"), j(" saya", "relation"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 2 · Diantar ayah dengan mobil",
        reuse: ["Bab 5"],
        japanese: [j("父が", "subject"), j(" 車で", "method"), j(" 駅まで", "destination"), j(" 送ってくれました。", "action")],
        translation: [j("Ayah", "subject"), j(" mengantar", "action"), j(" saya", "complement"), j(" ke stasiun", "destination"), j(" dengan mobil.", "method")],
      },
      {
        label: "Langkah 3 · Dijelaskan cara membaca kanji",
        reuse: ["Bab 14"],
        japanese: [j("先生が", "subject"), j(" 漢字の", "modifier"), j(" 読み方を", "object"), j(" 説明してくれます。", "action")],
        translation: [j("Guru", "subject"), j(" menjelaskan", "action"), j(" cara membaca", "object"), j(" kanji", "modifier"), j(" kepada saya.", "complement")],
      },
      {
        label: "Langkah 4 · Dibuatkan masakan",
        japanese: [j("姉が", "subject"), j(" 料理を", "object"), j(" 作ってくれました。", "action")],
        translation: [j("Kakak perempuan", "subject"), j(" membuatkan", "action"), j(" masakan", "object"), j(" untuk saya.", "complement")],
      },
    ],
  },

  // Bab 24 — Vて あげます
  "24:3": {
    intro: "Vて + あげます menyatakan saya melakukan sesuatu untuk orang lain.",
    steps: [
      {
        label: "Langkah 1 · Mengajari ibu komputer",
        reuse: ["Bab 14"],
        japanese: [j("わたしは", "topic"), j(" 母に", "relation"), j(" パソコンの", "modifier"), j(" 使い方を", "object"), j(" 教えてあげました。", "action")],
        translation: [j("Saya", "topic"), j(" mengajari", "action"), j(" ibu", "relation"), j(" cara menggunakan", "object"), j(" komputer.", "modifier")],
      },
      {
        label: "Langkah 2 · Membantu PR adik",
        japanese: [j("弟に", "relation"), j(" 日本語の", "modifier"), j(" 宿題を", "object"), j(" 手伝ってあげます。", "action")],
        translation: [j("Saya", "complement"), j(" membantu", "action"), j(" adik laki-laki", "relation"), j(" mengerjakan", "action"), j(" PR", "object"), j(" bahasa Jepang.", "modifier")],
      },
      {
        label: "Langkah 3 · Membawakan barang teman",
        reuse: ["Bab 4"],
        japanese: [j("友達に", "relation"), j(" 荷物を", "object"), j(" 持ってあげました。", "action")],
        translation: [j("Saya", "complement"), j(" membawakan", "action"), j(" barang", "object"), j(" untuk teman.", "relation")],
      },
      {
        label: "Langkah 4 · Memotretkan adik",
        japanese: [j("妹に", "relation"), j(" 写真を", "object"), j(" 撮ってあげます。", "action")],
        translation: [j("Saya", "complement"), j(" akan memotretkan", "action"), j(" foto", "object"), j(" untuk adik perempuan.", "relation")],
      },
    ],
  },

  // Bab 24 — Vて いただきます／くださいます
  "24:4": {
    intro: "Bentuk sopan dari もらいます/くれます untuk orang yang dihormati.",
    steps: [
      {
        label: "Langkah 1 · Mendapat koreksi dari guru",
        reuse: ["Bab 24"],
        japanese: [j("先生に", "relation"), j(" 作文を", "object"), j(" 直していただきました。", "action")],
        translation: [j("Saya", "complement"), j(" menerima bantuan", "action"), j(" koreksi", "object"), j(" karangan", "object"), j(" dari guru.", "relation")],
      },
      {
        label: "Langkah 2 · Guru berkenan menjelaskan",
        japanese: [j("先生が", "subject"), j(" 説明してくださいました。", "action")],
        translation: [j("Guru", "subject"), j(" berkenan", "complement"), j(" menjelaskan.", "action")],
      },
      {
        label: "Langkah 3 · Diantar kepala bagian",
        japanese: [j("部長に", "relation"), j(" 駅まで", "destination"), j(" 送っていただきました。", "action")],
        translation: [j("Saya", "complement"), j(" mendapat bantuan", "action"), j(" diantar", "action"), j(" sampai stasiun", "destination"), j(" oleh kepala bagian.", "relation")],
      },
      {
        label: "Langkah 4 · Direktur memeriksa dokumen",
        japanese: [j("社長が", "subject"), j(" 資料を", "object"), j(" 見てくださいました。", "action")],
        translation: [j("Direktur", "subject"), j(" berkenan", "complement"), j(" memeriksa", "action"), j(" dokumen.", "object")],
      },
    ],
  },

  // Bab 25 — Vたら、～
  "25:0": {
    intro: "Bentuk た + ら menyatakan kalau/setelah sesuatu terjadi.",
    steps: [
      {
        label: "Langkah 1 · Setelah sampai rumah",
        reuse: ["Bab 19", "Bab 14"],
        japanese: [j("家に", "destination"), j(" 帰ったら、", "relation"), j(" 電話してください。", "action")],
        translation: [j("Kalau", "relation"), j(" sudah sampai", "action"), j(" rumah,", "destination"), j(" tolong", "polite"), j(" telepon.", "action")],
      },
      {
        label: "Langkah 2 · Setelah minum obat",
        japanese: [j("薬を", "object"), j(" 飲んだら、", "relation"), j(" 寝てください。", "action")],
        translation: [j("Setelah", "relation"), j(" minum", "action"), j(" obat,", "object"), j(" tolong", "polite"), j(" tidur.", "action")],
      },
      {
        label: "Langkah 3 · Kalau ada waktu",
        reuse: ["Bab 10"],
        japanese: [j("時間が", "subject"), j(" あったら、", "relation"), j(" 映画を", "object"), j(" 見ます。", "action")],
        translation: [j("Kalau", "relation"), j(" ada", "action"), j(" waktu,", "subject"), j(" saya", "complement"), j(" akan menonton", "action"), j(" film.", "object")],
      },
      {
        label: "Langkah 4 · Kalau hujan",
        japanese: [j("雨が", "subject"), j(" 降ったら、", "relation"), j(" 出かけません。", "action")],
        translation: [j("Kalau", "relation"), j(" hujan,", "subject"), j(" saya", "complement"), j(" tidak akan keluar.", "action")],
      },
    ],
  },

  // Bab 25 — KS／N + たら
  "25:1": {
    intro: "Kata sifat dan kata benda juga bisa diikuti たら untuk pengandaian.",
    steps: [
      {
        label: "Langkah 1 · Kalau murah (KS-い)",
        reuse: ["Bab 8"],
        japanese: [j("安かったら、", "relation"), j(" これを", "object"), j(" 買います。", "action")],
        translation: [j("Kalau", "relation"), j(" murah,", "predicate"), j(" saya", "complement"), j(" akan membeli", "action"), j(" ini.", "object")],
      },
      {
        label: "Langkah 2 · Kalau tidak mahal",
        reuse: ["Bab 13"],
        japanese: [j("高くなかったら、", "relation"), j(" 買いたいです。", "action")],
        translation: [j("Kalau", "relation"), j(" tidak mahal,", "predicate"), j(" saya", "complement"), j(" ingin membelinya.", "action")],
      },
      {
        label: "Langkah 3 · Kalau tenang (KS-な)",
        japanese: [j("静かだったら、", "relation"), j(" ここに", "location"), j(" 住みたいです。", "action")],
        translation: [j("Kalau", "relation"), j(" tenang,", "predicate"), j(" saya", "complement"), j(" ingin tinggal", "action"), j(" di sini.", "location")],
      },
      {
        label: "Langkah 4 · Kalau tidak praktis",
        japanese: [j("便利じゃなかったら、", "relation"), j(" 使いません。", "action")],
        translation: [j("Kalau", "relation"), j(" tidak praktis,", "predicate"), j(" saya", "complement"), j(" tidak akan menggunakannya.", "action")],
      },
    ],
  },

  // Bab 25 — もし + たら
  "25:2": {
    intro: "Tambahkan もし di depan untuk menegaskan bahwa ini hanya pengandaian.",
    steps: [
      {
        label: "Langkah 1 · Seandainya ada waktu",
        reuse: ["Bab 25", "Bab 13"],
        japanese: [j("もし", "relation"), j(" 時間が", "subject"), j(" あったら、", "relation"), j(" 旅行したいです。", "action")],
        translation: [j("Kalau seandainya", "relation"), j(" ada", "action"), j(" waktu,", "subject"), j(" saya", "complement"), j(" ingin bepergian.", "action")],
      },
      {
        label: "Langkah 2 · Seandainya hujan",
        japanese: [j("もし", "relation"), j(" 雨だったら、", "relation"), j(" 試合は", "subject"), j(" ありません。", "action")],
        translation: [j("Kalau seandainya", "relation"), j(" hujan,", "predicate"), j(" pertandingan", "subject"), j(" tidak diadakan.", "action")],
      },
      {
        label: "Langkah 3 · Seandainya ke Jepang",
        reuse: ["Bab 13"],
        japanese: [j("もし", "relation"), j(" 日本へ", "destination"), j(" 行ったら、", "relation"), j(" 京都を", "object"), j(" 見たいです。", "action")],
        translation: [j("Kalau seandainya", "relation"), j(" pergi", "action"), j(" ke Jepang,", "destination"), j(" saya", "complement"), j(" ingin mengunjungi", "action"), j(" Kyoto.", "object")],
      },
      {
        label: "Langkah 4 · Seandainya tidak tahu jalan",
        reuse: ["Bab 14"],
        japanese: [j("もし", "relation"), j(" 道が", "subject"), j(" 分からなかったら、", "relation"), j(" 駅で", "location"), j(" 聞いてください。", "action")],
        translation: [j("Kalau seandainya", "relation"), j(" tidak tahu", "predicate"), j(" jalan,", "subject"), j(" silakan bertanya", "action"), j(" di stasiun.", "location")],
      },
    ],
  },

  // Bab 25 — Vても、～
  "25:3": {
    intro: "Bentuk て + も menyatakan walaupun/meskipun.",
    steps: [
      {
        label: "Langkah 1 · Walaupun hujan",
        reuse: ["Bab 14"],
        japanese: [j("雨が", "subject"), j(" 降っても、", "relation"), j(" 試合を", "object"), j(" します。", "action")],
        translation: [j("Walaupun", "relation"), j(" hujan,", "subject"), j(" pertandingan", "object"), j(" tetap berlangsung.", "action")],
      },
      {
        label: "Langkah 2 · Walaupun sibuk",
        reuse: ["Bab 8"],
        japanese: [j("忙しくても、", "relation"), j(" 毎日", "time"), j(" 勉強します。", "action")],
        translation: [j("Walaupun", "relation"), j(" sibuk,", "predicate"), j(" saya", "complement"), j(" tetap belajar", "action"), j(" setiap hari.", "time")],
      },
      {
        label: "Langkah 3 · Walaupun sudah minum obat",
        japanese: [j("薬を", "object"), j(" 飲んでも、", "relation"), j(" まだ", "relation"), j(" 痛いです。", "predicate")],
        translation: [j("Walaupun", "relation"), j(" sudah minum", "action"), j(" obat,", "object"), j(" masih", "relation"), j(" terasa sakit.", "predicate")],
      },
      {
        label: "Langkah 4 · Walaupun tidak buru-buru",
        japanese: [j("急がなくても、", "relation"), j(" 大丈夫です。", "predicate")],
        translation: [j("Walaupun", "relation"), j(" tidak buru-buru,", "action"), j(" tidak apa-apa.", "predicate")],
      },
    ],
  },

  // Bab 25 — KS／N + ても
  "25:4": {
    intro: "Kata sifat/kata benda juga bisa diikuti ても untuk konsesi.",
    steps: [
      {
        label: "Langkah 1 · Meskipun mahal",
        reuse: ["Bab 8"],
        japanese: [j("高くても、", "relation"), j(" 買います。", "action")],
        translation: [j("Meskipun", "relation"), j(" mahal,", "predicate"), j(" saya", "complement"), j(" akan membelinya.", "action")],
      },
      {
        label: "Langkah 2 · Walaupun tidak murah",
        japanese: [j("安くなくても、", "relation"), j(" 必要なら", "reason"), j(" 買います。", "action")],
        translation: [j("Walaupun", "relation"), j(" tidak murah,", "predicate"), j(" kalau perlu", "reason"), j(" saya", "complement"), j(" akan membelinya.", "action")],
      },
      {
        label: "Langkah 3 · Walaupun praktis",
        japanese: [j("便利でも、", "relation"), j(" 使いません。", "action")],
        translation: [j("Walaupun", "relation"), j(" praktis,", "predicate"), j(" saya", "complement"), j(" tidak menggunakannya.", "action")],
      },
      {
        label: "Langkah 4 · Meskipun tidak tenang",
        reuse: ["Bab 18"],
        japanese: [j("静かじゃなくても、", "relation"), j(" ここで", "location"), j(" 勉強できます。", "action")],
        translation: [j("Meskipun", "relation"), j(" tidak tenang,", "predicate"), j(" saya", "complement"), j(" bisa belajar", "action"), j(" di sini.", "location")],
      },
    ],
  },

  // Bab 26 — 普通形 + んです
  "26:0": {
    intro: "Bentuk biasa + んです dipakai untuk menjelaskan alasan atau menegaskan keadaan.",
    steps: [
      {
        label: "Langkah 1 · Kepala sakit",
        reuse: ["Bab 20", "Bab 8"],
        japanese: [j("頭が", "subject"), j(" 痛いんです。", "predicate")],
        translation: [j("Soalnya", "relation"), j(" kepala", "subject"), j(" saya", "complement"), j(" sakit.", "predicate")],
      },
      {
        label: "Langkah 2 · Tidak pergi hari ini",
        reuse: ["Bab 20"],
        japanese: [j("今日は", "time"), j(" 行かないんです。", "action")],
        translation: [j("Sebenarnya", "relation"), j(" hari ini", "time"), j(" saya", "complement"), j(" tidak pergi.", "action")],
      },
      {
        label: "Langkah 3 · Lampau",
        reuse: ["Bab 12"],
        japanese: [j("昨日は", "time"), j(" 忙しかったんです。", "predicate")],
        translation: [j("Soalnya", "relation"), j(" kemarin", "time"), j(" saya", "complement"), j(" sibuk.", "predicate")],
      },
      {
        label: "Langkah 4 · Lampau negatif",
        japanese: [j("電車が", "subject"), j(" 来なかったんです。", "action")],
        translation: [j("Soalnya", "relation"), j(" keretanya", "subject"), j(" tidak datang.", "action")],
      },
    ],
  },

  // Bab 26 — KS-な／N + なんです
  "26:1": {
    intro: "Untuk kata sifat な dan kata benda, です diganti なんです.",
    steps: [
      {
        label: "Langkah 1 · KS-な positif",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 町は", "topic"), j(" 静かなんです。", "predicate")],
        translation: [j("Sebenarnya", "relation"), j(" kota", "topic"), j(" ini", "modifier"), j(" tenang.", "predicate")],
      },
      {
        label: "Langkah 2 · KS-な negatif",
        japanese: [j("この", "modifier"), j(" 町は", "topic"), j(" 静かじゃないんです。", "predicate")],
        translation: [j("Sebenarnya", "relation"), j(" kota", "topic"), j(" ini", "modifier"), j(" tidak tenang.", "predicate")],
      },
      {
        label: "Langkah 3 · KS-な lampau",
        reuse: ["Bab 12"],
        japanese: [j("昨日は", "time"), j(" 暇だったんです。", "predicate")],
        translation: [j("Soalnya", "relation"), j(" kemarin", "time"), j(" saya", "complement"), j(" senggang.", "predicate")],
      },
      {
        label: "Langkah 4 · Negatif lampau",
        japanese: [j("昔は", "time"), j(" 便利じゃなかったんです。", "predicate")],
        translation: [j("Dahulu", "time"), j(" sebenarnya", "relation"), j(" tidak praktis.", "predicate")],
      },
    ],
  },

  // Bab 26 — ～んですが、～
  "26:2": {
    intro: "～んですが、～ membuka topik dengan halus sebelum meminta bantuan/bertanya.",
    steps: [
      {
        label: "Langkah 1 · Komputer bermasalah",
        reuse: ["Bab 26", "Bab 14"],
        japanese: [j("パソコンが", "subject"), j(" 動かないんですが、", "reason"), j("見ていただけませんか。", "action")],
        translation: [j("Komputer", "subject"), j(" saya", "complement"), j(" tidak berfungsi;", "reason"), j(" bisakah", "relation"), j(" Anda", "complement"), j(" memeriksanya?", "action")],
      },
      {
        label: "Langkah 2 · Ingin berwisata",
        reuse: ["Bab 13"],
        japanese: [j("日本へ", "destination"), j(" 旅行したいんですが、", "reason"), j("いい", "modifier"), j(" 季節は", "topic"), j(" いつですか。", "qmark")],
        translation: [j("Saya", "complement"), j(" ingin berwisata", "action"), j(" ke Jepang;", "destination"), j(" musim", "topic"), j(" yang bagus", "modifier"), j(" kapan?", "question")],
      },
      {
        label: "Langkah 3 · Tersesat",
        japanese: [j("道に", "location"), j(" 迷ったんですが、", "reason"), j(" 駅は", "topic"), j(" どちらですか。", "qmark")],
        translation: [j("Saya", "complement"), j(" tersesat;", "reason"), j(" stasiun", "topic"), j(" ada di arah mana?", "question")],
      },
      {
        label: "Langkah 4 · Ingin bertanya",
        japanese: [j("ちょっと", "time"), j(" お聞きしたいんですが……。", "action")],
        translation: [j("Sebenarnya", "relation"), j(" ada", "complement"), j(" yang ingin saya tanyakan...", "action")],
      },
    ],
  },

  // Bab 26 — どうしたんですか
  "26:3": {
    intro: "どうしたんですか dipakai untuk menanyakan apa yang terjadi.",
    steps: [
      {
        label: "Langkah 1 · Wajah pucat",
        reuse: ["Bab 8"],
        japanese: [j("顔色が", "subject"), j(" 悪いですね。", "predicate"), j("どうしたんですか。", "qmark")],
        translation: [j("Wajahmu", "subject"), j(" terlihat", "predicate"), j(" pucat.", "predicate"), j(" Ada apa?", "qmark")],
      },
      {
        label: "Langkah 2 · Tanya apakah perutnya sakit",
        japanese: [j("どうしたんですか。", "qmark"), j("おなかが", "subject"), j(" 痛いんですか。", "qmark")],
        translation: [j("Ada apa?", "qmark"), j(" Apakah", "qmark"), j(" perutmu", "subject"), j(" sakit?", "predicate")],
      },
      {
        label: "Langkah 3 · Jawaban kepala sakit",
        reuse: ["Bab 26"],
        japanese: [j("頭が", "subject"), j(" 痛いんです。", "predicate")],
        translation: [j("Kepala", "subject"), j(" saya", "complement"), j(" sakit.", "predicate")],
      },
      {
        label: "Langkah 4 · Jawaban tidak enak badan",
        japanese: [j("ちょっと", "quantity"), j(" 気分が", "subject"), j(" 悪いんです。", "predicate")],
        translation: [j("Saya", "complement"), j(" merasa", "predicate"), j(" agak", "quantity"), j(" tidak enak badan.", "predicate")],
      },
    ],
  },

  // Bab 26 — Vて いただけませんか
  "26:4": {
    intro: "Permintaan sangat sopan: bentuk て + いただけませんか.",
    steps: [
      {
        label: "Langkah 1 · Menanyakan jalan",
        reuse: ["Bab 26"],
        japanese: [j("駅までの", "modifier"), j(" 道を", "object"), j(" 教えていただけませんか。", "action")],
        translation: [j("Permisi,", "relation"), j(" bisakah", "relation"), j(" Anda", "complement"), j(" menunjukkan", "action"), j(" jalan", "object"), j(" ke stasiun?", "modifier")],
      },
      {
        label: "Langkah 2 · Ajari cara membaca",
        reuse: ["Bab 14"],
        japanese: [j("この", "modifier"), j(" 漢字の", "modifier"), j(" 読み方を", "object"), j(" 教えていただけませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" Anda", "complement"), j(" mengajari", "action"), j(" saya", "complement"), j(" cara membaca", "object"), j(" kanji ini?", "modifier")],
      },
      {
        label: "Langkah 3 · Minta pengulangan",
        reuse: ["Bab 7"],
        japanese: [j("もう", "time"), j(" 一度", "quantity"), j(" 説明していただけませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" Anda", "complement"), j(" menjelaskannya", "action"), j(" sekali lagi?", "time")],
      },
      {
        label: "Langkah 4 · Minta menulis nama",
        reuse: ["Bab 14"],
        japanese: [j("ここに", "location"), j(" 名前を", "object"), j(" 書いていただけませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" Anda", "complement"), j(" menuliskan", "action"), j(" nama", "object"), j(" di sini?", "location")],
      },
    ],
  },

  // Bab 26 — 疑問詞 + Vたらいいですか
  "26:5": {
    intro: "Gabungkan kata tanya dengan Vたらいいですか untuk meminta saran.",
    steps: [
      {
        label: "Langkah 1 · Kapan minum obat",
        reuse: ["Bab 25", "Bab 3"],
        japanese: [j("この", "modifier"), j(" 薬は", "topic"), j(" いつ", "question"), j(" 飲んだらいいですか。", "qmark")],
        translation: [j("Kapan", "question"), j(" sebaiknya", "relation"), j(" saya", "complement"), j(" minum", "action"), j(" obat", "topic"), j(" ini?", "modifier")],
      },
      {
        label: "Langkah 2 · Bagaimana pergi ke stasiun",
        reuse: ["Bab 5"],
        japanese: [j("駅へは", "destination"), j(" どう", "question"), j(" 行ったらいいですか。", "qmark")],
        translation: [j("Bagaimana", "question"), j(" sebaiknya", "relation"), j(" saya", "complement"), j(" pergi", "action"), j(" ke stasiun?", "destination")],
      },
      {
        label: "Langkah 3 · Di mana beli tiket",
        reuse: ["Bab 4"],
        japanese: [j("どこで", "question"), j(" 切符を", "object"), j(" 買ったらいいですか。", "qmark")],
        translation: [j("Di mana", "question"), j(" sebaiknya", "relation"), j(" saya", "complement"), j(" membeli", "action"), j(" tiket?", "object")],
      },
      {
        label: "Langkah 4 · Apa yang dikatakan",
        japanese: [j("先生に", "object"), j(" 何と", "question"), j(" 言ったらいいですか。", "qmark")],
        translation: [j("Apa", "question"), j(" yang sebaiknya", "relation"), j(" saya", "complement"), j(" katakan", "action"), j(" kepada guru?", "object")],
      },
    ],
  },

  // Bab 27 — Bentuk potensial
  "27:0": {
    intro: "Bentuk potensial menyatakan kemampuan melakukan sesuatu; objeknya memakai が.",
    steps: [
      {
        label: "Langkah 1 · Bisa berbahasa Jepang",
        reuse: ["Bab 18"],
        japanese: [j("私は", "topic"), j(" 日本語が", "object"), j(" 話せます。", "action")],
        translation: [j("Saya", "topic"), j(" bisa", "action"), j(" berbicara", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 2 · Bisa mengambil foto di sini",
        reuse: ["Bab 5"],
        japanese: [j("ここで", "location"), j(" 写真が", "object"), j(" 撮れます。", "action")],
        translation: [j("Di sini", "location"), j(" bisa", "action"), j(" mengambil", "action"), j(" foto.", "object")],
      },
      {
        label: "Langkah 3 · Bisa makan ikan",
        reuse: ["Bab 4"],
        japanese: [j("魚が", "object"), j(" 食べられます。", "action")],
        translation: [j("Saya", "complement"), j(" bisa", "action"), j(" makan", "action"), j(" ikan.", "object")],
      },
      {
        label: "Langkah 4 · Bisa membaca kanji",
        japanese: [j("わたしは", "topic"), j(" 漢字が", "object"), j(" 読めます。", "action")],
        translation: [j("Saya", "topic"), j(" bisa", "action"), j(" membaca", "action"), j(" kanji.", "object")],
      },
    ],
    note: "Kelompok I: ubah bunyi terakhir ke baris え + る (話す→話せる). Kelompok II: tambah られる (食べる→食べられる). Kelompok III: する→できる, 来る→来られる.",
  },

  // Bab 27 — 見えます／聞こえます
  "27:1": {
    intro: "見えます dan 聞こえます menyatakan sesuatu terlihat/terdengar secara alami.",
    steps: [
      {
        label: "Langkah 1 · Laut dari jendela",
        reuse: ["Bab 27"],
        japanese: [j("窓から", "location"), j(" 海が", "subject"), j(" 見えます。", "action")],
        translation: [j("Dari jendela,", "location"), j(" laut", "subject"), j(" terlihat.", "action")],
      },
      {
        label: "Langkah 2 · Suara dari kamar sebelah",
        japanese: [j("隣の", "modifier"), j(" 部屋から", "location"), j(" 音が", "subject"), j(" 聞こえます。", "action")],
        translation: [j("Dari kamar", "location"), j(" sebelah,", "modifier"), j(" suara", "subject"), j(" terdengar.", "action")],
      },
      {
        label: "Langkah 3 · Gunung Fuji dari sini",
        japanese: [j("ここから", "location"), j(" 富士山が", "subject"), j(" 見えます。", "action")],
        translation: [j("Dari sini,", "location"), j(" Gunung Fuji", "subject"), j(" terlihat.", "action")],
      },
      {
        label: "Langkah 4 · Suara anak di luar",
        japanese: [j("外で", "location"), j(" 子供の", "modifier"), j(" 声が", "subject"), j(" 聞こえます。", "action")],
        translation: [j("Di luar,", "location"), j(" suara", "subject"), j(" anak-anak", "modifier"), j(" terdengar.", "action")],
      },
    ],
  },

  // Bab 27 — N が できます (selesai dibuat)
  "27:2": {
    intro: "できます untuk benda menyatakan sesuatu selesai dibuat, dibangun, atau dibuka.",
    steps: [
      {
        label: "Langkah 1 · Supermarket di depan stasiun",
        reuse: ["Bab 10"],
        japanese: [j("駅の", "modifier"), j(" 前に", "location"), j(" 大きい", "modifier"), j(" スーパーが", "subject"), j(" できました。", "action")],
        translation: [j("Di depan", "location"), j(" stasiun,", "modifier"), j(" sebuah", "complement"), j(" supermarket", "subject"), j(" besar", "modifier"), j(" telah dibangun.", "action")],
      },
      {
        label: "Langkah 2 · Rumah sakit baru",
        japanese: [j("学校の", "modifier"), j(" 近くに", "location"), j(" 新しい", "modifier"), j(" 病院が", "subject"), j(" できます。", "action")],
        translation: [j("Di dekat", "location"), j(" sekolah,", "modifier"), j(" rumah sakit", "subject"), j(" baru", "modifier"), j(" akan dibangun.", "action")],
      },
      {
        label: "Langkah 3 · Taman besar",
        japanese: [j("この", "modifier"), j(" 町に", "location"), j(" 大きい", "modifier"), j(" 公園が", "subject"), j(" できました。", "action")],
        translation: [j("Di kota", "location"), j(" ini,", "modifier"), j(" sebuah", "complement"), j(" taman", "subject"), j(" besar", "modifier"), j(" telah dibangun.", "action")],
      },
      {
        label: "Langkah 4 · Toko baru",
        japanese: [j("駅の", "modifier"), j(" 近くに", "location"), j(" 新しい", "modifier"), j(" 店が", "subject"), j(" できました。", "action")],
        translation: [j("Di dekat", "location"), j(" stasiun,", "modifier"), j(" toko", "subject"), j(" baru", "modifier"), j(" telah dibuka.", "action")],
      },
    ],
  },

  // Bab 27 — N しか + negatif
  "27:3": {
    intro: "しか dipasangkan dengan bentuk negatif dan berarti hanya.",
    steps: [
      {
        label: "Langkah 1 · Hanya punya seratus yen",
        reuse: ["Bab 10", "Bab 11"],
        japanese: [j("今日は", "time"), j(" 百円しか", "quantity"), j(" ありません。", "action")],
        translation: [j("Hari ini", "time"), j(" saya", "complement"), j(" hanya", "quantity"), j(" punya", "action"), j(" seratus yen.", "quantity")],
      },
      {
        label: "Langkah 2 · Hanya satu pelajar",
        japanese: [j("教室に", "location"), j(" 学生が", "subject"), j(" 一人しか", "quantity"), j(" いません。", "action")],
        translation: [j("Di kelas", "location"), j(" hanya", "quantity"), j(" ada", "action"), j(" satu orang", "quantity"), j(" pelajar.", "subject")],
      },
      {
        label: "Langkah 3 · Hanya bahasa Jepang",
        reuse: ["Bab 27"],
        japanese: [j("わたしは", "topic"), j(" 日本語しか", "object"), j(" 話せません。", "action")],
        translation: [j("Saya", "topic"), j(" hanya", "quantity"), j(" bisa", "action"), j(" berbicara", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 4 · Hanya hari Minggu",
        reuse: ["Bab 27"],
        japanese: [j("日曜日しか", "time"), j(" 休めません。", "action")],
        translation: [j("Saya", "complement"), j(" hanya", "quantity"), j(" bisa", "action"), j(" libur", "action"), j(" pada hari Minggu.", "time")],
      },
    ],
  },

  // Bab 28 — Vます-stem + ながら
  "28:0": {
    intro: "Pangkal ます + ながら menyatakan melakukan dua kegiatan bersamaan.",
    steps: [
      {
        label: "Langkah 1 · Belajar sambil mendengarkan musik",
        reuse: ["Bab 28"],
        japanese: [j("音楽を", "object"), j(" 聞きながら", "relation"), j(" 勉強します。", "action")],
        translation: [j("Saya", "complement"), j(" belajar", "action"), j(" sambil", "relation"), j(" mendengarkan", "action"), j(" musik.", "object")],
      },
      {
        label: "Langkah 2 · Ngobrol sambil minum kopi",
        reuse: ["Bab 6"],
        japanese: [j("コーヒーを", "object"), j(" 飲みながら、", "relation"), j(" 話しましょう。", "action")],
        translation: [j("Mari", "relation"), j(" berbicara", "action"), j(" sambil", "relation"), j(" minum", "action"), j(" kopi.", "object")],
      },
      {
        label: "Langkah 3 · Makan sambil menonton TV",
        japanese: [j("テレビを", "object"), j(" 見ながら、", "relation"), j(" ご飯を", "object"), j(" 食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan", "action"), j(" sambil", "relation"), j(" menonton", "action"), j(" televisi.", "object")],
      },
      {
        label: "Langkah 4 · Larangan sambil berjalan",
        reuse: ["Bab 17"],
        japanese: [j("歩きながら、", "relation"), j(" 電話で", "method"), j(" 話さないでください。", "action")],
        translation: [j("Tolong", "polite"), j(" jangan", "qmark"), j(" berbicara", "action"), j(" lewat telepon", "method"), j(" sambil", "relation"), j(" berjalan.", "action")],
      },
    ],
  },

  // Bab 28 — Vています (kebiasaan)
  "28:1": {
    intro: "Vて + います juga dipakai untuk kegiatan rutin atau pekerjaan yang sedang dijalani.",
    steps: [
      {
        label: "Langkah 1 · Joging setiap pagi",
        reuse: ["Bab 15"],
        japanese: [j("毎朝", "time"), j(" ジョギングを", "object"), j(" しています。", "action")],
        translation: [j("Saya", "complement"), j(" rutin berjoging", "action"), j(" setiap pagi.", "time")],
      },
      {
        label: "Langkah 2 · Pekerjaan ayah",
        japanese: [j("父は", "topic"), j(" 旅行社で", "location"), j(" 働いています。", "action")],
        translation: [j("Ayah", "topic"), j(" bekerja", "action"), j(" di perusahaan perjalanan.", "location")],
      },
      {
        label: "Langkah 3 · Tenis setiap minggu",
        reuse: ["Bab 11"],
        japanese: [j("姉は", "topic"), j(" 毎週", "time"), j(" テニスを", "object"), j(" しています。", "action")],
        translation: [j("Kakak perempuan", "topic"), j(" rutin bermain", "action"), j(" tenis", "object"), j(" setiap minggu.", "time")],
      },
      {
        label: "Langkah 4 · Akhir-akhir ini",
        japanese: [j("最近、", "time"), j("あまり", "quantity"), j(" 運動していません。", "action")],
        translation: [j("Akhir-akhir ini,", "time"), j(" saya", "complement"), j(" tidak terlalu rutin", "quantity"), j(" berolahraga.", "action")],
      },
    ],
  },

  // Bab 28 — 普通形 + し、普通形 + し
  "28:2": {
    intro: "し dipakai untuk menyebut beberapa alasan atau ciri sekaligus.",
    steps: [
      {
        label: "Langkah 1 · Toko murah dan enak",
        reuse: ["Bab 20", "Bab 8"],
        japanese: [j("この", "modifier"), j(" 店は", "topic"), j(" 安いし、", "reason"), j(" おいしいし、", "reason"), j(" よく", "time"), j(" 行きます。", "action")],
        translation: [j("Toko", "topic"), j(" ini", "modifier"), j(" murah", "reason"), j(" dan", "relation"), j(" makanannya", "complement"), j(" enak,", "reason"), j(" jadi", "relation"), j(" saya", "complement"), j(" sering", "time"), j(" pergi.", "action")],
      },
      {
        label: "Langkah 2 · Kamar luas dan tenang",
        japanese: [j("部屋は", "topic"), j(" 広いし、", "reason"), j(" 静かだし、", "reason"), j(" とても", "quantity"), j(" いいです。", "predicate")],
        translation: [j("Kamarnya", "topic"), j(" luas", "reason"), j(" dan", "relation"), j(" tenang,", "reason"), j(" jadi", "relation"), j(" sangat", "quantity"), j(" bagus.", "predicate")],
      },
      {
        label: "Langkah 3 · Tentang Tanaka",
        japanese: [j("田中さんは", "topic"), j(" 親切だし、", "reason"), j(" 日本語も", "subject"), j(" 上手だし、", "reason"), j(" すごいです。", "predicate")],
        translation: [j("Tanaka", "topic"), j(" baik hati", "reason"), j(" dan", "relation"), j(" bahasa Jepangnya", "subject"), j(" juga", "relation"), j(" bagus;", "reason"), j(" hebat sekali.", "predicate")],
      },
      {
        label: "Langkah 4 · Ajak keluar",
        reuse: ["Bab 6"],
        japanese: [j("日曜日だし、", "reason"), j(" 天気も", "subject"), j(" いいし、", "reason"), j(" 出かけましょう。", "action")],
        translation: [j("Karena", "reason"), j(" hari Minggu", "reason"), j(" dan", "relation"), j(" cuacanya", "subject"), j(" juga", "relation"), j(" bagus,", "reason"), j(" ayo", "relation"), j(" pergi keluar.", "action")],
      },
    ],
  },

  // Bab 28 — 普通形 + のに
  "28:3": {
    intro: "普通形 + のに menyatakan pertentangan dengan harapan.",
    steps: [
      {
        label: "Langkah 1 · Sudah belajar tetapi gagal",
        reuse: ["Bab 20", "Bab 19"],
        japanese: [j("たくさん", "quantity"), j(" 勉強したのに、", "relation"), j(" 試験に", "object"), j(" 落ちました。", "action")],
        translation: [j("Padahal", "relation"), j(" sudah", "time"), j(" banyak", "quantity"), j(" belajar,", "action"), j(" saya", "complement"), j(" gagal", "action"), j(" ujian.", "object")],
      },
      {
        label: "Langkah 2 · Sudah minum obat",
        reuse: ["Bab 25"],
        japanese: [j("薬を", "object"), j(" 飲んだのに、", "relation"), j(" まだ", "relation"), j(" 頭が", "subject"), j(" 痛いです。", "predicate")],
        translation: [j("Padahal", "relation"), j(" sudah minum", "action"), j(" obat,", "object"), j(" kepala", "subject"), j(" masih", "relation"), j(" sakit.", "predicate")],
      },
      {
        label: "Langkah 3 · Kamar tenang",
        japanese: [j("この", "modifier"), j(" 部屋は", "topic"), j(" 静かなのに、", "relation"), j(" よく", "method"), j(" 眠れません。", "action")],
        translation: [j("Padahal", "relation"), j(" kamar", "topic"), j(" ini", "modifier"), j(" tenang,", "predicate"), j(" saya", "complement"), j(" tidak bisa tidur nyenyak.", "action")],
      },
      {
        label: "Langkah 4 · Hari Minggu tetap kerja",
        reuse: ["Bab 17"],
        japanese: [j("日曜日なのに、", "relation"), j(" 会社へ", "destination"), j(" 行かなければなりません。", "action")],
        translation: [j("Padahal", "relation"), j(" hari Minggu,", "time"), j(" saya", "complement"), j(" harus", "action"), j(" pergi", "action"), j(" ke kantor.", "destination")],
      },
    ],
  },

  // Bab 29 — N が Vて います (keadaan hasil)
  "29:0": {
    intro: "Vて + います dengan kata kerja intransitif menyatakan keadaan hasil yang masih berlangsung.",
    steps: [
      {
        label: "Langkah 1 · Jendela terbuka",
        reuse: ["Bab 15"],
        japanese: [j("窓が", "subject"), j(" 開いています。", "action")],
        translation: [j("Jendelanya", "subject"), j(" terbuka.", "action")],
      },
      {
        label: "Langkah 2 · Pintu tertutup",
        japanese: [j("ドアが", "subject"), j(" 閉まっています。", "action")],
        translation: [j("Pintunya", "subject"), j(" tertutup.", "action")],
      },
      {
        label: "Langkah 3 · Lampu padam",
        japanese: [j("電気が", "subject"), j(" 消えています。", "action")],
        translation: [j("Lampunya", "subject"), j(" padam.", "action")],
      },
      {
        label: "Langkah 4 · Kursi rusak",
        japanese: [j("この", "modifier"), j(" いすは", "topic"), j(" 壊れています。", "action")],
        translation: [j("Kursi", "topic"), j(" ini", "modifier"), j(" rusak.", "action")],
      },
    ],
  },

  // Bab 29 — N は Vて います (topik keadaan)
  "29:1": {
    intro: "Jadikan benda sebagai topik dengan は untuk membandingkan keadaannya.",
    steps: [
      {
        label: "Langkah 1 · Topik jendela",
        reuse: ["Bab 29"],
        japanese: [j("窓は", "topic"), j(" 開いています。", "action")],
        translation: [j("Kalau jendelanya,", "topic"), j(" sekarang", "time"), j(" terbuka.", "action")],
      },
      {
        label: "Langkah 2 · Topik jam",
        japanese: [j("この", "modifier"), j(" 時計は", "topic"), j(" 壊れています。", "action")],
        translation: [j("Jam", "topic"), j(" ini", "modifier"), j(" dalam keadaan", "action"), j(" rusak.", "action")],
      },
      {
        label: "Langkah 3 · Bandingkan pintu dan jendela",
        reuse: ["Bab 16"],
        japanese: [j("ドアは", "topic"), j(" 閉まっていますが、", "relation"), j(" 窓は", "topic"), j(" 開いています。", "action")],
        translation: [j("Pintunya", "topic"), j(" tertutup,", "action"), j(" tetapi", "relation"), j(" jendelanya", "topic"), j(" terbuka.", "action")],
      },
      {
        label: "Langkah 4 · Bandingkan lampu dan TV",
        japanese: [j("電気は", "topic"), j(" 消えています。", "action"), j("テレビは", "topic"), j(" ついています。", "action")],
        translation: [j("Lampunya", "topic"), j(" mati.", "action"), j(" Televisinya", "topic"), j(" menyala.", "action")],
      },
    ],
  },

  // Bab 29 — Vて しまいます (tuntas)
  "29:2": {
    intro: "Vて + しまいます menyatakan tindakan selesai sepenuhnya.",
    steps: [
      {
        label: "Langkah 1 · Menyelesaikan PR",
        reuse: ["Bab 14", "Bab 4"],
        japanese: [j("宿題を", "object"), j(" 全部", "quantity"), j(" してしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" sudah menyelesaikan", "action"), j(" seluruh", "quantity"), j(" PR.", "object")],
      },
      {
        label: "Langkah 2 · Menuntaskan buku",
        reuse: ["Bab 14"],
        japanese: [j("この", "modifier"), j(" 本は", "topic"), j(" 今日", "time"), j(" 読んでしまいます。", "action")],
        translation: [j("Saya", "complement"), j(" akan menuntaskan", "action"), j(" membaca", "action"), j(" buku", "object"), j(" ini", "modifier"), j(" hari ini.", "time")],
      },
      {
        label: "Langkah 3 · Menghabiskan makanan",
        japanese: [j("ご飯を", "object"), j(" 全部", "quantity"), j(" 食べてしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" sudah menghabiskan", "action"), j(" seluruh", "quantity"), j(" makanan.", "object")],
      },
      {
        label: "Langkah 4 · Menyelesaikan laporan malam ini",
        reuse: ["Bab 5"],
        japanese: [j("レポートを", "object"), j(" 今晩", "time"), j(" 書いてしまいます。", "action")],
        translation: [j("Saya", "complement"), j(" akan menyelesaikan", "action"), j(" menulis", "action"), j(" laporan", "object"), j(" malam ini.", "time")],
      },
    ],
  },

  // Bab 29 — Vて しまいました (penyesalan)
  "29:3": {
    intro: "Vて + しまいました juga menyatakan kejadian tidak dinginkan atau penyesalan.",
    steps: [
      {
        label: "Langkah 1 · Lupa dompet",
        reuse: ["Bab 29"],
        japanese: [j("財布を", "object"), j(" 忘れてしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" lupa", "action"), j(" membawa", "action"), j(" dompet.", "object")],
      },
      {
        label: "Langkah 2 · Menghapus email penting",
        reuse: ["Bab 8"],
        japanese: [j("大切な", "modifier"), j(" メールを", "object"), j(" 消してしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" tidak sengaja", "relation"), j(" menghapus", "action"), j(" email", "object"), j(" penting.", "modifier")],
      },
      {
        label: "Langkah 3 · Tertinggal payung",
        reuse: ["Bab 5"],
        japanese: [j("電車に", "location"), j(" 傘を", "object"), j(" 忘れてしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" tertinggal", "action"), j(" payung", "object"), j(" di kereta.", "location")],
      },
      {
        label: "Langkah 4 · Terlambat",
        japanese: [j("約束の", "time"), j(" 時間に", "time"), j(" 遅れてしまいました。", "action")],
        translation: [j("Sayangnya", "relation"), j(" saya", "complement"), j(" terlambat", "action"), j(" dari waktu", "time"), j(" janji.", "time")],
      },
    ],
  },

  // Bab 29 — Transitif dan intransitif
  "29:4": {
    intro: "Kata kerja transitif fokus pada pelaku (を), intransitif fokus pada perubahan benda (が).",
    steps: [
      {
        label: "Langkah 1 · Membuka pintu / pintu terbuka",
        reuse: ["Bab 29"],
        japanese: [j("わたしが", "subject"), j(" ドアを", "object"), j(" 開けました。", "action"), j("ドアが", "subject"), j(" 開きました。", "action")],
        translation: [j("Saya", "subject"), j(" membuka", "action"), j(" pintu.", "object"), j(" Pintunya", "subject"), j(" terbuka.", "action")],
      },
      {
        label: "Langkah 2 · Mematikan lampu / lampu padam",
        japanese: [j("母が", "subject"), j(" 電気を", "object"), j(" 消しました。", "action"), j("電気が", "subject"), j(" 消えました。", "action")],
        translation: [j("Ibu", "subject"), j(" mematikan", "action"), j(" lampu.", "object"), j(" Lampunya", "subject"), j(" padam.", "action")],
      },
      {
        label: "Langkah 3 · Merusak gelas / gelas rusak",
        japanese: [j("子供が", "subject"), j(" コップを", "object"), j(" 壊しました。", "action"), j("コップが", "subject"), j(" 壊れました。", "action")],
        translation: [j("Anak itu", "subject"), j(" merusak", "action"), j(" gelas.", "object"), j(" Gelasnya", "subject"), j(" rusak.", "action")],
      },
      {
        label: "Langkah 4 · Tanpa menyebut pelaku",
        reuse: ["Bab 14"],
        japanese: [j("風で", "reason"), j(" ドアが", "subject"), j(" 開きました。", "action")],
        translation: [j("Pintu", "subject"), j(" terbuka", "action"), j(" karena angin.", "reason")],
      },
    ],
  },

  // Bab 30 — N が Vて あります
  "30:0": {
    intro: "Vて + あります menyatakan hasil tindakan yang disengaja dan masih terlihat.",
    steps: [
      {
        label: "Langkah 1 · Peta di pos polisi",
        reuse: ["Bab 30", "Bab 10"],
        japanese: [j("交番に", "location"), j(" 町の", "modifier"), j(" 地図が", "subject"), j(" 貼ってあります。", "action")],
        translation: [j("Peta", "subject"), j(" kota", "modifier"), j(" sudah ditempel", "action"), j(" di pos polisi.", "location")],
      },
      {
        label: "Langkah 2 · Bunga di atas meja",
        reuse: ["Bab 10"],
        japanese: [j("テーブルの", "modifier"), j(" 上に", "location"), j(" 花が", "subject"), j(" 置いてあります。", "action")],
        translation: [j("Bunga", "subject"), j(" sudah diletakkan", "action"), j(" di atas meja.", "location")],
      },
      {
        label: "Langkah 3 · Jadwal di dinding",
        japanese: [j("壁に", "location"), j(" 予定が", "subject"), j(" 書いてあります。", "action")],
        translation: [j("Jadwal", "subject"), j(" sudah tertulis", "action"), j(" di dinding.", "location")],
      },
      {
        label: "Langkah 4 · Kursi di ruang rapat",
        japanese: [j("会議室に", "location"), j(" 椅子が", "subject"), j(" 並べてあります。", "action")],
        translation: [j("Kursi-kursi", "subject"), j(" sudah disusun", "action"), j(" di ruang rapat.", "location")],
      },
    ],
  },

  // Bab 30 — N は Vて あります
  "30:1": {
    intro: "Jadikan benda hasil persiapan sebagai topik dengan は.",
    steps: [
      {
        label: "Langkah 1 · Peta di dinding",
        reuse: ["Bab 30"],
        japanese: [j("地図は", "topic"), j(" 壁に", "location"), j(" 貼ってあります。", "action")],
        translation: [j("Petanya", "topic"), j(" sudah ditempel", "action"), j(" di dinding.", "location")],
      },
      {
        label: "Langkah 2 · Dokumen di meja",
        japanese: [j("資料は", "topic"), j(" テーブルの", "modifier"), j(" 上に", "location"), j(" 置いてあります。", "action")],
        translation: [j("Dokumennya", "topic"), j(" sudah diletakkan", "action"), j(" di atas meja.", "location")],
      },
      {
        label: "Langkah 3 · Kursi sudah disusun",
        japanese: [j("会議室の", "modifier"), j(" 椅子は", "topic"), j(" もう", "time"), j(" 並べてあります。", "action")],
        translation: [j("Kursi-kursi", "topic"), j(" ruang rapat", "modifier"), j(" sudah", "time"), j(" disusun.", "action")],
      },
      {
        label: "Langkah 4 · Nama tertulis di sini",
        japanese: [j("名前は", "topic"), j(" ここに", "location"), j(" 書いてあります。", "action")],
        translation: [j("Namanya", "topic"), j(" sudah tertulis", "action"), j(" di sini.", "location")],
      },
    ],
  },

  // Bab 30 — Vて おきます (persiapan)
  "30:2": {
    intro: "Vて + おきます menyatakan melakukan sesuatu lebih dulu sebagai persiapan.",
    steps: [
      {
        label: "Langkah 1 · Memesan hotel sebelum perjalanan",
        reuse: ["Bab 18", "Bab 30"],
        japanese: [j("旅行の", "time"), j(" 前に", "relation"), j(" ホテルを", "object"), j(" 予約しておきます。", "action")],
        translation: [j("Sebelum", "relation"), j(" perjalanan,", "time"), j(" saya", "complement"), j(" akan memesan", "action"), j(" hotel", "object"), j(" terlebih dahulu.", "relation")],
      },
      {
        label: "Langkah 2 · Memfotokopi dokumen",
        japanese: [j("会議の", "modifier"), j(" 資料を", "object"), j(" コピーしておきます。", "action")],
        translation: [j("Saya", "complement"), j(" akan memfotokopi", "action"), j(" dokumen rapat", "object"), j(" sebagai persiapan.", "relation")],
      },
      {
        label: "Langkah 3 · Membeli tiket sebelum dinas",
        reuse: ["Bab 12"],
        japanese: [j("出張の", "time"), j(" 前に", "relation"), j(" 切符を", "object"), j(" 買っておきました。", "action")],
        translation: [j("Saya", "complement"), j(" sudah membeli", "action"), j(" tiket", "object"), j(" sebelum", "relation"), j(" perjalanan dinas.", "time")],
      },
      {
        label: "Langkah 4 · Menyiapkan makanan",
        japanese: [j("明日", "time"), j(" 食べる", "modifier"), j(" 食べ物を", "object"), j(" 用意しておきます。", "action")],
        translation: [j("Saya", "complement"), j(" menyiapkan", "action"), j(" makanan", "object"), j(" yang akan dimakan", "modifier"), j(" besok", "time"), j(" terlebih dahulu.", "relation")],
      },
    ],
  },

  // Bab 30 — Vて おきます (membiarkan)
  "30:3": {
    intro: "Vて + おきます juga bisa berarti membiarkan keadaan tetap seperti itu.",
    steps: [
      {
        label: "Langkah 1 · Biarkan jendela terbuka",
        reuse: ["Bab 30", "Bab 14"],
        japanese: [j("窓を", "object"), j(" 開けておいてください。", "action")],
        translation: [j("Tolong", "polite"), j(" biarkan", "action"), j(" jendelanya", "object"), j(" tetap terbuka.", "action")],
      },
      {
        label: "Langkah 2 · Biarkan barang di sana",
        japanese: [j("その", "modifier"), j(" 荷物は", "topic"), j(" そこに", "location"), j(" 置いておいてください。", "action")],
        translation: [j("Tolong", "polite"), j(" biarkan", "action"), j(" barang", "topic"), j(" itu", "modifier"), j(" tetap diletakkan", "action"), j(" di sana.", "location")],
      },
      {
        label: "Langkah 3 · Masih dipakai setelah rapat",
        reuse: ["Bab 16"],
        japanese: [j("会議の", "time"), j(" 後で", "time"), j(" 使いますから、", "reason"), j(" 机の", "modifier"), j(" 上に", "location"), j(" 出しておきます。", "action")],
        translation: [j("Karena", "reason"), j(" akan digunakan", "action"), j(" setelah rapat,", "time"), j(" saya", "complement"), j(" biarkan", "action"), j(" benda itu", "object"), j(" tetap dikeluarkan", "action"), j(" di atas meja.", "location")],
      },
      {
        label: "Langkah 4 · Jangan tutup pintu",
        reuse: ["Bab 17"],
        japanese: [j("まだ", "relation"), j(" 使いますから、", "reason"), j(" ドアを", "object"), j(" 閉めないでおいてください。", "action")],
        translation: [j("Karena", "reason"), j(" masih", "relation"), j(" akan digunakan,", "action"), j(" tolong", "polite"), j(" jangan", "qmark"), j(" tutup", "action"), j(" pintunya.", "object")],
      },
    ],
  },

  // Bab 30 — まだ + positif／negatif
  "30:4": {
    intro: "まだ dengan kalimat positif berarti masih, dengan negatif berarti belum.",
    steps: [
      {
        label: "Langkah 1 · Masih ada waktu",
        reuse: ["Bab 10"],
        japanese: [j("まだ", "relation"), j(" 時間が", "subject"), j(" あります。", "action")],
        translation: [j("Masih", "relation"), j(" ada", "action"), j(" waktu.", "subject")],
      },
      {
        label: "Langkah 2 · Hujan masih turun",
        reuse: ["Bab 14"],
        japanese: [j("雨は", "subject"), j(" まだ", "relation"), j(" 降っています。", "action")],
        translation: [j("Hujan", "subject"), j(" masih", "relation"), j(" turun.", "action")],
      },
      {
        label: "Langkah 3 · PR belum selesai",
        japanese: [j("宿題は", "topic"), j(" まだ", "relation"), j(" 終わっていません。", "action")],
        translation: [j("PR-nya", "topic"), j(" belum", "relation"), j(" selesai.", "action")],
      },
      {
        label: "Langkah 4 · Tanaka belum datang",
        reuse: ["Bab 1"],
        japanese: [j("田中さんは", "topic"), j(" まだ", "relation"), j(" 来ていません。", "action")],
        translation: [j("Tanaka", "topic"), j(" belum", "relation"), j(" datang.", "action")],
      },
    ],
  },

  // ===== Bab 31–40 =====

  // Bab 31 — V意向形
  "31:0": {
    intro: "Bentuk volisional dipakai untuk mengajak atau mengambil keputusan spontan.",
    steps: [
      {
        label: "Langkah 1 · Ajak makan siang",
        reuse: ["Bab 6", "Bab 4"],
        japanese: [j("いっしょに", "relation"), j(" 昼ご飯を", "object"), j(" 食べよう。", "action")],
        translation: [j("Ayo", "relation"), j(" kita", "complement"), j(" makan siang", "action"), j(" bersama.", "relation")],
      },
      {
        label: "Langkah 2 · Ajak istirahat",
        japanese: [j("少し", "quantity"), j(" 休もう。", "action")],
        translation: [j("Ayo", "relation"), j(" kita", "complement"), j(" istirahat", "action"), j(" sebentar.", "quantity")],
      },
      {
        label: "Langkah 3 · Ajak berjalan ke stasiun",
        reuse: ["Bab 5"],
        japanese: [j("駅まで", "destination"), j(" 歩こう。", "action")],
        translation: [j("Ayo", "relation"), j(" kita", "complement"), j(" berjalan", "action"), j(" sampai stasiun.", "destination")],
      },
      {
        label: "Langkah 4 · Keputusan spontan",
        japanese: [j("今日は", "time"), j(" わたしが", "subject"), j(" 料理しよう。", "action")],
        translation: [j("Hari ini", "time"), j(" biar", "relation"), j(" saya", "subject"), j(" yang memasak.", "action")],
      },
    ],
  },

  // Bab 31 — V意向形 + と 思っています
  "31:1": {
    intro: "Bentuk volisional + と思っています menyatakan rencana/niat yang sudah dipikirkan.",
    steps: [
      {
        label: "Langkah 1 · Rencana belajar di Jepang",
        reuse: ["Bab 21"],
        japanese: [j("来年、", "time"), j("日本へ", "destination"), j(" 留学しようと", "action"), j(" 思っています。", "predicate")],
        translation: [j("Tahun depan,", "time"), j(" saya", "complement"), j(" sedang berencana", "predicate"), j(" belajar", "action"), j(" di Jepang.", "destination")],
      },
      {
        label: "Langkah 2 · Rencana mendirikan perusahaan",
        japanese: [j("将来、", "time"), j(" 自分の", "modifier"), j(" 会社を", "object"), j(" 作ろうと", "action"), j(" 思っています。", "predicate")],
        translation: [j("Pada masa depan,", "time"), j(" saya", "complement"), j(" berniat", "predicate"), j(" mendirikan", "action"), j(" perusahaan", "object"), j(" sendiri.", "modifier")],
      },
      {
        label: "Langkah 3 · Rencana belajar lebih giat",
        reuse: ["Bab 11"],
        japanese: [j("日本語を", "object"), j(" もっと", "quantity"), j(" 勉強しようと", "action"), j(" 思っています。", "predicate")],
        translation: [j("Saya", "complement"), j(" sedang berencana", "predicate"), j(" belajar", "action"), j(" bahasa Jepang", "object"), j(" lebih giat.", "quantity")],
      },
      {
        label: "Langkah 4 · Rencana lari setiap pagi",
        japanese: [j("来月から", "time"), j(" 毎朝", "time"), j(" 走ろうと", "action"), j(" 思っています。", "predicate")],
        translation: [j("Mulai bulan depan,", "time"), j(" saya", "complement"), j(" berniat", "predicate"), j(" berlari", "action"), j(" setiap pagi.", "time")],
      },
    ],
  },

  // Bab 31 — まだ Vていません
  "31:2": {
    intro: "まだ + Vて + いません menyatakan belum melakukan sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Sudah menyerahkan laporan?",
        reuse: ["Bab 30", "Bab 15"],
        japanese: [j("レポートは", "topic"), j(" もう", "time"), j(" 出しましたか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" laporannya", "topic"), j(" sudah", "time"), j(" diserahkan?", "action")],
      },
      {
        label: "Langkah 2 · Jawaban belum",
        japanese: [j("いいえ、", "relation"), j("まだ", "relation"), j(" 出していません。", "action")],
        translation: [j("Belum,", "relation"), j(" saya", "complement"), j(" belum", "relation"), j(" menyerahkannya.", "action")],
      },
      {
        label: "Langkah 3 · Belum makan siang",
        japanese: [j("昼ご飯を", "object"), j(" まだ", "relation"), j(" 食べていません。", "action")],
        translation: [j("Saya", "complement"), j(" belum", "relation"), j(" makan", "action"), j(" siang.", "object")],
      },
      {
        label: "Langkah 4 · PR belum selesai",
        japanese: [j("宿題は", "topic"), j(" まだ", "relation"), j(" 終わっていません。", "action")],
        translation: [j("PR-nya", "topic"), j(" belum", "relation"), j(" selesai.", "action")],
      },
    ],
  },

  // Bab 31 — V辞書形／Vない + つもりです
  "31:3": {
    intro: "つもりです menyatakan niat pribadi, dengan bentuk kamus atau bentuk negatif.",
    steps: [
      {
        label: "Langkah 1 · Niat masuk universitas",
        reuse: ["Bab 20"],
        japanese: [j("来年、", "time"), j("大学に", "destination"), j(" 入る", "modifier"), j(" つもりです。", "predicate")],
        translation: [j("Tahun depan,", "time"), j(" saya", "complement"), j(" berniat", "predicate"), j(" masuk", "action"), j(" universitas.", "destination")],
      },
      {
        label: "Langkah 2 · Niat tidak membeli mobil",
        reuse: ["Bab 4"],
        japanese: [j("今年は", "time"), j(" 車を", "object"), j(" 買わない", "modifier"), j(" つもりです。", "predicate")],
        translation: [j("Tahun ini", "time"), j(" saya", "complement"), j(" berniat", "predicate"), j(" tidak membeli", "action"), j(" mobil.", "object")],
      },
      {
        label: "Langkah 3 · Niat istirahat di rumah",
        japanese: [j("週末は", "time"), j(" 家で", "location"), j(" ゆっくり", "method"), j(" 休む", "modifier"), j(" つもりです。", "predicate")],
        translation: [j("Akhir pekan ini", "time"), j(" saya", "complement"), j(" berniat", "predicate"), j(" beristirahat", "action"), j(" santai", "method"), j(" di rumah.", "location")],
      },
      {
        label: "Langkah 4 · Niat berhenti minum alkohol",
        japanese: [j("もう", "time"), j(" お酒は", "object"), j(" 飲まない", "modifier"), j(" つもりです。", "predicate")],
        translation: [j("Saya", "complement"), j(" berniat", "predicate"), j(" tidak minum", "action"), j(" alkohol", "object"), j(" lagi.", "time")],
      },
    ],
  },

  // Bab 31 — V辞書形／Nの + 予定です
  "31:4": {
    intro: "予定です menyatakan jadwal atau rencana yang sudah ditetapkan.",
    steps: [
      {
        label: "Langkah 1 · Dinas ke Osaka",
        reuse: ["Bab 5"],
        japanese: [j("来月、", "time"), j("大阪へ", "destination"), j(" 出張する", "modifier"), j(" 予定です。", "predicate")],
        translation: [j("Bulan depan,", "time"), j(" saya", "complement"), j(" dijadwalkan", "predicate"), j(" melakukan perjalanan dinas", "action"), j(" ke Osaka.", "destination")],
      },
      {
        label: "Langkah 2 · Rapat pukul tiga",
        japanese: [j("会議は", "topic"), j(" 三時の", "time"), j(" 予定です。", "predicate")],
        translation: [j("Rapat", "topic"), j(" dijadwalkan", "predicate"), j(" pukul tiga.", "time")],
      },
      {
        label: "Langkah 3 · Pesawat tiba",
        reuse: ["Bab 5"],
        japanese: [j("飛行機は", "topic"), j(" 午後六時に", "time"), j(" 到着する", "modifier"), j(" 予定です。", "predicate")],
        translation: [j("Pesawat", "topic"), j(" dijadwalkan", "predicate"), j(" tiba", "action"), j(" pukul enam sore.", "time")],
      },
      {
        label: "Langkah 4 · Pemeriksaan kesehatan",
        japanese: [j("来週は", "time"), j(" 健康診断の", "subject"), j(" 予定です。", "predicate")],
        translation: [j("Minggu depan", "time"), j(" dijadwalkan", "predicate"), j(" ada", "action"), j(" pemeriksaan kesehatan.", "subject")],
      },
    ],
  },

  // Bab 31 — V意向形 + か
  "31:5": {
    intro: "Bentuk volisional + か dipakai untuk mengusulkan atau bertanya dengan halus.",
    steps: [
      {
        label: "Langkah 1 · Usul pulang",
        reuse: ["Bab 31"],
        japanese: [j("そろそろ", "time"), j(" 帰ろうか。", "qmark")],
        translation: [j("Bagaimana kalau", "question"), j(" kita", "complement"), j(" pulang", "action"), j(" sebentar lagi?", "time")],
      },
      {
        label: "Langkah 2 · Usul istirahat",
        japanese: [j("少し", "quantity"), j(" 休もうか。", "qmark")],
        translation: [j("Bagaimana kalau", "question"), j(" kita", "complement"), j(" istirahat", "action"), j(" sebentar?", "quantity")],
      },
      {
        label: "Langkah 3 · Menawarkan bantuan",
        reuse: ["Bab 14"],
        japanese: [j("荷物を", "object"), j(" 持とうか。", "qmark")],
        translation: [j("Perlukah", "question"), j(" saya", "complement"), j(" bawakan", "action"), j(" barangnya?", "object")],
      },
      {
        label: "Langkah 4 · Usul membuka jendela",
        japanese: [j("窓を", "object"), j(" 開けようか。", "qmark")],
        translation: [j("Bagaimana kalau", "question"), j(" saya", "complement"), j(" buka", "action"), j(" jendelanya?", "object")],
      },
    ],
  },

  // Bab 32 — Vた／Vない + ほうがいいです
  "32:0": {
    intro: "ほうがいいです dipakai untuk memberi saran; bentuk た untuk saran positif, bentuk ない untuk saran negatif.",
    steps: [
      {
        label: "Langkah 1 · Karena demam",
        reuse: ["Bab 16", "Bab 14"],
        japanese: [j("熱が", "subject"), j(" ありますから、", "reason"), j("病院へ", "destination"), j(" 行ったほうがいいです。", "action")],
        translation: [j("Karena", "reason"), j(" demam,", "subject"), j(" sebaiknya", "relation"), j(" pergi", "action"), j(" ke rumah sakit.", "destination")],
      },
      {
        label: "Langkah 2 · Karena lelah",
        japanese: [j("疲れているなら、", "reason"), j("早く", "time"), j(" 寝たほうがいいです。", "action")],
        translation: [j("Karena", "reason"), j(" sedang lelah,", "predicate"), j(" sebaiknya", "relation"), j(" tidur", "action"), j(" lebih awal.", "time")],
      },
      {
        label: "Langkah 3 · Saran negatif",
        reuse: ["Bab 17"],
        japanese: [j("体に", "relation"), j(" 悪いですから、", "reason"), j("たばこを", "object"), j(" 吸わないほうがいいです。", "action")],
        translation: [j("Karena", "reason"), j(" buruk", "predicate"), j(" bagi tubuh,", "relation"), j(" sebaiknya", "relation"), j(" jangan", "qmark"), j(" merokok.", "action")],
      },
      {
        label: "Langkah 4 · Gabung dengan dugaan",
        reuse: ["Bab 32"],
        japanese: [j("雨が", "subject"), j(" 降るかもしれませんから、", "reason"), j("出かけないほうがいいですよ。", "action")],
        translation: [j("Mungkin", "relation"), j(" akan hujan,", "subject"), j(" jadi", "reason"), j(" sebaiknya", "relation"), j(" jangan", "qmark"), j(" pergi keluar.", "action")],
      },
    ],
  },

  // Bab 32 — 普通形 + でしょう
  "32:1": {
    intro: "Bentuk biasa + でしょう menyatakan perkiraan yang cukup yakin.",
    steps: [
      {
        label: "Langkah 1 · Perkiraan salju",
        reuse: ["Bab 20"],
        japanese: [j("明日は", "time"), j(" 雪が", "subject"), j(" 降るでしょう。", "predicate")],
        translation: [j("Besok", "time"), j(" sepertinya", "relation"), j(" akan turun", "action"), j(" salju.", "subject")],
      },
      {
        label: "Langkah 2 · Perkiraan tidak datang",
        japanese: [j("田中さんは", "topic"), j(" 今日", "time"), j(" 来ないでしょう。", "predicate")],
        translation: [j("Tanaka", "topic"), j(" sepertinya", "relation"), j(" tidak akan datang", "action"), j(" hari ini.", "time")],
      },
      {
        label: "Langkah 3 · Perkiraan soal sulit",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 問題は", "topic"), j(" 難しいでしょう。", "predicate")],
        translation: [j("Soal", "topic"), j(" ini", "modifier"), j(" sepertinya", "relation"), j(" sulit.", "predicate")],
      },
      {
        label: "Langkah 4 · Perkiraan tidak panas",
        japanese: [j("明日は", "time"), j(" 暑くないでしょう。", "predicate")],
        translation: [j("Besok", "time"), j(" sepertinya", "relation"), j(" tidak panas.", "predicate")],
      },
    ],
  },

  // Bab 32 — 普通形 + かもしれません
  "32:2": {
    intro: "かもしれません menyatakan kemungkinan yang lebih tidak pasti daripada でしょう.",
    steps: [
      {
        label: "Langkah 1 · Mungkin hujan sore",
        japanese: [j("午後から", "time"), j(" 雨が", "subject"), j(" 降るかもしれません。", "predicate")],
        translation: [j("Mungkin", "relation"), j(" hujan", "subject"), j(" akan turun", "action"), j(" mulai sore.", "time")],
      },
      {
        label: "Langkah 2 · Mungkin sudah pulang",
        reuse: ["Bab 19"],
        japanese: [j("田中さんは", "topic"), j(" もう", "time"), j(" 帰ったかもしれません。", "predicate")],
        translation: [j("Tanaka", "topic"), j(" mungkin", "relation"), j(" sudah", "time"), j(" pulang.", "action")],
      },
      {
        label: "Langkah 3 · Mungkin mahal",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 薬は", "topic"), j(" 高いかもしれません。", "predicate")],
        translation: [j("Obat", "topic"), j(" ini", "modifier"), j(" mungkin", "relation"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 4 · Mungkin tidak terlalu dingin",
        japanese: [j("明日は", "time"), j(" あまり", "quantity"), j(" 寒くないかもしれません。", "predicate")],
        translation: [j("Besok", "time"), j(" mungkin", "relation"), j(" tidak terlalu", "quantity"), j(" dingin.", "predicate")],
      },
    ],
  },

  // Bab 32 — 数量／期間 + で
  "32:3": {
    intro: "Partikel で setelah jumlah/waktu menyatakan total, batas waktu, atau jumlah pelaku.",
    steps: [
      {
        label: "Langkah 1 · Selesai dalam tiga jam",
        reuse: ["Bab 11"],
        japanese: [j("この", "modifier"), j(" 仕事は", "topic"), j(" 三時間で", "time"), j(" 終わります。", "action")],
        translation: [j("Pekerjaan", "topic"), j(" ini", "modifier"), j(" selesai", "action"), j(" dalam waktu tiga jam.", "time")],
      },
      {
        label: "Langkah 2 · Total anggota keluarga",
        japanese: [j("家族は", "topic"), j(" 全員で", "quantity"), j(" 五人です。", "predicate")],
        translation: [j("Jumlah anggota keluarga", "topic"), j(" kami", "complement"), j(" semuanya", "quantity"), j(" lima orang.", "predicate")],
      },
      {
        label: "Langkah 3 · Harga sepeda",
        reuse: ["Bab 4"],
        japanese: [j("この", "modifier"), j(" 自転車を", "object"), j(" 一万円で", "quantity"), j(" 買いました。", "action")],
        translation: [j("Saya", "complement"), j(" membeli", "action"), j(" sepeda", "object"), j(" ini", "modifier"), j(" seharga 10.000 yen.", "quantity")],
      },
      {
        label: "Langkah 4 · Bertiga berwisata",
        reuse: ["Bab 13"],
        japanese: [j("三人で", "quantity"), j(" 旅行に", "relation"), j(" 行きます。", "action")],
        translation: [j("Kami", "complement"), j(" bertiga", "quantity"), j(" pergi", "action"), j(" berwisata.", "relation")],
      },
    ],
  },

  // Bab 33 — V命令形
  "33:0": {
    intro: "Bentuk perintah dipakai untuk perintah tegas, misalnya dalam keadaan darurat.",
    steps: [
      {
        label: "Langkah 1 · Peringatan bahaya",
        japanese: [j("危ない！", "predicate"), j("逃げろ！", "action")],
        translation: [j("Bahaya!", "predicate"), j(" Lari!", "action")],
      },
      {
        label: "Langkah 2 · Perintah berlari",
        reuse: ["Bab 14"],
        japanese: [j("早く", "quantity"), j(" 走れ！", "action")],
        translation: [j("Cepat", "quantity"), j(" lari!", "action")],
      },
      {
        label: "Langkah 3 · Lihat ke depan",
        japanese: [j("前を", "object"), j(" 見ろ！", "action")],
        translation: [j("Lihat", "action"), j(" ke depan!", "object")],
      },
      {
        label: "Langkah 4 · Bicara keras",
        reuse: ["Bab 8"],
        japanese: [j("大きな", "modifier"), j(" 声で", "method"), j(" 話せ！", "action")],
        translation: [j("Bicaralah", "action"), j(" dengan suara", "method"), j(" keras!", "modifier")],
      },
    ],
    note: "Kelompok I: ubah bunyi terakhir ke baris え (走る→走れ). Kelompok II: tambah ろ (見る→見ろ). Kelompok III: する→しろ, 来る→来い.",
  },

  // Bab 33 — V辞書形 + な
  "33:1": {
    intro: "Bentuk kamus + な adalah larangan tegas.",
    steps: [
      {
        label: "Langkah 1 · Jangan masuk",
        reuse: ["Bab 33"],
        japanese: [j("ここに", "destination"), j(" 入るな。", "action")],
        translation: [j("Jangan", "qmark"), j(" masuk", "action"), j(" ke sini.", "destination")],
      },
      {
        label: "Langkah 2 · Karena berbahaya",
        reuse: ["Bab 16"],
        japanese: [j("危険ですから、", "reason"), j("触るな。", "action")],
        translation: [j("Berbahaya,", "reason"), j(" jadi", "relation"), j(" jangan", "qmark"), j(" sentuh.", "action")],
      },
      {
        label: "Langkah 3 · Jangan memfoto",
        reuse: ["Bab 4"],
        japanese: [j("写真を", "object"), j(" 撮るな。", "action")],
        translation: [j("Jangan", "qmark"), j(" mengambil foto.", "action")],
      },
      {
        label: "Langkah 4 · Jangan berenang",
        reuse: ["Bab 5"],
        japanese: [j("ここで", "location"), j(" 泳ぐな。", "action")],
        translation: [j("Jangan", "qmark"), j(" berenang", "action"), j(" di sini.", "location")],
      },
    ],
  },

  // Bab 33 — 「～」と 書いてあります
  "33:2": {
    intro: "Pola と書いてあります menyatakan tulisan yang terpasang; 何と読みますか menanyakan cara baca.",
    steps: [
      {
        label: "Langkah 1 · Tulisan larangan merokok",
        reuse: ["Bab 30"],
        japanese: [j("ここに", "location"), j("「禁煙」", "relation"), j("と", "relation"), j(" 書いてあります。", "action")],
        translation: [j("Di sini", "location"), j(" tertulis", "action"), j(" “dilarang merokok”.", "relation")],
      },
      {
        label: "Langkah 2 · Tanya cara baca kanji",
        reuse: ["Bab 3"],
        japanese: [j("この", "modifier"), j(" 漢字は", "topic"), j(" 何と", "question"), j(" 読みますか。", "qmark")],
        translation: [j("Kanji", "topic"), j(" ini", "modifier"), j(" dibaca", "action"), j(" apa?", "question")],
      },
      {
        label: "Langkah 3 · Jawab cara baca",
        japanese: [j("「入口」", "relation"), j("と", "relation"), j(" 読みます。", "action")],
        translation: [j("Dibaca", "action"), j(" “iriguchi”", "relation"), j(" (pintu masuk).", "complement")],
      },
      {
        label: "Langkah 4 · Tulisan di pintu",
        japanese: [j("ドアに", "location"), j("「押す」", "relation"), j("と", "relation"), j(" 書いてあります。", "action")],
        translation: [j("Di pintu", "location"), j(" tertulis", "action"), j(" “dorong”.", "relation")],
      },
    ],
  },

  // Bab 33 — ～という意味です
  "33:3": {
    intro: "という意味です dipakai untuk menjelaskan arti kata, tanda, atau kalimat.",
    steps: [
      {
        label: "Langkah 1 · Arti rambu",
        japanese: [j("この", "modifier"), j(" 標識は", "topic"), j("「駐車禁止」", "relation"), j("という 意味です。", "predicate")],
        translation: [j("Rambu", "topic"), j(" ini", "modifier"), j(" berarti", "predicate"), j(" “dilarang parkir”.", "relation")],
      },
      {
        label: "Langkah 2 · Arti larangan masuk",
        japanese: [j("「立入禁止」は", "topic"), j("「入るな」", "relation"), j("という 意味です。", "predicate")],
        translation: [j("“Tachiiri kinshi”", "topic"), j(" berarti", "predicate"), j(" “jangan masuk”.", "relation")],
      },
      {
        label: "Langkah 3 · Tanya arti kata",
        reuse: ["Bab 3"],
        japanese: [j("この", "modifier"), j(" 言葉は", "topic"), j(" どういう", "question"), j(" 意味ですか。", "qmark")],
        translation: [j("Apa", "question"), j(" arti", "predicate"), j(" kata", "topic"), j(" ini?", "modifier")],
      },
      {
        label: "Langkah 4 · Arti larangan merokok",
        reuse: ["Bab 15"],
        japanese: [j("「禁煙」は", "topic"), j("たばこを 吸ってはいけない", "relation"), j("という 意味です。", "predicate")],
        translation: [j("“Kin'en”", "topic"), j(" berarti", "predicate"), j(" tidak boleh merokok.", "relation")],
      },
    ],
  },

  // Bab 33 — 普通形 + と言っていました
  "33:4": {
    intro: "と言っていました menyampaikan kembali ucapan orang lain.",
    steps: [
      {
        label: "Langkah 1 · Tanaka bilang libur",
        reuse: ["Bab 21"],
        japanese: [j("田中さんは", "topic"), j(" 明日", "time"), j(" 休むと", "action"), j(" 言っていました。", "action")],
        translation: [j("Tanaka", "topic"), j(" mengatakan", "action"), j(" bahwa", "relation"), j(" besok", "time"), j(" dia", "complement"), j(" libur.", "action")],
      },
      {
        label: "Langkah 2 · Yamada bilang dinas",
        reuse: ["Bab 5"],
        japanese: [j("山田さんは", "topic"), j(" 来週", "time"), j(" 大阪へ", "destination"), j(" 出張すると", "action"), j(" 言っていました。", "action")],
        translation: [j("Yamada", "topic"), j(" mengatakan", "action"), j(" bahwa", "relation"), j(" minggu depan", "time"), j(" dia", "complement"), j(" akan dinas", "action"), j(" ke Osaka.", "destination")],
      },
      {
        label: "Langkah 3 · Guru bilang ujian sulit",
        reuse: ["Bab 8"],
        japanese: [j("先生は", "topic"), j(" 試験は", "subject"), j(" 難しいと", "predicate"), j(" 言っていました。", "action")],
        translation: [j("Guru", "topic"), j(" mengatakan", "action"), j(" bahwa", "relation"), j(" ujiannya", "subject"), j(" sulit.", "predicate")],
      },
      {
        label: "Langkah 4 · Ibu bilang sibuk",
        japanese: [j("母は", "topic"), j(" 今日は", "time"), j(" 忙しいと", "predicate"), j(" 言っていました。", "action")],
        translation: [j("Ibu", "topic"), j(" mengatakan", "action"), j(" bahwa", "relation"), j(" hari ini", "time"), j(" beliau", "complement"), j(" sibuk.", "predicate")],
      },
    ],
  },

  // Bab 34 — Vた形／Nの + とおりに
  "34:0": {
    intro: "とおりに berarti sesuai dengan atau persis seperti.",
    steps: [
      {
        label: "Langkah 1 · Sesuai ucapan guru",
        reuse: ["Bab 19", "Bab 14"],
        japanese: [j("先生が", "subject"), j(" 言った", "modifier"), j(" とおりに、", "relation"), j("書いてください。", "action")],
        translation: [j("Tolong", "polite"), j(" tulis", "action"), j(" sesuai dengan", "relation"), j(" yang dikatakan", "modifier"), j(" guru.", "subject")],
      },
      {
        label: "Langkah 2 · Sesuai petunjuk",
        japanese: [j("説明書の", "modifier"), j(" とおりに、", "relation"), j("機械を", "object"), j(" 組み立てます。", "action")],
        translation: [j("Saya", "complement"), j(" merakit", "action"), j(" mesin", "object"), j(" sesuai", "relation"), j(" petunjuk.", "modifier")],
      },
      {
        label: "Langkah 3 · Seperti yang saya lakukan",
        japanese: [j("わたしが", "subject"), j(" した", "modifier"), j(" とおりに、", "relation"), j("やってください。", "action")],
        translation: [j("Tolong", "polite"), j(" lakukan", "action"), j(" persis seperti", "relation"), j(" yang saya", "subject"), j(" lakukan.", "modifier")],
      },
      {
        label: "Langkah 4 · Sesuai yang tertulis di peta",
        japanese: [j("地図に", "location"), j(" 書かれた", "modifier"), j(" とおりに、", "relation"), j("歩きました。", "action")],
        translation: [j("Saya", "complement"), j(" berjalan", "action"), j(" sesuai dengan", "relation"), j(" yang tertulis", "modifier"), j(" di peta.", "location")],
      },
    ],
  },

  // Bab 34 — Vた形／Nの + あとで
  "34:1": {
    intro: "あとで menyatakan setelah suatu kegiatan selesai.",
    steps: [
      {
        label: "Langkah 1 · Setelah kerja",
        reuse: ["Bab 16", "Bab 19"],
        japanese: [j("仕事が", "subject"), j(" 終わった", "modifier"), j(" あとで、", "relation"), j("友達に", "object"), j(" 会います。", "action")],
        translation: [j("Setelah", "relation"), j(" pekerjaan", "subject"), j(" selesai,", "action"), j(" saya", "complement"), j(" bertemu", "action"), j(" teman.", "object")],
      },
      {
        label: "Langkah 2 · Setelah makan malam",
        japanese: [j("晩ご飯を", "object"), j(" 食べた", "modifier"), j(" あとで、", "relation"), j("宿題を", "object"), j(" します。", "action")],
        translation: [j("Setelah", "relation"), j(" makan", "action"), j(" malam,", "object"), j(" saya", "complement"), j(" mengerjakan", "action"), j(" PR.", "object")],
      },
      {
        label: "Langkah 3 · Setelah kelas",
        reuse: ["Bab 5"],
        japanese: [j("授業の", "modifier"), j(" あとで、", "relation"), j("図書館へ", "destination"), j(" 行きます。", "action")],
        translation: [j("Setelah", "relation"), j(" kelas,", "modifier"), j(" saya", "complement"), j(" pergi", "action"), j(" ke perpustakaan.", "destination")],
      },
      {
        label: "Langkah 4 · Setelah datang ke Jepang",
        japanese: [j("日本へ", "destination"), j(" 来た", "modifier"), j(" あとで、", "relation"), j("日本語を", "object"), j(" 勉強し始めました。", "action")],
        translation: [j("Setelah", "relation"), j(" datang", "action"), j(" ke Jepang,", "destination"), j(" saya", "complement"), j(" mulai belajar", "action"), j(" bahasa Jepang.", "object")],
      },
    ],
  },

  // Bab 34 — Vて、V2 (cara/keadaan)
  "34:2": {
    intro: "Bentuk て bisa menyatakan cara atau keadaan saat melakukan tindakan kedua.",
    steps: [
      {
        label: "Langkah 1 · Makan dengan sumpit",
        reuse: ["Bab 28"],
        japanese: [j("はしを", "object"), j(" 使って、", "method"), j("ご飯を", "object"), j(" 食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan", "action"), j(" nasi", "object"), j(" dengan", "method"), j(" menggunakan", "action"), j(" sumpit.", "object")],
      },
      {
        label: "Langkah 2 · Membaca dengan kacamata",
        japanese: [j("めがねを", "object"), j(" かけて、", "method"), j("本を", "object"), j(" 読みます。", "action")],
        translation: [j("Saya", "complement"), j(" membaca", "action"), j(" buku", "object"), j(" dengan", "method"), j(" memakai", "action"), j(" kacamata.", "object")],
      },
      {
        label: "Langkah 3 · Kopi ditambah gula",
        japanese: [j("砂糖を", "object"), j(" 入れて、", "method"), j("コーヒーを", "object"), j(" 飲みます。", "action")],
        translation: [j("Saya", "complement"), j(" minum", "action"), j(" kopi", "object"), j(" dengan", "method"), j(" menambahkan", "action"), j(" gula.", "object")],
      },
      {
        label: "Langkah 4 · Belajar sambil dengar musik",
        reuse: ["Bab 28"],
        japanese: [j("音楽を", "object"), j(" 聞いて、", "method"), j("勉強します。", "action")],
        translation: [j("Saya", "complement"), j(" belajar", "action"), j(" sambil", "method"), j(" mendengarkan", "action"), j(" musik.", "object")],
      },
    ],
  },

  // Bab 34 — Vないで、V2
  "34:3": {
    intro: "Vないで + V2 menunjukkan tindakan kedua dilakukan tanpa tindakan pertama.",
    steps: [
      {
        label: "Langkah 1 · Pergi tanpa sarapan",
        reuse: ["Bab 17", "Bab 5"],
        japanese: [j("朝ご飯を", "object"), j(" 食べないで、", "relation"), j("学校へ", "destination"), j(" 行きました。", "action")],
        translation: [j("Saya", "complement"), j(" pergi", "action"), j(" ke sekolah", "destination"), j(" tanpa", "relation"), j(" sarapan.", "action")],
      },
      {
        label: "Langkah 2 · Membaca kanji tanpa kamus",
        japanese: [j("辞書を", "object"), j(" 使わないで、", "relation"), j("漢字を", "object"), j(" 読みました。", "action")],
        translation: [j("Saya", "complement"), j(" membaca", "action"), j(" kanji", "object"), j(" tanpa", "relation"), j(" menggunakan", "action"), j(" kamus.", "object")],
      },
      {
        label: "Langkah 3 · Tertidur tanpa mematikan lampu",
        reuse: ["Bab 29"],
        japanese: [j("電気を", "object"), j(" 消さないで、", "relation"), j("寝てしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" tertidur", "action"), j(" tanpa", "relation"), j(" mematikan", "action"), j(" lampu.", "object")],
      },
      {
        label: "Langkah 4 · Keluar tanpa payung",
        japanese: [j("傘を", "object"), j(" 持たないで、", "relation"), j("出かけました。", "action")],
        translation: [j("Saya", "complement"), j(" pergi keluar", "action"), j(" tanpa", "relation"), j(" membawa", "action"), j(" payung.", "object")],
      },
    ],
  },

  // Bab 34 — V辞書形／Vてある + とおりに
  "34:4": {
    intro: "とおりに juga bisa mengikuti bentuk kamus atau keadaan てあります.",
    steps: [
      {
        label: "Langkah 1 · Sesuai yang guru katakan",
        reuse: ["Bab 34"],
        japanese: [j("先生が", "subject"), j(" 言う", "modifier"), j(" とおりに、", "relation"), j("答えてください。", "action")],
        translation: [j("Tolong", "polite"), j(" jawab", "action"), j(" sesuai dengan", "relation"), j(" yang dikatakan", "modifier"), j(" guru.", "subject")],
      },
      {
        label: "Langkah 2 · Sesuai buku petunjuk",
        reuse: ["Bab 30"],
        japanese: [j("説明書に", "location"), j(" 書いてある", "modifier"), j(" とおりに、", "relation"), j("ボタンを", "object"), j(" 押してください。", "action")],
        translation: [j("Tolong", "polite"), j(" tekan", "action"), j(" tombol", "object"), j(" sesuai dengan", "relation"), j(" yang tertulis", "modifier"), j(" di buku petunjuk.", "location")],
      },
      {
        label: "Langkah 3 · Sesuai pesan ibu",
        japanese: [j("母が", "subject"), j(" いつも", "time"), j(" 言う", "modifier"), j(" とおりに、", "relation"), j("野菜を", "object"), j(" たくさん", "quantity"), j(" 食べます。", "action")],
        translation: [j("Saya", "complement"), j(" makan", "action"), j(" banyak", "quantity"), j(" sayur", "object"), j(" sesuai dengan", "relation"), j(" yang selalu", "time"), j(" dikatakan", "modifier"), j(" ibu.", "subject")],
      },
      {
        label: "Langkah 4 · Sesuai tulisan di dinding",
        japanese: [j("壁に", "location"), j(" 書いてある", "modifier"), j(" とおりに、", "relation"), j("ここに", "location"), j(" 名前を", "object"), j(" 書いてください。", "action")],
        translation: [j("Tolong", "polite"), j(" tulis", "action"), j(" nama", "object"), j(" di sini", "location"), j(" sesuai dengan", "relation"), j(" yang tertulis", "modifier"), j(" di dinding.", "location")],
      },
    ],
  },

  // Bab 35 — V条件形 (Vば)
  "35:0": {
    intro: "Bentuk ば menyatakan syarat: jika V, maka ...",
    steps: [
      {
        label: "Langkah 1 · Jika ada waktu",
        reuse: ["Bab 23"],
        japanese: [j("時間が", "subject"), j(" あれば、", "relation"), j("映画を", "object"), j(" 見ます。", "action")],
        translation: [j("Jika", "relation"), j(" ada", "action"), j(" waktu,", "subject"), j(" saya", "complement"), j(" akan menonton", "action"), j(" film.", "object")],
      },
      {
        label: "Langkah 2 · Jika musim semi",
        reuse: ["Bab 8"],
        japanese: [j("春に", "time"), j(" なれば、", "relation"), j("桜が", "subject"), j(" 咲きます。", "action")],
        translation: [j("Jika", "relation"), j(" musim semi", "time"), j(" tiba,", "action"), j(" bunga sakura", "subject"), j(" akan mekar.", "action")],
      },
      {
        label: "Langkah 3 · Jika tombol ditekan",
        japanese: [j("この", "modifier"), j(" ボタンを", "object"), j(" 押せば、", "relation"), j("ドアが", "subject"), j(" 開きます。", "action")],
        translation: [j("Jika", "relation"), j(" tombol", "object"), j(" ini", "modifier"), j(" ditekan,", "action"), j(" pintunya", "subject"), j(" akan terbuka.", "action")],
      },
      {
        label: "Langkah 4 · Jika berlatih setiap hari",
        reuse: ["Bab 11", "Bab 19"],
        japanese: [j("毎日", "time"), j(" 練習すれば、", "relation"), j("上手に", "predicate"), j(" なります。", "action")],
        translation: [j("Jika", "relation"), j(" berlatih", "action"), j(" setiap hari,", "time"), j(" kemampuan", "subject"), j(" akan meningkat.", "action")],
      },
    ],
    note: "Kelompok I: ubah bunyi terakhir ke baris え + ば (押す→押せば). Kelompok II: tambah れば. Kelompok III: する→すれば, 来る→来れば.",
  },

  // Bab 35 — Vない形 + なければ
  "35:1": {
    intro: "Bentuk negatif + ば menyatakan syarat negatif: jika tidak V, maka ...",
    steps: [
      {
        label: "Langkah 1 · Jika tidak bangun pukul enam",
        reuse: ["Bab 17", "Bab 5"],
        japanese: [j("六時に", "time"), j(" 起きなければ、", "relation"), j("会社に", "location"), j(" 遅れます。", "action")],
        translation: [j("Jika", "relation"), j(" tidak bangun", "action"), j(" pukul enam,", "time"), j(" saya", "complement"), j(" akan terlambat", "action"), j(" ke kantor.", "location")],
      },
      {
        label: "Langkah 2 · Jika tidak bergegas",
        reuse: ["Bab 27"],
        japanese: [j("急がなければ、", "relation"), j("電車に", "object"), j(" 間に合いません。", "action")],
        translation: [j("Jika", "relation"), j(" tidak bergegas,", "action"), j(" saya", "complement"), j(" tidak akan sempat", "action"), j(" naik kereta.", "object")],
      },
      {
        label: "Langkah 3 · Jika tidak belajar",
        japanese: [j("勉強しなければ、", "relation"), j("試験に", "object"), j(" 合格できません。", "action")],
        translation: [j("Jika", "relation"), j(" tidak belajar,", "action"), j(" saya", "complement"), j(" tidak bisa lulus", "action"), j(" ujian.", "object")],
      },
      {
        label: "Langkah 4 · Jika tidak minum obat",
        japanese: [j("薬を", "object"), j(" 飲まなければ、", "relation"), j("よく", "predicate"), j(" なりません。", "action")],
        translation: [j("Jika", "relation"), j(" tidak minum", "action"), j(" obat,", "object"), j(" kondisi", "subject"), j(" tidak akan membaik.", "action")],
      },
    ],
  },

  // Bab 35 — KS／N + なら
  "35:2": {
    intro: "Kata sifat い memakai ければ; kata sifat な dan kata benda memakai なら.",
    steps: [
      {
        label: "Langkah 1 · Jika cuaca bagus (KS-い)",
        reuse: ["Bab 8"],
        japanese: [j("天気が", "subject"), j(" よければ、", "relation"), j("散歩に", "relation"), j(" 行きます。", "action")],
        translation: [j("Jika", "relation"), j(" cuacanya", "subject"), j(" bagus,", "predicate"), j(" saya", "complement"), j(" akan berjalan-jalan.", "action")],
      },
      {
        label: "Langkah 2 · Jika murah",
        reuse: ["Bab 4"],
        japanese: [j("安ければ、", "relation"), j("この", "modifier"), j(" 靴を", "object"), j(" 買います。", "action")],
        translation: [j("Jika", "relation"), j(" murah,", "predicate"), j(" saya", "complement"), j(" akan membeli", "action"), j(" sepatu", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 3 · Jika waktunya cocok",
        reuse: ["Bab 6"],
        japanese: [j("都合が", "subject"), j(" よければ、", "relation"), j("明日", "time"), j(" 会いましょう。", "action")],
        translation: [j("Jika", "relation"), j(" waktunya", "subject"), j(" cocok,", "predicate"), j(" mari", "relation"), j(" bertemu", "action"), j(" besok.", "time")],
      },
      {
        label: "Langkah 4 · Jika tenang (KS-な)",
        reuse: ["Bab 13"],
        japanese: [j("静かなら、", "relation"), j("この", "modifier"), j(" 部屋を", "object"), j(" 借りたいです。", "action")],
        translation: [j("Jika", "relation"), j(" tenang,", "predicate"), j(" saya", "complement"), j(" ingin menyewa", "action"), j(" kamar", "object"), j(" ini.", "modifier")],
      },
    ],
  },

  // Bab 35 — 疑問詞 + V条件形 + いいですか
  "35:3": {
    intro: "Gabungkan kata tanya dengan bentuk ば + いいですか untuk meminta saran.",
    steps: [
      {
        label: "Langkah 1 · Ingin naik Skytree",
        reuse: ["Bab 26"],
        japanese: [j("東京スカイツリーに", "destination"), j(" 上りたいんですが、", "reason"), j("どう", "question"), j(" すればいいですか。", "qmark")],
        translation: [j("Saya", "complement"), j(" ingin naik", "action"), j(" ke Tokyo Skytree.", "destination"), j(" Sebaiknya", "relation"), j(" bagaimana?", "question")],
      },
      {
        label: "Langkah 2 · Cara membaca kanji",
        japanese: [j("この", "modifier"), j(" 漢字は", "topic"), j(" どう", "question"), j(" 読めばいいですか。", "qmark")],
        translation: [j("Bagaimana", "question"), j(" sebaiknya", "relation"), j(" cara membaca", "action"), j(" kanji", "topic"), j(" ini?", "modifier")],
      },
      {
        label: "Langkah 3 · Turun di mana",
        reuse: ["Bab 5"],
        japanese: [j("駅へは", "destination"), j(" どこで", "question"), j(" 降りればいいですか。", "qmark")],
        translation: [j("Di mana", "question"), j(" sebaiknya", "relation"), j(" saya", "complement"), j(" turun", "action"), j(" untuk ke stasiun?", "destination")],
      },
      {
        label: "Langkah 4 · Kapan menyerahkan formulir",
        japanese: [j("申込書は", "topic"), j(" いつ", "question"), j(" 出せばいいですか。", "qmark")],
        translation: [j("Kapan", "question"), j(" sebaiknya", "relation"), j(" saya", "complement"), j(" menyerahkan", "action"), j(" formulir pendaftaran?", "topic")],
      },
    ],
  },

  // Bab 35 — ～ば～ほど
  "35:4": {
    intro: "Semakin ... semakin ... dinyatakan dengan bentuk ば + bentuk kamus + ほど.",
    steps: [
      {
        label: "Langkah 1 · Semakin berlatih",
        reuse: ["Bab 35"],
        japanese: [j("練習すれば", "relation"), j(" するほど、", "relation"), j("上手に", "predicate"), j(" なります。", "action")],
        translation: [j("Semakin", "relation"), j(" banyak berlatih,", "action"), j(" semakin", "relation"), j(" mahir.", "predicate")],
      },
      {
        label: "Langkah 2 · Buku semakin menarik",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 本は", "topic"), j(" 読めば", "relation"), j(" 読むほど、", "relation"), j("面白いです。", "predicate")],
        translation: [j("Buku", "topic"), j(" ini", "modifier"), j(" semakin", "relation"), j(" dibaca,", "action"), j(" semakin", "relation"), j(" menarik.", "predicate")],
      },
      {
        label: "Langkah 3 · Semakin dipikirkan",
        japanese: [j("考えれば", "relation"), j(" 考えるほど、", "relation"), j("わからなく", "predicate"), j(" なります。", "action")],
        translation: [j("Semakin", "relation"), j(" dipikirkan,", "action"), j(" semakin", "relation"), j(" tidak mengerti.", "predicate")],
      },
      {
        label: "Langkah 4 · Semakin murah semakin laris",
        japanese: [j("安ければ", "relation"), j(" 安いほど、", "relation"), j("よく", "quantity"), j(" 売れます。", "action")],
        translation: [j("Semakin", "relation"), j(" murah,", "predicate"), j(" semakin", "relation"), j(" laris", "predicate"), j(" terjual.", "action")],
      },
    ],
  },

  // Bab 36 — V辞書形／Vない + ように
  "36:0": {
    intro: "ように menyatakan tujuan agar bisa/agar tidak.",
    steps: [
      {
        label: "Langkah 1 · Agar bisa berbahasa Jepang",
        reuse: ["Bab 27", "Bab 11"],
        japanese: [j("日本語が", "object"), j(" 話せるように、", "relation"), j("毎日", "time"), j(" 練習します。", "action")],
        translation: [j("Saya", "complement"), j(" berlatih", "action"), j(" setiap hari", "time"), j(" agar", "relation"), j(" bisa", "action"), j(" berbicara", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 2 · Agar tidak lupa",
        reuse: ["Bab 30"],
        japanese: [j("忘れないように、", "relation"), j("手帳に", "location"), j(" 書いておきます。", "action")],
        translation: [j("Saya", "complement"), j(" menulisnya", "action"), j(" di agenda", "location"), j(" agar", "relation"), j(" tidak lupa.", "action")],
      },
      {
        label: "Langkah 3 · Agar didengar orang belakang",
        reuse: ["Bab 14"],
        japanese: [j("後ろの", "modifier"), j(" 人にも", "object"), j(" 聞こえるように、", "relation"), j("大きい", "modifier"), j(" 声で", "method"), j(" 話してください。", "action")],
        translation: [j("Tolong", "polite"), j(" berbicara", "action"), j(" dengan suara", "method"), j(" keras", "modifier"), j(" agar", "relation"), j(" orang", "object"), j(" di belakang", "modifier"), j(" juga", "relation"), j(" bisa mendengar.", "action")],
      },
      {
        label: "Langkah 4 · Agar lulus ujian",
        reuse: ["Bab 27"],
        japanese: [j("試験に", "object"), j(" 合格できるように、", "relation"), j("毎晩", "time"), j(" 勉強しています。", "action")],
        translation: [j("Saya", "complement"), j(" belajar", "action"), j(" setiap malam", "time"), j(" agar", "relation"), j(" bisa lulus", "action"), j(" ujian.", "object")],
      },
    ],
  },

  // Bab 36 — V可能形／V辞書形 + ようになりました
  "36:1": {
    intro: "ようになりました menyatakan perubahan kemampuan atau kebiasaan.",
    steps: [
      {
        label: "Langkah 1 · Bisa membaca hiragana",
        reuse: ["Bab 27"],
        japanese: [j("ひらがなが", "object"), j(" 読めるように", "relation"), j(" なりました。", "action")],
        translation: [j("Sekarang", "time"), j(" saya", "complement"), j(" sudah bisa", "action"), j(" membaca", "action"), j(" hiragana.", "object")],
      },
      {
        label: "Langkah 2 · Bisa percakapan sederhana",
        reuse: ["Bab 8"],
        japanese: [j("日本語で", "method"), j(" 簡単な", "modifier"), j(" 会話が", "object"), j(" できるように", "relation"), j(" なりました。", "action")],
        translation: [j("Sekarang", "time"), j(" saya", "complement"), j(" sudah bisa", "action"), j(" melakukan", "action"), j(" percakapan", "object"), j(" sederhana", "modifier"), j(" dalam bahasa Jepang.", "method")],
      },
      {
        label: "Langkah 3 · Mulai bangun pagi",
        reuse: ["Bab 11"],
        japanese: [j("最近、", "time"), j("早く", "time"), j(" 起きるように", "relation"), j(" なりました。", "action")],
        translation: [j("Akhir-akhir ini,", "time"), j(" saya", "complement"), j(" mulai", "action"), j(" bangun", "action"), j(" lebih pagi.", "time")],
      },
      {
        label: "Langkah 4 · Mengurangi makanan manis",
        reuse: ["Bab 35"],
        japanese: [j("甘い", "modifier"), j(" 物を", "object"), j(" あまり", "quantity"), j(" 食べないように", "relation"), j(" なりました。", "action")],
        translation: [j("Sekarang", "time"), j(" saya", "complement"), j(" jadi tidak terlalu sering", "quantity"), j(" makan", "action"), j(" makanan", "object"), j(" manis.", "modifier")],
      },
    ],
  },

  // Bab 36 — V辞書形／Vない + ようにしています
  "36:2": {
    intro: "ようにしています menyatakan usaha untuk membiasakan diri.",
    steps: [
      {
        label: "Langkah 1 · Menjaga kesehatan",
        reuse: ["Bab 16"],
        japanese: [j("毎日", "time"), j(" 歩いて、", "method"), j("健康を", "object"), j(" 保つように", "relation"), j(" しています。", "action")],
        translation: [j("Saya", "complement"), j(" berusaha", "action"), j(" menjaga", "action"), j(" kesehatan", "object"), j(" dengan", "method"), j(" berjalan kaki", "action"), j(" setiap hari.", "time")],
      },
      {
        label: "Langkah 2 · Tidak melihat ponsel sebelum tidur",
        reuse: ["Bab 18"],
        japanese: [j("寝る", "time"), j(" 前に、", "relation"), j("スマートフォンを", "object"), j(" 見ないように", "relation"), j(" しています。", "action")],
        translation: [j("Sebelum", "relation"), j(" tidur,", "time"), j(" saya", "complement"), j(" berusaha", "action"), j(" tidak melihat", "action"), j(" ponsel.", "object")],
      },
      {
        label: "Langkah 3 · Makan sayuran",
        japanese: [j("できるだけ", "quantity"), j("野菜を", "object"), j(" 食べるように", "relation"), j(" しています。", "action")],
        translation: [j("Saya", "complement"), j(" berusaha", "action"), j(" makan", "action"), j(" sayuran", "object"), j(" sebisa mungkin.", "quantity")],
      },
      {
        label: "Langkah 4 · Minum air setiap pagi",
        reuse: ["Bab 11"],
        japanese: [j("毎朝、", "time"), j("水を", "object"), j(" 一杯", "quantity"), j(" 飲むように", "relation"), j(" しています。", "action")],
        translation: [j("Setiap pagi,", "time"), j(" saya", "complement"), j(" berusaha", "action"), j(" minum", "action"), j(" segelas", "quantity"), j(" air.", "object")],
      },
    ],
  },

  // Bab 36 — V辞書形／Vない + ようにしてください
  "36:3": {
    intro: "ようにしてください dipakai untuk meminta agar seseorang berusaha melakukan/menghindari sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Minta mengulang kanji",
        reuse: ["Bab 36", "Bab 14"],
        japanese: [j("毎日、", "time"), j("漢字を", "object"), j(" 復習するように", "relation"), j(" してください。", "action")],
        translation: [j("Tolong", "polite"), j(" usahakan", "relation"), j(" untuk", "relation"), j(" mengulang", "action"), j(" kanji", "object"), j(" setiap hari.", "time")],
      },
      {
        label: "Langkah 2 · Jangan sampai lupa obat",
        japanese: [j("薬は", "object"), j(" 忘れないように", "relation"), j(" してください。", "action")],
        translation: [j("Tolong", "polite"), j(" jangan sampai", "relation"), j(" lupa", "action"), j(" minum", "action"), j(" obat.", "object")],
      },
      {
        label: "Langkah 3 · Jangan terlambat kelas",
        reuse: ["Bab 17"],
        japanese: [j("授業には", "object"), j(" 遅れないように", "relation"), j(" してください。", "action")],
        translation: [j("Tolong", "polite"), j(" usahakan", "relation"), j(" agar", "relation"), j(" tidak terlambat", "action"), j(" mengikuti kelas.", "object")],
      },
      {
        label: "Langkah 4 · Biasakan bertanya guru",
        japanese: [j("分からない", "modifier"), j(" ことが", "subject"), j(" あったら、", "reason"), j("先生に", "object"), j(" 聞くように", "relation"), j(" してください。", "action")],
        translation: [j("Kalau", "relation"), j(" ada", "action"), j(" hal", "subject"), j(" yang tidak dimengerti,", "modifier"), j(" tolong", "polite"), j(" biasakan", "action"), j(" bertanya", "action"), j(" kepada guru.", "object")],
      },
    ],
  },

  // Bab 37 — N1はN2にV受身 (pasif langsung)
  "37:0": {
    intro: "Kalimat pasif langsung: N1 dikenai tindakan oleh N2.",
    steps: [
      {
        label: "Langkah 1 · Dipuji guru",
        reuse: ["Bab 14", "Bab 24"],
        japanese: [j("私は", "topic"), j(" 先生に", "relation"), j(" 褒められました。", "action")],
        translation: [j("Saya", "topic"), j(" dipuji", "action"), j(" oleh guru.", "relation")],
      },
      {
        label: "Langkah 2 · Dimarahi ibu",
        japanese: [j("弟は", "topic"), j(" 母に", "relation"), j(" 叱られました。", "action")],
        translation: [j("Adik laki-laki", "topic"), j(" dimarahi", "action"), j(" oleh ibu.", "relation")],
      },
      {
        label: "Langkah 3 · Diundang teman",
        japanese: [j("私は", "topic"), j(" 友達に", "relation"), j(" 招待されました。", "action")],
        translation: [j("Saya", "topic"), j(" diundang", "action"), j(" oleh teman.", "relation")],
      },
      {
        label: "Langkah 4 · Dicintai banyak orang",
        reuse: ["Bab 11"],
        japanese: [j("この", "modifier"), j(" 歌は", "topic"), j(" 多くの", "modifier"), j(" 人に", "relation"), j(" 愛されています。", "action")],
        translation: [j("Lagu", "topic"), j(" ini", "modifier"), j(" dicintai", "action"), j(" oleh banyak", "modifier"), j(" orang.", "relation")],
      },
    ],
  },

  // Bab 37 — N1はN2にN3をV受身 (pasif kepemilikan)
  "37:1": {
    intro: "Pasif kepemilikan: N1 terdampak ketika N3 miliknya dikenai tindakan N2.",
    steps: [
      {
        label: "Langkah 1 · Kue dimakan adik",
        reuse: ["Bab 37"],
        japanese: [j("私は", "topic"), j(" 弟に", "relation"), j(" ケーキを", "object"), j(" 食べられました。", "action")],
        translation: [j("Kue", "object"), j(" saya", "complement"), j(" dimakan", "action"), j(" adik laki-laki.", "relation")],
      },
      {
        label: "Langkah 2 · Dompet dicuri",
        japanese: [j("私は", "topic"), j(" だれかに", "relation"), j(" 財布を", "object"), j(" 盗まれました。", "action")],
        translation: [j("Dompet", "object"), j(" saya", "complement"), j(" dicuri", "action"), j(" seseorang.", "relation")],
      },
      {
        label: "Langkah 3 · Kacamata Tanaka dirusak",
        japanese: [j("田中さんは", "topic"), j(" 子どもに", "relation"), j(" 眼鏡を", "object"), j(" 壊されました。", "action")],
        translation: [j("Kacamata", "object"), j(" Tanaka", "complement"), j(" dirusak", "action"), j(" oleh anaknya.", "relation")],
      },
      {
        label: "Langkah 4 · Rahasia dibocorkan",
        japanese: [j("私は", "topic"), j(" 友達に", "relation"), j(" 秘密を", "object"), j(" 話されました。", "action")],
        translation: [j("Rahasia", "object"), j(" saya", "complement"), j(" dibocorkan", "action"), j(" oleh teman.", "relation")],
      },
    ],
  },

  // Bab 37 — Pasif tidak langsung intransitif
  "37:2": {
    intro: "Pasif tidak langsung menyatakan pembicara terdampak/terganggu oleh kejadian.",
    steps: [
      {
        label: "Langkah 1 · Kehujanan",
        reuse: ["Bab 37"],
        japanese: [j("私は", "topic"), j(" 雨に", "relation"), j(" 降られました。", "action")],
        translation: [j("Saya", "topic"), j(" kehujanan.", "action")],
      },
      {
        label: "Langkah 2 · Terganggu bayi menangis",
        reuse: ["Bab 16"],
        japanese: [j("赤ちゃんに", "relation"), j(" 泣かれて、", "reason"), j("よく", "method"), j(" 眠れませんでした。", "action")],
        translation: [j("Saya", "complement"), j(" terganggu", "reason"), j(" karena bayi menangis,", "relation"), j(" sehingga", "relation"), j(" tidak bisa tidur nyenyak.", "action")],
      },
      {
        label: "Langkah 3 · Ditinggal pulang teman",
        japanese: [j("友達に", "relation"), j(" 帰られて、", "reason"), j("ひとりに", "predicate"), j(" なりました。", "action")],
        translation: [j("Teman", "complement"), j(" saya", "complement"), j(" pulang,", "action"), j(" sehingga", "relation"), j(" saya", "complement"), j(" ditinggal sendirian.", "predicate")],
      },
      {
        label: "Langkah 4 · Tetangga berisik",
        reuse: ["Bab 5"],
        japanese: [j("隣の", "modifier"), j(" 人に", "relation"), j(" 夜遅くまで", "time"), j(" 騒がれて、", "reason"), j("眠れませんでした。", "action")],
        translation: [j("Saya", "complement"), j(" tidak bisa tidur", "action"), j(" karena tetangga", "relation"), j(" berisik", "reason"), j(" sampai larut malam.", "time")],
      },
    ],
  },

  // Bab 37 — Nが／Nは V受身 (pasif benda/fakta)
  "37:3": {
    intro: "Pasif benda/fakta dipakai untuk menyatakan benda dibangun, diubah, atau dikerjakan.",
    steps: [
      {
        label: "Langkah 1 · Kinkakuji dibangun",
        reuse: ["Bab 19", "Bab 12"],
        japanese: [j("金閣寺は", "topic"), j(" 十四世紀に", "time"), j(" 建てられました。", "action")],
        translation: [j("Kinkakuji", "topic"), j(" dibangun", "action"), j(" pada abad ke-14.", "time")],
      },
      {
        label: "Langkah 2 · Museum direnovasi",
        japanese: [j("この", "modifier"), j(" 美術館は", "topic"), j(" 来月", "time"), j(" 改装されます。", "action")],
        translation: [j("Museum", "topic"), j(" ini", "modifier"), j(" akan direnovasi", "action"), j(" bulan depan.", "time")],
      },
      {
        label: "Langkah 3 · Stasiun baru dibangun",
        japanese: [j("新しい", "modifier"), j(" 駅が", "subject"), j(" 建てられました。", "action")],
        translation: [j("Stasiun", "subject"), j(" baru", "modifier"), j(" telah dibangun.", "action")],
      },
      {
        label: "Langkah 4 · Lukisan dilukis Picasso",
        japanese: [j("この", "modifier"), j(" 絵は", "topic"), j(" ピカソに", "relation"), j(" 描かれました。", "action")],
        translation: [j("Lukisan", "topic"), j(" ini", "modifier"), j(" dilukis", "action"), j(" oleh Picasso.", "relation")],
      },
    ],
  },

  // Bab 37 — Nが／Nは V受身ています
  "37:4": {
    intro: "Pasif ています menyatakan keadaan/fakta yang berlangsung secara umum.",
    steps: [
      {
        label: "Langkah 1 · Mobil diekspor",
        reuse: ["Bab 37"],
        japanese: [j("日本の", "modifier"), j(" 車は", "topic"), j(" 世界中へ", "destination"), j(" 輸出されています。", "action")],
        translation: [j("Mobil", "topic"), j(" Jepang", "modifier"), j(" diekspor", "action"), j(" ke seluruh dunia.", "destination")],
      },
      {
        label: "Langkah 2 · Gedung digunakan",
        japanese: [j("この", "modifier"), j(" 建物は", "topic"), j(" 多くの", "modifier"), j(" 人に", "relation"), j(" 利用されています。", "action")],
        translation: [j("Gedung", "topic"), j(" ini", "modifier"), j(" digunakan", "action"), j(" oleh banyak", "modifier"), j(" orang.", "relation")],
      },
      {
        label: "Langkah 3 · Lagu dinyanyikan",
        reuse: ["Bab 14"],
        japanese: [j("この", "modifier"), j(" 歌は", "topic"), j(" 世界中で", "location"), j(" 歌われています。", "action")],
        translation: [j("Lagu", "topic"), j(" ini", "modifier"), j(" dinyanyikan", "action"), j(" di seluruh dunia.", "location")],
      },
      {
        label: "Langkah 4 · Festival dinikmati",
        japanese: [j("この", "modifier"), j(" 祭りは", "topic"), j(" 毎年", "time"), j(" 多くの", "modifier"), j(" 人に", "relation"), j(" 楽しまれています。", "action")],
        translation: [j("Festival", "topic"), j(" ini", "modifier"), j(" dinikmati", "action"), j(" banyak", "modifier"), j(" orang", "relation"), j(" setiap tahun.", "time")],
      },
    ],
  },

  // Bab 38 — V辞書形 + のは + Aです
  "38:0": {
    intro: "Nominalisasi dengan の mengubah kegiatan menjadi topik yang diterangkan kata sifat.",
    steps: [
      {
        label: "Langkah 1 · Memasak sendirian",
        reuse: ["Bab 20", "Bab 8"],
        japanese: [j("一人で", "method"), j(" 料理するのは", "topic"), j(" 楽しいです。", "predicate")],
        translation: [j("Memasak", "topic"), j(" sendirian", "method"), j(" itu", "complement"), j(" menyenangkan.", "predicate")],
      },
      {
        label: "Langkah 2 · Berbicara bahasa Jepang",
        japanese: [j("日本語を", "object"), j(" 話すのは", "topic"), j(" まだ", "relation"), j(" 難しいです。", "predicate")],
        translation: [j("Berbicara", "topic"), j(" bahasa Jepang", "object"), j(" masih", "relation"), j(" sulit.", "predicate")],
      },
      {
        label: "Langkah 3 · Bangun pagi",
        japanese: [j("朝早く", "time"), j(" 起きるのは", "topic"), j(" 大変です。", "predicate")],
        translation: [j("Bangun", "topic"), j(" pagi-pagi", "time"), j(" itu", "complement"), j(" berat.", "predicate")],
      },
      {
        label: "Langkah 4 · Pergi naik sepeda",
        reuse: ["Bab 5"],
        japanese: [j("自転車で", "method"), j(" 学校へ", "destination"), j(" 行くのは", "topic"), j(" 簡単です。", "predicate")],
        translation: [j("Pergi", "topic"), j(" ke sekolah", "destination"), j(" dengan sepeda", "method"), j(" itu", "complement"), j(" mudah.", "predicate")],
      },
    ],
  },

  // Bab 38 — V辞書形 + のが 好き／嫌い／上手／下手
  "38:1": {
    intro: "の juga bisa menjadi objek bagi 好き, 嫌い, 上手, dan 下手.",
    steps: [
      {
        label: "Langkah 1 · Suka membaca",
        reuse: ["Bab 9", "Bab 38"],
        japanese: [j("私は", "topic"), j(" 本を", "object"), j(" 読むのが", "subject"), j(" 好きです。", "predicate")],
        translation: [j("Saya", "topic"), j(" suka", "predicate"), j(" membaca", "subject"), j(" buku.", "object")],
      },
      {
        label: "Langkah 2 · Tidak suka karaoke",
        japanese: [j("カラオケで", "location"), j(" 歌うのが", "subject"), j(" 嫌いです。", "predicate")],
        translation: [j("Saya", "complement"), j(" tidak suka", "predicate"), j(" bernyanyi", "subject"), j(" di karaoke.", "location")],
      },
      {
        label: "Langkah 3 · Pandai menggambar",
        japanese: [j("妹は", "topic"), j(" 絵を", "object"), j(" 描くのが", "subject"), j(" 上手です。", "predicate")],
        translation: [j("Adik perempuan", "topic"), j(" saya", "complement"), j(" pandai", "predicate"), j(" menggambar", "subject"), j(" gambar.", "object")],
      },
      {
        label: "Langkah 4 · Kurang pandai memasak",
        japanese: [j("私は", "topic"), j(" 料理を", "object"), j(" 作るのが", "subject"), j(" 下手です。", "predicate")],
        translation: [j("Saya", "topic"), j(" kurang pandai", "predicate"), j(" memasak", "subject"), j(" masakan.", "object")],
      },
    ],
  },

  // Bab 38 — V辞書形 + のを 忘れました
  "38:2": {
    intro: "のを忘れました dipakai untuk menyatakan lupa melakukan sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Lupa mematikan lampu",
        reuse: ["Bab 38"],
        japanese: [j("電気を", "object"), j(" 消すのを", "subject"), j(" 忘れました。", "action")],
        translation: [j("Saya", "complement"), j(" lupa", "action"), j(" mematikan", "action"), j(" lampu.", "object")],
      },
      {
        label: "Langkah 2 · Lupa membawa dompet",
        reuse: ["Bab 14"],
        japanese: [j("財布を", "object"), j(" 持って来るのを", "subject"), j(" 忘れました。", "action")],
        translation: [j("Saya", "complement"), j(" lupa", "action"), j(" membawa", "action"), j(" dompet.", "object")],
      },
      {
        label: "Langkah 3 · Lupa menelepon guru",
        japanese: [j("先生に", "object"), j(" 電話するのを", "subject"), j(" 忘れました。", "action")],
        translation: [j("Saya", "complement"), j(" lupa", "action"), j(" menelepon", "action"), j(" guru.", "object")],
      },
      {
        label: "Langkah 4 · Lupa mengumpulkan PR",
        reuse: ["Bab 4"],
        japanese: [j("宿題を", "object"), j(" 出すのを", "subject"), j(" 忘れました。", "action")],
        translation: [j("Saya", "complement"), j(" lupa", "action"), j(" mengumpulkan", "action"), j(" PR.", "object")],
      },
    ],
  },

  // Bab 38 — V普通形 + のを 知っていますか
  "38:3": {
    intro: "の juga bisa menominalisasi klausa untuk dijadikan objek 知っています.",
    steps: [
      {
        label: "Langkah 1 · Tahu Tanaka akan datang",
        reuse: ["Bab 15", "Bab 20"],
        japanese: [j("明日", "time"), j("田中さんが", "subject"), j(" 来るのを", "object"), j(" 知っていますか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" kamu", "complement"), j(" tahu", "predicate"), j(" bahwa", "relation"), j(" Tanaka", "subject"), j(" akan datang", "action"), j(" besok?", "time")],
      },
      {
        label: "Langkah 2 · Tahu dia sudah menikah",
        reuse: ["Bab 19"],
        japanese: [j("彼が", "subject"), j(" 結婚したのを", "object"), j(" 知っていますか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" kamu", "complement"), j(" tahu", "predicate"), j(" bahwa", "relation"), j(" dia", "subject"), j(" sudah menikah?", "action")],
      },
      {
        label: "Langkah 3 · Tidak tahu Tanaka berhenti",
        japanese: [j("田中さんが", "subject"), j(" 会社を", "object"), j(" 辞めたのを", "object"), j(" 知りませんでした。", "predicate")],
        translation: [j("Saya", "complement"), j(" tidak tahu", "predicate"), j(" bahwa", "relation"), j(" Tanaka", "subject"), j(" sudah berhenti", "action"), j(" dari perusahaan.", "object")],
      },
      {
        label: "Langkah 4 · Tahu ada ujian",
        reuse: ["Bab 5"],
        japanese: [j("来週", "time"), j("試験が", "subject"), j(" あるのを", "object"), j(" 知っています。", "predicate")],
        translation: [j("Saya", "complement"), j(" tahu", "predicate"), j(" bahwa", "relation"), j(" minggu depan", "time"), j(" ada", "action"), j(" ujian.", "subject")],
      },
    ],
  },

  // Bab 38 — 普通形 + のは N2です
  "38:4": {
    intro: "Pola のは N2です menegaskan informasi (waktu, tempat, orang) yang dilakukan.",
    steps: [
      {
        label: "Langkah 1 · Kapan datang ke Jepang",
        reuse: ["Bab 19", "Bab 38"],
        japanese: [j("私が", "subject"), j(" 日本へ", "destination"), j(" 来たのは", "topic"), j(" 去年の", "time"), j(" 三月です。", "predicate")],
        translation: [j("Saya", "subject"), j(" datang", "action"), j(" ke Jepang", "destination"), j(" pada", "time"), j(" bulan Maret", "time"), j(" tahun lalu.", "time")],
      },
      {
        label: "Langkah 2 · Tempat ayah lahir",
        japanese: [j("父が", "subject"), j(" 生まれたのは", "topic"), j(" 北海道の", "location"), j(" 小さな", "modifier"), j(" 村です。", "predicate")],
        translation: [j("Tempat", "topic"), j(" ayah", "subject"), j(" saya", "complement"), j(" lahir", "action"), j(" adalah", "polite"), j(" sebuah", "complement"), j(" desa", "predicate"), j(" kecil", "modifier"), j(" di Hokkaido.", "location")],
      },
      {
        label: "Langkah 3 · Pertama belajar bahasa Jepang",
        reuse: ["Bab 18"],
        japanese: [j("わたしが", "subject"), j(" 初めて", "time"), j(" 日本語を", "object"), j(" 勉強したのは", "topic"), j(" 高校の", "time"), j(" ときです。", "predicate")],
        translation: [j("Saya", "subject"), j(" pertama kali", "time"), j(" belajar", "action"), j(" bahasa Jepang", "object"), j(" ketika", "time"), j(" SMA.", "predicate")],
      },
      {
        label: "Langkah 4 · Kapan rapat dimulai",
        japanese: [j("会議が", "subject"), j(" 始まるのは", "topic"), j(" 午後二時です。", "predicate")],
        translation: [j("Rapat", "subject"), j(" dimulai", "action"), j(" pukul dua siang.", "predicate")],
      },
    ],
  },

  // Bab 39 — Vて／Vなくて (sebab/alasan)
  "39:0": {
    intro: "Bentuk て/なくて bisa menyatakan sebab atau alasan.",
    steps: [
      {
        label: "Langkah 1 · Lega setelah dengar berita",
        reuse: ["Bab 16"],
        japanese: [j("ニュースを", "object"), j(" 聞いて、", "reason"), j("安心しました。", "predicate")],
        translation: [j("Karena", "reason"), j(" mendengar", "action"), j(" berita itu,", "object"), j(" saya", "complement"), j(" merasa lega.", "predicate")],
      },
      {
        label: "Langkah 2 · Senang bertemu teman",
        japanese: [j("友達に", "object"), j(" 会って、", "reason"), j("とても", "quantity"), j(" 嬉しかったです。", "predicate")],
        translation: [j("Saya", "complement"), j(" sangat", "quantity"), j(" senang", "predicate"), j(" karena", "reason"), j(" bertemu", "action"), j(" teman.", "object")],
      },
      {
        label: "Langkah 3 · Bingung tidak tahu jalan",
        japanese: [j("道が", "object"), j(" わからなくて、", "reason"), j("困りました。", "predicate")],
        translation: [j("Saya", "complement"), j(" kesulitan", "predicate"), j(" karena", "reason"), j(" tidak tahu", "action"), j(" jalan.", "object")],
      },
      {
        label: "Langkah 4 · Tidak bisa wisata karena uang",
        reuse: ["Bab 27"],
        japanese: [j("お金が", "subject"), j(" なくて、", "reason"), j("旅行に", "relation"), j(" 行けません。", "action")],
        translation: [j("Karena", "reason"), j(" tidak punya", "action"), j(" uang,", "subject"), j(" saya", "complement"), j(" tidak bisa pergi", "action"), j(" berwisata.", "relation")],
      },
    ],
  },

  // Bab 39 — KS／N + くて／で (sebab)
  "39:1": {
    intro: "Kata sifat dan kata benda juga bisa menjadi alasan dengan くて/で.",
    steps: [
      {
        label: "Langkah 1 · Jalan sempit",
        reuse: ["Bab 16"],
        japanese: [j("道が", "subject"), j(" 狭くて、", "reason"), j("車が", "subject"), j(" 通れません。", "action")],
        translation: [j("Karena", "reason"), j(" jalannya", "subject"), j(" sempit,", "predicate"), j(" mobil", "subject"), j(" tidak bisa lewat.", "action")],
      },
      {
        label: "Langkah 2 · Penjelasan sulit",
        japanese: [j("説明が", "subject"), j(" 難しくて、", "reason"), j("よく", "method"), j(" わかりませんでした。", "predicate")],
        translation: [j("Karena", "reason"), j(" penjelasannya", "subject"), j(" sulit,", "predicate"), j(" saya", "complement"), j(" tidak begitu mengerti.", "predicate")],
      },
      {
        label: "Langkah 3 · Kota tenang",
        japanese: [j("この", "modifier"), j(" 町は", "topic"), j(" 静かで、", "reason"), j("毎日", "time"), j(" よく", "method"), j(" 眠れます。", "action")],
        translation: [j("Karena", "reason"), j(" kota", "topic"), j(" ini", "modifier"), j(" tenang,", "predicate"), j(" saya", "complement"), j(" bisa tidur nyenyak", "action"), j(" setiap hari.", "time")],
      },
      {
        label: "Langkah 4 · Kamar kurang praktis",
        japanese: [j("この", "modifier"), j(" 部屋は", "topic"), j(" 不便で、", "reason"), j("あまり", "quantity"), j(" 使っていません。", "action")],
        translation: [j("Karena", "reason"), j(" kamar", "topic"), j(" ini", "modifier"), j(" kurang praktis,", "predicate"), j(" saya", "complement"), j(" jarang", "quantity"), j(" menggunakannya.", "action")],
      },
    ],
  },

  // Bab 39 — 普通形 + ので
  "39:2": {
    intro: "ので menyatakan sebab secara lebih lembut/objektif.",
    steps: [
      {
        label: "Langkah 1 · Kondisi badan kurang baik",
        reuse: ["Bab 20", "Bab 8"],
        japanese: [j("体の", "modifier"), j(" 調子が", "subject"), j(" 悪いので、", "reason"), j("病院へ", "destination"), j(" 行きます。", "action")],
        translation: [j("Karena", "reason"), j(" kondisi", "subject"), j(" badan", "modifier"), j(" saya", "complement"), j(" kurang baik,", "predicate"), j(" saya", "complement"), j(" pergi", "action"), j(" ke rumah sakit.", "destination")],
      },
      {
        label: "Langkah 2 · Sedang hujan",
        reuse: ["Bab 5"],
        japanese: [j("雨が", "subject"), j(" 降っているので、", "reason"), j("タクシーで", "method"), j(" 帰ります。", "action")],
        translation: [j("Karena", "reason"), j(" sedang hujan,", "action"), j(" saya", "complement"), j(" pulang", "action"), j(" naik taksi.", "method")],
      },
      {
        label: "Langkah 3 · Sedang sibuk",
        japanese: [j("忙しいので、", "reason"), j("あとで", "time"), j(" 電話します。", "action")],
        translation: [j("Karena", "reason"), j(" sedang sibuk,", "predicate"), j(" saya", "complement"), j(" akan menelepon", "action"), j(" nanti.", "time")],
      },
      {
        label: "Langkah 4 · Toko tenang",
        japanese: [j("この", "modifier"), j(" 店は", "topic"), j(" 静かなので、", "reason"), j("よく", "method"), j(" 勉強できます。", "action")],
        translation: [j("Karena", "reason"), j(" toko", "topic"), j(" ini", "modifier"), j(" tenang,", "predicate"), j(" saya", "complement"), j(" bisa belajar", "action"), j(" dengan baik.", "method")],
      },
    ],
  },

  // Bab 39 — 普通形 + のに
  "39:3": {
    intro: "のに menyatakan hasil yang berlawanan dengan harapan.",
    steps: [
      {
        label: "Langkah 1 · Sudah berjanji",
        reuse: ["Bab 28"],
        japanese: [j("約束したのに、", "relation"), j("彼は", "subject"), j(" 来ませんでした。", "action")],
        translation: [j("Padahal", "relation"), j(" sudah berjanji,", "action"), j(" dia", "subject"), j(" tidak datang.", "action")],
      },
      {
        label: "Langkah 2 · Sudah belajar banyak",
        reuse: ["Bab 19"],
        japanese: [j("たくさん", "quantity"), j(" 勉強したのに、", "relation"), j("試験に", "object"), j(" 落ちました。", "action")],
        translation: [j("Padahal", "relation"), j(" sudah", "time"), j(" banyak", "quantity"), j(" belajar,", "action"), j(" saya", "complement"), j(" gagal", "action"), j(" ujian.", "object")],
      },
      {
        label: "Langkah 3 · Hari Minggu bekerja",
        japanese: [j("日曜日なのに、", "relation"), j("仕事を", "object"), j(" しています。", "action")],
        translation: [j("Padahal", "relation"), j(" hari Minggu,", "time"), j(" saya", "complement"), j(" sedang bekerja.", "action")],
      },
      {
        label: "Langkah 4 · Kamar praktis tidak dipakai",
        japanese: [j("この", "modifier"), j(" 部屋は", "topic"), j(" 便利なのに、", "relation"), j("だれも", "subject"), j(" 使いません。", "action")],
        translation: [j("Padahal", "relation"), j(" kamar", "topic"), j(" ini", "modifier"), j(" praktis,", "predicate"), j(" tidak ada", "subject"), j(" yang menggunakannya.", "action")],
      },
    ],
  },

  // Bab 39 — Nのために／Vために (tujuan)
  "39:4": {
    intro: "ために menyatakan tujuan atau demi sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Demi keluarga",
        japanese: [j("家族のために、", "relation"), j("一生懸命", "method"), j(" 働きます。", "action")],
        translation: [j("Saya", "complement"), j(" bekerja keras", "action"), j(" demi", "relation"), j(" keluarga.", "object")],
      },
      {
        label: "Langkah 2 · Untuk belajar ke Jepang",
        reuse: ["Bab 13"],
        japanese: [j("日本へ", "destination"), j(" 留学するために、", "relation"), j("お金を", "object"), j(" 貯めています。", "action")],
        translation: [j("Saya", "complement"), j(" menabung", "action"), j(" untuk", "relation"), j(" belajar", "action"), j(" di Jepang.", "destination")],
      },
      {
        label: "Langkah 3 · Demi kesehatan",
        japanese: [j("健康のために、", "relation"), j("毎日", "time"), j(" 運動します。", "action")],
        translation: [j("Saya", "complement"), j(" berolahraga", "action"), j(" setiap hari", "time"), j(" demi", "relation"), j(" kesehatan.", "object")],
      },
      {
        label: "Langkah 4 · Untuk membeli rumah",
        reuse: ["Bab 4"],
        japanese: [j("家を", "object"), j(" 買うために、", "relation"), j("貯金しています。", "action")],
        translation: [j("Saya", "complement"), j(" menabung", "action"), j(" untuk", "relation"), j(" membeli", "action"), j(" rumah.", "object")],
      },
    ],
  },

  // Bab 40 — 疑問詞 + 普通形 + か
  "40:0": {
    intro: "Pertanyaan tidak langsung disisipkan ke dalam kalimat dengan bentuk biasa + か.",
    steps: [
      {
        label: "Langkah 1 · Tidak tahu soal ujian",
        reuse: ["Bab 21"],
        japanese: [j("試験に", "object"), j("どんな", "question"), j(" 問題が", "subject"), j(" 出るか、", "relation"), j("わかりません。", "predicate")],
        translation: [j("Saya", "complement"), j(" tidak tahu", "predicate"), j(" soal", "subject"), j(" seperti apa", "question"), j(" yang akan keluar", "action"), j(" di ujian.", "object")],
      },
      {
        label: "Langkah 2 · Tanya letak stasiun",
        reuse: ["Bab 26"],
        japanese: [j("駅が", "subject"), j(" どこに", "question"), j(" あるか、", "relation"), j("教えてください。", "action")],
        translation: [j("Tolong", "polite"), j(" beri tahu", "action"), j(" di mana", "question"), j(" letak", "action"), j(" stasiun.", "subject")],
      },
      {
        label: "Langkah 3 · Cek jam rapat",
        japanese: [j("会議が", "subject"), j(" 何時に", "question"), j(" 始まるか、", "relation"), j("調べます。", "action")],
        translation: [j("Saya", "complement"), j(" akan mencari tahu", "action"), j(" rapat", "subject"), j(" dimulai", "action"), j(" pukul berapa.", "question")],
      },
      {
        label: "Langkah 4 · Belum tahu siapa datang",
        japanese: [j("だれが", "question"), j(" 来るか、", "relation"), j("まだ", "relation"), j(" 知りません。", "predicate")],
        translation: [j("Saya", "complement"), j(" belum", "relation"), j(" tahu", "predicate"), j(" siapa", "question"), j(" yang akan datang.", "action")],
      },
    ],
  },

  // Bab 40 — 普通形 + かどうか
  "40:1": {
    intro: "かどうか menyatakan apakah ... atau tidak.",
    steps: [
      {
        label: "Langkah 1 · Pastikan ruang bisa dipakai",
        reuse: ["Bab 40", "Bab 27"],
        japanese: [j("会議室が", "subject"), j(" 使えるかどうか、", "relation"), j("確認してください。", "action")],
        translation: [j("Tolong", "polite"), j(" pastikan", "action"), j(" apakah", "qmark"), j(" ruang rapat", "subject"), j(" bisa digunakan", "action"), j(" atau tidak.", "relation")],
      },
      {
        label: "Langkah 2 · Belum tahu Miller datang",
        japanese: [j("ミラーさんが", "subject"), j(" 来るかどうか、", "relation"), j("まだ", "relation"), j(" わかりません。", "predicate")],
        translation: [j("Saya", "complement"), j(" belum", "relation"), j(" tahu", "predicate"), j(" apakah", "qmark"), j(" Miller", "subject"), j(" akan datang", "action"), j(" atau tidak.", "relation")],
      },
      {
        label: "Langkah 3 · Coba apakah pedas",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 料理が", "subject"), j(" 辛いかどうか、", "relation"), j("食べてみます。", "action")],
        translation: [j("Saya", "complement"), j(" akan mencobanya", "action"), j(" untuk mengetahui", "relation"), j(" apakah", "qmark"), j(" masakan", "subject"), j(" ini", "modifier"), j(" pedas", "predicate"), j(" atau tidak.", "relation")],
      },
      {
        label: "Langkah 4 · Tanya apakah Tanaka pelajar",
        reuse: ["Bab 15"],
        japanese: [j("田中さんが", "subject"), j(" 学生かどうか、", "relation"), j("知っていますか。", "qmark")],
        translation: [j("Apakah", "qmark"), j(" kamu", "complement"), j(" tahu", "predicate"), j(" apakah", "qmark"), j(" Tanaka", "subject"), j(" seorang", "complement"), j(" pelajar", "predicate"), j(" atau bukan?", "relation")],
      },
    ],
  },

  // Bab 40 — Vて + みます
  "40:2": {
    intro: "Bentuk て + みます menyatakan mencoba melakukan sesuatu untuk melihat hasilnya.",
    steps: [
      {
        label: "Langkah 1 · Coba pakai sepatu",
        reuse: ["Bab 14"],
        japanese: [j("この", "modifier"), j(" 靴を", "object"), j(" 履いてみます。", "action")],
        translation: [j("Saya", "complement"), j(" akan mencoba", "action"), j(" memakai", "action"), j(" sepatu", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 2 · Ingin mencoba makanan",
        reuse: ["Bab 13"],
        japanese: [j("この", "modifier"), j(" 料理を", "object"), j(" 食べてみたいです。", "action")],
        translation: [j("Saya", "complement"), j(" ingin mencoba", "action"), j(" makanan", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 3 · Coba cari di kamus",
        reuse: ["Bab 14"],
        japanese: [j("わからない", "modifier"), j(" 言葉が", "subject"), j(" あったら、", "reason"), j("辞書で", "method"), j(" 調べてみてください。", "action")],
        translation: [j("Kalau", "relation"), j(" ada", "action"), j(" kata", "subject"), j(" yang tidak dimengerti,", "modifier"), j(" cobalah", "relation"), j(" mencarinya", "action"), j(" di kamus.", "method")],
      },
      {
        label: "Langkah 4 · Sudah mencoba aplikasi baru",
        japanese: [j("新しい", "modifier"), j(" アプリを", "object"), j(" 使ってみました。", "action")],
        translation: [j("Saya", "complement"), j(" sudah mencoba", "action"), j(" menggunakan", "action"), j(" aplikasi", "object"), j(" baru.", "modifier")],
      },
    ],
  },

  // ===== Bab 41–50 =====

  // Bab 41 — N1はN2に/からN3をいただきます
  "41:0": {
    intro: "いただきます adalah bentuk rendah hati dari もらいます untuk menerima dari orang yang dihormati.",
    steps: [
      {
        label: "Langkah 1 · Menerima buku dari Tanaka",
        reuse: ["Bab 24"],
        japanese: [j("わたしは", "topic"), j(" 田中さんに", "relation"), j(" 本を", "object"), j(" いただきました。", "action")],
        translation: [j("Saya", "topic"), j(" menerima", "action"), j(" buku", "object"), j(" dari Tanaka.", "relation")],
      },
      {
        label: "Langkah 2 · Menerima kamus dari guru",
        japanese: [j("わたしは", "topic"), j(" 先生から", "relation"), j(" 辞書を", "object"), j(" いただきました。", "action")],
        translation: [j("Saya", "topic"), j(" menerima", "action"), j(" kamus", "object"), j(" dari guru.", "relation")],
      },
      {
        label: "Langkah 3 · Barang pemberian direktur",
        reuse: ["Bab 19"],
        japanese: [j("この", "modifier"), j(" 時計は", "topic"), j(" 社長に", "relation"), j(" いただいた", "modifier"), j(" ものです。", "predicate")],
        translation: [j("Jam", "topic"), j(" ini", "modifier"), j(" adalah", "polite"), j(" barang", "predicate"), j(" yang", "modifier"), j(" saya", "complement"), j(" terima", "modifier"), j(" dari direktur.", "relation")],
      },
      {
        label: "Langkah 4 · Bentuk negatif",
        reuse: ["Bab 12"],
        japanese: [j("わたしは", "topic"), j(" 部長に", "relation"), j(" お土産を", "object"), j(" いただきませんでした。", "action")],
        translation: [j("Saya", "topic"), j(" tidak menerima", "action"), j(" oleh-oleh", "object"), j(" dari kepala bagian.", "relation")],
      },
    ],
  },

  // Bab 41 — N1が (私に) N2をくださいます
  "41:1": {
    intro: "くださいます adalah bentuk hormat dari くれます: orang dihormati memberi kepada saya.",
    steps: [
      {
        label: "Langkah 1 · Guru memberi kamus",
        reuse: ["Bab 41", "Bab 24"],
        japanese: [j("先生が", "subject"), j(" わたしに", "relation"), j(" 辞書を", "object"), j(" くださいました。", "action")],
        translation: [j("Guru", "subject"), j(" berkenan", "complement"), j(" memberikan", "action"), j(" kamus", "object"), j(" kepada saya.", "relation")],
      },
      {
        label: "Langkah 2 · Direktur memberi jam",
        japanese: [j("社長は", "subject"), j(" わたしに", "relation"), j(" 時計を", "object"), j(" くださいます。", "action")],
        translation: [j("Direktur", "subject"), j(" memberikan", "action"), j(" jam", "object"), j(" kepada saya.", "relation")],
      },
      {
        label: "Langkah 3 · Kepala bagian memberi adik",
        japanese: [j("部長が", "subject"), j(" 妹に", "relation"), j(" お土産を", "object"), j(" くださいました。", "action")],
        translation: [j("Kepala bagian", "subject"), j(" memberikan", "action"), j(" oleh-oleh", "object"), j(" kepada adik perempuan saya.", "relation")],
      },
      {
        label: "Langkah 4 · Bentuk negatif",
        japanese: [j("先生は", "subject"), j(" わたしに", "relation"), j(" 何も", "object"), j(" くださいませんでした。", "action")],
        translation: [j("Guru", "subject"), j(" tidak memberikan", "action"), j(" apa pun", "object"), j(" kepada saya.", "relation")],
      },
    ],
  },

  // Bab 41 — N1はN2にN3をやります／あげます
  "41:2": {
    intro: "やります/あげます dipakai memberi kepada orang, anak, hewan, atau tanaman.",
    steps: [
      {
        label: "Langkah 1 · Memberi buku anak",
        reuse: ["Bab 4"],
        japanese: [j("わたしは", "topic"), j(" 子どもに", "relation"), j(" 絵本を", "object"), j(" やりました。", "action")],
        translation: [j("Saya", "topic"), j(" memberikan", "action"), j(" buku bergambar", "object"), j(" kepada anak kecil.", "relation")],
      },
      {
        label: "Langkah 2 · Memberi makan anjing",
        japanese: [j("わたしは", "topic"), j(" 犬に", "relation"), j(" 餌を", "object"), j(" やります。", "action")],
        translation: [j("Saya", "topic"), j(" memberi", "action"), j(" makan", "action"), j(" anjing.", "relation")],
      },
      {
        label: "Langkah 3 · Menyiram bunga",
        japanese: [j("花に", "relation"), j(" 水を", "object"), j(" やりました。", "action")],
        translation: [j("Saya", "complement"), j(" menyiram", "action"), j(" bunga.", "relation")],
      },
      {
        label: "Langkah 4 · Membuatkan pesawat kertas",
        reuse: ["Bab 14"],
        japanese: [j("わたしは", "topic"), j(" 息子に", "relation"), j(" 紙飛行機を", "object"), j(" 作って", "action"), j(" やりました。", "action")],
        translation: [j("Saya", "topic"), j(" membuatkan", "action"), j(" pesawat kertas", "object"), j(" untuk anak laki-laki saya.", "relation")],
      },
    ],
  },

  // Bab 41 — Vて いただきます／くださいます／やります
  "41:3": {
    intro: "Gabungkan pola bantuan dengan bentuk hormat/rendah hati sesuai pihak yang dibantu.",
    steps: [
      {
        label: "Langkah 1 · Dibantu guru mengoreksi",
        reuse: ["Bab 24", "Bab 41"],
        japanese: [j("わたしは", "topic"), j(" 先生に", "relation"), j(" 作文を", "object"), j(" 直して", "action"), j(" いただきました。", "action")],
        translation: [j("Saya", "topic"), j(" mendapat bantuan", "action"), j(" guru", "relation"), j(" untuk", "relation"), j(" mengoreksi", "action"), j(" karangan", "object"), j(" saya.", "complement")],
      },
      {
        label: "Langkah 2 · Diajari kepala bagian",
        japanese: [j("部長が", "subject"), j(" わたしに", "relation"), j(" 日本語を", "object"), j(" 教えて", "action"), j(" くださいました。", "action")],
        translation: [j("Kepala bagian", "subject"), j(" berkenan", "complement"), j(" mengajari", "action"), j(" saya", "relation"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 3 · Guru menjelaskan ke adik",
        japanese: [j("先生が", "subject"), j(" わたしの", "modifier"), j(" 弟に", "relation"), j(" 漢字を", "object"), j(" 説明して", "action"), j(" くださいました。", "action")],
        translation: [j("Guru", "subject"), j(" berkenan", "complement"), j(" menjelaskan", "action"), j(" kanji", "object"), j(" kepada adik laki-laki", "relation"), j(" saya.", "complement")],
      },
      {
        label: "Langkah 4 · Mengajari anak perempuan",
        japanese: [j("わたしは", "topic"), j(" 娘に", "relation"), j(" 自転車の", "modifier"), j(" 乗り方を", "object"), j(" 教えて", "action"), j(" やりました。", "action")],
        translation: [j("Saya", "topic"), j(" mengajari", "action"), j(" anak perempuan", "relation"), j(" saya", "complement"), j(" cara mengendarai", "object"), j(" sepeda.", "modifier")],
      },
    ],
  },

  // Bab 41 — Vて くださいませんか
  "41:4": {
    intro: "Permintaan sopan agar lawan bicara berkenan melakukan sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Minta penjelasan ulang",
        reuse: ["Bab 14", "Bab 26"],
        japanese: [j("すみませんが、", "relation"), j("もう", "time"), j(" 一度", "quantity"), j(" 説明して", "action"), j(" くださいませんか。", "action")],
        translation: [j("Maaf,", "relation"), j(" bisakah", "relation"), j(" Anda", "complement"), j(" menjelaskannya", "action"), j(" sekali lagi?", "time")],
      },
      {
        label: "Langkah 2 · Minta diajari membaca kanji",
        japanese: [j("この", "modifier"), j(" 漢字の", "modifier"), j(" 読み方を", "object"), j(" 教えて", "action"), j(" くださいませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" Anda", "complement"), j(" mengajari", "action"), j(" saya", "complement"), j(" cara membaca", "object"), j(" kanji ini?", "modifier")],
      },
      {
        label: "Langkah 3 · Minta buka jendela",
        japanese: [j("ちょっと", "quantity"), j("窓を", "object"), j(" 開けて", "action"), j(" くださいませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" Anda", "complement"), j(" membuka", "action"), j(" jendela", "object"), j(" sebentar?", "quantity")],
      },
      {
        label: "Langkah 4 · Minta cek dokumen",
        reuse: ["Bab 17"],
        japanese: [j("あしたまでに", "time"), j("この", "modifier"), j(" 書類を", "object"), j(" 確認して", "action"), j(" くださいませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" Anda", "complement"), j(" memeriksa", "action"), j(" dokumen", "object"), j(" ini", "modifier"), j(" sebelum besok?", "time")],
      },
    ],
  },

  // Bab 42 — Nのために／V辞書形ために
  "42:0": {
    intro: "ために setelah kata benda berarti demi, setelah kata kerja berarti untuk melakukan V.",
    steps: [
      {
        label: "Langkah 1 · Demi kesehatan",
        reuse: ["Bab 39", "Bab 11"],
        japanese: [j("健康のために、", "relation"), j("毎朝", "time"), j(" 歩いて", "action"), j(" います。", "action")],
        translation: [j("Demi", "relation"), j(" kesehatan,", "object"), j(" saya", "complement"), j(" berjalan kaki", "action"), j(" setiap pagi.", "time")],
      },
      {
        label: "Langkah 2 · Untuk masuk universitas",
        reuse: ["Bab 13"],
        japanese: [j("日本の", "modifier"), j(" 大学に", "destination"), j(" 入るために、", "relation"), j("勉強しています。", "action")],
        translation: [j("Saya", "complement"), j(" belajar", "action"), j(" untuk", "relation"), j(" masuk", "action"), j(" universitas", "destination"), j(" di Jepang.", "modifier")],
      },
      {
        label: "Langkah 3 · Demi keluarga ingin bekerja",
        japanese: [j("家族のために、", "relation"), j("もっと", "quantity"), j(" 働きたいです。", "action")],
        translation: [j("Saya", "complement"), j(" ingin bekerja", "action"), j(" lebih keras", "quantity"), j(" demi", "relation"), j(" keluarga.", "object")],
      },
      {
        label: "Langkah 4 · Menabung untuk membeli mobil",
        reuse: ["Bab 4"],
        japanese: [j("新しい", "modifier"), j(" 車を", "object"), j(" 買うために、", "relation"), j("お金を", "object"), j(" 貯めています。", "action")],
        translation: [j("Saya", "complement"), j(" sedang menabung", "action"), j(" untuk", "relation"), j(" membeli", "action"), j(" mobil", "object"), j(" baru.", "modifier")],
      },
    ],
  },

  // Bab 42 — Vる／Vない／V potensial + ように
  "42:1": {
    intro: "ように menekankan tujuan berupa keadaan yang ingin dicapai, sering dengan bentuk potensial/negatif.",
    steps: [
      {
        label: "Langkah 1 · Agar bisa berbicara dengan baik",
        reuse: ["Bab 36", "Bab 27"],
        japanese: [j("日本語が", "object"), j(" 上手に", "method"), j(" 話せるように、", "relation"), j("毎日", "time"), j(" 練習しています。", "action")],
        translation: [j("Saya", "complement"), j(" berlatih", "action"), j(" setiap hari", "time"), j(" agar", "relation"), j(" bisa", "action"), j(" berbicara", "action"), j(" bahasa Jepang", "object"), j(" dengan baik.", "method")],
      },
      {
        label: "Langkah 2 · Agar tidak lupa jadwal",
        reuse: ["Bab 30"],
        japanese: [j("忘れないように、", "relation"), j("手帳に", "location"), j(" 予定を", "object"), j(" 書いています。", "action")],
        translation: [j("Saya", "complement"), j(" menulis", "action"), j(" jadwal", "object"), j(" di agenda", "location"), j(" agar", "relation"), j(" tidak lupa.", "action")],
      },
      {
        label: "Langkah 3 · Agar tidak terlambat kereta",
        japanese: [j("電車に", "object"), j(" 遅れないように、", "relation"), j("早く", "time"), j(" 家を", "location"), j(" 出ます。", "action")],
        translation: [j("Saya", "complement"), j(" berangkat", "action"), j(" dari rumah", "location"), j(" lebih awal", "time"), j(" agar", "relation"), j(" tidak terlambat", "action"), j(" naik kereta.", "object")],
      },
      {
        label: "Langkah 4 · Agar tidak ada barang tertinggal",
        reuse: ["Bab 18"],
        japanese: [j("忘れ物を", "object"), j(" しないように、", "relation"), j("出かける", "time"), j(" 前に", "relation"), j("かばんを", "object"), j(" 確認します。", "action")],
        translation: [j("Saya", "complement"), j(" memeriksa", "action"), j(" tas", "object"), j(" sebelum", "relation"), j(" pergi", "time"), j(" agar", "relation"), j(" tidak ada", "action"), j(" barang yang tertinggal.", "object")],
      },
    ],
  },

  // Bab 42 — Nに使います／Vるのに使います
  "42:2": {
    intro: "Pola 使います dengan に/のに menjelaskan kegunaan benda.",
    steps: [
      {
        label: "Langkah 1 · Gunting untuk memotong kertas",
        japanese: [j("この", "modifier"), j(" 鋏は", "topic"), j("紙を 切るのに", "relation"), j(" 使います。", "action")],
        translation: [j("Gunting", "topic"), j(" ini", "modifier"), j(" digunakan", "action"), j(" untuk", "relation"), j(" memotong", "action"), j(" kertas.", "object")],
      },
      {
        label: "Langkah 2 · Alat pembuka tutup botol",
        japanese: [j("この", "modifier"), j(" 道具は", "topic"), j("瓶の 蓋を 開けるのに", "relation"), j(" 使います。", "action")],
        translation: [j("Alat", "topic"), j(" ini", "modifier"), j(" digunakan", "action"), j(" untuk", "relation"), j(" membuka", "action"), j(" tutup botol.", "object")],
      },
      {
        label: "Langkah 3 · Mesin pemotong logam",
        japanese: [j("この", "modifier"), j(" 機械は", "topic"), j("金属を 切るのに", "relation"), j(" 使います。", "action")],
        translation: [j("Mesin", "topic"), j(" ini", "modifier"), j(" digunakan", "action"), j(" untuk", "relation"), j(" memotong", "action"), j(" logam.", "object")],
      },
      {
        label: "Langkah 4 · Ruangan untuk rapat",
        japanese: [j("この", "modifier"), j(" 部屋は", "topic"), j("会議に", "relation"), j(" 使います。", "action")],
        translation: [j("Ruangan", "topic"), j(" ini", "modifier"), j(" digunakan", "action"), j(" untuk", "relation"), j(" rapat.", "object")],
      },
    ],
  },

  // Bab 42 — Nにいい／便利です・Vるのにいい／便利です
  "42:3": {
    intro: "Pola yang sama dipakai untuk menilai baik/praktis/tidak praktisnya sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Sepatu untuk mendaki",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 靴は", "topic"), j("山を 歩くのに", "relation"), j(" いいです。", "predicate")],
        translation: [j("Sepatu", "topic"), j(" ini", "modifier"), j(" bagus", "predicate"), j(" untuk", "relation"), j(" berjalan", "action"), j(" di gunung.", "location")],
      },
      {
        label: "Langkah 2 · Kamus praktis",
        japanese: [j("この", "modifier"), j(" 辞書は", "topic"), j("日本語を 勉強するのに", "relation"), j(" 便利です。", "predicate")],
        translation: [j("Kamus", "topic"), j(" ini", "modifier"), j(" praktis", "predicate"), j(" untuk", "relation"), j(" belajar", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 3 · Tas untuk bepergian",
        japanese: [j("この", "modifier"), j(" 鞄は", "topic"), j("旅行に", "relation"), j(" 便利です。", "predicate")],
        translation: [j("Tas", "topic"), j(" ini", "modifier"), j(" praktis", "predicate"), j(" untuk", "relation"), j(" bepergian.", "action")],
      },
      {
        label: "Langkah 4 · Layar kecil tidak praktis",
        japanese: [j("この", "modifier"), j(" 小さい", "modifier"), j(" 画面は", "topic"), j("映画を 見るのに", "relation"), j(" 不便です。", "predicate")],
        translation: [j("Layar", "topic"), j(" kecil", "modifier"), j(" ini", "modifier"), j(" tidak praktis", "predicate"), j(" untuk", "relation"), j(" menonton", "action"), j(" film.", "object")],
      },
    ],
  },

  // Bab 42 — Vるのに + waktu／biaya + が かかります
  "42:4": {
    intro: "のに + かかります menyatakan waktu atau biaya yang dibutuhkan.",
    steps: [
      {
        label: "Langkah 1 · Waktu jalan ke stasiun",
        reuse: ["Bab 11"],
        japanese: [j("駅まで", "destination"), j(" 歩くのに", "relation"), j("十分", "time"), j(" かかります。", "action")],
        translation: [j("Dibutuhkan", "action"), j(" sepuluh menit", "time"), j(" untuk", "relation"), j(" berjalan kaki", "action"), j(" sampai stasiun.", "destination")],
      },
      {
        label: "Langkah 2 · Waktu menguasai bahasa",
        japanese: [j("日本語を", "object"), j(" 覚えるのに", "relation"), j("三年", "time"), j(" かかりました。", "action")],
        translation: [j("Saya", "complement"), j(" membutuhkan", "action"), j(" tiga tahun", "time"), j(" untuk", "relation"), j(" menguasai", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 3 · Biaya membangun rumah",
        japanese: [j("この", "modifier"), j(" 家を", "object"), j(" 建てるのに", "relation"), j("三千万円", "quantity"), j(" かかりました。", "action")],
        translation: [j("Dibutuhkan", "action"), j(" tiga puluh juta yen", "quantity"), j(" untuk", "relation"), j(" membangun", "action"), j(" rumah", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 4 · Biaya taksi ke bandara",
        reuse: ["Bab 3", "Bab 5"],
        japanese: [j("空港まで", "destination"), j(" 行くのに、", "relation"), j("タクシーで", "method"), j("いくら", "question"), j(" かかりますか。", "qmark")],
        translation: [j("Berapa", "question"), j(" biaya", "action"), j(" taksi", "method"), j(" untuk", "relation"), j(" pergi", "action"), j(" ke bandara?", "destination")],
      },
    ],
  },

  // Bab 42 — 数量 + は／も
  "42:5": {
    intro: "は setelah jumlah berarti setidaknya, も berarti bahkan sampai.",
    steps: [
      {
        label: "Langkah 1 · Setidaknya dua puluh menit",
        reuse: ["Bab 42"],
        japanese: [j("駅まで", "destination"), j(" 歩くのに", "relation"), j("二十分は", "time"), j(" かかります。", "action")],
        translation: [j("Untuk", "relation"), j(" berjalan kaki", "action"), j(" ke stasiun,", "destination"), j(" dibutuhkan", "action"), j(" setidaknya", "quantity"), j(" dua puluh menit.", "time")],
      },
      {
        label: "Langkah 2 · Sampai lima tahun",
        japanese: [j("日本語を", "object"), j(" 勉強するのに", "relation"), j("五年も", "time"), j(" かかりました。", "action")],
        translation: [j("Saya", "complement"), j(" membutuhkan", "action"), j(" sampai", "quantity"), j(" lima tahun", "time"), j(" untuk", "relation"), j(" belajar", "action"), j(" bahasa Jepang.", "object")],
      },
      {
        label: "Langkah 3 · Setidaknya satu jam memasak",
        japanese: [j("この", "modifier"), j(" 料理を", "object"), j(" 作るのに", "relation"), j("一時間は", "time"), j(" かかります。", "action")],
        translation: [j("Untuk", "relation"), j(" membuat", "action"), j(" masakan", "object"), j(" ini,", "modifier"), j(" dibutuhkan", "action"), j(" setidaknya", "quantity"), j(" satu jam.", "time")],
      },
      {
        label: "Langkah 4 · Sampai seribu orang",
        japanese: [j("会場には", "location"), j(" 千人も", "quantity"), j(" 集まりました。", "action")],
        translation: [j("Sampai", "quantity"), j(" seribu orang", "quantity"), j(" berkumpul", "action"), j(" di tempat acara.", "location")],
      },
    ],
  },

  // Bab 43 — Vます-stem + そうです (tanda segera)
  "43:0": {
    intro: "Pangkal ます + そうです menyatakan sepertinya akan segera terjadi berdasarkan tanda.",
    steps: [
      {
        label: "Langkah 1 · Hujan segera turun",
        reuse: ["Bab 32"],
        japanese: [j("今にも", "time"), j(" 雨が", "subject"), j(" 降りそうです。", "predicate")],
        translation: [j("Hujan", "subject"), j(" sepertinya", "relation"), j(" akan segera turun.", "action")],
      },
      {
        label: "Langkah 2 · Gelas akan jatuh",
        japanese: [j("コップが", "subject"), j(" 落ちそうです。", "predicate")],
        translation: [j("Gelas", "subject"), j(" itu", "complement"), j(" sepertinya", "relation"), j(" akan jatuh.", "action")],
      },
      {
        label: "Langkah 3 · Anak akan menangis",
        japanese: [j("あの", "modifier"), j(" 子どもは", "topic"), j(" 泣きそうです。", "predicate")],
        translation: [j("Anak", "topic"), j(" itu", "modifier"), j(" sepertinya", "relation"), j(" akan menangis.", "action")],
      },
      {
        label: "Langkah 4 · Bus segera berangkat",
        reuse: ["Bab 16", "Bab 6"],
        japanese: [j("バスが", "subject"), j(" 出そうですから、", "reason"), j("急ぎましょう。", "action")],
        translation: [j("Bus", "subject"), j(" sepertinya", "relation"), j(" akan segera berangkat,", "action"), j(" jadi", "reason"), j(" mari", "relation"), j(" cepat.", "action")],
      },
    ],
  },

  // Bab 43 — KS + そうです (kesan)
  "43:1": {
    intro: "Bentuk そう menyatakan kesan dari penampilan: kelihatannya ...",
    steps: [
      {
        label: "Langkah 1 · Kue kelihatan enak",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" ケーキは", "topic"), j(" とても", "quantity"), j(" おいしそうです。", "predicate")],
        translation: [j("Kue", "topic"), j(" ini", "modifier"), j(" kelihatannya", "relation"), j(" sangat", "quantity"), j(" enak.", "predicate")],
      },
      {
        label: "Langkah 2 · Tanaka kelihatan sehat",
        japanese: [j("田中さんは", "topic"), j(" 元気そうです。", "predicate")],
        translation: [j("Tanaka", "topic"), j(" kelihatannya", "relation"), j(" sehat", "predicate"), j(" atau bersemangat.", "predicate")],
      },
      {
        label: "Langkah 3 · Toko kelihatan mahal",
        japanese: [j("あの", "modifier"), j(" 店は", "topic"), j(" 高そうです。", "predicate")],
        translation: [j("Toko", "topic"), j(" itu", "modifier"), j(" kelihatannya", "relation"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 4 · Bentuk negatif",
        japanese: [j("この", "modifier"), j(" 料理は", "topic"), j(" あまり", "quantity"), j(" おいしくなさそうです。", "predicate")],
        translation: [j("Masakan", "topic"), j(" ini", "modifier"), j(" kelihatannya", "relation"), j(" tidak terlalu", "quantity"), j(" enak.", "predicate")],
      },
    ],
    note: "KS-い: hilangkan い lalu tambah そうです (おいしい→おいしそう). KS-な: tambah そうです (元気→元気そう).",
  },

  // Bab 43 — Vて 来きます
  "43:2": {
    intro: "Vて + 来ます menyatakan pergi melakukan sesuatu lalu kembali.",
    steps: [
      {
        label: "Langkah 1 · Beli minuman sebentar",
        reuse: ["Bab 14"],
        japanese: [j("ちょっと", "quantity"), j(" 飲み物を", "object"), j(" 買って", "action"), j(" 来ます。", "action")],
        translation: [j("Saya", "complement"), j(" beli", "action"), j(" minuman", "object"), j(" sebentar,", "quantity"), j(" ya.", "relation")],
      },
      {
        label: "Langkah 2 · Beli koran di minimarket",
        reuse: ["Bab 5"],
        japanese: [j("コンビニで", "location"), j(" 新聞を", "object"), j(" 買って", "action"), j(" 来ました。", "action")],
        translation: [j("Tadi", "time"), j(" saya", "complement"), j(" beli", "action"), j(" koran", "object"), j(" di minimarket.", "location")],
      },
      {
        label: "Langkah 3 · Cuci tangan sebentar",
        japanese: [j("ちょっと", "quantity"), j(" 手を", "object"), j(" 洗って", "action"), j(" 来ます。", "action")],
        translation: [j("Saya", "complement"), j(" cuci", "action"), j(" tangan", "object"), j(" sebentar,", "quantity"), j(" ya.", "relation")],
      },
      {
        label: "Langkah 4 · Jemput teman ke stasiun",
        reuse: ["Bab 13"],
        japanese: [j("駅まで", "destination"), j(" 友達を", "object"), j(" 迎えに", "relation"), j(" 行って", "action"), j(" 来ます。", "action")],
        translation: [j("Saya", "complement"), j(" jemput", "action"), j(" teman", "object"), j(" ke stasiun", "destination"), j(" dulu,", "relation"), j(" ya.", "relation")],
      },
    ],
  },

  // Bab 44 — Vます-stem／KS + すぎます
  "44:0": {
    intro: "すぎます menyatakan terlalu banyak atau terlalu ..., sering berkonotasi negatif.",
    steps: [
      {
        label: "Langkah 1 · Minum alkohol berlebihan",
        reuse: ["Bab 4"],
        japanese: [j("ゆうべ", "time"), j(" お酒を", "object"), j(" 飲みすぎました。", "action")],
        translation: [j("Tadi malam", "time"), j(" saya", "complement"), j(" minum", "action"), j(" alkohol", "object"), j(" terlalu banyak.", "quantity")],
      },
      {
        label: "Langkah 2 · Tas terlalu mahal",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 鞄は", "topic"), j(" 高すぎます。", "predicate")],
        translation: [j("Tas", "topic"), j(" ini", "modifier"), j(" terlalu", "quantity"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 3 · Terlalu sepi sampai menakutkan",
        reuse: ["Bab 16"],
        japanese: [j("この", "modifier"), j(" 部屋は", "topic"), j(" 静かすぎて、", "reason"), j("少し", "quantity"), j(" 怖いです。", "predicate")],
        translation: [j("Ruangan", "topic"), j(" ini", "modifier"), j(" terlalu", "quantity"), j(" sepi", "predicate"), j(" sehingga", "relation"), j(" agak", "quantity"), j(" menakutkan.", "predicate")],
      },
      {
        label: "Langkah 4 · Bekerja berlebihan sampai lelah",
        japanese: [j("きのうは", "time"), j(" 働きすぎて、", "reason"), j("疲れました。", "predicate")],
        translation: [j("Kemarin", "time"), j(" saya", "complement"), j(" bekerja terlalu banyak", "action"), j(" sehingga", "relation"), j(" kelelahan.", "predicate")],
      },
    ],
  },

  // Bab 44 — Vます-stem + やすい／にくい
  "44:1": {
    intro: "Pangkal ます + やすい berarti mudah dilakukan, + にくい berarti sulit dilakukan.",
    steps: [
      {
        label: "Langkah 1 · Pena mudah dipakai",
        japanese: [j("この", "modifier"), j(" ペンは", "topic"), j(" 書きやすいです。", "predicate")],
        translation: [j("Pena", "topic"), j(" ini", "modifier"), j(" mudah", "predicate"), j(" digunakan", "action"), j(" untuk menulis.", "method")],
      },
      {
        label: "Langkah 2 · Kanji sulit diingat",
        reuse: ["Bab 16", "Bab 8"],
        japanese: [j("この", "modifier"), j(" 漢字は", "topic"), j(" 複雑で、", "reason"), j("覚えにくいです。", "predicate")],
        translation: [j("Kanji", "topic"), j(" ini", "modifier"), j(" rumit", "reason"), j(" dan", "relation"), j(" sulit diingat.", "predicate")],
      },
      {
        label: "Langkah 3 · Buku mudah dibaca",
        reuse: ["Bab 16"],
        japanese: [j("この", "modifier"), j(" 本は", "topic"), j(" 字が", "subject"), j(" 大きくて、", "reason"), j("読みやすいです。", "predicate")],
        translation: [j("Buku", "topic"), j(" ini", "modifier"), j(" mudah dibaca", "predicate"), j(" karena", "reason"), j(" hurufnya", "subject"), j(" besar.", "predicate")],
      },
      {
        label: "Langkah 4 · Jalan licin",
        reuse: ["Bab 14"],
        japanese: [j("この", "modifier"), j(" 道は", "topic"), j(" 滑りやすいですから、", "reason"), j("気をつけて", "action"), j(" ください。", "action")],
        translation: [j("Jalan", "topic"), j(" ini", "modifier"), j(" mudah", "predicate"), j(" membuat orang terpeleset,", "action"), j(" jadi", "reason"), j(" berhati-hatilah.", "action")],
      },
    ],
  },

  // Bab 44 — KS + く／に します
  "44:2": {
    intro: "Pola します dengan bentuk く/に menyatakan mengubah keadaan menjadi ...",
    steps: [
      {
        label: "Langkah 1 · Membersihkan kamar",
        japanese: [j("部屋を", "object"), j(" きれいに", "predicate"), j(" します。", "action")],
        translation: [j("Saya", "complement"), j(" membersihkan", "action"), j(" kamar", "object"), j(" menjadi bersih.", "predicate")],
      },
      {
        label: "Langkah 2 · Kecilkan volume",
        reuse: ["Bab 8"],
        japanese: [j("音を", "object"), j(" 小さく", "predicate"), j(" してください。", "action")],
        translation: [j("Tolong", "polite"), j(" kecilkan", "action"), j(" volumenya.", "object")],
      },
      {
        label: "Langkah 3 · Potong rambut pendek",
        japanese: [j("髪を", "object"), j(" 短く", "predicate"), j(" しました。", "action")],
        translation: [j("Saya", "complement"), j(" memotong", "action"), j(" rambut", "object"), j(" menjadi pendek.", "predicate")],
      },
      {
        label: "Langkah 4 · Buat kelas tenang",
        japanese: [j("教室を", "object"), j(" 静かに", "predicate"), j(" してください。", "action")],
        translation: [j("Tolong", "polite"), j(" buat", "action"), j(" ruang kelas", "object"), j(" tenang.", "predicate")],
      },
    ],
  },

  // Bab 44 — N に します
  "44:3": {
    intro: "N に します menyatakan memilih atau menetapkan pilihan.",
    steps: [
      {
        label: "Langkah 1 · Pilih kopi",
        japanese: [j("わたしは", "topic"), j("コーヒーに", "predicate"), j(" します。", "action")],
        translation: [j("Saya", "topic"), j(" pilih", "action"), j(" kopi.", "predicate")],
      },
      {
        label: "Langkah 2 · Tanya pesanan",
        reuse: ["Bab 3"],
        japanese: [j("ご注文は", "topic"), j(" 何に", "question"), j(" しますか。", "qmark")],
        translation: [j("Anda", "complement"), j(" mau memesan", "action"), j(" apa?", "question")],
      },
      {
        label: "Langkah 3 · Pilih kari",
        japanese: [j("昼ご飯は", "topic"), j(" カレーに", "predicate"), j(" しました。", "action")],
        translation: [j("Saya", "complement"), j(" memilih", "action"), j(" kari", "predicate"), j(" untuk makan siang.", "time")],
      },
      {
        label: "Langkah 4 · Pilih kamar bebas rokok",
        reuse: ["Bab 5"],
        japanese: [j("ホテルの", "modifier"), j(" 部屋は", "topic"), j(" 禁煙室に", "predicate"), j(" します。", "action")],
        translation: [j("Saya", "complement"), j(" memilih", "action"), j(" kamar hotel", "object"), j(" bebas rokok.", "predicate")],
      },
    ],
  },

  // Bab 44 — Nみたいにしてください
  "44:4": {
    intro: "みたいに/のように menyatakan kemiripan: seperti ...",
    steps: [
      {
        label: "Langkah 1 · Potong seperti foto",
        reuse: ["Bab 14"],
        japanese: [j("この", "modifier"), j(" 写真みたいに", "relation"), j(" 切ってください。", "action")],
        translation: [j("Tolong", "polite"), j(" potong", "action"), j(" seperti", "relation"), j(" foto", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 2 · Tulis seperti gambar",
        japanese: [j("この", "modifier"), j(" 絵みたいに", "relation"), j(" 書いてください。", "action")],
        translation: [j("Tolong", "polite"), j(" tulis", "action"), j(" seperti", "relation"), j(" gambar", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 3 · Pendekkan dan buat seperti foto",
        reuse: ["Bab 16"],
        japanese: [j("もう", "quantity"), j(" 少し", "quantity"), j(" 短くして、", "action"), j("この", "modifier"), j(" 写真のように", "relation"), j(" してください。", "action")],
        translation: [j("Tolong", "polite"), j(" pendekkan", "action"), j(" sedikit lagi", "quantity"), j(" dan", "relation"), j(" buat", "action"), j(" seperti", "relation"), j(" foto", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 4 · Tulis seperti contoh",
        japanese: [j("見本みたいに", "relation"), j(" 書いてください。", "action")],
        translation: [j("Tolong", "polite"), j(" tulis", "action"), j(" seperti", "relation"), j(" contoh.", "object")],
      },
    ],
  },

  // Bab 45 — 普通形／KS／N + 場合は
  "45:0": {
    intro: "場合は menyatakan jika/dalam keadaan ... (lebih formal daripada たら).",
    steps: [
      {
        label: "Langkah 1 · Jika kartu hilang",
        reuse: ["Bab 19", "Bab 14"],
        japanese: [j("カードを", "object"), j(" 無くした", "modifier"), j(" 場合は、", "relation"), j("すぐ", "time"), j(" 会社に", "object"), j(" 連絡してください。", "action")],
        translation: [j("Jika", "relation"), j(" kartu", "object"), j(" hilang,", "action"), j(" segera", "time"), j(" hubungi", "action"), j(" perusahaan.", "object")],
      },
      {
        label: "Langkah 2 · Jika gempa",
        reuse: ["Bab 17"],
        japanese: [j("地震の", "modifier"), j(" 場合は、", "relation"), j("エレベーターを", "object"), j(" 使わないでください。", "action")],
        translation: [j("Jika", "relation"), j(" terjadi", "action"), j(" gempa,", "subject"), j(" jangan", "qmark"), j(" gunakan", "action"), j(" lift.", "object")],
      },
      {
        label: "Langkah 3 · Jika demam tinggi",
        reuse: ["Bab 8"],
        japanese: [j("熱が", "subject"), j(" 高い", "modifier"), j(" 場合は、", "relation"), j("病院へ", "destination"), j(" 行ってください。", "action")],
        translation: [j("Jika", "relation"), j(" demamnya", "subject"), j(" tinggi,", "predicate"), j(" pergilah", "action"), j(" ke rumah sakit.", "destination")],
      },
      {
        label: "Langkah 4 · Jika sedang sakit",
        japanese: [j("病気な", "modifier"), j(" 場合は、", "relation"), j("無理を", "object"), j(" しないでください。", "action")],
        translation: [j("Jika", "relation"), j(" sedang sakit,", "predicate"), j(" jangan", "qmark"), j(" memaksakan", "action"), j(" diri.", "object")],
      },
    ],
  },

  // Bab 45 — 普通形／KS／N + のに
  "45:1": {
    intro: "Ulas kembali のに untuk pertentangan: padahal/meskipun.",
    steps: [
      {
        label: "Langkah 1 · Sudah belajar banyak",
        reuse: ["Bab 39", "Bab 19"],
        japanese: [j("たくさん", "quantity"), j(" 勉強したのに、", "relation"), j("試験に", "object"), j(" 落ちました。", "action")],
        translation: [j("Padahal", "relation"), j(" sudah", "time"), j(" banyak", "quantity"), j(" belajar,", "action"), j(" saya", "complement"), j(" gagal", "action"), j(" ujian.", "object")],
      },
      {
        label: "Langkah 2 · Sudah berjanji",
        japanese: [j("約束したのに、", "relation"), j("彼は", "subject"), j(" 来ませんでした。", "action")],
        translation: [j("Padahal", "relation"), j(" sudah berjanji,", "action"), j(" dia", "subject"), j(" tidak datang.", "action")],
      },
      {
        label: "Langkah 3 · Mahal tetapi ramai",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 店は", "topic"), j(" 高いのに、", "relation"), j("客が", "subject"), j(" 多いです。", "predicate")],
        translation: [j("Padahal", "relation"), j(" toko", "topic"), j(" ini", "modifier"), j(" mahal,", "predicate"), j(" pelanggannya", "subject"), j(" banyak.", "predicate")],
      },
      {
        label: "Langkah 4 · Sehat tetapi izin",
        japanese: [j("田中さんは", "topic"), j(" 元気なのに、", "relation"), j("今日は", "time"), j(" 休みました。", "action")],
        translation: [j("Padahal", "relation"), j(" Tanaka", "topic"), j(" sehat,", "predicate"), j(" hari ini", "time"), j(" dia", "complement"), j(" izin tidak masuk.", "action")],
      },
    ],
  },

  // Bab 45 — どうしたらいいですか
  "45:2": {
    intro: "Gabungkan んです が dengan どうしたらいいですか untuk meminta saran atas masalah.",
    steps: [
      {
        label: "Langkah 1 · Paspor hilang",
        reuse: ["Bab 26", "Bab 25"],
        japanese: [j("パスポートを", "object"), j(" 無くしたんですが、", "reason"), j("どうしたらいいですか。", "qmark")],
        translation: [j("Paspor", "object"), j(" saya", "complement"), j(" hilang.", "action"), j(" Apa", "question"), j(" yang sebaiknya", "relation"), j(" saya", "complement"), j(" lakukan?", "action")],
      },
      {
        label: "Langkah 2 · Demam tidak turun",
        japanese: [j("熱が", "subject"), j(" 下がらないんですが、", "reason"), j("どうしたらいいですか。", "qmark")],
        translation: [j("Demam", "subject"), j(" saya", "complement"), j(" tidak turun.", "action"), j(" Apa", "question"), j(" yang sebaiknya", "relation"), j(" saya", "complement"), j(" lakukan?", "action")],
      },
      {
        label: "Langkah 3 · Tersesat",
        japanese: [j("道が", "object"), j(" 分からないんですが、", "reason"), j("だれに", "question"), j(" 聞いたらいいですか。", "qmark")],
        translation: [j("Saya", "complement"), j(" tidak tahu", "action"), j(" jalan.", "object"), j(" Kepada siapa", "question"), j(" sebaiknya", "relation"), j(" saya", "complement"), j(" bertanya?", "action")],
      },
      {
        label: "Langkah 4 · Komputer tidak berfungsi",
        japanese: [j("パソコンが", "subject"), j(" 動かないんですが、", "reason"), j("どうしたらいいですか。", "qmark")],
        translation: [j("Komputer", "subject"), j(" saya", "complement"), j(" tidak berfungsi.", "action"), j(" Apa", "question"), j(" yang sebaiknya", "relation"), j(" saya", "complement"), j(" lakukan?", "action")],
      },
    ],
  },

  // Bab 45 — Vてしまいます (pengingat)
  "45:3": {
    intro: "Ingat kembali pola Vて + しまいます dari Bab 29 untuk ketuntasan atau penyesalan.",
    steps: [
      {
        label: "Langkah 1 · Menyelesaikan PR",
        reuse: ["Bab 29"],
        japanese: [j("宿題を", "object"), j(" 全部", "quantity"), j(" してしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" sudah menyelesaikan", "action"), j(" seluruh", "quantity"), j(" PR.", "object")],
      },
      {
        label: "Langkah 2 · Menghapus foto penting",
        japanese: [j("大切な", "modifier"), j(" 写真を", "object"), j(" 消してしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" tidak sengaja", "relation"), j(" menghapus", "action"), j(" foto", "object"), j(" penting.", "modifier")],
      },
      {
        label: "Langkah 3 · Terlambat",
        japanese: [j("約束の", "time"), j(" 時間に", "time"), j(" 遅れてしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" terlambat", "action"), j(" dari waktu", "time"), j(" yang sudah dijanjikan.", "time")],
      },
      {
        label: "Langkah 4 · Meninggalkan payung",
        reuse: ["Bab 5"],
        japanese: [j("電車に", "location"), j(" 傘を", "object"), j(" 忘れてしまいました。", "action")],
        translation: [j("Saya", "complement"), j(" tidak sengaja", "relation"), j(" meninggalkan", "action"), j(" payung", "object"), j(" di kereta.", "location")],
      },
    ],
  },

  // ===== Bab 46–50 =====

  // Bab 46 — V辞書形／Vている／Vた + ところです
  "46:0": {
    intro: "ところです menekankan tahapan tindakan: tepat akan, sedang, atau baru saja.",
    steps: [
      {
        label: "Langkah 1 · Tepat akan mulai",
        reuse: ["Bab 31", "Bab 1"],
        japanese: [j("これから", "time"), j(" 会議が", "subject"), j(" 始まるところです。", "action")],
        translation: [j("Rapat", "subject"), j(" akan", "relation"), j(" segera", "time"), j(" dimulai.", "action")],
      },
      {
        label: "Langkah 2 · Sedang makan siang",
        reuse: ["Bab 15"],
        japanese: [j("ちょうど", "time"), j(" 昼ご飯を", "object"), j(" 食べているところです。", "action")],
        translation: [j("Saya", "complement"), j(" sedang", "relation"), j(" makan", "action"), j(" siang", "object"), j(" sekarang.", "time")],
      },
      {
        label: "Langkah 3 · Baru saja tiba",
        reuse: ["Bab 19"],
        japanese: [j("今、", "time"), j("駅に", "destination"), j(" 着いたところです。", "action")],
        translation: [j("Saya", "complement"), j(" baru saja", "time"), j(" tiba", "action"), j(" di stasiun.", "destination")],
      },
      {
        label: "Langkah 4 · Baru akan berangkat",
        japanese: [j("今から", "time"), j(" 出かけるところです。", "action")],
        translation: [j("Saya", "complement"), j(" baru akan", "time"), j(" berangkat", "action"), j(" sekarang.", "time")],
      },
    ],
    note: "V辞書形 + ところ = tepat akan; Vている + ところ = sedang; Vた + ところ = baru saja selesai.",
  },

  // Bab 46 — Vた + ばかりです
  "46:1": {
    intro: "Vた + ばかりです menyatakan baru saja melakukan sesuatu, lebih longgar waktunya daripada ところです.",
    steps: [
      {
        label: "Langkah 1 · Baru datang ke Jepang",
        reuse: ["Bab 19", "Bab 5"],
        japanese: [j("先月", "time"), j(" 日本へ", "destination"), j(" 来たばかりです。", "action")],
        translation: [j("Saya", "complement"), j(" baru", "time"), j(" datang", "action"), j(" ke Jepang", "destination"), j(" bulan lalu.", "time")],
      },
      {
        label: "Langkah 2 · Baru masuk perusahaan",
        reuse: ["Bab 16", "Bab 22"],
        japanese: [j("この", "modifier"), j(" 会社に", "destination"), j(" 入ったばかりなので、", "reason"), j("まだ", "relation"), j(" 仕事が", "subject"), j(" よく", "method"), j(" 分かりません。", "action")],
        translation: [j("Karena", "reason"), j(" baru", "time"), j(" masuk", "action"), j(" ke perusahaan ini,", "destination"), j(" saya", "complement"), j(" belum", "relation"), j(" begitu memahami", "action"), j(" pekerjaan.", "subject")],
      },
      {
        label: "Langkah 3 · Baru makan siang",
        reuse: ["Bab 16"],
        japanese: [j("昼ご飯を", "object"), j(" 食べたばかりですから、", "reason"), j("おなかが", "subject"), j(" すいていません。", "action")],
        translation: [j("Karena", "reason"), j(" baru saja", "time"), j(" makan", "action"), j(" siang,", "object"), j(" saya", "complement"), j(" belum lapar.", "predicate")],
      },
      {
        label: "Langkah 4 · Siswa yang baru datang",
        reuse: ["Bab 22"],
        japanese: [j("日本へ", "destination"), j(" 来たばかりの", "modifier"), j(" 学生に", "object"), j(" 道を", "object"), j(" 教えました。", "action")],
        translation: [j("Saya", "complement"), j(" menunjukkan", "action"), j(" jalan", "object"), j(" kepada siswa", "object"), j(" yang baru datang", "modifier"), j(" ke Jepang.", "destination")],
      },
    ],
  },

  // Bab 46 — 普通形 + はずです
  "46:2": {
    intro: "はずです menyatakan dugaan yang kuat berdasarkan alasan atau informasi.",
    steps: [
      {
        label: "Langkah 1 · Seharusnya sudah pulang",
        reuse: ["Bab 20", "Bab 19"],
        japanese: [j("田中さんは", "topic"), j(" もう", "time"), j(" 家に", "destination"), j(" 帰ったはずです。", "predicate")],
        translation: [j("Tanaka", "topic"), j(" seharusnya", "relation"), j(" sudah", "time"), j(" pulang", "action"), j(" ke rumah.", "destination")],
      },
      {
        label: "Langkah 2 · Bank tutup karena Minggu",
        reuse: ["Bab 16"],
        japanese: [j("明日は", "time"), j(" 日曜日ですから、", "reason"), j("銀行は", "topic"), j(" 休みの", "modifier"), j(" はずです。", "predicate")],
        translation: [j("Besok", "time"), j(" hari Minggu,", "predicate"), j(" jadi", "reason"), j(" bank", "topic"), j(" seharusnya", "relation"), j(" tutup.", "predicate")],
      },
      {
        label: "Langkah 3 · Jalan seharusnya aman",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 道は", "topic"), j(" 安全な", "modifier"), j(" はずです。", "predicate")],
        translation: [j("Jalan", "topic"), j(" ini", "modifier"), j(" seharusnya", "relation"), j(" aman.", "predicate")],
      },
      {
        label: "Langkah 4 · Seharusnya pandai bahasa Jepang",
        reuse: ["Bab 9"],
        japanese: [j("彼は", "topic"), j(" 日本語が", "object"), j(" 上手な", "modifier"), j(" はずです。", "predicate")],
        translation: [j("Dia", "topic"), j(" seharusnya", "relation"), j(" mahir", "predicate"), j(" bahasa Jepang.", "object")],
      },
    ],
  },

  // Bab 46 — 普通形 + はずがありません
  "46:3": {
    intro: "はずがありません menyangkal keras suatu dugaan: tidak mungkin ....",
    steps: [
      {
        label: "Langkah 1 · Tidak mungkin berbohong",
        reuse: ["Bab 46", "Bab 8"],
        japanese: [j("真面目な", "modifier"), j(" 彼が", "subject"), j(" うそを", "object"), j(" 言う", "modifier"), j(" はずが", "subject"), j(" ありません。", "action")],
        translation: [j("Tidak mungkin", "relation"), j(" dia", "subject"), j(" yang serius", "modifier"), j(" berbohong.", "action")],
      },
      {
        label: "Langkah 2 · Tidak mungkin tidak paham",
        reuse: ["Bab 8"],
        japanese: [j("こんな", "modifier"), j(" 簡単な", "modifier"), j(" 問題が", "object"), j(" 分からない", "modifier"), j(" はずが", "subject"), j(" ありません。", "action")],
        translation: [j("Tidak mungkin", "relation"), j(" soal", "object"), j(" semudah ini", "modifier"), j(" tidak dipahami.", "action")],
      },
      {
        label: "Langkah 3 · Tidak mungkin lupa janji",
        reuse: ["Bab 19"],
        japanese: [j("彼は", "topic"), j(" 約束を", "object"), j(" 忘れる", "modifier"), j(" はずが", "subject"), j(" ありません。", "action")],
        translation: [j("Tidak mungkin", "relation"), j(" dia", "topic"), j(" melupakan", "action"), j(" janji.", "object")],
      },
      {
        label: "Langkah 4 · Tidak mungkin sakit",
        reuse: ["Bab 8"],
        japanese: [j("田中さんが", "subject"), j(" 病気な", "modifier"), j(" はずが", "subject"), j(" ありません。", "action")],
        translation: [j("Tidak mungkin", "relation"), j(" Tanaka", "subject"), j(" sedang sakit.", "predicate")],
      },
    ],
  },

  // Bab 46 — 普通形 + わけです／わけではありません
  "46:4": {
    intro: "わけです menyatakan kesimpulan yang masuk akal (pantaslah), わけではありません menyangkal kesimpulan.",
    steps: [
      {
        label: "Langkah 1 · Pantas saja mahir",
        reuse: ["Bab 46", "Bab 28"],
        japanese: [j("毎日", "time"), j(" 練習しているんですね。", "reason"), j("上手な", "modifier"), j(" わけです。", "predicate")],
        translation: [j("Ternyata", "relation"), j(" kamu", "complement"), j(" berlatih", "action"), j(" setiap hari,", "time"), j(" ya.", "relation"), j(" Pantas saja", "relation"), j(" mahir.", "predicate")],
      },
      {
        label: "Langkah 2 · Pantas terlambat",
        reuse: ["Bab 29"],
        japanese: [j("電車が", "subject"), j(" 止まっていたんですね。", "reason"), j("遅れた", "modifier"), j(" わけですね。", "predicate")],
        translation: [j("Ternyata", "relation"), j(" keretanya", "subject"), j(" berhenti,", "action"), j(" ya.", "relation"), j(" Pantas", "relation"), j(" kamu", "complement"), j(" terlambat.", "action")],
      },
      {
        label: "Langkah 3 · Bukan berarti mahal lebih bagus",
        reuse: ["Bab 8"],
        japanese: [j("高ければ", "relation"), j(" いい", "predicate"), j(" わけでは", "relation"), j(" ありません。", "predicate")],
        translation: [j("Bukan berarti", "relation"), j(" semakin mahal", "predicate"), j(" semakin bagus.", "predicate")],
      },
      {
        label: "Langkah 4 · Tidak mungkin tidak tahu",
        reuse: ["Bab 46"],
        japanese: [j("彼が", "subject"), j(" このことを", "object"), j(" 知らない", "modifier"), j(" はずが", "subject"), j(" ありません。", "action")],
        translation: [j("Tidak mungkin", "relation"), j(" dia", "subject"), j(" tidak mengetahui", "action"), j(" hal ini.", "object")],
      },
    ],
  },

  // Bab 47 — 普通形 + そうです (kabar)
  "47:0": {
    intro: "Bentuk biasa + そうです menyampaikan kabar yang didengar dari orang lain: katanya ....",
    steps: [
      {
        label: "Langkah 1 · Kabar cuaca",
        reuse: ["Bab 32", "Bab 1"],
        japanese: [j("明日は", "time"), j(" 雪が", "subject"), j(" 降るそうです。", "predicate")],
        translation: [j("Katanya,", "relation"), j(" besok", "time"), j(" akan turun", "action"), j(" salju.", "subject")],
      },
      {
        label: "Langkah 2 · Kabar pernikahan",
        reuse: ["Bab 3"],
        japanese: [j("田中さんは", "topic"), j(" 来月", "time"), j(" 結婚するそうです。", "predicate")],
        translation: [j("Katanya", "relation"), j(" Tanaka", "topic"), j(" akan menikah", "action"), j(" bulan depan.", "time")],
      },
      {
        label: "Langkah 3 · Kabar masakan enak",
        reuse: ["Bab 8"],
        japanese: [j("あの", "modifier"), j(" 店の", "modifier"), j(" 料理は", "topic"), j(" おいしいそうです。", "predicate")],
        translation: [j("Katanya", "relation"), j(" masakan", "topic"), j(" restoran", "modifier"), j(" itu", "modifier"), j(" enak.", "predicate")],
      },
      {
        label: "Langkah 4 · Kabar kesehatan",
        reuse: ["Bab 8"],
        japanese: [j("鈴木さんは", "topic"), j(" 元気だそうです。", "predicate")],
        translation: [j("Katanya", "relation"), j(" Suzuki", "topic"), j(" sehat.", "predicate")],
      },
    ],
  },

  // Bab 47 — 普通形 + ようです
  "47:1": {
    intro: "ようです menyatakan dugaan berdasarkan bukti atau keadaan yang diamati.",
    steps: [
      {
        label: "Langkah 1 · Ada orang di kamar sebelah",
        reuse: ["Bab 10"],
        japanese: [j("隣の", "modifier"), j(" 部屋に", "location"), j(" だれか", "subject"), j(" いるようです。", "predicate")],
        translation: [j("Sepertinya", "relation"), j(" ada", "action"), j(" seseorang", "subject"), j(" di kamar sebelah.", "location")],
      },
      {
        label: "Langkah 2 · Di luar tampak tenang",
        reuse: ["Bab 8"],
        japanese: [j("外は", "location"), j(" 静かなようです。", "predicate")],
        translation: [j("Di luar", "location"), j(" tampaknya", "relation"), j(" tenang.", "predicate")],
      },
      {
        label: "Langkah 3 · Tampaknya Tanaka flu",
        reuse: ["Bab 19"],
        japanese: [j("田中さんは", "topic"), j(" 風邪を", "object"), j(" 引いたようです。", "predicate")],
        translation: [j("Sepertinya", "relation"), j(" Tanaka", "topic"), j(" terkena", "action"), j(" flu.", "object")],
      },
      {
        label: "Langkah 4 · Tampaknya tidak aman",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 道は", "topic"), j(" 安全ではないようです。", "predicate")],
        translation: [j("Jalan", "topic"), j(" ini", "modifier"), j(" tampaknya", "relation"), j(" tidak aman.", "predicate")],
      },
    ],
  },

  // Bab 47 — N が します
  "47:2": {
    intro: "N が します menyatakan suara, bau, rasa, atau sensasi yang ditangkap pancaindra.",
    steps: [
      {
        label: "Langkah 1 · Suara dari kamar sebelah",
        reuse: ["Bab 10"],
        japanese: [j("隣の", "modifier"), j(" 部屋から", "location"), j(" 大きな", "modifier"), j(" 音が", "subject"), j(" します。", "action")],
        translation: [j("Terdengar", "action"), j(" suara", "subject"), j(" keras", "modifier"), j(" dari kamar sebelah.", "location")],
      },
      {
        label: "Langkah 2 · Bunga beraroma harum",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 花は", "topic"), j(" いい", "modifier"), j(" 匂いが", "subject"), j(" します。", "action")],
        translation: [j("Bunga", "topic"), j(" ini", "modifier"), j(" beraroma", "action"), j(" harum.", "predicate")],
      },
      {
        label: "Langkah 3 · Obat terasa pahit",
        reuse: ["Bab 8"],
        japanese: [j("この", "modifier"), j(" 薬は", "topic"), j(" 苦い", "modifier"), j(" 味が", "subject"), j(" します。", "action")],
        translation: [j("Obat", "topic"), j(" ini", "modifier"), j(" terasa", "action"), j(" pahit.", "predicate")],
      },
      {
        label: "Langkah 4 · Suara seseorang",
        japanese: [j("だれかの", "modifier"), j(" 声が", "subject"), j(" します。", "action")],
        translation: [j("Terdengar", "action"), j(" suara", "subject"), j(" seseorang.", "modifier")],
      },
    ],
  },

  // Bab 47 — N／普通形 + らしいです
  "47:3": {
    intro: "らしいです menyatakan kabar atau dugaan berdasarkan informasi dan ciri yang diketahui.",
    steps: [
      {
        label: "Langkah 1 · Kabar pernikahan Tanaka",
        reuse: ["Bab 47"],
        japanese: [j("田中さんは", "topic"), j(" 来月", "time"), j(" 結婚するらしいです。", "predicate")],
        translation: [j("Katanya", "relation"), j(" Tanaka", "topic"), j(" akan menikah", "action"), j(" bulan depan.", "time")],
      },
      {
        label: "Langkah 2 · Kabar restoran enak",
        reuse: ["Bab 8"],
        japanese: [j("あの", "modifier"), j(" 店は", "topic"), j(" 料理が", "subject"), j(" おいしいらしいです。", "predicate")],
        translation: [j("Katanya", "relation"), j(" masakan", "subject"), j(" restoran", "modifier"), j(" itu", "modifier"), j(" enak.", "predicate")],
      },
      {
        label: "Langkah 3 · Cara berpikir kekanak-kanakan",
        japanese: [j("彼は", "topic"), j(" 子どもらしい", "modifier"), j(" 考え方を", "object"), j(" します。", "action")],
        translation: [j("Dia", "topic"), j(" berpikir", "action"), j(" dengan cara", "method"), j(" yang kekanak-kanakan.", "modifier")],
      },
      {
        label: "Langkah 4 · Kabar kesehatan Tanaka",
        reuse: ["Bab 8"],
        japanese: [j("田中さんは", "topic"), j(" 元気らしいです。", "predicate")],
        translation: [j("Katanya", "relation"), j(" Tanaka", "topic"), j(" sehat.", "predicate")],
      },
    ],
  },

  // Bab 47 — N／普通形 + みたいです
  "47:4": {
    intro: "みたいです adalah bentuk kasual untuk menyatakan kemiripan atau dugaan.",
    steps: [
      {
        label: "Langkah 1 · Awan seperti domba",
        japanese: [j("この", "modifier"), j(" 雲は", "topic"), j(" 羊みたいです。", "predicate")],
        translation: [j("Awan", "topic"), j(" ini", "modifier"), j(" seperti", "relation"), j(" domba.", "predicate")],
      },
      {
        label: "Langkah 2 · Sepertinya sedang hujan",
        reuse: ["Bab 15"],
        japanese: [j("雨が", "subject"), j(" 降っているみたいです。", "predicate")],
        translation: [j("Sepertinya", "relation"), j(" sedang hujan.", "action")],
      },
      {
        label: "Langkah 3 · Orang itu sepertinya guru",
        japanese: [j("あの", "modifier"), j(" 人は", "topic"), j(" 先生みたいです。", "predicate")],
        translation: [j("Orang", "topic"), j(" itu", "modifier"), j(" sepertinya", "relation"), j(" guru.", "predicate")],
      },
      {
        label: "Langkah 4 · Jangan tertawa seperti anak",
        reuse: ["Bab 17"],
        japanese: [j("子どもみたいに", "relation"), j(" 笑わないで", "action"), j(" ください。", "polite")],
        translation: [j("Tolong", "polite"), j(" jangan", "qmark"), j(" tertawa", "action"), j(" seperti", "relation"), j(" anak kecil.", "predicate")],
      },
    ],
  },

  // Bab 48 — V kausatif
  "48:0": {
    intro: "Bentuk kausatif menyatakan menyuruh atau mengizinkan seseorang melakukan sesuatu.",
    steps: [
      {
        label: "Langkah 1 · Guru menyuruh membaca",
        reuse: ["Bab 14", "Bab 1"],
        japanese: [j("先生は", "subject"), j(" 学生に", "object"), j(" 本を", "object"), j(" 読ませました。", "action")],
        translation: [j("Guru", "subject"), j(" menyuruh", "action"), j(" murid", "object"), j(" membaca", "action"), j(" buku.", "object")],
      },
      {
        label: "Langkah 2 · Ibu membiarkan bermain",
        reuse: ["Bab 5"],
        japanese: [j("母は", "subject"), j(" 子どもを", "object"), j(" 外で", "location"), j(" 遊ばせました。", "action")],
        translation: [j("Ibu", "subject"), j(" membiarkan", "action"), j(" anak", "object"), j(" bermain", "action"), j(" di luar.", "location")],
      },
      {
        label: "Langkah 3 · Kepala bagian menyuruh dinas",
        reuse: ["Bab 31"],
        japanese: [j("部長は", "subject"), j(" 田中さんを", "object"), j(" 大阪へ", "destination"), j(" 出張させます。", "action")],
        translation: [j("Kepala bagian", "subject"), j(" menyuruh", "action"), j(" Tanaka", "object"), j(" melakukan perjalanan dinas", "action"), j(" ke Osaka.", "destination")],
      },
      {
        label: "Langkah 4 · Ibu mengizinkan belajar piano",
        japanese: [j("母は", "subject"), j(" 娘に", "object"), j(" ピアノを", "object"), j(" 習わせています。", "action")],
        translation: [j("Ibu", "subject"), j(" menyuruh", "action"), j(" anak perempuannya", "object"), j(" belajar", "action"), j(" piano.", "object")],
      },
    ],
    note: "Kelompok I: ubah akhiran ke baris あ + せる (読む→読ませる). Kelompok II: tambah させる (食べる→食べさせる). Kelompok III: する→させる, 来る→来させる.",
  },

  // Bab 48 — V kausatif + ていただけませんか／てください
  "48:1": {
    intro: "Gabungkan kausatif dengan て + いただけませんか/ください untuk meminta izin dengan sopan.",
    steps: [
      {
        label: "Langkah 1 · Minta pulang lebih awal",
        reuse: ["Bab 26", "Bab 48"],
        japanese: [j("すみませんが、", "relation"), j("今日は", "time"), j(" 早く", "time"), j(" 帰らせて", "action"), j(" いただけませんか。", "action")],
        translation: [j("Maaf,", "relation"), j(" bisakah", "relation"), j(" Anda", "complement"), j(" mengizinkan", "action"), j(" saya", "complement"), j(" pulang", "action"), j(" lebih awal", "time"), j(" hari ini?", "time")],
      },
      {
        label: "Langkah 2 · Minta izin libur",
        reuse: ["Bab 14"],
        japanese: [j("あした、", "time"), j("休ませて", "action"), j(" いただけませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" saya", "complement"), j(" meminta izin", "action"), j(" untuk libur", "action"), j(" besok?", "time")],
      },
      {
        label: "Langkah 3 · Minta izin mengerjakan",
        japanese: [j("この", "modifier"), j(" 仕事は", "topic"), j(" わたしに", "relation"), j(" やらせて", "action"), j(" ください。", "polite")],
        translation: [j("Tolong", "polite"), j(" izinkan", "action"), j(" saya", "complement"), j(" yang mengerjakan", "action"), j(" pekerjaan", "topic"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 4 · Minta kesempatan menjelaskan",
        reuse: ["Bab 14"],
        japanese: [j("少し", "quantity"), j(" 説明させて", "action"), j(" いただけませんか。", "action")],
        translation: [j("Bisakah", "relation"), j(" saya", "complement"), j(" diberi kesempatan", "action"), j(" untuk menjelaskan", "action"), j(" sebentar?", "quantity")],
      },
    ],
  },

  // Bab 48 — 使役受身形
  "48:2": {
    intro: "Kausatif-pasif menyatakan dipaksa atau terpaksa melakukan sesuatu oleh pihak lain.",
    steps: [
      {
        label: "Langkah 1 · Dipaksa makan sayur",
        reuse: ["Bab 37", "Bab 48"],
        japanese: [j("わたしは", "topic"), j(" 子どもの", "time"), j(" とき、", "time"), j("毎日", "time"), j(" 野菜を", "object"), j(" 食べさせられました。", "action")],
        translation: [j("Waktu kecil,", "time"), j(" saya", "topic"), j(" dipaksa", "action"), j(" makan", "action"), j(" sayur", "object"), j(" setiap hari.", "time")],
      },
      {
        label: "Langkah 2 · Dipaksa bekerja oleh atasan",
        reuse: ["Bab 37"],
        japanese: [j("わたしは", "topic"), j(" 上司に", "relation"), j(" 遅くまで", "time"), j(" 働かされました。", "action")],
        translation: [j("Saya", "topic"), j(" dipaksa", "action"), j(" bekerja", "action"), j(" sampai larut", "time"), j(" oleh atasan.", "relation")],
      },
      {
        label: "Langkah 3 · Murid dipaksa menulis",
        reuse: ["Bab 19"],
        japanese: [j("学生は", "topic"), j(" 先生に", "relation"), j(" 作文を", "object"), j(" 書かされました。", "action")],
        translation: [j("Murid", "topic"), j(" dipaksa", "action"), j(" menulis", "action"), j(" karangan", "object"), j(" oleh guru.", "relation")],
      },
      {
        label: "Langkah 4 · Adik dipaksa bersih-bersih",
        reuse: ["Bab 44"],
        japanese: [j("弟は", "topic"), j(" 母に", "relation"), j(" 部屋を", "object"), j(" 掃除させられました。", "action")],
        translation: [j("Adik laki-laki", "topic"), j(" dipaksa", "action"), j(" membersihkan", "action"), j(" kamar", "object"), j(" oleh ibu.", "relation")],
      },
    ],
    note: "Kelompok I: 使役 + られる sering menjadi bentuk pendek ~される (働く→働かされる). Kelompok II: 食べる→食べさせられる. する→させられる.",
  },

  // Bab 49 — 尊敬語: fungsi dan pemilihan bentuk
  "49:0": {
    intro: "Sonkeigo meninggikan tindakan orang yang dihormati. Pilih bentuk hormat sesuai kata kerjanya.",
    steps: [
      {
        label: "Langkah 1 · Guru datang (られる)",
        reuse: ["Bab 37"],
        japanese: [j("先生は", "subject"), j(" 明日", "time"), j(" 来られます。", "action")],
        translation: [j("Guru", "subject"), j(" akan", "relation"), j(" datang", "action"), j(" besok.", "time")],
      },
      {
        label: "Langkah 2 · Direktur sudah pulang",
        reuse: ["Bab 19"],
        japanese: [j("社長は", "subject"), j(" もう", "time"), j(" 帰られました。", "action")],
        translation: [j("Direktur", "subject"), j(" sudah", "time"), j(" pulang.", "action")],
      },
      {
        label: "Langkah 3 · Guru membaca (お～になります)",
        reuse: ["Bab 4"],
        japanese: [j("先生は", "subject"), j(" 本を", "object"), j(" お読みになります。", "action")],
        translation: [j("Guru", "subject"), j(" membaca", "action"), j(" buku.", "object")],
      },
      {
        label: "Langkah 4 · Tamu menggunakan tempat duduk",
        japanese: [j("お客様は", "subject"), j(" こちらの", "modifier"), j(" 席を", "object"), j(" ご利用になります。", "action")],
        translation: [j("Tamu", "subject"), j(" menggunakan", "action"), j(" tempat duduk", "object"), j(" ini.", "modifier")],
      },
    ],
  },

  // Bab 49 — Vれる／られる (sonkeigo)
  "49:1": {
    intro: "Bentuk pasif れる/られる juga berfungsi sebagai bentuk hormat untuk tindakan orang lain.",
    steps: [
      {
        label: "Langkah 1 · Menanyakan jam kedatangan guru",
        reuse: ["Bab 3"],
        japanese: [j("先生は", "subject"), j(" 何時に", "question"), j(" 来られますか。", "qmark")],
        translation: [j("Pukul berapa", "question"), j(" guru", "subject"), j(" akan datang?", "action")],
      },
      {
        label: "Langkah 2 · Direktur minum kopi",
        reuse: ["Bab 11"],
        japanese: [j("社長は", "subject"), j(" 毎朝", "time"), j(" コーヒーを", "object"), j(" 飲まれます。", "action")],
        translation: [j("Direktur", "subject"), j(" minum", "action"), j(" kopi", "object"), j(" setiap pagi.", "time")],
      },
      {
        label: "Langkah 3 · Kepala bagian menjelaskan rencana",
        reuse: ["Bab 19"],
        japanese: [j("部長は", "subject"), j(" 新しい", "modifier"), j(" 計画を", "object"), j(" 説明されました。", "action")],
        translation: [j("Kepala bagian", "subject"), j(" menjelaskan", "action"), j(" rencana", "object"), j(" baru.", "modifier")],
      },
      {
        label: "Langkah 4 · Guru membaca buku itu",
        reuse: ["Bab 19"],
        japanese: [j("先生は", "subject"), j(" その", "modifier"), j(" 本を", "object"), j(" 読まれました。", "action")],
        translation: [j("Guru", "subject"), j(" membaca", "action"), j(" buku", "object"), j(" itu.", "modifier")],
      },
    ],
  },

  // Bab 49 — お／ご + Vます-stem + になります
  "49:2": {
    intro: "Bentuk produktif sonkeigo: お + pangkal ます (kelompok I/II) atau ご + kata benda する untuk kelompok III, lalu になります.",
    steps: [
      {
        label: "Langkah 1 · Guru sudah pulang",
        reuse: ["Bab 19"],
        japanese: [j("先生は", "subject"), j(" もう", "time"), j(" お帰りになりました。", "action")],
        translation: [j("Guru", "subject"), j(" sudah", "time"), j(" pulang.", "action")],
      },
      {
        label: "Langkah 2 · Direktur membaca koran",
        reuse: ["Bab 4", "Bab 11"],
        japanese: [j("社長は", "subject"), j(" 新聞を", "object"), j(" お読みになります。", "action")],
        translation: [j("Direktur", "subject"), j(" membaca", "action"), j(" koran.", "object")],
      },
      {
        label: "Langkah 3 · Tamu menggunakan ruangan",
        reuse: ["Bab 4"],
        japanese: [j("お客様は", "subject"), j(" この", "modifier"), j(" 部屋を", "object"), j(" ご利用になります。", "action")],
        translation: [j("Tamu", "subject"), j(" menggunakan", "action"), j(" ruangan", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 4 · Kepala bagian berangkat",
        reuse: ["Bab 3"],
        japanese: [j("部長は", "subject"), j(" 何時ごろ", "question"), j(" お出かけになりますか。", "qmark")],
        translation: [j("Kira-kira pukul berapa", "question"), j(" kepala bagian", "subject"), j(" akan berangkat?", "action")],
      },
    ],
  },

  // Bab 49 — 特別な尊敬語
  "49:3": {
    intro: "Beberapa kata kerja memiliki bentuk sonkeigo khusus yang sering dipakai.",
    steps: [
      {
        label: "Langkah 1 · いらっしゃいます (ada/datang)",
        reuse: ["Bab 10"],
        japanese: [j("先生は", "subject"), j(" 今", "time"), j(" 事務所に", "location"), j(" いらっしゃいます。", "action")],
        translation: [j("Guru", "subject"), j(" sekarang", "time"), j(" berada", "action"), j(" di kantor.", "location")],
      },
      {
        label: "Langkah 2 · 召し上がります (makan/minum)",
        reuse: ["Bab 3"],
        japanese: [j("社長は", "subject"), j(" 何を", "question"), j(" 召し上がりますか。", "qmark")],
        translation: [j("Direktur", "subject"), j(" ingin", "relation"), j(" makan", "action"), j(" apa?", "question")],
      },
      {
        label: "Langkah 3 · おっしゃいました (berkata)",
        reuse: ["Bab 21"],
        japanese: [j("先生は", "subject"), j(" そう", "relation"), j(" おっしゃいました。", "action")],
        translation: [j("Guru", "subject"), j(" mengatakan", "action"), j(" demikian.", "relation")],
      },
      {
        label: "Langkah 4 · ご覧になりました (melihat)",
        reuse: ["Bab 19"],
        japanese: [j("社長は", "subject"), j(" この", "modifier"), j(" 写真を", "object"), j(" ご覧になりました。", "action")],
        translation: [j("Direktur", "subject"), j(" melihat", "action"), j(" foto", "object"), j(" ini.", "modifier")],
      },
    ],
    note: "Bentuk khusus: 行く／来る／いる → いらっしゃる, 食べる／飲む → 召し上がる, 言う → おっしゃる, 見る → ご覧になる, する → なさる, 知っている → ご存じだ.",
  },

  // Bab 49 — お／ご + Vます-stem + ください
  "49:4": {
    intro: "Permintaan sangat sopan dengan お/ご + pangkal ます + ください.",
    steps: [
      {
        label: "Langkah 1 · Silakan tunggu sebentar",
        reuse: ["Bab 5", "Bab 14"],
        japanese: [j("こちらで", "location"), j(" 少々", "quantity"), j(" お待ちください。", "action")],
        translation: [j("Silakan", "polite"), j(" tunggu", "action"), j(" sebentar", "quantity"), j(" di sini.", "location")],
      },
      {
        label: "Langkah 2 · Silakan lihat dokumen",
        reuse: ["Bab 4"],
        japanese: [j("この", "modifier"), j(" 資料を", "object"), j(" ご覧ください。", "action")],
        translation: [j("Silakan", "polite"), j(" lihat", "action"), j(" dokumen", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 3 · Silakan isi nama dan nomor",
        japanese: [j("お名前と", "object"), j(" 電話番号を", "object"), j(" ご記入ください。", "action")],
        translation: [j("Silakan", "polite"), j(" isi", "action"), j(" nama", "object"), j(" dan", "relation"), j(" nomor telepon", "object"), j(" Anda.", "complement")],
      },
      {
        label: "Langkah 4 · Silakan kembali ke tempat duduk",
        reuse: ["Bab 5"],
        japanese: [j("お席に", "destination"), j(" お戻りください。", "action")],
        translation: [j("Silakan", "polite"), j(" kembali", "action"), j(" ke tempat duduk", "destination"), j(" Anda.", "complement")],
      },
    ],
  },

  // Bab 50 — 謙譲語: fungsi dan pemilihan bentuk
  "50:0": {
    intro: "Kenjougo merendahkan tindakan diri sendiri untuk menghormati lawan bicara.",
    steps: [
      {
        label: "Langkah 1 · Saya bawakan dokumen",
        reuse: ["Bab 4", "Bab 49"],
        japanese: [j("わたしが", "subject"), j(" 資料を", "object"), j(" お持ちします。", "action")],
        translation: [j("Biar", "relation"), j(" saya", "subject"), j(" yang membawakan", "action"), j(" dokumennya.", "object")],
      },
      {
        label: "Langkah 2 · Kami akan menghubungi",
        japanese: [j("あとで", "time"), j(" こちらから", "subject"), j(" ご連絡します。", "action")],
        translation: [j("Nanti", "time"), j(" kami", "subject"), j(" akan menghubungi", "action"), j(" Anda", "complement"), j(" dari sini.", "location")],
      },
      {
        label: "Langkah 3 · Saya antar sampai tempat acara",
        reuse: ["Bab 5"],
        japanese: [j("わたしが", "subject"), j(" 会場まで", "destination"), j(" ご案内します。", "action")],
        translation: [j("Saya", "subject"), j(" akan mengantar", "action"), j(" Anda", "complement"), j(" sampai tempat acara.", "destination")],
      },
      {
        label: "Langkah 4 · Saya jelaskan kepada direktur",
        reuse: ["Bab 24"],
        japanese: [j("わたしが", "subject"), j(" 社長に", "object"), j(" 説明いたします。", "action")],
        translation: [j("Saya", "subject"), j(" akan menjelaskan", "action"), j(" hal itu", "object"), j(" kepada direktur.", "object")],
      },
    ],
  },

  // Bab 50 — お + Vます-stem + します／ご + Nします
  "50:1": {
    intro: "Bentuk produktif kenjougo: お + pangkal ます + します (atau ご + N + します).",
    steps: [
      {
        label: "Langkah 1 · Saya bawakan barang Anda",
        reuse: ["Bab 50"],
        japanese: [j("わたしが", "subject"), j(" お荷物を", "object"), j(" お持ちします。", "action")],
        translation: [j("Biar", "relation"), j(" saya", "subject"), j(" yang membawakan", "action"), j(" barang bawaan", "object"), j(" Anda.", "complement")],
      },
      {
        label: "Langkah 2 · Petugas akan menghubungi",
        japanese: [j("あとで", "time"), j(" 担当者から", "subject"), j(" ご連絡します。", "action")],
        translation: [j("Nanti", "time"), j(" petugas penanggung jawab", "subject"), j(" akan menghubungi", "action"), j(" Anda.", "complement")],
      },
      {
        label: "Langkah 3 · Saya antar ke resepsionis",
        reuse: ["Bab 5"],
        japanese: [j("わたしが", "subject"), j(" 受付まで", "destination"), j(" ご案内します。", "action")],
        translation: [j("Saya", "subject"), j(" akan mengantar", "action"), j(" Anda", "complement"), j(" sampai resepsionis.", "destination")],
      },
      {
        label: "Langkah 4 · Saya periksa dokumen",
        reuse: ["Bab 4"],
        japanese: [j("この", "modifier"), j(" 資料を", "object"), j(" お調べします。", "action")],
        translation: [j("Saya", "subject"), j(" akan memeriksa", "action"), j(" dokumen", "object"), j(" ini", "modifier"), j(" untuk Anda.", "complement")],
      },
    ],
  },

  // Bab 50 — 特別な謙譲語
  "50:2": {
    intro: "Kata kerja kenjougo khusus yang sering dipakai dalam situasi formal.",
    steps: [
      {
        label: "Langkah 1 · 申します (bernama)",
        reuse: ["Bab 1"],
        japanese: [j("わたくしは", "topic"), j(" 田中と", "relation"), j(" 申します。", "action")],
        translation: [j("Nama", "topic"), j(" saya", "complement"), j(" Tanaka.", "predicate")],
      },
      {
        label: "Langkah 2 · 参ります (datang)",
        reuse: ["Bab 5"],
        japanese: [j("明日", "time"), j(" そちらへ", "destination"), j(" 参ります。", "action")],
        translation: [j("Besok", "time"), j(" saya", "complement"), j(" akan datang", "action"), j(" ke tempat Anda.", "destination")],
      },
      {
        label: "Langkah 3 · 拝見します (melihat)",
        reuse: ["Bab 4"],
        japanese: [j("こちらの", "modifier"), j(" 資料を", "object"), j(" 拝見します。", "action")],
        translation: [j("Saya", "complement"), j(" akan melihat", "action"), j(" dokumen", "object"), j(" ini.", "modifier")],
      },
      {
        label: "Langkah 4 · 伺います (bertanya)",
        japanese: [j("詳しいことは", "topic"), j(" 担当者に", "object"), j(" 伺います。", "action")],
        translation: [j("Saya", "complement"), j(" akan menanyakan", "action"), j(" detailnya", "object"), j(" kepada petugas penanggung jawab.", "object")],
      },
    ],
    note: "Bentuk khusus: 行く／来る → 参る, いる → おる, 食べる／飲む → いただく, 言う → 申す, 見る → 拝見する, 聞く／訪ねる → 伺う, する → いたす, 知っている → 存じている.",
  },

  // Bab 50 — ございます／Nでございます
  "50:3": {
    intro: "ございます adalah bentuk sangat sopan dari あります/です; Nでございます adalah bentuk sangat sopan dari Nです.",
    steps: [
      {
        label: "Langkah 1 · Toilet di sebelah sana",
        reuse: ["Bab 10"],
        japanese: [j("お手洗いは", "topic"), j(" あちらに", "location"), j(" ございます。", "action")],
        translation: [j("Toilet", "topic"), j(" berada", "action"), j(" di sebelah sana.", "location")],
      },
      {
        label: "Langkah 2 · Dokumen tersedia di sini",
        reuse: ["Bab 10"],
        japanese: [j("こちらに", "location"), j(" 資料が", "subject"), j(" ございます。", "action")],
        translation: [j("Dokumen", "subject"), j(" tersedia", "action"), j(" di sini.", "location")],
      },
      {
        label: "Langkah 3 · Saya Tanaka dari resepsionis",
        reuse: ["Bab 50"],
        japanese: [j("わたくしは", "topic"), j(" 受付の", "modifier"), j(" 田中で", "predicate"), j(" ございます。", "polite")],
        translation: [j("Saya", "topic"), j(" Tanaka", "predicate"), j(" dari bagian resepsionis.", "modifier")],
      },
      {
        label: "Langkah 4 · Inilah tempat acara hari ini",
        japanese: [j("こちらが", "topic"), j(" 本日の", "time"), j(" 会場で", "predicate"), j(" ございます。", "polite")],
        translation: [j("Inilah", "relation"), j(" tempat acara", "predicate"), j(" hari ini.", "time")],
      },
    ],
  },

  // Bab 50 — お／ご + Vます-stem + いたします
  "50:4": {
    intro: "Variasi kenjougo yang lebih formal: お/ご + pangkal ます + いたします.",
    steps: [
      {
        label: "Langkah 1 · Petugas akan menghubungi",
        reuse: ["Bab 50"],
        japanese: [j("後ほど", "time"), j(" 担当者から", "subject"), j(" ご連絡いたします。", "action")],
        translation: [j("Nanti", "time"), j(" petugas penanggung jawab", "subject"), j(" akan menghubungi", "action"), j(" Anda.", "complement")],
      },
      {
        label: "Langkah 2 · Izinkan saya menjelaskan",
        reuse: ["Bab 14"],
        japanese: [j("わたくしから", "subject"), j(" 詳しく", "method"), j(" ご説明いたします。", "action")],
        translation: [j("Izinkan", "relation"), j(" saya", "subject"), j(" menjelaskannya", "action"), j(" secara terperinci.", "method")],
      },
      {
        label: "Langkah 3 · Saya yang akan mengirim barang",
        reuse: ["Bab 4"],
        japanese: [j("お荷物は", "topic"), j(" わたしが", "subject"), j(" お送りいたします。", "action")],
        translation: [j("Barang bawaan", "topic"), j(" Anda", "complement"), j(" akan saya", "subject"), j(" kirim.", "action")],
      },
      {
        label: "Langkah 4 · Saya antar ke tempat acara",
        reuse: ["Bab 5"],
        japanese: [j("会場まで", "destination"), j(" ご案内いたします。", "action")],
        translation: [j("Saya", "complement"), j(" akan mengantar", "action"), j(" Anda", "complement"), j(" sampai tempat acara.", "destination")],
      },
    ],
  },
};

export function getSentenceBuild(key: string): GrammarSentenceBuild | undefined {
  return SENTENCE_BUILDS[key];
}