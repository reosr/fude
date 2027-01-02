// Skenario latihan terjemahan bab 87 (Kosakata N3 29).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 87,
  level: "N3",
  title: "Kosakata N3 29: Makanan, Bahan Pangan, dan Pengolahan",
  patterns: [
    { key: "lesson-0", label: "Bahan pangan, bumbu, dan asal produk", grammarIndex: 0 },
    { key: "lesson-1", label: "Asal dan jenis produk pangan", grammarIndex: 1 },
    { key: "lesson-2", label: "Bahan tambahan dan label tanggal makanan", grammarIndex: 2 },
    { key: "lesson-3", label: "Zat gizi dan kandungan makanan", grammarIndex: 3 },
    { key: "lesson-4", label: "Persiapan bahan dan pemberian rasa", grammarIndex: 4 },
    { key: "lesson-5", label: "Teknik memasak dan peralatan dapur", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Toko ini hanya memakai bahan pangan yang datang langsung dari daerah asal.", "この店は産地から届いた食材だけを使っている。", "このみせはさんちからとどいたしょくざいだけをつかっている。", v("産地", "さんち", "daerah asal"), v("食材", "しょくざい", "bahan pangan")),
  q("lesson-0", "Rempah dan bumbu penyedap dimasukkan sedikit untuk merapikan aroma dan rasa.", "香辛料と調味料を少し入れて、香りと味を整えた。", "こうしんりょうとちょうみりょうをすこしいれて、かおりとあじをととのえた。", v("香辛料", "こうしんりょう", "rempah"), v("調味料", "ちょうみりょう", "bumbu penyedap")),
  q("lesson-0", "Pelengkap dicincang untuk menonjolkan rasa bahan pangan.", "薬味を細かく切って、食材の味を引き立てた。", "やくみをこまかくきって、しょくざいのあじをひきたてた。", v("薬味", "やくみ", "pelengkap"), v("食材", "しょくざい", "bahan pangan")),

  q("lesson-1", "Toko itu lebih banyak menjual barang impor daripada produk dalam negeri.", "その店は国産より輸入品の方を多く置いている。", "そのみせはこくさんよりゆにゅうひんのほうをおおくおいている。", v("国産", "こくさん", "produk dalam negeri"), v("輸入品", "ゆにゅうひん", "barang impor")),
  q("lesson-1", "Makanan beku dan makanan olahan dipilih karena praktis.", "冷凍食品や加工食品は手軽なのでよく買う。", "れいとうしょくひんやかこうしょくひんはてがるなのでよくかう。", v("冷凍食品", "れいとうしょくひん", "makanan beku"), v("加工食品", "かこうしょくひん", "makanan olahan")),
  q("lesson-1", "Bahan pangan segar dan makanan beku disimpan terpisah agar tidak tertukar.", "生鮮食品と冷凍食品を間違えないよう、分けて保存している。", "せいせんしょくひんとれいとうしょくひんをまちがえないよう、わけてほぞんしている。", v("生鮮食品", "せいせんしょくひん", "bahan pangan segar"), v("冷凍食品", "れいとうしょくひん", "makanan beku")),

  q("lesson-2", "Bahan tambahan pangan dan bahan pengawet dicantumkan pada label makanan.", "食品添加物や保存料は食品表示に書かれている。", "しょくひんてんかぶつやほぞんりょうはしょくひんひょうじにかかれている。", v("食品添加物", "しょくひんてんかぶつ", "bahan tambahan pangan"), v("保存料", "ほぞんりょう", "bahan pengawet")),
  q("lesson-2", "Tanggal baik dikonsumsi adalah patokan kualitas, sedangkan batas konsumsi adalah batas waktu makan.", "賞味期限は品質の目安で、消費期限は食べられる期限だ。", "しょうみきげんはひんしつのめやすで、しょうひきげんはたべられるきげんだ。", v("賞味期限", "しょうみきげん", "tanggal baik dikonsumsi"), v("消費期限", "しょうひきげん", "batas konsumsi")),
  q("lesson-2", "Karena tidak memakai bahan pengawet, batas konsumsinya pendek.", "保存料を使っていないため、消費期限が短い。", "ほぞんりょうをつかっていないため、しょうひきげんがみじかい。", v("保存料", "ほぞんりょう", "bahan pengawet"), v("消費期限", "しょうひきげん", "batas konsumsi")),

  q("lesson-3", "Nasi mengandung banyak karbohidrat, sedangkan telur kaya protein.", "ご飯には炭水化物が多く、卵はたんぱく質が豊富だ。", "ごはんにはたんすいかぶつがおおく、たまごはたんぱくしつがほうふだ。", v("炭水化物", "たんすいかぶつ", "karbohidrat"), v("たんぱく質", "たんぱくしつ", "protein")),
  q("lesson-3", "Selain lemak, serat pangan juga tercantum pada kolom zat gizi.", "栄養素の欄には脂質のほか、食物繊維も書かれている。", "えいようそのらんにはししつのほか、しょくもつせんいもかかれている。", v("脂質", "ししつ", "lemak"), v("食物繊維", "しょくもつせんい", "serat pangan")),

  q("lesson-4", "Setelah persiapan awal, dia membumbui lalu memasak perlahan dengan api kecil.", "下ごしらえのあと味付けして、弱火でじっくり煮込んだ。", "したごしらえのあとあじつけして、よわびでじっくりにこんだ。", v("下ごしらえ", "したごしらえ", "persiapan awal"), v("煮込む", "にこむ", "memasak perlahan")),
  q("lesson-4", "Sayuran ditumis sebentar sebelum diolah sebagai isi sup.", "野菜をさっと炒めてから、汁物の具として調理する。", "やさいをさっといためてから、しるもののぐとしてちょうりする。", v("炒める", "いためる", "menumis"), v("調理する", "ちょうりする", "mengolah")),

  q("lesson-5", "Di dapur restoran, dia mengukus sayuran sambil memakai alat masak.", "厨房で調理器具を使って、野菜を蒸した。", "ちゅうぼうでちょうりきぐをつかって、やさいをむした。", v("厨房", "ちゅうぼう", "dapur restoran"), v("調理器具", "ちょうりきぐ", "alat masak")),
  q("lesson-5", "Hidangan yang sudah digoreng ditata rapi di piring lalu disajikan kepada tamu.", "揚げた料理をきれいに皿へ盛り付けて客に出す。", "あげたりょうりをきれいにさらへもりつけてきゃくにだす。", v("揚げる", "あげる", "menggoreng"), v("盛り付ける", "もりつける", "menata di piring")),
];

export { questions };