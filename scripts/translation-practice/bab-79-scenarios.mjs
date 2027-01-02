// Skenario latihan terjemahan bab 79 (Kosakata N3 21).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 79,
  level: "N3",
  title: "Kosakata N3 21: Hukum, Pengadilan, dan Politik",
  patterns: [
    { key: "lesson-0", label: "Persidangan dan lembaga pengadilan", grammarIndex: 0 },
    { key: "lesson-1", label: "Kejahatan dan penyelidikan", grammarIndex: 1 },
    { key: "lesson-2", label: "Orang-orang dalam proses hukum", grammarIndex: 2 },
    { key: "lesson-3", label: "Putusan dan hukuman", grammarIndex: 3 },
    { key: "lesson-4", label: "Tindakan dan proses hukum", grammarIndex: 4 },
    { key: "lesson-5", label: "Politik dan pemilihan umum", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Di pengadilan, hakim memimpin persidangan.", "裁判所で裁判官が裁判を進める。", "さいばんしょでさいばんかんがさいばんをすすめる。", v("裁判所", "さいばんしょ", "pengadilan"), v("裁判官", "さいばんかん", "hakim")),
  q("lesson-0", "Karena melanggar peraturan, dia menerima putusan pengadilan.", "規則に違反したため、判決を受けた。", "きそくにいはんしたため、はんけつをうけた。", v("違反", "いはん", "pelanggaran"), v("判決", "はんけつ", "putusan pengadilan")),
  q("lesson-0", "Persidangan di pengadilan itu berlangsung selama tiga hari.", "その裁判所での裁判は三日間続いた。", "そのさいばんしょでのさいばんはみっかかんつづいた。", v("裁判所", "さいばんしょ", "pengadilan"), v("裁判", "さいばん", "persidangan")),

  q("lesson-1", "Polisi memulai penyelidikan atas kejahatan itu.", "警察は犯罪の捜査を始めた。", "けいさつははんざいのそうさをはじめた。", v("犯罪", "はんざい", "kejahatan"), v("捜査", "そうさ", "penyelidikan")),
  q("lesson-1", "Tersangka ditangkap, tetapi pelaku sebenarnya belum diketahui.", "容疑者は逮捕されたが、本当の犯人はまだわかっていない。", "ようぎしゃはたいほされたが、ほんとうのはんにんはまだわかっていない。", v("容疑者", "ようぎしゃ", "tersangka"), v("逮捕する", "たいほする", "menangkap")),

  q("lesson-2", "Penggugat dan terdakwa menyampaikan pendapat di pengadilan.", "原告と被告が裁判所で意見を述べた。", "げんこくとひこくがさいばんしょでいけんをのべた。", v("原告", "げんこく", "penggugat"), v("被告", "ひこく", "terdakwa")),
  q("lesson-2", "Petugas polisi di kantor polisi menerima laporan kecelakaan.", "警察署の警察官が事故の連絡を受けた。", "けいさつしょのけいさつかんがじこのれんらくをうけた。", v("警察署", "けいさつしょ", "kantor polisi"), v("警察官", "けいさつかん", "petugas polisi")),

  q("lesson-3", "Setelah mendengar kesaksian, hakim memutuskan bersalah atau tidak.", "証言を聞いたあと、裁判官は有罪か無罪かを決めた。", "しょうげんをきいたあと、さいばんかんはゆうざいかむざいかをきめた。", v("有罪", "ゆうざい", "bersalah"), v("無罪", "むざい", "tidak bersalah")),
  q("lesson-3", "Dia mengakui kesalahannya lalu menerima hukuman pidana.", "彼は自分の罪を認め、刑罰を受けた。", "かれはじぶんのつみをみとめ、けいばつをうけた。", v("罪", "つみ", "kesalahan"), v("刑罰", "けいばつ", "hukuman pidana")),
  q("lesson-3", "Pengadilan menjatuhkan pidana kurungan sebagai hukuman pidana.", "裁判所は刑罰として拘禁刑を言い渡した。", "さいばんしょはけいばつとしてこうきんけいをいいわたした。", v("拘禁刑", "こうきんけい", "pidana kurungan"), v("刑罰", "けいばつ", "hukuman pidana")),

  q("lesson-4", "Jaksa menuntut terdakwa, sedangkan pengacara membelanya.", "検察は被告を起訴し、弁護士は被告を弁護した。", "けんさつはひこくをきそし、べんごしはひこくをべんごした。", v("起訴する", "きそする", "mengajukan tuntutan pidana"), v("弁護する", "べんごする", "membela secara hukum")),
  q("lesson-4", "Karena kesalahannya terbukti, dia dihukum.", "罪が証明されたので、彼は処罰された。", "つみがしょうめいされたので、かれはしょばつされた。", v("証明", "しょうめい", "pembuktian"), v("処罰する", "しょばつする", "menghukum")),
  q("lesson-4", "Karena bukti tidak cukup, dia dibebaskan tanpa dituntut.", "証拠が足りないため、起訴されずに釈放された。", "しょうこがたりないため、きそされずにしゃくほうされた。", v("起訴する", "きそする", "mengajukan tuntutan pidana"), v("釈放する", "しゃくほうする", "membebaskan dari tahanan")),

  q("lesson-5", "Saat pemilihan umum, para kandidat menyampaikan janji kepada pendukung.", "選挙で候補者は支援者に約束を伝えた。", "せんきょでこうほしゃはしえんしゃにやくそくをつたえた。", v("選挙", "せんきょ", "pemilihan umum"), v("候補者", "こうほしゃ", "kandidat")),
  q("lesson-5", "Politikus itu mengkritik kebijakan partainya sendiri.", "その政治家は自分の政党の政策を批判した。", "そのせいじかはじぶんのせいとうのせいさくをひはんした。", v("政治家", "せいじか", "politikus"), v("批判", "ひはん", "kritik")),
];

export { questions };