// Skenario latihan terjemahan bab 58 (N3 Bunpou 8).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });

export const bankInfo = {
  bab: 58,
  level: "N3",
  title: "N3 Bunpou 8: Syarat, Ketentuan, Kecenderungan, dan Sistem",
  patterns: [
    { key: "nai-koto-wa-nai", label: "～ないことはない", grammarIndex: 0 },
    { key: "ikura-temo", label: "いくら～ても", grammarIndex: 1 },
    { key: "tatoe-temo", label: "たとえ～ても", grammarIndex: 2 },
    { key: "sae", label: "～さえ", grammarIndex: 3 },
    { key: "gimi", label: "～気味", grammarIndex: 6 },
    { key: "darake", label: "～だらけ", grammarIndex: 7 },
    { key: "muki", label: "～向き", grammarIndex: 8 },
    { key: "muke", label: "～向け", grammarIndex: 9 },
    { key: "wo-hajime", label: "～をはじめ", grammarIndex: 12 },
    { key: "ni-yotte-wa", label: "～によっては", grammarIndex: 17 },
    { key: "koto-ni-shite-iru", label: "～ことにしている", grammarIndex: 18 },
    { key: "koto-ni-natte-iru", label: "～ことになっている", grammarIndex: 19 },
  ],
};

const questions = [
  // Pola 0 — ないことはない.
  {
    patternKey: "nai-koto-wa-nai",
    prompt: "Bukan berarti tidak paham, tetapi saya rasa sulit untuk setuju.",
    answer: "分からないことはないが、賛成は難しいと思う。",
    kana: "わからないことはないが、さんせいはむずかしいとおもう。",
    keyVocab: [
      v("賛成", "さんせい", "setuju"),
      v("難しい", "むずかしい", "sulit"),
    ],
  },
  {
    patternKey: "nai-koto-wa-nai",
    prompt: "Bukan berarti tidak bisa memasak, tetapi saya tidak punya waktu.",
    answer: "料理ができないことはないが、時間がない。",
    kana: "りょうりができないことはないが、じかんがない。",
    keyVocab: [
      v("料理", "りょうり", "memasak"),
      v("時間", "じかん", "waktu"),
    ],
  },
  {
    patternKey: "nai-koto-wa-nai",
    prompt: "Bukan berarti tidak mau pergi, tetapi besok ada ujian.",
    answer: "行きたくないことはないが、明日試験がある。",
    kana: "いきたくないことはないが、あしたしけんがある。",
    keyVocab: [
      v("試験", "しけん", "ujian"),
      v("明日", "あした", "besok"),
    ],
  },
  {
    patternKey: "nai-koto-wa-nai",
    prompt: "Bukan berarti tidak bisa dipakai, tetapi sudah cukup tua.",
    answer: "使えないことはないが、もう古い。",
    kana: "つかえないことはないが、もうふるい。",
    keyVocab: [
      v("使う", "つかう", "memakai"),
      v("古い", "ふるい", "tua"),
    ],
  },
  {
    patternKey: "nai-koto-wa-nai",
    prompt: "Bukan berarti tidak bisa tinggal di kota ini, tetapi hidupnya mahal.",
    answer: "この町に住めないことはないが、生活費が高い。",
    kana: "このまちにすめないことはないが、せいかつひがたかい。",
    keyVocab: [
      v("住む", "すむ", "tinggal"),
      v("生活費", "せいかつひ", "biaya hidup"),
    ],
  },

  // Pola 1 — いくら～ても.
  {
    patternKey: "ikura-temo",
    prompt: "Sebanyak apa pun saya memanggil, dia tidak mau bangun.",
    answer: "いくら呼んでも、彼は起きない。",
    kana: "いくらよんでも、かれはおきない。",
    keyVocab: [
      v("呼ぶ", "よぶ", "memanggil"),
      v("起きる", "おきる", "bangun"),
    ],
  },
  {
    patternKey: "ikura-temo",
    prompt: "Sesibuk apa pun, saya berusaha menghabiskan waktu dengan keluarga.",
    answer: "いくら忙しくても、家族との時間を作るようにしている。",
    kana: "いくらいそがしくても、かぞくとのじかんをつくるようにしている。",
    keyVocab: [
      v("忙しい", "いそがしい", "sibuk"),
      v("家族", "かぞく", "keluarga"),
    ],
  },
  {
    patternKey: "ikura-temo",
    prompt: "Sejauh apa pun jaraknya, dia tetap bersepeda ke sekolah.",
    answer: "いくら距離があっても、彼は自転車で学校へ通う。",
    kana: "いくらきょりがあっても、かれはじてんしゃでがっこうへかよう。",
    keyVocab: [
      v("距離", "きょり", "jarak"),
      v("通う", "かよう", "pergi rutin"),
    ],
  },
  {
    patternKey: "ikura-temo",
    prompt: "Semahal apa pun, kalau tidak enak saya tidak akan membelinya.",
    answer: "いくら高くても、おいしくなければ買わない。",
    kana: "いくらたかくても、おいしくなければかわない。",
    keyVocab: [
      v("高い", "たかい", "mahal"),
      v("買う", "かう", "membeli"),
    ],
  },
  {
    patternKey: "ikura-temo",
    prompt: "Sekunci apa pun alat baru itu, kalau cara pakainya sulit dipahami saya tidak akan memakainya.",
    answer: "いくら新しい道具でも、使い方が分かりにくければ使わない。",
    kana: "いくらあたらしいどうぐでも、つかいかたがわかりにくければつかわない。",
    keyVocab: [
      v("道具", "どうぐ", "alat"),
      v("使い方", "つかいかた", "cara pakai"),
    ],
  },

  // Pola 2 — たとえ～ても.
  {
    patternKey: "tatoe-temo",
    prompt: "Sekalipun tidak ada yang datang, saya akan tetap memulai acaranya.",
    answer: "たとえ誰も来なくても、私はイベントを始める。",
    kana: "たとえだれもこなくても、わたしはべんとをはじめる。",
    keyVocab: [
      v("誰も", "だれも", "tidak ada yang"),
      v("始める", "はじめる", "memulai"),
    ],
  },
  {
    patternKey: "tatoe-temo",
    prompt: "Sekalipun harganya mahal, saya ingin membelinya sebagai hadiah untuk ibu.",
    answer: "たとえ高くても、母へのプレゼントとして買いたい。",
    kana: "たとえたかくても、ははへのぷれぜんととしてかいたい。",
    keyVocab: [
      v("母", "はは", "ibu"),
      v("プレゼント", "プレゼント", "hadiah"),
    ],
  },
  {
    patternKey: "tatoe-temo",
    prompt: "Sekalipun tidak diterima di perusahaan itu, masih banyak kesempatan lain.",
    answer: "たとえ面接に落ちても、ほかにもチャンスはある。",
    kana: "たとえめんせつにおちても、ほかにもちゃんすはある。",
    keyVocab: [
      v("面接", "めんせつ", "wawancara"),
      v("チャンス", "チャンス", "kesempatan"),
    ],
  },
  {
    patternKey: "tatoe-temo",
    prompt: "Sekalipun dia seorang teman dekat, ada hal yang tidak boleh dikatakannya.",
    answer: "たとえ親しい友達でも、言ってはいけないことがある。",
    kana: "たとえしたしいともだちでも、いってはいけないことがある。",
    keyVocab: [
      v("親しい", "したしい", "dekat"),
      v("友達", "ともだち", "teman"),
    ],
  },
  {
    patternKey: "tatoe-temo",
    prompt: "Sekalipun hari libur, saya bangun pagi karena ada pertandingan.",
    answer: "たとえ休みでも、試合があるので早く起きる。",
    kana: "たとえやすみでも、しあいがあるのではやくおきる。",
    keyVocab: [
      v("休み", "やすみ", "libur"),
      v("試合", "しあい", "pertandingan"),
    ],
  },

  // Pola 3 — さえ.
  {
    patternKey: "sae",
    prompt: "Asalkan punya uang, saya ingin berkeliling dunia.",
    answer: "お金さえあれば、世界を旅行したい。",
    kana: "おかねさえあれば、せかいをりょこうしたい。",
    keyVocab: [
      v("お金", "おかね", "uang"),
      v("世界", "せかい", "dunia"),
    ],
  },
  {
    patternKey: "sae",
    prompt: "Asalkan ada komputer, pekerjaan ini bisa selesai malam ini.",
    answer: "パソコンさえあれば、この仕事は今夜終わる。",
    kana: "ぱそこんさえあれば、このしごとはこんやおわる。",
    keyVocab: [
      v("パソコン", "パソコン", "komputer"),
      v("今夜", "こんや", "malam ini"),
    ],
  },
  {
    patternKey: "sae",
    prompt: "Asalkan menghubungi kantor sebelumnya, kita bisa masuk.",
    answer: "事前に会社へ連絡さえすれば、中に入れる。",
    kana: "じぜんにかいしゃへれんらくさえすれば、なかにはいれる。",
    keyVocab: [
      v("事前", "じぜん", "sebelumnya"),
      v("連絡", "れんらく", "menghubungi"),
    ],
  },
  {
    patternKey: "sae",
    prompt: "Asalkan menghafal rumus ini, soal ini bisa dijawab.",
    answer: "この公式さえ覚えれば、この問題は解ける。",
    kana: "このこうしきさえおぼえれば、このもんだいはとける。",
    keyVocab: [
      v("公式", "こうしき", "rumus"),
      v("覚える", "おぼえる", "menghafal"),
    ],
  },
  {
    patternKey: "sae",
    prompt: "Asalkan minum obat ini, demamnya pasti turun.",
    answer: "この薬さえ飲めば、熱は下がるはずだ。",
    kana: "このくすりさえのめば、ねつはさがるはずだ。",
    keyVocab: [
      v("薬", "くすり", "obat"),
      v("熱", "ねつ", "demam"),
    ],
  },

  // Pola 4 — 気味.
  {
    patternKey: "gimi",
    prompt: "Akhir-akhir ini saya agak kurang tidur, jadi wajah saya pucat.",
    answer: "最近、寝不足気味で、顔色が悪い。",
    kana: "さいきん、ねぶそくぎみで、かおいろがわるい。",
    keyVocab: [
      v("寝不足", "ねぶそく", "kurang tidur"),
      v("顔色", "かおいろ", "wajah"),
    ],
  },
  {
    patternKey: "gimi",
    prompt: "Karena makan berlebihan terus, berat badannya agak naik.",
    answer: "食べすぎが続いて、少し太り気味だ。",
    kana: "たべすぎがつづいて、すこしふとりぎみだ。",
    keyVocab: [
      v("太る", "ふとる", "gemuk/naik berat"),
      v("食べすぎ", "たべすぎ", "makan berlebihan"),
    ],
  },
  {
    patternKey: "gimi",
    prompt: "Karena pekerjaan bertambah, saya agak stres.",
    answer: "仕事が増えて、少しストレス気味だ。",
    kana: "しごとがふえて、すこしすとれすぎみだ。",
    keyVocab: [
      v("ストレス", "ストレス", "stres"),
      v("増える", "ふえる", "bertambah"),
    ],
  },
  {
    patternKey: "gimi",
    prompt: "Mesin ini agak sering bermasalah, kadang-kadang berhenti sendiri.",
    answer: "この機械は故障気味で、ときどき止まってしまう。",
    kana: "このきかいはこしょうぎみで、ときどきとまってしまう。",
    keyVocab: [
      v("機械", "きかい", "mesin"),
      v("故障", "こしょう", "kerusakan"),
    ],
  },
  {
    patternKey: "gimi",
    prompt: "Belakangan ini dia agak sering datang terlambat, jadi sering ditegur guru.",
    answer: "このごろ彼は遅刻気味で、よく先生に注意される。",
    kana: "このごろかれはちこくぎみで、よくせんせいにちゅういされる。",
    keyVocab: [
      v("遅刻", "ちこく", "terlambat"),
      v("注意", "ちゅうい", "teguran"),
    ],
  },

  // Pola 5 — だらけ.
  {
    patternKey: "darake",
    prompt: "Setelah berolahraga, kausnya penuh keringat.",
    answer: "運動の後で、Tシャツが汗だらけになった。",
    kana: "うんどうのあとで、てぃーしゃつがあせだらけになった。",
    keyVocab: [
      v("運動", "うんどう", "olahraga"),
      v("汗", "あせ", "keringat"),
    ],
  },
  {
    patternKey: "darake",
    prompt: "Karena sudah lama tidak dibersihkan, kamarnya penuh debu.",
    answer: "しばらく掃除していないので、部屋はほこりだらけだ。",
    kana: "しばらくそうじしていないので、へやはほこりだらけだ。",
    keyVocab: [
      v("掃除", "そうじ", "membersihkan"),
      v("部屋", "へや", "kamar"),
    ],
  },
  {
    patternKey: "darake",
    prompt: "Karena bermain di pantai, baju mereka penuh pasir.",
    answer: "海で遊んだので、服が砂だらけになった。",
    kana: "うみであそんだので、ふくがすなだらけになった。",
    keyVocab: [
      v("海", "うみ", "pantai/laut"),
      v("砂", "すな", "pasir"),
    ],
  },
  {
    patternKey: "darake",
    prompt: "Lantai toko penuh sampah setelah festival selesai.",
    answer: "祭りが終わったあと、店の前はごみだらけだった。",
    kana: "まつりがおわったあと、みせのまえはごみだらけだった。",
    keyVocab: [
      v("祭り", "まつり", "festival"),
      v("店", "みせ", "toko"),
    ],
  },
  {
    patternKey: "darake",
    prompt: "Halaman rumahnya penuh tanaman sehingga sulit masuk.",
    answer: "庭が草だらけで、入ることもできない。",
    kana: "にわがくさだらけで、はいることもできない。",
    keyVocab: [
      v("庭", "にわ", "halaman"),
      v("草", "くさ", "rumput/tanaman"),
    ],
  },

  // Pola 6 — 向き.
  {
    patternKey: "muki",
    prompt: "Pasta ini banyak proteinnya, jadi cocok untuk orang yang berolahraga.",
    answer: "このパスタはたんぱく質が多いので、運動する人向きだ。",
    kana: "このぱすたはたんぱくしつがおおいので、うんどうするひとむきだ。",
    keyVocab: [
      v("パスタ", "パスタ", "pasta"),
      v("たんぱく質", "たんぱくしつ", "protein"),
    ],
  },
  {
    patternKey: "muki",
    prompt: "Hotel ini kecil sehingga cocok untuk pasangan yang ingin menikmati waktu tenang.",
    answer: "このホテルは小さくて、静かに過ごしたいカップル向きだ。",
    kana: "このほてるはちいさくて、しずかにすごしたいかっぷるむきだ。",
    keyVocab: [
      v("カップル", "カップル", "pasangan"),
      v("過ごす", "すごす", "menikmati waktu"),
    ],
  },
  {
    patternKey: "muki",
    prompt: "Kamus ini hurufnya besar sehingga cocok untuk orang lanjut usia.",
    answer: "この辞書は文字が大きくて、お年寄り向きです。",
    kana: "このじしょはもじがおおきくて、おとしよりむきです。",
    keyVocab: [
      v("辞書", "じしょ", "kamus"),
      v("お年寄り", "おとしより", "orang lanjut usia"),
    ],
  },
  {
    patternKey: "muki",
    prompt: "Buku ini banyak gambarnya dan cocok untuk anak yang baru belajar bahasa Inggris.",
    answer: "この本は絵が多く、英語を初めて学ぶ子供向きだ。",
    kana: "このほんはえがおおく、えいごをはじめてまなぶこどもむきだ。",
    keyVocab: [
      v("絵", "え", "gambar"),
      v("学ぶ", "まなぶ", "belajar"),
    ],
  },
  {
    patternKey: "muki",
    prompt: "Meja ini tingginya bisa diubah sehingga cocok untuk orang yang bekerja lama.",
    answer: "この机は高さを変えられるので、長時間働く人向きです。",
    kana: "このつくえはたかさをかえられるので、ちょうじかんはたらくひとむきです。",
    keyVocab: [
      v("高さ", "たかさ", "tinggi"),
      v("長時間", "ちょうじかん", "waktu lama"),
    ],
  },

  // Pola 7 — 向け.
  {
    patternKey: "muke",
    prompt: "Papan petunjuk ini dibuat untuk wisatawan yang baru pertama kali datang.",
    answer: "この案内板は、初めて来る旅行者向けに作られた。",
    kana: "このあんないばんは、はじめてくるりょこうしゃむけにつくられた。",
    keyVocab: [
      v("案内板", "あんないばん", "papan petunjuk"),
      v("旅行者", "りょこうしゃ", "wisatawan"),
    ],
  },
  {
    patternKey: "muke",
    prompt: "Aplikasi ini ditujukan untuk orang asing yang belajar bahasa Jepang.",
    answer: "このアプリは、日本語を勉強する外国人向けだ。",
    kana: "このあぷりは、にほんごをべんきょうするがいこくじんむけだ。",
    keyVocab: [
      v("アプリ", "アプリ", "aplikasi"),
      v("外国人", "がいこくじん", "orang asing"),
    ],
  },
  {
    patternKey: "muke",
    prompt: "Lagu ini ditulis dengan kata-kata lembut untuk anak kecil.",
    answer: "この歌は、小さな子供向けに優しい言葉で書かれている。",
    kana: "このうたは、ちいさなこどもむけにやさしいことばでかかれている。",
    keyVocab: [
      v("歌", "うた", "lagu"),
      v("優しい", "やさしい", "lembut"),
    ],
  },
  {
    patternKey: "muke",
    prompt: "Penjelasan ini diadakan untuk siswa yang akan belajar di luar negeri tahun depan.",
    answer: "この説明会は、来年留学する学生向けに行われる。",
    kana: "このせつめいかいは、らいねんりゅうがくするがくせいむけにおこなわれる。",
    keyVocab: [
      v("説明会", "せつめいかい", "penjelasan"),
      v("留学", "りゅうがく", "belajar di luar negeri"),
    ],
  },
  {
    patternKey: "muke",
    prompt: "Produk ini dikembangkan untuk para ibu yang sibuk.",
    answer: "この商品は、忙しいお母さん向けに開発された。",
    kana: "このしょうひんは、いそがしいおかあさんむけにかいはつされた。",
    keyVocab: [
      v("商品", "しょうひん", "produk"),
      v("開発", "かいはつ", "pengembangan"),
    ],
  },

  // Pola 8 — をはじめ.
  {
    patternKey: "wo-hajime",
    prompt: "Di toko ini dijual berbagai buku, mulai dari buku foto.",
    answer: "この店では、写真集をはじめ、いろいろな本が売られている。",
    kana: "このみせでは、しゃしんしゅうをはじめ、いろいろなほんがうられている。",
    keyVocab: [
      v("写真集", "しゃしんしゅう", "buku foto"),
      v("本", "ほん", "buku"),
    ],
  },
  {
    patternKey: "wo-hajime",
    prompt: "Semua orang di perusahaan, mulai dari direktur, menghadiri rapat.",
    answer: "社長をはじめ、会社の全員が会議に出席した。",
    kana: "しゃちょうをはじめ、かいしゃのぜんいんがかいぎにしゅっせきした。",
    keyVocab: [
      v("社長", "しゃちょう", "direktur"),
      v("出席", "しゅっせき", "menghadiri"),
    ],
  },
  {
    patternKey: "wo-hajime",
    prompt: "Di Jepang ada banyak kuil tua, dimulai dari Kyoto.",
    answer: "京都をはじめ、日本には古いお寺がたくさんある。",
    kana: "きょうとをはじめ、にほんにはふるいおてらがたくさんある。",
    keyVocab: [
      v("京都", "きょうと", "Kyoto"),
      v("お寺", "おてら", "kuil"),
    ],
  },
  {
    patternKey: "wo-hajime",
    prompt: "Semua orang di kelas, termasuk dia, ikut serta dalam kegiatan sukarela.",
    answer: "彼女をはじめ、クラスのみんながボランティアに参加した。",
    kana: "かのじょをはじめ、くらすのみんながぼらんてぃあにさんかした。",
    keyVocab: [
      v("クラス", "クラス", "kelas"),
      v("ボランティア", "ボランティア", "sukarela"),
    ],
  },
  {
    patternKey: "wo-hajime",
    prompt: "Di toko ini dibuat roti dan juga kue serta biskuit.",
    answer: "この店では、パンをはじめ、ケーキやクッキーも作っている。",
    kana: "このみせでは、ぱんをはじめ、けーきやくっきーもつくっている。",
    keyVocab: [
      v("パン", "パン", "roti"),
      v("作る", "つくる", "membuat"),
    ],
  },

  // Pola 9 — によっては.
  {
    patternKey: "ni-yotte-wa",
    prompt: "Bagi sebagian orang, pekerjaan ini mungkin terasa berat.",
    answer: "人によっては、この仕事を大変だと感じるだろう。",
    kana: "ひとによっては、このしごとをたいへんだとかんじるだろう。",
    keyVocab: [
      v("仕事", "しごと", "pekerjaan"),
      v("大変", "たいへん", "berat"),
    ],
  },
  {
    patternKey: "ni-yotte-wa",
    prompt: "Di beberapa daerah, layanan ini mungkin tidak bisa digunakan.",
    answer: "地域によっては、このサービスを利用できない場合がある。",
    kana: "ちいきによっては、このさーびすをりようできないばあいがある。",
    keyVocab: [
      v("地域", "ちいき", "daerah"),
      v("利用", "りよう", "menggunakan"),
    ],
  },
  {
    patternKey: "ni-yotte-wa",
    prompt: "Pada hari tertentu, toko terkadang tutup lebih awal.",
    answer: "日によっては、店が早く閉まることもある。",
    kana: "ひによっては、みせがはやくしまることもある。",
    keyVocab: [
      v("店", "みせ", "toko"),
      v("閉まる", "しまる", "tutup"),
    ],
  },
  {
    patternKey: "ni-yotte-wa",
    prompt: "Di beberapa negara, etiket ini dianggap tidak sopan.",
    answer: "国によっては、このマナーは失礼とされる。",
    kana: "くにによっては、このまなーはしつれいとされる。",
    keyVocab: [
      v("国", "くに", "negara"),
      v("失礼", "しつれい", "tidak sopan"),
    ],
  },
  {
    patternKey: "ni-yotte-wa",
    prompt: "Pada jam tertentu, kereta terkadang sangat ramai.",
    answer: "時間帯によっては、電車がとても混むことがある。",
    kana: "じかんたいによっては、でんしゃがとてもこむことがある。",
    keyVocab: [
      v("時間帯", "じかんたい", "jam"),
      v("混む", "こむ", "ramai"),
    ],
  },

  // Pola 10 — ことにしている.
  {
    patternKey: "koto-ni-shite-iru",
    prompt: "Setiap malam saya menetapkan kebiasaan menulis buku harian sebelum tidur.",
    answer: "私は毎晩、寝る前に日記を書くことにしている。",
    kana: "わたしはまいばん、ねるまえににっきをかくことにしている。",
    keyVocab: [
      v("日記", "にっき", "buku harian"),
      v("寝る", "ねる", "tidur"),
    ],
  },
  {
    patternKey: "koto-ni-shite-iru",
    prompt: "Pada hari minum alkohol, saya menetapkan aturan untuk tidak mengemudi.",
    answer: "お酒を飲んだ日は、運転しないことにしている。",
    kana: "おさけをのんだひは、うんてんしないことにしている。",
    keyVocab: [
      v("お酒", "おさけ", "alkohol"),
      v("運転", "うんてん", "mengemudi"),
    ],
  },
  {
    patternKey: "koto-ni-shite-iru",
    prompt: "Demi kesehatan, saya menetapkan kebiasaan minum dua liter air setiap hari.",
    answer: "健康のために、毎日水を二リットル飲むことにしている。",
    kana: "けんこうのために、まいにちみずをにりっとるのむことにしている。",
    keyVocab: [
      v("健康", "けんこう", "kesehatan"),
      v("水", "みず", "air"),
    ],
  },
  {
    patternKey: "koto-ni-shite-iru",
    prompt: "Kalau ada hal yang tidak dipahami, saya menetapkan kebiasaan untuk langsung bertanya.",
    answer: "分からないことがあったら、すぐに質問することにしている。",
    kana: "わからないことがあったら、すぐにしつもんすることにしている。",
    keyVocab: [
      v("質問", "しつもん", "bertanya"),
      v("すぐに", "すぐに", "langsung"),
    ],
  },
  {
    patternKey: "koto-ni-shite-iru",
    prompt: "Pada hari libur, saya menetapkan kebiasaan sebisa mungkin tidak keluar rumah.",
    answer: "休みの日は、なるべく外出しないことにしている。",
    kana: "やすみのひは、なるべくがいしゅつしないことにしている。",
    keyVocab: [
      v("外出", "がいしゅつ", "keluar rumah"),
      v("休み", "やすみ", "libur"),
    ],
  },

  // Pola 11 — ことになっている.
  {
    patternKey: "koto-ni-natte-iru",
    prompt: "Di asrama ini, sudah menjadi aturan untuk tenang setelah pukul sebelas malam.",
    answer: "この寮では、夜十一時以降は静かにすることになっている。",
    kana: "このりょうでは、よるじゅういちじいこうはしずかにすることになっている。",
    keyVocab: [
      v("寮", "りょう", "asrama"),
      v("静か", "しずか", "tenang"),
    ],
  },
  {
    patternKey: "koto-ni-natte-iru",
    prompt: "Di perusahaan ini, rapat dijadwalkan berlangsung setiap hari Jumat.",
    answer: "この会社では、毎週金曜日に会議を開くことになっている。",
    kana: "このかいしゃでは、まいしゅうきんようびにかいぎをひらくことになっている。",
    keyVocab: [
      v("会社", "かいしゃ", "perusahaan"),
      v("金曜日", "きんようび", "hari Jumat"),
    ],
  },
  {
    patternKey: "koto-ni-natte-iru",
    prompt: "Di ruang kelas ini, sudah menjadi aturan untuk tidak makan makanan.",
    answer: "この教室では、食べ物を食べないことになっている。",
    kana: "このきょうしつでは、たべものをたべないことになっている。",
    keyVocab: [
      v("教室", "きょうしつ", "ruang kelas"),
      v("食べ物", "たべもの", "makanan"),
    ],
  },
  {
    patternKey: "koto-ni-natte-iru",
    prompt: "Di sini, sudah ditetapkan bahwa mobil berjalan di sisi kiri.",
    answer: "ここでは、車は左側を走ることになっている。",
    kana: "ここでは、くるまはひだりがわをはしることになっている。",
    keyVocab: [
      v("左側", "ひだりがわ", "sisi kiri"),
      v("走る", "はしる", "berjalan"),
    ],
  },
  {
    patternKey: "koto-ni-natte-iru",
    prompt: "Pada upacara kelulusan, semua orang diwajibkan mengenakan pakaian hitam.",
    answer: "卒業式では、全員が黒い服を着ることになっている。",
    kana: "そつぎょうしきでは、ぜんいんがくろいふくをきることになっている。",
    keyVocab: [
      v("卒業式", "そつぎょうしき", "upacara kelulusan"),
      v("黒い", "くろい", "hitam"),
    ],
  },
];

export { questions };