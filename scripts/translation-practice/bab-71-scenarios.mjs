// Skenario latihan terjemahan bab 71 (Kosakata N3 13).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 71,
  level: "N3",
  title: "Kosakata N3 13: Tubuh, Lingkungan, dan Hubungan Sosial",
  patterns: [
    { key: "lesson-0", label: "Tubuh dan kesehatan", grammarIndex: 0 },
    { key: "lesson-1", label: "Pertanian dan kehidupan pedesaan", grammarIndex: 1 },
    { key: "lesson-2", label: "Alam, lingkungan, dan perubahan", grammarIndex: 2 },
    { key: "lesson-3", label: "Tindakan, pekerjaan, dan pengelolaan benda", grammarIndex: 3 },
    { key: "lesson-4", label: "Perasaan, sikap, dan hubungan", grammarIndex: 4 },
    { key: "lesson-5", label: "Komunikasi, perdebatan, dan tren", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Dokter mengoperasi jantung pasien.", "医者は患者の心臓を手術した。", "いしゃはかんじゃのしんぞうをしゅじゅつした。", v("心臓", "しんぞう", "jantung"), v("手術する", "しゅじゅつする", "melakukan operasi")),
  q("lesson-0", "Setelah jatuh, tulang di dadanya terasa sakit.", "転んでから、胸の骨が痛む。", "ころんでから、むねのほねがいたむ。", v("胸", "むね", "dada"), v("骨", "ほね", "tulang")),
  q("lesson-0", "Sebelum operasi perutnya, dia merasa gugup.", "腹の手術をする前に、彼は緊張していた。", "はらのしゅじゅつをするまえに、かれはきんちょうしていた。", v("腹", "はら", "perut"), v("手術する", "しゅじゅつする", "melakukan operasi")),

  q("lesson-1", "Keluarga petani itu memiliki ladang yang luas di padang.", "あの農家は原に広い畑を持っている。", "あののうかははらにひろいはたけをもっている。", v("農家", "のうか", "keluarga petani"), v("原", "はら", "padang")),
  q("lesson-1", "Para petani mengunjungi keluarga petani itu lalu mendengarkan ceritanya.", "農民たちは農家を訪ねて話を聞いた。", "のうみんたちはのうかをたずねてはなしをきいた。", v("農民", "のうみん", "petani"), v("農家", "のうか", "keluarga petani")),

  q("lesson-2", "Di tepi teluk, abu gunung berapi menumpuk.", "湾の岸に火山の灰が積もった。", "わんのきしにかざんのはいがつもった。", v("湾", "わん", "teluk"), v("灰", "はい", "abu")),
  q("lesson-2", "Nyala api membesar dan kayu-kayu terbakar hebat.", "炎が上がり、木が激しく燃えている。", "ほのおがあがり、きがはげしくもえている。", v("炎", "ほのお", "nyala api"), v("燃える", "もえる", "terbakar")),
  q("lesson-2", "Debu menempel pada bulu burung.", "鳥の羽に埃がついた。", "とりのはねにほこりがついた。", v("羽", "はね", "bulu"), v("埃", "ほこり", "debu")),

  q("lesson-3", "Setelah menyisakan sedikit makanan, dia mengantar nenek dengan mobil.", "食事を少し残したあと、祖母を車に乗せて送った。", "しょくじをすこしのこしたあと、そぼをくるまにのせておくった。", v("残す", "のこす", "menyisakan"), v("乗せる", "のせる", "membawa penumpang")),
  q("lesson-3", "Dia menopang atap dengan tiang lalu memasang kain di dinding.", "柱で屋根を支え、壁に布を張った。", "はしらでやねをささえ、かべにぬのをはった。", v("支える", "ささえる", "menopang"), v("張る", "はる", "memasang")),
  q("lesson-3", "Dia merobek kertas, membaginya menjadi dua, lalu tanpa sengaja memecahkan mangkuk.", "紙を破って二つに分け、誤って茶碗を割った。", "かみをやぶってふたつにわけ、あやまってちゃわんをわった。", v("破る", "やぶる", "merobek"), v("割る", "わる", "memecahkan")),

  q("lesson-4", "Mendengar kabar yang menggembirakan, ibu tersenyum dengan perasaan senang.", "喜びの知らせに、愉快な気持ちで母は微笑んだ。", "よろこびのしらせに、ゆかいなきもちではははほほえんだ。", v("喜び", "よろこび", "kegembiraan"), v("微笑む", "ほほえむ", "tersenyum")),
  q("lesson-4", "Bahkan setelah perpisahan yang lama, dia tidak kehilangan kebanggaannya.", "長い別れの後でも、彼は誇りを失わなかった。", "ながいわかれのあとでも、かれはほこりをうしなわなかった。", v("別れ", "わかれ", "perpisahan"), v("誇り", "ほこり", "kebanggaan")),

  q("lesson-5", "Karena saling mengucapkan hinaan, keduanya berdebat lama.", "悪口を言い合って、二人は長く論争した。", "わるくちをいいあって、ふたりはながくろんそうした。", v("悪口", "わるくち", "hinaan"), v("論争する", "ろんそうする", "berdebat")),
  q("lesson-5", "Ketika pakaian baru menjadi populer, para pelanggan berdebat tentang baik buruknya.", "新しい服が流行すると、客たちがその良し悪しで論争した。", "あたらしいふくがりゅうこうすると、きゃくたちがそのよしあしでろんそうした。", v("流行する", "りゅうこうする", "menjadi populer"), v("論争する", "ろんそうする", "berdebat")),
];

export { questions };