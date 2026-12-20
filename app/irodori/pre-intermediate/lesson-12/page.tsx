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
const akiko = { ...speakers.akiko, name: "Akiko", role: "Petugas" };
const kenji = { ...speakers.kenji, name: "Kenji", role: "Teman" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-12",
  number: 12,
  title: "Saya membutuhkan ambulans.",
  japaneseTitle: "救急車をお願いします",
  description: "Menawarkan bantuan kepada orang yang kesulitan, menghubungi layanan darurat di Jepang dengan bahasa sederhana, dan menceritakan pengalaman sulit secara runtut.",
  emblem: "救",
  tags: ["Menawarkan bantuan", "Panggilan darurat di Jepang", "Menceritakan pengalaman sulit"],
  canDos: [
    { id: "offer-simple-help", source: "TARGET KOMUNIKASI 38 · A2", text: "Menawarkan bantuan dengan ungkapan singkat dan sederhana kepada orang yang tampak kebingungan atau mengalami kesulitan." },
    { id: "call-emergency-services", source: "TARGET KOMUNIKASI 39 · A2", text: "Melakukan panggilan ke layanan polisi atau ambulans di Jepang dengan bahasa sederhana serta menyampaikan kejadian dan lokasi." },
    { id: "tell-difficult-experience", source: "TARGET KOMUNIKASI 40 · B1", text: "Menceritakan pengalaman sulit yang pernah terjadi kepada teman dengan menjelaskan urutan kejadian, keadaan, bantuan yang diterima, dan kesan pribadi." },
  ],
  conversations: [
    {
      title: "Menawarkan bantuan kepada pengunjung yang tersesat",
      speakers: [yui, kenji],
      utterances: [
        { speakerId: "yui", japanese: <>すみません。何かお困りですか。</>, romaji: "Sumimasen. Nanika o-komari desu ka?", translation: "Permisi. Apakah ada yang bisa saya bantu?", audioFileName: "irodori-preintermediate-12-u001.mp3" },
        { speakerId: "kenji", japanese: <>はい。美術館に行きたいんですが、道がわからなくなってしまって……。</>, romaji: "Hai. Bijutsukan ni ikitai n desu ga, michi ga wakaranaku natte shimatte...", translation: "Iya. Saya ingin pergi ke museum seni, tetapi saya tersesat dan tidak tahu jalannya...", audioFileName: "irodori-preintermediate-12-u002.mp3" },
        { speakerId: "yui", japanese: <>よかったら、地図を見ながら案内しましょうか。</>, romaji: "Yokattara, chizu o minagara annai shimashou ka?", translation: "Kalau berkenan, bagaimana kalau saya mengantar sambil melihat peta?", audioFileName: "irodori-preintermediate-12-u003.mp3" },
        { speakerId: "kenji", japanese: <>ありがとうございます。駅の出口はどちらですか。</>, romaji: "Arigatou gozaimasu. Eki no deguchi wa dochira desu ka?", translation: "Terima kasih. Pintu keluar stasiun ada di sebelah mana?", audioFileName: "irodori-preintermediate-12-u004.mp3" },
        { speakerId: "yui", japanese: <>あちらです。私も同じ方向に行くので、途中まで一緒に行きます。</>, romaji: "Achira desu. Watashi mo onaji houkou ni iku node, tochuu made issho ni ikimasu.", translation: "Di sebelah sana. Saya juga menuju arah yang sama, jadi kita bisa berjalan bersama sampai sebagian jalan.", audioFileName: "irodori-preintermediate-12-u005.mp3" },
        { speakerId: "kenji", japanese: <>助かります。よろしくお願いします。</>, romaji: "Tasukarimasu. Yoroshiku onegaishimasu.", translation: "Wah, ini sangat membantu. Terima kasih.", audioFileName: "irodori-preintermediate-12-u006.mp3" },
      ],
    },
    {
      title: "Meminta ambulans melalui 119",
      speakers: [sota, akiko],
      utterances: [
        { speakerId: "akiko", japanese: <>はい、119番です。火事ですか、救急ですか。</>, romaji: "Hai, hyakujuu-kyuu ban desu. Kaji desu ka, kyuukyuu desu ka?", translation: "Halo, layanan 119. Apakah ini laporan kebakaran atau keadaan medis darurat?", audioFileName: "irodori-preintermediate-12-u007.mp3" },
        { speakerId: "sota", japanese: <>救急です。救急車をお願いします。</>, romaji: "Kyuukyuu desu. Kyuukyuusha o onegaishimasu.", translation: "Keadaan medis darurat. Saya membutuhkan ambulans.", audioFileName: "irodori-preintermediate-12-u008.mp3" },
        { speakerId: "akiko", japanese: <>場所はどこですか。</>, romaji: "Basho wa doko desu ka?", translation: "Di mana lokasinya?", audioFileName: "irodori-preintermediate-12-u009.mp3" },
        { speakerId: "sota", japanese: <>中央公園の北側の入口です。大きな時計の近くです。</>, romaji: "Chuuou kouen no kitagawa no iriguchi desu. Ookina tokei no chikaku desu.", translation: "Di pintu masuk sebelah utara Taman Chuo, dekat jam besar.", audioFileName: "irodori-preintermediate-12-u010.mp3" },
        { speakerId: "akiko", japanese: <>どうしましたか。</>, romaji: "Dou shimashita ka?", translation: "Apa yang terjadi?", audioFileName: "irodori-preintermediate-12-u011.mp3" },
        { speakerId: "sota", japanese: <>男性が倒れています。意識はあるようですが、足をけがしているようです。</>, romaji: "Dansei ga taorete imasu. Ishiki wa aru you desu ga, ashi o kega shite iru you desu.", translation: "Ada seorang pria yang terjatuh. Sepertinya masih sadar, tetapi tampaknya kakinya terluka.", audioFileName: "irodori-preintermediate-12-u012.mp3" },
        { speakerId: "akiko", japanese: <>わかりました。ほかに人はいますか。</>, romaji: "Wakarimashita. Hoka ni hito wa imasu ka?", translation: "Baik. Apakah ada orang lain di sana?", audioFileName: "irodori-preintermediate-12-u013.mp3" },
        { speakerId: "sota", japanese: <>はい、近くに公園のスタッフがいます。</>, romaji: "Hai, chikaku ni kouen no sutaffu ga imasu.", translation: "Ya, ada petugas taman di dekat sini.", audioFileName: "irodori-preintermediate-12-u014.mp3" },
        { speakerId: "akiko", japanese: <>ありがとうございます。救急車を向かわせます。電話を切らずに、こちらの質問に答えてください。</>, romaji: "Arigatou gozaimasu. Kyuukyuusha o mukawasemasu. Denwa o kirazu ni, kochira no shitsumon ni kotaete kudasai.", translation: "Terima kasih. Kami akan mengirim ambulans. Jangan tutup telepon dan jawab pertanyaan kami.", audioFileName: "irodori-preintermediate-12-u015.mp3" },
      ],
    },
    {
      title: "Melaporkan kecelakaan melalui 110",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "akiko", japanese: <>はい、110番警察です。事件ですか、事故ですか。</>, romaji: "Hai, hyakutouban keisatsu desu. Jiken desu ka, jiko desu ka?", translation: "Halo, layanan polisi 110. Apakah ini laporan tindak kriminal atau kecelakaan?", audioFileName: "irodori-preintermediate-12-u016.mp3" },
        { speakerId: "yui", japanese: <>事故です。交差点で自転車と車がぶつかりました。</>, romaji: "Jiko desu. Kousaten de jitensha to kuruma ga butsukarimashita.", translation: "Kecelakaan. Sepeda dan mobil bertabrakan di persimpangan.", audioFileName: "irodori-preintermediate-12-u017.mp3" },
        { speakerId: "akiko", japanese: <>場所はどこですか。</>, romaji: "Basho wa doko desu ka?", translation: "Di mana lokasinya?", audioFileName: "irodori-preintermediate-12-u018.mp3" },
        { speakerId: "yui", japanese: <>さくら町二丁目の交差点です。近くにガソリンスタンドがあります。</>, romaji: "Sakuramachi nichoume no kousaten desu. Chikaku ni gasorin sutando ga arimasu.", translation: "Di persimpangan Sakura-machi 2-chome. Ada SPBU di dekatnya.", audioFileName: "irodori-preintermediate-12-u019.mp3" },
        { speakerId: "akiko", japanese: <>けがをした人はいますか。救急車も必要ですか。</>, romaji: "Kega o shita hito wa imasu ka? Kyuukyuusha mo hitsuyou desu ka?", translation: "Apakah ada orang yang terluka? Apakah ambulans juga diperlukan?", audioFileName: "irodori-preintermediate-12-u020.mp3" },
        { speakerId: "yui", japanese: <>一人、けがをした人がいるようです。救急車もお願いします。</>, romaji: "Hitori, kega o shita hito ga iru you desu. Kyuukyuusha mo onegaishimasu.", translation: "Sepertinya ada satu orang yang terluka. Kami juga membutuhkan ambulans.", audioFileName: "irodori-preintermediate-12-u021.mp3" },
        { speakerId: "akiko", japanese: <>わかりました。安全なところで待っていてください。車の色など、わかることがあれば教えてください。</>, romaji: "Wakarimashita. Anzen na tokoro de matte ite kudasai. Kuruma no iro nado, wakaru koto ga areba oshiete kudasai.", translation: "Baik. Tunggulah di tempat yang aman. Beri tahu kami hal yang Anda ketahui, misalnya warna mobil.", audioFileName: "irodori-preintermediate-12-u022.mp3" },
        { speakerId: "yui", japanese: <>はい。わからないことは、わからないと伝えます。</>, romaji: "Hai. Wakaranai koto wa, wakaranai to tsutaemasu.", translation: "Baik. Kalau ada hal yang tidak saya ketahui, saya akan mengatakannya.", audioFileName: "irodori-preintermediate-12-u023.mp3" },
      ],
    },
    {
      title: "Menceritakan pengalaman terjatuh di tangga",
      speakers: [sota, kenji],
      utterances: [
        { speakerId: "kenji", japanese: <>この前、足をけがしたって聞いたけど、大丈夫だった？</>, romaji: "Kono mae, ashi o kega shita tte kiita kedo, daijoubu datta?", translation: "Aku dengar kamu sempat melukai kaki. Kamu baik-baik saja?", audioFileName: "irodori-preintermediate-12-u024.mp3" },
        { speakerId: "sota", japanese: <>うん。駅の階段を下りているとき、足を踏み外して転んでしまったんだ。</>, romaji: "Un. Eki no kaidan o orite iru toki, ashi o fumihazushite koronde shimattan da.", translation: "Iya. Saat sedang menuruni tangga stasiun, kakiku salah melangkah dan aku terjatuh.", audioFileName: "irodori-preintermediate-12-u025.mp3" },
        { speakerId: "kenji", japanese: <>それは大変だったね。歩けたの？</>, romaji: "Sore wa taihen datta ne. Aruketa no?", translation: "Wah, pasti berat. Kamu masih bisa berjalan?", audioFileName: "irodori-preintermediate-12-u026.mp3" },
        { speakerId: "sota", japanese: <>痛くて、しばらく動けなかったよ。近くにいた人が駅員さんを呼んでくれたんだ。</>, romaji: "Itakute, shibaraku ugokenakatta yo. Chikaku ni ita hito ga ekiin-san o yonde kureta n da.", translation: "Karena sakit, aku tidak bisa bergerak untuk sementara. Orang di dekatku memanggil petugas stasiun.", audioFileName: "irodori-preintermediate-12-u027.mp3" },
        { speakerId: "kenji", japanese: <>病院で診てもらった？</>, romaji: "Byouin de mite moratta?", translation: "Kamu sudah diperiksa di rumah sakit?", audioFileName: "irodori-preintermediate-12-u028.mp3" },
        { speakerId: "sota", japanese: <>うん。大きな問題はなかったけど、しばらく休むことになったよ。これからは階段で気をつけるつもり。</>, romaji: "Un. Ookina mondai wa nakatta kedo, shibaraku yasumu koto ni natta yo. Kore kara wa kaidan de ki o tsukeru tsumori.", translation: "Iya. Untungnya tidak ada masalah besar, tetapi aku harus beristirahat untuk sementara. Mulai sekarang aku akan lebih berhati-hati di tangga.", audioFileName: "irodori-preintermediate-12-u029.mp3" },
      ],
    },
    {
      title: "Bercerita tentang peringatan hujan lebat",
      speakers: [yui, kenji],
      utterances: [
        { speakerId: "yui", japanese: <>先週、大雨が降ったとき、大丈夫だった？</>, romaji: "Senshuu, ooame ga futta toki, daijoubu datta?", translation: "Minggu lalu saat hujan lebat, kamu baik-baik saja?", audioFileName: "irodori-preintermediate-12-u030.mp3" },
        { speakerId: "kenji", japanese: <>うん。大雨警報が出て、大家さんが心配して部屋に来てくれたんだ。</>, romaji: "Un. Ooame keiho ga dete, ooya-san ga shinpai shite heya ni kite kureta n da.", translation: "Iya. Ada peringatan hujan lebat, lalu pemilik rumah khawatir dan datang ke kamarku.", audioFileName: "irodori-preintermediate-12-u031.mp3" },
        { speakerId: "yui", japanese: <>そのあと、どうしたの？</>, romaji: "Sono ato, dou shita no?", translation: "Setelah itu, apa yang kamu lakukan?", audioFileName: "irodori-preintermediate-12-u032.mp3" },
        { speakerId: "kenji", japanese: <>近くの避難場所を確認して、必要なものをまとめたよ。幸い、雨が弱くなって家で過ごせたんだ。</>, romaji: "Chikaku no hinan basho o kakunin shite, hitsuyou na mono o matometa yo. Saiwai, ame ga yowaku natte ie de sugoseta n da.", translation: "Aku memeriksa tempat evakuasi terdekat dan mengumpulkan barang yang diperlukan. Untungnya hujan mereda sehingga aku bisa tetap di rumah.", audioFileName: "irodori-preintermediate-12-u033.mp3" },
        { speakerId: "yui", japanese: <>それはよかったね。</>, romaji: "Sore wa yokatta ne.", translation: "Syukurlah kalau begitu.", audioFileName: "irodori-preintermediate-12-u034.mp3" },
        { speakerId: "kenji", japanese: <>今回のことで、防災の準備は大切だと思ったよ。防災リュックを用意することにしたんだ。</>, romaji: "Konkai no koto de, bousai no junbi wa taisetsu da to omotta yo. Bousai ryukku o youi suru koto ni shita n da.", translation: "Dari kejadian itu, aku sadar persiapan menghadapi bencana itu penting. Aku memutuskan untuk menyiapkan tas siaga bencana.", audioFileName: "irodori-preintermediate-12-u035.mp3" },
      ],
    },
    {
      title: "Menceritakan barang yang tertinggal di kereta",
      speakers: [sota, yui],
      utterances: [
        { speakerId: "yui", japanese: <>顔色がよくないね。何かあったの？</>, romaji: "Kao-iro ga yokunai ne. Nanika atta no?", translation: "Kamu kelihatan kurang sehat. Ada masalah?", audioFileName: "irodori-preintermediate-12-u036.mp3" },
        { speakerId: "sota", japanese: <>出張の帰りに、新幹線にかばんを置き忘れてしまったんだ。</>, romaji: "Shucchou no kaeri ni, shinkansen ni kaban o okiwasurete shimattan da.", translation: "Dalam perjalanan pulang dari dinas, aku tidak sengaja meninggalkan tas di Shinkansen.", audioFileName: "irodori-preintermediate-12-u037.mp3" },
        { speakerId: "yui", japanese: <>えっ、大事なものが入っていたの？</>, romaji: "E, daiji na mono ga haitte ita no?", translation: "Wah, apakah ada barang penting di dalamnya?", audioFileName: "irodori-preintermediate-12-u038.mp3" },
        { speakerId: "sota", japanese: <>書類とお土産が入っていたよ。すぐに駅員さんに相談したんだ。</>, romaji: "Shorui to omiyage ga haitte ita yo. Sugu ni ekiin-san ni soudan shita n da.", translation: "Ada dokumen dan oleh-oleh di dalamnya. Aku langsung berkonsultasi dengan petugas stasiun.", audioFileName: "irodori-preintermediate-12-u039.mp3" },
        { speakerId: "yui", japanese: <>見つかった？</>, romaji: "Mitsukatta?", translation: "Apakah tasnya ditemukan?", audioFileName: "irodori-preintermediate-12-u040.mp3" },
        { speakerId: "sota", japanese: <>うん。次の日に連絡があって、無事に戻ってきたよ。これからは荷物を降りる前に確認するよ。</>, romaji: "Un. Tsugi no hi ni renraku ga atte, buji ni modotte kita yo. Kore kara wa nimotsu o oriru mae ni kakunin suru yo.", translation: "Iya. Keesokan harinya aku dihubungi dan tasnya berhasil kembali dengan aman. Mulai sekarang aku akan memeriksa barang sebelum turun.", audioFileName: "irodori-preintermediate-12-u041.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Saat melihat orang kesulitan dan menghadapi keadaan darurat",
    lead: "Bacalah cara menawarkan bantuan, informasi dasar nomor darurat di Jepang, dan cara menjelaskan pengalaman yang sulit. Materi ini untuk belajar bahasa, bukan pengganti petunjuk petugas darurat.",
    paragraphs: [
      { japanese: <>町や駅で困っている人を見かけたら、まず「だいじょうぶですか」「何かお困りですか」と短く声をかけることができます。相手が助けを必要としているようなら、「よかったら、案内しましょうか」「通訳しましょうか」など、できることを提案します。相手の希望を聞き、無理に手伝おうとしないことも大切です。</>,
        romaji: "Machi ya eki de komatte iru hito o mikaketara, mazu \"Daijoubu desu ka?\" \"Nanika okomari desu ka?\" to mijikaku koe o kakeru koto ga dekimasu. Aite ga tasuke o hitsuyou to shite iru you nara, \"Yokattara, annai shimashou ka?\" \"Tsuuyaku shimashou ka?\" nado, dekiru koto o teian shimasu. Aite no kibou o kiki, muri ni tetsudao to shinai koto mo taisetsu desu.", translation: "Jika melihat orang yang tampak kesulitan di kota atau stasiun, kamu bisa menyapa dengan singkat, seperti “Apakah Anda baik-baik saja?” atau “Apakah ada yang bisa saya bantu?”. Jika tampaknya membutuhkan bantuan, tawarkan hal yang bisa kamu lakukan, misalnya mengantar atau membantu menerjemahkan. Dengarkan juga keinginan orang tersebut dan jangan memaksakan bantuan." },
      { japanese: <>日本では、警察に連絡するときは110番、火事や救急車が必要なときは119番に電話します。119番では、火事か救急か、場所、何が起きたか、けがをした人の様子などを聞かれることがあります。110番では、事件か事故か、場所、いつ起きたか、何があったかなどを聞かれることがあります。</>,
        romaji: "Nihon de wa, keisatsu ni renraku suru toki wa hyaku touban, kaji ya kyuukyuusha ga hitsuyou na toki wa hyaku juukyuu ban ni denwa shimasu. Hyaku juukyuu ban de wa, kaji ka kyuukyuu ka, basho, nani ga okita ka, kega o shita hito no yousu nado o kikareru koto ga arimasu. Hyaku touban de wa, jiken ka jiko ka, basho, itsu okita ka, nani ga atta ka nado o kikareru koto ga arimasu.", translation: "Di Jepang, hubungi 110 untuk polisi dan 119 untuk kebakaran atau kebutuhan ambulans. Saat menelepon 119, petugas dapat menanyakan apakah ini kebakaran atau keadaan medis darurat, lokasi, kejadian, dan kondisi orang yang terluka. Saat menelepon 110, petugas dapat menanyakan apakah ini tindak kriminal atau kecelakaan, lokasi, waktu kejadian, dan apa yang terjadi." },
      { japanese: <>場所を正確に説明できないときは、近くの建物や交差点、駅の出口など、目印になるものを伝えましょう。わからないことを想像で答える必要はありません。「わかりません」と伝えてください。落ち着いて質問に答え、電話を切る前に係員の案内をよく聞きましょう。実際の緊急時には、その場の公的な緊急窓口と係員の指示に従ってください。</>,
        romaji: "Basho o seikaku ni setsumei dekinai toki wa, chikaku no tatemono ya kousaten, eki no deguchi nado, mejirushi ni naru mono o tsutaemashou. Wakaranai koto o souzou de kotaeru hitsuyou wa arimasen. \"Wakarimasen\" to tsutaete kudasai. Ochitsuite shitsumon ni kotae, denwa o kiru mae ni kakariin no annai o yoku kikimashou. Jissai no kinkyuuji ni wa, sono ba no kouteki na kinkyuu madoguchi to kakariin no shiji ni shitagatte kudasai.", translation: "Jika tidak bisa menjelaskan lokasi secara tepat, sampaikan penanda tempat seperti gedung, persimpangan, atau pintu keluar stasiun di dekatmu. Kamu tidak perlu menebak informasi yang tidak diketahui. Katakan saja “Saya tidak tahu”. Jawab pertanyaan dengan tenang dan dengarkan arahan petugas sebelum mengakhiri panggilan. Dalam keadaan darurat sungguhan, hubungi layanan darurat resmi di tempatmu dan ikuti petunjuk petugas." },
      { japanese: <>大変なできごとを友人に話すときは、何が起きたか、そのときどうなったか、そのあとどうしたか、最後にどう思ったかという順番で説明すると、相手に伝わりやすくなります。言いたいことばを思い出せないときは、「なんとか」に置き換えて話を続けてもかまいません。たとえば、「大雨なんとかが出た」と言えば、相手が「大雨警報ですか」と手伝ってくれることがあります。</>,
        romaji: "Taihen na dekigoto o yuujin ni hanasu toki wa, nani ga okita ka, sono toki dou natta ka, sono ato dou shita ka, saigo ni dou omotta ka to iu junban de setsumei suru to, aite ni tsutawariyasuku narimasu. Iitai kotoba o omoidasenai toki wa, \"nantoka\" ni okikaete hanashi o tsuzukete mo kamaimasen. Tatoeba, \"Ooame nantoka ga deta\" to ieba, aite ga \"Ooame keihou desu ka?\" to tetsudatte kureru koto ga arimasu.", translation: "Saat menceritakan pengalaman sulit kepada teman, urutkan penjelasan: apa yang terjadi, bagaimana keadaan saat itu, apa yang dilakukan setelahnya, lalu apa kesanmu. Dengan begitu, teman lebih mudah memahami ceritamu. Jika lupa sebuah kata, kamu bisa menggantinya sementara dengan “なんとか” agar percakapan tetap berlanjut. Misalnya, saat mengatakan “ada peringatan hujan lebat entah apa”, lawan bicara mungkin membantu dengan menyebut “peringatan hujan lebat”, yaitu 大雨警報." },
    ],
  },
  vocabRows: [
    ["困る", "こまる · komaru", "Mengalami kesulitan; kebingungan"],
    ["お困り", "おこまり · o-komari", "Kesulitan (bentuk sopan)"],
    ["迷う", "まよう · mayou", "Tersesat; kebingungan memilih"],
    ["道に迷う", "みちにまよう · michi ni mayou", "Tersesat di jalan"],
    ["案内する", "あんないする · annai suru", "Mengantar; memandu"],
    ["通訳する", "つうやくする · tsuuyaku suru", "Menerjemahkan secara lisan"],
    ["地図", "ちず · chizu", "Peta"],
    ["出口", "でぐち · deguchi", "Pintu keluar"],
    ["方向", "ほうこう · houkou", "Arah"],
    ["交差点", "こうさてん · kousaten", "Persimpangan"],
    ["警察", "けいさつ · keisatsu", "Polisi"],
    ["消防署", "しょうぼうしょ · shoubousho", "Kantor pemadam kebakaran"],
    ["救急車", "きゅうきゅうしゃ · kyuukyuusha", "Ambulans"],
    ["救急", "きゅうきゅう · kyuukyuu", "Keadaan medis darurat"],
    ["事件", "じけん · jiken", "Peristiwa kriminal; insiden"],
    ["事故", "じこ · jiko", "Kecelakaan"],
    ["火事", "かじ · kaji", "Kebakaran"],
    ["倒れる", "たおれる · taoreru", "Terjatuh; roboh"],
    ["意識", "いしき · ishiki", "Kesadaran"],
    ["呼吸", "こきゅう · kokyuu", "Pernapasan"],
    ["けが", "けが · kega", "Cedera"],
    ["痛がる", "いたがる · itagaru", "Menunjukkan rasa sakit"],
    ["転ぶ", "ころぶ · korobu", "Terjatuh; tersandung"],
    ["打つ", "うつ · utsu", "Terbentur; memukul"],
    ["向かう", "むかう · mukau", "Menuju ke suatu tempat"],
    ["到着する", "とうちゃくする · touchaku suru", "Tiba; sampai"],
    ["住所", "じゅうしょ · juusho", "Alamat"],
    ["目印", "めじるし · mejirushi", "Penanda tempat"],
    ["通報する", "つうほうする · tsuuhou suru", "Melapor ke layanan darurat"],
    ["運転手", "うんてんしゅ · untenshu", "Pengemudi"],
    ["車種", "しゃしゅ · shashu", "Jenis kendaraan"],
    ["ナンバー", "ナンバー · nanbaa", "Nomor kendaraan; pelat nomor"],
    ["ひき逃げ", "ひきにげ · hikinige", "Tabrak lari"],
    ["警報", "けいほう · keihou", "Peringatan bahaya"],
    ["大雨", "おおあめ · ooame", "Hujan lebat"],
    ["避難する", "ひなんする · hinan suru", "Mengungsi; melakukan evakuasi"],
    ["被害", "ひがい · higai", "Kerusakan; dampak buruk"],
    ["置き引き", "おきびき · okibiki", "Pencurian barang yang ditinggalkan"],
    ["届け出る", "とどけでる · todokederu", "Melapor secara resmi"],
    ["備える", "そなえる · sonaeru", "Bersiap; mengantisipasi"],
  ],
  kanjiWords: [
    ["警察", "けいさつ · keisatsu", "Polisi"],
    ["消防署", "しょうぼうしょ · shoubousho", "Kantor pemadam kebakaran"],
    ["救急車", "きゅうきゅうしゃ · kyuukyuusha", "Ambulans"],
    ["交差点", "こうさてん · kousaten", "Persimpangan"],
    ["事故", "じこ · jiko", "Kecelakaan"],
    ["意識", "いしき · ishiki", "Kesadaran"],
    ["住所", "じゅうしょ · juusho", "Alamat"],
    ["警報", "けいほう · keihou", "Peringatan bahaya"],
    ["避難", "ひなん · hinan", "Evakuasi; pengungsian"],
    ["被害", "ひがい · higai", "Kerusakan; dampak buruk"],
  ],
  grammarNotes: [
    {
      title: "01 · Menanyakan keadaan dengan sopan",
      pattern: "お + pangkal kata kerja bentuk ます + ですか",
      example: <>何かお探しですか。<br />何かお困りですか。<br />お急ぎですか。</>, romaji: "Nanika osagashi desu ka? / Nanika okomari desu ka? / Oisogi desu ka?",
      note: "Bentuk お〜ですか dalam ungkapan seperti お探しですか, お困りですか, dan お急ぎですか merupakan bentuk hormat (尊敬語) untuk menanyakan tindakan atau keadaan lawan bicara. Bentuk ini bukan sekadar membuat pertanyaan terdengar sopan dan digunakan pada ungkapan yang memang alami dalam bahasa Jepang. Untuk menawarkan tindakan diri sendiri, gunakan bentuk seperti お手伝いしましょうか (bolehkah saya membantu?).",
    },
    {
      title: "02 · Menyimpulkan keadaan dari apa yang terlihat",
      pattern: "V-ている／V-た + ようです",
      example: <>足をけがしているようです。<br />あの人は道に迷ったようです。</>, romaji: "Ashi o kega shite iru you desu. / Ano hito wa michi ni mayotta you desu.",
      note: "Pola ようです dapat digunakan untuk menyampaikan dugaan berdasarkan keadaan atau informasi yang diamati. Ini bukan kepastian, jadi terjemahannya dapat berupa sepertinya atau tampaknya. Saat melaporkan keadaan darurat, sampaikan apa yang benar-benar terlihat dan jangan menebak hal yang tidak diketahui.",
    },
    {
      title: "03 · Menyatakan perasaan atau kondisi orang lain",
      pattern: "Kata sifat い (hilangkan い) + がる",
      example: <>その人は足を痛がっています。<br />子どもが怖がっています。</>, romaji: "Sono hito wa ashi o itagatte imasu. / Kodomo ga kowagatte imasu.",
      note: "Bentuk ～がる digunakan untuk menggambarkan perasaan atau kondisi yang terlihat dari orang lain, misalnya seseorang menunjukkan rasa sakit atau takut. Bandingkan 痛いです (saya merasa sakit) dengan 痛がっています (orang itu tampak menunjukkan rasa sakit). Bentuk ini umumnya tidak dipakai untuk menjelaskan perasaan diri sendiri.",
    },
    {
      title: "04 · Menyatakan kejadian yang tidak diharapkan",
      pattern: "V-て + しまう",
      example: <>階段で転んでしまいました。<br />電車にかばんを置き忘れてしまいました。</>, romaji: "Kaidan de koronde shimaimashita. / Densha ni kaban o okiwasurete shimaimashita.",
      note: "Pola ～てしまう dapat menekankan bahwa sesuatu terjadi tanpa sengaja atau menimbulkan penyesalan. Dalam percakapan santai, しまう sering berubah menjadi ちゃう atau じゃう, misalnya 転んじゃった. Gunakan bentuk yang sesuai dengan situasi dan lawan bicara.",
    },
    {
      title: "05 · Menyatakan keputusan sendiri",
      pattern: "V bentuk kamus + ことにする",
      example: <>防災リュックを用意することにしました。<br />これからは早めに駅へ行くことにします。</>, romaji: "Bousai ryuukku o youi suru koto ni shimashita. / Korekara wa hayame ni eki e iku koto ni shimasu.",
      note: "Pola ～ことにする menyatakan keputusan yang dibuat oleh pembicara. Bentuk lampau ～ことにしました menunjukkan bahwa keputusan sudah dibuat. Bedakan dengan ～ことになる yang menyatakan keputusan atau keadaan yang ditentukan oleh pihak lain.",
    },
    {
      title: "06 · Strategi saat lupa sebuah kata",
      pattern: "Gunakan なんとか untuk mengganti bagian yang terlupa",
      example: <>大雨なんとかが出たんです。<br />ああ、大雨警報ですか。</>, romaji: "Ooame nanka ga detan desu. / Aa, ooame keihou desu ka?",
      note: "なんとか dapat dipakai sementara saat kamu tidak ingat kata yang tepat. Dengan begitu, kamu tetap bisa menyampaikan maksud dan memberi kesempatan kepada lawan bicara untuk membantu menemukan kata yang dimaksud. Setelah itu, ulangi ungkapan yang benar.",
    },
  ],
  writingPractice: {
    title: "Menulis cerita singkat tentang pengalaman sulit",
    instruction: "Ceritakan satu pengalaman yang membuatmu kesulitan, misalnya tersesat, kehilangan barang, terjatuh, atau menghadapi hujan lebat. Tulis sekitar 5–7 kalimat dalam bahasa Jepang. Urutkan apa yang terjadi, keadaan saat itu, bantuan yang diterima, tindakan setelahnya, dan kesanmu. Gunakan pengalaman rekaan bila tidak ingin menceritakan hal pribadi.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>先週、駅の階段で転んでしまいました。足が痛くて、しばらく動けませんでした。近くにいた人が駅員さんを呼んでくれました。病院で診てもらって、大きな問題はありませんでした。これからは階段で気をつけることにしました。</>,
    romaji: "Senshuu, eki no kaidan de koronde shimaimashita. Ashi ga itakute, shibaraku ugokemasen deshita. Chikaku ni ita hito ga ekiin-san o yonde kuremashita. Byouin de mite moratte, ookina mondai wa arimasen deshita. Korekara wa kaidan de ki o tsukeru koto ni shimashita.",
    exampleTranslation: "Minggu lalu, saya terjatuh di tangga stasiun. Kaki saya sakit sehingga saya tidak bisa bergerak untuk sementara. Orang di dekat saya memanggil petugas stasiun. Saya diperiksa di rumah sakit dan ternyata tidak ada masalah besar. Mulai sekarang, saya memutuskan untuk lebih berhati-hati di tangga.",
    placeholder: "せんしゅう、＿＿で＿＿てしまいました。そのとき、＿＿..."
  },
  simulations: [
    {
      title: "01 · Menawarkan bantuan",
      heading: "Membantu orang yang tersesat",
      prompt: "Kamu melihat seorang pengunjung berdiri kebingungan sambil melihat peta di stasiun. Ungkapan pembuka mana yang paling sesuai untuk menawarkan bantuan?",
      japanese: <>何かお困りですか。</>,
      translation: "Apakah ada yang bisa saya bantu?",
      options: [
        { key: "a", label: "何かお困りですか。", meaning: "Ungkapan ini sopan dan singkat untuk menyapa orang yang tampak kesulitan." },
        { key: "b", label: "早く行ってください。", meaning: "Ungkapan ini berarti meminta orang agar segera pergi, bukan menawarkan bantuan." },
        { key: "c", label: "私は道を知りません。", meaning: "Kalimat ini menyatakan bahwa kamu tidak tahu jalan." },
      ],
      answer: "a",
      explanation: "何かお困りですか adalah cara sopan untuk menanyakan apakah seseorang membutuhkan bantuan.",
    },
    {
      title: "02 · Memilih nomor darurat di Jepang",
      heading: "Meminta ambulans",
      prompt: "Dalam konteks Jepang, seseorang tiba-tiba jatuh dan membutuhkan pertolongan medis darurat. Layanan mana yang perlu dihubungi untuk meminta ambulans?",
      japanese: <>救急です。救急車をお願いします。</>,
      translation: "Keadaan medis darurat. Saya membutuhkan ambulans.",
      options: [
        { key: "a", label: "110番（警察）", meaning: "110 adalah nomor untuk menghubungi polisi di Jepang." },
        { key: "b", label: "119番（消防・救急）", meaning: "119 digunakan untuk kebakaran dan kebutuhan ambulans di Jepang." },
        { key: "c", label: "駅の案内所", meaning: "Pusat informasi stasiun bukan layanan panggilan ambulans." },
      ],
      answer: "b",
      explanation: "Di Jepang, 119 digunakan untuk menghubungi pemadam kebakaran dan meminta ambulans. Nomor ini khusus konteks Jepang; saat keadaan darurat sungguhan, hubungi layanan resmi di lokasi kamu.",
    },
    {
      title: "03 · Menjelaskan lokasi",
      heading: "Memberi petunjuk yang mudah ditemukan",
      prompt: "Kamu tidak tahu alamat lengkap, tetapi tahu nama persimpangan dan ada SPBU di dekatnya. Informasi mana yang paling membantu petugas?",
      japanese: <>交差点の近くにガソリンスタンドがあります。</>,
      translation: "Ada SPBU di dekat persimpangan.",
      options: [
        { key: "a", label: "「どこかです」とだけ伝える。", meaning: "Informasi ini terlalu umum untuk membantu menemukan lokasi." },
        { key: "b", label: "Nama persimpangan dan penanda tempat di dekatnya.", meaning: "Nama lokasi dan penanda seperti SPBU membantu petugas memahami lokasi." },
        { key: "c", label: "Menebak nama jalan yang tidak diketahui.", meaning: "Jangan menebak informasi lokasi yang tidak kamu ketahui." },
      ],
      answer: "b",
      explanation: "Sampaikan informasi yang benar-benar diketahui, seperti nama persimpangan atau bangunan di dekat lokasi.",
    },
    {
      title: "04 · Menceritakan kejadian",
      heading: "Memilih bentuk yang alami",
      prompt: "Kamu ingin menjelaskan kepada teman bahwa tas tertinggal di kereta tanpa sengaja. Bentuk mana yang paling tepat?",
      japanese: <>電車にかばんを置き忘れてしまいました。</>,
      translation: "Saya tidak sengaja meninggalkan tas di kereta.",
      options: [
        { key: "a", label: "電車にかばんを置き忘れてしまいました。", meaning: "V-てしまう dapat menekankan kejadian yang tidak diharapkan atau penyesalan." },
        { key: "b", label: "電車にかばんを置き忘れてください。", meaning: "〜てください adalah permintaan kepada orang lain, bukan cerita kejadian." },
        { key: "c", label: "電車にかばんを置き忘れたいです。", meaning: "〜たい menyatakan keinginan untuk melakukan sesuatu." },
      ],
      answer: "a",
      explanation: "置き忘れてしまいました menyampaikan bahwa tas tertinggal tanpa sengaja dan pembicara menyesalinya.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa makna ungkapan 「何かお困りですか」?</>, options: [{ key: "a", label: "Apakah ada yang bisa saya bantu?" }, { key: "b", label: "Apakah Anda sudah makan?" }, { key: "c", label: "Di mana Anda bekerja?" }], answer: "a", explanation: <>お困りですか adalah pertanyaan sopan untuk orang yang tampak mengalami kesulitan.</> },
    { prompt: <>Di Jepang, nomor berapa yang digunakan untuk menghubungi polisi?</>, options: [{ key: "a", label: "119" }, { key: "b", label: "110" }, { key: "c", label: "118" }], answer: "b", explanation: <>110番 adalah nomor panggilan polisi di Jepang.</> },
    { prompt: <>Informasi apa yang sebaiknya disampaikan saat meminta ambulans?</>, options: [{ key: "a", label: "Lokasi dan apa yang terjadi." }, { key: "b", label: "Tebakan tentang penyebab kejadian." }, { key: "c", label: "Informasi yang tidak diketahui." }], answer: "a", explanation: <>Sampaikan lokasi serta keadaan yang benar-benar diketahui. Bila tidak tahu, katakan tidak tahu.</> },
    { prompt: <>Apa arti 「足をけがしているようです」?</>, options: [{ key: "a", label: "Sepertinya kakinya terluka." }, { key: "b", label: "Kakinya pasti sudah sembuh." }, { key: "c", label: "Dia ingin melukai kakinya." }], answer: "a", explanation: <>V-ているようです menyampaikan dugaan berdasarkan keadaan yang terlihat.</> },
    { prompt: <>Pola 「痛がっています」 biasanya digunakan untuk ...</>, options: [{ key: "a", label: "Menggambarkan orang lain yang tampak kesakitan." }, { key: "b", label: "Menyatakan bahwa diri sendiri ingin sakit." }, { key: "c", label: "Meminta seseorang berhenti berbicara." }], answer: "a", explanation: <>Kata kerja ～がる menggambarkan perasaan atau kondisi yang tampak pada orang lain.</> },
    { prompt: <>Apa arti 「防災リュックを用意することにしました」?</>, options: [{ key: "a", label: "Saya memutuskan untuk menyiapkan tas siaga bencana." }, { key: "b", label: "Saya dilarang menyiapkan tas." }, { key: "c", label: "Orang lain sedang menyiapkan tas saya." }], answer: "a", explanation: <>V bentuk kamus + ことにしました menunjukkan keputusan yang sudah dibuat oleh pembicara.</> },
  ],
  quizQuestions: [
    { prompt: <>Ungkapan apa yang paling sesuai untuk memulai percakapan dengan orang yang terlihat kebingungan?</>, options: [{ key: "a", label: <>何かお困りですか。</> }, { key: "b", label: <>どこへ行きたいですか。</> }, { key: "c", label: <>もう帰ります。</> }], answer: "a", explanation: <>何かお困りですか adalah tawaran bantuan yang sopan dan tidak memaksa.</> },
    { prompt: <>Dalam konteks Jepang, nomor 119 digunakan untuk ...</>, options: [{ key: "a", label: "Menghubungi polisi." }, { key: "b", label: "Meminta ambulans atau melaporkan kebakaran." }, { key: "c", label: "Menghubungi pusat informasi stasiun." }], answer: "b", explanation: <>119番 digunakan untuk kebakaran dan layanan ambulans di Jepang.</> },
    { prompt: <>Dalam panggilan darurat, jika kamu tidak mengetahui alamat lengkap, apa yang sebaiknya dilakukan?</>, options: [{ key: "a", label: "Menebak alamat." }, { key: "b", label: "Menyebutkan penanda tempat yang benar-benar diketahui." }, { key: "c", label: "Langsung menutup telepon." }], answer: "b", explanation: <>Sebutkan nama persimpangan, bangunan, pintu keluar, atau penanda lain yang diketahui, lalu ikuti pertanyaan petugas.</> },
    { prompt: <>Apa fungsi 「～てしまう」 dalam kalimat 「転んでしまいました」?</>, options: [{ key: "a", label: "Menekankan kejadian yang tidak diharapkan atau penyesalan." }, { key: "b", label: "Meminta orang lain agar terjatuh." }, { key: "c", label: "Menyatakan kemampuan." }], answer: "a", explanation: <>Bentuk ～てしまう dapat menunjukkan hasil yang tidak diharapkan atau disesali.</> },
    { prompt: <>Pilih kalimat yang menyatakan keputusan pembicara untuk menyiapkan tas siaga bencana.</>, options: [{ key: "a", label: <>防災リュックを用意することにしました。</> }, { key: "b", label: <>防災リュックを用意しているようです。</> }, { key: "c", label: <>防災リュックを用意したがっています。</> }], answer: "a", explanation: <>V bentuk kamus + ことにしました menunjukkan keputusan yang telah dibuat.</> },
  ],
};

async function IrodoriPreIntermediateLessonTwelveContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonTwelvePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonTwelveContent />
    </Suspense>
  );
}
