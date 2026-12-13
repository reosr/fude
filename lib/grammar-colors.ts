// DIHASILKAN otomatis dari anotasi peran kata. Kunci: "LEVEL:bab:indeks-pola" (sama seperti MINNA_GRAMMAR_VISUALS).
// Format teks: [peran:teks]  peran = n1 n2 n3 v adj adv time place q. Teks di luar tag = partikel/pelengkap.
import type { ColoredGrammarData } from "@/components/SentencePattern";
import type { GrammarPatternVisual, GrammarColorSegment } from "@/components/GrammarPatternDisplay";
import { MINNA_GRAMMAR_VISUALS } from "@/lib/grammar-visuals";

const LEGACY_ROLE_TO_CLAUDE_ROLE = {
  topic: "n1",
  predicate: "n2",
  action: "v",
  object: "n2",
  subject: "n2",
  reason: "adv",
  destination: "place",
  location: "place",
  method: "n3",
  time: "time",
  quantity: "adv",
  relation: "adv",
  question: "q",
  qmark: "q",
  polite: "p",
  modifier: "adv",
} as const;

function toClaudeTaggedSegment(segment: GrammarColorSegment): string {
  const text = segment.text
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replaceAll("[", "［")
    .replaceAll("]", "］");
  const role = segment.role
    ? LEGACY_ROLE_TO_CLAUDE_ROLE[segment.role]
    : undefined;
  return role ? "[" + role + ":" + text + "]" : text;
}

/**
 * Memindahkan anotasi visual lama ke format SentencePattern/Claude.
 * Teks, urutan, dan batas potongan dipertahankan; yang diganti hanya renderer/paletnya.
 */
export function grammarVisualToColoredData(
  visual: GrammarPatternVisual,
  fallbackFormula = "",
): ColoredGrammarData {
  const formula = visual.formulaSegments?.length
    ? visual.formulaSegments.map(toClaudeTaggedSegment).join("")
    : fallbackFormula;

  return {
    formula,
    examples: (visual.examples ?? []).map((example) => ({
      jp: (example.japanese ?? []).map(toClaudeTaggedSegment).join(""),
      id: (example.translation ?? []).map(toClaudeTaggedSegment).join(""),
    })),
    note: visual.explanations?.map((item) => item.text).filter(Boolean).join("\n"),
  };
}

const CLAUDE_MINNA_GRAMMAR_COLORS: Record<string, ColoredGrammarData> = {
  "N5:1:0": {
    "formula": "[n1:N1]は[n2:N2]です",
    "formulaId": "[n1:N1] adalah [n2:N2]",
    "examples": [
      {
        "jp": "[n1:<ruby>私<rt>わたし</rt></ruby>]は[n2:<ruby>学生<rt>がくせい</rt></ruby>]です。",
        "id": "[n1:Saya] [n2:pelajar]."
      },
      {
        "jp": "[n1:ミラーさん]は[n2:<ruby>会社員<rt>かいしゃいん</rt></ruby>]です。",
        "id": "[n1:Miller] adalah [n2:karyawan perusahaan]."
      },
      {
        "jp": "[n1:サントスさん]は[n2:ブラジル<ruby>人<rt>じん</rt></ruby>]です。",
        "id": "[n1:Santos] adalah [n2:orang Brasil]."
      }
    ]
  },
  "N5:1:1": {
    "formula": "[n1:N1]は[n2:N2]じゃありません",
    "formulaId": "[n1:N1] bukan [n2:N2]",
    "examples": [
      {
        "jp": "[n1:<ruby>私<rt>わたし</rt></ruby>]は[n2:<ruby>先生<rt>せんせい</rt></ruby>]じゃありません。",
        "id": "[n1:Saya] bukan [n2:guru]."
      },
      {
        "jp": "[n1:ミラーさん]は[n2:<ruby>医者<rt>いしゃ</rt></ruby>]ではありません。",
        "id": "[n1:Miller] bukan [n2:dokter]."
      },
      {
        "jp": "[n1:サントスさん]は[n2:医者]じゃありません。",
        "id": "[n1:Santos] bukan [n2:dokter]."
      }
    ]
  },
  "N5:1:2": {
    "formula": "[n1:N1]は[n2:N2]です[q:か]",
    "formulaId": "Apakah [n1:N1] adalah [n2:N2]?",
    "examples": [
      {
        "jp": "[n1:ミラーさん]は[n2:<ruby>会社員<rt>かいしゃいん</rt></ruby>]です[q:か]。",
        "id": "Apakah [n1:Miller] [n2:karyawan perusahaan]?"
      }
    ]
  },
  "N5:1:3": {
    "formula": "[n1:N1]は[n2:N2]の[n3:N3]です",
    "formulaId": "[n1:N1] adalah [n3:N3] [n2:N2]",
    "examples": [
      {
        "jp": "[n1:ミラーさん]は[n2:IMC]の[n3:<ruby>社員<rt>しゃいん</rt></ruby>]です。",
        "id": "[n1:Miller] adalah [n3:karyawan] [n2:IMC]."
      },
      {
        "jp": "[n1:ワットさん]は[n2:<ruby>大学<rt>だいがく</rt></ruby>]の[n3:<ruby>先生<rt>せんせい</rt></ruby>]です。",
        "id": "[n1:Wat] adalah [n3:dosen] di [n2:universitas]."
      },
      {
        "jp": "[n1:私]は[n2:東京大学]の[n3:学生]です。",
        "id": "[n1:Saya] [n3:mahasiswa] [n2:Universitas Tokyo]."
      }
    ]
  },
  "N5:1:4": {
    "formula": "[n1:N1][adv:も][n2:N2]です",
    "formulaId": "[n1:N1] [adv:juga] [n2:N2]",
    "examples": [
      {
        "jp": "[n1:<ruby>私<rt>わたし</rt></ruby>][adv:も][n2:インドネシア<ruby>人<rt>じん</rt></ruby>]です。",
        "id": "[n1:Saya] [adv:juga] [n2:orang Indonesia]."
      }
    ]
  },
  "N5:1:5": {
    "formula": "[n1:N1]は[n2:angka]歳です",
    "formulaId": "[n1:N1] berumur [n2:angka] tahun",
    "examples": [
      {
        "jp": "[n1:<ruby>妹<rt>いもうと</rt></ruby>]は[n2:<ruby>十歳<rt>じゅっさい</rt></ruby>]です。",
        "id": "[n1:Adik perempuan saya] berumur [n2:sepuluh tahun]."
      },
      {
        "jp": "[n1:お<ruby>兄<rt>にい</rt></ruby>さん]は[q:<ruby>何歳<rt>なんさい</rt></ruby>]ですか。",
        "id": "Berapa umur [n1:kakak laki-laki Anda]?"
      }
    ]
  },
  "N5:5:0": {
    "formula": "[place:Tempat]へ[v:行きます／来ます／帰ります]",
    "formulaId": "[v:Pergi／datang／pulang] ke [place:tempat]",
    "examples": [
      {
        "jp": "[time:<ruby>毎日<rt>まいにち</rt></ruby>][place:<ruby>学校<rt>がっこう</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        "id": "[time:Setiap hari] [n1:saya] [v:pergi] ke [place:sekolah]."
      },
      {
        "jp": "[time:<ruby>去年<rt>きょねん</rt></ruby>][place:<ruby>日本<rt>にほん</rt></ruby>]へ[v:<ruby>来<rt>き</rt></ruby>ました]。",
        "id": "[time:Tahun lalu] [n1:saya] [v:datang] ke [place:Jepang]."
      },
      {
        "jp": "[time:<ruby>七時<rt>しちじ</rt></ruby>]に[place:<ruby>家<rt>いえ</rt></ruby>]へ[v:<ruby>帰<rt>かえ</rt></ruby>ります]。",
        "id": "[n1:Saya] [v:pulang] ke [place:rumah] [time:pukul tujuh]."
      }
    ]
  },
  "N5:5:1": {
    "formula": "[n3:Kendaraan]で[place:Tempat]へ[v:行きます]",
    "formulaId": "[v:Pergi] ke [place:tempat] naik [n3:kendaraan]",
    "examples": [
      {
        "jp": "[n3:バス]で[place:<ruby>会社<rt>かいしゃ</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        "id": "[n1:Saya] [v:pergi] ke [place:kantor] naik [n3:bus]."
      },
      {
        "jp": "[n3:<ruby>電車<rt>でんしゃ</rt></ruby>]で[place:<ruby>京都<rt>きょうと</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        "id": "[n1:Saya] [v:pergi] ke [place:Kyoto] naik [n3:kereta]."
      },
      {
        "jp": "[n3:<ruby>歩<rt>ある</rt></ruby>いて][place:<ruby>学校<rt>がっこう</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        "id": "[n1:Saya] [v:pergi] ke [place:sekolah] dengan [n3:berjalan kaki]."
      }
    ]
  },
  "N5:5:2": {
    "formula": "[n3:Orang]と[place:Tempat]へ[v:行きます]",
    "formulaId": "[v:Pergi] ke [place:tempat] bersama [n3:orang]",
    "examples": [
      {
        "jp": "[n3:<ruby>友達<rt>ともだち</rt></ruby>]と[place:<ruby>東京<rt>とうきょう</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        "id": "[n1:Saya] [v:pergi] ke [place:Tokyo] bersama [n3:teman]."
      },
      {
        "jp": "[n3:<ruby>一人<rt>ひとり</rt></ruby>]で[place:<ruby>日本<rt>にほん</rt></ruby>]へ[v:<ruby>来<rt>き</rt></ruby>ました]。",
        "id": "[n1:Saya] [v:datang] ke [place:Jepang] [n3:sendirian]."
      },
      {
        "jp": "[n3:家族]と[place:大阪]へ[v:行きます]。",
        "id": "[n1:Saya] [v:pergi] ke [place:Osaka] bersama [n3:keluarga]."
      }
    ]
  },
  "N5:5:3": {
    "formula": "[time:Waktu]に[place:Tempat]へ[v:行きます]",
    "formulaId": "[time:Waktu] [v:pergi] ke [place:tempat]",
    "examples": [
      {
        "jp": "[time:<ruby>日曜日<rt>にちようび</rt></ruby>]に[n3:<ruby>友達<rt>ともだち</rt></ruby>]と[place:<ruby>大阪<rt>おおさか</rt></ruby>]へ[v:<ruby>行<rt>い</rt></ruby>きます]。",
        "id": "[time:Hari Minggu] [n1:saya] [v:pergi] ke [place:Osaka] bersama [n3:teman]."
      },
      {
        "jp": "[time:<ruby>七月<rt>しちがつ</rt></ruby><ruby>十五日<rt>じゅうごにち</rt></ruby>]に[place:<ruby>日本<rt>にほん</rt></ruby>]へ[v:<ruby>来<rt>き</rt></ruby>ます]。",
        "id": "[n1:Saya] [v:datang] ke [place:Jepang] pada [time:tanggal 15 Juli]."
      }
    ]
  },
  "N5:6:0": {
    "formula": "[n2:N]を[v:V]",
    "formulaId": "[v:V] [n2:N]",
    "examples": [
      {
        "jp": "[n2:<ruby>朝<rt>あさ</rt></ruby>ごはん]を[v:<ruby>食<rt>た</rt></ruby>べます]。",
        "id": "[n1:Saya] [v:menyantap] [n2:sarapan]."
      },
      {
        "jp": "[time:<ruby>日曜日<rt>にちようび</rt></ruby>]、[q:<ruby>何<rt>なに</rt></ruby>]を[v:します]か。",
        "id": "[time:Hari Minggu], [n1:kamu] [v:melakukan] [q:apa]?"
      },
      {
        "jp": "[n2:<ruby>映画<rt>えいが</rt></ruby>]を[v:<ruby>見<rt>み</rt></ruby>ます]。",
        "id": "[n1:Saya] [v:menonton] [n2:film]."
      }
    ]
  },
  "N5:6:1": {
    "formula": "[n2:Kegiatan]を[v:します]",
    "formulaId": "[v:Melakukan／bermain] [n2:kegiatan]",
    "examples": [
      {
        "jp": "[time:<ruby>日曜日<rt>にちようび</rt></ruby>]に[n2:サッカー]を[v:します]。",
        "id": "[n1:Saya] [v:bermain] [n2:sepak bola] pada [time:hari Minggu]."
      },
      {
        "jp": "[n3:<ruby>友達<rt>ともだち</rt></ruby>]と[n2:テニス]を[v:します]。",
        "id": "[n1:Saya] [v:bermain] [n2:tenis] bersama [n3:teman]."
      },
      {
        "jp": "[time:<ruby>来週<rt>らいしゅう</rt></ruby>]、[n2:パーティー]を[v:します]。",
        "id": "[time:Minggu depan] [n1:kami] [v:mengadakan] [n2:pesta]."
      }
    ]
  },
  "N5:6:2": {
    "formula": "[place:Tempat]で[v:V]",
    "formulaId": "[v:V] di [place:tempat]",
    "examples": [
      {
        "jp": "[place:<ruby>図書館<rt>としょかん</rt></ruby>]で[v:<ruby>勉強<rt>べんきょう</rt></ruby>します]。",
        "id": "[n1:Saya] [v:belajar] di [place:perpustakaan]."
      },
      {
        "jp": "[place:<ruby>食堂<rt>しょくどう</rt></ruby>]で[n2:<ruby>昼<rt>ひる</rt></ruby>ごはん]を[v:<ruby>食<rt>た</rt></ruby>べます]。",
        "id": "[n1:Saya] [v:menyantap] [n2:hidangan siang] di [place:kantin]."
      },
      {
        "jp": "[place:公園]で[n3:友達]と[n2:サッカー]を[v:します]。",
        "id": "[n1:Saya] [v:bermain] [n2:sepak bola] bersama [n3:teman] di [place:taman]."
      }
    ]
  },
  "N5:6:3": {
    "formula": "[n2:N]を[v:V-ませんか]",
    "formulaId": "Maukah [n1:kamu] [v:V] [n2:N]?",
    "examples": [
      {
        "jp": "[adv:いっしょに][n2:<ruby>映画<rt>えいが</rt></ruby>]を[v:<ruby>見<rt>み</rt></ruby>ませんか]。",
        "id": "Maukah [n1:kamu] [v:menonton] [n2:film] [adv:bersama]?"
      },
      {
        "jp": "[time:<ruby>土曜日<rt>どようび</rt></ruby>]に[n2:テニス]を[v:しませんか]。",
        "id": "Maukah [n1:kamu] [v:bermain] [n2:tenis] pada [time:hari Sabtu]?"
      }
    ]
  },
  "N5:6:4": {
    "formula": "[n2:N]を[v:V-ましょう]",
    "formulaId": "Ayo [v:V] [n2:N]",
    "examples": [
      {
        "jp": "[adv:<ruby>少<rt>すこ</rt></ruby>し][v:<ruby>休<rt>やす</rt></ruby>みましょう]。",
        "id": "Mari [v:istirahat] [adv:sebentar]."
      },
      {
        "jp": "[adv:いっしょに][n2:<ruby>昼<rt>ひる</rt></ruby>ごはん]を[v:<ruby>食<rt>た</rt></ruby>べましょう]。",
        "id": "Ayo [v:menyantap] [n2:hidangan siang] [adv:bersama]."
      },
      {
        "jp": "[place:ここ]で[adv:少し][v:休みましょう]。",
        "id": "Ayo [v:istirahat] [adv:sebentar] di [place:sini]."
      }
    ]
  }
};

// Anotasi Minna sebelumnya tetap dipakai sebagai fallback yang sudah dikonversi ke gaya Claude.
// Jika suatu pola memiliki anotasi Claude yang lebih baru, data Claude akan menimpanya.
const LEGACY_MINNA_GRAMMAR_COLORS = Object.fromEntries(
  Object.entries(MINNA_GRAMMAR_VISUALS).map(([key, visual]) => [
    `N5:${key}`,
    grammarVisualToColoredData(visual),
  ]),
) as Record<string, ColoredGrammarData>;

export const MINNA_GRAMMAR_COLORS: Record<string, ColoredGrammarData> = {
  ...LEGACY_MINNA_GRAMMAR_COLORS,
  ...CLAUDE_MINNA_GRAMMAR_COLORS,
};

// Irodori: anotasi memakai parser, palet, dan komponen SentencePattern yang sama.
export const IRODORI_GRAMMAR_COLORS: Record<string, ColoredGrammarData> = {
  "starter:2": {
    formula: "[n1:Benda yang ditunjuk]は[n2:bahasa yang digunakan]で[q:何と][v:言いますか]。",
    formulaId: "[n1:Benda yang ditunjuk] [v:disebut] [q:apa] [n2:dalam bahasa yang digunakan]?",
    examples: [
      {
        jp: "[n1:これ]は[n2:<ruby>日本語<rt>にほんご</rt></ruby>]で[q:何と][v:<ruby>言<rt>い</rt></ruby>いますか]？",
        id: "[n1:Ini] [v:disebut] [q:apa] [n2:dalam bahasa Jepang]?",
      },
    ],
    note: "Ganti benda yang ditunjuk atau kata yang ingin kamu tanyakan. Dengarkan jawaban, lalu coba ucapkan kembali.",
  },
  "pre-intermediate:1:0": {
    formula: "[n1:Hal yang ingin diingat] + [q:でしたっけ？] ／ [n1:Kalimat bentuk biasa] + [q:んでしたっけ？]",
    formulaId: "[n1:Hal yang ingin diingat] [q:apa, ya?]",
    examples: [
      {
        jp: "[n1:フットサル]って、[q:何でしたっけ]？",
        id: "[n1:Futsal] [q:itu apa, ya?]",
      },
      {
        jp: "[n1:イベント]は、[time:<ruby>日曜日<rt>にちようび</rt></ruby>][q:でしたっけ]？",
        id: "[n1:Acaranya] [time:hari Minggu] [q:ya?]",
      },
    ],
  },
  "pre-intermediate:1:1": {
    formula: "[v:Kata kerja bentuk kamus] + [v:ことに なりました] ／ [v:Kata kerja bentuk ない] + [v:ことに なりました]",
    formulaId: "[v:Diputuskan untuk melakukan sesuatu] ／ [v:Diputuskan untuk tidak melakukan sesuatu]",
    examples: [
      {
        jp: "[time:<ruby>来月<rt>らいげつ</rt></ruby>]、[n2:<ruby>学校<rt>がっこう</rt></ruby>のイベント]に[v:<ruby>参加<rt>さんか</rt></ruby>することになりました]。",
        id: "[time:Bulan depan,] [n1:saya] [v:jadi ikut] [n2:acara sekolah.]",
      },
      {
        jp: "[adv:<ruby>雨<rt>あめ</rt></ruby>のため、][n1:<ruby>試合<rt>しあい</rt></ruby>]は[v:<ruby>行<rt>おこな</rt></ruby>わないことになりました]。",
        id: "[adv:Karena hujan,] [n1:pertandingan] [v:diputuskan tidak diadakan.]",
      },
    ],
  },
  "pre-intermediate:1:2": {
    formula: "[v:Kata kerja bentuk て] + [q:くれませんか？]",
    formulaId: "[q:Maukah kamu] [v:melakukan sesuatu untuk saya?]",
    examples: [
      {
        jp: "[adv:よかったら、][adv:いっしょに][v:<ruby>見<rt>み</rt></ruby>に<ruby>来<rt>き</rt></ruby>て][q:くれませんか]？",
        id: "[adv:Kalau berkenan,] [q:maukah kamu] [v:datang menonton bersama saya?]",
      },
      {
        jp: "[n2:イベントの<ruby>時間<rt>じかん</rt></ruby>]を[v:<ruby>教<rt>おし</rt></ruby>えて][q:くれませんか]？",
        id: "[q:Bisakah kamu] [v:memberi tahu saya] [n2:waktu acaranya?]",
      },
    ],
  },
};
