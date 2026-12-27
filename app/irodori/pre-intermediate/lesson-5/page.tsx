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
  lessonId: "preintermediate-05",
  number: 5,
  title: "Restoran seperti apa yang bagus?",
  japaneseTitle: "どんなお店がいいですか？",
  description: "Berlatih memesan makanan melalui tablet, merekomendasikan restoran yang menyajikan masakan daerah atau negara asal, menulis ulasan singkat setelah makan, dan memahami penjelasan tentang makanan khas daerah.",
  emblem: "食",
  tags: ["Memesan lewat tablet", "Rekomendasi restoran", "Ulasan makanan", "Masakan daerah"],
  canDos: [
    { id: "order-restaurant-tablet", source: "TARGET KOMUNIKASI 14 · A2", text: "Memesan makanan dan minuman menggunakan tablet pemesanan yang tersedia di restoran." },
    { id: "recommend-regional-restaurant", source: "TARGET KOMUNIKASI 15 · B1", text: "Menceritakan kepada teman tentang restoran di Jepang yang menyajikan masakan dari negara atau daerah asal, dengan menyebutkan jenis restoran, menu, dan alasan merekomendasikannya." },
    { id: "write-restaurant-review", source: "TARGET KOMUNIKASI 16 · A2", text: "Menulis unggahan singkat di media sosial tentang restoran yang pernah dikunjungi." },
    { id: "understand-local-food", source: "TARGET KOMUNIKASI 17 · B1", text: "Memahami garis besar penjelasan tentang makanan yang belum dikenal, termasuk bahan, cara memasak, dan asal-usulnya." },
  ],
  conversations: [
    {
      title: "Memesan makanan melalui tablet",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "yui", japanese: <>まず、メニューの「料理」を押してください。</>, romaji: "Mazu, menyuu no 'ryouri' o oshite kudasai.", translation: "Pertama, tekan kategori “Makanan” di menu.", audioFileName: "irodori-preintermediate-05-u001.mp3" },
        { speakerId: "sota", japanese: <>ラーメンとハンバーグがありますね。どれにしますか。</>, romaji: "Raamen to hanbaagu ga arimasu ne. Dore ni shimasu ka?", translation: "Ada ramen dan hamburger steak, ya. Kamu mau yang mana?", audioFileName: "irodori-preintermediate-05-u002.mp3" },
        { speakerId: "yui", japanese: <>私はラーメンにします。麺は大盛りにできますか。</>, romaji: "Watashi wa raamen ni shimasu. Men wa oomori ni dekimasu ka?", translation: "Saya pilih ramen. Mi-nya bisa dibuat porsi besar?", audioFileName: "irodori-preintermediate-05-u003.mp3" },
        { speakerId: "sota", japanese: <>できますよ。注文する数を選んで、最後に「送信」を押せばいいんですね。</>, romaji: "Dekimasu yo. Chuumon suru kazu o erande, saigo ni 'soushin' o oseba ii n desu ne.", translation: "Bisa. Kita pilih jumlah pesanan, lalu tekan “Kirim” di bagian akhir, ya.", audioFileName: "irodori-preintermediate-05-u004.mp3" },
      ],
    },
    {
      title: "Merekomendasikan restoran masakan Indonesia",
      speakers: [akiko, kenji],
      utterances: [
        { speakerId: "kenji", japanese: <>日本でインドネシア料理が食べられるお店を知っていますか。</>, romaji: "Nihon de Indoneshia ryouri ga taberareru omise o shitte imasu ka?", translation: "Kamu tahu restoran di Jepang yang menyajikan masakan Indonesia?", audioFileName: "irodori-preintermediate-05-u005.mp3" },
        { speakerId: "akiko", japanese: <>はい。駅の近くに、パダン料理のお店がありますよ。</>, romaji: "Hai. Eki no chikaku ni, Padang ryouri no omise ga arimasu yo.", translation: "Tahu. Di dekat stasiun ada restoran masakan Padang.", audioFileName: "irodori-preintermediate-05-u006.mp3" },
        { speakerId: "kenji", japanese: <>どんな料理が食べられますか。</>, romaji: "Donna ryouri ga taberaremasu ka?", translation: "Makanan apa saja yang bisa dicoba di sana?", audioFileName: "irodori-preintermediate-05-u007.mp3" },
        { speakerId: "akiko", japanese: <>ルンダンやナシゴレンなどが食べられます。辛さも選べますし、本場の辛さにしてくれるので、おすすめです。</>, romaji: "Rundangu ya nashigoren nado ga taberaremasu. Karasa mo erabemasu shi, honba no karasa ni shite kureru node, osusume desu.", translation: "Ada rendang, nasi goreng, dan lainnya. Tingkat pedasnya juga bisa dipilih, bahkan bisa dibuat dengan rasa pedas khas aslinya, jadi saya rekomendasikan.", audioFileName: "irodori-preintermediate-05-u008.mp3" },
      ],
    },
    {
      title: "Menulis ulasan setelah makan",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "sota", japanese: <>さっきのレストラン、どうでしたか。</>, romaji: "Sakki no resutoran, dou deshita ka?", translation: "Bagaimana restoran yang tadi?", audioFileName: "irodori-preintermediate-05-u009.mp3" },
        { speakerId: "yui", japanese: <>料理がおいしかったし、店員さんも親切でした。</>, romaji: "Ryouri ga oishikatta shi, ten'in-san mo shinsetsu deshita.", translation: "Makanannya enak dan pelayannya juga ramah.", audioFileName: "irodori-preintermediate-05-u010.mp3" },
        { speakerId: "sota", japanese: <>写真をSNSに載せるんですか。</>, romaji: "Shashin o SNS ni noseru n desu ka?", translation: "Kamu mau mengunggah fotonya ke media sosial?", audioFileName: "irodori-preintermediate-05-u011.mp3" },
        { speakerId: "yui", japanese: <>はい。「量が多くて、おなかいっぱいになりました。また行きたいです」って書こうと思います。</>, romaji: "Hai. 'Ryou ga ookute, onaka ippai ni narimashita. Mata ikitai desu' tte kakou to omoimasu.", translation: "Iya. Saya mau menulis, “Porsinya banyak dan saya sampai kenyang. Ingin datang lagi.”", audioFileName: "irodori-preintermediate-05-u012.mp3" },
      ],
    },
    {
      title: "Mengenal makanan khas daerah",
      speakers: [akiko, sota],
      utterances: [
        { speakerId: "sota", japanese: <>きりたんぽって、どんな料理ですか。</>, romaji: "Kiritanpo tte, donna ryouri desu ka?", translation: "Kiritanpo itu makanan seperti apa?", audioFileName: "irodori-preintermediate-05-u013.mp3" },
        { speakerId: "akiko", japanese: <>ご飯をつぶして、棒に巻いて焼いた料理です。秋田県の名物なんですよ。</>, romaji: "Gohan o tsubushite, bou ni maite yaita ryouri desu. Akitaken no meibutsu na n desu yo.", translation: "Itu makanan yang dibuat dengan menumbuk nasi, melilitkannya pada batang, lalu memanggangnya. Makanan ini khas Prefektur Akita.", audioFileName: "irodori-preintermediate-05-u014.mp3" },
        { speakerId: "sota", japanese: <>そのまま食べるんですか。</>, romaji: "Sono mama taberu n desu ka?", translation: "Dimakan begitu saja?", audioFileName: "irodori-preintermediate-05-u015.mp3" },
        { speakerId: "akiko", japanese: <>焼いたものを鍋に入れて、野菜や鶏肉といっしょに煮ることも多いですよ。</>, romaji: "Yaita mono o nabe ni irete, yasai ya toriniku to issho ni niru koto mo ooi desu yo.", translation: "Sering juga kiritanpo yang sudah dipanggang dimasukkan ke dalam hot pot, lalu dimasak bersama sayuran dan daging ayam.", audioFileName: "irodori-preintermediate-05-u016.mp3" },
      ],
    },
  ],
  vocabRows: [
    ["注文", "ちゅうもん · chuumon", "Pesanan; memesan makanan"],
    ["注文履歴", "ちゅうもんりれき · chuumon rireki", "Riwayat pesanan"],
    ["注文する", "ちゅうもんする · chuumon suru", "Memesan"],
    ["送信する", "そうしんする · soushin suru", "Mengirim; menekan tombol kirim"],
    ["取り消す", "とりけす · torikesu", "Membatalkan pesanan"],
    ["追加する", "ついかする · tsuika suru", "Menambahkan"],
    ["持ち帰り", "もちかえり · mochikaeri", "Dibawa pulang; take away"],
    ["店内", "てんない · tennai", "Makan di tempat; bagian dalam restoran"],
    ["税込", "ぜいこみ · zeikomi", "Termasuk pajak"],
    ["税抜", "ぜいぬき · zeinuki", "Belum termasuk pajak"],
    ["大盛り", "おおもり · oomori", "Porsi besar"],
    ["少なめ", "すくなめ · sukuname", "Porsi sedikit lebih kecil"],
    ["麺", "めん · men", "Mi"],
    ["スープ", "スープ · suupu", "Sup; kuah"],
    ["具", "ぐ · gu", "Isi; bahan pelengkap masakan"],
    ["料理", "りょうり · ryouri", "Masakan; hidangan"],
    ["サイウア", "サイウア · sai ua", "Sai ua; sosis herbal khas Thailand Utara"],
    ["飲食店", "いんしょくてん · inshokuten", "Tempat makan atau restoran"],
    ["定食", "ていしょく · teishoku", "Paket makanan lengkap ala Jepang"],
    ["名物", "めいぶつ · meibutsu", "Makanan atau produk khas suatu daerah"],
    ["郷土料理", "きょうどりょうり · kyoudoryouri", "Masakan khas daerah"],
    ["本場", "ほんば · honba", "Tempat asal sesuatu; tempat aslinya"],
    ["辛さ", "からさ · karasa", "Tingkat kepedasan"],
    ["甘さ", "あまさ · amasa", "Tingkat kemanisan"],
    ["量", "りょう · ryou", "Jumlah; porsi"],
    ["値段", "ねだん · nedan", "Harga"],
    ["店員", "てんいん · ten'in", "Pegawai toko atau restoran"],
    ["親切（な）", "しんせつ（な） · shinsetsu (na)", "Ramah; baik hati"],
    ["おすすめ", "おすすめ · osusume", "Rekomendasi"],
    ["紹介する", "しょうかいする · shoukai suru", "Memperkenalkan"],
    ["感想", "かんそう · kansou", "Kesan; pendapat"],
    ["投稿する", "とうこうする · toukou suru", "Mengunggah; memposting"],
    ["写真", "しゃしん · shashin", "Foto"],
    ["おなかいっぱい", "おなかいっぱい · onaka ippai", "Kenyang"],
    ["満足する", "まんぞくする · manzoku suru", "Merasa puas"],
    ["材料", "ざいりょう · zairyou", "Bahan masakan"],
    ["作り方", "つくりかた · tsukurikata", "Cara membuat"],
    ["由来", "ゆらい · yurai", "Asal-usul"],
    ["焼く", "やく · yaku", "Memanggang; membakar"],
    ["煮る", "にる · niru", "Merebus atau memasak dengan kuah"],
    ["混ぜる", "まぜる · mazeru", "Mencampur"],
    ["丸める", "まるめる · marumeru", "Membulatkan"],
    ["固める", "かためる · katameru", "Memadatkan; membuat lebih kokoh"],
    ["揚げる", "あげる · ageru", "Menggoreng dengan minyak banyak"],
    ["蒸す", "むす · musu", "Mengukus"],
    ["つぶす", "つぶす · tsubusu", "Menumbuk; menghancurkan"],
    ["名物料理", "めいぶつりょうり · meibutsu ryouri", "Hidangan khas daerah"],
    ["味", "あじ · aji", "Rasa"],
    ["食感", "しょっかん · shokkan", "Tekstur makanan"],
    ["香り", "かおり · kaori", "Aroma"],
    ["おかわり", "おかわり · okawari", "Tambah porsi; tambah minum"],
    ["別々に", "べつべつに · betsubetsu ni", "Secara terpisah"],
  ],
  kanjiWords: [
    ["注文履歴", "ちゅうもんりれき · chuumon rireki", "Riwayat pesanan"],
    ["持ち帰り", "もちかえり · mochikaeri", "Dibawa pulang"],
    ["税込", "ぜいこみ · zeikomi", "Termasuk pajak"],
    ["大盛り", "おおもり · oomori", "Porsi besar"],
    ["麺", "めん · men", "Mi"],
    ["送信する", "そうしんする · soushin suru", "Mengirim"],
    ["混ぜる", "まぜる · mazeru", "Mencampur"],
    ["固める", "かためる · katameru", "Memadatkan"],
    ["丸める", "まるめる · marumeru", "Membulatkan"],
    ["煮る", "にる · niru", "Merebus; memasak dengan kuah"],
  ],
  grammarNotes: [
    {
      title: "01 · Membandingkan sesuatu dengan benda atau makanan lain",
      pattern: "N1 みたいな N2",
      example: <>サイウアは、ソーセージみたいな料理です。<br />きりたんぽは、ご飯を使ったおもちみたいな食べ物です。</>, romaji: "Saiua wa, sooseeji mitai na ryouri desu. / Kiritanpo wa, gohan o tsukatta omochi mitai na tabemono desu.",
      note: "N1 みたいな N2 berarti N2 yang mirip dengan N1. Pola ini berguna untuk menjelaskan makanan yang belum dikenal dengan membandingkannya dengan sesuatu yang lebih akrab. Karena みたいな menerangkan kata benda setelahnya, bentuk yang digunakan adalah みたいな + kata benda. Dalam situasi formal, みたいな dapat diganti dengan のような.",
    },
    {
      title: "02 · Mengubah kata sifat menjadi kata benda yang menyatakan tingkat atau sifat",
      pattern: "ナA-さ／イA-さ",
      example: <>このカレーは、辛さを選べます。<br />この店は、料理のおいしさで人気があります。<br />本場の辛さにしてくれます。</>, romaji: "Kono karee wa, karasa o erabemasu. / Kono mise wa, ryouri no oishisa de ninki ga arimasu. / Honba no karasa ni shite kuremasu.",
      note: "さ ditambahkan pada kata sifat untuk membentuk kata benda yang menyatakan tingkat atau kualitas. Untuk kata sifat-i, hilangkan い lalu tambahkan さ, misalnya 辛い → 辛さ dan おいしい → おいしさ. Untuk kata sifat-na, tambahkan さ pada bentuk dasarnya, misalnya 静か → 静かさ. Maknanya sering setara dengan 'tingkat ...' atau 'kualitas ...'. Untuk kata sifat-na, hilangkan な sebelum menambahkan さ, misalnya 静かな → 静かさ. Perlu diingat, いい merupakan pengecualian dan berubah menjadi よさ, bukan いさ.",
    },
    {
      title: "03 · Menjelaskan benda atau makanan dengan cara santai",
      pattern: "S（普通形）やつ",
      example: <>ご飯を丸めて、焼いたやつです。<br />野菜と肉を煮て、味をつけたやつですよ。</>, romaji: "Gohan o marumete, yaita yatsu desu. / Yasai to niku o nite, aji o tsuketa yatsu desu yo.",
      note: "やつ digunakan dalam percakapan santai untuk menyebut benda atau makanan yang sudah dijelaskan sebelumnya. Dalam konteks ini, bentuk biasa sebuah kalimat menerangkan やつ, misalnya 焼いたやつ ('yang dipanggang'). やつ terdengar kasual, jadi untuk situasi lebih sopan gunakan もの, 料理, atau nama benda yang tepat.",
    },
  ],
  writingPractice: {
    title: "Latihan menulis ulasan restoran untuk media sosial",
    instruction: "Bayangkan kamu baru makan di sebuah restoran. Tulis unggahan singkat tentang nama atau jenis restorannya, makanan yang kamu pesan, rasa atau porsinya, pelayanan, dan apakah kamu ingin datang lagi. Unggahan tidak perlu panjang; pilih beberapa informasi yang paling menarik.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>駅の近くにあるインドネシア料理のお店に行きました。ナシゴレンを食べましたが、味が本格的で、とてもおいしかったです。量もちょうどよくて、おなかいっぱいになりました。また行きたいです！</>,
    romaji: "Eki no chikaku ni aru Indoneshia ryouri no omise ni ikimashita. Nashigoren o tabemashita ga, aji ga honkakuteki de, totemo oishikatta desu. Ryou mo choudo yokute, onaka ippai ni narimashita. Mata ikitai desu!",
    exampleTranslation: "Saya pergi ke restoran masakan Indonesia dekat stasiun. Saya makan nasi goreng. Rasanya autentik dan enak sekali. Porsinya juga pas, jadi saya kenyang. Ingin datang lagi!",
    placeholder: "昨日、友だちとレストランに行きました。...",
  },
  simulations: [
    {
      title: "01 · Menggunakan tablet pemesanan",
      heading: "Memilih menu dan mengirim pesanan",
      prompt: "Kamu sudah memilih dua ramen dan satu minuman. Tombol mana yang biasanya ditekan setelah jumlah pesanan diperiksa untuk mengirimkannya ke dapur?",
      japanese: <>注文履歴を確認して、「送信」を押します。</>,
      translation: "Periksa riwayat pesanan, lalu tekan “Kirim”.",
      options: [
        { key: "a", label: "送信", meaning: "送信 berarti mengirimkan pesanan yang sudah dipilih." },
        { key: "b", label: "持ち帰り", meaning: "持ち帰り berarti dibawa pulang, bukan mengirim pesanan." },
        { key: "c", label: "税込", meaning: "税込 berarti harga sudah termasuk pajak." },
      ],
      answer: "a",
      explanation: "Setelah mengecek pilihan dan jumlah pesanan, tekan 送信 untuk mengirimkan pesanan.",
    },
    {
      title: "02 · Merekomendasikan restoran",
      heading: "Memberikan alasan yang jelas",
      prompt: "Temanmu mencari restoran yang menyajikan masakan dari daerah asalmu. Informasi mana yang paling membantu untuk menjelaskan rekomendasi?",
      japanese: <>郷土料理が食べられて、辛さも選べます。店員さんも親切ですよ。</>,
      translation: "Kamu bisa menikmati masakan khas daerah dan memilih tingkat kepedasannya. Pegawainya juga ramah.",
      options: [
        { key: "a", label: "Jenis masakan yang tersedia, pilihan rasa, dan pelayanan.", meaning: "Informasi tersebut menjelaskan isi restoran dan alasan mengapa tempat itu direkomendasikan." },
        { key: "b", label: "Hanya menyebutkan bahwa restorannya ada.", meaning: "Informasi ini belum cukup menjelaskan keunggulan restoran." },
        { key: "c", label: "Menyebutkan nomor meja tanpa menjelaskan makanan.", meaning: "Nomor meja tidak membantu teman menilai apakah restoran itu cocok." },
      ],
      answer: "a",
      explanation: "Rekomendasi yang baik memberi informasi tentang jenis restoran, makanan yang tersedia, dan alasan memilihnya.",
    },
    {
      title: "03 · Menulis ulasan singkat",
      heading: "Memilih informasi untuk unggahan",
      prompt: "Kamu ingin menulis ulasan pendek setelah makan. Kalimat mana yang paling cocok untuk menyampaikan kesan dan keinginan datang kembali?",
      japanese: <>料理がおいしくて、店員さんも親切でした。また行きたいです。</>,
      translation: "Makanannya enak dan pelayannya ramah. Saya ingin datang lagi.",
      options: [
        { key: "a", label: "Kalimat yang menyebutkan kesan tentang makanan dan pelayanan, lalu niat datang lagi.", meaning: "Unggahan singkat dapat berisi kesan utama dan apakah penulis ingin berkunjung kembali." },
        { key: "b", label: "Kalimat yang hanya menyalin alamat rumah sendiri.", meaning: "Alamat rumah tidak relevan dengan ulasan restoran." },
        { key: "c", label: "Kalimat yang tidak menyebutkan pengalaman di restoran.", meaning: "Ulasan sebaiknya berhubungan dengan pengalaman yang ingin dibagikan." },
      ],
      answer: "a",
      explanation: "Ulasan sederhana dapat menyebutkan rasa, pelayanan, dan apakah kamu ingin kembali.",
    },
    {
      title: "04 · Memahami makanan khas daerah",
      heading: "Menangkap bahan dan cara memasak",
      prompt: "Penjelasan menyebut makanan yang dibuat dari nasi yang ditumbuk, dililitkan pada batang, lalu dipanggang. Makanan apakah yang sedang dijelaskan?",
      japanese: <>ご飯をつぶして、棒に巻いて焼いた料理です。</>,
      translation: "Makanan yang dibuat dengan menumbuk nasi, melilitkannya pada batang, lalu memanggangnya.",
      options: [
        { key: "a", label: "きりたんぽ", meaning: "Kiritanpo dibuat dari nasi yang ditumbuk, dibentuk pada batang, lalu dipanggang." },
        { key: "b", label: "生のサラダ", meaning: "Salad mentah tidak dibuat dengan cara tersebut." },
        { key: "c", label: "冷たい飲み物", meaning: "Penjelasan tersebut berbicara tentang makanan yang dipanggang." },
      ],
      answer: "a",
      explanation: "Kata つぶして, 巻いて, dan 焼いた menjelaskan urutan pengolahan kiritanpo.",
    },
    {
      title: "05 · Memahami みたいな",
      heading: "Menjelaskan makanan yang belum dikenal",
      prompt: "Teman tidak mengenal sebuah makanan. Kamu membandingkannya dengan sosis agar lebih mudah dipahami.",
      japanese: <>ソーセージみたいな料理です。</>,
      translation: "Makanan yang mirip sosis.",
      options: [
        { key: "a", label: "N1 みたいな N2 membandingkan N2 dengan N1.", meaning: "みたいな menerangkan kata benda berikutnya dengan arti mirip atau seperti." },
        { key: "b", label: "みたいな menunjukkan jumlah makanan.", meaning: "Pola ini tidak menunjukkan jumlah." },
        { key: "c", label: "みたいな menyatakan bahwa makanan sudah habis.", meaning: "Pola ini tidak menyatakan makanan habis." },
      ],
      answer: "a",
      explanation: "Gunakan N1 みたいな N2 untuk menjelaskan sesuatu dengan membandingkannya dengan hal yang lebih dikenal.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「持ち帰り」?</>, options: [{ key: "a", label: "Dibawa pulang." }, { key: "b", label: "Termasuk pajak." }, { key: "c", label: "Porsi besar." }], answer: "a", explanation: <>持ち帰り（もちかえり） berarti pesanan dibawa pulang atau take away.</> },
    { prompt: <>Apa arti 「税込」?</>, options: [{ key: "a", label: "Harga sudah termasuk pajak." }, { key: "b", label: "Harga belum termasuk pajak." }, { key: "c", label: "Harga khusus porsi besar." }], answer: "a", explanation: <>税込（ぜいこみ） berarti pajak sudah termasuk dalam harga yang tertera.</> },
    { prompt: <>Bentuk kata benda dari 「辛い」 dengan pola ～さ adalah ...</>, options: [{ key: "a", label: "辛さ" }, { key: "b", label: "辛みたい" }, { key: "c", label: "辛いさ" }], answer: "a", explanation: <>辛い berubah menjadi 辛さ, yang berarti tingkat kepedasan.</> },
    { prompt: <>Apa fungsi 「N1みたいなN2」?</>, options: [{ key: "a", label: "Menjelaskan N2 dengan membandingkannya dengan N1." }, { key: "b", label: "Menyatakan urutan waktu." }, { key: "c", label: "Menyampaikan larangan." }], answer: "a", explanation: <>N1みたいなN2 berarti N2 yang mirip dengan N1.</> },
    { prompt: <>Ungkapan 「焼いたやつ」 dalam percakapan santai berarti ...</>, options: [{ key: "a", label: "Yang dipanggang." }, { key: "b", label: "Yang belum dibayar." }, { key: "c", label: "Yang dibawa pulang." }], answer: "a", explanation: <>やつ dapat menunjuk benda atau makanan yang dijelaskan oleh kalimat sebelumnya.</> },
    { prompt: <>Apa arti 「郷土料理」?</>, options: [{ key: "a", label: "Masakan khas daerah." }, { key: "b", label: "Menu makanan cepat saji." }, { key: "c", label: "Riwayat pesanan." }], answer: "a", explanation: <>郷土料理（きょうどりょうり） adalah masakan tradisional atau khas suatu daerah.</> },
  ],
  quizQuestions: [
    { prompt: <>Apa arti 「注文履歴」?</>, options: [{ key: "a", label: "Riwayat pesanan." }, { key: "b", label: "Daftar pegawai." }, { key: "c", label: "Asal-usul makanan." }], answer: "a", explanation: <>注文履歴（ちゅうもんりれき） menunjukkan catatan atau riwayat pesanan.</> },
    { prompt: <>Apa arti 「大盛り」?</>, options: [{ key: "a", label: "Porsi besar." }, { key: "b", label: "Porsi anak-anak." }, { key: "c", label: "Dibawa pulang." }], answer: "a", explanation: <>大盛り（おおもり） berarti porsi lebih besar dari ukuran biasa.</> },
    { prompt: <>Kata 「麺」 berarti ...</>, options: [{ key: "a", label: "Mi." }, { key: "b", label: "Daging." }, { key: "c", label: "Sayuran." }], answer: "a", explanation: <>麺（めん） berarti mi atau bahan mi.</> },
    { prompt: <>Bagaimana bentuk ～さ dari kata sifat-i 「甘い」?</>, options: [{ key: "a", label: "甘さ" }, { key: "b", label: "甘いさ" }, { key: "c", label: "甘なさ" }], answer: "a", explanation: <>Hilangkan い pada kata sifat-i, lalu tambahkan さ: 甘い → 甘さ.</> },
    { prompt: <>Apa arti 「由来」?</>, options: [{ key: "a", label: "Asal-usul." }, { key: "b", label: "Rasa pedas." }, { key: "c", label: "Riwayat pesanan." }], answer: "a", explanation: <>由来（ゆらい） berarti asal-usul atau latar belakang terbentuknya sesuatu.</> },
    { prompt: <>Apa arti 「丸める」?</>, options: [{ key: "a", label: "Membulatkan." }, { key: "b", label: "Mengirim." }, { key: "c", label: "Mengukus." }], answer: "a", explanation: <>丸める（まるめる） berarti membuat sesuatu menjadi bulat atau menggulungnya.</> },
    { prompt: <>Ungkapan 「本場の辛さ」 berarti ...</>, options: [{ key: "a", label: "Tingkat kepedasan seperti di tempat asalnya." }, { key: "b", label: "Makanan tanpa rasa." }, { key: "c", label: "Porsi yang paling besar." }], answer: "a", explanation: <>本場の辛さ berarti tingkat pedas yang sesuai dengan cita rasa di tempat asal makanan tersebut.</> },
    { prompt: <>Kalimat 「ご飯をつぶして、棒に巻いて焼きます」 menjelaskan ...</>, options: [{ key: "a", label: "Urutan cara membuat makanan." }, { key: "b", label: "Cara mengirim pesanan." }, { key: "c", label: "Cara membayar di kasir." }], answer: "a", explanation: <>つぶして、巻いて、焼きます menyatakan rangkaian langkah dalam proses memasak.</> },
    { prompt: <>Kapan sebaiknya memakai 「やつ」?</>, options: [{ key: "a", label: "Dalam percakapan santai, untuk menyebut benda atau makanan yang sudah dijelaskan." }, { key: "b", label: "Dalam surat resmi kepada pejabat." }, { key: "c", label: "Saat ingin menyebutkan harga." }], answer: "a", explanation: <>やつ bersifat kasual; dalam situasi formal, gunakan もの atau kata benda yang lebih tepat.</> },
    { prompt: <>Apa yang sebaiknya ada dalam ulasan restoran yang singkat?</>, options: [{ key: "a", label: "Kesan tentang makanan atau pelayanan dan pengalaman saat berkunjung." }, { key: "b", label: "Informasi pribadi orang lain." }, { key: "c", label: "Hanya daftar nomor meja." }], answer: "a", explanation: <>Ulasan yang bermanfaat menyebutkan beberapa hal yang benar-benar dialami, misalnya rasa makanan, porsi, atau pelayanan.</> },
  ],
};

async function IrodoriPreIntermediateLessonFiveContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonFivePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonFiveContent />
    </Suspense>
  );
}
