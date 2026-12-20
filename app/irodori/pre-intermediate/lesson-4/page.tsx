import "server-only";

import { connection } from "next/server";
import { Suspense } from "react";

import IrodoriInteractiveLesson, { type IrodoriLessonContent } from "@/components/IrodoriInteractiveLesson";
import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import "../../../profil/fude-profile-themes.css";


// Halaman dirender saat request dan tidak memerlukan instant-navigation validation.
export const instant = false;
const speakers = IRODORI_SPEAKERS;
const yui = { ...speakers.yui, name: "Yui", role: "Penghuni apartemen" };
const sota = { ...speakers.sota, name: "Sota", role: "Penghuni apartemen" };
const akiko = { ...speakers.akiko, name: "Akiko", role: "Pengelola gedung" };
const kenji = { ...speakers.kenji, name: "Kenji", role: "Petugas perbaikan" };

const content: IrodoriLessonContent = {
  lessonId: "preintermediate-04",
  number: 4,
  title: "Sepertinya AC-nya rusak...",
  japaneseTitle: "エアコンが壊れたみたいなんですが…",
  description: "Membicarakan kondisi tempat tinggal, melaporkan masalah kepada pengelola apartemen, menjelaskan gejala kerusakan, dan mengatur waktu kunjungan petugas perbaikan dengan sopan.",
  emblem: "修",
  tags: ["Masalah di tempat tinggal", "Menghubungi pengelola", "Mengatur perbaikan"],
  canDos: [
    { id: "report-home-problem", source: "TARGET KOMUNIKASI 10 · A2", text: "Melaporkan masalah di rumah kepada pengelola atau pihak yang bertanggung jawab, misalnya AC rusak, air bocor, atau saluran tersumbat." },
    { id: "explain-symptoms", source: "TARGET KOMUNIKASI 11 · A2/B1", text: "Menjelaskan gejala masalah dengan cukup jelas, menjawab pertanyaan, dan memahami petunjuk atau langkah penanganan berikutnya." },
    { id: "arrange-repair", source: "TARGET KOMUNIKASI 12 · A2/B1", text: "Mengatur waktu kunjungan petugas, memberikan informasi kontak, dan menanggapi pertanyaan dengan ungkapan yang sopan." },
  ],
  conversations: [
    {
      title: "Melaporkan AC yang tidak berfungsi",
      speakers: [sota, akiko],
      utterances: [
        { speakerId: "sota", japanese: <>すみません。エアコンが壊れたみたいなんですが。</>, romaji: "Sumimasen. Eakon ga kowareta mitai na n desu ga.", translation: "Permisi. Sepertinya AC di kamar saya rusak.", audioFileName: "irodori-preintermediate-04-u001.mp3" },
        { speakerId: "akiko", japanese: <>そうですか。どんな状態ですか。</>, romaji: "Sou desu ka. Donna joutai desu ka?", translation: "Begitu, ya. Seperti apa kondisinya?", audioFileName: "irodori-preintermediate-04-u002.mp3" },
        { speakerId: "sota", japanese: <>電源は入るんですが、冷たい風が出ないんです。</>, romaji: "Dengen wa hairu n desu ga, tsumetai kaze ga denai n desu.", translation: "AC-nya menyala, tetapi tidak mengeluarkan udara dingin.", audioFileName: "irodori-preintermediate-04-u003.mp3" },
        { speakerId: "akiko", japanese: <>わかりました。修理会社に連絡しますので、少しお待ちください。</>, romaji: "Wakarimashita. Shuuri gaisha ni renraku shimasu node, sukoshi omachi kudasai.", translation: "Baik, saya akan menghubungi perusahaan servis. Mohon tunggu sebentar.", audioFileName: "irodori-preintermediate-04-u004.mp3" },
      ],
    },
    {
      title: "Menjelaskan kebocoran air",
      speakers: [yui, akiko],
      utterances: [
        { speakerId: "yui", japanese: <>台所の蛇口から水が漏れているみたいなんですが。</>, romaji: "Daidokoro no jaguchi kara mizu ga morete iru mitai na n desu ga.", translation: "Sepertinya ada air yang bocor dari keran dapur.", audioFileName: "irodori-preintermediate-04-u005.mp3" },
        { speakerId: "akiko", japanese: <>いつからですか。</>, romaji: "Itsu kara desu ka?", translation: "Sejak kapan?", audioFileName: "irodori-preintermediate-04-u006.mp3" },
        { speakerId: "yui", japanese: <>今朝からです。蛇口を閉めても、少しずつ水が出てきます。</>, romaji: "Kesa kara desu. Jaguchi o shimete mo, sukoshi zutsu mizu ga dete kimasu.", translation: "Sejak pagi tadi. Meskipun kerannya sudah ditutup, air masih menetes sedikit demi sedikit.", audioFileName: "irodori-preintermediate-04-u007.mp3" },
        { speakerId: "akiko", japanese: <>わかりました。床がぬれないように、タオルを置いておいてください。</>, romaji: "Wakarimashita. Yuka ga nurenai you ni, taoru o oite oite kudasai.", translation: "Baik. Tolong letakkan handuk agar lantainya tidak basah.", audioFileName: "irodori-preintermediate-04-u008.mp3" },
      ],
    },
    {
      title: "Mengatur jadwal teknisi",
      speakers: [akiko, kenji],
      utterances: [
        { speakerId: "akiko", japanese: <>修理の担当者が、明日の午後に伺いたいそうです。</>, romaji: "Shuuri no tantousha ga, ashita no gogo ni ukagaitai sou desu.", translation: "Petugas perbaikan ingin datang besok siang.", audioFileName: "irodori-preintermediate-04-u009.mp3" },
        { speakerId: "kenji", japanese: <>午後なら、三時以降が都合がいいです。</>, romaji: "Gogo nara, sanji ikou ga tsugou ga ii desu.", translation: "Kalau siang, saya bisa setelah pukul tiga.", audioFileName: "irodori-preintermediate-04-u010.mp3" },
        { speakerId: "akiko", japanese: <>では、三時半ごろに伺うように伝えます。お電話番号を確認してもよろしいですか。</>, romaji: "De wa, sanji han goro ni ukagau you ni tsutaemasu. O-denwa bangou o kakunin shite mo yoroshii desu ka?", translation: "Kalau begitu, saya sampaikan agar petugas datang sekitar pukul setengah empat. Boleh saya konfirmasi nomor telepon Anda?", audioFileName: "irodori-preintermediate-04-u011.mp3" },
        { speakerId: "kenji", japanese: <>はい。こちらに書いてあります。</>, romaji: "Hai. Kochira ni kaite arimasu.", translation: "Ya. Nomor telepon saya tertulis di sini.", audioFileName: "irodori-preintermediate-04-u012.mp3" },
      ],
    },
    {
      title: "Memastikan detail kedatangan petugas",
      speakers: [sota, akiko],
      utterances: [
        { speakerId: "sota", japanese: <>修理の人は、何時ごろ来ますか。</>, romaji: "Shuuri no hito wa, nanji goro kimasu ka?", translation: "Teknisi perbaikannya kira-kira datang pukul berapa?", audioFileName: "irodori-preintermediate-04-u013.mp3" },
        { speakerId: "akiko", japanese: <>午後二時から四時の間に伺う予定です。</>, romaji: "Gogo niji kara yoji no aida ni ukagau yotei desu.", translation: "Rencananya petugas akan datang antara pukul dua sampai empat sore.", audioFileName: "irodori-preintermediate-04-u014.mp3" },
        { speakerId: "sota", japanese: <>わかりました。その時間は家にいます。</>, romaji: "Wakarimashita. Sono jikan wa ie ni imasu.", translation: "Baik, saya akan berada di rumah pada waktu itu.", audioFileName: "irodori-preintermediate-04-u015.mp3" },
        { speakerId: "akiko", japanese: <>ありがとうございます。何か変わったことがあれば、すぐにご連絡ください。</>, romaji: "Arigatou gozaimasu. Nanika kawatta koto ga areba, sugu ni go-renraku kudasai.", translation: "Terima kasih. Kalau ada perubahan, segera hubungi kami, ya.", audioFileName: "irodori-preintermediate-04-u016.mp3" },
      ],
    },
  ],
  vocabRows: [
    ["エアコン", "エアコン · eakon", "AC"],
    ["壊れる", "こわれる · kowareru", "Rusak"],
    ["故障する", "こしょうする · koshou suru", "Mengalami kerusakan"],
    ["修理", "しゅうり · shuuri", "Perbaikan; servis"],
    ["修理会社", "しゅうりがいしゃ · shuuri gaisha", "Perusahaan servis atau perbaikan"],
    ["管理会社", "かんりがいしゃ · kanri gaisha", "Perusahaan pengelola gedung atau apartemen"],
    ["管理人", "かんりにん · kanrinin", "Pengelola gedung"],
    ["担当者", "たんとうしゃ · tantousha", "Petugas yang menangani suatu urusan"],
    ["連絡する", "れんらくする · renraku suru", "Menghubungi; memberi kabar"],
    ["状態", "じょうたい · joutai", "Kondisi"],
    ["電源", "でんげん · dengen", "Sumber daya listrik; tombol daya"],
    ["電源が入る", "でんげんがはいる · dengen ga hairu", "Perangkat menyala; daya berhasil diaktifkan"],
    ["冷たい風", "つめたいかぜ · tsumetai kaze", "Udara dingin"],
    ["暖房", "だんぼう · danbou", "Pemanas ruangan"],
    ["冷房", "れいぼう · reibou", "Pendingin ruangan"],
    ["換気扇", "かんきせん · kankisen", "Kipas ventilasi atau exhaust fan"],
    ["水道", "すいどう · suidou", "Saluran air; air ledeng"],
    ["蛇口", "じゃぐち · jaguchi", "Keran air"],
    ["水が漏れる", "みずがもれる · mizu ga moreru", "Air bocor"],
    ["水漏れ", "みずもれ · mizumore", "Kebocoran air"],
    ["排水口", "はいすいこう · haisuikou", "Saluran pembuangan air"],
    ["詰まる", "つまる · tsumaru", "Tersumbat"],
    ["トイレ", "トイレ · toire", "Toilet"],
    ["お湯", "おゆ · oyu", "Air panas"],
    ["電気", "でんき · denki", "Listrik"],
    ["停電", "ていでん · teiden", "Listrik padam"],
    ["鍵", "かぎ · kagi", "Kunci"],
    ["なくす", "なくす · nakusu", "Kehilangan sesuatu"],
    ["結露", "けつろ · ketsuro", "Embun atau kondensasi pada permukaan"],
    ["カビ", "カビ · kabi", "Jamur; lumut"],
    ["におい", "におい · nioi", "Bau"],
    ["音", "おと · oto", "Suara"],
    ["うるさい", "うるさい · urusai", "Berisik"],
    ["直す", "なおす · naosu", "Memperbaiki"],
    ["確認する", "かくにんする · kakunin suru", "Memastikan; memeriksa"],
    ["訪問する", "ほうもんする · houmon suru", "Mengunjungi"],
    ["伺う", "うかがう · ukagau", "Datang atau berkunjung (ungkapan hormat untuk tindakan sendiri)"],
    ["都合", "つごう · tsugou", "Waktu yang cocok; keadaan yang memungkinkan"],
    ["以降", "いこう · ikou", "Mulai dari waktu tersebut dan seterusnya"],
    ["予定", "よてい · yotei", "Rencana; jadwal"],
    ["連絡先", "れんらくさき · renrakusaki", "Informasi kontak"],
    ["お電話番号", "おでんわばんごう · o-denwa bangou", "Nomor telepon (ungkapan sopan)"],
    ["ご連絡", "ごれんらく · go-renraku", "Kontak atau pemberitahuan (ungkapan sopan)"],
    ["もし", "もし · moshi", "Kalau; seandainya"],
    ["念のため", "ねんのため · nen no tame", "Untuk berjaga-jaga"],
    ["困る", "こまる · komaru", "Kesulitan; kerepotan"],
  ],
  kanjiWords: [
    ["故障", "こしょう · koshou", "Kerusakan"],
    ["修理", "しゅうり · shuuri", "Perbaikan"],
    ["管理", "かんり · kanri", "Pengelolaan"],
    ["状態", "じょうたい · joutai", "Kondisi"],
    ["電源", "でんげん · dengen", "Sumber daya listrik"],
    ["水道", "すいどう · suidou", "Saluran air"],
    ["蛇口", "じゃぐち · jaguchi", "Keran air"],
    ["停電", "ていでん · teiden", "Listrik padam"],
    ["確認", "かくにん · kakunin", "Pemeriksaan; konfirmasi"],
    ["訪問", "ほうもん · houmon", "Kunjungan"],
  ],
  grammarNotes: [
    {
      title: "01 · Menyampaikan dugaan berdasarkan keadaan yang terlihat",
      pattern: "S（普通形）みたいです／N みたいです／ナA みたいです",
      example: <>エアコンが壊れたみたいです。<br />隣の部屋から水が漏れているみたいです。<br />この部屋は、少し寒いみたいです。</>, romaji: "Eakon ga kowareta mitai desu. / Tonari no heya kara mizu ga morete iru mitai desu. / Kono heya wa, sukoshi samui mitai desu.",
      note: "みたいです digunakan untuk menyampaikan dugaan atau kesan berdasarkan apa yang dilihat, didengar, atau dialami. Pembicara tidak menyatakan bahwa informasi itu pasti benar. Kata kerja dan kata sifat-i dapat menggunakan bentuk biasa sebelum みたいです. Kata benda dan kata sifat-na juga dapat langsung diikuti みたいです, misalnya 雨みたいです atau 元気みたいです. Dalam percakapan, pola ini terdengar natural untuk menjelaskan gejala sebelum memastikan penyebabnya.",
    },
    {
      title: "02 · Membuka percakapan dengan menjelaskan masalah secara halus",
      pattern: "S（普通形）んですが…",
      example: <>エアコンが動かないんですが、見てもらえますか。<br />水道から水が漏れているんですが、どうしたらいいですか。</>, romaji: "Eakon ga ugokanai n desu ga, mite moraemasu ka? / Suidou kara mizu ga morete iru n desu ga, dou shitara ii desu ka?",
      note: "んですが digunakan untuk memperkenalkan keadaan atau masalah sebelum menyampaikan pertanyaan atau permintaan. Akhiran が membuat kalimat terasa belum selesai sehingga lawan bicara mendapat ruang untuk merespons. Pola ini sering digunakan saat menghubungi pengelola, meminta petunjuk, atau menjelaskan masalah kepada petugas. Dalam konteks formal, gunakan intonasi dan ungkapan yang sopan.",
    },
    {
      title: "03 · Menggunakan ungkapan sopan untuk hal yang berkaitan dengan lawan bicara",
      pattern: "お／ご + N",
      example: <>お電話番号を教えていただけますか。<br />ご都合のいい時間を教えてください。</>, romaji: "Odenwa bangou o oshiete itadakemasu ka? / Gotsugou no ii jikan o oshiete kudasai.",
      note: "Awalan お dan ご dapat ditambahkan pada kata benda untuk menunjukkan rasa hormat kepada lawan bicara atau hal yang berkaitan dengannya. Contohnya お電話番号 dan ご都合. Pemilihan お atau ご bergantung pada kata yang mengikutinya; banyak kata asli Jepang menggunakan お, sedangkan banyak kata serapan Sino-Jepang menggunakan ご. Jangan menggunakannya untuk meninggikan hal milik diri sendiri.",
    },
  ],
  writingPractice: {
    title: "Latihan menulis pesan kepada pengelola",
    instruction: "Bayangkan AC di tempat tinggalmu tidak berfungsi. Tulis pesan singkat kepada pengelola gedung. Jelaskan nama dan nomor kamar, gejala yang kamu alami, sejak kapan masalah terjadi, lalu tanyakan apakah petugas bisa memeriksanya. Gunakan みたい dan んですが untuk menyampaikan laporan dengan halus. Gunakan informasi rekaan, bukan data pribadi.",
    exampleLabel: "CONTOH ORISINAL FUDE",
    exampleJapanese: <>お世話になっております。205号室のソウタです。エアコンが壊れたみたいなんですが、見てもらえますか。電源は入るんですが、冷たい風が出ません。昨日からです。よろしくお願いします。</>,
    romaji: "Osewa ni natte orimasu. ni-zero-go goushitsu no Souta desu. Eakon ga kowareta mitai nan desu ga, mite moraemasu ka? Dengen wa hairun desu ga, tsumetai kaze ga demasen. Kinou kara desu. Yoroshiku onegaishimasu.",
    exampleTranslation: "Halo. Saya Sota dari kamar 205. Sepertinya AC saya rusak. Bisakah petugas memeriksanya? Daya listrik menyala, tetapi tidak ada udara dingin yang keluar. Masalah ini terjadi sejak kemarin. Terima kasih atas bantuannya.",
    placeholder: "お世話になっております。〇〇号室の...",
  },
  simulations: [
    {
      title: "01 · Melaporkan kerusakan AC",
      heading: "Menjelaskan gejala, bukan menebak penyebab",
      prompt: "AC menyala, tetapi udara dingin tidak keluar. Kamu belum tahu penyebabnya dan ingin melaporkannya kepada pengelola.",
      japanese: <>エアコンが壊れたみたいなんですが、見てもらえますか。</>,
      translation: "Sepertinya AC rusak. Bisakah petugas memeriksanya?",
      options: [
        { key: "a", label: "Melaporkan dugaan kerusakan dan meminta petugas memeriksa.", meaning: "みたいなんですが menyampaikan dugaan secara halus, lalu 見てもらえますか meminta pemeriksaan." },
        { key: "b", label: "Menyatakan bahwa AC pasti rusak karena penyebab tertentu.", meaning: "Penyebab kerusakan belum diketahui, jadi jangan menyatakannya sebagai kepastian." },
        { key: "c", label: "Meminta pengelola membeli AC baru tanpa menjelaskan masalah.", meaning: "Langkah pertama adalah melaporkan gejala agar masalah dapat diperiksa." },
      ],
      answer: "a",
      explanation: "Sampaikan gejala dan minta pemeriksaan. みたい menyatakan dugaan, bukan kepastian tentang penyebabnya.",
    },
    {
      title: "02 · Menjelaskan kebocoran air",
      heading: "Memberi keterangan yang mudah ditindaklanjuti",
      prompt: "Air terus menetes dari keran dapur meskipun sudah ditutup. Informasi tambahan mana yang paling membantu pengelola?",
      japanese: <>蛇口を閉めても、水が少しずつ漏れています。</>,
      translation: "Meskipun kerannya ditutup, air masih bocor sedikit demi sedikit.",
      options: [
        { key: "a", label: "Menjelaskan lokasi kebocoran dan apa yang terjadi.", meaning: "Lokasi dan gejala membantu petugas menentukan langkah pemeriksaan." },
        { key: "b", label: "Menceritakan film yang baru ditonton.", meaning: "Informasi film tidak berkaitan dengan kebocoran." },
        { key: "c", label: "Hanya mengatakan bahwa rumah itu bagus.", meaning: "Pujian tidak membantu menjelaskan masalah yang perlu ditangani." },
      ],
      answer: "a",
      explanation: "Jelaskan bagian yang bermasalah serta gejalanya, misalnya kebocoran tetap terjadi walaupun keran ditutup.",
    },
    {
      title: "03 · Meminta waktu kunjungan petugas",
      heading: "Memastikan jadwal kedatangan",
      prompt: "Pengelola menawarkan kunjungan teknisi pada siang hari. Kamu hanya bisa berada di rumah setelah pukul tiga.",
      japanese: <>三時以降なら、家にいます。</>,
      translation: "Kalau setelah pukul tiga, saya ada di rumah.",
      options: [
        { key: "a", label: "Menyebutkan waktu yang tersedia dengan jelas.", meaning: "以降 berarti mulai dari waktu tersebut dan seterusnya." },
        { key: "b", label: "Mengatakan bahwa kamu tidak pernah ada di rumah.", meaning: "Kalimat Jepang menyebutkan waktu kamu tersedia." },
        { key: "c", label: "Meminta teknisi datang tanpa mengatur waktu.", meaning: "Kalimat tersebut justru menjelaskan waktu yang memungkinkan." },
      ],
      answer: "a",
      explanation: "三時以降 berarti mulai pukul tiga dan setelahnya, sehingga petugas mengetahui waktu yang cocok.",
    },
    {
      title: "04 · Memahami ungkapan sopan",
      heading: "Mengenali お電話番号",
      prompt: "Pengelola meminta nomor telepon penghuni dengan ungkapan 「お電話番号を教えていただけますか」. Apa yang dimaksud dengan お電話番号?",
      japanese: <>お電話番号を教えていただけますか。</>,
      translation: "Bolehkah saya meminta nomor telepon Anda?",
      options: [
        { key: "a", label: "Nomor telepon lawan bicara dengan ungkapan sopan.", meaning: "お電話番号 adalah bentuk sopan yang digunakan saat menanyakan nomor telepon orang lain." },
        { key: "b", label: "Nomor kamar pembicara.", meaning: "Nomor kamar biasanya disebut 部屋番号." },
        { key: "c", label: "Nomor pesanan barang.", meaning: "Nomor pesanan bukan makna お電話番号." },
      ],
      answer: "a",
      explanation: "Awalan お di sini menunjukkan kesopanan terhadap informasi yang diminta dari lawan bicara.",
    },
    {
      title: "05 · Menanggapi petunjuk pengelola",
      heading: "Memastikan tindakan berikutnya",
      prompt: "Pengelola meminta kamu meletakkan handuk agar air tidak menyebar sampai petugas datang. Respons mana yang tepat?",
      japanese: <>わかりました。タオルを置いておきます。</>,
      translation: "Baik. Saya akan meletakkan handuk terlebih dahulu.",
      options: [
        { key: "a", label: "Menerima instruksi dan menyatakan akan melakukannya.", meaning: "置いておきます menyatakan tindakan yang dilakukan sebagai persiapan." },
        { key: "b", label: "Menolak semua bantuan.", meaning: "Kalimat tersebut menunjukkan bahwa instruksi dipahami dan akan dilakukan." },
        { key: "c", label: "Meminta pengelola mengganti alamat.", meaning: "Tidak ada pembicaraan tentang alamat." },
      ],
      answer: "a",
      explanation: "わかりました menyatakan bahwa instruksi dipahami, lalu 置いておきます menjelaskan tindakan yang akan dilakukan.",
    },
  ],
  practiceTasks: [
    { prompt: <>Apa arti 「故障する」?</>, options: [{ key: "a", label: "Mengalami kerusakan." }, { key: "b", label: "Mengunjungi." }, { key: "c", label: "Menyewa." }], answer: "a", explanation: <>故障する（こしょうする） berarti mengalami kerusakan atau tidak berfungsi.</> },
    { prompt: <>Pola 「Sみたいです」 digunakan untuk ...</>, options: [{ key: "a", label: "Menyampaikan dugaan berdasarkan keadaan." }, { key: "b", label: "Menyatakan kepastian hukum." }, { key: "c", label: "Memberi perintah." }], answer: "a", explanation: <>みたいです menyampaikan kesan atau dugaan berdasarkan informasi yang diamati.</> },
    { prompt: <>Ungkapan 「んですが…」 membantu pembicara untuk ...</>, options: [{ key: "a", label: "Memperkenalkan masalah atau keadaan secara halus." }, { key: "b", label: "Menyatakan bahwa semua masalah telah selesai." }, { key: "c", label: "Menyebutkan jumlah barang." }], answer: "a", explanation: <>んですが membuka penjelasan sebelum pertanyaan atau permintaan disampaikan.</> },
    { prompt: <>Apa arti 「水漏れ」?</>, options: [{ key: "a", label: "Kebocoran air." }, { key: "b", label: "Listrik padam." }, { key: "c", label: "Kunci hilang." }], answer: "a", explanation: <>水漏れ（みずもれ） berarti kebocoran air.</> },
    { prompt: <>Apa makna 「以降」?</>, options: [{ key: "a", label: "Mulai dari waktu tersebut dan seterusnya." }, { key: "b", label: "Sebelum waktu tersebut." }, { key: "c", label: "Tepat satu menit." }], answer: "a", explanation: <>以降（いこう） menunjukkan waktu mulai dan seluruh waktu setelahnya.</> },
    { prompt: <>Manakah contoh penggunaan awalan sopan untuk informasi milik lawan bicara?</>, options: [{ key: "a", label: "お電話番号" }, { key: "b", label: "私のお電話番号 untuk meninggikan diri sendiri." }, { key: "c", label: "電話番号を壊す" }], answer: "a", explanation: <>お電話番号 digunakan secara sopan saat meminta nomor telepon lawan bicara.</> },
  ],
  quizQuestions: [
    { prompt: <>Apa arti 「換気扇」?</>, options: [{ key: "a", label: "Kipas ventilasi." }, { key: "b", label: "Pemanas air." }, { key: "c", label: "Kunci pintu." }], answer: "a", explanation: <>換気扇（かんきせん） adalah kipas untuk mengalirkan udara keluar atau masuk ruangan.</> },
    { prompt: <>Apa arti 「排水口」?</>, options: [{ key: "a", label: "Saluran pembuangan air." }, { key: "b", label: "Sumber listrik." }, { key: "c", label: "Nomor telepon." }], answer: "a", explanation: <>排水口（はいすいこう） adalah saluran tempat air buangan mengalir.</> },
    { prompt: <>Kalimat 「電源は入るんですが、冷たい風が出ません」 menjelaskan ...</>, options: [{ key: "a", label: "Daya menyala, tetapi udara dingin tidak keluar." }, { key: "b", label: "Listrik padam total." }, { key: "c", label: "AC mengeluarkan udara terlalu dingin." }], answer: "a", explanation: <>電源は入る berarti daya menyala, sedangkan 冷たい風が出ません berarti udara dingin tidak keluar.</> },
    { prompt: <>Kapan 「みたいです」 tepat dipakai?</>, options: [{ key: "a", label: "Saat menyampaikan dugaan dari gejala yang diamati." }, { key: "b", label: "Saat mengumumkan fakta yang sudah dipastikan secara resmi." }, { key: "c", label: "Saat menyebutkan nama sendiri." }], answer: "a", explanation: <>みたいです menyatakan kesan atau dugaan berdasarkan apa yang diamati atau dialami.</> },
    { prompt: <>Apa fungsi 「ご都合」?</>, options: [{ key: "a", label: "Bentuk sopan saat menanyakan waktu atau keadaan yang cocok bagi lawan bicara." }, { key: "b", label: "Menyebutkan kerusakan peralatan." }, { key: "c", label: "Menghitung jumlah barang." }], answer: "a", explanation: <>ご都合 adalah bentuk sopan untuk menanyakan waktu atau keadaan yang sesuai bagi lawan bicara.</> },
    { prompt: <>Apa arti 「担当者」?</>, options: [{ key: "a", label: "Petugas yang menangani suatu urusan." }, { key: "b", label: "Penyewa rumah." }, { key: "c", label: "Pemilik toko." }], answer: "a", explanation: <>担当者（たんとうしゃ） berarti orang yang bertanggung jawab atau menangani suatu urusan.</> },
    { prompt: <>Kalimat 「水が漏れているみたいです」 menyampaikan ...</>, options: [{ key: "a", label: "Dugaan bahwa ada air yang bocor." }, { key: "b", label: "Kepastian bahwa pipa sudah diperbaiki." }, { key: "c", label: "Permintaan untuk menutup pintu." }], answer: "a", explanation: <>みたいです menunjukkan bahwa pembicara menduga ada kebocoran berdasarkan tanda yang dilihat atau dialami.</> },
    { prompt: <>Apa fungsi 「んですが」 saat menghubungi pengelola?</>, options: [{ key: "a", label: "Memperkenalkan masalah sebelum bertanya atau meminta bantuan." }, { key: "b", label: "Memastikan seseorang sudah pulang." }, { key: "c", label: "Menyatakan larangan." }], answer: "a", explanation: <>んですが membuat pengantar masalah terdengar lebih halus dan memberi ruang untuk respons.</> },
    { prompt: <>Apa arti 「伺う」 dalam konteks petugas yang datang ke rumah?</>, options: [{ key: "a", label: "Datang atau berkunjung dengan ungkapan sopan." }, { key: "b", label: "Membatalkan janji." }, { key: "c", label: "Memperbaiki barang sendiri." }], answer: "a", explanation: <>伺う（うかがう） merupakan bentuk sopan dari datang atau berkunjung.</> },
    { prompt: <>Informasi apa yang penting saat melaporkan kerusakan di rumah?</>, options: [{ key: "a", label: "Lokasi atau nomor kamar, gejala, dan sejak kapan terjadi." }, { key: "b", label: "Hanya nama film favorit." }, { key: "c", label: "Informasi pribadi orang lain." }], answer: "a", explanation: <>Pengelola dapat menindaklanjuti laporan dengan lebih mudah jika lokasi dan gejalanya dijelaskan dengan jelas.</> },
  ],
};

async function IrodoriPreIntermediateLessonFourContent() {
  await connection();

  return <IrodoriInteractiveLesson content={content} />;
}

export default function IrodoriPreIntermediateLessonFourPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[45vh] max-w-xl items-center justify-center px-5 text-center">
          <p className="text-sm text-[rgb(var(--fp-muted))]">Memuat pelajaran...</p>
        </main>
      }
    >
      <IrodoriPreIntermediateLessonFourContent />
    </Suspense>
  );
}
