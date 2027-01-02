// Skenario latihan terjemahan bab 76 (Kosakata N3 18).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 76,
  level: "N3",
  title: "Kosakata N3 18: Konstruksi, Arsitektur, dan Properti",
  patterns: [
    { key: "lesson-0", label: "Perencanaan bangunan dan area konstruksi", grammarIndex: 0 },
    { key: "lesson-1", label: "Struktur bangunan dan bahan konstruksi", grammarIndex: 1 },
    { key: "lesson-2", label: "Renovasi, perbaikan, dan pelaksanaan proyek", grammarIndex: 2 },
    { key: "lesson-3", label: "Properti sewaan dan pindah tempat tinggal", grammarIndex: 3 },
    { key: "lesson-4", label: "Instalasi air dan perlindungan bangunan", grammarIndex: 4 },
    { key: "lesson-5", label: "Ketahanan gempa dan perubahan bangunan", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Arsitek berlisensi memeriksa gambar rancangan sebelum pekerjaan konstruksi.", "建築士は工事の前に設計図を確かめた。", "けんちくしはこうじのまえにせっけいずをたしかめた。", v("建築士", "けんちくし", "arsitek berlisensi"), v("設計図", "せっけいず", "gambar rancangan")),
  q("lesson-0", "Lahan itu luas dan cocok untuk pembangunan gedung.", "あの敷地は広く、建築に適している。", "あのしきちはひろく、けんちくにてきしている。", v("敷地", "しきち", "lahan"), v("建築", "けんちく", "pembangunan gedung")),
  q("lesson-0", "Pekerjaan konstruksi baru dimulai setelah lahan dirapikan.", "敷地を整えてから、やっと工事を始めた。", "しきちをととのえてから、やっとこうじをはじめた。", v("工事", "こうじ", "pekerjaan konstruksi"), v("敷地", "しきち", "lahan")),

  q("lesson-1", "Tiang yang tebal menopang balok penyangga yang berat.", "太い柱が重い梁をしっかり支えている。", "ふといはしらがおもいはりをしっかりささえている。", v("柱", "はしら", "tiang"), v("梁", "はり", "balok penyangga")),
  q("lesson-1", "Sebagai bahan bangunan, kayu dipilih karena efek isolasi panasnya tinggi.", "建材として、断熱の効果が高い木が選ばれた。", "けんざいとして、だんねつのこうかがたかいきがえらばれた。", v("建材", "けんざい", "bahan bangunan"), v("断熱", "だんねつ", "isolasi panas")),
  q("lesson-1", "Dinding kedap suara dibuat dari bahan bangunan khusus.", "防音の壁は特別な建材で作られている。", "ぼうおんのかべはとくべつなけんざいでつくられている。", v("防音", "ぼうおん", "kedap suara"), v("建材", "けんざい", "bahan bangunan")),

  q("lesson-2", "Kami meminta kontraktor lokal untuk membangun ulang rumah lama itu.", "古い家の改築を工務店に頼んだ。", "ふるいえのかいちくをこうむてんにたのんだ。", v("改築する", "かいちくする", "membangun ulang"), v("工務店", "こうむてん", "kontraktor lokal")),
  q("lesson-2", "Sambil merenovasi tampilan toko lama, dia memperbaiki bagian yang rusak.", "古い店を改装しながら、壊れた部分を修繕した。", "ふるいみせをかいそうしながら、こわれたぶぶんをしゅうぜんした。", v("改装する", "かいそうする", "merenovasi"), v("修繕する", "しゅうぜんする", "memperbaiki")),
  q("lesson-2", "Setelah renovasi selesai, kontraktor melaksanakan pekerjaan konstruksi sesuai rencana.", "改装が終わったあと、工務店が計画どおり工事を施工した。", "かいそうがおわったあと、こうむてんがけいかくどおりこうじをせこうした。", v("施工する", "せこうする", "melaksanakan pekerjaan konstruksi"), v("工務店", "こうむてん", "kontraktor")),

  q("lesson-3", "Dia mengunjungi perusahaan properti untuk mencari rumah sewaan.", "彼は賃貸の家を探すため、不動産の会社を訪ねた。", "かれはちんたいのいえをさがすため、ふどうさんのかいしゃをおとずれた。", v("賃貸", "ちんたい", "sewaan"), v("不動産", "ふどうさん", "properti")),
  q("lesson-3", "Sebelum pindah, dia membayar uang jaminan sewa kepada perusahaan pengelola.", "引っ越す前に、管理会社に敷金を払った。", "ひっこすまえに、かんりがいしゃにしききんをはらった。", v("引っ越す", "ひっこす", "pindah rumah"), v("敷金", "しききん", "uang jaminan sewa")),

  q("lesson-4", "Karena ada kebocoran air, instalasi pipa di dapur diperiksa.", "水漏れがあったので、台所の配管を調べてもらった。", "みずもれがあったので、だいどころのはいかをしらべてもらった。", v("水漏れ", "みずもれ", "kebocoran air"), v("配管", "はいかん", "instalasi pipa")),
  q("lesson-4", "Saluran pembuangan bermasalah, dan penyediaan air panas juga tidak bisa dipakai.", "排水の調子が悪く、給湯も使えなかった。", "はいすいのちょうしがわるく、きゅうとうもつかえなかった。", v("排水", "はいすい", "saluran pembuangan"), v("給湯", "きゅうとう", "penyediaan air panas")),

  q("lesson-5", "Bangunan tua itu tidak tahan gempa, jadi dikhawatirkan runtuh.", "古い建物は耐震に問題があり、倒壊するおそれがある。", "ふるいたてものはたいしんにもんだいがあり、とうかいするおそれがある。", v("耐震", "たいしん", "ketahanan gempa"), v("倒壊する", "とうかいする", "runtuh")),
  q("lesson-5", "Setelah pekerjaan instalasi listrik selesai, mereka memperluas bangunan.", "電気工事が終わってから、建物を増築することにした。", "でんきこうじがおわってから、たてものをぞうちくすることにした。", v("電気工事", "でんきこうじ", "pekerjaan instalasi listrik"), v("増築する", "ぞうちくする", "memperluas bangunan")),
  q("lesson-5", "Daripada memperluas, kami memilih membangun kembali dengan mengganti rumah lama.", "増築するよりも、古い家を建て替えることにした。", "ぞうちくするよりも、ふるいえをたてかえることにした。", v("建て替える", "たてかえる", "membangun kembali"), v("増築する", "ぞうちくする", "memperluas bangunan")),
];

export { questions };