import type { GrammarColorSegment, GrammarRole } from "@/components/GrammarPatternDisplay";

// Rumus versi pemula per pola: [label, pola Jepang, arti Indonesia]. Format blok: [kode:teks].
const ROLES: Record<string, GrammarRole> = {
  t: "topic", s: "subject", o: "object", a: "action", p: "predicate", l: "location",
  d: "destination", m: "method", w: "time", n: "quantity", r: "relation",
  q: "question", x: "modifier", y: "reason", e: "polite",
};

const GUIDES: Record<string, [string, string, string][]> = {
  "1:0": [
    [
      "",
      "[t:Benda Aは][p:Benda B][e:です]。",
      "[t:Benda A] adalah [p:Benda B]."
    ]
  ],
  "1:1": [
    [
      "Biasa",
      "[t:Benda Aは][p:Benda Bじゃありません]。",
      "[t:Benda A] [p:bukan Benda B]."
    ],
    [
      "Lebih formal",
      "[t:Benda Aは][p:Benda Bではありません]。",
      "[t:Benda A] [p:bukan Benda B]."
    ]
  ],
  "1:2": [
    [
      "Bertanya",
      "[t:Benda Aは][p:Benda B][q:ですか]。",
      "[q:Apakah] [t:Benda A] adalah [p:Benda B]?"
    ]
  ],
  "1:3": [
    [
      "",
      "[t:Orangは][r:Lembagaの][p:Jabatan][e:です]。",
      "[t:Orang itu] adalah [p:jabatan] [r:di lembaga]."
    ]
  ],
  "1:4": [
    [
      "Kalimat pertama",
      "[t:Orang Aは][p:Status][e:です]。",
      "[t:Orang A] adalah [p:status]."
    ],
    [
      "Orang berikutnya, sama",
      "[t:Orang Bも][p:Status][e:です]。",
      "[t:Orang B juga] adalah [p:status]."
    ]
  ],
  "1:5": [
    [
      "Menyebut umur",
      "[t:Orangは][n:Angka歳][e:です]。",
      "[t:Orang itu] berumur [n:sekian tahun]."
    ],
    [
      "Bertanya umur",
      "[t:Orangは][q:何歳ですか]。",
      "[q:Berapa umur] [t:orang itu]?"
    ]
  ],
  "11:0": [
    [
      "Benda umum",
      "[o:Bendaを][n:〜つ][a:ください]。",
      "[a:Minta] [n:sekian buah] [o:benda]."
    ],
    [
      "Orang",
      "[s:Orangが][n:〜人][a:います]。",
      "[a:Ada] [n:sekian orang] [s:orang]."
    ],
    [
      "Benda tipis",
      "[o:Bendaを][n:〜枚][a:ください]。",
      "[a:Minta] [n:sekian lembar] [o:benda]."
    ],
    [
      "Mesin atau kendaraan",
      "[s:Bendaが][n:〜台][a:あります]。",
      "[a:Ada] [n:sekian unit] [s:benda]."
    ]
  ],
  "11:1": [
    [
      "Ada benda atau orang",
      "[l:Tempatに][s:Bendaが][n:Jumlah][a:あります／います]。",
      "[a:Ada] [n:sekian] [s:benda] [l:di tempat]."
    ],
    [
      "Melakukan sesuatu",
      "[o:Bendaを][n:Jumlah][a:Kata kerja]。",
      "[a:Kata kerja] [n:sekian] [o:benda]."
    ]
  ],
  "11:2": [
    [
      "Menyebut frekuensi",
      "[w:Periodeに][n:Angka回][a:Kata kerja]。",
      "[a:Melakukan] [n:sekian kali] [w:dalam satu periode]."
    ],
    [
      "Bertanya",
      "[w:Periodeに][q:何回][a:Kata kerjaか]。",
      "[q:Berapa kali] [a:melakukan] [w:dalam satu periode]?"
    ]
  ],
  "11:3": [
    [
      "",
      "[w:Lama waktu][a:Kata kerja]。",
      "[a:Melakukan] [w:selama sekian waktu]."
    ]
  ],
  "11:4": [
    [
      "Menyebut lama perjalanan",
      "[l:Aから][d:Bまで][m:Kendaraanで][w:Lama waktu][a:かかります]。",
      "[l:Dari A] [d:ke B] [a:makan waktu] [w:sekian lama] [m:naik kendaraan]."
    ],
    [
      "Bertanya",
      "[l:Aから][d:Bまで][q:どのくらい][a:かかりますか]。",
      "[q:Berapa lama] [a:waktunya] [l:dari A] [d:ke B]?"
    ]
  ],
  "11:5": [
    [
      "",
      "[n:Angka atau lama waktu][r:ぐらい]",
      "[r:kira-kira] [n:sekian]"
    ]
  ],
  "11:6": [
    [
      "",
      "[n:Benda atau jumlah][r:だけ]",
      "[r:hanya] [n:benda atau jumlah itu]"
    ]
  ]
};

const parse = (tagged: string): GrammarColorSegment[] =>
  Array.from(tagged.matchAll(/\[(\w):([^\]]+)\]|([^\[]+)/g), (m) =>
    m[1] ? { text: m[2], role: ROLES[m[1]], split: true } : { text: m[3] },
  );

export function getFormulaGuide(key: string) {
  return GUIDES[key]?.map(([label, japanese, translation]) => ({
    label,
    japanese: parse(japanese),
    translation: parse(translation),
  }));
}
