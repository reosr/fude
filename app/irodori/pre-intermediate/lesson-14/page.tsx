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
  lessonId: "preintermediate-14",
  number: 14,
  title: "Saya sedang menghadapi masalah dengan teman.",
  japaneseTitle: "友人のことで悩んでいます",
  description: "Memahami keluhan ringan dari teman, menceritakan karakter orang terdekat, membicarakan masalah hubungan dengan tenang, memberi saran yang spesifik, dan memahami tulisan konsultasi tentang kehidupan bersama.",
  emblem: "悩",
  tags: ["Memahami keluhan teman", "Menceritakan karakter seseorang", "Berkonsultasi dan memberi saran"],
  canDos: [
    { id: "understand-small-troubles", source: "TARGET KOMUNIKASI 45 · A2", text: "Mendengarkan cerita teman tentang kesulitan kecil dalam hubungan sehari-hari dan memahami inti masalah yang sedang dihadapi." },
    { id: "describe-close-person", source: "TARGET KOMUNIKASI 46 · B1", text: "Menceritakan orang yang dekat dengan diri sendiri secara cukup terperinci, termasuk karakter, kebiasaan, dan bagaimana mulai mengenalnya." },
    { id: "consult-and-advise", source: "TARGET KOMUNIKASI 47 · B1", text: "Berkonsultasi dengan teman tentang masalah hubungan, mendengarkan sudut pandang yang berbeda, lalu memberi saran konkret beserta alasannya." },
    { id: "read-relationship-post", source: "TARGET KOMUNIKASI 48 · B1", text: "Membaca tulisan konsultasi tentang hubungan antarmanusia dan memahami garis besar masalah, latar belakang, serta saran yang diberikan." },
  ],
  conversations: [
    {
      title: "Mendengarkan keluhan tentang kebiasaan teman",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "yui", japanese: <>最近、友だちのことでちょっと困っているんです。</>, romaji: "Saikin, tomodachi no koto de chotto komatte iru n desu.", translation: "Akhir-akhir ini aku sedikit kesulitan menghadapi seorang teman.", audioFileName: "irodori-preintermediate-14-u001.mp3" },
        { speakerId: "akiko", japanese: <>そうなんですか。何があったんですか。</>, romaji: "Sou nan desu ka. Nani ga atta n desu ka?", translation: "Oh, begitu. Ada apa memangnya?", audioFileName: "irodori-preintermediate-14-u002.mp3" },
        { speakerId: "yui", japanese: <>その友だちは、いつも高いレストランに行きたがるんですよ。私は、もう少し安い店がいいんです。</>, romaji: "Sono tomodachi wa, itsumo takai resutoran ni ikitagaru n desu yo. Watashi wa, mou sukoshi yasui mise ga ii n desu.", translation: "Temanku itu selalu ingin pergi ke restoran mahal. Aku lebih suka tempat yang sedikit lebih murah.", audioFileName: "irodori-preintermediate-14-u003.mp3" },
        { speakerId: "akiko", japanese: <>金銭感覚が少し違うんですね。</>, romaji: "Kinsenkankaku ga sukoshi chigau n desu ne.", translation: "Berarti cara kalian memandang pengeluaran sedikit berbeda, ya.", audioFileName: "irodori-preintermediate-14-u004.mp3" },
        { speakerId: "yui", japanese: <>はい。断ると、悪い気がしてしまって……。</>, romaji: "Hai. Kotowaru to, warui ki ga shite shimatte...", translation: "Iya. Kalau menolak, aku jadi merasa tidak enak hati...", audioFileName: "irodori-preintermediate-14-u005.mp3" },
        { speakerId: "akiko", japanese: <>予算のことを、先に伝えてみたらどうですか。「今月は少し節約したい」と言えば、わかってくれるかもしれません。</>, romaji: "Yosan no koto o, saki ni tsutaete mitara dou desu ka? 'Kongetsu wa sukoshi setsuyaku shitai' to ieba, wakatte kureru kamoshiremasen.", translation: "Bagaimana kalau kamu menyampaikan batas anggaran sejak awal? Kalau bilang, “Bulan ini aku ingin sedikit berhemat,” mungkin dia akan mengerti.", audioFileName: "irodori-preintermediate-14-u006.mp3" },
      ],
    },
    {
      title: "Membicarakan teman yang sulit diajak berdiskusi",
      speakers: [sota, kenji],
      utterances: [
        { speakerId: "sota", japanese: <>会議で、同僚の話が長くて困っているんです。</>, romaji: "Kaigi de, douryou no hanashi ga nagakute komatte iru n desu.", translation: "Saat rapat, aku kesulitan karena rekan kerjaku berbicara terlalu panjang.", audioFileName: "irodori-preintermediate-14-u007.mp3" },
        { speakerId: "kenji", japanese: <>毎回、長く話すんですか。</>, romaji: "Maikai, nagaku hanasu n desu ka?", translation: "Apakah dia berbicara panjang setiap kali rapat?", audioFileName: "irodori-preintermediate-14-u008.mp3" },
        { speakerId: "sota", japanese: <>そうなんです。話が別のテーマに変わることもあるのに、なかなか終わらないんですよ。</>, romaji: "Sou nan desu. Hanashi ga betsu no teema ni kawaru koto mo aru noni, nakanaka owaranai n desu yo.", translation: "Iya. Padahal terkadang pembicaraannya sudah beralih ke topik lain, tetapi sulit sekali selesai.", audioFileName: "irodori-preintermediate-14-u009.mp3" },
        { speakerId: "kenji", japanese: <>それは大変ですね。会議の前に、話し合う順番と時間を決めておくのはどうですか。</>, romaji: "Sore wa taihen desu ne. Kaigi no mae ni, hanashiau junban to jikan o kimete oku no wa dou desu ka?", translation: "Wah, merepotkan juga. Bagaimana kalau sebelum rapat kalian menentukan urutan pembahasan dan waktunya?", audioFileName: "irodori-preintermediate-14-u010.mp3" },
        { speakerId: "sota", japanese: <>いいですね。話が長くなったときは、どう言えばいいでしょう。</>, romaji: "Ii desu ne. Hanashi ga nagaku natta toki wa, dou ieba ii deshou?", translation: "Ide bagus. Kalau pembicaraannya mulai terlalu panjang, sebaiknya aku mengatakan apa?", audioFileName: "irodori-preintermediate-14-u011.mp3" },
        { speakerId: "kenji", japanese: <>「すみません。次の議題に進んでもいいですか」と、丁寧に言ってみたらどうですか。</>, romaji: "Sumimasen. Tsugi no gidai ni susunde mo ii desu ka, to teinei ni itte mitara dou desu ka?", translation: "Bagaimana kalau kamu mencoba mengatakan dengan sopan, “Maaf, bolehkah kita lanjut ke agenda berikutnya?”", audioFileName: "irodori-preintermediate-14-u012.mp3" },
      ],
    },
    {
      title: "Menceritakan orang yang penting bagi diri sendiri",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "akiko", japanese: <>ユイさんにとって、大切な友だちはどんな人ですか。</>, romaji: "Yui-san ni totte, taisetsu na tomodachi wa donna hito desu ka?", translation: "Bagi Yui, teman yang penting itu orang yang seperti apa?", audioFileName: "irodori-preintermediate-14-u013.mp3" },
        { speakerId: "yui", japanese: <>高校のときに知り合ったリナさんです。とても社交的で、好奇心が強い人なんです。</>, romaji: "Koukou no toki ni shiriatta Rina-san desu. Totemo shakouteki de, koukishin ga tsuyoi hito nan desu.", translation: "Dia Rina, yang kukenal saat SMA. Dia sangat mudah bergaul dan rasa ingin tahunya tinggi.", audioFileName: "irodori-preintermediate-14-u014.mp3" },
        { speakerId: "akiko", japanese: <>どんなところがすてきだと思いますか。</>, romaji: "Donna tokoro ga suteki da to omoimasu ka?", translation: "Menurutmu, apa hal yang menarik dari dirinya?", audioFileName: "irodori-preintermediate-14-u015.mp3" },
        { speakerId: "yui", japanese: <>だれとでもすぐに話せるところです。それに、困っている人を見ると、いつも声をかけてくれます。</>, romaji: "Dare to demo sugu ni hanaseru tokoro desu. Sore ni, komatte iru hito o miru to, itsumo koe o kakete kuremasu.", translation: "Dia bisa langsung berbicara dengan siapa saja. Selain itu, setiap melihat orang yang kesulitan, dia selalu menyapanya.", audioFileName: "irodori-preintermediate-14-u016.mp3" },
        { speakerId: "akiko", japanese: <>いい友だちですね。少し苦手なところもありますか。</>, romaji: "Ii tomodachi desu ne. Sukoshi nigate na tokoro mo arimasu ka?", translation: "Teman yang baik, ya. Apakah ada sisi dirinya yang sedikit kurang kamu sukai?", audioFileName: "irodori-preintermediate-14-u017.mp3" },
        { speakerId: "yui", japanese: <>そうですね。少しせっかちなところがあります。でも、相手のことをよく考えてくれる、大切な親友です。</>, romaji: "Sou desu ne. Sukoshi sekkachi na tokoro ga arimasu. Demo, aite no koto o yoku kangaete kureru, taisetsu na shin'yuu desu.", translation: "Hmm, dia punya sisi agak tidak sabaran. Namun, dia selalu memikirkan orang lain dan merupakan sahabat yang sangat berarti bagiku.", audioFileName: "irodori-preintermediate-14-u018.mp3" },
      ],
    },
    {
      title: "Berkonsultasi tentang teman satu kelompok",
      speakers: [sota, kenji],
      utterances: [
        { speakerId: "sota", japanese: <>実は、グループの友だちのことで悩んでいるんです。</>, romaji: "Jitsu wa, guruupu no tomodachi no koto de nayande iru n desu.", translation: "Sebenarnya, aku sedang memikirkan masalah dengan teman satu kelompok.", audioFileName: "irodori-preintermediate-14-u019.mp3" },
        { speakerId: "kenji", japanese: <>どうしたんですか。</>, romaji: "Dou shita n desu ka?", translation: "Ada masalah apa?", audioFileName: "irodori-preintermediate-14-u020.mp3" },
        { speakerId: "sota", japanese: <>メッセージを送っても、返事が来ないことが多いんです。締め切りが近いのに、担当の部分がまだできていません。</>, romaji: "Messeeji o okutte mo, henji ga konai koto ga ooi n desu. Shimekiri ga chikai noni, tantou no bubun ga mada dekite imasen.", translation: "Aku sering tidak mendapat balasan meskipun sudah mengirim pesan. Padahal tenggatnya sudah dekat, tetapi bagian yang menjadi tanggung jawabnya belum selesai.", audioFileName: "irodori-preintermediate-14-u021.mp3" },
        { speakerId: "kenji", japanese: <>それは心配ですね。まず、相手と一対一で話してみたらどうですか。</>, romaji: "Sore wa shinpai desu ne. Mazu, aite to ichitaiichi de hanashite mitara dou desu ka?", translation: "Itu memang mengkhawatirkan. Bagaimana kalau pertama-tama kamu mencoba berbicara berdua dengannya?", audioFileName: "irodori-preintermediate-14-u022.mp3" },
        { speakerId: "sota", japanese: <>何を話せばいいですか。</>, romaji: "Nani o hanaseba ii desu ka?", translation: "Apa yang sebaiknya aku bicarakan?", audioFileName: "irodori-preintermediate-14-u023.mp3" },
        { speakerId: "kenji", japanese: <>困っていることを落ち着いて伝えて、いつまでにできそうか聞くといいと思います。必要なら、仕事を分け直すことも相談してみましょう。</>, romaji: "Komatte iru koto o ochitsuite tsutaete, itsu made ni dekisou ka kiku to ii to omoimasu. Hitsuyou nara, shigoto o wakerinaosu koto mo soudan shite mimashou.", translation: "Menurutku, sampaikan dengan tenang apa yang membuatmu kesulitan, lalu tanyakan kapan bagian itu kira-kira bisa selesai. Kalau perlu, diskusikan juga pembagian tugas ulang.", audioFileName: "irodori-preintermediate-14-u024.mp3" },
        { speakerId: "sota", japanese: <>そうですね。決めつけないで、まず本人の話を聞いてみます。</>, romaji: "Sou desu ne. Kimetsukenai de, mazu honnin no hanashi o kiite mimasu.", translation: "Benar juga. Aku tidak akan langsung berprasangka; pertama-tama aku akan mendengarkan penjelasannya.", audioFileName: "irodori-preintermediate-14-u025.mp3" },
      ],
    },
    {
      title: "Mencari jalan tengah saat berbagi tempat tinggal",
      speakers: [akiko, yui],
      utterances: [
        { speakerId: "akiko", japanese: <>ルームメイトのことで、ちょっと相談したいんですが。</>, romaji: "Ruumumeito no koto de, chotto soudan shitai n desu ga.", translation: "Aku ingin berkonsultasi sebentar tentang teman sekamar.", audioFileName: "irodori-preintermediate-14-u026.mp3" },
        { speakerId: "yui", japanese: <>何かあったんですか。</>, romaji: "Nanika atta n desu ka?", translation: "Ada masalah apa?", audioFileName: "irodori-preintermediate-14-u027.mp3" },
        { speakerId: "akiko", japanese: <>共有スペースの片づけを、いつも私がしているんです。相手は忙しいのに、私だけが気にしているようで……。</>, romaji: "Kyouyuu supeesu no katazuke o, itsumo watashi ga shite iru n desu. Aite wa isogashii noni, watashi dake ga ki ni shite iru you de...", translation: "Aku yang selalu merapikan area bersama. Teman sekamarku juga sibuk, tetapi rasanya hanya aku yang memperhatikan hal itu...", audioFileName: "irodori-preintermediate-14-u028.mp3" },
        { speakerId: "yui", japanese: <>一度、家事の分担について話し合ったほうがいいんじゃないですか。</>, romaji: "Ichido, kaji no buntan ni tsuite hanashiatta hou ga ii n ja nai desu ka?", translation: "Bagaimana kalau kalian sekali-sekali membicarakan pembagian pekerjaan rumah?", audioFileName: "irodori-preintermediate-14-u029.mp3" },
        { speakerId: "akiko", japanese: <>そうですね。曜日ごとに担当を決めれば、わかりやすいかもしれません。</>, romaji: "Sou desu ne. Youbi goto ni tantou o kimereba, wakariyasui kamoshiremasen.", translation: "Benar juga. Kalau menentukan penanggung jawab berdasarkan hari, mungkin akan lebih mudah dipahami.", audioFileName: "irodori-preintermediate-14-u030.mp3" },
        { speakerId: "yui", japanese: <>いいと思います。お互いの都合も聞きながら、無理のないルールを作ってみてください。</>, romaji: "Ii to omoimasu. Otagai no tsugou mo kikinagara, muri no nai ruuru o tsukutte mite kudasai.", translation: "Menurutku itu bagus. Sambil mempertimbangkan jadwal masing-masing, cobalah membuat aturan yang tidak memberatkan.", audioFileName: "irodori-preintermediate-14-u031.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Tentang masalah saat tinggal bersama",
    lead: "Bacalah sebuah tulisan konsultasi rekaan dan beberapa tanggapan. Perhatikan latar belakang, perilaku yang menjadi masalah, perasaan penulis, dan saran yang paling dapat dilakukan.",
    paragraphs: [
      { japanese: <>ルームシェアを始めて半年になります。ルームメイトとは、最初はとても仲良しでした。生活のリズムも似ていて、いっしょに食事をすることも多かったです。</>,
        romaji: "Ruumu shea o hajimete hantoshi ni narimasu. Ruumu meito to wa, saisho wa totemo nakayoshi deshita. Seikatsu no rizumu mo nite ite, issho ni shokuji o suru koto mo ookatta desu.", translation: "Sudah setengah tahun sejak saya mulai berbagi tempat tinggal. Awalnya, saya dan teman sekamar sangat akrab. Ritme kehidupan kami juga mirip dan kami sering makan bersama." },
      { japanese: <>でも、最近は少し困っています。相手は仕事が忙しいのに、使った食器を共有スペースに置いたままにすることがあります。ごみを出す日も忘れることがあり、結局、私が片づけることが多くなりました。何度か伝えたのに、あまり変わらないので、少し不満を感じています。</>,
        romaji: "Demo, saikin wa sukoshi komatte imasu. Aite wa shigoto ga isogashii noni, tsukatta shokki o kyouyuu supeesu ni oita mama ni suru koto ga arimasu. Gomi o dasu hi mo wasureru koto ga ari, kekkyoku, watashi ga katazukeru koto ga ooku narimashita. Nando ka tsutaeta noni, amari kawaranai node, sukoshi fuman o kanjite imasu.", translation: "Namun, akhir-akhir ini saya sedikit kesulitan. Meskipun teman sekamar saya sibuk bekerja, terkadang ia meninggalkan peralatan makan yang sudah dipakai di area bersama. Ia juga kadang lupa jadwal membuang sampah sehingga akhirnya saya lebih sering merapikannya. Saya sudah menyampaikan hal ini beberapa kali, tetapi tidak banyak berubah, jadi saya mulai merasa kurang puas." },
      { japanese: <>相手は悪い人ではありません。困ったときには助けてくれますし、普段は話しやすい人です。だから、強く注意して関係が悪くなるのは避けたいと思っています。でも、このまま何も言わないのもよくない気がします。どう話せばいいでしょうか。</>,
        romaji: "Aite wa warui hito de wa arimasen. Komatta toki ni wa tasukete kuremasu shi, fudan wa hanashiyasui hito desu. Dakara, tsuyoku chuui shite kankei ga waruku naru no wa saketai to omotte imasu. Demo, kono mama nani mo iwanai no mo yoku nai ki ga shimasu. Dou hanaseba ii deshou ka?", translation: "Teman sekamar saya bukan orang yang buruk. Saat saya kesulitan, ia membantu dan biasanya mudah diajak berbicara. Karena itu, saya tidak ingin menegurnya terlalu keras sampai hubungan kami memburuk. Namun, saya juga merasa tidak baik jika terus diam. Sebaiknya bagaimana saya membicarakan hal ini?" },
      { japanese: <>一つ目の返事では、相手を責める前に、自分が困っていることを具体的に伝えてみるよう勧めています。例えば、「食器が残っていると、次に使うときに困るんです」と説明できます。二つ目の返事では、家事の担当を曜日ごとに決めたり、共有スペースの使い方をいっしょに確認したりする方法を提案しています。</>,
        romaji: "Hitotsume no henji de wa, aite o semeru mae ni, jibun ga komatte iru koto o gutaiteki ni tsutaete miru you susumete imasu. Tatoeba, \"Shokki ga nokotte iru to, tsugi ni tsukau toki ni komaru n desu\" to setsumei dekimasu. Futatsume no henji de wa, kaji no tantou o youbi goto ni kimetari, kyouyuu supeesu no tsukaikata o issho ni kakunin shitari suru houhou o teian shite imasu.", translation: "Tanggapan pertama menyarankan agar penulis menjelaskan secara konkret apa yang membuatnya kesulitan sebelum menyalahkan temannya. Misalnya, “Kalau peralatan makan masih tertinggal, saya jadi kesulitan saat ingin menggunakannya.” Tanggapan kedua mengusulkan cara seperti menentukan penanggung jawab pekerjaan rumah berdasarkan hari atau meninjau bersama aturan penggunaan area bersama." },
    ],
  },
  vocabRows: [
    ["悩む", "なやむ · nayamu", "Merasa punya masalah; sedang memikirkan sesuatu"],
    ["悩み", "なやみ · nayami", "Masalah; kekhawatiran"],
    ["困る", "こまる · komaru", "Mengalami kesulitan"],
    ["困り事", "こまりごと · komarigoto", "Hal yang menjadi masalah"],
    ["相談する", "そうだんする · soudan suru", "Berkonsultasi"],
    ["相談相手", "そうだんあいて · soudan aite", "Orang tempat berkonsultasi"],
    ["愚痴", "ぐち · guchi", "Keluhan; curhat"],
    ["不満", "ふまん · fuman", "Ketidakpuasan"],
    ["仲良し", "なかよし · nakayoshi", "Akrab; teman dekat"],
    ["親友", "しんゆう · shin'yuu", "Sahabat dekat"],
    ["友人", "ゆうじん · yuujin", "Teman; kawan"],
    ["知り合う", "しりあう · shiriau", "Berkenalan"],
    ["気が合う", "きがあう · ki ga au", "Cocok; nyambung"],
    ["信頼する", "しんらいする · shinrai suru", "Memercayai"],
    ["性格", "せいかく · seikaku", "Kepribadian; sifat"],
    ["人柄", "ひとがら · hitogara", "Karakter seseorang"],
    ["社交的", "しゃこうてき · shakouteki", "Mudah bergaul"],
    ["親切", "しんせつ · shinsetsu", "Baik hati; suka menolong"],
    ["真面目", "まじめ · majime", "Serius; tekun"],
    ["几帳面", "きちょうめん · kichoumen", "Teliti; rapi"],
    ["好奇心", "こうきしん · koukishin", "Rasa ingin tahu"],
    ["積極的", "せっきょくてき · sekkyokuteki", "Aktif; proaktif"],
    ["頑固", "がんこ · ganko", "Keras kepala"],
    ["飽きっぽい", "あきっぽい · akippoi", "Mudah bosan"],
    ["自分勝手", "じぶんかって · jibunkatte", "Egois; hanya memikirkan diri sendiri"],
    ["優柔不断", "ゆうじゅうふだん · yuujuufudan", "Ragu-ragu; sulit mengambil keputusan"],
    ["せっかち", "せっかち · sekkachi", "Tidak sabaran; terburu-buru"],
    ["人見知り", "ひとみしり · hitomishiri", "Canggung dengan orang yang baru dikenal"],
    ["頼りになる", "たよりになる · tayori ni naru", "Bisa diandalkan"],
    ["放っておく", "ほうっておく · houtte oku", "Membiarkan; tidak ikut campur"],
    ["口出しする", "くちだしする · kuchidashi suru", "Ikut campur"],
    ["我慢する", "がまんする · gaman suru", "Bersabar; menahan diri"],
    ["はっきり", "はっきり · hakkiri", "Dengan jelas; terus terang"],
    ["金銭感覚", "きんせんかんかく · kinsenkankaku", "Cara memandang dan mengatur uang"],
    ["割り勘", "わりかん · warikan", "Patungan; bayar masing-masing"],
    ["共有スペース", "きょうゆうスペース · kyouyuu supeesu", "Area bersama"],
    ["ルームシェア", "ルームシェア · ruumu shea", "Berbagi tempat tinggal"],
    ["生活習慣", "せいかつしゅうかん · seikatsu shuukan", "Kebiasaan hidup sehari-hari"],
    ["家事", "かじ · kaji", "Pekerjaan rumah"],
    ["分担する", "ぶんたんする · buntan suru", "Membagi tugas atau tanggung jawab"],
    ["担当", "たんとう · tantou", "Penanggung jawab"],
    ["掲示板", "けいじばん · keijiban", "Papan diskusi; forum"],
    ["投稿する", "とうこうする · toukou suru", "Mengirim tulisan; mengunggah"],
    ["回答", "かいとう · kaitou", "Jawaban; tanggapan"],
    ["具体的", "ぐたいてき · gutaiteki", "Konkret; spesifik"],
  ],
  kanjiWords: [
    ["悩み", "なやみ · nayami", "Masalah; kekhawatiran"],
    ["相談", "そうだん · soudan", "Konsultasi"],
    ["親友", "しんゆう · shin'yuu", "Sahabat dekat"],
    ["性格", "せいかく · seikaku", "Kepribadian"],
    ["信頼", "しんらい · shinrai", "Kepercayaan"],
    ["不満", "ふまん · fuman", "Ketidakpuasan"],
    ["連絡", "れんらく · renraku", "Kontak; komunikasi"],
    ["生活", "せいかつ · seikatsu", "Kehidupan sehari-hari"],
    ["習慣", "しゅうかん · shuukan", "Kebiasaan"],
    ["具体的", "ぐたいてき · gutaiteki", "Konkret; spesifik"],
  ],
  grammarNotes: [
    {
      title: "01 · Menjelaskan sesuatu dari sudut pandang seseorang",
      pattern: "N + にとって",
      example: <>私にとって、リナさんは大切な親友です。<br />子どもにとって、家族の応援は大きな力になります。</>, romaji: "Watashi ni totte, Rina-san wa taisetsu na shin'yuu desu. / Kodomo ni totte, kazoku no ouen wa ookina chikara ni narimasu.",
      note: "Pola にとって menjelaskan bagaimana seseorang memandang sesuatu dari sudut pandangnya. Biasanya diikuti penilaian atau penjelasan tentang arti sesuatu bagi orang tersebut. Contoh: 私にとって (bagi saya), 友人にとって (bagi teman).",
    },
    {
      title: "02 · Menyebutkan salah satu sisi karakter seseorang",
      pattern: "ナA + なところがある ／ イA + いところがある",
      example: <>彼は少し頑固なところがあります。<br />彼女は飽きっぽいところがあります。</>, romaji: "Kare wa sukoshi ganko na tokoro ga arimasu. / Kanojo wa akippoi tokoro ga arimasu.",
      note: "Pola ini menyebutkan salah satu kecenderungan atau sisi kepribadian seseorang, tanpa menyimpulkan bahwa seluruh sifatnya hanya seperti itu. Misalnya, 頑固だ terdengar lebih tegas, sedangkan 頑固なところがある berarti ada sisi dirinya yang keras kepala.",
    },
    {
      title: "03 · Menyatakan hasil yang berlawanan dengan harapan",
      pattern: "Kalimat bentuk biasa + のに",
      example: <>何度も説明したのに、まだ伝わっていません。<br />仲がいいのに、最近はあまり話していません。</>, romaji: "Nando mo setsumei shita noni, mada tsutawatte imasen. / Naka ga ii noni, saikin wa amari hanashite imasen.",
      note: "のに menghubungkan dua keadaan yang hasilnya tidak sesuai dengan dugaan dari bagian pertama. Nuansanya dapat menunjukkan kekecewaan atau keheranan. Untuk kata benda dan kata sifat な, gunakan bentuk なのに.",
    },
    {
      title: "04 · Menunjukkan topik atau hal yang menjadi persoalan",
      pattern: "N + のことで",
      example: <>友だちのことで悩んでいます。<br />仕事のことで相談したいことがあります。</>, romaji: "Tomodachi no koto de nayande imasu. / Shigoto no koto de soudan shitai koto ga arimasu.",
      note: "のことで menunjukkan hal atau topik yang sedang dibicarakan, dikhawatirkan, atau menjadi sumber masalah. Pola ini dapat digunakan bersama 悩んでいる, 困っている, 心配している, dan 相談する.",
    },
    {
      title: "05 · Memberi saran dengan alasan atau cara yang konkret",
      pattern: "V-た + ほうがいい ／ V-てみたらどうですか",
      example: <>一度、落ち着いて話したほうがいいと思います。<br />担当を曜日ごとに決めてみたらどうですか。</>, romaji: "Ichido, ochitsuite hanashita hou ga ii to omoimasu. / Tantou o youbi goto ni kimete mitara dou desu ka?",
      note: "V-たほうがいい memberikan saran yang cukup langsung, sedangkan V-てみたらどうですか mengusulkan agar lawan bicara mencoba suatu tindakan. Sertakan alasan atau langkah yang jelas agar saran mudah diterapkan. Pilih ungkapan yang lembut saat membahas masalah pribadi.",
    },
  ],
  writingPractice: {
    title: "Menulis konsultasi dan saran untuk masalah sehari-hari",
    instruction: "Bayangkan ada masalah kecil dengan teman, rekan kelompok, atau teman sekamar. Tulis 5–7 kalimat dalam bahasa Jepang: jelaskan hubungan kalian, kejadian yang membuatmu kesulitan, perasaanmu, lalu satu pertanyaan konsultasi. Setelah itu tulis 3–4 kalimat saran yang konkret dan tidak menyalahkan. Gunakan situasi rekaan bila lebih nyaman.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>友だちのことで悩んでいます。グループで勉強するとき、いつも私が準備をしています。相手も忙しいのに、何も相談してくれません。一度、役割について話し合ったほうがいいと思います。いつ何をするか、いっしょに決めてみたらどうでしょうか。</>,
    romaji: "Tomodachi no koto de nayande imasu. Guruupu de benkyou suru toki, itsumo watashi ga junbi o shite imasu. Aite mo isogashii noni, nani mo soudan shite kuremasen. Ichido, yakuwari ni tsuite hanashiatta hou ga ii to omoimasu. Itsu nani o suru ka, issho ni kimete mitara dou deshou ka?",
    exampleTranslation: "Saya sedang menghadapi masalah dengan seorang teman. Saat belajar dalam kelompok, saya selalu menyiapkan semuanya. Padahal teman saya juga sibuk, tetapi dia tidak pernah membicarakan pembagian tugas dengan saya. Menurut saya, sebaiknya kami membicarakan peran masing-masing. Bagaimana kalau kami mencoba menentukan bersama siapa melakukan apa dan kapan?",
    placeholder: "友だちのことで悩んでいます。＿＿のとき、＿＿。一度、＿＿...",
  },
  simulations: [
    {
      title: "01 · Memahami keluhan",
      heading: "Menangkap inti masalah teman",
      prompt: "Temanmu berkata bahwa ia selalu diajak ke restoran mahal, sedangkan anggarannya terbatas. Apa inti masalah yang sedang ia ceritakan?",
      japanese: <>友だちは、金銭感覚が少し違うことに困っています。</>,
      translation: "Teman itu kesulitan karena cara pandang tentang uang mereka sedikit berbeda.",
      options: [
        { key: "a", label: "Mereka memiliki cara pandang tentang pengeluaran yang berbeda.", meaning: "Ini sesuai dengan keluhan tentang pilihan tempat makan dan anggaran." },
        { key: "b", label: "Mereka tidak tahu cara memesan makanan.", meaning: "Keluhan tersebut bukan tentang cara memesan makanan." },
        { key: "c", label: "Temannya tidak mau bertemu sama sekali.", meaning: "Tidak ada informasi bahwa temannya menolak bertemu." },
      ],
      answer: "a",
      explanation: "Dengarkan detail masalahnya: teman ingin pergi ke tempat mahal, sedangkan pembicara ingin menyesuaikan pengeluaran.",
    },
    {
      title: "02 · Menggambarkan karakter",
      heading: "Memilih ungkapan yang bernuansa tepat",
      prompt: "Kamu ingin mengatakan bahwa sahabatmu memiliki sisi yang kadang tidak sabaran, tetapi tidak ingin menggambarkan seluruh kepribadiannya secara mutlak. Ungkapan mana yang sesuai?",
      japanese: <>少しせっかちなところがあります。</>,
      translation: "Ada sisi dirinya yang sedikit tidak sabaran.",
      options: [
        { key: "a", label: "少しせっかちなところがあります。", meaning: "Ungkapan ini menggambarkan salah satu sisi atau kecenderungan karakter." },
        { key: "b", label: "いつも怒っています。", meaning: "Kalimat ini menyatakan bahwa orang tersebut selalu marah." },
        { key: "c", label: "ぜんぜん友だちではありません。", meaning: "Kalimat ini menyatakan bahwa mereka sama sekali bukan teman." },
      ],
      answer: "a",
      explanation: "ところがある membuat deskripsi karakter terdengar lebih bernuansa, bukan penilaian mutlak.",
    },
    {
      title: "03 · Memberi saran yang konkret",
      heading: "Memilih langkah yang bisa dilakukan",
      prompt: "Teman satu kelompokmu belum membalas pesan tentang tugas yang hampir tenggat. Saran mana yang paling membantu dan tidak langsung menyalahkan?",
      japanese: <>一対一で話して、いつまでにできるか聞いてみたらどうですか。</>,
      translation: "Bagaimana kalau berbicara empat mata dan menanyakan kapan tugas itu bisa diselesaikan?",
      options: [
        { key: "a", label: "Langsung memutuskan bahwa dia tidak peduli.", meaning: "Ini menyimpulkan niat orang lain tanpa mendengarkan penjelasannya." },
        { key: "b", label: "Berbicara langsung dengan tenang dan menyepakati waktu penyelesaian.", meaning: "Ini merupakan tindakan spesifik dan memberi kesempatan untuk memahami situasi." },
        { key: "c", label: "Menghapus namanya dari kelompok tanpa berdiskusi.", meaning: "Langkah ini terlalu jauh sebelum mencoba komunikasi yang jelas." },
      ],
      answer: "b",
      explanation: "Saran yang baik menyebut tindakan, waktu, dan tujuan yang dapat disepakati bersama.",
    },
    {
      title: "04 · Memahami tulisan konsultasi",
      heading: "Menemukan topik utama",
      prompt: "Dalam tulisan konsultasi, penulis merasa ia selalu membersihkan area bersama karena teman sekamarnya meninggalkan peralatan makan. Apa yang ingin ia konsultasikan?",
      japanese: <>家事の分担と、共有スペースの使い方について相談したいです。</>,
      translation: "Ia ingin berkonsultasi tentang pembagian pekerjaan rumah dan cara menggunakan area bersama.",
      options: [
        { key: "a", label: "Cara membagi pekerjaan rumah dan menjaga area bersama.", meaning: "Ini merangkum perilaku yang diceritakan dan masalah yang ingin diselesaikan." },
        { key: "b", label: "Cara mencari tempat tinggal yang lebih mahal.", meaning: "Tidak ada pembahasan tentang harga tempat tinggal." },
        { key: "c", label: "Cara memilih peralatan makan baru.", meaning: "Peralatan makan disebut sebagai bagian dari masalah kebersihan, bukan untuk dibeli." },
      ],
      answer: "a",
      explanation: "Cari hubungan antara latar belakang, kejadian, dan pertanyaan penulis; topiknya adalah pembagian tugas dan aturan bersama.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「愚痴」 dalam percakapan tentang masalah sehari-hari?</>, options: [{ key: "a", label: "Keluhan atau curhat" }, { key: "b", label: "Pujian resmi" }, { key: "c", label: "Janji pertemuan" }], answer: "a", explanation: <>愚痴 adalah keluhan yang disampaikan tentang sesuatu yang membuat seseorang kesal atau terbebani.</> },
    { prompt: <>Pola 「Nにとって」 digunakan untuk menjelaskan ...</>, options: [{ key: "a", label: "Sudut pandang atau arti sesuatu bagi seseorang." }, { key: "b", label: "Lokasi suatu benda." }, { key: "c", label: "Waktu kejadian." }], answer: "a", explanation: <>Nにとって berarti “bagi N” dan diikuti penilaian dari sudut pandang orang tersebut.</> },
    { prompt: <>Apa nuansa 「頑固なところがある」 dibandingkan 「頑固だ」?</>, options: [{ key: "a", label: "Memiliki sisi yang keras kepala, bukan menyimpulkan seluruh karakter." }, { key: "b", label: "Sama sekali tidak keras kepala." }, { key: "c", label: "Sedang berubah menjadi keras kepala." }], answer: "a", explanation: <>ところがある menyebutkan salah satu sisi atau kecenderungan seseorang.</> },
    { prompt: <>Kalimat 「何度も説明したのに、まだ伝わっていません」 menunjukkan ...</>, options: [{ key: "a", label: "Hasil yang tidak sesuai dengan harapan." }, { key: "b", label: "Perintah untuk menjelaskan." }, { key: "c", label: "Alasan untuk berhenti belajar." }], answer: "a", explanation: <>のに menyatakan hasil yang berbeda dari apa yang diperkirakan berdasarkan bagian pertama.</> },
    { prompt: <>Apa fungsi 「友だちのことで悩んでいます」?</>, options: [{ key: "a", label: "Menjelaskan bahwa teman adalah topik masalah yang sedang dipikirkan." }, { key: "b", label: "Menjelaskan lokasi teman." }, { key: "c", label: "Mengatakan bahwa teman sedang tidur." }], answer: "a", explanation: <>Nのことで menunjukkan topik atau hal yang menjadi sumber kekhawatiran.</> },
    { prompt: <>Pilih saran yang terdengar lebih berupa ajakan untuk mencoba suatu tindakan.</>, options: [{ key: "a", label: <>一度、話してみたらどうですか。</> }, { key: "b", label: <>話してはいけません。</> }, { key: "c", label: <>話したことがあります。</> }], answer: "a", explanation: <>V-てみたらどうですか mengusulkan agar lawan bicara mencoba melakukan sesuatu.</> },
  ],
  quizQuestions: [
    { prompt: <>Apa yang dimaksud 「気が合う」?</>, options: [{ key: "a", label: "Cocok atau nyambung dengan seseorang." }, { key: "b", label: "Tidak pernah bertemu." }, { key: "c", label: "Sedang merasa sakit." }], answer: "a", explanation: <>気が合う digunakan ketika dua orang memiliki kecocokan dalam cara berpikir, selera, atau bergaul.</> },
    { prompt: <>Pilih kalimat yang menjelaskan bahwa seseorang merupakan sahabat penting bagi pembicara.</>, options: [{ key: "a", label: <>私にとって、大切な親友です。</> }, { key: "b", label: <>私にとって、駅の近くです。</> }, { key: "c", label: <>私にとって、昨日です。</> }], answer: "a", explanation: <>Nにとって dipakai untuk menyatakan penilaian dari sudut pandang seseorang.</> },
    { prompt: <>Pola 「ナA + なところがある」 digunakan untuk ...</>, options: [{ key: "a", label: "Menyebutkan satu sisi atau kecenderungan karakter." }, { key: "b", label: "Menyatakan lokasi." }, { key: "c", label: "Menyampaikan larangan." }], answer: "a", explanation: <>Contoh: 頑固なところがある berarti ada sisi dirinya yang keras kepala.</> },
    { prompt: <>Dalam kalimat 「忙しいのに、返事がありません」, apa makna のに?</>, options: [{ key: "a", label: "Padahal; meskipun demikian, hasilnya berbeda dari dugaan." }, { key: "b", label: "Karena itu." }, { key: "c", label: "Sebelum melakukan sesuatu." }], answer: "a", explanation: <>のに menghubungkan dua keadaan yang hasilnya tidak sesuai dengan harapan atau dugaan.</> },
    { prompt: <>Apa arti 「相談相手」?</>, options: [{ key: "a", label: "Orang yang menjadi tempat berkonsultasi." }, { key: "b", label: "Orang yang bertanggung jawab atas toko." }, { key: "c", label: "Orang yang mengirim paket." }], answer: "a", explanation: <>相談相手 adalah orang yang diajak berbicara untuk meminta pendapat atau bantuan memikirkan masalah.</> },
    { prompt: <>Pilih kalimat yang memberi saran dengan langkah yang cukup spesifik.</>, options: [{ key: "a", label: <>担当を曜日ごとに決めてみたらどうですか。</> }, { key: "b", label: <>何も考えなくてもいいです。</> }, { key: "c", label: <>相手の話を聞かないでください。</> }], answer: "a", explanation: <>Saran tersebut mengusulkan tindakan yang jelas, yaitu menentukan penanggung jawab berdasarkan hari.</> },
  ],
};

async function IrodoriPreIntermediateLessonFourteenContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonFourteenPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonFourteenContent />
    </Suspense>
  );
}
