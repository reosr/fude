// Skenario latihan terjemahan bab 67 (Kosakata N3 9).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 67,
  level: "N3",
  title: "Kosakata N3 9: Kegiatan, Budaya, dan Masyarakat",
  patterns: [
    { key: "lesson-0", label: "Masyarakat dan pekerjaan", grammarIndex: 0 },
    { key: "lesson-1", label: "Budaya dan kebiasaan", grammarIndex: 1 },
    { key: "lesson-2", label: "Masyarakat, kekuasaan, dan ideologi", grammarIndex: 2 },
    { key: "lesson-3", label: "Alam, lingkungan, dan sumber daya", grammarIndex: 3 },
    { key: "lesson-4", label: "Seni, pemikiran, dan karya tulis", grammarIndex: 4 },
    { key: "lesson-5", label: "Tindakan, proses, dan waktu", grammarIndex: 5 },
    { key: "lesson-6", label: "Makanan, persediaan, dan perpindahan", grammarIndex: 6 },
    { key: "lesson-7", label: "Kata keterangan dan penghubung", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Parlemen membuat undang-undang yang melarang diskriminasi.", "議会は差別することを禁じる法律を作った。", "ぎかいはさべつすることをきんじるほうりつをつくった。", v("議会", "ぎかい", "parlemen"), v("差別する", "さべつする", "mendiskriminasi")),
  q("lesson-0", "Para petani bekerja di ladang untuk merawat tanaman pangan.", "農家は畑で作業して作物を育てている。", "のうかははたけでさぎょうしてさくもつをそだてている。", v("作業する", "さぎょうする", "bekerja"), v("作物", "さくもつ", "tanaman pangan")),

  q("lesson-1", "Dia menggubah lagu sambil duduk di meja makan.", "彼は食卓で歌を作曲していた。", "かれはしょくたくでうたをさっきょくしていた。", v("食卓", "しょくたく", "meja makan"), v("作曲する", "さっきょくする", "menggubah musik")),
  q("lesson-1", "Saya belajar tata krama di meja makan dari nenek.", "食卓での作法を祖母に教わった。", "しょくたくでのさほうをそぼにおそわった。", v("作法", "さほう", "tata krama"), v("食卓", "しょくたく", "meja makan")),

  q("lesson-2", "Pada masa itu agama menguasai kehidupan masyarakat.", "その時代、宗教が人々の生活を支配していた。", "そのじだい、しゅうきょうがひとびとのせいかつをしはいしていた。", v("宗教", "しゅうきょう", "agama"), v("支配する", "しはいする", "menguasai")),
  q("lesson-2", "Negara bagian itu mengusung prinsip pemerintahan sendiri.", "その州は自治の主義を掲げている。", "そのしゅうはじちのしゅぎをかかげている。", v("州", "しゅう", "negara bagian"), v("主義", "しゅぎ", "prinsip")),

  q("lesson-3", "Di dekat gurun, menumbuhkan rumput halaman itu sulit.", "砂漠の近くでは芝生を育てるのは難しい。", "さばくのちかくではしばふをそだてるのはむずかしい。", v("砂漠", "さばく", "gurun"), v("芝生", "しばふ", "rumput halaman")),
  q("lesson-3", "Pada pagi yang dingin, embun beku muncul di ladang, dan di kamar batu bara dibakar.", "寒い朝、畑に霜が付き、部屋では石炭を燃やした。", "さむいあさ、はたけにしもがつき、へやではせきたんをもやした。", v("霜", "しも", "embun beku"), v("石炭", "せきたん", "batu bara")),

  q("lesson-4", "Penyair itu menerbitkan buku yang merangkum puisi-puisi lama.", "その詩人が古い詩をまとめた書物を出版した。", "そのしじんがふるいうたをまとめたしょもつをしゅっぱんした。", v("詩人", "しじん", "penyair"), v("書物", "しょもつ", "buku")),
  q("lesson-4", "Aktris itu menyampaikan pemikirannya melalui film.", "その女優は映画を通して自分の思想を伝えた。", "そのじょゆうはえいがをつうしてじぶんのしそうをつたえた。", v("女優", "じょゆう", "aktris"), v("思想", "しそう", "pemikiran")),

  q("lesson-5", "Tiga tahun berlalu sejak dia meninggalkan kampung halamannya.", "彼が故郷を去ってから三年が経った。", "かれがこきょうをさってからさんねんがたった。", v("去る", "さる", "meninggalkan"), v("経つ", "たつ", "berlalu")),
  q("lesson-5", "Jumlah peserta mencapai seratus orang, tetapi dia tidak menyalahkan siapa pun.", "参加者が百人に達したが、彼は誰も責めなかった。", "さんかしゃがひゃくにんにたっしたが、かれはだれもせめなかった。", v("達する", "たっする", "mencapai"), v("責める", "せめる", "menyalahkan")),

  q("lesson-6", "Untuk perjalanan itu kami menyiapkan persediaan pangan dan makanan.", "旅行のために食糧と食物を用意した。", "りょこうのためにしょくりょうとしょくもつをよういした。", v("食糧", "しょくりょう", "persediaan pangan"), v("食物", "しょくもつ", "makanan")),
  q("lesson-6", "Sebelum pergi ke Tokyo, nenek mengemas persediaan pangan untuk saya.", "上京する前に、祖母が食糧を箱に詰めてくれた。", "じょうきょうするまえに、そぼがしょくりょうをはこにつめてくれた。", v("上京する", "じょうきょうする", "pergi ke Tokyo"), v("食糧", "しょくりょう", "persediaan pangan")),

  q("lesson-7", "Selesai lebih cepat dari rencana. Namun, waktunya masih sangat banyak.", "予定より早く終わった。だが、時間はまだたっぷりある。", "よていよりはやくおわった。だが、じかんはまだたっぷりある。", v("だが", "だが", "namun"), v("たっぷり", "たっぷり", "banyak")),
  q("lesson-7", "Baiklah, mari beralih ke soal berikutnya. Meskipun salah, jangan khawatir.", "さて、次の問題に移りましょう。たとえ間違えても気にしないでください。", "さて、つぎのもんだいにうつりましょう。たとえまちがえてもきにしないでください。", v("さて", "さて", "baiklah"), v("たとえ", "たとえ", "sekalipun")),
];

export { questions };