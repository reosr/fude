import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";

import IrodoriInteractiveLesson, { type IrodoriLessonContent } from "@/components/IrodoriInteractiveLesson";
import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import "../../../profil/fude-profile-themes.css";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
const speakers = IRODORI_SPEAKERS;
const yui = { ...speakers.yui, name: "Yui", role: "Staf baru" };
const sota = { ...speakers.sota, name: "Sota", role: "Rekan kerja" };
const akiko = { ...speakers.akiko, name: "Akiko", role: "Atasan" };
const kenji = { ...speakers.kenji, name: "Kenji", role: "Senior" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-17",
  number: 17,
  title: "Saya akan menjelaskan tugas staf di area layanan.",
  japaneseTitle: "ホールの仕事について説明します",
  description: "Memberi instruksi sederhana kepada rekan yang lebih baru, memahami aturan kerja tertulis, menyampaikan kebutuhan kepada atasan dengan sopan, dan meminta saran tentang persoalan di tempat kerja.",
  emblem: "仕",
  tags: ["Memberi instruksi kerja", "Memahami peraturan", "Menyampaikan kebutuhan dan masalah"],
  canDos: [
    { id: "give-work-instructions", source: "TARGET KOMUNIKASI 55 · A2", text: "Memberikan instruksi dan penjelasan sederhana tentang pekerjaan kepada staf yang lebih baru atau rekan yang menjadi tanggung jawab kita." },
    { id: "understand-workplace-rules", source: "TARGET KOMUNIKASI 56 · A2", text: "Membaca dokumen peraturan tempat kerja berbentuk poin-poin dan memahami hal yang diwajibkan, diperbolehkan, atau dilarang." },
    { id: "request-workplace-improvement", source: "TARGET KOMUNIKASI 57 · B1", text: "Menyampaikan kebutuhan, usulan, atau ketidaknyamanan mengenai pekerjaan dan lingkungan kerja kepada atasan dalam percakapan pribadi secara cukup terperinci." },
    { id: "ask-advice-work-issue", source: "TARGET KOMUNIKASI 58 · B1", text: "Menulis pesan kepada teman atau kenalan untuk menjelaskan masalah di tempat kerja dan meminta informasi tentang pihak yang dapat diajak berkonsultasi." },
  ],
  conversations: [
    {
      title: "Menjelaskan tugas kepada staf baru",
      speakers: [kenji, yui],
      utterances: [
        { speakerId: "kenji", japanese: <>今日から売り場の仕事をお願いします。商品を並べるときは、ラベルを前に向けてください。</>, romaji: "Kyou kara uriba no shigoto o onegai shimasu. Shouhin o naraberu toki wa, raberu o mae ni mukete kudasai.", translation: "Mulai hari ini, kamu akan membantu pekerjaan di area penjualan. Saat menyusun barang, arahkan labelnya ke depan.", audioFileName: "irodori-preintermediate-17-u001.mp3" },
        { speakerId: "yui", japanese: <>わかりました。全部の商品を同じように並べますか。</>, romaji: "Wakarimashita. Zenbu no shouhin o onaji you ni narabemasu ka?", translation: "Baik. Apakah semua barang disusun dengan cara yang sama?", audioFileName: "irodori-preintermediate-17-u002.mp3" },
        { speakerId: "kenji", japanese: <>はい。それから、賞味期限が近い商品は手前に、新しい商品は後ろに置いてください。</>, romaji: "Hai. Sore kara, shoumi kigen ga chikai shouhin wa temae ni, atarashii shouhin wa ushiro ni oite kudasai.", translation: "Iya. Selain itu, letakkan produk yang tanggal baik dikonsumsinya lebih dekat di bagian depan dan produk yang baru di belakang.", audioFileName: "irodori-preintermediate-17-u003.mp3" },
        { speakerId: "yui", japanese: <>どうしてですか。</>, romaji: "Dou shite desu ka?", translation: "Mengapa begitu?", audioFileName: "irodori-preintermediate-17-u004.mp3" },
        { speakerId: "kenji", japanese: <>賞味期限が近い商品から買ってもらうためです。わからないことがあったら、いつでも聞いてください。</>, romaji: "Shoumi kigen ga chikai shouhin kara katte morau tame desu. Wakaranai koto ga attara, itsudemo kiite kudasai.", translation: "Supaya barang yang tanggal baik digunakan-nya lebih dekat bisa dibeli lebih dahulu. Kalau ada yang belum kamu pahami, tanyakan kapan saja.", audioFileName: "irodori-preintermediate-17-u005.mp3" },
      ],
    },
    {
      title: "Menjelaskan cara menerima telepon kantor",
      speakers: [sota, yui],
      utterances: [
        { speakerId: "sota", japanese: <>電話に出るときは、「もしもし」ではなく、「はい、ふで食堂でございます」と言ってください。</>, romaji: "Denwa ni deru toki wa, 'moshi moshi' de wa naku, 'hai, Fude Shokudou de gozaimasu' to itte kudasai.", translation: "Saat menerima telepon, jangan mengatakan “moshi moshi”, tetapi ucapkan “Ya, ini Fude Shokudo.”", audioFileName: "irodori-preintermediate-17-u006.mp3" },
        { speakerId: "yui", japanese: <>最後は、何と言えばいいですか。</>, romaji: "Saigo wa, nan to ieba ii desu ka?", translation: "Apa yang sebaiknya saya katakan saat mengakhiri telepon?", audioFileName: "irodori-preintermediate-17-u007.mp3" },
        { speakerId: "sota", japanese: <>「お電話ありがとうございました。失礼いたします」と言ってください。</>, romaji: "'Odenwa arigatou gozaimashita. Shitsurei itashimasu' to itte kudasai.", translation: "Ucapkan, “Terima kasih sudah menelepon. Permisi, saya akhiri teleponnya.”", audioFileName: "irodori-preintermediate-17-u008.mp3" },
        { speakerId: "yui", japanese: <>わかりました。相手が電話を切ってから、受話器を置くんですね。</>, romaji: "Wakarimashita. Aite ga denwa o kitte kara, juwaki o oku n desu ne.", translation: "Baik. Jadi, saya meletakkan gagang telepon setelah lawan bicara menutup telepon.", audioFileName: "irodori-preintermediate-17-u009.mp3" },
        { speakerId: "sota", japanese: <>そうです。最初はゆっくりでいいので、落ち着いて対応してください。</>, romaji: "Sou desu. Saisho wa yukkuri de ii node, ochitsuite taiou shite kudasai.", translation: "Betul. Untuk awal, tidak apa-apa melakukannya perlahan. Tanggapilah dengan tenang.", audioFileName: "irodori-preintermediate-17-u010.mp3" },
      ],
    },
    {
      title: "Memahami aturan penampilan dan kebersihan",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "yui", japanese: <>この店では、仕事中の服装に決まりがありますか。</>, romaji: "Kono mise de wa, shigotochuu no fukusou ni kimari ga arimasu ka?", translation: "Apakah ada aturan pakaian saat bekerja di toko ini?", audioFileName: "irodori-preintermediate-17-u011.mp3" },
        { speakerId: "akiko", japanese: <>はい。指定された制服を着用することになっています。制服はいつも清潔にしておいてください。</>, romaji: "Hai. Shitei sareta seifuku o chakuyou suru koto ni natte imasu. Seifuku wa itsumo seiketsu ni shite oite kudasai.", translation: "Ada. Staf wajib mengenakan seragam yang sudah ditentukan. Pastikan seragam selalu bersih.", audioFileName: "irodori-preintermediate-17-u012.mp3" },
        { speakerId: "yui", japanese: <>髪が長い場合は、どうすればいいですか。</>, romaji: "Kami ga nagai baai wa, dou sureba ii desu ka?", translation: "Kalau rambutnya panjang, apa yang harus dilakukan?", audioFileName: "irodori-preintermediate-17-u013.mp3" },
        { speakerId: "akiko", japanese: <>仕事中は、髪を結ぶこと。爪は短く切って、アクセサリーは外してください。</>, romaji: "Shigotochuu wa, kami o musubu koto. Tsume wa mijikaku kitte, akusesarii wa hazushite kudasai.", translation: "Saat bekerja, rambut harus diikat. Potong kuku hingga pendek dan lepaskan aksesori.", audioFileName: "irodori-preintermediate-17-u014.mp3" },
        { speakerId: "yui", japanese: <>香水を使ってもいいですか。</>, romaji: "Kousui o tsukatte mo ii desu ka?", translation: "Apakah boleh menggunakan parfum?", audioFileName: "irodori-preintermediate-17-u015.mp3" },
        { speakerId: "akiko", japanese: <>香りの強い香水は使わないことになっています。食品を扱う前は、必ず手を洗ってくださいね。</>, romaji: "Kaori no tsuyoi kousui wa tsukawanai koto ni natte imasu. Shokuhin o atsukau mae wa, kanarazu te o aratte kudasai ne.", translation: "Parfum dengan aroma yang kuat tidak boleh digunakan. Sebelum menangani makanan, pastikan untuk mencuci tangan.", audioFileName: "irodori-preintermediate-17-u016.mp3" },
      ],
    },
    {
      title: "Menyampaikan usulan kepada atasan",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "akiko", japanese: <>最近の仕事はどうですか。何か困っていることや、変えてほしいことはありますか。</>, romaji: "Saikin no shigoto wa dou desu ka. Nanika komatte iru koto ya, kaete hoshii koto wa arimasu ka?", translation: "Bagaimana pekerjaan akhir-akhir ini? Apakah ada kesulitan atau hal yang ingin diubah?", audioFileName: "irodori-preintermediate-17-u017.mp3" },
        { speakerId: "yui", japanese: <>はい。仕事の連絡について、少し相談したいことがあります。</>, romaji: "Hai. Shigoto no renraku ni tsuite, sukoshi soudan shitai koto ga arimasu.", translation: "Ada. Saya ingin membicarakan sedikit hal mengenai komunikasi pekerjaan.", audioFileName: "irodori-preintermediate-17-u018.mp3" },
        { speakerId: "akiko", japanese: <>どんなことですか。</>, romaji: "Donna koto desu ka?", translation: "Hal seperti apa?", audioFileName: "irodori-preintermediate-17-u019.mp3" },
        { speakerId: "yui", japanese: <>手書きのメモを読むのが少し難しいので、仕事の連絡をメッセージでも確認できるようにしていただければと思います。</>, romaji: "Tegaki no memo o yomu no ga sukoshi muzukashii node, shigoto no renraku o messeeji demo kakunin dekiru you ni shite itadakereba to omoimasu.", translation: "Agak sulit bagi saya membaca catatan tulisan tangan. Saya akan sangat terbantu bila informasi pekerjaan juga bisa diperiksa melalui pesan.", audioFileName: "irodori-preintermediate-17-u020.mp3" },
        { speakerId: "akiko", japanese: <>なるほど。大切な連絡から、メッセージでも送るようにできるか考えてみます。</>, romaji: "Naruhodo. Taisetsu na renraku kara, messeeji demo okuru you ni dekiru ka kangaete mimasu.", translation: "Begitu, ya. Saya akan mempertimbangkan apakah informasi penting bisa dikirim melalui pesan juga.", audioFileName: "irodori-preintermediate-17-u021.mp3" },
      ],
    },
    {
      title: "Meminta saran tentang masalah di tempat kerja",
      speakers: [sota, kenji],
      utterances: [
        { speakerId: "sota", japanese: <>最近、仕事のことで少し悩んでいるんです。</>, romaji: "Saikin, shigoto no koto de sukoshi nayande iru n desu.", translation: "Akhir-akhir ini saya sedikit memikirkan masalah pekerjaan.", audioFileName: "irodori-preintermediate-17-u022.mp3" },
        { speakerId: "kenji", japanese: <>そうなんですか。何かあったんですか。</>, romaji: "Sou nan desu ka. Nanika atta n desu ka?", translation: "Oh begitu. Apakah ada sesuatu yang terjadi?", audioFileName: "irodori-preintermediate-17-u023.mp3" },
        { speakerId: "sota", japanese: <>残業が続いていて、休みも予定どおりに取れないことがあるんです。でも、誰に相談したらいいかわからなくて。</>, romaji: "Zangyou ga tsuzuite ite, yasumi mo yotei doori ni torenai koto ga aru n desu. Demo, dare ni soudan shitara ii ka wakaranakute.", translation: "Lembur terus berlanjut, dan kadang saya tidak bisa mengambil hari libur sesuai jadwal. Namun, saya tidak tahu harus berkonsultasi dengan siapa.", audioFileName: "irodori-preintermediate-17-u024.mp3" },
        { speakerId: "kenji", japanese: <>それは大変ですね。社内の相談担当か、公的な労働相談窓口に聞いてみるのはどうですか。</>, romaji: "Sore wa taihen desu ne. Shanai no soudan tantou ka, kouteki na roudou soudan madoguchi ni kiite miru no wa dou desu ka?", translation: "Wah, itu berat. Bagaimana kalau bertanya kepada petugas konsultasi di perusahaan atau layanan konsultasi ketenagakerjaan resmi?", audioFileName: "irodori-preintermediate-17-u025.mp3" },
        { speakerId: "sota", japanese: <>そうですね。まず、勤務時間や休みの記録を整理してみます。教えてくれてありがとうございます。</>, romaji: "Sou desu ne. Mazu, kinmu jikan ya yasumi no kiroku o seiri shite mimasu. Oshiete kurete arigatou gozaimasu.", translation: "Betul juga. Pertama, saya akan merapikan catatan jam kerja dan hari libur. Terima kasih sudah memberi saran.", audioFileName: "irodori-preintermediate-17-u026.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Panduan singkat bagi staf baru",
    lead: "Dokumen berikut adalah contoh peraturan internal sebuah restoran fiktif. Bacalah setiap bagian dan bedakan aturan yang wajib dilakukan dengan hal yang tidak diperbolehkan.",
    paragraphs: [
      { japanese: <>【制服・服装】指定された制服を着用すること。制服は清潔に保つこと。滑りにくい靴を履き、サンダルは使用しないこと。</>,
        romaji: "【Seifuku・fukusou】Shitei sareta seifuku o chakuyou suru koto. Seifuku wa seiketsu ni tamotsu koto. Suberinikui kutsu o haki, sandaru wa shiyou shinai koto.", translation: "【Seragam dan pakaian】Kenakan seragam yang telah ditentukan. Jaga seragam agar tetap bersih. Gunakan sepatu yang tidak mudah licin dan jangan memakai sandal." },
      { japanese: <>【髪型・身だしなみ】髪が長い場合は、仕事中に結ぶこと。爪は短く整えること。化粧は自然にして、強い香水や派手なアクセサリーは使用しないこと。</>,
        romaji: "【Kamigata・midashinami】Kami ga nagai baai wa, shigotochuu ni musubu koto. Tsume wa mijikaku totonoeru koto. Keshou wa shizen ni shite, tsuyoi kousui ya hade na akusesarii wa shiyou shinai koto.", translation: "【Rambut dan penampilan】Jika rambut panjang, ikat selama bekerja. Rapikan kuku hingga pendek. Gunakan riasan yang sederhana dan jangan menggunakan parfum beraroma kuat atau aksesori yang mencolok." },
      { japanese: <>【衛生管理】勤務を始める前、トイレのあと、食品に触れる前には、必ず手を洗うこと。体調が悪い場合は、無理をせず、早めに担当者へ連絡すること。</>,
        romaji: "【Eisei kanri】Kinmu o hajimeru mae, toire no ato, shokuhin ni fureru mae ni wa, kanarazu te o arau koto. Taichou ga warui baai wa, muri o sezu, hayame ni tantousha e renraku suru koto.", translation: "【Kebersihan】Cuci tangan sebelum mulai bekerja, setelah dari toilet, dan sebelum menyentuh makanan. Jika kondisi tubuh sedang tidak baik, jangan memaksakan diri dan hubungi penanggung jawab lebih awal." },
      { japanese: <>【連絡・報告】遅刻や欠勤をする場合は、できるだけ早く連絡すること。仕事でわからないことがあれば、自分で決めず、先輩や担当者に確認すること。規則は定期的に見直されるため、最新の内容を確認してください。</>,
        romaji: "【Renraku・houkoku】Chikoku ya kekkin o suru baai wa, dekiru dake hayaku renraku suru koto. Shigoto de wakaranai koto ga areba, jibun de kimezu, senpai ya tantousha ni kakunin suru koto. Kisoku wa teikiteki ni minaosareru tame, saishin no naiyou o kakunin shite kudasai.", translation: "【Komunikasi dan laporan】Jika akan terlambat atau tidak masuk, beri kabar sesegera mungkin. Jika ada hal yang belum dipahami dalam pekerjaan, jangan memutuskan sendiri; tanyakan kepada senior atau penanggung jawab. Karena peraturan diperbarui secara berkala, periksa isi terbarunya." },
    ],
  },
  vocabRows: [
    ["職場", "しょくば · shokuba", "Tempat kerja"],
    ["仕事", "しごと · shigoto", "Pekerjaan"],
    ["従業員", "じゅうぎょういん · juugyouin", "Karyawan"],
    ["社員", "しゃいん · shain", "Pegawai perusahaan"],
    ["先輩", "せんぱい · senpai", "Senior; rekan yang lebih dahulu bekerja"],
    ["後輩", "こうはい · kouhai", "Junior; rekan yang lebih baru"],
    ["上司", "じょうし · joushi", "Atasan"],
    ["同僚", "どうりょう · douryou", "Rekan kerja"],
    ["指示", "しじ · shiji", "Instruksi; arahan"],
    ["説明", "せつめい · setsumei", "Penjelasan"],
    ["担当", "たんとう · tantou", "Penanggung jawab; tugas yang ditangani"],
    ["品出し", "しなだし · shinadashi", "Menyusun barang ke rak penjualan"],
    ["商品", "しょうひん · shouhin", "Barang dagangan; produk"],
    ["並べる", "ならべる · naraberu", "Menyusun; menata berjajar"],
    ["順番", "じゅんばん · junban", "Urutan; giliran"],
    ["ラベル", "ラベル · raberu", "Label"],
    ["賞味期限", "しょうみきげん · shoumikigen", "Tanggal baik dikonsumsi sebelum kualitasnya menurun (best-before)"],
    ["提出", "ていしゅつ · teishutsu", "Penyerahan; mengumpulkan dokumen"],
    ["申請", "しんせい · shinsei", "Pengajuan; permohonan resmi"],
    ["遅刻", "ちこく · chikoku", "Keterlambatan"],
    ["遅延", "ちえん · chien", "Keterlambatan; penundaan"],
    ["欠勤", "けっきん · kekkin", "Tidak masuk kerja"],
    ["証明書", "しょうめいしょ · shoumeisho", "Surat keterangan; sertifikat"],
    ["受話器", "じゅわき · juwaki", "Gagang telepon"],
    ["失礼", "しつれい · shitsurei", "Tidak sopan; permisi"],
    ["印象", "いんしょう · inshou", "Kesan"],
    ["提供する", "ていきょうする · teikyou suru", "Menyediakan; menyajikan"],
    ["向き", "むき · muki", "Arah; posisi menghadap"],
    ["制服", "せいふく · seifuku", "Seragam"],
    ["着用する", "ちゃくようする · chakuyou suru", "Mengenakan (pakaian/seragam)"],
    ["清潔", "せいけつ · seiketsu", "Bersih; higienis"],
    ["衛生", "えいせい · eisei", "Kebersihan dan kesehatan"],
    ["身だしなみ", "みだしなみ · midashinami", "Kerapian dan penampilan diri"],
    ["髪型", "かみがた · kamigata", "Gaya rambut"],
    ["髪色", "かみいろ · kamiiro", "Warna rambut"],
    ["爪", "つめ · tsume", "Kuku"],
    ["化粧", "けしょう · keshou", "Riasan; tata rias"],
    ["香水", "こうすい · kousui", "Parfum"],
    ["整える", "ととのえる · totonoeru", "Merapikan; menata"],
    ["避ける", "さける · sakeru", "Menghindari"],
    ["勤務中", "きんむちゅう · kinmuchuu", "Selama jam kerja"],
    ["規則", "きそく · kisoku", "Peraturan"],
    ["不可", "ふか · fuka", "Tidak diperbolehkan"],
    ["給料", "きゅうりょう · kyuuryou", "Gaji"],
    ["残業", "ざんぎょう · zangyou", "Lembur"],
    ["勤務条件", "きんむじょうけん · kinmu jouken", "Kondisi atau ketentuan kerja"],
    ["面談", "めんだん · mendan", "Pertemuan atau wawancara pribadi"],
    ["要望", "ようぼう · youbou", "Permintaan; harapan"],
    ["不満", "ふまん · fuman", "Ketidakpuasan; keluhan"],
    ["改善", "かいぜん · kaizen", "Perbaikan"],
    ["連絡", "れんらく · renraku", "Kontak; pemberitahuan"],
    ["手書き", "てがき · tegaki", "Tulisan tangan"],
    ["相談", "そうだん · soudan", "Konsultasi; meminta saran"],
    ["窓口", "まどぐち · madoguchi", "Loket; bagian layanan"],
    ["労働", "ろうどう · roudou", "Ketenagakerjaan; tenaga kerja"],
    ["手洗い", "てあらい · tearai", "Mencuci tangan"],
  ],
  kanjiWords: [
    ["給料", "きゅうりょう · kyuuryou", "Gaji"],
    ["欠勤", "けっきん · kekkin", "Tidak masuk kerja"],
    ["会議", "かいぎ · kaigi", "Rapat; pertemuan"],
    ["残業", "ざんぎょう · zangyou", "Lembur"],
    ["規則", "きそく · kisoku", "Peraturan"],
    ["髪型", "かみがた · kamigata", "Gaya rambut"],
    ["不可", "ふか · fuka", "Tidak diperbolehkan"],
    ["係", "かかり · kakari", "Bagian; petugas yang bertanggung jawab"],
    ["速い", "はやい · hayai", "Cepat"],
    ["遅刻する", "ちこくする · chikoku suru", "Terlambat datang"],
    ["従業員", "じゅうぎょういん · juugyouin", "Karyawan"],
  ],
  grammarNotes: [
    {
      title: "01 · Memberi instruksi sederhana",
      pattern: "V-て + ください",
      example: <>ラベルを前に向けてください。<br />わからないことがあったら、先輩に聞いてください。</>, romaji: "Raberu o mae ni mukete kudasai. / Wakaranai koto ga attara, senpai ni kiite kudasai.",
      note: "Pola V-てください digunakan untuk meminta atau mengarahkan seseorang melakukan sesuatu. Di tempat kerja, pola ini cocok untuk instruksi yang jelas dan sopan kepada rekan atau staf baru. Jika perlu, tambahkan alasan agar orang yang menerima instruksi memahami tujuannya.",
    },
    {
      title: "02 · Meminta sesuatu disiapkan terlebih dahulu",
      pattern: "V-て + おく ／ V-ておいてください",
      example: <>申請書に名前を書いておいてください。<br />会議の前に資料を準備しておきます。</>, romaji: "Shinseisho ni namae o kaite oite kudasai. / Kaigi no mae ni shiryou o junbi shite okimasu.",
      note: "V-ておく menunjukkan bahwa suatu tindakan dilakukan lebih awal sebagai persiapan atau agar hasilnya siap digunakan nanti. Dalam instruksi, V-ておいてください berarti 'tolong lakukan terlebih dahulu'. Contoh: 書く → 書いておく, 準備する → 準備しておく. Maknanya bukan sekadar melakukan tindakan saat itu juga.",
    },
    {
      title: "03 · Menyatakan aturan tertulis",
      pattern: "V-ること ／ V-ないこと",
      example: <>勤務中は制服を着用すること。<br />仕事中にアクセサリーをつけないこと。</>, romaji: "Kinmuchuu wa seifuku o chakuyou suru koto. / Shigotochuu ni akusesarii o tsukenai koto.",
      note: "Pola ini sering digunakan dalam peraturan, pengumuman, atau dokumen resmi. Untuk menyatakan hal yang wajib dilakukan, tambahkan こと pada bentuk kamus: 着用すること. Untuk larangan, gunakan bentuk ない lalu tambahkan こと: つけないこと. Bentuk ini terdengar seperti aturan tertulis, bukan percakapan santai.",
    },
    {
      title: "04 · Menggunakan ungkapan sopan dalam layanan",
      pattern: "N + でございます",
      example: <>はい、ふで食堂でございます。<br />こちらが本日のメニューでございます。</>, romaji: "Hai, Fude Shokudou de gozaimasu. / Kochira ga honjitsu no menyuu de gozaimasu.",
      note: "でございます adalah bentuk yang lebih sopan dari です. Ungkapan ini sering digunakan oleh staf toko, restoran, atau perusahaan ketika berbicara kepada pelanggan, misalnya saat menjawab telepon atau menyajikan sesuatu. Gunakan sesuai situasi layanan; tidak perlu memakainya saat berbicara santai dengan teman.",
    },
    {
      title: "05 · Mengutarakan permintaan secara halus",
      pattern: "V-ていただければと思います ／ V-ていただければありがたいです",
      example: <>連絡をメッセージでも送っていただければと思います。<br />少し早めに予定を知らせていただければありがたいです。</>, romaji: "Renraku o messeeji demo okutte itadakereba to omoimasu. / Sukoshi hayame ni yotei o shirasete itadakereba arigatai desu.",
      note: "Ungkapan ini membantu menyampaikan permintaan kepada atasan atau orang yang perlu dihormati tanpa terdengar memerintah. いただく adalah bentuk rendah hati dari もらう. Bentuk いただければ merupakan bentuk syarat dari bentuk potensial いただける, sehingga secara harfiah menyampaikan harapan 'kalau berkenan melakukan ...'. Kamu juga dapat menutupnya dengan 助かります atau ありがたいです.",
    },
    {
      title: "06 · Membuka topik yang sensitif dengan hati-hati",
      pattern: "〜んですが ／ もしできれば ／ 〜とありがたいです",
      example: <>仕事の連絡について、相談したいことがあるんですが。<br />もしできれば、会議の資料を前の日に送っていただけるとありがたいです。</>, romaji: "Shigoto no renraku ni tsuite, soudan shitai koto ga aru n desu ga. / Moshi dekireba, kaigi no shiryou o mae no hi ni okutte itadakeru to arigatai desu.",
      note: "Saat menyampaikan masalah atau usulan, jangan langsung menyalahkan orang lain. Awali dengan pembuka seperti 相談したいことがあるんですが, lalu jelaskan keadaan secara spesifik dan sampaikan harapan dengan sopan. もしできれば berarti 'kalau memungkinkan'. Cara ini membuat percakapan lebih mudah dilanjutkan dan memberi ruang bagi lawan bicara untuk menanggapi.",
    },
  ],
  writingPractice: {
    title: "Menulis pesan untuk meminta saran tentang pekerjaan",
    instruction: "Bayangkan kamu bekerja di sebuah tempat kerja fiktif dan mengalami satu masalah, misalnya jadwal yang sering berubah, informasi kerja yang sulit dipahami, atau kesulitan berkoordinasi. Tulis pesan 6–8 kalimat kepada teman atau kenalan. Awali dengan sapaan, jelaskan situasi dan contoh konkretnya, ceritakan apa yang sudah kamu coba, lalu tanyakan kepada siapa sebaiknya berkonsultasi. Gunakan pembuka yang halus dan satu kalimat permintaan.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>お久しぶりです。実は、最近仕事のことで少し相談があります。シフトの変更が急に知らされることが多くて、予定を立てにくいんです。担当者に確認しましたが、まだ連絡の方法は変わっていません。もしよければ、こういう問題はどこに相談したらいいか、教えていただけませんか。よろしくお願いします。</>,
    romaji: "Ohisashiburi desu. Jitsu wa, saikin shigoto no koto de sukoshi soudan ga arimasu. Shifuto no henkou ga kyuu ni shirasareru koto ga ookute, yotei o tate nikui n desu. Tantousha ni kakunin shimashita ga, mada renraku no houhou wa kawatte imasen. Moshi yokereba, kou iu mondai wa doko ni soudan shitara ii ka, oshiete itadakemasen ka? Yoroshiku onegaishimasu.",
    exampleTranslation: "Sudah lama tidak berkabar. Sebenarnya, akhir-akhir ini saya ingin berkonsultasi sedikit mengenai pekerjaan. Perubahan jadwal sering diberitahukan secara mendadak, sehingga sulit bagi saya menyusun rencana. Saya sudah menanyakannya kepada penanggung jawab, tetapi cara pemberitahuannya belum berubah. Kalau tidak keberatan, bisakah kamu memberi tahu saya ke mana sebaiknya berkonsultasi mengenai masalah seperti ini? Terima kasih sebelumnya.",
    placeholder: "お久しぶりです。実は、最近仕事のことで相談があります。＿＿のため、少し困っています。＿＿に聞いてみましたが、まだ変わっていません。もしよければ、＿＿について教えていただけませんか。",
  },
  simulations: [
    {
      title: "01 · Memberi arahan kepada staf baru",
      heading: "Memilih instruksi yang jelas",
      prompt: "Kamu sedang mengajari rekan baru menyusun barang di rak. Kamu ingin label menghadap ke depan. Ungkapan mana yang paling tepat?",
      japanese: <>ラベルを前に向けてください。</>,
      translation: "Tolong arahkan labelnya ke depan.",
      options: [
        { key: "a", label: "ラベルを前に向けてください。", meaning: "Instruksi langsung, jelas, dan tetap sopan." },
        { key: "b", label: "ラベルを前に向けたところです。", meaning: "Artinya baru saja mengarahkan label ke depan." },
        { key: "c", label: "ラベルを前に向けないことができます。", meaning: "Bentuk ini tidak menyampaikan instruksi yang dimaksud." },
      ],
      answer: "a",
      explanation: "Untuk memberi instruksi kerja sederhana, gunakan bentuk てください dan sebutkan tindakan yang diharapkan dengan jelas.",
    },
    {
      title: "02 · Memahami dokumen peraturan",
      heading: "Membedakan kewajiban dan larangan",
      prompt: "Dalam dokumen tertulis 「勤務中は制服を着用すること」. Apa maksud aturan tersebut?",
      japanese: <>勤務中は制服を着用すること。</>,
      translation: "Seragam wajib dikenakan selama jam kerja.",
      options: [
        { key: "a", label: "Staf boleh memilih pakaian sendiri.", meaning: "Kalimat tersebut menyatakan kewajiban, bukan pilihan." },
        { key: "b", label: "Staf wajib mengenakan seragam selama bekerja.", meaning: "V-ること digunakan untuk menyatakan kewajiban dalam peraturan." },
        { key: "c", label: "Staf dilarang mengenakan seragam.", meaning: "Larangan akan menggunakan bentuk V-ないこと." },
      ],
      answer: "b",
      explanation: "Bentuk kamus + こと menyatakan hal yang harus dilakukan dalam dokumen peraturan.",
    },
    {
      title: "03 · Menyampaikan permintaan kepada atasan",
      heading: "Memilih ungkapan yang lebih halus",
      prompt: "Kamu ingin meminta agar jadwal rapat diberitahukan lebih awal. Ungkapan mana yang paling sesuai kepada atasan?",
      japanese: <>会議の予定を、もう少し早く知らせていただければと思います。</>,
      translation: "Saya berharap jadwal rapat bisa diberitahukan sedikit lebih awal.",
      options: [
        { key: "a", label: "会議の予定を早く知らせてください。", meaning: "Kalimat ini bisa dipakai untuk instruksi, tetapi terdengar terlalu langsung kepada atasan." },
        { key: "b", label: "会議の予定を、もう少し早く知らせていただければと思います。", meaning: "Ungkapan ini menyampaikan harapan secara lebih sopan." },
        { key: "c", label: "会議の予定を知らせたくありません。", meaning: "Kalimat ini berarti tidak ingin memberitahukan jadwal rapat." },
      ],
      answer: "b",
      explanation: "V-ていただければと思います merupakan cara halus untuk menyampaikan permintaan kepada orang yang perlu dihormati.",
    },
    {
      title: "04 · Meminta saran tentang masalah kerja",
      heading: "Menjelaskan keadaan dan meminta informasi",
      prompt: "Jadwal kerja sering berubah secara mendadak dan kamu belum tahu harus bertanya kepada siapa. Apa isi pesan yang paling membantu teman memahami situasimu?",
      japanese: <>シフトの変更が急に知らされることが多くて、予定を立てにくいんです。どこに相談したらいいか、教えてもらえませんか。</>,
      translation: "Perubahan jadwal sering diberitahukan mendadak sehingga sulit menyusun rencana. Bisakah kamu memberi tahu saya ke mana sebaiknya berkonsultasi?",
      options: [
        { key: "a", label: "仕事は大変です。", meaning: "Terlalu umum; belum menjelaskan masalah atau pertanyaan yang dibutuhkan." },
        { key: "b", label: "シフトの変更が急に知らされることが多くて、予定を立てにくいんです。どこに相談したらいいか、教えてもらえませんか。", meaning: "Menjelaskan masalah secara spesifik dan meminta informasi yang jelas." },
        { key: "c", label: "今日はいい天気ですね。", meaning: "Tidak berkaitan dengan masalah pekerjaan." },
      ],
      answer: "b",
      explanation: "Pesan konsultasi sebaiknya menjelaskan contoh masalah, dampaknya, dan jenis bantuan atau informasi yang ingin diperoleh.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「後輩」?</>, options: [{ key: "a", label: "Rekan yang lebih baru atau junior." }, { key: "b", label: "Atasan perusahaan." }, { key: "c", label: "Pelanggan." }], answer: "a", explanation: <>後輩 adalah orang yang lebih baru dalam kelompok, sekolah, atau tempat kerja dibanding pembicara.</> },
    { prompt: <>Ungkapan 「ラベルを前に向けてください」 merupakan contoh ...</>, options: [{ key: "a", label: "Instruksi atau permintaan sederhana." }, { key: "b", label: "Larangan tertulis." }, { key: "c", label: "Keluhan tentang gaji." }], answer: "a", explanation: <>V-てください digunakan untuk meminta seseorang melakukan tindakan tertentu dengan sopan.</> },
    { prompt: <>Manakah bentuk larangan yang cocok untuk dokumen peraturan?</>, options: [{ key: "a", label: <>アクセサリーをつけないこと。</> }, { key: "b", label: <>アクセサリーをつけること。</> }, { key: "c", label: <>アクセサリーをつけてください。</> }], answer: "a", explanation: <>Bentuk V-ない + こと digunakan untuk menyatakan hal yang tidak boleh dilakukan dalam peraturan.</> },
    { prompt: <>Apa arti 「でございます」 dibandingkan 「です」?</>, options: [{ key: "a", label: "Bentuk yang lebih sopan, sering dipakai dalam layanan." }, { key: "b", label: "Bentuk kasual untuk teman dekat." }, { key: "c", label: "Bentuk lampau." }], answer: "a", explanation: <>Nでございます merupakan ungkapan lebih sopan dari Nです dan umum digunakan dalam layanan pelanggan.</> },
    { prompt: <>Pilih ungkapan yang menyampaikan permintaan secara halus kepada atasan.</>, options: [{ key: "a", label: <>連絡を早くしていただければと思います。</> }, { key: "b", label: <>連絡を早くしろ。</> }, { key: "c", label: <>連絡をしないこと。</> }], answer: "a", explanation: <>〜ていただければと思います menyampaikan harapan atau permintaan secara lebih hormat.</> },
    { prompt: <>Apa yang perlu dicantumkan dalam pesan untuk meminta saran mengenai masalah kerja?</>, options: [{ key: "a", label: "Situasi konkret, dampaknya, dan informasi yang ingin ditanyakan." }, { key: "b", label: "Hanya nama tempat kerja." }, { key: "c", label: "Hanya salam tanpa penjelasan." }], answer: "a", explanation: <>Penjelasan konkret akan membantu penerima memahami masalah dan memberi saran yang relevan.</> },
  ],
  quizQuestions: [
    { prompt: <>Pilih kalimat yang meminta seseorang menyiapkan dokumen sebelum rapat.</>, options: [{ key: "a", label: <>会議の前に資料を準備しておいてください。</> }, { key: "b", label: <>会議の前に資料を準備したくないです。</> }, { key: "c", label: <>会議の前に資料を準備されたところです。</> }], answer: "a", explanation: <>準備しておいてください berasal dari V-ておく dan berarti tolong siapkan terlebih dahulu.</> },
    { prompt: <>Apa arti 「遅刻・欠勤の場合は、早めに連絡すること」?</>, options: [{ key: "a", label: "Jika terlambat atau tidak masuk, wajib memberi kabar lebih awal." }, { key: "b", label: "Jika terlambat, tidak perlu memberi kabar." }, { key: "c", label: "Hanya atasan yang boleh menghubungi." }], answer: "a", explanation: <>連絡すること adalah aturan tertulis yang mewajibkan orang memberi kabar.</> },
    { prompt: <>Pilih ungkapan yang tepat untuk menjawab telepon pelanggan atas nama restoran.</>, options: [{ key: "a", label: <>はい、ふで食堂でございます。</> }, { key: "b", label: <>もしもし、ふで食堂だよ。</> }, { key: "c", label: <>ふで食堂だった。</> }], answer: "a", explanation: <>でございます adalah bentuk layanan yang lebih sopan daripada です.</> },
    { prompt: <>Apa fungsi 「もしできれば」 ketika menyampaikan usulan?</>, options: [{ key: "a", label: "Melembutkan permintaan dengan arti kalau memungkinkan." }, { key: "b", label: "Menyatakan sesuatu pasti terjadi." }, { key: "c", label: "Menyampaikan larangan." }], answer: "a", explanation: <>もしできれば memberi ruang bagi lawan bicara dan membuat usulan terdengar tidak memaksa.</> },
    { prompt: <>Pilih pernyataan yang sesuai dengan peraturan 「香水を使用しないこと」.</>, options: [{ key: "a", label: "Parfum tidak boleh digunakan." }, { key: "b", label: "Parfum harus digunakan." }, { key: "c", label: "Parfum sudah digunakan." }], answer: "a", explanation: <>使用しないこと merupakan aturan larangan karena menggunakan bentuk ない + こと.</> },
    { prompt: <>Dalam pesan konsultasi, setelah menjelaskan masalah, hal apa yang paling tepat ditanyakan?</>, options: [{ key: "a", label: "Ke mana atau kepada siapa sebaiknya berkonsultasi." }, { key: "b", label: "Warna seragam teman." }, { key: "c", label: "Menu makan siang kemarin." }], answer: "a", explanation: <>Pertanyaan yang spesifik membantu penerima memberikan informasi atau arahan yang berguna.</> },
  ],
};

async function IrodoriPreIntermediateLessonSeventeenContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonSeventeenPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonSeventeenContent />
    </Suspense>
  );
}
