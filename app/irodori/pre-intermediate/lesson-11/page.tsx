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
const akiko = { ...speakers.akiko, name: "Akiko", role: "Petugas informasi" };
const kenji = { ...speakers.kenji, name: "Kenji", role: "Rekan" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-11",
  number: 11,
  title: "Ini email penipuan.",
  japaneseTitle: "これは詐欺メールですよ",
  description: "Memahami saran saat menghadapi masalah sehari-hari, mengenali email penipuan, merespons pemeriksaan barang dan identitas di tempat acara, serta membaca panduan aturan hidup di Jepang.",
  emblem: "注",
  tags: ["Email mencurigakan", "Barang hilang dan anak tersesat", "Aturan dan verifikasi identitas"],
  canDos: [
    { id: "ask-response-advice", source: "TARGET KOMUNIKASI 34 · A2", text: "Meminta dan memahami saran sederhana tentang cara menangani masalah, seperti menerima email mencurigakan, kehilangan barang, menemukan barang, atau melihat anak tersesat." },
    { id: "recognize-scam-email", source: "TARGET KOMUNIKASI 35 · A2", text: "Membaca contoh email yang mencurigakan dan mengenali petunjuk untuk memutuskan apakah email tersebut perlu diabaikan." },
    { id: "event-check-response", source: "TARGET KOMUNIKASI 36 · A2", text: "Merespons dengan sopan ketika petugas acara meminta pemeriksaan tas atau konfirmasi identitas." },
    { id: "read-residence-guide", source: "TARGET KOMUNIKASI 37 · A2", text: "Membaca panduan kehidupan di Jepang dan memahami informasi dasar tentang kartu izin tinggal serta aturan yang berkaitan dengannya." },
  ],
  conversations: [
    {
      title: "Meminta bantuan memeriksa email mencurigakan",
      speakers: [sota, yui],
      utterances: [
        { speakerId: "sota", japanese: <>ユイさん、このメールを見てほしいんですが……。</>, romaji: "Yui-san, kono meeru o mite hoshii n desu ga...", translation: "Yui, aku ingin minta tolong kamu melihat email ini...", audioFileName: "irodori-preintermediate-11-u001.mp3" },
        { speakerId: "yui", japanese: <>どれどれ。あれ、知らない会社からですね。差出人のアドレスも少し変ですよ。</>, romaji: "Dore dore. Are, shiranai kaisha kara desu ne. Sashidashinin no adoresu mo sukoshi hen desu yo.", translation: "Coba kulihat. Wah, ini dari perusahaan yang tidak dikenal. Alamat pengirimnya juga agak aneh.", audioFileName: "irodori-preintermediate-11-u002.mp3" },
        { speakerId: "sota", japanese: <>「今日中に料金を払わないと、アカウントを停止します」と書いてあります。</>, romaji: "\"Kyoujuu ni ryoukin o harawanai to, akaunto o teishi shimasu\" to kaite arimasu.", translation: "Tertulis, “Kalau biaya tidak dibayar hari ini, akun akan dihentikan.”", audioFileName: "irodori-preintermediate-11-u003.mp3" },
        { speakerId: "yui", japanese: <>急がせる表現がありますね。リンクはクリックしないで、公式サイトで確認したほうがいいですよ。</>, romaji: "Isogaseru hyougen ga arimasu ne. Rinku wa kurikku shinai de, koushiki saito de kakunin shita hou ga ii desu yo.", translation: "Ada ungkapan yang mendesak, ya. Jangan klik tautannya. Sebaiknya periksa melalui situs resmi.", audioFileName: "irodori-preintermediate-11-u004.mp3" },
        { speakerId: "sota", japanese: <>わかりました。返信もしないで、削除します。</>, romaji: "Wakarimashita. Henshin mo shinai de, sakujo shimasu.", translation: "Mengerti. Aku tidak akan membalasnya dan akan menghapusnya.", audioFileName: "irodori-preintermediate-11-u005.mp3" },
      ],
    },
    {
      title: "Bertanya tentang barang yang tertinggal di kereta",
      speakers: [yui, kenji],
      utterances: [
        { speakerId: "yui", japanese: <>ケンジさん、ちょっと教えてほしいんですが、電車に荷物を忘れたときはどうすればいいですか。</>, romaji: "Kenji-san, chotto oshiete hoshii n desu ga, densha ni nimotsu o wasureta toki wa dou sureba ii desu ka?", translation: "Kenji, aku ingin bertanya. Apa yang harus dilakukan kalau barang tertinggal di kereta?", audioFileName: "irodori-preintermediate-11-u006.mp3" },
        { speakerId: "kenji", japanese: <>鉄道会社の忘れ物センターに問い合わせるといいですよ。</>, romaji: "Tetsudou gaisha no wasuremono sentaa ni toiawaseru to ii desu yo.", translation: "Sebaiknya hubungi pusat barang tertinggal milik perusahaan kereta.", audioFileName: "irodori-preintermediate-11-u007.mp3" },
        { speakerId: "yui", japanese: <>何を伝えればいいですか。</>, romaji: "Nani o tsutaereba ii desu ka?", translation: "Informasi apa yang perlu disampaikan?", audioFileName: "irodori-preintermediate-11-u008.mp3" },
        { speakerId: "kenji", japanese: <>乗った電車の時間や、乗っていた車両、荷物の特徴を伝えてください。</>, romaji: "Notta densha no jikan ya, notte ita sharyou, nimotsu no tokuchou o tsutaete kudasai.", translation: "Sampaikan waktu kereta yang kamu naiki, gerbong tempat kamu berada, dan ciri-ciri barangnya.", audioFileName: "irodori-preintermediate-11-u009.mp3" },
        { speakerId: "yui", japanese: <>そうなんですね。できるだけ詳しく説明してみます。</>, romaji: "Sou nan desu ne. Dekiru dake kuwashiku setsumei shite mimasu.", translation: "Begitu, ya. Aku akan mencoba menjelaskannya sedetail mungkin.", audioFileName: "irodori-preintermediate-11-u010.mp3" },
      ],
    },
    {
      title: "Menemukan anak yang tersesat di pusat perbelanjaan",
      speakers: [sota, akiko],
      utterances: [
        { speakerId: "sota", japanese: <>すみません。迷子の子どもがいるんですが、どうすればいいですか。</>, romaji: "Sumimasen. Maigo no kodomo ga iru n desu ga, dou sureba ii desu ka?", translation: "Permisi. Ada anak yang tersesat. Apa yang sebaiknya saya lakukan?", audioFileName: "irodori-preintermediate-11-u011.mp3" },
        { speakerId: "akiko", japanese: <>教えてくださってありがとうございます。ここで少しお待ちください。</>, romaji: "Oshiete kudasatte arigatou gozaimasu. Koko de sukoshi omachi kudasai.", translation: "Terima kasih sudah memberi tahu kami. Silakan tunggu sebentar di sini.", audioFileName: "irodori-preintermediate-11-u012.mp3" },
        { speakerId: "sota", japanese: <>お店の人に伝えればいいんですね。</>, romaji: "O-mise no hito ni tsutaereba ii n desu ne.", translation: "Berarti saya perlu memberi tahu petugas toko, ya.", audioFileName: "irodori-preintermediate-11-u013.mp3" },
        { speakerId: "akiko", japanese: <>はい。お子さんを別の場所へ連れて行かず、近くのスタッフに知らせてください。</>, romaji: "Hai. Oko-san o betsu no basho e tsurete ikazu, chikaku no sutaffu ni shirasete kudasai.", translation: "Betul. Jangan membawa anak itu ke tempat lain; beri tahu petugas yang ada di dekat sini.", audioFileName: "irodori-preintermediate-11-u014.mp3" },
      ],
    },
    {
      title: "Menyerahkan dompet yang ditemukan",
      speakers: [yui, kenji],
      utterances: [
        { speakerId: "yui", japanese: <>道で財布を拾ったんですが、交番に持って行ったほうがいいですか。</>, romaji: "Michi de saifu o hirotta n desu ga, kouban ni motte itta hou ga ii desu ka?", translation: "Aku menemukan dompet di jalan. Sebaiknya dibawa ke pos polisi, ya?", audioFileName: "irodori-preintermediate-11-u015.mp3" },
        { speakerId: "kenji", japanese: <>そうですね。自分で持ち帰らず、近くの交番に届けたほうがいいですよ。</>, romaji: "Sou desu ne. Jibun de mochikaerazu, chikaku no kouban ni todoketa hou ga ii desu yo.", translation: "Betul. Jangan dibawa pulang sendiri; sebaiknya serahkan ke pos polisi terdekat.", audioFileName: "irodori-preintermediate-11-u016.mp3" },
        { speakerId: "yui", japanese: <>拾った場所を説明すればいいですか。</>, romaji: "Hirotta basho o setsumei sureba ii desu ka?", translation: "Apakah saya perlu menjelaskan tempat menemukannya?", audioFileName: "irodori-preintermediate-11-u017.mp3" },
        { speakerId: "kenji", japanese: <>はい。いつ、どこで拾ったかを伝えてください。緊急の事件でなければ、110番ではなく、交番で相談できます。</>, romaji: "Hai. Itsu, doko de hirotta ka o tsutaete kudasai. Kinkyuu no jiken de nakereba, hyakutouban de wa naku, kouban de soudan dekimasu.", translation: "Iya. Sampaikan kapan dan di mana kamu menemukannya. Kalau bukan keadaan darurat, kamu bisa berkonsultasi di pos polisi, bukan melalui nomor darurat 110.", audioFileName: "irodori-preintermediate-11-u018.mp3" },
      ],
    },
    {
      title: "Mengikuti pemeriksaan barang di tempat acara",
      speakers: [akiko, yui],
      utterances: [
        { speakerId: "akiko", japanese: <>入場前に手荷物検査を行います。バッグの中を確認してもよろしいですか。</>, romaji: "Nyuujou mae ni tenimotsu kensa o okonaimasu. Baggu no naka o kakunin shite mo yoroshii desu ka?", translation: "Sebelum masuk, kami akan melakukan pemeriksaan barang. Bolehkah kami memeriksa isi tas?", audioFileName: "irodori-preintermediate-11-u019.mp3" },
        { speakerId: "yui", japanese: <>はい、どうぞ。</>, romaji: "Hai, douzo.", translation: "Ya, silakan.", audioFileName: "irodori-preintermediate-11-u020.mp3" },
        { speakerId: "akiko", japanese: <>申し訳ありません。こちらの会場では、びんや缶の持ち込みは禁止になっています。</>, romaji: "Moushiwake arimasen. Kochira no kaijou de wa, bin ya kan no mochikomi wa kinshi ni natte imasu.", translation: "Mohon maaf. Di tempat acara ini, membawa botol kaca atau kaleng dilarang.", audioFileName: "irodori-preintermediate-11-u021.mp3" },
        { speakerId: "yui", japanese: <>そうなんですね。では、この飲み物はどうすればいいですか。</>, romaji: "Sou nan desu ne. Dewa, kono nomimono wa dou sureba ii desu ka?", translation: "Oh, begitu. Kalau begitu, apa yang harus saya lakukan dengan minuman ini?", audioFileName: "irodori-preintermediate-11-u022.mp3" },
        { speakerId: "akiko", japanese: <>こちらで処分するか、入口の外でお飲みになりますか。</>, romaji: "Kochira de shobun suru ka, iriguchi no soto de o-nomi ni narimasu ka?", translation: "Apakah akan dibuang di sini, atau Anda ingin meminumnya di luar pintu masuk?", audioFileName: "irodori-preintermediate-11-u023.mp3" },
        { speakerId: "yui", japanese: <>外で飲んできます。カメラは持ち込めますか。</>, romaji: "Soto de nonde kimasu. Kamera wa mochikomemasu ka?", translation: "Saya akan meminumnya di luar. Apakah kamera boleh dibawa masuk?", audioFileName: "irodori-preintermediate-11-u024.mp3" },
        { speakerId: "akiko", japanese: <>カメラも持ち込み禁止になっています。窓口に預けていただけますか。</>, romaji: "Kamera mo mochikomi kinshi ni natte imasu. Madoguchi ni azukete itadakemasu ka?", translation: "Kamera juga dilarang dibawa masuk. Bisakah Anda menitipkannya di loket?", audioFileName: "irodori-preintermediate-11-u025.mp3" },
        { speakerId: "yui", japanese: <>わかりました。終わったら、返していただけますか。</>, romaji: "Wakarimashita. Owattara, kaeshite itadakemasu ka?", translation: "Baik. Setelah acara selesai, bisakah saya mengambilnya kembali?", audioFileName: "irodori-preintermediate-11-u026.mp3" },
      ],
    },
    {
      title: "Mengonfirmasi identitas saat tiket bermasalah",
      speakers: [akiko, sota],
      utterances: [
        { speakerId: "akiko", japanese: <>チケットのQRコードを読み取れませんでした。身分証明書を見せていただけますか。</>, romaji: "Chiketto no kyuu-aaru koodo o yomitoremasen deshita. Mibun shoumeisho o misete itadakemasu ka?", translation: "Kode QR tiket tidak dapat dibaca. Bisakah Anda menunjukkan kartu identitas?", audioFileName: "irodori-preintermediate-11-u027.mp3" },
        { speakerId: "sota", japanese: <>はい。どの書類を見せればいいですか。</>, romaji: "Hai. Dono shorui o misereba ii desu ka?", translation: "Baik. Dokumen apa yang perlu saya tunjukkan?", audioFileName: "irodori-preintermediate-11-u028.mp3" },
        { speakerId: "akiko", japanese: <>写真付きで、お名前と生年月日が確認できるものをお願いします。</>, romaji: "Shashin-tsuki de, onamae to seinengappi ga kakunin dekiru mono o onegaishimasu.", translation: "Mohon tunjukkan dokumen berfoto yang dapat digunakan untuk memastikan nama dan tanggal lahir Anda.", audioFileName: "irodori-preintermediate-11-u029.mp3" },
        { speakerId: "sota", japanese: <>わかりました。こちらでよろしいですか。</>, romaji: "Wakarimashita. Kochira de yoroshii desu ka?", translation: "Mengerti. Apakah dokumen ini boleh?", audioFileName: "irodori-preintermediate-11-u030.mp3" },
        { speakerId: "akiko", japanese: <>はい。確認のために、お名前と生年月日を言っていただけますか。</>, romaji: "Hai. Kakunin no tame ni, onamae to seinengappi o itte itadakemasu ka?", translation: "Ya. Untuk verifikasi, bisakah Anda menyebutkan nama dan tanggal lahir?", audioFileName: "irodori-preintermediate-11-u031.mp3" },
        { speakerId: "sota", japanese: <>はい。ご協力ありがとうございます。</>, romaji: "Hai. Gokyouryoku arigatou gozaimasu.", translation: "Baik. Terima kasih atas kerja samanya.", audioFileName: "irodori-preintermediate-11-u032.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "困ったときの対応と日本の生活ルール",
    lead: "Baca empat situasi berikut. Perhatikan informasi yang perlu disampaikan, pihak yang sebaiknya dihubungi, dan ungkapan yang dipakai untuk menjelaskan aturan.",
    paragraphs: [
      { japanese: <>心当たりのないメールが届いたら、まず落ち着いて、差出人やメールアドレス、件名を確認しましょう。文法や句読点が不自然だったり、「至急」「今すぐ」など、受け取った人を急がせる表現があったりする場合は注意が必要です。</>,
        romaji: "Kokoroatari no nai meeru ga todoitara, mazu ochitsuite, sashidashinin ya meeru adoresu, kenmei o kakunin shimashou. Bunpou ya kutouten ga fushizen dattari, \"shikyuu\" \"ima sugu\" nado, uketotta hito o isogaseru hyougen ga attari suru baai wa chuui ga hitsuyou desu.", translation: "Saat menerima email yang tidak kamu kenali, tenangkan diri terlebih dahulu, lalu periksa nama pengirim, alamat email, dan subjeknya. Waspadai tata bahasa atau tanda baca yang tidak wajar, serta kata-kata seperti “segera” yang membuat penerima terburu-buru." },
      { japanese: <>メールに書かれたリンクはクリックしないでください。リンクが本物かどうかを見た目だけで判断するのは難しいです。支払いやアカウントについて確認したいときは、メールのリンクではなく、自分で確認した公式サイトやアプリを使いましょう。迷ったら、信頼できる人に相談してください。</>,
        romaji: "Meeru ni kakareta rinku wa kurikku shinaide kudasai. Rinku ga honmono ka dou ka o mitame dake de handan suru no wa muzukashii desu. Shiharai ya akaunto ni tsuite kakunin shitai toki wa, meeru no rinku de wa naku, jibun de kakunin shita koushiki saito ya apuri o tsukaimashou. Mayottara, shinrai dekiru hito ni soudan shite kudasai.", translation: "Jangan klik tautan yang tercantum dalam email. Sulit memastikan keaslian tautan hanya dari tampilannya. Jika ingin memeriksa pembayaran atau akun, gunakan situs atau aplikasi resmi yang kamu buka sendiri, bukan tautan dari email. Saat ragu, mintalah saran orang yang tepercaya." },
      { japanese: <>電車に忘れ物をしたときは、鉄道会社の忘れ物センターや駅に問い合わせます。乗った時間、車両、忘れた物の特徴を伝えると、探しやすくなります。道で落とし物を拾ったときは、近くの交番に届けましょう。店やショッピングモールで迷子を見つけたら、近くの店員やスタッフに知らせてください。</>,
        romaji: "Densha ni wasuremono o shita toki wa, tetsudou gaisha no wasuremono sentaa ya eki ni toiawasemasu. Notta jikan, sharyou, wasureta mono no tokuchou o tsutaeru to, sagashiyasuku narimasu. Michi de otoshimono o hirotta toki wa, chikaku no kouban ni todokemashou. Mise ya shoppingu mooru de maigo o mitsuketara, chikaku no ten'in ya sutaffu ni shirasete kudasai.", translation: "Jika ada barang tertinggal di kereta, hubungi pusat barang tertinggal milik perusahaan kereta atau stasiun. Sampaikan waktu perjalanan, gerbong, dan ciri barang agar lebih mudah dicari. Jika menemukan barang di jalan, serahkan ke pos polisi terdekat. Jika menemukan anak tersesat di toko atau pusat perbelanjaan, beri tahu pegawai atau petugas yang ada di dekatmu." },
      { japanese: <>日本に中長期間住む外国人には、在留カードが交付されます。カードには、氏名や生年月日、在留資格などが書かれています。16歳以上の人は、在留カードをいつも携帯し、警察官などから提示を求められたら見せなければなりません。なくしたときは、まず警察に届け出て、知った日から14日以内に、近くの出入国在留管理局で再交付を申請します。また、自分のカードをほかの人に貸したり渡したりしてはいけません。</>,
        romaji: "Nihon ni chuu-chouki kikan sumu gaikokujin ni wa, zairyuu kaado ga koufu saremasu. Kaado ni wa, shimei ya seinengappi, zairyuu shikaku nado ga kakarete imasu. Juurokusai ijou no hito wa, zairyuu kaado o itsumo keitai shi, keisatsukan nado kara teiji o motomeraretara misenakereba narimasen. Nakushita toki wa, mazu keisatsu ni todokede te, shitta hi kara juuyokka inai ni, chikaku no shutsunyuu koku zairyuu kanrikyoku de saikoufu o shinsei shimasu. Mata, jibun no kaado o hoka no hito ni kashitari watashitari shite wa ikemasen.", translation: "Kartu izin tinggal diberikan kepada warga asing tertentu yang tinggal di Jepang untuk jangka menengah atau panjang. Kartu tersebut memuat nama, tanggal lahir, status izin tinggal, dan informasi lain. Pemegang kartu yang berusia 16 tahun ke atas wajib membawanya setiap saat dan menunjukkannya jika diminta petugas yang berwenang. Jika hilang, laporkan terlebih dahulu kepada polisi, lalu ajukan penerbitan ulang di kantor imigrasi regional dalam 14 hari sejak mengetahui kehilangan. Kartu milik sendiri juga tidak boleh dipinjamkan atau diberikan kepada orang lain." },
    ],
  },
  vocabRows: [
    ["詐欺", "さぎ · sagi", "Penipuan"],
    ["詐欺メール", "さぎメール · sagi meeru", "Email penipuan"],
    ["怪しい", "あやしい · ayashii", "Mencurigakan; tidak meyakinkan"],
    ["差出人", "さしだしにん · sashidashinin", "Pengirim"],
    ["宛先", "あてさき · atesaki", "Penerima; alamat tujuan"],
    ["件名", "けんめい · kenmei", "Subjek email"],
    ["メールアドレス", "メールアドレス · meeru adoresu", "Alamat email"],
    ["ドメイン", "ドメイン · domein", "Domain"],
    ["至急", "しきゅう · shikyuu", "Segera; mendesak"],
    ["未払い", "みはらい · miharai", "Belum dibayar; tunggakan"],
    ["支払う", "しはらう · shiharau", "Membayar"],
    ["期限", "きげん · kigen", "Batas waktu; tenggat"],
    ["見分ける", "みわける · miwakeru", "Membedakan; mengenali perbedaan"],
    ["迷子", "まいご · maigo", "Anak yang tersesat"],
    ["落とし物", "おとしもの · otoshimono", "Barang yang jatuh atau ditemukan"],
    ["忘れ物", "わすれもの · wasuremono", "Barang yang tertinggal"],
    ["財布", "さいふ · saifu", "Dompet"],
    ["交番", "こうばん · kouban", "Pos polisi"],
    ["鉄道会社", "てつどうがいしゃ · tetsudou gaisha", "Perusahaan kereta"],
    ["忘れ物センター", "わすれものセンター · wasuremono sentaa", "Pusat barang tertinggal"],
    ["問い合わせる", "といあわせる · toiawaseru", "Menghubungi untuk bertanya; menanyakan informasi"],
    ["届ける", "とどける · todokeru", "Melaporkan; menyerahkan kepada pihak terkait"],
    ["手荷物検査", "てにもつけんさ · tenimotsu kensa", "Pemeriksaan barang bawaan"],
    ["持ち込み禁止", "もちこみきんし · mochikomi kinshi", "Larangan membawa masuk"],
    ["身分証明書", "みぶんしょうめいしょ · mibun shoumeisho", "Kartu atau dokumen identitas"],
    ["本人確認", "ほんにんかくにん · honnin kakunin", "Verifikasi identitas"],
    ["提示する", "ていじする · teiji suru", "Menunjukkan; memperlihatkan dokumen"],
    ["発券する", "はっけんする · hakken suru", "Menerbitkan tiket"],
    ["預ける", "あずける · azukeru", "Menitipkan"],
    ["返却する", "へんきゃくする · henkyaku suru", "Mengembalikan"],
    ["在留カード", "ざいりゅうカード · zairyuu kaado", "Kartu izin tinggal di Jepang"],
    ["在留資格", "ざいりゅうしかく · zairyuu shikaku", "Status izin tinggal"],
    ["在留期限", "ざいりゅうきげん · zairyuu kigen", "Masa berlaku izin tinggal"],
    ["携帯する", "けいたいする · keitai suru", "Membawa setiap saat"],
    ["義務", "ぎむ · gimu", "Kewajiban"],
    ["紛失する", "ふんしつする · funshitsu suru", "Kehilangan; kehilangan secara tidak sengaja"],
    ["再交付", "さいこうふ · saikoufu", "Penerbitan ulang"],
    ["申請する", "しんせいする · shinsei suru", "Mengajukan permohonan"],
    ["法律違反", "ほうりついはん · houritsu ihan", "Pelanggaran hukum"],
    ["罰金", "ばっきん · bakkin", "Denda"],
  ],
  kanjiWords: [
    ["詐欺メール", "さぎメール · sagi meeru", "Email penipuan"],
    ["差出人", "さしだしにん · sashidashinin", "Pengirim"],
    ["忘れ物", "わすれもの · wasuremono", "Barang yang tertinggal"],
    ["財布", "さいふ · saifu", "Dompet"],
    ["鉄道会社", "てつどうがいしゃ · tetsudou gaisha", "Perusahaan kereta"],
    ["身分証明書", "みぶんしょうめいしょ · mibun shoumeisho", "Dokumen identitas"],
    ["提示する", "ていじする · teiji suru", "Menunjukkan; memperlihatkan"],
    ["在留カード", "ざいりゅうカード · zairyuu kaado", "Kartu izin tinggal"],
    ["紛失する", "ふんしつする · funshitsu suru", "Kehilangan"],
    ["法律違反", "ほうりついはん · houritsu ihan", "Pelanggaran hukum"],
  ],
  grammarNotes: [
    {
      title: "01 · Meminta bantuan dengan halus",
      pattern: "V-て + ほしいんですが……",
      example: <>このメールを見てほしいんですが……。<br />ちょっと教えてほしいんですが……。</>, romaji: "Kono meeru o mite hoshii n desu ga... / Chotto oshiete hoshii n desu ga...",
      note: "Pola ini dipakai untuk menyampaikan bahwa kita ingin orang lain melakukan sesuatu, biasanya sebagai pembuka permintaan atau pertanyaan. Tambahkan んですが untuk menyampaikan permintaan dengan lebih halus. Bedakan dengan V-たい yang menyatakan keinginan diri sendiri: 見てほしい (ingin orang lain melihat) dan 見たい (ingin melihat sendiri).",
    },
    {
      title: "02 · Menjelaskan aturan yang sudah ditetapkan",
      pattern: "N + になっている",
      example: <>この会場は、カメラの持ち込みが禁止になっています。<br />この図書館では、飲食禁止になっています。</>, romaji: "Kono kaijou wa, kamera no mochikomi ga kinshi ni natte imasu. / Kono toshokan de wa, inshoku kinshi ni natte imasu.",
      note: "Pola ini menjelaskan aturan atau keadaan yang sudah ditetapkan, bukan keputusan yang baru dibuat oleh pembicara. Contoh: 持ち込み禁止になっています berarti membawa masuk sudah ditetapkan sebagai hal yang dilarang. Dalam pengumuman formal, ada juga bentuk N + となっています.",
    },
    {
      title: "03 · Meminta seseorang melakukan sesuatu dengan sangat sopan",
      pattern: "V-て + いただけますか",
      example: <>身分証明書を見せていただけますか。<br />こちらに名前を書いていただけますか。</>, romaji: "Mibun shoumeisho o misete itadakemasu ka? / Kochira ni namae o kaite itadakemasu ka?",
      note: "Ungkapan ini digunakan untuk meminta bantuan atau tindakan dengan sopan kepada orang yang belum akrab, petugas, atau orang yang dihormati. Bentuk ini berasal dari V-ていただく yang diubah menjadi bentuk potensial V-ていただける, lalu dijadikan pertanyaan. Pada tahap ini, cukup pahami bahwa ungkapannya lebih sopan daripada V-てください.",
    },
    {
      title: "04 · Menggunakan bentuk hormat おVになる",
      pattern: "お + pangkal kata kerja bentuk ます + になる",
      example: <>お飲みになりますか。<br />お荷物をお預けになりますか。<br />こちらで少しお待ちになりますか。</>, romaji: "Onomi ni narimasu ka? / Onimotsu o oazuke ni narimasu ka? / Kochira de sukoshi omachi ni narimasu ka?",
      note: "Untuk kata kerja yang tidak memiliki bentuk hormat khusus, hapus ます dari bentuk ます lalu gunakan お〜になる. Bentuk ini menunjukkan rasa hormat kepada orang yang melakukan tindakan. Contoh: 飲みます → お飲みになる, 預けます → お預けになる, 待ちます → お待ちになる. Beberapa kata kerja memiliki bentuk hormat khusus sehingga tidak selalu memakai pola ini.",
    },
    {
      title: "05 · Menyatakan kemungkinan suatu hal terjadi",
      pattern: "V bentuk kamus + ことがある",
      example: <>会場によっては、入場前に手荷物検査をすることがあります。<br />知らない番号から電話が来ることがあります。</>, romaji: "Kaijou ni yotte wa, nyuujou mae ni tenimotsu kensa o suru koto ga arimasu. / Shiranai bangou kara denwa ga kuru koto ga arimasu.",
      note: "Dalam kalimat bentuk sekarang, pola V bentuk kamus + ことがあります berarti suatu hal kadang-kadang terjadi atau dilakukan. Contohnya, 会場によっては手荷物検査をすることがあります berarti di beberapa tempat acara pemeriksaan barang kadang dilakukan. Bedakan dengan V-たことがあります yang digunakan untuk menyatakan pengalaman pernah melakukan sesuatu.",
    },
  ],
  writingPractice: {
    title: "Menulis panduan singkat saat menghadapi masalah",
    instruction: "Pilih satu situasi: menerima email mencurigakan, kehilangan barang, atau menemukan barang milik orang lain. Tulislah panduan singkat dalam bahasa Jepang: jelaskan hal yang perlu diperiksa, tindakan yang sebaiknya dilakukan, dan pihak yang dapat dimintai bantuan. Jangan memasukkan alamat, nomor telepon, kata sandi, atau informasi pribadi ke dalam contoh tulisan.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>心当たりのないメールが届いたら、差出人と件名を確認します。メールに書かれたリンクはクリックしません。支払いについて心配なときは、公式サイトで確認します。わからないときは、信頼できる人に相談します。</>,
    romaji: "Kokoroatari no nai meeru ga todoitara, sashidashinin to kenmei o kakunin shimasu. Meeru ni kakareta rinku wa kurikku shimasen. Shiharai ni tsuite shinpai na toki wa, koushiki saito de kakunin shimasu. Wakaranai toki wa, shinrai dekiru hito ni soudan shimasu.",
    exampleTranslation: "Jika menerima email yang tidak dikenal, periksa pengirim dan subjeknya. Jangan klik tautan yang tercantum dalam email. Jika khawatir tentang pembayaran, periksa melalui situs resmi. Jika tidak yakin, berkonsultasilah dengan orang yang tepercaya.",
    placeholder: "心当たりのないメールが届いたら、＿＿を確認します。リンクは＿＿...",
  },
  simulations: [
    {
      title: "01 · Menilai email yang mencurigakan",
      heading: "Memilih respons yang aman",
      prompt: "Kamu menerima email tentang tagihan yang tidak kamu kenali. Pengirimnya memakai alamat yang tidak sesuai dengan nama perusahaan, subjeknya memakai kata 至急, dan ada tautan pembayaran. Apa tindakan yang paling tepat?",
      japanese: <>リンクをクリックしないで、公式サイトで確認します。</>,
      translation: "Jangan klik tautannya; periksa melalui situs resmi.",
      options: [
        { key: "a", label: "Klik tautannya agar akun tidak dihentikan.", meaning: "Tautan dalam pesan yang tidak dikenal bisa mengarah ke situs palsu." },
        { key: "b", label: "Jangan klik atau membalas; periksa melalui saluran resmi yang dibuka sendiri.", meaning: "Ini menghindari tautan di pesan dan membantu memastikan informasi melalui sumber resmi." },
        { key: "c", label: "Balas email dengan mengirim kata sandi.", meaning: "Kata sandi dan informasi rahasia tidak boleh dikirim melalui balasan email." },
      ],
      answer: "b",
      explanation: "Periksa pengirim dan isi pesan, tetapi jangan menggunakan tautan di email yang mencurigakan. Buka aplikasi atau situs resmi secara terpisah.",
    },
    {
      title: "02 · Menentukan tempat melaporkan barang hilang",
      heading: "Memilih pihak yang tepat untuk dihubungi",
      prompt: "Kamu tertinggal tas di kereta dan masih ingat waktu perjalanan serta nomor gerbong. Siapa yang paling tepat untuk dihubungi lebih dahulu?",
      japanese: <>鉄道会社の忘れ物センターに問い合わせます。</>,
      translation: "Hubungi pusat barang tertinggal milik perusahaan kereta.",
      options: [
        { key: "a", label: "Pusat barang tertinggal perusahaan kereta atau stasiun.", meaning: "Petugas dapat mencari berdasarkan waktu perjalanan dan ciri barang." },
        { key: "b", label: "Menghubungi pemilik toko yang tidak terkait.", meaning: "Toko tersebut tidak memiliki informasi perjalanan kereta." },
        { key: "c", label: "Menelepon nomor darurat untuk semua barang tertinggal.", meaning: "Barang tertinggal biasa bukan alasan untuk menggunakan nomor darurat." },
      ],
      answer: "a",
      explanation: "Jika tahu barang tertinggal di kereta, hubungi perusahaan kereta atau pusat barang tertinggal dan jelaskan detail perjalanan.",
    },
    {
      title: "03 · Merespons pemeriksaan di tempat acara",
      heading: "Memahami aturan dan meminta penjelasan",
      prompt: "Petugas memberi tahu bahwa kamera tidak boleh dibawa masuk dan tersedia loket penitipan. Respons mana yang paling sesuai?",
      japanese: <>わかりました。窓口に預けます。</>,
      translation: "Baik, saya akan menitipkannya di loket.",
      options: [
        { key: "a", label: "Mengabaikan aturan dan membawa kamera masuk.", meaning: "Aturan tempat acara tetap harus dipatuhi." },
        { key: "b", label: "Menitipkan kamera dan menanyakan cara mengambilnya kembali.", meaning: "Kamu merespons aturan dan memastikan prosedur pengambilan barang." },
        { key: "c", label: "Memberikan kamera kepada pengunjung yang tidak dikenal.", meaning: "Barang pribadi sebaiknya diserahkan kepada petugas resmi sesuai prosedur." },
      ],
      answer: "b",
      explanation: "Kamu bisa mengatakan わかりました lalu memastikan kapan dan di mana barang dapat diambil kembali.",
    },
    {
      title: "04 · Memahami panduan kartu izin tinggal",
      heading: "Menangkap informasi utama dari bacaan",
      prompt: "Menurut panduan umum untuk pemegang 在留カード berusia 16 tahun ke atas, apa yang harus dilakukan saat bepergian di Jepang?",
      japanese: <>在留カードをいつも携帯します。</>,
      translation: "Selalu membawa kartu izin tinggal.",
      options: [
        { key: "a", label: "Membawa kartu tersebut setiap saat dan menunjukkannya ketika diminta petugas berwenang.", meaning: "Ini sesuai dengan panduan resmi untuk pemegang kartu berusia 16 tahun ke atas." },
        { key: "b", label: "Meminjamkan kartu kepada teman.", meaning: "Kartu tersebut merupakan dokumen identitas milik pemegangnya sendiri." },
        { key: "c", label: "Mengirim foto kartu ke alamat email yang tidak dikenal.", meaning: "Dokumen identitas tidak boleh diberikan kepada pihak yang tidak jelas." },
      ],
      answer: "a",
      explanation: "Dalam panduan resmi Jepang, pemegang kartu berusia 16 tahun ke atas wajib membawanya setiap saat dan menunjukkannya jika diminta petugas berwenang.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「差出人」 pada sebuah email?</>, options: [{ key: "a", label: "Pengirim" }, { key: "b", label: "Penerima" }, { key: "c", label: "Subjek" }], answer: "a", explanation: <>差出人 adalah orang atau pihak yang mengirim pesan.</> },
    { prompt: <>Email menyebutkan bahwa akun akan dihentikan “segera” jika kamu tidak membayar, padahal kamu tidak mengenali tagihannya. Apa yang sebaiknya dilakukan?</>, options: [{ key: "a", label: "Klik tautan dan masukkan data." }, { key: "b", label: "Jangan klik; periksa melalui situs atau aplikasi resmi." }, { key: "c", label: "Kirim kata sandi melalui balasan." }], answer: "b", explanation: <>Jangan gunakan tautan atau balasan dari pesan mencurigakan. Periksa melalui saluran resmi yang kamu buka sendiri.</> },
    { prompt: <>Kalau barang tertinggal di kereta, ke mana sebaiknya menghubungi?</>, options: [{ key: "a", label: "Pusat barang tertinggal perusahaan kereta." }, { key: "b", label: "Nomor darurat untuk semua keadaan." }, { key: "c", label: "Akun media sosial yang tidak dikenal." }], answer: "a", explanation: <>忘れ物センター atau stasiun dapat membantu mencari barang yang tertinggal di kereta.</> },
    { prompt: <>Apa arti 「持ち込み禁止になっています」?</>, options: [{ key: "a", label: "Sudah ditetapkan sebagai larangan untuk dibawa masuk." }, { key: "b", label: "Boleh dibawa masuk kapan saja." }, { key: "c", label: "Belum ada aturan." }], answer: "a", explanation: <>Nになっている digunakan untuk menyampaikan aturan atau keadaan yang sudah ditetapkan.</> },
    { prompt: <>Pilih ungkapan yang paling sopan untuk meminta seseorang menunjukkan dokumen identitas.</>, options: [{ key: "a", label: <>身分証明書を見せていただけますか。</> }, { key: "b", label: <>身分証明書を見せて。</> }, { key: "c", label: <>身分証明書を見せたいです。</> }], answer: "a", explanation: <>V-ていただけますか adalah permintaan yang sangat sopan. V-たい menyatakan keinginan diri sendiri.</> },
    { prompt: <>Jika menemukan dompet di jalan, tindakan yang sesuai dengan panduan adalah ...</>, options: [{ key: "a", label: "Membawanya pulang." }, { key: "b", label: "Menyerahkannya ke pos polisi terdekat." }, { key: "c", label: "Menyimpannya tanpa memberi tahu siapa pun." }], answer: "b", explanation: <>Jika menemukan barang di jalan, serahkan ke 交番 atau pos polisi terdekat.</> },
  ],
  quizQuestions: [
    { prompt: <>Ungkapan 「このメールを見てほしいんですが」 digunakan untuk ...</>, options: [{ key: "a", label: "Meminta orang lain melihat email dengan halus." }, { key: "b", label: "Mengatakan bahwa diri sendiri ingin melihat email." }, { key: "c", label: "Melarang orang lain membuka email." }], answer: "a", explanation: <>V-てほしい menyatakan tindakan yang diharapkan dilakukan orang lain; んですが membuat permintaan terdengar lebih halus.</> },
    { prompt: <>Apa fungsi pola 「Nになっている」 dalam konteks aturan tempat acara?</>, options: [{ key: "a", label: "Menjelaskan aturan yang sudah ditetapkan." }, { key: "b", label: "Menyatakan keinginan pribadi." }, { key: "c", label: "Menceritakan kegiatan yang sedang berlangsung." }], answer: "a", explanation: <>Pola ini dipakai untuk menjelaskan aturan atau ketentuan yang sudah berlaku.</> },
    { prompt: <>Apa arti 「V-ていただけますか」?</>, options: [{ key: "a", label: "Bisakah Anda melakukan ...? (permintaan sangat sopan)" }, { key: "b", label: "Saya ingin melakukan ..." }, { key: "c", label: "Jangan melakukan ..." }], answer: "a", explanation: <>Ungkapan ini merupakan bentuk permintaan sopan kepada orang lain.</> },
    { prompt: <>Pilih bentuk hormat yang benar dari 「預けます」.</>, options: [{ key: "a", label: <>お預けになります</> }, { key: "b", label: <>お預けします</> }, { key: "c", label: <>預けたいになります</> }], answer: "a", explanation: <>Untuk kata kerja yang tidak memiliki bentuk hormat khusus, pangkal bentuk ます dapat dipakai dengan pola お〜になる.</> },
    { prompt: <>Apa makna 「手荷物検査をすることがあります」?</>, options: [{ key: "a", label: "Ada kalanya atau mungkin dilakukan pemeriksaan barang bawaan." }, { key: "b", label: "Pemeriksaan barang bawaan pasti dilakukan setiap saat." }, { key: "c", label: "Pemeriksaan barang bawaan dilarang." }], answer: "a", explanation: <>V-ることがある menyatakan kemungkinan atau keadaan yang kadang terjadi, bukan kepastian.</> },
  ],
};

async function IrodoriPreIntermediateLessonElevenContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonElevenPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonElevenContent />
    </Suspense>
  );
}
