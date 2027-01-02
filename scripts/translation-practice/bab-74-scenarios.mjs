// Skenario latihan terjemahan bab 74 (Kosakata N3 16).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 74,
  level: "N3",
  title: "Kosakata N3 16: Seni, Pertunjukan, Pameran, dan Olahraga",
  patterns: [
    { key: "lesson-0", label: "Festival, pertunjukan musik, dan penyelenggaraan acara", grammarIndex: 0 },
    { key: "lesson-1", label: "Dunia hiburan dan orang-orang di panggung", grammarIndex: 1 },
    { key: "lesson-2", label: "Karya seni, penampilan, dan dokumentasi", grammarIndex: 2 },
    { key: "lesson-3", label: "Penonton, atlet, dan hasil kompetisi", grammarIndex: 3 },
    { key: "lesson-4", label: "Cabang olahraga dan keikutsertaan dalam kompetisi", grammarIndex: 4 },
    { key: "lesson-5", label: "Penilaian, perolehan poin, dan penghargaan", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Di festival budaya sekolah, band tampil membawakan musik.", "学校の文化祭で、バンドが演奏を披露した。", "がっこうのぶんかさいで、ばんどがえんそうをひろうした。", v("文化祭", "ぶんかさい", "festival budaya"), v("演奏", "えんそう", "pertunjukan musik")),
  q("lesson-0", "Di depan tempat acara, tiket masuk dijual.", "会場の前で入場券を売っていた。", "かいじょうのまえでにゅうじょうけんをうっていた。", v("会場", "かいじょう", "tempat acara"), v("入場券", "にゅうじょうけん", "tiket masuk")),
  q("lesson-0", "Dia menerima suvenir di tempat acara.", "会場で記念品をもらった。", "かいじょうできねんひんをもらった。", v("記念品", "きねんひん", "suvenir"), v("会場", "かいじょう", "tempat acara")),

  q("lesson-1", "Dia aktif sebagai aktor dalam pekerjaan dunia hiburan.", "彼は芸能の仕事で役者として活躍している。", "かれはげいのうのしごとでやくしゃとしてかつやくしている。", v("芸能", "げいのう", "dunia hiburan"), v("役者", "やくしゃ", "aktor")),
  q("lesson-1", "Akting para aktor yang tampil di drama itu luar biasa.", "ドラマに出演する役者たちの演技が素晴らしかった。", "どらまにしゅつえんするやくしゃたちのえんぎがすばらしかった。", v("出演する", "しゅつえんする", "tampil"), v("演技", "えんぎ", "akting")),
  q("lesson-1", "Orang yang memandu acara di program TV itu memperkenalkan para pengisi acara.", "テレビ番組で司会する人は、出演者を紹介した。", "てれびばんぐみでしかいするひとは、しゅつえんしゃをしょうかいした。", v("司会する", "しかいする", "memandu acara"), v("出演者", "しゅつえんしゃ", "pengisi acara")),

  q("lesson-2", "Pengunjung mengapresiasi lukisan yang dipamerkan di ruangan itu.", "来場者はその部屋に展示された絵画を鑑賞した。", "らいじょうしゃはそのへやにてんじされたかいがをかんしょうした。", v("展示する", "てんじする", "memamerkan"), v("鑑賞する", "かんしょうする", "mengapresiasi")),
  q("lesson-2", "Saat memotret karya yang dipamerkan, diperlukan izin.", "展示する作品を撮影するとき、許可が必要だ。", "てんじするさくひんをさつえいするとき、きょかがひつようだ。", v("展示する", "てんじする", "memamerkan"), v("撮影する", "さつえいする", "memotret")),
  q("lesson-2", "Penonton mengapresiasi pertunjukan musik sambil memotret.", "観客は撮影しながら演奏を鑑賞した。", "かんきゃくはさつえいしながらえんそうをかんしょうした。", v("撮影する", "さつえいする", "memotret"), v("鑑賞する", "かんしょうする", "mengapresiasi")),

  q("lesson-3", "Penonton menyaksikan penampilan para atlet dari tribun.", "観客はスタンドから選手の演技を観覧した。", "かんきゃくはすたんどからせんしゅのえんぎをかんらんした。", v("観覧する", "かんらんする", "menyaksikan"), v("選手", "せんしゅ", "atlet")),
  q("lesson-3", "Kami menonton pertandingan sepak bola dan merayakan kemenangan juara tim.", "サッカーの試合を観戦し、チームの優勝を喜んだ。", "さっかーのしあいをかんせんし、ちーむのゆうしょうをよろこんだ。", v("観戦する", "かんせんする", "menonton pertandingan"), v("優勝", "ゆうしょう", "juara")),

  q("lesson-4", "Cabang olahraga itu diadakan di stadion yang baru.", "その競技は新しい競技場で行われた。", "そのきょうぎはあたらしいきょうぎじょうでおこなわれた。", v("競技", "きょうぎ", "cabang olahraga"), v("競技場", "きょうぎじょう", "stadion")),
  q("lesson-4", "Dia ikut bertanding di nomor andalannya dan bertanding melawan lawan yang kuat.", "彼は得意な種目に出場し、強い相手と対戦した。", "かれはとくいなしゅもくにしゅつじょうし、つよいあいてとたいせんした。", v("出場する", "しゅつじょうする", "ikut bertanding"), v("対戦する", "たいせんする", "bertanding melawan")),

  q("lesson-5", "Para juri menilai dengan teliti karya yang terkumpul.", "審査員が集まった作品を丁寧に審査した。", "しんさいんがあつまったさくひんをていねいにしんさした。", v("審査員", "しんさいん", "juri"), v("審査する", "しんさする", "menilai")),
  q("lesson-5", "Karena poin tim sedikit, pelatih menyemangati para pemain.", "監督はチームの得点が少ないので、選手を励ました。", "かんとくはちーむのとくてんがすくないので、せんしゅをはげました。", v("監督", "かんとく", "pelatih"), v("得点", "とくてん", "poin")),
  q("lesson-5", "Penyelenggara memberi penghargaan kepada atlet juara lalu menyerahkan hadiahnya.", "主催者は優勝した選手を表彰し、賞を渡した。", "しゅさいしゃはゆうしょうしたせんしゅをひょうしょうし、しょうをわたした。", v("表彰する", "ひょうしょうする", "memberi penghargaan"), v("賞", "しょう", "hadiah")),
];

export { questions };