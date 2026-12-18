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
const akiko = { ...speakers.akiko, name: "Akiko", role: "Rekan kerja" };
const kenji = { ...speakers.kenji, name: "Kenji", role: "Rekan kerja" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-03",
  number: 3,
  title: "Bagaimana persiapan pindahanmu?",
  japaneseTitle: "引っ越しの準備はどうですか？",
  description: "Membaca informasi properti, membandingkan lokasi dan kondisi tempat tinggal, meminta rekomendasi area, serta meminta bantuan teman saat akan pindah rumah.",
  emblem: "住",
  tags: ["Informasi tempat tinggal", "Membandingkan area", "Meminta bantuan pindahan"],
  canDos: [
    { id: "read-property-info", source: "TARGET KOMUNIKASI 07 · A2", text: "Membaca informasi properti di situs hunian dan menemukan detail penting seperti harga sewa, luas, lokasi, usia bangunan, serta fasilitas." },
    { id: "compare-living-areas", source: "TARGET KOMUNIKASI 08 · A2/B1", text: "Membicarakan area tempat tinggal dan menjelaskan tempat yang cocok berdasarkan kebutuhan, misalnya akses transportasi, suasana, atau fasilitas di sekitar." },
    { id: "ask-moving-help", source: "TARGET KOMUNIKASI 09 · A2/B1", text: "Meminta bantuan pindahan dengan sopan, menjelaskan bantuan yang diperlukan, dan merespons tawaran bantuan." },
  ],
  conversations: [
    {
      title: "Membaca informasi properti",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "yui", japanese: <>この部屋、どう思いますか。</>, romaji: "Kono heya, dou omoimasu ka?", translation: "Bagaimana menurutmu tentang kamar ini?", audioFileName: "irodori-preintermediate-03-u001.mp3" },
        { speakerId: "sota", japanese: <>駅から歩いて十分で、家賃は六万五千円ですね。</>, romaji: "Eki kara aruite juppun de, yachin wa roku-man go-sen en desu ne.", translation: "Dari stasiun bisa ditempuh dengan berjalan kaki sepuluh menit dan sewanya 65.000 yen, ya.", audioFileName: "irodori-preintermediate-03-u002.mp3" },
        { speakerId: "yui", japanese: <>築五年だし、二階なら、ちょうどいいかもしれません。</>, romaji: "Chiku go-nen da shi, ni-kai nara, choudo ii kamo shiremasen.", translation: "Bangunannya baru lima tahun dan berada di lantai dua, mungkin cocok.", audioFileName: "irodori-preintermediate-03-u003.mp3" },
        { speakerId: "sota", japanese: <>そうですね。近くにスーパーもあります。</>, romaji: "Sou desu ne. Chikaku ni suupaa mo arimasu.", translation: "Betul. Di dekatnya juga ada supermarket.", audioFileName: "irodori-preintermediate-03-u004.mp3" },
      ],
    },
    {
      title: "Meminta rekomendasi area tempat tinggal",
      speakers: [akiko, sota],
      utterances: [
        { speakerId: "sota", japanese: <>会社の近くに引っ越したいんですが、どのあたりがおすすめですか。</>, romaji: "Kaisha no chikaku ni hikkoshitai n desu ga, dono atari ga osusume desu ka?", translation: "Saya ingin pindah ke dekat kantor. Area mana yang kamu rekomendasikan?", audioFileName: "irodori-preintermediate-03-u005.mp3" },
        { speakerId: "akiko", japanese: <>静かなところに住みたいなら、北のエリアはどうですか。</>, romaji: "Shizuka na tokoro ni sumitai nara, kita no eria wa dou desu ka?", translation: "Kalau ingin tinggal di tempat yang tenang, bagaimana dengan area utara?", audioFileName: "irodori-preintermediate-03-u006.mp3" },
        { speakerId: "sota", japanese: <>駅から遠くないですか。</>, romaji: "Eki kara tookunai desu ka?", translation: "Apakah tidak terlalu jauh dari stasiun?", audioFileName: "irodori-preintermediate-03-u007.mp3" },
        { speakerId: "akiko", japanese: <>バスなら十分ぐらいですし、公園も多くて住みやすいですよ。</>, romaji: "Basu nara juppun gurai desu shi, kouen mo ookute sumiyasui desu yo.", translation: "Kalau naik bus sekitar sepuluh menit. Tamannya juga banyak, jadi nyaman untuk ditinggali.", audioFileName: "irodori-preintermediate-03-u008.mp3" },
      ],
    },
    {
      title: "Membandingkan suasana lingkungan",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "yui", japanese: <>この町は、どんな雰囲気ですか。</>, romaji: "Kono machi wa, donna fun'iki desu ka?", translation: "Seperti apa suasana kota ini?", audioFileName: "irodori-preintermediate-03-u009.mp3" },
        { speakerId: "akiko", japanese: <>駅の周りはにぎやかですが、少し歩くと下町っぽい雰囲気になります。</>, romaji: "Eki no mawari wa nigiyaka desu ga, sukoshi aruku to shitamachi-ppoi fun'iki ni narimasu.", translation: "Daerah sekitar stasiun ramai, tetapi kalau berjalan sedikit, suasananya terasa seperti kawasan kota lama.", audioFileName: "irodori-preintermediate-03-u010.mp3" },
        { speakerId: "yui", japanese: <>いいですね。昔からあるお店も多そうです。</>, romaji: "Ii desu ne. Mukashi kara aru omise mo oosou desu.", translation: "Menarik, ya. Sepertinya banyak juga toko yang sudah ada sejak dulu.", audioFileName: "irodori-preintermediate-03-u011.mp3" },
        { speakerId: "akiko", japanese: <>ええ。商店街で買い物もできますよ。</>, romaji: "Ee. Shoutengai de kaimono mo dekimasu yo.", translation: "Betul. Kamu juga bisa berbelanja di area pertokoan.", audioFileName: "irodori-preintermediate-03-u012.mp3" },
      ],
    },
    {
      title: "Meminta bantuan untuk pindahan",
      speakers: [sota, kenji],
      utterances: [
        { speakerId: "kenji", japanese: <>引っ越しの準備はどうですか。</>, romaji: "Hikkoshi no junbi wa dou desu ka?", translation: "Bagaimana persiapan pindahanmu?", audioFileName: "irodori-preintermediate-03-u013.mp3" },
        { speakerId: "sota", japanese: <>荷物をまとめたり、掃除をしたりして、けっこう大変です。</>, romaji: "Nimotsu o matometari, souji o shitari shite, kekkou taihen desu.", translation: "Saya mengemas barang, bersih-bersih, dan sebagainya. Lumayan melelahkan.", audioFileName: "irodori-preintermediate-03-u014.mp3" },
        { speakerId: "sota", japanese: <>もしよければ、当日、荷物を運ぶのを手伝ってもらえたら、とても助かるんですが。</>, romaji: "Moshi yokereba, toujitsu, nimotsu o hakobu no o tetsudatte moraetara, totemo tasukaru n desu ga.", translation: "Kalau tidak keberatan, saya akan sangat terbantu kalau kamu bisa membantu mengangkat barang pada hari itu.", audioFileName: "irodori-preintermediate-03-u015.mp3" },
        { speakerId: "kenji", japanese: <>もちろんです。何時ごろ行けばいいですか。</>, romaji: "Mochiron desu. Nanji goro ikeba ii desu ka?", translation: "Tentu saja. Sekitar pukul berapa saya sebaiknya datang?", audioFileName: "irodori-preintermediate-03-u016.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Informasi properti: Sakura Heights",
    lead: "Baca informasi hunian berikut seperti saat mencari kamar melalui situs properti. Perhatikan harga sewa, denah, luas, akses, usia bangunan, dan fasilitas.",
    paragraphs: [
      {
        japanese: <>サクラハイツ 203号室。家賃は月六万五千円で、間取りは1LDKです。広さは三十五平方メートルあります。</>,
        romaji: "Sakura Haitsu ni-zero-san goushitsu. Yachin wa tsuki roku-man go-sen en de, madori wa wan-eru-dii-kee desu. Hirosa wa sanjuugo heihou meetoru arimasu.",
        translation: "Sakura Heights, kamar 203. Harga sewanya 65.000 yen per bulan, dengan denah 1LDK. Luasnya 35 meter persegi.",
      },
      {
        japanese: <>駅から歩いて十分で、築五年の建物です。エアコンとバルコニーがあり、インターネットも使えます。</>,
        romaji: "Eki kara aruite juppun de, chiku go-nen no tatemono desu. Eakon to barukonii ga ari, intaanetto mo tsukaemasu.",
        translation: "Jaraknya sepuluh menit berjalan kaki dari stasiun dan bangunannya berusia lima tahun. Tersedia AC dan balkon, serta internet.",
      },
      {
        japanese: <>静かな住宅地にありますが、近くにスーパーやコンビニもあるので、毎日の買い物に便利です。</>,
        romaji: "Shizuka na juutakuchi ni arimasu ga, chikaku ni suupaa ya konbini mo aru node, mainichi no kaimono ni benri desu.",
        translation: "Hunian ini berada di kawasan perumahan yang tenang, tetapi ada supermarket dan minimarket di dekatnya sehingga praktis untuk belanja sehari-hari.",
      },
    ],
  },
  vocabRows: [
    ["引っ越し", "ひっこし · hikkoshi", "Pindahan; pindah rumah"],
    ["物件", "ぶっけん · bukken", "Properti yang disewakan atau dijual"],
    ["物件情報", "ぶっけんじょうほう · bukken jouhou", "Informasi properti"],
    ["家賃", "やちん · yachin", "Uang sewa rumah atau apartemen"],
    ["間取り", "まどり · madori", "Denah dan susunan ruang"],
    ["広さ", "ひろさ · hirosa", "Luas ruangan"],
    ["立地", "りっち · ricchi", "Lokasi; letak suatu tempat"],
    ["築～年", "ちく～ねん · chiku ~ nen", "Usia bangunan selama ... tahun"],
    ["住宅地", "じゅうたくち · juutakuchi", "Kawasan perumahan"],
    ["不動産屋", "ふどうさんや · fudousan-ya", "Agen properti"],
    ["不動産会社", "ふどうさんがいしゃ · fudousan gaisha", "Perusahaan properti"],
    ["アパート", "アパート · apaato", "Apartemen atau rumah susun sederhana"],
    ["マンション", "マンション · manshon", "Apartemen di Jepang"],
    ["一戸建て", "いっこだて · ikkodate", "Rumah tapak"],
    ["ワンルーム", "ワンルーム · wanruumu", "Studio; satu ruang utama"],
    ["階", "かい · kai", "Lantai bangunan"],
    ["設備", "せつび · setsubi", "Fasilitas atau perlengkapan"],
    ["冷蔵庫", "れいぞうこ · reizouko", "Kulkas"],
    ["電子レンジ", "でんしレンジ · denshi renji", "Microwave"],
    ["荷物", "にもつ · nimotsu", "Barang bawaan"],
    ["段ボール", "だんボール · danbooru", "Kardus"],
    ["運ぶ", "はこぶ · hakobu", "Mengangkut; membawa"],
    ["まとめる", "まとめる · matomeru", "Mengemas; merapikan menjadi satu"],
    ["掃除する", "そうじする · souji suru", "Membersihkan"],
    ["予約する", "よやくする · yoyaku suru", "Memesan; membuat reservasi"],
    ["駅から近い", "えきからちかい · eki kara chikai", "Dekat dari stasiun"],
    ["静か（な）", "しずか（な） · shizuka (na)", "Tenang"],
    ["にぎやか（な）", "にぎやか（な） · nigiyaka (na)", "Ramai"],
    ["住みやすい", "すみやすい · sumiyasui", "Nyaman untuk ditinggali"],
    ["便利（な）", "べんり（な） · benri (na)", "Praktis; mudah dijangkau"],
    ["不便（な）", "ふべん（な） · fuben (na)", "Kurang praktis; sulit dijangkau"],
    ["おすすめ", "おすすめ · osusume", "Rekomendasi"],
    ["あたり", "あたり · atari", "Sekitar; area"],
    ["郊外", "こうがい · kougai", "Daerah pinggiran kota"],
    ["下町", "したまち · shitamachi", "Kawasan kota lama yang bernuansa lokal"],
    ["雰囲気", "ふんいき · fun'iki", "Suasana; atmosfer"],
    ["商店街", "しょうてんがい · shoutengai", "Jalan atau kawasan pertokoan"],
    ["家電", "かでん · kaden", "Peralatan elektronik rumah tangga"],
    ["手伝う", "てつだう · tetsudau", "Membantu"],
    ["ありがたい", "ありがたい · arigatai", "Sangat berterima kasih; merasa terbantu"],
    ["助かる", "たすかる · tasukaru", "Terbantu; merasa tertolong"],
    ["もしよければ", "もしよければ · moshi yokereba", "Kalau tidak keberatan"],
    ["当日", "とうじつ · toujitsu", "Hari pelaksanaan; hari itu"],
    ["自分で", "じぶんで · jibun de", "Sendiri; tanpa bantuan orang lain"],
    ["迷う", "まよう · mayou", "Bimbang; bingung memilih"],
  ],
  kanjiWords: [
    ["引っ越し", "ひっこし · hikkoshi", "Pindahan"],
    ["家賃", "やちん · yachin", "Uang sewa"],
    ["荷物", "にもつ · nimotsu", "Barang bawaan"],
    ["冷蔵庫", "れいぞうこ · reizouko", "Kulkas"],
    ["電子レンジ", "でんしレンジ · denshi renji", "Microwave"],
    ["住宅地", "じゅうたくち · juutakuchi", "Kawasan perumahan"],
    ["設備", "せつび · setsubi", "Fasilitas"],
    ["郊外", "こうがい · kougai", "Pinggiran kota"],
    ["雰囲気", "ふんいき · fun'iki", "Suasana"],
    ["運ぶ", "はこぶ · hakobu", "Mengangkut"],
  ],
  grammarNotes: [
    {
      title: "01 · Menyampaikan syarat atau kondisi sebelum memberi saran",
      pattern: "S（普通形）なら、～／ナA-なら、～",
      example: <>静かなところに住みたいなら、北のエリアはどうですか。<br />家賃が安いところがいいなら、このアパートがおすすめです。</>, romaji: "Shizuka na tokoro ni sumitai nara, kita no eria wa dou desu ka? / Yachin ga yasui tokoro ga ii nara, kono apaato ga osusume desu.",
      note: "なら memperkenalkan kondisi atau kebutuhan yang menjadi dasar pertanyaan dan saran. Pola ini dapat mengikuti kata benda maupun kalimat bentuk biasa. Untuk kata sifat-na, gunakan bentuk な sebelum なら, misalnya 静かなら. Dalam pelajaran ini, なら membantu memberi rekomendasi area atau tempat tinggal berdasarkan prioritas orang lain.",
    },
    {
      title: "02 · Menggambarkan sesuatu yang terasa seperti ...",
      pattern: "N っぽい",
      example: <>この町は、下町っぽい雰囲気ですね。<br />このカフェは、古い日本の家っぽいですね。</>, romaji: "Kono machi wa, shitamachi ppoi fun'iki desu ne. / Kono kafe wa, furui Nihon no ie ppoi desu ne.",
      note: "っぽい menambahkan kesan 'mirip ...' atau 'terasa seperti ...' pada kata benda. Ungkapan ini sering digunakan dalam percakapan santai. Perhatikan perbedaan nuansanya dengan みたい: っぽい biasanya membentuk kata sifat yang menggambarkan ciri atau kesan, sedangkan みたい dapat menyatakan dugaan berdasarkan apa yang diamati.",
    },
    {
      title: "03 · Meminta bantuan dengan cara yang lebih halus",
      pattern: "V-てもらえたら、ありがたいです／助かります／うれしいです",
      example: <>引っ越しを手伝ってもらえたら、とてもありがたいです。<br />荷物を運ぶのを手伝ってもらえたら、助かります。</>, romaji: "Hikkoshi o tetsudatte moraetara, totemo arigatai desu. / Nimotsu o hakobu no o tetsudatte moraetara, tasukarimasu.",
      note: "Pola ini digunakan untuk menyampaikan bantuan yang diharapkan dengan sopan. てもらえたら berasal dari bentuk potensial てもらえる yang diikuti たら. Ungkapan ini sering dilanjutkan dengan ありがたいです, 助かります, atau うれしいです. Kalimat juga dapat diakhiri dengan んですが untuk membuat permintaan terdengar lebih lembut.",
    },
  ],
  writingPractice: {
    title: "Latihan menulis pesan meminta bantuan pindahan",
    instruction: "Bayangkan kamu akan pindah rumah. Tulis pesan kepada teman untuk meminta bantuan. Sebutkan hari pindahan, jenis bantuan yang diperlukan, dan alasan kamu akan sangat terbantu. Gunakan てもらえたら dengan ungkapan yang sesuai.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>来週の土曜日に引っ越すんですが、荷物を運ぶのを手伝ってもらえたら、とても助かります。段ボールが十個ぐらいあります。もしよければ、午前十時ごろ来てもらえませんか。</>,
    romaji: "Raishuu no doyoubi ni hikkosu n desu ga, nimotsu o hakobu no o tetsudatte moraetara, totemo tasukarimasu. Danbooru ga jukko gurai arimasu. Moshi yokereba, gozen juuji goro kite moraemasen ka?",
    exampleTranslation: "Saya akan pindah Sabtu depan. Saya akan sangat terbantu kalau kamu bisa membantu mengangkut barang. Ada sekitar sepuluh kardus. Kalau tidak keberatan, bisakah kamu datang sekitar pukul sepuluh pagi?",
    placeholder: "来週の土曜日に引っ越すんですが、...",
  },
  simulations: [
    {
      title: "01 · Menemukan informasi properti",
      heading: "Memahami iklan tempat tinggal",
      prompt: "Iklan menyebutkan bahwa sewanya 58.000 yen, luasnya 25 meter persegi, dan lokasinya berjarak delapan menit berjalan kaki dari stasiun. Informasi mana yang menunjukkan uang sewa?",
      japanese: <>家賃：58,000円</>,
      translation: "Uang sewa: 58.000 yen.",
      options: [
        { key: "a", label: "家賃", meaning: "家賃 berarti uang sewa tempat tinggal." },
        { key: "b", label: "広さ", meaning: "広さ berarti luas ruangan." },
        { key: "c", label: "立地", meaning: "立地 berarti lokasi atau letak." },
      ],
      answer: "a",
      explanation: "家賃 adalah biaya yang dibayar untuk menyewa rumah atau apartemen.",
    },
    {
      title: "02 · Memberi rekomendasi berdasarkan syarat",
      heading: "Menggunakan なら",
      prompt: "Temanmu mengatakan ingin tinggal di tempat yang tenang. Pilih respons yang memberikan saran berdasarkan kebutuhan tersebut.",
      japanese: <>静かなところに住みたいなら、郊外はどうですか。</>,
      translation: "Kalau ingin tinggal di tempat yang tenang, bagaimana dengan daerah pinggiran kota?",
      options: [
        { key: "a", label: "Menggunakan なら untuk menyebutkan kondisi sebelum memberi saran.", meaning: "なら menyampaikan kondisi atau kebutuhan yang menjadi dasar saran." },
        { key: "b", label: "Menggunakan でしょう untuk memberi perintah.", meaning: "でしょう bukan pola untuk memberi perintah." },
        { key: "c", label: "Menggunakan みたい untuk meminta bantuan pindahan.", meaning: "みたい menyatakan dugaan atau kesan, bukan permintaan bantuan." },
      ],
      answer: "a",
      explanation: "Pola なら cocok digunakan setelah menyebutkan kebutuhan atau kondisi lawan bicara.",
    },
    {
      title: "03 · Menggambarkan suasana area",
      heading: "Memahami っぽい",
      prompt: "Kamu ingin mengatakan bahwa suatu kawasan memiliki suasana seperti kawasan kota lama.",
      japanese: <>下町っぽい雰囲気ですね。</>,
      translation: "Suasananya terasa seperti kawasan kota lama, ya.",
      options: [
        { key: "a", label: "っぽい menggambarkan kesan mirip dengan sesuatu.", meaning: "Nっぽい memiliki arti terasa seperti atau mirip dengan N." },
        { key: "b", label: "っぽい menunjukkan harga suatu barang.", meaning: "Pola ini tidak menunjukkan harga." },
        { key: "c", label: "っぽい menyatakan bahwa sesuatu sudah selesai.", meaning: "Pola ini tidak menyatakan penyelesaian tindakan." },
      ],
      answer: "a",
      explanation: "っぽい menggambarkan ciri atau suasana yang terasa mirip dengan kata benda sebelumnya.",
    },
    {
      title: "04 · Meminta bantuan dengan sopan",
      heading: "Menggunakan てもらえたら",
      prompt: "Kamu ingin teman membantu mengangkat beberapa kardus saat pindahan. Pilih kalimat yang paling halus.",
      japanese: <>荷物を運ぶのを手伝ってもらえたら、とても助かります。</>,
      translation: "Saya akan sangat terbantu kalau kamu bisa membantu mengangkut barang.",
      options: [
        { key: "a", label: "Kalimat dengan てもらえたら dan 助かります.", meaning: "Pola ini menyampaikan bantuan yang diharapkan secara sopan." },
        { key: "b", label: "Kalimat yang memerintah teman tanpa penjelasan.", meaning: "Permintaan langsung tidak sesuai dengan konteks yang ingin dibuat halus." },
        { key: "c", label: "Kalimat yang hanya menyatakan lokasi rumah.", meaning: "Contoh bahasa Jepang tersebut menyatakan permintaan bantuan." },
      ],
      answer: "a",
      explanation: "てもらえたら ... 助かります adalah cara halus untuk menyampaikan bantuan yang diharapkan.",
    },
    {
      title: "05 · Menjelaskan barang yang perlu dibawa",
      heading: "Memberi informasi yang cukup",
      prompt: "Teman bersedia membantu pindahan dan bertanya barang apa saja yang perlu dibawa. Jawaban mana yang paling membantu?",
      japanese: <>段ボールが十個ぐらいと、小さい冷蔵庫があります。</>,
      translation: "Ada sekitar sepuluh kardus dan satu kulkas kecil.",
      options: [
        { key: "a", label: "Menyebutkan jumlah dan jenis barang yang perlu dipindahkan.", meaning: "Informasi ini membantu teman memperkirakan pekerjaan dan kendaraan yang diperlukan." },
        { key: "b", label: "Mengubah topik ke tempat wisata.", meaning: "Topik wisata tidak menjawab pertanyaan tentang barang pindahan." },
        { key: "c", label: "Hanya mengatakan bahwa pindahan akan melelahkan.", meaning: "Jawaban tersebut tidak menjelaskan barang yang perlu dibantu." },
      ],
      answer: "a",
      explanation: "Saat meminta bantuan, jelaskan jenis dan perkiraan jumlah barang agar permintaanmu mudah dipahami.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「家賃」?</>, options: [{ key: "a", label: "Uang sewa." }, { key: "b", label: "Usia bangunan." }, { key: "c", label: "Kulkas." }], answer: "a", explanation: <>家賃（やちん） berarti uang sewa rumah atau apartemen.</> },
    { prompt: <>Apa yang dimaksud dengan 「間取り」?</>, options: [{ key: "a", label: "Denah atau susunan ruang." }, { key: "b", label: "Harga listrik." }, { key: "c", label: "Jarak dari kantor." }], answer: "a", explanation: <>間取り（まどり） menunjukkan susunan dan denah ruangan tempat tinggal.</> },
    { prompt: <>Pola 「Sなら、～」 digunakan untuk ...</>, options: [{ key: "a", label: "Menyebutkan kondisi sebelum bertanya atau memberi saran." }, { key: "b", label: "Menceritakan pengalaman masa kecil." }, { key: "c", label: "Menyatakan larangan." }], answer: "a", explanation: <>なら menunjukkan kondisi atau kebutuhan yang menjadi dasar pertanyaan dan saran.</> },
    { prompt: <>Apa nuansa 「Nっぽい」?</>, options: [{ key: "a", label: "Terasa seperti atau mirip dengan N." }, { key: "b", label: "Pasti merupakan N." }, { key: "c", label: "Tidak berhubungan dengan N." }], answer: "a", explanation: <>っぽい digunakan untuk menggambarkan kesan mirip dengan sesuatu.</> },
    { prompt: <>Pola 「Vてもらえたら、助かります」 digunakan untuk ...</>, options: [{ key: "a", label: "Meminta bantuan secara halus." }, { key: "b", label: "Memberikan larangan." }, { key: "c", label: "Menyatakan hasil pertandingan." }], answer: "a", explanation: <>Pola ini menyampaikan bahwa pembicara akan terbantu jika seseorang melakukan sesuatu.</> },
    { prompt: <>Apa arti 「荷物」?</>, options: [{ key: "a", label: "Barang bawaan." }, { key: "b", label: "Kawasan perumahan." }, { key: "c", label: "Lokasi." }], answer: "a", explanation: <>荷物（にもつ） berarti barang yang dibawa atau barang bawaan.</> },
  ],
  quizQuestions: [
    { prompt: <>Apa arti 「立地」?</>, options: [{ key: "a", label: "Lokasi atau letak." }, { key: "b", label: "Ukuran kamar." }, { key: "c", label: "Harga sewa." }], answer: "a", explanation: <>立地（りっち） berarti lokasi atau posisi suatu properti.</> },
    { prompt: <>Apa arti 「築五年」?</>, options: [{ key: "a", label: "Bangunan berusia lima tahun." }, { key: "b", label: "Lantai lima." }, { key: "c", label: "Sewa selama lima tahun." }], answer: "a", explanation: <>築～年 menyatakan usia bangunan sejak selesai dibangun.</> },
    { prompt: <>Kalimat 「家賃が安いところがいいなら、ここはどうですか」 berfungsi untuk ...</>, options: [{ key: "a", label: "Memberi saran berdasarkan syarat yang disebutkan." }, { key: "b", label: "Membatalkan kesepakatan." }, { key: "c", label: "Menceritakan kejadian lampau." }], answer: "a", explanation: <>なら memperkenalkan kebutuhan atau syarat sebelum memberikan saran.</> },
    { prompt: <>Apa arti 「住宅地」?</>, options: [{ key: "a", label: "Kawasan perumahan." }, { key: "b", label: "Pusat perbelanjaan." }, { key: "c", label: "Tempat parkir." }], answer: "a", explanation: <>住宅地（じゅうたくち） adalah kawasan yang terutama digunakan untuk tempat tinggal.</> },
    { prompt: <>Apa arti 「郊外」?</>, options: [{ key: "a", label: "Daerah pinggiran kota." }, { key: "b", label: "Pusat kota." }, { key: "c", label: "Bagian dalam rumah." }], answer: "a", explanation: <>郊外（こうがい） adalah daerah di luar pusat kota atau pinggiran kota.</> },
    { prompt: <>Apa arti 「住みやすい」?</>, options: [{ key: "a", label: "Nyaman untuk ditinggali." }, { key: "b", label: "Sulit untuk dicari." }, { key: "c", label: "Mudah rusak." }], answer: "a", explanation: <>住みやすい berarti nyaman atau mudah untuk ditinggali.</> },
    { prompt: <>Bagaimana bentuk kata sifat-na sebelum なら?</>, options: [{ key: "a", label: "静かなら" }, { key: "b", label: "静かだなら" }, { key: "c", label: "静かのなら" }], answer: "a", explanation: <>Kata sifat-na langsung memakai な形 + なら, misalnya 静かなら.</> },
    { prompt: <>Apa arti 「段ボール」?</>, options: [{ key: "a", label: "Kardus." }, { key: "b", label: "Kulkas." }, { key: "c", label: "Microwave." }], answer: "a", explanation: <>段ボール（だんボール） berarti kardus atau kotak karton bergelombang.</> },
    { prompt: <>Apa fungsi 「もしよければ」?</>, options: [{ key: "a", label: "Melunakkan ajakan atau permintaan: kalau tidak keberatan." }, { key: "b", label: "Menyatakan kepastian." }, { key: "c", label: "Meminta maaf atas kejadian." }], answer: "a", explanation: <>もしよければ adalah ungkapan pembuka yang membuat ajakan atau permintaan terdengar lebih halus.</> },
    { prompt: <>Saat meminta bantuan pindahan, informasi apa yang sebaiknya dijelaskan?</>, options: [{ key: "a", label: "Hari pelaksanaan, bantuan yang dibutuhkan, dan perkiraan barang." }, { key: "b", label: "Hanya nama kawasan." }, { key: "c", label: "Informasi pribadi yang tidak berkaitan." }], answer: "a", explanation: <>Rincian seperti waktu, jenis bantuan, dan jumlah barang membuat permintaan lebih jelas.</> },
  ],
};

async function IrodoriPreIntermediateLessonThreeContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonThreePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonThreeContent />
    </Suspense>
  );
}
