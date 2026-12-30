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
const sota = { ...speakers.sota, name: "Sota", role: "Rekan kerja" };
const akiko = { ...speakers.akiko, name: "Akiko", role: "Manajer" };
const kenji = { ...speakers.kenji, name: "Kenji", role: "Pewawancara" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-18",
  number: 18,
  title: "Saya akan senang jika diberi kesempatan bekerja di sana.",
  japaneseTitle: "働かせていただければ、うれしいです",
  description: "Memahami cerita tentang pekerjaan, mengikuti laporan dan pengumuman rapat, mencari informasi penting dari iklan lowongan, serta menjelaskan pengalaman, kemampuan, dan alasan memilih pekerjaan saat wawancara.",
  emblem: "働",
  tags: ["Memahami cerita pekerjaan", "Mengikuti laporan rapat", "Membaca lowongan kerja", "Menjawab pertanyaan wawancara"],
  canDos: [
    { id: "understand-work-stories", source: "TARGET KOMUNIKASI 59 · A2", text: "Memahami percakapan sederhana tentang pekerjaan orang lain, termasuk jenis pekerjaan dan pendapat mereka tentang pekerjaan tersebut." },
    { id: "understand-workplace-reports", source: "TARGET KOMUNIKASI 60 · B1", text: "Memahami garis besar informasi dan laporan pekerjaan yang cukup terperinci dalam rapat atau pengarahan di tempat kerja." },
    { id: "read-job-postings", source: "TARGET KOMUNIKASI 61 · A2", text: "Menemukan informasi yang dibutuhkan dari iklan lowongan, seperti jenis pekerjaan, gaji, lokasi, jam kerja, dan cara melamar." },
    { id: "explain-job-abilities", source: "TARGET KOMUNIKASI 62 · B1", text: "Menjelaskan pengalaman, kemampuan, hal yang dikuasai, dan alasan memilih pekerjaan dalam wawancara kerja secara cukup terperinci." },
  ],
  conversations: [
    {
      title: "Membicarakan pekerjaan dan kesan terhadapnya",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "yui", japanese: <>ソウタさんは、今、どんな仕事をしているんですか。</>, romaji: "Souta-san wa, ima, donna shigoto o shite iru n desu ka?", translation: "Sota, sekarang bekerja di bidang apa?", audioFileName: "irodori-preintermediate-18-u001.mp3" },
        { speakerId: "sota", japanese: <>ホテルで働いています。主にフロントで、チェックインや予約の管理をしています。</>, romaji: "Hoteru de hataraite imasu. Omo ni furonto de, chekkuin ya yoyaku no kanri o shite imasu.", translation: "Saya bekerja di hotel. Sebagian besar bertugas di resepsionis, seperti menangani check-in dan mengelola reservasi.", audioFileName: "irodori-preintermediate-18-u002.mp3" },
        { speakerId: "yui", japanese: <>仕事はどうですか。忙しいですか。</>, romaji: "Shigoto wa dou desu ka. Isogashii desu ka?", translation: "Bagaimana pekerjaannya? Sibuk?", audioFileName: "irodori-preintermediate-18-u003.mp3" },
        { speakerId: "sota", japanese: <>忙しい日もありますが、お客様に喜んでもらえると、やりがいがあると思います。</>, romaji: "Isogashii hi mo arimasu ga, okyakusama ni yorokonde moraeru to, yarigai ga aru to omoimasu.", translation: "Ada hari-hari yang sibuk, tetapi rasanya memuaskan ketika bisa membuat tamu merasa senang.", audioFileName: "irodori-preintermediate-18-u004.mp3" },
        { speakerId: "yui", japanese: <>そうなんですね。私は人と話すのが好きなので、接客の仕事に向いているかもしれません。</>, romaji: "Sou nan desu ne. Watashi wa hito to hanasu no ga suki na node, sekkyaku no shigoto ni muite iru kamoshiremasen.", translation: "Oh, begitu. Saya suka berbicara dengan orang, jadi mungkin pekerjaan pelayanan cocok untuk saya.", audioFileName: "irodori-preintermediate-18-u005.mp3" },
        { speakerId: "sota", japanese: <>いいと思います。まずは、どんな仕事があるか調べてみるといいですよ。</>, romaji: "Ii to omoimasu. Mazu wa, donna shigoto ga aru ka shirabete miru to ii desu yo.", translation: "Menurut saya, itu ide bagus. Sebaiknya mulai dengan mencari tahu pekerjaan seperti apa saja yang tersedia.", audioFileName: "irodori-preintermediate-18-u006.mp3" },
      ],
    },
    {
      title: "Memahami pengarahan sebelum mulai bekerja",
      speakers: [akiko, yui],
      utterances: [
        { speakerId: "akiko", japanese: <>それでは、朝の連絡を始めます。今日は午後二時ごろ、団体のお客様が二十名いらっしゃる予定です。</>, romaji: "Sore de wa, asa no renraku o hajimemasu. Kyou wa gogo ni-ji goro, dantai no okyakusama ga nijuu-mei irassharu yotei desu.", translation: "Baik, kita mulai pengarahan pagi. Hari ini sekitar pukul dua siang, rombongan tamu sebanyak dua puluh orang dijadwalkan datang.", audioFileName: "irodori-preintermediate-18-u007.mp3" },
        { speakerId: "yui", japanese: <>フロントでは、何を準備すればいいですか。</>, romaji: "Furonto de wa, nani o junbi sureba ii desu ka?", translation: "Apa yang harus disiapkan oleh bagian resepsionis?", audioFileName: "irodori-preintermediate-18-u008.mp3" },
        { speakerId: "akiko", japanese: <>チェックインの書類を人数分用意して、部屋の鍵を確認しておいてください。</>, romaji: "Chekkuin no shorui o ninzuu-bun youi shite, heya no kagi o kakunin shite oite kudasai.", translation: "Siapkan dokumen check-in sesuai jumlah tamu dan periksa kunci kamar terlebih dahulu.", audioFileName: "irodori-preintermediate-18-u009.mp3" },
        { speakerId: "yui", japanese: <>車いすを使うお客様もいらっしゃいますか。</>, romaji: "Kurumaisu o tsukau okyakusama mo irasshaimasu ka?", translation: "Apakah ada tamu yang menggunakan kursi roda juga?", audioFileName: "irodori-preintermediate-18-u010.mp3" },
        { speakerId: "akiko", japanese: <>はい。入口からエレベーターまでの移動経路を確認してください。問題があれば、すぐに担当者へ連絡してください。</>, romaji: "Hai. Iriguchi kara erebeetaa made no idou keiro o kakunin shite kudasai. Mondai ga areba, sugu ni tantousha e renraku shite kudasai.", translation: "Ada. Periksa jalur dari pintu masuk ke lift. Jika ada masalah, segera hubungi penanggung jawab.", audioFileName: "irodori-preintermediate-18-u011.mp3" },
        { speakerId: "yui", japanese: <>わかりました。準備ができたら、報告します。</>, romaji: "Wakarimashita. Junbi ga dekitara, houkoku shimasu.", translation: "Baik. Setelah persiapannya selesai, saya akan melapor.", audioFileName: "irodori-preintermediate-18-u012.mp3" },
      ],
    },
    {
      title: "Mengikuti laporan perkembangan proyek",
      speakers: [sota, akiko],
      utterances: [
        { speakerId: "akiko", japanese: <>次に、アプリ開発の進捗について報告してください。</>, romaji: "Tsugi ni, apuri kaihatsu no shinchoku ni tsuite houkoku shite kudasai.", translation: "Selanjutnya, silakan laporkan perkembangan pengembangan aplikasi.", audioFileName: "irodori-preintermediate-18-u013.mp3" },
        { speakerId: "sota", japanese: <>はい。テストは予定どおり進んでいて、主な機能の確認は終わりました。</>, romaji: "Hai. Tesuto wa yotei doori susunde ite, omona kinou no kakunin wa owarimashita.", translation: "Baik. Pengujian berjalan sesuai jadwal dan pemeriksaan fungsi utama sudah selesai.", audioFileName: "irodori-preintermediate-18-u014.mp3" },
        { speakerId: "akiko", japanese: <>納品の締め切りは、来週の金曜日のはずですね。</>, romaji: "Nouhin no shimekiri wa, raishuu no kinyoubi no hazu desu ne.", translation: "Batas penyerahannya seharusnya Jumat minggu depan, benar?", audioFileName: "irodori-preintermediate-18-u015.mp3" },
        { speakerId: "sota", japanese: <>はい。今のところ、大きな問題はないはずですが、追加の修正が必要になるかもしれません。</>, romaji: "Hai. Ima no tokoro, ookina mondai wa nai hazu desu ga, tsuika no shuusei ga hitsuyou ni naru kamoshiremasen.", translation: "Betul. Untuk saat ini sepertinya tidak ada masalah besar, tetapi mungkin masih diperlukan perbaikan tambahan.", audioFileName: "irodori-preintermediate-18-u016.mp3" },
        { speakerId: "akiko", japanese: <>万が一、予定に遅れそうな場合は、早めに知らせてください。対応策を一緒に考えましょう。</>, romaji: "Man ga ichi, yotei ni okuresou na baai wa, hayame ni shirasete kudasai. Taiousaku o issho ni kangaemashou.", translation: "Jika sewaktu-waktu tampaknya akan terlambat dari jadwal, beri tahu lebih awal. Mari kita pikirkan langkah penanganannya bersama.", audioFileName: "irodori-preintermediate-18-u017.mp3" },
        { speakerId: "sota", japanese: <>わかりました。問題があれば、すぐに報告します。</>, romaji: "Wakarimashita. Mondai ga areba, sugu ni houkoku shimasu.", translation: "Baik. Jika ada masalah, saya akan segera melaporkannya.", audioFileName: "irodori-preintermediate-18-u018.mp3" },
      ],
    },
    {
      title: "Membaca informasi lowongan dan menanyakan syarat",
      speakers: [yui, kenji],
      utterances: [
        { speakerId: "yui", japanese: <>この旅館の求人を見ました。仕事内容について、もう少し教えていただけますか。</>, romaji: "Kono ryokan no kyuujin o mimashita. Shigoto naiyou ni tsuite, mou sukoshi oshiete itadakemasu ka?", translation: "Saya melihat lowongan di penginapan ini. Bisakah Anda menjelaskan sedikit lebih banyak tentang tugas pekerjaannya?", audioFileName: "irodori-preintermediate-18-u019.mp3" },
        { speakerId: "kenji", japanese: <>フロントでの接客や、朝食会場の準備などを担当していただきます。</>, romaji: "Furonto de no sekkyaku ya, choushoku kaijou no junbi nado o tantou shite itadakimasu.", translation: "Tugasnya mencakup pelayanan di resepsionis dan menyiapkan area sarapan.", audioFileName: "irodori-preintermediate-18-u020.mp3" },
        { speakerId: "yui", japanese: <>勤務時間は、毎日同じですか。</>, romaji: "Kinmu jikan wa, mainichi onaji desu ka?", translation: "Apakah jam kerjanya sama setiap hari?", audioFileName: "irodori-preintermediate-18-u021.mp3" },
        { speakerId: "kenji", japanese: <>シフト制です。朝と夕方の時間帯があり、希望は面接のときに相談できます。</>, romaji: "Shifuto-sei desu. Asa to yuugata no jikantai ga ari, kibou wa mensetsu no toki ni soudan dekimasu.", translation: "Jadwalnya menggunakan sistem shift. Ada giliran pagi dan sore; preferensi jadwal bisa dibicarakan saat wawancara.", audioFileName: "irodori-preintermediate-18-u022.mp3" },
        { speakerId: "yui", japanese: <>応募するときは、履歴書を持参すればいいですか。</>, romaji: "Oubou suru toki wa, rirekisho o jisan sureba ii desu ka?", translation: "Apakah saya perlu membawa riwayat hidup saat melamar?", audioFileName: "irodori-preintermediate-18-u023.mp3" },
        { speakerId: "kenji", japanese: <>はい。写真を付けた履歴書をご用意ください。詳しいことは、募集ページにも書いてあります。</>, romaji: "Hai. Shashin o tsuketa rirekisho o goyoui kudasai. Kuwashii koto wa, boshuu peeji ni mo kaite arimasu.", translation: "Betul. Siapkan riwayat hidup yang dilengkapi foto. Informasi lengkap juga tertulis di halaman lowongan.", audioFileName: "irodori-preintermediate-18-u024.mp3" },
      ],
    },
    {
      title: "Menjelaskan pengalaman dan kemampuan dalam wawancara",
      speakers: [yui, kenji],
      utterances: [
        { speakerId: "kenji", japanese: <>これまで、どんな仕事を経験しましたか。</>, romaji: "Kore made, donna shigoto o keiken shimashita ka?", translation: "Pekerjaan seperti apa yang pernah Anda lakukan?", audioFileName: "irodori-preintermediate-18-u025.mp3" },
        { speakerId: "yui", japanese: <>以前、小さなゲストハウスで受付と予約の管理をしていました。お客様の質問に答えたり、地域の情報を紹介したりしていました。</>, romaji: "Izen, chiisana gesutohausu de uketsuke to yoyaku no kanri o shite imashita. Okyakusama no shitsumon ni kotaetari, chiiki no jouhou o shoukai shitari shite imashita.", translation: "Sebelumnya, saya bekerja di resepsionis dan mengelola reservasi di sebuah guesthouse kecil. Saya menjawab pertanyaan tamu dan memperkenalkan informasi tentang daerah setempat.", audioFileName: "irodori-preintermediate-18-u026.mp3" },
        { speakerId: "kenji", japanese: <>その経験を、こちらでどのように活かせると思いますか。</>, romaji: "Sono keiken o, kochira de dono you ni ikaseru to omoimasu ka?", translation: "Menurut Anda, bagaimana pengalaman itu bisa dimanfaatkan di tempat kami?", audioFileName: "irodori-preintermediate-18-u027.mp3" },
        { speakerId: "yui", japanese: <>お客様の様子を見て、必要な案内を考えることができます。また、簡単な質問なら日本語で対応できます。</>, romaji: "Okyakusama no yousu o mite, hitsuyou na annai o kangaeru koto ga dekimasu. Mata, kantan na shitsumon nara Nihongo de taiou dekimasu.", translation: "Saya bisa memperhatikan keadaan tamu dan memikirkan bantuan yang mereka butuhkan. Saya juga bisa melayani pertanyaan sederhana dalam bahasa Jepang.", audioFileName: "irodori-preintermediate-18-u028.mp3" },
        { speakerId: "kenji", japanese: <>この仕事に応募した理由を教えてください。</>, romaji: "Kono shigoto ni oubo shita riyuu o oshiete kudasai.", translation: "Tolong jelaskan alasan Anda melamar pekerjaan ini.", audioFileName: "irodori-preintermediate-18-u029.mp3" },
        { speakerId: "yui", japanese: <>人と話すことが好きで、これまでの経験も活かせると思いました。こちらで働かせていただければ、うれしいです。</>, romaji: "Hito to hanasu koto ga suki de, kore made no keiken mo ikaseru to omoimashita. Kochira de hatarakasete itadakereba, ureshii desu.", translation: "Saya suka berinteraksi dengan orang dan merasa pengalaman saya selama ini juga bisa dimanfaatkan. Saya akan senang sekali jika diberi kesempatan bekerja di sini.", audioFileName: "irodori-preintermediate-18-u030.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Membaca lowongan dan mempersiapkan wawancara",
    lead: "Halaman berikut berisi contoh lowongan fiktif dari tiga tempat kerja. Gunakan informasi yang tertulis untuk membandingkan tugas, bentuk pekerjaan, jam kerja, gaji, lokasi, dan cara melamar.",
    paragraphs: [
      { japanese: <>仕事を探すときは、仕事内容だけでなく、勤務場所や勤務時間、給与、休日なども確認しましょう。求人情報には、雇用形態や応募方法、面接のときに必要なものが書かれていることがあります。自分が大切にしたい条件を先に考えておくと、情報を比べやすくなります。</>,
        romaji: "Shigoto o sagasu toki wa, shigoto naiyou dake de naku, kinmu basho ya kinmu jikan, kyuuyo, kyuujitsu nado mo kakunin shimashou. Kyuujin jouhou ni wa, koyou keitai ya oubo houhou, mensetsu no toki ni hitsuyou na mono ga kakarete iru koto ga arimasu. Jibun ga taisetsu ni shitai jouken o saki ni kangaete oku to, jouhou o kurabeyasuku narimasu.", translation: "Saat mencari pekerjaan, periksa bukan hanya tugasnya, tetapi juga lokasi kerja, jam kerja, gaji, dan hari libur. Iklan lowongan terkadang mencantumkan bentuk pekerjaan, cara melamar, serta barang yang perlu dibawa saat wawancara. Jika sudah memikirkan kondisi yang penting bagimu, informasi akan lebih mudah dibandingkan." },
      { japanese: <>① みどりコンビニでは、アルバイトスタッフを募集しています。仕事内容は、レジ、商品の品出し、店内の清掃です。時給は一一〇〇円で、勤務時間は朝七時から十一時、または午後四時から八時です。週に二日から働くことができ、未経験の人も応募できます。応募方法はウェブフォームです。</>,
        romaji: "Ichi, Midori konbini de wa, arubaito sutaffu o boshuu shite imasu. Shigoto naiyou wa, reji, shouhin no shinadashi, tennai no seisou desu. Jikyuu wa sen hyaku en de, kinmu jikan wa asa shichiji kara juuichiji, mata wa gogo yoji kara hachiji desu. Shuu ni futsuka kara hataraku koto ga deki, mikeiken no hito mo oubo dekimasu. Oubo houhou wa webu foomu desu.", translation: "① Midori Convenience Store membuka lowongan staf paruh waktu. Tugasnya meliputi kasir, mengisi rak barang, dan membersihkan toko. Upah per jam adalah 1.100 yen. Jam kerja yang tersedia pukul 07.00–11.00 atau 16.00–20.00. Pekerjaan bisa dilakukan mulai dua hari per minggu dan pelamar tanpa pengalaman juga boleh mendaftar. Cara melamar melalui formulir web." },
      { japanese: <>② 北山工業では、正社員を募集しています。仕事は、小さな部品の組立と検査です。給与は月給二十四万円からで、勤務時間は午前八時半から午後五時半までです。勤務地は北山駅からバスで十分です。経験者は優遇されますが、入社後に研修があります。応募したい人は、履歴書をメールで送ってください。</>,
        romaji: "Ni, Kitayama Kougyou de wa, seishain o boshuu shite imasu. Shigoto wa, chiisana buhin no kumitate to kensa desu. Kyuuyo wa gekkyuu nijuu yonman en kara de, kinmu jikan wa gozen hachiji han kara gogo goji han made desu. Kinmu basho wa Kitayama eki kara basu de juppun desu. Keikensha wa yuuguu saremasu ga, nyuusha go ni kenshuu ga arimasu. Oubo shitai hito wa, rirekisho o meeru de okutte kudasai.", translation: "② Kitayama Industries membuka lowongan pegawai tetap. Pekerjaannya adalah merakit dan memeriksa komponen kecil. Gaji bulanan mulai dari 240.000 yen. Jam kerja pukul 08.30–17.30. Lokasinya sepuluh menit dengan bus dari Stasiun Kitayama. Pelamar berpengalaman akan diprioritaskan, tetapi tersedia pelatihan setelah diterima. Pelamar diminta mengirimkan riwayat hidup melalui email." },
      { japanese: <>③ 旅館あおばでは、フロントと食事会場のスタッフを募集しています。仕事は、お客様の受付、予約の確認、食事の準備と配膳です。給与は月給二十五万円からで、勤務はシフト制、一日の実働は八時間です。社員寮と食事の補助があります。休日はシフトを作る前に相談して決めます。応募方法は電話またはウェブで、面接には写真付きの履歴書と筆記用具を持参してください。</>,
        romaji: "San, Ryokan Aoba de wa, furonto to shokuji kaijou no sutaffu o boshuu shite imasu. Shigoto wa, okyakusama no uketsuke, yoyaku no kakunin, shokuji no junbi to haizen desu. Kyuuyo wa gekkyuu nijuu go-man en kara de, kinmu wa shifuto sei, ichinichi no jitsudou wa hachijikan desu. Shainryou to shokuji no hojo ga arimasu. Kyuujitsu wa shifuto o tsukuru mae ni soudan shite kimemasu. Oubo houhou wa denwa mata wa webu de, mensetsu ni wa shashin tsuki no rirekisho to hikki yougu o jisan shite kudasai.", translation: "③ Aoba Ryokan membuka lowongan staf resepsionis dan area makan. Tugasnya adalah menerima tamu, memeriksa reservasi, menyiapkan makanan, dan menyajikannya. Gaji bulanan mulai dari 250.000 yen. Jam kerjanya menggunakan sistem shift dengan delapan jam kerja efektif per hari. Tersedia asrama pegawai dan bantuan makan. Hari libur ditentukan melalui pembicaraan sebelum jadwal shift dibuat. Lamaran bisa melalui telepon atau web. Saat wawancara, bawalah riwayat hidup dengan foto dan alat tulis." },
      { japanese: <>面接では、これまでの経験や、自分が得意なことを具体的に説明するとよいでしょう。経験が少ない場合も、何を学んだか、どんなことに努力したかを話せます。また、質問がよくわからないときは、もう一度聞いてもかまいません。自分に向いている仕事かどうかを考えながら、仕事内容や条件についても確認しましょう。</>,
        romaji: "Mensetsu de wa, kore made no keiken ya, jibun ga tokui na koto o gutai teki ni setsumei suru to yoi deshou. Keiken ga sukunai baai mo, nani o mananda ka, donna koto ni doryoku shita ka o hanasemasu. Mata, shitsumon ga yoku wakaranai toki wa, mou ichido kiite mo kamaimasen. Jibun ni muite iru shigoto ka dou ka o kangaenagara, shigoto naiyou ya jouken ni tsuite mo kakunin shimashou.", translation: "Saat wawancara, sebaiknya jelaskan pengalaman yang dimiliki dan hal yang dikuasai dengan contoh konkret. Jika pengalaman masih sedikit, kamu tetap bisa menceritakan apa yang sudah dipelajari dan usaha yang pernah dilakukan. Bila pertanyaan kurang dipahami, tidak masalah untuk memintanya diulangi. Sambil mempertimbangkan apakah pekerjaan itu cocok, pastikan juga untuk menanyakan tugas dan ketentuannya." },
    ],
  },
  vocabRows: [
    ["職業", "しょくぎょう · shokugyou", "Pekerjaan; profesi"],
    ["職場", "しょくば · shokuba", "Tempat kerja"],
    ["職種", "しょくしゅ · shokushu", "Jenis pekerjaan"],
    ["会社員", "かいしゃいん · kaishain", "Pegawai perusahaan"],
    ["商社", "しょうしゃ · shousha", "Perusahaan perdagangan"],
    ["輸出", "ゆしゅつ · yushutsu", "Ekspor"],
    ["輸入", "ゆにゅう · yunyuu", "Impor"],
    ["接客", "せっきゃく · sekkyaku", "Pelayanan pelanggan"],
    ["清掃", "せいそう · seisou", "Pembersihan"],
    ["製造", "せいぞう · seizou", "Manufaktur; produksi"],
    ["組立", "くみたて · kumitate", "Perakitan"],
    ["検査", "けんさ · kensa", "Pemeriksaan; inspeksi"],
    ["求人", "きゅうじん · kyuujin", "Lowongan pekerjaan"],
    ["募集", "ぼしゅう · boshuu", "Perekrutan; membuka lowongan"],
    ["応募", "おうぼ · oubo", "Melamar; pendaftaran"],
    ["採用", "さいよう · saiyou", "Penerimaan; perekrutan karyawan"],
    ["正社員", "せいしゃいん · seishain", "Pegawai tetap"],
    ["アルバイト", "アルバイト · arubaito", "Pekerjaan paruh waktu"],
    ["パート", "パート · paato", "Pekerjaan paruh waktu"],
    ["雇用形態", "こようけいたい · koyou keitai", "Bentuk hubungan kerja"],
    ["仕事内容", "しごとないよう · shigoto naiyou", "Isi atau tugas pekerjaan"],
    ["勤務場所", "きんむばしょ · kinmu basho", "Lokasi kerja"],
    ["勤務時間", "きんむじかん · kinmu jikan", "Jam kerja"],
    ["勤務条件", "きんむじょうけん · kinmu jouken", "Ketentuan kerja"],
    ["給与", "きゅうよ · kyuuyo", "Gaji; upah"],
    ["時給", "じきゅう · jikyuu", "Upah per jam"],
    ["月給", "げっきゅう · gekkyuu", "Gaji bulanan"],
    ["賞与", "しょうよ · shouyo", "Bonus; tunjangan tahunan"],
    ["休日", "きゅうじつ · kyuujitsu", "Hari libur"],
    ["交替制", "こうたいせい · koutaisei", "Sistem kerja bergiliran"],
    ["シフト制", "シフトせい · shifuto sei", "Sistem kerja berdasarkan jadwal shift"],
    ["実働", "じつどう · jitsudou", "Jam kerja efektif, tidak termasuk waktu istirahat"],
    ["社員寮", "しゃいんりょう · shainryou", "Asrama untuk karyawan"],
    ["経験者", "けいけんしゃ · keikensha", "Orang yang berpengalaman"],
    ["未経験", "みけいけん · mikeiken", "Belum memiliki pengalaman"],
    ["優遇", "ゆうぐう · yuuguu", "Diprioritaskan; mendapat perlakuan khusus"],
    ["面接", "めんせつ · mensetsu", "Wawancara"],
    ["選考", "せんこう · senkou", "Proses seleksi"],
    ["履歴書", "りれきしょ · rirekisho", "Riwayat hidup; CV"],
    ["筆記用具", "ひっきようぐ · hikki yougu", "Alat tulis"],
    ["持参する", "じさんする · jisan suru", "Membawa serta"],
    ["私服", "しふく · shifuku", "Pakaian pribadi; bukan seragam"],
    ["資格", "しかく · shikaku", "Kualifikasi; sertifikat keahlian"],
    ["能力", "のうりょく · nouryoku", "Kemampuan"],
    ["経験", "けいけん · keiken", "Pengalaman"],
    ["活かす", "いかす · ikasu", "Memanfaatkan pengalaman atau kemampuan"],
    ["向いている", "むいている · muite iru", "Cocok; sesuai dengan diri seseorang"],
    ["得意", "とくい · tokui", "Pandai; hal yang dikuasai"],
    ["苦手", "にがて · nigate", "Kurang mahir; tidak terlalu suka"],
    ["やりがい", "やりがい · yarigai", "Kepuasan atau makna dari pekerjaan"],
    ["充実する", "じゅうじつする · juujitsu suru", "Merasa puas; terasa bermakna"],
    ["順調", "じゅんちょう · junchou", "Berjalan lancar"],
    ["進捗", "しんちょく · shinchoku", "Perkembangan; kemajuan"],
    ["納品", "のうひん · nouhin", "Penyerahan hasil atau produk"],
    ["締め切り", "しめきり · shimekiri", "Tenggat waktu"],
    ["報告", "ほうこく · houkoku", "Laporan; melaporkan"],
    ["連絡", "れんらく · renraku", "Pemberitahuan; menghubungi"],
    ["相談", "そうだん · soudan", "Konsultasi; meminta saran"],
    ["努力", "どりょく · doryoku", "Usaha; upaya"],
    ["成果", "せいか · seika", "Hasil; pencapaian"],
    ["非常に", "ひじょうに · hijou ni", "Sangat; luar biasa"],
    ["答える", "こたえる · kotaeru", "Menjawab"],
    ["採用担当", "さいようたんとう · saiyou tantou", "Petugas perekrutan"],
    ["福利厚生", "ふくりこうせい · fukuri kousei", "Fasilitas dan tunjangan karyawan"],
  ],
  kanjiWords: [
    ["輸出", "ゆしゅつ · yushutsu", "Ekspor"],
    ["輸入", "ゆにゅう · yunyuu", "Impor"],
    ["未経験", "みけいけん · mikeiken", "Belum memiliki pengalaman"],
    ["順調", "じゅんちょう · junchou", "Berjalan lancar"],
    ["報告", "ほうこく · houkoku", "Laporan; melaporkan"],
    ["努力", "どりょく · doryoku", "Usaha; upaya"],
    ["非常に", "ひじょうに · hijou ni", "Sangat; luar biasa"],
    ["充実する", "じゅうじつする · juujitsu suru", "Merasa puas; terasa bermakna"],
    ["答える", "こたえる · kotaeru", "Menjawab"],
    ["向いている", "むいている · muite iru", "Cocok; sesuai dengan diri seseorang"],
    ["進捗", "しんちょく · shinchoku", "Perkembangan; kemajuan"],
  ],
  grammarNotes: [
    {
      title: "01 · Menyatakan sesuatu yang sudah terjadi sebelum titik waktu lampau",
      pattern: "V-ていた",
      example: <>日本に来る前から、その旅館の名前を知っていました。<br />アルバイトを始める前に、夜の仕事は大変だと聞いていました。</>, romaji: "Nihon ni kuru mae kara, sono ryokan no namae o shitte imashita. / Arubaito o hajimeru mae ni, yoru no shigoto wa taihen da to kiite imashita.",
      note: "V-ていた dapat digunakan untuk menyatakan hal yang sudah terjadi atau sudah berlangsung sebelum suatu titik waktu di masa lalu. Contoh pertama berarti pembicara sudah mengenal nama penginapan itu sejak sebelum datang ke Jepang. Bentuk ini tidak selalu berarti kegiatan sedang berlangsung; maknanya bergantung pada kata kerja dan konteks kalimat.",
    },
    {
      title: "02 · Menyampaikan dugaan kuat berdasarkan informasi",
      pattern: "V・イA（普通形）＋はずです／N＋のはずです／ナA＋なはずです",
      example: <>会議は午後三時から始まるはずです。<br />この仕事は、経験がある人に向いているはずです。</>, romaji: "Kaigi wa gogo sanji kara hajimaru hazu desu. / Kono shigoto wa, keiken ga aru hito ni muite iru hazu desu.",
      note: "〜はずです digunakan ketika pembicara memiliki alasan atau informasi yang membuatnya yakin bahwa sesuatu kemungkinan besar benar. Kata kerja dan kata sifat い menggunakan bentuk biasa: 来るはず、忙しいはず. Kata benda memakai のはず, sedangkan kata sifat な memakai なはず: 休みのはず、便利なはず. Ini adalah dugaan berdasarkan dasar tertentu, bukan kepastian mutlak.",
    },
    {
      title: "03 · Menggunakan ungkapan hormat untuk tindakan orang lain",
      pattern: "お + pangkal V-ます + になる ／ kata kerja hormat khusus",
      example: <>お客様がこちらにお着きになりました。<br />部長はもういらっしゃいますか。<br />お客様がそうおっしゃいました。</>, romaji: "Okyakusama ga kochira ni otsuki ni narimashita. / Buchou wa mou irasshaimasu ka? / Okyakusama ga sou osshaimashita.",
      note: "尊敬語 (bahasa hormat) dipakai ketika membicarakan tindakan atau keadaan orang yang dihormati, misalnya pelanggan, pewawancara, atau atasan. Salah satu bentuknya adalah お + pangkal kata kerja bentuk ます + になる: 着きます → お着きになる. Ada juga kata kerja khusus seperti いらっしゃる (datang/pergi/ada) dan おっしゃる (berkata). Jangan gunakan bentuk hormat untuk tindakan diri sendiri.",
    },
    {
      title: "04 · Menggunakan ungkapan rendah hati untuk tindakan diri sendiri",
      pattern: "お + pangkal V-ます + する ／ ご + Nする ／ kata kerja rendah hati",
      example: <>後ほど、こちらからご連絡します。<br />面接の前に、担当者に伺いました。<br />本日はお時間をいただき、ありがとうございます。</>, romaji: "Nochihodo, kochira kara gorenraku shimasu. / Mensetsu no mae ni, tantousha ni ukagaimashita. / Honjitsu wa ojikan o itadaki, arigatou gozaimasu.",
      note: "謙譲語 (bahasa rendah hati) digunakan ketika membicarakan tindakan diri sendiri atau pihak sendiri kepada orang yang dihormati. Contohnya ご連絡する, 伺う (bertanya atau berkunjung), dan いただく (menerima). Dengan merendahkan tindakan pembicara, lawan bicara ditunjukkan rasa hormat. Bedakan dengan 尊敬語, yang digunakan untuk tindakan orang yang dihormati.",
    },
    {
      title: "05 · Meminta kesempatan atau izin untuk melakukan sesuatu",
      pattern: "V-させていただく ／ V-させていただければ、うれしいです",
      example: <>こちらで働かせていただければ、うれしいです。<br />最初に、自己紹介をさせていただきます。</>, romaji: "Kochira de hatarakasete itadakereba, ureshii desu. / Saisho ni, jikoshoukai o sasete itadakimasu.",
      note: "V-させていただく menggabungkan bentuk kausatif dengan いただく, dan digunakan ketika pembicara menyampaikan bahwa ia melakukan sesuatu dengan izin atau kesempatan yang diberikan pihak lain. Dalam situasi wawancara, 働かせていただければ、うれしいです menyampaikan harapan dengan rendah hati: 'Saya akan senang jika diberi kesempatan bekerja di sini.' Gunakan secara wajar, terutama ketika memang ada pihak yang memberi izin atau kesempatan.",
    },
    {
      title: "06 · Menyampaikan pengalaman dan kemampuan secara terperinci",
      pattern: "これまでの経験を活かす ／ V-ことができます ／ Nが得意です",
      example: <>前の職場で学んだことを、こちらの仕事に活かしたいです。<br />お客様の質問に日本語で答えることができます。<br />人の話を聞くことが得意です。</>, romaji: "Mae no shokuba de mananda koto o, kochira no shigoto ni ikashitai desu. / Okyakusama no shitsumon ni Nihongo de kotaeru koto ga dekimasu. / Hito no hanashi o kiku koto ga tokui desu.",
      note: "Saat wawancara, jangan hanya mengatakan bahwa kamu rajin atau suka bekerja. Jelaskan pengalaman yang pernah dimiliki, keterampilan yang dapat digunakan, dan contoh tindakan nyata. 〜を活かす berarti memanfaatkan pengalaman atau kemampuan; 〜ことができます menyatakan kemampuan; sedangkan 〜が得意です menyebutkan bidang yang dikuasai. Pilih contoh yang benar-benar sesuai dengan pengalamanmu.",
    },
  ],
  writingPractice: {
    title: "Menyusun jawaban singkat untuk wawancara",
    instruction: "Bayangkan kamu mengikuti wawancara untuk pekerjaan fiktif yang sesuai dengan minatmu. Tulis 7–9 kalimat dalam bahasa Jepang. Perkenalkan diri, jelaskan pengalaman atau kegiatan yang pernah dilakukan, sebutkan kemampuan yang bisa digunakan, alasan tertarik pada pekerjaan tersebut, dan hal yang ingin dipelajari. Gunakan satu ungkapan hormat atau rendah hati yang sesuai. Bila belum pernah bekerja, gunakan pengalaman organisasi, kegiatan belajar, atau proyek pribadi yang benar-benar pernah dilakukan.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>はじめまして。ユイと申します。以前、小さな店でお客様の案内を手伝っていました。そのとき、人の話をよく聞くことが大切だと学びました。私は、相手の希望を聞いて、わかりやすく説明することが得意です。こちらの仕事では、その経験を活かせると思います。また、新しい仕事についても積極的に学びたいです。働かせていただければ、うれしいです。どうぞよろしくお願いいたします。</>,
    romaji: "Hajimemashite. Yui to moushimasu. Izen, chiisana mise de okyakusama no annai o tetsudatte imashita. Sono toki, hito no hanashi o yoku kiku koto ga taisetsu da to manabimashita. Watashi wa, aite no kibou o kiite, wakariyasuku setsumei suru koto ga tokui desu. Kochira no shigoto de wa, sono keiken o ikaseru to omoimasu. Mata, atarashii shigoto ni tsuite mo sekkyokuteki ni manabitai desu. Hatarakasete itadakereba, ureshii desu. Douzo yoroshiku onegai itashimasu.",
    exampleTranslation: "Salam kenal. Nama saya Yui. Sebelumnya, saya pernah membantu mengarahkan pelanggan di sebuah toko kecil. Saat itu, saya belajar bahwa mendengarkan orang dengan baik adalah hal yang penting. Saya cukup mahir mendengarkan keinginan orang dan menjelaskannya dengan mudah dipahami. Saya merasa bisa memanfaatkan pengalaman tersebut dalam pekerjaan di sini. Selain itu, saya juga ingin mempelajari pekerjaan baru dengan aktif. Saya akan senang jika diberi kesempatan bekerja di sini. Terima kasih.",
    placeholder: "はじめまして。＿＿と申します。以前、＿＿をした経験があります。そのとき、＿＿を学びました。私は＿＿が得意です。こちらの仕事で、その経験を活かしたいと思います。働かせていただければ、うれしいです。",
  },
  simulations: [
    {
      title: "01 · Memahami cerita tentang pekerjaan",
      heading: "Menangkap jenis pekerjaan dan kesan pembicara",
      prompt: "Seorang teman bercerita bahwa ia bekerja di resepsionis hotel, menangani check-in dan reservasi. Ia mengatakan bahwa pekerjaannya sibuk, tetapi terasa memuaskan ketika tamu senang. Kesimpulan mana yang paling tepat?",
      japanese: <>ホテルのフロントで働いていて、やりがいがあるそうです。</>,
      translation: "Katanya, ia bekerja di resepsionis hotel dan merasa pekerjaannya memuaskan.",
      options: [
        { key: "a", label: "Ia bekerja di pabrik dan tidak menyukai pekerjaannya.", meaning: "Jenis pekerjaan dan kesannya tidak sesuai dengan informasi." },
        { key: "b", label: "Ia bekerja di resepsionis hotel dan merasa pekerjaannya memuaskan.", meaning: "Jawaban ini mencakup jenis pekerjaan dan pendapat pembicara." },
        { key: "c", label: "Ia sedang mencari pekerjaan baru karena belum pernah bekerja.", meaning: "Tidak ada informasi bahwa ia belum pernah bekerja." },
      ],
      answer: "b",
      explanation: "Saat mendengarkan cerita pekerjaan, perhatikan dua informasi utama: tugas yang dilakukan dan kesan pembicara terhadap pekerjaan tersebut.",
    },
    {
      title: "02 · Memahami laporan rapat",
      heading: "Menentukan tindakan berdasarkan pengarahan",
      prompt: "Manajer mengatakan bahwa rombongan tamu akan datang pukul dua siang dan staf harus memeriksa kunci kamar terlebih dahulu. Apa yang perlu dilakukan?",
      japanese: <>部屋の鍵を確認しておいてください。</>,
      translation: "Tolong periksa kunci kamar terlebih dahulu.",
      options: [
        { key: "a", label: "Memeriksa kunci kamar sebelum tamu datang.", meaning: "Sesuai dengan instruksi dalam pengarahan." },
        { key: "b", label: "Menunggu sampai tamu meninggalkan hotel.", meaning: "Tidak sesuai dengan waktu yang disebutkan." },
        { key: "c", label: "Mengubah jumlah tamu tanpa konfirmasi.", meaning: "Tidak ada instruksi untuk mengubah jumlah tamu." },
      ],
      answer: "a",
      explanation: "Dalam laporan atau pengarahan, catat waktu, jumlah orang, tugas yang diminta, serta pihak yang harus dihubungi jika ada masalah.",
    },
    {
      title: "03 · Membaca iklan lowongan",
      heading: "Menemukan informasi yang dibutuhkan",
      prompt: "Pada iklan fiktif, tertulis: 「時給一一〇〇円」「週二日から」「応募方法：ウェブフォーム」. Informasi apa yang benar?",
      japanese: <>週に二日から働くことができて、応募はウェブフォームです。</>,
      translation: "Pekerjaan dapat dilakukan mulai dua hari per minggu dan lamaran melalui formulir web.",
      options: [
        { key: "a", label: "Gaji bulanan 110.000 yen dan harus melamar langsung.", meaning: "時給 berarti upah per jam, dan cara melamar yang tercantum adalah web." },
        { key: "b", label: "Upah per jam 1.100 yen dan bisa bekerja mulai dua hari per minggu.", meaning: "Keduanya sesuai dengan informasi di iklan." },
        { key: "c", label: "Wajib bekerja setiap hari tanpa libur.", meaning: "Iklan menyebutkan mulai dua hari per minggu." },
      ],
      answer: "b",
      explanation: "Perhatikan satuan gaji (時給 atau 月給), frekuensi kerja, serta metode lamaran. Jangan menyimpulkan hal yang tidak tercantum.",
    },
    {
      title: "04 · Menjawab pertanyaan wawancara",
      heading: "Menghubungkan pengalaman dengan kemampuan",
      prompt: "Pewawancara bertanya bagaimana pengalaman di guesthouse dapat digunakan dalam pekerjaan baru. Jawaban mana yang paling meyakinkan karena menyebut kemampuan konkret?",
      japanese: <>お客様の質問を聞いて、必要な情報をわかりやすく説明できます。</>,
      translation: "Saya dapat mendengarkan pertanyaan tamu dan menjelaskan informasi yang mereka butuhkan dengan mudah dipahami.",
      options: [
        { key: "a", label: "仕事が好きです。", meaning: "Hanya menyampaikan suka bekerja, belum menjelaskan kemampuan." },
        { key: "b", label: "お客様の質問を聞いて、必要な情報をわかりやすく説明できます。", meaning: "Menjelaskan tindakan dan kemampuan secara konkret." },
        { key: "c", label: "何でもできます。", meaning: "Terlalu umum dan tidak memberi contoh kemampuan." },
      ],
      answer: "b",
      explanation: "Jawaban wawancara yang baik menghubungkan pengalaman dengan tugas yang dapat dilakukan, bukan hanya memberi penilaian umum terhadap diri sendiri.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「未経験」 dalam iklan pekerjaan?</>, options: [{ key: "a", label: "Belum memiliki pengalaman." }, { key: "b", label: "Sudah bekerja sangat lama." }, { key: "c", label: "Sedang mengambil cuti." }], answer: "a", explanation: <>未経験 berarti belum memiliki pengalaman dalam bidang atau pekerjaan tertentu.</> },
    { prompt: <>Apa perbedaan 「時給」 dan 「月給」?</>, options: [{ key: "a", label: "時給 adalah upah per jam; 月給 adalah gaji per bulan." }, { key: "b", label: "時給 adalah hari libur; 月給 adalah jam kerja." }, { key: "c", label: "Keduanya berarti bonus tahunan." }], answer: "a", explanation: <>時給 dihitung berdasarkan jam kerja, sedangkan 月給 merupakan gaji bulanan.</> },
    { prompt: <>Apa makna 「経験を活かす」?</>, options: [{ key: "a", label: "Memanfaatkan pengalaman yang dimiliki." }, { key: "b", label: "Melupakan semua pengalaman." }, { key: "c", label: "Mengganti tempat kerja setiap hari." }], answer: "a", explanation: <>活かす berarti memanfaatkan sesuatu yang sudah dimiliki, seperti pengalaman atau keterampilan.</> },
    { prompt: <>Pola 「S + はずです」 digunakan untuk ...</>, options: [{ key: "a", label: "Menyatakan dugaan kuat berdasarkan alasan atau informasi." }, { key: "b", label: "Memerintahkan seseorang dengan keras." }, { key: "c", label: "Menyatakan kejadian yang baru saja selesai." }], answer: "a", explanation: <>〜はずです menunjukkan keyakinan bahwa sesuatu kemungkinan benar berdasarkan dasar tertentu.</> },
    { prompt: <>Ungkapan mana yang menunjukkan bahasa hormat untuk tindakan pelanggan?</>, options: [{ key: "a", label: <>お客様がいらっしゃいました。</> }, { key: "b", label: <>私がいらっしゃいました。</> }, { key: "c", label: <>お客様に参りました。</> }], answer: "a", explanation: <>いらっしゃる adalah kata kerja hormat untuk datang, pergi, atau berada; gunakan untuk orang yang dihormati, bukan untuk diri sendiri.</> },
    { prompt: <>Apa nuansa 「働かせていただければ、うれしいです」 dalam wawancara?</>, options: [{ key: "a", label: "Saya akan senang jika diberi kesempatan untuk bekerja di sini." }, { key: "b", label: "Saya memerintahkan pewawancara untuk bekerja." }, { key: "c", label: "Saya tidak ingin bekerja di sini." }], answer: "a", explanation: <>V-させていただく menyampaikan tindakan yang dilakukan dengan izin atau kesempatan yang diberikan pihak lain. Bentuk 〜ければ、うれしいです membuatnya menjadi harapan yang sopan.</> },
  ],
  quizQuestions: [
    { prompt: <>Pilih kalimat yang menyatakan “Sebelum pindah ke Jepang, saya sudah mengenal nama perusahaan itu.”</>, options: [{ key: "a", label: <>日本に来る前から、その会社の名前を知っていました。</> }, { key: "b", label: <>日本に来てから、その会社の名前を知るでしょう。</> }, { key: "c", label: <>日本に来る前に、その会社の名前を知りません。</> }], answer: "a", explanation: <>知っていました menyatakan keadaan sudah mengetahui sesuatu sebelum titik waktu lampau, yaitu sebelum datang ke Jepang.</> },
    { prompt: <>Pilih bentuk yang benar untuk menyatakan “Seharusnya rapat dimulai pukul tiga.”</>, options: [{ key: "a", label: <>会議は三時から始まるはずです。</> }, { key: "b", label: <>会議は三時から始まったはずます。</> }, { key: "c", label: <>会議は三時から始まるのはずです。</> }], answer: "a", explanation: <>Kata kerja bentuk biasa 始まる langsung diikuti はずです. のはず dipakai setelah kata benda, bukan kata kerja.</> },
    { prompt: <>Manakah ungkapan hormat yang tepat ketika membicarakan kedatangan pelanggan?</>, options: [{ key: "a", label: <>お客様がお着きになりました。</> }, { key: "b", label: <>私がお着きになりました。</> }, { key: "c", label: <>お客様が参りました。</> }], answer: "a", explanation: <>お着きになる adalah bentuk hormat untuk tindakan orang yang dihormati. 参る adalah bentuk rendah hati yang digunakan untuk tindakan diri sendiri atau pihak sendiri.</> },
    { prompt: <>Pilih ungkapan rendah hati yang tepat untuk mengatakan “Saya akan menghubungi Anda kembali.”</>, options: [{ key: "a", label: <>こちらからご連絡いたします。</> }, { key: "b", label: <>こちらからお客様がご連絡になります。</> }, { key: "c", label: <>こちらから連絡しろ。</> }], answer: "a", explanation: <>ご連絡いたします menyebut tindakan pihak pembicara dengan bentuk rendah hati.</> },
    { prompt: <>Dalam iklan pekerjaan, informasi 「応募方法」 menjelaskan ...</>, options: [{ key: "a", label: "Cara mengajukan lamaran." }, { key: "b", label: "Jumlah hari libur." }, { key: "c", label: "Riwayat pekerjaan pewawancara." }], answer: "a", explanation: <>応募方法 menunjukkan cara melamar, misalnya melalui telepon, formulir web, atau email.</> },
    { prompt: <>Pilih jawaban wawancara yang paling jelas untuk menjelaskan kemampuan diri.</>, options: [{ key: "a", label: <>人と話すことが好きです。</> }, { key: "b", label: <>予約の確認をして、お客様の質問に答えることができます。</> }, { key: "c", label: <>何となくできると思います。</> }], answer: "b", explanation: <>Jawaban tersebut menyebutkan dua tugas spesifik yang dapat dilakukan sehingga pewawancara lebih mudah memahami kemampuan pembicara.</> },
  ],
};

async function IrodoriPreIntermediateLessonEighteenContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonEighteenPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonEighteenContent />
    </Suspense>
  );
}
