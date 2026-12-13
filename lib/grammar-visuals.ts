import type { GrammarColorSegment, GrammarPatternVisual, GrammarRole } from "@/components/GrammarPatternDisplay";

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
  title: "Hijau — Informasi tentang topik",
  text: "Bagian ini memberikan informasi tentang topik. Pada pola ini, kata benda menjelaskan identitas atau status, sedangkan です membuat pernyataannya terdengar sopan.",
};

export const MINNA_GRAMMAR_VISUALS: Record<string, GrammarPatternVisual> = {
  "1:0": {
    formulaSegments: [
      s("[Topik/orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[identitas, profesi, negara, atau status]", "predicate"),
      s(" + "),
      s("です。", "predicate"),
    ],
    examples: [
      example(
        [
          { text: "私", role: "topic" },
          { text: "は", role: "topic" },
          { text: "学生", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Saya", role: "topic" },
          { text: " pelajar.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "ミラーさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " adalah karyawan perusahaan.", role: "predicate" },
        ],
      ),
      example(
        [
          { text: "サントスさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "ブラジル人", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Santos", role: "topic" },
          { text: " adalah orang Brasil.", role: "predicate" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {
        role: "predicate",
        title: "Hijau — Identitas atau keterangan",
        text: "学生 (がくせい = pelajar), 会社員 (かいしゃいん = karyawan perusahaan), dan ブラジル人 (ブラジルじん = orang Brasil) adalah informasi tentang topik.",
      },
    ],
  },
  "1:1": {
    formulaSegments: [
      s("[Topik/orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[identitas yang disangkal]", "predicate"),
      s(" + "),
      s("じゃありません。／ではありません。", "predicate"),
    ],
    examples: [
      example(
        [
          { text: "私", role: "topic" },
          { text: "は", role: "topic" },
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
          { text: "ミラーさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "医者", role: "predicate" },
          { text: "ではありません。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " bukan dokter.", role: "predicate" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {
        role: "predicate",
        title: "Hijau — Identitas yang disangkal",
        text: "Bagian hijau adalah identitas yang dinyatakan tidak benar. じゃありません dan ではありません sama-sama bentuk negatif sopan; ではありません terasa lebih formal.",
      },
    ],
  },
  "1:2": {
    formulaSegments: [
      s("[Topik/orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[identitas yang ditanyakan]", "predicate"),
      s(" + "),
      s("です", "predicate"),
      s(" + "),
      s("か。", "question"),
    ],
    examples: [
      example(
        [
          { text: "ミラーさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です", role: "predicate" },
          { text: "か。", role: "question" },
        ],
        [
          { text: "Apakah Miller", role: "topic" },
          { text: " karyawan perusahaan?", role: "predicate" },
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
          { text: "Miller bukan karyawan perusahaan.", role: "predicate" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      PREDICATE_NOTE,
      {
        role: "question",
        title: "Jingga — Penanda pertanyaan",
        text: "Partikel か di akhir kalimat mengubah pernyataan sopan menjadi pertanyaan. Urutan bagian kalimat tetap sama.",
      },
    ],
  },
  "1:3": {
    formulaSegments: [
      s("[Topik/orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[lembaga atau kelompok]", "relation"),
      s(" + "),
      s("の", "relation"),
      s(" + "),
      s("[jabatan atau status]", "relation"),
      s(" + "),
      s("です。", "predicate"),
    ],
    examples: [
      example(
        [
          { text: "ミラーさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "IMC", role: "relation" },
          { text: "の", role: "relation" },
          { text: "社員", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Miller", role: "topic" },
          { text: " adalah karyawan IMC.", role: "relation" },
        ],
      ),
      example(
        [
          { text: "ワットさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "大学", role: "relation" },
          { text: "の", role: "relation" },
          { text: "先生", role: "relation" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Wat", role: "topic" },
          { text: " adalah dosen di universitas.", role: "relation" },
        ],
      ),
    ],
    explanations: [
      TOPIC_NOTE,
      {
        role: "relation",
        title: "Merah muda — Hubungan atau afiliasi",
        text: "の menghubungkan dua kata benda. Di sini, IMC atau 大学 (だいがく = universitas) adalah lembaganya, sedangkan 社員 (しゃいん = karyawan) atau 先生 (せんせい = pengajar) menjelaskan status orang tersebut.",
      },
    ],
  },
  "1:4": {
    formulaSegments: [
      s("[Topik pertama]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[keterangan]", "predicate"),
      s(" + です。  "),
      s("[Topik kedua]", "topic"),
      s(" + "),
      s("も", "topic"),
      s(" + "),
      s("[keterangan yang sama]", "predicate"),
      s(" + です。"),
    ],
    examples: [
      example(
        [
          { text: "サントスさん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
          { text: " ミラーさん", role: "topic" },
          { text: "も", role: "topic" },
          { text: "会社員", role: "predicate" },
          { text: "です。", role: "predicate" },
        ],
        [
          { text: "Santos", role: "topic" },
          { text: " adalah karyawan perusahaan. ", role: "predicate" },
          { text: "Miller", role: "topic" },
          { text: " juga karyawan perusahaan.", role: "predicate" },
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
          { text: "Saya", role: "topic" },
          { text: " juga orang Indonesia.", role: "predicate" },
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
    formulaSegments: [
      s("[Orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("[angka umur]", "quantity"),
      s(" + "),
      s("歳", "quantity"),
      s(" + "),
      s("です。", "predicate"),
      s("  /  "),
      s("[Orang]", "topic"),
      s(" + "),
      s("は", "topic"),
      s(" + "),
      s("何歳", "question"),
      s(" + "),
      s("ですか。", "question"),
    ],
    examples: [
      example(
        [
          { text: "妹", role: "topic" },
          { text: "は", role: "topic" },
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
          { text: "お兄さん", role: "topic" },
          { text: "は", role: "topic" },
          { text: "何歳", role: "question" },
          { text: "ですか。", role: "question" },
        ],
        [
          { text: "Berapa umur kakak laki-laki Anda?", role: "question" },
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
        title: "Jingga — Menanyakan umur",
        text: "何歳 (なんさい) berarti berapa umur. おいくつですか adalah pilihan yang lebih halus saat bertanya dengan sopan.",
      },
    ],
  },
  "2:0": {
    formulaSegments: [
      s("[Benda yang ditunjuk]", "topic"), s(" + "), s("は", "topic"), s(" + "),
      s("[nama benda]", "predicate"), s(" + "), s("です。", "predicate"),
    ],
    examples: [
      example([{text:"これ",role:"topic"},{text:"は",role:"topic"},{text:"本",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" buku.",role:"predicate"}]),
      example([{text:"それ",role:"topic"},{text:"は",role:"topic"},{text:"田中さん",role:"relation"},{text:"の",role:"relation"},{text:"傘",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Itu",role:"topic"},{text:" payung milik Tanaka.",role:"predicate"}]),
      example([{text:"あれ",role:"topic"},{text:"は",role:"topic"},{text:"学校",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Itu di sana",role:"topic"},{text:" adalah sekolah.",role:"predicate"}]),
    ],
    explanations: [TOPIC_NOTE, PREDICATE_NOTE],
  },
  "2:1": {
    formulaSegments: [
      s("[Benda/topik]", "topic"), s(" + "), s("は", "topic"), s(" + "),
      s("[pilihan pertama]", "predicate"), s(" + "), s("ですか", "question"),
      s("、"), s("[pilihan kedua]", "predicate"), s(" + "), s("ですか。", "question"),
    ],
    examples: [
      example([{text:"これ",role:"topic"},{text:"は",role:"topic"},{text:"本",role:"predicate"},{text:"ですか",role:"question"},{text:"、雑誌",role:"predicate"},{text:"ですか。",role:"question"}],[{text:"Ini",role:"topic"},{text:" buku atau majalah?",role:"predicate"}]),
      example([{text:"本",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Buku.",role:"predicate"}]),
    ],
    explanations: [TOPIC_NOTE, {
      role:"question", title:"Jingga — Penanda pertanyaan",
      text:"ですか digunakan untuk menanyakan pilihan. Partikel か berada di akhir setiap pilihan yang ditanyakan.",
    }],
  },
  "2:2": {
    formulaSegments: [
      s("[Isi atau bidang]", "relation"), s(" + "), s("の", "relation"), s(" + "),
      s("[benda yang diterangkan]", "predicate"),
    ],
    examples: [
      example([{text:"これ",role:"topic"},{text:"は",role:"topic"},{text:"日本語",role:"relation"},{text:"の",role:"relation"},{text:"本",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" buku bahasa Jepang.",role:"predicate"}]),
      example([{text:"あれ",role:"topic"},{text:"は",role:"topic"},{text:"自動車",role:"relation"},{text:"の",role:"relation"},{text:"雑誌",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Itu",role:"topic"},{text:" majalah tentang mobil.",role:"predicate"}]),
    ],
    explanations: [TOPIC_NOTE, {
      role:"relation", title:"Merah muda — Hubungan kata benda",
      text:"Partikel の menghubungkan dua kata benda. Kata sebelum の menjelaskan bidang atau isi, sedangkan kata setelah の adalah benda yang sedang dibicarakan.",
    }],
  },
  "2:3": {
    formulaSegments: [
      s("[Pemilik]", "relation"), s(" + "), s("の", "relation"), s(" + "),
      s("[benda milik pemilik]", "predicate"),
    ],
    examples: [
      example([{text:"これ",role:"topic"},{text:"は",role:"topic"},{text:"私",role:"relation"},{text:"の",role:"relation"},{text:"辞書",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" kamus saya.",role:"predicate"}]),
      example([{text:"それ",role:"topic"},{text:"は",role:"topic"},{text:"誰",role:"question"},{text:"の",role:"relation"},{text:"傘",role:"predicate"},{text:"ですか。",role:"question"}],[{text:"Itu",role:"topic"},{text:" payung milik siapa?",role:"question"}]),
    ],
    explanations: [TOPIC_NOTE, {
      role:"relation", title:"Merah muda — Penanda kepemilikan",
      text:"Dalam pola ini, の menghubungkan pemilik dengan barang miliknya. 私の辞書 berarti kamus milik saya.",
    }],
  },
  "2:4": {
    formulaSegments: [
      s("[Benda/topik]", "topic"), s(" + "), s("は", "topic"), s(" + "),
      s("[pemilik]", "relation"), s(" + "), s("の", "relation"), s(" + です。", "predicate"),
    ],
    examples: [
      example([{text:"この本",role:"topic"},{text:"は",role:"topic"},{text:"私",role:"relation"},{text:"の",role:"relation"},{text:"です。",role:"predicate"}],[{text:"Buku ini",role:"topic"},{text:" milik saya.",role:"predicate"}]),
      example([{text:"その時計",role:"topic"},{text:"は",role:"topic"},{text:"田中さん",role:"relation"},{text:"の",role:"relation"},{text:"です。",role:"predicate"}],[{text:"Jam itu",role:"topic"},{text:" milik Tanaka.",role:"predicate"}]),
    ],
    explanations: [TOPIC_NOTE, {
      role:"relation", title:"Merah muda — Penanda kepemilikan",
      text:"の menunjukkan siapa pemilik benda. Kata bendanya tidak perlu diulang karena sudah diketahui dari percakapan.",
    }],
  },
  "2:5": {
    formulaSegments: [
      s("[この／その／あの]", "modifier"), s(" + "), s("[kata benda]", "topic"),
      s(" + は", "topic"), s(" + "), s("[pemilik]", "relation"), s(" + の", "relation"), s(" + です。", "predicate"),
    ],
    examples: [
      example([{text:"この本",role:"topic"},{text:"は",role:"topic"},{text:"私",role:"relation"},{text:"の",role:"relation"},{text:"です。",role:"predicate"}],[{text:"Buku ini",role:"topic"},{text:" milik saya.",role:"predicate"}]),
      example([{text:"その鞄",role:"topic"},{text:"は",role:"topic"},{text:"誰",role:"question"},{text:"の",role:"relation"},{text:"ですか。",role:"question"}],[{text:"Tas itu",role:"topic"},{text:" milik siapa?",role:"question"}]),
      example([{text:"あの時計",role:"topic"},{text:"は",role:"topic"},{text:"田中さん",role:"relation"},{text:"の",role:"relation"},{text:"です。",role:"predicate"}],[{text:"Jam yang di sana itu",role:"topic"},{text:" milik Tanaka.",role:"predicate"}]),
    ],
    explanations: [TOPIC_NOTE, {
      role:"modifier", title:"Ungu muda — Kata penunjuk",
      text:"この, その, dan あの harus langsung diikuti kata benda. Setelah kata benda itu, は menandai topik kalimat.",
    }],
  },
  "3:0": {
    formulaSegments: [s("ここ", "topic"), s(" + "), s("は", "topic"), s(" + "), s("[nama tempat]", "predicate"), s(" + です。", "predicate")],
    examples: [
      example([{text:"ここ",role:"topic"},{text:"は",role:"topic"},{text:"教室",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Di sini",role:"topic"},{text:" ruang kelas.",role:"predicate"}]),
      example([{text:"そこ",role:"topic"},{text:"は",role:"topic"},{text:"食堂",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Di situ",role:"topic"},{text:" kantin.",role:"predicate"}]),
      example([{text:"あそこ",role:"topic"},{text:"は",role:"topic"},{text:"図書館",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Di sana",role:"topic"},{text:" perpustakaan.",role:"predicate"}]),
    ],
    explanations: [TOPIC_NOTE, PREDICATE_NOTE],
  },
  "3:1": {
    formulaSegments: [s("[Tempat/benda/orang]", "topic"), s(" + は", "topic"), s(" + "), s("ここ／そこ／あそこ", "location"), s(" + です。", "predicate")],
    examples: [
      example([{text:"トイレ",role:"topic"},{text:"は",role:"topic"},{text:"あそこ",role:"location"},{text:"です。",role:"predicate"}],[{text:"Toilet",role:"topic"},{text:" ada di sana.",role:"location"}]),
      example([{text:"銀行",role:"topic"},{text:"は",role:"topic"},{text:"どこ",role:"question"},{text:"ですか。",role:"question"}],[{text:"Di mana",role:"question"},{text:" bank?",role:"topic"}]),
    ],
    explanations: [TOPIC_NOTE, {
      role:"location", title:"Toska — Penunjuk lokasi",
      text:"ここ, そこ, dan あそこ menunjukkan lokasi. Pilihannya bergantung pada jarak tempat dari pembicara dan lawan bicara.",
    }],
  },
  "3:2": {
    formulaSegments: [s("[Benda/orang]", "topic"), s(" + は", "topic"), s(" + "), s("[nama tempat/lantai]", "location"), s(" + です。", "predicate")],
    examples: [
      example([{text:"電話",role:"topic"},{text:"は",role:"topic"},{text:"二階",role:"location"},{text:"です。",role:"predicate"}],[{text:"Telepon",role:"topic"},{text:" ada di lantai dua.",role:"location"}]),
      example([{text:"事務所",role:"topic"},{text:"は",role:"topic"},{text:"あそこ",role:"location"},{text:"です。",role:"predicate"}],[{text:"Kantor",role:"topic"},{text:" ada di sana.",role:"location"}]),
    ],
    explanations: [TOPIC_NOTE, {
      role:"location", title:"Toska — Keterangan lokasi",
      text:"Bagian berwarna toska menunjukkan tempat benda atau orang berada.",
    }],
  },
  "3:3": {
    formulaSegments: [s("[Tempat/orang/barang]", "topic"), s(" + は", "topic"), s(" + "), s("こちら／そちら／あちら", "location"), s(" + です。", "predicate")],
    examples: [
      example([{text:"受付",role:"topic"},{text:"は",role:"topic"},{text:"こちら",role:"location"},{text:"です。",role:"predicate"}],[{text:"Resepsionis",role:"topic"},{text:" ada di sebelah sini.",role:"location"}]),
      example([{text:"お手洗い",role:"topic"},{text:"は",role:"topic"},{text:"あちら",role:"location"},{text:"です。",role:"predicate"}],[{text:"Toilet",role:"topic"},{text:" ada di sebelah sana.",role:"location"}]),
    ],
    explanations: [TOPIC_NOTE, {
      role:"location", title:"Toska — Penunjuk tempat yang sopan",
      text:"こちら, そちら, dan あちら menunjukkan arah atau tempat dengan cara yang lebih sopan daripada ここ, そこ, dan あそこ.",
    }],
  },
  "3:4": {
    formulaSegments: [s("[Benda]", "topic"), s(" + は", "topic"), s(" + どこの", "question"), s(" + [negara/perusahaan]", "relation"), s(" + ですか。", "question")],
    examples: [
      example([{text:"これ",role:"topic"},{text:"は",role:"topic"},{text:"どこの",role:"question"},{text:"時計",role:"predicate"},{text:"ですか。",role:"question"}],[{text:"Jam ini",role:"topic"},{text:" berasal dari negara mana?",role:"question"}]),
      example([{text:"日本",role:"relation"},{text:"の",role:"relation"},{text:"時計",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Jam",role:"predicate"},{text:" buatan Jepang.",role:"relation"}]),
    ],
    explanations: [{
      role:"question", title:"Jingga — Kata tanya",
      text:"どこの menanyakan negara atau perusahaan asal suatu benda.",
    }, {
      role:"relation", title:"Merah muda — Hubungan asal",
      text:"の menghubungkan negara atau tempat asal dengan benda yang berasal dari sana.",
    }],
  },
  "3:5": {
    formulaSegments: [s("[Negara/tempat asal]", "relation"), s(" + の", "relation"), s(" + [produk/benda]", "predicate")],
    examples: [
      example([{text:"これ",role:"topic"},{text:"は",role:"topic"},{text:"日本",role:"relation"},{text:"の",role:"relation"},{text:"車",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Ini",role:"topic"},{text:" mobil Jepang.",role:"predicate"}]),
      example([{text:"あれ",role:"topic"},{text:"は",role:"topic"},{text:"韓国",role:"relation"},{text:"の",role:"relation"},{text:"カメラ",role:"predicate"},{text:"です。",role:"predicate"}],[{text:"Itu",role:"topic"},{text:" kamera Korea.",role:"predicate"}]),
    ],
    explanations: [{
      role:"relation", title:"Merah muda — Penanda asal",
      text:"の menghubungkan negara atau tempat asal dengan produk. 日本の車 berarti mobil yang berasal dari Jepang atau mobil Jepang.",
    }],
  },
  "3:6": {
    formulaSegments: [s("[Barang]", "topic"), s(" + は", "topic"), s(" + いくら", "question"), s(" + ですか。", "question")],
    examples: [
      example([{text:"この辞書",role:"topic"},{text:"は",role:"topic"},{text:"いくら",role:"question"},{text:"ですか。",role:"question"}],[{text:"Berapa harga",role:"question"},{text:" kamus ini?",role:"topic"}]),
      example([{text:"三千円",role:"quantity"},{text:"です。",role:"predicate"}],[{text:"Harganya",role:"topic"},{text:" 3.000 yen.",role:"quantity"}]),
      example([{text:"その時計",role:"topic"},{text:"は",role:"topic"},{text:"二万円",role:"quantity"},{text:"です。",role:"predicate"}],[{text:"Jam itu",role:"topic"},{text:" harganya 20.000 yen.",role:"quantity"}]),
    ],
    explanations: [{
      role:"question", title:"Jingga — Pertanyaan harga",
      text:"いくら menanyakan harga suatu barang.",
    }, {
      role:"quantity", title:"Kuning — Jumlah uang",
      text:"Angka yang diikuti 円 (えん) menunjukkan harga dalam yen.",
    }],
  },
  "5:0": {
    formulaSegments: [s("[Tempat tujuan]", "destination"), s(" + "), s("へ", "destination"), s(" + "), s("行きます／来ます／帰ります", "action")],
    examples: [
      example([{text:"毎日",role:"time"},{text:"学校",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Setiap hari",role:"time"},{text:" saya pergi ke sekolah.",role:"destination"}]),
      example([{text:"去年",role:"time"},{text:"日本",role:"destination"},{text:"へ",role:"destination"},{text:"来ました。",role:"action"}],[{text:"Tahun lalu",role:"time"},{text:" saya datang ke Jepang.",role:"destination"}]),
      example([{text:"七時",role:"time"},{text:"に",role:"time"},{text:"家",role:"destination"},{text:"へ",role:"destination"},{text:"帰ります。",role:"action"}],[{text:"Pukul tujuh",role:"time"},{text:" saya pulang ke rumah.",role:"destination"}]),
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
    formulaSegments: [s("[Kendaraan/alat transportasi]", "method"), s(" + "), s("で", "method"), s(" + "), s("[kata kerja perpindahan]", "action")],
    examples: [
      example([{text:"バス",role:"method"},{text:"で",role:"method"},{text:"会社",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Saya pergi ke kantor",role:"destination"},{text:" naik bus.",role:"method"}]),
      example([{text:"電車",role:"method"},{text:"で",role:"method"},{text:"京都",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Saya pergi ke Kyoto",role:"destination"},{text:" naik kereta.",role:"method"}]),
      example([{text:"歩いて",role:"method"},{text:"学校",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Saya pergi ke sekolah",role:"destination"},{text:" dengan berjalan kaki.",role:"method"}]),
    ],
    explanations: [{
      role:"method", title:"Biru — Penanda kendaraan atau cara",
      text:"Partikel で menunjukkan kendaraan atau cara yang digunakan untuk pergi. 歩いて adalah bentuk kata kerja 歩く (あるく = berjalan), jadi tidak memakai で.",
    }],
  },
  "5:2": {
    formulaSegments: [s("[Orang yang menyertai]", "relation"), s(" + と", "relation"), s(" + [tempat tujuan]", "destination"), s(" + へ + [kata kerja]", "action")],
    examples: [
      example([{text:"友達",role:"relation"},{text:"と",role:"relation"},{text:"東京",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Saya pergi ke Tokyo",role:"destination"},{text:" bersama teman.",role:"relation"}]),
      example([{text:"一人",role:"method"},{text:"で",role:"method"},{text:"日本",role:"destination"},{text:"へ",role:"destination"},{text:"来ました。",role:"action"}],[{text:"Saya datang ke Jepang",role:"destination"},{text:" sendirian.",role:"method"}]),
    ],
    explanations: [{
      role:"relation", title:"Merah muda — Penanda teman perjalanan",
      text:"Partikel と menunjukkan orang yang melakukan perjalanan bersama pembicara. 一人で berarti sendirian dan memakai で.",
    }],
  },
  "5:3": {
    formulaSegments: [s("[Tanggal/waktu spesifik]", "time"), s(" + に", "time"), s(" + [tempat tujuan]", "destination"), s(" + へ + [kata kerja]", "action")],
    examples: [
      example([{text:"日曜日",role:"time"},{text:"に",role:"time"},{text:"友達",role:"relation"},{text:"と",role:"relation"},{text:"大阪",role:"destination"},{text:"へ",role:"destination"},{text:"行きます。",role:"action"}],[{text:"Hari Minggu",role:"time"},{text:" saya pergi ke Osaka bersama teman.",role:"destination"}]),
      example([{text:"七月十五日",role:"time"},{text:"に",role:"time"},{text:"日本",role:"destination"},{text:"へ",role:"destination"},{text:"来ます。",role:"action"}],[{text:"Saya datang ke Jepang",role:"destination"},{text:" pada tanggal 15 Juli.",role:"time"}]),
    ],
    explanations: [{
      role:"time", title:"Kuning — Penanda waktu",
      text:"Partikel に mengikuti waktu atau tanggal yang spesifik untuk menunjukkan kapan kegiatan berlangsung. Kata waktu relatif seperti 明日 (あした = besok) umumnya tidak memakai に.",
    }],
  },
  "6:0": {
    formulaSegments: [s("[Orang/topik]", "topic"), s(" + "), s("は", "topic"), s(" + "), s("[objek langsung]", "object"), s(" + "), s("を", "object"), s(" + [kata kerja transitif]", "action")],
    examples: [
      example([{text:"朝ごはん",role:"object"},{text:"を",role:"object"},{text:"食べます。",role:"action"}],[{text:"Saya",role:"topic"},{text:" sarapan.",role:"action"}]),
      example([{text:"日曜日",role:"time"},{text:"、何",role:"question"},{text:"を",role:"object"},{text:"しますか。",role:"action"}],[{text:"Hari Minggu",role:"time"},{text:" kamu melakukan apa?",role:"question"}]),
      example([{text:"映画",role:"object"},{text:"を",role:"object"},{text:"見ます。",role:"action"}],[{text:"Saya menonton",role:"action"},{text:" film.",role:"object"}]),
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
    formulaSegments: [s("[Kegiatan/benda yang menyatakan aktivitas]", "object"), s(" + を", "object"), s(" + します。", "action")],
    examples: [
      example([{text:"日曜日",role:"time"},{text:"に",role:"time"},{text:"サッカー",role:"object"},{text:"を",role:"object"},{text:"します。",role:"action"}],[{text:"Saya bermain sepak bola",role:"action"},{text:" pada hari Minggu.",role:"time"}]),
      example([{text:"友達",role:"relation"},{text:"と",role:"relation"},{text:"テニス",role:"object"},{text:"を",role:"object"},{text:"します。",role:"action"}],[{text:"Saya bermain tenis",role:"action"},{text:" bersama teman.",role:"relation"}]),
      example([{text:"来週",role:"time"},{text:"、パーティー",role:"object"},{text:"を",role:"object"},{text:"します。",role:"action"}],[{text:"Minggu depan",role:"time"},{text:" kami mengadakan pesta.",role:"action"}]),
      example([{text:"毎日",role:"time"},{text:"仕事",role:"object"},{text:"を",role:"object"},{text:"します。",role:"action"}],[{text:"Saya bekerja",role:"action"},{text:" setiap hari.",role:"time"}]),
      example([{text:"昨日",role:"time"},{text:"、サッカー",role:"object"},{text:"を",role:"object"},{text:"しました。",role:"action"}],[{text:"Kemarin",role:"time"},{text:" saya bermain sepak bola.",role:"action"}]),
    ],
    explanations: [{
      role:"object", title:"Merah — Penanda kegiatan sebagai objek",
      text:"Partikel を menandai kegiatan yang dilakukan bersama kata kerja します, misalnya サッカーをします (bermain sepak bola).",
    }],
  },
  "6:2": {
    formulaSegments: [s("[Tempat berlangsungnya aktivitas]", "location"), s(" + で", "location"), s(" + [kata kerja aktivitas]", "action")],
    examples: [
      example([{text:"図書館",role:"location"},{text:"で",role:"location"},{text:"勉強します。",role:"action"}],[{text:"Saya belajar",role:"action"},{text:" di perpustakaan.",role:"location"}]),
      example([{text:"食堂",role:"location"},{text:"で",role:"location"},{text:"昼ごはん",role:"object"},{text:"を",role:"object"},{text:"食べます。",role:"action"}],[{text:"Saya makan siang",role:"action"},{text:" di kantin.",role:"location"}]),
    ],
    explanations: [{
      role:"location", title:"Toska — Penanda tempat aktivitas",
      text:"Partikel で menunjukkan tempat suatu kegiatan dilakukan. Ini berbeda dari に yang juga dapat menunjukkan lokasi keberadaan benda atau orang.",
    }],
  },
  "6:3": {
    formulaSegments: [s("[Kata kerja bentuk ます: buang ます]", "action"), s(" + ませんか。", "question")],
    examples: [
      example([{text:"いっしょに",role:"relation"},{text:"映画",role:"object"},{text:"を",role:"object"},{text:"見ません",role:"action"},{text:"か。",role:"question"}],[{text:"Maukah kamu menonton film",role:"action"},{text:" bersama?",role:"relation"}]),
      example([{text:"土曜日",role:"time"},{text:"に",role:"time"},{text:"テニス",role:"object"},{text:"を",role:"object"},{text:"しません",role:"action"},{text:"か。",role:"question"}],[{text:"Maukah kamu bermain tenis",role:"action"},{text:" pada hari Sabtu?",role:"time"}]),
    ],
    explanations: [{
      role:"question", title:"Jingga — Ajakan dalam bentuk pertanyaan",
      text:"ませんか membentuk ajakan yang halus. Partikel か menandai pertanyaan, sedangkan bentuk kata kerja menyampaikan kegiatan yang diajak.",
    }],
  },
  "6:4": {
    formulaSegments: [s("[Kata kerja bentuk ます: buang ます]", "action"), s(" + ましょう。", "action")],
    examples: [
      example([{text:"少し",role:"modifier"},{text:"休みましょう。",role:"action"}],[{text:"Ayo",role:"action"},{text:" istirahat sebentar.",role:"modifier"}]),
      example([{text:"いっしょに",role:"relation"},{text:"昼ごはん",role:"object"},{text:"を",role:"object"},{text:"食べましょう。",role:"action"}],[{text:"Ayo makan siang",role:"action"},{text:" bersama.",role:"relation"}]),
    ],
    explanations: [{
      role:"action", title:"Hijau — Ajakan melakukan kegiatan bersama",
      text:"ましょう menambahkan makna ajakan atau usulan untuk melakukan suatu kegiatan bersama.",
    }],
  },
};

export const IRODORI_PREINTERMEDIATE_1_VISUALS: GrammarPatternVisual[] = [
  {
    formulaSegments: [
      s("[Hal yang ingin diingat]", "topic"),
      s(" + でしたっけ？", "question"),
      s("  ／  "),
      s("[Kalimat bentuk biasa]", "topic"),
      s(" + んでしたっけ？", "question"),
    ],
    examples: [
      example(
        [
          {text:"フットサル",role:"topic"},
          {text:"って",role:"topic"},
          {text:"、何",role:"question"},
          {text:"でしたっけ？",role:"question"},
          {text:"<br />"},
          {text:"イベント",role:"topic"},
          {text:"は",role:"topic"},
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
      {role:"question",title:"Jingga — Memastikan kembali informasi",
        text:"でしたっけ？ dipakai ketika kita pernah mendengar atau mengetahui sesuatu, tetapi ingin mengingat atau memastikan kembali informasinya."},
    ],
  },
  {
    formulaSegments: [
      s("[Kata kerja bentuk kamus]", "action"),
      s(" + ことに + なりました。", "action"),
      s("  ／  "),
      s("[Kata kerja bentuk ない]", "action"),
      s(" + ことに + なりました。", "action"),
    ],
    examples: [
      example(
        [
          {text:"来月",role:"time"},
          {text:"、学校のイベント",role:"relation"},
          {text:"に",role:"relation"},
          {text:"参加することになりました。",role:"action"},
          {text:"<br />"},
          {text:"雨のため、",role:"relation"},
          {text:"試合",role:"topic"},
          {text:"は",role:"topic"},
          {text:"行わないことになりました。",role:"action"},
        ],
        [
          {text:"Bulan depan",role:"time"},
          {text:" saya jadi ikut acara sekolah.",role:"action"},
          {text:"<br />"},
          {text:"Karena hujan,",role:"relation"},
          {text:" pertandingan",role:"topic"},
          {text:" diputuskan tidak diadakan.",role:"action"},
        ],
      ),
    ],
    explanations: [
      {role:"time",title:"Kuning — Keterangan waktu",
        text:"来月 (らいげつ = bulan depan) menunjukkan kapan rencana itu akan dilakukan."},
      TOPIC_NOTE,
      {role:"relation",title:"Merah muda — Keterangan alasan atau hubungan",
        text:"雨のため berarti karena hujan. Bagian ini menjelaskan alasan di balik keputusan."},
      {role:"action",title:"Hijau — Keputusan atau rencana",
        text:"V-ることになりました menyampaikan bahwa sesuatu sudah diputuskan akan dilakukan. V-ないことになりました menyatakan keputusan untuk tidak melakukannya."},
    ],
  },
  {
    formulaSegments: [
      s("[Kata kerja bentuk て]", "action"),
      s(" + くれませんか？", "question"),
    ],
    examples: [
      example(
        [
          {text:"よかったら、",role:"modifier"},
          {text:"いっしょに",role:"relation"},
          {text:"見に来て",role:"action"},
          {text:"くれませんか？",role:"question"},
          {text:"<br />"},
          {text:"イベントの時間",role:"relation"},
          {text:"を",role:"object"},
          {text:"教えて",role:"action"},
          {text:"くれませんか？",role:"question"},
        ],
        [
          {text:"Kalau berkenan,",role:"modifier"},
          {text:" maukah kamu datang menonton bersama saya?",role:"question"},
          {text:"<br />"},
          {text:"Bisakah kamu memberi tahu saya",role:"action"},
          {text:" waktu acaranya?",role:"object"},
        ],
      ),
    ],
    explanations: [
      {role:"action",title:"Hijau — Tindakan yang diminta",
        text:"Kata kerja bentuk て menunjukkan tindakan yang kita minta dilakukan oleh orang lain."},
      {role:"question",title:"Jingga — Permintaan sopan",
        text:"くれませんか？ membuat permintaan terdengar sopan, dengan makna apakah lawan bicara bersedia membantu atau melakukan sesuatu untuk kita."},
    ],
  },
];

export const IRODORI_STARTER_2_VISUAL: GrammarPatternVisual = {
  formulaSegments: [
    { text: "[Benda yang ditunjuk]", role: "topic" },
    { text: " + " },
    { text: "は", role: "topic" },
    { text: " + " },
    { text: "[bahasa yang digunakan]", role: "method" },
    { text: " + " },
    { text: "で", role: "method" },
    { text: " + " },
    { text: "何と", role: "question" },
    { text: " + " },
    { text: "言いますか。", role: "action" },
  ],
  examples: [
    {
      japanese: [
        { text: "これ", role: "topic" },
        { text: "は", role: "topic" },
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
      title: "Biru — Bahasa atau cara yang digunakan",
      text: "日本語 (にほんご = bahasa Jepang) + で menunjukkan bahasa yang dipakai untuk menyebut sesuatu. Dalam pola ini, で berfungsi sebagai penanda cara atau sarana.",
    },
    {
      role: "question",
      title: "Jingga — Kata tanya",
      text: "何と (なんと) menanyakan kata atau ungkapan apa yang digunakan.",
    },
    {
      role: "action",
      title: "Hijau — Kegiatan mengatakan",
      text: "言いますか (いいますか) berasal dari kata kerja 言う (いう = mengatakan) dalam bentuk sopan untuk bertanya.",
    },
  ],
};
