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
  lessonId: "preintermediate-15",
  number: 15,
  title: "Saya ingin melihat Sakurajima.",
  japaneseTitle: "桜島を見てみたいんです",
  description: "Memahami isi umum vlog perjalanan, membaca artikel yang memperkenalkan destinasi wisata, dan menjelaskan tempat yang ingin dikunjungi beserta kegiatan, daya tarik, serta alasannya.",
  emblem: "旅",
  tags: ["Memahami vlog wisata", "Membaca artikel perjalanan", "Menjelaskan destinasi impian"],
  canDos: [
    { id: "understand-travel-vlog", source: "TARGET KOMUNIKASI 49 · A2", text: "Menonton video singkat bertema perjalanan dan memahami garis besar informasi tentang tempat wisata, pemandangan, transportasi, atau makanan khas." },
    { id: "read-travel-article", source: "TARGET KOMUNIKASI 50 · B1", text: "Membaca artikel di situs perjalanan yang memperkenalkan destinasi wisata dan menangkap informasi utama, seperti daya tarik, waktu kunjungan, dan akses." },
    { id: "explain-wanted-destination", source: "TARGET KOMUNIKASI 51 · B1", text: "Menjelaskan kepada teman tempat yang ingin dikunjungi, hal yang ingin dilihat atau dicoba di sana, serta alasan memilih tempat tersebut." },
  ],
  conversations: [
    {
      title: "Membicarakan vlog perjalanan ke Kagoshima",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "yui", japanese: <>ソウタさん、旅行の動画を見ていたんですか。</>, romaji: "Souta-san, ryokou no douga o mite ita n desu ka?", translation: "Sota, sedang menonton video perjalanan?", audioFileName: "irodori-preintermediate-15-u001.mp3" },
        { speakerId: "sota", japanese: <>はい。鹿児島の動画です。海の向こうに火山が見えて、すごく印象的でした。</>, romaji: "Hai. Kagoshima no douga desu. Umi no mukou ni kazan ga miete, sugoku inshouteki deshita.", translation: "Iya. Ini video tentang Kagoshima. Gunung berapi terlihat di seberang laut dan pemandangannya sangat berkesan.", audioFileName: "irodori-preintermediate-15-u002.mp3" },
        { speakerId: "yui", japanese: <>それは桜島ですね。実際に見たことがありますか。</>, romaji: "Sore wa Sakurajima desu ne. Jissai ni mita koto ga arimasu ka?", translation: "Itu Sakurajima, ya. Kamu pernah melihatnya secara langsung?", audioFileName: "irodori-preintermediate-15-u003.mp3" },
        { speakerId: "sota", japanese: <>いいえ、まだありません。動画を見て、いつか行ってみたいと思いました。</>, romaji: "Iie, mada arimasen. Douga o mite, itsuka itte mitai to omoimashita.", translation: "Belum. Setelah menonton video itu, aku jadi ingin pergi ke sana suatu hari nanti.", audioFileName: "irodori-preintermediate-15-u004.mp3" },
        { speakerId: "yui", japanese: <>鹿児島には、おいしい食べ物もいろいろありますよ。</>, romaji: "Kagoshima ni wa, oishii tabemono mo iroiro arimasu yo.", translation: "Di Kagoshima juga ada berbagai makanan enak, lho.", audioFileName: "irodori-preintermediate-15-u005.mp3" },
        { speakerId: "sota", japanese: <>そうなんですね。桜島だけでなく、町も歩いてみたいです。</>, romaji: "Sou nan desu ne. Sakurajima dake de naku, machi mo aruite mitai desu.", translation: "Oh, begitu. Aku ingin berjalan-jalan di kotanya juga, bukan hanya melihat Sakurajima.", audioFileName: "irodori-preintermediate-15-u006.mp3" },
      ],
    },
    {
      title: "Bertanya tentang transportasi dan tempat wisata",
      speakers: [kenji, akiko],
      utterances: [
        { speakerId: "kenji", japanese: <>鹿児島に行くなら、桜島にも行ってみたいんですが、どうやって行くんですか。</>, romaji: "Kagoshima ni iku nara, Sakurajima ni mo itte mitai n desu ga, dou yatte iku n desu ka?", translation: "Kalau pergi ke Kagoshima, aku juga ingin mengunjungi Sakurajima. Bagaimana cara ke sana?", audioFileName: "irodori-preintermediate-15-u007.mp3" },
        { speakerId: "akiko", japanese: <>鹿児島港からフェリーに乗ると、桜島港に着きますよ。</>, romaji: "Kagoshima-kou kara ferii ni noru to, Sakurajima-kou ni tsukimasu yo.", translation: "Kalau naik feri dari Pelabuhan Kagoshima, kamu akan tiba di Pelabuhan Sakurajima.", audioFileName: "irodori-preintermediate-15-u008.mp3" },
        { speakerId: "kenji", japanese: <>どのくらいかかりますか。</>, romaji: "Dono kurai kakarimasu ka?", translation: "Berapa lama waktu perjalanannya?", audioFileName: "irodori-preintermediate-15-u009.mp3" },
        { speakerId: "akiko", japanese: <>だいたい15分くらいです。天気や海の状態で、少し長くなることもあります。</>, romaji: "Daitai juugo-fun kurai desu. Tenki ya umi no joutai de, sukoshi nagaku naru koto mo arimasu.", translation: "Kira-kira 15 menit. Tergantung cuaca dan kondisi laut, perjalanan terkadang bisa sedikit lebih lama.", audioFileName: "irodori-preintermediate-15-u010.mp3" },
        { speakerId: "kenji", japanese: <>島では、どこに行くといいでしょう。</>, romaji: "Shima de wa, doko ni iku to ii deshou?", translation: "Kalau di pulau itu, sebaiknya pergi ke mana?", audioFileName: "irodori-preintermediate-15-u011.mp3" },
        { speakerId: "akiko", japanese: <>見晴らしのいい場所から景色を楽しむのがいいと思います。火山に近づかず、現地の案内や立入禁止の表示を守ってくださいね。</>, romaji: "Miharashi no ii basho kara keshiki o tanoshimu no ga ii to omoimasu. Kazan ni chikazukazu, genchi no annai ya tachiiri kinshi no hyouji o mamotte kudasai ne.", translation: "Menurutku, menikmati pemandangan dari tempat yang memiliki panorama bagus adalah pilihan yang baik. Jangan mendekati gunung berapi dan patuhi petunjuk setempat serta tanda larangan masuk, ya.", audioFileName: "irodori-preintermediate-15-u012.mp3" },
      ],
    },
    {
      title: "Memilih waktu yang cocok untuk mengunjungi tempat wisata",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "yui", japanese: <>春に旅行するなら、どこがおすすめですか。</>, romaji: "Haru ni ryokou suru nara, doko ga osusume desu ka?", translation: "Kalau bepergian pada musim semi, tempat mana yang kamu rekomendasikan?", audioFileName: "irodori-preintermediate-15-u013.mp3" },
        { speakerId: "akiko", japanese: <>花が好きなら、季節の花が見られる公園はどうですか。</>, romaji: "Hana ga suki nara, kisetsu no hana ga mirareru kouen wa dou desu ka?", translation: "Kalau suka bunga, bagaimana kalau mengunjungi taman yang memiliki bunga musiman?", audioFileName: "irodori-preintermediate-15-u014.mp3" },
        { speakerId: "yui", japanese: <>いいですね。いつごろ行くと、いちばんきれいですか。</>, romaji: "Ii desu ne. Itsugoro iku to, ichiban kirei desu ka?", translation: "Menarik. Kira-kira kapan pemandangannya paling indah?", audioFileName: "irodori-preintermediate-15-u015.mp3" },
        { speakerId: "akiko", japanese: <>花によって見ごろが違います。旅行サイトで開花の情報を確認してから予定を立てるといいですよ。</>, romaji: "Hana ni yotte migoro ga chigaimasu. Ryokou saito de kaika no jouhou o kakunin shite kara yotei o tateru to ii desu yo.", translation: "Waktu terbaik untuk melihat bunga berbeda-beda. Sebaiknya periksa informasi mekarnya bunga di situs perjalanan sebelum menyusun rencana.", audioFileName: "irodori-preintermediate-15-u016.mp3" },
        { speakerId: "yui", japanese: <>写真もたくさん撮りたいです。</>, romaji: "Shashin mo takusan toritai desu.", translation: "Aku juga ingin mengambil banyak foto.", audioFileName: "irodori-preintermediate-15-u017.mp3" },
        { speakerId: "akiko", japanese: <>それなら、朝早く行くと、ゆっくり見られるかもしれませんね。</>, romaji: "Sore nara, asa hayaku iku to, yukkuri mirareru kamoshiremasen ne.", translation: "Kalau begitu, kalau pergi pagi-pagi, mungkin kamu bisa menikmati tempat itu dengan lebih leluasa.", audioFileName: "irodori-preintermediate-15-u018.mp3" },
      ],
    },
    {
      title: "Menjelaskan tempat yang ingin dikunjungi dan alasannya",
      speakers: [sota, kenji],
      utterances: [
        { speakerId: "kenji", japanese: <>日本で、いちばん行ってみたいところはどこですか。</>, romaji: "Nihon de, ichiban itte mitai tokoro wa doko desu ka?", translation: "Di Jepang, tempat mana yang paling ingin kamu kunjungi?", audioFileName: "irodori-preintermediate-15-u019.mp3" },
        { speakerId: "sota", japanese: <>今、いちばん行ってみたいのは鹿児島です。桜島を見てみたいんです。</>, romaji: "Ima, ichiban itte mitai no wa Kagoshima desu. Sakurajima o mite mitai n desu.", translation: "Saat ini, tempat yang paling ingin kukunjungi adalah Kagoshima. Aku ingin melihat Sakurajima.", audioFileName: "irodori-preintermediate-15-u020.mp3" },
        { speakerId: "kenji", japanese: <>どうして桜島に興味があるんですか。</>, romaji: "Dou shite Sakurajima ni kyoumi ga aru n desu ka?", translation: "Kenapa kamu tertarik pada Sakurajima?", audioFileName: "irodori-preintermediate-15-u021.mp3" },
        { speakerId: "sota", japanese: <>海と火山がいっしょに見える景色がすばらしいと聞きました。写真で見たことがありますが、ぜひ現地で見てみたいです。</>, romaji: "Umi to kazan ga issho ni mieru keshiki ga subarashii to kikimashita. Shashin de mita koto ga arimasu ga, zehi genchi de mite mitai desu.", translation: "Aku dengar pemandangan laut dan gunung berapi yang terlihat bersama sangat indah. Aku pernah melihatnya di foto, tetapi benar-benar ingin menyaksikannya langsung.", audioFileName: "irodori-preintermediate-15-u022.mp3" },
        { speakerId: "kenji", japanese: <>ほかにも、やってみたいことがありますか。</>, romaji: "Hoka ni mo, yatte mitai koto ga arimasu ka?", translation: "Apakah ada hal lain yang ingin kamu coba?", audioFileName: "irodori-preintermediate-15-u023.mp3" },
        { speakerId: "sota", japanese: <>鹿児島の名物を食べたり、フェリーに乗ったりしたいです。時間があれば、少し長く滞在したいですね。</>, romaji: "Kagoshima no meibutsu o tabetari, ferii ni nottari shitai desu. Jikan ga areba, sukoshi nagaku taizai shitai desu ne.", translation: "Aku ingin mencoba makanan khas Kagoshima dan naik feri. Kalau ada waktu, aku ingin tinggal sedikit lebih lama.", audioFileName: "irodori-preintermediate-15-u024.mp3" },
      ],
    },
    {
      title: "Membicarakan rencana perjalanan jika ada kesempatan",
      speakers: [akiko, yui],
      utterances: [
        { speakerId: "akiko", japanese: <>もし一週間休みが取れたら、どこに行きたいですか。</>, romaji: "Moshi isshuukan yasumi ga toretara, doko ni ikitai desu ka?", translation: "Kalau bisa mendapat libur satu minggu, kamu ingin pergi ke mana?", audioFileName: "irodori-preintermediate-15-u025.mp3" },
        { speakerId: "yui", japanese: <>北海道に行ってみたいです。広い自然の中をゆっくり歩いてみたいんです。</>, romaji: "Hokkaidou ni itte mitai desu. Hiroi shizen no naka o yukkuri aruite mitai n desu.", translation: "Aku ingin pergi ke Hokkaido. Aku ingin berjalan santai di tengah alam yang luas.", audioFileName: "irodori-preintermediate-15-u026.mp3" },
        { speakerId: "akiko", japanese: <>いいですね。食べてみたいものもありますか。</>, romaji: "Ii desu ne. Tabetemitai mono mo arimasu ka?", translation: "Menarik. Ada makanan yang ingin kamu coba juga?", audioFileName: "irodori-preintermediate-15-u027.mp3" },
        { speakerId: "yui", japanese: <>海鮮料理を食べてみたいです。それに、湖の近くで夕日を眺めたいです。</>, romaji: "Kaisen ryouri o tabete mitai desu. Sore ni, mizuumi no chikaku de yuuhi o nagametai desu.", translation: "Aku ingin mencoba hidangan laut. Selain itu, aku ingin menikmati matahari terbenam di dekat danau.", audioFileName: "irodori-preintermediate-15-u028.mp3" },
        { speakerId: "akiko", japanese: <>もし冬に行けたら、雪の景色も楽しめそうですね。</>, romaji: "Moshi fuyu ni iketara, yuki no keshiki mo tanoshimesou desu ne.", translation: "Kalau bisa pergi saat musim dingin, sepertinya kamu juga bisa menikmati pemandangan salju.", audioFileName: "irodori-preintermediate-15-u029.mp3" },
        { speakerId: "yui", japanese: <>そうですね。旅行サイトを見ながら、行きたい場所を選んでみます。</>, romaji: "Sou desu ne. Ryokou saito o minagara, ikitai basho o erande mimasu.", translation: "Betul. Aku akan mencoba memilih tempat yang ingin kukunjungi sambil melihat situs perjalanan.", audioFileName: "irodori-preintermediate-15-u030.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Tiga cara menikmati perjalanan di Jepang",
    lead: "Artikel rekaan bergaya situs perjalanan ini memperkenalkan tiga tujuan dengan pengalaman yang berbeda. Saat membaca, cari daya tarik utama, waktu atau cara berkunjung, dan kegiatan yang bisa dilakukan.",
    paragraphs: [
      { japanese: <>鹿児島を訪れるなら、桜島の景色をぜひ見てみましょう。桜島は錦江湾にある火山で、鹿児島市内からもその姿を見ることができます。鹿児島港からフェリーで桜島港へ渡ることができ、船からは海と山の風景を楽しめます。島では、決められた観光エリアから景色を眺めるのがおすすめです。火山の活動によって立ち入りが制限される場所もあるので、現地の案内や規則を確認しましょう。</>,
        romaji: "Kagoshima o otozureru nara, Sakurajima no keshiki o zehi mite mimashou. Sakurajima wa Kinkou wan ni aru kazan de, Kagoshima shinai kara mo sono sugata o miru koto ga dekimasu. Kagoshima kou kara ferii de Sakurajima kou e wataru koto ga deki, fune kara wa umi to yama no fuukei o tanoshimemasu. Shima de wa, kimerareta kankou eria kara keshiki o nagameru no ga osusume desu. Kazan no katsudou ni yotte tachiiri ga seigen sareru basho mo aru node, genchi no annai ya kisoku o kakunin shimashou.", translation: "Jika mengunjungi Kagoshima, cobalah menikmati pemandangan Sakurajima. Sakurajima adalah gunung berapi di Teluk Kinkō dan bentuknya juga dapat terlihat dari Kota Kagoshima. Pengunjung bisa menyeberang dari Pelabuhan Kagoshima ke Pelabuhan Sakurajima dengan feri; dari kapal, pemandangan laut dan gunung dapat dinikmati. Di pulau itu, disarankan melihat pemandangan dari area wisata yang telah ditentukan. Karena aktivitas gunung berapi, beberapa tempat dapat dibatasi untuk dimasuki. Periksa petunjuk dan aturan setempat." },
      { japanese: <>鹿児島市内では、名物の「しろくま」も人気です。かき氷にミルクやシロップをかけ、色とりどりのフルーツをのせた冷たいデザートです。店によって、使うフルーツやシロップが違います。桜島を見たあと、町を訪れて、地元の食べ物を味わうのも旅の楽しみの一つです。</>,
        romaji: "Kagoshima shinai de wa, meibutsu no \"shirokuma\" mo ninki desu. Kakigoori ni miruku ya shiroppu o kake, irotoridori no furuutsu o noseta tsumetai dezaato desu. Mise ni yotte, tsukau furuutsu ya shiroppu ga chigaimasu. Sakurajima o mita ato, machi o otozurete, jimoto no tabemono o ajiwau no mo tabi no tanoshimi no hitotsu desu.", translation: "Di Kota Kagoshima, makanan khas bernama shirokuma juga populer. Ini adalah hidangan penutup dingin berupa es serut yang diberi susu atau sirup dan aneka buah berwarna-warni. Buah dan sirup yang digunakan berbeda-beda menurut tokonya. Setelah melihat Sakurajima, mengunjungi kota dan mencicipi makanan lokal juga menjadi salah satu kesenangan saat bepergian." },
      { japanese: <>富士山の近くにある河口湖では、湖の向こうに山が見える風景が人気です。晴れた日には、湖に映る山の姿を写真に撮ることができます。湖の周りには散歩を楽しめる場所や、景色を見ながら休めるカフェもあります。季節によって緑や紅葉、雪など、違う色の風景が楽しめます。</>,
        romaji: "Fujisan no chikaku ni aru Kawaguchiko de wa, mizuumi no mukou ni yama ga mieru fuukei ga ninki desu. Hareta hi ni wa, mizuumi ni utsuru yama no sugata o shashin ni toru koto ga dekimasu. Mizuumi no mawari ni wa sanpo o tanoshimeru basho ya, keshiki o minagara yasumeru kafe mo arimasu. Kisetsu ni yotte midori ya kouyou, yuki nado, chigau iro no fuukei ga tanoshimemasu.", translation: "Di Danau Kawaguchi dekat Gunung Fuji, pemandangan gunung yang terlihat di seberang danau sangat populer. Pada hari cerah, pengunjung bisa memotret bayangan gunung yang terpantul di danau. Di sekitar danau terdapat tempat untuk berjalan-jalan dan kafe untuk beristirahat sambil menikmati pemandangan. Setiap musim menghadirkan warna yang berbeda, seperti hijau, dedaunan musim gugur, atau salju." },
      { japanese: <>奈良公園は、歴史ある寺や神社、広々とした緑地を楽しめる観光地です。公園の周辺には歴史的な建物も多く、ゆっくり散策しながら訪れることができます。鹿を見ることもできますが、食べ物を勝手にあげず、案内に従って見学しましょう。旅行の前に、アクセスや見ごろ、営業時間などを公式サイトで確認しておくと安心です。</>,
        romaji: "Nara kouen wa, rekishi aru tera ya jinja, hirobiro to shita ryokuchi o tanoshimeru kankouchi desu. Kouen no shuuhen ni wa rekishiteki na tatemono mo ooku, yukkuri sansaku shinagara otozureru koto ga dekimasu. Shika o miru koto mo dekimasu ga, tabemono o katte ni agezu, annai ni shitagatte kengaku shimashou. Ryokou no mae ni, akusesu ya migoro, eigyou jikan nado o koushiki saito de kakunin shite oku to anshin desu.", translation: "Taman Nara adalah tujuan wisata tempat pengunjung dapat menikmati kuil Buddha bersejarah, kuil Shinto, dan area hijau yang luas. Di sekitar taman juga terdapat banyak bangunan bersejarah yang dapat dikunjungi sambil berjalan santai. Ada juga rusa yang bisa dilihat, tetapi jangan memberi makanan sembarangan dan ikuti petunjuk yang tersedia. Sebelum bepergian, sebaiknya periksa akses, waktu terbaik berkunjung, dan jam operasional melalui situs resmi." },
    ],
  },
  vocabRows: [
    ["旅行先", "りょこうさき · ryokousaki", "Tujuan perjalanan"],
    ["観光地", "かんこうち · kankouchi", "Tempat wisata"],
    ["名所", "めいしょ · meisho", "Tempat terkenal; objek wisata"],
    ["名物", "めいぶつ · meibutsu", "Makanan atau produk khas suatu daerah"],
    ["旅", "たび · tabi", "Perjalanan"],
    ["目的地", "もくてきち · mokutekichi", "Tempat tujuan"],
    ["アクセス", "アクセス · akusesu", "Akses; cara menuju tempat"],
    ["見どころ", "みどころ · midokoro", "Hal menarik yang patut dilihat"],
    ["現地", "げんち · genchi", "Tempat setempat; lokasi tujuan"],
    ["観光客", "かんこうきゃく · kankoukyaku", "Wisatawan"],
    ["火山", "かざん · kazan", "Gunung berapi"],
    ["噴煙", "ふんえん · fun'en", "Asap atau kepulan dari gunung berapi"],
    ["桜島", "さくらじま · Sakurajima", "Sakurajima"],
    ["湾", "わん · wan", "Teluk"],
    ["港", "みなと · minato", "Pelabuhan"],
    ["フェリー", "フェリー · ferii", "Feri"],
    ["展望台", "てんぼうだい · tenboudai", "Dek observasi; gardu pandang"],
    ["絶景", "ぜっけい · zekkei", "Pemandangan yang sangat indah"],
    ["風景", "ふうけい · fuukei", "Pemandangan; lanskap"],
    ["眺める", "ながめる · nagameru", "Memandang; menikmati pemandangan"],
    ["訪れる", "おとずれる · otozureru", "Mengunjungi"],
    ["各地", "かくち · kakuchi", "Berbagai daerah"],
    ["緑", "みどり · midori", "Warna hijau"],
    ["黄色", "きいろ · kiiro", "Warna kuning"],
    ["湖", "みずうみ · mizuumi", "Danau"],
    ["雲", "くも · kumo", "Awan"],
    ["空港", "くうこう · kuukou", "Bandara"],
    ["昔", "むかし · mukashi", "Dahulu; zaman dulu"],
    ["石炭", "せきたん · sekitan", "Batu bara"],
    ["暖かい", "あたたかい · atatakai", "Hangat"],
    ["かき氷", "かきごおり · kakigoori", "Es serut"],
    ["しろくま", "しろくま · shirokuma", "Es serut khas Kagoshima dengan susu dan buah"],
    ["砂風呂", "すなぶろ · sunaburo", "Pemandian pasir hangat"],
    ["体験する", "たいけんする · taiken suru", "Mencoba; mengalami secara langsung"],
    ["挑戦する", "ちょうせんする · chousen suru", "Mencoba tantangan"],
    ["興味", "きょうみ · kyoumi", "Minat; ketertarikan"],
    ["日帰り", "ひがえり · higaeri", "Pergi dan pulang pada hari yang sama"],
    ["上旬", "じょうじゅん · joujun", "Awal bulan"],
    ["下旬", "げじゅん · gejun", "Akhir bulan"],
    ["見ごろ", "みごろ · migoro", "Waktu terbaik untuk melihat sesuatu"],
    ["季節", "きせつ · kisetsu", "Musim"],
    ["写真映え", "しゃしんばえ · shashinbae", "Bagus untuk difoto; fotogenik"],
    ["移動する", "いどうする · idou suru", "Berpindah; melakukan perjalanan"],
    ["予約する", "よやくする · yoyaku suru", "Memesan; melakukan reservasi"],
    ["開花", "かいか · kaika", "Mekarnya bunga"],
  ],
  kanjiWords: [
    ["湖", "みずうみ · mizuumi", "Danau"],
    ["雲", "くも · kumo", "Awan"],
    ["空港", "くうこう · kuukou", "Bandara"],
    ["各地", "かくち · kakuchi", "Berbagai daerah"],
    ["緑", "みどり · midori", "Warna hijau"],
    ["黄色", "きいろ · kiiro", "Warna kuning"],
    ["昔", "むかし · mukashi", "Dahulu; zaman dulu"],
    ["かき氷", "かきごおり · kakigoori", "Es serut"],
    ["石炭", "せきたん · sekitan", "Batu bara"],
    ["暖かい", "あたたかい · atatakai", "Hangat"],
    ["訪れる", "おとずれる · otozureru", "Mengunjungi"],
  ],
  grammarNotes: [
    {
      title: "01 · Menghubungkan kalimat dalam tulisan",
      pattern: "Pangkal kata kerja bentuk ます (hapus ます) + 、",
      example: <>湖の周りを歩き、美しい景色を楽しみました。<br />公園には花が咲き、たくさんの人が訪れます。</>, romaji: "Mizuumi no mawari o aruki, utsukushii keshiki o tanoshimimashita. / Kouen ni wa hana ga saki, takusan no hito ga otozuremasu.",
      note: "Bentuk ini disebut 連用中止 dan sering digunakan dalam tulisan untuk menghubungkan dua kejadian atau informasi. Bentuknya berasal dari kata kerja bentuk ます yang dihapus ます: 歩きます → 歩き、咲きます → 咲き. Dalam percakapan sehari-hari, bentuk て lebih sering digunakan. Untuk kata kerja seperti 見ます atau 来ます yang pangkalnya hanya satu bunyi, bentuk て biasanya lebih alami: 見て、来て.",
    },
    {
      title: "02 · Menyatakan hubungan dua kata benda dengan partikel",
      pattern: "N1 + partikel (から／まで／で／へ／と) + の + N2",
      example: <>鹿児島港からのフェリーは便利です。<br />公園へのアクセスを調べました。<br />旅行での思い出を話しました。</>, romaji: "Kagoshima kou kara no ferii wa benri desu. / Kouen e no akusesu o shirabemashita. / Ryokou de no omoide o hanashimashita.",
      note: "Partikel dapat diletakkan sebelum の untuk menjelaskan hubungan antara dua kata benda secara ringkas. Contohnya 公園へアクセスする dapat diubah menjadi 公園へのアクセス. Pola ini dapat digunakan dengan から、まで、で、へ、dan と. Jangan menambahkan partikel に atau を tepat sebelum の dalam pola ini.",
    },
    {
      title: "03 · Membicarakan sesuatu yang ingin dicoba",
      pattern: "V-て + みたい",
      example: <>桜島を見てみたいです。<br />鹿児島の名物を食べてみたいです。<br />フェリーに乗ってみたいです。</>, romaji: "Sakurajima o mite mitai desu. / Kagoshima no meibutsu o tabete mitai desu. / Ferii ni notte mitai desu.",
      note: "V-てみる berarti mencoba melakukan sesuatu untuk mengetahui atau merasakan hasilnya. Jika ingin menyatakan keinginan untuk mencoba, gunakan V-てみたい. Pola ini berbeda dengan V-たい yang menyatakan keinginan melakukan tindakan secara umum. Contoh: 食べたい (ingin makan) dan 食べてみたい (ingin mencoba mencicipinya).",
    },
    {
      title: "04 · Menyampaikan rencana berdasarkan suatu syarat",
      pattern: "もし + V-ば／イA-ければ／ナA・N + なら",
      example: <>もし時間とお金があれば、鹿児島に行ってみたいです。<br />天気がよければ、展望台にも行きたいです。<br />休みなら、湖の周りを歩きたいです。</>, romaji: "Moshi jikan to okane ga areba, Kagoshima ni itte mitai desu. / Tenki ga yokereba, tenboudai ni mo ikitai desu. / Yasumi nara, mizuumi no mawari o arukitai desu.",
      note: "Pola ini digunakan untuk membicarakan kemungkinan atau rencana jika suatu syarat terpenuhi. Kata kerja bentuk ば dibuat dari bentuk kamus: 行く → 行けば, ある → あれば. Kata sifat い berubah menjadi ければ: よい → よければ. Untuk kata benda dan kata sifat な, gunakan なら: 休みなら、元気なら. もし dapat ditambahkan untuk menegaskan makna “kalau”.",
    },
  ],
  writingPractice: {
    title: "Menulis rencana perjalanan yang ingin dilakukan",
    instruction: "Pilih satu tempat yang ingin kamu kunjungi di Jepang atau negara lain. Tulis 6–8 kalimat dalam bahasa Jepang tentang lokasi, alasan memilihnya, tiga hal yang ingin dilihat atau dicoba, cara menuju tempat itu jika kamu mengetahuinya, dan kapan ingin berkunjung. Gunakan V-てみたい dan satu kalimat bersyarat. Tempat rekaan juga boleh.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>いつか鹿児島に行ってみたいです。桜島の景色を見てみたいんです。鹿児島港からフェリーに乗って、海の上から火山を眺めたいです。それから、町でしろくまを食べてみたいです。もし時間があれば、ほかの観光地にも訪れたいです。</>,
    romaji: "Itsuka Kagoshima ni itte mitai desu. Sakurajima no keshiki o mite mitai n desu. Kagoshima kou kara ferii ni notte, umi no ue kara kazan o nagametai desu. Sorekara, machi de shirokuma o tabete mitai desu. Moshi jikan ga areba, hoka no kankouchi ni mo otozuretai desu.",
    exampleTranslation: "Suatu hari nanti, saya ingin pergi ke Kagoshima. Saya ingin melihat pemandangan Sakurajima. Saya ingin naik feri dari Pelabuhan Kagoshima dan memandang gunung berapi dari atas laut. Setelah itu, saya ingin mencoba shirokuma di kota. Kalau ada waktu, saya juga ingin mengunjungi tempat wisata lainnya.",
    placeholder: "いつか＿＿に行ってみたいです。＿＿を見てみたいんです。それから、＿＿も体験してみたいです。もし時間があれば、＿＿...",
  },
  simulations: [
    {
      title: "01 · Memahami vlog perjalanan",
      heading: "Menangkap informasi utama dari video",
      prompt: "Dalam sebuah vlog, pembuat video memperlihatkan gunung berapi di seberang laut, lalu mengatakan bahwa ia ingin melihat pemandangan itu secara langsung. Apa tempat yang kemungkinan sedang dibicarakan?",
      japanese: <>海の向こうに火山が見えます。</>,
      translation: "Gunung berapi terlihat di seberang laut.",
      options: [
        { key: "a", label: "Sakurajima di Kagoshima.", meaning: "Sakurajima adalah gunung berapi yang dapat dilihat dari kawasan Kota Kagoshima di seberang teluk." },
        { key: "b", label: "Bandara di tengah kota.", meaning: "Petunjuknya adalah gunung berapi dan pemandangan laut, bukan fasilitas bandara." },
        { key: "c", label: "Pusat perbelanjaan bawah tanah.", meaning: "Tidak ada petunjuk tentang pusat perbelanjaan." },
      ],
      answer: "a",
      explanation: "Untuk memahami vlog, tangkap kata kunci seperti nama daerah, pemandangan, makanan khas, dan kegiatan yang ingin dilakukan.",
    },
    {
      title: "02 · Membaca artikel perjalanan",
      heading: "Menentukan waktu terbaik untuk berkunjung",
      prompt: "Artikel menyebutkan bahwa bunga tertentu paling indah pada akhir April sampai awal Mei. Informasi apa yang perlu kamu periksa sebelum menentukan tanggal perjalanan?",
      japanese: <>花の見ごろを確認してから、予定を立てます。</>,
      translation: "Saya akan memeriksa waktu terbaik melihat bunga sebelum menyusun rencana.",
      options: [
        { key: "a", label: "Perkiraan waktu bunga mekar dan informasi akses terbaru.", meaning: "Kedua hal ini membantu memilih waktu dan mengatur perjalanan." },
        { key: "b", label: "Warna pakaian penulis artikel.", meaning: "Informasi itu tidak membantu menentukan waktu berkunjung." },
        { key: "c", label: "Jumlah komentar di media sosial saja.", meaning: "Komentar tidak cukup untuk memastikan waktu terbaik melihat bunga." },
      ],
      answer: "a",
      explanation: "Gunakan informasi utama dari artikel, lalu periksa jadwal dan akses melalui sumber resmi sebelum bepergian.",
    },
    {
      title: "03 · Menjelaskan tempat yang ingin dikunjungi",
      heading: "Memberi alasan dan kegiatan yang ingin dicoba",
      prompt: "Temanmu bertanya mengapa kamu ingin pergi ke Kagoshima. Jawaban mana yang paling terperinci dan alami?",
      japanese: <>桜島の景色を見て、地元の名物も食べてみたいんです。</>,
      translation: "Saya ingin melihat pemandangan Sakurajima dan mencoba makanan khas setempat.",
      options: [
        { key: "a", label: "鹿児島です。", meaning: "Hanya menyebut nama tempat, belum menjelaskan alasan." },
        { key: "b", label: "桜島の景色を見て、地元の名物も食べてみたいんです。", meaning: "Menyebutkan tempat yang ingin dilihat dan kegiatan yang ingin dicoba." },
        { key: "c", label: "旅行はあまり好きではありません。", meaning: "Kalimat ini justru menyatakan tidak terlalu suka bepergian." },
      ],
      answer: "b",
      explanation: "Saat menjelaskan destinasi, sebutkan tempat, daya tarik, dan pengalaman yang ingin kamu coba.",
    },
    {
      title: "04 · Memahami aturan kunjungan",
      heading: "Memilih informasi keselamatan yang tepat",
      prompt: "Kamu membaca bahwa beberapa area di sekitar gunung berapi dibatasi. Apa tindakan yang tepat saat berkunjung?",
      japanese: <>現地の案内を確認して、立ち入りが制限された場所には入りません。</>,
      translation: "Saya akan memeriksa petunjuk setempat dan tidak memasuki area yang dibatasi.",
      options: [
        { key: "a", label: "Mengikuti petunjuk resmi dan tetap berada di area wisata yang dibuka.", meaning: "Patuhi pembatasan dan informasi dari petugas setempat." },
        { key: "b", label: "Mengabaikan tanda larangan karena ingin mengambil foto.", meaning: "Tanda pembatasan dibuat demi keselamatan pengunjung." },
        { key: "c", label: "Mengikuti jalur yang tidak diketahui.", meaning: "Jangan memasuki area yang tidak diizinkan." },
      ],
      answer: "a",
      explanation: "Untuk destinasi alam yang memiliki risiko, ikuti arahan resmi dan jangan masuk ke area yang ditutup.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「名所」 dalam artikel perjalanan?</>, options: [{ key: "a", label: "Tempat terkenal atau objek wisata." }, { key: "b", label: "Tiket perjalanan." }, { key: "c", label: "Jadwal keberangkatan." }], answer: "a", explanation: <>名所 adalah tempat yang terkenal dan sering dikunjungi, misalnya objek wisata atau tempat bersejarah.</> },
    { prompt: <>Apa arti 「湖」?</>, options: [{ key: "a", label: "Danau" }, { key: "b", label: "Awan" }, { key: "c", label: "Pelabuhan" }], answer: "a", explanation: <>湖 dibaca みずうみ dan berarti danau.</> },
    { prompt: <>Dalam pola 「公園へのアクセス」, apa fungsi partikel へ sebelum の?</>, options: [{ key: "a", label: "Menunjukkan arah atau tujuan yang berhubungan dengan kata benda berikutnya." }, { key: "b", label: "Menunjukkan waktu lampau." }, { key: "c", label: "Menyatakan larangan." }], answer: "a", explanation: <>公園へのアクセス berarti akses menuju taman. Partikel へ dapat diletakkan sebelum の dalam pola N1 + partikel + の + N2.</> },
    { prompt: <>Apa nuansa 「食べてみたい」 dibandingkan 「食べたい」?</>, options: [{ key: "a", label: "Ingin mencoba mencicipi." }, { key: "b", label: "Sudah selesai makan." }, { key: "c", label: "Tidak boleh makan." }], answer: "a", explanation: <>V-てみたい menyatakan keinginan untuk mencoba suatu tindakan atau pengalaman.</> },
    { prompt: <>Pilih bentuk ば yang benar dari 「行く」.</>, options: [{ key: "a", label: <>行けば</> }, { key: "b", label: <>行くば</> }, { key: "c", label: <>行きれば</> }], answer: "a", explanation: <>行く berubah menjadi 行けば untuk bentuk syarat ば.</> },
    { prompt: <>Kalimat 「もし時間があれば、旅行に行きたいです」 berarti ...</>, options: [{ key: "a", label: "Kalau ada waktu, saya ingin bepergian." }, { key: "b", label: "Karena tidak ada waktu, saya pulang." }, { key: "c", label: "Saya sudah melakukan perjalanan." }], answer: "a", explanation: <>もし〜ば menyatakan kemungkinan atau rencana dengan syarat tertentu.</> },
  ],
  quizQuestions: [
    { prompt: <>Apa yang dimaksud 「見ごろ」?</>, options: [{ key: "a", label: "Waktu terbaik untuk melihat sesuatu." }, { key: "b", label: "Tempat untuk membeli tiket." }, { key: "c", label: "Jalan menuju bandara." }], answer: "a", explanation: <>見ごろ adalah waktu ketika sesuatu, misalnya bunga atau pemandangan, berada pada kondisi terbaik untuk dilihat.</> },
    { prompt: <>Pilih kalimat yang menggunakan bentuk 連用中止 dengan tepat.</>, options: [{ key: "a", label: <>湖の周りを歩き、美しい景色を楽しみました。</> }, { key: "b", label: <>湖の周りを歩きます、美しい景色を楽しみました。</> }, { key: "c", label: <>湖の周りを歩く、美しい景色を楽しみました。</> }], answer: "a", explanation: <>歩き berasal dari pangkal bentuk ます 歩きます setelah ます dihapus, lalu menghubungkan dua informasi dalam gaya tulisan.</> },
    { prompt: <>Manakah bentuk yang setara dengan 「公園へアクセスする」?</>, options: [{ key: "a", label: <>公園へのアクセス</> }, { key: "b", label: <>公園にのアクセス</> }, { key: "c", label: <>公園をのアクセス</> }], answer: "a", explanation: <>Partikel へ dapat digunakan sebelum の untuk membuat hubungan kata benda yang ringkas.</> },
    { prompt: <>Pilih ungkapan yang menyatakan ingin mencoba naik feri.</>, options: [{ key: "a", label: <>フェリーに乗ってみたいです。</> }, { key: "b", label: <>フェリーに乗ってしまいました。</> }, { key: "c", label: <>フェリーに乗らなければなりません。</> }], answer: "a", explanation: <>乗ってみたい berasal dari 乗る → 乗ってみる → 乗ってみたい.</> },
    { prompt: <>Pilih bentuk yang tepat untuk mengatakan “Kalau cuacanya bagus, saya ingin pergi ke danau.”</>, options: [{ key: "a", label: <>天気がよければ、湖に行きたいです。</> }, { key: "b", label: <>天気がよいば、湖に行きたいです。</> }, { key: "c", label: <>天気がよくば、湖に行きたいです。</> }], answer: "a", explanation: <>Kata sifat い よい berubah menjadi よければ dalam pola syarat ば.</> },
    { prompt: <>Apa yang sebaiknya dilakukan sebelum mengunjungi tempat wisata dengan area terbatas?</>, options: [{ key: "a", label: "Memeriksa petunjuk resmi dan mengikuti pembatasan setempat." }, { key: "b", label: "Mengabaikan papan informasi." }, { key: "c", label: "Masuk melalui jalur yang tidak dibuka." }], answer: "a", explanation: <>Periksa informasi resmi dan ikuti arahan keselamatan di lokasi wisata.</> },
  ],
};

async function IrodoriPreIntermediateLessonFifteenContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonFifteenPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonFifteenContent />
    </Suspense>
  );
}
