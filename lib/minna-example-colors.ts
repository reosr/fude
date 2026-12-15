import type { GrammarColorSegment, GrammarRole } from "@/components/GrammarPatternDisplay";

// Pemecahan warna per bagian kalimat untuk contoh Minna bab 11+. Format: [kode:teks].
// Spasi dan furigana diambil dari data bab; di sini cukup teks polosnya.
const ROLES: Record<string, GrammarRole> = {
  t: "topic", s: "subject", o: "object", a: "action", p: "predicate", l: "location",
  d: "destination", m: "method", w: "time", n: "quantity", r: "relation",
  q: "question", x: "modifier", y: "reason", e: "polite", c: "complement",
};

export const MINNA_EXAMPLE_COLORS: Record<string, [string, string][]> = {
  "2:1": [
    [
      "[t:これは][p:本][q:ですか]、[p:雑誌][q:ですか]。",
      "[t:Ini] [p:buku] [q:atau] [p:majalah] [q:?]"
    ],
    [
      "[p:本][e:です]。",
      "[p:Buku]."
    ],
    [
      "[t:これは][p:本][q:ですか]、[p:新聞][q:ですか]。",
      "[t:Ini] [p:buku] [q:atau] [p:koran] [q:?]"
    ],
    [
      "[t:それは][p:辞書][q:ですか]、[p:ノート][q:ですか]。",
      "[t:Itu] [p:kamus] [q:atau] [p:buku catatan] [q:?]"
    ]
  ],
  "3:1": [
    [
      "[t:トイレは][l:あそこ][e:です]。",
      "[t:Toilet] [c:ada] [l:di sana]."
    ],
    [
      "[t:銀行は][q:どこですか]。",
      "[q:Di mana] [t:bank]?"
    ],
    [
      "[t:郵便局は][l:あそこ][e:です]。",
      "[t:Kantor pos] [c:ada] [l:di sana]."
    ],
    [
      "[t:エレベーターは][q:どこですか]。",
      "[q:Di mana] [t:lift]?"
    ]
  ],
  "3:2": [
    [
      "[t:電話は][l:二階][e:です]。",
      "[t:Telepon] [c:ada] [l:di lantai dua]."
    ],
    [
      "[t:事務所は][l:あそこ][e:です]。",
      "[t:Kantor] [c:ada] [l:di sana]."
    ],
    [
      "[t:エレベーターは][l:三階][e:です]。",
      "[t:Lift] [c:ada] [l:di lantai tiga]."
    ],
    [
      "[t:事務所は][l:二階][e:です]。",
      "[t:Kantor] [c:ada] [l:di lantai dua]."
    ]
  ],
  "3:3": [
    [
      "[t:受付は][l:こちら][e:です]。",
      "[t:Resepsionis] [c:ada] [l:di sebelah sini]."
    ],
    [
      "[t:お手洗いは][l:あちら][e:です]。",
      "[t:Toilet] [c:ada] [l:di sebelah sana]."
    ],
    [
      "[t:出口は][l:こちら][e:です]。",
      "[t:Pintu keluar] [c:ada] [l:di sebelah sini]."
    ],
    [
      "[t:銀行は][l:こちら][e:です]。",
      "[t:Bank] [c:ada] [l:di sebelah sini]."
    ]
  ],
  "5:1": [
    [
      "[m:バスで][d:会社へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke kantor] [m:naik bus]."
    ],
    [
      "[m:電車で][d:京都へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke Kyoto] [m:naik kereta]."
    ],
    [
      "[m:歩いて][d:学校へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke sekolah] [m:dengan berjalan kaki]."
    ],
    [
      "[m:タクシーで][d:駅へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke stasiun] [m:naik taksi]."
    ]
  ],
  "5:2": [
    [
      "[r:友達と][d:東京へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke Tokyo] [r:bersama teman]."
    ],
    [
      "[m:一人で][d:日本へ][a:来ました]。",
      "[c:Saya] [a:datang] [d:ke Jepang] [m:sendirian]."
    ],
    [
      "[r:家族と][d:大阪へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke Osaka] [r:bersama keluarga]."
    ],
    [
      "[r:兄と][d:日本へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke Jepang] [r:bersama kakak laki-laki]."
    ]
  ],
  "5:5": [
    [
      "A:[q:いつ] [d:日本へ] [a:行きますか]。[c:B:][w:来週] [a:行きます]。",
      "A: [q:Kapan] [c:Anda] [a:pergi] [d:ke Jepang]? [c:B:] [c:Saya] [a:pergi] [w:minggu depan]."
    ],
    [
      "A:[t:誕生日は] [q:いつですか]。[c:B:][w:五月五日][e:です]。",
      "A: [q:Kapan] [t:ulang tahun] [c:Anda]? [c:B:] [w:Tanggal 5 Mei]."
    ],
    [
      "A:[q:いつ] [d:東京へ] [a:帰りますか]。[c:B:][w:日曜日に] [a:帰ります]。",
      "A: [q:Kapan] [c:Anda] [a:pulang] [d:ke Tokyo]? [c:B:] [c:Saya] [a:pulang] [w:pada hari Minggu]."
    ],
    [
      "[q:いつ] [d:家へ] [a:帰りますか]。",
      "[q:Kapan] [c:kamu] [a:pulang] [d:ke rumah]?"
    ]
  ],
  "5:6": [
    [
      "A:[w:毎日] [q:何で] [d:学校へ] [a:行きますか]。[c:B:][m:バスで] [a:行きます]。",
      "A: [w:Setiap hari] [c:Anda] [a:pergi] [d:ke sekolah] [q:dengan apa]? [c:B:] [c:Saya] [a:pergi] [m:dengan bus]."
    ],
    [
      "A:[d:会社へ] [q:何で] [a:来ますか]。[c:B:][m:自転車で] [a:来ます]。",
      "A: [c:Anda] [a:datang] [d:ke kantor] [q:dengan apa]? [c:B:] [c:Saya] [a:datang] [m:dengan sepeda]."
    ],
    [
      "A:[w:今晩] [q:何で] [a:帰りますか]。[c:B:][m:歩いて] [a:帰ります]。",
      "A: [w:Nanti malam] [c:Anda] [a:pulang] [q:dengan apa]? [c:B:] [c:Saya] [a:pulang] [m:dengan berjalan kaki]."
    ],
    [
      "[q:何で] [o:日本語を] [a:書きますか]。",
      "[q:Dengan apa] [c:kamu] [a:menulis] [o:bahasa Jepang]?"
    ]
  ],
  "5:7": [
    [
      "A:[w:日曜日]、[q:だれと] [d:東京へ] [a:行きますか]。[c:B:][r:友達と] [a:行きます]。",
      "A: [w:Hari Minggu], [q:dengan siapa] [c:Anda] [a:pergi] [d:ke Tokyo]? [c:B:] [c:Saya] [a:pergi] [r:bersama teman]."
    ],
    [
      "A:[q:だれと] [o:昼ごはんを] [a:食べますか]。[c:B:][r:家族と] [a:食べます]。",
      "A: [q:Dengan siapa] [c:Anda] [a:makan] [o:siang]? [c:B:] [c:Saya] [a:makan] [r:bersama keluarga]."
    ],
    [
      "A:[q:だれと] [d:学校へ] [a:行きますか]。[c:B:][m:ひとりで] [a:行きます]。",
      "A: [q:Dengan siapa] [c:Anda] [a:pergi] [d:ke sekolah]? [c:B:] [c:Saya] [a:pergi] [m:sendirian]."
    ],
    [
      "[q:だれと] [o:映画を] [a:見ますか]。",
      "[q:Dengan siapa] [c:kamu] [a:menonton] [o:film]?"
    ]
  ],
  "6:1": [
    [
      "[w:日曜日に][o:サッカーを][a:します]。",
      "[c:Saya] [a:bermain] [o:sepak bola] [w:pada hari Minggu]."
    ],
    [
      "[r:友達と][o:テニスを][a:します]。",
      "[c:Saya] [a:bermain] [o:tenis] [r:bersama teman]."
    ],
    [
      "[w:来週]、[o:パーティーを][a:します]。",
      "[w:Minggu depan] [c:kami] [a:mengadakan] [o:pesta]."
    ],
    [
      "[w:毎日][o:仕事を][a:します]。",
      "[c:Saya] [a:melakukan] [o:pekerjaan] [w:setiap hari]."
    ],
    [
      "[w:昨日]、[o:サッカーを][a:しました]。",
      "[w:Kemarin] [c:saya] [a:bermain] [o:sepak bola]."
    ]
  ],
  "6:2": [
    [
      "[l:図書館で][a:勉強します]。",
      "[c:Saya] [a:belajar] [l:di perpustakaan]."
    ],
    [
      "[l:食堂で][o:昼ごはんを][a:食べます]。",
      "[c:Saya] [a:menyantap] [o:hidangan siang] [l:di kantin]."
    ],
    [
      "[l:公園で][r:友達と][o:サッカーを][a:します]。",
      "[c:Saya] [a:bermain] [o:sepak bola] [r:bersama teman] [l:di taman]."
    ],
    [
      "[l:学校で][o:日本語を][a:勉強します]。",
      "[c:Saya] [a:belajar] [o:bahasa Jepang] [l:di sekolah]."
    ]
  ],
  "6:3": [
    [
      "[x:いっしょに][o:映画を][a:見][q:ませんか]。",
      "[q:Maukah] [c:kamu] [a:menonton] [o:film] [x:bersama]?"
    ],
    [
      "[w:土曜日に][o:テニスを][a:し][q:ませんか]。",
      "[q:Maukah] [c:kamu] [a:bermain] [o:tenis] [w:pada hari Sabtu]?"
    ],
    [
      "[x:いっしょに][d:公園へ][a:行き][q:ませんか]。",
      "[q:Maukah] [c:kamu] [a:pergi] [d:ke taman] [x:bersama]?"
    ],
    [
      "[x:いっしょに][o:昼ごはんを][a:食べ][q:ませんか]。",
      "[q:Maukah] [c:kamu] [a:makan] [o:siang] [x:bersama]?"
    ]
  ],
  "6:4": [
    [
      "[x:少し][a:休みましょう]。",
      "[a:Mari istirahat] [x:sebentar]."
    ],
    [
      "[x:いっしょに][o:昼ごはんを][a:食べましょう]。",
      "[a:Ayo menyantap] [o:hidangan siang] [x:bersama]."
    ],
    [
      "[l:ここで][x:少し][a:休みましょう]。",
      "[a:Ayo istirahat] [x:sebentar] [l:di sini]."
    ],
    [
      "[x:いっしょに][d:図書館へ][a:行きましょう]。",
      "[a:Ayo pergi] [d:ke perpustakaan] [x:bersama-sama]."
    ]
  ],
  "6:5": [
    [
      "[o:朝ごはんを][a:食べます]。[r:それから]、[d:学校へ][a:行きます]。",
      "[c:Saya] [a:menyantap] [o:sarapan]. [r:Setelah itu], [c:saya] [a:pergi] [d:ke sekolah]."
    ],
    [
      "[l:図書館で][a:勉強します]。[r:それから]、[a:うちへ帰ります]。",
      "[c:Saya] [a:belajar] [l:di perpustakaan]. [r:Setelah itu], [c:saya] [a:pulang]."
    ],
    [
      "[l:店で][o:パンを][a:買いました]。[r:それから]、[o:コーヒーを][a:飲みました]。",
      "[c:Saya] [a:membeli] [o:roti] [l:di toko]. [r:Setelah itu], [c:saya] [a:minum] [o:kopi]."
    ],
    [
      "[a:晩ごはんを食べます]。[r:それから]、[o:宿題を][a:します]。",
      "[c:Saya] [a:makan malam]. [r:Setelah itu], [c:saya] [a:mengerjakan] [o:PR]."
    ]
  ],
  "7:0": [
    [
      "[m:はしで][a:食べます]。",
      "[c:Saya] [a:makan] [m:dengan sumpit]."
    ],
    [
      "[m:ナイフで][o:肉を][a:切ります]。",
      "[c:Saya] [a:memotong] [o:daging] [m:dengan pisau]."
    ],
    [
      "[m:ペンで][o:名前を][a:書きます]。",
      "[c:Saya] [a:menulis] [o:nama] [m:dengan pulpen]."
    ],
    [
      "[m:スプーンで][o:スープを][a:飲みます]。",
      "[c:Saya] [a:minum] [o:sup] [m:dengan sendok]."
    ]
  ],
  "7:1": [
    [
      "[m:日本語で][o:手紙を][a:書きます]。",
      "[c:Saya] [a:menulis] [o:surat] [m:dalam bahasa Jepang]."
    ],
    [
      "[m:英語で][a:話します]。",
      "[c:Saya] [a:berbicara] [m:dalam bahasa Inggris]."
    ],
    [
      "[m:日本語で][o:メールを][a:書きます]。",
      "[c:Saya] [a:menulis] [o:email] [m:dalam bahasa Jepang]."
    ],
    [
      "[m:日本語で][a:質問します]。",
      "[c:Saya] [a:bertanya] [m:dalam bahasa Jepang]."
    ]
  ],
  "7:2": [
    [
      "[t:「ありがとう」は][m:英語で][p:「Thank you」][e:です]。",
      "[t:“Arigatou”] [m:dalam bahasa Inggris] [e:adalah] [p:“Thank you”.]"
    ],
    [
      "[t:「さようなら」は][m:英語で][p:「Goodbye」][e:です]。",
      "[t:“Sayounara”] [m:dalam bahasa Inggris] [e:adalah] [p:“Goodbye”.]"
    ],
    [
      "[t:「先生」は][m:英語で][p:「teacher」][e:です]。",
      "[t:「先生」] [m:dalam bahasa Inggris] [e:adalah] [p:“teacher”.]"
    ],
    [
      "[t:「おはよう」は][m:英語で][p:「Good morning」][e:です]。",
      "[t:“Ohayou”] [m:dalam bahasa Inggris] [e:adalah] [p:“Good morning”.]"
    ]
  ],
  "7:3": [
    [
      "[t:私は][d:友達に][o:花を][a:あげました]。",
      "[t:Saya] [a:memberikan] [o:bunga] [d:kepada teman]."
    ],
    [
      "[t:ミラーさんは][d:妹に][o:本を][a:あげます]。",
      "[t:Miller] [a:memberikan] [o:buku] [d:kepada adik perempuannya]."
    ],
    [
      "[t:木村さんは][d:妹に][o:花を][a:あげました]。",
      "[t:Kimura] [a:memberikan] [o:bunga] [d:kepada adik perempuannya]."
    ],
    [
      "[t:父は][d:母に][o:花を][a:あげました]。",
      "[t:Ayah] [a:memberikan] [o:bunga] [d:kepada ibu]."
    ]
  ],
  "7:4": [
    [
      "[t:私は][r:友達に][o:本を][a:もらいました]。",
      "[t:Saya] [a:menerima] [o:buku] [r:dari teman]."
    ],
    [
      "[t:母は][r:先生から][o:花を][a:もらいました]。",
      "[t:Ibu] [a:menerima] [o:bunga] [r:dari guru]."
    ],
    [
      "[t:弟は][r:友達から][o:手紙を][a:もらいました]。",
      "[t:Adik laki-laki] [a:menerima] [o:surat] [r:dari temannya]."
    ],
    [
      "[t:私は][r:友達から][o:手紙を][a:もらいました]。",
      "[t:Saya] [a:menerima] [o:surat] [r:dari teman]."
    ]
  ],
  "7:5": [
    [
      "[w:もう][o:昼ごはんを][a:食べました][q:か]。",
      "[c:Apakah kamu] [w:sudah] [a:makan] [o:siang] [q:?]"
    ],
    [
      "[q:はい、][w:もう][a:食べました]。",
      "[q:Ya,] [c:saya] [w:sudah] [a:makan]."
    ],
    [
      "[q:いいえ、][w:まだ][e:です]。",
      "[q:Tidak,] [w:belum]."
    ],
    [
      "[w:もう][o:宿題を][a:しました][q:か]。",
      "[c:Apakah kamu] [w:sudah] [a:mengerjakan] [o:PR] [q:?]"
    ]
  ],
  "8:2": [
    [
      "[x:新しい][p:車][e:です]。",
      "[p:Mobil] [x:baru]."
    ],
    [
      "[x:静かな][p:町][e:です]。",
      "[p:Kota] [x:yang tenang]."
    ],
    [
      "[t:これは][x:有名な][p:店][e:です]。",
      "[t:Ini] [p:toko] [x:yang terkenal]."
    ],
    [
      "[t:これは][x:小さい][p:部屋][e:です]。",
      "[t:Ini] [e:adalah] [p:kamar] [x:yang kecil]."
    ]
  ],
  "9:0": [
    [
      "[t:私は][s:音楽が][p:好き][e:です]。",
      "[t:Saya] [p:suka] [s:musik]."
    ],
    [
      "[t:弟は][s:野菜が][p:嫌い][e:です]。",
      "[t:Adik laki-laki] [c:saya] [p:tidak suka] [s:sayuran]."
    ],
    [
      "[t:魚は][p:あまり好きじゃありません]。",
      "[c:Saya] [p:tidak terlalu suka] [t:ikan]."
    ],
    [
      "[t:私は][s:コーヒーが][p:好き][e:です]。",
      "[t:Saya] [p:suka] [s:kopi]."
    ]
  ],
  "9:1": [
    [
      "[t:ミラーさんは][s:日本語が][p:上手][e:です]。",
      "[t:Miller] [p:mahir] [s:bahasa Jepang]."
    ],
    [
      "[t:私は][s:歌が][p:下手][e:です]。",
      "[t:Saya] [p:kurang pandai] [s:menyanyi]."
    ],
    [
      "[t:田中さんは][s:料理が][p:上手][e:です]。",
      "[t:Tanaka] [p:mahir] [s:memasak]."
    ],
    [
      "[t:妹は][s:料理が][p:上手][e:です]。",
      "[t:Adik perempuan] [c:saya] [p:pandai] [s:memasak]."
    ]
  ],
  "9:3": [
    [
      "[t:私は][s:時間が][a:あります]。",
      "[t:Saya] [a:punya] [s:waktu]."
    ],
    [
      "[w:明日][s:会議が][a:あります]。",
      "[w:Besok] [a:ada] [s:rapat]."
    ],
    [
      "[s:兄弟が][a:います]。",
      "[c:Saya] [a:punya] [s:saudara kandung]."
    ],
    [
      "[t:私は][s:車が][a:あります]。",
      "[t:Saya] [a:punya] [s:mobil]."
    ]
  ],
  "9:4": [
    [
      "[s:時間が][a:ありません][y:から]、[o:テレビを][a:見ません]。",
      "[y:Karena] [c:saya] [a:tidak punya] [s:waktu], [c:saya] [a:tidak menonton] [o:televisi]."
    ],
    [
      "[q:どうして][o:日本語を][a:勉強しますか]。",
      "[q:Mengapa] [c:kamu] [a:belajar] [o:bahasa Jepang]?"
    ],
    [
      "[s:日本語が][p:好き][e:です][y:から]。",
      "[y:Karena] [c:saya] [p:suka] [s:bahasa Jepang]."
    ],
    [
      "[p:忙しい][e:です][y:から]、[w:今日は][a:行きません]。",
      "[y:Karena] [p:sibuk], [w:hari ini] [c:saya] [a:tidak pergi]."
    ]
  ],
  "10:1": [
    [
      "[l:部屋に][s:猫が][a:います]。",
      "[l:Di kamar] [a:ada] [s:kucing]."
    ],
    [
      "[l:教室に][s:学生が][a:います]。",
      "[l:Di kelas] [a:ada] [s:pelajar]."
    ],
    [
      "[l:公園に][q:誰が][a:いますか]。",
      "[q:Siapa] [a:yang ada] [l:di taman]?"
    ],
    [
      "[l:学校に][s:先生が][a:います]。",
      "[l:Di sekolah] [a:ada] [s:guru]."
    ]
  ],
  "10:4": [
    [
      "[t:田中さんは][l:事務所に][a:います]。",
      "[t:Tanaka] [a:berada] [l:di kantor]."
    ],
    [
      "[t:猫は][l:部屋に][a:います]。",
      "[t:Kucing] [a:berada] [l:di kamar]."
    ],
    [
      "[t:子供たちは][q:どこに][a:いますか]。",
      "[t:Anak-anak] [a:berada] [q:di mana]?"
    ],
    [
      "[t:先生は][l:教室に][a:います]。",
      "[t:Guru] [a:berada] [l:di kelas]."
    ]
  ],
  "10:5": [
    [
      "[l:部屋に][s:机や][s:ベッドなどが][a:あります]。",
      "[l:Di kamar] [a:ada] [s:meja,] [s:tempat tidur, dan sebagainya]."
    ],
    [
      "[l:公園に][s:木や][s:花などが][a:あります]。",
      "[l:Di taman] [a:ada] [s:pohon,] [s:bunga, dan sebagainya]."
    ],
    [
      "[l:教室には][s:机や][s:椅子などが][a:あります]。",
      "[l:Di kelas] [a:ada] [s:meja,] [s:kursi, dan sebagainya]."
    ],
    [
      "[l:スーパーには][s:野菜や][s:果物などが][a:あります]。",
      "[l:Di supermarket] [a:ada] [s:sayuran,] [s:buah-buahan, dan sebagainya]."
    ]
  ],
  "11:0": [
    [
      "[s:りんごが][n:三つ][a:あります]。",
      "[a:Ada] [n:tiga buah] [s:apel]. (benda umum)"
    ],
    [
      "[s:子どもが][n:二人][a:います]。",
      "[a:Ada] [n:dua orang] [s:anak]. (orang)"
    ],
    [
      "[l:教室に][s:学生が][q:何人][a:いますか]。",
      "[a:Ada] [q:berapa orang] [s:pelajar] [l:di kelas]? (pertanyaan orang)"
    ],
    [
      "[o:切手を][n:五枚][a:買いました]。",
      "[c:Saya] [a:membeli] [n:lima lembar] [o:perangko]. (benda datar)"
    ],
    [
      "[l:駐車場に][s:車が][n:二台][a:あります]。",
      "[a:Ada] [n:dua] [s:mobil] [l:di tempat parkir]. (kendaraan/mesin)"
    ],
    [
      "[o:ジュースを][n:一本][a:ください]。",
      "[a:Tolong beri saya] [n:satu botol] [o:jus]. (benda panjang/wadah)"
    ],
    [
      "[s:猫が][n:三匹][a:います]。",
      "[a:Ada] [n:tiga ekor] [s:kucing]. (hewan kecil)"
    ],
    [
      "[o:本を][n:一冊][a:読みました]。",
      "[c:Saya] [a:membaca] [n:satu] [o:buku]. (buku/jilid)"
    ]
  ],
  "11:1": [
    [
      "[l:机の上に][s:本が][n:三冊][a:あります]。",
      "[a:Ada] [n:tiga] [s:buku] [l:di atas meja]."
    ],
    [
      "[o:切手を][n:五枚][a:買いました]。",
      "[c:Saya] [a:membeli] [n:lima lembar] [o:perangko]."
    ],
    [
      "[x:80円の][o:切手を][n:一枚][a:ください]。",
      "[a:Tolong beri saya] [n:satu lembar] [o:perangko] [x:seharga 80 yen]."
    ],
    [
      "[l:会議室に][q:何人][a:いますか]。",
      "[a:Ada] [q:berapa orang] [l:di ruang rapat]?"
    ],
    [
      "[l:机の上に][s:花瓶が][n:二つ][a:あります]。",
      "[a:Ada] [n:dua] [s:vas bunga] [l:di atas meja]."
    ],
    [
      "[l:スーパーで][o:卵を][n:六つ][a:買いました]。",
      "[c:Saya] [a:membeli] [n:enam butir] [o:telur] [l:di supermarket]."
    ],
    [
      "[l:会議室に][s:先生が][n:三人][a:います]。",
      "[a:Ada] [n:tiga orang] [s:guru] [l:di ruang rapat]."
    ]
  ],
  "11:2": [
    [
      "[w:一週間に][n:一回][o:テニスを][a:します]。",
      "[c:Saya] [a:bermain] [o:tenis] [n:satu kali] [w:seminggu]."
    ],
    [
      "[w:一か月に][n:二回][o:映画を][a:見ます]。",
      "[c:Saya] [a:menonton] [o:film] [n:dua kali] [w:sebulan]."
    ],
    [
      "[w:一日に][n:三回][o:薬を][a:飲みます]。",
      "[c:Saya] [a:minum] [o:obat] [n:tiga kali] [w:sehari]."
    ],
    [
      "[w:一週間に][q:何回][o:日本語を][a:勉強しますか]。",
      "[q:Berapa kali] [w:seminggu] [c:kamu] [a:belajar] [o:bahasa Jepang]?"
    ],
    [
      "[w:一週間に][n:三回][o:サッカーを][a:します]。",
      "[c:Saya] [a:bermain] [o:sepak bola] [n:tiga kali] [w:seminggu]."
    ],
    [
      "[w:一か月に][n:一回][d:歯医者へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke dokter gigi] [n:satu kali] [w:sebulan]."
    ],
    [
      "[w:一年に][n:二回][d:国へ][a:帰ります]。",
      "[c:Saya] [a:pulang] [d:ke negara asal] [n:dua kali] [w:setahun]."
    ]
  ],
  "11:3": [
    [
      "[l:日本で][w:三か月][o:日本語を][a:勉強しました]。",
      "[c:Saya] [a:belajar] [o:bahasa Jepang] [w:selama tiga bulan] [l:di Jepang]."
    ],
    [
      "[w:毎日][w:二時間][o:日本語を][a:勉強します]。",
      "[c:Saya] [a:belajar] [o:bahasa Jepang] [w:selama dua jam] [w:setiap hari]."
    ],
    [
      "[w:毎日][q:どのくらい][o:日本語を][a:勉強しますか]。",
      "[q:Berapa lama] [c:kamu] [a:belajar] [o:bahasa Jepang] [w:setiap hari]?"
    ],
    [
      "[w:夏休みに][w:二週間][d:国へ][a:帰りました]。",
      "[c:Saya] [a:pulang] [d:ke negara asal] [w:selama dua minggu] [w:saat liburan musim panas]."
    ],
    [
      "[w:毎朝][w:三十分][a:歩きます]。",
      "[c:Saya] [a:berjalan kaki] [w:selama tiga puluh menit] [w:setiap pagi]."
    ],
    [
      "[w:きのう][w:三時間][o:本を][a:読みました]。",
      "[w:Kemarin] [c:saya] [a:membaca] [o:buku] [w:selama tiga jam]."
    ],
    [
      "[l:日本で][w:二年間][a:働きました]。",
      "[c:Saya] [a:bekerja] [l:di Jepang] [w:selama dua tahun]."
    ]
  ],
  "11:4": [
    [
      "[l:私の国から][d:日本まで][m:飛行機で][w:七時間][a:かかります]。",
      "[l:Dari negara saya] [d:ke Jepang] [a:memerlukan waktu] [w:tujuh jam] [m:dengan pesawat]."
    ],
    [
      "[l:駅から][d:会社まで][m:バスで][w:三十分][a:かかります]。",
      "[l:Dari stasiun] [d:ke kantor] [a:memerlukan waktu] [w:30 menit] [m:dengan bus]."
    ],
    [
      "[l:家から][d:学校まで][q:どのくらい][a:かかりますか]。",
      "[q:Berapa lama] [a:waktu yang diperlukan] [l:dari rumah] [d:ke sekolah]?"
    ],
    [
      "[l:空港から][d:町まで][m:タクシーで][w:四十分][a:かかります]。",
      "[l:Dari bandara] [d:ke kota] [a:memerlukan waktu] [w:40 menit] [m:dengan taksi]."
    ],
    [
      "[l:家から][d:駅まで][w:十五分][a:かかります]。",
      "[l:Dari rumah] [d:ke stasiun] [a:perlu waktu] [w:lima belas menit]."
    ],
    [
      "[l:学校から][d:家まで][m:自転車で][w:二十分][a:かかります]。",
      "[l:Dari sekolah] [d:ke rumah] [a:perlu waktu] [w:dua puluh menit] [m:dengan sepeda]."
    ],
    [
      "[l:ここから][d:空港まで][m:車で][w:一時間][a:かかります]。",
      "[l:Dari sini] [d:ke bandara] [a:perlu waktu] [w:satu jam] [m:dengan mobil]."
    ]
  ],
  "11:5": [
    [
      "[d:駅まで][w:十分ぐらい][a:かかります]。",
      "[d:Ke stasiun] [a:memerlukan waktu] [w:sekitar sepuluh menit]."
    ],
    [
      "[w:毎日][w:一時間ぐらい][o:日本語を][a:勉強します]。",
      "[c:Saya] [a:belajar] [o:bahasa Jepang] [w:sekitar satu jam] [w:setiap hari]."
    ],
    [
      "[l:駅から][d:学校まで][w:二十分ぐらい][a:かかります]。",
      "[l:Dari stasiun] [d:ke sekolah] [a:perlu waktu] [w:sekitar dua puluh menit]."
    ],
    [
      "[w:毎晩][w:三十分ぐらい][o:本を][a:読みます]。",
      "[w:Setiap malam] [c:saya] [a:membaca] [o:buku] [w:sekitar tiga puluh menit]."
    ],
    [
      "[w:毎日][w:二時間ぐらい][o:本を][a:読みます]。",
      "[c:Saya] [a:membaca] [o:buku] [w:sekitar dua jam] [w:setiap hari]."
    ],
    [
      "[w:今日は][s:友達が][n:五人ぐらい][a:来ます]。",
      "[w:Hari ini] [n:sekitar lima orang] [s:teman] [a:akan datang]."
    ],
    [
      "[w:一週間に][n:二回ぐらい][o:映画を][a:見ます]。",
      "[c:Saya] [a:menonton] [o:film] [n:sekitar dua kali] [w:seminggu]."
    ]
  ],
  "11:6": [
    [
      "[o:りんごを][n:三つだけ][a:買いました]。",
      "[c:Saya] [n:hanya] [a:membeli] [n:tiga buah] [o:apel]."
    ],
    [
      "[w:毎日][w:二時間だけ][a:勉強します]。",
      "[c:Saya] [a:belajar] [w:hanya dua jam] [w:setiap hari]."
    ],
    [
      "[w:今日は][o:水を][n:一杯だけ][a:飲みました]。",
      "[w:Hari ini] [c:saya] [n:hanya] [a:minum] [n:segelas] [o:air]."
    ],
    [
      "[o:りんごを][n:一つだけ][a:食べました]。",
      "[c:Saya] [n:hanya] [a:makan] [n:satu buah] [o:apel]."
    ],
    [
      "[o:水だけ][a:飲みます]。",
      "[c:Saya] [n:hanya] [a:minum] [o:air]."
    ],
    [
      "[w:今日は][o:パンを][n:一つだけ][a:食べました]。",
      "[w:Hari ini] [c:saya] [n:hanya] [a:makan] [n:satu] [o:roti]."
    ],
    [
      "[t:休みは][p:日曜日だけ][e:です]。",
      "[t:Hari libur saya] [p:hanya hari Minggu]."
    ]
  ],
  "12:0": [
    [
      "[w:昨日は][p:寒かったです]。",
      "[w:Kemarin] [p:dingin]. (KS-い, lampau positif)"
    ],
    [
      "[w:昨日は][p:寒くなかったです]。",
      "[w:Kemarin] [p:tidak dingin]. (KS-い, lampau negatif)"
    ],
    [
      "[t:京都は][p:静か][e:でした]。",
      "[t:Kyoto] [e:dahulu/kemarin] [p:tenang]. (KS-な, lampau positif)"
    ],
    [
      "[t:京都は][p:静かじゃありませんでした]。",
      "[t:Kyoto] dahulu/kemarin [p:tidak tenang]. (KS-な, lampau negatif)"
    ],
    [
      "[w:昨日は][p:休み][e:でした]。",
      "[w:Kemarin] adalah [p:hari libur]. (kata benda, lampau positif)"
    ],
    [
      "[w:昨日は][p:休みではありませんでした]。",
      "[w:Kemarin] [p:bukan hari libur]. (kata benda, lampau negatif)"
    ],
    [
      "[t:昨日の天気は][p:よかったです]。",
      "[t:Cuaca kemarin] [p:bagus]. (いい→よかったです)"
    ],
    [
      "[t:昨日の天気は][p:よくなかったです]。",
      "[t:Cuaca kemarin] [p:tidak bagus]. (いい→よくなかったです)"
    ]
  ],
  "12:1": [
    [
      "[t:電車は][r:バスより][p:速いです]。",
      "[t:Kereta] [p:lebih cepat] [r:daripada bus]."
    ],
    [
      "[t:夏は][r:冬より][p:暑いです]。",
      "[t:Musim panas] [p:lebih panas] [r:daripada musim dingin]."
    ],
    [
      "[t:大阪は][r:東京より][p:小さいです]。",
      "[t:Osaka] [p:lebih kecil] [r:daripada Tokyo]."
    ],
    [
      "[t:飛行機は][r:船より][p:速いです]。",
      "[t:Pesawat] [p:lebih cepat] [r:daripada kapal]."
    ],
    [
      "[t:山は][r:海より][p:涼しいです]。",
      "[t:Pegunungan] [p:lebih sejuk] [r:daripada laut]."
    ],
    [
      "[t:新幹線は][r:バスより][p:速いです]。",
      "[t:Shinkansen] [p:lebih cepat] [r:daripada bus]."
    ],
    [
      "[t:今日は][r:昨日より][p:暖かいです]。",
      "[t:Hari ini] [p:lebih hangat] [r:daripada kemarin]."
    ]
  ],
  "12:2": [
    [
      "[t:バスは][r:新幹線ほど][p:速くないです]。",
      "[t:Bus] [p:tidak secepat] [r:Shinkansen]."
    ],
    [
      "[t:この店は][r:あの店ほど][p:高くないです]。",
      "[t:Toko ini] [p:tidak semahal] [r:toko itu]."
    ],
    [
      "[t:私の町は][r:東京ほど][p:にぎやかじゃありません]。",
      "[t:Kota saya] [p:tidak seramai] [r:Tokyo]."
    ],
    [
      "[t:このホテルは][r:あのホテルほど][p:便利じゃありません]。",
      "[t:Hotel ini] [p:tidak sepraktis] [r:hotel itu]."
    ],
    [
      "[t:きょうは][r:昨日ほど][p:寒くないです]。",
      "[t:Hari ini] [p:tidak sedingin] [r:kemarin]."
    ],
    [
      "[t:この店は][r:あの店ほど][p:静かじゃありません]。",
      "[t:Toko ini] [p:tidak setenang] [r:toko itu]."
    ],
    [
      "[t:今週は][r:先週ほど][p:忙しくないです]。",
      "[t:Minggu ini] [p:tidak sesibuk] [r:minggu lalu]."
    ]
  ],
  "12:3": [
    [
      "[s:コーヒーと紅茶と][q:どちらが][p:好きですか]。— [s:コーヒーのほうが][p:好きです]。",
      "[q:Mana yang] [p:lebih kamu sukai], [s:kopi atau teh]? — [c:Saya] [p:lebih suka] [s:kopi]."
    ],
    [
      "[s:日本とインドネシアと][q:どちらが][p:暑いですか]。— [s:インドネシアのほうが][p:暑いです]。",
      "[q:Mana yang] [p:lebih panas], [s:Jepang atau Indonesia]? — [s:Indonesia] [p:lebih panas]."
    ],
    [
      "[s:りんごとバナナと][q:どちらが][p:好きですか]。— [s:どちらも][p:好きです]。",
      "[q:Mana yang] [p:lebih kamu sukai], [s:apel atau pisang]? — [c:Saya] [p:suka] [s:keduanya]."
    ],
    [
      "[s:コーヒーと紅茶と][q:どちらが][p:好きですか]。— [s:どちらも][p:好きじゃありません]。",
      "[q:Mana yang] [p:lebih kamu sukai], [s:kopi atau teh]? — [c:Saya] [p:tidak suka] [s:keduanya]."
    ],
    [
      "[s:夏と冬と][q:どちらが][p:好きですか]。— [s:夏のほうが][p:好きです]。",
      "[c:Kamu] [p:lebih suka] [s:musim panas atau musim dingin]? — [c:Saya] [p:lebih suka] [s:musim panas]."
    ],
    [
      "[s:電車とバスと][q:どちらが][p:便利ですか]。— [s:電車のほうが][p:便利です]。",
      "[q:Mana yang] [p:lebih praktis], [s:kereta atau bus]? — [s:Kereta] [p:lebih praktis]."
    ],
    [
      "[s:りんごとみかんと][q:どちらが][p:安いですか]。— [s:みかんのほうが][p:安いです]。",
      "[q:Mana yang] [p:lebih murah], [s:apel atau jeruk mandarin]? — [s:Jeruk mandarin] [p:lebih murah]."
    ]
  ],
  "12:4": [
    [
      "[l:果物で][s:マンゴーが][r:いちばん][p:好きです]。",
      "[l:Di antara buah-buahan], [c:saya] [r:paling] [p:suka] [s:mangga]."
    ],
    [
      "[l:スポーツで][s:サッカーが][r:いちばん][p:おもしろいです]。",
      "[l:Di antara olahraga], [s:sepak bola] [r:paling] [p:menarik]."
    ],
    [
      "[l:クラスで][q:だれが][r:いちばん][p:背が高いですか]。",
      "[q:Siapa yang] [r:paling] [p:tinggi] [l:di kelas]?"
    ],
    [
      "[l:果物の中で]、[s:ぶどうが][r:いちばん][p:好きです]。",
      "[l:Di antara buah-buahan], [c:saya] [r:paling] [p:suka] [s:anggur]."
    ],
    [
      "[w:一年で][q:いつが][r:いちばん][p:暑いですか]。— [s:八月が][r:いちばん][p:暑いです]。",
      "[w:Dalam setahun], [q:kapan yang] [r:paling] [p:panas]? — [s:Bulan Agustus] [r:paling] [p:panas]."
    ],
    [
      "[l:家族で][q:だれが][r:いちばん][w:早く][a:起きますか]。— [s:母が][r:いちばん][w:早く][a:起きます]。",
      "[l:Di keluarga], [q:siapa yang] [a:bangun] [r:paling] [w:awal]? — [s:Ibu] [a:bangun] [r:paling] [w:awal]."
    ],
    [
      "[l:日本料理で][q:何が][r:いちばん][p:好きですか]。— [s:すしが][r:いちばん][p:好きです]。",
      "[l:Di antara masakan Jepang], [q:apa yang] [r:paling] [p:kamu sukai]? — [c:Saya] [r:paling] [p:suka] [s:sushi]."
    ]
  ],
  "12:5": [
    [
      "[r:まだ][p:寒いです]。",
      "[r:Masih] [p:dingin]."
    ],
    [
      "[r:まだ][p:暑くないです]。",
      "Udara [r:masih] [p:belum panas]."
    ],
    [
      "[t:兄は][r:まだ][a:帰っていません]。",
      "[t:Kakak laki-laki saya] [r:belum] [a:pulang]."
    ],
    [
      "[t:弟は][r:まだ][o:宿題を][a:していません]。",
      "[t:Adik laki-laki saya] [r:belum] [a:mengerjakan] [o:PR]."
    ],
    [
      "[r:まだ][p:学生][e:です]。",
      "[c:Saya] [r:masih] [p:pelajar]."
    ],
    [
      "[r:まだ][s:時間が][a:あります]。",
      "[r:Masih] [a:ada] [s:waktu]."
    ],
    [
      "[t:電車は][r:まだ][a:来ません]。",
      "[t:Kereta] [r:belum] [a:datang]."
    ],
    [
      "[t:山田さんは][r:まだ][a:来ません]。",
      "[t:Yamada] [r:belum] [a:datang]."
    ]
  ],
  "13:0": [
    [
      "[x:新しい][o:自転車が][p:欲しいです]。",
      "[c:Saya] [p:ingin memiliki] [o:sepeda] [x:baru]. (positif)"
    ],
    [
      "[w:今は][o:車が][p:欲しくないです]。",
      "[w:Sekarang] [c:saya] [p:tidak ingin] [o:mobil]. (negatif)"
    ],
    [
      "[w:去年は][x:新しい][o:自転車が][p:欲しかったです]。",
      "[w:Tahun lalu] [c:saya] [p:ingin] [o:sepeda] [x:baru]. (lampau positif)"
    ],
    [
      "[w:去年は][x:新しい][o:パソコンが][p:欲しくなかったです]。",
      "[w:Tahun lalu] [c:saya] [p:tidak ingin] [o:komputer] [x:baru]. (lampau negatif)"
    ],
    [
      "[q:何が][p:欲しいですか]。",
      "[c:Kamu] [p:ingin] [q:apa]? (pertanyaan)"
    ],
    [
      "[w:誕生日に][x:新しい][o:時計が][p:欲しいです]。",
      "[c:Saya] [p:ingin] [o:jam tangan] [x:baru] [w:untuk ulang tahun]."
    ],
    [
      "[w:今は][x:冷たい][o:水が][p:欲しいです]。",
      "[w:Sekarang] [c:saya] [p:ingin] [o:air] [x:dingin]."
    ]
  ],
  "13:1": [
    [
      "[d:日本へ][a:行きたいです]。",
      "[c:Saya] [a:ingin pergi] [d:ke Jepang]. (positif)"
    ],
    [
      "[w:今日は][a:働きたくないです]。",
      "[w:Hari ini] [c:saya] [a:tidak ingin bekerja]. (negatif)"
    ],
    [
      "[w:昨日は][o:友達に][a:会いたかったです]。",
      "[w:Kemarin] [c:saya] [a:ingin bertemu] [o:teman]. (lampau positif)"
    ],
    [
      "[w:昨日は][o:野菜を][a:食べたくなかったです]。",
      "[w:Kemarin] [c:saya] [a:tidak ingin makan] [o:sayur]. (lampau negatif)"
    ],
    [
      "[w:週末]、[q:何を][a:したいですか]。",
      "[q:Apa] yang [a:ingin kamu lakukan] [w:pada akhir pekan]? (pertanyaan)"
    ],
    [
      "[w:来月]、[d:京都へ][a:旅行したいです]。",
      "[w:Bulan depan] [c:saya] [a:ingin berwisata] [d:ke Kyoto]."
    ],
    [
      "[w:今晩]、[r:友達と][o:映画を][a:見たいです]。",
      "[w:Malam ini] [c:saya] [a:ingin menonton] [o:film] [r:bersama teman]."
    ],
    [
      "[w:休みの日は]、[l:海で][a:泳ぎたいです]。",
      "[w:Pada hari libur], [c:saya] [a:ingin berenang] [l:di laut]."
    ]
  ],
  "13:2": [
    [
      "[d:京都へ][y:花を見に][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke Kyoto] [y:untuk melihat bunga]."
    ],
    [
      "[d:スーパーへ][y:牛乳を買いに][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke supermarket] [y:untuk membeli susu]."
    ],
    [
      "[s:友達が][d:うちへ][y:遊びに][a:来ます]。",
      "[s:Teman] [a:datang] [d:ke rumah] [y:untuk bermain]."
    ],
    [
      "[w:日曜日に][y:買い物に][a:行きます]。",
      "[w:Hari Minggu] [c:saya] [a:pergi] [y:berbelanja]. (tujuan berupa kata benda)"
    ],
    [
      "[w:明日]、[d:図書館へ][y:本を借りに][a:行きます]。",
      "[w:Besok] [c:saya] [a:pergi] [d:ke perpustakaan] [y:untuk meminjam buku]."
    ],
    [
      "[r:友達と][y:映画を見に][a:行きます]。",
      "[c:Saya] [a:pergi] [r:bersama teman] [y:untuk menonton film]."
    ],
    [
      "[t:母は][d:スーパーへ][y:野菜を買いに][a:行きます]。",
      "[t:Ibu] [a:pergi] [d:ke supermarket] [y:untuk membeli sayur]."
    ],
    [
      "[w:夏休みに][d:日本へ][y:旅行に][a:行きます]。",
      "[c:Saya] [a:pergi] [y:berwisata] [d:ke Jepang] [w:saat liburan musim panas]."
    ]
  ],
  "13:3": [
    [
      "[o:何か][a:食べたいです]。",
      "[c:Saya] [a:ingin makan] [o:sesuatu]."
    ],
    [
      "[w:週末]、[d:どこかへ][y:遊びに][a:行きませんか]。",
      "[a:Mau pergi] [y:bermain] [d:ke suatu tempat] [w:saat akhir pekan]?"
    ],
    [
      "[s:だれか][a:来ましたか]。",
      "[a:Apakah ada] [s:orang] [a:yang datang]?"
    ],
    [
      "[l:駅で][o:だれかに][a:会いました]。",
      "[c:Saya] [a:bertemu] [o:seseorang] [l:di stasiun]."
    ],
    [
      "[o:何か][a:飲みませんか]。",
      "[a:Mau minum] [o:sesuatu]?"
    ],
    [
      "[l:どこかで][o:昼ごはんを][a:食べたいです]。",
      "[c:Saya] [a:ingin makan] [o:siang] [l:di suatu tempat]."
    ],
    [
      "[o:だれかに][o:電話を][a:かけます]。",
      "[c:Saya] [a:akan menelepon] [o:seseorang]."
    ],
    [
      "[l:どこかに][a:座りたいです]。",
      "[c:Saya] [a:ingin duduk] [l:di suatu tempat]."
    ]
  ],
  "14:0": [
    [
      "[a:買います → 買い → 買って]",
      "Kelompok I: pangkal berakhir dengan い berubah menjadi って."
    ],
    [
      "[a:待ちます → 待ち → 待って]",
      "Kelompok I: pangkal berakhir dengan ち berubah menjadi って."
    ],
    [
      "[a:帰ります → 帰り → 帰って]",
      "Kelompok I: pangkal berakhir dengan り berubah menjadi って. 帰ります termasuk Kelompok I meskipun bentuk kamusnya berakhir dengan る."
    ],
    [
      "[a:飲みます → 飲み → 飲んで]",
      "Kelompok I: pangkal berakhir dengan み berubah menjadi んで."
    ],
    [
      "[a:遊びます → 遊び → 遊んで]",
      "Kelompok I: pangkal berakhir dengan び berubah menjadi んで."
    ],
    [
      "[a:死にます → 死に → 死んで]",
      "Kelompok I: pangkal berakhir dengan に berubah menjadi んで. Ini contoh perubahan bentuk; kata kerjanya digunakan sesuai konteks."
    ],
    [
      "[a:書きます → 書き → 書いて]",
      "Kelompok I: pangkal berakhir dengan き berubah menjadi いて."
    ],
    [
      "[a:泳ぎます → 泳ぎ → 泳いで]",
      "Kelompok I: pangkal berakhir dengan ぎ berubah menjadi いで."
    ],
    [
      "[a:話します → 話し → 話して]",
      "Kelompok I: pangkal berakhir dengan し berubah menjadi して."
    ],
    [
      "[a:行きます → 行き → 行って]",
      "Pengecualian Kelompok I: き biasanya menjadi いて, tetapi 行きます berubah menjadi 行って."
    ],
    [
      "[a:食べます → 食べ → 食べて]",
      "Kelompok II: hilangkan ます, lalu tambahkan て."
    ],
    [
      "[a:見ます → 見 → 見て]",
      "Kelompok II: hilangkan ます, lalu tambahkan て. Contoh ini menunjukkan bahwa pangkal yang berakhir dengan bunyi い juga dapat termasuk Kelompok II."
    ],
    [
      "[a:起きます → 起き → 起きて]",
      "Kelompok II: hilangkan ます, lalu tambahkan て."
    ],
    [
      "[a:します → し → して]",
      "Kelompok III: します berubah secara khusus menjadi して."
    ],
    [
      "[a:勉強します → 勉強し → 勉強して]",
      "Kelompok III: kata benda + します juga berubah menjadi kata benda + して."
    ],
    [
      "[a:来ます → 来 → 来て]",
      "Kelompok III: 来ます dibaca きます dan berubah menjadi 来て, dibaca きて."
    ]
  ],
  "14:1": [
    [
      "[l:ここに][o:名前を][a:書いてください]。",
      "[a:Tolong tulis] [o:nama] [l:di sini]. (く→いて)"
    ],
    [
      "[x:ちょっと][a:待ってください]。",
      "[a:Tolong tunggu] [x:sebentar]. (つ→って)"
    ],
    [
      "[o:このパンを][a:買ってください]。",
      "[a:Tolong beli] [o:roti ini]. (う→って)"
    ],
    [
      "[w:早く][a:帰ってください]。",
      "[a:Tolong pulang] [w:lebih awal]. (る→って)"
    ],
    [
      "[o:本を][a:読んでください]。",
      "[a:Tolong baca] [o:buku]. (む→んで)"
    ],
    [
      "[l:公園で][a:遊んでください]。",
      "[a:Tolong bermain] [l:di taman]. (ぶ→んで)"
    ],
    [
      "[m:ゆっくり][a:話してください]。",
      "[a:Tolong bicara] [m:pelan-pelan]. (す→して)"
    ],
    [
      "[d:ここまで][a:歩いてください]。",
      "[a:Tolong berjalan] [d:sampai sini]. (く→いて)"
    ],
    [
      "[m:日本語で][a:答えてください]。",
      "[a:Tolong jawab] [m:dalam bahasa Jepang]. (kelompok II: る→て)"
    ],
    [
      "[m:ゆっくり][a:泳いでください]。",
      "[a:Tolong berenang] [m:pelan-pelan]. (ぐ→いで)"
    ],
    [
      "[d:ここへ][a:来てください]。",
      "[a:Tolong datang] [d:ke sini]. (来る→来て)"
    ],
    [
      "[o:宿題を][a:してください]。",
      "[a:Tolong kerjakan] [o:PR]. (する→して)"
    ],
    [
      "[d:駅へ][a:行ってください]。",
      "[a:Tolong pergi] [d:ke stasiun]. (行く→行って, pengecualian)"
    ]
  ],
  "14:2": [
    [
      "[o:荷物を][a:持ちましょうか]。",
      "[a:Mau saya bawakan] [o:barang bawaan Anda]?"
    ],
    [
      "[o:ドアを][a:開けましょうか]。",
      "[a:Mau saya bukakan] [o:pintu]?"
    ],
    [
      "[o:窓を][a:閉めましょうか]。",
      "[a:Mau saya tutup] [o:jendelanya]?"
    ],
    [
      "[o:荷物を][a:運びましょうか]。",
      "[a:Mau saya angkatkan] [o:barang bawaan Anda]?"
    ],
    [
      "[o:電気を][a:つけましょうか]。",
      "[a:Mau saya nyalakan] [o:lampu]?"
    ],
    [
      "[o:この箱を][a:運びましょうか]。",
      "[a:Mau saya bawakan] [o:kotak ini]?"
    ],
    [
      "[o:コーヒーを][a:入れましょうか]。",
      "[a:Mau saya buatkan] [o:kopi]?"
    ],
    [
      "[d:ここまで][a:案内しましょうか]。",
      "[a:Mau saya antar] [d:sampai sini]?"
    ]
  ],
  "14:3": [
    [
      "[w:今][o:本を][a:読んでいます]。",
      "[c:Saya] [a:sedang membaca] [o:buku] [w:sekarang]."
    ],
    [
      "[t:田中さんは][m:電話で][a:話しています]。",
      "[t:Tanaka] [a:sedang berbicara] [m:melalui telepon]."
    ],
    [
      "[t:子どもたちは][l:公園で][a:遊んでいます]。",
      "[t:Anak-anak] [a:sedang bermain] [l:di taman]."
    ],
    [
      "[w:今]、[q:何を][a:していますか]。",
      "[w:Sekarang] [a:sedang melakukan] [q:apa]?"
    ],
    [
      "[t:母は][w:今]、[o:料理を][a:作っています]。",
      "[t:Ibu] [a:sedang memasak] [w:sekarang]."
    ],
    [
      "[t:兄は][o:テレビを][a:見ています]。",
      "[t:Kakak laki-laki saya] [a:sedang menonton] [o:televisi]."
    ],
    [
      "[s:雨が][a:降っています]。",
      "[a:Sedang] [s:hujan]."
    ],
    [
      "[t:先生は][l:教室で][a:話しています]。",
      "[t:Guru] [a:sedang berbicara] [l:di kelas]."
    ]
  ],
  "14:4": [
    [
      "[o:この漢字の読み方を][a:教えてください]。",
      "[a:Tolong ajari saya] [o:cara membaca kanji ini]."
    ],
    [
      "[s:パソコンの使い方が][p:分かりません]。",
      "[c:Saya] [p:tidak mengerti] [s:cara menggunakan komputer]."
    ],
    [
      "[o:この料理の作り方を][a:知っていますか]。",
      "[a:Apakah kamu tahu] [o:cara membuat masakan ini]?"
    ],
    [
      "[o:このアプリの使い方を][a:知っていますか]。",
      "[a:Apakah kamu tahu] [o:cara menggunakan aplikasi ini]?"
    ],
    [
      "[s:この漢字の書き方が][p:分かりません]。",
      "[c:Saya] [p:tidak tahu] [s:cara menulis kanji ini]."
    ],
    [
      "[o:駅への行き方を][a:知っていますか]。",
      "[a:Apakah kamu tahu] [o:cara menuju stasiun]?"
    ],
    [
      "[o:この言葉の意味と使い方を][a:教えてください]。",
      "[a:Tolong ajari saya] [o:arti dan cara menggunakan kata ini]."
    ],
    [
      "[o:日本語の勉強の仕方を][a:教えてください]。",
      "[a:Tolong ajari saya] [o:cara belajar bahasa Jepang]."
    ]
  ],
  "14:5": [
    [
      "すみません、[o:この漢字を][a:説明してくださいませんか]。",
      "Permisi, [a:bisakah Anda menjelaskan] [o:kanji ini]?"
    ],
    [
      "[x:ちょっと][a:手伝って][e:くださいませんか]。",
      "[c:Bisakah] [a:membantu saya sebentar]?"
    ],
    [
      "[r:もう一度][m:ゆっくり][a:言ってくださいませんか]。",
      "[a:Bisakah Anda mengatakannya] [r:sekali lagi] [m:dengan pelan]?"
    ],
    [
      "[m:もう少しゆっくり][a:話してくださいませんか]。",
      "[a:Bisakah Anda berbicara] [m:sedikit lebih pelan]?"
    ],
    [
      "[o:この荷物を][a:運んでくださいませんか]。",
      "[a:Bisakah Anda membawakan] [o:barang ini]?"
    ],
    [
      "[o:窓を][a:閉めてくださいませんか]。",
      "[a:Bisakah Anda menutup] [o:jendela]?"
    ],
    [
      "[l:ここで][x:少し][a:待ってくださいませんか]。",
      "[a:Bisakah Anda menunggu] [x:sebentar] [l:di sini]?"
    ],
    [
      "[o:この写真を][a:見てくださいませんか]。",
      "[a:Bisakah Anda melihat] [o:foto ini]?"
    ]
  ],
  "15:0": [
    [
      "[l:ここで][o:写真を][a:撮っても][p:いいですか]。— [r:はい、][p:いいですよ]。",
      "[p:Bolehkah] [c:saya] [a:mengambil] [o:foto] [l:di sini]? — [r:Ya,] [p:boleh]."
    ],
    [
      "[o:この本を][a:借りても][p:いいですか]。— [r:ええ、][p:どうぞ。]",
      "[p:Bolehkah] [c:saya] [a:meminjam] [o:buku ini]? — [r:Ya,] [p:silakan.]"
    ],
    [
      "[l:ここで][a:食べても][p:いいですか]。— [r:すみません、][p:ちょっと……。]",
      "[p:Bolehkah] [c:saya] [a:makan] [l:di sini]? — [r:Maaf,] [p:sepertinya tidak bisa.]"
    ],
    [
      "[l:ここで][o:水を][a:飲んでも][p:いいですか]。— [r:はい、][p:いいですよ]。",
      "[p:Bolehkah] [c:saya] [a:minum] [o:air] [l:di sini]? — [r:Ya,] [p:boleh]."
    ],
    [
      "[l:ここに][a:座っても][p:いいですか]。— [r:はい、][p:いいですよ]。",
      "[p:Bolehkah] [c:saya] [a:duduk] [l:di sini]? — [r:Ya,] [p:boleh]."
    ],
    [
      "[o:このペンを][a:使っても][p:いいですか]。— [r:ええ、][p:どうぞ。]",
      "[p:Bolehkah] [c:saya] [a:memakai] [o:pena ini]? — [r:Ya,] [p:silakan.]"
    ],
    [
      "[w:明日]、[a:休んでも][p:いいですか]。— [r:はい、][p:大丈夫です]。",
      "[p:Bolehkah] [c:saya] [a:libur] [w:besok]? — [r:Ya,] [p:tidak apa-apa]."
    ],
    [
      "[l:ここで][a:電話しても][p:いいですか]。— [r:すみません、][p:ちょっと……。]",
      "[p:Bolehkah] [c:saya] [a:menelepon] [l:di sini]? — [r:Maaf,] [p:sepertinya tidak bisa.]"
    ]
  ],
  "15:1": [
    [
      "[l:ここで][o:たばこを][a:吸っては][p:いけません]。",
      "[p:Tidak boleh] [a:merokok] [l:di sini]."
    ],
    [
      "[w:授業中に][a:話しては][p:いけません]。",
      "[p:Tidak boleh] [a:berbicara] [w:saat pelajaran berlangsung]."
    ],
    [
      "[d:この部屋に][a:入っては][p:いけません]。",
      "[p:Tidak boleh] [a:masuk] [d:ke ruangan ini]."
    ],
    [
      "[l:図書館で][m:大きな声で][a:話しては][p:いけません]。",
      "[p:Tidak boleh] [a:berbicara] [m:dengan suara keras] [l:di perpustakaan]."
    ],
    [
      "[l:ここに][o:車を][a:止めては][p:いけません]。",
      "[p:Tidak boleh] [a:memarkir] [o:mobil] [l:di sini]."
    ],
    [
      "[w:試験中に][o:辞書を][a:使っては][p:いけません]。",
      "[p:Tidak boleh] [a:menggunakan] [o:kamus] [w:saat ujian]."
    ],
    [
      "[l:この川で][a:泳いでは][p:いけません]。",
      "[p:Tidak boleh] [a:berenang] [l:di sungai ini]."
    ],
    [
      "[w:夜遅く][o:大きな音を][a:出しては][p:いけません]。",
      "[p:Tidak boleh] [a:membuat] [o:suara keras] [w:larut malam]."
    ]
  ],
  "15:2": [
    [
      "[t:私は][l:ジャカルタに][a:住んでいます]。",
      "[t:Saya] [a:tinggal] [l:di Jakarta]."
    ],
    [
      "[t:山田さんは][p:結婚しています]。",
      "[t:Yamada] [p:sudah menikah]."
    ],
    [
      "[s:窓が][p:開いています]。",
      "[s:Jendelanya] [p:dalam keadaan terbuka]."
    ],
    [
      "[s:ドアが][p:閉まっています]。",
      "[s:Pintunya] [p:dalam keadaan tertutup]."
    ],
    [
      "[s:エアコンが][p:ついています]。",
      "[s:AC] [p:dalam keadaan menyala]."
    ],
    [
      "[t:その店は][p:閉まっています]。",
      "[t:Toko itu] [p:sedang tutup]."
    ],
    [
      "[s:電気が][p:消えています]。",
      "[s:Lampu] [p:dalam keadaan mati]."
    ],
    [
      "[s:椅子が][p:並んでいます]。",
      "[s:Kursi-kursi] [p:sudah tersusun berjajar]."
    ]
  ],
  "15:3": [
    [
      "[t:父は][l:銀行で][a:働いています]。",
      "[t:Ayah] [a:bekerja] [l:di bank]."
    ],
    [
      "[t:ミラーさんは][l:IMCで][a:働いています]。",
      "[t:Miller] [a:bekerja] [l:di IMC]."
    ],
    [
      "[t:姉は][l:大学で][o:日本語を][a:教えています]。",
      "[t:Kakak perempuan saya] [a:mengajar] [o:bahasa Jepang] [l:di universitas]."
    ],
    [
      "[t:母は][l:病院で][a:働いています]。",
      "[t:Ibu saya] [a:bekerja] [l:di rumah sakit]."
    ],
    [
      "[t:山田さんは][l:病院で][a:働いています]。",
      "[t:Yamada] [a:bekerja] [l:di rumah sakit]."
    ],
    [
      "[t:母は][w:毎朝][w:六時に][a:起きています]。",
      "[t:Ibu] [a:bangun] [w:pukul enam] [w:setiap pagi]."
    ],
    [
      "[t:私は][w:毎晩][o:日本語を][a:勉強しています]。",
      "[t:Saya] [a:belajar] [o:bahasa Jepang] [w:setiap malam]."
    ],
    [
      "[t:先生は][w:毎週土曜日に][o:日本語を][a:教えています]。",
      "[t:Guru] [a:mengajar] [o:bahasa Jepang] [w:setiap hari Sabtu]."
    ]
  ],
  "15:4": [
    [
      "[o:山田さんを][a:知っていますか]。— [r:はい、][a:知っています]。",
      "[a:Apakah kamu mengenal] [o:Yamada]? — [r:Ya,] [c:saya] [a:mengenalnya]."
    ],
    [
      "[o:あの店を][a:知っていますか]。— [r:いいえ、][a:知りません]。",
      "[a:Apakah kamu tahu] [o:toko itu]? — [r:Tidak,] [c:saya] [a:tidak tahu]."
    ],
    [
      "[o:田中さんの電話番号を][a:知っています]。",
      "[c:Saya] [a:tahu] [o:nomor telepon Tanaka]."
    ],
    [
      "[o:この歌を][a:知っていますか]。",
      "[a:Apakah kamu tahu] [o:lagu ini]?"
    ],
    [
      "[o:あの人を][a:知っていますか]。",
      "[a:Apakah kamu mengenal] [o:orang itu]?"
    ],
    [
      "[o:この言葉の意味を][a:知っていますか]。",
      "[a:Apakah kamu tahu] [o:arti kata ini]?"
    ],
    [
      "[t:私は][o:彼の住所を][a:知りません]。",
      "[t:Saya] [a:tidak tahu] [o:alamatnya]."
    ],
    [
      "[t:田中さんは][o:私の電話番号を][a:知っています]。",
      "[t:Tanaka] [a:tahu] [o:nomor telepon saya]."
    ]
  ],
  "16:0": [
    [
      "[o:朝ご飯を][a:食べて]、[o:歯を][a:磨いて]、[d:学校へ][a:行きます]。",
      "[c:Saya] [a:sarapan], [a:menyikat] [o:gigi], lalu [a:pergi] [d:ke sekolah]."
    ],
    [
      "[w:昨日][d:デパートへ][a:行って]、[o:服を][a:買って]、[o:友達に][a:会いました]。",
      "[w:Kemarin] [c:saya] [a:pergi] [d:ke department store], [a:membeli] [o:pakaian], lalu [a:bertemu] [o:teman]."
    ],
    [
      "[w:毎朝][a:起きて]、[o:シャワーを][a:浴びて]、[o:コーヒーを][a:飲みます]。",
      "[w:Setiap pagi] [c:saya] [a:bangun], [a:mandi], lalu [a:minum] [o:kopi]."
    ],
    [
      "[d:家へ][a:帰って]、[o:晩ごはんを][a:食べて]、[a:寝ます]。",
      "[c:Saya] [a:pulang] [d:ke rumah], [a:makan] [o:malam], lalu [a:tidur]."
    ],
    [
      "[w:毎朝]、[o:顔を][a:洗って]、[o:朝ご飯を][a:食べて]、[d:学校へ][a:行きます]。",
      "[w:Setiap pagi] [c:saya] [a:mencuci] [o:muka], [a:sarapan], lalu [a:pergi] [d:ke sekolah]."
    ],
    [
      "[w:日曜日]、[d:図書館へ][a:行って]、[o:本を][a:借りて]、[l:家で][a:読みました]。",
      "[w:Hari Minggu] [c:saya] [a:pergi] [d:ke perpustakaan], [a:meminjam] [o:buku], lalu [a:membacanya] [l:di rumah]."
    ],
    [
      "[d:家へ][a:帰って]、[o:手を][a:洗って]、[o:晩ご飯を][a:食べました]。",
      "[c:Saya] [a:pulang] [d:ke rumah], [a:mencuci] [o:tangan], lalu [a:makan] [o:malam]."
    ]
  ],
  "16:1": [
    [
      "[o:宿題を][a:してから][o:テレビを][a:見ます]。",
      "[c:Saya] [a:menonton] [o:televisi] [a:setelah mengerjakan] [o:PR]."
    ],
    [
      "[s:仕事が][a:終わってから]、[a:飲みに行きます]。",
      "[a:Setelah] [s:pekerjaan] [a:selesai], [c:saya] [a:pergi minum]."
    ],
    [
      "[o:手を][a:洗ってから]、[o:ご飯を][a:食べます]。",
      "[c:Saya] [a:mencuci] [o:tangan] [a:terlebih dahulu], baru [a:makan]."
    ],
    [
      "[o:シャワーを][a:浴びてから]、[a:寝ます]。",
      "[c:Saya] [a:tidur] [a:setelah mandi]."
    ],
    [
      "[o:朝ご飯を][a:食べてから]、[d:学校へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke sekolah] [a:setelah sarapan]."
    ],
    [
      "[d:駅に][a:着いてから]、[o:友達に][a:電話します]。",
      "[a:Setelah tiba] [d:di stasiun], [c:saya] [a:menelepon] [o:teman]."
    ],
    [
      "[o:日本語を][a:勉強してから]、[o:テレビを][a:見ます]。",
      "[c:Saya] [a:menonton] [o:televisi] [a:setelah belajar] [o:bahasa Jepang]."
    ]
  ],
  "16:2": [
    [
      "[t:この町は][p:静かで]、[p:きれいです]。",
      "[t:Kota ini] [p:tenang] dan [p:indah]. (KS-な)"
    ],
    [
      "[t:あの店は][p:安くて]、[p:おいしいです]。",
      "[t:Toko itu] [p:murah] dan [p:makanannya enak]. (KS-い)"
    ],
    [
      "[t:山田さんは][p:親切で]、[p:元気です]。",
      "[t:Yamada] [p:baik hati] dan [p:bersemangat]. (KS-な)"
    ],
    [
      "[t:父は][p:会社員で]、[t:母は][p:先生です]。",
      "[t:Ayah saya] [p:karyawan perusahaan] dan [t:ibu saya] [p:guru]. (kata benda; dua klausa)"
    ],
    [
      "[t:この公園は][p:広くて]、[p:きれいです]。",
      "[t:Taman ini] [p:luas] dan [p:indah]. (KS-い)"
    ],
    [
      "[t:あの人は][p:親切で]、[p:明るいです]。",
      "[t:Orang itu] [p:baik hati] dan [p:ceria]. (KS-な dan KS-い)"
    ],
    [
      "[t:田中さんは][p:医者で]、[t:奥さんは][p:先生です]。",
      "[t:Tanaka] adalah [p:dokter] dan [t:istrinya] adalah [p:guru]. (kata benda; dua klausa)"
    ]
  ],
  "16:3": [
    [
      "[t:カリナさんは][s:背が][p:高いです]。",
      "[t:Karina] [p:berbadan tinggi]."
    ],
    [
      "[t:ミラーさんは][s:髪が][p:黒いです]。",
      "[s:Rambut] [t:Miller] [p:berwarna hitam]."
    ],
    [
      "[t:東京は][s:人が][p:多いです]。",
      "[s:Penduduk] [t:Tokyo] [p:banyak]."
    ],
    [
      "[t:この店は][s:料理が][p:おいしいです]。",
      "[s:Masakan] [t:di toko ini] [p:enak]."
    ],
    [
      "[t:田中さんは][s:目が][p:大きいです]。",
      "[s:Mata] [t:Tanaka] [p:besar]."
    ],
    [
      "[t:あの人は][s:声が][p:大きいです]。",
      "[s:Suara] [t:orang itu] [p:keras]."
    ],
    [
      "[t:私の姉は][s:髪が][p:長いです]。",
      "[t:Kakak perempuan saya] [s:rambutnya] [p:panjang]."
    ]
  ],
  "16:4": [
    [
      "[y:ニュースを聞いて]、[p:びっくりしました]。",
      "[c:Saya] [p:terkejut] [y:setelah mendengar berita itu]."
    ],
    [
      "[y:風邪をひいて]、[o:学校を][a:休みました]。",
      "[c:Saya] [a:tidak masuk] [o:sekolah] [y:karena terkena flu]."
    ],
    [
      "[y:友達に会えて]、[p:うれしかったです]。",
      "[c:Saya] [p:senang] [y:bisa bertemu teman]."
    ],
    [
      "[y:雨が降って]、[s:道が][p:ぬれました]。",
      "[y:Karena hujan turun], [s:jalan] [p:menjadi basah]."
    ],
    [
      "[y:プレゼントをもらって]、[p:うれしかったです]。",
      "[c:Saya] [p:senang] [y:setelah menerima hadiah itu]."
    ],
    [
      "[y:大きな音を聞いて]、[p:びっくりしました]。",
      "[c:Saya] [p:terkejut] [y:setelah mendengar suara keras]."
    ],
    [
      "[y:たくさん歩いて]、[p:疲れました]。",
      "[c:Saya] [p:lelah] [y:karena banyak berjalan]."
    ]
  ],
  "17:0": [
    [
      "[l:ここで][o:たばこを][a:吸わないでください]。",
      "[a:Tolong jangan merokok] [l:di sini]. (吸う→吸わない)"
    ],
    [
      "[o:パスポートを][a:忘れないでください]。",
      "[a:Tolong jangan lupa] [o:paspor]. (忘れる→忘れない)"
    ],
    [
      "[l:教室で][o:写真を][a:撮らないでください]。",
      "[a:Tolong jangan mengambil] [o:foto] [l:di kelas]. (撮る→撮らない)"
    ],
    [
      "[o:宿題を][a:しないでください]。",
      "[a:Tolong jangan mengerjakan] [o:PR]. (する→しない)"
    ],
    [
      "[d:ここへ][a:来ないでください]。",
      "[a:Tolong jangan datang] [d:ke sini]. (来る→こない)"
    ],
    [
      "[l:ここに][o:車を][a:止めないでください]。",
      "[a:Tolong jangan memarkir] [o:mobil] [l:di sini]."
    ],
    [
      "[d:この部屋に][a:入らないでください]。",
      "[a:Tolong jangan masuk] [d:ke ruangan ini]."
    ]
  ],
  "17:1": [
    [
      "[w:今日][o:薬を][a:飲まなければなりません]。",
      "[w:Hari ini] [c:saya] [a:harus minum] [o:obat]."
    ],
    [
      "[w:明日までに][o:レポートを][a:出さなければなりません]。",
      "[c:Saya] [a:harus mengumpulkan] [o:laporan] [w:paling lambat besok]."
    ],
    [
      "[w:毎日][o:日本語を][a:勉強しなければなりません]。",
      "[c:Saya] [a:harus belajar] [o:bahasa Jepang] [w:setiap hari]."
    ],
    [
      "[w:明日]、[d:病院へ][a:行かなければなりません]。",
      "[w:Besok] [c:saya] [a:harus pergi] [d:ke rumah sakit]."
    ],
    [
      "[w:毎朝][w:六時に][a:起きなければなりません]。",
      "[c:Saya] [a:harus bangun] [w:pukul enam] [w:setiap pagi]."
    ],
    [
      "[w:今日は][o:部屋を][a:掃除しなければなりません]。",
      "[w:Hari ini] [c:saya] [a:harus membersihkan] [o:kamar]."
    ],
    [
      "[w:明日までに][o:この本を][a:返さなければなりません]。",
      "[c:Saya] [a:harus mengembalikan] [o:buku ini] [w:paling lambat besok]."
    ]
  ],
  "17:2": [
    [
      "[w:明日は][w:早く][a:来なくても][p:いいです]。",
      "[w:Besok] [p:tidak perlu] [a:datang] [w:lebih awal]."
    ],
    [
      "[n:全部][a:食べなくても][p:いいですよ]。",
      "[p:Tidak perlu] [a:makan] [n:semuanya]."
    ],
    [
      "[o:名前を][a:書かなくても][p:いいです]。",
      "[p:Tidak perlu] [a:menulis] [o:nama]."
    ],
    [
      "[w:今日は][d:学校へ][a:行かなくても][p:いいです]。",
      "[w:Hari ini] [c:saya] [p:tidak perlu] [a:pergi] [d:ke sekolah]."
    ],
    [
      "[w:今日は][o:制服を][a:着なくても][p:いいです]。",
      "[w:Hari ini] [p:tidak perlu] [a:memakai] [o:seragam]."
    ],
    [
      "[w:休みの日は][d:会社へ][a:行かなくても][p:いいです]。",
      "[w:Pada hari libur], [c:saya] [p:tidak perlu] [a:pergi] [d:ke kantor]."
    ],
    [
      "[w:明日は][w:早く][a:起きなくても][p:いいです]。",
      "[w:Besok] [p:tidak perlu] [a:bangun] [w:pagi]."
    ]
  ],
  "17:3": [
    [
      "[w:日曜日は][a:働きません]。",
      "[w:Kalau hari Minggu], [c:saya] [a:tidak bekerja]."
    ],
    [
      "[t:コーヒーは][a:飲みません]。[t:お茶は][a:飲みます]。",
      "[c:Kalau] [t:kopi], [c:saya] [a:tidak minum]. [c:Kalau] [t:teh], [c:saya] [a:minum]."
    ],
    [
      "[t:レポートは][w:明日][a:出します]。",
      "[c:Untuk] [t:laporan], [c:saya] [a:akan mengumpulkannya] [w:besok]."
    ],
    [
      "[t:魚は][a:食べます][r:が、][t:肉は][a:食べません]。",
      "[c:Kalau] [t:ikan], [c:saya] [a:makan], [r:tetapi] [c:kalau] [t:daging], [c:saya] [a:tidak]."
    ],
    [
      "[t:私は][t:コーヒーは][a:飲みます][r:が、][t:紅茶は][a:飲みません]。",
      "[c:Kalau] [t:kopi], [t:saya] [a:minum], [r:tetapi] [c:kalau] [t:teh hitam], [t:saya] [a:tidak]."
    ],
    [
      "[t:朝ご飯は][a:食べました][r:が、][t:昼ご飯は][r:まだ][e:です]。",
      "[t:Sarapan] [a:sudah saya makan], [r:tetapi] [t:makan siang] [r:belum]."
    ],
    [
      "[t:この店は][p:安いです][r:が、][t:あの店は][p:高いです]。",
      "[t:Toko ini] [p:murah], [r:tetapi] [t:toko itu] [p:mahal]."
    ]
  ],
  "17:4": [
    [
      "[w:金曜日までに][o:レポートを][a:出してください]。",
      "[a:Tolong kumpulkan] [o:laporan] [w:paling lambat hari Jumat]."
    ],
    [
      "[w:八時までに][d:学校へ][a:来てください]。",
      "[a:Tolong datang] [d:ke sekolah] [w:sebelum/paling lambat pukul delapan]."
    ],
    [
      "[w:明日の朝までに]、[o:メールを][a:送ってください]。",
      "[a:Tolong kirim] [o:email] [w:paling lambat besok pagi]."
    ],
    [
      "[o:この本を][w:月曜日までに][a:返してください]。",
      "[a:Tolong kembalikan] [o:buku ini] [w:paling lambat hari Senin]."
    ],
    [
      "[w:今夜八時までに][d:家へ][a:帰ってください]。",
      "[a:Tolong pulang] [d:ke rumah] [w:paling lambat pukul delapan malam ini]."
    ],
    [
      "[w:来週の月曜日までに][o:レポートを][a:出してください]。",
      "[a:Tolong kumpulkan] [o:laporan] [w:paling lambat hari Senin minggu depan]."
    ],
    [
      "[w:午前九時までに][d:学校へ][a:来てください]。",
      "[a:Tolong datang] [d:ke sekolah] [w:paling lambat pukul sembilan pagi]."
    ]
  ],
  "17:5": [
    [
      "[m:朝ご飯を食べないで]、[d:学校へ][a:行きました]。",
      "[c:Saya] [a:pergi] [d:ke sekolah] [m:tanpa sarapan]."
    ],
    [
      "[m:辞書を使わないで]、[o:日本語の新聞を][a:読みました]。",
      "[c:Saya] [a:membaca] [o:koran bahasa Jepang] [m:tanpa menggunakan kamus]."
    ],
    [
      "[m:電気を消さないで]、[o:部屋を][a:出ました]。",
      "[c:Saya] [a:keluar] [o:kamar] [m:tanpa mematikan lampu]."
    ],
    [
      "[m:朝ごはんを食べないで][o:家を][a:出ました]。",
      "[c:Saya] [a:keluar] [o:rumah] [m:tanpa sarapan]."
    ],
    [
      "[m:音楽を聞かないで]、[a:勉強しました]。",
      "[c:Saya] [a:belajar] [m:tanpa mendengarkan musik]."
    ],
    [
      "[m:自動車を使わないで]、[d:駅まで][a:歩きました]。",
      "[c:Saya] [a:berjalan kaki] [d:sampai stasiun] [m:tanpa menggunakan mobil]."
    ],
    [
      "[m:何も食べないで]、[a:出かけました]。",
      "[c:Saya] [a:pergi keluar] [m:tanpa makan apa pun]."
    ]
  ],
  "18:0": [
    [
      "[t:私は][s:日本語が][p:できます]。",
      "[t:Saya] [p:bisa] [s:berbahasa Jepang]. (Nができます)"
    ],
    [
      "[s:料理が][p:できます]。",
      "[c:Saya] [p:bisa] [s:memasak]. (Nができます)"
    ],
    [
      "[s:ひらがなを読むことが][p:できます]。",
      "[c:Saya] [p:bisa] [s:membaca hiragana]. (V bentuk kamus + ことができます)"
    ],
    [
      "[s:漢字を書くことが][p:できます]。",
      "[c:Saya] [p:bisa] [s:menulis kanji]. (V bentuk kamus + ことができます)"
    ],
    [
      "[t:私は][s:英語を話すことが][p:できます]。",
      "[t:Saya] [p:bisa] [s:berbicara bahasa Inggris]."
    ],
    [
      "[t:山田さんは][s:ピアノを弾くことが][p:できます]。",
      "[t:Yamada] [p:bisa] [s:bermain piano]."
    ],
    [
      "[t:田中さんは][s:漢字を書くことが][p:できます]。",
      "[t:Tanaka] [p:bisa] [s:menulis kanji]."
    ]
  ],
  "18:1": [
    [
      "[l:ここで][s:コピーをすることが][p:できます]。",
      "[l:Di sini] [c:kita] [p:bisa] [s:memfotokopi]."
    ],
    [
      "[l:この図書館で][s:本を借りることが][p:できます]。",
      "[l:Di perpustakaan ini], [c:kita] [p:bisa] [s:meminjam buku]."
    ],
    [
      "[l:この部屋で][s:食べることは][p:できません]。",
      "[l:Di ruangan ini] [c:kita] [p:tidak boleh/tidak bisa] [s:makan]."
    ],
    [
      "[l:この店では][s:カードで払うことが][p:できます]。",
      "[l:Di toko ini], [c:kita] [p:bisa] [s:membayar dengan kartu]."
    ],
    [
      "[l:このホテルで][s:インターネットを使うことが][p:できます]。",
      "[l:Di hotel ini], [c:kita] [p:bisa] [s:menggunakan internet]."
    ],
    [
      "[l:駅で][s:切符を買うことが][p:できます]。",
      "[l:Di stasiun], [c:kita] [p:bisa] [s:membeli tiket]."
    ],
    [
      "[l:この図書館で][s:新聞を読むことが][p:できます]。",
      "[l:Di perpustakaan ini], [c:kita] [p:bisa] [s:membaca koran]."
    ]
  ],
  "18:2": [
    [
      "[t:趣味は][p:写真][e:です]。",
      "[t:Hobi saya] adalah [p:fotografi]. (kata benda)"
    ],
    [
      "[t:私の趣味は][p:写真を撮ること][e:です]。",
      "[t:Hobi saya] adalah [p:memotret]. (kata kerja bentuk kamus)"
    ],
    [
      "[t:趣味は][p:音楽を聞くこと][e:です]。",
      "[t:Hobi saya] adalah [p:mendengarkan musik]."
    ],
    [
      "[t:私の趣味は][p:料理をすること][e:です]。",
      "[t:Hobi saya] adalah [p:memasak]."
    ],
    [
      "[t:兄の趣味は][p:切手を集めること][e:です]。",
      "[t:Hobi kakak laki-laki saya] adalah [p:mengoleksi perangko]."
    ],
    [
      "[t:趣味は][p:旅行][e:です]。",
      "[t:Hobi saya] adalah [p:bepergian]."
    ]
  ],
  "18:3": [
    [
      "[w:寝る前に]、[o:歯を][a:磨きます]。",
      "[c:Saya] [a:menyikat] [o:gigi] [w:sebelum tidur]. (V bentuk kamus)"
    ],
    [
      "[w:食事の前に]、[o:手を][a:洗います]。",
      "[c:Saya] [a:mencuci] [o:tangan] [w:sebelum makan]. (Nの前に)"
    ],
    [
      "[w:会議の前に]、[o:資料を][a:読みます]。",
      "[c:Saya] [a:membaca] [o:bahan rapat] [w:sebelum rapat]."
    ],
    [
      "[w:三時間前に][o:家を][a:出ました]。",
      "[c:Saya] [a:berangkat] [o:dari rumah] [w:tiga jam yang lalu]. (durasi + 前に)"
    ],
    [
      "[w:出かける前に]、[o:窓を][a:閉めます]。",
      "[c:Saya] [a:menutup] [o:jendela] [w:sebelum pergi keluar]."
    ],
    [
      "[w:授業の前に]、[o:宿題を][a:します]。",
      "[c:Saya] [a:mengerjakan] [o:PR] [w:sebelum pelajaran dimulai]."
    ],
    [
      "[w:三十分前に]、[o:家を][a:出ました]。",
      "[c:Saya] [a:berangkat] [o:dari rumah] [w:tiga puluh menit yang lalu]."
    ]
  ],
  "19:0": [
    [
      "[w:昨日]、[o:パンを][a:買った]。",
      "[w:Kemarin] [c:saya] [a:membeli] [o:roti]. (買う→買った, う→った)"
    ],
    [
      "[w:昨日]、[l:駅で][o:友達を][a:待った]。",
      "[w:Kemarin] [c:saya] [a:menunggu] [o:teman] [l:di stasiun]. (待つ→待った, つ→った)"
    ],
    [
      "[w:昨日]、[d:家に][a:帰った]。",
      "[w:Kemarin] [c:saya] [a:pulang] [d:ke rumah]. (帰る→帰った, る→った)"
    ],
    [
      "[w:昼ご飯に][o:水を][a:飲んだ]。",
      "[c:Saya] [a:minum] [o:air] [w:saat makan siang]. (飲む→飲んだ, む→んだ)"
    ],
    [
      "[w:日曜日に][l:公園で][a:遊んだ]。",
      "[w:Hari Minggu] [c:saya] [a:bermain] [l:di taman]. (遊ぶ→遊んだ, ぶ→んだ)"
    ],
    [
      "[s:魚が][a:死んだ]。",
      "[s:Ikannya] [a:mati]. (死ぬ→死んだ, ぬ→んだ)"
    ],
    [
      "[o:名前を][a:書いた]。",
      "[c:Saya] [a:menulis] [o:nama]. (書く→書いた, く→いた)"
    ],
    [
      "[w:昨日]、[d:学校へ][a:行った]。",
      "[w:Kemarin] [c:saya] [a:pergi] [d:ke sekolah]. (行く→行った, pengecualian く)"
    ],
    [
      "[l:海で][a:泳いだ]。",
      "[c:Saya] [a:berenang] [l:di laut]. (泳ぐ→泳いだ, ぐ→いだ)"
    ],
    [
      "[r:先生と][a:話した]。",
      "[c:Saya] [a:berbicara] [r:dengan guru]. (話す→話した, す→した)"
    ],
    [
      "[w:昨日]、[o:映画を][a:見た]。",
      "[w:Kemarin] [c:saya] [a:menonton] [o:film]. (見る→見た, kelompok II)"
    ],
    [
      "[w:昨日]、[o:宿題を][a:した]。",
      "[w:Kemarin] [c:saya] [a:mengerjakan] [o:PR]. (する→した, kelompok III)"
    ],
    [
      "[s:友達が][d:うちへ][a:来た]。",
      "[s:Teman] [a:datang] [d:ke rumah]. (来る→来た, kelompok III)"
    ]
  ],
  "19:1": [
    [
      "[d:富士山に][a:登ったことがあります]。",
      "[c:Saya] [a:pernah mendaki] [d:Gunung Fuji]."
    ],
    [
      "[d:日本へ][a:行ったことがあります]。",
      "[c:Saya] [a:pernah pergi] [d:ke Jepang]."
    ],
    [
      "[t:わたしは][o:馬に][a:乗ったことがありません]。",
      "[t:Saya] [a:belum pernah menunggang] [o:kuda]."
    ],
    [
      "[n:一度も][d:海外へ][a:行ったことがありません]。",
      "[c:Saya] [n:sama sekali] [a:belum pernah pergi] [d:ke luar negeri]."
    ],
    [
      "[o:お寿司を][a:食べたことがありますか]。",
      "[a:Apakah kamu pernah makan] [o:sushi]?"
    ],
    [
      "[t:私は][n:一度][d:富士山に][a:登ったことがあります]。",
      "[t:Saya] [a:pernah mendaki] [d:Gunung Fuji] [n:satu kali]."
    ],
    [
      "[o:納豆を][a:食べたことがありません]。",
      "[c:Saya] [a:belum pernah makan] [o:natto]."
    ]
  ],
  "19:2": [
    [
      "[w:休みの日は][o:映画を][a:見たり]、[o:本を][a:読んだりします]。",
      "[w:Saat libur], [c:saya] melakukan hal-hal seperti [a:menonton] [o:film] dan [a:membaca] [o:buku]."
    ],
    [
      "[w:日曜日は][a:掃除をしたり]、[a:洗濯をしたりします]。",
      "[w:Pada hari Minggu], [c:saya] melakukan hal-hal seperti [a:bersih-bersih] dan [a:mencuci]."
    ],
    [
      "[w:昨日は][a:買い物をしたり]、[o:友達に][a:会ったりしました]。",
      "[w:Kemarin] [c:saya] melakukan hal-hal seperti [a:berbelanja] dan [a:bertemu] [o:teman]."
    ],
    [
      "[o:音楽を][a:聞いたり]、[a:散歩したりしました]。",
      "[c:Saya] melakukan hal-hal seperti [a:mendengarkan] [o:musik] dan [a:berjalan-jalan]."
    ],
    [
      "[w:日曜日は][a:掃除したり]、[a:洗濯したりします]。",
      "[w:Pada hari Minggu] [c:saya] melakukan hal-hal seperti [a:bersih-bersih] dan [a:mencuci pakaian]."
    ],
    [
      "[w:夏休みに][l:海で][a:泳いだり]、[d:山に][a:登ったりしました]。",
      "[w:Saat liburan musim panas], [c:saya] melakukan hal-hal seperti [a:berenang] [l:di laut] dan [a:mendaki] [d:gunung]."
    ],
    [
      "[w:休みの日は][o:本を][a:読んだり]、[o:音楽を][a:聞いたりします]。",
      "[w:Pada hari libur] [c:saya] melakukan hal-hal seperti [a:membaca] [o:buku] dan [a:mendengarkan] [o:musik]."
    ]
  ],
  "19:3": [
    [
      "[p:寒く][a:なりました]。",
      "Cuaca [a:menjadi] [p:dingin]."
    ],
    [
      "[s:日本語が][p:上手に][a:なりました]。",
      "[s:Kemampuan bahasa Jepang saya] [a:menjadi] [p:lebih baik]."
    ],
    [
      "[t:息子は][p:医者に][a:なりました]。",
      "[t:Anak laki-laki saya] [a:menjadi] [p:dokter]."
    ],
    [
      "[m:だんだん][p:暖かく][a:なります]。",
      "Cuaca [m:berangsur-angsur] [a:menjadi] [p:hangat]."
    ],
    [
      "[w:最近]、[s:日が][p:長く][a:なりました]。",
      "[w:Akhir-akhir ini], [s:siang hari] [a:menjadi] [p:lebih panjang]."
    ],
    [
      "[s:子どもが][p:大きく][a:なりました]。",
      "[s:Anak itu] [a:sudah bertambah] [p:besar]."
    ],
    [
      "[t:この町は][p:きれいに][a:なりました]。",
      "[t:Kota ini] [a:menjadi] [p:bersih/indah]."
    ]
  ],
  "20:0": [
    [
      "[w:毎日][d:学校へ][a:行く]。",
      "[c:Saya] [a:pergi] [d:ke sekolah] [w:setiap hari]. (nonlampau positif: 行きます→行く)"
    ],
    [
      "[w:日曜日は][a:働かない]。",
      "[c:Saya] [a:tidak bekerja] [w:pada hari Minggu]. (nonlampau negatif: 働きません→働かない)"
    ],
    [
      "[w:昨日][o:映画を][a:見た]。",
      "[w:Kemarin] [c:saya] [a:menonton] [o:film]. (lampau positif: 見ました→見た)"
    ],
    [
      "[w:先週は][a:勉強しなかった]。",
      "[w:Minggu lalu] [c:saya] [a:tidak belajar]. (lampau negatif: 勉強しませんでした→勉強しなかった)"
    ],
    [
      "[w:明日][r:友達と][a:会う]。",
      "[w:Besok] [c:saya] [a:bertemu] [r:teman]. (bentuk kamus dari 会います)"
    ],
    [
      "[w:昨日は][o:何も][a:食べなかった]。",
      "[w:Kemarin] [c:saya] [a:tidak makan] [o:apa pun]. (たべませんでした→たべなかった)"
    ],
    [
      "[t:母は][w:毎朝]、[o:コーヒーを][a:飲む]。",
      "[t:Ibu] [a:minum] [o:kopi] [w:setiap pagi]. (nonlampau positif, bentuk biasa)"
    ]
  ],
  "20:1": [
    [
      "[t:この本は][p:高い]。",
      "[t:Buku ini] [p:mahal]. (nonlampau positif)"
    ],
    [
      "[t:この本は][p:高くない]。",
      "[t:Buku ini] [p:tidak mahal]. (nonlampau negatif)"
    ],
    [
      "[t:この本は][p:高かった]。",
      "[t:Buku ini] [w:dahulu] [p:mahal]. (lampau positif)"
    ],
    [
      "[t:この本は][p:高くなかった]。",
      "[t:Buku ini] [w:dahulu] [p:tidak mahal]. (lampau negatif)"
    ],
    [
      "[t:この店は][p:よくない]。",
      "[t:Toko ini] [p:tidak bagus]. (いい→よくない)"
    ],
    [
      "[t:昨日の天気は][p:よかった]。",
      "[t:Cuaca kemarin] [p:bagus]. (いい→よかった)"
    ],
    [
      "[t:昨日の天気は][p:よくなかった]。",
      "[t:Cuaca kemarin] [p:tidak bagus]. (いい→よくなかった)"
    ]
  ],
  "20:2": [
    [
      "[t:この町は][p:静かだ]。",
      "[t:Kota ini] [p:tenang]. (nonlampau positif)"
    ],
    [
      "[t:この町は][p:静かじゃない]。",
      "[t:Kota ini] [p:tidak tenang]. (nonlampau negatif)"
    ],
    [
      "[t:昨日の試験は][p:簡単だった]。",
      "[t:Ujian kemarin] [p:mudah]. (lampau positif)"
    ],
    [
      "[t:昨日の試験は][p:簡単じゃなかった]。",
      "[t:Ujian kemarin] [p:tidak mudah]. (lampau negatif)"
    ],
    [
      "[t:この町は][p:にぎやかだ]。",
      "[t:Kota ini] [p:ramai]. (nonlampau positif)"
    ],
    [
      "[w:今日は][p:暇じゃない]。",
      "[w:Hari ini] [p:tidak senggang]. (nonlampau negatif)"
    ],
    [
      "[t:あのホテルは][p:静かだった]。",
      "[t:Hotel itu] [w:dahulu] [p:tenang]. (lampau positif)"
    ]
  ],
  "20:3": [
    [
      "[t:わたしは][p:学生だ]。",
      "[t:Saya] [p:pelajar]. (nonlampau positif)"
    ],
    [
      "[t:わたしは][p:先生じゃない]。",
      "[t:Saya] [p:bukan guru]. (nonlampau negatif)"
    ],
    [
      "[w:昨日は][p:休みだった]。",
      "[w:Kemarin] adalah [p:hari libur]. (lampau positif)"
    ],
    [
      "[w:昨日は][p:休みじゃなかった]。",
      "[w:Kemarin] [p:bukan hari libur]. (lampau negatif)"
    ],
    [
      "[t:田中さんは][p:会社員だ]。",
      "[t:Tanaka] adalah [p:karyawan perusahaan]. (nonlampau positif)"
    ],
    [
      "[w:明日は][p:休みじゃない]。",
      "[w:Besok] [p:bukan hari libur]. (nonlampau negatif)"
    ],
    [
      "[w:去年]、[t:私は][p:学生だった]。",
      "[w:Tahun lalu] [t:saya] adalah [p:pelajar]. (lampau positif)"
    ]
  ],
  "20:4": [
    [
      "A：[w:週末]、[q:何を][a:する]？B：[r:友達と][o:映画を][a:見る]。",
      "A: [w:Akhir pekan] mau [a:melakukan] [q:apa]? B: [a:Menonton] [o:film] [r:bersama teman]."
    ],
    [
      "A：[w:明日]、[d:学校へ][a:行く]？B：ううん、[a:行かない]。",
      "A: [w:Besok] [a:pergi] [d:ke sekolah]? B: Tidak, [a:tidak pergi]."
    ],
    [
      "A：[t:この店]、[p:静か]？B：うん、[m:とても][p:静かだよ]。",
      "A: [t:Toko ini] [p:tenang]? B: Ya, [m:sangat] [p:tenang]."
    ],
    [
      "A：[w:昨日は][p:休みだった]？B：ううん、[p:仕事だった]。",
      "A: [w:Kemarin] [p:libur]? B: Tidak, [w:kemarin] [p:bekerja]."
    ],
    [
      "A：[w:週末]、[q:何を][a:する]？B：[l:家で][o:本を][a:読む]。",
      "A: [w:Akhir pekan] mau [a:melakukan] [q:apa]? B: [a:Membaca] [o:buku] [l:di rumah]."
    ],
    [
      "A：[t:この映画]、[p:おもしろい]？B：うん、[p:おもしろいよ]。",
      "A: [t:Film ini] [p:menarik]? B: Ya, [p:menarik]."
    ],
    [
      "A：[w:きのう]、[q:どこへ][a:行った]？B：[r:友達と][d:デパートへ][a:行った]。",
      "A: [w:Kemarin] [a:pergi] [q:ke mana]? B: [a:Pergi] [d:ke department store] [r:bersama teman]."
    ]
  ],
  "21:0": [
    [
      "[w:明日は][s:雨が][a:降ると][r:思います]。",
      "[c:Saya] [r:pikir] [w:besok] [a:akan turun] [s:hujan]. (kata kerja bentuk kamus)"
    ],
    [
      "[t:田中さんは][a:来ないと][r:思います]。",
      "[c:Saya] [r:rasa] [t:Tanaka] [a:tidak akan datang]. (kata kerja negatif)"
    ],
    [
      "[t:この料理は][p:おいしいと][r:思います]。",
      "[c:Saya] [r:pikir] [t:masakan ini] [p:enak]. (KS-い)"
    ],
    [
      "[t:この問題は][p:難しくないと][r:思います]。",
      "[c:Saya] [r:rasa] [t:soal ini] [p:tidak sulit]. (KS-い negatif)"
    ],
    [
      "[t:田中さんは][p:元気だと][r:思います]。",
      "[c:Saya] [r:pikir] [t:Tanaka] [p:sehat/bersemangat]. (KS-な + だ)"
    ],
    [
      "[t:この町は][p:静かじゃないと][r:思います]。",
      "[c:Saya] [r:rasa] [t:kota ini] [p:tidak tenang]. (KS-な negatif)"
    ],
    [
      "[w:明日は][p:休みだと][r:思います]。",
      "[c:Saya] [r:pikir] [w:besok] [p:hari libur]. (kata benda + だ)"
    ],
    [
      "[t:彼は][p:学生じゃなかったと][r:思います]。",
      "[c:Saya] [r:rasa] [t:dia] [w:dahulu] [p:bukan pelajar]. (kata benda negatif lampau)"
    ],
    [
      "[w:昨日は][s:雨が][a:降ったと][r:思います]。",
      "[c:Saya] [r:pikir] [w:kemarin] [a:turun] [s:hujan]. (kata kerja lampau)"
    ],
    [
      "[w:昨日は][s:雨が][a:降らなかったと][r:思います]。",
      "[c:Saya] [r:rasa] [w:kemarin] [a:tidak turun] [s:hujan]. (kata kerja negatif lampau)"
    ],
    [
      "[w:昨日は][p:暑かったと][r:思います]。",
      "[c:Saya] [r:pikir] [w:kemarin] [p:panas]. (KS-い lampau)"
    ],
    [
      "[w:昨日は][p:寒くなかったと][r:思います]。",
      "[c:Saya] [r:rasa] [w:kemarin] [p:tidak dingin]. (KS-い negatif lampau)"
    ],
    [
      "[t:この町は][w:昔]、[p:静かだったと][r:思います]。",
      "[c:Saya] [r:pikir] [w:dahulu] [t:kota ini] [p:tenang]. (KS-な lampau)"
    ],
    [
      "[t:この町は][w:昔]、[p:便利じゃなかったと][r:思います]。",
      "[c:Saya] [r:rasa] [w:dahulu] [t:kota ini] [p:tidak praktis/nyaman]. (KS-な negatif lampau)"
    ],
    [
      "[w:昨日は][p:休みだったと][r:思います]。",
      "[c:Saya] [r:pikir] [w:kemarin] adalah [p:hari libur]. (kata benda lampau)"
    ],
    [
      "[w:昨日は][p:休みじゃなかったと][r:思います]。",
      "[c:Saya] [r:rasa] [w:kemarin] [p:bukan hari libur]. (kata benda negatif lampau)"
    ]
  ],
  "21:1": [
    [
      "[t:日本の生活について][q:どう][r:思いますか]。",
      "[q:Bagaimana] [r:pendapat Anda] [t:tentang kehidupan di Jepang]? (pertanyaan)"
    ],
    [
      "[p:便利だと][r:思います]。",
      "[c:Saya] [r:pikir] (itu) [p:praktis]. (jawaban dengan KS-な)"
    ],
    [
      "[t:この映画は][p:おもしろいと][r:思います]。",
      "[c:Saya] [r:berpendapat] [t:film ini] [p:menarik]."
    ],
    [
      "[t:わたしも][p:そう][r:思います]。",
      "[t:Saya juga] [r:berpikir] [p:begitu]. (setuju)"
    ],
    [
      "[t:わたしは][p:そうは][r:思いません]。",
      "[t:Saya] [r:tidak berpendapat] [p:demikian]. (tidak setuju)"
    ],
    [
      "[r:車より][s:電車のほうが][p:便利だと][r:思います]。",
      "[c:Saya] [r:pikir] [s:kereta] [p:lebih praktis] [r:daripada mobil]."
    ],
    [
      "[t:日本の食文化は][p:おもしろいと][r:思います]。",
      "[c:Saya] [r:berpendapat] [t:budaya makanan Jepang] [p:menarik]."
    ]
  ],
  "21:2": [
    [
      "[t:田中さんは]「[w:明日][a:休みます]」と[r:言いました]。",
      "[t:Tanaka] [r:berkata], “[w:Besok] [c:saya] [a:libur].” (kutipan langsung)"
    ],
    [
      "[t:田中さんは][w:明日][a:休むと][r:言いました]。",
      "[t:Tanaka] [r:berkata] bahwa [w:besok] dia [a:libur]. (kutipan tidak langsung)"
    ],
    [
      "[t:先生は]「[o:宿題を][a:してください]」と[r:言いました]。",
      "[t:Guru] [r:berkata], “[a:Tolong kerjakan] [o:PR].” (kutipan langsung)"
    ],
    [
      "[t:田中さんは][w:明日][a:来ないと][r:言いました]。",
      "[t:Tanaka] [r:berkata] bahwa [w:besok] dia [a:tidak datang]. (kata kerja negatif)"
    ],
    [
      "[t:先生は][s:この漢字は][p:難しいと][r:言いました]。",
      "[t:Guru] [r:berkata] bahwa [s:kanji ini] [p:sulit]. (KS-い)"
    ],
    [
      "[t:母は][s:父が][p:元気だと][r:言いました]。",
      "[t:Ibu] [r:berkata] bahwa [s:ayah] [p:sehat]. (KS-な + だ)"
    ],
    [
      "[t:田中さんは][s:明日が][p:休みだと][r:言いました]。",
      "[t:Tanaka] [r:berkata] bahwa [s:besok] [p:hari libur]. (kata benda + だ)"
    ],
    [
      "[t:山田さんは][q:何と][r:言いましたか]。",
      "[q:Apa] yang [r:dikatakan] [t:Yamada]?"
    ],
    [
      "[t:母は][r:わたしに]「[w:早く][a:帰ってください]」と[r:言いました]。",
      "[t:Ibu] [r:berkata] [r:kepada saya], “[a:Pulanglah] [w:lebih awal].”"
    ]
  ],
  "21:3": [
    [
      "[w:明日は][p:休みでしょう]？",
      "[w:Besok] [p:libur], kan? (kata benda)"
    ],
    [
      "[t:この料理は][p:おいしいでしょう]？",
      "[t:Masakan ini] [p:enak], kan? (KS-い)"
    ],
    [
      "[t:この町は][p:静かでしょう]？",
      "[t:Kota ini] [p:tenang], kan? (KS-な)"
    ],
    [
      "[t:田中さんは][a:来るでしょう]？",
      "[t:Tanaka] [a:akan datang], kan? (kata kerja)"
    ],
    [
      "[t:あの映画は][p:有名でしょう]？",
      "[t:Film itu] [p:terkenal], bukan?"
    ],
    [
      "[w:今日は][p:暑いでしょう]？",
      "[w:Hari ini] [p:panas], kan?"
    ],
    [
      "[w:昨日は][p:寒かったでしょう]？",
      "[w:Kemarin] [p:dingin], kan? (KS-い lampau)"
    ],
    [
      "[t:田中さんは][a:来なかったでしょう]？",
      "[t:Tanaka] [a:tidak datang], kan? (kata kerja negatif lampau)"
    ],
    [
      "[w:昨日は][p:休みだったでしょう]？",
      "[w:Kemarin] [p:hari libur], kan? (kata benda lampau)"
    ],
    [
      "[t:あの店は][p:便利じゃなかったでしょう]？",
      "[t:Toko itu] [w:dulu] [p:tidak praktis], kan? (KS-な negatif lampau)"
    ]
  ],
  "21:4": [
    [
      "[t:日本の文化について][a:調べます]。",
      "[c:Saya] [a:meneliti] [t:tentang budaya Jepang]."
    ],
    [
      "[t:その問題について][a:話しましょう]。",
      "[a:Mari kita berbicara] [t:mengenai masalah itu]."
    ],
    [
      "[t:将来について][q:どう][r:思いますか]。",
      "[q:Bagaimana] [r:pendapatmu] [t:tentang masa depan]?"
    ],
    [
      "[t:この商品は]、[y:使いやすいという点で][s:人気が][p:あります]。",
      "[t:Produk ini] [p:populer] [y:dari segi kemudahan penggunaannya]."
    ],
    [
      "[t:環境問題について][a:話しました]。",
      "[c:Saya] [a:berbicara] [t:mengenai masalah lingkungan]."
    ],
    [
      "[t:日本語の勉強方法について][a:考えています]。",
      "[c:Saya] [a:sedang memikirkan] [t:cara belajar bahasa Jepang]."
    ],
    [
      "[t:この町について][q:何を][a:知っていますか]。",
      "[q:Apa] yang [a:kamu ketahui] [t:tentang kota ini]?"
    ]
  ],
  "21:5": [
    [
      "[t:ぞうは][s:鼻が][p:長いです]。",
      "[t:Gajah] memiliki [s:belalai] yang [p:panjang]."
    ],
    [
      "[t:東京は][s:人が][p:多いです]。",
      "[t:Tokyo] memiliki [p:banyak] [s:penduduk]."
    ],
    [
      "[t:私は][s:目が][p:悪いです]。",
      "[s:Penglihatan] [t:saya] [p:buruk]."
    ],
    [
      "[t:この町は][s:店が][p:多いです]。",
      "[t:Di kota ini] ada [p:banyak] [s:toko]."
    ],
    [
      "[t:象は][s:耳が][p:大きいです]。",
      "[t:Gajah] memiliki [s:telinga] yang [p:besar]."
    ],
    [
      "[t:この店は][s:料理が][p:おいしいです]。",
      "[t:Restoran ini] [s:makanannya] [p:enak]."
    ],
    [
      "[t:私は][o:日本語が][m:少し][a:分かります]。",
      "[t:Saya] [m:sedikit] [a:memahami] [o:bahasa Jepang]."
    ]
  ],
  "22:0": [
    [
      "[x:わたしが住んでいる][t:町は][p:静かです]。",
      "[t:Kota] [x:tempat saya tinggal] [p:tenang]."
    ],
    [
      "[x:父が働いている][t:会社は][p:大きいです]。",
      "[t:Perusahaan] [x:tempat ayah bekerja] [p:besar]."
    ],
    [
      "[x:わたしが昨日会った][t:人は][p:田中さん][e:です]。",
      "[t:Orang] [x:yang saya temui kemarin] adalah [p:Tanaka]."
    ],
    [
      "[x:母が作った][t:料理は][p:おいしいです]。",
      "[t:Masakan] [x:yang dibuat ibu] [p:enak]."
    ],
    [
      "[x:高くない][t:時計は][p:兄の][e:です]。",
      "[t:Jam] [x:yang tidak mahal] itu [p:milik kakak laki-laki saya]."
    ],
    [
      "[x:昨日来なかった][t:学生は][q:誰ですか]。",
      "[q:Siapa] [t:pelajar] [x:yang kemarin tidak datang]?"
    ],
    [
      "[x:日本語の][s:先生が][a:来ました]。",
      "[s:Guru] [x:bahasa Jepang] itu [a:datang]. (kata benda + の)"
    ],
    [
      "[t:これは][x:わたしが明日読む][p:本][e:です]。",
      "[t:Ini] [p:buku] [x:yang akan saya baca besok]. (kata kerja bentuk kamus)"
    ],
    [
      "[t:わたしは][x:肉を食べない][p:人][e:です]。",
      "[t:Saya] [p:orang] [x:yang tidak makan daging]. (kata kerja bentuk negatif)"
    ],
    [
      "[x:面白かった][o:映画を][r:もう一度][a:見たいです]。",
      "[c:Saya] [a:ingin menonton] [r:sekali lagi] [o:film] [x:yang dahulu menarik]. (KS-い lampau)"
    ],
    [
      "[x:高くなかった][o:服を][a:買いました]。",
      "[c:Saya] [a:membeli] [o:pakaian] [x:yang tidak mahal]. (KS-い negatif lampau)"
    ],
    [
      "[x:静かな][d:町に][a:住みたいです]。",
      "[c:Saya] [a:ingin tinggal] [d:di kota] [x:yang tenang]. (KS-な positif)"
    ],
    [
      "[x:便利じゃない][l:店では][a:買い物しません]。",
      "[c:Saya] [a:tidak berbelanja] [l:di toko] [x:yang tidak praktis]. (KS-な negatif)"
    ],
    [
      "[x:昔は静かだった][l:町に][x:新しい][s:駅が][a:できました]。",
      "[s:Stasiun] [x:baru] [a:dibangun] [l:di kota] [x:yang dahulu tenang]. (KS-な lampau)"
    ],
    [
      "[x:昔は便利じゃなかった][l:場所に][x:大きな][s:病院が][a:できました]。",
      "[s:Rumah sakit] [x:besar] [a:dibangun] [l:di tempat] [x:yang dahulu tidak praktis]. (KS-な negatif lampau)"
    ],
    [
      "[x:日本語の][t:先生は][m:とても][p:親切です]。",
      "[t:Guru] [x:bahasa Jepang] itu [m:sangat] [p:baik hati]. (kata benda + の)"
    ],
    [
      "[x:医者じゃない][t:人も][l:病院で][a:働いています]。",
      "[t:Orang] [x:yang bukan dokter] [t:juga] [a:bekerja] [l:di rumah sakit]. (kata benda negatif)"
    ],
    [
      "[x:学生だった][s:人が][w:今は][p:先生です]。",
      "[s:Orang] [x:yang dahulu pelajar] [w:sekarang] [p:menjadi guru]. (kata benda lampau)"
    ],
    [
      "[x:昔は学生じゃなかった][s:人が]、[w:今は][l:大学で][a:勉強しています]。",
      "[s:Orang] [x:yang dahulu bukan pelajar] [w:sekarang] [a:belajar] [l:di universitas]. (kata benda negatif lampau)"
    ]
  ],
  "22:1": [
    [
      "[x:昨日買った][t:本は][p:面白いです]。",
      "[t:Buku] [x:yang saya beli kemarin] [p:menarik]."
    ],
    [
      "[x:私が住んでいる][t:町は][p:静かです]。",
      "[t:Kota] [x:tempat saya tinggal] [p:tenang]."
    ],
    [
      "[x:あそこで話している][t:人は][p:田中さん][e:です]。",
      "[t:Orang] [x:yang sedang berbicara di sana] adalah [p:Tanaka]."
    ],
    [
      "[x:父が働いている][t:会社は][p:大きいです]。",
      "[t:Perusahaan] [x:tempat ayah bekerja] [p:besar]."
    ],
    [
      "[x:母が作った][t:ケーキは][m:とても][p:おいしかったです]。",
      "[t:Kue] [x:yang dibuat ibu] [m:sangat] [p:enak]."
    ],
    [
      "[x:駅の前にある][t:店は][p:有名です]。",
      "[t:Toko] [x:yang berada di depan stasiun itu] [p:terkenal]."
    ],
    [
      "[x:昨日会った][t:人は][p:私の先生][e:です]。",
      "[t:Orang] [x:yang saya temui kemarin] adalah [p:guru saya]."
    ]
  ],
  "22:2": [
    [
      "[x:わたしが作った][o:ケーキを][a:食べてください]。",
      "[a:Tolong makan] [o:kue] [x:yang saya buat]."
    ],
    [
      "[x:昨日買った][o:本を][a:読みました]。",
      "[c:Saya] [a:membaca] [o:buku] [x:yang saya beli kemarin]."
    ],
    [
      "[x:日本で撮った][o:写真を][a:見せてください]。",
      "[a:Tolong perlihatkan] [o:foto] [x:yang diambil di Jepang]."
    ],
    [
      "[x:友達が貸してくれた][o:辞書を][a:使っています]。",
      "[c:Saya] [a:sedang menggunakan] [o:kamus] [x:yang dipinjamkan teman]."
    ],
    [
      "[x:母が作った][o:ケーキを][a:食べました]。",
      "[c:Saya] [a:memakan] [o:kue] [x:yang dibuat ibu]."
    ],
    [
      "[x:駅で買った][o:パンを][a:食べます]。",
      "[c:Saya] [a:memakan] [o:roti] [x:yang dibeli di stasiun]."
    ],
    [
      "[x:姉が書いた][o:手紙を][a:読みました]。",
      "[c:Saya] [a:membaca] [o:surat] [x:yang ditulis kakak perempuan]."
    ]
  ],
  "22:3": [
    [
      "[x:わたしが住んでいる][s:町が][p:好きです]。",
      "[t:Saya] [p:suka] [s:kota] [x:tempat saya tinggal]."
    ],
    [
      "[x:田中さんが作った][s:料理が][p:おいしいです]。",
      "[s:Masakan] [x:yang dibuat Tanaka] [p:enak]."
    ],
    [
      "[x:あそこで歌っている][t:人は][p:田中さん][e:です]。",
      "[t:Orang] [x:yang sedang bernyanyi di sana] adalah [p:Tanaka]."
    ],
    [
      "[x:駅の近くに住んでいる][s:人が][p:多いです]。",
      "[p:Banyak] [s:orang] [x:yang tinggal dekat stasiun]."
    ],
    [
      "[x:母が作った][s:ケーキが][l:テーブルに][a:あります]。",
      "[s:Kue] [x:yang dibuat ibu] [a:ada] [l:di atas meja]."
    ],
    [
      "[x:窓の近くに置いた][s:花が][p:きれいです]。",
      "[s:Bunga] [x:yang diletakkan dekat jendela itu] [p:indah]."
    ],
    [
      "[x:昨日買った][s:靴が][m:とても][p:便利です]。",
      "[s:Sepatu] [x:yang saya beli kemarin] [m:sangat] [p:nyaman/praktis]."
    ]
  ],
  "22:4": [
    [
      "[w:今日は][x:買い物をする][s:時間が][p:ありません]。",
      "[w:Hari ini] [c:saya] [p:tidak punya] [s:waktu] [x:untuk berbelanja]."
    ],
    [
      "[w:明日は][x:友達に会う][s:約束が][p:あります]。",
      "[w:Besok] [c:saya] [p:punya] [s:janji] [x:untuk bertemu teman]."
    ],
    [
      "[x:日本語を勉強する][s:時間が][p:ほしいです]。",
      "[c:Saya] [p:ingin memiliki] [s:waktu] [x:untuk belajar bahasa Jepang]."
    ],
    [
      "[w:来週は][x:病院へ行く][s:予定が][p:あります]。",
      "[w:Minggu depan] [c:saya] [p:punya] [s:rencana] [x:pergi ke rumah sakit]."
    ],
    [
      "[w:明日は][x:日本語を勉強する][s:時間が][p:あります]。",
      "[w:Besok] [c:saya] [p:punya] [s:waktu] [x:untuk belajar bahasa Jepang]."
    ],
    [
      "[w:来週は][x:京都へ旅行する][s:予定が][p:あります]。",
      "[w:Minggu depan] [c:saya] [p:punya] [s:rencana] [x:bepergian ke Kyoto]."
    ],
    [
      "[x:友達と映画を見る][s:約束が][p:あります]。",
      "[c:Saya] [p:punya] [s:janji] [x:untuk menonton film bersama teman]."
    ]
  ],
  "23:0": [
    [
      "[w:日本へ行くとき]、[o:パスポートを][a:確認します]。",
      "[w:Ketika akan pergi ke Jepang], [c:saya] [a:memeriksa] [o:paspor]."
    ],
    [
      "[w:寝るとき]、[o:電気を][a:消します]。",
      "[w:Ketika akan tidur], [c:saya] [a:mematikan] [o:lampu]."
    ],
    [
      "[w:車を運転しないときは]、[m:バスで][a:行きます]。",
      "[w:Ketika tidak mengemudikan mobil], [c:saya] [a:pergi] [m:naik bus]."
    ],
    [
      "[w:使わないときは]、[o:ドアを][a:閉めてください]。",
      "[w:Ketika tidak digunakan], [a:tolong tutup] [o:pintunya]."
    ],
    [
      "[w:家を出るとき]、[o:鍵を][a:確認します]。",
      "[w:Ketika akan keluar rumah], [c:saya] [a:memeriksa] [o:kunci]."
    ],
    [
      "[w:この機械を使わないときは]、[o:電源を][a:切ってください]。",
      "[w:Ketika mesin ini tidak digunakan], [a:tolong matikan] [o:dayanya]."
    ],
    [
      "[w:勉強しないときは]、[o:音楽を][a:聞きます]。",
      "[w:Ketika tidak belajar], [c:saya] [a:mendengarkan] [o:musik]."
    ]
  ],
  "23:1": [
    [
      "[w:国へ帰るとき]、[o:友達に][a:電話します]。",
      "[w:Ketika akan pulang ke negara asal], [c:saya] [a:menelepon] [o:teman]."
    ],
    [
      "[w:国へ帰ったとき]、[o:家族に][a:会いました]。",
      "[w:Ketika sudah pulang ke negara asal], [c:saya] [a:bertemu] [o:keluarga]."
    ],
    [
      "[w:日本へ来るとき]、[m:飛行機で][a:来ました]。",
      "[w:Saat datang ke Jepang], [c:saya] [a:datang] [m:dengan pesawat]. (perjalanan datang)"
    ],
    [
      "[w:日本へ来たとき]、[s:雪が][a:降っていました]。",
      "[w:Ketika saya tiba di Jepang], [a:sedang turun] [s:salju]."
    ],
    [
      "[w:仕事が終わったとき]、[r:同僚と][a:食事しました]。",
      "[w:Ketika pekerjaan selesai], [c:saya] [a:makan] [r:bersama rekan kerja]."
    ],
    [
      "[w:家へ帰るとき]、[o:パンを][a:買います]。",
      "[w:Ketika dalam perjalanan pulang], [c:saya] [a:membeli] [o:roti]."
    ],
    [
      "[w:家へ帰ったとき]、[s:母が][a:いました]。",
      "[w:Ketika sudah sampai rumah], [s:ibu] [a:ada di sana]."
    ]
  ],
  "23:2": [
    [
      "[w:子供のとき]、[m:よく][l:川で][a:泳ぎました]。",
      "[w:Ketika kecil], [c:saya] [m:sering] [a:berenang] [l:di sungai]."
    ],
    [
      "[w:暇なとき]、[o:本を][a:読みます]。",
      "[w:Ketika senggang], [c:saya] [a:membaca] [o:buku]."
    ],
    [
      "[w:若いとき]、[m:よく][a:旅行しました]。",
      "[w:Ketika masih muda], [c:saya] [m:sering] [a:bepergian]."
    ],
    [
      "[w:病気だったとき]、[t:母は][w:毎日][a:来ました]。",
      "[w:Saat saya sakit], [t:ibu] [a:datang] [w:setiap hari]."
    ],
    [
      "[w:学生のとき]、[l:東京に][a:住んでいました]。",
      "[w:Ketika masih menjadi mahasiswa], [c:saya] [a:tinggal] [l:di Tokyo]."
    ],
    [
      "[w:元気なとき]、[m:よく][r:友達と][a:出かけます]。",
      "[w:Ketika sedang bersemangat/sehat], [c:saya] [m:sering] [a:pergi] [r:bersama teman]."
    ],
    [
      "[w:忙しいとき]、[o:昼ご飯を][a:食べません]。",
      "[w:Ketika sibuk], [c:saya] [a:tidak makan] [o:siang]."
    ]
  ],
  "23:3": [
    [
      "[y:このボタンを押すと]、[s:ドアが][a:開きます]。",
      "[y:Jika tombol ini ditekan], [s:pintu] [a:akan terbuka]."
    ],
    [
      "[y:春になると]、[s:桜が][a:咲きます]。",
      "[y:Ketika musim semi tiba], [s:bunga sakura] [a:bermekaran]."
    ],
    [
      "[y:この道をまっすぐ行くと]、[l:右に][s:銀行が][a:あります]。",
      "[y:Jika mengikuti jalan ini lurus], [l:di sebelah kanan] [a:ada] [s:bank]."
    ],
    [
      "[y:夜になると]、[s:気温が][a:下がります]。",
      "[y:Ketika malam tiba], [s:suhu] [a:menurun]."
    ],
    [
      "[y:ここを右に曲がると]、[s:駅が][a:あります]。",
      "[y:Jika berbelok ke kanan di sini], [a:ada] [s:stasiun]."
    ],
    [
      "[y:この道をまっすぐ行くと]、[l:右に][s:郵便局が][a:あります]。",
      "[y:Jika mengikuti jalan ini lurus], [s:kantor pos] [a:ada] [l:di sebelah kanan]."
    ],
    [
      "[y:春になると]、[p:暖かく][a:なります]。",
      "[y:Ketika musim semi tiba], cuaca [a:menjadi] [p:hangat]."
    ]
  ],
  "24:0": [
    [
      "[t:友達は][r:わたしに][o:花を][a:くれました]。",
      "[t:Teman] [a:memberi] [r:saya] [o:bunga]."
    ],
    [
      "[t:先生は][r:妹に][o:本を][a:くれました]。",
      "[t:Guru] [a:memberi] [r:adik perempuan saya] [o:buku]."
    ],
    [
      "[t:父は][r:わたしに][o:時計を][a:くれました]。",
      "[t:Ayah] [a:memberi] [r:saya] [o:jam]."
    ],
    [
      "[s:隣の人が][r:私たちに][o:野菜を][a:くれました]。",
      "[s:Tetangga] [a:memberi] [r:kami] [o:sayuran]."
    ],
    [
      "[w:誕生日に][s:友達が][r:わたしに][o:プレゼントを][a:くれます]。",
      "[w:Saat ulang tahun], [s:teman] [a:akan memberi] [r:saya] [o:hadiah]. (nonlampau くれます)"
    ],
    [
      "[t:姉は][r:わたしに][o:手袋を][a:くれました]。",
      "[t:Kakak perempuan] [a:memberi] [r:saya] [o:sarung tangan]."
    ],
    [
      "[t:友達は][r:わたしに][o:辞書を][a:くれました]。",
      "[t:Teman] [a:memberi] [r:saya] [o:kamus]."
    ]
  ],
  "24:1": [
    [
      "[t:わたしは][r:先生に][o:作文を][a:直してもらいました]。",
      "[t:Saya] [a:mendapat bantuan koreksi] [o:karangan] [r:dari guru]."
    ],
    [
      "[r:友達に][d:駅まで][a:送ってもらいました]。",
      "[c:Saya] [a:diantar] [r:teman] [d:sampai stasiun]."
    ],
    [
      "[t:わたしは][r:兄に][o:自転車を][a:修理してもらいます]。",
      "[t:Saya] [a:meminta] [r:kakak laki-laki] [a:memperbaiki] [o:sepeda] untuk [t:saya]."
    ],
    [
      "[r:母に][d:病院へ][a:連れて行ってもらいました]。",
      "[c:Saya] [a:diantar] [r:ibu] [d:ke rumah sakit]."
    ],
    [
      "[t:わたしは][r:友達から][o:日本語を][a:教えてもらいました]。",
      "[t:Saya] [a:mendapat bantuan belajar] [o:bahasa Jepang] [r:dari teman]. (から menandai sumber bantuan)"
    ],
    [
      "[t:わたしは][r:友達に][o:日本語の発音を][a:教えてもらいました]。",
      "[t:Saya] [a:mendapat bantuan] [r:teman] [a:untuk belajar] [o:pelafalan bahasa Jepang]."
    ],
    [
      "[t:わたしは][r:父に][d:駅まで][m:車で][a:送ってもらいました]。",
      "[t:Saya] [a:diantar] [r:ayah] [d:ke stasiun] [m:dengan mobil]."
    ]
  ],
  "24:2": [
    [
      "[s:友達が][r:わたしに][o:日本語を][a:教えてくれました]。",
      "[s:Teman] [a:mengajari] [r:saya] [o:bahasa Jepang]."
    ],
    [
      "[s:父が][m:車で][d:駅まで][a:送ってくれました]。",
      "[s:Ayah] [a:mengantar] [c:saya] [d:ke stasiun] [m:dengan mobil]."
    ],
    [
      "[s:先生が][o:漢字の読み方を][a:説明してくれます]。",
      "[s:Guru] [a:menjelaskan] [o:cara membaca kanji] kepada [c:saya]."
    ],
    [
      "[s:姉が][o:料理を][a:作ってくれました]。",
      "[s:Kakak perempuan] [a:membuatkan] [o:masakan] untuk [c:saya]."
    ],
    [
      "[s:母が][d:駅まで][y:迎えに][a:来てくれました]。",
      "[s:Ibu] [a:datang] [y:menjemput] [c:saya] [d:di stasiun]."
    ],
    [
      "[s:友達が][o:荷物を][a:持ってくれました]。",
      "[s:Teman] [a:membawakan] [o:barang] untuk [c:saya]."
    ],
    [
      "[s:兄が][x:新しい][o:パソコンを][a:選んでくれました]。",
      "[s:Kakak laki-laki] [a:membantu memilihkan] [o:komputer] [x:baru] untuk [c:saya]."
    ]
  ],
  "24:3": [
    [
      "[t:わたしは][r:母に][o:パソコンの使い方を][a:教えてあげました]。",
      "[t:Saya] [a:mengajari] [r:ibu] [o:cara menggunakan komputer]."
    ],
    [
      "[r:弟に][o:日本語の宿題を][a:手伝ってあげます]。",
      "[c:Saya] [a:membantu] [r:adik laki-laki] [a:mengerjakan] [o:PR bahasa Jepang]."
    ],
    [
      "[r:友達に][o:荷物を][a:持ってあげました]。",
      "[c:Saya] [a:membawakan] [o:barang] [r:untuk teman]. (penerima memakai に)"
    ],
    [
      "[r:妹に][o:写真を][a:撮ってあげます]。",
      "[c:Saya] [a:akan memotretkan] [o:foto] [r:untuk adik perempuan]."
    ],
    [
      "[t:わたしは][r:友達に][o:日本語の本を][a:貸してあげました]。",
      "[t:Saya] [a:meminjamkan] [o:buku bahasa Jepang] [r:kepada teman]."
    ],
    [
      "[r:弟に][o:自転車の乗り方を][a:教えてあげました]。",
      "[c:Saya] [a:mengajari] [r:adik laki-laki] [o:cara mengendarai sepeda]."
    ],
    [
      "[r:妹に][o:宿題を][a:手伝ってあげました]。",
      "[c:Saya] [a:membantu] [r:adik perempuan] [a:mengerjakan] [o:PR]."
    ]
  ],
  "24:4": [
    [
      "[r:先生に][o:作文を][a:直していただきました]。",
      "[c:Saya] [a:menerima bantuan koreksi] [o:karangan] [r:dari guru]. (rendah hati)"
    ],
    [
      "[s:先生が][a:説明してくださいました]。",
      "[s:Guru] [a:berkenan menjelaskan]. (menghormati pemberi)"
    ],
    [
      "[r:部長に][d:駅まで][a:送っていただきました]。",
      "[c:Saya] [a:mendapat bantuan diantar] [d:sampai stasiun] [r:oleh kepala bagian]."
    ],
    [
      "[s:社長が][o:資料を][a:見てくださいました]。",
      "[s:Direktur] [a:berkenan memeriksa] [o:dokumen]."
    ],
    [
      "[r:先生に][o:日本語を][a:教えていただきました]。",
      "[c:Saya] [a:mendapat pelajaran] [o:bahasa Jepang] [r:dari guru]. (rendah hati)"
    ],
    [
      "[s:先生が][o:推薦状を][a:書いてくださいました]。",
      "[s:Guru] [a:berkenan menuliskan] [o:surat rekomendasi]. (menghormati pemberi)"
    ],
    [
      "[r:部長に][o:資料を][a:確認していただきました]。",
      "[c:Saya] [a:menerima bantuan] [r:kepala bagian] [a:untuk memeriksa] [o:dokumen]. (rendah hati)"
    ]
  ],
  "25:0": [
    [
      "[y:家に帰ったら]、[a:電話してください]。",
      "[y:Kalau sudah sampai rumah], [a:tolong telepon]. (urutan waktu)"
    ],
    [
      "[y:薬を飲んだら]、[a:寝てください]。",
      "[y:Setelah minum obat], [a:tolong tidur]."
    ],
    [
      "[y:時間があったら]、[o:映画を][a:見ます]。",
      "[y:Kalau ada waktu], [c:saya] [a:akan menonton] [o:film]."
    ],
    [
      "[y:雨が降ったら]、[a:出かけません]。",
      "[y:Kalau hujan], [c:saya] [a:tidak akan keluar]."
    ],
    [
      "[y:時間がなかったら]、[w:明日][a:します]。",
      "[y:Kalau tidak ada waktu], [c:saya] [a:akan mengerjakannya] [w:besok]."
    ],
    [
      "[y:駅に着いたら]、[a:連絡してください]。",
      "[y:Setelah tiba di stasiun], [a:tolong hubungi] [c:saya]."
    ],
    [
      "[y:仕事が終わったら]、[r:一緒に][a:食事しましょう]。",
      "[y:Kalau pekerjaan sudah selesai], [a:mari makan] [r:bersama]."
    ]
  ],
  "25:1": [
    [
      "[y:安かったら]、[o:これを][a:買います]。",
      "[y:Kalau murah], [c:saya] [a:akan membeli] [o:ini]. (KS-い)"
    ],
    [
      "[y:高くなかったら]、[a:買いたいです]。",
      "[y:Kalau tidak mahal], [c:saya] [a:ingin membelinya]. (negatif KS-い)"
    ],
    [
      "[y:静かだったら]、[l:ここに][a:住みたいです]。",
      "[y:Kalau tenang], [c:saya] [a:ingin tinggal] [l:di sini]. (KS-な)"
    ],
    [
      "[y:便利じゃなかったら]、[a:使いません]。",
      "[y:Kalau tidak praktis], [c:saya] [a:tidak akan menggunakannya]. (negatif KS-な)"
    ],
    [
      "[y:雨だったら]、[l:家に][a:います]。",
      "[y:Kalau hujan], [c:saya] [a:akan berada] [l:di rumah]. (kata benda)"
    ],
    [
      "[y:休みじゃなかったら]、[d:仕事へ][a:行きます]。",
      "[y:Kalau bukan hari libur], [c:saya] [a:pergi] [d:bekerja]. (negatif kata benda)"
    ],
    [
      "[y:天気がよかったら]、[d:公園へ][a:行きます]。",
      "[y:Kalau cuacanya bagus], [c:saya] [a:akan pergi] [d:ke taman]."
    ]
  ],
  "25:2": [
    [
      "[r:もし][y:時間があったら]、[a:旅行したいです]。",
      "[r:Kalau seandainya] [y:ada waktu], [c:saya] [a:ingin bepergian]."
    ],
    [
      "[r:もし][y:雨だったら]、[s:試合は][p:ありません]。",
      "[r:Kalau seandainya] [y:hujan], [s:pertandingan] [p:tidak diadakan]."
    ],
    [
      "[r:もし][y:日本へ行ったら]、[o:京都を][a:見たいです]。",
      "[r:Kalau seandainya] [y:pergi ke Jepang], [c:saya] [a:ingin mengunjungi] [o:Kyoto]."
    ],
    [
      "[r:もし][y:道が分からなかったら]、[l:駅で][a:聞いてください]。",
      "[r:Kalau seandainya] [y:tidak tahu jalan], [a:silakan bertanya] [l:di stasiun]."
    ],
    [
      "[r:もし][y:時間がなかったら]、[w:明日に][a:しましょう]。",
      "[r:Kalau seandainya] [y:tidak ada waktu], [a:mari kita lakukan] [w:besok]."
    ],
    [
      "[r:もし][y:安かったら]、[o:この靴を][a:買います]。",
      "[r:Kalau seandainya] [y:murah], [c:saya] [a:akan membeli] [o:sepatu ini]."
    ],
    [
      "[r:もし][y:休みだったら]、[r:家族と][a:旅行したいです]。",
      "[r:Kalau seandainya] [y:libur], [c:saya] [a:ingin bepergian] [r:bersama keluarga]."
    ]
  ],
  "25:3": [
    [
      "[y:雨が降っても]、[o:試合を][a:します]。",
      "[y:Walaupun hujan], [o:pertandingan] [a:tetap berlangsung]."
    ],
    [
      "[y:忙しくても]、[w:毎日][a:勉強します]。",
      "[y:Walaupun sibuk], [c:saya] [a:tetap belajar] [w:setiap hari]."
    ],
    [
      "[y:薬を飲んでも]、[r:まだ][p:痛いです]。",
      "[y:Walaupun sudah minum obat], [r:masih] [p:terasa sakit]."
    ],
    [
      "[y:急がなくても]、[p:大丈夫です]。",
      "[y:Walaupun tidak buru-buru], [p:tidak apa-apa]."
    ],
    [
      "[y:説明を聞かなくても]、[a:できます]。",
      "[y:Meskipun tidak mendengar penjelasan], [c:saya] [a:bisa melakukannya]."
    ],
    [
      "[y:疲れていても]、[o:宿題を][a:します]。",
      "[y:Walaupun lelah], [c:saya] [a:tetap mengerjakan] [o:PR]."
    ],
    [
      "[y:日曜日でも]、[t:銀行は][p:開いていません]。",
      "[y:Walaupun hari Minggu], [t:bank] [p:tidak buka]."
    ]
  ],
  "25:4": [
    [
      "[y:高くても]、[a:買います]。",
      "[y:Meskipun mahal], [c:saya] [a:akan membelinya]. (KS-い)"
    ],
    [
      "[y:安くなくても]、[y:必要なら][a:買います]。",
      "[y:Walaupun tidak murah], [y:kalau perlu] [c:saya] [a:akan membelinya]. (negatif KS-い)"
    ],
    [
      "[y:便利でも]、[a:使いません]。",
      "[y:Walaupun praktis], [c:saya] [a:tidak menggunakannya]. (KS-な)"
    ],
    [
      "[y:静かじゃなくても]、[l:ここで][a:勉強できます]。",
      "[y:Meskipun tidak tenang], [c:saya] [a:bisa belajar] [l:di sini]. (negatif KS-な)"
    ],
    [
      "[y:雨でも]、[a:出かけます]。",
      "[y:Walaupun hujan], [c:saya] [a:tetap pergi keluar]. (kata benda)"
    ],
    [
      "[y:休みじゃなくても]、[o:家族に][a:会いに行きます]。",
      "[y:Meskipun bukan hari libur], [c:saya] [a:tetap pergi menemui] [o:keluarga]. (negatif kata benda)"
    ],
    [
      "[y:有名でも]、[a:行きたくないです]。",
      "[y:Walaupun terkenal], [c:saya] [a:tidak ingin pergi]."
    ]
  ],
  "26:0": [
    [
      "[s:頭が][p:痛いんです]。",
      "[y:Soalnya] [s:kepala saya] [p:sakit]. (KS-い positif)"
    ],
    [
      "[w:今日は][a:行かないんです]。",
      "[y:Sebenarnya] [w:hari ini] [c:saya] [a:tidak pergi]. (verba negatif)"
    ],
    [
      "[w:昨日は][p:忙しかったんです]。",
      "[y:Soalnya] [w:kemarin] [c:saya] [p:sibuk]. (lampau KS-い)"
    ],
    [
      "[s:電車が][a:来なかったんです]。",
      "[y:Soalnya] [s:keretanya] [a:tidak datang]. (negatif lampau verba)"
    ],
    [
      "[q:どうして][a:遅れたんですか]。",
      "[q:Mengapa] [c:kamu] [a:terlambat]? (meminta penjelasan)"
    ],
    [
      "[q:どうして][a:食べないんですか]。",
      "[q:Mengapa] [c:kamu] [a:tidak makan]?"
    ],
    [
      "[w:明日は][d:会社へ][a:行くんです]。",
      "[y:Sebenarnya] [w:besok] [c:saya] [a:pergi] [d:ke kantor]. (verba positif nonlampau)"
    ],
    [
      "[w:昨日は][d:会社へ][a:行ったんです]。",
      "[y:Sebenarnya] [w:kemarin] [c:saya] [a:pergi] [d:ke kantor]. (verba lampau positif)"
    ],
    [
      "[t:この本は][p:高くなかったんです]。",
      "[y:Sebenarnya] [t:buku ini] [p:tidak mahal]. (KS-い negatif lampau)"
    ],
    [
      "[w:昨日は][m:全然][a:寝られなかったんです]。",
      "[y:Soalnya] [w:kemarin] [c:saya] [m:sama sekali] [a:tidak bisa tidur]. (verba negatif lampau)"
    ]
  ],
  "26:1": [
    [
      "[t:この町は][p:静かなんです]。",
      "[y:Sebenarnya] [t:kota ini] [p:tenang]. (KS-な positif)"
    ],
    [
      "[t:この町は][p:静かじゃないんです]。",
      "[y:Sebenarnya] [t:kota ini] [p:tidak tenang]. (KS-な negatif)"
    ],
    [
      "[w:昨日は][p:暇だったんです]。",
      "[y:Soalnya] [w:kemarin] [c:saya] [p:senggang]. (KS-な lampau)"
    ],
    [
      "[w:昔は][p:便利じゃなかったんです]。",
      "[w:Dahulu] [y:sebenarnya] [p:tidak praktis]. (KS-な negatif lampau)"
    ],
    [
      "[t:わたしは][p:学生なんです]。",
      "[y:Sebenarnya] [t:saya] [p:pelajar]. (kata benda positif)"
    ],
    [
      "[t:あの人は][p:先生じゃないんです]。",
      "[y:Sebenarnya] [t:orang itu] [p:bukan guru]. (kata benda negatif)"
    ],
    [
      "[t:父は][p:会社員だったんです]。",
      "[w:Dahulu] [t:ayah] adalah [p:karyawan perusahaan]. (kata benda lampau)"
    ],
    [
      "[t:ここは][p:病院じゃなかったんです]。",
      "[y:Sebenarnya] [t:tempat ini] [w:dahulu] [p:bukan rumah sakit]. (kata benda negatif lampau)"
    ]
  ],
  "26:2": [
    [
      "[s:パソコンが][p:動かないんですが]、[a:見ていただけませんか]。",
      "[s:Komputer saya] [p:tidak berfungsi]; [a:bisakah Anda memeriksanya]?"
    ],
    [
      "[d:日本へ][a:旅行したいんですが]、[x:いい][s:季節は][q:いつですか]。",
      "[c:Saya] [a:ingin berwisata] [d:ke Jepang]; [s:musim] [x:yang bagus] [q:kapan]?"
    ],
    [
      "[d:道に][a:迷ったんですが]、[s:駅は][q:どちらですか]。",
      "[c:Saya] [a:tersesat]; [s:stasiun] [q:ada di arah mana]?"
    ],
    [
      "[x:ちょっと][a:お聞きしたいんですが]……。",
      "Sebenarnya ada yang [a:ingin saya tanyakan]..."
    ],
    [
      "[x:ちょっと][s:お願いがあるんですが]、[a:手伝っていただけませんか]。",
      "[s:Sebenarnya ada permintaan] [x:kecil]; [a:bisakah Anda membantu] [c:saya]?"
    ],
    [
      "[t:明日の会議について][a:聞きたいんですが]、[w:今][s:お時間が][p:ありますか]。",
      "[c:Saya] [a:ingin bertanya] [t:tentang rapat besok]; [p:apakah Anda punya] [s:waktu] [w:sekarang]?"
    ],
    [
      "[d:駅へ][a:行きたいんですが]、[o:道を][a:教えてください]。",
      "[c:Saya] [a:ingin pergi] [d:ke stasiun]; [a:tolong tunjukkan] [o:jalannya]."
    ]
  ],
  "26:3": [
    [
      "[s:顔色が][p:悪いですね]。[q:どうしたんですか]。",
      "[s:Wajahmu] [p:terlihat pucat]. [q:Ada apa]?"
    ],
    [
      "[q:どうしたんですか]。[s:おなかが][p:痛いんですか]。",
      "[q:Ada apa]? Apakah [s:perutmu] [p:sakit]?"
    ],
    [
      "[s:頭が][p:痛いんです]。",
      "[s:Kepala saya] [p:sakit]. (jawaban penjelasan)"
    ],
    [
      "[x:ちょっと][s:気分が][p:悪いんです]。",
      "[c:Saya] [p:merasa] [x:agak] [p:tidak enak badan]."
    ],
    [
      "A：[q:どうしたんですか]。B：[o:財布を][a:なくしたんです]。",
      "A: [q:Ada apa]? B: [c:Saya] [a:kehilangan] [o:dompet]."
    ],
    [
      "A：[s:顔色が][p:悪いですね]。[q:どうしたんですか]。B：[x:ちょっと][s:熱が][p:あるんです]。",
      "A: [s:Wajahmu] [p:terlihat pucat]. [q:Ada apa]? B: [c:Saya] [x:agak] [s:demam]."
    ],
    [
      "A：[q:どうしたんですか]。B：[o:約束の時間を][a:間違えたんです]。",
      "A: [q:Ada apa]? B: [c:Saya] [a:salah mengira] [o:waktu janji]."
    ]
  ],
  "26:4": [
    [
      "すみません、[o:駅までの道を][a:教えていただけませんか]。",
      "Permisi, [a:bisakah Anda menunjukkan] [o:jalan ke stasiun]?"
    ],
    [
      "[o:この漢字の読み方を][a:教えていただけませんか]。",
      "[a:Bisakah Anda mengajari] [c:saya] [o:cara membaca kanji ini]?"
    ],
    [
      "[r:もう一度][a:説明していただけませんか]。",
      "[a:Bisakah Anda menjelaskannya] [r:sekali lagi]?"
    ],
    [
      "[l:ここに][o:名前を][a:書いていただけませんか]。",
      "[a:Bisakah Anda menuliskan] [o:nama] [l:di sini]?"
    ],
    [
      "すみません、[o:窓を][a:開けていただけませんか]。",
      "Permisi, [a:bisakah Anda membuka] [o:jendela]?"
    ],
    [
      "[m:もう少しゆっくり][a:話していただけませんか]。",
      "[a:Bisakah Anda berbicara] [m:sedikit lebih pelan]?"
    ],
    [
      "[o:この書類を][a:見ていただけませんか]。",
      "[a:Bisakah Anda memeriksa] [o:dokumen ini]?"
    ]
  ],
  "26:5": [
    [
      "[o:この薬は][q:いつ][a:飲んだら][p:いいですか]。",
      "[q:Kapan] [p:sebaiknya] [c:saya] [a:minum] [o:obat ini]?"
    ],
    [
      "[d:駅へは][q:どう][a:行ったら][p:いいですか]。",
      "[q:Bagaimana] [p:sebaiknya] [c:saya] [a:pergi] [d:ke stasiun]?"
    ],
    [
      "[q:どこで][o:切符を][a:買ったら][p:いいですか]。",
      "[q:Di mana] [p:sebaiknya] [c:saya] [a:membeli] [o:tiket]?"
    ],
    [
      "[r:先生に][q:何と][a:言ったら][p:いいですか]。",
      "[q:Apa] yang [p:sebaiknya] [c:saya] [a:katakan] [r:kepada guru]?"
    ],
    [
      "[q:どの電車に][a:乗ったら][p:いいですか]。",
      "[p:Sebaiknya] [c:saya] [a:naik] [q:kereta yang mana]?"
    ],
    [
      "[o:この言葉は][q:どう][a:読んだら][p:いいですか]。",
      "[q:Bagaimana] [p:sebaiknya] [c:saya] [a:membaca] [o:kata ini]?"
    ],
    [
      "[w:週末は][q:何を][a:したら][p:いいですか]。",
      "[q:Apa] yang [p:sebaiknya] [c:saya] [a:lakukan] [w:pada akhir pekan]?"
    ]
  ],
  "27:0": [
    [
      "[t:私は][o:日本語が][a:話せます]。",
      "[t:Saya] [a:bisa berbicara] [o:bahasa Jepang]. (Kelompok I: 話す → 話せる)"
    ],
    [
      "[l:ここで][o:写真が][a:撮れます]。",
      "[l:Di sini] [a:bisa mengambil] [o:foto]. (Kelompok I: 撮る → 撮れる)"
    ],
    [
      "[o:魚が][a:食べられます]。",
      "[c:Saya] [a:bisa makan] [o:ikan]. (Kelompok II: 食べる → 食べられる)"
    ],
    [
      "[t:わたしは][o:漢字が][a:読めます]。",
      "[t:Saya] [a:bisa membaca] [o:kanji]. (Kelompok I: 読む → 読める)"
    ],
    [
      "[w:日曜日は][a:来られますか]。",
      "[a:Apakah kamu bisa datang] [w:pada hari Minggu]? (Kelompok III: 来る → 来られる)"
    ],
    [
      "[l:この店で][s:クレジットカードが][a:使えます]。",
      "[s:Kartu kredit] [a:bisa digunakan] [l:di toko ini]. (kemungkinan/ketersediaan)"
    ],
    [
      "[t:わたしは][o:ピアノが][a:弾けません]。",
      "[t:Saya] [a:tidak bisa bermain] [o:piano]. (bentuk negatif)"
    ],
    [
      "[w:子供のとき]、[a:泳げました]。",
      "[w:Ketika kecil], [c:saya] [a:bisa berenang]. (bentuk lampau potensial)"
    ],
    [
      "[o:漢字が][a:書けます]。",
      "[c:Saya] [a:bisa menulis] [o:kanji]. (Kelompok I: 書く → 書ける; く → け)"
    ],
    [
      "[s:魚が][a:泳げます]。",
      "[s:Ikan] [a:bisa berenang]."
    ],
    [
      "[l:ここで][o:日本語が][a:話せます]。",
      "[l:Di sini] [c:saya] [a:bisa berbicara] [o:bahasa Jepang]. (Kelompok I: 話す → 話せる; す → せ)"
    ],
    [
      "[l:ここで][x:少し][a:待てます]。",
      "[l:Di sini] [c:saya] [a:bisa menunggu] [x:sebentar]. (Kelompok I: 待つ → 待てる; つ → て)"
    ],
    [
      "[t:この水は][a:飲めます]。",
      "[t:Air ini] [a:bisa diminum]. (Kelompok I: 飲む → 飲める; む → め)"
    ],
    [
      "[t:子供は][l:外で][a:遊べます]。",
      "[t:Anak-anak] [a:bisa bermain] [l:di luar]. (Kelompok I: 遊ぶ → 遊べる; ぶ → べ)"
    ],
    [
      "[w:今日は][w:早く][a:帰れます]。",
      "[w:Hari ini] [c:saya] [a:bisa pulang] [w:lebih awal]. (Kelompok I: 帰る → 帰れる; る → れ)"
    ],
    [
      "[s:映画が][a:見られます]。",
      "[s:Filmnya] [a:bisa ditonton]. (Kelompok II: 見る → 見られる)"
    ],
    [
      "[o:料理が][a:作れます]。",
      "[c:Saya] [a:bisa membuat] [o:masakan]. (Kelompok I: 作る → 作れる)"
    ],
    [
      "[o:日本語が][a:勉強できます]。",
      "[c:Saya] [a:bisa belajar] [o:bahasa Jepang]. (Kelompok III: 勉強する → 勉強できる)"
    ],
    [
      "[w:昨日は][a:泳げませんでした]。",
      "[w:Kemarin] [c:saya] [a:tidak bisa berenang]. (negatif lampau potensial)"
    ]
  ],
  "27:1": [
    [
      "[l:窓から][s:海が][a:見えます]。",
      "[s:Laut] [a:terlihat] [l:dari jendela]."
    ],
    [
      "[l:隣の部屋から][s:音が][a:聞こえます]。",
      "[s:Suara] [a:terdengar] [l:dari kamar sebelah]."
    ],
    [
      "[l:ここから][s:富士山が][a:見えます]。",
      "[l:Dari sini] [s:Gunung Fuji] [a:terlihat]."
    ],
    [
      "[l:外で][s:子供の声が][a:聞こえます]。",
      "[s:Suara anak-anak] [a:terdengar] [l:di luar]."
    ],
    [
      "[l:映画館で][s:日本語の映画が][a:見られます]。",
      "[l:Di bioskop], [s:film berbahasa Jepang] [a:dapat ditonton]. (kesempatan/kemampuan: 見られる)"
    ],
    [
      "[l:この図書館で][s:CDが][a:聞けます]。",
      "[l:Di perpustakaan ini] [s:CD] [a:dapat didengarkan]. (kesempatan/kemampuan: 聞ける)"
    ],
    [
      "[l:山の上から][s:町の明かりが][a:見えます]。",
      "[l:Dari atas gunung], [s:lampu-lampu kota] [a:terlihat]."
    ]
  ],
  "27:2": [
    [
      "[l:駅の前に][s:大きいスーパーが][a:できました]。",
      "[s:Sebuah supermarket besar] [a:telah dibangun] [l:di depan stasiun]."
    ],
    [
      "[l:学校の近くに][s:新しい病院が][a:できます]。",
      "[s:Rumah sakit baru] [a:akan dibangun] [l:di dekat sekolah]."
    ],
    [
      "[l:この町に][s:大きい公園が][a:できました]。",
      "[s:Sebuah taman besar] [a:telah dibangun] [l:di kota ini]."
    ],
    [
      "[l:駅の近くに][s:新しい店が][a:できました]。",
      "[s:Toko baru] [a:telah dibuka] [l:di dekat stasiun]."
    ],
    [
      "[t:わたしは][o:日本語が][p:できます]。",
      "[t:Saya] [p:bisa] [o:berbahasa Jepang]. (arti berbeda: memiliki kemampuan)"
    ],
    [
      "[l:大学の近くに][s:大きな図書館が][a:できました]。",
      "[s:Sebuah perpustakaan besar] [a:telah dibangun] [l:di dekat universitas]."
    ],
    [
      "[l:この駅の前に][s:新しいカフェが][a:できます]。",
      "[s:Sebuah kafe baru] [a:akan dibuka] [l:di depan stasiun ini]."
    ]
  ],
  "27:3": [
    [
      "[w:今日は][n:百円しか][a:ありません]。",
      "[w:Hari ini] [c:saya] [n:hanya] [a:punya] [n:seratus yen]."
    ],
    [
      "[l:教室に][s:学生が][n:一人しか][a:いません]。",
      "[l:Di kelas] [n:hanya] [a:ada] [n:satu] [s:pelajar]."
    ],
    [
      "[t:わたしは][o:日本語しか][a:話せません]。",
      "[t:Saya] [n:hanya] [a:bisa berbicara] [o:bahasa Jepang]."
    ],
    [
      "[w:日曜日しか][a:休めません]。",
      "[c:Saya] [n:hanya] [a:bisa libur] [w:pada hari Minggu]."
    ],
    [
      "[o:漢字は][n:百ぐらいしか][a:読めません]。",
      "[c:Saya] [n:hanya] [a:bisa membaca] [n:sekitar seratus] [o:kanji]."
    ],
    [
      "[l:財布には][n:五百円しか][a:ありません]。",
      "[l:Di dompet] [n:hanya] [a:ada] [n:500 yen]."
    ],
    [
      "[w:今日は][o:水しか][a:飲みませんでした]。",
      "[w:Hari ini] [c:saya] [n:hanya] [a:minum] [o:air]."
    ]
  ],
  "28:0": [
    [
      "[m:音楽を聞きながら][a:勉強します]。",
      "[c:Saya] [a:belajar] [m:sambil mendengarkan musik]."
    ],
    [
      "[m:コーヒーを飲みながら]、[a:話しましょう]。",
      "[a:Mari berbicara] [m:sambil minum kopi]."
    ],
    [
      "[m:テレビを見ながら]、[o:ご飯を][a:食べます]。",
      "[c:Saya] [a:makan] [m:sambil menonton televisi]."
    ],
    [
      "[m:歩きながら]、[m:電話で][a:話さないでください]。",
      "[a:Tolong jangan berbicara] [m:lewat telepon] [m:sambil berjalan]."
    ],
    [
      "[m:働きながら]、[l:大学で][a:勉強しています]。",
      "[c:Saya] [a:kuliah] [m:sambil bekerja]."
    ],
    [
      "[m:新聞を読みながら]、[o:朝ご飯を][a:食べます]。",
      "[c:Saya] [a:sarapan] [m:sambil membaca koran]."
    ],
    [
      "[m:音楽を聞きながら]、[o:部屋を][a:掃除します]。",
      "[c:Saya] [a:membersihkan] [o:kamar] [m:sambil mendengarkan musik]."
    ]
  ],
  "28:1": [
    [
      "[w:毎朝][a:ジョギングをしています]。",
      "[c:Saya] [a:rutin berjoging] [w:setiap pagi]."
    ],
    [
      "[t:父は][l:旅行社で][a:働いています]。",
      "[t:Ayah] [a:bekerja] [l:di perusahaan perjalanan]."
    ],
    [
      "[t:姉は][w:毎週][a:テニスをしています]。",
      "[t:Kakak perempuan] [a:rutin bermain tenis] [w:setiap minggu]."
    ],
    [
      "[w:最近]、[m:あまり][a:運動していません]。",
      "[w:Akhir-akhir ini] [c:saya] [m:tidak terlalu] [a:rutin berolahraga]."
    ],
    [
      "[w:去年は][l:大阪で][a:働いていました]。",
      "[w:Tahun lalu] [c:saya] [a:bekerja] [l:di Osaka]."
    ],
    [
      "[w:学生のとき]、[w:毎日][l:図書館で][a:勉強していました]。",
      "[w:Ketika masih menjadi mahasiswa], [c:saya] [a:belajar] [l:di perpustakaan] [w:setiap hari]."
    ],
    [
      "[w:去年は][m:あまり][a:運動していませんでした]。",
      "[w:Tahun lalu] [c:saya] [m:tidak terlalu] [a:rutin berolahraga]. (negatif lampau ていませんでした)"
    ]
  ],
  "28:2": [
    [
      "[t:この店は][p:安いし]、[p:おいしいし]、[m:よく][a:行きます]。",
      "[t:Toko ini] [p:murah] dan [p:makanannya enak], jadi [c:saya] [m:sering] [a:pergi]."
    ],
    [
      "[t:部屋は][p:広いし]、[p:静かだし]、[m:とても][p:いいです]。",
      "[t:Kamarnya] [p:luas] dan [p:tenang], jadi [m:sangat] [p:bagus]."
    ],
    [
      "[t:田中さんは][p:親切だし]、[s:日本語も][p:上手だし]、[p:すごいです]。",
      "[t:Tanaka] [p:baik hati] dan [s:bahasa Jepangnya juga] [p:bagus]; [p:hebat sekali]."
    ],
    [
      "[y:日曜日だし]、[y:天気もいいし]、[a:出かけましょう]。",
      "[y:Karena hari Minggu] dan [y:cuacanya juga bagus], [a:ayo pergi keluar]."
    ],
    [
      "[t:この店は][p:近いし]、[p:便利です]。",
      "[t:Toko ini] [p:dekat] dan [p:praktis]."
    ],
    [
      "[t:日本語は][p:難しいし]、[s:漢字も][p:多いです]。",
      "[t:Bahasa Jepang] [p:sulit], dan [s:kanjinya juga] [p:banyak]."
    ],
    [
      "[t:この町は][p:静かだし]、[s:駅も][p:近いし]、[p:住みやすいです]。",
      "[t:Kota ini] [p:tenang] dan [s:stasiunnya juga] [p:dekat], jadi [p:nyaman untuk ditinggali]."
    ]
  ],
  "28:3": [
    [
      "[y:たくさん勉強したのに]、[o:試験に][a:落ちました]。",
      "[y:Padahal sudah banyak belajar], [c:saya] [a:gagal] [o:ujian]."
    ],
    [
      "[y:薬を飲んだのに]、[r:まだ][s:頭が][p:痛いです]。",
      "[y:Padahal sudah minum obat], [s:kepala] [r:masih] [p:sakit]."
    ],
    [
      "[y:この部屋は静かなのに]、[m:よく][a:眠れません]。",
      "[y:Padahal kamar ini tenang], [c:saya] [a:tidak bisa tidur] [m:nyenyak]."
    ],
    [
      "[y:日曜日なのに]、[d:会社へ][a:行かなければなりません]。",
      "[y:Padahal hari Minggu], [c:saya] [a:harus pergi] [d:ke kantor]."
    ],
    [
      "[y:雨が降っているのに]、[t:子供たちは][l:外で][a:遊んでいます]。",
      "[y:Padahal hujan sedang turun], [t:anak-anak] [a:bermain] [l:di luar]."
    ],
    [
      "[y:薬を飲んだのに]、[s:熱が][a:下がりません]。",
      "[y:Padahal sudah minum obat], [s:demamnya] [a:tidak turun]."
    ],
    [
      "[t:彼は][y:若いのに]、[s:経験が][p:豊富です]。",
      "[y:Padahal masih muda], [s:pengalamannya] [p:banyak]."
    ]
  ],
  "29:0": [
    [
      "[s:窓が][p:開いています]。",
      "[s:Jendelanya] [p:terbuka]. (keadaan hasil)"
    ],
    [
      "[s:ドアが][p:閉まっています]。",
      "[s:Pintunya] [p:tertutup]."
    ],
    [
      "[s:電気が][p:消えています]。",
      "[s:Lampunya] [p:padam]."
    ],
    [
      "[t:このいすは][p:壊れています]。",
      "[t:Kursi ini] [p:rusak]."
    ],
    [
      "[l:壁に][s:大きい絵が][p:掛かっています]。",
      "[s:Sebuah lukisan besar] [p:tergantung] [l:di dinding]."
    ],
    [
      "[l:道に][s:車が][p:止まっています]。",
      "[s:Sebuah mobil] [p:sedang berhenti] [l:di jalan]."
    ],
    [
      "[t:田中さんは][r:もう][p:結婚しています]。",
      "[t:Tanaka] [r:sudah] [p:menikah]. (keadaan hasil)"
    ]
  ],
  "29:1": [
    [
      "[t:窓は][p:開いています]。",
      "[c:Kalau] [t:jendelanya], [w:sekarang] [p:terbuka]."
    ],
    [
      "[t:この時計は][p:壊れています]。",
      "[t:Jam ini] [p:dalam keadaan rusak]."
    ],
    [
      "[t:ドアは][p:閉まっています][r:が、][t:窓は][p:開いています]。",
      "[t:Pintunya] [p:tertutup], [r:tetapi] [t:jendelanya] [p:terbuka]."
    ],
    [
      "[t:電気は][p:消えています]。[t:テレビは][p:ついています]。",
      "[t:Lampunya] [p:mati]. [t:Televisinya] [p:menyala]."
    ],
    [
      "[t:この店は][p:閉まっています][r:が、][t:隣の店は][p:開いています]。",
      "[t:Toko ini] [p:tutup], [r:tetapi] [t:toko sebelah] [p:buka]."
    ],
    [
      "[t:電車は][p:止まっています]。[t:バスは][p:動いています]。",
      "[t:Kereta] [p:sedang berhenti]. [t:Bus] [p:sedang berjalan]."
    ],
    [
      "[t:このドアは][p:閉まっています]。[t:あの窓は][p:開いています]。",
      "[t:Pintu ini] [p:tertutup]. [t:Jendela itu] [p:terbuka]."
    ]
  ],
  "29:2": [
    [
      "[o:宿題を][n:全部][a:してしまいました]。",
      "[c:Saya] [a:sudah menyelesaikan] [n:seluruh] [o:PR]."
    ],
    [
      "[o:この本は][w:今日][a:読んでしまいます]。",
      "[c:Saya] [a:akan menuntaskan membaca] [o:buku ini] [w:hari ini]."
    ],
    [
      "[o:ご飯を][n:全部][a:食べてしまいました]。",
      "[c:Saya] [a:sudah menghabiskan] [n:seluruh] [o:makanan]."
    ],
    [
      "[o:レポートを][w:今晩][a:書いてしまいます]。",
      "[c:Saya] [a:akan menyelesaikan menulis] [o:laporan] [w:malam ini]."
    ],
    [
      "[o:仕事を][w:早く][a:終わらせてしまいました]。",
      "[c:Saya] [a:sudah menyelesaikan] [o:pekerjaan] [w:lebih awal]."
    ],
    [
      "[o:レポートを][w:今日中に][a:書いてしまいます]。",
      "[c:Saya] [a:akan menyelesaikan] [o:laporan] [w:hari ini]."
    ],
    [
      "[o:部屋を][m:きれいに][a:掃除してしまいました]。",
      "[c:Saya] [a:sudah menyelesaikan bersih-bersih] [o:kamar]."
    ]
  ],
  "29:3": [
    [
      "[o:財布を][a:忘れてしまいました]。",
      "[c:Saya] [a:lupa membawa] [o:dompet]."
    ],
    [
      "[o:大切なメールを][a:消してしまいました]。",
      "[c:Saya] [a:tidak sengaja menghapus] [o:email penting]."
    ],
    [
      "[l:電車に][o:傘を][a:忘れてしまいました]。",
      "[c:Saya] [a:tertinggal] [o:payung] [l:di kereta]."
    ],
    [
      "[r:約束の時間に][a:遅れてしまいました]。",
      "Sayangnya [c:saya] [a:terlambat] [r:dari waktu janji]."
    ],
    [
      "[o:ケーキを][a:落としてしまいました]。",
      "[c:Saya] [a:tidak sengaja menjatuhkan] [o:kue]."
    ],
    [
      "[o:鍵を][a:なくしちゃった]。",
      "[c:Aku] [a:kehilangan] [o:kunci]. (percakapan akrab; なくしてしまった → なくしちゃった)"
    ],
    [
      "[o:ケーキを][n:全部][a:食べちゃった]。",
      "[c:Aku] [a:terlanjur menghabiskan] [n:seluruh] [o:kue]. (percakapan akrab; 食べてしまった → 食べちゃった)"
    ],
    [
      "[o:ジュースを][n:全部][a:飲んじゃった]。",
      "[c:Aku] [a:terlanjur menghabiskan] [n:semua] [o:jus]. (percakapan akrab; 飲んでしまった → 飲んじゃった)"
    ]
  ],
  "29:4": [
    [
      "[t:わたしが][o:ドアを][a:開けました]。[s:ドアが][a:開きました]。",
      "[t:Saya] [a:membuka] [o:pintu]. [s:Pintunya] [a:terbuka]. (開ける／開く)"
    ],
    [
      "[s:母が][o:電気を][a:消しました]。[s:電気が][a:消えました]。",
      "[s:Ibu] [a:mematikan] [o:lampu]. [s:Lampunya] [a:padam]. (消す／消える)"
    ],
    [
      "[s:子供が][o:コップを][a:壊しました]。[s:コップが][a:壊れました]。",
      "[s:Anak itu] [a:merusak] [o:gelas]. [s:Gelasnya] [a:rusak]. (壊す／壊れる)"
    ],
    [
      "[y:風で][s:ドアが][a:開きました]。",
      "[s:Pintu] [a:terbuka] [y:karena angin]. (tidak menyebut pelaku)"
    ],
    [
      "[s:誰かが][o:窓を][a:閉めました]。[s:窓が][a:閉まりました]。",
      "[s:Seseorang] [a:menutup] [o:jendela]. [s:Jendelanya] [a:tertutup]. (閉める／閉まる)"
    ],
    [
      "[s:母が][o:ドアを][a:閉めました]。[s:ドアが][a:閉まりました]。",
      "[s:Ibu] [a:menutup] [o:pintu]. [s:Pintunya] [a:tertutup]. (閉める／閉まる)"
    ],
    [
      "[s:だれかが][o:電気を][a:つけました]。[s:電気が][a:つきました]。",
      "[s:Seseorang] [a:menyalakan] [o:lampu]. [s:Lampunya] [a:menyala]. (つける／つく)"
    ]
  ],
  "30:0": [
    [
      "[l:交番に][s:町の地図が][p:貼ってあります]。",
      "[s:Peta kota] [p:sudah ditempel] [l:di pos polisi]."
    ],
    [
      "[l:テーブルの上に][s:花が][p:置いてあります]。",
      "[s:Bunga] [p:sudah diletakkan] [l:di atas meja]."
    ],
    [
      "[l:壁に][s:予定が][p:書いてあります]。",
      "[s:Jadwal] [p:sudah tertulis] [l:di dinding]."
    ],
    [
      "[l:会議室に][s:椅子が][p:並べてあります]。",
      "[s:Kursi-kursi] [p:sudah disusun] [l:di ruang rapat]."
    ],
    [
      "[l:玄関に][s:傘が][p:用意してあります]。",
      "[s:Payung] [p:sudah disiapkan] [l:di pintu masuk]."
    ],
    [
      "[l:黒板に][s:今日の予定が][p:書いてあります]。",
      "[s:Jadwal hari ini] [p:sudah tertulis] [l:di papan tulis]."
    ],
    [
      "[l:机の上に][s:会議の資料が][p:置いてあります]。",
      "[s:Dokumen rapat] [p:sudah diletakkan] [l:di atas meja]."
    ]
  ],
  "30:1": [
    [
      "[t:地図は][l:壁に][p:貼ってあります]。",
      "[t:Petanya] [p:sudah ditempel] [l:di dinding]."
    ],
    [
      "[t:資料は][l:テーブルの上に][p:置いてあります]。",
      "[t:Dokumennya] [p:sudah diletakkan] [l:di atas meja]."
    ],
    [
      "[t:会議室の椅子は][r:もう][p:並べてあります]。",
      "[t:Kursi-kursi ruang rapat] [r:sudah] [p:disusun]."
    ],
    [
      "[t:名前は][l:ここに][p:書いてあります]。",
      "[t:Namanya] [p:sudah tertulis] [l:di sini]."
    ],
    [
      "[t:部屋の電気は][p:消してあります]。",
      "[t:Lampu kamar] [p:sudah dimatikan]."
    ],
    [
      "[t:会議の資料は][r:もう][p:印刷してあります]。",
      "[t:Dokumen rapat] [r:sudah] [p:dicetak]."
    ],
    [
      "[l:入口に][s:案内が][p:貼ってあります]。",
      "[s:Petunjuk] [p:sudah ditempel] [l:di pintu masuk]."
    ]
  ],
  "30:2": [
    [
      "[w:旅行の前に][o:ホテルを][a:予約しておきます]。",
      "[c:Saya] [a:akan memesan] [o:hotel] terlebih dahulu [w:sebelum perjalanan]."
    ],
    [
      "[o:会議の資料を][a:コピーしておきます]。",
      "[c:Saya] [a:akan memfotokopi] [o:dokumen rapat] sebagai persiapan."
    ],
    [
      "[w:出張の前に][o:切符を][a:買っておきました]。",
      "[c:Saya] [a:sudah membeli] [o:tiket] [w:sebelum perjalanan dinas]."
    ],
    [
      "[x:明日食べる][o:食べ物を][a:用意しておきます]。",
      "[c:Saya] [a:menyiapkan] [o:makanan] [x:yang akan dimakan besok] terlebih dahulu."
    ],
    [
      "[y:この書類はまだ使わないから]、[a:コピーしないでおきます]。",
      "[y:Karena dokumen ini belum akan digunakan], [c:saya] [a:memilih untuk tidak memfotokopinya] dulu."
    ],
    [
      "[x:明日使う][o:資料を][a:コピーしときます]。",
      "[c:Saya] [a:akan menyalin] [o:dokumen] [x:yang akan dipakai besok] terlebih dahulu. (percakapan; コピーしておきます → コピーしときます)"
    ],
    [
      "[w:出かける前に][o:薬を][a:飲んどきます]。",
      "[w:Sebelum pergi], [c:saya] [a:akan minum] [o:obat] terlebih dahulu. (percakapan; 飲んでおきます → 飲んどきます)"
    ],
    [
      "[m:そのままに][a:しといてください]。",
      "[a:Tolong biarkan] [m:seperti itu]. (percakapan; そのままにしておいてください → そのままにしといてください)"
    ]
  ],
  "30:3": [
    [
      "[o:窓を][a:開けておいてください]。",
      "[a:Tolong biarkan] [o:jendelanya] [a:tetap terbuka]."
    ],
    [
      "[o:その荷物は][l:そこに][a:置いておいてください]。",
      "[a:Tolong biarkan] [o:barang itu] [a:tetap diletakkan] [l:di sana]."
    ],
    [
      "[y:会議の後で使いますから]、[l:机の上に][a:出しておきます]。",
      "[y:Karena akan digunakan setelah rapat], [c:saya] [a:biarkan benda itu tetap dikeluarkan] [l:di atas meja]."
    ],
    [
      "[y:まだ使いますから]、[o:ドアを][a:閉めないでおいてください]。",
      "[y:Karena masih akan digunakan], [a:tolong jangan tutup] [o:pintunya]."
    ],
    [
      "[o:電気は][a:つけておいても][p:いいですか]。",
      "[p:Bolehkah] [o:lampunya] [a:dibiarkan menyala]?"
    ],
    [
      "[o:窓は][a:開けておいてください]。",
      "[a:Tolong biarkan] [o:jendelanya] [a:tetap terbuka]."
    ],
    [
      "[y:この箱は後で使いますから]、[m:そのままに][a:しておいてください]。",
      "[y:Kotak ini akan dipakai nanti], jadi [a:tolong biarkan] [m:seperti itu]."
    ]
  ],
  "30:4": [
    [
      "[r:まだ][s:時間が][a:あります]。",
      "[r:Masih] [a:ada] [s:waktu]."
    ],
    [
      "[s:雨は][r:まだ][a:降っています]。",
      "[s:Hujan] [r:masih] [a:turun]."
    ],
    [
      "[t:宿題は][r:まだ][a:終わっていません]。",
      "[t:PR-nya] [r:belum] [a:selesai]."
    ],
    [
      "[t:田中さんは][r:まだ][a:来ていません]。",
      "[t:Tanaka] [r:belum] [a:datang]."
    ],
    [
      "[t:電車は][r:まだ][a:来ていません]。",
      "[t:Kereta] [r:belum] [a:datang]."
    ],
    [
      "[w:今日は][r:まだ][o:昼ご飯を][a:食べていません]。",
      "[w:Hari ini] [c:saya] [r:belum] [a:makan] [o:siang]."
    ],
    [
      "[t:仕事は][r:まだ][a:終わっていません]。",
      "[t:Pekerjaan] [r:masih belum] [a:selesai]."
    ]
  ],
  "1:3": [
    [
      "[t:ミラーさんは][r:IMCの][p:社員です]。",
      "[t:Miller] adalah [p:karyawan] [r:IMC]."
    ],
    [
      "[t:ワットさんは][r:大学の][p:先生です]。",
      "[t:Wat] adalah [p:dosen] [r:di universitas]."
    ],
    [
      "[t:私は][r:東京大学の][p:学生です]。",
      "[t:Saya] [p:mahasiswa] [r:Universitas Tokyo]."
    ],
    [
      "[t:木村さんは][r:銀行の][p:社員です]。",
      "[t:Kimura] adalah [p:karyawan] [r:bank]."
    ]
  ],
  "2:0": [
    [
      "[t:これは][p:本][e:です]。",
      "[t:Ini] [p:buku]."
    ],
    [
      "[t:それは][r:田中さんの][p:傘][e:です]。",
      "[t:Itu] [p:payung] [r:milik Tanaka]."
    ],
    [
      "[t:あれは][p:学校][e:です]。",
      "[t:Itu di sana] [e:adalah] [p:sekolah]."
    ],
    [
      "[t:これは][p:鞄][e:です]。",
      "[t:Ini] [p:tas]."
    ]
  ],
  "2:2": [
    [
      "[t:これは][r:日本語の][p:本です]。",
      "[t:Ini] [p:buku] [r:bahasa Jepang]."
    ],
    [
      "[t:あれは][r:自動車の][p:雑誌です]。",
      "[t:Itu] [p:majalah] [r:tentang mobil]."
    ],
    [
      "[t:これは][r:料理の][p:本です]。",
      "[t:Ini] [p:buku] [r:tentang masakan]."
    ],
    [
      "[t:あれは][r:英語の][p:辞書です]。",
      "[t:Itu] [p:kamus] [r:bahasa Inggris]."
    ]
  ],
  "2:3": [
    [
      "[t:これは][r:私の][p:辞書です]。",
      "[t:Ini] [p:kamus] [r:saya]."
    ],
    [
      "[t:それは][q:誰の][p:傘ですか]。",
      "[t:Itu] [p:payung] [q:milik siapa]?"
    ],
    [
      "[t:これは][r:母の][p:時計です]。",
      "[t:Ini] [p:jam] [r:milik ibu saya]."
    ],
    [
      "[t:あれは][r:山田さんの][p:自転車です]。",
      "[t:Itu] [p:sepeda] [r:milik Yamada]."
    ]
  ],
  "2:4": [
    [
      "[x:この][t:本は][p:私のです]。",
      "[t:Buku] [x:ini] [p:milik saya]."
    ],
    [
      "[x:その][t:時計は][p:田中さんのです]。",
      "[t:Jam] [x:itu] [p:milik Tanaka]."
    ],
    [
      "[x:その][t:傘は][p:ミラーさんのです]。",
      "[t:Payung] [x:itu] [p:milik Miller]."
    ],
    [
      "[x:この][t:辞書は][p:田中さんのです]。",
      "[t:Kamus] [x:ini] [p:milik Tanaka]."
    ]
  ],
  "2:5": [
    [
      "[x:この][t:本は][p:私のです]。",
      "[t:Buku] [x:ini] [p:milik saya]."
    ],
    [
      "[x:その][t:鞄は][q:誰のですか]。",
      "[t:Tas] [x:itu] [q:milik siapa]?"
    ],
    [
      "[x:あの][t:時計は][p:田中さんのです]。",
      "[t:Jam] [x:yang di sana itu] [p:milik Tanaka]."
    ],
    [
      "[x:あの][t:本は][p:先生のです]。",
      "[t:Buku] [x:yang di sana itu] [p:milik guru]."
    ]
  ],
  "3:0": [
    [
      "[l:ここは][p:教室][e:です]。",
      "[l:Di sini] [p:ruang kelas]."
    ],
    [
      "[l:そこは][p:食堂][e:です]。",
      "[l:Di situ] [p:kantin]."
    ],
    [
      "[l:あそこは][p:図書館][e:です]。",
      "[l:Di sana] [p:perpustakaan]."
    ],
    [
      "[l:ここは][r:日本語の][p:教室][e:です]。",
      "[l:Di sini] [p:ruang kelas] [r:bahasa Jepang]."
    ]
  ],
  "3:4": [
    [
      "[t:これは][q:どこの][p:時計ですか]。",
      "[p:Jam] [t:ini] [q:berasal dari negara mana]?"
    ],
    [
      "[r:日本の][p:時計][e:です]。",
      "[p:Jam] [r:Jepang]."
    ],
    [
      "[x:この][t:車は][q:どこの車ですか]。",
      "[t:Mobil] [x:ini] [q:buatan negara mana]?"
    ],
    [
      "[x:あの][t:カメラは][q:どこのカメラですか]。",
      "[t:Kamera] [x:itu] [q:buatan negara mana]?"
    ]
  ],
  "3:5": [
    [
      "[t:これは][r:日本の][p:車です]。",
      "[t:Ini] [p:mobil] [r:Jepang]."
    ],
    [
      "[t:あれは][r:韓国の][p:カメラです]。",
      "[t:Itu] [p:kamera] [r:Korea]."
    ],
    [
      "[t:これは][r:イタリアの][p:靴です]。",
      "[t:Ini] [p:sepatu] [r:dari Italia]."
    ],
    [
      "[t:これは][r:中国の][p:時計です]。",
      "[t:Ini] [p:jam] [r:buatan Tiongkok]."
    ]
  ],
  "3:6": [
    [
      "[x:この][t:辞書は][q:いくらですか]。",
      "[q:Berapa harga] [t:kamus] [x:ini]?"
    ],
    [
      "[n:三千円][e:です]。",
      "[c:Harganya] [n:3.000 yen]."
    ],
    [
      "[x:その][t:時計は][n:二万円][e:です]。",
      "[t:Jam] [x:itu] [c:harganya] [n:20.000 yen]."
    ],
    [
      "[x:この][t:傘は][n:五千円][e:です]。",
      "[t:Payung] [x:ini] [c:harganya] [n:5.000 yen]."
    ]
  ],
  "5:0": [
    [
      "[w:毎日][d:学校へ][a:行きます]。",
      "[w:Setiap hari] [c:saya] [a:pergi] [d:ke sekolah]."
    ],
    [
      "[w:去年][d:日本へ][a:来ました]。",
      "[w:Tahun lalu] [c:saya] [a:datang] [d:ke Jepang]."
    ],
    [
      "[w:七時に][d:家へ][a:帰ります]。",
      "[c:Saya] [a:pulang] [d:ke rumah] [w:pukul tujuh]."
    ],
    [
      "[w:毎週土曜日に][r:友達の][d:家へ][a:行きます]。",
      "[w:Setiap hari Sabtu] [c:saya] [a:pergi] [d:ke rumah] [r:teman]."
    ]
  ],
  "5:3": [
    [
      "[w:日曜日に][r:友達と][d:大阪へ][a:行きます]。",
      "[w:Hari Minggu] [c:saya] [a:pergi] [d:ke Osaka] [r:bersama teman]."
    ],
    [
      "[w:七月十五日に][d:日本へ][a:来ます]。",
      "[c:Saya] [a:datang] [d:ke Jepang] [w:pada tanggal 15 Juli]."
    ],
    [
      "[w:三月十日に][d:京都へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke Kyoto] [w:pada tanggal 10 Maret]."
    ],
    [
      "[x:来週の][w:月曜日に][d:東京へ][a:行きます]。",
      "[c:Saya] [a:pergi] [d:ke Tokyo] pada [w:hari Senin] [x:depan]."
    ]
  ],
  "5:4": [
    [
      "[t:誕生日は][w:五月五日][e:です]。",
      "[t:Ulang tahun] [c:saya] [w:tanggal 5 Mei]."
    ],
    [
      "[r:田中さんの][t:誕生日は][q:何月何日ですか]。",
      "[q:Kapan] [t:ulang tahun] [r:Tanaka]?"
    ],
    [
      "[w:三月二十日][e:です]。",
      "[w:Tanggal 20 Maret]."
    ],
    [
      "[r:母の][t:誕生日は][w:十二月十日][e:です]。",
      "[t:Ulang tahun] [r:ibu saya] [w:tanggal 10 Desember]."
    ]
  ],
  "6:0": [
    [
      "[o:朝ごはんを][a:食べます]。",
      "[c:Saya] [a:menyantap] [o:sarapan]."
    ],
    [
      "[w:日曜日]、[q:何を] [a:しますか]。",
      "[w:Hari Minggu], [c:kamu] [a:melakukan] [q:apa]?"
    ],
    [
      "[o:映画を][a:見ます]。",
      "[c:Saya] [a:menonton] [o:film]."
    ],
    [
      "[r:休みの][w:日に][o:本を][a:読みます]。",
      "Pada [w:hari] [r:libur] [c:saya] [a:membaca] [o:buku]."
    ]
  ],
  "6:6": [
    [
      "[w:今朝は][q:何も][a:食べませんでした]。",
      "[w:Pagi ini] [c:saya] [a:tidak makan] [q:apa pun]."
    ],
    [
      "[w:日曜日は][q:何も][a:しませんでした]。",
      "[w:Pada hari Minggu] [c:saya] [a:tidak melakukan] [q:apa pun]."
    ],
    [
      "[w:昨日は][q:どこへも][a:行きませんでした]。",
      "[w:Kemarin] [c:saya] [a:tidak pergi] [q:ke mana pun]."
    ],
    [
      "[x:その][l:部屋には][s:だれも][a:いません]。",
      "[l:Di kamar] [x:itu] [a:tidak ada] [s:seorang pun]."
    ],
    [
      "[l:冷蔵庫には][q:何も][a:ありません]。",
      "[l:Di dalam kulkas] [a:tidak ada] [q:apa-apa]."
    ]
  ],
  "8:0": [
    [
      "[t:富士山は][p:高い][e:です]。",
      "[t:Gunung Fuji] [p:tinggi]."
    ],
    [
      "[t:奈良は][p:静か][e:です]。",
      "[t:Nara] [p:tenang]."
    ],
    [
      "[x:この][t:町は][p:静か][e:です]。",
      "[t:Kota] [x:ini] [p:tenang]."
    ],
    [
      "[x:この][t:店は][p:きれい][e:です]。",
      "[t:Toko] [x:ini] [p:bersih]."
    ]
  ],
  "8:1": [
    [
      "[x:この][t:本は][p:高くない][e:です]。",
      "[t:Buku] [x:ini] [p:tidak mahal]."
    ],
    [
      "[x:この][t:町は][p:静かじゃありません]。",
      "[t:Kota] [x:ini] [p:tidak tenang]."
    ],
    [
      "[x:この][t:辞書は][p:よくない][e:です]。",
      "[t:Kamus] [x:ini] [p:tidak bagus]."
    ],
    [
      "[x:この][t:町は][p:にぎやかじゃありません]。",
      "[t:Kota] [x:ini] [p:tidak ramai]."
    ]
  ],
  "8:3": [
    [
      "[t:日本は][x:とても][p:便利][e:です]。",
      "[t:Jepang] [x:sangat] [p:praktis/nyaman]."
    ],
    [
      "[x:この][t:部屋は][p:あまり広くない][e:です]。",
      "[t:Kamar] [x:ini] [p:tidak terlalu luas]."
    ],
    [
      "[t:大阪は][x:とても][p:にぎやか][e:です]。",
      "[t:Osaka] [x:sangat] [p:ramai]."
    ],
    [
      "[x:この][t:映画は][p:あまりおもしろくない][e:です]。",
      "[t:Film] [x:ini] [p:tidak terlalu menarik]."
    ]
  ],
  "8:4": [
    [
      "A:[r:日本の][t:生活は][q:どうですか]。B:[x:とても][p:楽しい][e:です]。",
      "A: [q:Bagaimana] [t:kehidupan] [r:di Jepang]? [c:B:] [x:Sangat] [p:menyenangkan]."
    ],
    [
      "A:[x:この][t:町は][q:どうですか]。B:[p:静かで]、[p:便利][e:です]。",
      "A: [q:Bagaimana] [t:kota] [x:ini]? [c:B:] [p:Tenang dan] [p:nyaman]."
    ],
    [
      "A:[x:新しい][t:仕事は][q:どうですか]。B:[p:忙しい][e:です][r:が、][p:おもしろい][e:です]。",
      "A: [q:Bagaimana] [t:pekerjaan] [x:baru] [c:Anda]? [c:B:] [p:Sibuk], [r:tetapi] [p:menarik]."
    ],
    [
      "[x:この][t:学校は][q:どうですか]。[p:静かで]、[p:きれい][e:です]。",
      "[q:Bagaimana] [t:sekolah] [x:ini]? [p:Tenang dan] [p:bersih]."
    ]
  ],
  "8:5": [
    [
      "A:[t:奈良は][q:どんな町ですか]。B:[x:古い][p:町][e:です]。",
      "A: [t:Nara] [q:adalah kota seperti apa]? [c:B:] [c:Nara] [c:adalah] [p:kota] [x:tua]."
    ],
    [
      "A:[t:ミラーさんは][q:どんな人ですか]。B:[x:親切な][p:人][e:です]。",
      "A: [t:Miller] [q:orang yang seperti apa]? [c:B:] [c:Dia] [p:orang] [x:yang baik hati]."
    ],
    [
      "A:[t:これは][q:どんな映画ですか]。B:[x:とても][p:おもしろい][t:映画][e:です]。",
      "A: [t:Ini] [q:film seperti apa]? [c:B:] [c:Ini] [t:film] [x:yang sangat] [p:menarik]."
    ],
    [
      "[x:この][t:町は][q:どんな町ですか]。[x:にぎやかな][p:町][e:です]。",
      "[t:Kota] [x:ini] [q:seperti apa]? [p:Kota] [x:yang ramai]."
    ]
  ],
  "8:6": [
    [
      "[r:日本の][t:食べ物は][p:おいしい][e:です][r:が、][p:高い][e:です]。",
      "[t:Makanan] [r:Jepang] [p:enak], [r:tetapi] [p:mahal]."
    ],
    [
      "[x:この][t:部屋は][p:小さい][e:です][r:が、][p:きれい][e:です]。",
      "[t:Kamar] [x:ini] [p:kecil], [r:tetapi] [p:bersih]."
    ],
    [
      "[t:日本語は][p:難しい][e:です][r:が、][p:おもしろい][e:です]。",
      "[t:Bahasa Jepang] [p:sulit], [r:tetapi] [p:menarik]."
    ],
    [
      "[x:この][t:レストランは][p:安い][e:です][r:が、][p:おいしい][e:です]。",
      "[t:Restoran] [x:ini] [p:murah], [r:tetapi] [c:makanannya] [p:enak]."
    ]
  ],
  "8:7": [
    [
      "[t:ミラーさんは][p:ハンサム][e:です]。[r:そして、][p:親切][e:です]。",
      "[t:Miller] [p:tampan]. [r:Selain itu,] [c:dia] [p:baik hati]."
    ],
    [
      "[t:奈良は][x:古い][p:町][e:です]。[r:そして、][x:静かな][p:町][e:です]。",
      "[t:Nara] [e:adalah] [p:kota] [x:tua]. [r:Selain itu,] [p:kota ini] [x:tenang]."
    ],
    [
      "[x:この][t:料理は][p:安い][e:です]。[r:そして、][p:おいしい][e:です]。",
      "[t:Masakan] [x:ini] [p:murah]. [r:Selain itu,] [c:rasanya] [p:enak]."
    ],
    [
      "[w:今日は][p:暑い][e:です]。[r:そして、][t:天気が][p:いい][e:です]。",
      "[w:Hari ini] [p:panas]. [r:Selain itu,] [t:cuacanya] [p:bagus]."
    ]
  ],
  "8:8": [
    [
      "A:[r:ミラーさんの][t:傘は][q:どれですか]。B:[x:あの青い][p:傘][e:です]。",
      "A: [t:Payung] [r:Miller] [q:yang mana]? [c:B:] [p:Payung] [x:biru yang di sana]."
    ],
    [
      "A:[r:あなたの][t:辞書は][q:どれですか]。B:[p:これ][e:です]。",
      "A: [t:Kamus] [r:Anda] [q:yang mana]? [c:B:] [p:Yang ini]."
    ],
    [
      "A:[q:どの鞄が][r:田中さんの][e:です][q:か]。B:[x:黒い][p:鞄][e:です]。",
      "A: [q:Tas yang mana] [r:milik Tanaka] [q:?] [c:B:] [p:Tas] [x:yang hitam]."
    ],
    [
      "[r:田中さんの][t:車は][q:どれですか]。[x:あの白い][p:車][e:です]。",
      "[t:Mobil] [r:Tanaka] [q:yang mana]? [p:Mobil] [x:putih yang di sana]."
    ]
  ],
  "9:2": [
    [
      "[t:私は][s:日本語が][x:少し][a:分かります]。",
      "[t:Saya] [x:sedikit] [a:mengerti] [s:bahasa Jepang]."
    ],
    [
      "[x:この][s:漢字が][a:よく分かりません]。",
      "[c:Saya] [a:tidak begitu mengerti] [s:kanji] [x:ini]."
    ],
    [
      "[t:弟は][s:漢字が][x:よく][a:分かります]。",
      "[t:Adik laki-laki] [c:saya] [a:memahami] [s:kanji] [x:dengan baik]."
    ],
    [
      "[s:漢字が][x:少し][a:分かります]。",
      "[c:Saya] [x:sedikit] [a:mengerti] [s:kanji]."
    ]
  ],
  "10:0": [
    [
      "[r:机の][l:上に][s:本が][a:あります]。",
      "[l:Di atas] [r:meja] [a:ada] [s:buku]."
    ],
    [
      "[l:部屋に][s:テレビが][a:あります]。",
      "[l:Di kamar] [a:ada] [s:televisi]."
    ],
    [
      "[l:冷蔵庫に][q:何が][a:ありますか]。",
      "[q:Apa] [a:yang ada] [l:di kulkas]?"
    ],
    [
      "[l:庭に][s:木が][a:あります]。",
      "[l:Di taman] [a:ada] [s:pohon]."
    ]
  ],
  "10:2": [
    [
      "[r:駅の][l:前に][s:銀行が][a:あります]。",
      "[l:Di depan] [r:stasiun] [a:ada] [s:bank]."
    ],
    [
      "[r:机の][l:下に][s:猫が][a:います]。",
      "[l:Di bawah] [r:meja] [a:ada] [s:kucing]."
    ],
    [
      "[t:郵便局は][r:銀行と][r:病院の][l:間に][a:あります]。",
      "[t:Kantor pos] [a:ada] [l:di antara] [r:bank] [r:dan rumah sakit]."
    ],
    [
      "[r:銀行の][l:隣に][s:郵便局が][a:あります]。",
      "[l:Di sebelah] [r:bank] [a:ada] [s:kantor pos]."
    ]
  ],
  "10:3": [
    [
      "[t:本は][r:机の][l:上に][a:あります]。",
      "[t:Buku] [a:berada] [l:di atas] [r:meja]."
    ],
    [
      "[t:銀行は][r:駅の][l:前に][a:あります]。",
      "[t:Bank] [a:berada] [l:di depan] [r:stasiun]."
    ],
    [
      "[t:トイレは][q:どこに][a:ありますか]。",
      "[t:Toilet] [a:berada] [q:di mana]?"
    ],
    [
      "[t:かぎは][r:机の][l:上に][a:あります]。",
      "[t:Kunci] [a:berada] [l:di atas] [r:meja]."
    ]
  ],
  "4:0": [
    [
      "[w:今]、[q:何時ですか]。",
      "[w:Sekarang] [q:jam berapa]?"
    ],
    [
      "[w:三時][e:です]。",
      "[w:Pukul tiga]."
    ],
    [
      "[x:午前][w:九時][e:です]。",
      "[w:Pukul sembilan] [x:pagi]."
    ],
    [
      "[x:午後][w:二時十五分][e:です]。",
      "[w:Pukul 2.15] [x:siang]."
    ],
    [
      "[t:会議は] [q:何時ですか]。",
      "[t:Rapatnya] [q:pukul berapa]?"
    ],
    [
      "[t:会議は] [x:午後][w:三時半][e:です]。",
      "[t:Rapat] [w:pukul 3.30] [x:sore]."
    ],
    [
      "[t:朝ごはんは] [w:七時][e:です]。",
      "[t:Sarapan] [w:pukul tujuh]."
    ],
    [
      "[t:ばんごはんは] [x:午後][w:七時][e:です]。",
      "[t:Makan malam] [w:pukul tujuh] ([x:malam])."
    ],
    [
      "[t:授業は] [x:午前][w:八時半][e:です]。",
      "[t:Pelajaran] [w:pukul 8.30] [x:pagi]."
    ]
  ],
  "4:1": [
    [
      "[t:今日は] [p:月曜日][e:です]。",
      "[t:Hari ini] [p:hari Senin]."
    ],
    [
      "[t:あしたは] [q:何曜日ですか]。",
      "[t:Besok] [q:hari apa]?"
    ],
    [
      "[t:会議は][p:水曜日][e:です]。",
      "[t:Rapatnya] [p:hari Rabu]."
    ],
    [
      "[t:明日は] [p:火曜日][e:です]。",
      "[t:Besok] [p:hari Selasa]."
    ]
  ],
  "4:2": [
    [
      "[t:銀行は] [w:九時から] [w:三時まで][e:です]。",
      "[t:Bank] [c:buka] [w:dari pukul sembilan] [w:sampai pukul tiga]."
    ],
    [
      "[t:図書館は] [w:五時まで][e:です]。",
      "[t:Perpustakaan] [c:buka] [w:sampai pukul lima]."
    ],
    [
      "[t:店は][w:十時から][w:八時まで][e:です]。",
      "[t:Toko] [c:buka] [w:dari pukul sepuluh] [w:sampai pukul delapan]."
    ],
    [
      "[t:スーパーは] [x:朝][w:九時から] [x:夜][w:九時まで][e:です]。",
      "[t:Supermarket] [c:buka] [w:dari pukul sembilan] [x:pagi] [w:sampai pukul sembilan] [x:malam]."
    ]
  ],
  "4:3": [
    [
      "[w:毎朝] [w:六時に] [a:起きます]。",
      "[w:Setiap pagi] [c:saya] [a:bangun] [w:pukul enam]."
    ],
    [
      "[w:十一時に] [a:寝ます]。",
      "[c:Saya] [a:tidur] [w:pukul sebelas]."
    ],
    [
      "[w:毎晩][w:十時に][a:寝ます]。",
      "[w:Setiap malam] [c:saya] [a:tidur] [w:pukul sepuluh]."
    ],
    [
      "[w:毎朝] [w:七時に] [o:朝ごはんを] [a:食べます]。",
      "[w:Setiap pagi] [c:saya] [a:makan] [o:sarapan] [w:pukul tujuh]."
    ]
  ],
  "4:4": [
    [
      "[t:私は] [w:九時から] [w:五時まで] [a:働きます]。",
      "[t:Saya] [a:bekerja] [w:dari pukul sembilan] [w:sampai pukul lima]."
    ],
    [
      "[w:毎日] [w:一時から] [w:二時まで] [a:勉強します]。",
      "[w:Setiap hari] [c:saya] [a:belajar] [w:dari pukul satu] [w:sampai pukul dua]."
    ],
    [
      "[t:私たちは][x:午前][w:九時から][x:午後][w:六時まで][a:働きます]。",
      "[t:Kami] [a:bekerja] [w:dari pukul sembilan] [x:pagi] [w:sampai pukul enam] [x:sore]."
    ],
    [
      "[l:学校で] [w:毎日] [w:八時から] [w:三時まで] [a:勉強します]。",
      "[c:Saya] [a:belajar] [l:di sekolah] [w:setiap hari] [w:dari pukul delapan] [w:sampai tiga]."
    ]
  ],
  "4:5": [
    [
      "[w:毎日] [a:勉強します]。",
      "[c:Saya] [a:belajar] [w:setiap hari]. (Vます: kebiasaan positif)"
    ],
    [
      "[t:明日は] [a:働きません]。",
      "[t:Besok] [c:saya] [a:tidak bekerja]. (Vません: negatif kini/masa depan)"
    ],
    [
      "[w:昨日] [a:働きました]。",
      "[w:Kemarin] [c:saya] [a:bekerja]. (Vました: positif lampau)"
    ],
    [
      "[t:昨日は] [a:勉強しませんでした]。",
      "[t:Kemarin] [c:saya] [a:tidak belajar]. (Vませんでした: negatif lampau)"
    ]
  ]
};

/** Menempelkan anotasi ke teks asli (termasuk <ruby>). undefined bila teksnya tidak cocok. */
function apply(source: string, tagged: string): GrammarColorSegment[] | undefined {
  let plain = "";
  const roles: (GrammarRole | undefined)[] = [];
  const blocks: number[] = []; // nomor blok anotasi per huruf
  for (const m of tagged.matchAll(/\[(\w):([^\]]+)\]|([^\[]+)/g)) {
    for (const char of (m[2] ?? m[3]).replace(/\s/g, "")) {
      plain += char;
      roles.push(m[1] ? ROLES[m[1]] : undefined);
      blocks.push(m.index);
    }
  }

  const out: GrammarColorSegment[] = [];
  let at = 0;
  let block: number | undefined;
  for (const [unit] of source.matchAll(/<ruby>[\s\S]*?<\/ruby>|<[^>]+>|[\s\S]/g)) {
    const visible = unit.startsWith("<ruby>")
      ? unit.replace(/<rt>[\s\S]*?<\/rt>|<[^>]+>/g, "")
      : unit.startsWith("<") && unit.length > 1 ? "" : unit.trim();
    // Spasi/tag di tengah satu blok ikut blok itu, supaya frasanya tidak terpecah per kata.
    const inside = !visible && at > 0 && blocks[at - 1] === blocks[at];
    const role = visible || inside ? roles[at] : undefined;
    const id = visible || inside ? blocks[at] : undefined;
    if (!plain.startsWith(visible, at)) return undefined;
    at += visible.length;
    const last = out[out.length - 1];
    if (last && last.role === role && (block === id || !role)) last.text += unit;
    else out.push(role ? { text: unit, role, split: true } : { text: unit });
    block = id;
  }
  return at === plain.length ? out : undefined;
}

export function getMinnaExampleColors(key: string, japanese: string, translation: string) {
  for (const [jp, id] of MINNA_EXAMPLE_COLORS[key] ?? []) {
    const coloredJp = apply(japanese, jp);
    const coloredId = coloredJp && apply(translation, id);
    if (coloredJp && coloredId) return { japanese: coloredJp, translation: coloredId };
  }
  return undefined;
}
