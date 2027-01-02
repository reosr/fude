// Skenario latihan terjemahan bab 65 (Kosakata N3 7).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 65,
  level: "N3",
  title: "Kosakata N3 7: Pekerjaan, Ekspresi, dan Informasi",
  patterns: [
    { key: "lesson-0", label: "Aktivitas dan proses kerja", grammarIndex: 0 },
    { key: "lesson-1", label: "Penilaian dan suasana", grammarIndex: 1 },
    { key: "lesson-2", label: "Gerakan, tindakan, dan perubahan posisi", grammarIndex: 2 },
    { key: "lesson-3", label: "Menyusun, merangkum, dan menjelaskan informasi", grammarIndex: 3 },
    { key: "lesson-4", label: "Jumlah, ukuran, dan perbandingan", grammarIndex: 4 },
    { key: "lesson-5", label: "Keadaan, penampilan, dan suasana", grammarIndex: 5 },
    { key: "lesson-6", label: "Pekerjaan, kegiatan, dan hasil", grammarIndex: 6 },
    { key: "lesson-7", label: "Ekspresi spontan dan tingkat intensitas", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Dia ingin mengembangkan bakatnya sendiri.", "彼は自分の才能を伸ばしたいと望んでいる。", "かれはじぶんのさいのうをのばしたいとのぞんでいる。", v("望む", "のぞむ", "menginginkan"), v("伸ばす", "のばす", "mengembangkan")),
  q("lesson-0", "Saya berdiskusi dengan anggota lain lalu menghitung waktu yang dibutuhkan untuk persiapan.", "メンバーと話し合い、準備にかかる時間を計った。", "めんばーとはなしあい、じゅんびにかかるじかんをはかった。", v("話し合う", "はなしあう", "berdiskusi"), v("計る", "はかる", "mengukur")),

  q("lesson-1", "Dia menyangkal kecurigaan itu, tetapi posisinya sulit dinilai.", "彼はその疑いを否定したが、立場は微妙だった。", "かれはそのうたがいをひていしたが、たちばはびみょうだった。", v("否定する", "ひていする", "menyangkal"), v("微妙", "びみょう", "halus/samar")),
  q("lesson-1", "Suasana kantor membuat semua orang diperlakukan secara setara.", "会社の雰囲気は、誰もが平等に扱われるものだった。", "かいしゃのふんいきは、だれもがびょうどうにあつかわれるものだった。", v("雰囲気", "ふんいき", "suasana"), v("平等", "びょうどう", "setara")),

  q("lesson-2", "Setelah menarik tambang itu, dia tiba-tiba melepaskan tangannya.", "彼はロープを引っ張ったあと、急に手を放してしまった。", "かれはろーぷをひっぱったあと、きゅうにてをはなしてしまった。", v("引っ張る", "ひっぱる", "menarik"), v("放す", "はなす", "melepaskan")),
  q("lesson-2", "Dia memisahkan kedua kursi lalu duduk di tempat yang agak menjauh.", "彼は二つの椅子を離して、少し離れた場所に座った。", "かれはふたつのいすをはなして、すこしはなれたばしょにすわった。", v("離す", "はなす", "memisahkan"), v("離れる", "はなれる", "terpisah")),

  q("lesson-3", "Agar laporannya singkat, dia menghilangkan bagian yang tidak perlu.", "レポートを短くするため、不要な部分を省いた。", "れぽーとをみじかくするため、ふようなぶぶんをはぶいた。", v("省く", "はぶく", "menghilangkan"), v("部分", "ぶぶん", "bagian")),
  q("lesson-3", "Tabel itu mengandung semua data penjualan bulan ini.", "あの表には今月の売上データがすべて含まれている。", "あのひょうにはこんげつのうりあげでーたがすべてふくまれている。", v("表", "ひょう", "tabel"), v("含む", "ふくむ", "mencakup")),

  q("lesson-4", "Untuk memperlebar jalan raya itu dibutuhkan biaya yang sangat besar.", "道路の幅を広げるには莫大な費用がかかる。", "どうろのはばをひろげるにはばくだいなひようがかかる。", v("幅", "はば", "lebar"), v("莫大", "ばくだい", "sangat besar")),
  q("lesson-4", "Jika dirata-ratakan, pengeluaran bulanannya menjadi jumlah yang sangat besar.", "平均すると、月の支出は莫大な額になる。", "へいきんすると、つきのししゅつはばくだいながくになる。", v("平均する", "へいきんする", "merata-ratakan"), v("莫大", "ばくだい", "sangat besar")),

  q("lesson-5", "Pada adegan terakhir film itu, pakaian tokoh utamanya sangat berkesan.", "映画の最後の場面では、主役の服装が印象的だった。", "えいがのさいごのばめんでは、しゅやくのふくそうがいんしょうてきだった。", v("場面", "ばめん", "adegan"), v("服装", "ふくそう", "pakaian")),
  q("lesson-5", "Biasanya dia sibuk, tetapi hari ini dia menikmati pemandangan gunung.", "普段は忙しいが、今日は山の風景を楽しんだ。", "ふだんはいそがしいが、きょうはやまのふうけいをたのしんだ。", v("普段", "ふだん", "biasanya"), v("風景", "ふうけい", "pemandangan")),

  q("lesson-6", "Peneliti menemukan fungsi enzim yang baru.", "研究者が新しい酵素の働きを発見した。", "けんきゅうしゃがあたらしいこうそのはたらきをはっけんした。", v("発見する", "はっけんする", "menemukan"), v("働き", "はたらき", "fungsi")),
  q("lesson-6", "Toko itu menjual barang palsu dan terlibat kecurangan.", "あの店は偽物を販売し、不正に関わっていた。", "あのみせはにせものをはんばいし、ふせいにかかわっていた。", v("販売する", "はんばいする", "menjual"), v("不正", "ふせい", "kecurangan")),

  q("lesson-7", "Ketika sedang bersantai di taman, dia terkejut melihat ular.", "公園でのんびりしていたら、蛇を見てびっくりした。", "こうえんでのんびりしていたら、へびをみてびっくりした。", v("のんびり", "のんびり", "santai"), v("びっくりする", "びっくりする", "terkejut")),
  q("lesson-7", "Saat tanpa sengaja melihat ke luar jendela, dia terkejut karena salju turun.", "窓の外をふと見ると、雪が降っていてびっくりした。", "まどのそとをふとみると、ゆきがふっていてびっくりした。", v("ふと", "ふと", "tanpa sengaja"), v("びっくりする", "びっくりする", "terkejut")),
];

export { questions };