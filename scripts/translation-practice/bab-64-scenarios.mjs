// Skenario latihan terjemahan bab 64 (Kosakata N3 6).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 64,
  level: "N3",
  title: "Kosakata N3 6: Aktivitas, Informasi, dan Perjalanan",
  patterns: [
    { key: "lesson-0", label: "Transportasi dan komunikasi", grammarIndex: 0 },
    { key: "lesson-1", label: "Pekerjaan, peran, dan hubungan", grammarIndex: 1 },
    { key: "lesson-2", label: "Tempat, perjalanan, dan benda yang dibawa", grammarIndex: 2 },
    { key: "lesson-3", label: "Proses, perubahan, dan penyelesaian", grammarIndex: 3 },
    { key: "lesson-4", label: "Kegiatan rutin dan hubungan sosial", grammarIndex: 4 },
    { key: "lesson-5", label: "Perjalanan, tugas, dan ukuran waktu", grammarIndex: 5 },
    { key: "lesson-6", label: "Benda, informasi, dan kegiatan umum", grammarIndex: 6 },
    { key: "lesson-7", label: "Perilaku, kemampuan, dan sifat", grammarIndex: 7 },
  ],
};

const questions = [
  q("lesson-0", "Setiap pagi dia melintasi jalan itu untuk pergi ke sekolah.", "彼は毎朝その道を通行して学校に通学している。", "かれはまいあさそのみちをつうこうしてがっこうにつうがくしている。", v("通行する", "つうこうする", "melintas"), v("通学する", "つうがくする", "pergi ke sekolah")),
  q("lesson-0", "Saya berkomunikasi dengan keluarga lewat ponsel, lalu menunggu kereta cepat melintas.", "携帯で家族と通信し、快速電車が通過するのを待った。", "けいたいでかぞくとつうしんし、かいそくでんしゃがつうかするのをまった。", v("通信する", "つうしんする", "berkomunikasi"), v("通過する", "つうかする", "melewati")),

  q("lesson-1", "Kerja bertahun-tahun itu dinilai baik, dan rekan-rekan kerja ikut merayakannya.", "長年の勤めを評価され、同僚たちが祝ってくれた。", "ながねんのつとめをひょうかされ、どうりょうたちがいわってくれた。", v("勤め", "つとめ", "pekerjaan"), v("同僚", "どうりょう", "rekan kerja")),
  q("lesson-1", "Dia mulai bekerja sebagai guru dan menjalankan tugasnya dengan serius.", "彼は教師の仕事に就き、務めを真剣に果たしている。", "かれはきょうしのしごとにつき、つとめをしんけんにはたしている。", v("就く", "つく", "mulai bekerja"), v("務め", "つとめ", "tugas")),

  q("lesson-2", "Jalan raya menuju puncak gunung sedang diperbaiki.", "山の頂上へ続く道路が工事中だ。", "やまのちょうじょうへつづくどうろがこうじちゅうだ。", v("頂上", "ちょうじょう", "puncak"), v("道路", "どうろ", "jalan raya")),
  q("lesson-2", "Pada bungkusan itu ada gambar burung yang membentangkan sayap.", "包みには翼を広げた鳥の絵が描いてある。", "つつみにはつばさをひろげたとりのえがかいてある。", v("包み", "つつみ", "bungkusan"), v("翼", "つばさ", "sayap")),

  q("lesson-3", "Akhirnya kelanjutan drama itu akan ditayangkan.", "遂にあのドラマの続きが放送される。", "ついにあのどらまのつづきがほうそうされる。", v("遂に", "ついに", "akhirnya"), v("続き", "つづき", "kelanjutan")),
  q("lesson-3", "Setelah kereta melewati stasiun, dia tetap mempertahankan pendapatnya sampai akhir.", "電車が駅を通り過ぎた後、彼は最後まで自分の意見を通した。", "でんしゃがえきをとおりすぎたあと、かれはさいごまでじぶんのいけんをとおした。", v("通り過ぎる", "とおりすぎる", "melewati"), v("通す", "とおす", "mempertahankan")),

  q("lesson-4", "Pertemuan dengan teman lama mengubah hidupnya.", "昔の友との出会いが彼の人生を変えた。", "むかしのともとのであいがかれのじんせいをかえた。", v("出会い", "であい", "pertemuan"), v("友", "とも", "teman")),
  q("lesson-4", "Ke festival yang menjaga tradisi desa, dia membawa teman perjalanannya.", "村の伝統を守る祭りに、彼は連れを連れて行った。", "むらのでんとうをまもるまつりに、かれはつれをつれていった。", v("伝統", "でんとう", "tradisi"), v("連れ", "つれ", "teman seperjalanan")),

  q("lesson-5", "Kapal penghubung reguler berangkat dari halte itu.", "定期の連絡船は、あの停留所から出る。", "ていきのれんらくせんは、あのていりゅうじょからでる。", v("定期", "ていき", "berkala"), v("停留所", "ていりゅうじょ", "halte")),
  q("lesson-5", "Cuacanya buruk, tetapi dia begadang menyelesaikan persiapan.", "天候が悪かったが、彼は徹夜して準備を終えた。", "てんこうがわるかったが、かれはてつやしてじゅんびをおえた。", v("天候", "てんこう", "cuaca"), v("徹夜する", "てつやする", "begadang")),

  q("lesson-6", "Saya menerima surat elektronik lalu langsung pergi ke tempat pemungutan suara untuk memilih.", "電子メールを受け取り、その足で投票所へ投票しに行った。", "でんしめーるをうけとり、そのあしでとうひょうじょへとうひょうしにいった。", v("電子", "でんし", "elektronik"), v("投票する", "とうひょうする", "memilih")),
  q("lesson-6", "Untuk memilih, dia berjalan ke sekolah di seberang jalan raya.", "投票するため、彼は道路の向こうの学校へ歩いた。", "とうひょうするため、かれはどうろのむこうのがっこうへあるいた。", v("道路", "どうろ", "jalan raya"), v("投票する", "とうひょうする", "memilih")),

  q("lesson-7", "Olahraga yang memberi beban secukupnya pada tubuh cocok untuk kesehatan.", "体に適度な負担をかける運動が健康に適している。", "からだにてきどなふたんをかけるうんどうがけんこうにてきしている。", v("適度", "てきど", "secukupnya"), v("適する", "てきする", "cocok")),
  q("lesson-7", "Dia menjadi mandiri dan menemukan cara memasak yang khas.", "彼は独立して、独特の料理法を考え出した。", "かれはどくりつして、どくとくのりょうりほうをかんがえだした。", v("独立する", "どくりつする", "menjadi mandiri"), v("独特", "どくとく", "khas")),
];

export { questions };