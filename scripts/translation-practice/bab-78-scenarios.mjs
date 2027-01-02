// Skenario latihan terjemahan bab 78 (Kosakata N3 20).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 78,
  level: "N3",
  title: "Kosakata N3 20: Lingkungan, Energi, dan Bencana Alam",
  patterns: [
    { key: "lesson-0", label: "Pencemaran, limbah, dan ekosistem", grammarIndex: 0 },
    { key: "lesson-1", label: "Penghematan sumber daya dan perubahan iklim", grammarIndex: 1 },
    { key: "lesson-2", label: "Cuaca ekstrem dan bencana alam", grammarIndex: 2 },
    { key: "lesson-3", label: "Korban bencana, bantuan, dan pemulihan", grammarIndex: 3 },
    { key: "lesson-4", label: "Pembangkit listrik dan energi terbarukan", grammarIndex: 4 },
    { key: "lesson-5", label: "Penghematan dan pengelolaan sumber daya sehari-hari", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Kerusakan lingkungan mengancam ekosistem sungai.", "環境破壊が川の生態系を脅かしている。", "かんきょうはかいがかわのせいたいけいをおびやかしている。", v("環境破壊", "かんきょうはかい", "kerusakan lingkungan"), v("生態系", "せいたいけい", "ekosistem")),
  q("lesson-0", "Pabrik-pabrik menyebabkan pencemaran udara dan pencemaran kualitas air.", "工場が大気汚染と水質汚染を引き起こした。", "こうじょうがたいきおせんとすいしつおせんをひきおこした。", v("大気汚染", "たいきおせん", "pencemaran udara"), v("水質汚染", "すいしつおせん", "pencemaran kualitas air")),
  q("lesson-0", "Limbah yang dibuang ke sungai memperparah pencemaran kualitas air.", "川に捨てられた廃棄物で水質汚染が悪化した。", "かわにすてられたはいきぶつですいしつおせんがあっかした。", v("廃棄物", "はいきぶつ", "limbah"), v("水質汚染", "すいしつおせん", "pencemaran kualitas air")),

  q("lesson-1", "Menggunakan kembali barang bekas berkaitan dengan penghematan energi.", "物の再利用を進めることは省エネルギーにつながる。", "もののさいりようをすすめることはしょうえねるぎーにつながる。", v("再利用", "さいりよう", "penggunaan kembali"), v("省エネルギー", "しょうエネルギー", "penghematan energi")),
  q("lesson-1", "Jumlah emisi karbon dioksida terus meningkat setiap tahun.", "二酸化炭素の排出量が毎年増え続けている。", "にさんかたんそのはいしゅつりょうがまいとしふえつづけている。", v("二酸化炭素", "にさんかたんそ", "karbon dioksida"), v("排出量", "はいしゅつりょう", "jumlah emisi")),
  q("lesson-1", "Jika jumlah emisi tidak dikurangi, pemanasan global akan semakin parah.", "排出量を減らさなければ、地球温暖化はさらに進む。", "はいしゅつりょうをへらさなければ、ちきゅうおんだんかはさらにすすむ。", v("排出量", "はいしゅつりょう", "jumlah emisi"), v("地球温暖化", "ちきゅうおんだんか", "pemanasan global")),

  q("lesson-2", "Akibat cuaca ekstrem, banjir terjadi di berbagai daerah.", "異常気象の影響で、各地で洪水が起きた。", "いじょうきしょうのえいきょうで、かくちでこうずいがおきた。", v("異常気象", "いじょうきしょう", "cuaca ekstrem"), v("洪水", "こうずい", "banjir")),
  q("lesson-2", "Setelah gunung berapi meletus, tanah longsor terjadi di lereng.", "火山が噴火したあと、斜面で土砂崩れが起きた。", "かざんがふんかしたあと、しゃめんでどしゃくずれがおきた。", v("噴火", "ふんか", "letusan"), v("土砂崩れ", "どしゃくずれ", "tanah longsor")),

  q("lesson-3", "Para korban bencana pindah ke tempat pengungsian yang dibuka di sekolah.", "被災者は学校に開かれた避難所へ移った。", "ひさいしゃはがっこうにひらかれたひなんじょへうつった。", v("被災者", "ひさいしゃ", "korban bencana"), v("避難所", "ひなんじょ", "tempat pengungsian")),
  q("lesson-3", "Setelah bantuan darurat tiba, jalan yang rusak dipulihkan.", "救援物資が届いたあと、壊れた道路を復旧した。", "きゅうえんぶっしがとどいたあと、こわれたどうろをふっきゅうした。", v("救援", "きゅうえん", "bantuan darurat"), v("復旧する", "ふっきゅうする", "memulihkan")),
  q("lesson-3", "Seiring kotanya membangun kembali, kehidupan para korban bencana pun pulih.", "町が復興するにつれて、被災者の生活も戻っていった。", "まちがふっこうするにつれて、ひさいしゃのせいかつをもどっていった。", v("復興する", "ふっこうする", "membangun kembali"), v("被災者", "ひさいしゃ", "korban bencana")),

  q("lesson-4", "Di daerah ini, tenaga surya dan tenaga angin dimanfaatkan untuk pembangkit listrik.", "この地域では太陽光と風力を利用して発電している。", "このちいきではたいようこうとふうりょくをりようしてはつでんしている。", v("太陽光", "たいようこう", "tenaga surya"), v("風力", "ふうりょく", "tenaga angin")),
  q("lesson-4", "Pembangkit listrik dengan energi terbarukan menghasilkan sebagian besar tenaga listrik.", "再生可能エネルギーによる発電が、電力の大部分を生み出している。", "さいせいかのうえねるぎーによるはつでんが、でんりょくのだいぶぶんをうみだしている。", v("再生可能エネルギー", "さいせいかのうエネルギー", "energi terbarukan"), v("電力", "でんりょく", "tenaga listrik")),

  q("lesson-5", "Di rumah, dia menghemat listrik sekaligus menghemat air setiap hari.", "家では毎日、節電するとともに節水している。", "いえではまいにち、せつでんするとともにせっすいしている。", v("節電する", "せつでんする", "menghemat listrik"), v("節水する", "せっすいする", "menghemat air")),
  q("lesson-5", "Setiap rumah tangga memilah sampah, lalu kota mengumpulkannya kembali.", "各家庭がごみを分別し、市がそれを回収する。", "かくかていがごみをぶんべつし、しがそれをかいしゅうする。", v("分別する", "ぶんべつする", "memilah"), v("回収する", "かいしゅうする", "mengumpulkan kembali")),
  q("lesson-5", "Upaya mengolah kembali barang bekas yang dikumpulkan semakin meluas.", "回収した物を再資源化する取り組みが広がっている。", "かいしゅうしたものをさいしげんかするとりくみがひろがっている。", v("回収する", "かいしゅうする", "mengumpulkan kembali"), v("再資源化する", "さいしげんかする", "mengolah kembali menjadi sumber daya")),
];

export { questions };