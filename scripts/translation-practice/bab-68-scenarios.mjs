// Skenario latihan terjemahan bab 68 (Kosakata N3 10).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 68,
  level: "N3",
  title: "Kosakata N3 10: Kehidupan, Hubungan, dan Lingkungan",
  patterns: [
    { key: "lesson-0", label: "Hubungan sosial dan kerja sama", grammarIndex: 0 },
    { key: "lesson-1", label: "Informasi, ketepatan waktu, dan parkir", grammarIndex: 1 },
    { key: "lesson-2", label: "Tempat, kawasan, dan bumi", grammarIndex: 2 },
    { key: "lesson-3", label: "Orang, keluarga, dan peran masyarakat", grammarIndex: 3 },
    { key: "lesson-4", label: "Informasi tambahan dan alasan", grammarIndex: 4 },
    { key: "lesson-5", label: "Tindakan, gerakan, dan reaksi", grammarIndex: 5 },
    { key: "lesson-6", label: "Perjalanan, kendaraan, dan barang bekas", grammarIndex: 6 },
    { key: "lesson-7", label: "Intensitas, kebiasaan, dan keinginan", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Dia bertanggung jawab atas rencana tim yang baru.", "彼は新しいチームの計画を担当している。", "かれはあたらしいちーむのけいかくをたんとうしている。", v("チーム", "チーム", "tim"), v("担当する", "たんとうする", "bertanggung jawab atas")),
  q("lesson-0", "Karena hubungan kami dekat, saya bisa mengandalkannya saat kesulitan.", "彼とは仲がいいので、困ったときは頼ることができる。", "かれとはなかがいいので、こまったときはたよることができる。", v("仲", "なか", "hubungan"), v("頼る", "たよる", "mengandalkan")),

  q("lesson-1", "Karena datang terlambat, dia tidak begitu paham isi penjelasannya.", "遅刻したので、説明の内容がよくわからなかった。", "ちこくしたので、せつめいのないようがよくわからなかった。", v("遅刻する", "ちこくする", "datang terlambat"), v("内容", "ないよう", "isi")),
  q("lesson-1", "Sebelum memarkir kendaraan, bacalah isi petunjuknya.", "駐車する前に、案内の内容を読んでください。", "ちゅうしゃするまえに、あんないのないようをよんでください。", v("駐車する", "ちゅうしゃする", "memarkir"), v("内容", "ないよう", "isi")),

  q("lesson-2", "Di bawah tanah kawasan itu ada pusat perbelanjaan yang besar.", "その地区の地下には大きな商店街がある。", "そのちくのちかにはおおきなしょうてんがいがある。", v("地下", "ちか", "bawah tanah"), v("地区", "ちく", "kawasan")),
  q("lesson-2", "Di kawasan kecil di daerah itu masih tersisa kuil tua.", "地方の小さな地区に古い神社が残っている。", "ちほうのちいさなちくにふるいじんじゃがのこっている。", v("地方", "ちほう", "daerah"), v("地区", "ちく", "kawasan")),

  q("lesson-3", "Ayah saya bekerja di kantor gubernur prefektur.", "私の父親は知事の事務所で働いている。", "わたしのちちおやはちじのじむしょではたらいている。", v("父親", "ちちおや", "ayah"), v("知事", "ちじ", "gubernur prefektur")),
  q("lesson-3", "Gubernur itu berbicara tentang peran seorang ayah.", "知事は父親の役割について話した。", "ちじはちちおやのやくわりについてはなした。", v("知事", "ちじ", "gubernur prefektur"), v("父親", "ちちおや", "ayah")),

  q("lesson-4", "Besok libur. Selain itu, jangan lupa pekerjaan rumah. Alasannya karena akan diperiksa hari Senin.", "明日は休みです。なお、宿題を忘れないでください。なぜなら、月曜日に確認するからです。", "あしたはやすみです。なお、しゅくだいをわすれないでください。なぜなら、げつようびにかくにんするからです。", v("なお", "なお", "selain itu"), v("なぜなら", "なぜなら", "alasannya adalah")),
  q("lesson-4", "Jangan khawatir. Alasannya karena saya akan mengatasi masalah itu.", "心配しないでください。なぜなら、私が何とかするからです。", "しんぱいしないでください。なぜなら、わたしがなんとかするからです。", v("なぜなら", "なぜなら", "alasannya adalah"), v("何とかする", "なんとかする", "mengatasi")),

  q("lesson-5", "Dia diam-diam menggenggam tangan ibunya dengan erat.", "彼は黙って母の手をしっかり掴んだ。", "かれはだまってははのてをしっかりつかんだ。", v("黙る", "だまる", "diam"), v("掴む", "つかむ", "menggenggam")),
  q("lesson-5", "Dia melawan, tetapi akhirnya bergegas keluar dari kamar.", "彼は抵抗したが、最後は部屋から飛び出した。", "かれはていこうしたが、さいごはへやからとびだした。", v("抵抗する", "ていこうする", "melawan"), v("飛び出す", "とびだす", "bergegas keluar")),

  q("lesson-6", "Dia membeli truk bekas untuk pekerjaannya.", "彼は仕事用に中古のトラックを買った。", "かれはしごとようにちゅうこのとらっくをかった。", v("中古", "ちゅうこ", "barang bekas"), v("トラック", "トラック", "truk")),
  q("lesson-6", "Di dalam terowongan ada truk besar yang berhenti.", "トンネルの中で大きなトラックが止まっていた。", "とんねるのなかでおおきなとらっくがとまっていた。", v("トンネル", "トンネル", "terowongan"), v("トラック", "トラック", "truk")),

  q("lesson-7", "Sesibuk apa pun, dia tetap tekun dengan hobinya.", "どんなに忙しくても、彼は趣味に熱中している。", "どんなにいそがしくても、かれはしゅみにねっちゅうしている。", v("どんなに", "どんなに", "seberapa pun"), v("熱中する", "ねっちゅうする", "tekun")),
  q("lesson-7", "Jika punya keinginan lulus ujian, jangan bermalas-malasan dalam belajar.", "試験に合格したいという願いがあるなら、勉強を怠けてはいけない。", "しけんにごうかくしたいというねがいがあるなら、べんきょうをなまけてはいけない。", v("願い", "ねがい", "keinginan"), v("怠ける", "なまける", "bermalas-malasan")),
];

export { questions };