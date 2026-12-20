import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";

import IrodoriInteractiveLesson, { type IrodoriLessonContent } from "@/components/IrodoriInteractiveLesson";
import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import "../../../profil/fude-profile-themes.css";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
const speakers = IRODORI_SPEAKERS;
const yui = { ...speakers.yui, name: "Yui", role: "Teman" };
const sota = { ...speakers.sota, name: "Sota", role: "Teman" };
const akiko = { ...speakers.akiko, name: "Akiko", role: "Teman" };
const kenji = { ...speakers.kenji, name: "Kenji", role: "Teman" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-02",
  number: 2,
  title: "Saya paling suka menonton drama.",
  japaneseTitle: "ドラマを見るのがいちばん好きです",
  description: "Membaca ulasan manga, membahas kesan setelah menonton film atau drama, menjelaskan isi tontonan yang disukai, dan menyampaikan pendapat dengan lebih terperinci tanpa terdengar terlalu blak-blakan.",
  emblem: "映",
  tags: ["Ulasan manga", "Kesan film dan drama", "Menceritakan hal yang disukai"],
  canDos: [
    { id: "review-manga", source: "TARGET KOMUNIKASI 04 · A2", text: "Membaca ulasan singkat dan sederhana tentang manga, lalu memahami apakah komentarnya positif atau negatif beserta alasannya." },
    { id: "film-opinion", source: "TARGET KOMUNIKASI 05 · B1", text: "Menceritakan kesan dan pendapat tentang film kepada teman dengan menyebutkan bagian yang menarik atau kurang disukai." },
    { id: "favorite-and-appeal", source: "TARGET KOMUNIKASI 06 · B1", text: "Menjelaskan hal yang disukai, alasan menyukainya, dan daya tariknya dengan contoh yang cukup terperinci." },
  ],
  conversations: [
    {
      title: "Membaca komentar tentang manga",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "yui", japanese: <>このマンガのレビュー、読んだ？</>, romaji: "Kono manga no rebyuu, yonda?", translation: "Kamu sudah membaca ulasan manga ini?", audioFileName: "irodori-preintermediate-02-u001.mp3" },
        { speakerId: "sota", japanese: <>うん。「ストーリーに深みがある」って書いてあったよ。</>, romaji: "Un. 'Sutoorii ni fukami ga aru' tte kaite atta yo.", translation: "Sudah. Ada yang menulis bahwa ceritanya punya kedalaman.", audioFileName: "irodori-preintermediate-02-u002.mp3" },
        { speakerId: "yui", japanese: <>ほかのコメントも、いい評価が多いね。</>, romaji: "Hoka no komento mo, ii hyouka ga ooi ne.", translation: "Komentar lainnya juga banyak yang memberi penilaian bagus, ya.", audioFileName: "irodori-preintermediate-02-u003.mp3" },
        { speakerId: "sota", japanese: <>うん。主人公に共感できるし、続きが気になるって。</>, romaji: "Un. Shujinkou ni kyoukan dekiru shi, tsuzuki ga ki ni naru tte.", translation: "Iya. Katanya pembaca bisa ikut merasakan perasaan tokoh utamanya dan jadi penasaran dengan kelanjutannya.", audioFileName: "irodori-preintermediate-02-u004.mp3" },
      ],
    },
    {
      title: "Membicarakan kesan setelah menonton film",
      speakers: [akiko, kenji],
      utterances: [
        { speakerId: "kenji", japanese: <>この間見た映画、どうだった？</>, romaji: "Kono aida mita eiga, dou datta?", translation: "Bagaimana film yang kamu tonton kemarin?", audioFileName: "irodori-preintermediate-02-u005.mp3" },
        { speakerId: "akiko", japanese: <>とてもよかったよ。映像がきれいだったし、音楽もすばらしかった。</>, romaji: "Totemo yokatta yo. Eizou ga kirei datta shi, ongaku mo subarashikatta.", translation: "Bagus sekali. Visualnya indah dan musiknya juga luar biasa.", audioFileName: "irodori-preintermediate-02-u006.mp3" },
        { speakerId: "kenji", japanese: <>試合のシーン、本当にドキドキしたでしょう？</>, romaji: "Shiai no shiin, hontou ni dokidoki shita deshou?", translation: "Adegan pertandingannya benar-benar bikin tegang, kan?", audioFileName: "irodori-preintermediate-02-u007.mp3" },
        { speakerId: "akiko", japanese: <>うん！でも、最後の展開は少し急だった気がする。</>, romaji: "Un! Demo, saigo no tenkai wa sukoshi kyuu datta ki ga suru.", translation: "Iya! Tapi, menurutku alur di bagian akhirnya terasa agak terburu-buru.", audioFileName: "irodori-preintermediate-02-u008.mp3" },
      ],
    },
    {
      title: "Menjelaskan isi drama",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "yui", japanese: <>最近、何かドラマを見てる？</>, romaji: "Saikin, nanika dorama o miteru?", translation: "Akhir-akhir ini kamu sedang menonton drama?", audioFileName: "irodori-preintermediate-02-u009.mp3" },
        { speakerId: "akiko", japanese: <>うん。小さな町のパン屋さんが主人公のドラマだよ。</>, romaji: "Un. Chiisana machi no pan-ya-san ga shujinkou no dorama da yo.", translation: "Iya. Drama itu tokoh utamanya pemilik toko roti di sebuah kota kecil.", audioFileName: "irodori-preintermediate-02-u010.mp3" },
        { speakerId: "yui", japanese: <>どんな話なの？</>, romaji: "Donna hanashi na no?", translation: "Ceritanya tentang apa?", audioFileName: "irodori-preintermediate-02-u011.mp3" },
        { speakerId: "akiko", japanese: <>町の人たちと協力して、お店を立て直すって話。見ていると元気が出るよ。</>, romaji: "Machi no hitotachi to kyouryoku shite, omise o tatenaosu tte hanashi. Mite iru to genki ga deru yo.", translation: "Ceritanya tentang bekerja sama dengan warga untuk membangun kembali toko itu. Setiap menontonnya, aku jadi bersemangat.", audioFileName: "irodori-preintermediate-02-u012.mp3" },
      ],
    },
    {
      title: "Bercerita tentang musik favorit",
      speakers: [sota, akiko],
      utterances: [
        { speakerId: "akiko", japanese: <>ソウタさんは、どんな音楽がいちばん好きですか。</>, romaji: "Souta-san wa, donna ongaku ga ichiban suki desu ka?", translation: "Sota, jenis musik apa yang paling kamu sukai?", audioFileName: "irodori-preintermediate-02-u013.mp3" },
        { speakerId: "sota", japanese: <>映画のサウンドトラックを聞くのが好きです。</>, romaji: "Eiga no saundotorakku o kiku no ga suki desu.", translation: "Saya suka mendengarkan soundtrack film.", audioFileName: "irodori-preintermediate-02-u014.mp3" },
        { speakerId: "akiko", japanese: <>どうしてですか。</>, romaji: "Doushite desu ka?", translation: "Kenapa?", audioFileName: "irodori-preintermediate-02-u015.mp3" },
        { speakerId: "sota", japanese: <>聞くと、その映画の場面を思い出すし、気持ちも落ち着くんです。</>, romaji: "Kiku to, sono eiga no bamen o omoidasu shi, kimochi mo ochitsuku n desu.", translation: "Karena saat mendengarkannya, saya teringat adegan film itu dan perasaan saya juga menjadi lebih tenang.", audioFileName: "irodori-preintermediate-02-u016.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Ulasan manga: Cerita yang membuat penasaran",
    lead: "Baca ulasan singkat berikut. Perhatikan pendapat penulis, alasan yang diberikan, dan bagian yang paling berkesan.",
    paragraphs: [
      {
        japanese: <>このマンガの主人公は、田舎の町に引っ越してきた高校生です。新しい学校で友達を作りながら、町で起きる小さな問題を解決していきます。</>,
        romaji: "Kono manga no shujinkou wa, inaka no machi ni hikkoshite kita koukousei desu. Atarashii gakkou de tomodachi o tsukurinagara, machi de okiru chiisana mondai o kaiketsu shite ikimasu.",
        translation: "Tokoh utama manga ini adalah seorang siswa SMA yang pindah ke sebuah kota kecil. Sambil mencari teman di sekolah barunya, ia menyelesaikan berbagai masalah kecil yang terjadi di kota itu.",
      },
      {
        japanese: <>ストーリーに深みがあるし、登場人物の気持ちもよくわかります。絵もきれいで、特に季節の変化を表す場面が印象的でした。</>,
        romaji: "Sutoorii ni fukami ga aru shi, toujoujinbutsu no kimochi mo yoku wakarimasu. E mo kirei de, toku ni kisetsu no henka o arawasu bamen ga inshouteki deshita.",
        translation: "Ceritanya memiliki kedalaman dan perasaan para tokohnya juga mudah dipahami. Gambarnya indah, terutama adegan yang menggambarkan pergantian musim sangat berkesan.",
      },
      {
        japanese: <>少しゆっくり進むところもありますが、最後まで読むと、主人公の成長に感動します。続きがとても楽しみです。</>,
        romaji: "Sukoshi yukkuri susumu tokoro mo arimasu ga, saigo made yomu to, shujinkou no seichou ni kandou shimasu. Tsuzuki ga totemo tanoshimi desu.",
        translation: "Ada bagian yang alurnya sedikit lambat, tetapi setelah membacanya sampai akhir, perkembangan tokoh utamanya terasa mengharukan. Saya sangat menantikan kelanjutannya.",
      },
    ],
  },
  vocabRows: [
    ["映画", "えいが · eiga", "Film"],
    ["ドラマ", "ドラマ · dorama", "Drama atau serial televisi"],
    ["漫画", "まんが · manga", "Manga; komik Jepang"],
    ["小説", "しょうせつ · shousetsu", "Novel"],
    ["音楽", "おんがく · ongaku", "Musik"],
    ["読書", "どくしょ · dokusho", "Membaca buku"],
    ["ゲーム", "ゲーム · geemu", "Game"],
    ["ジャンル", "ジャンル · janru", "Genre"],
    ["主人公", "しゅじんこう · shujinkou", "Tokoh utama"],
    ["登場人物", "とうじょうじんぶつ · toujoujinbutsu", "Tokoh dalam cerita"],
    ["原作", "げんさく · gensaku", "Karya asli yang menjadi sumber adaptasi"],
    ["ストーリー", "ストーリー · sutoorii", "Alur cerita"],
    ["展開", "てんかい · tenkai", "Perkembangan atau alur cerita"],
    ["場面", "ばめん · bamen", "Adegan; situasi"],
    ["映像", "えいぞう · eizou", "Visual; gambar bergerak"],
    ["音声", "おんせい · onsei", "Audio; suara"],
    ["演技", "えんぎ · engi", "Akting"],
    ["俳優", "はいゆう · haiyuu", "Aktor"],
    ["声優", "せいゆう · seiyuu", "Pengisi suara"],
    ["監督", "かんとく · kantoku", "Sutradara"],
    ["作品", "さくひん · sakuhin", "Karya; film atau karya seni"],
    ["感想", "かんそう · kansou", "Kesan; pendapat setelah melihat atau mengalami sesuatu"],
    ["評価", "ひょうか · hyouka", "Penilaian"],
    ["口コミ", "くちこみ · kuchikomi", "Ulasan atau komentar pengguna"],
    ["コメント", "コメント · komento", "Komentar"],
    ["レビュー", "レビュー · rebyuu", "Review; ulasan"],
    ["迫力", "はくりょく · hakuryoku", "Kesan kuat; daya tarik yang terasa intens"],
    ["深み", "ふかみ · fukami", "Kedalaman; makna yang lebih dalam"],
    ["共感する", "きょうかんする · kyoukan suru", "Merasa sependapat atau ikut merasakan"],
    ["感動する", "かんどうする · kandou suru", "Terharu"],
    ["興奮する", "こうふんする · koufun suru", "Merasa sangat bersemangat"],
    ["退屈（な）", "たいくつ（な） · taikutsu (na)", "Membosankan"],
    ["物足りない", "ものたりない · monotarinai", "Terasa kurang; belum memuaskan"],
    ["印象的（な）", "いんしょうてき（な） · inshouteki (na)", "Berkesan"],
    ["すばらしい", "すばらしい · subarashii", "Luar biasa"],
    ["いまいち", "いまいち · imaichi", "Kurang memuaskan; biasa saja"],
    ["あっという間", "あっというま · atto iu ma", "Tidak terasa; dalam sekejap"],
    ["歌詞", "かし · kashi", "Lirik lagu"],
    ["曲", "きょく · kyoku", "Lagu; komposisi musik"],
    ["原作を読む", "げんさくをよむ · gensaku o yomu", "Membaca karya aslinya"],
    ["続き", "つづき · tsuzuki", "Kelanjutan"],
    ["気がする", "きがする · ki ga suru", "Merasa; punya kesan bahwa ..."],
    ["それに", "それに · sore ni", "Selain itu; ditambah lagi"],
    ["たしかに", "たしかに · tashika ni", "Memang; benar juga"],
    ["たとえば", "たとえば · tatoeba", "Misalnya"],
  ],
  kanjiWords: [
    ["映画", "えいが · eiga", "Film"],
    ["音楽", "おんがく · ongaku", "Musik"],
    ["小説", "しょうせつ · shousetsu", "Novel"],
    ["主人公", "しゅじんこう · shujinkou", "Tokoh utama"],
    ["作品", "さくひん · sakuhin", "Karya"],
    ["感想", "かんそう · kansou", "Kesan"],
    ["評価", "ひょうか · hyouka", "Penilaian"],
    ["印象", "いんしょう · inshou", "Kesan"],
    ["原作", "げんさく · gensaku", "Karya asli"],
    ["歌詞", "かし · kashi", "Lirik lagu"],
  ],
  grammarNotes: [
    {
      title: "01 · Meminta persetujuan atau memastikan pendapat lawan bicara",
      pattern: "S（普通形）でしょう？",
      example: <>この映画、おもしろかったでしょう？<br />あの場面は、迫力があったでしょう？</>, romaji: "Kono eiga, omoshirokatta deshou? / Ano bamen wa, hakuryoku ga atta deshou?",
      note: "でしょう？ digunakan ketika pembicara merasa sesuatu itu benar atau menarik, lalu meminta persetujuan lawan bicara. Intonasinya naik di akhir kalimat. Pola ini umum dipakai kepada teman atau keluarga. Hindari memakainya kepada atasan atau orang yang perlu dihormati karena bisa terdengar terlalu akrab.",
    },
    {
      title: "02 · Menjelaskan isi sebuah karya secara santai",
      pattern: "S（普通形）って N",
      example: <>主人公が仲間と町を守るって話です。<br />歴史を変えようとする敵と戦うってゲームです。</>, romaji: "Shujinkou ga nakama to machi o mamoru tte hanashi desu. / Rekishi o kaeyou to suru teki to tatakau tte geemu desu.",
      note: "って dipakai dalam percakapan santai untuk menjelaskan isi atau gambaran suatu karya. Bentuk ini dapat disambungkan dengan kalimat bentuk biasa. Dalam tulisan atau situasi formal, gunakan という. Perhatikan juga bahwa って memiliki fungsi lain dalam percakapan, jadi pahami maknanya dari konteks.",
    },
    {
      title: "03 · Menyampaikan kesan secara lebih halus",
      pattern: "S（普通形）気がする／ナA-な気がする",
      example: <>最後の場面は、少し短かった気がします。<br />この作品は、前よりおもしろくなった気がする。</>, romaji: "Saigo no bamen wa, sukoshi mijikakatta ki ga shimasu. / Kono sakuhin wa, mae yori omoshiroku natta ki ga suru.",
      note: "気がする digunakan untuk mengutarakan kesan atau pendapat secara lebih lembut. Ungkapan ini berguna saat menyampaikan kritik atau pendapat yang mungkin tidak sama dengan orang lain. Untuk kata sifat-na, gunakan bentuk な sebelum 気がする.",
    },
    {
      title: "04 · Menghubungkan beberapa alasan atau informasi",
      pattern: "Sし、Sし／それに／あと",
      example: <>映像がきれいだし、音楽もいいし、何度見ても楽しめます。<br />それに、登場人物も魅力的です。</>, romaji: "Eizou ga kirei da shi, ongaku mo ii shi, nando mite mo tanoshimemasu. / Sore ni, toujoujinbutsu mo miryokuteki desu.",
      note: "し dapat menghubungkan beberapa alasan atau ciri yang mendukung pendapat. それに menambahkan informasi lain, sedangkan あと sering dipakai untuk menambahkan hal berikutnya dalam percakapan. Jangan menumpuk terlalu banyak alasan dalam satu kalimat; pisahkan agar penjelasan mudah diikuti.",
    },
  ],
  writingPractice: {
    title: "Latihan menulis ulasan singkat",
    instruction: "Tulislah ulasan pendek tentang film, drama, manga, game, atau musik yang kamu kenal. Sebutkan jenis karyanya, kesan umum, bagian yang kamu sukai, lalu tambahkan satu pendapat dengan 気がする bila ingin menyampaikannya secara lebih halus.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>このドラマは、とてもおもしろかったです。主人公の演技がよかったし、音楽もすばらしかったです。最後は少し急だった気がします。</>,
    romaji: "Kono dorama wa, totemo omoshirokatta desu. Shujinkou no engi ga yokatta shi, ongaku mo subarashikatta desu. Saigo wa sukoshi kyuu datta ki ga shimasu.",
    exampleTranslation: "Drama ini sangat menarik. Akting tokoh utamanya bagus dan musiknya juga luar biasa. Menurut saya, bagian akhirnya terasa sedikit terburu-buru.",
    placeholder: "この映画は、とてもよかったです。...",
  },
  simulations: [
    {
      title: "01 · Memahami ulasan manga",
      heading: "Menentukan kesan dari komentar",
      prompt: "Seseorang menulis bahwa ceritanya mudah dipahami, tokohnya menarik, dan ia tidak sabar menunggu kelanjutannya. Bagaimana kesan orang tersebut?",
      japanese: <>登場人物が魅力的で、続きがとても楽しみです。</>,
      translation: "Tokoh-tokohnya menarik dan saya sangat menantikan kelanjutannya.",
      options: [
        { key: "a", label: "Komentar positif.", meaning: "Kata 魅力的 dan 楽しみ menunjukkan kesan positif." },
        { key: "b", label: "Komentar negatif.", meaning: "Tidak ada ungkapan kecewa atau kritik dalam komentar itu." },
        { key: "c", label: "Komentar yang tidak memberi penilaian.", meaning: "Penulis dengan jelas menyebutkan hal yang disukainya." },
      ],
      answer: "a",
      explanation: "魅力的 berarti menarik dan 楽しみ menyatakan antusiasme, sehingga komentar tersebut bernada positif.",
    },
    {
      title: "02 · Meminta persetujuan teman",
      heading: "Memilih でしょう？ dengan tepat",
      prompt: "Kamu yakin temanmu juga menyukai film yang baru kalian tonton. Ungkapan mana yang dapat meminta persetujuannya?",
      japanese: <>この映画、よかったでしょう？</>,
      translation: "Film ini bagus, kan?",
      options: [
        { key: "a", label: "Ungkapan yang menggunakan でしょう？ dengan intonasi naik.", meaning: "でしょう？ meminta persetujuan berdasarkan dugaan atau pendapat pembicara." },
        { key: "b", label: "Ungkapan perintah agar teman menonton film lagi.", meaning: "Kalimat tersebut bukan perintah." },
        { key: "c", label: "Ungkapan untuk meminta izin.", meaning: "でしょう？ bukan pola untuk meminta izin." },
      ],
      answer: "a",
      explanation: "でしょう？ sesuai untuk meminta persetujuan dari orang yang dekat, seperti teman.",
    },
    {
      title: "03 · Menjelaskan isi drama",
      heading: "Menggunakan って untuk menceritakan isi karya",
      prompt: "Teman bertanya tentang isi serial yang sedang kamu tonton. Pilih penjelasan yang terdengar alami dalam percakapan.",
      japanese: <>医者を目指す学生たちの話ってドラマだよ。</>,
      translation: "Itu drama tentang para mahasiswa yang bercita-cita menjadi dokter.",
      options: [
        { key: "a", label: "って digunakan untuk menjelaskan isi drama secara santai.", meaning: "Bentuk って dapat menghubungkan penjelasan isi dengan kata benda seperti 話 atau ドラマ." },
        { key: "b", label: "って digunakan untuk menyampaikan larangan.", meaning: "Tidak ada makna larangan dalam kalimat tersebut." },
        { key: "c", label: "って digunakan untuk menyebutkan waktu kejadian.", meaning: "Kalimat tersebut menjelaskan isi drama, bukan waktu." },
      ],
      answer: "a",
      explanation: "って adalah bentuk percakapan santai yang dapat digunakan saat menjelaskan isi karya.",
    },
    {
      title: "04 · Menyampaikan kritik secara halus",
      heading: "Memilih ungkapan yang tidak terlalu blak-blakan",
      prompt: "Kamu merasa bagian akhir sebuah film agak kurang memuaskan, tetapi ingin menyampaikannya dengan lembut.",
      japanese: <>最後は、少し物足りなかった気がします。</>,
      translation: "Menurut saya, bagian akhirnya terasa sedikit kurang memuaskan.",
      options: [
        { key: "a", label: "Menggunakan 気がします untuk menyampaikan kesan secara halus.", meaning: "気がする membuat pendapat terdengar sebagai kesan pribadi, bukan penilaian mutlak." },
        { key: "b", label: "Mengatakan bahwa film itu pasti buruk.", meaning: "Itu terlalu tegas dan tidak sesuai dengan maksud situasi." },
        { key: "c", label: "Mengubah topik pembicaraan tanpa menjawab.", meaning: "Kalimat Jepang yang diberikan tetap menyampaikan kesan tentang film." },
      ],
      answer: "a",
      explanation: "気がします membantu menyampaikan kesan pribadi dengan nada yang lebih lembut.",
    },
    {
      title: "05 · Menjelaskan alasan menyukai karya",
      heading: "Menggabungkan beberapa alasan",
      prompt: "Kamu ingin menjelaskan bahwa kamu suka sebuah drama karena ceritanya menarik dan musiknya bagus. Pola mana yang cocok?",
      japanese: <>ストーリーがおもしろいし、音楽もいいです。</>,
      translation: "Ceritanya menarik dan musiknya juga bagus.",
      options: [
        { key: "a", label: "Menggunakan し untuk menyebutkan beberapa alasan.", meaning: "し dapat menghubungkan beberapa alasan atau ciri." },
        { key: "b", label: "Menggunakan でしょう？ untuk menyatakan sebab-akibat.", meaning: "でしょう？ bukan pola sebab-akibat." },
        { key: "c", label: "Menggunakan みたい untuk menyatakan jumlah.", meaning: "みたい tidak menyatakan jumlah." },
      ],
      answer: "a",
      explanation: "Pola し cocok untuk menyebutkan lebih dari satu alasan yang mendukung pendapat.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「主人公」?</>, options: [{ key: "a", label: "Tokoh utama" }, { key: "b", label: "Sutradara" }, { key: "c", label: "Ulasan" }], answer: "a", explanation: <>主人公（しゅじんこう） berarti tokoh utama dalam cerita.</> },
    { prompt: <>Pola 「Sでしょう？」 digunakan untuk ...</>, options: [{ key: "a", label: "Meminta persetujuan atau konfirmasi." }, { key: "b", label: "Memberi larangan." }, { key: "c", label: "Menjelaskan lokasi." }], answer: "a", explanation: <>でしょう？ meminta persetujuan tentang hal yang diyakini pembicara.</> },
    { prompt: <>Dalam percakapan santai, pola 「SってN」 dapat dipakai untuk ...</>, options: [{ key: "a", label: "Menjelaskan isi karya." }, { key: "b", label: "Menyatakan harga." }, { key: "c", label: "Menyebutkan tanggal lahir." }], answer: "a", explanation: <>って dapat digunakan untuk menjelaskan isi film, drama, atau game secara santai.</> },
    { prompt: <>Apa fungsi 「気がする」?</>, options: [{ key: "a", label: "Menyampaikan kesan atau pendapat secara halus." }, { key: "b", label: "Meminta seseorang pergi." }, { key: "c", label: "Menyatakan kepemilikan." }], answer: "a", explanation: <>気がする menyampaikan kesan pribadi dengan nada yang tidak terlalu tegas.</> },
    { prompt: <>Apa arti 「物足りない」?</>, options: [{ key: "a", label: "Terasa kurang; belum memuaskan." }, { key: "b", label: "Sangat terkenal." }, { key: "c", label: "Sangat berisik." }], answer: "a", explanation: <>物足りない berarti ada sesuatu yang terasa kurang atau belum memuaskan.</> },
    { prompt: <>Kalimat 「映像もきれいだし、音楽もすばらしい」 menyebutkan ...</>, options: [{ key: "a", label: "Dua hal positif yang mendukung pendapat." }, { key: "b", label: "Dua larangan." }, { key: "c", label: "Dua rencana masa depan." }], answer: "a", explanation: <>し menghubungkan beberapa alasan atau ciri yang mendukung pendapat.</> },
  ],
  quizQuestions: [
    { prompt: <>Apa arti 「感想」?</>, options: [{ key: "a", label: "Kesan atau pendapat." }, { key: "b", label: "Tokoh utama." }, { key: "c", label: "Adegan." }], answer: "a", explanation: <>感想（かんそう） adalah kesan atau pendapat setelah melihat atau mengalami sesuatu.</> },
    { prompt: <>Apa arti 「迫力」?</>, options: [{ key: "a", label: "Daya tarik atau kesan yang kuat." }, { key: "b", label: "Kelanjutan cerita." }, { key: "c", label: "Lirik lagu." }], answer: "a", explanation: <>迫力（はくりょく） menggambarkan kekuatan atau intensitas yang terasa mengesankan.</> },
    { prompt: <>Pola 「おもしろかったでしょう？」 umumnya digunakan kepada ...</>, options: [{ key: "a", label: "Teman atau orang dekat." }, { key: "b", label: "Atasan dalam situasi resmi." }, { key: "c", label: "Orang yang tidak dikenal dalam surat resmi." }], answer: "a", explanation: <>でしょう？ dengan fungsi meminta persetujuan sebaiknya digunakan kepada orang yang dekat.</> },
    { prompt: <>Kalimat 「仲間と冒険するってゲームです」 menjelaskan ...</>, options: [{ key: "a", label: "Isi atau gambaran game." }, { key: "b", label: "Cara membeli game." }, { key: "c", label: "Jadwal bermain." }], answer: "a", explanation: <>って menghubungkan penjelasan isi karya dengan kata benda seperti ゲーム.</> },
    { prompt: <>Bentuk yang tepat untuk kata sifat-na sebelum 気がする adalah ...</>, options: [{ key: "a", label: "ナ形容詞 + な + 気がする" }, { key: "b", label: "ナ形容詞 + で + 気がする" }, { key: "c", label: "ナ形容詞 + を + 気がする" }], answer: "a", explanation: <>Kata sifat-na memakai な sebelum 気がする, misalnya 便利な気がする.</> },
    { prompt: <>Apa arti 「共感する」?</>, options: [{ key: "a", label: "Ikut merasakan atau memahami perasaan orang lain." }, { key: "b", label: "Menyutradarai film." }, { key: "c", label: "Mengubah alur." }], answer: "a", explanation: <>共感する berarti merasa sependapat atau dapat ikut merasakan perasaan orang lain.</> },
    { prompt: <>Kalimat 「それに、音楽もいいです」 menambahkan ...</>, options: [{ key: "a", label: "Informasi atau alasan lain." }, { key: "b", label: "Koreksi tanggal." }, { key: "c", label: "Permintaan maaf." }], answer: "a", explanation: <>それに digunakan untuk menambahkan informasi lain.</> },
    { prompt: <>Apa arti 「原作」?</>, options: [{ key: "a", label: "Karya asli yang menjadi sumber adaptasi." }, { key: "b", label: "Komentar penonton." }, { key: "c", label: "Musik latar." }], answer: "a", explanation: <>原作（げんさく） adalah karya asli yang menjadi dasar adaptasi film, drama, atau karya lain.</> },
    { prompt: <>Kalimat 「最後は少し短かった気がする」 menunjukkan ...</>, options: [{ key: "a", label: "Kesan pribadi yang disampaikan secara halus." }, { key: "b", label: "Perintah untuk mengakhiri film." }, { key: "c", label: "Kepastian tentang jadwal." }], answer: "a", explanation: <>気がする menyatakan kesan pribadi dan melembutkan pendapat.</> },
    { prompt: <>Informasi apa yang membantu membuat ulasan lebih jelas?</>, options: [{ key: "a", label: "Kesan umum, bagian yang disukai, dan alasan." }, { key: "b", label: "Hanya nama orang yang menonton." }, { key: "c", label: "Nomor telepon pembuat film." }], answer: "a", explanation: <>Ulasan yang jelas menyebutkan kesan dan contoh bagian yang membuat karya itu menarik atau kurang disukai.</> },
  ],
};

async function IrodoriPreIntermediateLessonTwoContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonTwoPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonTwoContent />
    </Suspense>
  );
}
