// Skenario latihan terjemahan bab 73 (Kosakata N3 15).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 73,
  level: "N3",
  title: "Kosakata N3 15: Perangkat Digital, Komunikasi, dan Media",
  patterns: [
    { key: "lesson-0", label: "Layar, baterai, pengaturan, dan penyimpanan data", grammarIndex: 0 },
    { key: "lesson-1", label: "Sinyal, komunikasi, dan koneksi", grammarIndex: 1 },
    { key: "lesson-2", label: "Perbaikan dan pengoperasian perangkat", grammarIndex: 2 },
    { key: "lesson-3", label: "Pencarian, input, dan pertukaran data", grammarIndex: 3 },
    { key: "lesson-4", label: "Audio, video, dan kualitas media", grammarIndex: 4 },
  ],
};

const questions = [
  q("lesson-0", "Karena baterainya tinggal sedikit, layarnya menjadi gelap.", "電池が少ないので、画面が暗くなった。", "でんちがすくないので、がめんがくらくなった。", v("電池", "でんち", "baterai"), v("画面", "がめん", "layar")),
  q("lesson-0", "Dia mengubah pengaturan agar fungsi itu bisa digunakan.", "機能を使えるように設定を変えた。", "きのうをつかえるようにせっていをかえた。", v("機能", "きのう", "fungsi"), v("設定", "せってい", "pengaturan")),
  q("lesson-0", "Dia mencari cara menyimpan data pada model perangkat ini.", "この機種にデータを保存する方法を調べた。", "このきしゅにでーたをほぞんするほうほうをしらべた。", v("機種", "きしゅ", "model perangkat"), v("保存", "ほぞん", "penyimpanan")),

  q("lesson-1", "Di gunung sinyalnya lemah sehingga komunikasi terputus.", "山では電波が弱く、通信が途切れた。", "やまではでんぱがよわく、つうしんがとぎれた。", v("電波", "でんぱ", "sinyal"), v("通信", "つうしん", "komunikasi")),
  q("lesson-1", "Dia menghubungkan perangkat pribadinya ke jaringan kantor.", "自分の端末を会社のネットワークに接続した。", "じぶんのたんまつをかいしゃのねっとわーくにせつぞくした。", v("端末", "たんまつ", "perangkat"), v("接続する", "せつぞくする", "menghubungkan")),
  q("lesson-1", "Sebelum rapat, semua peralatan diisi daya terlebih dahulu.", "会議の前に、すべての機器を充電しておいた。", "かいぎのまえに、すべてのききをじゅうでんしておいた。", v("機器", "きき", "peralatan"), v("充電する", "じゅうでんする", "mengisi daya")),

  q("lesson-2", "Setelah diperbaiki, komputer bisa dinyalakan lagi.", "修理したあと、パソコンが再び起動するようになった。", "しゅうりしたあと、ぱそこんがふたたびきどうするようになった。", v("修理", "しゅうり", "perbaikan"), v("起動する", "きどうする", "menyalakan")),
  q("lesson-2", "Setelah menghentikan aplikasi, dia memasang perangkat yang baru.", "アプリを停止してから、新しい機器を取り付けた。", "あぷりをていししてから、あたらしいききをとりつけた。", v("停止する", "ていしする", "menghentikan"), v("取り付ける", "とりつける", "memasang")),
  q("lesson-2", "Dia melepas bagian yang rusak lalu memutuskan membawanya untuk diperbaiki.", "故障した部分を取り外して修理に出すことにした。", "こしょうしたぶぶんをとりはずしてしゅうりにだすことにした。", v("取り外す", "とりはずす", "melepas"), v("修理", "しゅうり", "perbaikan")),

  q("lesson-3", "Lewat aplikasi berbagi, dia mengirimkan berkas kepada semua orang.", "彼は共有アプリで全員にファイルを送信した。", "かれはきょうゆうあぷりでぜんいんにふぁいるをそうしんした。", v("共有する", "きょうゆうする", "berbagi"), v("送信する", "そうしんする", "mengirimkan")),
  q("lesson-3", "Setelah menerima email, dia langsung menghapusnya.", "メールを受信したあと、すぐに削除した。", "めーるをじゅしんしたあと、すぐにさくじょした。", v("受信する", "じゅしんする", "menerima"), v("削除する", "さくじょする", "menghapus")),
  q("lesson-3", "Dia memasukkan kata kunci, mencari, lalu menyimpan data yang ditemukan.", "キーワードを入力して検索し、見つけたデータを保存した。", "きーわーどをにゅうりょくしてけんさくし、みつけたでーたをほぞんした。", v("入力する", "にゅうりょくする", "memasukkan data"), v("検索する", "けんさくする", "mencari")),

  q("lesson-4", "Video itu bagus, tetapi kualitas gambarnya buruk.", "あの映像はきれいだが、画質が悪い。", "あのえいぞうはきれいだが、がしつがわるい。", v("映像", "えいぞう", "video"), v("画質", "がしつ", "kualitas gambar")),
  q("lesson-4", "Dia merekam suara guru lalu mendengarkannya lagi nanti.", "先生の音声を録音して、後で聞き直した。", "せんせいのおんせいをろくおんして、あとでききなおした。", v("音声", "おんせい", "suara"), v("録音する", "ろくおんする", "merekam suara")),
  q("lesson-4", "Dia merekam acara TV lalu memutarnya kembali pada malam hari.", "テレビ番組を録画して、夜に再生した。", "てれびばんぐみをろくがして、よるにさいせいした。", v("録画する", "ろくがする", "merekam video"), v("再生する", "さいせいする", "memutar kembali")),
];

export { questions };