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
const kenji = { ...speakers.kenji, name: "Kenji", role: "Rekan belajar" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-10",
  number: 10,
  title: "Bagaimana caramu belajar bahasa Jepang?",
  japaneseTitle: "どうやって日本語を勉強してる？",
  description: "Membaca beberapa pilihan kursus dan aplikasi, bertukar pengalaman tentang cara belajar bahasa Jepang, serta menulis profil untuk mencari teman bertukar bahasa.",
  emblem: "学",
  tags: ["Memilih sumber belajar", "Strategi belajar", "Tandem bahasa"],
  canDos: [
    { id: "choose-learning-resource", source: "TARGET KOMUNIKASI 31 · B1", text: "Membaca beberapa deskripsi kursus daring dan aplikasi di portal belajar bahasa Jepang, lalu memilih yang sesuai dengan kebutuhan dan tingkat kemampuan." },
    { id: "exchange-learning-methods", source: "TARGET KOMUNIKASI 32 · B1", text: "Bertukar informasi yang cukup terperinci dengan teman tentang cara dan sumber belajar bahasa Jepang." },
    { id: "write-tandem-profile", source: "TARGET KOMUNIKASI 33 · B1", text: "Menulis profil dan harapan dengan cukup terperinci untuk mencari teman belajar bahasa melalui pertukaran bahasa." },
  ],
  conversations: [
    {
      title: "Membandingkan sumber belajar",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "sota", japanese: <>日本語の勉強には、どんなサイトを使ってる？</>, romaji: "Nihongo no benkyou ni wa, donna saito o tsukatteru?", translation: "Kamu memakai situs seperti apa untuk belajar bahasa Jepang?", audioFileName: "irodori-preintermediate-10-u001.mp3" },
        { speakerId: "yui", japanese: <>日本語学習のポータルサイトを見てるよ。レベルや目的に合わせて、講座やアプリを選べるんだ。</>, romaji: "Nihongo gakushuu no pootaru saito o miteru yo. Reberu ya mokuteki ni awasete, kouza ya apuri o eraberu n da.", translation: "Aku melihat portal belajar bahasa Jepang. Kita bisa memilih kursus atau aplikasi sesuai tingkat dan tujuan.", audioFileName: "irodori-preintermediate-10-u002.mp3" },
        { speakerId: "sota", japanese: <>どんな講座があるの？</>, romaji: "Donna kouza ga aru no?", translation: "Ada kursus seperti apa?", audioFileName: "irodori-preintermediate-10-u003.mp3" },
        { speakerId: "yui", japanese: <>基礎的な文法を勉強する講座や、会話を練習する動画があるよ。私は会話を練習したいから、字幕付きの動画を選んだんだ。</>, romaji: "Kisoteki na bunpou o benkyou suru kouza ya, kaiwa o renshuu suru douga ga aru yo. Watashi wa kaiwa o renshuu shitai kara, jimaku-tsuki no douga o eranda n da.", translation: "Ada kursus untuk belajar tata bahasa dasar dan video untuk berlatih percakapan. Aku ingin berlatih percakapan, jadi aku memilih video yang dilengkapi takarir.", audioFileName: "irodori-preintermediate-10-u004.mp3" },
        { speakerId: "sota", japanese: <>自分の目的に合ったものを選ぶのが大切なんだね。</>, romaji: "Jibun no mokuteki ni atta mono o erabu no ga taisetsu nan da ne.", translation: "Berarti penting memilih yang sesuai dengan tujuan sendiri, ya.", audioFileName: "irodori-preintermediate-10-u005.mp3" },
      ],
    },
    {
      title: "Bertukar cara belajar dan membahas AI",
      speakers: [kenji, yui],
      utterances: [
        { speakerId: "kenji", japanese: <>最近、文章を書く練習をしているんですか。</>, romaji: "Saikin, bunshou o kaku renshuu o shite iru n desu ka?", translation: "Akhir-akhir ini kamu sedang berlatih menulis?", audioFileName: "irodori-preintermediate-10-u006.mp3" },
        { speakerId: "yui", japanese: <>はい。書いた文章をAIに見てもらったら、文法や表現を直してくれたんです。</>, romaji: "Hai. Kaita bunshou o AI ni mite morattara, bunpou ya hyougen o naoshite kureta n desu.", translation: "Iya. Saat saya meminta AI memeriksa tulisan, tata bahasa dan ungkapannya dibantu diperbaiki.", audioFileName: "irodori-preintermediate-10-u007.mp3" },
        { speakerId: "kenji", japanese: <>それは便利ですね。直した理由も確認していますか。</>, romaji: "Sore wa benri desu ne. Naoshita riyuu mo kakunin shite imasu ka?", translation: "Wah, praktis, ya. Kamu juga memeriksa alasan perbaikannya?", audioFileName: "irodori-preintermediate-10-u008.mp3" },
        { speakerId: "yui", japanese: <>はい。辞書や例文でも確認しています。AIの説明がいつも正しいとは限らないので、自分でも調べるようにしています。</>, romaji: "Hai. Jisho ya reibun demo kakunin shite imasu. AI no setsumei ga itsumo tadashii to wa kagiranai node, jibun demo shiraberu you ni shite imasu.", translation: "Iya. Saya juga memeriksanya lewat kamus dan contoh kalimat. Penjelasan AI belum tentu selalu benar, jadi saya berusaha mengeceknya sendiri juga.", audioFileName: "irodori-preintermediate-10-u009.mp3" },
        { speakerId: "kenji", japanese: <>なるほど。使い方を工夫すると、勉強に役立ちそうですね。</>, romaji: "Naruhodo. Tsukaikata o kufuu suru to, benkyou ni yakudachisou desu ne.", translation: "Begitu, ya. Kalau digunakan dengan tepat, sepertinya bisa membantu belajar.", audioFileName: "irodori-preintermediate-10-u010.mp3" },
      ],
    },
    {
      title: "Mencari teman tandem",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "yui", japanese: <>タンデム学習の相手を探しているんだって？</>, romaji: "Tandemu gakushuu no aite o sagashite iru n datte?", translation: "Katanya kamu sedang mencari teman untuk belajar tandem?", audioFileName: "irodori-preintermediate-10-u011.mp3" },
        { speakerId: "sota", japanese: <>うん。日本語を勉強している人と、お互いのことばを教え合いたいんだ。</>, romaji: "Un. Nihongo o benkyou shite iru hito to, otagai no kotoba o oshieaitai n da.", translation: "Iya. Aku ingin saling mengajarkan bahasa dengan orang yang sedang belajar bahasa Jepang.", audioFileName: "irodori-preintermediate-10-u012.mp3" },
        { speakerId: "yui", japanese: <>プロフィールには、どんなことを書いたの？</>, romaji: "Purofiiru ni wa, donna koto o kaita no?", translation: "Apa saja yang kamu tulis di profil?", audioFileName: "irodori-preintermediate-10-u013.mp3" },
        { speakerId: "sota", japanese: <>勉強しているレベルや趣味、それから、どんな練習をしたいかを書いたよ。週に一回、短い会話をしたいんだ。</>, romaji: "Benkyou shite iru reberu ya shumi, sorekara, donna renshuu o shitai ka o kaita yo. Shuu ni ikkai, mijikai kaiwa o shitai n da.", translation: "Aku menulis tingkat kemampuan, hobi, dan latihan seperti apa yang kuinginkan. Aku ingin melakukan percakapan singkat seminggu sekali.", audioFileName: "irodori-preintermediate-10-u014.mp3" },
        { speakerId: "yui", japanese: <>いい相手が見つかるといいね。プロフィールには、住所や電話番号などを書かないように気をつけてね。</>, romaji: "Ii aite ga mitsukaru to ii ne. Purofiiru ni wa, juusho ya denwa bangou nado o kakanai you ni ki o tsukete ne.", translation: "Semoga kamu menemukan teman yang cocok. Hati-hati untuk tidak menulis alamat atau nomor telepon di profil.", audioFileName: "irodori-preintermediate-10-u015.mp3" },
        { speakerId: "sota", japanese: <>ありがとう。必要なことだけ、わかりやすく書くよ。</>, romaji: "Arigatou. Hitsuyou na koto dake, wakariyasuku kaku yo.", translation: "Terima kasih. Aku akan menulis hal-hal yang diperlukan saja dengan jelas.", audioFileName: "irodori-preintermediate-10-u016.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "自分に合った日本語学習を選ぼう",
    lead: "Portal belajar dapat menampilkan banyak kursus dan aplikasi. Jangan hanya melihat judulnya: periksa tingkat, isi, cara belajar, dan biaya sebelum memilih.",
    paragraphs: [
      { japanese: <>日本語学習のポータルサイトには、オンライン講座やアプリの紹介がいくつもあります。対象のレベルや学習内容、料金などを比べて、自分の目的に合ったものを選びます。</>,
        romaji: "Nihongo gakushuu no pootaru saito ni wa, onrain kouza ya apuri no shoukai ga ikutsumo arimasu. Taishou no reberu ya gakushuu naiyou, ryoukin nado o kurabete, jibun no mokuteki ni atta mono o erabimasu.", translation: "Portal belajar bahasa Jepang dapat memuat berbagai informasi tentang kursus daring dan aplikasi. Bandingkan tingkat sasaran, isi pembelajaran, dan biaya, lalu pilih yang sesuai dengan tujuanmu." },
      { japanese: <>たとえば、講座Aは初級の人を対象にしていて、基礎的な文法と語彙を学べます。短い説明と練習問題があり、自分のペースで勉強できます。講座Bは中級の人向けで、ニュースの文章を読んだり、表現を研究したりします。</>,
        romaji: "Tatoeba, kouza ee wa shokyuu no hito o taishou ni shite ite, kisoteki na bunpou to goi o manabemasu. Mijikai setsumei to renshuu mondai ga ari, jibun no peesu de benkyou dekimasu. Kouza bii wa chuukyuu no hito muke de, nyuusu no bunshou o yondari, hyougen o kenkyuu shitari shimasu.", translation: "Sebagai contoh, Kursus A ditujukan bagi pembelajar tingkat pemula dan mengajarkan tata bahasa serta kosakata dasar. Tersedia penjelasan singkat dan latihan sehingga peserta dapat belajar sesuai kecepatan sendiri. Kursus B ditujukan bagi tingkat menengah, dengan kegiatan membaca berita dan mempelajari ungkapan." },
      { japanese: <>アプリCでは、動画を見ながら会話を練習できます。字幕を表示したり、発音を聞き直したりする機能があります。無料で使える部分もありますが、すべての機能を使うには登録が必要な場合もあります。</>,
        romaji: "Apuri shii de wa, douga o minagara kaiwa o renshuu dekimasu. Jimaku o hyouji shitari, hatsuon o kikinaoshitari suru kinou ga arimasu. Muryou de tsukaeru bubun mo arimasu ga, subete no kinou o tsukau ni wa touroku ga hitsuyou na baai mo arimasu.", translation: "Di Aplikasi C, pengguna dapat berlatih percakapan sambil menonton video. Ada fitur untuk menampilkan takarir dan mendengarkan kembali pelafalan. Sebagian fitur bisa digunakan gratis, tetapi untuk menggunakan semua fitur terkadang diperlukan pendaftaran." },
      { japanese: <>自分に合う教材を選ぶためには、何を勉強したいかを先に考えるといいでしょう。会話を練習したい人と、漢字を勉強したい人では、必要な教材が違います。紹介文をよく読んで、無理なく続けられる方法を選びましょう。</>,
        romaji: "Jibun ni au kyouzai o erabu tame ni wa, nani o benkyou shitai ka o saki ni kangaeru to ii deshou. Kaiwa o renshuu shitai hito to, kanji o benkyou shitai hito de wa, hitsuyou na kyouzai ga chigaimasu. Shoukaibun o yoku yonde, muri naku tsuzukerareru houhou o erabimashou.", translation: "Untuk memilih bahan belajar yang sesuai, pikirkan terlebih dahulu hal yang ingin dipelajari. Bahan yang dibutuhkan orang yang ingin berlatih percakapan berbeda dari orang yang ingin belajar kanji. Bacalah deskripsi dengan teliti dan pilih cara belajar yang bisa dijalani secara konsisten." },
      { japanese: <>国際交流基金が運営するウェブサイトには、学習者向けの教材やオンラインコースがあります。紹介文を読み、目的やレベルが自分に合うかを確認しましょう。</>,
        romaji: "Kokusai Kouryuu Kikin ga unei suru webusaito ni wa, gakushuusha muke no kyouzai ya onrain koosu ga arimasu. Shoukaibun o yomi, mokuteki ya reberu ga jibun ni au ka o kakunin shimashou.", translation: "Situs yang dikelola Japan Foundation menyediakan bahan belajar dan kursus daring untuk pembelajar. Bacalah deskripsinya, lalu periksa apakah tujuan dan tingkatnya sesuai dengan kebutuhanmu." },
      { japanese: <>知らないことばを日本語で言えないときは、知っている英語で説明してみる方法もあります。相手に意味が伝わったら、自然な日本語の表現を教えてもらいましょう。</>,
        romaji: "Shiranai kotoba o Nihongo de ienai toki wa, shitte iru Eigo de setsumei shite miru houhou mo arimasu. Aite ni imi ga tsutawattara, shizen na Nihongo no hyougen o oshiete moraimashou.", translation: "Saat tidak bisa menyebutkan kata yang belum dikenal dalam bahasa Jepang, kamu juga bisa mencoba menjelaskannya dengan bahasa Inggris yang kamu ketahui. Setelah lawan bicara memahami maksudmu, mintalah ungkapan bahasa Jepang yang terdengar alami." },
    ],
  },
  vocabRows: [
    ["登録", "とうろく · touroku", "Pendaftaran; registrasi"],
    ["対象", "たいしょう · taishou", "Sasaran; pihak atau tingkat yang dituju"],
    ["文章", "ぶんしょう · bunshou", "Teks; tulisan; paragraf"],
    ["表現", "ひょうげん · hyougen", "Ungkapan; cara menyatakan sesuatu"],
    ["字幕", "じまく · jimaku", "Takarir; subtitle"],
    ["〜在住", "〜ざいじゅう · ~zaijuu", "Bertempat tinggal di suatu wilayah"],
    ["専門学校", "せんもんがっこう · senmon gakkou", "Sekolah kejuruan"],
    ["基礎的（な）", "きそてき（な） · kisoteki (na)", "Dasar; bersifat mendasar"],
    ["研究する", "けんきゅうする · kenkyuu suru", "Meneliti; mempelajari secara mendalam"],
    ["助かる", "たすかる · tasukaru", "Sangat membantu; merasa tertolong"],
    ["日本語学習", "にほんごがくしゅう · nihongo gakushuu", "Pembelajaran bahasa Jepang"],
    ["学習方法", "がくしゅうほうほう · gakushuu houhou", "Metode belajar"],
    ["学習者", "がくしゅうしゃ · gakushuusha", "Pembelajar"],
    ["教材", "きょうざい · kyouzai", "Bahan ajar"],
    ["講座", "こうざ · kouza", "Kursus; kelas pembelajaran"],
    ["オンライン", "オンライン · onrain", "Daring; online"],
    ["無料", "むりょう · muryou", "Gratis"],
    ["有料", "ゆうりょう · yuuryou", "Berbayar"],
    ["初級", "しょきゅう · shokyuu", "Tingkat pemula"],
    ["中級", "ちゅうきゅう · chuukyuu", "Tingkat menengah"],
    ["内容", "ないよう · naiyou", "Isi; konten"],
    ["目的", "もくてき · mokuteki", "Tujuan"],
    ["選ぶ", "えらぶ · erabu", "Memilih"],
    ["比べる", "くらべる · kuraberu", "Membandingkan"],
    ["検索する", "けんさくする · kensaku suru", "Mencari melalui fitur pencarian"],
    ["申し込む", "もうしこむ · moushikomu", "Mendaftar; mengajukan permohonan"],
    ["続ける", "つづける · tsuzukeru", "Melanjutkan; meneruskan"],
    ["復習する", "ふくしゅうする · fukushuu suru", "Mengulang pelajaran"],
    ["発音", "はつおん · hatsuon", "Pelafalan"],
    ["文法", "ぶんぽう · bunpou", "Tata bahasa"],
    ["語彙", "ごい · goi", "Kosakata"],
    ["添削する", "てんさくする · tensaku suru", "Memeriksa dan mengoreksi tulisan"],
    ["修正する", "しゅうせいする · shuusei suru", "Memperbaiki; merevisi"],
    ["正しい", "ただしい · tadashii", "Benar; tepat"],
    ["自然な", "しぜんな · shizen na", "Alami; terdengar wajar"],
    ["例文", "れいぶん · reibun", "Contoh kalimat"],
    ["相手", "あいて · aite", "Lawan bicara; teman berpasangan"],
    ["交換する", "こうかんする · koukan suru", "Bertukar"],
    ["希望", "きぼう · kibou", "Harapan; keinginan"],
    ["お互い", "おたがい · otagai", "Satu sama lain"],
  ],
  kanjiWords: [
    ["登録", "とうろく · touroku", "Pendaftaran; registrasi"],
    ["対象", "たいしょう · taishou", "Sasaran; pihak atau tingkat yang dituju"],
    ["文章", "ぶんしょう · bunshou", "Teks; tulisan; paragraf"],
    ["表現", "ひょうげん · hyougen", "Ungkapan; cara menyatakan sesuatu"],
    ["字幕", "じまく · jimaku", "Takarir; subtitle"],
    ["〜在住", "〜ざいじゅう · ~zaijuu", "Bertempat tinggal di suatu wilayah"],
    ["専門学校", "せんもんがっこう · senmon gakkou", "Sekolah kejuruan"],
    ["基礎的（な）", "きそてき（な） · kisoteki (na)", "Dasar; bersifat mendasar"],
    ["研究する", "けんきゅうする · kenkyuu suru", "Meneliti; mempelajari secara mendalam"],
    ["助かる", "たすかる · tasukaru", "Sangat membantu; merasa tertolong"],
  ],
  grammarNotes: [
    {
      title: "01 · Kata kerja bentuk biasa yang menerangkan kata benda",
      pattern: "V bentuk biasa + N",
      example: <>日本語を勉強するサイトを見つけました。<br />字幕を見ながら練習している人がいます。</>, romaji: "Nihongo o benkyou suru saito o mitsukemashita. / Jimaku o minagara renshuu shite iru hito ga imasu.",
      note: "Kata kerja bentuk biasa dapat diletakkan tepat sebelum kata benda untuk menjelaskan orang, benda, atau tempat yang dimaksud. Bentuknya tidak memakai ます di depan kata benda. Contoh: 勉強します → 勉強するサイト, 日本語を勉強しています → 日本語を勉強している人.",
    },
    {
      title: "02 · Ungkapan singkat yang diakhiri kata benda",
      pattern: "Keterangan + kata benda（名詞で終わる表現）",
      example: <>国際交流基金が運営する日本語学習プラットフォーム。<br />初級者向けの基礎的な文法講座。</>, romaji: "Kokusai Kouryuu Kikin ga unei suru Nihongo gakushuu purattofoomu. / Shokyuusha muke no kisoteki na bunpou kouza.",
      note: "Pada judul, label, daftar, atau deskripsi singkat, bahasa Jepang sering memakai frasa yang berakhir dengan kata benda tanpa menuliskan predikat seperti です. Bentuk ini cocok untuk judul atau keterangan ringkas. Dalam percakapan lengkap, tambahkan predikat sesuai kebutuhan, misalnya プラットフォームです.",
    },
    {
      title: "03 · Menekankan jumlah dengan も",
      pattern: "Jumlah + も",
      example: <>この動画を３回も見ました。<br />同じ文章を５回も読みました。</>, romaji: "Kono douga o sankai mo mimashita. / Onaji bunshou o gokai mo yomimashita.",
      note: "も yang diletakkan setelah jumlah memberi penekanan bahwa jumlah tersebut terasa banyak, mengejutkan, atau lebih dari perkiraan pembicara. Nuansanya bergantung pada konteks dan intonasi. Bandingkan: ３回見ました (menonton tiga kali) dan ３回も見ました (sampai tiga kali).",
    },
    {
      title: "04 · Menyatakan perubahan yang berkembang hingga sekarang",
      pattern: "V-てくる",
      example: <>日本語で自分の言いたいことが言えるようになってきました。<br />少しずつ会話が聞き取れるようになってきました。</>, romaji: "Nihongo de jibun no iitai koto ga ieru you ni natte kimashita. / Sukoshi zutsu kaiwa ga kikitoreru you ni natte kimashita.",
      note: "〜てくる dapat menggambarkan perubahan atau perkembangan yang dimulai sebelumnya dan terasa sampai sekarang. Pola ようになってくる menunjukkan kemampuan atau keadaan yang perlahan mulai terbentuk. Untuk pengalaman yang sudah berkembang hingga saat ini, sering digunakan bentuk 〜てきました.",
    },
  ],
  writingPractice: {
    title: "Menulis profil untuk teman tandem",
    instruction: "Tulislah profil singkat untuk mencari teman bertukar bahasa. Cantumkan bahasa yang sedang dipelajari, tingkat atau hal yang sedang dilatih, minat umum, dan bentuk latihan yang diharapkan. Buat kalimat yang cukup terperinci tetapi tetap ringkas. Untuk keamanan, jangan menuliskan alamat rumah, nomor telepon, nama lengkap, atau informasi pribadi lain di profil publik.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>はじめまして。インドネシア在住で、日本語を勉強しています。今は中級の文法と会話を練習しています。日本の映画や料理に興味があります。週に一回、短い会話をしながら、お互いのことばを教え合いたいです。よろしくお願いします。</>,
    romaji: "Hajimemashite. Indoneshia zaijuu de, Nihongo o benkyou shite imasu. Ima wa chuukyuu no bunpou to kaiwa o renshuu shite imasu. Nihon no eiga ya ryouri ni kyoumi ga arimasu. Shuu ni ikkai, mijikai kaiwa o shinagara, otagai no kotoba o oshieaitai desu. Yoroshiku onegaishimasu.",
    exampleTranslation: "Senang berkenalan. Saya tinggal di Indonesia dan sedang belajar bahasa Jepang. Saat ini saya berlatih tata bahasa tingkat menengah dan percakapan. Saya tertarik pada film dan masakan Jepang. Saya ingin saling mengajarkan bahasa melalui percakapan singkat seminggu sekali. Salam kenal.",
    placeholder: "はじめまして。＿＿をべんきょうしています。いまは＿＿をれんしゅうしています。＿＿にきょうみがあります。...",
  },
  simulations: [
    {
      title: "01 · Memilih kursus dari portal belajar",
      heading: "Mencocokkan kebutuhan dengan deskripsi",
      prompt: "Kamu ingin memperkuat tata bahasa dasar dan belajar dengan kecepatan sendiri. Kursus mana yang paling sesuai dengan kebutuhan itu?",
      japanese: <>基礎的な文法を自分のペースで勉強できる講座です。</>,
      translation: "Kursus yang memungkinkan belajar tata bahasa dasar dengan kecepatan sendiri.",
      options: [
        { key: "a", label: "Kursus pemula dengan penjelasan dan latihan mandiri.", meaning: "Tingkat dan isi kursus sesuai dengan kebutuhan yang disebutkan." },
        { key: "b", label: "Kelas diskusi tingkat lanjut tanpa materi dasar.", meaning: "Kelas ini tidak sesuai dengan kebutuhan tata bahasa dasar." },
        { key: "c", label: "Aplikasi untuk mengedit foto dan video.", meaning: "Aplikasi tersebut tidak berfokus pada pembelajaran bahasa." },
      ],
      answer: "a",
      explanation: "Perhatikan kata 基礎的な文法 (tata bahasa dasar) dan 自分のペース (kecepatan sendiri) saat mencocokkan deskripsi.",
    },
    {
      title: "02 · Menjelaskan cara menggunakan AI",
      heading: "Menceritakan manfaat sekaligus memeriksa hasil",
      prompt: "Teman bertanya bagaimana kamu memakai AI untuk belajar. Kamu ingin mengatakan bahwa AI membantu memeriksa tulisan, tetapi hasilnya tetap kamu cek kembali.",
      japanese: <>AIに文章を見てもらいますが、辞書や例文でも確認します。</>,
      translation: "Saya meminta AI memeriksa tulisan, tetapi saya juga mengeceknya melalui kamus dan contoh kalimat.",
      options: [
        { key: "a", label: "Menjelaskan bantuan AI dan kebiasaan memeriksa ulang.", meaning: "Jawaban ini menjelaskan cara memakai bantuan AI secara kritis." },
        { key: "b", label: "Mengatakan semua jawaban AI pasti benar.", meaning: "Hasil AI tetap perlu diperiksa." },
        { key: "c", label: "Mengatakan tidak pernah belajar dengan tulisan.", meaning: "Pernyataan ini tidak sesuai dengan situasi." },
      ],
      answer: "a",
      explanation: "AI dapat menjadi alat bantu, tetapi contoh kalimat dan kamus dapat dipakai untuk memeriksa kembali hasilnya.",
    },
    {
      title: "03 · Mengisi profil tandem",
      heading: "Menuliskan informasi yang relevan",
      prompt: "Kamu ingin mencari teman untuk berlatih percakapan bahasa Jepang. Informasi apa yang paling berguna dicantumkan dalam profil?",
      japanese: <>会話を練習したいです。週に一回、お互いのことばを教え合いたいです。</>,
      translation: "Saya ingin berlatih percakapan. Saya ingin saling mengajarkan bahasa seminggu sekali.",
      options: [
        { key: "a", label: "Bahasa yang dipelajari, minat, dan jenis latihan yang diinginkan.", meaning: "Informasi ini membantu calon teman memahami tujuan belajar." },
        { key: "b", label: "Alamat rumah dan nomor telepon pribadi.", meaning: "Informasi pribadi seperti ini tidak perlu dicantumkan di profil publik." },
        { key: "c", label: "Kata sandi akun dan kode masuk.", meaning: "Informasi keamanan akun tidak boleh dibagikan." },
      ],
      answer: "a",
      explanation: "Profil yang baik menjelaskan tujuan dan harapan belajar secukupnya tanpa membagikan informasi pribadi atau rahasia akun.",
    },
    {
      title: "04 · Menceritakan perkembangan belajar",
      heading: "Menjelaskan perubahan yang mulai terasa",
      prompt: "Kamu ingin mengatakan bahwa belakangan ini kamu mulai bisa menyampaikan pendapat dalam bahasa Jepang.",
      japanese: <>最近、日本語で自分の意見が言えるようになってきました。</>,
      translation: "Akhir-akhir ini, saya mulai bisa menyampaikan pendapat sendiri dalam bahasa Jepang.",
      options: [
        { key: "a", label: "Menggambarkan kemampuan yang berkembang hingga sekarang.", meaning: "〜ようになってきました menunjukkan perubahan yang mulai terasa." },
        { key: "b", label: "Menyatakan larangan untuk berbicara.", meaning: "Kalimat tidak mengandung larangan." },
        { key: "c", label: "Menyebutkan jumlah buku yang dimiliki.", meaning: "Kalimat tidak menyebutkan jumlah benda." },
      ],
      answer: "a",
      explanation: "Bentuk 〜てきました dapat menggambarkan perkembangan yang dimulai sebelumnya dan terus terasa sampai sekarang.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa yang perlu dibandingkan ketika memilih kursus dari portal belajar?</>, options: [{ key: "a", label: "Tingkat sasaran, isi, tujuan, dan biaya." }, { key: "b", label: "Warna tombol saja." }, { key: "c", label: "Jumlah gambar pada halaman." }], answer: "a", explanation: <>Deskripsi kursus perlu dibaca untuk mengetahui tingkat sasaran, isi pembelajaran, dan biaya.</> },
    { prompt: <>Apa arti 「対象」 dalam deskripsi kursus?</>, options: [{ key: "a", label: "Sasaran atau pihak yang dituju." }, { key: "b", label: "Jadwal libur." }, { key: "c", label: "Cara pembayaran saja." }], answer: "a", explanation: <>対象 menyatakan sasaran atau kelompok yang dituju, misalnya 初級者を対象にした講座.</> },
    { prompt: <>Pilih frasa yang benar untuk “situs yang mengajarkan bahasa Jepang”.</>, options: [{ key: "a", label: <>日本語を勉強するサイト</> }, { key: "b", label: <>日本語を勉強しますサイト</> }, { key: "c", label: <>日本語を勉強したですサイト</> }], answer: "a", explanation: <>Kata kerja bentuk biasa digunakan sebelum kata benda: 勉強するサイト.</> },
    { prompt: <>Apa nuansa 「３回も見ました」?</>, options: [{ key: "a", label: "Menonton sampai tiga kali; jumlahnya terasa banyak." }, { key: "b", label: "Belum pernah menonton." }, { key: "c", label: "Hanya menonton satu kali." }], answer: "a", explanation: <>も setelah jumlah memberi penekanan bahwa jumlah tersebut terasa banyak atau mengejutkan.</> },
    { prompt: <>Apa fungsi 「〜ようになってきました」?</>, options: [{ key: "a", label: "Menunjukkan kemampuan atau keadaan yang perlahan mulai berkembang." }, { key: "b", label: "Menunjukkan larangan." }, { key: "c", label: "Meminta izin." }], answer: "a", explanation: <>Pola ini menggambarkan perubahan yang dimulai sebelumnya dan mulai terasa sampai sekarang.</> },
    { prompt: <>Informasi apa yang sebaiknya tidak dicantumkan dalam profil publik untuk tandem?</>, options: [{ key: "a", label: "Alamat rumah dan nomor telepon pribadi." }, { key: "b", label: "Bahasa yang sedang dipelajari." }, { key: "c", label: "Minat umum dan tujuan belajar." }], answer: "a", explanation: <>Profil cukup memuat informasi yang relevan dengan tujuan belajar. Simpan informasi pribadi dan rahasia akun.</> },
  ],
  quizQuestions: [
    { prompt: <>Kamu mencari materi untuk tingkat pemula. Deskripsi mana yang paling sesuai?</>, options: [{ key: "a", label: <>初級者を対象にした基礎的な文法講座</> }, { key: "b", label: <>上級者向けの専門的な研究会</> }, { key: "c", label: <>旅行の写真を編集するアプリ</> }], answer: "a", explanation: <>初級者を対象にした menunjukkan bahwa materi ditujukan untuk pembelajar tingkat pemula.</> },
    { prompt: <>Apa arti 「字幕」?</>, options: [{ key: "a", label: "Takarir atau subtitle." }, { key: "b", label: "Pendaftaran." }, { key: "c", label: "Sekolah kejuruan." }], answer: "a", explanation: <>字幕 adalah teks yang ditampilkan untuk membantu memahami percakapan dalam video atau film.</> },
    { prompt: <>Pilih kalimat yang menggunakan kata kerja bentuk biasa untuk menerangkan kata benda.</>, options: [{ key: "a", label: <>日本語を勉強する人</> }, { key: "b", label: <>日本語を勉強します人</> }, { key: "c", label: <>日本語を勉強するです人</> }], answer: "a", explanation: <>勉強する menerangkan kata benda 人, sehingga digunakan bentuk biasa tanpa ます.</> },
    { prompt: <>Apa maksud 「同じ動画を５回も見ました」?</>, options: [{ key: "a", label: "Saya menonton video yang sama sampai lima kali." }, { key: "b", label: "Saya tidak menonton video itu." }, { key: "c", label: "Saya membuat lima video." }], answer: "a", explanation: <>Jumlah + も menekankan jumlah yang dirasa banyak atau di luar perkiraan.</> },
    { prompt: <>Pilih kalimat yang menunjukkan kemampuan yang mulai berkembang.</>, options: [{ key: "a", label: <>日本語で話せるようになってきました。</> }, { key: "b", label: <>日本語で話してはいけません。</> }, { key: "c", label: <>日本語の本を三冊持っています。</> }], answer: "a", explanation: <>話せるようになってきました menyatakan kemampuan berbicara yang mulai berkembang hingga sekarang.</> },
  ],
};

async function IrodoriPreIntermediateLessonTenContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonTenPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonTenContent />
    </Suspense>
  );
}
