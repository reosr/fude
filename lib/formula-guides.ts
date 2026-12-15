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
      "[t:KB1は][p:KB2です]。",
      "[t:KB1] [p:adalah KB2]."
    ]
  ],
  "1:1": [
    [
      "Biasa",
      "[t:KB1は][p:KB2じゃありません]。",
      "[t:KB1] [p:bukan KB2]."
    ],
    [
      "Lebih formal",
      "[t:KB1は][p:KB2ではありません]。",
      "[t:KB1] [p:bukan KB2]."
    ]
  ],
  "1:2": [
    [
      "",
      "[t:KB1は][p:KB2ですか]。",
      "Apakah [t:KB1] [p:adalah KB2]?"
    ]
  ],
  "1:3": [
    [
      "",
      "[t:KB1は][r:KB2の][p:KB3です]。",
      "[t:KB1] [p:adalah KB3] [r:di KB2]."
    ]
  ],
  "1:4": [
    [
      "Kalimat pertama",
      "[t:KB1は][p:KB2です]。",
      "[t:KB1] [p:adalah KB2]."
    ],
    [
      "Kalimat berikutnya",
      "[t:KB3も][p:KB2です]。",
      "[t:KB3 juga] [p:adalah KB2]."
    ]
  ],
  "1:5": [
    [
      "Menyebut umur",
      "[t:KB1は][n:angka歳です]。",
      "[t:KB1] [n:berumur (angka) tahun]."
    ],
    [
      "Bertanya umur",
      "[t:KB1は][q:何歳ですか]。",
      "[q:Berapa umur] [t:KB1]?"
    ]
  ],
  "11:0": [
    [
      "Benda umum",
      "[o:KBを][n:angka+つ][a:ください]。",
      "[a:Minta] [n:(angka) buah] [o:KB]."
    ],
    [
      "Orang",
      "[s:KBが][n:angka+人][a:います]。",
      "[a:Ada] [n:(angka) orang] [s:KB]."
    ],
    [
      "Benda tipis",
      "[o:KBを][n:angka+枚][a:ください]。",
      "[a:Minta] [n:(angka) lembar] [o:KB]."
    ],
    [
      "Mesin atau kendaraan",
      "[s:KBが][n:angka+台][a:あります]。",
      "[a:Ada] [n:(angka) unit] [s:KB]."
    ]
  ],
  "11:1": [
    [
      "Ada benda atau orang",
      "[l:KB1に][s:KB2が][n:jumlah][a:あります／います]。",
      "[a:Ada] [n:(jumlah)] [s:KB2] [l:di KB1]."
    ],
    [
      "Melakukan sesuatu",
      "[o:KBを][n:jumlah][a:KK]。",
      "[a:KK] [n:(jumlah)] [o:KB]."
    ]
  ],
  "11:2": [
    [
      "Menyebut frekuensi",
      "[w:periodeに][n:angka回][a:KK]。",
      "[a:KK] [n:(angka) kali] [w:dalam (periode)]."
    ],
    [
      "Bertanya",
      "[w:periodeに][q:何回][a:KKか]。",
      "[q:Berapa kali] [a:KK] [w:dalam (periode)]?"
    ]
  ],
  "11:3": [
    [
      "",
      "[w:lama waktu][a:KK]。",
      "[a:KK] [w:selama (lama waktu)]."
    ]
  ],
  "11:4": [
    [
      "Menyebut lama perjalanan",
      "[l:KB1から][d:KB2まで][m:KB3で][w:lama waktu][a:かかります]。",
      "[l:Dari KB1] [d:ke KB2] [a:makan waktu] [w:(lama waktu)] [m:naik KB3]."
    ],
    [
      "Bertanya",
      "[l:KB1から][d:KB2まで][q:どのくらい][a:かかりますか]。",
      "[q:Berapa lama] [a:waktunya] [l:dari KB1] [d:ke KB2]?"
    ]
  ],
  "11:5": [
    [
      "",
      "[n:angkaぐらい]",
      "[n:kira-kira (angka)]"
    ]
  ],
  "11:6": [
    [
      "",
      "[n:KB／jumlahだけ]",
      "[n:hanya KB／jumlah]"
    ]
  ]
};

const parse = (tagged: string): GrammarColorSegment[] =>
  Array.from(tagged.matchAll(/\[(\w):([^\]]+)\]|([^\[]+)/g), (m) =>
    m[1] ? { text: m[2], role: ROLES[m[1]], split: true, whole: true } : { text: m[3], whole: true },
  );

export function getFormulaGuide(key: string) {
  return GUIDES[key]?.map(([label, japanese, translation]) => ({
    label,
    japanese: parse(japanese),
    translation: parse(translation),
  }));
}
