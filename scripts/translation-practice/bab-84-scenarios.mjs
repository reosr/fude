// Skenario latihan terjemahan bab 84 (Kosakata N3 26).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 84,
  level: "N3",
  title: "Kosakata N3 26: Industri Manufaktur dan Proses Produksi",
  patterns: [
    { key: "lesson-0", label: "Industri manufaktur dan kegiatan produksi", grammarIndex: 0 },
    { key: "lesson-1", label: "Komponen, pengolahan, dan perakitan", grammarIndex: 1 },
    { key: "lesson-2", label: "Jalur produksi dan produksi massal", grammarIndex: 2 },
    { key: "lesson-3", label: "Uji coba produk dan pengelolaan persediaan", grammarIndex: 3 },
    { key: "lesson-4", label: "Standar produk dan jaminan kualitas", grammarIndex: 4 },
    { key: "lesson-5", label: "Tempat produksi, pekerja, dan biaya", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Industri manufaktur membuat produk dari bahan baku.", "製造業は原材料から製品を作る。", "せいぞうぎょうはげんざいりょうからせいひんをつくる。", v("製造業", "せいぞうぎょう", "industri manufaktur"), v("原材料", "げんざいりょう", "bahan baku")),
  q("lesson-0", "Produktivitas naik, dan jumlah produksi pabrik juga bertambah.", "生産性が上がり、工場の生産量も増えた。", "せいさんせいがあがり、こうじょうのせいさんりょうもふえた。", v("生産性", "せいさんせい", "produktivitas"), v("生産量", "せいさんりょう", "jumlah produksi")),
  q("lesson-0", "Karena produksi dilakukan secara efisien, produktivitas meningkat.", "効率よく生産したことで、生産性が高まった。", "こうりつよくせいさんしたことで、せいさんせいがたかまった。", v("生産", "せいさん", "produksi"), v("生産性", "せいさんせい", "produktivitas")),

  q("lesson-1", "Dengan memakai mesin presisi, mereka mengolah komponen.", "精密な機械を使って部品を加工している。", "せいみつなきかいをつかってぶひんをかこうしている。", v("部品", "ぶひん", "komponen"), v("加工する", "かこうする", "mengolah")),
  q("lesson-1", "Di jalur perakitan, para pekerja merakit produk sesuai urutan prosesnya.", "組立ラインで、作業員が工程どおりに製品を組み立てる。", "くみたてらいんで、さぎょういんがこうていどおりにせいひんをくみたてる。", v("組立ライン", "くみたてライン", "jalur perakitan"), v("工程", "こうてい", "tahapan kerja")),

  q("lesson-2", "Sebelum mengubah jalur produksi, dia meninjau ulang tahapan produksinya.", "生産ラインを変える前に、製造工程を見直した。", "せいさんらいんをかえるまえに、せいぞうこうていをみなおした。", v("生産ライン", "せいさんライン", "jalur produksi"), v("製造工程", "せいぞうこうてい", "tahapan manufaktur")),
  q("lesson-2", "Perusahaan menyiapkan sistem produksi massal lalu mulai memproduksi komponen baru dalam jumlah besar.", "その会社は大量生産の体制を整え、新しい部品を量産し始めた。", "そのかいしゃはたいりょうせいさんのたいせいをととのえ、あたらしいぶひんをりょうさんしはじめた。", v("大量生産", "たいりょうせいさん", "produksi massal"), v("量産する", "りょうさんする", "memproduksi dalam jumlah besar")),
  q("lesson-2", "Berkat perbaikan tahapan manufaktur, mobil itu bisa diproduksi massal.", "製造工程を改良したことで、車を量産できるようになった。", "せいぞうこうていをかいりょうしたことで、くるまをりょうさんできるようになった。", v("製造工程", "せいぞうこうてい", "tahapan manufaktur"), v("量産する", "りょうさんする", "memproduksi dalam jumlah besar")),

  q("lesson-3", "Setelah membuat prototipe produk baru, petugas memeriksa barangnya.", "新製品を試作したあと、担当者が検品した。", "しんせいひんをしさくしたあと、たんとうしゃがけんぴんした。", v("試作する", "しさくする", "membuat prototipe"), v("検品", "けんぴん", "pemeriksaan barang")),
  q("lesson-3", "Produsen memantapkan pengelolaan persediaan lalu mengurangi produk cacat.", "製造元は在庫管理を徹底し、不良品を減らした。", "せいぞうもとはざいこかんりをてっていし、ふりょうひんをへらした。", v("製造元", "せいぞうもと", "produsen"), v("在庫管理", "ざいこかんり", "pengelolaan persediaan")),

  q("lesson-4", "Produk itu sesuai standar dan daya tahannya juga tinggi.", "その製品は規格に合い、耐久性も高い。", "そのせいひんはきかくにあい、たいきゅうせいもたかい。", v("規格", "きかく", "standar"), v("耐久性", "たいきゅうせい", "daya tahan")),
  q("lesson-4", "Melalui standardisasi, jaminan kualitas barang sesuai standar menjadi lebih mudah.", "標準化によって、規格品の品質保証がしやすくなった。", "ひょうじゅんかによって、きかくひんのひんしつほしょうがしやすくなった。", v("標準化", "ひょうじゅんか", "standardisasi"), v("規格品", "きかくひん", "barang sesuai standar")),

  q("lesson-5", "Di area produksi, banyak pekerja operasional berkumpul.", "製造現場には大勢の作業員が集まっていた。", "せいぞうげんばにはおおぜいのさぎょういんがあつまっていた。", v("製造現場", "せいぞうげんば", "area produksi"), v("作業員", "さぎょういん", "pekerja operasional")),
  q("lesson-5", "Karena tenggat penyerahan ketat, biaya pokok produksinya naik.", "納期が厳しいため、原価が上がった。", "のうきがきびしいため、げんかがあがった。", v("納期", "のうき", "tenggat penyerahan"), v("原価", "げんか", "biaya pokok produksi")),
  q("lesson-5", "Di area produksi industri ini, banyak mesin digunakan.", "この産業の製造現場では機械が多く使われている。", "このさんぎょうのせいぞうげんばではきかいがおおくつかわれている。", v("産業", "さんぎょう", "industri"), v("製造現場", "せいぞうげんば", "area produksi")),
];

export { questions };