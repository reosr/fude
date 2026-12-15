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
};

export function getSentenceBuild(key: string): GrammarSentenceBuild | undefined {
  return SENTENCE_BUILDS[key];
}