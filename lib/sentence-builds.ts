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
};

export function getSentenceBuild(key: string): GrammarSentenceBuild | undefined {
  return SENTENCE_BUILDS[key];
}