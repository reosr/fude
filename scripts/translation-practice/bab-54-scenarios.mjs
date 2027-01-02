// Skenario latihan terjemahan bab 54 (N3 Bunpou 4).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 54,
  level: "N3",
  title: "N3 Bunpou 4: Kesimpulan, Batasan, dan Hubungan Waktu",
  patterns: [
    { key: "wake-da", label: "～わけだ", grammarIndex: 0 },
    { key: "wake-ga-nai", label: "～わけがない", grammarIndex: 1 },
    { key: "demo-okashiku-nai", label: "～てもおかしくない／～ても不思議ではない", grammarIndex: 2 },
    { key: "wake-ni-wa-ikanai", label: "～わけにはいかない", grammarIndex: 4 },
    { key: "to-wa-kagiranai", label: "～とは限らない", grammarIndex: 5 },
    { key: "koto-wa-nai", label: "～ことはない", grammarIndex: 6 },
    { key: "totan", label: "～たとたん", grammarIndex: 7 },
    { key: "sai-ni", label: "～際に", grammarIndex: 9 },
    { key: "tokoro-datta", label: "～ところだった", grammarIndex: 10 },
    { key: "nai-kagiri", label: "～ない限り", grammarIndex: 14 },
  ],
};

const questions = [
  // Pola 0 — わけだ.
  {
    patternKey: "wake-da",
    prompt: "Dia sudah tinggal di Jepang sepuluh tahun, ya. Pantas dia tahu banyak tentang Jepang.",
    answer: "日本に十年も住んでいるんですね。日本のことをよく知っているわけだ。",
    kana: "にほんにじゅうねんもすんでいるんですね。にほんのことをよくしっているわけだ。",
    keyVocab: [
      v("住む", "すむ", "tinggal"),
      v("知る", "しる", "tahu"),
    ],
  },
  {
    patternKey: "wake-da",
    prompt: "Karena harganya terus naik, pantas saja penjualannya menurun.",
    answer: "値段が上がり続けているので、売り上げが減ったわけだ。",
    kana: "ねだんがあがりつづけているので、うりあげがへったわけだ。",
    keyVocab: [
      v("売り上げ", "うりあげ", "penjualan"),
      v("減る", "へる", "menurun"),
    ],
  },
  {
    patternKey: "wake-da",
    prompt: "Dia selalu menjaga makanannya, ya. Pantas saja badannya langsing.",
    answer: "いつも食事に気をつけているんですね。体が細いわけだ。",
    kana: "いつもしょくじにきをつけているんですね。からだがほそいわけだ。",
    keyVocab: [
      v("食事", "しょくじ", "makanan"),
      v("細い", "ほそい", "langsing"),
    ],
  },
  {
    patternKey: "wake-da",
    prompt: "Karena semua tiket sudah habis terjual, pantas saja pertandingan ini ramai.",
    answer: "チケットが全部売り切れたので、この試合はにぎやかなわけだ。",
    kana: "ちけっとがぜんぶうりきれたので、このしあいはにぎやかなわけだ。",
    keyVocab: [
      v("売り切れる", "うりきれる", "habis terjual"),
      v("にぎやか", "にぎやか", "ramai"),
    ],
  },
  {
    patternKey: "wake-da",
    prompt: "Karena dia rajin berolahraga, pantas saja tubuhnya kuat.",
    answer: "毎日運動しているから、体が丈夫なわけだ。",
    kana: "まいにちうんどうしているから、からだがじょうぶなわけだ。",
    keyVocab: [
      v("運動", "うんどう", "olahraga"),
      v("丈夫", "じょうぶ", "kuat"),
    ],
  },

  // Pola 1 — わけがない.
  {
    patternKey: "wake-ga-nai",
    prompt: "Tidak mungkin dia bisa berbahasa Indonesia.",
    answer: "彼がインドネシア語を話せるわけがない。",
    kana: "かれがいんどねしあごをはなせるわけがない。",
    keyVocab: [
      v("インドネシア語", "インドネシアご", "bahasa Indonesia"),
      v("話せる", "はなせる", "bisa berbicara"),
    ],
  },
  {
    patternKey: "wake-ga-nai",
    prompt: "Tidak mungkin harga rumah di kota ini turun tiba-tiba.",
    answer: "この町の家の値段が急に下がるわけがない。",
    kana: "このまちのいえのねだんがきゅうにさがるわけがない。",
    keyVocab: [
      v("値段", "ねだん", "harga"),
      v("急に", "きゅうに", "tiba-tiba"),
    ],
  },
  {
    patternKey: "wake-ga-nai",
    prompt: "Pekerjaan sebanyak ini tidak mungkin selesai dalam satu hari.",
    answer: "こんなに多い仕事が一日で終わるわけがない。",
    kana: "こんなにおおいしごとがいちにちでおわるわけがない。",
    keyVocab: [
      v("多い", "おおい", "banyak"),
      v("終わる", "おわる", "selesai"),
    ],
  },
  {
    patternKey: "wake-ga-nai",
    prompt: "Dia yang selalu rajin tidak mungkin datang terlambat.",
    answer: "いつも真面目な彼が遅刻するわけがない。",
    kana: "いつもまじめなかれがちこくするわけがない。",
    keyVocab: [
      v("真面目", "まじめ", "rajin"),
      v("遅刻", "ちこく", "terlambat"),
    ],
  },
  {
    patternKey: "wake-ga-nai",
    prompt: "Anak sekecil itu tidak mungkin bisa mengangkat koper seberat ini.",
    answer: "あんな小さな子供がこんなに重い荷物を持てるわけがない。",
    kana: "あんなちいさなこどもがこんなにおもいにもつをもてるわけがない。",
    keyVocab: [
      v("荷物", "にもつ", "barang bawaan"),
      v("重い", "おもい", "berat"),
    ],
  },

  // Pola 2 — てもおかしくない／ても不思議ではない.
  {
    patternKey: "demo-okashiku-nai",
    prompt: "Kalau sudah selama ini lapar, wajar saja kalau dia makan banyak.",
    answer: "これだけお腹が空いていれば、たくさん食べてもおかしくない。",
    kana: "これだけおなかがすいていれば、たくさんたべてもおかしくない。",
    keyVocab: [
      v("お腹が空く", "おなかがすく", "lapar"),
      v("たくさん", "たくさん", "banyak"),
    ],
  },
  {
    patternKey: "demo-okashiku-nai",
    prompt: "Kalau musim dingin sedingin ini, tidak mengherankan kalau salju turun lebat.",
    answer: "こんなに寒い冬なら、大雪が降っても不思議ではない。",
    kana: "こんなにさむいふゆなら、おおゆきがふってもふしぎではない。",
    keyVocab: [
      v("大雪", "おおゆき", "salju lebat"),
      v("不思議", "ふしぎ", "mengherankan"),
    ],
  },
  {
    patternKey: "demo-okashiku-nai",
    prompt: "Kalau ujiannya sesulit ini, wajar saja kalau banyak yang tidak lulus.",
    answer: "試験がこんなに難しいなら、不合格の人が多くてもおかしくない。",
    kana: "しけんがこんなにむずかしいなら、ふごうかくのひとがおおくてもおかしくない。",
    keyVocab: [
      v("不合格", "ふごうかく", "tidak lulus"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },
  {
    patternKey: "demo-okashiku-nai",
    prompt: "Karena dia berlatih piano setiap hari, wajar saja kalau dia bisa tampil bagus di pementasan.",
    answer: "毎日ピアノを練習しているのだから、発表会でうまく弾けてもおかしくない。",
    kana: "まいにちぴあのをれんしゅうしているのだから、はっぴょうかいでうまくひけてもおかしくない。",
    keyVocab: [
      v("発表会", "はっぴょうかい", "pementasan"),
      v("弾く", "ひく", "bermain (alat musik)"),
    ],
  },
  {
    patternKey: "demo-okashiku-nai",
    prompt: "Kalau bicaranya seperti itu, tidak mengherankan kalau dia marah.",
    answer: "そんな言い方をすれば、彼女が怒っても不思議ではない。",
    kana: "そんないいかたをすれば、かのじょがおこってもふしぎではない。",
    keyVocab: [
      v("言い方", "いいかた", "cara bicara"),
      v("怒る", "おこる", "marah"),
    ],
  },

  // Pola 3 — わけにはいかない.
  {
    patternKey: "wake-ni-wa-ikanai",
    prompt: "Karena besok ada presentasi penting, saya tidak bisa tidur larut malam.",
    answer: "大切な発表が明日にあるので、夜更かしするわけにはいかない。",
    kana: "たいせつなはっぴょうがあしたにあるので、よふかしするわけにはいかない。",
    keyVocab: [
      v("発表", "はっぴょう", "presentasi"),
      v("夜更かし", "よふかし", "begadang"),
    ],
  },
  {
    patternKey: "wake-ni-wa-ikanai",
    prompt: "Karena sudah berjanji dengan adik, saya tidak bisa melewatkan pesta ulang tahunnya.",
    answer: "弟と約束したから、誕生日会を欠席するわけにはいかない。",
    kana: "おとうととやくそくしたから、たんじょうびかいをけっせきするわけにはいかない。",
    keyVocab: [
      v("約束", "やくそく", "janji"),
      v("誕生日会", "たんじょうびかい", "pesta ulang tahun"),
    ],
  },
  {
    patternKey: "wake-ni-wa-ikanai",
    prompt: "Karena ini rahasia kantor, saya tidak bisa menceritakannya kepada siapa pun.",
    answer: "これは会社の秘密なので、誰にも話すわけにはいかない。",
    kana: "これはかいしゃのひみつなので、だれにもはなすわけにはいかない。",
    keyVocab: [
      v("秘密", "ひみつ", "rahasia"),
      v("話す", "はなす", "menceritakan"),
    ],
  },
  {
    patternKey: "wake-ni-wa-ikanai",
    prompt: "Besok pagi saya harus berangkat cepat, jadi malam ini tidak bisa begadang.",
    answer: "明日の朝は早く出かけるので、今夜は徹夜するわけにはいかない。",
    kana: "あしたのあさははやくでかけるので、こんやはてつやするわけにはいかない。",
    keyVocab: [
      v("徹夜", "てつや", "begadang semalaman"),
      v("今夜", "こんや", "malam ini"),
    ],
  },
  {
    patternKey: "wake-ni-wa-ikanai",
    prompt: "Karena alat ini milik bersama, saya tidak bisa memakainya sendirian.",
    answer: "この道具はみんなのものなので、一人で使うわけにはいかない。",
    kana: "このどうぐはみんなのものなので、ひとりでつかうわけにはいかない。",
    keyVocab: [
      v("道具", "どうぐ", "alat"),
      v("一人で", "ひとりで", "sendirian"),
    ],
  },

  // Pola 4 — とは限らない.
  {
    patternKey: "to-wa-kagiranai",
    prompt: "Meskipun lulus dari universitas terkenal, belum tentu mendapat pekerjaan bagus.",
    answer: "有名な大学を卒業しても、いい仕事が見つかるとは限らない。",
    kana: "ゆうめいなだいがくをそつぎょうしても、いいしごとがみつかるとはかぎらない。",
    keyVocab: [
      v("卒業", "そつぎょう", "lulus"),
      v("見つかる", "みつかる", "mendapat"),
    ],
  },
  {
    patternKey: "to-wa-kagiranai",
    prompt: "Meskipun mahal, belum tentu enak.",
    answer: "値段が高くても、おいしいとは限らない。",
    kana: "ねだんがたかくても、おいしいとはかぎらない。",
    keyVocab: [
      v("値段", "ねだん", "harga"),
      v("おいしい", "おいしい", "enak"),
    ],
  },
  {
    patternKey: "to-wa-kagiranai",
    prompt: "Meskipun sudah berumur, belum tentu dia dewasa.",
    answer: "年を取っていても、考え方が大人だとは限らない。",
    kana: "としをとっていても、かんがえかたがおとなだとはかぎらない。",
    keyVocab: [
      v("年を取る", "としをとる", "berumur"),
      v("考え方", "かんがえかた", "cara berpikir"),
    ],
  },
  {
    patternKey: "to-wa-kagiranai",
    prompt: "Meskipun tinggal di luar negeri, belum tentu bisa berbahasa Inggris.",
    answer: "海外に住んでいても、英語が話せるとは限らない。",
    kana: "かいがいにすんでいても、えいごがはなせるとはかぎらない。",
    keyVocab: [
      v("海外", "かいがい", "luar negeri"),
      v("英語", "えいご", "bahasa Inggris"),
    ],
  },
  {
    patternKey: "to-wa-kagiranai",
    prompt: "Meskipun semua orang merekomendasikannya, belum tentu cocok untuk saya.",
    answer: "みんなが勧める料理でも、私に合うとは限らない。",
    kana: "みんながすすめるりょうりでも、わたしにあうとはかぎらない。",
    keyVocab: [
      v("勧める", "すすめる", "merekomendasikan"),
      v("合う", "あう", "cocok"),
    ],
  },

  // Pola 5 — ことはない.
  {
    patternKey: "koto-wa-nai",
    prompt: "Anda tidak perlu menunggu di sini.",
    answer: "ここで待つことはない。",
    kana: "ここでまつことはない。",
    keyVocab: [
      v("待つ", "まつ", "menunggu"),
      v("ここ", "ここ", "di sini"),
    ],
  },
  {
    patternKey: "koto-wa-nai",
    prompt: "Karena harganya cukup mahal, tidak perlu membeli dua.",
    answer: "値段が高いので、二つ買うことはない。",
    kana: "ねだんがたかいので、ふたつかうことはない。",
    keyVocab: [
      v("二つ", "ふたつ", "dua buah"),
      v("買う", "かう", "membeli"),
    ],
  },
  {
    patternKey: "koto-wa-nai",
    prompt: "Kamu tidak perlu meminta maaf terus-menerus.",
    answer: "何度も謝ることはない。",
    kana: "なんどもあやまることはない。",
    keyVocab: [
      v("謝る", "あやまる", "meminta maaf"),
      v("何度も", "なんども", "berkali-kali"),
    ],
  },
  {
    patternKey: "koto-wa-nai",
    prompt: "Karena nanti saya yang mengantar, kamu tidak perlu menyewa mobil.",
    answer: "後で送ってあげるから、車を借りることはない。",
    kana: "あとでおくってあげるから、くるまをかりることはない。",
    keyVocab: [
      v("送る", "おくる", "mengantar"),
      v("借りる", "かりる", "menyewa"),
    ],
  },
  {
    patternKey: "koto-wa-nai",
    prompt: "Karena dia sudah minta maaf, tidak perlu marah terus.",
    answer: "彼が謝ったのだから、そんなに怒ることはない。",
    kana: "かれがあやまったのだから、そんなにおこることはない。",
    keyVocab: [
      v("怒る", "おこる", "marah"),
      v("そんなに", "そんなに", "begitu"),
    ],
  },

  // Pola 6 — とたん.
  {
    patternKey: "totan",
    prompt: "Begitu saya duduk di kursi, telepon langsung berdering.",
    answer: "椅子に座ったとたん、電話が鳴り始めた。",
    kana: "いすにすわったとたん、でんわがなりはじめた。",
    keyVocab: [
      v("椅子", "いす", "kursi"),
      v("鳴り始める", "なりはじめる", "mulai berbunyi"),
    ],
  },
  {
    patternKey: "totan",
    prompt: "Begitu makan sup pedas, keringat langsung keluar.",
    answer: "辛いスープを飲んだとたん、汗が出てきた。",
    kana: "からいすーぷをのんだとたん、あせがでてきた。",
    keyVocab: [
      v("辛い", "からい", "pedas"),
      v("汗", "あせ", "keringat"),
    ],
  },
  {
    patternKey: "totan",
    prompt: "Begitu mendengar kabar itu, wajahnya langsung berubah pucat.",
    answer: "その知らせを聞いたとたん、彼の顔色が変わった。",
    kana: "そのしらせをきいたとたん、かれのかおいろがかわった。",
    keyVocab: [
      v("知らせ", "しらせ", "kabar"),
      v("顔色", "かおいろ", "warna wajah"),
    ],
  },
  {
    patternKey: "totan",
    prompt: "Begitu saya menekan tombol, pintu langsung terbuka.",
    answer: "ボタンを押したとたん、ドアが開いた。",
    kana: "ぼたんをおしたとたん、どあがあいた。",
    keyVocab: [
      v("ボタン", "ボタン", "tombol"),
      v("押す", "おす", "menekan"),
    ],
  },
  {
    patternKey: "totan",
    prompt: "Begitu lampu padam, ruangan langsung hening.",
    answer: "電気が消えたとたん、部屋が静かになった。",
    kana: "でんきがきえたとたん、へやがしずかになった。",
    keyVocab: [
      v("消える", "きえる", "padam"),
      v("静か", "しずか", "hening"),
    ],
  },

  // Pola 7 — 際に.
  {
    patternKey: "sai-ni",
    prompt: "Pada saat mendaftar keanggotaan, silakan tunjukkan kartu identitas.",
    answer: "会員登録の際に、身分証明書を見せてください。",
    kana: "かいいんとうろくのさいに、みぶんしょうめいしょをみせてください。",
    keyVocab: [
      v("会員登録", "かいいんとうろく", "pendaftaran anggota"),
      v("身分証明書", "みぶんしょうめいしょ", "kartu identitas"),
    ],
  },
  {
    patternKey: "sai-ni",
    prompt: "Pada saat berangkat ke luar negeri, mohon periksa masa berlaku paspor.",
    answer: "海外へ行く際に、パスポートの期限を確認してください。",
    kana: "かいがいへいくさいに、ぱすぽーとのきげんをかくにんしてください。",
    keyVocab: [
      v("期限", "きげん", "masa berlaku"),
      v("確認", "かくにん", "memeriksa"),
    ],
  },
  {
    patternKey: "sai-ni",
    prompt: "Pada saat membeli barang di toko, saya mendapat potongan harga.",
    answer: "店で買い物をした際に、割引券をもらいました。",
    kana: "みせでかいものをしたさいに、わりびきけんをもらいました。",
    keyVocab: [
      v("割引券", "わりびきけん", "kupon diskon"),
      v("もらう", "もらう", "mendapat"),
    ],
  },
  {
    patternKey: "sai-ni",
    prompt: "Pada saat mendaftar ke universitas, saya perlu menulis alasan.",
    answer: "大学に出願する際に、志望理由を書く必要がある。",
    kana: "だいがくにしゅつがんするさいに、しぼうりゆうをかくひつようがある。",
    keyVocab: [
      v("出願", "しゅつがん", "mendaftar"),
      v("志望理由", "しぼうりゆう", "alasan mendaftar"),
    ],
  },
  {
    patternKey: "sai-ni",
    prompt: "Pada saat bertemu pertama kali, dia memberi salam dengan sopan.",
    answer: "初めてお会いした際に、丁寧にあいさつをされました。",
    kana: "はじめておあいしたさいに、ていねいにあいさつをされました。",
    keyVocab: [
      v("丁寧", "ていねい", "sopan"),
      v("あいさつ", "あいさつ", "salam"),
    ],
  },

  // Pola 8 — ところだった.
  {
    patternKey: "tokoro-datta",
    prompt: "Karena terburu-buru, saya hampir saja lupa mematikan kompor.",
    answer: "急いでいたので、コンロの火を消すところだった。",
    kana: "いそいでいたので、こんろのひをけすところだった。",
    keyVocab: [
      v("コンロ", "コンロ", "kompor"),
      v("消す", "けす", "mematikan"),
    ],
  },
  {
    patternKey: "tokoro-datta",
    prompt: "Kalau tidak ditolong teman, saya hampir saja jatuh di tangga.",
    answer: "友達に助けられなかったら、階段で転ぶところだった。",
    kana: "ともだちにたすけられなかったら、かいだんでころぶところだった。",
    keyVocab: [
      v("階段", "かいだん", "tangga"),
      v("転ぶ", "ころぶ", "jatuh"),
    ],
  },
  {
    patternKey: "tokoro-datta",
    prompt: "Saya hampir saja salah naik kereta yang menuju ke utara.",
    answer: "北へ行く電車に間違えて乗るところだった。",
    kana: "きたへいくでんしゃにまちがえてのるところだった。",
    keyVocab: [
      v("北", "きた", "utara"),
      v("間違える", "まちがえる", "salah"),
    ],
  },
  {
    patternKey: "tokoro-datta",
    prompt: "Karena terlalu lelah, saya hampir saja tertidur di depan komputer.",
    answer: "疲れすぎていたので、パソコンの前で眠るところだった。",
    kana: "つかれすぎていたので、ぱそこんのまえでねむるところだった。",
    keyVocab: [
      v("疲れすぎる", "つかれすぎる", "terlalu lelah"),
      v("眠る", "ねむる", "tertidur"),
    ],
  },
  {
    patternKey: "tokoro-datta",
    prompt: "Saya hampir saja menyebut nama yang salah saat memperkenalkan diri.",
    answer: "自己紹介のとき、名前を間違えるところだった。",
    kana: "じこしょうかいのとき、なまえをまちがえるところだった。",
    keyVocab: [
      v("自己紹介", "じこしょうかい", "memperkenalkan diri"),
      v("間違える", "まちがえる", "salah"),
    ],
  },

  // Pola 9 — ない限り.
  {
    patternKey: "nai-kagiri",
    prompt: "Kecuali ada izin dari kepala sekolah, kita tidak bisa menggunakan ruangan ini.",
    answer: "校長先生の許可がない限り、この部屋は使えません。",
    kana: "こうちょうせんせいのきょかがないかぎり、このへやはつかえません。",
    keyVocab: [
      v("許可", "きょか", "izin"),
      v("校長先生", "こうちょうせんせい", "kepala sekolah"),
    ],
  },
  {
    patternKey: "nai-kagiri",
    prompt: "Selama sakitnya belum sembuh, dia tidak bisa kembali bekerja.",
    answer: "病気が治らない限り、彼は仕事に戻れない。",
    kana: "びょうきがなおらないかぎり、かれはしごとにもどれない。",
    keyVocab: [
      v("病気", "びょうき", "penyakit"),
      v("治る", "なおる", "sembuh"),
    ],
  },
  {
    patternKey: "nai-kagiri",
    prompt: "Kecuali kamu datang sendiri, kami tidak bisa memulai rapat.",
    answer: "あなたが自分で来ない限り、会議を始められません。",
    kana: "あなたがじぶんでこないかぎり、かいぎをはじめられません。",
    keyVocab: [
      v("会議", "かいぎ", "rapat"),
      v("始める", "はじめる", "memulai"),
    ],
  },
  {
    patternKey: "nai-kagiri",
    prompt: "Selama harganya tidak turun, saya tidak akan membeli rumah itu.",
    answer: "値段が下がらない限り、あの家は買わない。",
    kana: "ねだんがさがらないかぎり、あのいえはかわない。",
    keyVocab: [
      v("下がる", "さがる", "turun"),
      v("買う", "かう", "membeli"),
    ],
  },
  {
    patternKey: "nai-kagiri",
    prompt: "Kecuali ada masalah besar, rencana ini tetap dijalankan.",
    answer: "大きな問題が出ない限り、この計画は実行する。",
    kana: "おおきなもんだいがでないかぎり、このけいかくはじっこうする。",
    keyVocab: [
      v("計画", "けいかく", "rencana"),
      v("実行", "じっこう", "menjalankan"),
    ],
  },
];

export { questions };