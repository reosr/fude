// Skenario latihan terjemahan bab 75 (Kosakata N3 17).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 75,
  level: "N3",
  title: "Kosakata N3 17: Pertanian, Hasil Panen, dan Perikanan",
  patterns: [
    { key: "lesson-0", label: "Kondisi tanah, lahan, dan sarana pertanian", grammarIndex: 0 },
    { key: "lesson-1", label: "Persiapan sawah dan budidaya padi", grammarIndex: 1 },
    { key: "lesson-2", label: "Perawatan tanaman dan distribusi hasil pertanian", grammarIndex: 2 },
    { key: "lesson-3", label: "Hasil panen dan jumlah tangkapan", grammarIndex: 3 },
    { key: "lesson-4", label: "Industri perikanan dan kegiatan nelayan", grammarIndex: 4 },
  ],
};

const questions = [
  q("lesson-0", "Petani memeriksa kondisi tanah lalu menaburkan pupuk.", "農家は土壌を調べてから肥料をまいた。", "のうかはどじょうをしらべてからひりょうをまいた。", v("土壌", "どじょう", "tanah"), v("肥料", "ひりょう", "pupuk")),
  q("lesson-0", "Varietas padi yang baru dilindungi dari hama dengan pestisida.", "新しい品種の稲を農薬で守っている。", "あたらしいひんしゅのいねをのうやくでまもっている。", v("品種", "ひんしゅ", "varietas"), v("農薬", "のうやく", "pestisida")),
  q("lesson-0", "Di lahan pertanian itu ada rumah kaca untuk sayuran.", "あの農地には野菜のための温室がある。", "あののうちにはやさいのためのおんしつがある。", v("農地", "のうち", "lahan pertanian"), v("温室", "おんしつ", "rumah kaca")),

  q("lesson-1", "Sebelum penanaman bibit padi, petani membajak sawah.", "田植えの前に、農家は田んぼを耕す。", "たうえのまえに、のうかはたんぼをたがやす。", v("田植え", "たうえ", "penanaman bibit padi"), v("田んぼ", "たんぼ", "sawah")),
  q("lesson-1", "Budidaya padi dimulai dari penaburan benih.", "稲作は種まきから始まる。", "いなさくはたねまきからはじまる。", v("稲作", "いなさく", "budidaya padi"), v("種まき", "たねまき", "penaburan benih")),
  q("lesson-1", "Di desa itu mereka membudidayakan padi, dan penanaman bibit padi dimulai bulan Mei.", "その村では米を栽培しており、田植えは五月に始まる。", "そのむらではこめをさいばいしており、たうえはごがつにはじまる。", v("栽培する", "さいばいする", "membudidayakan"), v("田植え", "たうえ", "penanaman bibit padi")),

  q("lesson-2", "Petani menanam bibit pohon buah di lereng bukit.", "農家は丘の斜面に果樹の苗木を植え付けた。", "のうかはおかのしゃめんにかじゅのなえぎをうえつけた。", v("果樹", "かじゅ", "pohon buah"), v("植え付ける", "うえつける", "menanam bibit")),
  q("lesson-2", "Koperasi pertanian membantu para petani membesarkan bibit.", "農協は農家が苗を育成するのを手伝っている。", "のうきょうはのうかがなえをいくせいするのをてつだっている。", v("農協", "のうきょう", "koperasi pertanian"), v("育成する", "いくせいする", "membesarkan")),
  q("lesson-2", "Hasil pertanian segar dikirim ke kota setiap pagi.", "新鮮な農産物が毎朝、町へ出荷される。", "しんせんなのうさんぶつがまいあさ、まちへしゅっかされる。", v("農産物", "のうさんぶつ", "hasil pertanian"), v("出荷する", "しゅっかする", "mengirim hasil produksi")),

  q("lesson-3", "Karena buahnya berbuah lebat, tahun ini panen melimpah.", "果物がよく実ったので、今年は豊作だ。", "くだものがよくみのったので、ことしはほうさくだ。", v("実る", "みのる", "berbuah"), v("豊作", "ほうさく", "panen melimpah")),
  q("lesson-3", "Cuaca buruk menyebabkan hasil panen buruk, dan di daerah utara terjadi gagal panen berat.", "悪天候で不作になり、北部では凶作になった。", "あくてんこうでふさくになり、ほくぶではきょうさくになった。", v("不作", "ふさく", "hasil panen buruk"), v("凶作", "きょうさく", "gagal panen berat")),
  q("lesson-3", "Tahun ini jumlah hasil panen meningkat, tetapi jumlah tangkapan ikan menurun.", "今年は収穫量が増えたが、漁獲量はへった。", "ことしはしゅうかくりょうがふえたが、ぎょかくりょうはへった。", v("収穫量", "しゅうかくりょう", "jumlah hasil panen"), v("漁獲量", "ぎょかくりょう", "jumlah tangkapan ikan")),

  q("lesson-4", "Para nelayan mencari nafkah dari perikanan.", "漁師たちは漁業で生計を立てている。", "りょうしたちはぎょぎょうでせいけいをたてている。", v("漁師", "りょうし", "nelayan"), v("漁業", "ぎょぎょう", "perikanan")),
  q("lesson-4", "Berkat membudidayakan ikan, industri perikanan dan hasil laut berkembang.", "魚を養殖するおかげで、水産業が発展した。", "さかなをようしょくするおかげで、すいさんぎょうがはってんした。", v("養殖する", "ようしょくする", "membudidayakan ikan"), v("水産業", "すいさんぎょう", "industri perikanan")),
  q("lesson-4", "Di pelabuhan perikanan, kapal-kapal penangkap ikan berjajar berhenti.", "漁港には漁船が並んで停まっている。", "ぎょこうにはぎょせんがならんでとまっている。", v("漁港", "ぎょこう", "pelabuhan perikanan"), v("漁船", "ぎょせん", "kapal penangkap ikan")),
];

export { questions };