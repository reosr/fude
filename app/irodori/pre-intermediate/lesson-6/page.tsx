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
const kenji = { ...speakers.kenji, name: "Kenji", role: "Rekan kerja" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-06",
  number: 6,
  title: "Saya memasak sendiri setiap hari.",
  japaneseTitle: "毎日、自炊してます",
  description: "Mendengarkan rekomendasi tempat belanja bahan makanan, memahami artikel sederhana tentang memasak dengan microwave, dan menceritakan kebiasaan makan sehari-hari serta cara menjaga keseimbangan gizi.",
  emblem: "栄",
  tags: ["Belanja bahan makanan", "Membaca tips memasak", "Kebiasaan makan", "Keseimbangan gizi"],
  canDos: [
    { id: "recommended-supermarkets", source: "TARGET KOMUNIKASI 18 · A2", text: "Mendengarkan komentar sederhana dari teman tentang supermarket atau tempat belanja yang direkomendasikan, lalu memahami alasan rekomendasinya." },
    { id: "read-eating-habits-article", source: "TARGET KOMUNIKASI 19 · B1", text: "Membaca artikel online tentang kebiasaan makan dan memahami garis besar informasi yang disampaikan." },
    { id: "explain-daily-meals", source: "TARGET KOMUNIKASI 20 · B1", text: "Menceritakan kebiasaan makan sehari-hari dengan cukup terperinci, termasuk makanan yang biasa dikonsumsi dan hal yang diperhatikan dalam memilih makanan." },
  ],
  conversations: [
    {
      title: "Mencari tempat belanja bahan makanan",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "yui", japanese: <>野菜は、いつもどこで買ってますか。</>, romaji: "Yasai wa, itsumo doko de kattemasu ka?", translation: "Kamu biasanya membeli sayuran di mana?", audioFileName: "irodori-preintermediate-06-u001.mp3" },
        { speakerId: "sota", japanese: <>駅の近くのスーパーです。少し高いですが、種類が多くて便利ですよ。</>, romaji: "Eki no chikaku no suupaa desu. Sukoshi takai desu ga, shurui ga ookute benri desu yo.", translation: "Di supermarket dekat stasiun. Harganya sedikit mahal, tetapi pilihannya banyak dan praktis.", audioFileName: "irodori-preintermediate-06-u002.mp3" },
        { speakerId: "yui", japanese: <>安く買えるところはありませんか。</>, romaji: "Yasuku kaeru tokoro wa arimasen ka?", translation: "Ada tempat yang harganya lebih murah?", audioFileName: "irodori-preintermediate-06-u003.mp3" },
        { speakerId: "sota", japanese: <>少し遠いですが、農家の人が直接売っている直売所があります。新鮮で、値段も安いですよ。</>, romaji: "Sukoshi tooi desu ga, nouka no hito ga chokusetsu utte iru chokubaijo ga arimasu. Shinsen de, nedan mo yasui desu yo.", translation: "Agak jauh, tetapi ada tempat penjualan langsung dari petani. Sayurannya segar dan harganya juga murah.", audioFileName: "irodori-preintermediate-06-u004.mp3" },
      ],
    },
    {
      title: "Berbagi tips menyiapkan bahan makanan",
      speakers: [akiko, kenji],
      utterances: [
        { speakerId: "kenji", japanese: <>仕事が忙しいと、料理をする時間がありませんね。</>, romaji: "Shigoto ga isogashii to, ryouri o suru jikan ga arimasen ne.", translation: "Kalau pekerjaan sedang sibuk, rasanya tidak ada waktu untuk memasak, ya.", audioFileName: "irodori-preintermediate-06-u005.mp3" },
        { speakerId: "akiko", japanese: <>そうですね。私は休みの日に野菜を切って、冷凍しておくんです。</>, romaji: "Sou desu ne. Watashi wa yasumi no hi ni yasai o kitte, reitou shite oku n desu.", translation: "Betul. Saat hari libur, saya memotong sayuran lalu menyimpannya di freezer untuk digunakan nanti.", audioFileName: "irodori-preintermediate-06-u006.mp3" },
        { speakerId: "kenji", japanese: <>それは便利ですね。ほかにも何かしておきますか。</>, romaji: "Sore wa benri desu ne. Hoka ni mo nanika shite okimasu ka?", translation: "Praktis sekali. Ada hal lain yang kamu siapkan sebelumnya?", audioFileName: "irodori-preintermediate-06-u007.mp3" },
        { speakerId: "akiko", japanese: <>スープを多めに作っておきます。忙しい日は、温めるだけで食べられますよ。</>, romaji: "Suupu o oome ni tsukutte okimasu. Isogashii hi wa, atatameru dake de taberaremasu yo.", translation: "Saya juga membuat sup dalam jumlah agak banyak untuk disimpan. Saat sibuk, tinggal dipanaskan lalu bisa langsung dimakan.", audioFileName: "irodori-preintermediate-06-u008.mp3" },
      ],
    },
    {
      title: "Membicarakan kebiasaan makan sehari-hari",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "yui", japanese: <>毎日の食事で、何か気をつけていることはありますか。</>, romaji: "Mainichi no shokuji de, nanika ki o tsukete iru koto wa arimasu ka?", translation: "Ada hal yang kamu perhatikan dalam menu makan sehari-hari?", audioFileName: "irodori-preintermediate-06-u009.mp3" },
        { speakerId: "akiko", japanese: <>野菜をできるだけ食べるようにしています。それから、魚や豆腐もよく食べます。</>, romaji: "Yasai o dekiru dake taberu you ni shite imasu. Sorekara, sakana ya toufu mo yoku tabemasu.", translation: "Saya berusaha makan sayuran sebanyak mungkin. Selain itu, saya juga sering makan ikan dan tahu.", audioFileName: "irodori-preintermediate-06-u010.mp3" },
        { speakerId: "yui", japanese: <>栄養のバランスを考えているんですね。</>, romaji: "Eiyou no baransu o kangaete iru n desu ne.", translation: "Berarti kamu memperhatikan keseimbangan gizinya, ya.", audioFileName: "irodori-preintermediate-06-u011.mp3" },
        { speakerId: "akiko", japanese: <>はい。でも、忙しいと、同じものばかり食べがちなので、気をつけています。</>, romaji: "Hai. Demo, isogashii to, onaji mono bakari tabegachi na node, ki o tsukete imasu.", translation: "Iya. Tetapi saat sibuk, saya cenderung makan makanan yang itu-itu saja, jadi saya berusaha memperhatikannya.", audioFileName: "irodori-preintermediate-06-u012.mp3" },
      ],
    },
    {
      title: "Membandingkan memasak sendiri dan makan di luar",
      speakers: [sota, kenji],
      utterances: [
        { speakerId: "kenji", japanese: <>毎日、自分で料理しているんですか。</>, romaji: "Mainichi, jibun de ryouri shite iru n desu ka?", translation: "Kamu memasak sendiri setiap hari?", audioFileName: "irodori-preintermediate-06-u013.mp3" },
        { speakerId: "sota", japanese: <>できるだけ自炊しています。外食って、やっぱりお金がかかるじゃないですか。</>, romaji: "Dekiru dake jisui shite imasu. Gaishoku tte, yappari okane ga kakaru janai desu ka.", translation: "Saya berusaha memasak sendiri sebisa mungkin. Makan di luar memang menghabiskan banyak uang, kan?", audioFileName: "irodori-preintermediate-06-u014.mp3" },
        { speakerId: "kenji", japanese: <>そうですね。でも、疲れていると、料理するのが面倒になりがちです。</>, romaji: "Sou desu ne. Demo, tsukarete iru to, ryouri suru no ga mendou ni narigachi desu.", translation: "Benar juga. Tetapi kalau sedang lelah, biasanya kita jadi malas memasak.", audioFileName: "irodori-preintermediate-06-u015.mp3" },
        { speakerId: "sota", japanese: <>そんなときのために、冷凍食品を少し買っておくと便利ですよ。</>, romaji: "Sonna toki no tame ni, reitou shokuhin o sukoshi katte oku to benri desu yo.", translation: "Untuk saat seperti itu, praktis juga kalau kita menyiapkan sedikit makanan beku sebelumnya.", audioFileName: "irodori-preintermediate-06-u016.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Tips praktis: Memasak sayuran dengan microwave",
    lead: "Artikel latihan orisinal Fude. Bacalah teks berikut, lalu perhatikan manfaat yang disebutkan, langkah umum yang dilakukan, dan alasan cara ini praktis untuk kehidupan sehari-hari.",
    paragraphs: [
      {
        japanese: <>電子レンジを使うと、火を使わなくても、野菜を簡単に調理できます。鍋を使うときより、洗い物が少なくなることもあります。忙しい日や、料理にあまり時間をかけたくないときに便利です。</>,
        romaji: "Denshi renji o tsukau to, hi o tsukawanakute mo, yasai o kantan ni chouri dekimasu. Nabe o tsukau toki yori, araimono ga sukunaku naru koto mo arimasu. Isogashii hi ya, ryouri ni amari jikan o kaketakunai toki ni benri desu.",
        translation: "Dengan microwave, kita bisa memasak sayuran dengan mudah tanpa menggunakan kompor. Dibandingkan saat memakai panci, peralatan yang harus dicuci juga bisa lebih sedikit. Cara ini praktis pada hari sibuk atau saat tidak ingin menghabiskan banyak waktu untuk memasak.",
      },
      {
        japanese: <>まず、野菜を食べやすい大きさに切ります。電子レンジに対応した皿に入れて、少し水を加えます。電子レンジ対応のラップをふんわりかけてから、様子を見ながら加熱します。材料の種類や量によって、必要な時間は違います。</>,
        romaji: "Mazu, yasai o tabeyasui ookisa ni kirimasu. Denshi renji ni taiou shita sara ni irete, sukoshi mizu o kuwaemasu. Denshi renji taiou no rappu o funwari kakete kara, yousu o minagara kanetsu shimasu. Zairyou no shurui ya ryou ni yotte, hitsuyou na jikan wa chigaimasu.",
        translation: "Pertama, potong sayuran menjadi ukuran yang mudah dimakan. Masukkan ke piring yang aman digunakan di microwave, lalu tambahkan sedikit air. Tutup secara longgar menggunakan plastik wrap yang khusus untuk microwave, kemudian panaskan sambil memeriksa kondisinya. Waktu yang dibutuhkan berbeda-beda tergantung jenis dan jumlah bahan.",
      },
      {
        japanese: <>加熱した皿は熱くなっているので、取り出すときは気をつけましょう。できた野菜は、スープに入れたり、肉や魚といっしょに食べたりできます。時間があるときに下ごしらえをしておくと、毎日の食事の準備がもっと楽になります。</>,
        romaji: "Kanetsu shita sara wa atsuku natte iru node, toridasu toki wa ki o tsukemashou. Dekita yasai wa, suupu ni iretari, niku ya sakana to issho ni tabetari dekimasu. Jikan ga aru toki ni shitagoshirae o shite oku to, mainichi no shokuji no junbi ga motto raku ni narimasu.",
        translation: "Piring yang sudah dipanaskan akan menjadi panas, jadi berhati-hatilah saat mengeluarkannya. Sayuran yang sudah matang bisa dimasukkan ke dalam sup atau dimakan bersama daging maupun ikan. Kalau bahan sudah disiapkan sebelumnya saat ada waktu luang, menyiapkan makanan sehari-hari akan menjadi lebih mudah.",
      },
    ],
  },
  vocabRows: [
    ["自炊する", "じすいする · jisui suru", "Memasak sendiri di rumah"],
    ["食生活", "しょくせいかつ · shokuseikatsu", "Pola atau kebiasaan makan"],
    ["食事", "しょくじ · shokuji", "Makan; waktu makan"],
    ["朝食", "ちょうしょく · choushoku", "Sarapan"],
    ["昼食", "ちゅうしょく · chuushoku", "Makan siang"],
    ["夕食", "ゆうしょく · yuushoku", "Makan malam"],
    ["栄養", "えいよう · eiyou", "Gizi; nutrisi"],
    ["栄養バランス", "えいようバランス · eiyou baransu", "Keseimbangan gizi"],
    ["健康", "けんこう · kenkou", "Kesehatan"],
    ["新鮮（な）", "しんせん（な） · shinsen (na)", "Segar"],
    ["農家", "のうか · nouka", "Petani; keluarga yang menjalankan usaha tani"],
    ["直売所", "ちょくばいじょ · chokubaijo", "Tempat penjualan langsung dari produsen"],
    ["道の駅", "みちのえき · michi no eki", "Rest area di Jepang yang sering menjual produk lokal"],
    ["業務用スーパー", "ぎょうむようスーパー · gyoumu-you suupaa", "Supermarket grosir"],
    ["冷凍食品", "れいとうしょくひん · reitou shokuhin", "Makanan beku"],
    ["果物", "くだもの · kudamono", "Buah-buahan"],
    ["野菜", "やさい · yasai", "Sayuran"],
    ["肉", "にく · niku", "Daging"],
    ["魚", "さかな · sakana", "Ikan"],
    ["卵", "たまご · tamago", "Telur"],
    ["豆腐", "とうふ · toufu", "Tahu"],
    ["鍋", "なべ · nabe", "Panci; hidangan hot pot"],
    ["調味料", "ちょうみりょう · choumiryou", "Bumbu masak"],
    ["食材", "しょくざい · shokuzai", "Bahan makanan"],
    ["電子レンジ", "でんしレンジ · denshi renji", "Microwave"],
    ["加熱する", "かねつする · kanetsu suru", "Memanaskan"],
    ["調理法", "ちょうりほう · chourihou", "Cara atau metode memasak"],
    ["調理する", "ちょうりする · chouri suru", "Memasak; mengolah bahan makanan"],
    ["下ごしらえ", "したごしらえ · shitagoshirae", "Persiapan awal bahan makanan"],
    ["作り置き", "つくりおき · tsukurioki", "Masakan yang disiapkan untuk dimakan nanti"],
    ["まとめ買い", "まとめがい · matomegai", "Membeli sekaligus dalam jumlah banyak"],
    ["冷凍する", "れいとうする · reitou suru", "Membekukan"],
    ["解凍する", "かいとうする · kaitou suru", "Mencairkan makanan beku"],
    ["保存する", "ほぞんする · hozon suru", "Menyimpan"],
    ["直接", "ちょくせつ · chokusetsu", "Secara langsung"],
    ["値段", "ねだん · nedan", "Harga"],
    ["種類", "しゅるい · shurui", "Jenis; macam"],
    ["量", "りょう · ryou", "Jumlah; takaran"],
    ["手間", "てま · tema", "Waktu dan tenaga yang diperlukan"],
    ["面倒（な）", "めんどう（な） · mendou (na)", "Merepotkan; membutuhkan usaha"],
    ["偏る", "かたよる · katayoru", "Tidak seimbang; condong ke satu sisi"],
    ["頼る", "たよる · tayoru", "Mengandalkan"],
    ["外食する", "がいしょくする · gaishoku suru", "Makan di luar"],
    ["注文する", "ちゅうもんする · chuumon suru", "Memesan"],
    ["配達", "はいたつ · haitatsu", "Pengantaran"],
    ["デリバリー", "デリバリー · deribarii", "Layanan pesan antar"],
    ["コンビニ", "コンビニ · konbini", "Minimarket"],
    ["惣菜", "そうざい · souzai", "Lauk atau makanan siap santap"],
    ["買い置き", "かいおき · kaioki", "Persediaan barang atau bahan makanan yang sudah dibeli sebelumnya"],
    ["気をつける", "きをつける · ki o tsukeru", "Memperhatikan; berhati-hati"],
    ["できるだけ", "できるだけ · dekiru dake", "Sebisa mungkin"],
  ],
  kanjiWords: [
    ["冷凍食品", "れいとうしょくひん · reitou shokuhin", "Makanan beku"],
    ["果物", "くだもの · kudamono", "Buah-buahan"],
    ["農家", "のうか · nouka", "Petani"],
    ["直接", "ちょくせつ · chokusetsu", "Secara langsung"],
    ["健康", "けんこう · kenkou", "Kesehatan"],
    ["栄養", "えいよう · eiyou", "Gizi; nutrisi"],
    ["鍋", "なべ · nabe", "Panci; hot pot"],
    ["調味料", "ちょうみりょう · choumiryou", "Bumbu masak"],
    ["新鮮（な）", "しんせん（な） · shinsen (na)", "Segar"],
    ["頼む", "たのむ · tanomu", "Meminta; memesan"],
  ],
  grammarNotes: [
    {
      title: "01 · Menyiapkan sesuatu terlebih dahulu untuk digunakan nanti",
      pattern: "V-ておく",
      example: <>野菜を切っておきます。<br />忙しい日に食べられるように、スープを作っておきました。</>, romaji: "Yasai o kitte okimasu. / Isogashii hi ni taberareru you ni, suupu o tsukutte okimashita.",
      note: "V-ておく digunakan ketika melakukan sesuatu sebagai persiapan untuk waktu berikutnya. Kata kerja diubah ke bentuk て, lalu ditambah おく. Dalam percakapan, bentuk ini sering disingkat menjadi ～とく, misalnya 買っておく menjadi 買っとく. Bentuk lengkap lebih jelas untuk dipelajari dan lebih cocok digunakan dalam tulisan.",
    },
    {
      title: "02 · Menyatakan kecenderungan melakukan sesuatu",
      pattern: "V-ます（ます形の語幹）＋がち",
      example: <>忙しいと、外食に頼りがちです。<br />野菜を買っても、冷蔵庫に入れたまま忘れがちです。</>, romaji: "Isogashii to, gaishoku ni tayorigachi desu. / Yasai o katte mo, reizouko ni ireta mama wasuregachi desu.",
      note: "がち ditambahkan pada bentuk dasar kata kerja yang berasal dari bentuk ます tanpa ます, untuk menyatakan kecenderungan atau kebiasaan yang sering terjadi. Contohnya 頼ります → 頼りがち dan 忘れます → 忘れがち. Pola ini sering digunakan untuk hal yang kurang diharapkan atau kebiasaan yang ingin diperbaiki, tetapi tidak selalu bermakna negatif.",
    },
    {
      title: "03 · Mengajak lawan bicara berbagi pemahaman atau persetujuan",
      pattern: "S（普通形）じゃないですか",
      example: <>外食って、やっぱりお金がかかるじゃないですか。<br />野菜を毎日食べるのは、大切じゃないですか。</>, romaji: "Gaishoku tte, yappari okane ga kakaru janai desu ka? / Yasai o mainichi taberu no wa, taisetsu janai desu ka?",
      note: "じゃないですか digunakan dalam percakapan ketika pembicara menganggap informasi tersebut cukup dikenal atau mudah disetujui, lalu mengajak lawan bicara berbagi pemahaman. Ungkapan ini dapat memberi kesan 'kan?' atau 'ya, memang begitu, bukan?'. Gunakan sesuai kedekatan hubungan; dalam situasi formal atau ketika berbicara kepada orang yang perlu dihormati, pilih ungkapan yang lebih netral.",
    },
  ],
  writingPractice: {
    title: "Latihan menulis tentang kebiasaan makan sehari-hari",
    instruction: "Ceritakan pola makanmu secara umum. Sebutkan makanan yang biasa kamu makan, cara mendapatkan bahan makanan, dan hal yang kamu perhatikan. Tambahkan satu hal yang kamu siapkan sebelumnya dengan V-ておく serta satu kebiasaan yang kadang terjadi dengan がち. Tidak perlu menuliskan informasi pribadi atau kondisi kesehatan.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>朝はパンと卵を食べます。昼はお弁当を持って行くことが多いです。週末に野菜を切っておくと、平日の料理が楽になります。忙しいと、同じものを食べがちなので、いろいろな食材を使うようにしています。</>,
    romaji: "Asa wa pan to tamago o tabemasu. Hiru wa obentou o motte iku koto ga ooi desu. Shuumatsu ni yasai o kitte oku to, heijitsu no ryouri ga raku ni narimasu. Isogashii to, onaji mono o tabegachi na node, iroiro na shokuzai o tsukau you ni shite imasu.",
    exampleTranslation: "Pagi hari saya makan roti dan telur. Saat siang, saya sering membawa bekal. Kalau saya memotong sayuran lebih dulu pada akhir pekan, memasak pada hari kerja menjadi lebih mudah. Saat sibuk, saya cenderung makan makanan yang itu-itu saja, jadi saya berusaha menggunakan bahan makanan yang beragam.",
    placeholder: "朝は、よく...",
  },
  simulations: [
    {
      title: "01 · Memahami rekomendasi supermarket",
      heading: "Menangkap alasan sebuah tempat direkomendasikan",
      prompt: "Teman merekomendasikan tempat penjualan langsung dari petani karena sayurannya segar, harganya terjangkau, dan jenisnya banyak. Apa alasan utama rekomendasinya?",
      japanese: <>農家の人が直接売っているので、新鮮で、値段も安いですよ。</>,
      translation: "Karena dijual langsung oleh petani, sayurannya segar dan harganya juga murah.",
      options: [
        { key: "a", label: "Sayuran segar dan harganya terjangkau.", meaning: "Kalimat menyebut 新鮮 dan 値段も安い sebagai alasan." },
        { key: "b", label: "Tempatnya paling dekat dengan kantor.", meaning: "Jarak dari kantor tidak disebutkan." },
        { key: "c", label: "Semua barang dapat dibeli secara online.", meaning: "Tidak ada informasi tentang belanja online." },
      ],
      answer: "a",
      explanation: "Alasan rekomendasi dijelaskan dengan 新鮮 (segar) dan 値段も安い (harganya juga murah).",
    },
    {
      title: "02 · Memahami artikel memasak",
      heading: "Menemukan manfaat cara memasak",
      prompt: "Menurut artikel, apa salah satu manfaat memasak sayuran dengan microwave?",
      japanese: <>火を使わなくても、野菜を簡単に調理できます。</>,
      translation: "Sayuran dapat dimasak dengan mudah tanpa menggunakan kompor.",
      options: [
        { key: "a", label: "Tidak perlu menggunakan kompor dan waktu persiapannya bisa lebih praktis.", meaning: "Artikel menyebut cara ini membantu memasak dengan mudah tanpa api kompor." },
        { key: "b", label: "Semua jenis makanan matang dalam waktu yang sama.", meaning: "Artikel justru menjelaskan bahwa waktu bergantung pada bahan dan jumlahnya." },
        { key: "c", label: "Tidak perlu mencuci bahan makanan.", meaning: "Artikel tidak mengatakan bahwa bahan tidak perlu dicuci." },
      ],
      answer: "a",
      explanation: "Artikel menekankan bahwa microwave membuat proses memasak sayuran menjadi praktis, terutama saat sibuk.",
    },
    {
      title: "03 · Menyiapkan bahan sebelumnya",
      heading: "Menggunakan V-ておく",
      prompt: "Kamu ingin memotong sayuran hari ini agar besok lebih mudah memasak. Ungkapan mana yang tepat?",
      japanese: <>今日、野菜を切っておきます。</>,
      translation: "Hari ini saya akan memotong sayuran terlebih dahulu.",
      options: [
        { key: "a", label: "切っておきます untuk menyatakan persiapan sebelumnya.", meaning: "V-ておく menjelaskan tindakan yang dilakukan sebagai persiapan." },
        { key: "b", label: "切りがち untuk menyatakan persiapan.", meaning: "がち menyatakan kecenderungan, bukan persiapan." },
        { key: "c", label: "切るじゃないですか untuk menyatakan masa depan.", meaning: "じゃないですか tidak digunakan untuk menyatakan persiapan masa depan." },
      ],
      answer: "a",
      explanation: "V-ておく dipakai saat melakukan sesuatu sekarang sebagai persiapan untuk digunakan nanti.",
    },
    {
      title: "04 · Menjelaskan kebiasaan yang sering terjadi",
      heading: "Menggunakan がち",
      prompt: "Saat sibuk, seseorang cenderung mengandalkan makanan dari minimarket. Pola mana yang sesuai?",
      japanese: <>忙しいと、コンビニの食事に頼りがちです。</>,
      translation: "Saat sibuk, saya cenderung mengandalkan makanan dari minimarket.",
      options: [
        { key: "a", label: "頼りがち untuk menyatakan kecenderungan.", meaning: "頼る → 頼りがち berarti cenderung mengandalkan." },
        { key: "b", label: "頼っておく untuk menyatakan kebiasaan.", meaning: "ておく menyatakan persiapan, bukan kecenderungan." },
        { key: "c", label: "頼るじゃないですか untuk menyatakan kecenderungan.", meaning: "じゃないですか mengajak berbagi pemahaman, bukan menyatakan kecenderungan." },
      ],
      answer: "a",
      explanation: "Kata kerja 頼る berubah menjadi bentuk dasar 頼り lalu ditambah がち.",
    },
    {
      title: "05 · Menyampaikan pendapat yang dianggap sama-sama dipahami",
      heading: "Menggunakan じゃないですか",
      prompt: "Kamu ingin mengajak teman menyetujui bahwa makan di luar biasanya menghabiskan uang.",
      japanese: <>外食って、お金がかかるじゃないですか。</>,
      translation: "Makan di luar itu menghabiskan uang, kan?",
      options: [
        { key: "a", label: "じゃないですか untuk mengajak lawan bicara berbagi pemahaman.", meaning: "Pola ini sering digunakan untuk menyampaikan hal yang dianggap sama-sama diketahui." },
        { key: "b", label: "じゃないですか untuk meminta bantuan.", meaning: "Pola ini bukan ungkapan permintaan bantuan." },
        { key: "c", label: "じゃないですか untuk menjelaskan urutan memasak.", meaning: "Pola ini tidak menyatakan urutan langkah." },
      ],
      answer: "a",
      explanation: "じゃないですか dapat memberi kesan 'kan?' dan mengajak lawan bicara berbagi pemahaman.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「自炊する」?</>, options: [{ key: "a", label: "Memasak sendiri di rumah." }, { key: "b", label: "Makan di restoran." }, { key: "c", label: "Mengantar makanan." }], answer: "a", explanation: <>自炊する（じすいする） berarti menyiapkan dan memasak makanan sendiri.</> },
    { prompt: <>Apa arti 「栄養」?</>, options: [{ key: "a", label: "Gizi; nutrisi." }, { key: "b", label: "Harga." }, { key: "c", label: "Rasa." }], answer: "a", explanation: <>栄養（えいよう） berarti gizi atau nutrisi yang diperoleh dari makanan.</> },
    { prompt: <>Apa fungsi 「V-ておく」?</>, options: [{ key: "a", label: "Melakukan sesuatu sebagai persiapan untuk nanti." }, { key: "b", label: "Menyatakan kecenderungan." }, { key: "c", label: "Meminta persetujuan." }], answer: "a", explanation: <>V-ておく menjelaskan tindakan yang dilakukan terlebih dahulu sebagai persiapan.</> },
    { prompt: <>Bentuk ～がち dari 「忘れます」 adalah ...</>, options: [{ key: "a", label: "忘れがち" }, { key: "b", label: "忘れておく" }, { key: "c", label: "忘れるじゃないですか" }], answer: "a", explanation: <>Bentuk ます dihilangkan menjadi 忘れ, lalu ditambah がち.</> },
    { prompt: <>Apa arti 「直接」?</>, options: [{ key: "a", label: "Secara langsung." }, { key: "b", label: "Secara perlahan." }, { key: "c", label: "Secara terpisah." }], answer: "a", explanation: <>直接（ちょくせつ） berarti secara langsung, tanpa perantara.</> },
    { prompt: <>Apa makna 「新鮮（な）」?</>, options: [{ key: "a", label: "Segar." }, { key: "b", label: "Bekas." }, { key: "c", label: "Beku." }], answer: "a", explanation: <>新鮮（な）（しんせん） berarti segar, misalnya untuk sayuran atau ikan.</> },
  ],
  quizQuestions: [
    { prompt: <>Apa arti 「冷凍食品」?</>, options: [{ key: "a", label: "Makanan beku." }, { key: "b", label: "Makanan pedas." }, { key: "c", label: "Makanan siap saji panas." }], answer: "a", explanation: <>冷凍食品（れいとうしょくひん） adalah makanan yang disimpan dalam keadaan beku.</> },
    { prompt: <>Apa arti 「果物」?</>, options: [{ key: "a", label: "Buah-buahan." }, { key: "b", label: "Sayuran." }, { key: "c", label: "Bumbu masak." }], answer: "a", explanation: <>果物（くだもの） berarti buah-buahan.</> },
    { prompt: <>Apa arti 「農家」?</>, options: [{ key: "a", label: "Petani atau keluarga yang menjalankan usaha tani." }, { key: "b", label: "Pegawai restoran." }, { key: "c", label: "Pengantar makanan." }], answer: "a", explanation: <>農家（のうか） adalah petani atau rumah tangga yang menjalankan usaha pertanian.</> },
    { prompt: <>Apa arti 「鍋」 dalam konteks memasak?</>, options: [{ key: "a", label: "Panci; bisa juga berarti hidangan hot pot." }, { key: "b", label: "Microwave." }, { key: "c", label: "Kulkas." }], answer: "a", explanation: <>鍋（なべ） berarti panci, dan juga digunakan untuk menyebut hidangan hot pot.</> },
    { prompt: <>Apa arti 「調味料」?</>, options: [{ key: "a", label: "Bumbu masak." }, { key: "b", label: "Bahan kemasan." }, { key: "c", label: "Alat makan." }], answer: "a", explanation: <>調味料（ちょうみりょう） adalah bahan yang digunakan untuk memberi rasa pada masakan.</> },
    { prompt: <>Pola 「外食に頼りがちです」 menyatakan ...</>, options: [{ key: "a", label: "Cenderung mengandalkan makan di luar." }, { key: "b", label: "Sudah menyiapkan makanan sebelumnya." }, { key: "c", label: "Tidak pernah makan di luar." }], answer: "a", explanation: <>頼りがち berarti cenderung mengandalkan sesuatu.</> },
    { prompt: <>Ungkapan 「お金がかかるじゃないですか」 menyiratkan ...</>, options: [{ key: "a", label: "Pembicara mengajak lawan bicara mengakui hal yang dianggap sama-sama dipahami." }, { key: "b", label: "Pembicara sedang meminta uang." }, { key: "c", label: "Pembicara sedang menyatakan larangan." }], answer: "a", explanation: <>じゃないですか dapat digunakan untuk mengajak lawan bicara berbagi pemahaman atau persetujuan.</> },
    { prompt: <>Apa fungsi 「下ごしらえ」?</>, options: [{ key: "a", label: "Persiapan awal bahan makanan." }, { key: "b", label: "Mencuci peralatan setelah makan." }, { key: "c", label: "Membayar belanjaan." }], answer: "a", explanation: <>下ごしらえ（したごしらえ） berarti pekerjaan persiapan bahan sebelum memasak.</> },
    { prompt: <>Menurut artikel, mengapa waktu pemanasan microwave dapat berbeda?</>, options: [{ key: "a", label: "Karena jenis dan jumlah bahan makanan berbeda." }, { key: "b", label: "Karena warna piring selalu berubah." }, { key: "c", label: "Karena semua sayuran memiliki ukuran yang sama." }], answer: "a", explanation: <>Artikel menjelaskan bahwa waktu yang dibutuhkan bergantung pada jenis dan jumlah bahan.</> },
    { prompt: <>Apa yang sebaiknya diperhatikan setelah memanaskan makanan dengan microwave?</>, options: [{ key: "a", label: "Piring bisa panas, jadi berhati-hatilah saat mengeluarkannya." }, { key: "b", label: "Piring harus langsung dimasukkan ke freezer." }, { key: "c", label: "Makanan tidak boleh dimakan bersama lauk." }], answer: "a", explanation: <>Artikel mengingatkan bahwa piring yang dipanaskan bisa menjadi panas saat dikeluarkan.</> },
  ],
};

async function IrodoriPreIntermediateLessonSixContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonSixPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonSixContent />
    </Suspense>
  );
}
