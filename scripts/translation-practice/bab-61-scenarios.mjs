// Skenario latihan terjemahan bab 61 (Kosakata N3 3).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 61,
  level: "N3",
  title: "Kosakata N3 3: Konsep, Masyarakat, dan Budaya",
  patterns: [
    { key: "lesson-0", label: "Menjelaskan gagasan", grammarIndex: 0 },
    { key: "lesson-1", label: "Budaya dan seni", grammarIndex: 1 },
    { key: "lesson-2", label: "Bahasa, gagasan, dan penjelasan", grammarIndex: 2 },
    { key: "lesson-3", label: "Pembangunan, arsitektur, dan teknologi", grammarIndex: 3 },
    { key: "lesson-4", label: "Negara, pemerintahan, dan kehidupan publik", grammarIndex: 4 },
    { key: "lesson-5", label: "Kelompok, organisasi, dan interaksi sosial", grammarIndex: 5 },
    { key: "lesson-6", label: "Alam, bahan, dan keadaan fisik", grammarIndex: 6 },
    { key: "lesson-7", label: "Perasaan, keberuntungan, dan kesulitan", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Dia membedakan dua cara itu dengan contoh yang konkret.", "彼は具体的な例で二つの方法を区別した。", "かれはぐたいてきなれいでふたつのほうほうをくべつした。", v("具体", "ぐたい", "konkret"), v("区別する", "くべつする", "membedakan")),
  q("lesson-0", "Saya menghitung waktu sampai stasiun lalu membuat perkiraan.", "駅までの時間を計算して、だいたいの見当をつけた。", "えきまでのじかんをけいさんして、だいたいのけんとうをつけた。", v("計算する", "けいさんする", "menghitung"), v("見当", "けんとう", "perkiraan")),

  q("lesson-1", "Di gedung pertunjukan itu kami menyaksikan seni yang baru.", "あの劇場で新しい芸術に触れた。", "あのげきじょうであたらしいげいじゅつにふれた。", v("劇場", "げきじょう", "gedung pertunjukan"), v("芸術", "げいじゅつ", "seni")),
  q("lesson-1", "Setelah drama selesai, sutradaranya memberikan ceramah.", "劇の後で、監督が講演した。", "げきのあとで、かんとくがこうえんした。", v("劇", "げき", "drama"), v("講演する", "こうえんする", "memberikan ceramah")),

  q("lesson-2", "Dengan terus belajar ilmu bahasa, dia akhirnya bisa berbicara beberapa bahasa.", "語学の勉強を続けて、いくつかの言語を話せるようになった。", "ごがくのべんきょうをつづけて、いくつかのげんごをはなせるようになった。", v("語学", "ごがく", "studi bahasa"), v("言語", "げんご", "bahasa")),
  q("lesson-2", "Dari dua kata itu, yang disebut belakangan berasal dari peribahasa lama.", "二つの言葉のうち、後者は昔の諺から来た。", "ふたつのことばのうち、こうしゃはむかしのことわざからきた。", v("後者", "こうしゃ", "yang disebut belakangan"), v("諺", "ことわざ", "peribahasa")),

  q("lesson-3", "Perusahaan besar sedang membangun jalan tol yang baru.", "大会社が新しい高速道路を建設している。", "おおがいしゃがあたらしいこうそくどうろをけんせつしている。", v("高速", "こうそく", "kecepatan tinggi"), v("建設する", "けんせつする", "membangun")),
  q("lesson-3", "Perusahaannya membangun jembatan dan mendirikan gedung dekat stasiun.", "彼の会社は橋を建設し、駅の近くにビルを建築した。", "かれのかいしゃははしをけんせつし、えきのちかくにびるをけんちくした。", v("建設する", "けんせつする", "membangun"), v("建築する", "けんちくする", "membangun gedung")),

  q("lesson-4", "Parlemen menegaskan pentingnya konstitusi.", "国会は憲法の大切さを確認した。", "こっかいはけんぽうのたいせつさをかくにんした。", v("国会", "こっかい", "parlemen"), v("憲法", "けんぽう", "konstitusi")),
  q("lesson-4", "Rakyat berharap negaranya berkembang.", "国民は国家の発展を願っている。", "こくみんはこっかのはってんをねがっている。", v("国民", "こくみん", "rakyat"), v("国家", "こっか", "negara")),

  q("lesson-5", "Dia mengelola toko bersama anggota kelompoknya.", "彼は同じ組のメンバーと店を経営する。", "かれはおなじくみのめんばーとみせをけいえいする。", v("組", "くみ", "kelompok"), v("経営する", "けいえいする", "mengelola usaha")),
  q("lesson-5", "Dia bekerja sama dengan temannya untuk mengelola pabrik kecil.", "友人と組んで小さな工場を経営している。", "ゆうじんとくんでちいさなこうじょうをけいえいしている。", v("組む", "くむ", "membentuk kelompok"), v("経営する", "けいえいする", "mengelola usaha")),

  q("lesson-6", "Pada pagi yang dingin, es terbentuk di kolam dan asap keluar dari cerobong.", "寒い朝、池に氷が張り、煙突から煙が出た。", "さむいあさ、いけにこおりがはり、えんとつからけむりがでた。", v("氷", "こおり", "es"), v("煙", "けむり", "asap")),
  q("lesson-6", "Karena udara dingin, ladang gandum membeku.", "寒さで小麦の畑が凍ってしまった。", "さむさでこむぎのはたけがこおってしまった。", v("小麦", "こむぎ", "gandum"), v("凍る", "こおる", "membeku")),

  q("lesson-7", "Dia terus menanggung rasa sakit dan kesulitan.", "彼は苦痛と困難に耐え続けた。", "かれはくつうとこんなんにたえつづけた。", v("苦痛", "くつう", "rasa sakit"), v("困難", "こんなん", "kesulitan")),
  q("lesson-7", "Keberuntungan itu membawa kebahagiaan untuknya.", "その幸運が彼に幸福をもたらした。", "そのこううんがかれにこうふくをもたらした。", v("幸運", "こううん", "keberuntungan"), v("幸福", "こうふく", "kebahagiaan")),
];

export { questions };