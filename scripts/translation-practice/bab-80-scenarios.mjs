// Skenario latihan terjemahan bab 80 (Kosakata N3 22).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 80,
  level: "N3",
  title: "Kosakata N3 22: Berita, Jurnalistik, dan Penerbitan",
  patterns: [
    { key: "lesson-0", label: "Pemberitaan, laporan, dan media massa", grammarIndex: 0 },
    { key: "lesson-1", label: "Peliputan dan sumber informasi", grammarIndex: 1 },
    { key: "lesson-2", label: "Penerbitan dan penyuntingan", grammarIndex: 2 },
    { key: "lesson-3", label: "Terbitan berkala dan susunan tulisan", grammarIndex: 3 },
    { key: "lesson-4", label: "Pembaca dan penyebaran tulisan", grammarIndex: 4 },
    { key: "lesson-5", label: "Penyiaran, pengumuman, dan distribusi konten", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Perusahaan surat kabar itu memberitakan insiden tersebut dengan cepat.", "その新聞社は事件をすぐに報道した。", "そのしんぶんしゃはじけんをすぐにほうどうした。", v("新聞社", "しんぶんしゃ", "perusahaan surat kabar"), v("報道する", "ほうどうする", "memberitakan")),
  q("lesson-0", "Lembaga media massa melaporkan hasil penyelidikan kepada masyarakat.", "報道機関が調査の結果を報告した。", "ほうどうきかんがちょうさのけっかをほうこくした。", v("報道機関", "ほうどうきかん", "lembaga media massa"), v("報告", "ほうこく", "laporan")),
  q("lesson-0", "Surat kabar memberitakan bencana itu, dan pemberitaannya menuai kritik.", "新聞が災害を報道し、その報道に批判が集まった。", "しんぶんがさいがいをほうどうし、そのほうどうにひはんがあつまった。", v("報道する", "ほうどうする", "memberitakan"), v("報道", "ほうどう", "pemberitaan")),

  q("lesson-1", "Wartawan melakukan peliputan di lokasi dan memastikan sumber informasinya.", "記者は現場で取材し、情報源を確かめた。", "きしゃはげんばでしゅざいし、じょうほうげんをたしかめた。", v("取材する", "しゅざいする", "melakukan peliputan"), v("情報源", "じょうほうげん", "sumber informasi")),
  q("lesson-1", "Berita kilat itu ditulis langsung oleh penulis artikel tersebut.", "速報の記事は筆者が直接書いた。", "そくほうのきじはひっしゃがちょくせつかいた。", v("速報", "そくほう", "berita kilat"), v("筆者", "ひっしゃ", "penulis tulisan")),

  q("lesson-2", "Editor memeriksa naskah yang dikirim penulis.", "編集者は届いた原稿に目を通した。", "へんしゅうしゃはとどいたげんこうにめをとおした。", v("編集者", "へんしゅうしゃ", "editor"), v("原稿", "げんこう", "naskah")),
  q("lesson-2", "Penerbit memutuskan akan menerbitkan buku itu bulan depan.", "出版社は来月、その書籍を出版すると決めた。", "しゅっぱんしゃはらいげつ、そのしょせきをしゅっぱんするときめた。", v("出版社", "しゅっぱんしゃ", "penerbit"), v("出版", "しゅっぱん", "penerbitan")),
  q("lesson-2", "Sebelum menyunting naskah, dia berkonsultasi dengan penerbit.", "原稿を編集する前に、出版社に相談した。", "げんこうをへんしゅうするまえに、しゅっぱんしゃにそうだんした。", v("編集する", "へんしゅうする", "menyunting"), v("出版社", "しゅっぱんしゃ", "penerbit")),

  q("lesson-3", "Majalah mingguan baru itu mulai diterbitkan bulan ini.", "新しい週刊誌が今月から発行された。", "あたらしいしゅうかんしがこんげつからはっこうされた。", v("週刊誌", "しゅうかんし", "majalah mingguan"), v("発行", "はっこう", "penerbitan terbitan")),
  q("lesson-3", "Judul beritanya menjadi bahan pembicaraan, dan liputan khususnya menjadi seri tiga kali.", "見出しが話題になり、その特集は三回の連載になった。", "みだしがわだいになり、そのとくしゅうはさんかいのれんさいになった。", v("見出し", "みだし", "judul berita"), v("連載", "れんさい", "seri tulisan")),

  q("lesson-4", "Artikel yang dimuat di majalah itu menuai pendapat dari pembaca.", "雑誌に掲載された記事に、読者から意見が届いた。", "ざっしにけいさいされたきじに、どくしゃからいけんがとどいた。", v("掲載する", "けいさいする", "memuat"), v("読者", "どくしゃ", "pembaca")),
  q("lesson-4", "Dia mengirim tulisannya ke media lalu menyebarkan informasi itu melalui internet.", "彼は記事を投稿し、インターネットで情報を発信した。", "かれはきじをとうこうし、いんたーねっとでじょうほうをはっしんした。", v("投稿する", "とうこうする", "mengirim tulisan"), v("発信する", "はっしんする", "menyebarkan informasi")),
  q("lesson-4", "Melalui artikel yang dikirim, pemikirannya disampaikan kepada banyak orang.", "投稿した記事を通じて、彼の考えが多くの人に伝達された。", "とうこうしたきじをつうじて、かれのかんがえがおおくのひとにでんたつされた。", v("投稿する", "とうこうする", "mengirim tulisan"), v("伝達する", "でんたつする", "menyampaikan")),

  q("lesson-5", "Stasiun penyiaran itu menyiarkan kabar penting pada malam hari.", "その放送局は夜、大切なお知らせを放送した。", "そのほうそうきょくはよる、たいせつなおしらせをほうそうした。", v("放送局", "ほうそうきょく", "stasiun penyiaran"), v("放送する", "ほうそうする", "menyiarkan")),
  q("lesson-5", "Setelah pengumuman program dipasang, distribusi kepada pemirsa dimulai.", "番組の掲示が出てから、視聴者への配信が始まった。", "ばんぐみのけいじがでてから、しちょうしゃへのはいしんがはじまった。", v("掲示", "けいじ", "pengumuman tertempel"), v("配信する", "はいしんする", "mendistribusikan")),
];

export { questions };