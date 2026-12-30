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
const akiko = { ...speakers.akiko, name: "Akiko", role: "Staf penginapan" };
const kenji = { ...speakers.kenji, name: "Kenji", role: "Teman" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-16",
  number: 16,
  title: "Saya berhasil mengambil banyak foto bagus.",
  japaneseTitle: "いい写真がたくさん撮れました",
  description: "Mengirim kabar dari tempat wisata, menjelaskan kebutuhan kepada staf hotel atau ryokan, meminta perubahan layanan dengan sopan, dan menceritakan pengalaman perjalanan secara lebih terperinci.",
  emblem: "写",
  tags: ["Mengirim pesan perjalanan", "Meminta layanan penginapan", "Menceritakan pengalaman"],
  canDos: [
    { id: "travel-message", source: "TARGET KOMUNIKASI 52 · A2", text: "Mengirim pesan kepada teman melalui aplikasi pesan untuk menceritakan keadaan, kegiatan, makanan, atau suasana di tempat yang sedang dikunjungi." },
    { id: "request-hotel-service", source: "TARGET KOMUNIKASI 53 · B1", text: "Menjelaskan keadaan dan kebutuhan kepada staf hotel atau ryokan dengan cukup terperinci, lalu meminta layanan atau perubahan yang diperlukan." },
    { id: "describe-travel-experience", source: "TARGET KOMUNIKASI 54 · B1", text: "Menceritakan pengalaman perjalanan kepada teman dengan menjelaskan kejadian, kesan, dan hal yang membuat perjalanan itu berkesan atau merepotkan." },
  ],
  conversations: [
    {
      title: "Mengirim pesan dari tempat wisata",
      speakers: [yui, sota],
      utterances: [
        { speakerId: "yui", japanese: <>ソウタさん、今どこにいるんですか。</>, romaji: "Souta-san, ima doko ni iru n desu ka?", translation: "Sota, sekarang sedang berada di mana?", audioFileName: "irodori-preintermediate-16-u001.mp3" },
        { speakerId: "sota", japanese: <>今、松島にいます。船に乗って、島を見て回ったところです。</>, romaji: "Ima, Matsushima ni imasu. Fune ni notte, shima o mite mawatta tokoro desu.", translation: "Sekarang aku di Matsushima. Baru saja selesai naik kapal untuk berkeliling melihat pulau-pulau.", audioFileName: "irodori-preintermediate-16-u002.mp3" },
        { speakerId: "yui", japanese: <>いいですね！写真は撮れましたか。</>, romaji: "Ii desu ne! Shashin wa toremashita ka?", translation: "Wah, menyenangkan! Berhasil mengambil foto?", audioFileName: "irodori-preintermediate-16-u003.mp3" },
        { speakerId: "sota", japanese: <>はい。雪の景色がとてもきれいで、いい写真がたくさん撮れました。</>, romaji: "Hai. Yuki no keshiki ga totemo kirei de, ii shashin ga takusan toremashita.", translation: "Iya. Pemandangan bersaljunya sangat indah, jadi aku berhasil mengambil banyak foto bagus.", audioFileName: "irodori-preintermediate-16-u004.mp3" },
        { speakerId: "yui", japanese: <>何かおいしいものも食べましたか。</>, romaji: "Nanika oishii mono mo tabemashita ka?", translation: "Apa sempat mencoba makanan enak juga?", audioFileName: "irodori-preintermediate-16-u005.mp3" },
        { speakerId: "sota", japanese: <>海の近くの店で魚を食べました。あとで写真を送りますね。お土産も買いましたよ。</>, romaji: "Umi no chikaku no mise de sakana o tabemashita. Ato de shashin o okurimasu ne. Omiyage mo kaimashita yo.", translation: "Aku makan ikan di restoran dekat laut. Nanti kukirim fotonya, ya. Aku juga membeli oleh-oleh.", audioFileName: "irodori-preintermediate-16-u006.mp3" },
      ],
    },
    {
      title: "Meminta perubahan kamar di penginapan",
      speakers: [kenji, akiko],
      utterances: [
        { speakerId: "kenji", japanese: <>すみません。今、案内していただいた部屋について、少しお願いがあるんですが。</>, romaji: "Sumimasen. Ima, annai shite itadaita heya ni tsuite, sukoshi onegai ga aru n desu ga.", translation: "Permisi. Ada sedikit permintaan mengenai kamar yang baru saja ditunjukkan kepada saya.", audioFileName: "irodori-preintermediate-16-u007.mp3" },
        { speakerId: "akiko", japanese: <>はい。どのようなことでしょうか。</>, romaji: "Hai. Dono you na koto deshou ka?", translation: "Baik. Ada hal apa, ya?", audioFileName: "irodori-preintermediate-16-u008.mp3" },
        { speakerId: "kenji", japanese: <>予約したときは気がつかなかったんですが、和室ではなく、ベッドのある部屋に変えてもらえませんか。</>, romaji: "Yoyaku shita toki wa ki ga tsukanakatta n desu ga, washitsu de wa naku, beddo no aru heya ni kaete moraemasen ka?", translation: "Saat memesan saya tidak menyadarinya, tetapi bisakah kamarnya diganti menjadi kamar yang memiliki tempat tidur, bukan kamar bergaya Jepang?", audioFileName: "irodori-preintermediate-16-u009.mp3" },
        { speakerId: "akiko", japanese: <>確認いたしますので、少々お待ちください。</>, romaji: "Kakunin itashimasu node, shoushou omachi kudasai.", translation: "Saya akan memeriksanya. Mohon tunggu sebentar.", audioFileName: "irodori-preintermediate-16-u010.mp3" },
        { speakerId: "akiko", japanese: <>お待たせしました。洋室は満室ですが、和洋室なら空きがあります。</>, romaji: "Omatase shimashita. Youshitsu wa manshitsu desu ga, wayoushitsu nara aki ga arimasu.", translation: "Maaf sudah menunggu. Kamar bergaya Barat sudah penuh, tetapi masih ada kamar bergaya Jepang-Barat.", audioFileName: "irodori-preintermediate-16-u011.mp3" },
        { speakerId: "kenji", japanese: <>そうですか。追加料金はいくらになりますか。</>, romaji: "Sou desu ka. Tsuika ryoukin wa ikura ni narimasu ka?", translation: "Begitu, ya. Berapa biaya tambahannya?", audioFileName: "irodori-preintermediate-16-u012.mp3" },
        { speakerId: "akiko", japanese: <>お一人様千円になります。よろしければ、こちらの部屋に変更いたします。</>, romaji: "Ohitori-sama sen-en ni narimasu. Yoroshikereba, kochira no heya ni henkou itashimasu.", translation: "Biayanya seribu yen per orang. Kalau berkenan, saya akan mengganti kamar Anda ke kamar ini.", audioFileName: "irodori-preintermediate-16-u013.mp3" },
      ],
    },
    {
      title: "Meminta penyesuaian menu makan malam",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "yui", japanese: <>今週末に宿泊するユイと申します。夕食について、お電話しました。</>, romaji: "Konshuumatsu ni shukuhaku suru Yui to moushimasu. Yuushoku ni tsuite, odenwa shimashita.", translation: "Nama saya Yui, yang akan menginap akhir pekan ini. Saya menelepon mengenai makan malam.", audioFileName: "irodori-preintermediate-16-u014.mp3" },
        { speakerId: "akiko", japanese: <>ご連絡ありがとうございます。ご予約を確認いたします。</>, romaji: "Gorenraku arigatou gozaimasu. Goyoyaku o kakunin itashimasu.", translation: "Terima kasih sudah menghubungi kami. Saya akan memeriksa reservasi Anda.", audioFileName: "irodori-preintermediate-16-u015.mp3" },
        { speakerId: "yui", japanese: <>一緒に行く家族が刺身が苦手なんです。別の料理に変更していただけませんか。</>, romaji: "Issho ni iku kazoku ga sashimi ga nigate na n desu. Betsu no ryouri ni henkou shite itadakemasen ka?", translation: "Anggota keluarga yang ikut bersama saya kurang suka sashimi. Bisakah menunya diganti dengan hidangan lain?", audioFileName: "irodori-preintermediate-16-u016.mp3" },
        { speakerId: "akiko", japanese: <>かしこまりました。魚の焼き物か、野菜の料理に変更できます。</>, romaji: "Kashikomarimashita. Sakana no yakimono ka, yasai no ryouri ni henkou dekimasu.", translation: "Baik, kami mengerti. Menunya bisa diganti menjadi ikan panggang atau hidangan sayuran.", audioFileName: "irodori-preintermediate-16-u017.mp3" },
        { speakerId: "yui", japanese: <>それなら、野菜の料理にしていただけるとありがたいです。</>, romaji: "Sore nara, yasai no ryouri ni shite itadakeru to arigatai desu.", translation: "Kalau begitu, saya akan sangat berterima kasih bila menunya bisa diganti menjadi hidangan sayuran.", audioFileName: "irodori-preintermediate-16-u018.mp3" },
        { speakerId: "akiko", japanese: <>承知いたしました。当日のお食事にご用意いたします。</>, romaji: "Shouchi itashimashita. Toujitsu no oshokuji ni goyoui itashimasu.", translation: "Baik, sudah kami catat. Kami akan menyiapkannya untuk jamuan makan pada hari tersebut.", audioFileName: "irodori-preintermediate-16-u019.mp3" },
      ],
    },
    {
      title: "Menceritakan kejadian selama perjalanan",
      speakers: [sota, kenji],
      utterances: [
        { speakerId: "kenji", japanese: <>松島への旅行はどうでしたか。</>, romaji: "Matsushima e no ryokou wa dou deshita ka?", translation: "Bagaimana perjalananmu ke Matsushima?", audioFileName: "irodori-preintermediate-16-u020.mp3" },
        { speakerId: "sota", japanese: <>景色は最高でした。船から島を見て回って、写真もたくさん撮れました。</>, romaji: "Keshiki wa saikou deshita. Fune kara shima o mite mawatte, shashin mo takusan toremashita.", translation: "Pemandangannya luar biasa. Aku berkeliling melihat pulau dari kapal dan berhasil mengambil banyak foto.", audioFileName: "irodori-preintermediate-16-u021.mp3" },
        { speakerId: "kenji", japanese: <>それはよかったですね。何か困ったことはありませんでしたか。</>, romaji: "Sore wa yokatta desu ne. Nanika komatta koto wa arimasen deshita ka?", translation: "Wah, menyenangkan. Apa ada hal yang merepotkan?", audioFileName: "irodori-preintermediate-16-u022.mp3" },
        { speakerId: "sota", japanese: <>帰りの飛行機が遅れて、空港で二時間も待たされたんです。</>, romaji: "Kaeri no hikouki ga okurete, kuukou de nijikan mo matasareta n desu.", translation: "Pesawat untuk perjalanan pulang terlambat, jadi aku terpaksa menunggu sampai dua jam di bandara.", audioFileName: "irodori-preintermediate-16-u023.mp3" },
        { speakerId: "kenji", japanese: <>それは大変でしたね。航空会社から説明はありましたか。</>, romaji: "Sore wa taihen deshita ne. Koukuu-gaisha kara setsumei wa arimashita ka?", translation: "Wah, merepotkan, ya. Apakah pihak maskapai memberikan penjelasan?", audioFileName: "irodori-preintermediate-16-u024.mp3" },
        { speakerId: "sota", japanese: <>はい。天気の影響だそうです。疲れましたけど、旅行そのものはいい思い出になりました。</>, romaji: "Hai. Tenki no eikyou da sou desu. Tsukaremashita kedo, ryokou sono mono wa ii omoide ni narimashita.", translation: "Iya. Katanya karena pengaruh cuaca. Aku memang lelah, tetapi perjalanan itu sendiri menjadi kenangan yang menyenangkan.", audioFileName: "irodori-preintermediate-16-u025.mp3" },
      ],
    },
    {
      title: "Menceritakan pengalaman yang membuat lelah",
      speakers: [yui, kenji],
      utterances: [
        { speakerId: "yui", japanese: <>連休はどこかへ行きましたか。</>, romaji: "Renkyuu wa dokoka e ikimashita ka?", translation: "Saat libur panjang, kamu pergi ke suatu tempat?", audioFileName: "irodori-preintermediate-16-u026.mp3" },
        { speakerId: "kenji", japanese: <>友だちと鳥取へ行きました。砂丘の景色は本当にすてきでした。</>, romaji: "Tomodachi to Tottori e ikimashita. Sakyuu no keshiki wa hontou ni suteki deshita.", translation: "Aku pergi ke Tottori bersama teman-teman. Pemandangan bukit pasirnya benar-benar indah.", audioFileName: "irodori-preintermediate-16-u027.mp3" },
        { speakerId: "yui", japanese: <>楽しかったですか。</>, romaji: "Tanoshikatta desu ka?", translation: "Apakah menyenangkan?", audioFileName: "irodori-preintermediate-16-u028.mp3" },
        { speakerId: "kenji", japanese: <>はい。でも、みんなの行きたい場所が違って、何度も相談することになりました。</>, romaji: "Hai. Demo, minna no ikitai basho ga chigatte, nando mo soudan suru koto ni narimashita.", translation: "Iya. Namun, semua orang ingin pergi ke tempat yang berbeda, jadi kami akhirnya harus berdiskusi berkali-kali.", audioFileName: "irodori-preintermediate-16-u029.mp3" },
        { speakerId: "yui", japanese: <>それで、どうなりましたか。</>, romaji: "Sore de, dou narimashita ka?", translation: "Lalu, bagaimana akhirnya?", audioFileName: "irodori-preintermediate-16-u030.mp3" },
        { speakerId: "kenji", japanese: <>昼ご飯の店を決めるために、あちこち歩かされました。少し疲れましたが、最後に見た夕日は忘れられません。</>, romaji: "Hirugohan no mise o kimeru tame ni, achikochi arukasaremashita. Sukoshi tsukaremashita ga, saigo ni mita yuuhi wa wasureraremasen.", translation: "Aku dibuat berjalan ke sana kemari untuk menentukan restoran makan siang. Aku sedikit lelah, tetapi matahari terbenam yang kulihat terakhir kali tidak akan terlupakan.", audioFileName: "irodori-preintermediate-16-u031.mp3" },
      ],
    },
  ],
  readingArticle: {
    title: "Catatan perjalanan yang penuh cerita",
    lead: "Tulisan bergaya blog perjalanan ini menceritakan liburan singkat ke Matsushima. Perhatikan urutan kejadian, hal yang berhasil dilakukan, dan masalah yang muncul selama perjalanan.",
    paragraphs: [
      { japanese: <>先週、友だちと一緒に宮城県の松島へ旅行しました。朝早く出発したので、昼前に着くことができました。駅に着いたところで、まず近くの店に荷物を預けて、港まで歩きました。</>,
        romaji: "Senshuu, tomodachi to issho ni Miyagi-ken no Matsushima e ryokou shimashita. Asa hayaku shuppatsu shita node, hirumae ni tsuku koto ga dekimashita. Eki ni tsuita tokoro de, mazu chikaku no mise ni nimotsu o azukete, minato made arukimashita.", translation: "Minggu lalu, saya bepergian ke Matsushima di Prefektur Miyagi bersama teman. Karena berangkat pagi-pagi, kami bisa tiba sebelum tengah hari. Begitu sampai di stasiun, kami menitipkan barang di toko terdekat terlebih dahulu, lalu berjalan ke pelabuhan." },
      { japanese: <>港から船に乗って、島を見て回りました。海の上から見る景色はとてもきれいで、写真をたくさん撮ることができました。船のスタッフが島の名前や歴史を説明してくれたので、景色だけでなく、地域のことも少し知ることができました。</>,
        romaji: "Minato kara fune ni notte, shima o mite mawarimashita. Umi no ue kara miru keshiki wa totemo kirei de, shashin o takusan toru koto ga dekimashita. Fune no sutaffu ga shima no namae ya rekishi o setsumei shite kureta node, keshiki dake de naku, chiiki no koto mo sukoshi shiru koto ga dekimashita.", translation: "Dari pelabuhan, kami naik kapal untuk berkeliling melihat pulau-pulau. Pemandangan dari atas laut sangat indah, dan kami berhasil mengambil banyak foto. Staf kapal menjelaskan nama dan sejarah pulau-pulau tersebut, sehingga kami bisa mengetahui sedikit tentang daerah itu, bukan hanya menikmati pemandangannya." },
      { japanese: <>夕方、旅館にチェックインしました。予約した部屋は和室でしたが、一緒に旅行した友だちはベッドのほうが休みやすいと言っていました。そこで、フロントで部屋を変更してもらえるか聞いてみました。空いている部屋があったので、少し追加料金を払って、和洋室にしてもらいました。</>,
        romaji: "Yuugata, ryokan ni chekkuin shimashita. Yoyaku shita heya wa washitsu deshita ga, issho ni ryokou shita tomodachi wa beddo no hou ga yasumiyasui to itte imashita. Soko de, furonto de heya o henkou shite moraeru ka kiite mimashita. Aite iru heya ga atta node, sukoshi tsuika ryoukin o haratte, wayoushitsu ni shite moraimashita.", translation: "Sore harinya, kami check-in di ryokan. Kamar yang dipesan adalah kamar bergaya Jepang, tetapi teman yang bepergian bersama saya mengatakan bahwa ia lebih mudah beristirahat di tempat tidur. Jadi, saya bertanya di meja resepsionis apakah kamar bisa diganti. Karena ada kamar kosong, kami membayar sedikit biaya tambahan dan meminta kamar bergaya Jepang-Barat." },
      { japanese: <>帰りの日は、電車の時間まで町を見て回る予定でした。しかし、朝から雨が降って、予定を少し変えなければなりませんでした。駅の近くでお土産を選んでいるうちに時間が過ぎてしまい、最後は少し急ぎました。予定どおりにいかないこともありましたが、友だちと話したり、きれいな写真を見返したりして、いい旅行だったと思いました。</>,
        romaji: "Kaeri no hi wa, densha no jikan made machi o mite mawaru yotei deshita. Shikashi, asa kara ame ga futte, yotei o sukoshi kaenakereba narimasen deshita. Eki no chikaku de omiyage o erande iru uchi ni jikan ga sugite shimai, saigo wa sukoshi isogimashita. Yotei doori ni ikanai koto mo arimashita ga, tomodachi to hanashitari, kirei na shashin o mikaeshitari shite, ii ryokou datta to omoimashita.", translation: "Pada hari pulang, kami berencana berkeliling kota sampai waktu kereta tiba. Namun, hujan turun sejak pagi, sehingga kami harus sedikit mengubah rencana. Waktu berlalu saat memilih oleh-oleh di dekat stasiun, dan pada akhirnya kami sedikit terburu-buru. Walaupun ada hal yang tidak berjalan sesuai rencana, saya merasa perjalanan itu menyenangkan karena bisa mengobrol dengan teman dan melihat kembali foto-foto yang indah." },
    ],
  },
  vocabRows: [
    ["写真", "しゃしん · shashin", "Foto"],
    ["撮る", "とる · toru", "Mengambil foto; memotret"],
    ["撮れる", "とれる · toreru", "Bisa diambil; berhasil memotret"],
    ["撮影", "さつえい · satsuei", "Pemotretan; pengambilan gambar"],
    ["景色", "けしき · keshiki", "Pemandangan"],
    ["風景", "ふうけい · fuukei", "Lanskap; suasana pemandangan"],
    ["旅行先", "りょこうさき · ryokousaki", "Tempat tujuan perjalanan"],
    ["旅行中", "りょこうちゅう · ryokouchuu", "Selama perjalanan"],
    ["旅館", "りょかん · ryokan", "Penginapan bergaya Jepang"],
    ["宿泊", "しゅくはく · shukuhaku", "Menginap; penginapan"],
    ["高級", "こうきゅう · koukyuu", "Berkualitas tinggi; mewah"],
    ["予約", "よやく · yoyaku", "Reservasi; pemesanan"],
    ["予約内容", "よやくないよう · yoyaku naiyou", "Detail reservasi"],
    ["部屋", "へや · heya", "Kamar"],
    ["和室", "わしつ · washitsu", "Kamar bergaya Jepang"],
    ["洋室", "ようしつ · youshitsu", "Kamar bergaya Barat"],
    ["和洋室", "わようしつ · wayoushitsu", "Kamar bergaya Jepang-Barat"],
    ["畳", "たたみ · tatami", "Tikar tatami"],
    ["布団", "ふとん · futon", "Futon; alas tidur Jepang"],
    ["満室", "まんしつ · manshitsu", "Kamar penuh"],
    ["空き", "あき · aki", "Kamar kosong; ketersediaan"],
    ["変更", "へんこう · henkou", "Perubahan"],
    ["追加料金", "ついかりょうきん · tsuika ryoukin", "Biaya tambahan"],
    ["食事内容", "しょくじないよう · shokuji naiyou", "Isi atau menu makanan"],
    ["夕食", "ゆうしょく · yuushoku", "Makan malam"],
    ["刺身", "さしみ · sashimi", "Sashimi"],
    ["苦手", "にがて · nigate", "Kurang suka; tidak mahir"],
    ["代わり", "かわり · kawari", "Pengganti; sebagai gantinya"],
    ["荷物", "にもつ · nimotsu", "Barang bawaan"],
    ["預かる", "あずかる · azukaru", "Menerima titipan; menyimpan sementara untuk orang lain"],
    ["受付", "うけつけ · uketsuke", "Resepsionis; bagian penerima"],
    ["確認", "かくにん · kakunin", "Pemeriksaan; konfirmasi"],
    ["伺う", "うかがう · ukagau", "Bertanya atau berkunjung (bentuk rendah hati)"],
    ["参る", "まいる · mairu", "Datang atau pergi (bentuk rendah hati)"],
    ["いただく", "いただく · itadaku", "Menerima (bentuk rendah hati)"],
    ["遅れる", "おくれる · okureru", "Terlambat"],
    ["待たされる", "またされる · matasareru", "Terpaksa disuruh menunggu"],
    ["重量", "じゅうりょう · juuryou", "Berat; bobot"],
    ["経験", "けいけん · keiken", "Pengalaman"],
    ["印象", "いんしょう · inshou", "Kesan"],
    ["思い出", "おもいで · omoide", "Kenangan"],
    ["忘れられない", "わすれられない · wasurerarenai", "Tidak bisa dilupakan"],
    ["大満足", "だいまんぞく · daimanzoku", "Sangat puas"],
    ["意見", "いけん · iken", "Pendapat"],
    ["砂丘", "さきゅう · sakyuu", "Bukit pasir"],
    ["お土産", "おみやげ · omiyage", "Oleh-oleh"],
    ["新幹線", "しんかんせん · shinkansen", "Shinkansen; kereta cepat Jepang"],
    ["飛行機", "ひこうき · hikouki", "Pesawat terbang"],
    ["美術館", "びじゅつかん · bijutsukan", "Museum seni"],
    ["疲れる", "つかれる · tsukareru", "Merasa lelah"],
    ["たまたま", "たまたま · tamatama", "Kebetulan"],
    ["せっかく", "せっかく · sekkaku", "Sudah bersusah payah; mumpung ada kesempatan"],
  ],
  kanjiWords: [
    ["写真", "しゃしん · shashin", "Foto"],
    ["宿泊", "しゅくはく · shukuhaku", "Menginap; penginapan"],
    ["高級", "こうきゅう · koukyuu", "Berkualitas tinggi; mewah"],
    ["和室", "わしつ · washitsu", "Kamar bergaya Jepang"],
    ["洋室", "ようしつ · youshitsu", "Kamar bergaya Barat"],
    ["追加", "ついか · tsuika", "Tambahan"],
    ["新幹線", "しんかんせん · shinkansen", "Shinkansen; kereta cepat Jepang"],
    ["お土産", "おみやげ · omiyage", "Oleh-oleh"],
    ["飛行機", "ひこうき · hikouki", "Pesawat terbang"],
    ["美術館", "びじゅつかん · bijutsukan", "Museum seni"],
    ["疲れる", "つかれる · tsukareru", "Merasa lelah"],
  ],
  grammarNotes: [
    {
      title: "01 · Baru saja selesai melakukan sesuatu",
      pattern: "V-た + ところです",
      example: <>船から降りたところです。<br />ちょうど写真を整理したところです。</>, romaji: "Fune kara orita tokoro desu. / Choudo shashin o seiri shita tokoro desu.",
      note: "Pola V-たところです menyatakan bahwa suatu kegiatan baru saja selesai dilakukan. Pola ini sering muncul bersama ちょうど、たった今、atau さっき. Contoh: 着きました (sudah tiba) hanya menyatakan hasil, sedangkan 着いたところです menekankan bahwa tiba itu terjadi beberapa saat yang lalu.",
    },
    {
      title: "02 · Meminta seseorang melakukan sesuatu",
      pattern: "V-て + もらえますか／もらってもいいですか／いただけませんか",
      example: <>部屋を変更してもらえますか。<br />荷物を預かってもらってもいいですか。<br />別の料理に変更していただけませんか。</>, romaji: "Heya o henkou shite moraemasu ka? / Nimotsu o azukatte moratte mo ii desu ka? / Betsu no ryouri ni henkou shite itadakemasen ka?",
      note: "Ketiga pola ini digunakan untuk meminta bantuan atau layanan. 〜てもらえますか terdengar langsung tetapi tetap sopan. 〜てもらってもいいですか sedikit lebih tidak langsung karena berbentuk permintaan izin. 〜ていただけませんか lebih menghormati lawan bicara dan cocok untuk staf hotel, resepsionis, atau orang yang belum akrab. Sesuaikan ungkapan dengan situasi dan hubungan dengan lawan bicara.",
    },
    {
      title: "03 · Menyampaikan nominal atau informasi layanan",
      pattern: "N + になります",
      example: <>追加料金はお一人様千円になります。<br />チェックアウトは午前十時になります。</>, romaji: "Tsuika ryoukin wa ohitorisama sen-en ni narimasu. / Chekkuauto wa gozen juuji ni narimasu.",
      note: "Dalam percakapan layanan, Nになります sering dipakai sebagai ungkapan sopan untuk menyampaikan informasi atau jumlah. Pada contoh biaya, artinya sama dengan 千円です. Bentuk ini tidak selalu berarti sesuatu berubah menjadi N; maknanya bergantung pada konteks.",
    },
    {
      title: "04 · Kata kerja rendah hati yang sering didengar di layanan",
      pattern: "いたします／いただきます／参ります／伺います",
      example: <>こちらで予約を確認いたします。<br />スタッフがすぐ参ります。<br />ご希望を伺います。</>, romaji: "Kochira de yoyaku o kakunin itashimasu. / Sutaffu ga sugu mairimasu. / Gokibou o ukagaimasu.",
      note: "謙譲語 (bahasa rendah hati) digunakan ketika pembicara menyebut tindakan dirinya atau pihaknya sendiri untuk menunjukkan hormat kepada pelanggan. 確認いたします berarti 'saya akan memeriksa', 参ります berarti 'saya akan datang/pergi', dan 伺います dapat berarti 'saya akan bertanya atau mendengarkan'. いただく adalah bentuk rendah hati dari もらう, dan juga dipakai dalam ungkapan menerima layanan. Pelajaran ini menekankan kemampuan memahami ungkapan staf, bukan menghafal semua bentuk sekaligus.",
    },
    {
      title: "05 · Membuat ungkapan rendah hati dengan お／ご",
      pattern: "お + pangkal V-ます + する ／ ご + Nする",
      example: <>お荷物をお預かりします。<br />ご予約のお部屋をご案内します。</>, romaji: "Onimotsu o oazukari shimasu. / Goyoyaku no oheya o goannai shimasu.",
      note: "Bentuk ini digunakan untuk menyebut tindakan pihak pembicara dengan sopan. Hapus ます dari bentuk ます, lalu tambahkan お〜する: 預かります → お預かりする. Untuk sejumlah kata kerja suru yang berasal dari kata benda, gunakan ご: 案内する → ご案内する. Ada pengecualian dan bentuk yang lebih hormat seperti お預かりいたします. Jangan gunakan pola ini untuk semua kata kerja secara sembarangan.",
    },
    {
      title: "06 · Menyatakan terpaksa melakukan sesuatu",
      conj: ["causative-passive"],
      pattern: "V-さ(せ)られる",
      example: <>友だちに長い時間待たされました。<br />みんなの希望で、何度も店を探させられました。</>, romaji: "Tomodachi ni nagai jikan matasaremashita. / Minna no kibou de, nando mo mise o sagasaseraremashita.",
      note: "Bentuk kausatif-pasif menyatakan bahwa seseorang terpaksa melakukan sesuatu karena diminta, dipaksa, atau keadaan membuatnya tidak punya banyak pilihan. Bandingkan たくさん歩きました (saya banyak berjalan, tanpa makna dipaksa) dengan たくさん歩かされました (saya terpaksa berjalan banyak). Untuk banyak kata kerja kelompok 1, bentuk ringkas berakhir dengan 〜される: 待つ → 待たされる. Kata kerja tertentu memakai 〜させられる: 話す → 話させられる; kelompok 2: 食べる → 食べさせられる; する → させられる; 来る → 来させられる.",
    },
  ],
  writingPractice: {
    title: "Menulis pesan dan menceritakan pengalaman perjalanan",
    instruction: "Bayangkan kamu baru selesai melakukan perjalanan. Tulis pesan 6–8 kalimat kepada teman. Ceritakan tujuan perjalanan, hal yang kamu lakukan, foto atau makanan yang kamu nikmati, satu kejadian yang tidak sesuai rencana, dan kesanmu. Gunakan V-たところです atau bentuk kausatif-pasif bila sesuai. Setelah itu, tambahkan satu kalimat permintaan sopan seolah-olah kamu sedang berbicara kepada staf penginapan.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>今、松島から帰ってきたところです。船に乗って島を見て回り、きれいな景色の写真をたくさん撮れました。昼ご飯は港の近くで魚を食べました。帰りの電車が遅れて、駅で長い時間待たされました。でも、友だちといろいろ話せて、とても楽しかったです。旅館では、荷物を預かってもらえて助かりました。</>,
    romaji: "Ima, Matsushima kara kaette kita tokoro desu. Fune ni notte shima o mite mawari, kirei na keshiki no shashin o takusan toremashita. Hirugohan wa minato no chikaku de sakana o tabemashita. Kaeri no densha ga okurete, eki de nagai jikan matasaremashita. Demo, tomodachi to iroiro hanasete, totemo tanoshikatta desu. Ryokan de wa, nimotsu o azukatte moraete tasukarimashita.",
    exampleTranslation: "Saya baru saja pulang dari Matsushima. Saya naik kapal untuk berkeliling melihat pulau-pulau dan berhasil mengambil banyak foto pemandangan yang indah. Untuk makan siang, saya makan ikan di dekat pelabuhan. Kereta pulang terlambat, jadi saya terpaksa menunggu lama di stasiun. Namun, saya bisa mengobrol banyak dengan teman dan perjalanan itu sangat menyenangkan. Di ryokan, barang bawaan saya dititipkan sehingga sangat membantu.",
    placeholder: "今、＿＿から帰ってきたところです。＿＿をして、写真をたくさん撮れました。ところが、＿＿。でも、＿＿ので、いい経験になりました。",
  },
  simulations: [
    {
      title: "01 · Mengirim kabar dari perjalanan",
      heading: "Menyampaikan kegiatan dan suasana tempat wisata",
      prompt: "Kamu sedang berada di kota wisata. Kamu baru saja mengunjungi pelabuhan, mengambil banyak foto, dan mencoba makanan khas. Pesan mana yang paling cocok dikirim kepada teman?",
      japanese: <>港を見て回ったところです。いい写真がたくさん撮れました。</>,
      translation: "Saya baru saja selesai berkeliling melihat pelabuhan. Saya berhasil mengambil banyak foto bagus.",
      options: [
        { key: "a", label: "港を見て回ったところです。いい写真がたくさん撮れました。", meaning: "Pesan ini menyampaikan kegiatan yang baru selesai dan hasil yang didapat." },
        { key: "b", label: "港へ行かなければなりませんでした。", meaning: "Kalimat ini hanya menyatakan kewajiban pergi ke pelabuhan." },
        { key: "c", label: "港はいつも閉まっています。", meaning: "Kalimat ini menyatakan pelabuhan selalu tutup, tidak sesuai dengan situasi." },
      ],
      answer: "a",
      explanation: "Pesan perjalanan biasanya menyebutkan lokasi, kegiatan, dan kesan atau hasil yang ingin dibagikan.",
    },
    {
      title: "02 · Meminta perubahan kamar",
      heading: "Memilih permintaan yang sopan",
      prompt: "Kamu mendapat kamar bergaya Jepang, tetapi membutuhkan kamar dengan tempat tidur. Kamu sedang berbicara dengan staf penginapan. Ungkapan mana yang paling sesuai?",
      japanese: <>ベッドのある部屋に変更していただけませんか。</>,
      translation: "Bisakah kamar ini diganti dengan kamar yang memiliki tempat tidur?",
      options: [
        { key: "a", label: "部屋をすぐ変えろ。", meaning: "Ungkapan ini terlalu memerintah dan tidak sopan untuk situasi layanan." },
        { key: "b", label: "ベッドのある部屋に変更していただけませんか。", meaning: "Ungkapan ini sopan dan menunjukkan rasa hormat kepada staf." },
        { key: "c", label: "部屋を変えたところです。", meaning: "Kalimat ini berarti baru saja mengganti kamar, bukan meminta perubahan." },
      ],
      answer: "b",
      explanation: "V-ていただけませんか merupakan salah satu bentuk permintaan yang lebih hormat.",
    },
    {
      title: "03 · Memahami jawaban staf",
      heading: "Memahami biaya tambahan",
      prompt: "Staf mengatakan 「追加料金はお一人様千円になります」. Apa maksud informasi tersebut?",
      japanese: <>追加料金はお一人様千円になります。</>,
      translation: "Biaya tambahannya seribu yen per orang.",
      options: [
        { key: "a", label: "Biaya tambahan gratis untuk semua orang.", meaning: "千円 menunjukkan jumlah seribu yen, bukan gratis." },
        { key: "b", label: "Biaya tambahan seribu yen untuk setiap orang.", meaning: "お一人様千円 berarti seribu yen per orang." },
        { key: "c", label: "Kamar hanya tersedia selama satu jam.", meaning: "Kalimat tersebut membicarakan biaya, bukan durasi kamar." },
      ],
      answer: "b",
      explanation: "Dalam konteks layanan, Nになります dapat dipakai untuk menyampaikan harga atau informasi secara sopan.",
    },
    {
      title: "04 · Menceritakan pengalaman yang merepotkan",
      heading: "Membedakan pengalaman biasa dan terpaksa",
      prompt: "Teman-temanmu terus berbeda pendapat sehingga kamu harus mencari restoran ke banyak tempat. Kalimat mana yang menunjukkan bahwa kamu terpaksa berjalan ke sana kemari?",
      japanese: <>みんなの意見が合わなくて、あちこち歩かされました。</>,
      translation: "Karena pendapat semua orang tidak cocok, saya terpaksa berjalan ke sana kemari.",
      options: [
        { key: "a", label: "あちこち歩きました。", meaning: "Hanya menyatakan berjalan ke sana kemari, tanpa makna dipaksa." },
        { key: "b", label: "あちこち歩かされました。", meaning: "Bentuk kausatif-pasif menunjukkan bahwa pembicara terpaksa melakukannya." },
        { key: "c", label: "あちこち歩いてみたいです。", meaning: "Menyatakan ingin mencoba berjalan ke sana kemari." },
      ],
      answer: "b",
      explanation: "Gunakan bentuk kausatif-pasif untuk menyampaikan tindakan yang terpaksa dilakukan karena orang lain atau keadaan.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「撮れました」 dalam konteks 「写真がたくさん撮れました」?</>, options: [{ key: "a", label: "Berhasil mengambil foto." }, { key: "b", label: "Dilarang mengambil foto." }, { key: "c", label: "Sedang mencetak foto." }], answer: "a", explanation: <>撮れました adalah bentuk lampau sopan dari 撮れる, yaitu bentuk potensial dari 撮る. Dalam konteks ini artinya berhasil mengambil foto.</> },
    { prompt: <>Pola 「V-たところです」 digunakan untuk menyatakan ...</>, options: [{ key: "a", label: "Kegiatan yang baru saja selesai." }, { key: "b", label: "Kegiatan yang akan dilakukan tahun depan." }, { key: "c", label: "Larangan melakukan kegiatan." }], answer: "a", explanation: <>〜たところです menekankan bahwa suatu kegiatan baru saja selesai dilakukan.</> },
    { prompt: <>Ungkapan mana yang paling hormat untuk meminta staf mengubah menu?</>, options: [{ key: "a", label: <>料理を変えていただけませんか。</> }, { key: "b", label: <>料理を変えて。</> }, { key: "c", label: <>料理を変えろ。</> }], answer: "a", explanation: <>V-ていただけませんか merupakan permintaan yang sopan dan penuh hormat.</> },
    { prompt: <>Dalam percakapan hotel, 「確認いたします」 berarti ...</>, options: [{ key: "a", label: "Saya akan memeriksanya." }, { key: "b", label: "Silakan periksa sendiri." }, { key: "c", label: "Saya sudah pulang." }], answer: "a", explanation: <>いたします adalah bentuk rendah hati dari します dan digunakan untuk menyebut tindakan pihak pembicara dengan hormat.</> },
    { prompt: <>Apa perbedaan makna 「歩きました」 dan 「歩かされました」?</>, options: [{ key: "a", label: "Keduanya selalu berarti dipaksa berjalan." }, { key: "b", label: "歩きました berarti berjalan; 歩かされました berarti terpaksa berjalan." }, { key: "c", label: "歩きました berarti tidak berjalan." }], answer: "b", explanation: <>Bentuk kausatif-pasif menunjukkan bahwa tindakan dilakukan karena paksaan atau keadaan yang membuat pembicara harus melakukannya.</> },
    { prompt: <>Apa makna 「お荷物をお預かりします」 ketika diucapkan staf penginapan?</>, options: [{ key: "a", label: "Kami akan menyimpan barang bawaan Anda sementara." }, { key: "b", label: "Anda harus membeli barang bawaan." }, { key: "c", label: "Barang bawaan Anda sudah hilang." }], answer: "a", explanation: <>お預かりします adalah ungkapan rendah hati dari 預かります, yang berarti staf akan menerima dan menyimpan barang untuk pelanggan.</> },
  ],
  quizQuestions: [
    { prompt: <>Pilih kalimat yang menyatakan “Saya baru saja tiba di penginapan.”</>, options: [{ key: "a", label: <>旅館に着いたところです。</> }, { key: "b", label: <>旅館に着くところでした。</> }, { key: "c", label: <>旅館に着くところです。</> }], answer: "a", explanation: <>着いたところです menyatakan bahwa tindakan tiba baru saja selesai.</> },
    { prompt: <>Staf ingin menyampaikan bahwa kamar tersedia. Ungkapan mana yang paling tepat?</>, options: [{ key: "a", label: <>空いている部屋をご案内します。</> }, { key: "b", label: <>空いている部屋を案内しろ。</> }, { key: "c", label: <>空いている部屋に案内されたい。</> }], answer: "a", explanation: <>ご案内します adalah ungkapan rendah hati dari 案内します ketika staf menawarkan bantuan kepada pelanggan.</> },
    { prompt: <>Pilih permintaan yang paling sesuai kepada staf penginapan.</>, options: [{ key: "a", label: <>荷物を預かってもらってもいいですか。</> }, { key: "b", label: <>荷物を預かってください、今すぐ。</> }, { key: "c", label: <>荷物を預かるところですか。</> }], answer: "a", explanation: <>〜てもらってもいいですか digunakan untuk meminta bantuan dengan nada yang lebih tidak langsung.</> },
    { prompt: <>Apa fungsi 「Nになります」 dalam kalimat 「三名様で六千円になります」?</>, options: [{ key: "a", label: "Menyampaikan jumlah harga secara sopan." }, { key: "b", label: "Menyatakan seseorang berubah menjadi tiga orang." }, { key: "c", label: "Menyatakan harga sudah dibayar." }], answer: "a", explanation: <>Dalam konteks layanan, Nになります sering digunakan untuk menyampaikan nominal atau informasi dengan sopan.</> },
    { prompt: <>Pilih bentuk kausatif-pasif yang benar dari 「食べる」.</>, options: [{ key: "a", label: <>食べさせられる</> }, { key: "b", label: <>食べらせる</> }, { key: "c", label: <>食べさせる</> }], answer: "a", explanation: <>Kata kerja kelompok 2 mengubah る menjadi させられる: 食べる → 食べさせられる.</> },
    { prompt: <>Kalimat 「飛行機が遅れて、長い時間待たされました」 menunjukkan bahwa ...</>, options: [{ key: "a", label: "Pembicara dengan senang hati memilih untuk menunggu lama." }, { key: "b", label: "Pembicara terpaksa menunggu lama karena pesawat terlambat." }, { key: "c", label: "Pembicara membuat pesawat menunggu." }], answer: "b", explanation: <>待たされました berasal dari 待つ dan menyatakan pembicara terpaksa menunggu karena keadaan.</> },
  ],
};

async function IrodoriPreIntermediateLessonSixteenContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonSixteenPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonSixteenContent />
    </Suspense>
  );
}
