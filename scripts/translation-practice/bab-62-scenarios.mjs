// Skenario latihan terjemahan bab 62 (Kosakata N3 4).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 62,
  level: "N3",
  title: "Kosakata N3 4: Pendidikan, Pekerjaan, dan Kehidupan",
  patterns: [
    { key: "lesson-0", label: "Pekerjaan dan pembayaran", grammarIndex: 0 },
    { key: "lesson-1", label: "Warga, kesehatan, dan kualitas hidup", grammarIndex: 1 },
    { key: "lesson-2", label: "Kesehatan, tubuh, dan pemeriksaan", grammarIndex: 2 },
    { key: "lesson-3", label: "Pendidikan, bimbingan, dan masa depan", grammarIndex: 3 },
    { key: "lesson-4", label: "Makanan, konsumsi, dan kebutuhan sehari-hari", grammarIndex: 4 },
    { key: "lesson-5", label: "Masyarakat, tempat tinggal, dan layanan", grammarIndex: 5 },
    { key: "lesson-6", label: "Hubungan, kepercayaan, dan sikap", grammarIndex: 6 },
    { key: "lesson-7", label: "Istilah, penghubung, dan penekanan", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Tunjangan yang diberikan berbeda-beda menurut profesinya.", "職業によって支給される手当が違う。", "しょくぎょうによってしきゅうされるてあてがちがう。", v("職業", "しょくぎょう", "profesi"), v("支給する", "しきゅうする", "memberikan tunjangan")),
  q("lesson-0", "Karena pembayaran sewa mahal, bulan ini saya mengeluarkan uang lebih banyak.", "家賃の支払が高いので、今月は余分にお金を支出した。", "やちんのしはらいがたかいので、こんげつはよぶんにおかねをししゅつした。", v("支払", "しはらい", "pembayaran"), v("支出する", "ししゅつする", "mengeluarkan uang")),

  q("lesson-1", "Penduduk menolak pembangunan perumahan baru.", "住民は新しい住宅の建設に反対している。", "じゅうみんはあたらしいじゅうたくのけんせつにはんたいしている。", v("住民", "じゅうみん", "penduduk"), v("住宅", "じゅうたく", "perumahan")),
  q("lesson-1", "Dia tidur cepat dan cukup tidur, lalu paginya makan ikan segar.", "早く寝て睡眠をしっかり取り、朝は新鮮な魚を食べた。", "はやくねてすいみんをしっかりとり、あさはしんせんなさかなをたべた。", v("睡眠", "すいみん", "tidur"), v("新鮮", "しんせん", "segar")),

  q("lesson-2", "Saraf di otak melemah jika kekurangan oksigen.", "脳の神経は酸素が足りないと弱る。", "のうのしんけいはさんそがたりないとよわる。", v("神経", "しんけい", "saraf"), v("酸素", "さんそ", "oksigen")),
  q("lesson-2", "Dokter memeriksa saraf pasien dengan teliti.", "医者は患者の神経を詳しく診察した。", "いしゃはかんじゃのしんけいをくわしくしんさつした。", v("診察する", "しんさつする", "memeriksa pasien"), v("神経", "しんけい", "saraf")),

  q("lesson-3", "Berkat beasiswa, dia bisa melanjutkan ke fakultas yang diimpikannya.", "奨学金のおかげで、彼は希望の学部に進学できた。", "しょうがくきんのおかげで、かれはきぼうのがくぶにしんがくできた。", v("奨学金", "しょうがくきん", "beasiswa"), v("進学する", "しんがくする", "melanjutkan pendidikan")),
  q("lesson-3", "Guru membimbingnya lalu merekomendasikan dia ke perusahaan.", "先生が彼を指導し、会社に推薦した。", "せんせいがかれをしどうし、かいしゃにすいせんした。", v("指導する", "しどうする", "membimbing"), v("推薦する", "すいせんする", "merekomendasikan")),

  q("lesson-4", "Rakyat banyak mengonsumsi produk makanan impor.", "国民は輸入された食品を多く消費している。", "こくみんはゆにゅうされたしょくひんをおおくしょうひしている。", v("食品", "しょくひん", "produk pangan"), v("消費する", "しょうひする", "mengonsumsi")),
  q("lesson-4", "Karena konsumsi meningkat, persediaan makanan di rumah berkurang.", "消費が増えたため、家の食料が少なくなった。", "しょうひがふえたため、いえのしょくりょうがすくなくなった。", v("食料", "しょくりょう", "persediaan makanan"), v("消費する", "しょうひする", "konsumsi")),

  q("lesson-5", "Di sekitar ibu kota, permintaan perumahan tinggi.", "首都の周囲では住宅の需要が高い。", "しゅとのしゅういではじゅうたくのじゅようがたかい。", v("周囲", "しゅうい", "sekitar"), v("首都", "しゅと", "ibu kota")),
  q("lesson-5", "Karena wisatawan asing mulai menginap di kota ini, permintaan hotel pun naik.", "外国人客がこの町に宿泊するようになり、ホテルの需要が伸びた。", "がいこくじんきゃくがこのまちにしゅくはくするようになり、ほてるのじゅようがのびた。", v("宿泊する", "しゅくはくする", "menginap"), v("需要", "じゅよう", "permintaan")),

  q("lesson-6", "Karena dia jujur, semua orang memercayainya.", "彼は正直なので、みんなに信用されている。", "かれはしょうじきなので、みんなにしんようされている。", v("正直", "しょうじき", "jujur"), v("信用する", "しんようする", "memercayai")),
  q("lesson-6", "Saya percaya pada sahabat karib saya dan menaruh kepercayaan penuh padanya.", "私は親友を信じ、心から信頼している。", "わたしはしんゆうをしんじ、こころからしんらいしている。", v("親友", "しんゆう", "sahabat karib"), v("信頼する", "しんらいする", "menaruh kepercayaan")),

  q("lesson-7", "Jalan ini sempit dan terlebih lagi gelap. Oleh karena itu, berbahaya di malam hari.", "この道は狭く、しかも暗い。したがって、夜は危ない。", "このみちはせまく、しかもくらい。したがって、よるはあぶない。", v("しかも", "しかも", "terlebih lagi"), v("したがって", "したがって", "oleh karena itu")),
  q("lesson-7", "Itu tergantung pada situasi, dan terlebih lagi waktunya juga terbatas.", "それは状況次第で、しかも時間も限られている。", "それはじょうきょうしだいで、しかもじかんもかぎられている。", v("次第", "しだい", "bergantung pada"), v("しかも", "しかも", "terlebih lagi")),
];

export { questions };