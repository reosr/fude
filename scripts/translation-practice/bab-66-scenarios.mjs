// Skenario latihan terjemahan bab 66 (Kosakata N3 8).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 66,
  level: "N3",
  title: "Kosakata N3 8: Masyarakat, Makna, dan Konsep",
  patterns: [
    { key: "lesson-0", label: "Hubungan, tanggung jawab, dan peran", grammarIndex: 0 },
    { key: "lesson-1", label: "Nuansa dan penekanan", grammarIndex: 1 },
    { key: "lesson-2", label: "Gerakan, arah, dan perubahan", grammarIndex: 2 },
    { key: "lesson-3", label: "Daya tarik, kemampuan, dan prestasi", grammarIndex: 3 },
    { key: "lesson-4", label: "Perubahan, kemungkinan, dan pengandaian", grammarIndex: 4 },
    { key: "lesson-5", label: "Perintah, tanggung jawab, dan kewaspadaan", grammarIndex: 5 },
    { key: "lesson-6", label: "Kata benda dan istilah abstrak", grammarIndex: 6 },
    { key: "lesson-7", label: "Jumlah, keadaan, dan penilaian", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Dia mempercayakan pekerjaan penting kepada teman yang membelanya.", "味方の友人に大切な仕事を任せた。", "みかたのゆうじんにたいせつなしごとをまかせた。", v("味方", "みかた", "pihak yang mendukung"), v("任せる", "まかせる", "mempercayakan")),
  q("lesson-0", "Pemilik toko mempekerjakan pegawai baru dan menyuruh mereka mematuhi aturan.", "店の主人は新しい従業員を雇い、規則を守るよう言った。", "みせのしゅじんはあたらしいじゅうぎょういんをやとい、きそくをまもるよういった。", v("雇う", "やとう", "mempekerjakan"), v("守る", "まもる", "mematuhi")),

  q("lesson-1", "Saya tidak menyangka dia akan berkata begitu, dan saya jadi semakin bingung.", "まさか彼がそんなことを言うとは思わず、ますます困ってしまった。", "まさかかれがそんなことをいうとはおもわず、ますますこまってしまった。", v("まさか", "まさか", "tidak disangka"), v("ますます", "ますます", "semakin")),
  q("lesson-1", "Karena toko ini jarang libur, pelanggannya semakin bertambah.", "この店は滅多に休まないので、客はますます増えた。", "このみせはめったにやすまないので、きゃくはますますふえた。", v("滅多に", "めったに", "jarang"), v("ますます", "ますます", "semakin")),

  q("lesson-2", "Di seberang stasiun ada rumah dengan jendela besar yang menghadap ke selatan.", "駅の向かいに、大きな窓が南を向いた家がある。", "えきのむかいに、おおきなまどがみなみをむいたいえがある。", v("向かい", "むかい", "seberang"), v("向く", "むく", "menghadap")),
  q("lesson-2", "Dia mengarahkan kamera ke sana lalu memutarnya perlahan.", "彼はカメラをそちらに向けて、ゆっくり回した。", "かれはかめらをそちらにむけて、ゆっくりまわした。", v("向ける", "むける", "mengarahkan"), v("回す", "まわす", "memutar")),

  q("lesson-3", "Siswa berprestasi itu punya daya tarik sebagai pemimpin.", "あの優秀な学生にはリーダーとしての魅力がある。", "あのゆうしゅうながくせいにはりーだーとしてのみりょくがある。", v("優秀", "ゆうしゅう", "berprestasi"), v("魅力", "みりょく", "daya tarik")),
  q("lesson-3", "Pemain yang kompeten itu berhasil menjuarai turnamen.", "その有能な選手は大会で優勝した。", "そのゆうのうなせんしゅはたいかいでゆうしょうした。", v("有能", "ゆうのう", "kompeten"), v("優勝する", "ゆうしょうする", "menjadi juara")),

  q("lesson-4", "Untuk berjaga-jaga, saya menitipkan kontak darurat kepada keluarga.", "万一に備えて、もしものときの連絡先を家族に渡した。", "まんいちにそなえて、もしものときのれんらくさきをかぞくにわたした。", v("万一", "まんいち", "kalau-kalau"), v("もしも", "もしも", "seandainya")),
  q("lesson-4", "Akhirnya dia menjadi satu-satunya orang yang lulus.", "やがて、彼は唯一の合格者になった。", "やがて、かれはゆいいつのごうかくしゃになった。", v("やがて", "やがて", "akhirnya"), v("唯一", "ゆいいつ", "satu-satunya")),

  q("lesson-5", "Atasan memerintahkan dia untuk menggunakan cara yang baru.", "上司は彼に新しい方法を用いるよう命じた。", "じょうしはかれにあたらしいほうほうをもちいるようめいじた。", v("命じる", "めいじる", "memerintahkan"), v("用いる", "もちいる", "menggunakan")),
  q("lesson-5", "Dia memerintahkan semua orang untuk berhati-hati.", "彼は全員に用心するよう命令した。", "かれはぜんいんにようじんするようめいれいした。", v("命令する", "めいれいする", "memberi perintah"), v("用心する", "ようじんする", "berhati-hati")),

  q("lesson-6", "Dia menulis cerita dengan huruf yang sangat kecil.", "彼はとても小さな文字で物語を書いた。", "かれはとてもちいさなもじでものがたりをかいた。", v("文字", "もじ", "huruf"), v("物語", "ものがたり", "cerita")),
  q("lesson-6", "Dia terbangun karena bunyi pelan lalu mulai memikirkan berbagai hal.", "小さな物音で目が覚め、いろいろな物事を考え始めた。", "ちいさなものおとでめがさめ、いろいろなものごとをかんがえはじめた。", v("物音", "ものおと", "bunyi"), v("物事", "ものごと", "berbagai hal")),

  q("lesson-7", "Di daerah yang alamnya melimpah, sayuran mudah didapat.", "自然が豊かな地域では、野菜が容易に手に入る。", "しぜんがゆたかなちいきでは、やさいがよういにてにはいる。", v("豊か", "ゆたか", "melimpah"), v("容易", "ようい", "mudah")),
  q("lesson-7", "Tempat yang transportasinya nyaman mudah dipahami menguntungkan untuk berdagang.", "交通が便利な場所は、商売に有利だと容易にわかる。", "こうつうがべんりなばしょは、しょうばいにゆうりだとよういにわかる。", v("有利", "ゆうり", "menguntungkan"), v("容易", "ようい", "mudah")),
];

export { questions };