// Skenario latihan terjemahan bab 85 (Kosakata N3 27).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 85,
  level: "N3",
  title: "Kosakata N3 27: Dunia Kerja dan Ketenagakerjaan",
  patterns: [
    { key: "lesson-0", label: "Status pekerjaan dan perubahan karier", grammarIndex: 0 },
    { key: "lesson-1", label: "Tempat kerja dan jam kerja", grammarIndex: 1 },
    { key: "lesson-2", label: "Gaji dan imbalan kerja", grammarIndex: 2 },
    { key: "lesson-3", label: "Tunjangan dan cuti", grammarIndex: 3 },
    { key: "lesson-4", label: "Kontrak kerja dan status karyawan", grammarIndex: 4 },
    { key: "lesson-5", label: "Kegiatan kerja dan proses melamar", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Setelah lulus ujian perekrutan yang ketat, dia bisa mulai bekerja di perusahaan impiannya.", "厳しい採用試験に合格し、念願の会社に就職できた。", "きびしいさいようしけんにごうかくし、ねんがんのかいしゃにしゅうしょくできた。", v("採用", "さいよう", "perekrutan"), v("就職", "しゅうしょく", "mulai bekerja")),
  q("lesson-0", "Setelah berhenti dari perusahaan sebelumnya, dia mempertimbangkan berganti pekerjaan.", "前の会社を退職したあと、転職を考えた。", "まえのかいしゃをたいしょくしたあと、てんしょくをかんがえた。", v("退職", "たいしょく", "berhenti bekerja"), v("転職", "てんしょく", "berganti pekerjaan")),
  q("lesson-0", "Karena perusahaan menambah lapangan kerja, perekrutan juga meluas.", "会社が雇用を増やしたため、採用の枠も広がった。", "かいしゃがこようをふやしたため、さいようのわくもひろがった。", v("雇用", "こよう", "mempekerjakan"), v("採用", "さいよう", "perekrutan")),

  q("lesson-1", "Tempat kerjanya dekat stasiun, dan dia bekerja di sana setiap hari.", "勤務先は駅の近くで、毎日そこで勤務している。", "きんむさきはえきのちかくで、まいにちそこできんむしている。", v("勤務先", "きんむさき", "tempat kerja"), v("勤務", "きんむ", "dinas")),
  q("lesson-1", "Jam kerjanya panjang, dan lembur maupun masuk di hari libur juga banyak.", "勤務時間が長く、残業や休日出勤も多い。", "きんむじかんがながく、ざんぎょうやきゅうじつしゅっきんもおおい。", v("勤務時間", "きんむじかん", "jam kerja"), v("休日出勤", "きゅうじつしゅっきん", "masuk di hari libur")),

  q("lesson-2", "Gaji bulan ini ditambah bonus, sehingga pendapatan bersihnya bertambah.", "今月の給与に賞与が加わり、手取りが増えた。", "こんげつのきゅうよにしょうよがくわわり、てどりがふえた。", v("給与", "きゅうよ", "gaji"), v("賞与", "しょうよ", "bonus")),
  q("lesson-2", "Pekerja paruh waktu dibayar per jam, sedangkan karyawan tetap bergaji bulanan.", "パートは時給で、正社員は月給だ。", "ぱーとはじきゅうで、せいしゃいんはげっきゅうだ。", v("時給", "じきゅう", "upah per jam"), v("月給", "げっきゅう", "gaji bulanan")),
  q("lesson-2", "Upah minimum naik, dan upah per jam pekerja paruh waktu juga naik.", "最低賃金が上がり、パートの時給も上がった。", "さいていちんぎんがあがり、ぱーとのじきゅうもあがった。", v("賃金", "ちんぎん", "upah"), v("時給", "じきゅう", "upah per jam")),

  q("lesson-3", "Perusahaan ini tunjangannya lengkap, dan fasilitas kesejahteraan karyawannya juga bagus.", "この会社は手当が充実しており、福利厚生もいい。", "このかいしゃはてあてがじゅうじつしており、ふくりこうせいもいい。", v("手当", "てあて", "tunjangan"), v("福利厚生", "ふくりこうせい", "fasilitas kesejahteraan")),
  q("lesson-3", "Setelah cuti melahirkan, dia mengambil cuti pengasuhan anak, dan cuti berbayarnya masih disimpan.", "産休のあと育児休暇を取り、有給休暇も残してある。", "さんきゅうのあといくじきゅうかをとり、ゆうきゅうきゅうかものこしてある。", v("育児休暇", "いくじきゅうか", "cuti pengasuhan anak"), v("産休", "さんきゅう", "cuti melahirkan")),

  q("lesson-4", "Sebelum membuat kontrak kerja, dia bertanya tentang syarat kerja.", "雇用契約を結ぶ前に、労働条件について質問した。", "こようけいやくをむすぶまえに、ろうどうじょうけんについてしつもんした。", v("雇用契約", "こようけいやく", "kontrak kerja"), v("労働条件", "ろうどうじょうけん", "syarat kerja")),
  q("lesson-4", "Di perusahaan itu, selain karyawan tetap, karyawan kontrak dan pekerja penyalur juga bekerja.", "その会社には正社員のほか、契約社員や派遣社員も働いている。", "そのかいしゃにはせいしゃいんのほか、けいやくしゃいんやはけんしゃいんもはたらいている。", v("契約社員", "けいやくしゃいん", "karyawan kontrak"), v("派遣社員", "はけんしゃいん", "pekerja penyalur")),

  q("lesson-5", "Melihat lowongan pekerjaan baru, dia memutuskan segera melamar.", "新しい仕事の募集を見て、すぐに応募することにした。", "あたらしいしごとのぼしゅうをみて、すぐにおうぼすることにした。", v("募集", "ぼしゅう", "lowongan"), v("応募", "おうぼ", "melamar")),
  q("lesson-5", "Untuk melamar pekerjaan paruh waktu, dia menulis daftar riwayat hidup.", "パートの仕事に応募するため、履歴書を書いた。", "ぱーとのしごとにおうぼするため、りれきしょをかいた。", v("パート", "パート", "pekerjaan paruh waktu"), v("履歴書", "りれきしょ", "daftar riwayat hidup")),
  q("lesson-5", "Sambil bekerja paruh waktu, dia belajar beratnya bekerja.", "パートで働きながら、労働の大変さを学んだ。", "ぱーとではたらきながら、ろうどうのたいへんさをまなんだ。", v("労働", "ろうどう", "kegiatan bekerja"), v("パート", "パート", "pekerjaan paruh waktu")),
];

export { questions };