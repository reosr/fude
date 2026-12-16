export type SentenceRole = "subjek" | "waktu" | "objek" | "sarana" | "lokasi" | "tindakan" | "pola" | "seru" | "sopan";
export type SentenceMapData = {
  note: string;
  /** Blok Jepang: h = teks (boleh pakai ruby), gl = arti singkat, n = penjelasan. */
  jp: { h: string; ro: string; r: SentenceRole; gl: string; n?: string }[];
  /** Kata Indonesia: f = indeks blok Jepang pasangannya (kosong = tambahan). */
  id: { t: string; r: SentenceRole; f: number[]; n?: string }[];
};

/** Kunci: kalimat Jepang tanpa furigana, tag, dan spasi. */
export const SENTENCE_MAPS: Record<string, SentenceMapData> = {
  "これから会議が始まるところです。": {
    "note": "Bahasa Indonesia memulai dengan subjek “rapat”, lalu “akan segera”, baru kata kerja “dimulai”.",
    "jp": [
      {
        "h": "これから",
        "ro": "korekara",
        "r": "waktu",
        "gl": "sebentar lagi",
        "n": "これから menunjuk waktu setelah saat ini."
      },
      {
        "h": "<ruby>会議<rt>かいぎ</rt></ruby>が",
        "ro": "kaigi ga",
        "r": "subjek",
        "gl": "rapat",
        "n": "Partikel が menandai subjek."
      },
      {
        "h": "<ruby>始<rt>はじ</rt></ruby>まる",
        "ro": "hajimaru",
        "r": "tindakan",
        "gl": "dimulai",
        "n": "Bentuk kamus. Bersama ところ artinya belum mulai."
      },
      {
        "h": "ところ",
        "ro": "tokoro",
        "r": "pola",
        "gl": "akan segera",
        "n": "Setelah bentuk kamus, ところ berarti tindakan belum mulai tetapi tinggal selangkah lagi."
      },
      {
        "h": "です。",
        "ro": "desu",
        "r": "sopan",
        "gl": "penutup sopan",
        "n": "です hanya membuat kalimat terdengar sopan. Bahasa Indonesia tidak punya padanannya, jadi tidak diterjemahkan."
      }
    ],
    "id": [
      {
        "t": "Rapat",
        "r": "subjek",
        "f": [
          1
        ]
      },
      {
        "t": "akan segera",
        "r": "pola",
        "f": [
          0,
          3
        ],
        "n": "これから dan ところ bersama-sama diwakili “akan segera”."
      },
      {
        "t": "dimulai",
        "r": "tindakan",
        "f": [
          2
        ]
      }
    ]
  },
  "ちょうど昼ご飯を食べているところです。": {
    "note": "Bahasa Jepang menaruh keterangan waktu di depan, lalu objek, kata kerja, dan ところ. Bahasa Indonesia memulai dengan “sedang makan” dan menaruh “sekarang” di akhir.",
    "jp": [
      {
        "h": "ちょうど",
        "ro": "choudo",
        "r": "waktu",
        "gl": "tepat saat ini",
        "n": "ちょうど berarti “tepat” dan menekankan bahwa tindakan terjadi pas pada saat ini. Dalam bahasa Indonesia penekanan itu biasanya diwakili “sekarang”."
      },
      {
        "h": "<ruby>昼<rt>ひる</rt></ruby>ご<ruby>飯<rt>はん</rt></ruby>を",
        "ro": "hirugohan o",
        "r": "objek",
        "gl": "makan siang",
        "n": "Partikel を menandai objek: hal yang dimakan."
      },
      {
        "h": "<ruby>食<rt>た</rt></ruby>べている",
        "ro": "tabete iru",
        "r": "tindakan",
        "gl": "makan",
        "n": "Bentuk ている menunjukkan tindakan yang sedang berlangsung."
      },
      {
        "h": "ところ",
        "ro": "tokoro",
        "r": "pola",
        "gl": "sedang",
        "n": "Setelah bentuk ている, ところ menegaskan bahwa tindakan sedang berada di tengah prosesnya."
      },
      {
        "h": "です。",
        "ro": "desu",
        "r": "sopan",
        "gl": "penutup sopan",
        "n": "です hanya membuat kalimat terdengar sopan. Bahasa Indonesia tidak punya padanannya, jadi tidak diterjemahkan."
      }
    ],
    "id": [
      {
        "t": "Saya",
        "r": "subjek",
        "f": [],
        "n": "Kalimat Jepang tidak menyebut pelakunya karena sudah jelas dari konteks. Bahasa Indonesia butuh subjek, jadi “Saya” ditambahkan."
      },
      {
        "t": "sedang",
        "r": "pola",
        "f": [
          3
        ]
      },
      {
        "t": "makan",
        "r": "tindakan",
        "f": [
          2
        ]
      },
      {
        "t": "siang",
        "r": "objek",
        "f": [
          1
        ],
        "n": "昼ご飯 berarti “makan siang”, tetapi kata “makan” sudah dipakai oleh kata kerja. Jadi yang tersisa cukup “siang”."
      },
      {
        "t": "sekarang",
        "r": "waktu",
        "f": [
          0
        ]
      }
    ]
  },
  "今、駅に着いたところです。": {
    "note": "Bahasa Jepang menaruh waktu dan tempat sebelum kata kerja. Bahasa Indonesia menaruh “tiba” sebelum “di stasiun”.",
    "jp": [
      {
        "h": "<ruby>今<rt>いま</rt></ruby>、",
        "ro": "ima,",
        "r": "waktu",
        "gl": "sekarang",
        "n": "今 berarti “sekarang”."
      },
      {
        "h": "<ruby>駅<rt>えき</rt></ruby>に",
        "ro": "eki ni",
        "r": "lokasi",
        "gl": "di stasiun",
        "n": "Partikel に menandai tempat tujuan."
      },
      {
        "h": "<ruby>着<rt>つ</rt></ruby>いた",
        "ro": "tsuita",
        "r": "tindakan",
        "gl": "tiba",
        "n": "Bentuk lampau た."
      },
      {
        "h": "ところ",
        "ro": "tokoro",
        "r": "pola",
        "gl": "baru saja",
        "n": "Setelah bentuk た, ところ berarti tindakan baru saja selesai."
      },
      {
        "h": "です。",
        "ro": "desu",
        "r": "sopan",
        "gl": "penutup sopan",
        "n": "です hanya membuat kalimat terdengar sopan. Bahasa Indonesia tidak punya padanannya, jadi tidak diterjemahkan."
      }
    ],
    "id": [
      {
        "t": "Saya",
        "r": "subjek",
        "f": [],
        "n": "Kalimat Jepang tidak menyebut pelakunya karena sudah jelas dari konteks. Bahasa Indonesia butuh subjek, jadi “Saya” ditambahkan."
      },
      {
        "t": "baru saja",
        "r": "pola",
        "f": [
          0,
          3
        ],
        "n": "今 dan たところ bersama-sama diwakili “baru saja”."
      },
      {
        "t": "tiba",
        "r": "tindakan",
        "f": [
          2
        ]
      },
      {
        "t": "di stasiun.",
        "r": "lokasi",
        "f": [
          1
        ]
      }
    ]
  },
  "今から出かけるところです。": {
    "note": "Di Jepang 今から ada di depan dan ところ di belakang kata kerja. Bahasa Indonesia menaruh “baru akan” sebelum kata kerja dan “sekarang” di akhir.",
    "jp": [
      {
        "h": "<ruby>今<rt>いま</rt></ruby>から",
        "ro": "ima kara",
        "r": "waktu",
        "gl": "mulai sekarang",
        "n": "今から berarti “mulai sekarang”: awal tindakan dihitung dari saat ini."
      },
      {
        "h": "<ruby>出<rt>で</rt></ruby>かける",
        "ro": "dekakeru",
        "r": "tindakan",
        "gl": "berangkat",
        "n": "Bentuk kamus. Bersama ところ artinya tindakan belum mulai."
      },
      {
        "h": "ところ",
        "ro": "tokoro",
        "r": "pola",
        "gl": "baru akan",
        "n": "Setelah bentuk kamus, ところ berarti tindakan belum mulai tetapi tinggal selangkah lagi."
      },
      {
        "h": "です。",
        "ro": "desu",
        "r": "sopan",
        "gl": "penutup sopan",
        "n": "です hanya membuat kalimat terdengar sopan. Bahasa Indonesia tidak punya padanannya, jadi tidak diterjemahkan."
      }
    ],
    "id": [
      {
        "t": "Saya",
        "r": "subjek",
        "f": [],
        "n": "Kalimat Jepang tidak menyebut pelakunya karena sudah jelas dari konteks. Bahasa Indonesia butuh subjek, jadi “Saya” ditambahkan."
      },
      {
        "t": "baru akan",
        "r": "pola",
        "f": [
          2
        ]
      },
      {
        "t": "berangkat",
        "r": "tindakan",
        "f": [
          1
        ]
      },
      {
        "t": "sekarang",
        "r": "waktu",
        "f": [
          0
        ]
      }
    ]
  },
  "すみません。今、電話で話しているところです。": {
    "note": "Bahasa Jepang menaruh waktu dan cara sebelum kata kerja. Bahasa Indonesia menaruh “sekarang” di depan dan “di telepon” di akhir.",
    "jp": [
      {
        "h": "すみません。",
        "ro": "sumimasen,",
        "r": "seru",
        "gl": "maaf",
        "n": "すみません di sini berarti “maaf”: pembuka sopan sebelum menjelaskan keadaan."
      },
      {
        "h": "<ruby>今<rt>いま</rt></ruby>、",
        "ro": "ima,",
        "r": "waktu",
        "gl": "sekarang",
        "n": "今 berarti “sekarang”."
      },
      {
        "h": "<ruby>電話<rt>でんわ</rt></ruby>で",
        "ro": "denwa de",
        "r": "sarana",
        "gl": "lewat telepon",
        "n": "Partikel で menandai cara atau alat. Bahasa Indonesia memakai “di telepon” atau “lewat telepon”."
      },
      {
        "h": "<ruby>話<rt>はな</rt></ruby>している",
        "ro": "hanashite iru",
        "r": "tindakan",
        "gl": "berbicara",
        "n": "Bentuk ている menunjukkan tindakan yang sedang berlangsung."
      },
      {
        "h": "ところ",
        "ro": "tokoro",
        "r": "pola",
        "gl": "sedang",
        "n": "Setelah bentuk ている, ところ menegaskan bahwa tindakan sedang berada di tengah prosesnya."
      },
      {
        "h": "です。",
        "ro": "desu",
        "r": "sopan",
        "gl": "penutup sopan",
        "n": "です hanya membuat kalimat terdengar sopan. Bahasa Indonesia tidak punya padanannya, jadi tidak diterjemahkan."
      }
    ],
    "id": [
      {
        "t": "Maaf,",
        "r": "seru",
        "f": [
          0
        ]
      },
      {
        "t": "sekarang",
        "r": "waktu",
        "f": [
          1
        ]
      },
      {
        "t": "saya",
        "r": "subjek",
        "f": [],
        "n": "Kalimat Jepang tidak menyebut pelakunya karena sudah jelas dari konteks. Bahasa Indonesia butuh subjek, jadi “Saya” ditambahkan."
      },
      {
        "t": "sedang",
        "r": "pola",
        "f": [
          4
        ]
      },
      {
        "t": "berbicara",
        "r": "tindakan",
        "f": [
          3
        ]
      },
      {
        "t": "di telepon",
        "r": "sarana",
        "f": [
          2
        ]
      }
    ]
  },
  "たった今、仕事が終ったところです。": {
    "note": "Bahasa Jepang membuka dengan keterangan waktu. Bahasa Indonesia membuka dengan subjek “pekerjaan”, lalu “baru saja”, dan kata kerja “selesai” di akhir.",
    "jp": [
      {
        "h": "たった<ruby>今<rt>いま</rt></ruby>、",
        "ro": "tatta ima,",
        "r": "waktu",
        "gl": "baru saja",
        "n": "たった今 berarti “baru saja” atau “tepat tadi”."
      },
      {
        "h": "<ruby>仕事<rt>しごと</rt></ruby>が",
        "ro": "shigoto ga",
        "r": "subjek",
        "gl": "pekerjaan",
        "n": "Partikel が menandai subjek: yang mengalami selesai."
      },
      {
        "h": "<ruby>終<rt>おわ</rt></ruby>った",
        "ro": "owatta",
        "r": "tindakan",
        "gl": "selesai",
        "n": "Bentuk lampau た."
      },
      {
        "h": "ところ",
        "ro": "tokoro",
        "r": "pola",
        "gl": "baru saja",
        "n": "Setelah bentuk た, ところ berarti tindakan baru saja selesai."
      },
      {
        "h": "です。",
        "ro": "desu",
        "r": "sopan",
        "gl": "penutup sopan",
        "n": "です hanya membuat kalimat terdengar sopan. Bahasa Indonesia tidak punya padanannya, jadi tidak diterjemahkan."
      }
    ],
    "id": [
      {
        "t": "Pekerjaan",
        "r": "subjek",
        "f": [
          1
        ]
      },
      {
        "t": "baru saja",
        "r": "waktu",
        "f": [
          0,
          3
        ],
        "n": "たった今 dan たところ sama-sama berarti “baru saja”. Bahasa Indonesia cukup memakainya sekali."
      },
      {
        "t": "selesai",
        "r": "tindakan",
        "f": [
          2
        ]
      }
    ]
  },
  "母はちょうど料理を作っているところです。": {
    "note": "Di Jepang ちょうど berdiri sebelum objek dan kata kerja. Di Indonesia “sedang” maju ke depan kata kerja dan keterangan waktu “sekarang” pindah ke akhir kalimat.",
    "jp": [
      {
        "h": "<ruby>母<rt>はは</rt></ruby>は",
        "ro": "haha wa",
        "r": "subjek",
        "gl": "ibu",
        "n": "Partikel は menandai topik: siapa yang sedang dibicarakan."
      },
      {
        "h": "ちょうど",
        "ro": "choudo",
        "r": "waktu",
        "gl": "tepat saat ini",
        "n": "ちょうど menekankan bahwa tindakan terjadi pas pada saat ini."
      },
      {
        "h": "<ruby>料理<rt>りょうり</rt></ruby>を",
        "ro": "ryouri o",
        "r": "objek",
        "gl": "masakan",
        "n": "Partikel を menandai objek."
      },
      {
        "h": "<ruby>作<rt>つく</rt></ruby>っている",
        "ro": "tsukutte iru",
        "r": "tindakan",
        "gl": "membuat",
        "n": "Bentuk ている menunjukkan tindakan yang sedang berlangsung."
      },
      {
        "h": "ところ",
        "ro": "tokoro",
        "r": "pola",
        "gl": "sedang",
        "n": "Setelah bentuk ている, ところ menegaskan bahwa tindakan sedang berada di tengah prosesnya."
      },
      {
        "h": "です。",
        "ro": "desu",
        "r": "sopan",
        "gl": "penutup sopan",
        "n": "です hanya membuat kalimat terdengar sopan. Bahasa Indonesia tidak punya padanannya, jadi tidak diterjemahkan."
      }
    ],
    "id": [
      {
        "t": "Ibu",
        "r": "subjek",
        "f": [
          0
        ]
      },
      {
        "t": "sedang",
        "r": "pola",
        "f": [
          4
        ]
      },
      {
        "t": "memasak",
        "r": "tindakan",
        "f": [
          2,
          3
        ],
        "n": "料理を作る berarti “membuat masakan”. Bahasa Indonesia punya satu kata untuk itu, yaitu “memasak”."
      },
      {
        "t": "sekarang",
        "r": "waktu",
        "f": [
          1
        ]
      }
    ]
  }
};

export function getSentenceMap(japanese?: string): SentenceMapData | undefined {
  if (!japanese) return undefined;
  return SENTENCE_MAPS[japanese.replace(/<rt>[\s\S]*?<\/rt>|<[^>]+>|\s/g, "")];
}
