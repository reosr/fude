// Skenario latihan terjemahan bab 77 (Kosakata N3 19).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 77,
  level: "N3",
  title: "Kosakata N3 19: Penelitian, Eksperimen, dan Pengembangan",
  patterns: [
    { key: "lesson-0", label: "Perencanaan penelitian dan sumber informasi", grammarIndex: 0 },
    { key: "lesson-1", label: "Sampel, hipotesis, dan pengamatan", grammarIndex: 1 },
    { key: "lesson-2", label: "Analisis data, perubahan, dan hasil penelitian", grammarIndex: 2 },
    { key: "lesson-3", label: "Penjelasan ilmiah dan pengembangan prototipe", grammarIndex: 3 },
    { key: "lesson-4", label: "Metode penelitian dan penulisan hasil", grammarIndex: 4 },
    { key: "lesson-5", label: "Pengembangan dan penerapan hasil penelitian", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Lembaga penelitian meminta agar dana penelitian tahun depan ditambah.", "研究機関は来年度の研究費を増やすよう求めた。", "けんきゅうきかんはらいねんどのけんきゅうひをふやすようもとめた。", v("研究機関", "けんきゅうきかん", "lembaga penelitian"), v("研究費", "けんきゅうひ", "dana penelitian")),
  q("lesson-0", "Melalui kuesioner, dia bertanya tentang persoalan yang perlu diselesaikan saat ini.", "アンケートで今の課題について聞いた。", "あんけーとでいまのかだいについてきいた。", v("アンケート", "アンケート", "kuesioner"), v("課題", "かだい", "persoalan")),
  q("lesson-0", "Di dalam laporan, dia mencantumkan masalah penelitian beserta daftar pustakanya.", "報告書に研究の課題と参考文献を書いた。", "ほうこくしょにけんきゅうのかだいとさんこうぶんけんをかいた。", v("参考文献", "さんこうぶんけん", "daftar pustaka"), v("課題", "かだい", "persoalan")),

  q("lesson-1", "Sampel penelitian diukur dengan mesin khusus.", "試料を特別な機械で測定した。", "しりょうをとくべつなきかいでそくていした。", v("試料", "しりょう", "sampel penelitian"), v("測定", "そくてい", "pengukuran")),
  q("lesson-1", "Berdasarkan hasil pengamatan, hipotesis itu disusun ulang.", "観測の結果をもとに、仮説を立て直した。", "かんそくのけっかをもとに、かせつをたてなおした。", v("観測", "かんそく", "pengamatan"), v("仮説", "かせつ", "hipotesis")),
  q("lesson-1", "Sambil mengamati perubahan suhu air, nilainya diukur setiap selang waktu tertentu.", "水温の変化を観測しながら、決まった時間ごとに測った。", "すいおんのへんかをかんそくしながら、きまったじかんごとにはかった。", v("観測", "かんそく", "pengamatan"), v("測る", "はかる", "mengukur")),

  q("lesson-2", "Dia menganalisis hasil survei lalu membandingkan data tahun lalu dan tahun ini.", "調査の結果を分析し、去年と今年のデータを比べた。", "ちょうさのけっかをぶんせきし、きょねんとことしのでーたをくらべた。", v("分析", "ぶんせき", "analisis"), v("比べる", "くらべる", "membandingkan")),
  q("lesson-2", "Berdasarkan perubahan jumlah penduduk dari waktu ke waktu, dia membahas masalah ke depannya.", "人口の推移をもとに、今後の課題を考察した。", "じんこうのすいいをもとに、こんごのかだいをこうさつした。", v("推移", "すいい", "perubahan dari waktu ke waktu"), v("考察", "こうさつ", "pembahasan")),
  q("lesson-2", "Dibandingkan dengan tahun lalu, pencapaian kali ini lebih besar.", "今回の成果は去年と比べて大きかった。", "こんかいのせいかはきょねんとくらべておおきかった。", v("成果", "せいか", "pencapaian"), v("比べる", "くらべる", "membandingkan")),

  q("lesson-3", "Eksperimen ini memiliki keterulangan, tetapi ketelitiannya masih rendah.", "この実験には再現性があるが、精度はまだ低い。", "このじっけんにはさいげんせいがあるが、せいどはまだひくい。", v("再現性", "さいげんせい", "keterulangan"), v("精度", "せいど", "ketelitian")),
  q("lesson-3", "Berdasarkan teori, dia mengungkap cara kerjanya lalu membuat prototipe.", "理論をもとに仕組みを解明し、試作品を作った。", "りろんをもとにしくみをかいめいし、しさくひんをつくった。", v("理論", "りろん", "teori"), v("解明する", "かいめいする", "mengungkap")),

  q("lesson-4", "Untuk memverifikasi hipotesis, dia memilih metode yang sesuai.", "仮説を検証するのにふさわしい手法を選んだ。", "かせつをけんしょうするのにふさわしいしゅほうをえらんだ。", v("検証する", "けんしょうする", "memverifikasi"), v("手法", "しゅほう", "metode")),
  q("lesson-4", "Setelah merangkum faktor penyebabnya, dia menguraikan hasilnya secara tertulis.", "要因をまとめたうえで、結果を記述した。", "よういんをまとめたうえで、けっかをきじゅつした。", v("まとめる", "まとめる", "merangkum"), v("記述", "きじゅつ", "uraian tertulis")),

  q("lesson-5", "Perangkat yang dikembangkan membutuhkan waktu sampai dapat dipakai secara praktis.", "開発した装置を実用化するまでには時間がかかった。", "かいはつしたそうちをじつようかするまでにはじかんがかかった。", v("開発する", "かいはつする", "mengembangkan"), v("実用化する", "じつようかする", "membuat dapat dipakai secara praktis")),
  q("lesson-5", "Dia memperkenalkan sistem baru lalu menerapkan ilmu yang dipelajarinya di pekerjaan.", "新しいシステムを導入し、学んだことを仕事に応用した。", "あたらしいしすてむをどうにゅうし、まなんだことをしごとにおうようした。", v("導入する", "どうにゅうする", "memperkenalkan"), v("応用する", "おうようする", "menerapkan")),
  q("lesson-5", "Perusahaan terus memperbaiki produk yang dikembangkan tahun lalu.", "会社は去年開発した製品をさらに改良した。", "かいしゃはきょねんかいはつしたせいひんをさらにかいりょうした。", v("改良する", "かいりょうする", "memperbaiki"), v("開発する", "かいはつする", "mengembangkan")),
];

export { questions };