// Skenario latihan terjemahan bab 63 (Kosakata N3 5).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 63,
  level: "N3",
  title: "Kosakata N3 5: Sifat, Penalaran, dan Masyarakat",
  patterns: [
    { key: "lesson-0", label: "Kata penghubung dan alur penjelasan", grammarIndex: 0 },
    { key: "lesson-1", label: "Lingkungan dan kehidupan", grammarIndex: 1 },
    { key: "lesson-2", label: "Sifat, kepribadian, dan keadaan", grammarIndex: 2 },
    { key: "lesson-3", label: "Pemerintahan, masyarakat, dan aturan", grammarIndex: 3 },
    { key: "lesson-4", label: "Kata penghubung dan susunan pendapat", grammarIndex: 4 },
    { key: "lesson-5", label: "Benda, lingkungan, dan persiapan", grammarIndex: 5 },
    { key: "lesson-6", label: "Kegiatan, perubahan, dan hasil", grammarIndex: 6 },
    { key: "lesson-7", label: "Jumlah, tingkat, dan perbandingan", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Nilainya nol, yaitu tidak ada satu pun jawaban benar. Karena itu dia memutuskan belajar lagi.", "点数はゼロ、すなわち一問も正解がなかった。そこで彼はもう一度勉強することにした。", "てんすうはぜろ、すなわちいちもんもせいかいがなかった。そこでかれはもういちどべんきょうすることにした。", v("すなわち", "すなわち", "yaitu"), v("そこで", "そこで", "karena itu")),
  q("lesson-0", "Meskipun hujan deras, apakah pertandingan tetap dilakukan, atau dibatalkan?", "雨がひどくても、それでも試合をするのか、それとも中止なのか。", "あめがひどくても、それでもしあいをするのか、それともちゅうしなのか。", v("それでも", "それでも", "meskipun begitu"), v("それとも", "それとも", "atau")),

  q("lesson-1", "Karena kehilangan habitat, makhluk hidup yang terancam punah bertambah.", "生息地を失い、絶滅する生物が増えている。", "せいそくちをうしない、ぜつめつするせいぶつがふえている。", v("生物", "せいぶつ", "makhluk hidup"), v("絶滅する", "ぜつめつする", "punah")),
  q("lesson-1", "Dia menghemat air dan berusaha menjaga dapur tetap bersih.", "水を節約し、台所を清潔に保つようにしている。", "みずをせつやくし、だいどころをせいけつにたもつようにしている。", v("節約する", "せつやくする", "menghemat"), v("清潔", "せいけつ", "bersih")),

  q("lesson-2", "Dia berkepribadian tenang tetapi punya daya pengamatan yang tajam.", "彼は穏やかな性格だが、鋭い観察力を持っている。", "かれはおだやかなせいかくだが、するどいかんさつりょくをもっている。", v("性格", "せいかく", "kepribadian"), v("鋭い", "するどい", "tajam")),
  q("lesson-2", "Untuk melatih jiwa, dia menghindari kemewahan dan hidup sederhana.", "精神を鍛えるため、贅沢を避けて質素に暮らしている。", "せいしんをきたえるため、ぜいたくをさけてしっそにくらしている。", v("精神", "せいしん", "jiwa"), v("贅沢", "ぜいたく", "kemewahan")),

  q("lesson-3", "Pemerintah membatasi impor dengan aturan baru.", "政府が新しい規則で輸入を制限する。", "せいふがあたらしいきそくでゆにゅうをせいげんする。", v("政府", "せいふ", "pemerintah"), v("制限する", "せいげんする", "membatasi")),
  q("lesson-3", "Perhatian masyarakat umum menyebar ke seluruh negeri.", "世間の注目が全国に広がった。", "せけんのちゅうもくがぜんこくにひろがった。", v("世間", "せけん", "masyarakat umum"), v("全国", "ぜんこく", "seluruh negeri")),

  q("lesson-4", "Pendapat masing-masing berbeda. Tetapi kesimpulannya sama.", "それぞれ意見は違う。だけど、結論は同じだった。", "それぞれいけんはちがう。だけど、けつろんはおなじだった。", v("それぞれ", "それぞれ", "masing-masing"), v("だけど", "だけど", "tetapi")),
  q("lesson-4", "Saya membeli roti, susu, dan juga telur. Saya lupa memastikan harga masing-masing.", "パンと牛乳、それと卵を買った。それぞれの値段を確かめ忘れた。", "ぱんとぎゅうにゅう、それとたまごをかった。それぞれのねだんをたしかめわすれた。", v("それと", "それと", "dan juga"), v("それぞれ", "それぞれ", "masing-masing")),

  q("lesson-5", "Di laboratorium itu tersedia alat pengukur yang baru.", "研究所には新しい測定装置が備えてある。", "けんきゅうじょにはあたらしいそくていそうちがそなえてある。", v("装置", "そうち", "perangkat"), v("備える", "そなえる", "melengkapi")),
  q("lesson-5", "Pencemaran atmosfer menyebar sampai ke benua lain.", "大気の汚れが別の大陸にまで広がっている。", "たいきのよごれがべつのたいりくにまでひろがっている。", v("大気", "たいき", "atmosfer"), v("大陸", "たいりく", "benua")),

  q("lesson-6", "Pohon di halaman tumbuh besar setiap kali saya menuangkan air.", "庭の木は水を注ぐたびに大きく育った。", "にわのきはみずをそそぐたびにおおきくそだった。", v("育つ", "そだつ", "tumbuh"), v("注ぐ", "そそぐ", "menuangkan")),
  q("lesson-6", "Dia diam-diam memastikan kunci pintu.", "彼はドアの鍵をそっと確かめた。", "かれはどあのかぎをそっとたしかめた。", v("そっと", "そっと", "diam-diam"), v("確かめる", "たしかめる", "memastikan")),

  q("lesson-7", "Kereta itu melaju dengan kecepatan yang cukup tinggi.", "その列車は相当な速度で走っている。", "そのれっしゃはそうとうなそくどではしっている。", v("相当", "そうとう", "cukup"), v("速度", "そくど", "kecepatan")),
  q("lesson-7", "Sebagian besar pekerjaan sudah selesai, tetapi memakan waktu yang cukup lama.", "仕事の大半は終わったが、相当な時間がかかった。", "しごとのたいはんはおわったが、そうとうなじかんがかかった。", v("大半", "たいはん", "sebagian besar"), v("相当", "そうとう", "cukup")),
];

export { questions };