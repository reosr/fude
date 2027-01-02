// Skenario latihan terjemahan bab 59 (Kosakata N3 1).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 59,
  level: "N3",
  title: "Kosakata N3 1: Kehidupan dan Aktivitas",
  patterns: [
    { key: "lesson-0", label: "Perasaan dan hubungan", grammarIndex: 0 },
    { key: "lesson-1", label: "Mengenali masalah", grammarIndex: 1 },
    { key: "lesson-2", label: "Benda rumah tangga dan benda sehari-hari", grammarIndex: 2 },
    { key: "lesson-3", label: "Alam, cuaca, dan sumber daya", grammarIndex: 3 },
    { key: "lesson-4", label: "Keluarga, orang, dan makhluk hidup", grammarIndex: 4 },
    { key: "lesson-5", label: "Kegiatan, perpindahan, dan proses", grammarIndex: 5 },
    { key: "lesson-6", label: "Kesehatan, tubuh, dan layanan", grammarIndex: 6 },
    { key: "lesson-7", label: "Konsep, informasi, dan komunikasi", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Nenek menunjukkan senyuman penuh kasih sayang kepada cucunya.", "祖母は孫に愛情のこもった笑顔を見せた。", "そぼはまごにあいじょうのこもったえがおをみせた。", v("愛情", "あいじょう", "kasih sayang"), v("笑顔", "えがお", "senyuman")),
  q("lesson-0", "Saya berjabat tangan dengan orang yang baru ditemui lalu mengobrol dengan akrab.", "初対面の人と握手をして、楽しくおしゃべりした。", "しょたいめんのひととあくしゅをして、たのしくおしゃべりした。", v("握手する", "あくしゅする", "berjabat tangan"), v("おしゃべりする", "おしゃべりする", "mengobrol")),

  q("lesson-1", "Ada kesalahan pada laporan, dan ditemukan angka yang tidak normal.", "報告書に誤りがあり、異常な数値が見つかった。", "ほうこくしょにあやまりがあり、いじょうなすうちがみつかった。", v("誤り", "あやまり", "kesalahan"), v("異常", "いじょう", "tidak normal")),
  q("lesson-1", "Pabrik melanggar aturan dan mencemari sungai.", "工場が規則に違反して川を汚染した。", "こうじょうがきそくにいはんしてかわをおせんした。", v("違反する", "いはんする", "melanggar"), v("汚染する", "おせんする", "mencemari")),

  q("lesson-2", "Saya menyetrika baju lalu menjahit lubangnya.", "シャツにアイロンをかけて、穴を縫った。", "しゃつにあいろんをかけて、あなをぬった。", v("アイロン", "アイロン", "setrika listrik"), v("穴", "あな", "lubang")),
  q("lesson-2", "Saya tanpa sengaja menumpahkan minyak di atas papan.", "板の上に油をこぼしてしまった。", "いたのうえにあぶらをこぼしてしまった。", v("油", "あぶら", "minyak"), v("板", "いた", "papan")),

  q("lesson-3", "Karena badai kuat, tanaman padi tumbang.", "強い嵐で稲が倒れてしまった。", "つよいあらしでいねがたおれてしまった。", v("嵐", "あらし", "badai"), v("稲", "いね", "tanaman padi")),
  q("lesson-3", "Air mata air itu bersih dan berbuih.", "泉の水はきれいで、泡が立っていた。", "いずみのみずはきれいで、あわがたっていた。", v("泉", "いずみ", "mata air"), v("泡", "あわ", "buih")),

  q("lesson-4", "Sekeluarga pergi berkunjung ke rumah sepupu.", "一家で従兄弟の家に遊びに行った。", "いっかでいとこのいえにあそびにいった。", v("一家", "いっか", "sekeluarga"), v("従兄弟", "いとこ", "sepupu laki-laki")),
  q("lesson-4", "Di peternakan saya memberi makan sapi dan juga melihat kelinci.", "農場で牛に餌をやり、兎も見た。", "のうじょうでうしにえさをやり、うさぎもみた。", v("牛", "うし", "sapi"), v("兎", "うさぎ", "kelinci")),

  q("lesson-5", "Saya buru-buru menyeberangi jalan lalu berpindah ke tempat lain.", "急いで道路を横断して、別の場所へ移動した。", "いそいでどうろをおうだんして、べつのばしょへいどうした。", v("横断する", "おうだんする", "menyeberangi"), v("移動する", "いどうする", "berpindah")),
  q("lesson-5", "Saya mengutip data ke laporan lalu mencetaknya dengan rapi.", "レポートに資料を引用して、きれいに印刷した。", "れぽーとにしりょうをいんようして、きれいにいんさつした。", v("引用する", "いんようする", "mengutip"), v("印刷する", "いんさつする", "mencetak")),

  q("lesson-6", "Karena ada rasa sakit hebat, saya diperiksa di lembaga medis.", "ひどい痛みがあるので、医療機関で見てもらった。", "ひどいいたみがあるので、いりょうきかんでみてもらった。", v("痛み", "いたみ", "rasa sakit"), v("医療", "いりょう", "layanan medis")),
  q("lesson-6", "Setelah makan makanan bergizi, sakitnya sedikit berkurang.", "栄養のある食事をとって、痛みが少し和らいだ。", "えいようのあるしょくじをとって、いたみがすこしやわらいだ。", v("栄養", "えいよう", "gizi"), v("痛み", "いたみ", "rasa sakit")),

  q("lesson-7", "Saya menggunakan segala cara untuk menyampaikan perasaan kepada dia.", "あらゆる方法を使って、彼に気持ちを伝えた。", "あらゆるほうほうをつかって、かれにきもちをつたえた。", v("あらゆる", "あらゆる", "segala"), v("伝える", "つたえる", "menyampaikan")),
  q("lesson-7", "Saya menghafal nomor telepon lalu memberitahukannya kepada teman.", "電話番号を暗記して、友達に伝えた。", "でんわばんごうをあんきして、ともだちにつたえた。", v("暗記する", "あんきする", "menghafal"), v("伝える", "つたえる", "menyampaikan")),
];

export { questions };