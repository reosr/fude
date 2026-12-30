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
const akiko = { ...speakers.akiko, name: "Akiko", role: "Rekan" };
const kenji = { ...speakers.kenji, name: "Kenji", role: "Teman" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-13",
  number: 13,
  title: "Selamat atas pernikahanmu.",
  japaneseTitle: "ご結婚おめでとうございます",
  description: "Mengirim ucapan selamat dan bertukar kabar, menanggapi cerita tentang teman, memberi saran hadiah dengan alasan yang jelas, serta memahami inti sambutan di acara pernikahan.",
  emblem: "祝",
  tags: ["Ucapan dan kabar terbaru", "Memberi saran hadiah", "Memahami sambutan pernikahan"],
  canDos: [
    { id: "birthday-message", source: "TARGET KOMUNIKASI 41 · A2", text: "Mengirim pesan ucapan ulang tahun kepada teman melalui aplikasi pesan dan bertukar kabar tentang keadaan masing-masing." },
    { id: "respond-to-news", source: "TARGET KOMUNIKASI 42 · A2", text: "Mendengarkan kabar terbaru tentang teman atau kenalan, lalu memberikan komentar singkat yang sesuai." },
    { id: "advise-on-gift", source: "TARGET KOMUNIKASI 43 · B1", text: "Memberi saran yang cukup terperinci tentang hadiah untuk ulang tahun, pernikahan, atau hari istimewa lain, disertai alasan dan pertimbangan." },
    { id: "understand-wedding-speech", source: "TARGET KOMUNIKASI 44 · B1", text: "Mendengarkan sambutan di pesta pernikahan atau acara perayaan lain dan memahami garis besar isi serta harapan yang disampaikan." },
  ],
  conversations: [
    {
      title: "Mengirim ucapan ulang tahun dan bertukar kabar",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "yui", japanese: <>ソウタ、誕生日おめでとう！最近どう？</>, romaji: "Souta, tanjoubi omedetou! Saikin dou?", translation: "Sota, selamat ulang tahun! Bagaimana kabarmu akhir-akhir ini?", audioFileName: "irodori-preintermediate-13-u001.mp3" },
        { speakerId: "sota", japanese: <>ありがとう！元気だよ。新しい仕事にも、少しずつ慣れてきたよ。</>, romaji: "Arigatou! Genki da yo. Atarashii shigoto ni mo, sukoshi zutsu narete kita yo.", translation: "Terima kasih! Aku baik. Aku juga mulai terbiasa dengan pekerjaan baruku, sedikit demi sedikit.", audioFileName: "irodori-preintermediate-13-u002.mp3" },
        { speakerId: "yui", japanese: <>それはよかった！仕事は忙しい？</>, romaji: "Sore wa yokatta! Shigoto wa isogashii?", translation: "Syukurlah! Pekerjaanmu sibuk?", audioFileName: "irodori-preintermediate-13-u003.mp3" },
        { speakerId: "sota", japanese: <>忙しいけど、おもしろいよ。ユイは？元気にしてる？</>, romaji: "Isogashii kedo, omoshiroi yo. Yui wa? Genki ni shiteru?", translation: "Sibuk, tetapi menarik. Kamu sendiri bagaimana, Yui? Baik-baik saja?", audioFileName: "irodori-preintermediate-13-u004.mp3" },
        { speakerId: "yui", japanese: <>うん。今度、時間が合ったら、久しぶりにご飯を食べに行こうよ。</>, romaji: "Un. Kondo, jikan ga attara, hisashiburi ni gohan o tabe ni ikou yo.", translation: "Iya. Nanti kalau waktunya cocok, ayo makan bersama. Sudah lama kita tidak bertemu.", audioFileName: "irodori-preintermediate-13-u005.mp3" },
        { speakerId: "sota", japanese: <>いいね！来週なら、金曜日の夜が空いているよ。</>, romaji: "Ii ne! Raishuu nara, kinyoubi no yoru ga aite iru yo.", translation: "Boleh juga! Kalau minggu depan, Jumat malam aku senggang.", audioFileName: "irodori-preintermediate-13-u006.mp3" },
        { speakerId: "yui", japanese: <>じゃあ、ほかの友だちにも聞いてみるね。また連絡するよ。</>, romaji: "Jaa, hoka no tomodachi ni mo kiite miru ne. Mata renraku suru yo.", translation: "Kalau begitu, aku coba tanya teman-teman yang lain juga, ya. Nanti aku hubungi lagi.", audioFileName: "irodori-preintermediate-13-u007.mp3" },
      ],
    },
    {
      title: "Menanggapi kabar tentang kenalan",
      speakers: [kenji, akiko],
      utterances: [
        { speakerId: "kenji", japanese: <>アキコさん、ミナさんのこと、聞きましたか。</>, romaji: "Akiko-san, Mina-san no koto, kikimashita ka?", translation: "Akiko, sudah dengar kabar tentang Mina?", audioFileName: "irodori-preintermediate-13-u008.mp3" },
        { speakerId: "akiko", japanese: <>いいえ、何かあったんですか。</>, romaji: "Iie, nanika atta n desu ka?", translation: "Belum. Memangnya ada apa?", audioFileName: "irodori-preintermediate-13-u009.mp3" },
        { speakerId: "kenji", japanese: <>最近、保護猫を飼いはじめたらしいですよ。</>, romaji: "Saikin, hogo-neko o kaihajimeta rashii desu yo.", translation: "Katanya, akhir-akhir ini dia mulai memelihara kucing adopsi.", audioFileName: "irodori-preintermediate-13-u010.mp3" },
        { speakerId: "akiko", japanese: <>へえ、そうなんですか。前から猫が好きでしたよね。</>, romaji: "Hee, sou nan desu ka. Mae kara neko ga suki deshita yo ne.", translation: "Oh, begitu, ya. Dari dulu dia memang suka kucing, kan?", audioFileName: "irodori-preintermediate-13-u011.mp3" },
        { speakerId: "kenji", japanese: <>ええ。毎日、写真を撮っているそうです。とても楽しそうですよ。</>, romaji: "Ee. Mainichi, shashin o totte iru sou desu. Totemo tanoshisou desu yo.", translation: "Iya. Katanya, dia memotret kucing itu setiap hari. Sepertinya dia senang sekali.", audioFileName: "irodori-preintermediate-13-u012.mp3" },
        { speakerId: "akiko", japanese: <>それはよかったですね。世話は大変だと思いますが、かわいいでしょうね。</>, romaji: "Sore wa yokatta desu ne. Sewa wa taihen da to omoimasu ga, kawaii deshou ne.", translation: "Wah, ikut senang mendengarnya. Merawatnya pasti cukup merepotkan, tetapi kucingnya pasti menggemaskan, ya.", audioFileName: "irodori-preintermediate-13-u013.mp3" },
      ],
    },
    {
      title: "Membicarakan hadiah untuk hari istimewa",
      speakers: [sota, yui],
      utterances: [
        { speakerId: "sota", japanese: <>来月、友だちが結婚するので、何かお祝いを贈ろうと思うんですが、何がいいと思いますか。</>, romaji: "Raigetsu, tomodachi ga kekkon suru node, nanika o-iwai o okurou to omou n desu ga, nani ga ii to omoimasu ka?", translation: "Bulan depan temanku akan menikah. Aku berpikir untuk memberikan hadiah pernikahan, tetapi menurutmu apa yang bagus?", audioFileName: "irodori-preintermediate-13-u014.mp3" },
        { speakerId: "yui", japanese: <>そうですね。二人で使える食器とか、いいんじゃないですか。</>, romaji: "Sou desu ne. Futari de tsukaeru shokki toka, ii n ja nai desu ka?", translation: "Hmm. Peralatan makan yang bisa digunakan berdua mungkin bagus, ya.", audioFileName: "irodori-preintermediate-13-u015.mp3" },
        { speakerId: "sota", japanese: <>食器ですか。どんなものを選べばいいでしょう。</>, romaji: "Shokki desu ka. Donna mono o erabeba ii deshou.", translation: "Peralatan makan, ya. Sebaiknya aku memilih yang seperti apa?", audioFileName: "irodori-preintermediate-13-u016.mp3" },
        { speakerId: "yui", japanese: <>相手の好みがわからなければ、シンプルなデザインのものがいいと思います。</>, romaji: "Aite no konomi ga wakaranakereba, shinpuru na dezain no mono ga ii to omoimasu.", translation: "Kalau kamu tidak tahu selera mereka, menurutku barang dengan desain sederhana lebih baik.", audioFileName: "irodori-preintermediate-13-u017.mp3" },
        { speakerId: "sota", japanese: <>なるほど。予算はあまり高くないほうがいいですよね。</>, romaji: "Naruhodo. Yosan wa amari takakunai hou ga ii desu yo ne.", translation: "Begitu, ya. Sebaiknya harganya juga tidak terlalu mahal.", audioFileName: "irodori-preintermediate-13-u018.mp3" },
        { speakerId: "yui", japanese: <>はい。二人に相談できるなら、ほしいものを聞いてみるのもいいんじゃないですか。</>, romaji: "Hai. Futari ni soudan dekiru nara, hoshii mono o kiite miru no mo ii n ja nai desu ka?", translation: "Betul. Kalau bisa bertanya langsung kepada mereka, menanyakan barang yang mereka inginkan juga ide yang bagus.", audioFileName: "irodori-preintermediate-13-u019.mp3" },
        { speakerId: "sota", japanese: <>そうします。理由も考えて、メッセージを添えて贈ります。</>, romaji: "Sou shimasu. Riyuu mo kangaete, messeeji o soete okurimasu.", translation: "Akan kulakukan. Aku juga akan memikirkan alasannya dan menyertakan pesan saat memberikannya.", audioFileName: "irodori-preintermediate-13-u020.mp3" },
      ],
    },
    {
      title: "Memilih hadiah dengan mempertimbangkan penerima",
      speakers: [akiko, kenji],
      utterances: [
        { speakerId: "akiko", japanese: <>同僚の退職祝いに、何かプレゼントしようと思っているんですが、いいアイデアはありますか。</>, romaji: "Douryou no taishoku-iwai ni, nanika purezento shiyou to omotte iru n desu ga, ii aidea wa arimasu ka?", translation: "Aku sedang berpikir untuk memberi hadiah kepada rekan kerja yang akan pensiun. Ada ide yang bagus?", audioFileName: "irodori-preintermediate-13-u021.mp3" },
        { speakerId: "kenji", japanese: <>旅行が好きな人なら、旅行に使える小さなバッグとか、いいんじゃないですか。</>, romaji: "Ryokou ga suki na hito nara, ryokou ni tsukaeru chiisana baggu toka, ii n ja nai desu ka?", translation: "Kalau orangnya suka bepergian, tas kecil yang bisa dipakai saat bepergian mungkin bagus.", audioFileName: "irodori-preintermediate-13-u022.mp3" },
        { speakerId: "akiko", japanese: <>いいですね。でも、もう持っているかもしれません。</>, romaji: "Ii desu ne. Demo, mou motte iru kamoshiremasen.", translation: "Ide bagus. Tetapi, mungkin dia sudah punya.", audioFileName: "irodori-preintermediate-13-u023.mp3" },
        { speakerId: "kenji", japanese: <>それなら、みんなで食事に行くのもいいと思います。思い出にもなりますし。</>, romaji: "Sore nara, minna de shokuji ni iku no mo ii to omoimasu. Omoide ni mo narimasu shi.", translation: "Kalau begitu, pergi makan bersama juga bagus menurutku. Itu bisa menjadi kenangan juga.", audioFileName: "irodori-preintermediate-13-u024.mp3" },
        { speakerId: "akiko", japanese: <>確かに。本人の希望を聞いて、みんなで相談してみます。</>, romaji: "Tashika ni. Honnin no kibou o kiite, minna de soudan shite mimasu.", translation: "Benar juga. Aku akan menanyakan keinginannya dan mendiskusikannya bersama yang lain.", audioFileName: "irodori-preintermediate-13-u025.mp3" },
      ],
    },
    {
      title: "Mendengarkan sambutan di pesta pernikahan",
      speakers: [sota, akiko],
      utterances: [
        { speakerId: "akiko", japanese: <>次は、新郎新婦の友人を代表して、ソウタさんにお祝いの言葉をいただきます。</>, romaji: "Tsugi wa, shinrou-shinpu no yuujin o daihyou shite, Souta-san ni o-iwai no kotoba o itadakimasu.", translation: "Selanjutnya, kita akan mendengarkan ucapan selamat dari Sota, yang mewakili teman-teman kedua mempelai.", audioFileName: "irodori-preintermediate-13-u026.mp3" },
        { speakerId: "sota", japanese: <>皆様、本日はお忙しい中、お集まりいただき、ありがとうございます。</>, romaji: "Minasama, honjitsu wa o-isogashii naka, o-atsumari itadaki, arigatou gozaimasu.", translation: "Hadirin sekalian, terima kasih telah meluangkan waktu dan hadir hari ini.", audioFileName: "irodori-preintermediate-13-u027.mp3" },
        { speakerId: "sota", japanese: <>私は大学時代から、お二人と同じサークルで活動していました。</>, romaji: "Watashi wa daigaku jidai kara, o-futari to onaji saakuru de katsudou shite imashita.", translation: "Sejak masa kuliah, saya aktif di klub yang sama dengan kedua mempelai.", audioFileName: "irodori-preintermediate-13-u028.mp3" },
        { speakerId: "sota", japanese: <>ユイさんはいつも明るく、困っている人に声をかけてくれる人でした。ケンジさんは落ち着いていて、みんなの話をよく聞いてくれました。</>, romaji: "Yui-san wa itsumo akaruku, komatte iru hito ni koe o kakete kureru hito deshita. Kenji-san wa ochitsuite ite, minna no hanashi o yoku kiite kuremashita.", translation: "Yui selalu ceria dan suka menyapa orang yang kesulitan. Kenji tenang dan selalu mendengarkan cerita semua orang.", audioFileName: "irodori-preintermediate-13-u029.mp3" },
        { speakerId: "sota", japanese: <>文化祭の準備をしたとき、お二人が最後まで協力していたことを覚えています。</>, romaji: "Bunkasai no junbi o shita toki, o-futari ga saigo made kyouryoku shite ita koto o oboete imasu.", translation: "Saya ingat ketika kami mempersiapkan festival kampus, kalian berdua bekerja sama sampai akhir.", audioFileName: "irodori-preintermediate-13-u030.mp3" },
        { speakerId: "sota", japanese: <>これからも、お互いを大切にして、笑顔の多い毎日を作っていってください。お二人の幸せを心からお祈りします。</>, romaji: "Kore kara mo, otagai o taisetsu ni shite, egao no ooi mainichi o tsukutte itte kudasai. O-futari no shiawase o kokoro kara oinori shimasu.", translation: "Mulai sekarang, teruslah saling menghargai dan membangun hari-hari yang penuh senyuman. Saya mendoakan kebahagiaan kalian berdua dari hati.", audioFileName: "irodori-preintermediate-13-u031.mp3" },
        { speakerId: "sota", japanese: <>ご清聴ありがとうございました。</>, romaji: "Goseichou arigatou gozaimashita.", translation: "Terima kasih atas perhatian Anda semua.", audioFileName: "irodori-preintermediate-13-u032.mp3" },
        { speakerId: "akiko", japanese: <>心のこもったスピーチをありがとうございました。</>, romaji: "Kokoro no komotta supiichi o arigatou gozaimashita.", translation: "Terima kasih atas sambutan yang disampaikan dengan tulus.", audioFileName: "irodori-preintermediate-13-u033.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Ucapan selamat, hadiah, dan sambutan perayaan",
    lead: "Perhatikan perbedaan bahasa santai dan sopan, cara menyampaikan kabar yang belum tentu pasti, serta susunan umum sambutan singkat di sebuah perayaan.",
    paragraphs: [
      { japanese: <>友だちの誕生日には、「誕生日おめでとう」「元気にしてる？」などのメッセージを送ることができます。久しぶりに連絡するときは、相手の近況を聞いたり、自分の最近の様子を伝えたりすると、会話が続きやすくなります。会う約束をするときは、都合のいい日や時間を確認しましょう。</>,
        romaji: "Tomodachi no tanjoubi ni wa, \"Tanjoubi omedetou\" \"Genki ni shiteru?\" nado no messeeji o okuru koto ga dekimasu. Hisashiburi ni renraku suru toki wa, aite no kinkyou o kiitari, jibun no saikin no yousu o tsutaetari suru to, kaiwa ga tsuzukiyasuku narimasu. Au yakusoku o suru toki wa, tsugou no ii hi ya jikan o kakunin shimashou.", translation: "Saat teman berulang tahun, kamu bisa mengirim pesan seperti “Selamat ulang tahun” atau “Bagaimana kabarmu?”. Jika sudah lama tidak berkomunikasi, tanyakan kabarnya dan ceritakan juga keadaanmu akhir-akhir ini agar percakapan berlanjut. Saat membuat janji bertemu, pastikan hari dan waktu yang cocok bagi kedua pihak." },
      { japanese: <>友人や知り合いの近況を聞いたときは、まず短いことばで反応できます。「そうなんですか」「よかったですね」「大変ですね」「うらやましいです」など、内容に合ったコメントをすると自然です。まだ確かではない情報を伝えるときは、「結婚するらしいです」「新しい仕事を始めるらしいですよ」のように、断定しない言い方を使います。</>,
        romaji: "Yuujin ya shiriai no kinkyou o kiita toki wa, mazu mijikai kotoba de hannou dekimasu. \"Sou nan desu ka?\" \"Yokatta desu ne\" \"Taihen desu ne\" \"Urayamashii desu\" nado, naiyou ni atta komento o suru to shizen desu. Mada tashika de wa nai jouhou o tsutaeru toki wa, \"Kekkon suru rashii desu\" \"Atarashii shigoto o hajimeru rashii desu yo\" no you ni, dantei shinai iikata o tsukaimasu.", translation: "Saat mendengar kabar terbaru tentang teman atau kenalan, kamu bisa merespons dengan ungkapan singkat seperti “Oh, begitu”, “Wah, ikut senang”, “Pasti merepotkan, ya”, atau “Wah, jadi iri”. Untuk menyampaikan informasi yang belum pasti, gunakan ungkapan yang tidak menyatakannya sebagai fakta mutlak, misalnya “Katanya akan menikah” atau “Sepertinya akan memulai pekerjaan baru”." },
      { japanese: <>誕生日や結婚、退職などのお祝いを選ぶときは、贈る相手の好みや生活、必要なものを考えましょう。相手の趣味に合うもの、二人で使えるもの、いっしょに過ごす時間など、いろいろな選び方があります。値段だけで決めず、相手にとって使いやすいか、気持ちが伝わるかも考えるとよいでしょう。迷ったら、本人に希望を聞いたり、近い人に相談したりする方法もあります。</>,
        romaji: "Tanjoubi ya kekkon, taishoku nado no oiwai o erabu toki wa, okuru aite no konomi ya seikatsu, hitsuyou na mono o kangaemashou. Aite no shumi ni au mono, futari de tsukaeru mono, issho ni sugosu jikan nado, iroiro na erabikata ga arimasu. Nedan dake de kimezu, aite ni totte tsukaiyasui ka, kimochi ga tsutawaru ka mo kangaeru to yoi deshou. Mayottara, honnin ni kibou o kiitari, chikai hito ni soudan shitari suru houhou mo arimasu.", translation: "Saat memilih hadiah ulang tahun, pernikahan, atau pensiun, pertimbangkan selera, keseharian, dan kebutuhan penerimanya. Ada banyak pilihan, misalnya sesuatu yang sesuai dengan hobinya, barang yang bisa digunakan berdua, atau waktu untuk melakukan kegiatan bersama. Jangan hanya mempertimbangkan harga; pikirkan juga apakah hadiah itu berguna dan dapat menyampaikan perhatianmu. Jika bingung, kamu bisa menanyakan keinginan penerima atau berkonsultasi dengan orang terdekatnya." },
      { japanese: <>お祝いのスピーチは、最初にお祝いのことばを述べ、自分と相手との関係を紹介し、いっしょに過ごした思い出や相手の人柄について話すことがあります。そのあと、二人のこれからについての願いや応援のことばを伝え、最後に聞いてくれた人へお礼を言います。全部のスピーチが同じ順番とは限りませんが、話の流れに注目すると、知らないことばがあっても大切な内容をつかみやすくなります。</>,
        romaji: "Oiwai no supiichi wa, saisho ni oiwai no kotoba o nobe, jibun to aite to no kankei o shoukai shi, issho ni sugoshita omoide ya aite no hitogara ni tsuite hanasu koto ga arimasu. Sono ato, futari no korekara ni tsuite no negai ya ouen no kotoba o tsutae, saigo ni kiite kureta hito e orei o iimasu. Zenbu no supiichi ga onaji junban to wa kagirimasen ga, hanashi no nagare ni chuumoku suru to, shiranai kotoba ga atte mo taisetsu na naiyou o tsukamiyasuku narimasu.", translation: "Sambutan perayaan biasanya dimulai dengan ucapan selamat dan pengenalan hubungan pembicara dengan orang yang dirayakan. Pembicara kemudian dapat menceritakan kenangan bersama atau karakter orang tersebut. Setelah itu, ia menyampaikan harapan dan dukungan untuk masa depan, lalu berterima kasih kepada para pendengar. Tidak semua sambutan memiliki susunan yang sama, tetapi dengan memperhatikan alur pembicaraan, kamu tetap bisa menangkap isi penting meskipun ada kata yang belum dikenal." },
    ],
  },
  vocabRows: [
    ["誕生日", "たんじょうび · tanjoubi", "Ulang tahun"],
    ["お祝い", "おいわい · o-iwai", "Ucapan atau hadiah untuk merayakan sesuatu"],
    ["祝う", "いわう · iwau", "Merayakan; mengucapkan selamat"],
    ["おめでとう", "おめでとう · omedetou", "Selamat; ucapan selamat"],
    ["近況", "きんきょう · kinkyou", "Kabar atau keadaan terbaru"],
    ["久しぶり", "ひさしぶり · hisashiburi", "Sudah lama tidak bertemu"],
    ["返信", "へんしん · henshin", "Balasan pesan"],
    ["連絡する", "れんらくする · renraku suru", "Menghubungi"],
    ["誘う", "さそう · sasou", "Mengajak"],
    ["都合", "つごう · tsugou", "Waktu atau keadaan yang cocok"],
    ["約束", "やくそく · yakusoku", "Janji"],
    ["予定", "よてい · yotei", "Rencana; jadwal"],
    ["様子", "ようす · yousu", "Keadaan; kondisi"],
    ["飼う", "かう · kau", "Memelihara hewan"],
    ["保護猫", "ほごねこ · hogo-neko", "Kucing yang diselamatkan atau diadopsi"],
    ["世話", "せわ · sewa", "Perawatan; mengurus"],
    ["成長", "せいちょう · seichou", "Pertumbuhan; perkembangan"],
    ["驚く", "おどろく · odoroku", "Terkejut"],
    ["うらやましい", "うらやましい · urayamashii", "Iri; ingin juga mengalami atau memiliki hal yang sama"],
    ["もったいない", "もったいない · mottainai", "Sayang sekali; mubazir"],
    ["記念日", "きねんび · kinenbi", "Hari peringatan; hari istimewa"],
    ["贈り物", "おくりもの · okurimono", "Hadiah; pemberian"],
    ["恋人", "こいびと · koibito", "Pasangan"],
    ["結婚", "けっこん · kekkon", "Pernikahan"],
    ["新郎", "しんろう · shinrou", "Pengantin pria"],
    ["新婦", "しんぷ · shinpu", "Pengantin wanita"],
    ["招待", "しょうたい · shoutai", "Undangan; mengundang"],
    ["披露宴", "ひろうえん · hirouen", "Resepsi pernikahan"],
    ["贈る", "おくる · okuru", "Memberikan sebagai hadiah"],
    ["記念品", "きねんひん · kinenhin", "Cendera mata"],
    ["予算", "よさん · yosan", "Anggaran"],
    ["好み", "このみ · konomi", "Selera; kesukaan"],
    ["代表", "だいひょう · daihyou", "Perwakilan"],
    ["お祝いの言葉", "おいわいのことば · o-iwai no kotoba", "Ucapan selamat"],
    ["スピーチ", "スピーチ · supiichi", "Sambutan; pidato singkat"],
    ["性格", "せいかく · seikaku", "Kepribadian"],
    ["人柄", "ひとがら · hitogara", "Karakter seseorang"],
    ["運命", "うんめい · unmei", "Takdir"],
    ["糸", "いと · ito", "Benang"],
    ["太陽", "たいよう · taiyou", "Matahari"],
    ["反対", "はんたい · hantai", "Kebalikan; berlawanan"],
    ["若い", "わかい · wakai", "Muda"],
    ["就職する", "しゅうしょくする · shuushoku suru", "Mulai bekerja; mendapat pekerjaan"],
    ["退職する", "たいしょくする · taishoku suru", "Berhenti bekerja; pensiun dari pekerjaan"],
    ["覚えている", "おぼえている · oboete iru", "Mengingat; masih ingat"],
  ],
  kanjiWords: [
    ["運命", "うんめい · unmei", "Takdir"],
    ["糸", "いと · ito", "Benang"],
    ["恋人", "こいびと · koibito", "Pasangan"],
    ["太陽", "たいよう · taiyou", "Matahari"],
    ["反対", "はんたい · hantai", "Kebalikan; berlawanan"],
    ["若い", "わかい · wakai", "Muda"],
    ["就職する", "しゅうしょくする · shuushoku suru", "Mulai bekerja; mendapat pekerjaan"],
    ["退職する", "たいしょくする · taishoku suru", "Berhenti bekerja; pensiun dari pekerjaan"],
    ["覚えている", "おぼえている · oboete iru", "Mengingat; masih ingat"],
    ["結婚", "けっこん · kekkon", "Pernikahan"],
  ],
  grammarNotes: [
    {
      title: "01 · Menyampaikan kabar yang didengar atau disimpulkan",
      pattern: "Kalimat bentuk biasa + らしい",
      example: <>ミナさんは、保護猫を飼いはじめたらしいですよ。<br />来月、二人は結婚するらしいです。</>, romaji: "Mina-san wa, hogo neko o kai hajimeta rashii desu yo. / Raigetsu, futari wa kekkon suru rashii desu.",
      note: "Pola ～らしい digunakan untuk menyampaikan informasi yang didengar atau disimpulkan dari suatu petunjuk, tetapi belum dipastikan langsung. Nuansanya seperti “katanya” atau “sepertinya”. Kata kerja dan kata sifat bentuk biasa dapat langsung diikuti らしい. Untuk kata benda dan kata sifat な, gunakan bentuk tanpa な sebelum らしい.",
    },
    {
      title: "02 · Meminta pendapat tentang rencana",
      conj: ["volitional"],
      pattern: "Bentuk volisional kata kerja + と思うんですが",
      example: <>友だちの結婚祝いを選ぼうと思うんですが、何がいいですか。<br />週末、みんなで食事をしようと思うんですが、どうですか。</>, romaji: "Tomodachi no kekkon iwai o erabou to omou n desu ga, nani ga ii desu ka? / Shuumatsu, minna de shokuji o shiyou to omou n desu ga, dou desu ka?",
      note: "Ungkapan ini menjadi pembuka saat ingin berkonsultasi tentang rencana yang sedang dipikirkan. Bentuk volisional menunjukkan niat, sedangkan んですが membuat pembicara terdengar sedang membuka topik dan meminta pendapat. Contoh: 選びます → 選ぼう, します → しよう.",
    },
    {
      title: "03 · Memberi saran atau mengusulkan pilihan",
      pattern: "N + とか、いいんじゃないですか。／Kalimat bentuk biasa + のがいいんじゃないですか。",
      example: <>二人で使える食器とか、いいんじゃないですか。<br />いっしょに食事をするのがいいんじゃないですか。</>, romaji: "Futari de tsukaeru shokki toka, ii n janai desu ka? / Issho ni shokuji o suru no ga ii n janai desu ka?",
      note: "Pola ini digunakan untuk menyampaikan saran dengan nada yang tidak terlalu memaksa. とか memberi contoh salah satu pilihan, sedangkan のが digunakan ketika yang disarankan berupa kegiatan. Dalam percakapan santai, いいんじゃない？ lebih kasual daripada いいんじゃないですか？.",
    },
    {
      title: "04 · Mengungkapkan rasa terima kasih dengan bentuk sopan",
      pattern: "V-て + くださる ／ V-て + いただく",
      example: <>先生は、私たちを温かく迎えてくださいました。<br />先輩に、スピーチを見ていただきました。</>, romaji: "Sensei wa, watashitachi o atatakaku mukaete kudasaimashita. / Senpai ni, supiichi o mite itadakimashita.",
      note: "V-てくださる merupakan bentuk hormat dari 〜てくれる, yaitu seseorang melakukan sesuatu untuk kita. V-ていただく merupakan bentuk rendah hati dari 〜てもらう, yaitu kita menerima bantuan atau tindakan dari seseorang. Keduanya sering dipakai untuk menyampaikan rasa terima kasih, tetapi sudut pandangnya berbeda.",
    },
    {
      title: "05 · Menyampaikan tindakan diri sendiri dengan sangat sopan",
      pattern: "V-させて + いただく",
      example: <>本日は、友人を代表して、お祝いの言葉を述べさせていただきます。</>, romaji: "Honjitsu wa, yuujin o daihyou shite, oiwai no kotoba o nobesasete itadakimasu.",
      note: "Pola ～させていただく digunakan untuk menyampaikan tindakan diri sendiri dengan sangat sopan, terutama dalam situasi resmi. Dalam sambutan, ungkapan ini dapat dipakai sebelum menyampaikan pidato atau ucapan. Bentuknya adalah bentuk kausatif kata kerja + ていただく: 話します → 話させていただきます.",
    },
  ],
  writingPractice: {
    title: "Menulis ucapan selamat dan sambutan singkat",
    instruction: "Bayangkan seorang teman atau kenalan merayakan pernikahan. Tulis pesan ucapan selamat sekitar 3–4 kalimat, lalu buat sambutan singkat 4–6 kalimat. Sebutkan hubunganmu dengan orang yang dirayakan, satu kenangan positif, dan harapan untuk masa depan mereka. Gunakan nama rekaan bila diperlukan.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>ご結婚おめでとうございます。大学のサークルでいっしょに活動したことを、今でも覚えています。いつもお互いを大切にしているお二人なら、明るく楽しい家庭を作っていけると思います。お二人の幸せを心からお祈りします。</>,
    romaji: "Gokekkon omedetou gozaimasu. Daigaku no saakuru de issho ni katsudou shita koto o, ima demo oboete imasu. Itsumo otagai o taisetsu ni shite iru ofutari nara, akaruku tanoshii katei o tsukutte ikeru to omoimasu. Ofutari no shiawase o kokoro kara oinori shimasu.",
    exampleTranslation: "Selamat atas pernikahan kalian. Saya masih ingat saat kita aktif bersama di klub kampus. Saya yakin kalian yang selalu saling menghargai akan dapat membangun keluarga yang ceria dan menyenangkan. Saya mendoakan kebahagiaan kalian dari hati.",
    placeholder: "ごけっこんおめでとうございます。＿＿でいっしょにかつどうしたことをおぼえています。これからも＿＿...",
  },
  simulations: [
    {
      title: "01 · Mengirim ucapan ulang tahun",
      heading: "Memulai percakapan dengan teman lama",
      prompt: "Temanmu sedang berulang tahun. Kamu ingin mengucapkan selamat sekaligus menanyakan kabarnya dengan santai. Pesan mana yang paling sesuai?",
      japanese: <>誕生日おめでとう！最近どう？</>,
      translation: "Selamat ulang tahun! Bagaimana kabarmu akhir-akhir ini?",
      options: [
        { key: "a", label: "誕生日おめでとう！最近どう？", meaning: "Ucapan selamat diikuti pertanyaan kabar terasa alami untuk teman." },
        { key: "b", label: "早く返事してください。", meaning: "Kalimat ini meminta orang segera membalas, bukan mengucapkan selamat." },
        { key: "c", label: "今日は仕事を休みます。", meaning: "Kalimat ini menyampaikan bahwa pembicara tidak bekerja hari ini." },
      ],
      answer: "a",
      explanation: "Ucapan selamat dapat diikuti pertanyaan sederhana tentang kabar untuk membuka percakapan.",
    },
    {
      title: "02 · Menanggapi kabar teman",
      heading: "Memilih komentar yang sesuai",
      prompt: "Kamu mendengar bahwa seorang teman akhirnya diterima di universitas yang diinginkannya. Komentar mana yang paling sesuai?",
      japanese: <>それはよかったですね。おめでとうございます。</>,
      translation: "Wah, ikut senang mendengarnya. Selamat, ya.",
      options: [
        { key: "a", label: "それはよかったですね。おめでとうございます。", meaning: "Komentar ini menunjukkan ikut senang dan mengucapkan selamat." },
        { key: "b", label: "それはもったいないですね。", meaning: "もったいない menyatakan sesuatu terasa sayang atau mubazir, tidak cocok untuk kabar baik ini." },
        { key: "c", label: "大変ですね。", meaning: "Ungkapan ini lebih sesuai untuk kabar yang merepotkan atau sulit." },
      ],
      answer: "a",
      explanation: "Pilih komentar sesuai isi berita. Untuk kabar baik seperti diterima di universitas, sampaikan rasa senang dan ucapan selamat.",
    },
    {
      title: "03 · Memberi saran hadiah",
      heading: "Menjelaskan pilihan dan alasan",
      prompt: "Temanmu ingin memberi hadiah pernikahan, tetapi belum tahu selera pasangan yang menikah. Saran mana yang paling masuk akal?",
      japanese: <>二人で使えるシンプルな食器とか、いいんじゃないですか。</>,
      translation: "Peralatan makan sederhana yang bisa digunakan berdua mungkin bagus, ya.",
      options: [
        { key: "a", label: "二人で使えるシンプルな食器とか、いいんじゃないですか。", meaning: "Saran ini mempertimbangkan bahwa hadiah dapat digunakan oleh kedua penerima." },
        { key: "b", label: "相手の好みを考えなくてもいいです。", meaning: "Mengabaikan selera penerima bukan pertimbangan hadiah yang baik." },
        { key: "c", label: "高いものなら、必ず喜びます。", meaning: "Harga mahal tidak menjamin hadiah akan disukai." },
      ],
      answer: "a",
      explanation: "Saran yang baik menghubungkan pilihan hadiah dengan kebutuhan atau keadaan penerima, bukan hanya harganya.",
    },
    {
      title: "04 · Memahami sambutan pernikahan",
      heading: "Menangkap inti ucapan",
      prompt: "Dalam sambutan, pembicara mengenang kegiatan bersama kedua mempelai dan kemudian menyampaikan harapan untuk masa depan mereka. Apa tujuan utama bagian akhir sambutan?",
      japanese: <>お二人の幸せを心からお祈りします。</>,
      translation: "Saya mendoakan kebahagiaan kalian berdua dari hati.",
      options: [
        { key: "a", label: "Menyampaikan harapan baik dan dukungan untuk kedua mempelai.", meaning: "Bagian akhir sambutan perayaan sering berisi harapan dan ucapan selamat." },
        { key: "b", label: "Mengumumkan jadwal kerja pembicara.", meaning: "Informasi ini tidak berhubungan dengan isi sambutan pernikahan." },
        { key: "c", label: "Meminta para tamu membayar hadiah.", meaning: "Bagian akhir sambutan bukan permintaan pembayaran." },
      ],
      answer: "a",
      explanation: "Perhatikan tujuan ucapan: setelah memperkenalkan hubungan dan kenangan, pembicara biasanya menyampaikan harapan baik.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa fungsi 「らしい」 dalam 「来月、二人は結婚するらしいです」?</>, options: [{ key: "a", label: "Menyampaikan kabar yang didengar atau disimpulkan, tetapi belum dipastikan." }, { key: "b", label: "Menyatakan perintah." }, { key: "c", label: "Menyatakan kemampuan." }], answer: "a", explanation: <>らしい digunakan saat menyampaikan informasi berdasarkan kabar atau petunjuk yang belum dipastikan langsung.</> },
    { prompt: <>Kalimat 「何かプレゼントしようと思うんですが」 paling tepat digunakan untuk ...</>, options: [{ key: "a", label: "Membuka konsultasi tentang rencana memberi hadiah." }, { key: "b", label: "Mengatakan bahwa hadiah sudah hilang." }, { key: "c", label: "Memerintah orang membeli hadiah." }], answer: "a", explanation: <>Bentuk volisional + と思うんですが menjadi pembuka ketika ingin meminta pendapat tentang suatu rencana.</> },
    { prompt: <>Pilih pola yang tepat untuk menyarankan sebuah benda dengan nada tidak memaksa.</>, options: [{ key: "a", label: <>Nとか、いいんじゃないですか。</> }, { key: "b", label: <>Nをしなければなりません。</> }, { key: "c", label: <>Nをしてはいけません。</> }], answer: "a", explanation: <>Nとか、いいんじゃないですか digunakan untuk memberi contoh saran atau pilihan.</> },
    { prompt: <>Apa perbedaan dasar 「教えてくださいました」 dan 「教えていただきました」?</>, options: [{ key: "a", label: "Yang pertama menghormati orang yang membantu; yang kedua merendahkan diri sebagai penerima bantuan." }, { key: "b", label: "Keduanya berarti melarang seseorang mengajar." }, { key: "c", label: "Yang pertama untuk masa depan dan yang kedua untuk masa lampau." }], answer: "a", explanation: <>くださる menghormati pihak yang melakukan tindakan untuk kita, sedangkan いただく menempatkan pembicara sebagai penerima tindakan.</> },
    { prompt: <>Ungkapan 「お祝いのスピーチをさせていただきます」 cocok digunakan ketika ...</>, options: [{ key: "a", label: "Menyampaikan pidato dengan sangat sopan dalam acara resmi." }, { key: "b", label: "Mengajak teman bermain." }, { key: "c", label: "Meminta teman mengirim pesan." }], answer: "a", explanation: <>V-(さ)せていただく adalah bentuk sangat sopan untuk menyampaikan tindakan diri sendiri dalam situasi resmi.</> },
    { prompt: <>Apa arti 「ご清聴ありがとうございました」 pada akhir sambutan?</>, options: [{ key: "a", label: "Terima kasih atas perhatian dan kesediaan mendengarkan." }, { key: "b", label: "Selamat pagi dan sampai jumpa." }, { key: "c", label: "Silakan memilih hadiah." }], answer: "a", explanation: <>ご清聴ありがとうございました merupakan ungkapan penutup untuk berterima kasih kepada para pendengar.</> },
  ],
  quizQuestions: [
    { prompt: <>Ungkapan mana yang paling sesuai untuk mengucapkan selamat ulang tahun kepada teman?</>, options: [{ key: "a", label: <>誕生日おめでとう！</> }, { key: "b", label: <>お大事に。</> }, { key: "c", label: <>お先に失礼します。</> }], answer: "a", explanation: <>誕生日おめでとう adalah ucapan selamat ulang tahun. お大事に digunakan ketika seseorang sakit, sedangkan お先に失礼します digunakan saat pamit lebih dahulu.</> },
    { prompt: <>Bagaimana menyampaikan kabar yang belum dipastikan secara langsung?</>, options: [{ key: "a", label: <>来月、結婚するらしいです。</> }, { key: "b", label: <>来月、結婚してください。</> }, { key: "c", label: <>来月、結婚したいです。</> }], answer: "a", explanation: <>Bentuk biasa + らしい menyampaikan kabar atau dugaan dengan tidak menyatakannya sebagai kepastian.</> },
    { prompt: <>Pilih kalimat yang membuka konsultasi tentang rencana yang sedang dipikirkan.</>, options: [{ key: "a", label: <>何かプレゼントしようと思うんですが。</> }, { key: "b", label: <>何かプレゼントしてください。</> }, { key: "c", label: <>何かプレゼントしたくないです。</> }], answer: "a", explanation: <>Bentuk volisional + と思うんですが digunakan sebagai pembuka ketika meminta saran atau pendapat.</> },
    { prompt: <>Apa makna 「二人で使える食器とか、いいんじゃないですか」?</>, options: [{ key: "a", label: "Peralatan makan yang bisa digunakan berdua mungkin bagus, ya." }, { key: "b", label: "Peralatan makan itu tidak boleh digunakan." }, { key: "c", label: "Saya sudah membeli semua peralatan makan." }], answer: "a", explanation: <>Nとか、いいんじゃないですか adalah cara menyarankan salah satu pilihan dengan nada yang tidak memaksa.</> },
    { prompt: <>Pilih ungkapan yang tepat untuk menyebut bantuan yang diterima dari seseorang dengan bentuk rendah hati.</>, options: [{ key: "a", label: <>先輩に見ていただきました。</> }, { key: "b", label: <>先輩を見てくださいました。</> }, { key: "c", label: <>先輩に見させました。</> }], answer: "a", explanation: <>V-ていただく menunjukkan bahwa pembicara menerima tindakan atau bantuan dari seseorang dengan ungkapan rendah hati.</> },
    { prompt: <>Apa tujuan ungkapan 「ご清聴ありがとうございました」?</>, options: [{ key: "a", label: "Berterima kasih kepada pendengar di akhir sambutan." }, { key: "b", label: "Meminta tamu datang lebih awal." }, { key: "c", label: "Memberikan saran tentang hadiah." }], answer: "a", explanation: <>Ungkapan ini lazim digunakan untuk mengakhiri pidato atau sambutan dengan berterima kasih kepada para pendengar.</> },
  ],
};

async function IrodoriPreIntermediateLessonThirteenContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonThirteenPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonThirteenContent />
    </Suspense>
  );
}
