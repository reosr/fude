// Skenario latihan terjemahan bab 83 (Kosakata N3 25).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 83,
  level: "N3",
  title: "Kosakata N3 25: Administrasi Publik, Dokumen, dan Kependudukan",
  patterns: [
    { key: "lesson-0", label: "Instansi pemerintahan, urusan administrasi, dan loket", grammarIndex: 0 },
    { key: "lesson-1", label: "Dokumen kependudukan dan catatan keluarga", grammarIndex: 1 },
    { key: "lesson-2", label: "Verifikasi identitas dan dokumen permohonan", grammarIndex: 2 },
    { key: "lesson-3", label: "Wakil, cap pribadi, dan perubahan alamat", grammarIndex: 3 },
    { key: "lesson-4", label: "Laporan pindah dan pendaftaran penduduk", grammarIndex: 4 },
    { key: "lesson-5", label: "Penerbitan ulang, pembayaran, dan laporan resmi", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Dia menanyakan cara prosedurnya di loket kantor distrik.", "区役所の窓口で手続きの方法を聞いた。", "くやくしょのまどぐちでてつづきのほうほうをきいた。", v("区役所", "くやくしょ", "kantor distrik"), v("窓口", "まどぐち", "loket pelayanan")),
  q("lesson-0", "Dia bekerja menangani urusan administrasi di instansi pemerintahan.", "行政機関で事務の仕事をしている。", "ぎょうせいきかんでじむのしごとをしている。", v("行政機関", "ぎょうせいきかん", "instansi pemerintahan"), v("事務", "じむ", "urusan administrasi")),
  q("lesson-0", "Berkat loket khusus, prosedurnya selesai lebih cepat.", "特別な窓口のおかげで、手続きが早く終わった。", "とくべつなまどぐちのおかげで、てつづきがはやくおわった。", v("窓口", "まどぐち", "loket pelayanan"), v("手続き", "てつづき", "prosedur")),

  q("lesson-1", "Untuk melamar kerja, dia menyerahkan surat keterangan dan salinan catatan kependudukan.", "就職の応募に、証明書と住民票を提出した。", "しゅうしょくのおうぼに、しょうめいしょとじゅうみんひょうをていしゅつした。", v("証明書", "しょうめいしょ", "surat keterangan"), v("住民票", "じゅうみんひょう", "catatan kependudukan")),
  q("lesson-1", "Dia menerima salinan catatan keluarga yang diperlukan untuk pendaftaran cap pribadi.", "印鑑登録に必要な戸籍の写しを受け取った。", "いんかんとうろくにひつようなこせきのうつしをうけとった。", v("印鑑登録", "いんかんとうろく", "pendaftaran cap pribadi"), v("戸籍", "こせき", "catatan keluarga")),

  q("lesson-2", "Untuk verifikasi identitas, dia menunjukkan kartu identitas.", "本人確認のため、身分証明書を見せた。", "ほんにんかくにんのため、みぶんしょうめいしょをみせた。", v("本人確認", "ほんにんかくにん", "verifikasi identitas"), v("身分証明書", "みぶんしょうめいしょ", "kartu identitas")),
  q("lesson-2", "Dia mengisi formulir permohonan lalu menyiapkan dokumen yang diperlukan.", "申込書に記入してから、必要書類をそろえた。", "もうしこみしょにきにゅうしてから、ひつようしょるいをそろえた。", v("申込書", "もうしこみしょ", "formulir permohonan"), v("必要書類", "ひつようしょるい", "dokumen yang diperlukan")),
  q("lesson-2", "Jika diwakilkan, surat kuasa dan verifikasi identitas diperlukan.", "代理で申し込む場合、委任状と本人確認が必要だ。", "だいりでもうしこむばあい、いにんじょうとほんにんかくにんがひつようだ。", v("委任状", "いにんじょう", "surat kuasa"), v("本人確認", "ほんにんかくにん", "verifikasi identitas")),

  q("lesson-3", "Wakil itu membubuhkan cap pada dokumen permohonan.", "代理人が申請書に捺印した。", "だいりにんがしんせいしょになついんした。", v("代理人", "だいりにん", "wakil"), v("捺印する", "なついんする", "membubuhkan cap")),
  q("lesson-3", "Untuk laporan perubahan alamat, dia membubuhkan cap terdaftar, bukan cap biasa.", "住所変更の届けには、認印ではなく実印を押した。", "じゅうしょへんこうのとどけには、みとめいんではなくじついんをおした。", v("実印", "じついん", "cap terdaftar"), v("認印", "みとめいん", "cap biasa")),

  q("lesson-4", "Laporan pindah masuk itu diterima dan diproses di kantor distrik.", "転入届は区役所で受理された。", "てんにゅうとどけはくやくしょでじゅりされた。", v("転入届", "てんにゅうとどけ", "laporan pindah masuk"), v("受理する", "じゅりする", "menerima dan memproses")),
  q("lesson-4", "Saat mengajukan laporan pindah keluar, dia memeriksa masa berlaku pendaftaran kependudukannya.", "転出届を出すとき、住民登録の有効期限を確認した。", "てんしゅつとどけをだすとき、じゅうみんとうろくのゆうこうきげんをかくにんした。", v("転出届", "てんしゅつとどけ", "laporan pindah keluar"), v("有効期限", "ゆうこうきげん", "masa berlaku")),

  q("lesson-5", "Karena kartu identitasnya rusak, dia mengurus prosedur penerbitan ulang.", "身分証明書が壊れたため、再発行の手続きをした。", "みぶんしょうめいしょがこわれたため、さいはっこうのてつづきをした。", v("再発行する", "さいはっこうする", "menerbitkan kembali"), v("身分証明書", "みぶんしょうめいしょ", "kartu identitas")),
  q("lesson-5", "Setelah menulis formulir pernyataan, dia membayar pajak.", "申告書を書いてから、税金を納付した。", "しんこくしょをかいてから、ぜいきんをのうふした。", v("申告書", "しんこくしょ", "formulir pernyataan"), v("納付する", "のうふする", "membayar")),
  q("lesson-5", "Dia menyerahkan formulir pernikahan dan laporan perubahan alamat sekaligus.", "婚姻届と転居届を同時に提出した。", "こんいんとどけとてんきょとどけをどうじにていしゅつした。", v("婚姻届", "こんいんとどけ", "formulir pernikahan"), v("転居届", "てんきょとどけ", "laporan perubahan alamat")),
];

export { questions };