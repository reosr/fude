// Skenario latihan terjemahan bab 70 (Kosakata N3 12).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 70,
  level: "N3",
  title: "Kosakata N3 12: Tubuh, Keluarga, dan Kehidupan Sehari-hari",
  patterns: [
    { key: "lesson-0", label: "Tubuh dan kondisi fisik", grammarIndex: 0 },
    { key: "lesson-1", label: "Keluarga dan hubungan sosial", grammarIndex: 1 },
    { key: "lesson-2", label: "Transportasi dan ruang publik", grammarIndex: 2 },
    { key: "lesson-3", label: "Bangunan dan fasilitas sehari-hari", grammarIndex: 3 },
    { key: "lesson-4", label: "Pekerjaan, kunjungan, dan interaksi sosial", grammarIndex: 4 },
    { key: "lesson-5", label: "Sikap, jumlah, dan ketersediaan", grammarIndex: 5 },
    { key: "lesson-6", label: "Bagian tubuh dan perawatan diri", grammarIndex: 6 },
    { key: "lesson-7", label: "Rumah dan kehidupan sehari-hari", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Dia memakai sabun yang cocok untuk kulitnya dan menjaga tubuhnya tetap bersih.", "肌に合う石鹸を使い、身体を清潔に保つ。", "はだにあうせっけんをつかい、しんたいをせいけつにたもつ。", v("肌", "はだ", "kulit"), v("身体", "しんたい", "tubuh")),
  q("lesson-0", "Di rumah sakit tinggi badan dan kondisi lututnya diperiksa.", "病院で身長と膝の状態を調べてもらった。", "びょういんでしんちょうとひざのじょうたいをしらべてもらった。", v("身長", "しんちょう", "tinggi badan"), v("膝", "ひざ", "lutut")),

  q("lesson-1", "Anak itu belajar sopan santun dari ibunya.", "その子は母親から礼儀を学んだ。", "そのこはははおやかられいぎをまなんだ。", v("母親", "ははおや", "ibu"), v("礼儀", "れいぎ", "sopan santun")),
  q("lesson-1", "Setelah pasangan suami istri itu berdiskusi, mereka memberi jawaban kepada orang yang bersangkutan.", "夫婦が相談したあと、本人に返事をした。", "ふうふがそうだんしたあと、ほんにんにへんじをした。", v("夫婦", "ふうふ", "suami istri"), v("本人", "ほんにん", "orang yang bersangkutan")),

  q("lesson-2", "Kereta api berhenti tepat di dekat trotoar.", "列車は歩道のすぐそばで止まった。", "れっしゃはほどうのすぐそばでとまった。", v("列車", "れっしゃ", "kereta api"), v("歩道", "ほどう", "trotoar")),
  q("lesson-2", "Dia menyeberangi trotoar lalu berjalan ke arah yang berlawanan.", "歩道を横切って、反対の方向へ進んだ。", "ほどうをよこぎって、はんたいのほうこうへすすんだ。", v("横切る", "よこぎる", "menyeberangi"), v("方向", "ほうこう", "arah")),

  q("lesson-3", "Di dekat pagar tembok ada bangku panjang.", "塀のそばにベンチが置いてある。", "へいのそばにべんちがおいてある。", v("塀", "へい", "pagar tembok"), v("ベンチ", "ベンチ", "bangku panjang")),
  q("lesson-3", "Kucing berjalan di lantai lalu melompat ke atas pagar tembok.", "猫が床を歩いて、塀の上に飛び乗った。", "ねこがゆかをあるいて、へいのうえにとびのった。", v("床", "ゆか", "lantai"), v("塀", "へい", "pagar tembok")),

  q("lesson-4", "Saat pulang dari mengunjungi pabrik, dia mengantar kepergian temannya di bandara.", "工場を訪問した帰りに、空港で友人の見送りをした。", "こうじょうをほうもんしたかえりに、くうこうでゆうじんのみおくりをした。", v("訪問する", "ほうもんする", "mengunjungi"), v("見送り", "みおくり", "mengantar kepergian")),
  q("lesson-4", "Setelah bekerja bertahun-tahun, dia memutuskan menyerahkan pekerjaannya kepada orang yang lebih muda.", "長年労働してきたが、彼は若い人に仕事を譲ることにした。", "ながねんろうどうしてきたが、かれはわかいひとにしごとをゆずることにした。", v("労働する", "ろうどうする", "bekerja"), v("譲る", "ゆずる", "menyerahkan")),

  q("lesson-5", "Dengan tenang dia menjelaskan perbedaan yang sangat kecil.", "彼は冷静に、わずかな違いを説明した。", "かれはれいせいに、わずかなちがいをせつめいした。", v("冷静", "れいせい", "tenang"), v("僅か", "わずか", "sedikit")),
  q("lesson-5", "Tanah ini kaya akan sumber daya, tetapi penduduknya hanya sedikit.", "この土地は資源が豊富だが、住民は僅かだ。", "このとちはしげんがほうふだが、じゅうみんはわずかだ。", v("豊富", "ほうふ", "melimpah"), v("僅か", "わずか", "sedikit")),

  q("lesson-6", "Setelah lama duduk, leher dan punggungnya terasa sakit.", "長く座っていたら、首と背中が痛くなった。", "ながくすわっていたら、くびとせなかがいたくなった。", v("首", "くび", "leher"), v("背中", "せなか", "punggung")),
  q("lesson-6", "Dokter memeriksa tubuh dan tinggi badannya.", "医者は彼の身体と身長を調べた。", "いしゃはかれのしんたいとしんちょうをしらべた。", v("身体", "しんたい", "tubuh"), v("身長", "しんちょう", "tinggi badan")),

  q("lesson-7", "Di kamar tidur ada rak untuk menyimpan barang kebutuhan sehari-hari.", "寝室に日用品を入れる棚がある。", "しんしつににちようひんをいれるたながある。", v("寝室", "しんしつ", "kamar tidur"), v("日用品", "にちようひん", "barang kebutuhan sehari-hari")),
  q("lesson-7", "Ibu membeli barang kebutuhan sehari-hari lalu menyimpannya di kamar tidur.", "母は日用品を買って、寝室にしまった。", "はははにちようひんをかって、しんしつにしまった。", v("日用品", "にちようひん", "barang kebutuhan sehari-hari"), v("寝室", "しんしつ", "kamar tidur")),
];

export { questions };