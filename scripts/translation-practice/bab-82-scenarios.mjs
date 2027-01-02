// Skenario latihan terjemahan bab 82 (Kosakata N3 24).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 82,
  level: "N3",
  title: "Kosakata N3 24: Transportasi, Perjalanan, dan Logistik",
  patterns: [
    { key: "lesson-0", label: "Sarana transportasi dan aturan lalu lintas", grammarIndex: 0 },
    { key: "lesson-1", label: "Pengaturan lalu lintas dan perjalanan kerja", grammarIndex: 1 },
    { key: "lesson-2", label: "Tiket perjalanan dan perpindahan kendaraan", grammarIndex: 2 },
    { key: "lesson-3", label: "Jadwal kereta dan gangguan layanan", grammarIndex: 3 },
    { key: "lesson-4", label: "Layanan stasiun dan penumpang", grammarIndex: 4 },
    { key: "lesson-5", label: "Kemacetan jalan raya, kargo, dan logistik", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Biaya transportasi naik, dan orang yang memakai sarana transportasi pun berkurang.", "交通費が上がり、交通機関を使う人も減った。", "こうつうひがあがり、こうつうきかんをつかうひともへった。", v("交通費", "こうつうひ", "biaya transportasi"), v("交通機関", "こうつうきかん", "sarana transportasi")),
  q("lesson-0", "Karena kecelakaan lalu lintas, dia memutuskan mengganti cara bepergiannya.", "交通事故のため、交通手段を変えることにした。", "こうつうじこのため、こうつうしゅだんをかえることにした。", v("交通事故", "こうつうじこ", "kecelakaan lalu lintas"), v("交通手段", "こうつうしゅだん", "cara bepergian")),
  q("lesson-0", "Peraturan lalu lintas juga berlaku bagi pengguna sarana transportasi.", "交通規則は交通機関の利用者にも当てはまる。", "こうつうきそくはこうつうきかんのりようしゃにもあてはまる。", v("交通規則", "こうつうきそく", "peraturan lalu lintas"), v("交通機関", "こうつうきかん", "sarana transportasi")),

  q("lesson-1", "Dia pergi-pulang kerja naik kereta dengan tiket berlangganan.", "電車の定期券で通勤している。", "でんしゃのていきけんでつうきんしている。", v("定期券", "ていきけん", "tiket berlangganan"), v("通勤する", "つうきんする", "pergi-pulang kerja")),
  q("lesson-1", "Untuk menjadi pengemudi, dia harus mendapatkan surat izin mengemudi.", "運転手になるために、運転免許を取らなければならない。", "うんてんしゅになるために、うんてんめんきょをとらなければならない。", v("運転手", "うんてんしゅ", "pengemudi"), v("運転免許", "うんてんめんきょ", "surat izin mengemudi")),

  q("lesson-2", "Tiket pulang-pergi lebih mahal daripada tiket satu arah.", "往復の切符より片道の方が高い。", "おうふくのきっぷよりかたみちのほうがたかい。", v("往復", "おうふく", "pulang-pergi"), v("片道", "かたみち", "satu arah")),
  q("lesson-2", "Dia memakai tiket beberapa kali perjalanan, tetapi melewati stasiun tujuannya.", "回数券を使って電車に乗ったが、駅を乗り過ごしてしまった。", "かいすうけんをつかってでんしゃにのったが、えきをのりすごしてしまった。", v("回数券", "かいすうけん", "tiket beberapa kali perjalanan"), v("乗り過ごす", "のりすごす", "melewati tujuan")),
  q("lesson-2", "Perjalanan pulang-pergi itu membutuhkan satu kali perpindahan kendaraan.", "往復の途中で一度乗り換えが必要だ。", "おうふくのとちゅうでいちどのりかえがひつようだ。", v("往復", "おうふく", "pulang-pergi"), v("乗り換え", "のりかえ", "perpindahan kendaraan")),

  q("lesson-3", "Karena terlambat keluar rumah, dia ketinggalan kereta pertama.", "家を出るのが遅くなり、始発に乗り遅れてしまった。", "いえをでるのがおそくなり、しはつにのりおくれてしまった。", v("始発", "しはつ", "kereta pertama"), v("乗り遅れる", "のりおくれる", "ketinggalan kendaraan")),
  q("lesson-3", "Jalur itu beroperasi seperti biasa, tetapi kereta terakhir tadi malam dibatalkan.", "その路線は平常どおり運行していたが、昨夜の終電は運休した。", "そのろせんはへいじょうどおりうんこうしていたが、さくやのしゅうでんはうんきゅうした。", v("運行する", "うんこうする", "beroperasi"), v("運休する", "うんきゅうする", "dibatalkan")),

  q("lesson-4", "Kondektur berdiri dekat pintu lalu menjelaskan tentang keterlambatan.", "車掌は扉の近くに立ち、遅延について説明した。", "しゃしょうはとびらのちかくにたち、ちえんについてせつめいした。", v("車掌", "しゃしょう", "kondektur"), v("遅延する", "ちえんする", "mengalami keterlambatan")),
  q("lesson-4", "Para penumpang memasukkan tiket di gerbang tiket.", "乗客たちは改札口で乗車券を通した。", "じょうきゃくたちはかいさつぐちでじょうしゃけんをとおした。", v("乗客", "じょうきゃく", "penumpang"), v("改札口", "かいさつぐち", "gerbang tiket")),

  q("lesson-5", "Karena jalan ditutup, dia memutuskan pergi dengan kereta lokal.", "道路が通行止めになり、各駅停車で行くことにした。", "どうろがつうこうどめになり、かくえきていしゃでいくことにした。", v("通行止め", "つうこうどめ", "penutupan jalan"), v("各駅停車", "かくえきていしゃ", "kereta lokal")),
  q("lesson-5", "Karena ada kemacetan, pengiriman kargo tertunda.", "渋滞のせいで、貨物の到着が遅れた。", "じゅうたいのせいで、かもつのとうちゃくがおくれた。", v("渋滞", "じゅうたい", "kemacetan"), v("貨物", "かもつ", "kargo")),
  q("lesson-5", "Jika lalu lintas macet, logistik bisa terganggu.", "道路が混むと、物流に影響が出る。", "どうろがこむと、ぶつりゅうにえいきょうがでる。", v("物流", "ぶつりゅう", "logistik"), v("渋滞", "じゅうたい", "kemacetan")),
];

export { questions };