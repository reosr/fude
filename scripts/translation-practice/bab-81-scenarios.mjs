// Skenario latihan terjemahan bab 81 (Kosakata N3 23).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 81,
  level: "N3",
  title: "Kosakata N3 23: Layanan Kesehatan dan Perawatan Medis",
  patterns: [
    { key: "lesson-0", label: "Pemeriksaan dan diagnosis", grammarIndex: 0 },
    { key: "lesson-1", label: "Petugas, pasien, dan fasilitas kesehatan", grammarIndex: 1 },
    { key: "lesson-2", label: "Perawatan dan rawat inap", grammarIndex: 2 },
    { key: "lesson-3", label: "Resep dan penggunaan obat", grammarIndex: 3 },
    { key: "lesson-4", label: "Gejala dan penyakit infeksi", grammarIndex: 4 },
    { key: "lesson-5", label: "Pemeriksaan kesehatan, pertolongan pertama, dan pemulihan", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Setelah memeriksa pasien, dokter mendiagnosis penyakitnya.", "医師は患者を診察してから、病気を診断した。", "いしはかんじゃをしんさつしてから、びょうきをしんだんした。", v("診察", "しんさつ", "pemeriksaan medis"), v("診断する", "しんだんする", "mendiagnosis")),
  q("lesson-0", "Dia membuat janji pelayanan medis di fasilitas kesehatan terdekat.", "近くの医療機関で診療の予約をした。", "ちかくのいりょうきかんでしんりょうのよやくをした。", v("医療機関", "いりょうきかん", "fasilitas kesehatan"), v("診療", "しんりょう", "pelayanan medis")),
  q("lesson-0", "Berdasarkan pemeriksaan, diagnosis penyakitnya cepat diketahui.", "診察の結果、病気の診断がすぐにわかった。", "しんさつのけっか、びょうきのしんだんがすぐにわかった。", v("診察", "しんさつ", "pemeriksaan medis"), v("診断", "しんだん", "diagnosis")),

  q("lesson-1", "Perawat melihat keadaan pasien di kamar pasien.", "看護師が病室で患者の様子を見た。", "かんごしがびょうしつでかんじゃのようすをみた。", v("看護師", "かんごし", "perawat"), v("患者", "かんじゃ", "pasien")),
  q("lesson-1", "Klinik kecil itu tidak memiliki bangsal rumah sakit.", "あの小さな診療所には病棟がない。", "あのちいさなしんりょうじょにはびょうとうがない。", v("診療所", "しんりょうじょ", "klinik"), v("病棟", "びょうとう", "bangsal rumah sakit")),

  q("lesson-2", "Karena dokter perlu mengobatinya, dia dirawat inap.", "医師が治療する必要があったため、入院することになった。", "いしがちりょうするひつようがあったため、にゅういんすることになった。", v("治療する", "ちりょうする", "mengobati"), v("入院する", "にゅういんする", "dirawat inap")),
  q("lesson-2", "Setelah keluar dari rumah sakit, dia berobat jalan setiap minggu.", "退院したあと、週に一度通院している。", "たいいんしたあと、しゅうにいちどつういんしている。", v("退院する", "たいいんする", "keluar dari rumah sakit"), v("通院する", "つういんする", "berobat jalan")),
  q("lesson-2", "Terapi baru kemungkinan menjadi pusat pengobatan.", "新しい療法が治療の中心になる見込みだ。", "あたらしいりょうほうがちりょうのちゅうしんになるみこみだ。", v("療法", "りょうほう", "terapi"), v("治療", "ちりょう", "pengobatan")),

  q("lesson-3", "Dokter meresepkan obat lalu menyerahkan resepnya.", "医師は薬を処方し、処方箋を渡した。", "いしはくすりをしょほうし、しょほうせんをわたした。", v("処方する", "しょほうする", "meresepkan obat"), v("処方箋", "しょほうせん", "resep dokter")),
  q("lesson-3", "Di apotek, apoteker menyerahkan obatnya.", "薬局で薬剤師が薬を手渡した。", "やっきょくでやくざいしがくすりをてわたした。", v("薬局", "やっきょく", "apotek"), v("薬剤師", "やくざいし", "apoteker")),
  q("lesson-3", "Dia menebus resep di apotek lalu meminum obat sesuai aturan.", "薬局で処方箋を出し、決められたとおりに薬を服用した。", "やっきょくでしょほうせんをだし、きめられたとおりにくすりをふくようした。", v("薬局", "やっきょく", "apotek"), v("服用する", "ふくようする", "meminum obat")),

  q("lesson-4", "Karena penyakit infeksi, demam berlangsung selama tiga hari.", "感染症のため、三日間発熱が続いた。", "かんせんしょうのため、みっかかんはつねつがつづいた。", v("感染症", "かんせんしょう", "penyakit infeksi"), v("発熱", "はつねつ", "demam")),
  q("lesson-4", "Setelah terinfeksi, dia merasa mual dan tekanan darahnya turun.", "感染してから吐き気がし、血圧も下がった。", "かんせんしてからはきけがし、けつあつもさがった。", v("吐き気", "はきけ", "rasa mual"), v("血圧", "けつあつ", "tekanan darah")),

  q("lesson-5", "Pada pemeriksaan kesehatan, setiap tahun tes darah juga dilakukan.", "健康診断では毎年、血液検査も行われる。", "けんこうしんだんではまいとし、けつえきけんさもおこなわれる。", v("健康診断", "けんこうしんだん", "pemeriksaan kesehatan"), v("血液検査", "けつえきけんさ", "tes darah")),
  q("lesson-5", "Berkat pertolongan pertama yang tepat, pemulihan lukanya lebih cepat.", "適切な応急処置で、けがの回復が早まった。", "てきせつなおうきゅうしょちで、けがのかいふくがはやまった。", v("応急処置", "おうきゅうしょち", "pertolongan pertama"), v("回復", "かいふく", "pemulihan")),
];

export { questions };