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
        translation: [j("Miller adalah", "topic"), j(" karyawan.", "predicate")],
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
        translation: [j("Bekerja.", "action")],
      },
      {
        label: "Langkah 2 · Tambah rentang waktu",
        hint: "Waktu mulai + から, waktu selesai + まで, lalu kata kerja.",
        japanese: [j("九時から", "time"), j("五時まで", "time"), j("働きます。", "action")],
        translation: [j("Bekerja", "action"), j(" dari jam 9", "time"), j(" sampai jam 5.", "time")],
      },
      {
        label: "Langkah 3 · Tambah kebiasaan",
        hint: "Kata seperti 毎日 diletakkan sebelum rentang waktu.",
        japanese: [j("毎日", "time"), j("九時から", "time"), j("五時まで", "time"), j("働きます。", "action")],
        translation: [j("Setiap hari", "time"), j(" bekerja", "action"), j(" dari jam 9", "time"), j(" sampai jam 5.", "time")],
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
        translation: [j("Pergi.", "action")],
      },
      {
        label: "Langkah 2 · Tambah tujuan dengan へ",
        hint: "Tempat tujuan + へ diletakkan tepat sebelum kata kerja gerak.",
        japanese: [j("学校へ", "destination"), j("行きます。", "action")],
        translation: [j("Pergi", "action"), j(" ke sekolah.", "destination")],
      },
      {
        label: "Langkah 3 · Tambah kebiasaan",
        japanese: [j("毎日", "time"), j("学校へ", "destination"), j("行きます。", "action")],
        translation: [j("Setiap hari", "time"), j(" pergi", "action"), j(" ke sekolah.", "destination")],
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
        translation: [j("Pergi.", "action")],
      },
      {
        label: "Langkah 2 · Tambah sarana dengan で",
        hint: "Alat atau kendaraan + で menjawab \"dengan apa\".",
        japanese: [j("バスで", "method"), j("行きます。", "action")],
        translation: [j("Pergi", "action"), j(" naik bus.", "method")],
      },
      {
        label: "Langkah 3 · Tambah tujuan dengan へ",
        reuse: ["Bab 5"],
        japanese: [j("バスで", "method"), j("学校へ", "destination"), j("行きます。", "action")],
        translation: [j("Pergi", "action"), j(" ke sekolah", "destination"), j(" naik bus.", "method")],
      },
      {
        label: "Langkah 4 · Tanyakan sarananya",
        hint: "Ganti sarana dengan 何で dan akhiri dengan か.",
        japanese: [j("毎日", "time"), j("何で", "question"), j("学校へ", "destination"), j("行きますか。", "qmark")],
        translation: [j("Setiap hari", "time"), j(" naik apa", "question"), j(" pergi", "qmark"), j(" ke sekolah?", "destination")],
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
        translation: [j("Pergi.", "action")],
      },
      {
        label: "Langkah 2 · Tambah teman dengan と",
        hint: "Orang yang menemani + と.",
        japanese: [j("友達と", "relation"), j("行きます。", "action")],
        translation: [j("Pergi", "action"), j(" bersama teman.", "relation")],
      },
      {
        label: "Langkah 3 · Tambah tujuan dengan へ",
        reuse: ["Bab 5"],
        japanese: [j("友達と", "relation"), j("東京へ", "destination"), j("行きます。", "action")],
        translation: [j("Pergi", "action"), j(" ke Tokyo", "destination"), j(" bersama teman.", "relation")],
      },
      {
        label: "Langkah 4 · Tambah hari",
        reuse: ["Bab 4"],
        japanese: [j("日曜日に", "time"), j("友達と", "relation"), j("東京へ", "destination"), j("行きます。", "action")],
        translation: [j("Hari Minggu", "time"), j(" pergi", "action"), j(" ke Tokyo", "destination"), j(" bersama teman.", "relation")],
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
        translation: [j("Makan.", "action")],
      },
      {
        label: "Langkah 2 · Tambah objek dengan を",
        hint: "Benda yang dikenai tindakan + を, tepat sebelum kata kerja.",
        japanese: [j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Makan", "action"), j(" roti.", "object")],
      },
      {
        label: "Langkah 3 · Tambah kebiasaan",
        japanese: [j("毎朝", "time"), j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Setiap pagi", "time"), j(" makan", "action"), j(" roti.", "object")],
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
        translation: [j("Makan", "action"), j(" roti.", "object")],
      },
      {
        label: "Langkah 2 · Tambah tempat dengan で",
        hint: "Tempat berlangsungnya tindakan + で, diletakkan sebelum objek.",
        japanese: [j("食堂で", "location"), j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Makan", "action"), j(" roti", "object"), j(" di kantin.", "location")],
      },
      {
        label: "Langkah 3 · Tambah waktu",
        japanese: [j("毎朝", "time"), j("食堂で", "location"), j("パンを", "object"), j("食べます。", "action")],
        translation: [j("Setiap pagi", "time"), j(" makan", "action"), j(" roti", "object"), j(" di kantin.", "location")],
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
        translation: [j("Menonton", "action"), j(" film.", "object")],
      },
      {
        label: "Langkah 2 · Jadikan ajakan",
        hint: "Ganti ます menjadi ませんか.",
        japanese: [j("映画を", "object"), j("見ませんか。", "qmark")],
        translation: [j("Maukah", "qmark"), j(" menonton", "action"), j(" film?", "object")],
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
        translation: [j("Memberikan", "action"), j(" bunga.", "object")],
      },
      {
        label: "Langkah 2 · Tambah penerima dengan に",
        hint: "Orang yang menerima + に diletakkan sebelum benda yang diberikan.",
        japanese: [j("母に", "destination"), j("花を", "object"), j("あげます。", "action")],
        translation: [j("Memberikan", "action"), j(" bunga", "object"), j(" kepada ibu.", "destination")],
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
        translation: [j("Mahal.", "predicate")],
      },
      {
        label: "Langkah 3 · Gabungkan dengan ですが、",
        hint: "Ganti です。 pada kalimat pertama menjadi ですが、 lalu sambung dengan kalimat kedua.",
        japanese: [j("日本の食べ物は", "topic"), j("おいしいですが、", "relation"), j("高いです。", "predicate")],
        translation: [j("Makanan Jepang", "topic"), j(" enak,", "predicate"), j(" tetapi", "relation"), j(" mahal.", "predicate")],
      },
      {
        label: "Langkah 4 · Perkuat dengan とても",
        reuse: ["Bab 8"],
        japanese: [j("日本の食べ物は", "topic"), j("おいしいですが、", "relation"), j("とても", "quantity"), j("高いです。", "predicate")],
        translation: [j("Makanan Jepang", "topic"), j(" enak,", "predicate"), j(" tetapi", "relation"), j(" sangat", "quantity"), j(" mahal.", "predicate")],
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
        translation: [j("Baik hati.", "predicate")],
      },
      {
        label: "Langkah 3 · Sambung dengan そして、",
        hint: "Taruh そして、 di awal kalimat kedua.",
        japanese: [j("ミラーさんは", "topic"), j("ハンサムです。", "predicate"), j("そして、", "relation"), j("親切です。", "predicate")],
        translation: [j("Miller", "topic"), j(" tampan.", "predicate"), j(" Dan", "relation"), j(" baik hati.", "predicate")],
      },
      {
        label: "Langkah 4 · Perkuat dengan とても",
        reuse: ["Bab 8"],
        japanese: [j("ミラーさんは", "topic"), j("ハンサムです。", "predicate"), j("そして、", "relation"), j("とても", "quantity"), j("親切です。", "predicate")],
        translation: [j("Miller", "topic"), j(" tampan.", "predicate"), j(" Dan", "relation"), j(" sangat", "quantity"), j(" baik hati.", "predicate")],
      },
    ],
  },
};

export function getSentenceBuild(key: string): GrammarSentenceBuild | undefined {
  return SENTENCE_BUILDS[key];
}
