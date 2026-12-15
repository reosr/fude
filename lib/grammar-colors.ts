// DIHASILKAN otomatis dari anotasi peran kata. Kunci: "LEVEL:bab:indeks-pola" (sama seperti MINNA_GRAMMAR_VISUALS).
// Format teks: [peran:teks]  peran = n1 n2 n3 v adj adv time place q. Teks di luar tag = partikel/pelengkap.
//
// Aturan penulisan (supaya warna konsisten di rumus, contoh Jepang, dan terjemahan):
// - Di kalimat Jepang, partikel (は/を/で/へ/に/と/の/です/ます) dibiarkan abu-abu.
// - Di terjemahan Indonesia, kata depan ikut ke dalam warna kelompoknya
//   (mis. "ke sekolah", "naik bus", "bersama teman") supaya jelas pasangan dari kata Jepangnya.
// - か (partikel tanya) selalu diwarnai kuning (q), sama seperti kata tanya.
import type { ColoredGrammarData } from "@/components/SentencePattern";

export const MINNA_GRAMMAR_COLORS: Record<string, ColoredGrammarData> = {
  "N5:1:0": {
    formula: "[n1:N1]は[n2:N2]です",
    formulaId: "[n1:N1] adalah [n2:N2]",
    examples: [
      {
        jp: "[n1:<ruby>私<rt>わたし</rt></ruby>]は[n2:<ruby>学生<rt>がくせい</rt></ruby>]です。",
        id: "[n1:Saya] adalah [n2:pelajar].",
      },
      {
        jp: "[n1:ミラーさん]は[n2:<ruby>会社員<rt>かいしゃいん</rt></ruby>]です。",
        id: "[n1:Miller] adalah [n2:karyawan perusahaan].",
      },
      {
        jp: "[n1:サントスさん]は[n2:ブラジル<ruby>人<rt>じん</rt></ruby>]です。",
        id: "[n1:Santos] adalah [n2:orang Brasil].",
      },
    ],
    note: "は dibaca “wa”. Kata “adalah” sering dihilangkan dalam bahasa Indonesia sehari-hari.",
  },
  "N5:1:1": {
    formula: "[n1:N1]は[n2:N2]じゃありません",
    formulaId: "[n1:N1] bukan [n2:N2]",
    examples: [
      {
        jp: "[n1:<ruby>私<rt>わたし</rt></ruby>]は[n2:<ruby>先生<rt>せんせい</rt></ruby>]じゃありません。",
        id: "[n1:Saya] bukan [n2:guru].",
      },
      {
        jp: "[n1:ミラーさん]は[n2:<ruby>医者<rt>いしゃ</rt></ruby>]ではありません。",
        id: "[n1:Miller] bukan [n2:dokter].",
      },
      {
        jp: "[n1:サントスさん]は[n2:<ruby>医者<rt>いしゃ</rt></ruby>]じゃありません。",
        id: "[n1:Santos] bukan [n2:dokter].",
      },
    ],
    note: "じゃありません dipakai saat berbicara; ではありません lebih formal.",
  },
  "N5:1:2": {
    formula: "[n1:N1]は[n2:N2]です[q:か]",
    formulaId: "[q:Apakah] [n1:N1] adalah [n2:N2]?",
    examples: [
      {
        jp: "[n1:ミラーさん]は[n2:<ruby>会社員<rt>かいしゃいん</rt></ruby>]です[q:か]。",
        id: "[q:Apakah] [n1:Miller] adalah [n2:karyawan perusahaan]?",
      },
      {
        jp: "[n1:<ruby>私<rt>わたし</rt></ruby>]は[n2:<ruby>学生<rt>がくせい</rt></ruby>]です[q:か]。",
        id: "[q:Apakah] [n1:saya] adalah [n2:pelajar]?",
      },
    ],
    note: "Cukup tambahkan か di akhir kalimat untuk membuat pertanyaan.",
  },
  "N5:1:3": {
    formula: "[n1:N1]は[n2:N2]の[n3:N3]です",
    formulaId: "[n1:N1] adalah [n3:N3] [n2:N2]",
    examples: [
      {
        jp: "[n1:ミラーさん]は[n2:IMC]の[n3:<ruby>社員<rt>しゃいん</rt></ruby>]です。",
        id: "[n1:Miller] adalah [n3:karyawan] [n2:IMC].",
      },
      {
        jp: "[n1:ワットさん]は[n2:<ruby>大学<rt>だいがく</rt></ruby>]の[n3:<ruby>先生<rt>せんせい</rt></ruby>]です。",
        id: "[n1:Watt] adalah [n3:dosen] [n2:universitas].",
      },
      {
        jp: "[n1:<ruby>私<rt>わたし</rt></ruby>]は[n2:<ruby>東京大学<rt>とうきょうだいがく</rt></ruby>]の[n3:<ruby>学生<rt>がくせい</rt></ruby>]です。",
        id: "[n1:Saya] adalah [n3:mahasiswa] [n2:Universitas Tokyo].",
      },
    ],
    note: "Urutan dibalik: bahasa Jepang menyebut N2 dulu (の), bahasa Indonesia menyebut N3 dulu.",
  },
  "N5:1:4": {
    formula: "[n1:N1][adv:も][n2:N2]です",
    formulaId: "[n1:N1] [adv:juga] [n2:N2]",
    examples: [
      {
        jp: "[n1:<ruby>私<rt>わたし</rt></ruby>][adv:も][n2:インドネシア<ruby>人<rt>じん</rt></ruby>]です。",
        id: "[n1:Saya] [adv:juga] [n2:orang Indonesia].",
      },
      {
        jp: "[n1:サントスさん][adv:も][n2:<ruby>会社員<rt>かいしゃいん</rt></ruby>]です。",
        id: "[n1:Santos] [adv:juga] [n2:karyawan perusahaan].",
      },
    ],
    note: "も menggantikan は (bukan ditambahkan setelahnya).",
  },
  "N5:1:5": {
    formula: "[n1:N1]は[n2:Angka＋歳]です",
    formulaId: "[n1:N1] berumur [n2:angka＋tahun]",
    examples: [
      {
        jp: "[n1:<ruby>妹<rt>いもうと</rt></ruby>]は[n2:<ruby>十歳<rt>じゅっさい</rt></ruby>]です。",
        id: "[n1:Adik perempuan saya] berumur [n2:sepuluh tahun].",
      },
      {
        jp: "[n1:お<ruby>兄<rt>にい</rt></ruby>さん]は[q:<ruby>何歳<rt>なんさい</rt></ruby>]です[q:か]。",
        id: "[q:Berapa umur] [n1:kakak laki-laki Anda]?",
      },
    ],
    note: "Tanya umur: 何歳ですか (sopan: おいくつですか).",
  },
  "N5:5:0": {
    formula: "[n1:N1]は[place:Tempat]へ[v:行きます／来ます／帰ります]",
    formulaId: "[n1:N1] [v:pergi／datang／pulang] [place:ke tempat]",
    examples: [
      {
        jp: "[time:<ruby>毎日<rt>まいにち</rt></ruby>][place:<ruby>学校<rt>がっこう</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        id: "[time:Setiap hari] [n1:saya] [v:pergi] [place:ke sekolah].",
      },
      {
        jp: "[time:<ruby>去年<rt>きょねん</rt></ruby>][place:<ruby>日本<rt>にほん</rt></ruby>]へ[v:<ruby>来<rt>き</rt></ruby>ました]。",
        id: "[time:Tahun lalu] [n1:saya] [v:datang] [place:ke Jepang].",
      },
      {
        jp: "[time:<ruby>七時<rt>しちじ</rt></ruby>]に[place:<ruby>家<rt>いえ</rt></ruby>]へ[v:<ruby>帰<rt>かえ</rt></ruby>ります]。",
        id: "[n1:Saya] [v:pulang] [place:ke rumah] [time:pukul tujuh].",
      },
    ],
    note: "へ dibaca “e” saat menjadi partikel arah.",
  },
  "N5:5:1": {
    formula: "[n1:N1]は[n3:Kendaraan]で[place:Tempat]へ[v:行きます]",
    formulaId: "[n1:N1] [v:pergi] [place:ke tempat] [n3:naik kendaraan]",
    examples: [
      {
        jp: "[n3:バス]で[place:<ruby>会社<rt>かいしゃ</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        id: "[n1:Saya] [v:pergi] [place:ke kantor] [n3:naik bus].",
      },
      {
        jp: "[n3:<ruby>電車<rt>でんしゃ</rt></ruby>]で[place:<ruby>京都<rt>きょうと</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        id: "[n1:Saya] [v:pergi] [place:ke Kyoto] [n3:naik kereta].",
      },
      {
        jp: "[n3:<ruby>歩<rt>ある</rt></ruby>いて][place:<ruby>学校<rt>がっこう</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        id: "[n1:Saya] [v:pergi] [place:ke sekolah] [n3:dengan berjalan kaki].",
      },
    ],
    note: "Khusus berjalan kaki memakai 歩いて (tanpa で).",
  },
  "N5:5:2": {
    formula: "[n1:N1]は[n3:Orang]と[place:Tempat]へ[v:行きます]",
    formulaId: "[n1:N1] [v:pergi] [place:ke tempat] [n3:bersama orang]",
    examples: [
      {
        jp: "[n3:<ruby>友達<rt>ともだち</rt></ruby>]と[place:<ruby>東京<rt>とうきょう</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        id: "[n1:Saya] [v:pergi] [place:ke Tokyo] [n3:bersama teman].",
      },
      {
        jp: "[n3:<ruby>家族<rt>かぞく</rt></ruby>]と[place:<ruby>大阪<rt>おおさか</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        id: "[n1:Saya] [v:pergi] [place:ke Osaka] [n3:bersama keluarga].",
      },
      {
        jp: "[n3:<ruby>一人<rt>ひとり</rt></ruby>]で[place:<ruby>日本<rt>にほん</rt></ruby>]へ[v:<ruby>来<rt>き</rt></ruby>ました]。",
        id: "[n1:Saya] [v:datang] [place:ke Jepang] [n3:sendirian].",
      },
    ],
    note: "Kalau pergi sendirian, pakai 一人で (bukan と).",
  },
  "N5:5:3": {
    formula: "[n1:N1]は[time:Waktu]に[place:Tempat]へ[v:行きます]",
    formulaId: "[time:Waktu] [n1:N1] [v:pergi] [place:ke tempat]",
    examples: [
      {
        jp: "[time:<ruby>日曜日<rt>にちようび</rt></ruby>]に[n3:<ruby>友達<rt>ともだち</rt></ruby>]と[place:<ruby>大阪<rt>おおさか</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        id: "[time:Hari Minggu] [n1:saya] [v:pergi] [place:ke Osaka] [n3:bersama teman].",
      },
      {
        jp: "[time:<ruby>七月<rt>しちがつ</rt></ruby><ruby>十五日<rt>じゅうごにち</rt></ruby>]に[place:<ruby>日本<rt>にほん</rt></ruby>]へ[v:<ruby>来<rt>き</rt></ruby>ます]。",
        id: "[n1:Saya] [v:datang] [place:ke Jepang] [time:pada tanggal 15 Juli].",
      },
    ],
    note: "Waktu bisa ditaruh di awal kalimat; に ditambahkan setelah waktu yang spesifik (hari, tanggal, jam).",
  },
  "N5:6:0": {
    formula: "[n1:N1]は[n2:N2]を[v:V]",
    formulaId: "[n1:N1] [v:V] [n2:N2]",
    examples: [
      {
        jp: "[n2:<ruby>朝<rt>あさ</rt></ruby>ごはん]を[v:<ruby>食<rt>た</rt></ruby>べます]。",
        id: "[n1:Saya] [v:makan] [n2:pagi].",
      },
      {
        jp: "[n2:<ruby>映画<rt>えいが</rt></ruby>]を[v:<ruby>見<rt>み</rt></ruby>ます]。",
        id: "[n1:Saya] [v:menonton] [n2:film].",
      },
      {
        jp: "[time:<ruby>日曜日<rt>にちようび</rt></ruby>]、[q:<ruby>何<rt>なに</rt></ruby>]を[v:します][q:か]。",
        id: "[time:Hari Minggu], [n1:kamu] [v:melakukan] [q:apa]?",
      },
    ],
    note: "を dibaca “o”. Objek (N2) ditandai を, lalu kata kerja ada di akhir kalimat.",
  },
  "N5:6:1": {
    formula: "[n1:N1]は[n2:Kegiatan]を[v:します]",
    formulaId: "[n1:N1] [v:melakukan／bermain／mengadakan] [n2:kegiatan]",
    examples: [
      {
        jp: "[time:<ruby>日曜日<rt>にちようび</rt></ruby>]に[n2:サッカー]を[v:します]。",
        id: "[n1:Saya] [v:bermain] [n2:sepak bola] [time:pada hari Minggu].",
      },
      {
        jp: "[n3:<ruby>友達<rt>ともだち</rt></ruby>]と[n2:テニス]を[v:します]。",
        id: "[n1:Saya] [v:bermain] [n2:tenis] [n3:bersama teman].",
      },
      {
        jp: "[time:<ruby>来週<rt>らいしゅう</rt></ruby>]、[n2:パーティー]を[v:します]。",
        id: "[time:Minggu depan] [n1:kami] [v:mengadakan] [n2:pesta].",
      },
    ],
    note: "します (melakukan) menyesuaikan dengan kegiatannya: olahraga = bermain, pesta = mengadakan.",
  },
  "N5:6:2": {
    formula: "[n1:N1]は[place:Tempat]で[v:V]",
    formulaId: "[n1:N1] [v:V] [place:di tempat]",
    examples: [
      {
        jp: "[place:<ruby>図書館<rt>としょかん</rt></ruby>]で[v:<ruby>勉強<rt>べんきょう</rt></ruby>します]。",
        id: "[n1:Saya] [v:belajar] [place:di perpustakaan].",
      },
      {
        jp: "[place:<ruby>食堂<rt>しょくどう</rt></ruby>]で[n2:<ruby>昼<rt>ひる</rt></ruby>ごはん]を[v:<ruby>食<rt>た</rt></ruby>べます]。",
        id: "[n1:Saya] [v:makan] [n2:siang] [place:di kantin].",
      },
      {
        jp: "[place:<ruby>公園<rt>こうえん</rt></ruby>]で[n3:<ruby>友達<rt>ともだち</rt></ruby>]と[n2:サッカー]を[v:します]。",
        id: "[n1:Saya] [v:bermain] [n2:sepak bola] [n3:bersama teman] [place:di taman].",
      },
    ],
    note: "で menandai tempat berlangsungnya kegiatan. Objek bisa ditambah: [Tempat]で[N]を[V].",
  },
  "N5:6:3": {
    formula: "[n2:N]を[v:V-ませんか]",
    formulaId: "Maukah [n1:kamu] [v:V] [n2:N]?",
    examples: [
      {
        jp: "[adv:いっしょに][n2:<ruby>映画<rt>えいが</rt></ruby>]を[v:<ruby>見<rt>み</rt></ruby>ませんか]。",
        id: "Maukah [n1:kamu] [v:menonton] [n2:film] [adv:bersama-sama]?",
      },
      {
        jp: "[time:<ruby>土曜日<rt>どようび</rt></ruby>]に[n2:テニス]を[v:しませんか]。",
        id: "Maukah [n1:kamu] [v:bermain] [n2:tenis] [time:pada hari Sabtu]?",
      },
    ],
    note: "V-ませんか dipakai untuk mengajak dengan sopan.",
  },
  "N5:6:4": {
    formula: "[n2:N]を[v:V-ましょう]",
    formulaId: "Ayo [v:V] [n2:N]",
    examples: [
      {
        jp: "[adv:いっしょに][n2:<ruby>昼<rt>ひる</rt></ruby>ごはん]を[v:<ruby>食<rt>た</rt></ruby>べましょう]。",
        id: "Ayo [v:makan] [n2:siang] [adv:bersama-sama].",
      },
      {
        jp: "[adv:<ruby>少<rt>すこ</rt></ruby>し][v:<ruby>休<rt>やす</rt></ruby>みましょう]。",
        id: "Ayo [v:istirahat] [adv:sebentar].",
      },
      {
        jp: "[place:ここ]で[adv:<ruby>少<rt>すこ</rt></ruby>し][v:<ruby>休<rt>やす</rt></ruby>みましょう]。",
        id: "Ayo [v:istirahat] [adv:sebentar] [place:di sini].",
      },
    ],
    note: "V-ましょう dipakai untuk mengajak atau menyetujui ajakan (“mari…”).",
  },
};