// Skenario latihan terjemahan bab 60 (Kosakata N3 2).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 60,
  level: "N3",
  title: "Kosakata N3 2: Studi, Pekerjaan, dan Kehidupan Sosial",
  patterns: [
    { key: "lesson-0", label: "Belajar dan pendidikan", grammarIndex: 0 },
    { key: "lesson-1", label: "Perusahaan dan keuangan", grammarIndex: 1 },
    { key: "lesson-2", label: "Perusahaan, lembaga, dan hubungan antarnegara", grammarIndex: 2 },
    { key: "lesson-3", label: "Perasaan, sikap, dan reaksi", grammarIndex: 3 },
    { key: "lesson-4", label: "Perjalanan, pengamatan, dan kegiatan umum", grammarIndex: 4 },
    { key: "lesson-5", label: "Uang, aset, dan bahan", grammarIndex: 5 },
    { key: "lesson-6", label: "Sifat, kemampuan, dan keadaan", grammarIndex: 6 },
    { key: "lesson-7", label: "Komunikasi, penilaian, dan hubungan sosial", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Di semester baru ini saya belajar mata pelajaran yang sulit.", "新学期は難しい科目を学習することにした。", "しんがっきはむずかしいかもくをがくしゅうすることにした。", v("学期", "がっき", "semester"), v("科目", "かもく", "mata pelajaran")),
  q("lesson-0", "Ilmuwan itu berbicara tentang hasil belajarnya selama bertahun-tahun.", "あの学者は長年の学習について話した。", "あのがくしゃはながねんのがくしゅうについてはなした。", v("学者", "がくしゃ", "ilmuwan"), v("学習する", "がくしゅうする", "belajar")),

  q("lesson-1", "Perusahaan itu menaikkan harga produknya.", "あの企業は製品の価格を上げた。", "あのきぎょうはせいひんのかかくをあげた。", v("企業", "きぎょう", "perusahaan"), v("価格", "かかく", "harga")),
  q("lesson-1", "Pada masa krisis keuangan, harga barang naik.", "金融危機のとき、品物の価格が上がった。", "きんゆうききのとき、しなもののかかくがあがった。", v("金融", "きんゆう", "keuangan"), v("価格", "かかく", "harga")),

  q("lesson-2", "Organisasi besar itu mengadakan pembicaraan di bidang diplomasi.", "大きな組織が外交の場で話し合いを開いた。", "おおきなそしきががいこうのばではなしあいをひらいた。", v("組織", "そしき", "organisasi"), v("外交", "がいこう", "diplomasi")),
  q("lesson-2", "Dia mengelola organisasi kecil itu.", "彼は小さな組織を管理している。", "かれはちいさなそしきをかんりしている。", v("組織", "そしき", "organisasi"), v("管理する", "かんりする", "mengelola")),

  q("lesson-3", "Dia siap gagal dan menahan rasa sakitnya.", "彼は失敗を覚悟して、苦しさを我慢した。", "かれはしっぱいをかくごして、くるしさをがまんした。", v("覚悟する", "かくごする", "bersiap"), v("我慢する", "がまんする", "menahan diri")),
  q("lesson-3", "Karena suasana hatinya buruk, dia kecewa dengan hasil itu.", "機嫌が悪いので、彼は結果にがっかりした。", "きげんがわるいので、かれはけっかにがっかりした。", v("機嫌", "きげん", "suasana hati"), v("がっかりする", "がっかりする", "kecewa")),

  q("lesson-4", "Pada hari libur saya keluar rumah lalu berwisata ke kuil.", "休みの日は外出して、お寺を観光した。", "やすみのひはがいしゅつして、おてらをかんこうした。", v("外出する", "がいしゅつする", "pergi keluar"), v("観光する", "かんこうする", "berwisata")),
  q("lesson-4", "Penonton mengamati gerakan pemain dengan saksama.", "観客は選手の動きをよく観察している。", "かんきゃくはせんしゅのうごきをよくかんさつしている。", v("観客", "かんきゃく", "penonton"), v("観察する", "かんさつする", "mengamati")),

  q("lesson-5", "Dokumen saham itu saya simpan di brankas.", "株の書類は金庫に入れておいた。", "かぶのしょるいはきんこにいれておいた。", v("株", "かぶ", "saham"), v("金庫", "きんこ", "brankas")),
  q("lesson-5", "Saya menjual komponen logam lalu menerima uang.", "金属の部品を売って、金銭を受け取った。", "きんぞくのぶひんをうって、きんせんをうけとった。", v("金属", "きんぞく", "logam"), v("金銭", "きんせん", "uang")),

  q("lesson-6", "Di tengah jalan menanjak yang berat terdengar suara aneh.", "きつい坂道の途中で奇妙な音が聞こえた。", "きついさかみちのとちゅうできみょうなおとがきこえた。", v("きつい", "きつい", "berat"), v("奇妙", "きみょう", "aneh")),
  q("lesson-6", "Dia terampil menggunakan alat yang ampuh itu.", "彼は器用に強力な道具を使いこなす。", "かれはきようにきょうりょくなどうぐをつかいこなす。", v("器用", "きよう", "terampil"), v("強力", "きょうりょく", "kuat")),

  q("lesson-7", "Saya punya pertanyaan tentang penggunaan uang yang disumbangkan.", "寄付したお金の使い方に疑問を持った。", "きふしたおかねのつかいようにぎもんをもった。", v("寄付する", "きふする", "menyumbang"), v("疑問", "ぎもん", "pertanyaan")),
  q("lesson-7", "Dia berbicara tentang tata krama di sekolah.", "彼は学校の行儀に関する話をした。", "かれはがっこうのぎょうぎにかんするはなしをした。", v("行儀", "ぎょうぎ", "tata krama"), v("関する", "かんする", "berkaitan dengan")),
];

export { questions };