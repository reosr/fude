// Skenario latihan terjemahan bab 57 (N3 Bunpou 7).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 57,
  level: "N3",
  title: "N3 Bunpou 7: Kata Kerja Gabungan, Pengalaman, dan Urgensi",
  patterns: [
    { key: "te-miruto", label: "～てみると", grammarIndex: 0 },
    { key: "au", label: "～合う", grammarIndex: 1 },
    { key: "kiru", label: "～切る", grammarIndex: 3 },
    { key: "naosu", label: "～直す", grammarIndex: 6 },
    { key: "nuku", label: "～抜く", grammarIndex: 7 },
    { key: "you-ga-nai", label: "～ようがない", grammarIndex: 9 },
    { key: "zu-ni-wa-irarenai", label: "～ずにはいられない", grammarIndex: 10 },
    { key: "te-hajimete", label: "～てはじめて", grammarIndex: 11 },
    { key: "baai-ja-nai", label: "～ている場合じゃない", grammarIndex: 13 },
    { key: "sou-ni-naru", label: "～そうになる", grammarIndex: 15 },
    { key: "buri-ni", label: "～ぶりに", grammarIndex: 19 },
    { key: "furi-wo-suru", label: "～ふりをする", grammarIndex: 20 },
  ],
};

const questions = [
  // Pola 0 — てみると.
  {
    patternKey: "te-miruto",
    prompt: "Setelah mencoba memasaknya sendiri, ternyata rasanya lebih enak daripada yang saya kira.",
    answer: "自分で作ってみると、想像よりおいしくできた。",
    kana: "じぶんでつくってみると、そうぞうよりおいしくできた。",
    keyVocab: [
      v("作る", "つくる", "membuat"),
      v("想像", "そうぞう", "bayangan"),
    ],
  },
  {
    patternKey: "te-miruto",
    prompt: "Ketika saya membuka kotaknya, ternyata ada hadiah di dalamnya.",
    answer: "箱を開けてみると、中にプレゼントが入っていた。",
    kana: "はこをあけてみると、なかにぷれぜんとがはいっていた。",
    keyVocab: [
      v("箱", "はこ", "kotak"),
      v("プレゼント", "プレゼント", "hadiah"),
    ],
  },
  {
    patternKey: "te-miruto",
    prompt: "Setelah mencoba menginap di hotel itu, ternyata sangat tenang dan saya bisa tidur nyenyak.",
    answer: "そのホテルに泊まってみると、とても静かでぐっすり眠れた。",
    kana: "そのほてるにとまってみると、とてもしずかでぐっすりねむれた。",
    keyVocab: [
      v("ホテル", "ホテル", "hotel"),
      v("泊まる", "とまる", "menginap"),
    ],
  },
  {
    patternKey: "te-miruto",
    prompt: "Setelah melihat papan pengumuman, ternyata kelasnya berubah.",
    answer: "掲示板を見てみると、授業の教室が変わっていた。",
    kana: "けいじばんをみてみると、じゅぎょうのきょうしつがかわっていた。",
    keyVocab: [
      v("掲示板", "けいじばん", "papan pengumuman"),
      v("授業", "じゅぎょう", "pelajaran"),
    ],
  },
  {
    patternKey: "te-miruto",
    prompt: "Setelah mencoba menjalankan mesin ini, ternyata pengoperasiannya sangat mudah.",
    answer: "この機械を動かしてみると、操作がとても簡単だった。",
    kana: "このきかいをうごかしてみると、そうさがとてもかんたんだった。",
    keyVocab: [
      v("機械", "きかい", "mesin"),
      v("操作", "そうさ", "pengoperasian"),
    ],
  },

  // Pola 1 — 合う.
  {
    patternKey: "au",
    prompt: "Seluruh kelas saling mengeluarkan ide lalu menentukan tema festival budaya.",
    answer: "クラスのみんなでアイデアを出し合って、文化祭のテーマを決めた。",
    kana: "くらすのみんなであいであをだしあって、ぶんかさいのてーまをきめた。",
    keyVocab: [
      v("文化祭", "ぶんかさい", "festival budaya"),
      v("テーマ", "テーマ", "tema"),
    ],
  },
  {
    patternKey: "au",
    prompt: "Kedua tim saling menghormati dan bermain dengan sportif.",
    answer: "両チームはお互いを尊重し合って、公平に試合をした。",
    kana: "りょうちーむはおたがいをそんちょうしあって、こうへいにしあいをした。",
    keyVocab: [
      v("尊重", "そんちょう", "menghormati"),
      v("試合", "しあい", "pertandingan"),
    ],
  },
  {
    patternKey: "au",
    prompt: "Kakak perempuan dan adik laki-laki saling berbagi kue lalu memakannya.",
    answer: "姉と弟はケーキを分け合って食べた。",
    kana: "あねとおとうとはけーきをわけあってたべた。",
    keyVocab: [
      v("姉", "あね", "kakak perempuan"),
      v("ケーキ", "ケーキ", "kue"),
    ],
  },
  {
    patternKey: "au",
    prompt: "Saat kesulitan, teman-teman saling menyemangati.",
    answer: "困ったときは、友達同士で励まし合う。",
    kana: "こまったときは、ともだちどうしではげましあう。",
    keyVocab: [
      v("励ます", "はげます", "menyemangati"),
      v("友達同士", "ともだちどうし", "sesama teman"),
    ],
  },
  {
    patternKey: "au",
    prompt: "Peserta saling mengajari bahasa masing-masing.",
    answer: "参加者はお互いに自分の国の言葉を教え合った。",
    kana: "さんかしゃはおたがいにじぶんのくにのことばをおしえあった。",
    keyVocab: [
      v("参加者", "さんかしゃ", "peserta"),
      v("言葉", "ことば", "bahasa"),
    ],
  },

  // Pola 2 — 切る.
  {
    patternKey: "kiru",
    prompt: "Saya berhasil menyelesaikan seluruh pekerjaan rumah dalam tiga jam.",
    answer: "三時間で宿題を全部やり切った。",
    kana: "さんじかんでしゅくだいをぜんぶやりきった。",
    keyVocab: [
      v("宿題", "しゅくだい", "pekerjaan rumah"),
      v("全部", "ぜんぶ", "seluruhnya"),
    ],
  },
  {
    patternKey: "kiru",
    prompt: "Dia meminum seluruh isi botol air dalam sekejap.",
    answer: "彼は一気にペットボトルの水を飲み切った。",
    kana: "かれはいっきにぺっとぼとるのみずをのみきった。",
    keyVocab: [
      v("一気に", "いっきに", "dalam sekejap"),
      v("水", "みず", "air"),
    ],
  },
  {
    patternKey: "kiru",
    prompt: "Saya menghabiskan novel panjang ini dalam dua hari.",
    answer: "この長い小説を二日で読み切った。",
    kana: "このながいしょうせつをふつかでよみきった。",
    keyVocab: [
      v("小説", "しょうせつ", "novel"),
      v("二日", "ふつか", "dua hari"),
    ],
  },
  {
    patternKey: "kiru",
    prompt: "Tim kami berhasil membuat semua produk itu sebelum tenggat.",
    answer: "私たちのチームは締め切りまでに製品を全部作り切った。",
    kana: "わたしたちのちーむはしめきりまでにせいひんをぜんぶつくりきった。",
    keyVocab: [
      v("締め切り", "しめきり", "tenggat"),
      v("製品", "せいひん", "produk"),
    ],
  },
  {
    patternKey: "kiru",
    prompt: "Saya berniat menyelesaikan laporan itu malam ini, walaupun harus begadang.",
    answer: "今夜は徹夜してでも報告書を書き切るつもりだ。",
    kana: "こんやはてつやしてでもほうこくしょをかききるつもりだ。",
    keyVocab: [
      v("徹夜", "てつや", "begadang"),
      v("報告書", "ほうこくしょ", "laporan"),
    ],
  },

  // Pola 3 — 直す.
  {
    patternKey: "naosu",
    prompt: "Karena nama saya salah, saya menulis ulang formulirnya.",
    answer: "名前を間違えたので、申込書を書き直した。",
    kana: "なまえをまちがえたので、もうしこみしょをかきなおした。",
    keyVocab: [
      v("申込書", "もうしこみしょ", "formulir"),
      v("間違える", "まちがえる", "salah"),
    ],
  },
  {
    patternKey: "naosu",
    prompt: "Setelah mendengar pendapat teman, saya mempertimbangkan kembali rencana perjalanan.",
    answer: "友達の意見を聞いて、旅行の予定を考え直した。",
    kana: "ともだちのいけんをきいて、りょこうのよていをかんがえなおした。",
    keyVocab: [
      v("意見", "いけん", "pendapat"),
      v("予定", "よてい", "rencana"),
    ],
  },
  {
    patternKey: "naosu",
    prompt: "Sebaiknya kita meninjau ulang jadwal rapat.",
    answer: "会議の日程をもう一度見直したほうがいい。",
    kana: "かいぎのにっていをもういちどみなおしたほうがいい。",
    keyVocab: [
      v("日程", "にってい", "jadwal"),
      v("会議", "かいぎ", "rapat"),
    ],
  },
  {
    patternKey: "naosu",
    prompt: "Karena ukurannya terlalu besar, saya menjahit ulang bajunya.",
    answer: "サイズが大きすぎたので、服を縫い直した。",
    kana: "さいずがおおきすぎたので、ふくをぬいなおした。",
    keyVocab: [
      v("サイズ", "サイズ", "ukuran"),
      v("服", "ふく", "baju"),
    ],
  },
  {
    patternKey: "naosu",
    prompt: "Karena rusak, tukang kayu itu membuat ulang meja tersebut.",
    answer: "壊れていたので、その机を作り直した。",
    kana: "こわれていたので、そのつくえをつくりなおした。",
    keyVocab: [
      v("机", "つくえ", "meja"),
      v("壊れる", "こわれる", "rusak"),
    ],
  },

  // Pola 4 — 抜く.
  {
    patternKey: "nuku",
    prompt: "Dia berhasil menuntaskan maraton meskipun cuaca panas.",
    answer: "暑い中、彼は最後までマラソンを走り抜いた。",
    kana: "あついなか、かれはさいごまでまらそんをはしりぬいた。",
    keyVocab: [
      v("マラソン", "マラソン", "maraton"),
      v("走る", "はしる", "berlari"),
    ],
  },
  {
    patternKey: "nuku",
    prompt: "Saya akan memikirkan masalah itu sampai tuntas sebelum memutuskan.",
    answer: "決める前に、この問題についてとことん考え抜くつもりだ。",
    kana: "きめるまえに、このもんだいについてとことんかんがえぬくつもりだ。",
    keyVocab: [
      v("問題", "もんだい", "masalah"),
      v("決める", "きめる", "memutuskan"),
    ],
  },
  {
    patternKey: "nuku",
    prompt: "Dia melindungi keluarganya sampai akhir selama bertahun-tahun.",
    answer: "彼は長い間、家族を守り抜いた。",
    kana: "かれはながいあいだ、かぞくをまもりぬいた。",
    keyVocab: [
      v("家族", "かぞく", "keluarga"),
      v("守る", "まもる", "melindungi"),
    ],
  },
  {
    patternKey: "nuku",
    prompt: "Dia bertahan menjalani latihan keras itu sampai akhir.",
    answer: "彼女は厳しい訓練を最後まで耐え抜いた。",
    kana: "かのじょはきびしいくんれんをさいごまでたえぬいた。",
    keyVocab: [
      v("訓練", "くんれん", "latihan"),
      v("耐える", "たえる", "bertahan"),
    ],
  },
  {
    patternKey: "nuku",
    prompt: "Meskipun ditentang, dia mempertahankan keyakinannya sampai akhir.",
    answer: "どんなに反対されても、彼は自分の信念を貫き抜いた。",
    kana: "どんなにはんたいされても、かれはじぶんのしんねんをつらぬきぬいた。",
    keyVocab: [
      v("信念", "しんねん", "keyakinan"),
      v("貫く", "つらぬく", "mempertahankan"),
    ],
  },

  // Pola 5 — ようがない.
  {
    patternKey: "you-ga-nai",
    prompt: "Karena tidak tahu kontaknya, saya tidak punya cara untuk memberi kabar kepadanya.",
    answer: "連絡先が分からなくて、彼に知らせようがない。",
    kana: "れんらくさきがわからなくて、かれにしらせようがない。",
    keyVocab: [
      v("連絡先", "れんらくさき", "kontak"),
      v("知らせる", "しらせる", "memberi kabar"),
    ],
  },
  {
    patternKey: "you-ga-nai",
    prompt: "Karena tidak ada kunci, tidak ada cara untuk membuka pintunya.",
    answer: "鍵がないので、ドアを開けようがない。",
    kana: "かぎがないので、どあをあけようがない。",
    keyVocab: [
      v("鍵", "かぎ", "kunci"),
      v("ドア", "ドア", "pintu"),
    ],
  },
  {
    patternKey: "you-ga-nai",
    prompt: "Karena tidak ada kartu asuransi, tidak ada cara untuk melanjutkan prosedurnya.",
    answer: "保険証がないので、手続きを進めようがない。",
    kana: "ほけんしょうがないので、てつづきをすすめようがない。",
    keyVocab: [
      v("保険証", "ほけんしょう", "kartu asuransi"),
      v("手続き", "てつづき", "prosedur"),
    ],
  },
  {
    patternKey: "you-ga-nai",
    prompt: "Tulisannya terlalu kecil, tidak ada cara untuk membacanya.",
    answer: "小さすぎる字で書いてあって、読もうがない。",
    kana: "ちいさすぎるじでかいてあって、よもうがない。",
    keyVocab: [
      v("字", "じ", "tulisan"),
      v("読む", "よむ", "membaca"),
    ],
  },
  {
    patternKey: "you-ga-nai",
    prompt: "Karena listrik padam, tidak ada cara untuk menyalakan televisi.",
    answer: "電気が止まっていて、テレビをつけようがない。",
    kana: "でんきがとまっていて、てれびをつけようがない。",
    keyVocab: [
      v("電気", "でんき", "listrik"),
      v("止まる", "とまる", "padam/berhenti"),
    ],
  },

  // Pola 6 — ずにはいられない.
  {
    patternKey: "zu-ni-wa-irarenai",
    prompt: "Mendengar kata-kata lembutnya, saya tidak bisa menahan tangis.",
    answer: "彼の優しい言葉を聞いて、泣かずにはいられなかった。",
    kana: "かれのやさしいことばをきいて、なかずにはいられなかった。",
    keyVocab: [
      v("言葉", "ことば", "kata-kata"),
      v("泣く", "なく", "menangis"),
    ],
  },
  {
    patternKey: "zu-ni-wa-irarenai",
    prompt: "Karena terlalu lapar, saya tidak bisa menahan diri untuk menghabiskan semua makanan di depan.",
    answer: "お腹が空きすぎて、目の前の料理を全部食べずにはいられなかった。",
    kana: "おなかがすきすぎて、めのまえのりょうりをぜんぶたべずにはいられなかった。",
    keyVocab: [
      v("お腹", "おなか", "perut"),
      v("料理", "りょうり", "makanan"),
    ],
  },
  {
    patternKey: "zu-ni-wa-irarenai",
    prompt: "Kalau mendengar cerita lucu, saya tidak bisa menahan tawa.",
    answer: "面白い話を聞くと、つい笑わずにはいられない。",
    kana: "おもしろいはなしをきくと、ついわらわずにはいられない。",
    keyVocab: [
      v("面白い", "おもしろい", "lucu"),
      v("笑う", "わらう", "tertawa"),
    ],
  },
  {
    patternKey: "zu-ni-wa-irarenai",
    prompt: "Melihat anak kecil menangis, saya tidak bisa menahan diri untuk memeluknya.",
    answer: "泣いている子供を見ると、抱きしめずにはいられなかった。",
    kana: "ないているこどもをみると、だきしめずにはいられなかった。",
    keyVocab: [
      v("子供", "こども", "anak"),
      v("抱きしめる", "だきしめる", "memeluk"),
    ],
  },
  {
    patternKey: "zu-ni-wa-irarenai",
    prompt: "Setiap kali mendengar lagu ini, saya tidak bisa menahan diri untuk mengingat kampung halaman.",
    answer: "この歌を聞くたびに、故郷を思い出さずにはいられない。",
    kana: "このうたをきくたびに、こきょうをおもいださずにはいられない。",
    keyVocab: [
      v("故郷", "こきょう", "kampung halaman"),
      v("思い出す", "おもいだす", "mengingat"),
    ],
  },

  // Pola 7 — てはじめて.
  {
    patternKey: "te-hajimete",
    prompt: "Baru setelah sakit, saya memahami betapa berharganya kesehatan.",
    answer: "病気になってはじめて、健康のありがたさがわかった。",
    kana: "びょうきになってはじめて、けんこうのありがたさがわかった。",
    keyVocab: [
      v("健康", "けんこう", "kesehatan"),
      v("病気", "びょうき", "sakit"),
    ],
  },
  {
    patternKey: "te-hajimete",
    prompt: "Baru setelah benar-benar bekerja, saya merasakan kerasnya dunia kerja.",
    answer: "実際に働いてはじめて、社会の厳しさを感じた。",
    kana: "じっさいにはたらいてはじめて、しゃかいのきびしさをかんじた。",
    keyVocab: [
      v("社会", "しゃかい", "masyarakat"),
      v("厳しさ", "きびしさ", "kerasnya"),
    ],
  },
  {
    patternKey: "te-hajimete",
    prompt: "Baru setelah tinggal di luar negeri, saya memahami kepraktisan Jepang.",
    answer: "海外で生活してはじめて、日本の便利さが分かった。",
    kana: "かいがいでせいかつしてはじめて、にほんのべんりさがわかった。",
    keyVocab: [
      v("海外", "かいがい", "luar negeri"),
      v("便利さ", "べんりさ", "kepraktisan"),
    ],
  },
  {
    patternKey: "te-hajimete",
    prompt: "Baru setelah mengasuh anak, saya memahami perjuangan orang tua.",
    answer: "子育てをしてはじめて、両親の苦労が分かった。",
    kana: "こそだてをしてはじめて、りょうしんのくろうがわかった。",
    keyVocab: [
      v("子育て", "こそだて", "mengasuh anak"),
      v("両親", "りょうしん", "orang tua"),
    ],
  },
  {
    patternKey: "te-hajimete",
    prompt: "Baru setelah membaca buku itu, saya bisa memahami pemikirannya.",
    answer: "その本を読んではじめて、彼の考えが理解できた。",
    kana: "そのほんをよんではじめて、かれのかんがえがりかいできた。",
    keyVocab: [
      v("本", "ほん", "buku"),
      v("理解", "りかい", "memahami"),
    ],
  },

  // Pola 8 — ている場合じゃない.
  {
    patternKey: "baai-ja-nai",
    prompt: "Karena ujiannya besok, ini bukan saatnya bersantai.",
    answer: "試験が明日なのだから、のんびりしている場合じゃない。",
    kana: "しけんがあしたなのだから、のんびりしているばあいじゃない。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("のんびり", "のんびり", "bersantai"),
    ],
  },
  {
    patternKey: "baai-ja-nai",
    prompt: "Saat bencana, bukan waktunya menangis.",
    answer: "災害のときは、泣いている場合ではない。",
    kana: "さいがいのときは、ないているばあいではない。",
    keyVocab: [
      v("災害", "さいがい", "bencana"),
      v("泣く", "なく", "menangis"),
    ],
  },
  {
    patternKey: "baai-ja-nai",
    prompt: "Karena semua orang menunggu, ini bukan saatnya ragu.",
    answer: "みんなが待っているのだから、迷っている場合じゃない。",
    kana: "みんながまっているのだから、まよっているばあいじゃない。",
    keyVocab: [
      v("待つ", "まつ", "menunggu"),
      v("迷う", "まよう", "ragu"),
    ],
  },
  {
    patternKey: "baai-ja-nai",
    prompt: "Pelanggan sedang kesusahan. Ini bukan saatnya memberi salam.",
    answer: "お客さんが困っている。あいさつしている場合じゃない。",
    kana: "おきゃくさんがこまっている。あいさつしているばあいじゃない。",
    keyVocab: [
      v("お客さん", "おきゃくさん", "pelanggan"),
      v("あいさつ", "あいさつ", "memberi salam"),
    ],
  },
  {
    patternKey: "baai-ja-nai",
    prompt: "Karena tenggatnya hari ini, ini bukan saatnya tidur.",
    answer: "締め切りが今日だから、寝ている場合じゃない。",
    kana: "しめきりがきょうだから、ねているばあいじゃない。",
    keyVocab: [
      v("締め切り", "しめきり", "tenggat"),
      v("寝る", "ねる", "tidur"),
    ],
  },

  // Pola 9 — そうになる.
  {
    patternKey: "sou-ni-naru",
    prompt: "Saya tersandung di undakan dan hampir jatuh.",
    answer: "段差につまずいて、転びそうになった。",
    kana: "だんさにつまずいて、ころびそうになった。",
    keyVocab: [
      v("段差", "だんさ", "undakan"),
      v("転ぶ", "ころぶ", "jatuh"),
    ],
  },
  {
    patternKey: "sou-ni-naru",
    prompt: "Mencium aroma masakan enak membuat saya hampir mengeluarkan air liur.",
    answer: "おいしい料理の匂いを嗅いで、よだれが出そうになった。",
    kana: "おいしいりょうりのにおいをかいで、よだれがでそうになった。",
    keyVocab: [
      v("匂い", "におい", "aroma"),
      v("よだれ", "よだれ", "air liur"),
    ],
  },
  {
    patternKey: "sou-ni-naru",
    prompt: "Karena terlalu sibuk, saya hampir lupa urusan penting.",
    answer: "忙しすぎて、大事な用事を忘れそうになった。",
    kana: "いそがしすぎて、だいじなようじをわすれそうになった。",
    keyVocab: [
      v("用事", "ようじ", "urusan"),
      v("忘れる", "わすれる", "lupa"),
    ],
  },
  {
    patternKey: "sou-ni-naru",
    prompt: "Tiba-tiba terdengar suara keras, saya kaget dan hampir berteriak.",
    answer: "急に大きな音がして、びっくりして叫びそうになった。",
    kana: "きゅうにおおきなおとがして、びっくりしてさけびそうになった。",
    keyVocab: [
      v("音", "おと", "suara"),
      v("叫ぶ", "さけぶ", "berteriak"),
    ],
  },
  {
    patternKey: "sou-ni-naru",
    prompt: "Sambil mendengarkan cerita panjang, saya hampir tertidur.",
    answer: "長い話を聞きながら、眠りそうになった。",
    kana: "ながいはなしをききながら、ねむりそうになった。",
    keyVocab: [
      v("眠る", "ねむる", "tertidur"),
      v("長い", "ながい", "panjang"),
    ],
  },

  // Pola 10 — ぶりに.
  {
    patternKey: "buri-ni",
    prompt: "Saya makan masakan ibu lagi untuk pertama kalinya setelah tiga tahun.",
    answer: "三年ぶりに母の料理を食べた。",
    kana: "さんねんぶりにははのりょうりをたべた。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("料理", "りょうり", "masakan"),
    ],
  },
  {
    patternKey: "buri-ni",
    prompt: "Saya berenang di kolam renang untuk pertama kalinya setelah dua bulan.",
    answer: "二か月ぶりにプールで泳いだ。",
    kana: "にかげつぶりにぷーるでおよいだ。",
    keyVocab: [
      v("二か月", "にかげつ", "dua bulan"),
      v("泳ぐ", "およぐ", "berenang"),
    ],
  },
  {
    patternKey: "buri-ni",
    prompt: "Saya makan bersama seluruh keluarga untuk pertama kalinya setelah satu tahun.",
    answer: "一年ぶりに家族みんなで食事をした。",
    kana: "いちねんぶりにかぞくみんなでしょくじをした。",
    keyVocab: [
      v("一年", "いちねん", "satu tahun"),
      v("食事", "しょくじ", "makan"),
    ],
  },
  {
    patternKey: "buri-ni",
    prompt: "Setelah sekian lama tidak mengunjungi almamater, saya merasa rindu.",
    answer: "久しぶりに母校を訪ねて、懐かしい気持ちになった。",
    kana: "ひさしぶりにぼこうをおとずれて、なつかしいきもちになった。",
    keyVocab: [
      v("母校", "ぼこう", "almamater"),
      v("懐かしい", "なつかしい", "rindu"),
    ],
  },
  {
    patternKey: "buri-ni",
    prompt: "Setelah tiga hari baru mandi, badan terasa segar.",
    answer: "三日ぶりにシャワーを浴びて、さっぱりした。",
    kana: "みっかぶりにしゃわーをあびて、さっぱりした。",
    keyVocab: [
      v("シャワー", "シャワー", "shower"),
      v("浴びる", "あびる", "mandi"),
    ],
  },

  // Pola 11 — ふりをする.
  {
    patternKey: "furi-wo-suru",
    prompt: "Dia berpura-pura sedang bekerja, padahal sebenarnya bermain game.",
    answer: "彼は仕事をしているふりをして、本当はゲームをしていた。",
    kana: "かれはしごとをしているふりをして、ほんとうはげーむをしていた。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("本当", "ほんとう", "sebenarnya"),
    ],
  },
  {
    patternKey: "furi-wo-suru",
    prompt: "Dia berpura-pura tidak lelah, padahal sebenarnya mengantuk.",
    answer: "疲れていないふりをしていたが、実は眠かった。",
    kana: "つかれていないふりをしていたが、じつはねむかった。",
    keyVocab: [
      v("疲れる", "つかれる", "lelah"),
      v("実は", "じつは", "sebenarnya"),
    ],
  },
  {
    patternKey: "furi-wo-suru",
    prompt: "Dia berpura-pura tidak mendengar sambil melihat ke luar jendela.",
    answer: "彼女は聞いていないふりをして、窓の外を見ていた。",
    kana: "かのじょはきいていないふりをして、まどのそとをみていた。",
    keyVocab: [
      v("窓", "まど", "jendela"),
      v("外", "そと", "luar"),
    ],
  },
  {
    patternKey: "furi-wo-suru",
    prompt: "Anak-anak berpura-pura tidak melihat sambil tertawa diam-diam.",
    answer: "子供たちは見ていないふりをして、こっそり笑っていた。",
    kana: "こどもたちはみていないふりをして、こっそりわらっていた。",
    keyVocab: [
      v("子供", "こども", "anak"),
      v("笑う", "わらう", "tertawa"),
    ],
  },
  {
    patternKey: "furi-wo-suru",
    prompt: "Dia berpura-pura menjadi guru dan mengejutkan semua orang.",
    answer: "先生のふりをして、みんなを驚かせた。",
    kana: "せんせいのふりをして、みんなをおどろかせた。",
    keyVocab: [
      v("先生", "せんせい", "guru"),
      v("驚かす", "おどろかす", "mengejutkan"),
    ],
  },
];

export { questions };