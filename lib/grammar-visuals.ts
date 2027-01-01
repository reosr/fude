import type { GrammarColorSegment, GrammarPatternVisual, GrammarRole } from "@/components/GrammarPatternDisplay";
import minnaExampleSegments from "@/data/minna-example-segments.json";
import { getMinnaExampleColors } from "@/lib/minna-example-colors";
import { getFormulaGuide } from "@/lib/formula-guides";
import { composeSentenceBuild, getSentenceBuildExamples } from "@/lib/sentence-composition";
import { getSentenceBuild } from "@/lib/sentence-builds";

const s = (text: string, role?: GrammarRole): GrammarColorSegment => ({
  text,
  ...(role ? { role } : {}),
});

const example = (
  japanese: GrammarColorSegment[],
  translation: GrammarColorSegment[],
) => ({ japanese, translation });

const TOPIC_NOTE = {
  role: "topic" as const,
  title: "Ungu — Penanda topik",
  text: "Partikel は digunakan sebagai penanda topik. Kata atau frasa sebelum は menunjukkan siapa atau apa yang sedang dibicarakan dalam kalimat.",
};

const PREDICATE_NOTE = {
  role: "predicate" as const,
  title: "Kuning — Informasi tentang topik",
  text: "Bagian ini memberikan informasi tentang topik. Pada pola ini, kata benda menjelaskan identitas atau status, sedangkan です membuat pernyataannya terdengar sopan.",
};

export const MINNA_GRAMMAR_VISUALS: Record<string, GrammarPatternVisual> = {
  "1:0": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "predicate"), s(" です。", "predicate")],
    examples: [
      example(
        [
          { text: "私は", role: "topic" },
          { text: "学生", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Saya adalah", role: "topic" },
          { text: " pelajar.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "ミラーさんは", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller adalah", role: "topic" },
          { text: " karyawan perusahaan.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "サントスさんは", role: "topic" },
          { text: "ブラジル人", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Santos adalah", role: "topic" },
          { text: " orang Brasil.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "田中さんは", role: "topic" },
          { text: "医者です。", role: "predicate" },
        ],
        [
          { text: "Tanaka adalah", role: "topic" },
          { text: " dokter.", role: "predicate" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      {
        role: "predicate",
        title: "Kuning — Identitas atau keterangan",
        text: "学生 (がくせい = pelajar), 会社員 (かいしゃいん = karyawan perusahaan), dan ブラジル人 (ブラジルじん = orang Brasil) adalah informasi tentang topik.",
      },
    ],
  },
  "1:1": {
    formulaChoice: {
      prefix: [s(" KB1", "topic"), s(" は", "topic")],
      shared: [s(" KB2", "predicate")],
      alternatives: [
        [s("じゃありません。", "predicate")],
        [s("ではありません。", "predicate")],
      ],
    },
    examples: [
      example(
        [
          { text: "私は", role: "topic" },
          { text: "先生", role: "predicate" },
          { text: "じゃありません。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bukan guru.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "ミラーさんは", role: "topic" },
          { text: "医者", role: "predicate" },
          { text: "ではありません。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " bukan dokter.", role: "predicate" },
        ],
      ),
      example([{"text":"サントスさんは","role":"topic"},{"text":"医者","role":"predicate"},{"text":"じゃありません。","role":"predicate"}], [{"text":"Santos","role":"topic"},{"text":" bukan dokter.","role":"predicate"}]),
          example(
        [
          { text: "私は", role: "topic" },
          { text: "会社員じゃありません。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bukan karyawan perusahaan.", role: "predicate" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      {
        role: "predicate",
        title: "Kuning — Identitas yang disangkal",
        text: "Bagian kuning adalah identitas yang dinyatakan tidak benar. じゃありません dan ではありません sama-sama bentuk negatif sopan; ではありません terasa lebih formal.",
      },
    ],
  },
  "1:2": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "predicate"), s(" ですか。", "qmark")],
    examples: [
      example(
        [
          { text: "ミラーさんは", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です", role: "predicate" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Apakah ", role: "question" },
          { text: "Miller", role: "topic" },
          { text: " karyawan perusahaan", role: "predicate" },
          { text: "?", role: "question" },
        ],
      ),
      example(
        [
          { text: "はい、そうです。", role: "predicate" },
        ],
        [
          { text: "Ya, benar.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "いいえ、", role: "question" },
          { text: "会社員", role: "predicate" },
          { text: "じゃありません。", role: "predicate" },
        ],
        [
          { text: "Tidak, ", role: "question" },
          { text: "Miller", role: "topic" },
          { text: " bukan karyawan perusahaan.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "山田さんは", role: "topic" },
          { text: "学生です", role: "predicate" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Apakah ", role: "question" },
          { text: "Yamada", role: "topic" },
          { text: " pelajar?", role: "question" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      PREDICATE_NOTE,
      {
        role: "question",
        title: "Oranye — Penanda pertanyaan",
        text: "Partikel か di akhir kalimat mengubah pernyataan sopan menjadi pertanyaan. Urutan bagian kalimat tetap sama.",
      },
    ],
  },
  "1:3": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "relation"), s(" の", "relation"), s(" KB3", "relation"), s(" です", "polite")],
    examples: [
      example(
        [
          { text: "ミラーさんは", role: "topic" },
          { text: "IMCの社員", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller adalah", role: "topic" },
          { text: " karyawan IMC.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "ワットさんは", role: "topic" },
          { text: "大学の先生", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Wat adalah", role: "topic" },
          { text: " dosen di universitas.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "私は", role: "topic" },
          { text: "東京大学の学生", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " mahasiswa Universitas Tokyo.", role: "relation" },
        ],
      ),
          example(
        [
          { text: "木村さんは", role: "topic" },
          { text: "銀行の社員", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kimura adalah", role: "topic" },
          { text: " karyawan bank.", role: "relation" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      {
        role: "relation",
        title: "Magenta — Hubungan atau afiliasi",
        text: "の menghubungkan dua kata benda. Di sini, IMC atau 大学 (だいがく = universitas) adalah lembaganya, sedangkan 社員 (しゃいん = karyawan) atau 先生 (せんせい = pengajar) menjelaskan status orang tersebut.",
      },
    ],
  },
  "1:4": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "predicate"), s("です。", "predicate"), s(" KB3", "topic"), s(" も", "topic"), s(" KB2", "predicate"), s("です。", "predicate")],
    examples: [
      example(
        [
          { text: "サントスさんは", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: " ミラーさん", role: "topic" },
          { text: "も", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Santos adalah", role: "topic" },
          { text: " karyawan perusahaan. ", role: "predicate" },
          { text: "Miller juga", role: "topic" },
          { text: " karyawan perusahaan.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "私", role: "topic" },
          { text: "も", role: "topic" },
          { text: "インドネシア人", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Saya juga", role: "topic" },
          { text: " orang Indonesia.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "山田さんは", role: "topic" },
          { text: "先生", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: " 木村さん", role: "topic" },
          { text: "も", role: "topic" },
          { text: "先生", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Yamada adalah", role: "topic" },
          { text: " guru. ", role: "predicate" },
          { text: "Kimura juga", role: "topic" },
          { text: " guru.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "木村さんも", role: "topic" },
          { text: "日本人です。", role: "predicate" },
        ],
        [
          { text: "Kimura juga", role: "topic" },
          { text: " orang Jepang.", role: "predicate" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      {
        role: "topic",
        title: "Ungu — も berarti juga",
        text: "Partikel も menggantikan は ketika topik kedua memiliki keterangan yang sama dengan topik sebelumnya. Jangan menulis はも sekaligus.",
      },
    ],
  },
  "1:5": {
    formulaSegments: [s(" KB", "topic"), s(" は", "topic"), s(" Angka", "quantity"), s(" 歳", "quantity"), s(" です。", "predicate"), s(" ／ "), s(" KB", "topic"), s(" は", "topic"), s(" 何歳", "question"), s(" ですか。", "question")],
    examples: [
      example(
        [
          { text: "妹は", role: "topic" },
          { text: "十歳", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Adik perempuan saya", role: "topic" },
          { text: " berumur sepuluh tahun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "お兄さんは", role: "topic" },
          { text: "何歳", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Berapa umur ", role: "question" },
          { text: "kakak laki-laki Anda?", role: "topic" },
        ],
      ),
      example(
        [
          { text: "二十歳", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Berumur dua puluh tahun.", role: "quantity" },
        ],
      ),
          example(
        [
          { text: "田中さんは", role: "topic" },
          { text: "二十五歳", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Tanaka", role: "topic" },
          { text: " berumur 25 tahun.", role: "quantity" },
        ],
      ),
],
    explanations: [
      TOPIC_NOTE,
      {
        role: "quantity",
        title: "Kuning — Usia atau jumlah",
        text: "Angka dan 歳 (さい) menunjukkan umur. Beberapa angka memiliki bacaan khusus, misalnya 1歳 (いっさい), 8歳 (はっさい), dan 20歳 (はたち).",
      },
      {
        role: "question",
        title: "Oranye — Menanyakan umur",
        text: "何歳 (なんさい) berarti berapa umur. おいくつですか adalah pilihan yang lebih halus saat bertanya dengan sopan.",
      },
    ],
  },
  "2:0": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "predicate"), s(" です。", "predicate")],
    examples: [
      example(
        [
          { text: "これは", role: "topic" },
          { text: "本", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " buku.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "それは", role: "topic" },
          { text: "田中さんの傘", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Itu", role: "topic" },
          { text: " payung milik Tanaka.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "あれは", role: "topic" },
          { text: "学校", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Yang di sana itu", role: "topic" },
          { text: " sekolah.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "これは", role: "topic" },
          { text: "鞄です。", role: "predicate" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " tas.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, PREDICATE_NOTE],
  },
  "2:1": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "predicate"), s(" ですか", "question"), s("、"), s(" KB3", "predicate"), s(" ですか。", "question")],
    examples: [
      example(
        [
          { text: "これは", role: "topic" },
          { text: "本", role: "predicate" },
          { text: "ですか", role: "question" },
          { text: "、雑誌", role: "predicate" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " buku atau majalah", role: "predicate" },
          { text: "?", role: "question" },
        ],
      ),
      example(
        [
          { text: "本", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Buku.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "これは", role: "topic" },
          { text: "本", role: "predicate" },
          { text: "ですか", role: "question" },
          { text: "、新聞", role: "predicate" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " buku atau koran", role: "predicate" },
          { text: "?", role: "question" },
        ],
      ),
          example(
        [
          { text: "それは", role: "topic" },
          { text: "辞書", role: "predicate" },
          { text: "ですか、", role: "question" },
          { text: "ノート", role: "predicate" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Itu", role: "topic" },
          { text: " kamus atau buku catatan?", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"question", title:"Oranye — Penanda pertanyaan",
      text:"ですか digunakan untuk menanyakan pilihan. Partikel か berada di akhir setiap pilihan yang ditanyakan.",
    }],
  },
  "2:2": {
    formulaSegments: [s(" KB1 の KB2", "predicate")],
    examples: [
      example([{text:"これは",role:"topic"},{text:"日本語の本です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" buku bahasa Jepang.",role:"predicate"}]),
      example([{text:"あれは",role:"topic"},{text:"自動車の雑誌です。",role:"predicate"}],[{text:"Itu",role:"topic"},{text:" majalah tentang mobil.",role:"predicate"}]),
      example([{"text":"これは","role":"topic"},{"text":"料理の本です。","role":"predicate"}], [{"text":"Ini","role":"topic"},{"text":" buku tentang masakan.","role":"predicate"}]),
          example(
        [
          { text: "あれは", role: "topic" },
          { text: "英語の辞書です。", role: "predicate" },
        ],
        [
          { text: "Itu", role: "topic" },
          { text: " kamus bahasa Inggris.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"predicate", title:"Predikat — Frasa benda",
      text:"Gabungan kata benda + の + kata benda dipahami sebagai satu frasa. Misalnya 日本語の本 berarti buku bahasa Jepang; seluruh frasa itu menggunakan satu warna.",
    }],
  },
  "2:3": {
    formulaSegments: [s(" KB1 の KB2", "predicate")],
    examples: [
      example([{text:"これは",role:"topic"},{text:"私の辞書です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" kamus saya.",role:"predicate"}]),
      example([{text:"それは",role:"topic"},{text:"誰の傘ですか。",role:"question"}],[{text:"Itu",role:"topic"},{text:" payung milik siapa?",role:"question"}]),
      example([{"text":"これは","role":"topic"},{"text":"母の時計です。","role":"predicate"}], [{"text":"Ini","role":"topic"},{"text":" jam milik ibu saya.","role":"predicate"}]),
          example(
        [
          { text: "あれは", role: "topic" },
          { text: "山田さんの自転車です。", role: "predicate" },
        ],
        [
          { text: "Itu", role: "topic" },
          { text: " sepeda milik Yamada.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"predicate", title:"Predikat — Frasa kepemilikan",
      text:"Pemilik + の + benda membentuk satu frasa kepemilikan. Misalnya 私の辞書 berarti kamus saya; seluruh frasa itu menggunakan satu warna.",
    }],
  },
  "2:4": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2 の", "predicate"), s(" です。", "predicate")],
    examples: [
      example([{text:"この本は",role:"topic"},{text:"私のです。",role:"predicate"}],[{text:"Buku ini",role:"topic"},{text:" milik saya.",role:"predicate"}]),
      example([{text:"その時計は",role:"topic"},{text:"田中さんのです。",role:"predicate"}],[{text:"Jam itu",role:"topic"},{text:" milik Tanaka.",role:"predicate"}]),
      example([{"text":"その傘は","role":"topic"},{"text":"ミラーさんのです。","role":"predicate"}], [{"text":"Payung itu","role":"topic"},{"text":" milik Miller.","role":"predicate"}]),
          example(
        [
          { text: "この辞書は", role: "topic" },
          { text: "田中さんのです。", role: "predicate" },
        ],
        [
          { text: "Kamus ini", role: "topic" },
          { text: " milik Tanaka.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"predicate", title:"Predikat — Ungkapan kepemilikan",
      text:"私のです berarti milik saya. Pemilik + の + です merupakan satu ungkapan kepemilikan; kata bendanya dapat dihilangkan jika sudah diketahui dari percakapan.",
    }],
  },
  "2:5": {
    formulaSegments: [s(" この／その／あの", "modifier"), s(" KB1", "topic"), s(" は", "topic"), s(" KB2 の", "predicate"), s(" です。", "predicate")],
    examples: [
      example([{text:"この本は",role:"topic"},{text:"私のです。",role:"predicate"}],[{text:"Buku ini",role:"topic"},{text:" milik saya.",role:"predicate"}]),
      example([{text:"その鞄は",role:"topic"},{text:"誰のですか。",role:"question"}],[{text:"Tas itu",role:"topic"},{text:" milik siapa?",role:"question"}]),
      example([{text:"あの時計は",role:"topic"},{text:"田中さんのです。",role:"predicate"}],[{text:"Jam yang di sana itu",role:"topic"},{text:" milik Tanaka.",role:"predicate"}]),
          example(
        [
          { text: "あの本は", role: "topic" },
          { text: "先生のです。", role: "predicate" },
        ],
        [
          { text: "Buku yang di sana itu", role: "topic" },
          { text: " milik guru.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"modifier", title:"Jingga bata — Kata penunjuk",
      text:"この, その, dan あの harus langsung diikuti kata benda. Setelah kata benda itu, は menandai topik kalimat.",
    }],
  },
  "3:0": {
    formulaSegments: [s(" ここ", "topic"), s(" は", "topic"), s(" KB", "predicate"), s(" です。", "predicate")],
    examples: [
      example([{text:"ここは",role:"topic"},{text:"教室",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Di sini",role:"topic"},{text:" ruang kelas.",role:"predicate"}]),
      example([{text:"そこは",role:"topic"},{text:"食堂",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Di situ",role:"topic"},{text:" kantin.",role:"predicate"}]),
      example([{text:"あそこは",role:"topic"},{text:"図書館",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Di sana",role:"topic"},{text:" perpustakaan.",role:"predicate"}]),
          example(
        [
          { text: "ここは", role: "topic" },
          { text: "日本語の教室です。", role: "predicate" },
        ],
        [
          { text: "Di sini", role: "topic" },
          { text: " ruang kelas bahasa Jepang.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, PREDICATE_NOTE],
  },
  "3:1": {
    formulaSegments: [s(" KB", "topic"), s(" は", "topic"), s(" ここ／そこ／あそこ", "location"), s(" です。", "predicate")],
    examples: [
      example(
        [
          { text: "トイレは", role: "topic" },
          { text: "あそこ", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Toilet", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sana.", role: "location" },
        ],
      ),
      example(
        [
          { text: "銀行は", role: "topic" },
          { text: "どこ", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Di mana", role: "question" },
          { text: " bank?", role: "topic" },
        ],
      ),
      example(
        [
          { text: "郵便局は", role: "topic" },
          { text: "あそこ", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kantor pos", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sana.", role: "location" },
        ],
      ),
          example(
        [
          { text: "エレベーターは", role: "topic" },
          { text: "どこですか。", role: "question" },
        ],
        [
          { text: "Di mana", role: "question" },
          { text: " lift?", role: "topic" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location", title:"Toska — Penunjuk lokasi",
      text:"ここ, そこ, dan あそこ menunjukkan lokasi. Pilihannya bergantung pada jarak tempat dari pembicara dan lawan bicara.",
    }],
  },
  "3:2": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "location"), s(" です。", "predicate")],
    examples: [
      example(
        [
          { text: "電話は", role: "topic" },
          { text: "二階", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Telepon", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di lantai dua.", role: "location" },
        ],
      ),
      example(
        [
          { text: "事務所は", role: "topic" },
          { text: "あそこ", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kantor", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sana.", role: "location" },
        ],
      ),
      example(
        [
          { text: "エレベーターは", role: "topic" },
          { text: "三階", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Lift", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di lantai tiga.", role: "location" },
        ],
      ),
          example(
        [
          { text: "事務所は", role: "topic" },
          { text: "二階", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kantor", role: "topic" },
          { text: " ada di lantai dua.", role: "location" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location", title:"Toska — Keterangan lokasi",
      text:"Bagian berwarna toska menunjukkan tempat benda atau orang berada.",
    }],
  },
  "3:3": {
    formulaSegments: [s(" KB", "topic"), s(" は", "topic"), s(" こちら／そちら／あちら", "location"), s(" です。", "predicate")],
    examples: [
      example(
        [
          { text: "受付は", role: "topic" },
          { text: "こちら", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Resepsionis", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sebelah sini.", role: "location" },
        ],
      ),
      example(
        [
          { text: "お手洗いは", role: "topic" },
          { text: "あちら", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Toilet", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sebelah sana.", role: "location" },
        ],
      ),
      example(
        [
          { text: "出口は", role: "topic" },
          { text: "こちら", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Pintu keluar", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sebelah sini.", role: "location" },
        ],
      ),
          example(
        [
          { text: "銀行は", role: "topic" },
          { text: "こちら", role: "location" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Bank", role: "topic" },
          { text: " ada", role: "predicate" },
          { text: " di sebelah sini.", role: "location" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location", title:"Toska — Penunjuk tempat yang sopan",
      text:"こちら, そちら, dan あちら menunjukkan arah atau tempat dengan cara yang lebih sopan daripada ここ, そこ, dan あそこ.",
    }],
  },
  "3:4": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" どこの KB2", "question"), s(" ですか。", "question")],
    examples: [
      example(
        [
          { text: "これは", role: "topic" },
          { text: "どこの時計", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Jam ini", role: "topic" },
          { text: " berasal dari negara mana?", role: "question" },
        ],
      ),
      example(
        [
          { text: "日本の", role: "relation" },
          { text: "時計", role: "subject" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Jam", role: "subject" },
          { text: " Jepang.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "この車は", role: "topic" },
          { text: "どこの車", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Mobil ini", role: "topic" },
          { text: " buatan negara mana?", role: "question" },
        ],
      ),
          example(
        [
          { text: "あのカメラは", role: "topic" },
          { text: "どこのカメラですか。", role: "question" },
        ],
        [
          { text: "Kamera itu", role: "topic" },
          { text: " buatan negara mana?", role: "question" },
        ],
      ),
],
    explanations: [{
      role:"question", title:"Oranye — Kata tanya",
      text:"どこの menanyakan negara atau perusahaan asal suatu benda.",
    }],
  },
  "3:5": {
    formulaSegments: [s(" KB1 の KB2", "predicate")],
    examples: [
      example([{text:"これは",role:"topic"},{text:"日本の車です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" mobil Jepang.",role:"predicate"}]),
      example([{text:"あれは",role:"topic"},{text:"韓国のカメラです。",role:"predicate"}],[{text:"Itu",role:"topic"},{text:" kamera Korea.",role:"predicate"}]),
      example([{"text":"これは","role":"topic"},{"text":"イタリアの靴です。","role":"predicate"}], [{"text":"Ini","role":"topic"},{"text":" sepatu dari Italia.","role":"predicate"}]),
          example(
        [
          { text: "これは", role: "topic" },
          { text: "中国の時計です。", role: "predicate" },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " jam buatan Tiongkok.", role: "predicate" },
        ],
      ),
],
    explanations: [{
      role:"predicate", title:"Predikat — Frasa asal benda",
      text:"Negara/tempat asal + の + benda membentuk satu frasa, misalnya 日本の車 berarti mobil Jepang. Seluruh frasa itu diberi satu warna.",
    }],
  },
  "3:6": {
    formulaSegments: [s(" KB", "topic"), s(" は", "topic"), s(" いくら", "question"), s(" ですか。", "question")],
    examples: [
      example(
        [
          { text: "この辞書は", role: "topic" },
          { text: "いくら", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Berapa harga", role: "question" },
          { text: " kamus ini?", role: "topic" },
        ],
      ),
      example(
        [
          { text: "三千円", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Harganya", role: "predicate" },
          { text: " 3.000 yen.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "その時計は", role: "topic" },
          { text: "二万円", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Jam itu", role: "topic" },
          { text: " harganya", role: "predicate" },
          { text: " 20.000 yen.", role: "quantity" },
        ],
      ),
          example(
        [
          { text: "この傘は", role: "topic" },
          { text: "五千円", role: "quantity" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Payung ini", role: "topic" },
          { text: " harganya 5.000 yen.", role: "quantity" },
        ],
      ),
],
    explanations: [{
      role:"question", title:"Oranye — Pertanyaan harga",
      text:"いくら menanyakan harga suatu barang.",
    }, {
      role:"quantity", title:"Kuning — Jumlah uang",
      text:"Angka yang diikuti 円 (えん) menunjukkan harga dalam yen.",
    }],
  },
  "5:0": {
    formulaSegments: [s(" KB", "destination"), s(" へ", "destination"), s(" 行きます／来ます／帰ります", "action")],
    examples: [
      example(
        [
          { text: "毎日", role: "time" },
          { text: "学校", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Setiap hari", role: "time" },
          { text: " saya", role: "complement" }, { text: " pergi", role: "action" },
          { text: " ke sekolah.", role: "destination" },
        ],
      ),
      example(
        [
          { text: "去年", role: "time" },
          { text: "日本", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "来ました。", role: "action" },
        ],
        [
          { text: "Tahun lalu", role: "time" },
          { text: " saya", role: "complement" }, { text: " datang", role: "action" },
          { text: " ke Jepang.", role: "destination" },
        ],
      ),
      example(
        [
          { text: "七時", role: "time" },
          { text: "に", role: "time" },
          { text: "家", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "帰ります。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " pulang", role: "action" },
          { text: " ke rumah", role: "destination" },
          { text: " pukul tujuh.", role: "time" },
        ],
      ),
          example(
        [
          { text: "毎週土曜日に", role: "time" },
          { text: "友達の家へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Setiap hari Sabtu", role: "time" },
          { text: " saya", role: "complement" }, { text: " pergi ke rumah teman.", role: "destination" },
        ],
      ),
],
    explanations: [{
      role:"destination", title:"Biru — Penanda arah atau tujuan",
      text:"Partikel へ mengikuti nama tempat untuk menunjukkan arah atau tujuan perpindahan. Saat menjadi partikel, へ dibaca え.",
    }, {
      role:"action", title:"Hijau — Kata kerja perpindahan",
      text:"行きます berarti pergi, 来ます berarti datang, dan 帰ります berarti pulang.",
    }],
  },
  "5:1": {
    formulaSegments: [s(" KB", "method"), s(" で", "method"), s(" KK", "action")],
    examples: [
      example([{text:"バス",role:"method"},{text:"で",role:"method"},{text:"会社",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " pergi", role: "action" },{text:" ke kantor",role:"destination"},{text:" naik bus.",role:"method"}]),
      example([{text:"電車",role:"method"},{text:"で",role:"method"},{text:"京都",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " pergi", role: "action" },{text:" ke Kyoto",role:"destination"},{text:" naik kereta.",role:"method"}]),
      example([{text:"歩いて",role:"method"},{text:"学校",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " pergi", role: "action" },{text:" ke sekolah",role:"destination"},{text:" dengan berjalan kaki.",role:"method"}]),
          example(
        [
          { text: "タクシーで", role: "method" },
          { text: "駅へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " pergi", role: "action" },
          { text: " ke stasiun", role: "destination" },
          { text: " naik taksi.", role: "method" },
        ],
      ),
],
    explanations: [{
      role:"method", title:"Amber — Penanda kendaraan atau cara",
      text:"Partikel で menunjukkan kendaraan atau cara yang digunakan untuk pergi. 歩いて adalah bentuk kata kerja 歩く (あるく = berjalan), jadi tidak memakai で.",
    }],
  },
  "5:2": {
    formulaSegments: [s(" KB1", "relation"), s(" と", "relation"), s(" KB2", "destination"), s(" へ KK", "action")],
    examples: [
      example([{text:"友達",role:"relation"},{text:"と",role:"relation"},{text:"東京",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " pergi", role: "action" },{text:" ke Tokyo",role:"destination"},{text:" bersama teman.",role:"relation"}]),
      example([{text:"一人",role:"method"},{text:"で",role:"method"},{text:"日本",role:"destination"},{text:"へ",role:"destination"},{text:"来ました。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " datang", role: "action" },{text:" ke Jepang",role:"destination"},{text:" sendirian.",role:"method"}]),
      example([{"text":"家族","role":"relation"},{"text":"と","role":"relation"},{"text":"大阪","role":"destination"},{"text":"へ","role":"destination"},{"text":"行きます。","role":"action"}], [{"text":"Saya","role":"complement"}, {"text":" pergi","role":"action"},{"text":" ke Osaka","role":"destination"},{"text":" bersama keluarga.","role":"relation"}]),
          example(
        [
          { text: "兄と", role: "relation" },
          { text: "日本へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " pergi", role: "action" },
          { text: " ke Jepang", role: "destination" },
          { text: " bersama kakak laki-laki.", role: "relation" },
        ],
      ),
],
    explanations: [{
      role:"relation", title:"Magenta — Penanda teman perjalanan",
      text:"Partikel と menunjukkan orang yang melakukan perjalanan bersama pembicara. 一人で berarti sendirian dan memakai で.",
    }],
  },
  "5:3": {
    formulaSegments: [s(" KB1", "time"), s(" に", "time"), s(" KB2", "destination"), s(" へ KK", "action")],
    examples: [
      example([{text:"日曜日",role:"time"},{text:"に",role:"time"},{text:"友達",role:"relation"},{text:"と",role:"relation"},{text:"大阪",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Hari Minggu",role:"time"},{ text: " saya", role: "complement" }, { text: " pergi", role: "action" },{text:" ke Osaka",role:"destination"},{text:" bersama teman.",role:"relation"}]),
      example([{text:"七月十五日",role:"time"},{text:"に",role:"time"},{text:"日本",role:"destination"},{text:"へ",role:"destination"},{text:"来ます。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " datang", role: "action" },{text:" ke Jepang",role:"destination"},{text:" pada tanggal 15 Juli.",role:"time"}]),
      example([{"text":"三月十日","role":"time"},{"text":"に","role":"time"},{"text":"京都","role":"destination"},{"text":"へ","role":"destination"},{"text":"行きます。","role":"action"}], [{"text":"Saya","role":"complement"}, {"text":" pergi","role":"action"},{"text":" ke Kyoto","role":"destination"},{"text":" pada tanggal 10 Maret.","role":"time"}]),
          example(
        [
          { text: "来週の月曜日に", role: "time" },
          { text: "東京へ", role: "destination" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " pergi", role: "action" },
          { text: " ke Tokyo", role: "destination" },
          { text: " pada hari Senin depan.", role: "time" },
        ],
      ),
],
    explanations: [{
      role:"time", title:"Biru — Penanda waktu",
      text:"Partikel に mengikuti waktu atau tanggal yang spesifik untuk menunjukkan kapan kegiatan berlangsung. Kata waktu relatif seperti 明日 (あした = besok) umumnya tidak memakai に.",
    }],
  },
  "6:0": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "object"), s(" を", "object"), s(" KK", "action")],
    examples: [
      example([{"text":"朝ごはん","role":"object"},{"text":"を","role":"object"},{"text":"食べます。","role":"action"}], [{"text":"Saya","role":"topic"},{"text":" menyantap ","role":"action"},{"text":"sarapan.","role":"object"}]),
      example([{"text":"日曜日","role":"time"},{"text":"、"},{"text":"何","role":"object"},{"text":"を","role":"object"},{"text":"します","role":"action"},{"text":"か。","role":"question"}], [{"text":"Hari Minggu, ","role":"time"},{"text":"kamu","role":"complement"}, {"text":" melakukan ","role":"action"},{"text":"apa?","role":"object"}]),
      example([{text:"映画",role:"object"},{text:"を",role:"object"},{text:"見ます。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " menonton", role: "action" },{text:" film.",role:"object"}]),
          example(
        [
          { text: "休みの日に", role: "time" },
          { text: "本を", role: "object" },
          { text: "読みます。", role: "action" },
        ],
        [
          { text: "Pada hari libur", role: "time" },
          { text: " saya", role: "complement" }, { text: " membaca buku.", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"object", title:"Merah — Penanda objek langsung",
      text:"Partikel を mengikuti benda yang dikenai tindakan. Pada 朝ごはんを食べます, 朝ごはん adalah hal yang dimakan.",
    }, {
      role:"action", title:"Hijau — Kata kerja",
      text:"Kata kerja menjelaskan tindakan yang dilakukan, misalnya 食べます (たべます = makan) dan 見ます (みます = menonton).",
    }],
  },
  "6:1": {
    formulaSegments: [s(" KB", "object"), s(" を", "object"), s(" します。", "action")],
    examples: [
      example(
        [
          { text: "日曜日", role: "time" },
          { text: "に", role: "time" },
          { text: "サッカー", role: "object" },
          { text: "を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bermain", role: "action" },
          { text: " sepak bola", role: "object" },
          { text: " pada hari Minggu.", role: "time" },
        ],
      ),
      example(
        [
          { text: "友達", role: "relation" },
          { text: "と", role: "relation" },
          { text: "テニス", role: "object" },
          { text: "を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bermain", role: "action" },
          { text: " tenis", role: "object" },
          { text: " bersama teman.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "来週", role: "time" },
          { text: "、パーティー", role: "object" },
          { text: "を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Minggu depan,", role: "time" },
          { text: " kami", role: "complement" }, { text: " mengadakan", role: "action" },
          { text: " pesta.", role: "object" },
        ],
      ),
      example(
        [
          { text: "毎日", role: "time" },
          { text: "仕事", role: "object" },
          { text: "を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " melakukan", role: "action" },
          { text: " pekerjaan", role: "object" },
          { text: " setiap hari.", role: "time" },
        ],
      ),
      example(
        [
          { text: "昨日", role: "time" },
          { text: "、サッカー", role: "object" },
          { text: "を", role: "object" },
          { text: "しました。", role: "action" },
        ],
        [
          { text: "Kemarin,", role: "time" },
          { text: " saya", role: "complement" }, { text: " bermain", role: "action" },
          { text: " sepak bola.", role: "object" },
        ],
      ),
    ],
    explanations: [{
      role:"object", title:"Merah — Penanda kegiatan sebagai objek",
      text:"Partikel を menandai kegiatan yang dilakukan bersama kata kerja します, misalnya サッカーをします (bermain sepak bola).",
    }],
  },
  "6:2": {
    formulaSegments: [
      s("KB1 は", "topic"),
      s(" + "),
      s("KB2 で", "location"),
      s(" + "),
      s("（KB3 を）", "object"),
      s(" + "),
      s("KKます。", "action"),
    ],
    formulaAlign: "center",
    examples: [
      example([{text:"図書館",role:"location"},{text:"で",role:"location"},{text:"勉強します。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " belajar", role: "action" },{text:" di perpustakaan.",role:"location"}]),
      example([{text:"食堂",role:"location"},{text:"で",role:"location"},{text:"昼ごはん",role:"object"},{text:"を",role:"object"},{text:"食べます。",role:"action"}], [{"text":"Saya","role":"complement"}, {"text":" menyantap ","role":"action"},{"text":"hidangan siang","role":"object"},{"text":" di kantin.","role":"location"}]),
      example([{"text":"公園","role":"location"},{"text":"で","role":"location"},{"text":"友達","role":"relation"},{"text":"と","role":"relation"},{"text":"サッカー","role":"object"},{"text":"を","role":"object"},{"text":"します。","role":"action"}], [{"text":"Saya","role":"complement"}, {"text":" bermain","role":"action"},{"text":" sepak bola","role":"object"},{"text":" bersama teman","role":"relation"},{"text":" di taman.","role":"location"}]),
          example(
        [
          { text: "学校で", role: "location" },
          { text: "日本語を", role: "object" },
          { text: "勉強します。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " belajar", role: "action" },
          { text: " bahasa Jepang", role: "object" },
          { text: " di sekolah.", role: "location" },
        ],
      ),
],
    explanations: [{
      role:"location", title:"Toska — Penanda tempat aktivitas",
      text:"Partikel で menunjukkan tempat suatu kegiatan dilakukan. Ini berbeda dari に yang juga dapat menunjukkan lokasi keberadaan benda atau orang.",
    }],
  },
  "6:3": {
    formulaSegments: [s(" KKp", "action"), s(" ませんか。", "question")],
    examples: [
      example(
        [
          { text: "いっしょに", role: "relation" },
          { text: "映画", role: "object" },
          { text: "を", role: "object" },
          { text: "見ません", role: "action" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Maukah kamu", role: "question" },
          { text: " menonton", role: "action" },
          { text: " film", role: "object" },
          { text: " bersama", role: "relation" },
          { text: "?", role: "question" },
        ],
      ),
      example(
        [
          { text: "土曜日", role: "time" },
          { text: "に", role: "time" },
          { text: "テニス", role: "object" },
          { text: "を", role: "object" },
          { text: "しません", role: "action" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Maukah kamu", role: "question" },
          { text: " bermain", role: "action" },
          { text: " tenis", role: "object" },
          { text: " pada hari Sabtu", role: "time" },
          { text: "?", role: "question" },
        ],
      ),
      example(
        [
          { text: "いっしょに", role: "relation" },
          { text: "公園", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きません", role: "action" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Maukah kamu", role: "question" },
          { text: " pergi", role: "action" },
          { text: " ke taman", role: "destination" },
          { text: " bersama", role: "relation" },
          { text: "?", role: "question" },
        ],
      ),
          example(
        [
          { text: "いっしょに", role: "relation" },
          { text: "昼ごはんを", role: "object" },
          { text: "食べませんか。", role: "question" },
        ],
        [
          { text: "Maukah kamu", role: "question" },
          { text: " makan siang bersama?", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"question", title:"Oranye — Ajakan dalam bentuk pertanyaan",
      text:"ませんか membentuk ajakan yang halus. Partikel か menandai pertanyaan, sedangkan bentuk kata kerja menyampaikan kegiatan yang diajak.",
    }],
  },
  "5:4": {
    formulaRows: [
      formulaRow("Pernyataan", [
        s("KB1 の 誕生日 は", "topic"),
        s(" + KB2", "time"),
        s(" + です。", "predicate"),
      ]),
      formulaRow("Pertanyaan", [
        s("KB1 の 誕生日 は", "topic"),
        s(" + 何月何日", "question"),
        s(" + ですか。", "question"),
      ]),
    ],
    examples: [
      example([{text:"誕生日は",role:"topic"},{text:"五月五日",role:"time"},{text:"です。",role:"predicate"}],[{text:"Ulang tahun saya",role:"topic"},{text:" tanggal 5 Mei.",role:"time"}]),
      example([{text:"田中さんの誕生日は",role:"topic"},{text:"何月何日",role:"question"},{text:"ですか。",role:"question"}],[{text:"Kapan",role:"question"},{text:" ulang tahun Tanaka?",role:"topic"}]),
      example([{text:"三月二十日",role:"time"},{text:"です。",role:"predicate"}],[{text:"Tanggal 20 Maret.",role:"time"}]),
          example(
        [
          { text: "母の誕生日は", role: "topic" },
          { text: "十二月十日", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Ulang tahun ibu saya", role: "topic" },
          { text: " tanggal 10 Desember.", role: "time" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"time",title:"Biru — Tanggal",
      text:"Tanggal ditunjukkan dengan nama bulan + 月 (がつ) dan tanggal + 日 (にち).",
    }, {
      role:"question",title:"Oranye — Pertanyaan tanggal",
      text:"何月何日 (なんがつなんにち) digunakan untuk bertanya tanggal berapa.",
    }],
  },
  "5:5": {
    formulaSegments: [s(" いつ", "question"), s(" Kalimat", "action"), s(" か。", "question")],
    examples: [
      example(
        [
          { text: "A: " },
          { text: "いつ", role: "question" },
          { text: "日本", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "来週", role: "time" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "A: " },
          { text: "Kapan ", role: "question" },
          { text: "Anda", role: "complement" }, { text: " pergi", role: "action" },
          { text: " ke Jepang", role: "destination" },
          { text: "?", role: "question" },
          { text: "<br />B: " },
          { text: "Saya", role: "complement" }, { text: " pergi", role: "action" },
          { text: " minggu depan.", role: "time" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "誕生日は", role: "topic" },
          { text: "いつ", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "五月五日", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Kapan ", role: "question" },
          { text: "ulang tahun Anda?", role: "topic" },
          { text: "<br />B: " },
          { text: "Tanggal 5 Mei.", role: "time" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "いつ", role: "question" },
          { text: "東京", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "帰ります", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "日曜日", role: "time" },
          { text: "に", role: "time" },
          { text: "帰ります。", role: "action" },
        ],
        [
          { text: "A: " },
          { text: "Kapan ", role: "question" },
          { text: "Anda", role: "complement" }, { text: " pulang", role: "action" },
          { text: " ke Tokyo", role: "destination" },
          { text: "?", role: "question" },
          { text: "<br />B: " },
          { text: "Saya", role: "complement" }, { text: " pulang", role: "action" },
          { text: " pada hari Minggu.", role: "time" },
        ],
      ),
          example(
        [
          { text: "いつ", role: "question" },
          { text: "家へ", role: "destination" },
          { text: "帰りますか。", role: "question" },
        ],
        [
          { text: "Kapan", role: "question" },
          { text: " kamu", role: "complement" }, { text: " pulang ke rumah?", role: "destination" },
        ],
      ),
],
    explanations: [{
      role:"question",title:"Oranye — Kata tanya waktu",
      text:"いつ digunakan untuk menanyakan kapan suatu kegiatan dilakukan. Kata ini tidak diikuti langsung oleh に.",
    }, {
      role:"time",title:"Biru — Jawaban waktu",
      text:"Jawaban dapat berupa kata waktu seperti 来週 (らいしゅう = minggu depan).",
    }],
  },
  "5:6": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" 何", "question"), s(" で", "method"), s(" KB2", "destination"), s(" へ KK", "action")],
    examples: [
      example(
        [
          { text: "A: 毎日", role: "time" },
          { text: "何", role: "question" },
          { text: "で", role: "method" },
          { text: "学校", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "バス", role: "method" },
          { text: "で", role: "method" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "A: Setiap hari", role: "time" },
          { text: " Anda", role: "complement" }, { text: " pergi", role: "action" },
          { text: " ke sekolah", role: "destination" },
          { text: " dengan", role: "method" },
          { text: " apa?", role: "question" },
          { text: "<br />B: Saya pergi", role: "action" },
          { text: " dengan bus.", role: "method" },
        ],
      ),
      example(
        [
          { text: "A: 会社", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "何", role: "question" },
          { text: "で", role: "method" },
          { text: "来ます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "自転車", role: "method" },
          { text: "で", role: "method" },
          { text: "来ます。", role: "action" },
        ],
        [
          { text: "A: Anda datang", role: "action" },
          { text: " ke kantor", role: "destination" },
          { text: " dengan", role: "method" },
          { text: " apa?", role: "question" },
          { text: "<br />B: Saya datang", role: "action" },
          { text: " dengan sepeda.", role: "method" },
        ],
      ),
      example(
        [
          { text: "A: 今晩", role: "time" },
          { text: "何", role: "question" },
          { text: "で", role: "method" },
          { text: "帰ります", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "歩いて", role: "method" },
          { text: "帰ります。", role: "action" },
        ],
        [
          { text: "A: Nanti malam", role: "time" },
          { text: " Anda", role: "complement" }, { text: " pulang", role: "action" },
          { text: " dengan", role: "method" },
          { text: " apa?", role: "question" },
          { text: "<br />B: Saya pulang", role: "action" },
          { text: " dengan berjalan kaki.", role: "method" },
        ],
      ),
          example(
        [
          { text: "何で", role: "question" },
          { text: "日本語を", role: "object" },
          { text: "書きますか。", role: "question" },
        ],
        [
          { text: "Dengan apa", role: "question" },
          { text: " kamu", role: "complement" }, { text: " menulis bahasa Jepang?", role: "object" },
        ],
      ),
],
    explanations: [{
      role:"question",title:"Oranye — Menanyakan alat atau kendaraan",
      text:"何 (なん) menanyakan alat atau kendaraan apa yang digunakan.",
    }, {
      role:"method",title:"Amber — Penanda sarana",
      text:"Partikel で mengikuti kendaraan atau sarana yang digunakan, misalnya バスで (dengan bus) dan 自転車で (dengan sepeda).",
    }],
  },
  "5:7": {
    formulaSegments: [s(" KB", "topic"), s(" は", "topic"), s(" だれ", "question"), s(" と", "relation"), s(" KK", "action")],
    examples: [
      example(
        [
          { text: "A: 日曜日、", role: "time" },
          { text: "だれ", role: "question" },
          { text: "と", role: "relation" },
          { text: "東京", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "友達", role: "relation" },
          { text: "と", role: "relation" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "A: Hari Minggu,", role: "time" },
          { text: " dengan", role: "relation" },
          { text: " siapa", role: "question" },
          { text: " Anda", role: "complement" }, { text: " pergi", role: "action" },
          { text: " ke Tokyo?", role: "destination" },
          { text: "<br />B: Saya pergi", role: "action" },
          { text: " bersama teman.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "だれ", role: "question" },
          { text: "と", role: "relation" },
          { text: "昼ごはん", role: "object" },
          { text: "を", role: "object" },
          { text: "食べます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "家族", role: "relation" },
          { text: "と", role: "relation" },
          { text: "食べます。", role: "action" },
        ],
        [
          { text: "A: Dengan", role: "relation" },
          { text: " siapa", role: "question" },
          { text: " Anda", role: "complement" }, { text: " makan", role: "action" },
          { text: " siang?", role: "object" },
          { text: "<br />B: Saya makan", role: "action" },
          { text: " bersama keluarga.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "だれ", role: "question" },
          { text: "と", role: "relation" },
          { text: "学校", role: "destination" },
          { text: "へ", role: "destination" },
          { text: "行きます", role: "action" },
          { text: "か。", role: "question" },
          { text: "<br />B: " },
          { text: "ひとり", role: "method" },
          { text: "で", role: "method" },
          { text: "行きます。", role: "action" },
        ],
        [
          { text: "A: Dengan", role: "relation" },
          { text: " siapa", role: "question" },
          { text: " Anda", role: "complement" }, { text: " pergi", role: "action" },
          { text: " ke sekolah?", role: "destination" },
          { text: "<br />B: Saya pergi", role: "action" },
          { text: " sendirian.", role: "method" },
        ],
      ),
          example(
        [
          { text: "だれと", role: "question" },
          { text: "映画を", role: "object" },
          { text: "見ますか。", role: "question" },
        ],
        [
          { text: "Dengan siapa", role: "question" },
          { text: " kamu", role: "complement" }, { text: " menonton film?", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"question",title:"Oranye — Menanyakan teman",
      text:"だれ menanyakan orang siapa yang ikut melakukan kegiatan bersama pembicara.",
    }, {
      role:"relation",title:"Magenta — Penanda orang yang menyertai",
      text:"Partikel と mengikuti orang yang menemani kegiatan. Untuk mengatakan sendirian, gunakan ひとりで, bukan ひとりと.",
    }],
  },
  "6:5": {
    formulaSegments: [s(" Kalimat 1", "action"), s("。それから、", "relation"), s(" Kalimat 2", "action")],
    examples: [
      example([{text:"朝ごはん",role:"object"},{text:"を",role:"object"},{text:"食べます。",role:"action"},{text:"それから、",role:"relation"},{text:"学校",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}], [{"text":"Saya","role":"complement"}, {"text":" menyantap ","role":"action"},{"text":"sarapan.","role":"object"},{"text":" Setelah itu,","role":"relation"},{"text":" saya","role":"complement"}, {"text":" pergi ","role":"action"},{"text":"ke sekolah.","role":"destination"}]),
      example([{text:"図書館",role:"location"},{text:"で",role:"location"},{text:"勉強します。",role:"action"},{text:"それから、",role:"relation"},{text:"うち",role:"destination"},{text:"へ",role:"destination"},{text:"帰ります。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " belajar di perpustakaan. ", role: "action" },{text:"Setelah itu,",role:"relation"},{ text: " saya", role: "complement" }, { text: " pulang.", role: "action" }]),
      example([{text:"店",role:"location"},{text:"で",role:"location"},{text:"パン",role:"object"},{text:"を",role:"object"},{text:"買いました。",role:"action"},{text:"それから、",role:"relation"},{text:"コーヒー",role:"object"},{text:"を",role:"object"},{text:"飲みました。",role:"action"}], [{"text":"Saya","role":"complement"}, {"text":" membeli ","role":"action"},{"text":"roti","role":"object"},{"text":" di toko. ","role":"location"},{"text":"Setelah itu,","role":"relation"},{"text":" saya","role":"complement"}, {"text":" minum ","role":"action"},{"text":"kopi.","role":"object"}]),
          example(
        [
          { text: "晩ごはんを", role: "object" },
          { text: "食べます。", role: "action" },
          { text: "それから、", role: "relation" },
          { text: "宿題を", role: "object" },
          { text: "します。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " makan malam.", role: "action" },
          { text: " Setelah itu,", role: "relation" },
          { text: " saya", role: "complement" }, { text: " mengerjakan PR.", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"relation",title:"Magenta — Penghubung urutan kegiatan",
      text:"それから menghubungkan kegiatan pertama dengan kegiatan berikutnya, artinya setelah itu atau kemudian.",
    }],
  },
  "6:6": {
    formulaSegments: [s(" KT も", "quantity"), s(" KK-negatif", "action")],
    examples: [
      example(
        [
          { text: "今朝は", role: "time" },
          { text: "何も", role: "quantity" },
          { text: "食べませんでした。", role: "action" },
        ],
        [
          { text: "Pagi ini", role: "time" },
          { text: " saya", role: "complement" }, { text: " tidak makan", role: "action" },
          { text: " apa pun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "日曜日は", role: "time" },
          { text: "何も", role: "quantity" },
          { text: "しませんでした。", role: "action" },
        ],
        [
          { text: "Pada hari Minggu", role: "time" },
          { text: " saya", role: "complement" }, { text: " tidak melakukan", role: "action" },
          { text: " apa pun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "昨日は", role: "time" },
          { text: "どこへも", role: "quantity" },
          { text: "行きませんでした。", role: "action" },
        ],
        [
          { text: "Kemarin", role: "time" },
          { text: " saya", role: "complement" }, { text: " tidak pergi", role: "action" },
          { text: " ke mana pun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "その部屋には", role: "location" },
          { text: "だれも", role: "quantity" },
          { text: "いません。", role: "action" },
        ],
        [
          { text: "Di kamar itu", role: "location" },
          { text: " tidak ada", role: "action" },
          { text: " seorang pun.", role: "quantity" },
        ],
      ),
      example(
        [
          { text: "冷蔵庫には", role: "location" },
          { text: "何も", role: "quantity" },
          { text: "ありません。", role: "action" },
        ],
        [
          { text: "Di dalam kulkas", role: "location" },
          { text: " tidak ada", role: "action" },
          { text: " apa-apa.", role: "quantity" },
        ],
      ),
    ],
    explanations: [{
      role:"quantity",title:"Kuning — Cakupan kata tak tentu",
      text:"何も (apa pun), どこへも (ke mana pun), dan だれも (seorang pun) digabung sebagai satu makna. Saat diikuti predikat negatif, bentuk ini menyatakan bahwa tidak ada sesuatu yang dilakukan atau ditemukan dalam cakupan tersebut.",
    }],
  },

  "6:4": {
    formulaSegments: [s(" KKp", "action"), s(" ましょう。", "action")],
    examples: [
      example([{text:"少し",role:"modifier"},{text:"休みましょう。",role:"action"}],[{text:"Mari istirahat",role:"action"},{text:" sebentar.",role:"modifier"}]),
      example([{text:"いっしょに",role:"relation"},{text:"昼ごはん",role:"object"},{text:"を",role:"object"},{text:"食べましょう。",role:"action"}], [{"text":"Ayo menyantap","role":"action"},{"text":" hidangan siang","role":"object"},{"text":" bersama.","role":"relation"}]),
      example([{"text":"ここ","role":"location"},{"text":"で","role":"location"},{"text":"少し","role":"modifier"},{"text":"休みましょう。","role":"action"}], [{"text":"Ayo istirahat","role":"action"},{"text":" sebentar","role":"modifier"},{"text":" di sini.","role":"location"}]),
          example(
        [
          { text: "いっしょに", role: "relation" },
          { text: "図書館へ", role: "destination" },
          { text: "行きましょう。", role: "action" },
        ],
        [
          { text: "Ayo pergi", role: "action" },
          { text: " ke perpustakaan", role: "destination" },
          { text: " bersama-sama.", role: "relation" },
        ],
      ),
],
    explanations: [{
      role:"action", title:"Hijau — Ajakan melakukan kegiatan bersama",
      text:"ましょう menambahkan makna ajakan atau usulan untuk melakukan suatu kegiatan bersama.",
    }],
  },
  "4:0": {
    formulaRows: [
      {
        label: "1. Menyebutkan jam tanpa menit",
        segments: [
          s("[angka jam]", "quantity"),
          s(" + "),
          s("時（じ）", "quantity"),
          s(" + "),
          s("です。", "predicate"),
        ],
      },
      {
        label: "2. Menyebutkan jam beserta menit",
        segments: [
          s("[angka jam]", "quantity"),
          s(" + "),
          s("時（じ）", "quantity"),
          s(" + "),
          s("[angka menit]", "quantity"),
          s(" + "),
          s("<ruby>分<rt>ふん／ぷん</rt></ruby>", "quantity"),
          s(" + "),
          s("です。", "predicate"),
        ],
      },
    ],
    examples: [
      example(
        [
          s("今、", "time"),
          s("何時", "question"),
          s("ですか。", "question"),
        ],
        [
          s("Sekarang", "time"),
          s(" jam berapa?", "question"),
        ],
      ),
      example(
        [
          s("三時", "quantity"),
          s("です。", "predicate"),
        ],
        [
          s("Pukul tiga.", "quantity"),
        ],
      ),
      example(
        [
          s("午前", "time"),
          s("九時", "quantity"),
          s("です。", "predicate"),
        ],
        [
          s("Pukul sembilan", "quantity"),
          s(" pagi.", "time"),
        ],
      ),
      example(
        [
          s("午後", "time"),
          s("二時十五分", "quantity"),
          s("です。", "predicate"),
        ],
        [
          s("Pukul 2.15", "quantity"),
          s(" siang.", "time"),
        ],
      ),
      example(
        [
          s("会議は", "topic"),
          s("何時", "question"),
          s("ですか。", "question"),
        ],
        [
          s("Rapatnya", "topic"),
          s(" pukul berapa?", "question"),
        ],
      ),
      example(
        [
          s("会議は", "topic"),
          s("午後", "time"),
          s("三時半", "quantity"),
          s("です。", "predicate"),
        ],
        [
          s("Rapat", "topic"),
          s(" pukul 3.30", "quantity"),
          s(" sore.", "time"),
        ],
      ),
      example(
        [
          s("朝ごはんは", "topic"),
          s("七時", "quantity"),
          s("です。", "predicate"),
        ],
        [
          s("Sarapan", "topic"),
          s(" pukul tujuh.", "quantity"),
        ],
      ),
      example(
        [
          s("ばんごはんは", "topic"),
          s("午後", "time"),
          s("七時", "quantity"),
          s("です。", "predicate"),
        ],
        [
          s("Makan malam", "topic"),
          s(" pukul tujuh", "quantity"),
          s(" (malam).", "time"),
        ],
      ),
      example(
        [
          s("授業は", "topic"),
          s("午前", "time"),
          s("八時半", "quantity"),
          s("です。", "predicate"),
        ],
        [
          s("Pelajaran", "topic"),
          s(" pukul 8.30", "quantity"),
          s(" pagi.", "time"),
        ],
      ),
    ],
    explanations: [
      {role:"time",title:"Biru — Keterangan waktu",text:"午前 menunjukkan waktu sebelum tengah hari (AM; biasanya diterjemahkan “pagi”). 午後 menunjukkan waktu setelah tengah hari (PM); terjemahannya mengikuti jam, misalnya “siang”, “sore”, atau “malam”."},
      {role:"quantity",title:"Kuning muda — Angka jam dan menit",text:"時 digunakan untuk menyatakan jam, sedangkan 分 digunakan untuk menit. 半 menyatakan setengah jam."},
      {role:"topic",title:"Ungu — Topik kalimat",text:"Nama kegiatan atau acara diikuti は untuk menunjukkan hal yang sedang dibicarakan."},
      {role:"question",title:"Oranye — Kata tanya",text:"何時 digunakan untuk menanyakan pukul berapa."},
    ],
  },
  "4:1": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "time"), s(" です。", "predicate")],
    examples: [
      example([{text:"今日は",role:"topic"},{text:"月曜日",role:"time"},{text:"です。",role:"predicate"}],[{text:"Hari ini",role:"topic"},{text:" hari Senin.",role:"time"}]),
      example([{text:"あしたは",role:"topic"},{text:"何曜日",role:"question"},{text:"ですか。",role:"question"}],[{text:"Besok",role:"topic"},{text:" hari apa?",role:"question"}]),
      example([{"text":"会議は","role":"topic"},{"text":"水曜日","role":"time"},{"text":"です。","role":"predicate"}], [{"text":"Rapatnya","role":"topic"},{"text":" hari Rabu.","role":"time"}]),
          example(
        [
          { text: "明日は", role: "topic" },
          { text: "火曜日", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Besok", role: "topic" },
          { text: " hari Selasa.", role: "time" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"time",title:"Biru — Keterangan hari",text:"Nama hari menunjukkan kapan suatu kegiatan atau acara berlangsung.",
    }],
  },
  "4:2": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "time"), s(" から", "time"), s(" KB3", "time"), s(" まで", "time"), s(" です。", "predicate")],
    examples: [
      example(
        [
          { text: "銀行は", role: "topic" },
          { text: "九時", role: "time" },
          { text: "から", role: "time" },
          { text: "三時", role: "time" },
          { text: "まで", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Bank", role: "topic" },
          { text: " buka", role: "predicate" },
          { text: " dari pukul sembilan sampai pukul tiga.", role: "time" },
        ],
      ),
      example(
        [
          { text: "図書館は", role: "topic" },
          { text: "五時", role: "time" },
          { text: "まで", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Perpustakaan", role: "topic" },
          { text: " buka", role: "predicate" },
          { text: " sampai pukul lima.", role: "time" },
        ],
      ),
      example(
        [
          { text: "店は", role: "topic" },
          { text: "十時", role: "time" },
          { text: "から", role: "time" },
          { text: "八時", role: "time" },
          { text: "まで", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Toko", role: "topic" },
          { text: " buka", role: "predicate" },
          { text: " dari pukul sepuluh sampai pukul delapan.", role: "time" },
        ],
      ),
          example(
        [
          { text: "スーパーは", role: "topic" },
          { text: "朝九時から夜九時まで", role: "time" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Supermarket", role: "topic" },
          { text: " buka dari pukul sembilan pagi sampai pukul sembilan malam.", role: "time" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"time",title:"Biru — Penanda rentang waktu",text:"から menunjukkan titik awal, sedangkan まで menunjukkan batas akhir. Keduanya dapat dipakai bersama atau sendiri-sendiri.",
    }],
  },
  "4:3": {
    formulaSegments: [s(" KB", "time"), s(" に", "time"), s(" KK-ます", "action")],
    examples: [
      example(
        [
          { text: "毎朝", role: "time" },
          { text: "六時", role: "time" },
          { text: "に", role: "time" },
          { text: "起きます。", role: "action" },
        ],
        [
          { text: "Setiap pagi", role: "time" },
          { text: " saya", role: "complement" }, { text: " bangun", role: "action" },
          { text: " pukul enam.", role: "time" },
        ],
      ),
      example(
        [
          { text: "十一時", role: "time" },
          { text: "に", role: "time" },
          { text: "寝ます。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " tidur", role: "action" },
          { text: " pukul sebelas.", role: "time" },
        ],
      ),
      example(
        [
          { text: "毎晩", role: "time" },
          { text: "十時", role: "time" },
          { text: "に", role: "time" },
          { text: "寝ます。", role: "action" },
        ],
        [
          { text: "Setiap malam", role: "time" },
          { text: " saya", role: "complement" }, { text: " tidur", role: "action" },
          { text: " pukul sepuluh.", role: "time" },
        ],
      ),
          example(
        [
          { text: "毎朝", role: "time" },
          { text: "七時に", role: "time" },
          { text: "朝ごはんを", role: "object" },
          { text: "食べます。", role: "action" },
        ],
        [
          { text: "Setiap pagi", role: "time" },
          { text: " saya", role: "complement" }, { text: " makan sarapan pukul tujuh.", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"time",title:"Biru — Penanda waktu",text:"Partikel に mengikuti jam atau waktu yang spesifik untuk menunjukkan kapan kegiatan dilakukan.",
    }, {
      role:"action",title:"Hijau — Kata kerja",text:"Kata kerja menjelaskan kegiatan yang dilakukan, seperti 起きます (おきます = bangun) dan 寝ます (ねます = tidur).",
    }],
  },
  "4:4": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "time"), s("から", "time"), s(" KB3", "time"), s("まで", "time"), s(" KK", "action")],
    examples: [
      example(
        [
          { text: "私は", role: "topic" },
          { text: "九時", role: "time" },
          { text: "から", role: "time" },
          { text: "五時", role: "time" },
          { text: "まで", role: "time" },
          { text: "働きます。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " bekerja", role: "action" },
          { text: " dari pukul sembilan sampai pukul lima.", role: "time" },
        ],
      ),
      example(
        [
          { text: "毎日", role: "time" },
          { text: "一時", role: "time" },
          { text: "から", role: "time" },
          { text: "二時", role: "time" },
          { text: "まで", role: "time" },
          { text: "勉強します。", role: "action" },
        ],
        [
          { text: "Setiap hari", role: "time" },
          { text: " saya", role: "complement" }, { text: " belajar", role: "action" },
          { text: " dari pukul satu sampai pukul dua.", role: "time" },
        ],
      ),
      example(
        [
          { text: "私たちは", role: "topic" },
          { text: "午前九時", role: "time" },
          { text: "から", role: "time" },
          { text: "午後六時", role: "time" },
          { text: "まで", role: "time" },
          { text: "働きます。", role: "action" },
        ],
        [
          { text: "Kami", role: "topic" },
          { text: " bekerja", role: "action" },
          { text: " dari pukul sembilan pagi sampai pukul enam sore.", role: "time" },
        ],
      ),
          example(
        [
          { text: "学校で", role: "location" },
          { text: "毎日", role: "time" },
          { text: "八時から三時まで", role: "time" },
          { text: "勉強します。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " belajar", role: "action" },
          { text: " di sekolah", role: "location" },
          { text: " setiap hari dari pukul delapan sampai tiga.", role: "time" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"time",title:"Biru — Waktu mulai dan selesai",text:"から menandai awal kegiatan dan まで menandai akhir kegiatan.",
    }],
  },
  "4:5": {
    formulaRows: [
      formulaRow("Positif nonlampau", [s("KKp + ます", "action")]),
      formulaRow("Negatif nonlampau", [s("KKp + ません", "action")]),
      formulaRow("Positif lampau", [s("KKp + ました", "action")]),
      formulaRow("Negatif lampau", [s("KKp + ませんでした", "action")]),
    ],
    examples: [
      example([{text:"毎日",role:"time"},{text:"勉強します。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " belajar", role: "action" },{text:" setiap hari.",role:"time"}]),
      example([{text:"明日は",role:"time"},{text:"働きません。",role:"action"}],[{text:"Besok",role:"time"},{ text: " saya", role: "complement" }, { text: " tidak bekerja.", role: "action" }]),
      example([{text:"昨日",role:"time"},{text:"働きました。",role:"action"}],[{text:"Kemarin",role:"time"},{ text: " saya", role: "complement" }, { text: " bekerja.", role: "action" }]),
      example([{text:"昨日は",role:"time"},{text:"勉強しませんでした。",role:"action"}],[{text:"Kemarin",role:"time"},{ text: " saya", role: "complement" }, { text: " tidak belajar.", role: "action" }]),
    ],
    explanations: [{
      role:"action",title:"Hijau — Bentuk kata kerja",
      text:"ます menyatakan kegiatan secara sopan; ません bentuk negatif; ました bentuk lampau; ませんでした bentuk negatif lampau.",
    }],
  },
  "7:0": {
    formulaSegments: [
      s("KB1 は", "topic"),
      s(" + "),
      s("KB2 で", "method"),
      s(" + "),
      s("（KB3 を）", "object"),
      s(" + "),
      s("KKます。", "action"),
    ],
    formulaAlign: "center",
    examples: [
      example([{text:"はし",role:"method"},{text:"で",role:"method"},{text:"食べます。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " makan", role: "action" },{text:" dengan sumpit.",role:"method"}]),
      example([{text:"ナイフ",role:"method"},{text:"で",role:"method"},{text:"肉",role:"object"},{text:"を",role:"object"},{text:"切ります。",role:"action"}], [{"text":"Saya","role":"complement"}, {"text":" memotong ","role":"action"},{"text":"daging","role":"object"},{"text":" dengan pisau.","role":"method"}]),
      example([{"text":"ペン","role":"method"},{"text":"で","role":"method"},{"text":"名前","role":"object"},{"text":"を","role":"object"},{"text":"書きます。","role":"action"}], [{"text":"Saya","role":"complement"}, {"text":" menulis","role":"action"},{"text":" nama","role":"object"},{"text":" dengan pulpen.","role":"method"}]),
          example(
        [
          { text: "スプーンで", role: "method" },
          { text: "スープを", role: "object" },
          { text: "飲みます。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " minum", role: "action" },
          { text: " sup", role: "object" },
          { text: " dengan sendok.", role: "method" },
        ],
      ),
],
    dialogue: [
      example(
        [
          { text: "何で", role: "question" },
          { text: "ここへ", role: "destination" },
          { text: "来ましたか。", role: "action" },
        ],
        [
          { text: "Tadi", role: "time" },
          { text: " Anda", role: "complement" },
          { text: " datang", role: "action" },
          { text: " ke sini", role: "destination" },
          { text: " naik apa?", role: "question" },
        ],
      ),
      example(
        [
          { text: "車で", role: "method" },
          { text: "来ました。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" },
          { text: " datang", role: "action" },
          { text: " naik mobil.", role: "method" },
        ],
      ),
      example(
        [{ text: "そうですか。", role: "question" }],
        [{ text: "Oh, begitu.", role: "question" }],
      ),
    ],
    explanations: [{
      role:"method",title:"Amber — Penanda alat atau sarana",
      text:"Partikel で mengikuti alat yang dipakai untuk melakukan kegiatan. Contohnya, はしで berarti menggunakan sumpit.",
    }],
  },
  "7:1": {
    formulaSegments: [
      s("KB1 は", "topic"),
      s(" + "),
      s("KB2 で", "method"),
      s(" + "),
      s("（KB3 を）", "object"),
      s(" + "),
      s("KKます。", "action"),
    ],
    formulaAlign: "center",
    examples: [
      example([{text:"日本語",role:"method"},{text:"で",role:"method"},{text:"手紙",role:"object"},{text:"を",role:"object"},{text:"書きます。",role:"action"}], [{"text":"Saya","role":"complement"}, {"text":" menulis ","role":"action"},{"text":"surat","role":"object"},{"text":" dalam bahasa Jepang.","role":"method"}]),
      example([{text:"英語",role:"method"},{text:"で",role:"method"},{text:"話します。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " berbicara", role: "action" },{text:" dalam bahasa Inggris.",role:"method"}]),
      example([{"text":"日本語","role":"method"},{"text":"で","role":"method"},{"text":"メール","role":"object"},{"text":"を","role":"object"},{"text":"書きます。","role":"action"}], [{"text":"Saya","role":"complement"}, {"text":" menulis","role":"action"},{"text":" email","role":"object"},{"text":" dalam bahasa Jepang.","role":"method"}]),
          example(
        [
          { text: "日本語で", role: "method" },
          { text: "質問します。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" }, { text: " bertanya", role: "action" },
          { text: " dalam bahasa Jepang.", role: "method" },
        ],
      ),
],
    dialogue: [
      example(
        [
          { text: "メールは", role: "topic" },
          { text: "何語で", role: "question" },
          { text: "書きますか。", role: "action" },
        ],
        [
          { text: "Emailnya", role: "topic" },
          { text: " ditulis", role: "action" },
          { text: " dalam bahasa apa?", role: "question" },
        ],
      ),
      example(
        [
          { text: "日本語で", role: "method" },
          { text: "書きます。", role: "action" },
        ],
        [
          { text: "Saya", role: "complement" },
          { text: " menulisnya", role: "action" },
          { text: " dalam bahasa Jepang.", role: "method" },
        ],
      ),
      example(
        [
          { text: "そうですか。", role: "question" },
          { text: "ありがとうございます。", role: "polite" },
        ],
        [
          { text: "Oh, begitu.", role: "question" },
          { text: " Terima kasih.", role: "polite" },
        ],
      ),
    ],
    explanations: [{
      role:"method",title:"Amber — Penanda bahasa yang digunakan",
      text:"Partikel で mengikuti nama bahasa untuk menunjukkan bahasa yang dipakai saat berbicara, membaca, atau menulis.",
    }],
  },
  "7:2": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "method"), s(" で", "method"), s(" KB3", "predicate"), s(" です。", "predicate")],
    examples: [
      example([{text:"「ありがとう」は",role:"topic"},{text:"英語",role:"method"},{text:"で",role:"method"},{text:"「Thank you」",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"“Arigatou”",role:"topic"},{text:" dalam bahasa Inggris",role:"method"},{text:" adalah “Thank you”.",role:"predicate"}]),
      example([{text:"「さようなら」は",role:"topic"},{text:"英語",role:"method"},{text:"で",role:"method"},{text:"「Goodbye」",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"“Sayounara”",role:"topic"},{text:" dalam bahasa Inggris",role:"method"},{text:" adalah “Goodbye”.",role:"predicate"}]),
      example([{"text":"「先生」は","role":"topic"},{"text":"英語","role":"method"},{"text":"で","role":"method"},{"text":"「teacher」","role":"predicate"},{"text":"です。","role":"predicate"}], [{"text":"“先生”","role":"topic"},{"text":" dalam bahasa Inggris","role":"method"},{"text":" adalah “teacher”.","role":"predicate"}]),
          example(
        [
          { text: "「おはよう」は", role: "topic" },
          { text: "英語で", role: "method" },
          { text: "「Good morning」です。", role: "predicate" },
        ],
        [
          { text: "“Ohayou”", role: "topic" },
          { text: " dalam bahasa Inggris", role: "method" },
          { text: " adalah “Good morning”.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"method",title:"Amber — Bahasa yang digunakan",text:"Partikel で menunjukkan bahasa yang dipakai untuk menyebutkan padanan atau terjemahan suatu ungkapan.",
    }],
  },
  "7:3": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "relation"), s(" に", "relation"), s(" KB3", "object"), s(" を", "object"), s(" あげます。", "action")],
    examples: [
      example([{text:"私は",role:"topic"},{text:"友達",role:"relation"},{text:"に",role:"relation"},{text:"花",role:"object"},{text:"を",role:"object"},{text:"あげました。",role:"action"}],[{text:"Saya",role:"topic"},{text:" memberikan",role:"action"},{text:" bunga",role:"object"},{text:" kepada teman.",role:"relation"}]),
      example([{text:"ミラーさんは",role:"topic"},{text:"妹",role:"relation"},{text:"に",role:"relation"},{text:"本",role:"object"},{text:"を",role:"object"},{text:"あげます。",role:"action"}], [{"text":"Miller","role":"topic"},{"text":" memberikan ","role":"action"},{"text":"buku","role":"object"},{"text":" kepada adik perempuannya.","role":"relation"}]),
      example([{"text":"木村さんは","role":"topic"},{"text":"妹","role":"relation"},{"text":"に","role":"relation"},{"text":"花","role":"object"},{"text":"を","role":"object"},{"text":"あげました。","role":"action"}], [{"text":"Kimura","role":"topic"},{"text":" memberikan","role":"action"},{"text":" bunga","role":"object"},{"text":" kepada adik perempuannya.","role":"relation"}]),
          example(
        [
          { text: "父は", role: "topic" },
          { text: "母に", role: "relation" },
          { text: "花を", role: "object" },
          { text: "あげました。", role: "action" },
        ],
        [
          { text: "Ayah", role: "topic" },
          { text: " memberikan", role: "action" },
          { text: " bunga", role: "object" },
          { text: " kepada ibu.", role: "relation" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"relation",title:"Magenta — Penanda penerima",
      text:"Partikel に mengikuti orang yang menerima pemberian. Penerima berbeda dari pemberi yang ditandai sebagai topik dengan は.",
    }, {
      role:"object",title:"Merah — Penanda benda yang diberikan",
      text:"Partikel を mengikuti benda yang diberikan kepada orang lain.",
    }],
  },
  "7:4": {
    formulaRows: [
      formulaRow("Penerima bertanda に", [
        s("KB1 は", "topic"),
        s(" + KB2 に", "relation"),
        s(" + KB3 を", "object"),
        s(" + もらいます。", "action"),
      ]),
      formulaRow("Asal bertanda から", [
        s("KB1 は", "topic"),
        s(" + KB2 から", "relation"),
        s(" + KB3 を", "object"),
        s(" + もらいます。", "action"),
      ]),
    ],
    examples: [
      example([{text:"私は",role:"topic"},{text:"友達",role:"relation"},{text:"に",role:"relation"},{text:"本",role:"object"},{text:"を",role:"object"},{text:"もらいました。",role:"action"}], [{"text":"Saya","role":"topic"},{"text":" menerima ","role":"action"},{"text":"buku","role":"object"},{"text":" dari teman.","role":"relation"}]),
      example([{text:"母は",role:"topic"},{text:"先生",role:"relation"},{text:"から",role:"relation"},{text:"花",role:"object"},{text:"を",role:"object"},{text:"もらいました。",role:"action"}], [{"text":"Ibu","role":"topic"},{"text":" menerima ","role":"action"},{"text":"bunga","role":"object"},{"text":" dari guru.","role":"relation"}]),
      example([{"text":"弟は","role":"topic"},{"text":"友達","role":"relation"},{"text":"から","role":"relation"},{"text":"手紙","role":"object"},{"text":"を","role":"object"},{"text":"もらいました。","role":"action"}], [{"text":"Adik laki-laki","role":"topic"},{"text":" menerima","role":"action"},{"text":" surat","role":"object"},{"text":" dari temannya.","role":"relation"}]),
          example(
        [
          { text: "私は", role: "topic" },
          { text: "友達から", role: "relation" },
          { text: "手紙を", role: "object" },
          { text: "もらいました。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " menerima", role: "action" },
          { text: " surat", role: "object" },
          { text: " dari teman.", role: "relation" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"relation",title:"Magenta — Penanda asal pemberian",
      text:"に atau から mengikuti orang yang memberi sesuatu. Keduanya dapat digunakan dalam pola menerima もらいます.",
    }, {
      role:"object",title:"Merah — Penanda benda yang diterima",
      text:"Partikel を mengikuti benda yang diterima oleh topik kalimat.",
    }],
  },
  "7:5": {
    formulaRows: [
      formulaRow("Menanyakan apakah sudah", [
        s("もう", "time"),
        s(" + KK-ました", "action"),
        s(" + か。", "question"),
      ]),
      formulaRow("Menjawab belum", [
        s("まだです。", "question"),
      ]),
    ],
    examples: [
      example(
        [
          { text: "もう", role: "time" },
          { text: "昼ごはん", role: "object" },
          { text: "を", role: "object" },
          { text: "食べました", role: "action" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Apakah kamu", role: "question" },
          { text: " sudah", role: "time" },
          { text: " makan", role: "action" },
          { text: " siang?", role: "object" },
        ],
      ),
      example(
        [
          { text: "はい、", role: "question" },
          { text: "もう", role: "time" },
          { text: "食べました。", role: "action" },
        ],
        [
          { text: "Ya,", role: "question" },
          { text: " saya", role: "topic" },
          { text: " sudah", role: "time" },
          { text: " makan.", role: "action" },
        ],
      ),
      example(
        [
          { text: "いいえ、", role: "question" },
          { text: "まだです。", role: "question" },
        ],
        [
          { text: "Tidak, belum.", role: "question" },
        ],
      ),
          example(
        [
          { text: "もう", role: "modifier" },
          { text: "宿題を", role: "object" },
          { text: "しましたか。", role: "question" },
        ],
        [
          { text: "Apakah kamu", role: "question" },
          { text: " sudah", role: "modifier" },
          { text: " mengerjakan PR?", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"time",title:"Biru — Penanda sudah atau belum",
      text:"もう menunjukkan bahwa sesuatu sudah dilakukan. まだ dipakai untuk menyatakan bahwa sesuatu belum dilakukan.",
    }, {
      role:"question",title:"Oranye — Pertanyaan",
      text:"Partikel か di akhir kalimat mengubahnya menjadi pertanyaan.",
    }],
  },
  "8:0": {
    formulaSegments: [s(" KB", "topic"), s(" は", "topic"), s(" KS", "predicate"), s(" です。", "predicate")],
    examples: [
      example([{text:"富士山は",role:"topic"},{text:"高い",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Gunung Fuji",role:"topic"},{text:" tinggi.",role:"predicate"}]),
      example([{text:"奈良は",role:"topic"},{text:"静か",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Nara",role:"topic"},{text:" tenang.",role:"predicate"}]),
      example([{"text":"この町は","role":"topic"},{"text":"静か","role":"predicate"},{"text":"です。","role":"predicate"}], [{"text":"Kota ini","role":"topic"},{"text":" tenang.","role":"predicate"}]),
          example(
        [
          { text: "この店は", role: "topic" },
          { text: "きれいです。", role: "predicate" },
        ],
        [
          { text: "Toko ini", role: "topic" },
          { text: " bersih.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, PREDICATE_NOTE],
  },
  "8:1": {
    formulaChoice: {
      prefix: [s("KB", "topic"), s(" は", "topic")],
      shared: [],
      alternatives: [
        [s("[KS-i] くないです。", "predicate")],
        [s("[KS-na] じゃありません。", "predicate")],
      ],
    },
    examples: [
      example([{text:"この本は",role:"topic"},{text:"高くない",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Buku ini",role:"topic"},{text:" tidak mahal.",role:"predicate"}]),
      example([{text:"この町は",role:"topic"},{text:"静かじゃありません。",role:"predicate"}],[{text:"Kota ini",role:"topic"},{text:" tidak tenang.",role:"predicate"}]),
      example([{text:"この辞書は",role:"topic"},{text:"よくない",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Kamus ini",role:"topic"},{text:" tidak bagus.",role:"predicate"}]),
          example(
        [
          { text: "この町は", role: "topic" },
          { text: "にぎやかじゃありません。", role: "predicate" },
        ],
        [
          { text: "Kota ini", role: "topic" },
          { text: " tidak ramai.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"predicate",title:"Kuning — Bentuk negatif sifat",
      text:"い-adjektiva mengubah akhiran い menjadi くないです. な-adjektiva memakai じゃありません.",
    }],
  },
  "8:2": {
    formulaRows: [
      formulaRow("Menggunakan い-adjektiva", [
        s("[KS-i]", "modifier"),
        s(" + KB", "predicate"),
      ]),
      formulaRow("Menggunakan な-adjektiva", [
        s("[KS-na]", "modifier"),
        s(" + な", "relation"),
        s(" + KB", "predicate"),
      ]),
    ],
    examples: [
      example(
        [
          { text: "新しい", role: "modifier" },
          { text: "車", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Mobil", role: "predicate" },
          { text: " baru.", role: "modifier" },
        ],
      ),
      example(
        [
          { text: "静かな", role: "modifier" },
          { text: "町", role: "predicate" },
          { text: "です。", role: "predicate", whole: true },
        ],
        [
          { text: "Kota", role: "predicate" },
          { text: " yang tenang.", role: "modifier" },
        ],
      ),
      example(
        [
          { text: "これは", role: "topic" },
          { text: "有名な", role: "modifier" },
          { text: "店", role: "predicate" },
          { text: "です。", role: "predicate", whole: true },
        ],
        [
          { text: "Ini", role: "topic" },
          { text: " toko", role: "predicate" },
          { text: " yang terkenal.", role: "modifier" },
        ],
      ),
          example(
        [
          { text: "これは", role: "topic" },
          { text: "小さい", role: "modifier" },
          { text: "部屋", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Ini adalah", role: "topic" },
          { text: " kamar", role: "predicate" },
          { text: " yang kecil.", role: "modifier" },
        ],
      ),
],
    explanations: [{
      role:"modifier",title:"Jingga bata — Kata sifat yang menerangkan benda",
      text:"Pada pola な-adjektiva + kata benda, な menempel pada kata sifat, tetapi kata sifat dan kata benda tetap ditampilkan sebagai dua blok: 静かな + 町 = “yang tenang” + “kota”; 有名な + 店 = “yang terkenal” + “toko”. い-adjektiva langsung diikuti kata benda tanpa な.",
    }],
  },
  "8:3": {
    formulaRows: [
      { label: "Bentuk positif", segments: [s("とても + KS positif", "predicate")] },
      { label: "Bentuk negatif", segments: [s("あまり + KS negatif", "predicate")] },
    ],
    examples: [
      example(
        [
          { text: "日本は", role: "topic" },
          { text: "とても", role: "modifier" },
          { text: "便利", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Jepang", role: "topic" },
          { text: " sangat", role: "modifier" },
          { text: " praktis/nyaman.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "この部屋は", role: "topic" },
          { text: "あまり", role: "modifier" },
          { text: "広くない", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Kamar ini", role: "topic" },
          { text: " tidak terlalu luas.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "大阪は", role: "topic" },
          { text: "とても", role: "modifier" },
          { text: "にぎやか", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Osaka", role: "topic" },
          { text: " sangat", role: "modifier" },
          { text: " ramai.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "この映画は", role: "topic" },
          { text: "あまり", role: "modifier" },
          { text: "おもしろくない", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Film ini", role: "topic" },
          { text: " tidak terlalu menarik.", role: "predicate" },
        ],
      ),
    ],
    explanations: [{
      role:"modifier",title:"Jingga bata — Kata keterangan tingkat",
      text:"とても berarti sangat dan dipakai untuk memperkuat sifat positif. あまり dipakai bersama bentuk negatif untuk berarti tidak terlalu.",
    }],
  },
  "8:4": {
    formulaSegments: [s(" KB", "topic"), s(" は", "topic"), s(" どう", "question"), s(" ですか。", "question")],
    examples: [
      example(
        [
          { text: "A: " },
          { text: "日本の生活は", role: "topic" },
          { text: "どう", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "とても", role: "modifier" },
          { text: "楽しいです。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Bagaimana", role: "question" },
          { text: " kehidupan di Jepang?", role: "topic" },
          { text: "<br />B: " },
          { text: "Sangat", role: "modifier" },
          { text: " menyenangkan.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "この町は", role: "topic" },
          { text: "どう", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "静かで、便利です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Bagaimana", role: "question" },
          { text: " kota ini?", role: "topic" },
          { text: "<br />B: " },
          { text: "Tenang dan nyaman.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "新しい仕事は", role: "topic" },
          { text: "どう", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "忙しい", role: "predicate" },
          { text: "ですが、", role: "relation" },
          { text: "おもしろいです。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Bagaimana", role: "question" },
          { text: " pekerjaan baru Anda?", role: "topic" },
          { text: "<br />B: " },
          { text: "Sibuk,", role: "predicate" },
          { text: " tetapi", role: "relation" },
          { text: " menarik.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "この学校は", role: "topic" },
          { text: "どうですか。", role: "question" },
          { text: "静かで、きれいです。", role: "predicate" },
        ],
        [
          { text: "Bagaimana", role: "question" },
          { text: " sekolah ini?", role: "topic" },
          { text: " Tenang dan bersih.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"question",title:"Oranye — Menanyakan kesan atau pendapat",
      text:"どう digunakan untuk menanyakan keadaan, kesan, atau pendapat tentang sesuatu.",
    }],
  },
  "8:5": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" どんな KB2", "question"), s(" ですか。", "qmark")],
    examples: [
      example(
        [
          { text: "A: " },
          { text: "奈良は", role: "topic" },
          { text: "どんな町", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "古い", role: "modifier" },
          { text: "町です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Nara adalah", role: "topic" },
          { text: " kota seperti apa?", role: "question" },
          { text: "<br />B: " },
          { text: "Nara", role: "topic" },
          { text: " adalah kota", role: "predicate" },
          { text: " tua.", role: "modifier" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "ミラーさんは", role: "topic" },
          { text: "どんな人", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "親切な", role: "modifier" },
          { text: "人です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Miller", role: "topic" },
          { text: " orang yang seperti apa?", role: "question" },
          { text: "<br />B: " },
          { text: "Dia", role: "topic" },
          { text: " orang", role: "predicate" },
          { text: " yang baik hati.", role: "modifier" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "これは", role: "topic" },
          { text: "どんな映画", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "とてもおもしろい", role: "modifier" },
          { text: "映画です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Ini", role: "topic" },
          { text: " film seperti apa?", role: "question" },
          { text: "<br />B: " },
          { text: "Ini", role: "topic" },
          { text: " film", role: "predicate" },
          { text: " yang sangat menarik.", role: "modifier" },
        ],
      ),
          example(
        [
          { text: "この町は", role: "topic" },
          { text: "どんな町ですか。", role: "question" },
          { text: "にぎやかな町です。", role: "predicate" },
        ],
        [
          { text: "Kota ini", role: "topic" },
          { text: " seperti apa?", role: "question" },
          { text: " Kota yang ramai.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"question",title:"Oranye — Menanyakan jenis atau karakteristik",
      text:"どんな digunakan untuk menanyakan jenis atau sifat, dan harus langsung diikuti kata benda.",
    }],
  },
  "8:6": {
    formulaSegments: [s(" Kalimat 1", "topic"), s(" ですが、", "relation"), s(" Kalimat 2", "predicate")],
    examples: [
      example([{text:"日本の食べ物は",role:"topic"},{text:"おいしい",role:"predicate"},{text:"ですが、",role:"relation"},{text:"高い",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Makanan Jepang",role:"topic"},{text:" enak,",role:"predicate"},{text:" tetapi",role:"relation"},{text:" mahal.",role:"predicate"}]),
      example([{text:"この部屋は",role:"topic"},{text:"小さい",role:"predicate"},{text:"ですが、",role:"relation"},{text:"きれい",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Kamar ini",role:"topic"},{text:" kecil,",role:"predicate"},{text:" tetapi",role:"relation"},{text:" bersih.",role:"predicate"}]),
      example([{text:"日本語は",role:"topic"},{text:"難しい",role:"predicate"},{text:"ですが、",role:"relation"},{text:"おもしろい",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Bahasa Jepang",role:"topic"},{text:" sulit,",role:"predicate"},{text:" tetapi",role:"relation"},{text:" menarik.",role:"predicate"}]),
          example(
        [
          { text: "このレストランは", role: "topic" },
          { text: "安い", role: "predicate" },
          { text: "ですが、", role: "relation" },
          { text: "おいしいです。", role: "predicate" },
        ],
        [
          { text: "Restoran ini", role: "topic" },
          { text: " murah,", role: "predicate" },
          { text: " tetapi", role: "relation" },
          { text: " makanannya enak.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"relation",title:"Magenta — Penghubung yang menyatakan pertentangan",
      text:"ですが menghubungkan dua informasi yang memiliki perbedaan atau pertentangan, seperti enak tetapi mahal.",
    }],
  },
  "8:7": {
    formulaSegments: [s(" Kalimat 1。", "predicate"), s(" そして、", "relation"), s(" Kalimat 2", "predicate")],
    examples: [
      example(
        [
          { text: "ミラーさんは", role: "topic" },
          { text: "ハンサム", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: "そして、", role: "relation" },
          { text: "親切", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " tampan.", role: "predicate" },
          { text: " Selain itu,", role: "relation" },
          { text: " dia", role: "topic" },
          { text: " baik hati.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "奈良は", role: "topic" },
          { text: "古い", role: "modifier" },
          { text: "町です。", role: "predicate" },
          { text: "そして、", role: "relation" },
          { text: "静かな町", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Nara adalah", role: "topic" },
          { text: " kota", role: "predicate" },
          { text: " tua.", role: "modifier" },
          { text: " Selain itu,", role: "relation" },
          { text: " kota ini tenang.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "この料理は", role: "topic" },
          { text: "安い", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: "そして、", role: "relation" },
          { text: "おいしい", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Masakan ini", role: "topic" },
          { text: " murah.", role: "predicate" },
          { text: " Selain itu,", role: "relation" },
          { text: " rasanya", role: "topic" },
          { text: " enak.", role: "predicate" },
        ],
      ),
          example(
        [
          { text: "今日は", role: "topic" },
          { text: "暑いです。", role: "predicate" },
          { text: "そして、", role: "relation" },
          { text: "天気がいいです。", role: "predicate" },
        ],
        [
          { text: "Hari ini", role: "topic" },
          { text: " panas.", role: "predicate" },
          { text: " Selain itu,", role: "relation" },
          { text: " cuacanya bagus.", role: "predicate" },
        ],
      ),
],
    explanations: [{
      role:"relation",title:"Magenta — Penghubung informasi tambahan",
      text:"そして menghubungkan kalimat dengan informasi tambahan, seperti dan atau selain itu.",
    }],
  },
  "8:8": {
    formulaSegments: [s(" KB1 の KB2 は", "topic"), s(" どれ", "question"), s(" ですか。", "question")],
    examples: [
      example(
        [
          { text: "A: " },
          { text: "ミラーさんの傘は", role: "topic" },
          { text: "どれ", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "あの青い", role: "modifier" },
          { text: "傘です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Payung Miller", role: "topic" },
          { text: " yang mana?", role: "question" },
          { text: "<br />B: " },
          { text: "Payung", role: "predicate" },
          { text: " biru yang di sana.", role: "modifier" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "あなたの辞書は", role: "topic" },
          { text: "どれ", role: "question" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "これです。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Kamus Anda", role: "topic" },
          { text: " yang mana?", role: "question" },
          { text: "<br />B: " },
          { text: "Yang ini.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "A: " },
          { text: "どの", role: "question" },
          { text: "鞄", role: "subject" },
          { text: "が", role: "subject" },
          { text: "田中さんの", role: "relation" },
          { text: "ですか。", role: "question" },
          { text: "<br />B: " },
          { text: "黒い", role: "modifier" },
          { text: "鞄です。", role: "predicate" },
        ],
        [
          { text: "A: " },
          { text: "Tas", role: "subject" },
          { text: " yang mana", role: "question" },
          { text: " milik Tanaka?", role: "relation" },
          { text: "<br />B: " },
          { text: "Tas", role: "predicate" },
          { text: " yang hitam.", role: "modifier" },
        ],
      ),
          example(
        [
          { text: "田中さんの車は", role: "topic" },
          { text: "どれですか。", role: "question" },
          { text: "あの白い車です。", role: "predicate" },
        ],
        [
          { text: "Mobil Tanaka", role: "topic" },
          { text: " yang mana?", role: "question" },
          { text: " Mobil putih yang di sana.", role: "predicate" },
        ],
      ),
],
    explanations: [{
      role:"question",title:"Oranye — Kata tanya pilihan",
      text:"どれ menanyakan benda yang mana dan dapat berdiri sendiri. どの harus diikuti kata benda, misalnya どの鞄 (tas yang mana).",
    }],
  },
  "9:0": {
    formulaRows: [
      formulaRow("Menyukai", [
        s("KB1 は", "topic"),
        s(" + KB2 が", "subject"),
        s(" + 好きです。", "predicate"),
      ]),
      formulaRow("Tidak menyukai", [
        s("KB1 は", "topic"),
        s(" + KB2 が", "subject"),
        s(" + 嫌いです。", "predicate"),
      ]),
    ],
    examples: [
      example([{text:"私は",role:"topic"},{text:"音楽",role:"subject"},{text:"が",role:"subject"},{text:"好き",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Saya",role:"topic"},{text:" suka",role:"predicate"},{text:" musik.",role:"subject"}]),
      example([{text:"弟は",role:"topic"},{text:"野菜",role:"subject"},{text:"が",role:"subject"},{text:"嫌い",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Adik laki-laki saya",role:"topic"},{text:" tidak suka",role:"predicate"},{text:" sayuran.",role:"subject"}]),
      example([{text:"魚は",role:"subject"},{text:"あまり",role:"modifier"},{text:"好きじゃありません。",role:"predicate"}],[{text:"Saya",role:"topic"},{text:" tidak terlalu suka",role:"predicate"},{text:" ikan.",role:"subject"}]),
          example(
        [
          { text: "私は", role: "topic" },
          { text: "コーヒーが", role: "subject" },
          { text: "好きです。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " suka", role: "predicate" },
          { text: " kopi.", role: "subject" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"subject",title:"Merah muda — Hal yang menjadi fokus dengan が",
      text:"Dalam pola 好き／嫌い, benda yang disukai atau tidak disukai diikuti partikel が. Ini berbeda dari topik kalimat yang ditandai oleh は.",
    }],
  },
  "9:1": {
    formulaRows: [
      formulaRow("Mahir", [
        s("KB1 は", "topic"),
        s(" + KB2 が", "subject"),
        s(" + 上手です。", "predicate"),
      ]),
      formulaRow("Kurang mahir", [
        s("KB1 は", "topic"),
        s(" + KB2 が", "subject"),
        s(" + 下手です。", "predicate"),
      ]),
    ],
    examples: [
      example([{text:"ミラーさんは",role:"topic"},{text:"日本語",role:"subject"},{text:"が",role:"subject"},{text:"上手",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Miller",role:"topic"},{text:" mahir",role:"predicate"},{text:" bahasa Jepang.",role:"subject"}]),
      example([{text:"私は",role:"topic"},{text:"歌",role:"subject"},{text:"が",role:"subject"},{text:"下手",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Saya",role:"topic"},{text:" kurang pandai",role:"predicate"},{text:" menyanyi.",role:"subject"}]),
      example([{"text":"田中さんは","role":"topic"},{"text":"料理","role":"subject"},{"text":"が","role":"subject"},{"text":"上手","role":"predicate"},{"text":"です。","role":"predicate"}], [{"text":"Tanaka","role":"topic"},{"text":" mahir","role":"predicate"},{"text":" memasak.","role":"subject"}]),
          example(
        [
          { text: "妹は", role: "topic" },
          { text: "料理が", role: "subject" },
          { text: "上手です。", role: "predicate" },
        ],
        [
          { text: "Adik perempuan saya", role: "topic" },
          { text: " pandai memasak.", role: "predicate" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"subject",title:"Merah muda — Bidang yang dinilai",
      text:"Bidang atau kegiatan yang dinilai kemampuannya diikuti が, misalnya 日本語が上手 berarti mahir bahasa Jepang.",
    }],
  },
  "9:2": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "subject"), s(" が", "subject"), s(" 分かります。", "action")],
    examples: [
      example([{text:"私は",role:"topic"},{text:"日本語",role:"subject"},{text:"が",role:"subject"},{text:"少し",role:"modifier"},{text:"分かります。",role:"action"}],[{text:"Saya",role:"topic"},{text:" sedikit",role:"modifier"},{text:" mengerti",role:"action"},{text:" bahasa Jepang.",role:"subject"}]),
      example([{text:"この漢字",role:"subject"},{text:"が",role:"subject"},{text:"よく分かりません。",role:"action"}],[{ text: "Saya", role: "complement" }, { text: " tidak begitu mengerti", role: "action" },{text:" kanji ini.",role:"subject"}]),
      example([{"text":"弟は","role":"topic"},{"text":"漢字","role":"subject"},{"text":"が","role":"subject"},{"text":"よく","role":"modifier"},{"text":"分かります。","role":"action"}], [{"text":"Adik laki-laki saya","role":"topic"},{"text":" memahami","role":"action"},{"text":" kanji","role":"subject"},{"text":" dengan baik.","role":"modifier"}]),
          example(
        [
          { text: "漢字が", role: "subject" },
          { text: "少し", role: "modifier" },
          { text: "分かります。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " sedikit", role: "modifier" },
          { text: " mengerti", role: "action" },
          { text: " kanji.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"subject",title:"Merah muda — Hal yang dipahami",
      text:"Hal yang dimengerti atau tidak dimengerti diikuti partikel が. Ungkapan よく, 少し, dan あまり menunjukkan tingkat pemahaman.",
    }],
  },
  "9:3": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "subject"), s(" が", "subject"), s(" あります。", "action")],
    examples: [
      example([{text:"私は",role:"topic"},{text:"時間",role:"subject"},{text:"が",role:"subject"},{text:"あります。",role:"action"}],[{text:"Saya",role:"topic"},{text:" punya",role:"action"},{text:" waktu.",role:"subject"}]),
      example([{text:"明日",role:"time"},{text:"会議",role:"subject"},{text:"が",role:"subject"},{text:"あります。",role:"action"}],[{text:"Besok",role:"time"},{text:" ada rapat.",role:"action"}]),
      example([{text:"兄弟",role:"subject"},{text:"が",role:"subject"},{text:"います。",role:"action"}], [{"text":"Saya","role":"topic"},{"text":" punya ","role":"action"},{"text":"saudara kandung.","role":"subject"}]),
          example(
        [
          { text: "私は", role: "topic" },
          { text: "車が", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " punya", role: "action" },
          { text: " mobil.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"subject",title:"Merah muda — Hal yang ada atau dimiliki",
      text:"Partikel が mengikuti benda, waktu, atau acara yang ada/dimiliki. Untuk keberadaan orang dan hewan, gunakan います.",
    }],
  },
  "9:4": {
    formulaSegments: [s(" Kalimat 1", "reason"), s(" から、", "reason"), s(" Kalimat 2", "action")],
    examples: [
      example([{text:"時間",role:"reason"},{text:"が",role:"subject"},{text:"ありません",role:"action"},{text:"から、",role:"reason"},{text:"テレビ",role:"object"},{text:"を",role:"object"},{text:"見ません。",role:"action"}], [{"text":"Karena ","role":"reason"},{"text":"saya","role":"complement"}, {"text":" tidak punya ","role":"action"},{"text":"waktu","role":"subject"},{"text":", saya tidak menonton ","role":"action"},{"text":"televisi.","role":"object"}]),
      example([{"text":"どうして","role":"question"},{"text":"日本語","role":"object"},{"text":"を","role":"object"},{"text":"勉強します","role":"action"},{"text":"か。","role":"question"}], [{"text":"Mengapa ","role":"question"},{"text":"kamu","role":"complement"}, {"text":" belajar ","role":"action"},{"text":"bahasa Jepang?","role":"object"}]),
      example([{"text":"日本語","role":"subject"},{"text":"が","role":"subject"},{"text":"好きです","role":"predicate"},{"text":"から。","role":"reason"}], [{"text":"Karena ","role":"reason"},{"text":"saya","role":"complement"}, {"text":" suka ","role":"predicate"},{"text":"bahasa Jepang.","role":"subject"}]),
          example(
        [
          { text: "忙しいですから、", role: "reason" },
          { text: "今日は", role: "time" },
          { text: "行きません。", role: "action" },
        ],
        [
          { text: "Karena sibuk,", role: "reason" },
          { text: " hari ini", role: "time" },
          { text: " saya", role: "complement" }, { text: " tidak pergi.", role: "action" },
        ],
      ),
],
    explanations: [{
      role:"reason",title:"Cokelat — Penanda alasan",
      text:"から diletakkan setelah bagian yang menjelaskan alasan. Bagian setelahnya menyampaikan akibat, keputusan, atau jawaban.",
    }],
  },
  "10:0": {
    formulaSegments: [s(" KB1 に", "location"), s(" KB2", "subject"), s(" が", "subject"), s(" あります。", "action")],
    examples: [
      example([{text:"机の上に",role:"location"},{text:"本",role:"subject"},{text:"が",role:"subject"},{text:"あります。",role:"action"}], [{"text":"Di atas meja ","role":"location"},{"text":"ada ","role":"action"},{"text":"buku.","role":"subject"}]),
      example([{text:"部屋に",role:"location"},{text:"テレビ",role:"subject"},{text:"が",role:"subject"},{text:"あります。",role:"action"}], [{"text":"Di kamar ","role":"location"},{"text":"ada ","role":"action"},{"text":"televisi.","role":"subject"}]),
      example([{text:"冷蔵庫に",role:"location"},{text:"何が",role:"question"},{text:"あります",role:"action"},{text:"か。",role:"question"}], [{"text":"Apa ","role":"question"},{"text":"yang ada ","role":"action"},{"text":"di kulkas?","role":"location"}]),
          example(
        [
          { text: "庭に", role: "location" },
          { text: "木が", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di taman", role: "location" },
          { text: " ada", role: "action" },
          { text: " pohon.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"location",title:"Toska — Penanda lokasi keberadaan",
      text:"Partikel に menunjukkan tempat sesuatu berada. Di sini, 机の上に berarti di atas meja.",
    }, {
      role:"subject",title:"Merah muda — Benda yang ada",
      text:"Partikel が mengikuti benda atau tumbuhan yang keberadaannya sedang diinformasikan.",
    }],
  },
  "10:1": {
    formulaSegments: [s(" KB1 に", "location"), s(" KB2", "subject"), s(" が", "subject"), s(" います。", "action")],
    examples: [
      example([{text:"部屋に",role:"location"},{text:"猫",role:"subject"},{text:"が",role:"subject"},{text:"います。",role:"action"}], [{"text":"Di kamar ","role":"location"},{"text":"ada ","role":"action"},{"text":"kucing.","role":"subject"}]),
      example([{text:"教室に",role:"location"},{text:"学生",role:"subject"},{text:"が",role:"subject"},{text:"います。",role:"action"}], [{"text":"Di kelas ","role":"location"},{"text":"ada ","role":"action"},{"text":"pelajar.","role":"subject"}]),
      example([{text:"公園に",role:"location"},{text:"誰が",role:"question"},{text:"います",role:"action"},{text:"か。",role:"question"}], [{"text":"Siapa ","role":"question"},{"text":"yang ada ","role":"action"},{"text":"di taman?","role":"location"}]),
          example(
        [
          { text: "学校に", role: "location" },
          { text: "先生が", role: "subject" },
          { text: "います。", role: "action" },
        ],
        [
          { text: "Di sekolah", role: "location" },
          { text: " ada", role: "action" },
          { text: " guru.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"location",title:"Toska — Penanda lokasi keberadaan",
      text:"Partikel に menunjukkan tempat orang atau hewan berada.",
    }, {
      role:"subject",title:"Merah muda — Orang atau hewan yang ada",
      text:"Partikel が mengikuti orang atau hewan yang keberadaannya sedang diinformasikan. Untuk orang/hewan, kata kerja yang dipakai adalah います.",
    }],
  },
  "10:2": {
    formulaChoice: {
      prefix: [
        s("KB1 の KB2 に", "location"),
        s(" KB3 が", "subject"),
      ],
      shared: [],
      alternatives: [
        [s("あります。", "action")],
        [s("います。", "action")],
      ],
    },
    examples: [
      example(
        [
          { text: "駅の前に", role: "location" },
          { text: "銀行が", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di depan stasiun", role: "location" },
          { text: " ada", role: "action" },
          { text: " bank.", role: "subject" },
        ],
      ),
      example(
        [
          { text: "机の下に", role: "location" },
          { text: "猫が", role: "subject" },
          { text: "います。", role: "action" },
        ],
        [
          { text: "Di bawah meja", role: "location" },
          { text: " ada", role: "action" },
          { text: " kucing.", role: "subject" },
        ],
      ),
      example(
        [
          { text: "郵便局は", role: "topic" },
          { text: "銀行と病院の間に", role: "location" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Kantor pos", role: "topic" },
          { text: " ada", role: "action" },
          { text: " di antara bank dan rumah sakit.", role: "location" },
        ],
      ),
          example(
        [
          { text: "銀行の隣に", role: "location" },
          { text: "郵便局が", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di sebelah bank", role: "location" },
          { text: " ada", role: "action" },
          { text: " kantor pos.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"location",title:"Lokasi — Frasa posisi",
      text:"Gabungan benda acuan + の + kata posisi + に membentuk satu frasa lokasi, misalnya 机の上に = di atas meja. Seluruh frasa ini memakai satu warna. と dapat menghubungkan dua tempat dalam ungkapan di antara A dan B.",
    }],
  },
  "10:3": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2 の KB3 に", "location"), s(" あります。", "action")],
    examples: [
      example([{text:"本は",role:"topic"},{text:"机の上に",role:"location"},{text:"あります。",role:"action"}],[{text:"Buku",role:"topic"},{text:" berada ",role:"action"},{text:"di atas meja.",role:"location"}]),
      example([{text:"銀行は",role:"topic"},{text:"駅の前に",role:"location"},{text:"あります。",role:"action"}],[{text:"Bank",role:"topic"},{text:" berada ",role:"action"},{text:"di depan stasiun.",role:"location"}]),
      example([{text:"トイレは",role:"topic"},{text:"どこに",role:"question"},{text:"あります",role:"action"},{text:"か。",role:"question"}],[{text:"Toilet",role:"topic"},{text:" berada ",role:"action"},{text:"di mana?",role:"question"}]),
          example(
        [
          { text: "かぎは", role: "topic" },
          { text: "机の上に", role: "location" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Kunci", role: "topic" },
          { text: " berada", role: "action" },
          { text: " di atas meja.", role: "location" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location",title:"Toska — Penanda lokasi",
      text:"に menunjukkan lokasi tempat benda berada. Ini merupakan penggunaan に untuk lokasi keberadaan, bukan untuk waktu.",
    }],
  },
  "10:4": {
    formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2 に", "location"), s(" います。", "action")],
    examples: [
      example([{text:"田中さんは",role:"topic"},{text:"事務所に",role:"location"},{text:"います。",role:"action"}],[{text:"Tanaka",role:"topic"},{text:" berada ",role:"action"},{text:"di kantor.",role:"location"}]),
      example([{text:"猫は",role:"topic"},{text:"部屋に",role:"location"},{text:"います。",role:"action"}],[{text:"Kucing",role:"topic"},{text:" berada ",role:"action"},{text:"di kamar.",role:"location"}]),
      example([{text:"子供たちは",role:"topic"},{text:"どこに",role:"question"},{text:"います",role:"action"},{text:"か。",role:"question"}],[{text:"Anak-anak",role:"topic"},{text:" berada ",role:"action"},{text:"di mana?",role:"question"}]),
          example(
        [
          { text: "先生は", role: "topic" },
          { text: "教室に", role: "location" },
          { text: "います。", role: "action" },
        ],
        [
          { text: "Guru", role: "topic" },
          { text: " berada", role: "action" },
          { text: " di kelas.", role: "location" },
        ],
      ),
],
    explanations: [TOPIC_NOTE, {
      role:"location",title:"Toska — Lokasi orang atau hewan",
      text:"に menunjukkan lokasi tempat manusia atau hewan berada. Untuk keberadaan manusia/hewan, gunakan います.",
    }],
  },
  "10:5": {
    formulaChoice: {
      prefix: [s("KB1 や KB2 など が", "subject")],
      shared: [],
      alternatives: [
        [s("あります。", "action")],
        [s("います。", "action")],
      ],
    },
    examples: [
      example(
        [
          { text: "部屋に", role: "location" },
          { text: "机やベッドなどが", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di kamar", role: "location" },
          { text: " ada", role: "action" },
          { text: " meja, tempat tidur, dan sebagainya.", role: "subject" },
        ],
      ),
      example(
        [
          { text: "公園に", role: "location" },
          { text: "木や花などが", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di taman", role: "location" },
          { text: " ada", role: "action" },
          { text: " pohon, bunga, dan sebagainya.", role: "subject" },
        ],
      ),
      example(
        [
          { text: "教室には", role: "location" },
          { text: "机や椅子などが", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di kelas", role: "location" },
          { text: " ada", role: "action" },
          { text: " meja, kursi, dan sebagainya.", role: "subject" },
        ],
      ),
          example(
        [
          { text: "スーパーには", role: "location" },
          { text: "野菜や果物などが", role: "subject" },
          { text: "あります。", role: "action" },
        ],
        [
          { text: "Di supermarket", role: "location" },
          { text: " ada", role: "action" },
          { text: " sayuran, buah-buahan, dan sebagainya.", role: "subject" },
        ],
      ),
],
    explanations: [{
      role:"subject",title:"Subjek — Daftar benda",
      text:"Gabungan benda + や + benda + など + が membentuk satu kelompok benda yang disebutkan sebagai contoh. Dalam bahasa Indonesia, padanannya juga satu kelompok seperti “meja, tempat tidur, dan sebagainya”.",
    }],
  },
};


type MinnaVisualExampleSource = {
  kanji?: string;
  id?: string;
  translation?: string;
};

type MinnaAutoVisualConfig = GrammarPatternVisual & {
  exampleRole: GrammarRole;
};

function formulaRow(label: string, segments: GrammarColorSegment[]) {
  return { label, segments };
}

type MinnaHighlightTarget = {
  text: string;
  role: GrammarRole;
  priority: number;
  /** Partikel umum diwarnai pada rumus, tetapi tidak menentukan warna utama contoh. */
  formulaOnly?: boolean;
};

const MINNA_HIGHLIGHT_STOPWORDS = new Set([
  "助数詞", "数量詞", "数量", "期間", "普通形", "普通体", "丁寧体", "文型", "形",
  "文", "使役形", "使役受身形", "尊敬語", "謙譲語", "丁寧語", "受身", "可能形",
  "辞書形", "意向形", "命令形", "条件形", "疑問詞", "取り立て", "対比",
  "しえきけい", "しえきうけみけい", "そんけいご", "けんじょうご", "ていねいご",
  "する", "来る", "行く", "いる", "ある", "です", "ます", "言葉", "意味", "方法",
  "動詞", "名詞", "形容詞", "内容", "表現", "例", "場合", "こと", "もの",
]);

const MINNA_COUNTERS = new Set(["つ", "人", "枚", "台", "本", "冊", "匹", "回", "階", "歳", "円"]);
const MINNA_PARTICLES = new Set(["は", "が", "を", "に", "で", "と", "へ", "も", "の", "か", "て", "し"]);

const MINNA_INFLECTION_VARIANTS: Record<string, string[]> = {
  "いただきます": ["いただきました", "いただきません", "いただく", "いただいた", "いただいて"],
  "くださいます": ["くださいました", "くださる", "くださった", "くださって"],
  "あげます": ["あげました", "あげる", "あげた", "あげて"],
  "やります": ["やりました", "やる", "やった", "やって"],
  "もらいます": ["もらいました", "もらう", "もらった", "もらって"],
  "てしまいます": ["てしまいました", "てしまう", "てしまった", "てしまって"],
  "しまいます": ["しまいました", "しまう", "しまった", "しまって"],
  "すぎます": ["すぎました", "すぎる", "すぎた", "すぎて"],
  "なります": ["なりました", "なる", "なった", "なって"],
  "になります": ["になりました", "になる", "になった", "になって", "になっています"],
  "そうです": ["そうでした"],
  "ようです": ["ようでした"],
  "みたいです": ["みたいでした", "みたい"],
  "ください": ["くださいませんか", "くださいました", "くださいません"],
  "ましょうか": ["ましょう"],
  "ですか": ["でしたか"],
  "います": ["いました", "いません", "いませんでした"],
  "あります": ["ありました", "ありません", "ありませんでした"],
  "られます": ["られました", "られる", "られた", "まれます", "まれました", "まれる", "まれた", "かれます", "かれました", "かれる", "われます", "われました", "われる", "されます", "されました"],
  "られる": ["られます", "られました", "られた", "まれました", "かれました", "われました", "れました", "える", "えます", "えません", "ける", "けます", "けません", "げる", "げます", "げました", "げません", "せる", "せます", "せません", "てる", "てます", "ねる", "ねます", "べる", "べます", "める", "めます", "れる", "れます", "できる", "できます", "できません"],
  "かた": ["方"],
  "て": ["で"],
  "させる": ["させます", "させました", "させて", "させた", "かせる", "かせます", "かせました", "かせて", "ませる", "ませます", "ませました", "ませて", "たせる", "たせます", "たせました", "たせて", "ばせる", "ばせます", "ばせました", "ばせて", "がせる", "がせます", "がせました", "がせて", "わせる", "わせます", "わせました", "わせています", "わせて"],
  "させられる": ["させられます", "させられました", "させられた", "かされる", "かされました", "かされて", "まされる", "まされました", "まされて", "たされる", "たされました", "たされて", "ばされる", "ばされました", "ばされて", "がされる", "がされました", "がされて"],
  "せられる": ["せられます", "せられました", "せられた"],
  "される": ["されます", "されました", "された"],
  "いたします": ["いたしました", "いたして", "いたす"],
  "参ります": ["参りました"],
  "申します": ["申しました"],
  "伺います": ["伺いました"],
  "拝見します": ["拝見しました"],
  "ございます": ["ございました", "ございません"],
  "思います": ["思いません", "思いました", "思いませんでした", "思わない", "思った"],
  "やすい": ["やすかった", "やすくない", "やすくなかった"],
  "にくい": ["にくかった", "にくくない", "にくくなかった"],
  "ばかりです": ["ばかり", "ばかりなので", "ばかりなのに"],
  "らしいです": ["らしい", "らしかった"],
  "おきます": ["おきました", "ときます", "どきます", "ときました", "どきました", "といて", "どいて", "といた", "どいた"],
  "たら": ["だら"],
  "た形": ["見た"],
  "おっしゃいます": ["おっしゃいました"],
  "ご覧になります": ["ご覧になりました"],
  "お休みになります": ["お休みになりました"],
  "召し上がります": ["召し上がりました"],
  "なさいます": ["なさいました"],
  "お目にかかります": ["お目にかかりました"],
  "でございます": ["でございました"],
  "くなります": ["くなりました", "くなって"],
  "ほしいです": ["欲しいです", "ほしくないです", "欲しくないです", "ほしかったです", "欲しかったです"],
};

function getMinnaConfigSegments(config: MinnaAutoVisualConfig): GrammarColorSegment[] {
  return [
    ...(config.formulaSegments ?? []),
    ...(config.formulaRows?.flatMap((row) => row.segments) ?? []),
    ...(config.formulaChoice?.prefix ?? []),
    ...(config.formulaChoice?.shared ?? []),
    ...(config.formulaChoice?.alternatives.flat() ?? []),
  ];
}

function getMinnaHighlightTargets(
  pattern: string,
  config: MinnaAutoVisualConfig,
): MinnaHighlightTarget[] {
  const targets = new Map<string, MinnaHighlightTarget>();
  const add = (rawText: string, role: GrammarRole, priority: number) => {
    const matches = rawText.match(/[ぁ-ゖァ-ヺー一-龯々]+/gu) ?? [];
    for (const text of matches) {
      if (MINNA_HIGHLIGHT_STOPWORDS.has(text)) continue;
      const formulaOnly = text.length === 1 && MINNA_PARTICLES.has(text);
      if (text.length === 1 && !MINNA_COUNTERS.has(text) && !formulaOnly) continue;
      const existing = targets.get(text);
      if (!existing || priority > existing.priority) {
        targets.set(text, { text, role, priority, ...(formulaOnly ? { formulaOnly: true } : {}) });
      }
    }
  };

  // Segmen rumus adalah sumber utama warna: token yang sama pada rumus dan contoh
  // harus memiliki peran/warna yang sama.
  for (const segment of getMinnaConfigSegments(config)) {
    if (!segment.role) continue;
    add(segment.text, segment.role, 100);
  }

  // Judul pola melengkapi token yang tidak tertulis eksplisit pada peta warna.
  const title = pattern.split(/[—–]/, 1)[0] ?? pattern;
  add(title, config.exampleRole, 80);

  const expanded = new Map<string, MinnaHighlightTarget>();
  for (const target of targets.values()) {
    const addVariant = (text: string, priority: number) => {
      const existing = expanded.get(text);
      if (!existing || priority > existing.priority) {
        expanded.set(text, {
          text,
          role: target.role,
          priority,
          ...(target.formulaOnly ? { formulaOnly: true } : {}),
        });
      }
    };
    addVariant(target.text, target.priority);
    for (const variant of MINNA_INFLECTION_VARIANTS[target.text] ?? []) {
      addVariant(variant, target.priority - 1);
    }
  }

  return [...expanded.values()].sort(
    (a, b) => b.priority - a.priority || b.text.length - a.text.length,
  );
}

function normalizeHighlightText(value: string): string {
  return value.replace(/\s+/gu, "").normalize("NFC");
}

function appendGrammarSegment(
  segments: GrammarColorSegment[],
  text: string,
  role?: GrammarRole,
): void {
  if (!text) return;
  const previous = segments[segments.length - 1];
  if (previous && previous.role === role && !previous.split) {
    previous.text += text;
  } else {
    segments.push(role ? { text, role } : { text });
  }
}

function getVisibleHtmlPart(raw: string): string {
  if (/^<ruby\b/i.test(raw)) {
    const match = raw.match(/^<ruby\b[^>]*>([\s\S]*?)(?:<rt\b|<\/ruby>)/i);
    return match?.[1] ?? raw.replace(/<[^>]+>/g, "");
  }
  if (/^<br\b/i.test(raw)) return "\u0000";
  if (/^<[^>]+>$/.test(raw)) return "";
  return raw;
}

/**
 * Menyorot token tata bahasa di dalam teks/HTML tanpa merusak tag ruby dan format.
 * Jika token terdapat di dalam ruby, seluruh unit ruby diberi warna agar tag tetap utuh.
 */
function highlightHtmlWithTargets(
  raw: string,
  targets: MinnaHighlightTarget[],
  fallbackRole?: GrammarRole,
): GrammarColorSegment[] {
  if (!raw) return [];
  const parts = raw.match(/<ruby\b[\s\S]*?<\/ruby>|<[^>]+>|[^<]+/giu) ?? [raw];
  const visibleByPart = parts.map(getVisibleHtmlPart);
  const charMap: { part: number; offset: number }[] = [];
  let searchText = "";

  visibleByPart.forEach((visible, partIndex) => {
    if (visible === "\u0000") {
      searchText += "\u0000";
      charMap.push({ part: partIndex, offset: -1 });
      return;
    }
    for (let offset = 0; offset < visible.length; offset++) {
      const character = visible[offset];
      if (/\s/u.test(character)) continue;
      searchText += character;
      charMap.push({ part: partIndex, offset });
    }
  });

  const rolesByPart = new Map<number, Map<number, GrammarRole>>();
  let matchedAny = false;
  const occupied = new Set<number>();
  const normalizedSearch = normalizeHighlightText(searchText);

  for (const target of targets) {
    const needle = normalizeHighlightText(target.text);
    if (!needle) continue;
    let position = 0;
    while ((position = normalizedSearch.indexOf(needle, position)) !== -1) {
      // ています／ていました／ていませんは、直前の動詞と一続きの形として着色する。
      const teIruTarget =
        /^(?:て|で)?い(?:ます|ました|ません|ませんでした|る|た|ない|なかった)$/u.test(target.text);
      let matchStart = position;

      if (teIruTarget) {
        const teIndex =
          normalizedSearch[position] === "て" || normalizedSearch[position] === "で"
            ? position
            : position > 0 &&
                (normalizedSearch[position - 1] === "て" || normalizedSearch[position - 1] === "で")
              ? position - 1
              : -1;

        if (teIndex >= 0) {
          matchStart = teIndex;
          while (matchStart > 0) {
            const previousIndex = matchStart - 1;
            const previousCharacter = normalizedSearch[previousIndex];
            if (/[、。！？,.!?;:はがをにへともでの]/u.test(previousCharacter)) break;

            const previous = charMap[previousIndex];
            const current = charMap[matchStart];
            if (previous && current) {
              let hasWhitespace = false;
              for (let partIndex = previous.part; partIndex <= current.part; partIndex++) {
                const partText = visibleByPart[partIndex] ?? "";
                const startOffset = partIndex === previous.part ? previous.offset + 1 : 0;
                const endOffset = partIndex === current.part ? current.offset : partText.length;
                if (/\s/u.test(partText.slice(startOffset, endOffset))) {
                  hasWhitespace = true;
                  break;
                }
              }
              if (hasWhitespace) break;
            }

            matchStart = previousIndex;
          }
        }
      }

      const indexes = Array.from(
        { length: position + needle.length - matchStart },
        (_, index) => matchStart + index,
      );
      const valid = indexes.every((index) => {
        const mapped = charMap[index];
        return mapped && mapped.offset >= 0 && !occupied.has(index);
      });
      if (valid) {
        matchedAny = true;
        for (const index of indexes) {
          occupied.add(index);
          const mapped = charMap[index];
          const partRoles = rolesByPart.get(mapped.part) ?? new Map<number, GrammarRole>();
          partRoles.set(mapped.offset, target.role);
          rolesByPart.set(mapped.part, partRoles);
        }
      }
      position += needle.length;
    }
  }

  if (!matchedAny) return fallbackRole ? [{ text: raw, role: fallbackRole }] : [{ text: raw }];

  const result: GrammarColorSegment[] = [];
  parts.forEach((part, partIndex) => {
    if (/^<ruby\b/i.test(part)) {
      const roles = [...(rolesByPart.get(partIndex)?.values() ?? [])];
      appendGrammarSegment(result, part, roles[0]);
      return;
    }
    if (/^<br\b/i.test(part)) {
      appendGrammarSegment(result, part);
      return;
    }
    if (/^<[^>]+>$/.test(part)) {
      // Keep formatting tags attached to the previous run where possible.
      const previousRole = result[result.length - 1]?.role;
      appendGrammarSegment(result, part, previousRole);
      return;
    }

    const roleMap = rolesByPart.get(partIndex);
    let run = "";
    let runRole: GrammarRole | undefined;
    const flush = () => {
      appendGrammarSegment(result, run, runRole);
      run = "";
    };
    for (let offset = 0; offset < part.length; offset++) {
      const role = roleMap?.get(offset);
      if (run && role !== runRole) flush();
      runRole = role;
      run += part[offset];
    }
    flush();
  });

  return result.length ? result : fallbackRole ? [{ text: raw, role: fallbackRole }] : [{ text: raw }];
}

const MANUAL_SEGMENT_ROLES = new Set<string>([
  "topic", "predicate", "action", "object", "subject", "reason", "destination", "location",
  "method", "time", "quantity", "relation", "question", "qmark", "polite", "modifier", "complement",
]);

/**
 * Segmentasi manual contoh kalimat (data/minna-example-segments.json).
 * Format: "role:teks|role:teks", role "-" berarti tanpa warna. Spasi diabaikan saat
 * mencocokkan teks, sehingga tag ruby/furigana pada sumber tetap utuh.
 * - Kalimat Jepang harus cocok seluruhnya dengan teks sumber.
 * - Terjemahan boleh hanya mencakup awal kalimat; sisanya (mis. catatan dalam
 *   tanda kurung) dibiarkan tanpa warna.
 * Jika tidak cocok, fungsi mengembalikan null agar pewarnaan otomatis dipakai.
 */
function applyManualSegments(
  raw: string,
  dsl: string | undefined,
  mode: "full" | "prefix",
): GrammarColorSegment[] | null {
  if (!raw || !dsl) return null;
  const authored = dsl.split("|").map((chunk) => {
    const colon = chunk.indexOf(":");
    const roleName = colon < 0 ? "-" : chunk.slice(0, colon);
    const text = (colon < 0 ? chunk : chunk.slice(colon + 1)).replace(/\s+/gu, "").normalize("NFC");
    return { role: MANUAL_SEGMENT_ROLES.has(roleName) ? (roleName as GrammarRole) : undefined, text };
  });
  const authoredText = authored.map((item) => item.text).join("");

  // Pecah sumber menjadi atom: unit ruby utuh, satu karakter teks, atau tag lain.
  type Atom = { raw: string; visible: string; kind: "visible" | "space" | "tag" };
  const atoms: Atom[] = [];
  for (const part of raw.match(/<ruby\b[\s\S]*?<\/ruby>|<[^>]+>|[^<]+/giu) ?? [raw]) {
    if (/^<ruby\b/i.test(part)) {
      atoms.push({ raw: part, visible: getVisibleHtmlPart(part).replace(/\s+/gu, ""), kind: "visible" });
    } else if (/^<[^>]+>$/.test(part)) {
      atoms.push({ raw: part, visible: "", kind: "tag" });
    } else {
      for (const character of part) {
        atoms.push(
          /\s/u.test(character)
            ? { raw: character, visible: "", kind: "space" }
            : { raw: character, visible: character, kind: "visible" },
        );
      }
    }
  }

  const sourceText = atoms.map((atom) => atom.visible).join("").normalize("NFC");
  if (mode === "full" ? sourceText !== authoredText : !sourceText.startsWith(authoredText)) return null;

  // Batas karakter tiap segmen yang ditulis manual.
  const ends: number[] = [];
  let total = 0;
  for (const item of authored) {
    total += item.text.length;
    ends.push(total);
  }
  const segmentAt = (position: number) => {
    const index = ends.findIndex((end) => position < end);
    return index; // -1 = melewati bagian yang ditulis (tanpa warna)
  };

  const result: GrammarColorSegment[] = [];
  let lastSegment: number | undefined;
  const push = (text: string, segmentIndex: number) => {
    const role = segmentIndex >= 0 ? authored[segmentIndex].role : undefined;
    const previous = result[result.length - 1];
    if (previous && lastSegment === segmentIndex) {
      previous.text += text;
    } else if (previous && !previous.role && !role) {
      previous.text += text;
    } else {
      result.push({ text, ...(role ? { role } : {}), ...(role && previous?.role === role ? { split: true } : {}) });
    }
    lastSegment = segmentIndex;
  };

  let position = 0;
  let pendingSpace = "";
  for (const atom of atoms) {
    if (atom.kind === "space") {
      pendingSpace += atom.raw;
      continue;
    }
    if (atom.kind === "tag") {
      // Tag format menempel pada teks sebelumnya.
      if (result.length) result[result.length - 1].text += atom.raw;
      else pendingSpace += atom.raw;
      continue;
    }
    const segmentIndex = segmentAt(position);
    position += atom.visible.length;
    push(pendingSpace + atom.raw, segmentIndex);
    pendingSpace = "";
  }
  if (pendingSpace) {
    if (result.length) result[result.length - 1].text += pendingSpace;
    else result.push({ text: pendingSpace });
  }
  return result;
}

const MANUAL_EXAMPLE_SEGMENTS = minnaExampleSegments as Record<string, { jp?: string; id?: string }>;

const INDONESIAN_MEANING_STOPWORDS = new Set([
  "atau", "dan", "dari", "yang", "dengan", "oleh", "pada", "dalam", "sebagai", "hal",
  "sesuatu", "orang", "benda", "kata", "kerja", "sifat", "suatu", "untuk", "melakukan",
  "menyatakan", "menjelaskan", "menggunakan", "menerangkan", "menyebutkan", "menanyakan",
  "berbagai", "tertentu", "terhadap", "secara", "lebih", "bentuk", "pola", "ungkapan",
  "kegiatan", "keadaan", "peristiwa", "seseorang", "salah", "satu", "sampai", "serta",
  "antara", "adalah", "menjadi", "berupa", "maupun", "bisa", "dapat", "misalnya",
]);

function stripFormulaHtml(value: string): string {
  return value
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<rp\b[^>]*>[\s\S]*?<\/rp>/gi, "")
    .replace(/<br\s*\/?\s*>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .trim();
}

function normalizeMinnaFormulaLabel(value: string): string {
  return value
    .replace(/\bV\s*ます-stem\b/giu, "KKp")
    .replace(/\bV([1-3])\b/gu, "KK$1")
    .replace(/\bN([1-3])\b/gu, "KB$1")
    .replace(/\bV\b/gu, "KK")
    .replace(/\bN\b/gu, "KB")
    .replace(/\ba-row\b/giu, "baris あ");
}

/**
 * Ubah uraian bebas pada mapping menjadi notasi rumus yang konsisten:
 * variabel/slot ditulis sebagai KB, KK, KKp, atau keterangan dalam [kurung].
 * Partikel dan bentuk tata bahasa Jepang tetap ditulis eksplisit.
 */
function normalizeMinnaFormulaNotation(value: string): string {
  const protectedValues: string[] = [];
  const protect = (text: string) => "\uE000" + (protectedValues.push(text) - 1) + "\uE001";

  const result = value
    // Slot majemuk: lindungi hasilnya agar tidak terkena penggantian istilah berikutnya.
    .replace(/\b(?:orang\/topik|subjek\/topik|topik\/subjek|topik\/orang)\s*\+\s*は/giu, () => protect("[KB1 (topik)] + は"))
    .replace(/\bbenda\/orang\s*\+\s*が/giu, () => protect("[KB (benda/orang)] + が"))
    .replace(/\bobjek\s*\+\s*を/giu, () => protect("[KB (objek)] + を"))
    .replace(/\btempat\s*\+\s*に/giu, () => protect("[KB (tempat)] + に"))
    .replace(/\btitik awal\s*\+\s*から/giu, () => protect("[KB1 (titik awal)] + から"))
    .replace(/\btitik akhir\s*\+\s*まで/giu, () => protect("[KB2 (titik akhir)] + まで"))
    .replace(/\bkendaraan(?:\/alat)?\s*\+\s*で/giu, () => protect("[KB (kendaraan/alat)] + で"))
    .replace(/\bperiode waktu\s*\+\s*に/giu, () => protect("[Waktu] + に"))
    .replace(/\bjumlah\s*\+\s*の\s*\+\s*kata benda/giu, () => protect("[Jumlah] + の + [KB]"))
    .replace(/\bkata benda kegiatan\s*\+\s*に/giu, () => protect("[KB (kegiatan)] + に"))
    // Bentuk kata kerja dan singkatan N/V.
    .replace(/\bpangkal\s+Vます/giu, () => protect("KKp"))
    .replace(/\bV\s*ます-stem\b/giu, () => protect("KKp"))
    .replace(/\bN\s+verbal\b/giu, () => protect("[KB turunan dari KK]"))
    .replace(/\bV([1-3])\s+bentuk\s+(kamus|ます|て|た|ない)/giu, (_match, group, form) => protect("[KK" + group + " bentuk " + form + "]"))
    .replace(/\bV\s+bentuk\s+(kamus|ます|て|た|ない|potensial|volisional|pasif|kausatif|biasa)/giu, (_match, form) => protect("[KK bentuk " + form + "]"))
    .replace(/\bkata kerja bentuk\s+(kamus|ます|て|た|ない|potensial|volisional|pasif|kausatif|biasa)/giu, (_match, form) => protect("[KK bentuk " + form + "]"))
    .replace(/\bV\s*受身/gu, () => protect("[KK bentuk pasif]"))
    .replace(/\bV\s*kausatif\b/giu, () => protect("[KK bentuk kausatif]"))
    .replace(/\bV([1-3])\b/gu, (_match, group) => protect("KK" + group))
    .replace(/\bN([1-3])\b/gu, (_match, group) => protect("KB" + group))
    .replace(/\bV(ます|て|た|ない)/gu, (_match, form) => protect("[KK bentuk " + form + "]"))
    .replace(/\bV\b/gu, () => protect("[KK]"))
    .replace(/\bN\b/gu, () => protect("[KB]"))
    // Placeholder dan istilah fungsi kalimat.
    .replace(/\bkata benda\b/giu, () => protect("[KB]"))
    .replace(/\bkata kerja\b/giu, () => protect("[KK]"))
    .replace(/\bkata tanya\b/giu, () => protect("[KT]"))
    .replace(/\bperiode waktu\b/giu, () => protect("[Waktu]"))
    .replace(/\blama waktu\b/giu, () => protect("[Waktu]"))
    .replace(/\bbenda\/orang\b/giu, () => protect("[KB (benda/orang)]"))
    .replace(/\bobjek\b/giu, () => protect("[KB (objek)]"))
    .replace(/\btempat\b/giu, () => protect("[KB (tempat)]"))
    .replace(/\btitik awal\b/giu, () => protect("[KB1 (titik awal)]"))
    .replace(/\btitik akhir\b/giu, () => protect("[KB2 (titik akhir)]"))
    .replace(/\bpelaku\b/giu, () => protect("[KB (pelaku)]"))
    .replace(/\bpenerima\b/giu, () => protect("[KB (penerima)]"))
    .replace(/\bpemberi\b/giu, () => protect("[KB (pemberi)]"))
    .replace(/\borang\b/giu, () => protect("[KB (orang)]"))
    .replace(/\bsubjek\b/giu, () => protect("[KB (subjek)]"))
    .replace(/\btopik\b/giu, () => protect("[KB1 (topik)]"))
    .replace(/\bangka\b/giu, () => protect("[angka]"))
    .replace(/\bjumlah\b/giu, () => protect("[Jumlah]"))
    .replace(/\bkelompok\b/giu, () => protect("[kelompok]"))
    .replace(/\ba-row\b/giu, () => protect("baris あ"));

  return result.replace(/\uE000(\d+)\uE001/gu, (_match, index) => protectedValues[Number(index)] ?? "");
}

function normalizeMinnaFormulaSegments(segments: GrammarColorSegment[]): GrammarColorSegment[] {
  return segments.map((segment) => ({
    ...segment,
    text: normalizeMinnaFormulaNotation(segment.text),
  }));
}function makeMinnaFormulaRows(
  formula: string,
  targets: MinnaHighlightTarget[],
  fallbackRole: GrammarRole,
): { label: string; segments: GrammarColorSegment[] }[] {
  const lines = formula
    .split(/<br\s*\/?\s*>/gi)
    .map((line) => line.trim())
    .filter(Boolean);
  const rows: { label: string; segments: GrammarColorSegment[] }[] = [];
  let pendingLabel = "";

  for (const line of lines) {
    const labelMatch = line.match(/^\s*<(?:b|strong)\b[^>]*>([\s\S]*?)<\/(?:b|strong)>\s*[:：]?\s*([\s\S]*)$/i);
    if (labelMatch) {
      const label = stripFormulaHtml(labelMatch[1]).replace(/[:：]\s*$/, "").trim();
      const content = labelMatch[2].trim();
      if (label && content) {
        rows.push({ label, segments: highlightHtmlWithTargets(content, targets, fallbackRole) });
        pendingLabel = "";
      } else if (label) {
        // Heading bold-only on its own line; attach it to the next explanation line.
        pendingLabel = label;
      }
      continue;
    }

    rows.push({
      label: pendingLabel,
      segments: highlightHtmlWithTargets(line, targets, fallbackRole),
    });
    pendingLabel = "";
  }

  if (pendingLabel) rows.push({ label: pendingLabel, segments: [] });
  return rows;
}

function getIndonesianMeaningTargets(pattern: string, role: GrammarRole): MinnaHighlightTarget[] {
  const divider = pattern.lastIndexOf("—");
  if (divider < 0) return [];
  const meaning = pattern.slice(divider + 1);
  const words = meaning.match(/[A-Za-zÀ-ÿ]+(?:[ -][A-Za-zÀ-ÿ]+)?/gu) ?? [];
  const unique = [...new Set(words.map((word) => word.trim()).filter(Boolean))];
  const priorityWords = new Set([
    "menerima", "memberi", "memberikan", "memilih", "mengubah", "menyuruh", "mengizinkan",
    "dipaksa", "terpaksa", "terlalu", "mudah", "sulit", "agar", "supaya", "demi", "katanya",
    "sepertinya", "tampaknya", "padahal", "jika", "pantas", "seharusnya", "tidak mungkin",
    "bukan berarti", "baru saja", "sedang", "untuk", "pernah", "belum pernah", "tanpa",
  ]);
  return unique
    .filter((word) => !INDONESIAN_MEANING_STOPWORDS.has(word.toLowerCase()))
    .map((word) => ({ text: word, role, priority: priorityWords.has(word.toLowerCase()) ? 100 : 50 }))
    .sort((a, b) => b.priority - a.priority || b.text.length - a.text.length);
}

const formulaTable = (
  title: string,
  columns: string[],
  rows: string[][],
  note?: string,
) => ({
  title,
  columns,
  rows,
  ...(note ? { note } : {}),
});

const MINNA_TE_FORM_TABLE = {
  ...formulaTable(
    "Cara mengubah kata kerja bentuk ます menjadi bentuk て",
    ["Kelompok", "Aturan perubahan", "Contoh bertahap"],
    [
      [
        "Kelompok I: い・ち・り",
        "Jika pangkal bentuk ます berakhiran い・ち・り, ubah akhiran tersebut menjadi って.",
        "買います → 買い → 買って\n待ちます → 待ち → 待って\n帰ります → 帰り → 帰って",
      ],
      [
        "Kelompok I: み・び・に",
        "Jika pangkal berakhiran み・び・に, ubah akhiran tersebut menjadi んで.",
        "飲みます → 飲み → 飲んで\n遊びます → 遊び → 遊んで\n死にます → 死に → 死んで",
      ],
      [
        "Kelompok I: き",
        "Jika pangkal berakhiran き, ubah menjadi いて.",
        "書きます → 書き → 書いて\n聞きます → 聞き → 聞いて",
      ],
      [
        "Kelompok I: ぎ",
        "Jika pangkal berakhiran ぎ, ubah menjadi いで.",
        "泳ぎます → 泳ぎ → 泳いで\n急ぎます → 急ぎ → 急いで",
      ],
      [
        "Kelompok I: し",
        "Jika pangkal berakhiran し, ubah menjadi して.",
        "話します → 話し → 話して\n貸します → 貸し → 貸して",
      ],
      [
        "Pengecualian Kelompok I: 行きます",
        "行きます merupakan pengecualian: き tidak berubah menjadi いて, tetapi menjadi って.",
        "行きます → 行き → 行って",
      ],
      [
        "Kelompok II: Ichidan",
        "Hilangkan ます untuk mendapatkan pangkal kata kerja, lalu tambahkan て.",
        "食べます → 食べ → 食べて\n見ます → 見 → 見て\n<ruby>起<rt>お</rt></ruby>きます → <ruby>起<rt>お</rt></ruby>き → <ruby>起<rt>お</rt></ruby>きて",
      ],
      [
        "Kelompok III: tidak beraturan",
        "Gunakan perubahan khusus untuk します dan 来ます.",
        "します → し → して\n勉強します → 勉強し → 勉強して\n<ruby>来<rt>き</rt></ruby>ます → <ruby>来<rt>き</rt></ruby> → <ruby>来<rt>き</rt></ruby>て",
      ],
    ],
    "Urutannya selalu: kenali kelompok kata kerja → hilangkan ます untuk mendapatkan pangkal → ubah bagian akhir sesuai aturan kelompoknya. Perhatikan bunyi terakhir pangkal, bukan hanya huruf terakhir bentuk kamus. Kelompok I memiliki lima pola akhiran dan satu pengecualian; Kelompok II cukup menambahkan て pada pangkal; Kelompok III perlu mengingat dua perubahan khusus.",
  ),
  description: "Mulai dari bentuk ます, hilangkan ます untuk menemukan pangkal kata kerja, lalu ubah bagian akhir pangkal sesuai kelompoknya. Setiap contoh ditampilkan dalam tiga tahap: bentuk ます → pangkal → bentuk て.",
  layout: "te-form" as const,
};

const MINNA_NAI_FORM_TABLE = formulaTable(
  "Tabel perubahan kata kerja menjadi bentuk ない",
  ["Kelompok", "Cara mengubah dari bentuk ます", "Contoh"],
  [
    ["Kelompok I", "Hilangkan ます, ubah bunyi akhir pangkal dari baris い ke baris あ, lalu tambahkan ない. Khusus う menjadi わない.", "書きます → 書き → 書かない\n飲みます → 飲み → 飲まない\n買います → 買い → 買わない\n話します → 話し → 話さない"],
    ["Kelompok II", "Hilangkan ます, lalu tambahkan ない.", "食べます → 食べ → 食べない\n見ます → 見 → 見ない\n起きます → 起き → 起きない\n寝ます → 寝 → 寝ない"],
    ["Kelompok III", "Gunakan perubahan khusus.", "します → しない\n来ます（きます）→ 来ない（こない）\n勉強します → 勉強しない\n運転します → 運転しない"],
  ],
  "Kenali kelompok kata kerja terlebih dahulu. Kelompok I mengubah bunyi akhir pangkal ke baris あ; kelompok II menambahkan ない pada pangkal; kelompok III memiliki bentuk khusus. Bentuk ない menjadi dasar bagi beberapa pola lain seperti ないでください dan なければなりません.",
);

const MINNA_DICTIONARY_FORM_TABLE = formulaTable(
  "Cara mengubah kata kerja bentuk ます menjadi bentuk kamus（辞書形）",
  ["Kelompok", "Aturan dari bentuk ます", "Contoh bertahap"],
  [
    ["Kelompok I (Godan)", "Hilangkan ます, lalu ubah bunyi akhir pangkal dari baris い ke baris う.", "書きます → 書き → 書く\n飲みます → 飲み → 飲む\n買います → 買い → 買う\n話します → 話し → 話す\n待ちます → 待ち → 待つ"],
    ["Kelompok II (Ichidan)", "Hilangkan ます dari bentuk sopan, lalu tambahkan る pada pangkal.", "食べます → 食べ → 食べる\n見ます → 見 → 見る\n起きます → 起き → 起きる\n寝ます → 寝 → 寝る"],
    ["Kelompok III (tidak beraturan)", "Gunakan perubahan khusus; jangan pakai aturan kelompok I/II.", "します → する\n来ます（きます）→ 来る（くる）\n勉強します → 勉強する\n運転します → 運転する"],
  ],
  "Bentuk kamus menjadi dasar bagi banyak pola, misalnya Vることができます, Vる前に, dan 普通形. Perhatikan bahwa bentuk kamus bukan bentuk ます yang hanya dihilangkan ます untuk semua kelompok; kelompok I juga harus mengubah bunyi akhirnya.",
);

const MINNA_TA_FORM_TABLE = formulaTable(
  "Tabel perubahan kata kerja menjadi bentuk た",
  ["Kelompok / bunyi akhir pangkal bentuk ます", "Cara mengubah", "Contoh bertahap"],
  [
    ["Kelompok I: い・ち・り", "Jika pangkal bentuk ます berakhiran い・ち・り, ubah akhiran tersebut menjadi った.", "買います → 買い → 買った\n待ちます → 待ち → 待った\n帰ります → 帰り → 帰った"],
    ["Kelompok I: み・び・に", "Jika pangkal berakhiran み・び・に, ubah akhiran tersebut menjadi んだ.", "飲みます → 飲み → 飲んだ\n遊びます → 遊び → 遊んだ\n死にます → 死に → 死んだ"],
    ["Kelompok I: き", "Jika pangkal berakhiran き, ubah menjadi いた.", "書きます → 書き → 書いた\n聞きます → 聞き → 聞いた"],
    ["Pengecualian Kelompok I: 行きます", "行きます merupakan pengecualian: き tidak berubah menjadi いた, tetapi menjadi った.", "行きます → 行き → 行った"],
    ["Kelompok I: ぎ", "Jika pangkal berakhiran ぎ, ubah menjadi いだ.", "泳ぎます → 泳ぎ → 泳いだ\n急ぎます → 急ぎ → 急いだ"],
    ["Kelompok I: し", "Jika pangkal berakhiran し, ubah menjadi した.", "話します → 話し → 話した\n貸します → 貸し → 貸した"],
    ["Kelompok II: Ichidan", "Hilangkan ます untuk mendapatkan pangkal kata kerja, lalu tambahkan た.", "食べます → 食べ → 食べた\n見ます → 見 → 見た\n<ruby>起<rt>お</rt></ruby>きます → <ruby>起<rt>お</rt></ruby>き → <ruby>起<rt>お</rt></ruby>きた"],
    ["Kelompok III: tidak beraturan", "Gunakan perubahan khusus untuk します dan 来ます.", "します → し → した\n勉強します → 勉強し → 勉強した\n<ruby>来<rt>き</rt></ruby>ます → <ruby>来<rt>き</rt></ruby> → <ruby>来<rt>き</rt></ruby>た"],
  ],
  "Urutannya selalu: kenali kelompok kata kerja → hilangkan ます untuk mendapatkan pangkal → ubah bagian akhir sesuai aturan kelompoknya. Perhatikan bunyi terakhir pangkal bentuk ます, bukan bentuk kamus. Kelompok I memiliki lima pola akhiran dan satu pengecualian; Kelompok II cukup menambahkan た pada pangkal; Kelompok III perlu mengingat dua perubahan khusus.",
);

const MINNA_VOLITIONAL_FORM_TABLE = formulaTable(
  "Tabel perubahan kata kerja menjadi bentuk volisional（～よう／～おう）",
  ["Kelompok", "Cara mengubah dari bentuk ます", "Contoh"],
  [
    ["Kelompok I", "Hilangkan ます. Ubah bunyi akhir pangkal dari baris い ke baris お, lalu tambahkan う.", "書きます → 書き → 書こう\n飲みます → 飲み → 飲もう\n買います → 買い → 買おう\n話します → 話し → 話そう\n待ちます → 待ち → 待とう"],
    ["Kelompok II", "Hilangkan ます, lalu tambahkan よう.", "食べます → 食べ → 食べよう\n見ます → 見 → 見よう\n起きます → 起き → 起きよう\n寝ます → 寝 → 寝よう"],
    ["Kelompok III", "Gunakan bentuk khusus.", "します → しよう\n来ます（きます）→ 来よう（こよう）\n勉強します → 勉強しよう\n運転します → 運転しよう"],
  ],
  "Bentuk volisional ～よう／～おう dipakai untuk ajakan akrab (“Ayo ...”) atau keputusan yang dibuat saat berbicara (“Saya akan ...”). Bentuk ini tidak diikuti ます.",
);

const MINNA_BA_FORM_TABLE = formulaTable(
  "Tabel perubahan kata kerja menjadi bentuk syarat ば",
  ["Kelompok", "Cara mengubah dari bentuk ます", "Contoh"],
  [
    ["Kelompok I", "Hilangkan ます. Ubah bunyi akhir pangkal dari baris い ke baris え, lalu tambahkan ば.", "書きます → 書き → 書けば\n飲みます → 飲み → 飲めば\n話します → 話し → 話せば\n待ちます → 待ち → 待てば\n買います → 買い → 買えば"],
    ["Kelompok II", "Hilangkan ます, lalu tambahkan れば.", "食べます → 食べ → 食べれば\n見ます → 見 → 見れば\n起きます → 起き → 起きれば\n寝ます → 寝 → 寝れば"],
    ["Kelompok III", "Gunakan bentuk khusus.", "します → すれば\n来ます（きます）→ 来れば（くれば）\n勉強します → 勉強すれば\n運転します → 運転すれば"],
  ],
  "Bentuk ば dibuat dari pangkal bentuk ます, bukan dengan mengganti ます langsung menjadi ば pada semua kelompok. Setelah klausa syarat, tambahkan klausa yang menyatakan hasilnya.",
);

const MINNA_POTENTIAL_FORM_TABLE = formulaTable(
  "Tabel perubahan kata kerja menjadi bentuk potensial（bisa / dapat）",
  ["Kelompok", "Cara mengubah dari bentuk ます", "Contoh"],
  [
    ["Kelompok I", "Hilangkan ます. Ubah bunyi akhir pangkal dari baris い ke baris え, lalu tambahkan る.", "書きます → 書き → 書ける\n泳ぎます → 泳ぎ → 泳げる\n話します → 話し → 話せる\n待ちます → 待ち → 待てる\n飲みます → 飲み → 飲める\n遊びます → 遊び → 遊べる\n買います → 買い → 買える"],
    ["Kelompok II", "Hilangkan ます, lalu tambahkan られる.", "食べます → 食べ → 食べられる\n見ます → 見 → 見られる\n起きます → 起き → 起きられる\n寝ます → 寝 → 寝られる"],
    ["Kelompok III", "Gunakan bentuk khusus.", "します → できる\n来ます（きます）→ 来られる（こられる）\n勉強します → 勉強できる\n運転します → 運転できる"],
  ],
  "Pada bentuk potensial, kata yang dapat dilakukan biasanya ditandai が. Contoh: 日本語が話せます (bisa berbicara bahasa Jepang).",
);

const MINNA_PASSIVE_FORM_TABLE = formulaTable(
  "Tabel perubahan kata kerja menjadi bentuk pasif（受身形）",
  ["Kelompok", "Cara mengubah dari bentuk ます", "Contoh"],
  [
    ["Kelompok I", "Hilangkan ます. Ubah bunyi akhir pangkal dari baris い ke baris あ, lalu tambahkan れる. Pangkal berakhiran い berubah menjadi わ.", "書きます → 書き → 書かれる\n読みます → 読み → 読まれる\n話します → 話し → 話される\n買います → 買い → 買われる\n待ちます → 待ち → 待たれる"],
    ["Kelompok II", "Hilangkan ます, lalu tambahkan られる.", "食べます → 食べ → 食べられる\n見ます → 見 → 見られる\n起きます → 起き → 起きられる\n寝ます → 寝 → 寝られる"],
    ["Kelompok III", "Gunakan bentuk khusus.", "します → される\n来ます（きます）→ 来られる（こられる）\n勉強します → 勉強される\n運転します → 運転される"],
  ],
  "Bentuk pasif menempatkan pihak yang menerima tindakan sebagai fokus kalimat. Bentuk Vれる／られる juga dapat dipakai sebagai sonkeigo; maknanya ditentukan oleh subjek dan konteks.",
);

const MINNA_CAUSATIVE_FORM_TABLE = formulaTable(
  "Tabel perubahan kata kerja menjadi bentuk kausatif（使役形）",
  ["Kelompok", "Cara mengubah dari bentuk ます", "Contoh"],
  [
    ["Kelompok I", "Hilangkan ます. Ubah bunyi akhir pangkal dari baris い ke baris あ, lalu tambahkan せる. Pangkal berakhiran い berubah menjadi わ.", "書きます → 書き → 書かせる\n読みます → 読み → 読ませる\n話します → 話し → 話させる\n買います → 買い → 買わせる\n待ちます → 待ち → 待たせる"],
    ["Kelompok II", "Hilangkan ます, lalu tambahkan させる.", "食べます → 食べ → 食べさせる\n見ます → 見 → 見させる\n起きます → 起き → 起きさせる\n寝ます → 寝 → 寝させる"],
    ["Kelompok III", "Gunakan bentuk khusus.", "します → させる\n来ます（きます）→ 来させる（こさせる）\n勉強します → 勉強させる\n運転します → 運転させる"],
  ],
  "Bentuk kausatif dapat berarti menyuruh seseorang melakukan sesuatu atau memberi izin kepada seseorang untuk melakukannya. Makna ditentukan oleh konteks.",
);

const MINNA_CAUSATIVE_PASSIVE_FORM_TABLE = formulaTable(
  "Tabel perubahan kata kerja menjadi bentuk kausatif-pasif（使役受身形）",
  ["Kelompok", "Cara mengubah dari bentuk ます", "Contoh"],
  [
    ["Kelompok I", "Hilangkan ます. Ubah bunyi akhir pangkal ke baris あ, lalu tambahkan せられる. Banyak kata kerja juga memakai bentuk singkat dari baris あ + される.", "書きます → 書き → 書かせられる／書かされる\n読みます → 読み → 読ませられる／読まされる\n買います → 買い → 買わせられる／買わされる\n話します → 話し → 話させられる／話される"],
    ["Kelompok II", "Hilangkan ます, lalu tambahkan させられる.", "食べます → 食べ → 食べさせられる\n見ます → 見 → 見させられる\n起きます → 起き → 起きさせられる\n寝ます → 寝 → 寝させられる"],
    ["Kelompok III", "Gunakan bentuk khusus.", "します → させられる\n来ます（きます）→ 来させられる（こさせられる）\n勉強します → 勉強させられる\n運転します → 運転させられる"],
  ],
  "Bentuk ini berarti subjek terpaksa melakukan tindakan karena pihak lain menyuruh atau memaksanya. Pelajari bentuk kausatif biasa terlebih dahulu.",
);

const MINNA_ADJECTIVE_PAST_TABLE = formulaTable(
  "Tabel perubahan kata sifat dan kata benda ke bentuk lampau",
  ["Jenis kata", "Positif lampau", "Negatif lampau", "Contoh"],
  [
    ["[KS-i]", "Hilangkan い + かったです", "Hilangkan い + くなかったです", "高い → 高かったです\n安い → 安かったです\nおもしろい → おもしろかったです\n高い → 高くなかったです\n安い → 安くなかったです"],
    ["[KS-na]", "Tambahkan でした", "Tambahkan じゃありませんでした／ではありませんでした", "静か → 静かでした\n便利 → 便利でした\n元気 → 元気でした\n静か → 静かじゃありませんでした\n便利 → 便利じゃありませんでした"],
    ["Kata benda", "Tambahkan でした", "Tambahkan じゃありませんでした／ではありませんでした", "学生 → 学生でした\n先生 → 先生でした\n休み → 休みでした\n学生 → 学生じゃありませんでした\n休み → 休みじゃありませんでした"],
    ["Pengecualian いい", "Berubah menjadi よかったです", "Berubah menjadi よくなかったです", "いい → よかったです\n天気がよかったです。\nいい → よくなかったです\n試験はよくなかったです。"],
  ],
  "[KS-i] berbeda dari [KS-na] dan kata benda. Untuk [KS-i], perubahan terjadi pada akhiran い; [KS-na] dan kata benda memakai でした／じゃありませんでした.",
);

const MINNA_TAI_FORM_TABLE = formulaTable(
  "Tabel membentuk ～たいです dari kata kerja bentuk ます",
  ["Bentuk", "Aturan", "Contoh"],
  [
    ["Positif nonlampau", "Pangkal bentuk ます + たいです.", "読みます → 読みたいです\n食べます → 食べたいです\n行きます → 行きたいです\n勉強します → 勉強したいです"],
    ["Negatif nonlampau", "Pangkal bentuk ます + たくないです.", "読みます → 読みたくないです\n食べます → 食べたくないです\n行きます → 行きたくないです\n勉強します → 勉強したくないです"],
    ["Positif lampau", "Pangkal bentuk ます + たかったです.", "読みます → 読みたかったです\n食べます → 食べたかったです\n行きます → 行きたかったです\n勉強します → 勉強したかったです"],
    ["Negatif lampau", "Pangkal bentuk ます + たくなかったです.", "読みます → 読みたくなかったです\n食べます → 食べたくなかったです\n行きます → 行きたくなかったです\n勉強します → 勉強したくなかったです"],
  ],
  "Bentuk ～たい berubah seperti [KS-i]. Karena itu bentuk negatif dan lampaunya memakai ～たくない dan ～たかった. Subjek yang menginginkan tindakan biasanya pembicara; untuk keinginan orang lain, bentuk lain lebih wajar.",
);

const MINNA_ADJECTIVE_CONNECTIVE_TABLE = formulaTable(
  "Tabel menghubungkan kata sifat dan kata benda",
  ["Jenis kata", "Langkah perubahan", "Contoh"],
  [
    ["[KS-i]", "Hilangkan い, lalu tambahkan くて.", "高い → 高くて\n安い → 安くて\nおもしろい → おもしろくて\n新しい → 新しくて"],
    ["[KS-na]", "Hilangkan な (jika ditulis), lalu tambahkan で.", "静かな → 静かで\n便利な → 便利で\n元気な → 元気で\nきれいな → きれいで"],
    ["Kata benda", "Tambahkan で setelah kata benda.", "学生 → 学生で\n休み → 休みで\n先生 → 先生で\n病気 → 病気で"],
  ],
  "Bentuk sambung ini menghubungkan deskripsi atau informasi sebelum klausa berikutnya. Kata kerja tidak menggunakan aturan ini; kata kerja memakai bentuk て.",
);

const MINNA_PLAIN_VERB_TABLE = formulaTable(
  "Perubahan kata kerja sopan menjadi bentuk biasa（普通形）",
  ["Kelompok kata kerja", "Cara membentuk", "Contoh perubahan lengkap"],
  [
    [
      "Kelompok I (Godan)",
      "Hilangkan ます. Ubah bunyi akhir pangkal dari baris い ke baris う. Bentuk lampau mengikuti aturan bentuk た di Bab 19.",
      "行きます → 行く\n行きません → 行かない\n行きました → 行った\n行きませんでした → 行かなかった\n\n書きます → 書く\n書きません → 書かない\n書きました → 書いた\n書きませんでした → 書かなかった\n\n飲みます → 飲む\n飲みません → 飲まない\n飲みました → 飲んだ\n飲みませんでした → 飲まなかった\n\n買います → 買う\n買いません → 買わない\n買いました → 買った\n買いませんでした → 買わなかった\n\n話します → 話す\n話しません → 話さない\n話しました → 話した\n話しませんでした → 話さなかった",
    ],
    [
      "Kelompok II (Ichidan)",
      "Hilangkan ます untuk mendapatkan pangkal, lalu tambahkan る untuk bentuk kamus. Bentuk negatif, lampau, dan negatif lampau memakai ない／た／なかった.",
      "食べます → 食べる\n食べません → 食べない\n食べました → 食べた\n食べませんでした → 食べなかった\n\n見ます → 見る\n見ません → 見ない\n見ました → 見た\n見ませんでした → 見なかった\n\n起きます → 起きる\n起きません → 起きない\n起きました → 起きた\n起きませんでした → 起きなかった",
    ],
    [
      "Kelompok III (tidak beraturan)",
      "Gunakan perubahan khusus. Jangan menerapkan aturan kelompok I atau II pada します dan 来ます.",
      "します → する\nしません → しない\nしました → した\nしませんでした → しなかった\n\n来ます（きます）→ 来る（くる）\n来ません（きません）→ 来ない（こない）\n来ました（きました）→ 来た（きた）\n来ませんでした（きませんでした）→ 来なかった（こなかった）\n\n勉強します → 勉強する\n勉強しません → 勉強しない",
    ],
  ],
  "Tentukan dulu kelompok kata kerja, lalu ubah bentuk ます. Empat hasil yang perlu dikuasai ialah bentuk kamus (positif nonlampau), ない (negatif nonlampau), た (positif lampau), dan なかった (negatif lampau). Bentuk biasa tidak otomatis kasar; tingkat kesopanan ditentukan oleh konteks dan lawan bicara.",
);

const MINNA_PLAIN_I_ADJECTIVE_TABLE = formulaTable(
  "Empat bentuk biasa [KS-i]（い形容詞）",
  ["Bentuk kalimat", "Aturan", "Contoh perubahan"],
  [
    ["Positif nonlampau", "Pertahankan bentuk -い. Tidak perlu menambahkan だ.", "高いです → 高い\n新しいです → 新しい\nおもしろいです → おもしろい\n安いです → 安い"],
    ["Negatif nonlampau", "Ganti い terakhir menjadi くない.", "高くないです → 高くない\n新しくないです → 新しくない\nおもしろくないです → おもしろくない\n安くないです → 安くない"],
    ["Positif lampau", "Ganti い terakhir menjadi かった.", "高かったです → 高かった\n新しかったです → 新しかった\nおもしろかったです → おもしろかった\n安かったです → 安かった"],
    ["Negatif lampau", "Ganti い terakhir menjadi くなかった.", "高くなかったです → 高くなかった\n新しくなかったです → 新しくなかった\nおもしろくなかったです → おもしろくなかった\n安くなかったです → 安くなかった"],
    ["Pengecualian: いい", "Gunakan dasar よく-, bukan い-.", "いいです → いい\nよくないです → よくない\nよかったです → よかった\nよくなかったです → よくなかった"],
  ],
  "[KS-i] sudah dapat menjadi predikat dalam bentuk biasa tanpa だ: この本は高い。 Untuk gaya sopan, bentuk -い diikuti です. Ingat pengecualian いい yang berubah memakai dasar よく-.",
);

const MINNA_PLAIN_NA_ADJECTIVE_TABLE = formulaTable(
  "Empat bentuk biasa [KS-na]（な形容詞）",
  ["Bentuk kalimat", "Aturan", "Contoh perubahan"],
  [
    ["Positif nonlampau", "Tambahkan だ setelah bentuk dasar [KS-na].", "静かです → 静かだ\n便利です → 便利だ\n元気です → 元気だ\nきれいです → きれいだ"],
    ["Negatif nonlampau", "Gunakan じゃない. Bentuk lebih formal: ではない.", "静かじゃありません → 静かじゃない\n便利じゃありません → 便利じゃない\n元気じゃありません → 元気じゃない\nきれいじゃありません → きれいじゃない"],
    ["Positif lampau", "Tambahkan だった setelah bentuk dasar.", "静かでした → 静かだった\n便利でした → 便利だった\n元気でした → 元気だった\nきれいでした → きれいだった"],
    ["Negatif lampau", "Gunakan じゃなかった. Bentuk lebih formal: ではなかった.", "静かじゃありませんでした → 静かじゃなかった\n便利じゃありませんでした → 便利じゃなかった\n元気じゃありませんでした → 元気じゃなかった\nきれいじゃありませんでした → きれいじゃなかった"],
  ],
  "Saat menjadi predikat di akhir kalimat biasa, [KS-na] memakai だ／じゃない／だった／じゃなかった. Saat menerangkan kata benda, gunakan な: 静かな町. Jangan mencampur dua fungsi ini.",
);

const MINNA_PLAIN_NOUN_TABLE = formulaTable(
  "Empat bentuk biasa kata benda（名詞）",
  ["Bentuk kalimat", "Aturan", "Contoh perubahan"],
  [
    ["Positif nonlampau", "Tambahkan だ setelah kata benda.", "学生です → 学生だ\n先生です → 先生だ\n休みです → 休みだ\n雨です → 雨だ"],
    ["Negatif nonlampau", "Gunakan じゃない. Bentuk lebih formal: ではない.", "学生じゃありません → 学生じゃない\n先生じゃありません → 先生じゃない\n休みじゃありません → 休みじゃない\n雨じゃありません → 雨じゃない"],
    ["Positif lampau", "Tambahkan だった setelah kata benda.", "学生でした → 学生だった\n先生でした → 先生だった\n休みでした → 休みだった\n雨でした → 雨だった"],
    ["Negatif lampau", "Gunakan じゃなかった. Bentuk lebih formal: ではなかった.", "学生じゃありませんでした → 学生じゃなかった\n先生じゃありませんでした → 先生じゃなかった\n休みじゃありませんでした → 休みじゃなかった\n雨じゃありませんでした → 雨じゃなかった"],
  ],
  "Kata benda dan [KS-na] memiliki bentuk predikat biasa yang mirip. Kata kerja tidak memakai だ, sedangkan [KS-i] juga tidak memakai だ pada positif nonlampau: 行く／高い, bukan 行くだ／高いだ.",
);

const MINNA_ADJECTIVE_SOUGGESTION_TABLE = formulaTable(
  "Tabel membentuk ～そうです dari kata sifat",
  ["Jenis kata", "Langkah perubahan", "Contoh"],
  [
    ["[KS-i]", "Hilangkan い terakhir, lalu tambahkan そうです.", "おいしい → おいしそうです\n高い → 高そうです\n安い → 安そうです\n楽しい → 楽しそうです"],
    ["[KS-na]", "Hilangkan な (jika tertulis), lalu tambahkan そうです.", "元気な → 元気そうです\n便利な → 便利そうです\n静かな → 静かそうです\n簡単な → 簡単そうです"],
    ["Pengecualian いい", "Gunakan bentuk khusus よさそうです.", "いい → よさそうです\nこの本はよさそうです。"],
    ["Pengecualian ない", "Gunakan bentuk khusus なさそうです.", "ない → なさそうです\n時間がなさそうです。"],
  ],
  "Pola ini menyatakan kesan berdasarkan penampilan atau tanda yang terlihat, bukan kabar yang didengar.",
);

const MINNA_VERB_SOU_TABLE = formulaTable(
  "Tabel membentuk ～そうです dari kata kerja",
  ["Langkah", "Cara mengubah", "Contoh"],
  [
    ["1. Ambil bentuk ます", "Pilih kata kerja yang menunjukkan kejadian yang tampak akan terjadi.", "降ります\n曇ります\n落ちます\n壊れます"],
    ["2. Hilangkan ます", "Sisakan pangkal bentuk ます.", "降ります → 降り\n曇ります → 曇り\n落ちます → 落ち\n壊れます → 壊れ"],
    ["3. Tambahkan そうです", "Pangkal + そうです menyatakan tanda-tanda bahwa tindakan/kejadian akan terjadi.", "雨が降りそうです。\n空が曇りそうです。\n荷物が落ちそうです。\n機械が壊れそうです。"],
  ],
  "Jangan samakan dengan bentuk そうです untuk kabar/伝聞; bentuk kabar memakai kalimat bentuk biasa + そうです.",
);


const MINNA_MASU_STEM_TABLE = formulaTable(
  "Tabel membentuk ～ながら dari bentuk ます",
  ["Kelompok", "Cara membentuk", "Contoh lengkap ～ながら"],
  [
    ["Kelompok I", "Hilangkan ます, lalu langsung tambahkan ながら.", "読みます → 読みながら\n書きます → 書きながら\n待ちます → 待ちながら\n帰ります → 帰りながら"],
    ["Kelompok II", "Hilangkan ます, lalu langsung tambahkan ながら.", "食べます → 食べながら\n見ます → 見ながら\n起きます → 起きながら\n寝ます → 寝ながら"],
    ["Kelompok III", "Hilangkan ます dari bentuk khusus, lalu tambahkan ながら.", "します → しながら\n来ます（きます）→ 来ながら（きながら）\n勉強します → 勉強しながら\n運転します → 運転しながら"],
  ],
  "Pangkal ます saja belum dipakai berdiri sendiri dalam pola ini: 読み → 読みながら. Kegiatan utama diletakkan setelah ながら, misalnya 音楽を 聞きながら 勉強します。 Perhatikan bahwa ながら menempel pada pangkal ます, bukan pada bentuk て.",
);

const MINNA_OVERDO_TABLE = formulaTable(
  "Tabel membentuk ～すぎます (terlalu ...)",
  ["Jenis kata", "Langkah perubahan", "Contoh"],
  [
    ["Kata kerja", "Ambil pangkal bentuk ます, lalu tambahkan すぎます.", "食べます → 食べ → 食べすぎます\n飲みます → 飲み → 飲みすぎます\n働きます → 働き → 働きすぎます\n買います → 買い → 買いすぎます"],
    ["[KS-i]", "Hilangkan い terakhir, lalu tambahkan すぎます.", "高い → 高すぎます\n安い → 安すぎます\n大きい → 大きすぎます\nおいしい → おいしすぎます"],
    ["[KS-na]", "Hilangkan な (jika tertulis), lalu tambahkan すぎます.", "静かな → 静かすぎます\n便利な → 便利すぎます\n元気な → 元気すぎます\n簡単な → 簡単すぎます"],
    ["Pengecualian いい", "Gunakan bentuk よすぎます.", "いい → よすぎます\nこの店はサービスがよすぎます。"],
  ],
  "Pola ini menyatakan bahwa tindakan atau sifat melewati batas yang wajar: terlalu banyak, terlalu tinggi, terlalu mahal, dan sebagainya.",
);

const MINNA_EASY_DIFFICULT_TABLE = formulaTable(
  "Tabel membentuk ～やすい dan ～にくい",
  ["Bentuk", "Cara mengubah", "Contoh"],
  [
    ["Mudah dilakukan", "Ambil pangkal bentuk ます, lalu tambahkan やすい.", "読みます → 読み → 読みやすい\n書きます → 書き → 書きやすい\n使います → 使い → 使いやすい\n覚えます → 覚え → 覚えやすい"],
    ["Sulit dilakukan", "Ambil pangkal bentuk ます, lalu tambahkan にくい.", "読みます → 読み → 読みにくい\n書きます → 書き → 書きにくい\n使います → 使い → 使いにくい\n覚えます → 覚え → 覚えにくい"],
  ],
  "Hasil gabungan menjadi kata sifat [KS-i]. Contohnya: 読みやすい → 読みやすくない／読みやすかった. Bentuk ～やすい dan ～にくい menempel pada pangkal ます, bukan pada bentuk ます lengkap.",
);

const MINNA_HONORIFIC_REQUEST_TABLE = formulaTable(
  "Tabel membentuk permintaan hormat お／ご～ください",
  ["Jenis kata", "Langkah membentuk", "Contoh"],
  [
    ["Kata kerja Jepang", "Ambil pangkal bentuk ます, tambahkan お di depan, lalu ください.", "待ちます → 待ち → お待ちください\n読みます → 読み → お読みください\n書きます → 書き → お書きください\n座ります → 座り → お座りください"],
    ["Kata benda verbal", "Gunakan ご + kata benda verbal + ください untuk ungkapan yang lazim.", "確認します → ご確認ください\n記入します → ご記入ください\n説明します → ご説明ください"],
    ["Bentuk khusus", "Gunakan ungkapan hormat yang sudah tetap.", "見る → ご覧ください\n来ます → お越しください\n座ります → お掛けください"],
  ],
  "Pola ini digunakan untuk meminta atau mempersilakan lawan bicara melakukan sesuatu. Jangan digunakan untuk tindakan diri sendiri.",
);

const MINNA_CAUSATIVE_REQUEST_TABLE = formulaTable(
  "Cara menyusun permintaan izin dengan bentuk kausatif",
  ["Kelompok", "Cara membentuk dari bentuk ます", "Contoh sampai bentuk て"],
  [
    ["Kelompok I", "Hilangkan ます. Ubah bunyi akhir pangkal ke baris あ + せる, lalu buat bentuk て.", "休みます → 休み → 休ませる → 休ませて\n読みます → 読み → 読ませる → 読ませて\n待ちます → 待ち → 待たせる → 待たせて"],
    ["Kelompok II", "Hilangkan ます + させる, lalu buat bentuk て.", "食べます → 食べ → 食べさせる → 食べさせて\n見ます → 見 → 見させる → 見させて"],
    ["Kelompok III", "Gunakan bentuk khusus, lalu buat bentuk て.", "します → させる → させて\n来ます → 来させる → 来させて"],
    ["Pilih ungkapan permintaan", "Tambahkan salah satu penutup setelah bentuk て.", "休ませていただけませんか。\n休ませてください。\n読ませていただけませんか。"],
  ],
  "Urutannya harus dua tahap: bentuk kausatif dahulu, baru bentuk て. Setelah itu tambahkan いただけませんか (lebih halus) atau ください (lebih langsung).",
);

const MINNA_ADJECTIVE_CHANGE_TABLE = formulaTable(
  "Tabel membentuk ～く／～にします untuk mengubah keadaan",
  ["Jenis kata", "Langkah perubahan", "Contoh"],
  [
    ["[KS-i]", "Hilangkan い, lalu tambahkan くします.", "小さい → 小さくします\n大きい → 大きくします\n明るい → 明るくします\n音を小さくします。"],
    ["[KS-na]", "Hilangkan な, lalu tambahkan にします.", "静かな → 静かにします\nきれいな → きれいにします\n便利な → 便利にします\n部屋をきれいにします。"],
  ],
  "Pola ini menyatakan bahwa seseorang sengaja membuat atau mengubah sesuatu menjadi keadaan tertentu. Benda yang diubah biasanya ditandai を: 音を小さくします.",
);

const MINNA_HONORIFIC_FORM_TABLE = formulaTable(
  "Tabel membentuk bahasa hormat お／ご～になります",
  ["Jenis kata kerja", "Langkah membentuk", "Contoh"],
  [
    ["Kata kerja Jepang", "Ambil pangkal bentuk ます, tambahkan お di depan, lalu になります.", "読みます → 読み → お読みになります\n帰ります → 帰り → お帰りになります\n書きます → 書き → お書きになります\n待ちます → 待ち → お待ちになります"],
    ["Kata kerja berbasis kata benda + します", "Gunakan ご + kata benda verbal + になります jika ungkapannya lazim.", "利用します → ご利用になります\n確認します → ご確認になります\n説明します → ご説明になります"],
    ["Kata kerja khusus", "Gunakan bentuk hormat khusus; jangan dipaksakan ke pola produktif.", "行く／来る／いる → いらっしゃいます\n食べる／飲む → 召し上がります\n言う → おっしゃいます\n見る → ご覧になります"],
  ],
  "Tidak semua kata kerja cocok dengan pola お／ご～になります. Kata kerja khusus seperti いらっしゃいます dan 召し上がります harus dipelajari sebagai bentuk tersendiri.",
);

const MINNA_HUMBLE_FORM_TABLE = formulaTable(
  "Tabel membentuk bahasa rendah hati お／ご～します",
  ["Jenis kata", "Langkah membentuk", "Contoh"],
  [
    ["Kata kerja Jepang", "Ambil pangkal bentuk ます, tambahkan お di depan, lalu します.", "持ちます → 持ち → お持ちします\n調べます → 調べ → お調べします\n送ります → 送り → お送りします\n届けます → 届け → お届けします"],
    ["Kata benda verbal", "Gunakan ご + kata benda verbal + します jika ungkapannya lazim.", "案内します → ご案内します\n連絡します → ご連絡します\n説明します → ご説明します\n紹介します → ご紹介します"],
    ["Bentuk lebih formal", "Ganti します dengan いたします pada ungkapan yang sesuai.", "お送りします → お送りいたします\nご説明します → ご説明いたします\nご案内します → ご案内いたします"],
  ],
  "Gunakan pola ini untuk tindakan pembicara atau kelompok pembicara sendiri saat berhubungan dengan pihak yang dihormati. Untuk kata kerja tertentu, bentuk rendah hati khusus lebih alami.",
);

const MINNA_SPECIAL_HONORIFIC_TABLE = formulaTable(
  "Daftar kata kerja sonkeigo khusus",
  ["Bentuk biasa", "Bentuk hormat", "Arti"],
  [
    ["行く／来る／いる", "いらっしゃいます", "pergi／datang／berada"],
    ["食べる／飲む", "召し上がります", "makan／minum"],
    ["言う", "おっしゃいます", "berkata"],
    ["見る", "ご覧になります", "melihat"],
    ["する", "なさいます", "melakukan"],
    ["知っている", "ご存じです", "mengetahui"],
    ["寝る", "お休みになります", "tidur"],
  ],
  "Bentuk ini menggantikan kata kerja biasa, bukan dibuat dengan menambahkan akhiran. Gunakan untuk tindakan orang yang dihormati.",
);

const MINNA_SPECIAL_HUMBLE_TABLE = formulaTable(
  "Daftar kata kerja kenjougo khusus",
  ["Bentuk biasa", "Bentuk rendah hati", "Arti"],
  [
    ["行く／来る", "参ります", "pergi／datang"],
    ["いる", "おります", "berada"],
    ["言う", "申します／申し上げます", "berkata／menyampaikan"],
    ["見る", "拝見します", "melihat"],
    ["聞く／尋ねる／訪問する", "伺います", "mendengar／bertanya／berkunjung"],
    ["会う", "お目にかかります", "bertemu"],
    ["する", "いたします", "melakukan"],
    ["食べる／飲む／もらう", "いただきます", "makan／minum／menerima"],
    ["知っている", "存じています／存じております", "mengetahui"],
  ],
  "Bentuk ini digunakan untuk tindakan pembicara atau kelompoknya sendiri. Beberapa kata kerja memiliki lebih dari satu makna; pilih arti berdasarkan konteks kalimat.",
);

const MINNA_ADDITIONAL_VISUALS: Record<string, MinnaAutoVisualConfig> = {
  "11:0": {
    exampleRole: "quantity",
    formulaRows: [
      formulaRow("Benda umum", [s("angka + 〜つ", "quantity")]),
      formulaRow("Orang", [s("angka + 〜人", "quantity")]),
      formulaRow("Benda tipis atau datar", [s("angka + 〜枚", "quantity")]),
      formulaRow("Kendaraan atau mesin", [s("angka + 〜台", "quantity")]),
      formulaRow("Penghitung tambahan", [s("〜本 ／ 〜冊 ／ 〜匹", "quantity")]),
    ],
  },
  "11:1": {
    exampleRole: "quantity",
    formulaRows: [
      formulaRow("Keberadaan", [s("tempat + に", "location"), s("benda/orang + が", "subject"), s("jumlah", "quantity"), s("あります／います", "action")]),
      formulaRow("Tindakan", [s("objek + を", "object"), s("jumlah", "quantity"), s("kata kerja", "action")]),
      formulaRow("Jumlah yang menerangkan benda", [s("jumlah + の + kata benda", "quantity")]),
    ],
  },
  "11:2": {
    exampleRole: "quantity",
    formulaRows: [
      formulaRow("Frekuensi", [s("periode waktu", "time"), s("に", "relation"), s("angka + 回", "quantity"), s("kata kerja", "action")]),
      formulaRow("Pertanyaan", [s("periode waktu + に + 何回", "question"), s("kata kerja", "action")]),
    ],
  },
  "11:3": {
    exampleRole: "time",
    formulaSegments: [s("topik (opsional)", "topic"), s("tempat (opsional)", "location"), s("lama waktu", "time"), s("kata kerja", "action")],
  },
  "11:4": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Rute dan waktu tempuh", [s("titik awal + から", "location"), s("titik akhir + まで", "destination"), s("kendaraan + で", "method"), s("lama waktu", "time"), s("かかります", "action")]),
      formulaRow("Menanyakan waktu tempuh", [s("どのくらい／どれくらい", "question"), s("かかりますか", "action")]),
    ],
  },
  "11:5": {
    exampleRole: "quantity",
    formulaSegments: [s("angka atau durasi", "quantity"), s("ぐらい", "relation"), s("kata kerja/keterangan", "action")],
  },
  "11:6": {
    exampleRole: "quantity",
    formulaSegments: [s("kata benda atau jumlah", "object"), s("だけ", "relation"), s("kata kerja", "action")],
  },
  "12:0": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Contoh pembentukan: 高い", [s("高い", "modifier"), s(" → "), s("高かったです。", "predicate")]),
      formulaRow("Contoh pembentukan: 安い", [s("安い", "modifier"), s(" → "), s("安くなかったです。", "predicate")]),
      formulaRow("Contoh pembentukan: 静か", [s("静か", "modifier"), s(" → "), s("静かでした。", "predicate")]),
      formulaRow("Contoh pembentukan: 学生", [s("学生", "subject"), s(" → "), s("学生でした。", "predicate")]),
      formulaRow("[KS-i] positif lampau", [s("[KS-i]", "modifier"), s("い → かったです", "predicate")]),
      formulaRow("[KS-i] negatif lampau", [s("[KS-i]", "modifier"), s("い → くなかったです", "predicate")]),
      formulaRow("[KS-na] positif lampau", [s("[KS-na]", "modifier"), s(" + でした", "predicate")]),
      formulaRow("Kata benda positif lampau", [s("KB", "subject"), s(" + でした", "predicate")]),
      formulaRow("[KS-na] negatif lampau", [s("[KS-na]", "modifier"), s(" + じゃありませんでした", "predicate")]),
      formulaRow("Kata benda negatif lampau", [s("KB", "subject"), s(" + じゃありませんでした", "predicate")]),
    ],
    formulaTables: [MINNA_ADJECTIVE_PAST_TABLE],
  },
  "12:1": {
    exampleRole: "relation",
    formulaSegments: [s("KB1", "topic"), s(" は ", "topic"), s("KB2", "subject"), s(" より ", "relation"), s("KS", "modifier"), s(" です。", "polite")],
  },
  "12:2": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("[KS-i]", [s("KB1 は KB2 ほど", "relation"), s("KS-くないです", "predicate")]),
      formulaRow("[KS-na]", [s("KB1 は KB2 ほど", "relation"), s("[KS-na] + じゃありません", "predicate")]),
    ],
  },
  "12:3": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Pertanyaan", [s("KB1 と KB2 と", "subject"), s("どちらが", "question"), s("KS ですか", "predicate")]),
      formulaRow("Jawaban pilihan", [s("KB1 のほうが", "relation"), s("KS です", "predicate")]),
      formulaRow("Jawaban keduanya", [s("どちらも", "relation"), s("KS です", "predicate")]),
    ],
  },
  "12:4": {
    exampleRole: "relation",
    formulaSegments: [s("kelompok + で", "location"), s("hal yang paling + が", "subject"), s("いちばん", "relation"), s("KS + です", "predicate")],
  },
  "12:5": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Masih", [s("まだ", "relation"), s("kalimat positif", "predicate")]),
      formulaRow("Belum", [s("まだ", "relation"), s("kalimat negatif", "predicate")]),
    ],
  },
  "13:0": {
    exampleRole: "object",
    formulaSegments: [s("orang/topik + は", "topic"), s("benda yang diinginkan + が", "object"), s("ほしいです", "predicate")],
  },
  "13:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 行く", [s("行きます", "action"), s(" → "), s("行き", "action"), s(" → "), s("行きたいです。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べる", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べたいです。", "predicate")]),
      formulaRow("Contoh pembentukan: 来る", [s("来ます", "action"), s(" → "), s("来", "action"), s(" → "), s("来たいです。", "predicate")]),
      formulaRow("Bentuk positif", [s("pangkal Vます", "action"), s("たいです", "predicate")]),
      formulaRow("Bentuk negatif", [s("pangkal Vます", "action"), s("たくないです", "predicate")]),
      formulaRow("Bentuk lampau", [s("pangkal Vます", "action"), s("たかったです／たくなかったです", "predicate")]),
    ],
    formulaTables: [MINNA_TAI_FORM_TABLE],
  },
  "13:2": {
    exampleRole: "destination",
    formulaRows: [
      formulaRow("Tujuan berupa tindakan", [s("tempat + へ／に", "destination"), s("objek (opsional)", "object"), s("pangkal Vます + に", "action"), s("行きます／来ます／帰ります", "action")]),
      formulaRow("Tujuan berupa kata benda", [s("tempat + へ／に", "destination"), s("kata benda kegiatan + に", "action"), s("行きます／来ます／帰ります", "action")]),
    ],
  },
  "13:3": {
    exampleRole: "question",
    formulaSegments: [s("kata tanya", "question"), s(" + か", "relation"), s(" = sesuatu／suatu tempat／seseorang", "subject")],
  },
  "14:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 行く", [s("行く", "action"), s(" → "), s("行って。", "predicate")]),
      formulaRow("Contoh pembentukan: 飲む", [s("飲む", "action"), s(" → "), s("飲んで。", "predicate")]),
      formulaRow("Contoh pembentukan: 書く", [s("書く", "action"), s(" → "), s("書いて。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べる", [s("食べる", "action"), s(" → "), s("食べて。", "predicate")]),
      formulaRow("Contoh pembentukan: 来る", [s("来る", "action"), s(" → "), s("来て。", "predicate")]),
    ],
    formulaTables: [MINNA_TE_FORM_TABLE],
  },
  "14:1": {
    exampleRole: "action",
    formulaSegments: [s("Vて", "action"), s(" + ください", "polite")],
  },
  "14:2": {
    exampleRole: "action",
    formulaSegments: [s("pangkal Vます", "action"), s(" + ましょうか", "question")],
  },
  "14:3": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Positif", [s("Vて", "action"), s(" + います", "action")]),
      formulaRow("Pertanyaan", [s("Vて", "action"), s(" + います", "action"), s("か", "question")]),
      formulaRow("Negatif", [s("Vて", "action"), s(" + いません", "action")]),
    ],
  },
  "14:4": {
    exampleRole: "modifier",
    formulaSegments: [s("pangkal Vます", "action"), s(" + 方（かた）", "modifier"), s(" = cara melakukan", "relation")],
  },
  "14:5": {
    exampleRole: "polite",
    formulaSegments: [s("Vて", "action"), s(" + くださいませんか", "polite")],
  },
  "15:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Meminta izin", [s("Vて", "action"), s(" + もいいですか", "question")]),
      formulaRow("Memberi izin", [s("Vて", "action"), s(" + もいいです", "predicate")]),
      formulaRow("Menolak dengan halus", [s("すみません、ちょっと……", "polite")]),
    ],
  },
  "15:1": {
    exampleRole: "action",
    formulaSegments: [s("Vて", "action"), s(" + は", "relation"), s(" いけません", "predicate")],
  },
  "15:2": {
    exampleRole: "action",
    formulaSegments: [s("topik/subjek + は", "topic"), s("keterangan", "location"), s("Vて + います", "action")],
  },
  "15:3": {
    exampleRole: "action",
    formulaSegments: [s("orang/topik + は", "topic"), s("tempat + で", "location"), s("Vて + います", "action")],
  },
  "15:4": {
    exampleRole: "subject",
    formulaRows: [
      formulaRow("Tahu/mengenal", [s("N + を", "object"), s("知っています", "subject")]),
      formulaRow("Tidak tahu", [s("N + を", "object"), s("知りません", "subject")]),
    ],
  },

  "16:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Tindakan pertama", [s("V1 bentuk て", "action")]),
      formulaRow("Tindakan berikutnya", [s("V2 bentuk て", "action")]),
      formulaRow("Tindakan terakhir", [s("V3 sesuai waktu/jenis kalimat", "action")]),
    ],
  },
  "16:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Tindakan yang harus selesai dahulu", [s("V1 bentuk て", "action"), s("から", "relation")]),
      formulaRow("Tindakan berikutnya", [s("V2 sesuai waktu/jenis kalimat", "action")]),
    ],
  },
  "16:2": {
    exampleRole: "modifier",
    formulaRows: [
      formulaRow("[KS-i]", [s("[KS-i] (hilangkan い)", "modifier"), s(" + くて", "relation")]),
      formulaRow("[KS-na]", [s("[KS-na] (hilangkan な)", "modifier"), s(" + で", "relation")]),
      formulaRow("Kata benda", [s("KB", "subject"), s(" + で", "relation")]),
    ],
    formulaTables: [MINNA_ADJECTIVE_CONNECTIVE_TABLE],
  },
  "16:3": {
    exampleRole: "modifier",
    formulaRows: [
      formulaRow("Topik yang dibicarakan", [s("N1 + は", "topic")]),
      formulaRow("Bagian atau ciri yang dijelaskan", [s("N2 + が", "subject")]),
      formulaRow("Sifat bagian tersebut", [s("KS + です", "modifier")]),
    ],
  },
  "16:4": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Kejadian atau pemicu", [s("V bentuk て", "reason")]),
      formulaRow("Reaksi atau keadaan yang muncul", [s("perasaan/reaksi/keadaan", "predicate")]),
    ],
  },
  "17:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Larangan dalam bentuk permintaan sopan", [s("V bentuk ない", "action"), s(" + でください", "polite")]),
      formulaRow("Contoh pembentukan: 行きます", [
        s("行きます", "action"), s(" → "), s("行かない", "action"), s(" → "), s("行かないでください。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 食べます", [
        s("食べます", "action"), s(" → "), s("食べない", "action"), s(" → "), s("食べないでください。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 来ます", [
        s("来ます", "action"), s(" → "), s("来ない", "action"), s(" → "), s("来ないでください。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 寝ます", [
        s("寝ます", "action"), s(" → "), s("寝ない", "action"), s(" → "), s("寝ないでください。", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_NAI_FORM_TABLE],
  },
  "17:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Menyatakan kewajiban", [s("V bentuk ない", "action"), s(" → hilangkan い + ければなりません", "predicate")]),
      formulaRow("Contoh pembentukan: 行きます", [
        s("行きます", "action"), s(" → "), s("行かない", "action"), s(" → "), s("行かなければなりません。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 飲みます", [
        s("飲みます", "action"), s(" → "), s("飲まない", "action"), s(" → "), s("飲まなければなりません。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 食べます", [
        s("食べます", "action"), s(" → "), s("食べない", "action"), s(" → "), s("食べなければなりません。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 来ます", [
        s("来ます", "action"), s(" → "), s("来ない", "action"), s(" → "), s("来なければなりません。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 寝ます", [
        s("寝ます", "action"), s(" → "), s("寝ない", "action"), s(" → "), s("寝なければなりません。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: します", [
        s("します", "action"), s(" → "), s("しない", "action"), s(" → "), s("しなければなりません。", "predicate"),
      ]),
      formulaRow("Bentuk alternatif", [s("Vなければいけません", "predicate")]),
    ],
  },
  "17:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Menyatakan tidak wajib", [s("V bentuk ない", "action"), s(" → hilangkan い + くてもいいです", "predicate")]),
      formulaRow("Contoh pembentukan: 行きます", [
        s("行きます", "action"), s(" → "), s("行かない", "action"), s(" → "), s("行かなくてもいいです。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 食べます", [
        s("食べます", "action"), s(" → "), s("食べない", "action"), s(" → "), s("食べなくてもいいです。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 来ます", [
        s("来ます", "action"), s(" → "), s("来ない", "action"), s(" → "), s("来なくてもいいです。", "predicate"),
      ]),
      formulaRow("Contoh pembentukan: 寝ます", [
        s("寝ます", "action"), s(" → "), s("寝ない", "action"), s(" → "), s("寝なくてもいいです。", "predicate"),
      ]),
    ],
  },
  "17:3": {
    exampleRole: "topic",
    formulaRows: [
      formulaRow("Topik yang dibatasi atau dibandingkan", [s("N + は", "topic")]),
      formulaRow("Keterangan atau predikat", [s("kalimat tentang N", "predicate")]),
    ],
  },
  "17:4": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Batas waktu", [s("waktu + までに", "time")]),
      formulaRow("Tindakan yang harus selesai sebelum batas", [s("kata kerja", "action")]),
    ],
  },
  "17:5": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Tindakan yang tidak dilakukan", [s("V bentuk ない", "action"), s(" + で", "relation")]),
      formulaRow("Tindakan utama", [s("kata kerja utama", "action")]),
    ],
  },
  "18:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 行く", [s("行きます", "action"), s(" → "), s("行く。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べる", [s("食べます", "action"), s(" → "), s("食べる。", "predicate")]),
      formulaRow("Contoh pembentukan: する", [s("します", "action"), s(" → "), s("する。", "predicate")]),
      formulaRow("Contoh pembentukan: 来る", [s("来ます", "action"), s(" → "), s("来る。", "predicate")]),
      formulaRow("Kemampuan berupa kata benda", [
        s("KB1 は", "topic"),
        s(" + "),
        s("KB2 が", "object"),
        s(" + "),
        s("できます。", "action"),
      ]),
      formulaRow("Kemampuan berupa tindakan", [
        s("KB1 は", "topic"),
        s(" + "),
        s("KB2 を", "object"),
        s(" + "),
        s("KK bentuk kamus", "action"),
        s(" + "),
        s("ことができます。", "action"),
      ]),
    ],
    formulaTables: [MINNA_DICTIONARY_FORM_TABLE],
  },
  "18:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Pola kalimat positif", [
        s("KB1 で", "location"),
        s(" + "),
        s("（KB2 を）", "object"),
        s(" + "),
        s("KK bentuk kamus", "action"),
        s(" + "),
        s("ことができます。", "action"),
      ]),
      formulaRow("Pola kalimat negatif", [
        s("KB1 で", "location"),
        s(" + "),
        s("（KB2 を）", "object"),
        s(" + "),
        s("KK bentuk kamus", "action"),
        s(" + "),
        s("ことができません。", "predicate"),
      ]),
    ],
  },
  "18:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Hobi berupa kata benda", [
        s("（KB1 の）趣味は", "topic"),
        s(" + "),
        s("KB2", "object"),
        s(" + "),
        s("です。", "polite"),
      ]),
      formulaRow("Hobi berupa kegiatan", [
        s("（KB1 の）趣味は", "topic"),
        s(" + "),
        s("（KB2 を）", "object"),
        s(" + "),
        s("KK bentuk kamus", "action"),
        s(" + "),
        s("ことです。", "polite"),
      ]),
    ],
  },
  "18:3": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Sebelum melakukan tindakan", [
        s("KK bentuk kamus + 前に、", "time"),
        s(" + "),
        s("（KB1 は）", "topic"),
        s(" + "),
        s("（KB2 を）", "object"),
        s(" + "),
        s("KKます。", "action"),
      ]),
      formulaRow("Sebelum kata benda/peristiwa", [
        s("KB + の + 前に、", "time"),
        s(" + "),
        s("tindakan utama。", "action"),
      ]),
      formulaRow("Durasi yang lalu", [
        s("durasi + 前に、", "time"),
        s(" + "),
        s("tindakan lampau。", "action"),
      ]),
    ],
  },
  "19:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 買います", [s("買います", "action"), s(" → "), s("買い", "action"), s(" → "), s("買った。", "predicate")]),
      formulaRow("Contoh pembentukan: 飲みます", [s("飲みます", "action"), s(" → "), s("飲み", "action"), s(" → "), s("飲んだ。", "predicate")]),
      formulaRow("Contoh pembentukan: 書きます", [s("書きます", "action"), s(" → "), s("書き", "action"), s(" → "), s("書いた。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べます", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べた。", "predicate")]),
      formulaRow("Contoh pembentukan: 来ます", [s("来ます", "action"), s(" → "), s("来", "action"), s(" → "), s("来た。", "predicate")]),
      formulaRow("Kelompok I", [s("pangkal い・ち・り → った", "action"), s("／ み・び・に → んだ", "action")]),
      formulaRow("Kelompok I", [s("pangkal き → いた (行きます → 行った)", "action"), s("／ ぎ → いだ ／ し → した", "action")]),
      formulaRow("Kelompok II", [s("pangkal ます + た", "action")]),
      formulaRow("Kelompok III", [s("します → した ／ 来ます → 来た", "action")]),
    ],
    formulaTables: [MINNA_TA_FORM_TABLE],
  },
  "19:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Pernah melakukan", [s("V bentuk た", "action"), s(" + ことが あります", "predicate")]),
      formulaRow("Belum pernah melakukan", [s("V bentuk た", "action"), s(" + ことが ありません", "predicate")]),
      formulaRow("Tidak pernah sama sekali", [s("一度も + Vたことがありません", "predicate")]),
    ],
  },
  "19:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Kegiatan pertama sebagai contoh", [s("V1 bentuk た", "action"), s(" + り", "relation")]),
      formulaRow("Kegiatan kedua sebagai contoh", [s("V2 bentuk た", "action"), s(" + り", "relation")]),
      formulaRow("Penutup dan waktu", [s("します／しました", "predicate")]),
    ],
  },
  "19:3": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("[KS-i]", [s("[KS-i] (hilangkan い)", "modifier"), s(" + くなります", "predicate")]),
      formulaRow("[KS-na]", [s("[KS-na]", "modifier"), s(" + になります", "predicate")]),
      formulaRow("Kata benda", [s("KB", "subject"), s(" + になります", "predicate")]),
    ],
  },
  "20:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("KK · Positif nonlampau (bentuk kamus)", [
        s("KB1 は", "topic"), s(" + "), s("行きます", "action"), s(" → "), s("行く。", "predicate"),
      ]),
      formulaRow("KK · Negatif nonlampau (bentuk ない)", [
        s("KB1 は", "topic"), s(" + "), s("行きません", "action"), s(" → "), s("行かない。", "predicate"),
      ]),
      formulaRow("KK · Positif lampau (bentuk た)", [
        s("KB1 は", "topic"), s(" + "), s("行きました", "action"), s(" → "), s("行った。", "predicate"),
      ]),
      formulaRow("KK · Negatif lampau (bentuk なかった)", [
        s("KB1 は", "topic"), s(" + "), s("行きませんでした", "action"), s(" → "), s("行かなかった。", "predicate"),
      ]),
      formulaRow("Contoh lain: 食べる", [
        s("KB1 は", "topic"), s(" + "), s("食べます", "action"), s(" → "), s("食べる／食べない／食べた／食べなかった。", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_PLAIN_VERB_TABLE],
  },
  "20:1": {
    exampleRole: "modifier",
    formulaRows: [
      formulaRow("[KS-i] · Positif nonlampau (tetap 〜い)", [
        s("KB1 は", "topic"), s(" + "), s("高い", "modifier"), s(" → "), s("高い。", "predicate"),
      ]),
      formulaRow("[KS-i] · Negatif nonlampau (い → くない)", [
        s("KB1 は", "topic"), s(" + "), s("高い", "modifier"), s(" → "), s("高くない。", "predicate"),
      ]),
      formulaRow("[KS-i] · Positif lampau (い → かった)", [
        s("KB1 は", "topic"), s(" + "), s("高い", "modifier"), s(" → "), s("高かった。", "predicate"),
      ]),
      formulaRow("[KS-i] · Negatif lampau (い → くなかった)", [
        s("KB1 は", "topic"), s(" + "), s("高い", "modifier"), s(" → "), s("高くなかった。", "predicate"),
      ]),
      formulaRow("Pengecualian: いい (dasar よく-)", [
        s("KB1 は", "topic"), s(" + "), s("いい", "modifier"), s(" → "), s("よくない／よかった／よくなかった。", "predicate"),
      ]),
      formulaRow("Contoh lain: 安い", [
        s("KB1 は", "topic"), s(" + "), s("安い", "modifier"), s(" → "), s("安い／安くない／安かった／安くなかった。", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_PLAIN_I_ADJECTIVE_TABLE],
  },
  "20:2": {
    exampleRole: "modifier",
    formulaRows: [
      formulaRow("[KS-na] · Positif nonlampau (+ だ)", [
        s("KB1 は", "topic"), s(" + "), s("静か", "modifier"), s(" → "), s("静かだ。", "predicate"),
      ]),
      formulaRow("[KS-na] · Negatif nonlampau (+ じゃない)", [
        s("KB1 は", "topic"), s(" + "), s("静か", "modifier"), s(" → "), s("静かじゃない。", "predicate"),
      ]),
      formulaRow("[KS-na] · Positif lampau (+ だった)", [
        s("KB1 は", "topic"), s(" + "), s("静か", "modifier"), s(" → "), s("静かだった。", "predicate"),
      ]),
      formulaRow("[KS-na] · Negatif lampau (+ じゃなかった)", [
        s("KB1 は", "topic"), s(" + "), s("静か", "modifier"), s(" → "), s("静かじゃなかった。", "predicate"),
      ]),
      formulaRow("Contoh lain: 便利", [
        s("KB1 は", "topic"), s(" + "), s("便利", "modifier"), s(" → "), s("便利だ／便利じゃない／便利だった／便利じゃなかった。", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_PLAIN_NA_ADJECTIVE_TABLE],
  },
  "20:3": {
    exampleRole: "subject",
    formulaRows: [
      formulaRow("KB · Positif nonlampau (+ だ)", [
        s("KB1 は", "topic"), s(" + "), s("学生", "subject"), s(" → "), s("学生だ。", "predicate"),
      ]),
      formulaRow("KB · Negatif nonlampau (+ じゃない)", [
        s("KB1 は", "topic"), s(" + "), s("学生", "subject"), s(" → "), s("学生じゃない。", "predicate"),
      ]),
      formulaRow("KB · Positif lampau (+ だった)", [
        s("KB1 は", "topic"), s(" + "), s("学生", "subject"), s(" → "), s("学生だった。", "predicate"),
      ]),
      formulaRow("KB · Negatif lampau (+ じゃなかった)", [
        s("KB1 は", "topic"), s(" + "), s("学生", "subject"), s(" → "), s("学生じゃなかった。", "predicate"),
      ]),
      formulaRow("Contoh lain: 先生", [
        s("KB1 は", "topic"), s(" + "), s("先生", "subject"), s(" → "), s("先生だ／先生じゃない／先生だった／先生じゃなかった。", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_PLAIN_NOUN_TABLE],
  },
  "20:4": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Gaya sopan（丁寧体）", [s("KB1 は + KKます／KKません／KKました。", "action")]),
      formulaRow("Gaya biasa untuk kata kerja", [s("KB1 は + KK bentuk kamus／ない／た／なかった。", "action")]),
      formulaRow("Gaya biasa untuk [KS-i]", [s("KB1 は + [KS-i]／くない／かった／くなかった。", "modifier")]),
      formulaRow("Gaya biasa untuk [KS-na] dan kata benda", [s("KB1 は + [KS-na]／KB + だ／じゃない／だった／じゃなかった。", "predicate")]),
      formulaRow("Pertanyaan akrab", [s("Kalimat bentuk biasa + intonasi naik（？）", "question")]),
    ],
  },
  "21:0": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("kalimat bentuk biasa", "subject"),
        s(" + と + ", "relation"),
        s("思います／思いません", "predicate"),
      ]),
    ],
  },
  "21:1": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Topik yang ditanyakan", [s("N + について", "relation")]),
      formulaRow("Pertanyaan pendapat", [s("どう思いますか", "question")]),
      formulaRow("Jawaban", [s("kalimat bentuk biasa", "predicate"), s(" + と 思います", "action")]),
    ],
  },
  "21:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Kutipan langsung", [s("「ucapan asli」", "relation")]),
      formulaRow("Kutipan tidak langsung", [s("kalimat bentuk biasa", "predicate")]),
      formulaRow("Penanda kutipan dan kata kerja", [s("と", "relation"), s("言います／言いました", "action")]),
    ],
  },
  "21:3": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Isi yang dikonfirmasi", [s("bentuk biasa", "predicate")]),
      formulaRow("Meminta persetujuan", [s("でしょう？", "question")]),
    ],
  },
  "21:4": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Topik pembicaraan", [s("N", "topic"), s(" + について", "relation")]),
      formulaRow("Kegiatan", [s("話します／調べます／考えます", "action")]),
    ],
  },
  "21:5": {
    exampleRole: "modifier",
    formulaRows: [
      formulaRow("Topik utama", [s("N1 + は", "topic")]),
      formulaRow("Bagian yang dijelaskan", [s("N2 + が", "subject")]),
      formulaRow("Sifat atau keadaan", [s("KS／kata kerja", "modifier")]),
    ],
  },
  "22:0": {
    exampleRole: "modifier",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KB1 は", "topic"),
        s(" + [klausa bentuk biasa + KB2]", "modifier"),
        s(" + です", "predicate"),
      ]),
    ],
  },
  "22:1": {
    exampleRole: "modifier",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("[klausa bentuk biasa + KB]", "modifier"),
        s(" + は + ", "topic"),
        s("predikat kalimat utama", "predicate"),
      ]),
    ],
  },
  "22:2": {
    exampleRole: "object",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("[klausa bentuk biasa + KB]", "modifier"),
        s(" + を + ", "object"),
        s("KK", "action"),
      ]),
    ],
  },
  "22:3": {
    exampleRole: "subject",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("[klausa bentuk biasa + KB]", "modifier"),
        s(" + が + ", "subject"),
        s("KS／KK", "predicate"),
      ]),
    ],
  },
  "22:4": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk kamus + KB (waktu/urusan)", "modifier"),
        s(" + が + ", "subject"),
        s("あります／ありません", "predicate"),
      ]),
    ],
  },
  "23:0": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Ketika akan/melakukan V", [s("V bentuk kamus + とき", "time")]),
      formulaRow("Ketika tidak melakukan V", [s("V bentuk ない + とき", "time")]),
      formulaRow("Kegiatan pada waktu tersebut", [s("klausa utama", "action")]),
    ],
  },
  "23:1": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Ketika akan/sedang melakukan", [s("V bentuk kamus + とき", "time")]),
      formulaRow("Ketika sudah melakukan", [s("V bentuk た + とき", "time")]),
      formulaRow("Kegiatan pada waktu tersebut", [s("klausa utama", "action")]),
    ],
  },
  "23:2": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Kata benda", [s("N + のとき", "time")]),
      formulaRow("[KS-na]", [s("[KS-na] + なとき", "time")]),
      formulaRow("[KS-i]", [s("[KS-i] + とき", "time")]),
    ],
  },
  "23:3": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk kamus", "action"),
        s(" + と + ", "relation"),
        s("hasil otomatis／berulang", "predicate"),
      ]),
    ],
  },
  "24:0": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Pemberi", [s("orang + は／が", "topic")]),
      formulaRow("Penerima (saya/kelompok saya)", [s("orang + に", "relation")]),
      formulaRow("Benda yang diberikan", [s("N + を", "object")]),
      formulaRow("Arah pemberian kepada saya", [s("くれます／くれました", "action")]),
    ],
  },
  "24:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Penerima bantuan", [s("orang + は", "topic")]),
      formulaRow("Pemberi bantuan", [s("orang + に／から", "relation")]),
      formulaRow("Tindakan yang diterima sebagai bantuan", [s("Vて + もらいます", "action")]),
    ],
  },
  "24:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Pelaku yang membantu", [s("orang + が／は", "topic")]),
      formulaRow("Tindakan yang dilakukan untuk saya", [s("Vて + くれます", "action")]),
    ],
  },
  "24:3": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Pemberi bantuan/pelaku", [s("orang + は", "topic")]),
      formulaRow("Penerima manfaat", [s("orang + に", "relation")]),
      formulaRow("Tindakan untuk orang lain", [s("Vて + あげます", "action")]),
    ],
  },
  "24:4": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Menerima bantuan dengan rendah hati", [s("penerima + は + pemberi + に", "topic"), s("Vて + いただきます", "polite")]),
      formulaRow("Menghormati pemberi bantuan", [s("pemberi + が", "topic"), s("Vて + くださいます", "polite")]),
    ],
  },
  "25:0": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Kondisi/syarat", [s("V bentuk た + ら", "reason")]),
      formulaRow("Hasil, tindakan, atau urutan berikutnya", [s("klausa utama", "action")]),
      formulaRow("Bentuk negatif", [s("V bentuk なかった + ら", "reason")]),
    ],
    formulaTables: [MINNA_TA_FORM_TABLE],
  },
  "25:1": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("[KS-i]", [s("[KS-i] → かったら", "modifier")]),
      formulaRow("[KS-na]", [s("[KS-na] → だったら", "modifier")]),
      formulaRow("Kata benda", [s("N → だったら", "subject")]),
    ],
  },
  "25:2": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Penekanan pengandaian", [s("もし", "question")]),
      formulaRow("Kondisi", [s("klausa + たら", "reason")]),
      formulaRow("Hasil", [s("klausa utama", "action")]),
    ],
  },
  "25:3": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Kondisi yang tidak menghalangi hasil", [s("Vて + も", "relation")]),
      formulaRow("Hasil yang tetap terjadi", [s("klausa utama", "predicate")]),
      formulaRow("Bentuk negatif", [s("Vなくても", "relation")]),
    ],
  },
  "25:4": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("[KS-i]", [s("[KS-i] → くても", "modifier")]),
      formulaRow("[KS-na]", [s("[KS-na] → でも", "modifier")]),
      formulaRow("Kata benda", [s("N → でも", "subject")]),
      formulaRow("Bentuk negatif", [s("くなくても／じゃなくても", "relation")]),
    ],
  },
  "26:0": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Kata kerja", [s("V bentuk biasa", "action"), s(" + んです", "predicate")]),
      formulaRow("[KS-i]", [s("[KS-i] bentuk biasa", "modifier"), s(" + んです", "predicate")]),
    ],
  },
  "26:1": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("[KS-na] positif nonlampau", [s("[KS-na] + な", "modifier"), s(" + んです", "predicate")]),
      formulaRow("Kata benda positif nonlampau", [s("KB + な", "subject"), s(" + んです", "predicate")]),
      formulaRow("Negatif/lampau", [s("bentuk biasa", "predicate"), s(" + んです", "predicate")]),
    ],
  },
  "26:2": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Latar belakang/kondisi", [s("kalimat bentuk biasa", "predicate"), s(" + んですが", "relation")]),
      formulaRow("Maksud utama", [s("pertanyaan／permintaan／saran", "action")]),
    ],
  },
  "26:3": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Menanyakan keadaan", [s("どうしたんですか", "question")]),
      formulaRow("Memberi penjelasan", [s("普通形 + んです", "predicate")]),
      formulaRow("[KS-na] positif", [s("[KS-na]", "modifier"), s(" + なんです", "predicate")]),
      formulaRow("Kata benda positif", [s("KB", "subject"), s(" + なんです", "predicate")]),
    ],
  },
  "26:4": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Tindakan yang diminta", [s("V bentuk て", "action")]),
      formulaRow("Permintaan sangat sopan", [s("いただけませんか", "polite")]),
    ],
  },
  "26:5": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Hal yang ingin ditanyakan", [s("kata tanya", "question")]),
      formulaRow("Tindakan yang disarankan", [s("V bentuk た + ら", "action")]),
      formulaRow("Meminta saran", [s("いいですか", "question")]),
    ],
    formulaTables: [MINNA_TA_FORM_TABLE],
  },
  "27:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 書きます", [s("書きます", "action"), s(" → "), s("書き", "action"), s(" → "), s("書ける。", "predicate")]),
      formulaRow("Contoh pembentukan: 読みます", [s("読みます", "action"), s(" → "), s("読み", "action"), s(" → "), s("読める。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べます", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べられる。", "predicate")]),
      formulaRow("Contoh pembentukan: します", [s("します", "action"), s(" → "), s("できる。", "predicate")]),
      formulaRow("Contoh pembentukan: 来ます", [s("来ます", "action"), s(" → "), s("来られる。", "predicate")]),
      formulaRow("Kelompok I", [s("pangkal baris い → baris え + る", "action")]),
      formulaRow("Kelompok II", [s("pangkal ます + られる", "action")]),
      formulaRow("Kelompok III", [s("します → できる ／ 来ます → 来られる", "action")]),
      formulaRow("Bentuk sopan", [s("bentuk potensial + ます", "predicate")]),
    ],
    formulaTables: [MINNA_POTENTIAL_FORM_TABLE],
  },
  "27:1": {
    exampleRole: "subject",
    formulaRows: [
      formulaRow("Sumber atau arah", [s("tempat + から", "location")]),
      formulaRow("Hal yang terlihat", [s("N + が + 見えます", "subject")]),
      formulaRow("Suara yang terdengar", [s("N + が + 聞こえます", "subject")]),
    ],
  },
  "27:2": {
    exampleRole: "subject",
    formulaRows: [
      formulaRow("Tempat terbentuk/tersedia", [s("tempat + に", "location")]),
      formulaRow("Benda atau fasilitas baru", [s("N + が", "subject")]),
      formulaRow("Terbentuk/dibangun", [s("できます／できました", "action")]),
    ],
  },
  "27:3": {
    exampleRole: "quantity",
    formulaRows: [
      formulaRow("Hal yang dibatasi", [s("N／jumlah", "quantity")]),
      formulaRow("Penanda pembatasan", [s("しか", "relation")]),
      formulaRow("Predikat wajib negatif", [s("bentuk negatif", "predicate")]),
    ],
  },
  "28:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 読む", [s("読みます", "action"), s(" → "), s("読みながら", "predicate")]),
      formulaRow("Contoh pembentukan: 食べる", [s("食べます", "action"), s(" → "), s("食べながら", "predicate")]),
      formulaRow("Contoh pembentukan: 寝る", [s("寝ます", "action"), s(" → "), s("寝ながら", "predicate")]),
      formulaRow("Contoh pembentukan: 来る", [s("来ます（きます）", "action"), s(" → "), s("来ながら（きながら）", "predicate")]),
      formulaRow("Kegiatan pendamping", [s("pangkal Vます", "action"), s(" + ながら", "relation")]),
      formulaRow("Kegiatan utama", [s("kata kerja utama", "action")]),
      formulaRow("Subjek", [s("umumnya sama untuk kedua kegiatan", "topic")]),
    ],
    formulaTables: [MINNA_MASU_STEM_TABLE],
  },
  "28:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Kebiasaan/pekerjaan", [s("V bentuk て", "action"), s(" + います", "action")]),
      formulaRow("Negatif", [s("Vて + いません", "action")]),
      formulaRow("Lampau", [s("Vて + いました／いませんでした", "action")]),
    ],
  },
  "28:2": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Alasan/ciri pertama", [s("bentuk biasa + し", "reason")]),
      formulaRow("Alasan/ciri berikutnya", [s("bentuk biasa + し", "reason")]),
      formulaRow("Kesimpulan", [s("pendapat／hasil／keputusan", "predicate")]),
    ],
  },
  "28:3": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Harapan/kondisi awal", [s("bentuk biasa", "predicate")]),
      formulaRow("Penanda pertentangan", [s("のに", "relation")]),
      formulaRow("Kenyataan yang berlawanan", [s("hasil tidak sesuai harapan", "predicate")]),
    ],
  },
  "29:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KB + が", "subject"),
        s(" + KK bentuk て + ", "action"),
        s("います", "action"),
      ]),
    ],
  },
  "29:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KB + は", "topic"),
        s(" + KK bentuk て + ", "action"),
        s("います", "action"),
      ]),
    ],
  },
  "29:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Tindakan yang dituntaskan", [s("V bentuk て", "action")]),
      formulaRow("Penekanan ketuntasan", [s("しまいます／しまいました", "predicate")]),
      formulaRow("Nuansa percakapan", [s("ちゃう／じゃう", "relation")]),
    ],
  },
  "29:3": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Tindakan/kejadian", [s("V bentuk て", "action")]),
      formulaRow("Hasil yang tidak diinginkan", [s("しまいました", "reason")]),
      formulaRow("Bentuk akrab", [s("ちゃった／じゃった", "relation")]),
    ],
  },
  "29:4": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Transitif: pelaku + objek", [s("pelaku + は", "topic"), s("benda + を", "object")]),
      formulaRow("Tindakan pada objek", [s("verba transitif", "action")]),
      formulaRow("Intransitif: benda yang berubah", [s("benda + が + verba intransitif", "subject")]),
    ],
  },
  "30:0": {
    exampleRole: "subject",
    formulaRows: [
      formulaRow("Tempat", [s("tempat + に", "location")]),
      formulaRow("Benda yang disiapkan", [s("N + が", "subject")]),
      formulaRow("Hasil tindakan sengaja", [s("verba transitif bentuk て + あります", "action")]),
    ],
  },
  "30:1": {
    exampleRole: "topic",
    formulaRows: [
      formulaRow("Benda yang menjadi topik", [s("N + は", "topic")]),
      formulaRow("Lokasi/keterangan", [s("tempat／keterangan", "location")]),
      formulaRow("Keadaan hasil yang disiapkan", [s("verba transitif bentuk て + あります", "action")]),
    ],
  },
  "30:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Tindakan persiapan", [s("V bentuk て", "action")]),
      formulaRow("Menyiapkan sebelumnya", [s(" + おきます", "predicate")]),
      formulaRow("Lampau/negatif", [s("Vておきました／Vないでおきます", "predicate")]),
    ],
  },
  "30:3": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Keadaan yang ingin dipertahankan", [s("V bentuk て", "action")]),
      formulaRow("Membiarkan/menjaga tetap", [s(" + おきます／おいてください", "predicate")]),
      formulaRow("Tidak mengubah keadaan", [s("Vないでおいてください", "predicate")]),
    ],
  },
  "30:4": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Masih/hingga sekarang", [s("まだ + predikat positif", "time")]),
      formulaRow("Belum terjadi/selesai", [s("まだ + predikat negatif", "time")]),
    ],
  },

  "31:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 書きます", [s("書きます", "action"), s(" → "), s("書き", "action"), s(" → "), s("書こう。", "predicate")]),
      formulaRow("Contoh pembentukan: 飲みます", [s("飲みます", "action"), s(" → "), s("飲み", "action"), s(" → "), s("飲もう。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べます", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べよう。", "predicate")]),
      formulaRow("Contoh pembentukan: します", [s("します", "action"), s(" → "), s("しよう。", "predicate")]),
      formulaRow("Contoh pembentukan: 来ます", [s("来ます", "action"), s(" → "), s("来よう。", "predicate")]),
      formulaRow("Kelompok I", [s("pangkal baris い → baris お + う", "action")]),
      formulaRow("Kelompok II", [s("pangkal bentuk ます + よう", "action")]),
      formulaRow("Kelompok III", [s("します → しよう ／ 来ます → 来よう", "action")]),
      formulaRow("Penggunaan", [s("ajakan／keputusan spontan", "predicate")]),
    ],
    formulaTables: [MINNA_VOLITIONAL_FORM_TABLE],
  },
  "31:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk volisional", "action"),
        s(" + と + ", "relation"),
        s("思っています", "predicate"),
      ]),
    ],
    formulaTables: [
      formulaTable(
        "Cara menyusun kalimat ～と思っています",
        ["Langkah", "Bagian", "Hasil susunan"],
        [
          ["1. Ubah kata kerja ke bentuk volisional", "行きます → 行こう", "行こう"],
          ["2. Tambahkan と setelah bentuk volisional", "と", "行こう + と"],
          ["3. Tambahkan 思っています setelah と", "思っています", "行こう + と + 思っています"],
          ["Contoh kalimat lengkap", "日本へ + 行こう + と + 思っています", "日本へ行こうと思っています。"],
        ],
        "Urutannya harus menyatu: [keterangan/tempat] + KK bentuk volisional + と + 思っています. Partikel と menandai isi pikiran atau niat. Jangan menaruh と dan 思っています sebagai rumus yang berdiri sendiri; keduanya harus mengikuti bentuk volisional.",
      ),
    ],
  },
  "31:2": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("まだ + ", "time"),
        s("KK bentuk て", "action"),
        s(" + いません", "action"),
      ]),
    ],
  },
  "31:3": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Niat melakukan", [s("V bentuk kamus", "action"), s(" + つもりです", "predicate")]),
      formulaRow("Niat tidak melakukan", [s("V bentuk ない", "action"), s(" + つもりです", "predicate")]),
    ],
  },
  "31:4": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Kata kerja", [s("V bentuk kamus", "action"), s(" + 予定です", "predicate")]),
      formulaRow("Kata benda", [s("N + の", "subject"), s(" + 予定です", "predicate")]),
    ],
  },
  "31:5": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Ajakan/tawaran", [s("V bentuk volisional", "action"), s(" + か", "question")]),
      formulaRow("Persetujuan atau tawaran", [s("konteks percakapan", "relation")]),
    ],
  },
  "32:0": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Saran melakukan", [s("V bentuk た", "action"), s(" + ほうがいいです", "predicate")]),
      formulaRow("Saran menghindari", [s("V bentuk ない", "action"), s(" + ほうがいいです", "predicate")]),
    ],
  },
  "32:1": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Isi perkiraan", [s("bentuk biasa", "predicate")]),
      formulaRow("Penanda dugaan", [s("でしょう", "relation")]),
    ],
  },
  "32:2": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Isi kemungkinan", [s("bentuk biasa", "predicate")]),
      formulaRow("Penanda kemungkinan", [s("かもしれません", "relation")]),
    ],
  },
  "32:3": {
    exampleRole: "quantity",
    formulaRows: [
      formulaRow("Jumlah/durasi/total", [s("angka／jumlah + で", "quantity")]),
      formulaRow("Hasil atau kegiatan", [s("klausa utama", "action")]),
    ],
  },
  "33:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Kelompok I", [s("pangkal baris い → baris え", "action")]),
      formulaRow("Kelompok II", [s("pangkal ます + ろ", "action")]),
      formulaRow("Kelompok III", [s("します → しろ ／ 来ます → 来い", "action")]),
    ],
  },
  "33:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Kata kerja bentuk kamus", [s("V bentuk kamus", "action")]),
      formulaRow("Larangan tegas", [s(" + な", "question")]),
    ],
  },
  "33:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Tulisan yang tertera", [
        s("「～」 + と + ", "relation"),
        s("書いてあります", "action"),
      ]),
      formulaRow("Pertanyaan bacaan", [
        s("KB／kanji + は + 何と + ", "question"),
        s("読みますか", "action"),
      ]),
      formulaRow("Jawaban bacaan", [
        s("bacaan + と + 読みます", "action"),
      ]),
    ],
  },
  "33:3": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Kata/tanda yang dijelaskan", [s("N／ungkapan", "topic")]),
      formulaRow("Penanda isi penjelasan", [s("という", "relation")]),
      formulaRow("Arti", [s("意味です", "predicate")]),
    ],
  },
  "33:4": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Melaporkan ucapan", [
        s("orang + は + isi ucapan bentuk biasa", "subject"),
        s(" + と + ", "relation"),
        s("言っていました", "action"),
      ]),
      formulaRow("Meminta menyampaikan pesan", [
        s("penerima + に + isi pesan bentuk biasa", "subject"),
        s(" + と + ", "relation"),
        s("伝えていただけませんか", "polite"),
      ]),
    ],
  },
  "34:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Kata kerja", [s("V bentuk た", "action"), s(" + とおりに", "relation")]),
      formulaRow("Kata benda", [s("N + の", "subject"), s(" + とおりに", "relation")]),
      formulaRow("Tindakan mengikuti acuan", [s("kata kerja utama", "action")]),
    ],
  },
  "34:1": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Setelah kata kerja", [s("V bentuk た", "action"), s(" + あとで", "time")]),
      formulaRow("Setelah kata benda", [s("N + の", "subject"), s(" + あとで", "time")]),
      formulaRow("Tindakan berikutnya", [s("klausa utama", "action")]),
    ],
  },
  "34:2": {
    exampleRole: "method",
    formulaRows: [
      formulaRow("Cara/alat/keadaan", [s("V1 bentuk て", "method")]),
      formulaRow("Tindakan utama", [s("V2", "action")]),
    ],
  },
  "34:3": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Tindakan yang tidak dilakukan", [s("V bentuk ない", "action"), s(" + で", "relation")]),
      formulaRow("Tindakan yang dilakukan", [s("V2", "action")]),
    ],
  },
  "34:4": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Acuan berupa kata kerja", [s("V bentuk kamus", "action"), s(" + とおりに", "relation")]),
      formulaRow("Acuan yang tertulis", [s("Vてあります", "action"), s(" + とおりに", "relation")]),
      formulaRow("Tindakan yang mengikuti", [s("klausa utama", "action")]),
    ],
  },
  "35:0": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Contoh pembentukan: 行きます", [s("行きます", "action"), s(" → "), s("行き", "action"), s(" → "), s("行けば。", "predicate")]),
      formulaRow("Contoh pembentukan: 飲みます", [s("飲みます", "action"), s(" → "), s("飲み", "action"), s(" → "), s("飲めば。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べます", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べれば。", "predicate")]),
      formulaRow("Contoh pembentukan: 高い", [s("高い", "modifier"), s(" → "), s("高ければ。", "predicate")]),
      formulaRow("Rumus inti", [
        s("KK bentuk ば", "reason"),
        s(" + klausa utama", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_BA_FORM_TABLE],
  },
  "35:1": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Kondisi negatif", [s("V bentuk ない", "action"), s(" → ganti い + ければ", "reason")]),
      formulaRow("Hasil/akibat", [s("klausa utama", "predicate")]),
    ],
  },
  "35:2": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("[KS-i]", [s("[KS-i] → ければ", "modifier")]),
      formulaRow("[KS-na]", [s("[KS-na] + なら", "modifier")]),
      formulaRow("Kata benda", [s("N + なら", "subject")]),
      formulaRow("Hasil atau saran", [s("klausa utama", "predicate")]),
    ],
  },
  "35:3": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Kata tanya", [s("どう／何／どこ／いつ", "question")]),
      formulaRow("Kondisi kata kerja", [s("V bentuk ば", "action")]),
      formulaRow("Meminta saran", [s("いいですか", "question")]),
    ],
  },
  "35:4": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Syarat pertama", [s("Vば／KS-ければ", "reason")]),
      formulaRow("Pengulangan unsur", [s("V／KS + ほど", "relation")]),
      formulaRow("Makna", [s("semakin ..., semakin ...", "predicate")]),
    ],
  },
  "36:0": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk kamus／ない", "action"),
        s(" + ように + ", "reason"),
        s("klausa utama", "predicate"),
      ]),
    ],
  },
  "36:1": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Kemampuan", [s("V bentuk potensial", "action"), s(" + ようになりました", "predicate")]),
      formulaRow("Kebiasaan", [s("V bentuk kamus／ない", "action"), s(" + ようになりました", "predicate")]),
    ],
  },
  "36:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Kebiasaan yang diusahakan", [s("V bentuk kamus／ない", "action")]),
      formulaRow("Usaha berkelanjutan", [s(" + ようにしています", "predicate")]),
    ],
  },
  "36:3": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Hal yang diminta dilakukan", [s("V bentuk kamus／ない", "action")]),
      formulaRow("Permintaan/pengingat", [s(" + ようにしてください", "polite")]),
    ],
  },
  "37:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 書きます", [s("書きます", "action"), s(" → "), s("書き", "action"), s(" → "), s("書かれる。", "predicate")]),
      formulaRow("Contoh pembentukan: 読みます", [s("読みます", "action"), s(" → "), s("読み", "action"), s(" → "), s("読まれる。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べます", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べられる。", "predicate")]),
      formulaRow("Contoh pembentukan: 来ます", [s("来ます", "action"), s(" → "), s("来られる。", "predicate")]),
      formulaRow("Rumus inti", [
        s("KB1 は", "topic"),
        s(" + KB2 に", "subject"),
        s(" + KK bentuk pasif", "action"),
      ]),
    ],
    formulaTables: [MINNA_PASSIVE_FORM_TABLE],
  },
  "37:1": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Pihak yang terdampak", [s("N1 + は", "topic")]),
      formulaRow("Pelaku tindakan", [s("N2 + に", "subject")]),
      formulaRow("Benda yang terkena tindakan", [s("N3 + を", "object")]),
      formulaRow("Kata kerja pasif", [s("V受身", "action")]),
    ],
  },
  "37:2": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Pihak yang terdampak", [s("N1 + は", "topic")]),
      formulaRow("Penyebab/peristiwa", [s("N2 + に", "reason")]),
      formulaRow("Kata kerja intransitif pasif", [s("V受身", "action")]),
    ],
  },
  "37:3": {
    exampleRole: "subject",
    formulaRows: [
      formulaRow("Benda atau fakta", [s("N + が／は", "subject")]),
      formulaRow("Kata kerja pasif", [s("V受身", "action")]),
      formulaRow("Pelaku bila perlu", [s("によって", "relation")]),
    ],
  },
  "37:4": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KB + が／は", "subject"),
        s(" + KK bentuk pasif + て + ", "action"),
        s("います", "predicate"),
      ]),
    ],
  },
  "38:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk kamus", "action"),
        s(" + の + は + ", "relation"),
        s("KS／predikat + です", "predicate"),
      ]),
    ],
  },
  "38:1": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk kamus", "action"),
        s(" + の + が + ", "relation"),
        s("好き／嫌い／上手／下手 + です", "predicate"),
      ]),
    ],
  },
  "38:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk kamus", "action"),
        s(" + の + を + ", "object"),
        s("忘れました／忘れます", "action"),
      ]),
    ],
  },
  "38:3": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Klausa informasi", [s("kalimat bentuk biasa", "predicate")]),
      formulaRow("Nominalisasi dan objek", [s(" + のを", "object")]),
      formulaRow("Mengetahui", [s("知っていますか", "action")]),
    ],
  },
  "38:4": {
    exampleRole: "subject",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("kalimat bentuk biasa", "modifier"),
        s(" + の + は + ", "relation"),
        s("KB／waktu／tempat + です", "predicate"),
      ]),
    ],
  },
  "39:0": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Sebab positif", [s("V bentuk て", "reason")]),
      formulaRow("Sebab negatif", [s("Vなくて", "reason")]),
      formulaRow("Hasil atau reaksi", [s("klausa utama", "predicate")]),
    ],
  },
  "39:1": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("[KS-i]", [s("[KS-i] → くて", "modifier")]),
      formulaRow("[KS-na]", [s("[KS-na] + で", "modifier")]),
      formulaRow("Kata benda", [s("N + で", "subject")]),
      formulaRow("Akibat/reaksi", [s("klausa utama", "predicate")]),
    ],
  },
  "39:2": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Alasan", [s("bentuk biasa", "reason")]),
      formulaRow("Penanda alasan yang halus", [s("ので", "relation")]),
      formulaRow("Tindakan/hasil", [s("klausa utama", "predicate")]),
    ],
  },
  "39:3": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Harapan atau keadaan awal", [s("bentuk biasa", "predicate")]),
      formulaRow("Penanda pertentangan", [s("のに", "relation")]),
      formulaRow("Kenyataan berlawanan", [s("klausa utama", "predicate")]),
    ],
  },
  "39:4": {
    exampleRole: "destination",
    formulaRows: [
      formulaRow("Tujuan berupa kata benda", [s("N + のために", "destination")]),
      formulaRow("Tujuan berupa tindakan", [s("V bentuk kamus + ために", "destination")]),
      formulaRow("Usaha untuk mencapai tujuan", [s("klausa utama", "action")]),
    ],
  },
  "40:0": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KT + klausa bentuk biasa", "question"),
        s(" + か + ", "relation"),
        s("KK／ungkapan utama", "action"),
      ]),
    ],
  },
  "40:1": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Pernyataan yang diperiksa", [s("bentuk biasa", "predicate")]),
      formulaRow("Apakah benar atau tidak", [s("かどうか", "question")]),
      formulaRow("Memastikan/mengetahui", [s("確認します／分かりません", "action")]),
    ],
  },
  "40:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk て", "action"),
        s(" + みます", "predicate"),
      ]),
      formulaRow("Variasi bentuk", [
        s("KK bentuk て", "action"),
        s(" + みたいです／みました／みてください", "predicate"),
      ]),
    ],
  },

  "41:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Penerima", [s("N1 は", "topic")]),
      formulaRow("Pemberi yang dihormati", [s("N2 に／から", "subject")]),
      formulaRow("Benda yang diterima", [s("N3 を", "object")]),
      formulaRow("Menerima dengan rendah hati", [s("いただきます", "action")]),
    ],
  },
  "41:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Pemberi yang dihormati", [s("N1 が／は", "topic")]),
      formulaRow("Penerima", [s("(私に)", "subject")]),
      formulaRow("Benda yang diberikan", [s("N2 を", "object")]),
      formulaRow("Memberi dengan hormat", [s("くださいます", "action")]),
    ],
  },
  "41:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Pemberi", [s("N1 は", "topic")]),
      formulaRow("Penerima", [s("N2 に", "subject")]),
      formulaRow("Benda yang diberikan", [s("N3 を", "object")]),
      formulaRow("Memberi", [s("やります／あげます", "action")]),
      formulaRow("Melakukan untuk penerima", [s("Vて + やります／あげます", "predicate")]),
    ],
  },
  "41:3": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Menerima bantuan", [s("Vて + いただきます", "action")]),
      formulaRow("Menghormati pemberi bantuan", [s("Vて + くださいます", "polite")]),
      formulaRow("Melakukan untuk penerima", [s("Vて + やります／あげます", "predicate")]),
    ],
  },
  "41:4": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk て", "action"),
        s(" + くださいませんか", "polite"),
      ]),
    ],
  },
  "42:0": {
    exampleRole: "destination",
    formulaRows: [
      formulaRow("Tujuan berupa kata benda", [
        s("N + のために", "destination"),
        s(" + klausa utama", "action"),
      ]),
      formulaRow("Tujuan berupa tindakan", [
        s("V bentuk kamus + ために", "destination"),
        s(" + klausa utama", "action"),
      ]),
    ],
  },
  "42:1": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Tujuan berupa kemampuan/hasil", [
        s("KK bentuk potensial", "action"),
        s(" + ように + ", "reason"),
        s("klausa utama", "predicate"),
      ]),
      formulaRow("Tujuan untuk mencegah sesuatu", [
        s("KK bentuk ない", "action"),
        s(" + ように + ", "reason"),
        s("klausa utama", "predicate"),
      ]),
    ],
  },
  "42:2": {
    exampleRole: "method",
    formulaRows: [
      formulaRow("Kegunaan berupa benda", [
        s("N1 は", "topic"),
        s(" + N2 に", "object"),
        s(" + 使います", "action"),
      ]),
      formulaRow("Kegunaan berupa tindakan", [
        s("N1 は", "topic"),
        s(" + V bentuk kamus + のに", "method"),
        s(" + 使います", "action"),
      ]),
    ],
  },
  "42:3": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Penilaian untuk benda", [
        s("N1 は", "topic"),
        s(" + N2 に", "object"),
        s(" + いい／便利です", "predicate"),
      ]),
      formulaRow("Penilaian untuk kegiatan", [
        s("N1 は", "topic"),
        s(" + V bentuk kamus + のに", "method"),
        s(" + いい／便利です", "predicate"),
      ]),
    ],
  },
  "42:4": {
    exampleRole: "quantity",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("V bentuk kamus + のに", "action"),
        s(" + waktu／biaya", "quantity"),
        s(" + かかります", "predicate"),
      ]),
      formulaRow("Menanyakan waktu／biaya", [
        s("V bentuk kamus + のに", "action"),
        s(" + いくら／どのくらい", "quantity"),
        s(" + かかりますか", "predicate"),
      ]),
    ],
  },
  "42:5": {
    exampleRole: "quantity",
    formulaRows: [
      formulaRow("Setidaknya (は)", [
        s("V bentuk kamus + のに", "action"),
        s(" + jumlah + は", "quantity"),
        s(" + かかります", "predicate"),
      ]),
      formulaRow("Sebanyak itu (も)", [
        s("V bentuk kamus + のに", "action"),
        s(" + jumlah + も", "quantity"),
        s(" + かかります", "predicate"),
      ]),
      formulaRow("Tanpa のに", [
        s("tempat + には", "location"),
        s(" + jumlah + も", "quantity"),
        s(" + 集まります など", "predicate"),
      ]),
    ],
  },
  "43:0": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Contoh pembentukan: 行く", [s("行きます", "action"), s(" → "), s("行き", "action"), s(" → "), s("行きそうです。", "predicate")]),
      formulaRow("Contoh pembentukan: 読む", [s("読みます", "action"), s(" → "), s("読み", "action"), s(" → "), s("読みそうです。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べる", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べそうです。", "predicate")]),
      formulaRow("Rumus inti", [
        s("KKp", "action"),
        s(" + そうです", "predicate"),
      ]),
      formulaRow("Bentuk lampau", [
        s("KKp", "action"),
        s(" + そうでした", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_VERB_SOU_TABLE],
  },
  "43:1": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Contoh pembentukan: 高い", [s("高い", "modifier"), s(" → "), s("高そうです。", "predicate")]),
      formulaRow("Contoh pembentukan: 静か", [s("静か", "modifier"), s(" → "), s("静かそうです。", "predicate")]),
      formulaRow("Contoh pembentukan: いい", [s("いい", "modifier"), s(" → "), s("よさそうです。", "predicate")]),
      formulaRow("[KS-i]", [
        s("[KS-i] (buang い)", "modifier"),
        s(" + そうです", "predicate"),
      ]),
      formulaRow("[KS-na]", [
        s("[KS-na] (buang な)", "modifier"),
        s(" + そうです", "predicate"),
      ]),
      formulaRow("Pengecualian いい", [
        s("いい → よさ", "relation"),
        s(" + そうです", "predicate"),
      ]),
      formulaRow("Pengecualian ない", [
        s("ない → なさ", "relation"),
        s(" + そうです", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_ADJECTIVE_SOUGGESTION_TABLE],
  },
  "43:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("V bentuk て", "action"),
        s(" + 来ます", "action"),
      ]),
      formulaRow("Dengan tempat", [
        s("tempat + へ／で", "location"),
        s(" + V bentuk て", "action"),
        s(" + 来ます", "action"),
      ]),
      formulaRow("Lampau", [
        s("V bentuk て", "action"),
        s(" + 来ました", "action"),
      ]),
    ],
  },
  "44:0": {
    exampleRole: "modifier",
    formulaRows: [
      formulaRow("Contoh pembentukan: 食べる", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べすぎます。", "predicate")]),
      formulaRow("Contoh pembentukan: 高い", [s("高い", "modifier"), s(" → "), s("高すぎます。", "predicate")]),
      formulaRow("Contoh pembentukan: 静か", [s("静か", "modifier"), s(" → "), s("静かすぎます。", "predicate")]),
      formulaRow("Kata kerja", [s("Vます-stem", "action")]),
      formulaRow("[KS-i]", [s("[KS-i] − い", "modifier")]),
      formulaRow("[KS-na]", [s("[KS-na]", "modifier")]),
      formulaRow("Makna berlebihan", [s(" + すぎます", "predicate")]),
    ],
    formulaTables: [MINNA_OVERDO_TABLE],
  },
  "44:1": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Contoh pembentukan: 読む", [s("読みます", "action"), s(" → "), s("読み", "action"), s(" → "), s("読みやすいです。", "predicate")]),
      formulaRow("Contoh pembentukan: 書く", [s("書きます", "action"), s(" → "), s("書き", "action"), s(" → "), s("書きにくいです。", "predicate")]),
      formulaRow("Contoh pembentukan: 覚える", [s("覚えます", "action"), s(" → "), s("覚え", "action"), s(" → "), s("覚えやすいです。", "predicate")]),
      formulaRow("Rumus inti", [
        s("KKp", "action"),
        s(" + やすい／にくい", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_EASY_DIFFICULT_TABLE],
  },
  "44:2": {
    exampleRole: "modifier",
    formulaRows: [
      formulaRow("Contoh pembentukan: 大きい", [s("大きい", "modifier"), s(" → "), s("大きくします。", "predicate")]),
      formulaRow("Contoh pembentukan: 静か", [s("静か", "modifier"), s(" → "), s("静かにします。", "predicate")]),
      formulaRow("Contoh pembentukan: きれい", [s("きれい", "modifier"), s(" → "), s("きれいにします。", "predicate")]),
      formulaRow("Mengubah [KS-i]", [
        s("KB + を + [KS-i] (hilangkan い)", "object"),
        s(" + く + します", "predicate"),
      ]),
      formulaRow("Mengubah [KS-na]", [
        s("KB + を + [KS-na] (hilangkan な)", "object"),
        s(" + に + します", "predicate"),
      ]),
    ],
    formulaTables: [MINNA_ADJECTIVE_CHANGE_TABLE],
  },
  "44:3": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Memilih", [
        s("KB (pilihan)", "object"),
        s(" + に + します", "action"),
      ]),
      formulaRow("Menanyakan pilihan", [
        s("何 + に + しますか", "question"),
      ]),
    ],
  },
  "44:4": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KB (acuan)", "subject"),
        s(" + みたいに + してください", "action"),
      ]),
    ],
  },
  "45:0": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Kata kerja／[KS-i]", [s("bentuk biasa", "predicate")]),
      formulaRow("[KS-na]", [s("[KS-na] + な", "modifier")]),
      formulaRow("Kata benda", [s("N + の", "subject")]),
      formulaRow("Situasi atau kondisi", [s(" + 場合は", "reason")]),
    ],
  },
  "45:1": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Keadaan/harapan awal", [s("bentuk biasa", "predicate")]),
      formulaRow("[KS-na]", [s("[KS-na]", "modifier"), s(" + な", "modifier")]),
      formulaRow("Kata benda", [s("KB", "subject"), s(" + な", "modifier")]),
      formulaRow("Pertentangan", [s(" + のに", "relation")]),
      formulaRow("Kenyataan yang berlawanan", [s("klausa utama", "predicate")]),
    ],
  },
  "45:2": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Masalah/latar belakang", [s("～んですが", "reason")]),
      formulaRow("Bagaimana", [s("どう", "question")]),
      formulaRow("Sebaiknya melakukan", [s("したらいいですか", "predicate")]),
    ],
  },
  "45:3": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Tindakan yang sudah dilakukan", [s("V bentuk て", "action")]),
      formulaRow("Selesai/penyesalan", [s("しまいます／しまいました", "predicate")]),
      formulaRow("Fungsi", [s("tuntas／kejadian tidak diinginkan", "relation")]),
    ],
  },
  "46:0": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Tepat akan mulai", [s("V bentuk kamus", "action"), s(" + ところです", "time")]),
      formulaRow("Sedang berlangsung", [s("Vている", "action"), s(" + ところです", "time")]),
      formulaRow("Baru saja selesai", [s("Vた", "action"), s(" + ところです", "time")]),
    ],
  },
  "46:1": {
    exampleRole: "time",
    formulaRows: [
      formulaRow("Tindakan yang baru selesai", [s("V bentuk た", "action")]),
      formulaRow("Baru saja", [s(" + ばかりです", "time")]),
      formulaRow("Menerangkan kata benda", [s("Vたばかりの + N", "modifier")]),
    ],
  },
  "46:2": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Kata kerja／[KS-i]", [s("bentuk biasa", "predicate")]),
      formulaRow("[KS-na]", [s("[KS-na] + な", "modifier")]),
      formulaRow("Kata benda", [s("KB + の", "subject")]),
      formulaRow("Dugaan beralasan", [s("はずです", "predicate")]),
    ],
  },
  "46:3": {
    exampleRole: "question",
    formulaRows: [
      formulaRow("Kata kerja／[KS-i]", [s("bentuk biasa", "predicate")]),
      formulaRow("[KS-na]", [s("[KS-na] + な", "modifier")]),
      formulaRow("Kata benda", [s("KB + の", "subject")]),
      formulaRow("Menyangkal kemungkinan", [s("はずがありません", "question")]),
    ],
  },
  "46:4": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Kesimpulan", [s("bentuk biasa + わけです", "predicate")]),
      formulaRow("Penyangkalan sebagian", [s("わけではありません", "relation")]),
      formulaRow("[KS-na]", [s("[KS-na] + なわけです", "predicate")]),
      formulaRow("Kata benda", [s("KB + なわけです", "predicate")]),
    ],
  },
  "47:0": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Kata kerja／[KS-i]", [
        s("bentuk biasa", "subject"),
        s(" + そうです", "predicate"),
      ]),
      formulaRow("[KS-na]", [
        s("[KS-na] + だ", "subject"),
        s(" + そうです", "predicate"),
      ]),
      formulaRow("Kata benda", [
        s("KB + だ", "subject"),
        s(" + そうです", "predicate"),
      ]),
      formulaRow("Dengan sumber informasi", [
        s("～によると + kalimat bentuk biasa + そうです", "predicate"),
      ]),
    ],
  },
  "47:1": {
    exampleRole: "reason",
    formulaRows: [
      formulaRow("Bukti/keadaan", [s("bentuk biasa", "predicate")]),
      formulaRow("[KS-na]", [s("[KS-na] + な", "modifier")]),
      formulaRow("Kata benda", [s("KB + の", "subject")]),
      formulaRow("Dugaan berdasarkan bukti", [s("ようです", "relation")]),
    ],
  },
  "47:2": {
    exampleRole: "predicate",
    formulaRows: [
      formulaRow("Dari lokasi／sumber", [
        s("lokasi／sumber + から + 音／声／におい", "subject"),
        s(" + が + します", "predicate"),
      ]),
      formulaRow("Mengenai benda／topik", [
        s("KB + は + におい／味／感じ", "subject"),
        s(" + が + します", "predicate"),
      ]),
    ],
  },
  "47:3": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Kabar/ciri yang menjadi dasar", [s("N／bentuk biasa", "predicate")]),
      formulaRow("Kesan/informasi tidak langsung", [s("らしいです", "relation")]),
    ],
  },
  "47:4": {
    exampleRole: "relation",
    formulaRows: [
      formulaRow("Kemiripan atau dugaan", [s("N／bentuk biasa", "predicate")]),
      formulaRow("Ungkapan percakapan", [s("みたいです", "relation")]),
      formulaRow("Keterangan cara", [s("N + みたいに + V", "method")]),
    ],
  },
  "48:0": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 書きます", [s("書きます", "action"), s(" → "), s("書き", "action"), s(" → "), s("書かせる。", "predicate")]),
      formulaRow("Contoh pembentukan: 読みます", [s("読みます", "action"), s(" → "), s("読み", "action"), s(" → "), s("読ませる。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べます", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べさせる。", "predicate")]),
      formulaRow("Contoh pembentukan: 来ます", [s("来ます", "action"), s(" → "), s("来させる。", "predicate")]),
      formulaRow("Kelompok I", [s("pangkal baris い → baris あ + せる", "action")]),
      formulaRow("Kelompok II", [s("pangkal ます + させる", "action")]),
      formulaRow("Kelompok III", [s("します → させる ／ 来ます → 来させる", "action")]),
      formulaRow("Makna", [s("menyuruh／mengizinkan", "relation")]),
    ],
    formulaTables: [MINNA_CAUSATIVE_FORM_TABLE],
  },
  "48:1": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Rumus inti", [
        s("KK bentuk kausatif", "action"),
        s(" + て + ", "relation"),
        s("いただけませんか／ください", "polite"),
      ]),
    ],
    formulaTables: [MINNA_CAUSATIVE_REQUEST_TABLE],
  },
  "48:2": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 書きます", [s("書きます", "action"), s(" → "), s("書き", "action"), s(" → "), s("書かせられる。", "predicate")]),
      formulaRow("Contoh pembentukan: 読みます", [s("読みます", "action"), s(" → "), s("読み", "action"), s(" → "), s("読まされる。", "predicate")]),
      formulaRow("Contoh pembentukan: 食べます", [s("食べます", "action"), s(" → "), s("食べ", "action"), s(" → "), s("食べさせられる。", "predicate")]),
      formulaRow("Contoh pembentukan: 来ます", [s("来ます", "action"), s(" → "), s("来させられる。", "predicate")]),
      formulaRow("Rumus inti", [
        s("KB1 は", "topic"),
        s(" + KB2 に", "subject"),
        s(" + KK bentuk kausatif-pasif", "action"),
      ]),
    ],
    formulaTables: [MINNA_CAUSATIVE_PASSIVE_FORM_TABLE],
  },
  "49:0": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Meninggikan tindakan orang lain", [s("尊敬語 (sonkeigo)", "polite")]),
      formulaRow("Bentuk produktif", [s("Vれる／られる", "action"), s("お／ご～になります", "action")]),
      formulaRow("Kata kerja khusus", [s("いらっしゃる／召し上がる など", "action")]),
      formulaRow("Permintaan hormat", [s("お／ご～ください", "question")]),
    ],
  },
  "49:1": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Kelompok I", [s("a-row + れる", "action")]),
      formulaRow("Kelompok II", [s("hilangkan る + られる", "action")]),
      formulaRow("Kelompok III", [s("する → される ／ 来る → 来られる", "action")]),
      formulaRow("Tindakan orang yang dihormati", [s("Vれる／られる", "polite")]),
    ],
    formulaTables: [MINNA_PASSIVE_FORM_TABLE],
  },
  "49:2": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Contoh pembentukan: 読む", [s("読みます", "action"), s(" → "), s("読み", "action"), s(" → "), s("お読みになります。", "predicate")]),
      formulaRow("Contoh pembentukan: 書く", [s("書きます", "action"), s(" → "), s("書き", "action"), s(" → "), s("お書きになります。", "predicate")]),
      formulaRow("Contoh pembentukan: 帰る", [s("帰ります", "action"), s(" → "), s("帰り", "action"), s(" → "), s("お帰りになります。", "predicate")]),
      formulaRow("Kata kerja Jepang", [
        s("お + KKp", "action"),
        s(" + になります", "polite"),
      ]),
      formulaRow("Kata benda verbal", [
        s("ご + KB turunan kata kerja", "action"),
        s(" + になります／なさいます", "polite"),
      ]),
    ],
    formulaTables: [MINNA_HONORIFIC_FORM_TABLE],
  },
  "49:3": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Pergi／datang／berada", [s("いらっしゃいます", "polite")]),
      formulaRow("Makan／minum", [s("召し上がります", "polite")]),
      formulaRow("Berkata／melihat／melakukan", [s("おっしゃいます／ご覧になります／なさいます", "polite")]),
      formulaRow("Mengetahui／tidur", [s("ご存じです／お休みになります", "polite")]),
    ],
    formulaTables: [MINNA_SPECIAL_HONORIFIC_TABLE],
  },
  "49:4": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Contoh pembentukan: 待つ", [s("待ちます", "action"), s(" → "), s("待ち", "action"), s(" → "), s("お待ちください。", "predicate")]),
      formulaRow("Contoh pembentukan: 読む", [s("読みます", "action"), s(" → "), s("読み", "action"), s(" → "), s("お読みください。", "predicate")]),
      formulaRow("Contoh pembentukan: 座る", [s("座ります", "action"), s(" → "), s("座り", "action"), s(" → "), s("お座りください。", "predicate")]),
      formulaRow("Kata kerja Jepang", [s("お + Vます-stem", "action")]),
      formulaRow("Kata benda turunan kata kerja", [s("ご + N verbal", "action")]),
      formulaRow("Permintaan hormat", [s(" + ください", "polite")]),
    ],
    formulaTables: [MINNA_HONORIFIC_REQUEST_TABLE],
  },
  "50:0": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Merendahkan tindakan diri/kelompok sendiri", [s("謙譲語 (kenjougo)", "polite")]),
      formulaRow("Bentuk umum", [s("お／ご～します／いたします", "action")]),
      formulaRow("Kata kerja khusus", [s("参ります／伺います／拝見します など", "action")]),
    ],
  },
  "50:1": {
    exampleRole: "action",
    formulaRows: [
      formulaRow("Contoh pembentukan: 待つ", [s("待ちます", "action"), s(" → "), s("待ち", "action"), s(" → "), s("お待ちします。", "predicate")]),
      formulaRow("Contoh pembentukan: 読む", [s("読みます", "action"), s(" → "), s("読み", "action"), s(" → "), s("お読みします。", "predicate")]),
      formulaRow("Contoh pembentukan: 確認する", [s("確認します", "action"), s(" → "), s("ご確認します。", "predicate")]),
      formulaRow("Kata kerja Jepang", [s("お + Vます-stem", "action")]),
      formulaRow("Kata benda turunan kata kerja", [s("ご + N verbal", "action")]),
      formulaRow("Tindakan pembicara", [s(" + します", "polite")]),
    ],
    formulaTables: [MINNA_HUMBLE_FORM_TABLE],
  },
  "50:2": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Pergi／datang", [s("参ります", "polite")]),
      formulaRow("Berkata／melihat／bertanya", [s("申します／拝見します／伺います", "polite")]),
      formulaRow("Bertemu／melakukan", [s("お目にかかります／いたします", "polite")]),
      formulaRow("Mengetahui", [s("存じております", "polite")]),
    ],
    formulaTables: [MINNA_SPECIAL_HUMBLE_TABLE],
  },
  "50:3": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Keberadaan/ketersediaan", [s("N が／場所に + ございます", "predicate")]),
      formulaRow("Pernyataan identitas", [s("N + でございます", "polite")]),
      formulaRow("Konfirmasi halus", [s("でよろしいでしょうか", "question")]),
    ],
  },
  "50:4": {
    exampleRole: "polite",
    formulaRows: [
      formulaRow("Kata kerja Jepang", [s("お + Vます-stem", "action")]),
      formulaRow("Kata benda turunan kata kerja", [s("ご + N verbal", "action")]),
      formulaRow("Bentuk rendah hati sangat formal", [s(" + いたします", "polite")]),
    ],
    formulaTables: [MINNA_HUMBLE_FORM_TABLE],
  },
};

function getMinnaSupplementalExampleTargets(
  key: string,
  examples: MinnaVisualExampleSource[],
): MinnaHighlightTarget[] {
  // Bab 11 pola durasi memakai istilah <periode> dalam rumus, bukan kata Jepang
  // yang bisa dicocokkan langsung. Ambil penanda durasi dari contoh aslinya.
  if (key !== "11:3") return [];

  const targets = new Map<string, MinnaHighlightTarget>();
  const durationPattern =
    /(?:どのくらい|どれくらい|何時間|何分|何週間|何か月|[一二三四五六七八九十百0-9]+(?:時間|分|秒|週間|週|か月|ヶ月|ヵ月|日間|年間|年|日))/gu;

  for (const example of examples) {
    const visible = (example.kanji ?? "")
      .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/giu, "")
      .replace(/<[^>]*>/gu, "")
      .replace(/\s+/gu, "")
      .normalize("NFC");
    for (const match of visible.matchAll(durationPattern)) {
      const text = match[0];
      const role: GrammarRole = /^(?:どのくらい|どれくらい|何)/u.test(text)
        ? "question"
        : "time";
      targets.set(text, { text, role, priority: 120 });
    }
  }

  return [...targets.values()].sort((a, b) => b.text.length - a.text.length);
}

function inferMinnaExampleRole(bab: number, pattern: string): GrammarRole {
  const text = pattern.toLowerCase();
  if (/(jumlah|penghitung|frekuensi|durasi|waktu tempuh|ぐらい|だけ)/i.test(text)) return "quantity";
  if (/(perband|ほど|より|どちら|いちばん)/i.test(text)) return "relation";
  if (/(tujuan|pergi|datang|pulang)/i.test(text)) return "destination";
  if (/(izin|larangan|permintaan|bentuk te|てください)/i.test(text)) return "action";
  if (/(keinginan|ingin|ほしい|たい)/i.test(text)) return "object";
  if (/(sifat|deskripsi|modifier)/i.test(text)) return "modifier";
  return bab >= 15 ? "subject" : "action";
}

/**
 * Visual untuk pola Minna no Nihongo. Bab 1–10 memakai pemetaan detail yang
 * sudah disusun manual. Bab 11+ memiliki rumus berwarna dan contoh yang
 * diwarnai langsung dari data bab, sehingga penambahan contoh tidak perlu
 * disalin lagi ke file visual.
 */

/**
 * Mode pasangan kata per kata untuk Bab 1.
 * pairId yang sama menghubungkan satu unit Jepang dengan padanan Indonesianya.
 * Partikel sengaja dimasukkan ke segmen kata sebelumnya (mis. 私は, IMCの, 私も).
 */
const pairWord = (
  id: number,
  text: string,
  role: GrammarRole,
  note?: string,
): GrammarColorSegment => ({
  text,
  role,
  pairId: `word-${id}`,
  whole: true,
  ...(note ? { note } : {}),
});

const translationComplement = (text: string, note: string): GrammarColorSegment => ({
  text,
  role: "complement",
  whole: true,
  note,
});

const formulaToken = (text: string, role: GrammarRole, pairId?: number): GrammarColorSegment => ({
  text,
  role,
  whole: true,
  ...(pairId ? { pairId: `word-${pairId}` } : {}),
});

const FORMULA_PLUS: GrammarColorSegment = { text: " + " };
const FORMULA_ALTERNATIVE: GrammarColorSegment = { text: " ／ " };

const MINNA_WORD_LEVEL_VISUALS: Record<string, GrammarPatternVisual> = {
  "1:0": {
    formulaSegments: [
      formulaToken("KB1 は", "topic", 1),
      FORMULA_PLUS,
      formulaToken("KB2", "predicate", 2),
      FORMULA_PLUS,
      formulaToken("です。", "polite", 3),
    ],
    formulaAlign: "center",
    examples: [
      example(
        [
          pairWord(1, "<ruby>私<rt>わたし</rt></ruby>は", "topic"),
          pairWord(2, "<ruby>学生<rt>がくせい</rt></ruby>", "predicate"),
          pairWord(3, "です。", "polite"),
        ],
        [
          pairWord(1, "Saya", "topic"),
          pairWord(3, "adalah", "polite"),
          pairWord(2, "pelajar.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "ミラーさんは", "topic"),
          pairWord(2, "<ruby>会社員<rt>かいしゃいん</rt></ruby>", "predicate"),
          pairWord(3, "です。", "polite"),
        ],
        [
          pairWord(1, "Miller", "topic"),
          pairWord(3, "adalah", "polite"),
          pairWord(2, "karyawan perusahaan.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "サントスさんは", "topic"),
          pairWord(2, "ブラジル<ruby>人<rt>じん</rt></ruby>", "predicate"),
          pairWord(3, "です。", "polite"),
        ],
        [
          pairWord(1, "Santos", "topic"),
          pairWord(3, "adalah", "polite"),
          pairWord(2, "orang Brasil.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>田中<rt>たなか</rt></ruby>さんは", "topic"),
          pairWord(2, "<ruby>医者<rt>いしゃ</rt></ruby>", "predicate"),
          pairWord(3, "です。", "polite"),
        ],
        [
          pairWord(1, "Tanaka", "topic"),
          pairWord(3, "adalah", "polite"),
          pairWord(2, "dokter.", "predicate"),
        ],
      ),
    ],
  },
  "1:1": {
    formulaChoice: {
      prefix: [formulaToken("KB1 は", "topic", 1), FORMULA_PLUS],
      shared: [formulaToken("KB2", "predicate", 2)],
      alternatives: [
        [formulaToken("じゃありません。", "predicate", 3)],
        [formulaToken("ではありません。", "predicate", 3)],
      ],
    },
    examples: [
      example(
        [
          pairWord(1, "<ruby>私<rt>わたし</rt></ruby>は", "topic"),
          pairWord(2, "<ruby>先生<rt>せんせい</rt></ruby>", "predicate"),
          pairWord(3, "じゃありません。", "predicate"),
        ],
        [
          pairWord(1, "Saya", "topic"),
          pairWord(3, "bukan", "predicate"),
          pairWord(2, "guru.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "ミラーさんは", "topic"),
          pairWord(2, "<ruby>医者<rt>いしゃ</rt></ruby>", "predicate"),
          pairWord(3, "ではありません。", "predicate"),
        ],
        [
          pairWord(1, "Miller", "topic"),
          pairWord(3, "bukan", "predicate"),
          pairWord(2, "dokter.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "サントスさんは", "topic"),
          pairWord(2, "<ruby>医者<rt>いしゃ</rt></ruby>", "predicate"),
          pairWord(3, "じゃありません。", "predicate"),
        ],
        [
          pairWord(1, "Santos", "topic"),
          pairWord(3, "bukan", "predicate"),
          pairWord(2, "dokter.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>私<rt>わたし</rt></ruby>は", "topic"),
          pairWord(2, "<ruby>会社員<rt>かいしゃいん</rt></ruby>", "predicate"),
          pairWord(3, "じゃありません。", "predicate"),
        ],
        [
          pairWord(1, "Saya", "topic"),
          pairWord(3, "bukan", "predicate"),
          pairWord(2, "karyawan perusahaan.", "predicate"),
        ],
      ),
    ],
  },
  "1:2": {
    formulaSegments: [
      formulaToken("KB1 は", "topic", 1),
      FORMULA_PLUS,
      formulaToken("KB2", "predicate", 2),
      FORMULA_PLUS,
      formulaToken("ですか。", "qmark", 3),
    ],
    formulaAlign: "center",
    examples: [
      example(
        [
          pairWord(1, "ミラーさんは", "topic"),
          pairWord(2, "<ruby>会社員<rt>かいしゃいん</rt></ruby>", "predicate"),
          pairWord(
            3,
            "ですか。",
            "qmark",
            "ですか menutup kalimat sopan sekaligus menandai pertanyaan. Dalam bahasa Indonesia, padanannya biasanya dipindahkan ke awal kalimat sebagai kata “Apakah”.",
          ),
        ],
        [
          pairWord(3, "Apakah", "qmark"),
          pairWord(1, "Miller", "topic"),
          pairWord(2, "karyawan perusahaan?", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "はい、", "question"),
          pairWord(2, "そう", "predicate"),
          pairWord(3, "です。", "polite"),
        ],
        [
          pairWord(1, "Ya,", "question"),
          pairWord(2, "benar.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "いいえ、", "question"),
          pairWord(2, "<ruby>会社員<rt>かいしゃいん</rt></ruby>", "predicate"),
          pairWord(3, "じゃありません。", "predicate"),
        ],
        [
          pairWord(1, "Tidak,", "question"),
          translationComplement(
            "Miller",
            "Nama “Miller” tidak diulang dalam kalimat Jepang kedua karena sudah jelas dari pertanyaan sebelumnya. Terjemahan Indonesia menambahkannya agar subjek yang dimaksud tetap jelas.",
          ),
          pairWord(3, "bukan", "predicate"),
          pairWord(2, "karyawan perusahaan.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>山田<rt>やまだ</rt></ruby>さんは", "topic"),
          pairWord(2, "<ruby>学生<rt>がくせい</rt></ruby>", "predicate"),
          pairWord(3, "ですか。", "qmark"),
        ],
        [
          pairWord(3, "Apakah", "qmark"),
          pairWord(1, "Yamada", "topic"),
          pairWord(2, "pelajar?", "predicate"),
        ],
      ),
    ],
  },
  "1:3": {
    formulaSegments: [
      formulaToken("KB1 は", "topic", 1),
      FORMULA_PLUS,
      formulaToken("KB2 の", "relation"),
      FORMULA_PLUS,
      formulaToken("KB3", "predicate", 3),
      FORMULA_PLUS,
      formulaToken("です。", "polite", 4),
    ],
    formulaAlign: "center",
    examples: [
      example(
        [
          pairWord(1, "ミラーさんは", "topic"),
          pairWord(2, "IMCの", "relation"),
          pairWord(3, "<ruby>社員<rt>しゃいん</rt></ruby>", "predicate"),
          pairWord(4, "です。", "polite"),
        ],
        [
          pairWord(1, "Miller", "topic"),
          pairWord(4, "adalah", "polite"),
          pairWord(3, "karyawan", "predicate"),
          pairWord(2, "IMC.", "relation"),
        ],
      ),
      example(
        [
          pairWord(1, "ワットさんは", "topic"),
          pairWord(2, "<ruby>大学<rt>だいがく</rt></ruby>の", "relation"),
          pairWord(3, "<ruby>先生<rt>せんせい</rt></ruby>", "predicate"),
          pairWord(4, "です。", "polite"),
        ],
        [
          pairWord(1, "Wat", "topic"),
          pairWord(4, "adalah", "polite"),
          pairWord(3, "dosen", "predicate"),
          pairWord(2, "di universitas.", "relation"),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>私<rt>わたし</rt></ruby>は", "topic"),
          pairWord(2, "<ruby>東京大学<rt>とうきょうだいがく</rt></ruby>の", "relation"),
          pairWord(3, "<ruby>学生<rt>がくせい</rt></ruby>", "predicate"),
          pairWord(4, "です。", "polite"),
        ],
        [
          pairWord(1, "Saya", "topic"),
          pairWord(3, "mahasiswa", "predicate"),
          pairWord(2, "Universitas Tokyo.", "relation"),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>木村<rt>きむら</rt></ruby>さんは", "topic"),
          pairWord(2, "<ruby>銀行<rt>ぎんこう</rt></ruby>の", "relation"),
          pairWord(3, "<ruby>社員<rt>しゃいん</rt></ruby>", "predicate"),
          pairWord(4, "です。", "polite"),
        ],
        [
          pairWord(1, "Kimura", "topic"),
          pairWord(4, "adalah", "polite"),
          pairWord(3, "karyawan", "predicate"),
          pairWord(2, "bank.", "relation"),
        ],
      ),
    ],
  },
  "1:4": {
    formulaSegments: [
      formulaToken("KB1 は", "topic", 1),
      FORMULA_PLUS,
      formulaToken("KB2", "predicate", 2),
      FORMULA_PLUS,
      formulaToken("です。", "polite", 3),
      FORMULA_ALTERNATIVE,
      formulaToken("KB3 も", "topic", 4),
      FORMULA_PLUS,
      formulaToken("KB2", "predicate", 5),
      FORMULA_PLUS,
      formulaToken("です。", "polite", 6),
    ],
    formulaAlign: "center",
    examples: [
      example(
        [
          pairWord(1, "サントスさんは", "topic"),
          pairWord(2, "<ruby>会社員<rt>かいしゃいん</rt></ruby>", "predicate"),
          pairWord(3, "です。", "polite"),
          pairWord(4, "ミラーさんも", "topic"),
          pairWord(5, "<ruby>会社員<rt>かいしゃいん</rt></ruby>", "predicate"),
          pairWord(6, "です。", "polite"),
        ],
        [
          pairWord(1, "Santos", "topic"),
          pairWord(3, "adalah", "polite"),
          pairWord(2, "karyawan perusahaan.", "predicate"),
          pairWord(4, "Miller juga", "topic"),
          pairWord(6, "adalah", "polite"),
          pairWord(5, "karyawan perusahaan.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>私<rt>わたし</rt></ruby>も", "topic"),
          pairWord(2, "インドネシア<ruby>人<rt>じん</rt></ruby>", "predicate"),
          pairWord(3, "です。", "polite"),
        ],
        [
          pairWord(1, "Saya juga", "topic"),
          pairWord(2, "orang Indonesia.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>山田<rt>やまだ</rt></ruby>さんは", "topic"),
          pairWord(2, "<ruby>先生<rt>せんせい</rt></ruby>", "predicate"),
          pairWord(3, "です。", "polite"),
          pairWord(4, "<ruby>木村<rt>きむら</rt></ruby>さんも", "topic"),
          pairWord(5, "<ruby>先生<rt>せんせい</rt></ruby>", "predicate"),
          pairWord(6, "です。", "polite"),
        ],
        [
          pairWord(1, "Yamada", "topic"),
          pairWord(3, "adalah", "polite"),
          pairWord(2, "guru.", "predicate"),
          pairWord(4, "Kimura juga", "topic"),
          pairWord(6, "adalah", "polite"),
          pairWord(5, "guru.", "predicate"),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>木村<rt>きむら</rt></ruby>さんも", "topic"),
          pairWord(2, "<ruby>日本人<rt>にほんじん</rt></ruby>", "predicate"),
          pairWord(3, "です。", "polite"),
        ],
        [
          pairWord(1, "Kimura juga", "topic"),
          pairWord(2, "orang Jepang.", "predicate"),
        ],
      ),
    ],
  },
  "1:5": {
    formulaRows: [
      {
        label: "Pernyataan",
        segments: [
          formulaToken("KB は", "topic", 1),
          FORMULA_PLUS,
          formulaToken("angka歳", "quantity", 2),
          FORMULA_PLUS,
          formulaToken("です。", "polite", 3),
        ],
      },
      {
        label: "Pertanyaan",
        segments: [
          formulaToken("KB は", "topic", 1),
          FORMULA_PLUS,
          formulaToken("何歳", "question", 2),
          FORMULA_PLUS,
          formulaToken("ですか。", "qmark", 3),
        ],
      },
      {
        label: "Lebih halus",
        segments: [
          formulaToken("おいくつ", "question", 2),
          FORMULA_PLUS,
          formulaToken("ですか。", "qmark", 3),
        ],
      },
    ],
    examples: [
      example(
        [
          pairWord(1, "<ruby>妹<rt>いもうと</rt></ruby>は", "topic"),
          pairWord(2, "<ruby>十歳<rt>じゅっさい</rt></ruby>", "quantity"),
          pairWord(3, "です。", "polite"),
        ],
        [
          pairWord(1, "Adik perempuan", "topic"),
          translationComplement(
            "saya",
            "Kata “saya” tidak tertulis sebagai kata tersendiri dalam kalimat Jepang. Terjemahan menambahkannya untuk memperjelas bahwa yang dimaksud adalah adik perempuan pembicara.",
          ),
          pairWord(3, "berumur", "polite"),
          pairWord(2, "sepuluh tahun.", "quantity"),
        ],
      ),
      example(
        [
          pairWord(1, "お<ruby>兄<rt>にい</rt></ruby>さんは", "topic"),
          pairWord(2, "<ruby>何歳<rt>なんさい</rt></ruby>ですか。", "question"),
        ],
        [
          pairWord(2, "Berapa umur", "question"),
          pairWord(1, "kakak laki-laki", "topic"),
          translationComplement(
            "Anda?",
            "Kata “Anda” ditambahkan sebagai sapaan sopan kepada lawan bicara. Bahasa Jepang menyampaikan kesopanan melalui お〜さん dan konteks, tanpa menyebut kata ganti “Anda” secara langsung.",
          ),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>二十歳<rt>はたち</rt></ruby>", "quantity"),
          pairWord(2, "です。", "polite"),
        ],
        [
          pairWord(2, "Berumur", "polite"),
          pairWord(1, "dua puluh tahun.", "quantity"),
        ],
      ),
      example(
        [
          pairWord(1, "<ruby>田中<rt>たなか</rt></ruby>さんは", "topic"),
          pairWord(2, "<ruby>二十五歳<rt>にじゅうごさい</rt></ruby>", "quantity"),
          pairWord(3, "です。", "polite"),
        ],
        [
          pairWord(1, "Tanaka", "topic"),
          pairWord(3, "berumur", "polite"),
          pairWord(2, "25 tahun.", "quantity"),
        ],
      ),
    ],
  },
};

export function getMinnaGrammarVisual(
  ...args: Parameters<typeof buildMinnaGrammarVisual>
): GrammarPatternVisual | undefined {
  const [bab, patternIndex, , pattern = ""] = args;
  const key = `${bab}:${patternIndex}`;
  const wordLevelVisual = MINNA_WORD_LEVEL_VISUALS[key];
  const rawSentenceBuild = getSentenceBuild(key);
  const sentenceBuild = composeSentenceBuild(rawSentenceBuild, { pattern });
  const withComposition = (visual: GrammarPatternVisual | undefined): GrammarPatternVisual | undefined => {
    if (!visual) return visual;
    let next: GrammarPatternVisual = sentenceBuild ? { ...visual, sentenceBuild } : visual;
    if (rawSentenceBuild) {
      const extraExamples = getSentenceBuildExamples(rawSentenceBuild, next.examples ?? []);
      if (extraExamples.length) {
        next = { ...next, examples: [...(next.examples ?? []), ...extraExamples] };
      }
    }
    return next;
  };
  if (wordLevelVisual) return withComposition(wordLevelVisual);

  let visual = buildMinnaGrammarVisual(...args);
  const [, , sources = []] = args;
  // Pemecahan per kata juga menimpa contoh manual Bab 1–10.
  if (visual?.examples) {
    visual = {
      ...visual,
      examples: visual.examples.map((current, index) => {
        const source = sources[index];
        return (source && getMinnaExampleColors(key, (source.kanji ?? "").trim(), (source.id ?? source.translation ?? "").trim())) || current;
      }),
    };
  }
  const formulaGuide = getFormulaGuide(key);
  if (formulaGuide) visual = { ...visual, formulaGuide };
  return withComposition(visual);
}
function buildMinnaGrammarVisual(
  bab: number,
  patternIndex: number,
  examples: MinnaVisualExampleSource[] = [],
  pattern = "",
  formula = "",
): GrammarPatternVisual | undefined {
  const key = `${bab}:${patternIndex}`;
  const existing = MINNA_GRAMMAR_VISUALS[key];
  const config = MINNA_ADDITIONAL_VISUALS[key];
  const role = config?.exampleRole ?? inferMinnaExampleRole(bab, pattern);
  const targets = config
    ? [...getMinnaHighlightTargets(pattern, config), ...getMinnaSupplementalExampleTargets(key, examples)]
    : [];
  // Partikel dan penanda bentuk tunggal yang menyusun pola (は／が／を／て／し)
  // tetap perlu disorot pada contoh, bukan hanya pada tampilan rumus.
  const exampleTargets = targets;
  // Warna utama terjemahan ditentukan oleh peran pola, bukan token pertama
  // yang kebetulan muncul di contoh (misalnya あります dapat mengalahkan pola jumlah).
  const primaryRole = role;
  const meaningTargets = getIndonesianMeaningTargets(pattern, primaryRole);
  const visualExamples = examples.map((item, exampleIndex) => {
    // Sorot penanda pola pada kalimat Jepang dan padanan maknanya di bahasa Indonesia.
    const japanese = (item.kanji ?? "").trim();
    const translation = (item.id ?? item.translation ?? "").trim();
    const annotated = getMinnaExampleColors(key, japanese, translation);
    if (annotated) return annotated;
    // Segmentasi manual (jika ada) diprioritaskan agar kalimat dan terjemahan
    // terpecah per peran seperti di Bab 1–10; selain itu pakai pewarnaan otomatis.
    const manual = MANUAL_EXAMPLE_SEGMENTS[`${key}:${exampleIndex}`];
    const manualJapanese = applyManualSegments(japanese, manual?.jp, "full");
    const manualTranslation = applyManualSegments(translation, manual?.id, "prefix");
    return example(
      // Jangan mewarnai seluruh kalimat sebagai fallback ketika token pola tidak ditemukan.
      manualJapanese ?? (japanese ? highlightHtmlWithTargets(japanese, exampleTargets) : []),
      manualTranslation ?? (translation ? highlightHtmlWithTargets(translation, meaningTargets) : []),
    );
  });

  // Preserve manually segmented visuals, then automatically color any
  // additional examples appended to an existing Bab 1–10 pattern.
  if (existing) {
    const manualExamples = existing.examples ?? [];
    if (manualExamples.length >= visualExamples.length) return existing;
    return {
      ...existing,
      examples: [
        ...manualExamples,
        ...visualExamples.slice(manualExamples.length),
      ],
    };
  }

  if (bab <= 10) return undefined;
  if (!config && visualExamples.length === 0 && !formula.trim()) return undefined;

  const visualConfig: GrammarPatternVisual = {};
  // Gunakan notasi Indonesia yang sama dengan Bab 1–10:
  // N → KB (kata benda), V → KK (kata kerja).
  if (config?.formulaRows?.length) {
    visualConfig.formulaRows = config.formulaRows.map((row) => ({
      ...row,
      label: normalizeMinnaFormulaLabel(row.label),
      segments: normalizeMinnaFormulaSegments(row.segments),
    }));
  } else if (config?.formulaChoice) {
    visualConfig.formulaChoice = {
      prefix: normalizeMinnaFormulaSegments(config.formulaChoice.prefix),
      shared: normalizeMinnaFormulaSegments(config.formulaChoice.shared),
      alternatives: config.formulaChoice.alternatives.map(normalizeMinnaFormulaSegments),
    };
  } else if (config?.formulaSegments?.length) {
    visualConfig.formulaSegments = normalizeMinnaFormulaSegments(config.formulaSegments);
    visualConfig.formulaAlign = config.formulaAlign ?? "start";
  } else if (formula.trim()) {
    // Fallback juga memakai notasi Indonesia agar konsisten dengan rumus manual.
    visualConfig.formulaRows = makeMinnaFormulaRows(formula, targets, role).map((row) => ({
      ...row,
      label: normalizeMinnaFormulaLabel(row.label),
      segments: normalizeMinnaFormulaSegments(row.segments),
    }));
  }
  if (config?.formulaTables?.length) visualConfig.formulaTables = config.formulaTables;
  if (config?.explanations) visualConfig.explanations = config.explanations;
  return {
    ...visualConfig,
    examples: visualExamples,
  };
}

export const IRODORI_PREINTERMEDIATE_1_VISUALS: GrammarPatternVisual[] = [
  {
    formulaSegments: [s(" KB", "topic"), s(" でしたっけ？", "question"), s(" ／ "), s(" Kalimat biasa", "topic"), s(" んでしたっけ？", "question")],
    examples: [
      example(
        [
          {text:"フットサル",role:"topic"},
          {text:"って",role:"topic"},
          {text:"、何",role:"question"},
          {text:"でしたっけ？",role:"question"},
          {text:"<br />"},
          {text:"イベントは",role:"topic"},
          {text:"、日曜日",role:"time"},
          {text:"でしたっけ？",role:"question"},
        ],
        [
          {text:"Futsal",role:"topic"},
          {text:" itu apa, ya?",role:"question"},
          {text:"<br />"},
          {text:"Acaranya",role:"topic"},
          {text:" hari Minggu",role:"time"},
          {text:", ya?",role:"question"},
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {role:"question",title:"Oranye — Memastikan kembali informasi",
        text:"でしたっけ？ dipakai ketika kita pernah mendengar atau mengetahui sesuatu, tetapi ingin mengingat atau memastikan kembali informasinya."},
    ],
  },
  {
    formulaSegments: [s(" KK-kamus", "action"), s(" ことに なりました。", "action"), s(" ／ "), s(" KK-ない", "action"), s(" ことに なりました。", "action")],
    examples: [
      example(
        [
          {text:"来月",role:"time"},
          {text:"、学校のイベント",role:"object"},
          {text:"に",role:"object"},
          {text:"参加することになりました。",role:"action"},
          {text:"<br />"},
          {text:"雨のため、",role:"reason"},
          {text:"試合は",role:"topic"},
          {text:"行わないことになりました。",role:"action"},
        ],
        [
          {text:"Bulan depan",role:"time"},
          { text: " saya", role: "complement" }, { text: " jadi ikut acara sekolah.", role: "action" },
          {text:"<br />"},
          {text:"Karena hujan,",role:"relation"},
          {text:" pertandingan",role:"topic"},
          {text:" diputuskan tidak diadakan.",role:"action"},
        ],
      ),
    ],
    explanations: [
      {role:"time",title:"Biru — Keterangan waktu",
        text:"来月 (らいげつ = bulan depan) menunjukkan kapan rencana itu akan dilakukan."},
      TOPIC_NOTE,
      {role:"reason",title:"Krem — Penanda alasan",
        text:"雨のため berarti karena hujan. Bagian ini menjelaskan alasan di balik keputusan."},
      {role:"action",title:"Hijau — Keputusan atau rencana",
        text:"V-ることになりました menyampaikan bahwa sesuatu sudah diputuskan akan dilakukan. V-ないことになりました menyatakan keputusan untuk tidak melakukannya."},
    ],
  },
  {
    formulaSegments: [s(" KK-て", "action"), s(" くれませんか？", "question")],
    examples: [
      example(
        [
          {text:"よかったら、",role:"modifier"},
          {text:"いっしょに",role:"relation"},
          {text:"見に来て",role:"action"},
          {text:"くれませんか？",role:"question"},
          {text:"<br />"},
          {text:"イベントの時間",role:"object"},
          {text:"を",role:"object"},
          {text:"教えて",role:"action"},
          {text:"くれませんか？",role:"question"},
        ],
        [
          {text:"Kalau berkenan,",role:"modifier"},
          {text:" maukah kamu",role:"question"},
          {text:" datang menonton",role:"action"},
          {text:" bersama saya?",role:"relation"},
          {text:"<br />"},
          {text:"Bisakah kamu",role:"question"},
          {text:" memberi tahu saya",role:"action"},
          {text:" waktu acaranya?",role:"object"},
        ],
      ),
    ],
    explanations: [
      {role:"action",title:"Hijau — Tindakan yang diminta",
        text:"Kata kerja bentuk て menunjukkan tindakan yang kita minta dilakukan oleh orang lain."},
      {role:"question",title:"Oranye — Permintaan sopan",
        text:"くれませんか？ membuat permintaan terdengar sopan, dengan makna apakah lawan bicara bersedia membantu atau melakukan sesuatu untuk kita."},
    ],
  },
];

export const IRODORI_STARTER_2_VISUAL: GrammarPatternVisual = {
  formulaSegments: [s(" KB1", "topic"), s(" は", "topic"), s(" KB2", "method"), s(" で", "method"), s(" 何と", "question"), s(" 言いますか。", "action")],
  examples: [
    {
      japanese: [
        { text: "これは", role: "topic" },
        { text: "日本語", role: "method" },
        { text: "で", role: "method" },
        { text: "何と", role: "question" },
        { text: "言いますか？", role: "action" },
      ],
      translation: [
        { text: "Ini", role: "topic" },
        { text: " dalam bahasa Jepang", role: "method" },
        { text: " disebut", role: "action" },
        { text: " apa?", role: "question" },
      ],
    },
  ],
  explanations: [
    {
      role: "topic",
      title: "Ungu — Penanda topik",
      text: "Partikel は menunjukkan bahwa これ (ini), yaitu benda yang sedang ditunjuk, menjadi topik pembicaraan.",
    },
    {
      role: "method",
      title: "Amber — Bahasa atau cara yang digunakan",
      text: "日本語 (にほんご = bahasa Jepang) + で menunjukkan bahasa yang dipakai untuk menyebut sesuatu. Dalam pola ini, で berfungsi sebagai penanda cara atau sarana.",
    },
    {
      role: "question",
      title: "Oranye — Kata tanya",
      text: "何と (なんと) menanyakan kata atau ungkapan apa yang digunakan.",
    },
    {
      role: "action",
      title: "Hijau — Kegiatan mengatakan",
      text: "言いますか (いいますか) berasal dari kata kerja 言う (いう = mengatakan) dalam bentuk sopan untuk bertanya.",
    },
  ],
};