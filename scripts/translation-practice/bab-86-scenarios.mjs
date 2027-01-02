// Skenario latihan terjemahan bab 86 (Kosakata N3 28).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 86,
  level: "N3",
  title: "Kosakata N3 28: Pariwisata, Penginapan, dan Perjalanan Wisata",
  patterns: [
    { key: "lesson-0", label: "Tempat menginap, fasilitas, dan lama tinggal", grammarIndex: 0 },
    { key: "lesson-1", label: "Tamu dan informasi wisata", grammarIndex: 1 },
    { key: "lesson-2", label: "Objek wisata dan produk khas daerah", grammarIndex: 2 },
    { key: "lesson-3", label: "Rencana perjalanan, perjalanan kelompok, dan masa tinggal", grammarIndex: 3 },
    { key: "lesson-4", label: "Ketersediaan kamar dan proses check-in", grammarIndex: 4 },
    { key: "lesson-5", label: "Lama menginap dan biaya perjalanan", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Fasilitas penginapan itu populer untuk menginap bersama keluarga.", "その宿泊施設は家族連れの宿泊に人気がある。", "そのしゅくはくしせつはかぞくづれのしゅくはくににんきがある。", v("宿泊施設", "しゅくはくしせつ", "fasilitas penginapan"), v("宿泊", "しゅくはく", "menginap")),
  q("lesson-0", "Penginapan sederhana itu memiliki dua kamar bergaya Barat.", "その民宿には洋室が二つある。", "そのみんしゅくにはようしつがふたつある。", v("民宿", "みんしゅく", "penginapan sederhana"), v("洋室", "ようしつ", "kamar bergaya Barat")),
  q("lesson-0", "Kamar tamu di fasilitas penginapan itu luas dan menghadap ke laut.", "宿泊施設の客室は広く、海に面している。", "しゅくはくしせつのきゃくしつはひろく、うみにめんしている。", v("客室", "きゃくしつ", "kamar tamu"), v("宿泊施設", "しゅくはくしせつ", "fasilitas penginapan")),

  q("lesson-1", "Para tamu penginapan mendapat peta di pusat informasi pariwisata.", "宿泊客は観光案内所で地図をもらった。", "しゅくはくきゃくはかんこうあんないじょでちずをもらった。", v("宿泊客", "しゅくはくきゃく", "tamu penginapan"), v("観光案内所", "かんこうあんないじょ", "pusat informasi pariwisata")),
  q("lesson-1", "Karena wisatawan bertambah, kegiatan wisata di daerah wisata ini juga ramai.", "観光客が増えたことで、この観光地の観光も活発になった。", "かんこうきゃくがふえたことで、このかんこうちのかんこうもかっぱつになった。", v("観光客", "かんこうきゃく", "wisatawan"), v("観光地", "かんこうち", "daerah wisata")),

  q("lesson-2", "Dia mengunjungi tempat terkenal kecil di dekat objek wisata terkenal itu.", "あの観光名所の近くにある小さな名所を訪ねた。", "あのかんこうめいしょのちかくにあるちいさなめいしょをたずねた。", v("観光名所", "かんこうめいしょ", "objek wisata terkenal"), v("名所", "めいしょ", "tempat terkenal")),
  q("lesson-2", "Di toko suvenir, dia membeli kue khas daerah.", "土産店で名物の菓子を買った。", "みやげてんでめいぶつのおかしをかった。", v("名物", "めいぶつ", "produk khas daerah"), v("土産店", "みやげてん", "toko suvenir")),
  q("lesson-2", "Di agen perjalanan, dia mendaftar perjalanan ke objek wisata terkenal.", "旅行代理店で観光名所への旅行を申し込んだ。", "りょこうだいりてんでかんこうめいしょへのりょこうをもうしこんだ。", v("旅行代理店", "りょこうだいりてん", "agen perjalanan"), v("観光名所", "かんこうめいしょ", "objek wisata terkenal")),

  q("lesson-3", "Agar masa tinggal di kota itu lebih lama, dia menyusun ulang jadwal perjalanan.", "街での滞在を長くするため、旅行日程を組み直した。", "まちでのたいざいをながくするため、りょこうにっていをくみなおした。", v("滞在", "たいざい", "masa tinggal"), v("旅行日程", "りょこうにってい", "jadwal perjalanan")),
  q("lesson-3", "Daripada perjalanan kelompok yang didampingi petugas pendamping, dia lebih suka perjalanan pribadi.", "添乗員が付く団体旅行より、個人旅行の方が好きだ。", "てんじょういんがつくだんたいりょこうより、こじんりょこうのほうがすきだ。", v("団体旅行", "だんたいりょこう", "perjalanan kelompok"), v("個人旅行", "こじんりょこう", "perjalanan pribadi")),

  q("lesson-4", "Karena semua kamar penuh, dia menanyakan tarif menginap hotel lain.", "満室だったので、別のホテルの宿泊料金を聞いた。", "まんしつだったので、べつのほてるのしゅくはくりょうきんをきいた。", v("満室", "まんしつ", "semua kamar terisi"), v("宿泊料金", "しゅくはくりょうきん", "tarif menginap")),
  q("lesson-4", "Setelah memastikan ada kamar kosong, dia check-in lalu check-out keesokan harinya.", "空室があるか確かめてからチェックインし、翌日にチェックアウトした。", "くうしつがあるかたしかめてからちぇっくいんし、よくじつにちぇっくあうとした。", v("空室", "くうしつ", "kamar kosong"), v("チェックアウト", "チェックアウト", "check-out")),

  q("lesson-5", "Dengan menginap beberapa malam berturut-turut, biaya penginapan bisa lebih murah.", "連泊することで宿泊費を安くできる。", "れんぱくすることでしゅくはくひをやすくできる。", v("連泊する", "れんぱくする", "menginap beberapa malam"), v("宿泊費", "しゅくはくひ", "biaya penginapan")),
  q("lesson-5", "Untuk menekan biaya perjalanan, dia memutuskan pergi pulang di hari yang sama.", "旅費を抑えるため、日帰りで行くことにした。", "りょひをおさえるため、ひがえりでいくことにした。", v("旅費", "りょひ", "biaya perjalanan"), v("日帰り", "ひがえり", "perjalanan sehari")),
  q("lesson-5", "Sebelum berangkat, dia membayar biaya penginapan dan mengikuti asuransi perjalanan.", "出発前に宿泊費を払い、旅行保険にも入った。", "しゅっぱつまえにしゅくはくひをはらい、りょこうほけんにもはいった。", v("宿泊費", "しゅくはくひ", "biaya penginapan"), v("旅行保険", "りょこうほけん", "asuransi perjalanan")),
];

export { questions };