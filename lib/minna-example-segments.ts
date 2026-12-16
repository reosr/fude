export const MINNA_EXAMPLE_SEGMENTS: Record<string, { jp: string; id: string }> = 
{
  "1:0:0": {
    "jp": "topic:私は|predicate:学生です。",
    "id": "topic:Saya|predicate: adalah pelajar."
  },
  "1:0:1": {
    "jp": "topic:ミラーさんは|predicate:会社員です。",
    "id": "topic:Miller|predicate: adalah karyawan perusahaan."
  },
  "1:0:2": {
    "jp": "topic:サントスさんは|predicate:ブラジル人です。",
    "id": "topic:Santos|predicate: adalah orang Brasil."
  },
  "1:0:3": {
    "jp": "topic:田中さんは|predicate:医者です。",
    "id": "topic:Tanaka|predicate: adalah dokter."
  },
  "1:1:0": {
    "jp": "topic:私は|predicate:先生じゃありません。",
    "id": "topic:Saya|predicate: bukan guru."
  },
  "1:1:1": {
    "jp": "topic:ミラーさんは|predicate:医者ではありません。",
    "id": "topic:Miller|predicate: bukan dokter."
  },
  "1:1:2": {
    "jp": "topic:サントスさんは|predicate:医者じゃありません。",
    "id": "topic:Santos|predicate: bukan dokter."
  },
  "1:1:3": {
    "jp": "topic:私は|predicate:会社員じゃありません。",
    "id": "topic:Saya|predicate: bukan karyawan perusahaan."
  },
  "1:2:0": {
    "jp": "topic:ミラーさんは|predicate:会社員|question:ですか。",
    "id": "question:Apakah|topic: Miller|predicate: karyawan perusahaan?"
  },
  "1:2:1": {
    "jp": "complement:はい、|predicate:そうです。",
    "id": "complement:Ya,|predicate: benar."
  },
  "1:2:2": {
    "jp": "complement:いいえ、|predicate:会社員じゃありません。",
    "id": "complement:Tidak,|complement: Miller|predicate: bukan karyawan perusahaan."
  },
  "1:2:3": {
    "jp": "topic:山田さんは|predicate:学生|question:ですか。",
    "id": "question:Apakah|topic: Yamada|predicate: pelajar?"
  },
  "1:4:0": {
    "jp": "topic:サントスさんは|predicate:会社員です。|topic:ミラーさんも|predicate:会社員です。",
    "id": "topic:Santos|predicate: adalah karyawan perusahaan.|topic: Miller|predicate: juga karyawan perusahaan."
  },
  "1:4:1": {
    "jp": "topic:私も|predicate:インドネシア人です。",
    "id": "topic:Saya juga|predicate: orang Indonesia."
  },
  "1:4:2": {
    "jp": "topic:山田さんは|predicate:先生です。|topic:木村さんも|predicate:先生です。",
    "id": "topic:Yamada|predicate: adalah guru.|topic: Kimura|predicate: juga guru."
  },
  "1:4:3": {
    "jp": "topic:木村さんも|predicate:日本人です。",
    "id": "topic:Kimura juga|predicate: orang Jepang."
  },
  "1:5:0": {
    "jp": "topic:妹は|predicate:十歳です。",
    "id": "topic:Adik perempuan saya|predicate: berumur sepuluh tahun."
  },
  "1:5:1": {
    "jp": "topic:お兄さん|topic:は|question:何歳|question:ですか。",
    "id": "question:Berapa|question: umur|topic: kakak laki-laki|topic: Anda?"
  },
  "1:5:2": {
    "jp": "predicate:二十歳です。",
    "id": "predicate:Berumur dua puluh tahun."
  },
  "1:5:3": {
    "jp": "topic:田中さんは|predicate:二十五歳です。",
    "id": "topic:Tanaka|predicate: berumur 25 tahun."
  },
  "7:5:1": {
    "jp": "complement:はい、|time:もう|action:食べました。",
    "id": "complement:Ya,|complement: saya|time: sudah|action: makan."
  },
  "7:5:2": {
    "jp": "complement:いいえ、|predicate:まだです。",
    "id": "complement:Tidak,|predicate: belum."
  },
  "8:7:0": {
    "jp": "topic:ミラーさんは|predicate:ハンサムです。|relation:そして、|predicate:親切です。",
    "id": "topic:Miller|predicate: tampan.|relation: Selain itu,|complement: dia|predicate: baik hati."
  },
  "8:7:1": {
    "jp": "topic:奈良は|predicate:古い町です。|relation:そして、|predicate:静かな町です。",
    "id": "topic:Nara|predicate: adalah kota tua.|relation: Selain itu,|complement: kota ini|predicate: tenang."
  },
  "8:7:2": {
    "jp": "topic:この料理は|predicate:安いです。|relation:そして、|predicate:おいしいです。",
    "id": "topic:Masakan ini|predicate: murah.|relation: Selain itu,|predicate: rasanya enak."
  },
  "8:7:3": {
    "jp": "topic:今日は|predicate:暑いです。|relation:そして、|-:天気が|predicate:いいです。",
    "id": "complement:Hari ini|predicate: panas.|relation: Selain itu,|topic: cuacanya|predicate: bagus."
  },
  "10:5:0": {
    "jp": "location:部屋に|-:机や|-:ベッドなどが|predicate:あります。",
    "id": "location:Di kamar|predicate: ada|complement: meja, tempat tidur, dan sebagainya."
  },
  "10:5:1": {
    "jp": "location:公園に|-:木や|-:花などが|predicate:あります。",
    "id": "location:Di taman|predicate: ada|complement: pohon, bunga, dan sebagainya."
  },
  "10:5:2": {
    "jp": "location:教室には|-:机や椅子などが|predicate:あります。",
    "id": "location:Di kelas|predicate: ada|complement: meja, kursi, dan sebagainya."
  },
  "10:5:3": {
    "jp": "location:スーパーには|-:野菜や果物などが|predicate:あります。",
    "id": "location:Di supermarket|predicate: ada|complement: sayuran, buah-buahan, dan sebagainya."
  },
  "11:0:0": {
    "jp": "-:りんごが|quantity:三つ|predicate:あります。",
    "id": "predicate:Ada|quantity: tiga buah apel."
  },
  "11:0:1": {
    "jp": "-:子どもが|quantity:二人|predicate:います。",
    "id": "predicate:Ada|quantity: dua orang anak."
  },
  "11:0:2": {
    "jp": "location:教室に|-:学生が|question:何人|predicate:いますか。",
    "id": "predicate:Ada|question: berapa orang pelajar|location: di kelas?"
  },
  "11:0:3": {
    "jp": "-:切手を|quantity:五枚|action:買いました。",
    "id": "complement:Saya|action: membeli|quantity: lima lembar perangko."
  },
  "11:0:4": {
    "jp": "location:駐車場に|-:車が|quantity:二台|predicate:あります。",
    "id": "predicate:Ada|quantity: dua mobil|location: di tempat parkir."
  },
  "11:0:5": {
    "jp": "-:ジュースを|quantity:一本|action:ください。",
    "id": "action:Tolong beri|complement: saya|quantity: satu botol jus."
  },
  "11:0:6": {
    "jp": "-:猫が|quantity:三匹|predicate:います。",
    "id": "predicate:Ada|quantity: tiga ekor kucing."
  },
  "11:0:7": {
    "jp": "-:本を|quantity:一冊|action:読みました。",
    "id": "complement:Saya|action: membaca|quantity: satu buku."
  },
  "12:0:0": {
    "jp": "time:昨日は|predicate:寒かったです。",
    "id": "time:Kemarin|predicate: dingin."
  },
  "12:0:1": {
    "jp": "time:昨日は|predicate:寒くなかったです。",
    "id": "time:Kemarin|predicate: tidak dingin."
  },
  "12:0:2": {
    "jp": "topic:京都は|predicate:静かでした。",
    "id": "topic:Kyoto|predicate: tenang."
  },
  "12:0:3": {
    "jp": "topic:京都は|predicate:静かじゃありませんでした。",
    "id": "topic:Kyoto|predicate: tidak tenang."
  },
  "14:4:0": {
    "jp": "modifier:この|modifier:漢字の|method:読み方を|action:教えてください。",
    "id": "action:Tolong ajari saya|method: cara membaca|modifier: kanji|modifier: ini."
  },
  "14:4:1": {
    "jp": "-:パソコンの|method:使い方が|predicate:分かりません。",
    "id": "complement:Saya|predicate: tidak mengerti|method: cara menggunakan komputer."
  },
  "14:4:2": {
    "jp": "modifier:この|modifier:料理の|method:作り方を|question:知っていますか。",
    "id": "question:Apakah kamu tahu|method: cara membuat|modifier: masakan|modifier: ini?"
  },
  "14:4:3": {
    "jp": "-:このアプリの|method:使い方を|question:知っていますか。",
    "id": "question:Apakah kamu tahu|method: cara menggunakan aplikasi ini?"
  },
  "14:4:4": {
    "jp": "modifier:この|modifier:漢字の|method:書き方が|predicate:分かりません。",
    "id": "-:Saya|predicate: tidak tahu|method: cara menulis|modifier: kanji|modifier: ini."
  },
  "14:4:5": {
    "jp": "-:駅への|method:行き方を|question:知っていますか。",
    "id": "question:Apakah kamu tahu|method: cara menuju stasiun?"
  },
  "14:4:6": {
    "jp": "modifier:この|modifier:言葉の|object:意味と|method:使い方を|action:教えてください。",
    "id": "action:Tolong ajari saya|object: arti dan|method: cara menggunakan|modifier: kata|modifier: ini."
  },
  "14:4:7": {
    "jp": "modifier:日本語の|modifier:勉強の|method:仕方を|action:教えてください。",
    "id": "action:Tolong ajari saya|method: cara|modifier: belajar|modifier: bahasa Jepang."
  },
  "14:5:1": {
    "jp": "-:ちょっと|action:手伝って|polite:くださいませんか。",
    "id": "complement:Bisakah|action:membantu saya sebentar?"
  },
  "15:0:0": {
    "jp": "location:ここで|action:写真を撮っても|question:いいですか。|-:—|complement:はい、|predicate:いいですよ。",
    "id": "question:Bolehkah|complement: saya|action: mengambil foto|location: di sini?|-: —|complement: Ya,|predicate: boleh."
  },
  "15:0:1": {
    "jp": "action:この本を借りても|question:いいですか。|-:—|complement:ええ、|predicate:どうぞ。",
    "id": "question:Bolehkah|complement: saya|action: meminjam buku ini?|-: —|complement: Ya,|predicate: silakan."
  },
  "15:0:2": {
    "jp": "location:ここで|action:食べても|predicate:いいですか。|-:—|complement:すみません、|modifier:ちょっと……。",
    "id": "complement:Bolehkah|complement: saya|action: makan|location: di sini?|-: —|predicate: Maaf,|complement: sepertinya |modifier: tidak bisa."
  },
  "15:0:3": {
    "jp": "location:ここで|action:水を飲んでも|question:いいですか。|-:—|complement:はい、|predicate:いいですよ。",
    "id": "question:Bolehkah|complement: saya|action: minum air|location: di sini?|-: —|complement: Ya,|predicate: boleh."
  },
  "15:0:4": {
    "jp": "location:ここに|action:座っても|question:いいですか。|-:—|complement:はい、|predicate:いいですよ。",
    "id": "question:Bolehkah|complement: saya|action: duduk|location: di sini?|-: —|complement: Ya,|predicate: boleh."
  },
  "15:0:5": {
    "jp": "action:このペンを使っても|question:いいですか。|-:—|complement:ええ、|predicate:どうぞ。",
    "id": "question:Bolehkah|complement: saya|action: memakai pena ini?|-: —|complement: Ya,|predicate: silakan."
  },
  "15:0:6": {
    "jp": "time:明日、|action:休んでも|question:いいですか。|-:—|complement:はい、|predicate:大丈夫です。",
    "id": "question:Bolehkah|complement: saya|action: libur|time: besok?|-: —|complement: Ya,|predicate: tidak apa-apa."
  },
  "15:0:7": {
    "jp": "location:ここで|action:電話しても|predicate:いいですか。|-:—|complement:すみません、|modifier:ちょっと……。",
    "id": "complement:Bolehkah|complement: saya|action: menelepon|location: di sini?|-: —|predicate: Maaf,|complement: sepertinya |modifier: tidak bisa."
  },
  "15:4:0": {
    "jp": "object:山田さんを|action:知っています|question:か。|-:—|complement:はい、|action:知っています。",
    "id": "question:Apakah|complement: kamu|action: mengenal|object: Yamada?|-: —|complement: Ya,|complement: saya|action: mengenalnya."
  },
  "15:4:1": {
    "jp": "object:あの店を|action:知っています|question:か。|-:—|complement:いいえ、|action:知りません。",
    "id": "question:Apakah|complement: kamu|action: tahu|object: toko itu?|-: —|complement: Tidak,|complement: saya|action: tidak tahu."
  },
  "16:0:0": {
    "jp": "action:朝ご飯を食べて、|-:歯を|-:磨いて、|destination:学校へ|-:行きます。",
    "id": "complement:Saya|action: sarapan, menyikat gigi, lalu pergi|destination: ke sekolah."
  },
  "16:0:1": {
    "jp": "time:昨日|destination:デパートへ|action:行って、|object:服を|action:買って、|-:友達に|action:会いました。",
    "id": "time:Kemarin|complement: saya|action: pergi|destination: ke department store,|action: membeli|object: pakaian,|action: lalu bertemu|complement: teman."
  },
  "16:0:2": {
    "jp": "time:毎朝|action:起きて、|object:シャワーを|-:浴びて、|-:コーヒーを|-:飲みます。",
    "id": "time:Setiap pagi|complement: saya|action: bangun, mandi, lalu minum|object: kopi."
  },
  "16:0:3": {
    "jp": "location:家へ|action:帰って、|action:晩ごはんを食べて、|-:寝ます。",
    "id": "complement:Saya|action: pulang|location: ke rumah,|action: makan malam, lalu tidur."
  },
  "16:0:4": {
    "jp": "time:毎朝、|action:顔を洗って、|-:朝ご飯を|-:食べて、|destination:学校へ|-:行きます。",
    "id": "time:Setiap pagi|complement: saya|action: mencuci muka, sarapan, lalu pergi|destination: ke sekolah."
  },
  "16:0:5": {
    "jp": "time:日曜日、|destination:図書館へ|action:行って、|object:本を|action:借りて、|location:家で|action:読みました。",
    "id": "time:Hari Minggu|complement: saya|action: pergi|destination: ke perpustakaan,|action: meminjam|object: buku,|action: lalu membacanya|location: di rumah."
  },
  "16:0:6": {
    "jp": "location:家へ|action:帰って、|object:手を|action:洗って、|-:晩ご飯を|-:食べました。",
    "id": "complement:Saya|action: pulang|location: ke rumah,|action: mencuci tangan, lalu makan|object: malam."
  },
  "16:2:0": {
    "jp": "topic:この町は|predicate:静かで、|predicate:きれいです。",
    "id": "topic:Kota ini|predicate: tenang|complement: dan|predicate: indah."
  },
  "16:2:1": {
    "jp": "topic:あの店は|predicate:安くて、|predicate:おいしいです。",
    "id": "topic:Toko itu|predicate: murah|complement: dan|predicate: makanannya enak."
  },
  "16:2:2": {
    "jp": "topic:山田さんは|predicate:親切で、|predicate:元気です。",
    "id": "topic:Yamada|predicate: baik hati|complement: dan|predicate: bersemangat."
  },
  "16:2:4": {
    "jp": "topic:この公園は|predicate:広くて、|predicate:きれいです。",
    "id": "topic:Taman ini|predicate: luas|complement: dan|predicate: indah."
  },
  "16:2:5": {
    "jp": "topic:あの人は|predicate:親切で、|predicate:明るいです。",
    "id": "topic:Orang itu|predicate: baik hati|complement: dan|predicate: ceria."
  },
  "16:4:0": {
    "jp": "reason:ニュースを聞いて、|predicate:びっくりしました。",
    "id": "complement:Saya|predicate: terkejut|reason: setelah mendengar berita itu."
  },
  "16:4:1": {
    "jp": "reason:風邪を|reason:ひいて、|object:学校を|action:休みました。",
    "id": "-:Saya|action: tidak masuk|object: sekolah|reason: karena terkena|reason: flu."
  },
  "16:4:2": {
    "jp": "reason:友達に会えて、|predicate:うれしかったです。",
    "id": "complement:Saya|predicate: senang|reason: bisa bertemu teman."
  },
  "16:4:3": {
    "jp": "reason:雨が降って、|subject:道が|predicate:ぬれました。",
    "id": "reason:Karena hujan turun,|subject: jalan|predicate: menjadi basah."
  },
  "16:4:4": {
    "jp": "reason:プレゼントをもらって、|predicate:うれしかったです。",
    "id": "complement:Saya|predicate: senang|reason: setelah menerima hadiah itu."
  },
  "16:4:5": {
    "jp": "object:大きな|object:音を|action:聞いて、|predicate:びっくりしました。",
    "id": "-:Saya|predicate: terkejut|action: setelah mendengar|object: suara|object: keras."
  },
  "16:4:6": {
    "jp": "reason:たくさん歩いて、|predicate:疲れました。",
    "id": "complement:Saya|predicate: lelah|reason: karena banyak berjalan."
  },
  "17:3:0": {
    "jp": "topic:日曜日は|action:働きません。",
    "id": "topic:Kalau hari Minggu,|complement: saya|action: tidak bekerja."
  },
  "17:3:1": {
    "jp": "topic:コーヒーは|action:飲みません。|topic:お茶は|action:飲みます。",
    "id": "topic:Kalau kopi,|complement: saya|action: tidak minum.|topic: Kalau teh,|complement: saya|action: minum."
  },
  "17:3:2": {
    "jp": "topic:レポートは|time:明日|action:出します。",
    "id": "topic:Untuk laporan,|complement: saya|action: akan mengumpulkannya|time: besok."
  },
  "17:3:3": {
    "jp": "topic:魚は|action:食べますが、|topic:肉は|action:食べません。",
    "id": "topic:Kalau ikan,|complement: saya|action: makan, tetapi|topic: kalau daging,|complement: saya|action: tidak."
  },
  "17:3:4": {
    "jp": "topic:私はコーヒーは|action:飲みますが、|topic:紅茶は|action:飲みません。",
    "id": "topic:Kalau kopi,|action: saya minum, tetapi|topic: kalau teh hitam,|action: saya tidak."
  },
  "17:3:5": {
    "jp": "topic:朝ご飯は|action:食べましたが、|topic:昼ご飯は|time:まだです。",
    "id": "topic:Sarapan|action: sudah saya makan, tetapi|topic: makan siang|time: belum."
  },
  "17:3:6": {
    "jp": "topic:この|topic:店は|predicate:安いですが、|topic:あの|topic:店は|predicate:高いです。",
    "id": "topic:Toko|topic: ini|predicate: murah, tetapi|topic: toko|topic: itu|predicate: mahal."
  },
  "20:0:0": {
    "jp": "time:毎日|destination:学校へ|action:行く。",
    "id": "complement:Saya|action: pergi|destination: ke sekolah|time: setiap hari."
  },
  "20:0:2": {
    "jp": "time:昨日|object:映画を|action:見た。",
    "id": "time:Kemarin|complement: saya|action: menonton|object: film."
  },
  "20:0:4": {
    "jp": "time:明日|relation:友達と|action:会う。",
    "id": "time:Besok|complement: saya|action: bertemu|relation: teman."
  },
  "20:0:6": {
    "jp": "topic:母は|time:毎朝、|object:コーヒーを|action:飲む。",
    "id": "topic:Ibu|action: minum|object: kopi|time: setiap pagi."
  },
  "20:1:0": {
    "jp": "topic:この|topic:本は|predicate:高い。",
    "id": "topic:Buku|topic: ini|predicate: mahal."
  },
  "20:2:0": {
    "jp": "topic:この|topic:町は|predicate:静かだ。",
    "id": "topic:Kota|topic: ini|predicate: tenang."
  },
  "20:2:4": {
    "jp": "topic:この|topic:町は|predicate:にぎやかだ。",
    "id": "topic:Kota|topic: ini|predicate: ramai."
  },
  "20:3:0": {
    "jp": "topic:わたしは|predicate:学生だ。",
    "id": "topic:Saya|predicate: pelajar."
  },
  "20:3:4": {
    "jp": "topic:田中さんは|predicate:会社員だ。",
    "id": "topic:Tanaka|predicate: adalah karyawan perusahaan."
  },
  "20:4:0": {
    "jp": "-:A：|time:週末、|question:何を|action:する？|-:B：|relation:友達と|object:映画を|-:見る。",
    "id": "-:A:|time:Akhir pekan|question:mau melakukan apa?|-:B:|action:Menonton|object:film|relation:bersama teman."
  },
  "20:4:1": {
    "jp": "-:A：|time:明日、|-:学校へ|action:行く？|-:B：|question:ううん、|-:行かない。",
    "id": "-:A:|time:Besok|question:pergi ke sekolah?|-:B:|complement:Tidak,|action:tidak pergi."
  },
  "20:4:2": {
    "jp": "-:A：|modifier:この|topic:店、|question:静か？|-:B：|question:うん、|-:とても|predicate:静かだよ。",
    "id": "-:A:|topic:Toko ini|question:tenang?|-:B:|question:Ya,|modifier:sangat|predicate:tenang."
  },
  "20:4:3": {
    "jp": "-:A：|time:昨日は|question:休みだった？|-:B：|question:ううん、|predicate:仕事だった。",
    "id": "-:A:|time:Kemarin|question:libur?|-:B:|question:Tidak,|predicate:kemarin bekerja."
  },
  "20:4:4": {
    "jp": "-:A：|time:週末、|question:何を|action:する？|-:B：|location:家で|object:本を|-:読む。",
    "id": "-:A:|time:Akhir pekan|question:mau melakukan apa?|-:B:|action:Membaca|object:buku|location:di rumah."
  },
  "20:4:5": {
    "jp": "-:A：|-:この|topic:映画、|question:おもしろい？|-:B：|question:うん、|predicate:おもしろいよ。",
    "id": "-:A:|topic:Film ini|question:menarik?|-:B:|question:Ya,|predicate:menarik."
  },
  "20:4:6": {
    "jp": "-:A：|time:きのう、|question:どこへ|action:行った？|-:B：|relation:友達と|destination:デパートへ|-:行った。",
    "id": "-:A:|time:Kemarin|question:pergi ke mana?|-:B:|action:Pergi|destination:ke department store|relation:bersama teman."
  },
  "21:0:2": {
    "jp": "topic:この|topic:料理は|predicate:おいしいと|action:思います。",
    "id": "complement:Saya|action: pikir|topic: masakan|topic: ini|predicate: enak."
  },
  "21:0:3": {
    "jp": "topic:この|topic:問題は|predicate:難しくないと|action:思います。",
    "id": "complement:Saya|action: rasa|topic: soal|topic: ini|predicate: tidak sulit."
  },
  "21:0:4": {
    "jp": "topic:田中さんは|predicate:元気だと|action:思います。",
    "id": "complement:Saya|action: pikir|topic: Tanaka|predicate: sehat/bersemangat."
  },
  "21:0:5": {
    "jp": "topic:この|topic:町は|predicate:静かじゃないと|action:思います。",
    "id": "complement:Saya|action: rasa|topic: kota|topic: ini|predicate: tidak tenang."
  },
  "21:0:10": {
    "jp": "time:昨日は|predicate:暑かったと|action:思います。",
    "id": "complement:Saya|action: pikir|time: kemarin|predicate: panas."
  },
  "21:0:11": {
    "jp": "time:昨日は|predicate:寒くなかったと|action:思います。",
    "id": "complement:Saya|action: rasa|time: kemarin|predicate: tidak dingin."
  },
  "21:0:12": {
    "jp": "topic:この町は|time:昔、|predicate:静かだったと|action:思います。",
    "id": "complement:Saya|action: pikir|time: dahulu|topic: kota ini|predicate: tenang."
  },
  "21:0:13": {
    "jp": "topic:この町は|time:昔、|predicate:便利じゃなかったと|action:思います。",
    "id": "complement:Saya|action: rasa|time: dahulu|topic: kota ini|predicate: tidak praktis/nyaman."
  },
  "21:1:1": {
    "jp": "predicate:便利だと|action:思います。",
    "id": "complement:Saya|action: pikir|predicate: (itu) praktis."
  },
  "21:2:4": {
    "jp": "topic:先生は|topic:この|topic:漢字は|predicate:難しいと|action:言いました。",
    "id": "topic:Guru|action: berkata bahwa|topic: kanji|topic: ini|predicate: sulit."
  },
  "21:2:5": {
    "jp": "topic:母は|subject:父が|predicate:元気だと|action:言いました。",
    "id": "topic:Ibu|action: berkata bahwa|subject: ayah|predicate: sehat."
  },
  "21:3:1": {
    "jp": "topic:この料理は|predicate:おいしい|question:でしょう？",
    "id": "topic:Masakan ini|predicate: enak,|question: kan?"
  },
  "21:3:2": {
    "jp": "topic:この町は|predicate:静か|question:でしょう？",
    "id": "topic:Kota ini|predicate: tenang,|question: kan?"
  },
  "21:3:6": {
    "jp": "time:昨日は|predicate:寒かった|question:でしょう？",
    "id": "time:Kemarin|predicate: dingin,|question: kan?"
  },
  "21:3:9": {
    "jp": "topic:あの店は|predicate:便利じゃなかった|question:でしょう？",
    "id": "topic:Toko itu|predicate: dulu tidak praktis,|question: kan?"
  },
  "21:4:3": {
    "jp": "topic:この|topic:商品は、使いやすいという|method:点で|predicate:人気があります。",
    "id": "topic:Produk|topic: ini|predicate: populer|method: dari segi|complement: kemudahan penggunaannya."
  },
  "22:0:0": {
    "jp": "modifier:わたしが|modifier:住んでいる|topic:町は|predicate:静かです。",
    "id": "topic:Kota|modifier: tempat|modifier: saya tinggal|predicate: tenang."
  },
  "22:0:1": {
    "jp": "modifier:父が|modifier:働いている|topic:会社は|predicate:大きいです。",
    "id": "topic:Perusahaan|modifier: tempat|modifier: ayah bekerja|predicate: besar."
  },
  "22:0:2": {
    "jp": "modifier:わたしが|modifier:昨日|modifier:会った|topic:人は|predicate:田中さんです。",
    "id": "topic:Orang|modifier: yang|modifier: saya temui|modifier: kemarin|predicate: adalah Tanaka."
  },
  "22:0:3": {
    "jp": "modifier:母が|modifier:作った|topic:料理は|predicate:おいしいです。",
    "id": "topic:Masakan|modifier: yang|modifier: dibuat ibu|predicate: enak."
  },
  "22:0:4": {
    "jp": "modifier:高くない|topic:時計は|predicate:兄のです。",
    "id": "topic:Jam|modifier: yang tidak mahal|predicate: itu milik kakak laki-laki saya."
  },
  "22:0:5": {
    "jp": "modifier:昨日|modifier:来なかった|subject:学生は|question:誰ですか。",
    "id": "question:Siapa|subject: pelajar|modifier: yang kemarin|modifier: tidak datang?"
  },
  "22:0:6": {
    "jp": "modifier:日本語の|subject:先生が|action:来ました。",
    "id": "subject:Guru|modifier: bahasa Jepang itu|action: datang."
  },
  "22:0:7": {
    "jp": "topic:これは|modifier:わたしが|modifier:明日|modifier:読む|predicate:本です。",
    "id": "topic:Ini|predicate: buku|modifier: yang akan|modifier: saya baca|modifier: besok."
  },
  "22:0:8": {
    "jp": "topic:わたしは|modifier:肉を|modifier:食べない|predicate:人です。",
    "id": "topic:Saya|predicate: orang|modifier: yang tidak|modifier: makan daging."
  },
  "22:0:9": {
    "jp": "-:面白かった|object:映画を|time:もう|time:一度|action:見たいです。",
    "id": "complement:Saya|action: ingin menonton|time: sekali|time: lagi|object: film yang menarik."
  },
  "22:0:10": {
    "jp": "-:高くなかった|object:服を|action:買いました。",
    "id": "complement:Saya|action: membeli|object: pakaian yang tidak mahal."
  },
  "22:0:11": {
    "jp": "-:静かな|location:町に|action:住みたいです。",
    "id": "complement:Saya|action: ingin tinggal|location: di kota yang tenang."
  },
  "22:0:12": {
    "jp": "-:便利じゃない|location:店では|action:買い物しません。",
    "id": "complement:Saya|action: tidak berbelanja|location: di toko yang tidak praktis."
  },
  "22:0:13": {
    "jp": "-:昔は|modifier:静かだった|location:町に|-:新しい|subject:駅が|action:できました。",
    "id": "subject:Stasiun baru|action: dibangun|location: di kota|modifier: yang dahulu tenang."
  },
  "22:0:14": {
    "jp": "-:昔は|modifier:便利じゃなかった|location:場所に|-:大きな|subject:病院が|action:できました。",
    "id": "subject:Rumah sakit besar|action: dibangun|location: di tempat|modifier: yang dahulu tidak praktis."
  },
  "22:0:15": {
    "jp": "modifier:日本語の|topic:先生は|-:とても|predicate:親切です。",
    "id": "topic:Guru|modifier: bahasa Jepang itu sangat|predicate: baik hati."
  },
  "22:0:16": {
    "jp": "modifier:医者じゃない|topic:人も|location:病院で|action:働いています。",
    "id": "topic:Orang|modifier: yang bukan dokter|complement: juga|action: bekerja|location: di rumah sakit."
  },
  "22:0:17": {
    "jp": "modifier:学生だった|subject:人が|time:今は|predicate:先生です。",
    "id": "subject:Orang|modifier: yang pelajar|time: sekarang|predicate: menjadi guru."
  },
  "22:0:18": {
    "jp": "time:昔は|modifier:学生じゃなかった|subject:人が、|-:今は|location:大学で|action:勉強しています。",
    "id": "subject:Orang|modifier: yang dahulu bukan pelajar|time: sekarang|action: belajar|location: di universitas."
  },
  "22:1:0": {
    "jp": "modifier:昨日|modifier:買った|topic:本は|predicate:面白いです。",
    "id": "topic:Buku|modifier: yang|modifier: saya beli kemarin|predicate: menarik."
  },
  "22:1:1": {
    "jp": "modifier:私が|modifier:住んでいる|topic:町は|predicate:静かです。",
    "id": "topic:Kota|modifier: tempat|modifier: saya tinggal|predicate: tenang."
  },
  "22:1:2": {
    "jp": "location:あそこで|modifier:話している|topic:人は|predicate:田中さんです。",
    "id": "topic:Orang|modifier: yang sedang berbicara|location: di sana|predicate: adalah Tanaka."
  },
  "22:1:3": {
    "jp": "modifier:父が|modifier:働いている|topic:会社は|predicate:大きいです。",
    "id": "topic:Perusahaan|modifier: tempat|modifier: ayah bekerja|predicate: besar."
  },
  "22:1:4": {
    "jp": "modifier:母が|modifier:作った|topic:ケーキは|modifier:とても|predicate:おいしかったです。",
    "id": "topic:Kue|modifier: yang|modifier: dibuat ibu|modifier: sangat|predicate: enak."
  },
  "22:1:5": {
    "jp": "-:駅の|-:前に|modifier:ある|topic:店は|predicate:有名です。",
    "id": "topic:Toko|modifier: yang berada di depan stasiun|predicate: itu terkenal."
  },
  "22:1:6": {
    "jp": "modifier:昨日|modifier:会った|topic:人は|modifier:私の|predicate:先生です。",
    "id": "topic:Orang|modifier: yang|modifier: saya temui kemarin|predicate: adalah|modifier: guru saya."
  },
  "22:2:0": {
    "jp": "modifier:わたしが|modifier:作った|object:ケーキを|action:食べてください。",
    "id": "action:Tolong makan|object: kue|modifier: yang|modifier: saya buat."
  },
  "22:2:1": {
    "jp": "-:昨日|modifier:買った|object:本を|action:読みました。",
    "id": "complement:Saya|action: membaca|object: buku|modifier: yang saya beli kemarin."
  },
  "22:2:2": {
    "jp": "-:日本で|modifier:撮った|object:写真を|action:見せてください。",
    "id": "action:Tolong perlihatkan|object: foto|modifier: yang diambil di Jepang."
  },
  "22:2:3": {
    "jp": "modifier:友達が|modifier:貸してくれた|object:辞書を|action:使っています。",
    "id": "complement:Saya|action: sedang menggunakan|object: kamus|modifier: yang|modifier: dipinjamkan teman."
  },
  "22:2:4": {
    "jp": "modifier:母が|modifier:作った|object:ケーキを|action:食べました。",
    "id": "complement:Saya|action: memakan|object: kue|modifier: yang|modifier: dibuat ibu."
  },
  "22:2:5": {
    "jp": "-:駅で|modifier:買った|object:パンを|action:食べます。",
    "id": "complement:Saya|action: memakan|object: roti|modifier: yang dibeli di stasiun."
  },
  "22:2:6": {
    "jp": "modifier:姉が|modifier:書いた|object:手紙を|action:読みました。",
    "id": "complement:Saya|action: membaca|object: surat|modifier: yang|modifier: ditulis kakak perempuan."
  },
  "22:3:0": {
    "jp": "modifier:わたしが|modifier:住んでいる|subject:町が|predicate:好きです。",
    "id": "subject:Saya|predicate: suka|complement: kota|modifier: tempat|modifier: saya tinggal."
  },
  "22:3:1": {
    "jp": "modifier:田中さんが|modifier:作った|subject:料理が|predicate:おいしいです。",
    "id": "subject:Masakan|modifier: yang|modifier: dibuat Tanaka|predicate: enak."
  },
  "22:3:2": {
    "jp": "location:あそこで|modifier:歌っている|topic:人は|predicate:田中さんです。",
    "id": "topic:Orang|modifier: yang sedang bernyanyi|location: di sana|predicate: adalah Tanaka."
  },
  "22:3:3": {
    "jp": "location:駅の|location:近くに|action:住んでいる|subject:人が|predicate:多いです。",
    "id": "predicate:Banyak|subject: orang|action: yang tinggal|location: dekat|location: stasiun."
  },
  "22:3:4": {
    "jp": "modifier:母が|modifier:作った|subject:ケーキが|location:テーブルに|action:あります。",
    "id": "subject:Kue|modifier: yang|modifier: dibuat ibu|action: ada|location: di atas meja."
  },
  "22:3:5": {
    "jp": "location:窓の|location:近くに|action:置いた|subject:花が|predicate:きれいです。",
    "id": "subject:Bunga|action: yang diletakkan|location: dekat|location: jendela|predicate: itu indah."
  },
  "22:3:6": {
    "jp": "modifier:昨日|modifier:買った|subject:靴が|modifier:とても|predicate:便利です。",
    "id": "subject:Sepatu|modifier: yang|modifier: saya beli kemarin|modifier: sangat|predicate: nyaman/praktis."
  },
  "22:4:0": {
    "jp": "time:今日は|-:買い物を|-:する|subject:時間が|predicate:ありません。",
    "id": "time:Hari ini|complement: saya|subject: tidak punya waktu|predicate: untuk berbelanja."
  },
  "22:4:1": {
    "jp": "time:明日は|-:友達に|-:会う|subject:約束が|predicate:あります。",
    "id": "time:Besok|complement: saya|subject: punya janji|predicate: untuk bertemu|complement: teman."
  },
  "22:4:2": {
    "jp": "object:日本語を|-:勉強する|subject:時間が|predicate:ほしいです。",
    "id": "complement:Saya|subject: ingin memiliki waktu|predicate: untuk belajar|object: bahasa Jepang."
  },
  "22:4:3": {
    "jp": "time:来週は|destination:病院へ|-:行く|subject:予定が|predicate:あります。",
    "id": "time:Minggu depan|complement: saya|subject: punya rencana|predicate: pergi|destination: ke rumah sakit."
  },
  "22:4:4": {
    "jp": "time:明日は|object:日本語を|-:勉強する|subject:時間が|predicate:あります。",
    "id": "time:Besok|complement: saya|subject: punya waktu|predicate: untuk belajar|object: bahasa Jepang."
  },
  "22:4:5": {
    "jp": "time:来週は|destination:京都へ|-:旅行する|subject:予定が|predicate:あります。",
    "id": "time:Minggu depan|complement: saya|subject: punya rencana|predicate: bepergian|destination: ke Kyoto."
  },
  "22:4:6": {
    "jp": "relation:友達と|object:映画を|-:見る|subject:約束が|predicate:あります。",
    "id": "complement:Saya|subject: punya janji|predicate: untuk menonton|object: film|relation: bersama teman."
  },
  "23:0:5": {
    "jp": "time:この|time:機械を|time:使わないときは、|object:電源を|action:切ってください。",
    "id": "time:Ketika|time: mesin ini|time: tidak digunakan,|action: tolong matikan|object: dayanya."
  },
  "23:3:0": {
    "jp": "reason:この|reason:ボタンを|reason:押すと、|subject:ドアが|action:開きます。",
    "id": "reason:Jika|reason: tombol ini|reason: ditekan,|subject: pintu|action: akan terbuka."
  },
  "23:3:1": {
    "jp": "time:春になると、|subject:桜が|action:咲きます。",
    "id": "time:Ketika musim semi tiba,|subject: bunga sakura|action: bermekaran."
  },
  "23:3:2": {
    "jp": "reason:この|reason:道を|reason:まっすぐ|reason:行くと、|location:右に|subject:銀行が|predicate:あります。",
    "id": "reason:Jika|reason: mengikuti|reason: jalan ini|reason: lurus,|location: di sebelah kanan|subject: ada|predicate: bank."
  },
  "23:3:3": {
    "jp": "time:夜になると、|subject:気温が|action:下がります。",
    "id": "time:Ketika malam tiba,|subject: suhu|action: menurun."
  },
  "23:3:4": {
    "jp": "reason:ここを|reason:右に|reason:曲がると、|subject:駅が|predicate:あります。",
    "id": "reason:Jika berbelok|reason: ke kanan|reason: di sini,|subject: ada|predicate: stasiun."
  },
  "23:3:5": {
    "jp": "reason:この|reason:道を|reason:まっすぐ|reason:行くと、|location:右に|subject:郵便局が|predicate:あります。",
    "id": "reason:Jika|reason: mengikuti|reason: jalan ini|reason: lurus,|subject: kantor pos|predicate: ada|location: di sebelah kanan."
  },
  "23:3:6": {
    "jp": "time:春に|time:なると、|predicate:暖かく|predicate:なります。",
    "id": "time:Ketika musim semi|time: tiba,|predicate: cuaca menjadi|predicate: hangat."
  },
  "25:1:0": {
    "jp": "-:安かったら、|object:これを|action:買います。",
    "id": "complement:Kalau murah,|complement: saya|action: akan membeli|object: ini."
  },
  "25:1:1": {
    "jp": "-:高くなかったら、|action:買いたいです。",
    "id": "complement:Kalau tidak mahal,|complement: saya|action: ingin membelinya."
  },
  "25:1:2": {
    "jp": "-:静かだったら、|location:ここに|action:住みたいです。",
    "id": "complement:Kalau tenang,|complement: saya|action: ingin tinggal|location: di sini."
  },
  "25:1:3": {
    "jp": "reason:便利じゃなかったら、|action:使いません。",
    "id": "reason:Kalau tidak praktis,|complement: saya|action: tidak akan menggunakannya."
  },
  "25:4:0": {
    "jp": "-:高くても、|action:買います。",
    "id": "complement:Meskipun mahal,|complement: saya|action: akan membelinya."
  },
  "25:4:1": {
    "jp": "reason:安くなくても、|reason:必要なら|action:買います。",
    "id": "reason:Walaupun tidak murah,|reason: kalau perlu|complement: saya|action: akan membelinya."
  },
  "25:4:2": {
    "jp": "-:便利でも、|action:使いません。",
    "id": "complement:Walaupun praktis,|complement: saya|action: tidak menggunakannya."
  },
  "25:4:3": {
    "jp": "-:静かじゃなくても、|location:ここで|action:勉強できます。",
    "id": "complement:Meskipun tidak tenang,|complement: saya|action: bisa belajar|location: di sini."
  },
  "26:0:0": {
    "jp": "subject:頭が|predicate:痛いんです。",
    "id": "complement:Soalnya|subject: kepala saya|predicate: sakit."
  },
  "26:0:2": {
    "jp": "time:昨日は|predicate:忙しかったんです。",
    "id": "complement:Soalnya|time: kemarin|complement: saya|predicate: sibuk."
  },
  "26:0:8": {
    "jp": "topic:この|topic:本は|predicate:高くなかったんです。",
    "id": "complement:Sebenarnya|topic: buku|topic: ini|predicate: tidak mahal."
  },
  "26:1:0": {
    "jp": "topic:この|topic:町は|predicate:静かなんです。",
    "id": "complement:Sebenarnya|topic: kota|topic: ini|predicate: tenang."
  },
  "26:1:1": {
    "jp": "topic:この|topic:町は|predicate:静かじゃないんです。",
    "id": "complement:Sebenarnya|topic: kota|topic: ini|predicate: tidak tenang."
  },
  "26:1:2": {
    "jp": "time:昨日は|predicate:暇だったんです。",
    "id": "complement:Soalnya|time: kemarin|complement: saya|predicate: senggang."
  },
  "26:1:3": {
    "jp": "time:昔は|predicate:便利じゃなかったんです。",
    "id": "time:Dahulu|complement: sebenarnya|predicate: tidak praktis."
  },
  "28:2:0": {
    "jp": "topic:この店は|reason:安いし、|-:おいしいし、|action:よく行きます。",
    "id": "topic:Toko ini|reason: murah dan makanannya enak,|action: jadi saya sering pergi."
  },
  "28:2:1": {
    "jp": "topic:部屋は|reason:広いし、|-:静かだし、|predicate:とてもいいです。",
    "id": "topic:Kamarnya|reason: luas dan tenang,|predicate: jadi sangat bagus."
  },
  "28:2:2": {
    "jp": "topic:田中さんは|reason:親切だし、|-:日本語も上手だし、|predicate:すごいです。",
    "id": "topic:Tanaka|reason: baik hati dan bahasa Jepangnya juga bagus;|predicate: hebat sekali."
  },
  "28:2:3": {
    "jp": "-:日曜日だし、|reason:天気もいいし、|action:出かけましょう。",
    "id": "reason:Karena hari Minggu dan cuacanya juga bagus,|action: ayo pergi keluar."
  },
  "28:2:4": {
    "jp": "topic:この店は|reason:近いし、|predicate:便利です。",
    "id": "topic:Toko ini|reason: dekat|complement: dan|predicate: praktis."
  },
  "28:2:5": {
    "jp": "topic:日本語は|-:難しいし、|topic:漢字も|predicate:多いです。",
    "id": "topic:Bahasa Jepang|predicate: sulit,|topic: dan kanjinya|complement: juga banyak."
  },
  "28:2:6": {
    "jp": "topic:この町は|reason:静かだし、|-:駅も近いし、|predicate:住みやすいです。",
    "id": "topic:Kota ini|reason: tenang dan stasiunnya juga dekat,|predicate: jadi nyaman untuk ditinggali."
  },
  "28:3:0": {
    "jp": "reason:たくさん勉強したのに、|-:試験に|predicate:落ちました。",
    "id": "reason:Padahal sudah banyak belajar,|complement: saya|predicate: gagal ujian."
  },
  "28:3:1": {
    "jp": "reason:薬を飲んだのに、|time:まだ|-:頭が|predicate:痛いです。",
    "id": "reason:Padahal sudah minum obat,|time: kepala masih|predicate: sakit."
  },
  "28:3:2": {
    "jp": "-:この|-:部屋は|reason:静かなのに、よく|predicate:眠れません。",
    "id": "reason:Padahal kamar ini tenang,|complement: saya|predicate: tidak bisa tidur nyenyak."
  },
  "28:3:3": {
    "jp": "-:日曜日なのに、|destination:会社へ|action:行かなければなりません。",
    "id": "complement:Padahal hari Minggu,|complement: saya|action: harus pergi|destination: ke kantor."
  },
  "28:3:4": {
    "jp": "reason:雨が降っているのに、|subject:子供たちは|location:外で|action:遊んでいます。",
    "id": "reason:Padahal hujan sedang turun,|subject: anak-anak|action: bermain|location: di luar."
  },
  "28:3:5": {
    "jp": "reason:薬を飲んだのに、|-:熱が|predicate:下がりません。",
    "id": "reason:Padahal sudah minum obat,|complement: demamnya|predicate: tidak turun."
  },
  "28:3:6": {
    "jp": "-:彼は|reason:若いのに、|subject:経験が|predicate:豊富です。",
    "id": "reason:Padahal masih muda,|subject: pengalamannya|predicate: banyak."
  },
  "29:0:0": {
    "jp": "subject:窓が|action:開いています。",
    "id": "subject:Jendelanya|action: terbuka."
  },
  "29:0:1": {
    "jp": "subject:ドアが|action:閉まっています。",
    "id": "subject:Pintunya|action: tertutup."
  },
  "29:0:2": {
    "jp": "subject:電気が|action:消えています。",
    "id": "subject:Lampunya|action: padam."
  },
  "29:0:3": {
    "jp": "topic:この|topic:いすは|action:壊れています。",
    "id": "topic:Kursi|topic: ini|action: rusak."
  },
  "29:0:4": {
    "jp": "location:壁に|modifier:大きい|subject:絵が|action:掛かっています。",
    "id": "subject:Sebuah lukisan|modifier: besar|action: tergantung|location: di dinding."
  },
  "29:0:5": {
    "jp": "location:道に|subject:車が|action:止まっています。",
    "id": "subject:Sebuah mobil|action: sedang berhenti|location: di jalan."
  },
  "29:0:6": {
    "jp": "topic:田中さんは|time:もう|action:結婚しています。",
    "id": "topic:Tanaka|time: sudah|action: menikah."
  },
  "29:1:0": {
    "jp": "topic:窓は|action:開いています。",
    "id": "topic:Kalau jendelanya,|complement: sekarang|action: terbuka."
  },
  "29:1:1": {
    "jp": "topic:この|topic:時計は|action:壊れています。",
    "id": "topic:Jam|topic: ini|action: dalam keadaan rusak."
  },
  "29:1:2": {
    "jp": "topic:ドアは|action:閉まっていますが、|topic:窓は|action:開いています。",
    "id": "topic:Pintunya|action: tertutup, tetapi|topic: jendelanya|action: terbuka."
  },
  "29:1:3": {
    "jp": "topic:電気は|action:消えています。|topic:テレビは|action:ついています。",
    "id": "topic:Lampunya|action: mati.|topic: Televisinya|action: menyala."
  },
  "29:1:4": {
    "jp": "topic:この|topic:店は|action:閉まっていますが、|topic:隣の|topic:店は|action:開いています。",
    "id": "topic:Toko|topic: ini|action: tutup, tetapi|topic: toko|topic: sebelah|action: buka."
  },
  "29:1:5": {
    "jp": "topic:電車は|action:止まっています。|topic:バスは|action:動いています。",
    "id": "topic:Kereta|action: sedang berhenti.|topic: Bus|action: sedang berjalan."
  },
  "29:1:6": {
    "jp": "topic:この|topic:ドアは|action:閉まっています。|topic:あの|topic:窓は|action:開いています。",
    "id": "topic:Pintu|topic: ini|action: tertutup.|topic: Jendela|topic: itu|action: terbuka."
  },
  "29:2:0": {
    "jp": "object:宿題を|-:全部|action:して|-:しまいました。",
    "id": "complement:Saya|complement: sudah|action: menyelesaikan|object: seluruh PR."
  },
  "29:2:1": {
    "jp": "-:この本は|time:今日|action:読んで|polite:しまいます。",
    "id": "complement:Saya|time: akan|action: menuntaskan membaca|complement: buku ini|complement: hari ini."
  },
  "29:2:2": {
    "jp": "object:ご飯を|-:全部|action:食べて|-:しまいました。",
    "id": "complement:Saya|complement: sudah|action: menghabiskan|object: seluruh makanan."
  },
  "29:2:3": {
    "jp": "object:レポートを|time:今晩|action:書いて|polite:しまいます。",
    "id": "complement:Saya|time: akan|action: menyelesaikan menulis|object: laporan|complement: malam ini."
  },
  "29:2:4": {
    "jp": "object:仕事を|time:早く|action:終わらせて|-:しまいました。",
    "id": "complement:Saya|time: sudah|action: menyelesaikan|object: pekerjaan|complement: lebih awal."
  },
  "29:2:5": {
    "jp": "object:レポートを|time:今日中に|action:書いて|polite:しまいます。",
    "id": "complement:Saya|time: akan|action: menyelesaikan|object: laporan|complement: hari ini."
  },
  "29:2:6": {
    "jp": "object:部屋を|-:きれいに|action:掃除して|-:しまいました。",
    "id": "complement:Saya|complement: sudah|action: menyelesaikan bersih-bersih|object: kamar."
  },
  "29:3:0": {
    "jp": "object:財布を|action:忘れて|-:しまいました。",
    "id": "complement:Saya|action: lupa membawa|object: dompet."
  },
  "29:3:1": {
    "jp": "-:大切な|object:メールを|action:消して|reason:しまいました。",
    "id": "complement:Saya|reason: tidak sengaja|action: menghapus|object: email penting."
  },
  "29:3:2": {
    "jp": "location:電車に|object:傘を|action:忘れて|-:しまいました。",
    "id": "complement:Saya|action: tertinggal|object: payung|location: di kereta."
  },
  "29:3:3": {
    "jp": "time:約束の時間に|action:遅れて|reason:しまいました。",
    "id": "reason:Sayangnya|complement: saya|action: terlambat|time: dari waktu janji."
  },
  "29:3:4": {
    "jp": "object:ケーキを|action:落として|reason:しまいました。",
    "id": "complement:Saya|reason: tidak sengaja|action: menjatuhkan|object: kue."
  },
  "29:3:5": {
    "jp": "object:鍵を|action:なくしちゃった。",
    "id": "complement:Aku|action: kehilangan|object: kunci."
  },
  "29:3:6": {
    "jp": "object:ケーキを|-:全部|action:食べちゃった。",
    "id": "complement:Aku|complement: terlanjur|action: menghabiskan|object: seluruh kue."
  },
  "29:3:7": {
    "jp": "object:ジュースを|-:全部|action:飲んじゃった。",
    "id": "complement:Aku|complement: terlanjur|action: menghabiskan|object: semua jus."
  },
  "29:4:0": {
    "jp": "subject:わたしが|object:ドアを|action:開けました。|subject:ドアが|action:開きました。",
    "id": "subject:Saya|action: membuka|object: pintu.|subject: Pintunya|action: terbuka."
  },
  "29:4:1": {
    "jp": "subject:母が|object:電気を|action:消しました。|subject:電気が|action:消えました。",
    "id": "subject:Ibu|action: mematikan|object: lampu.|subject: Lampunya|action: padam."
  },
  "29:4:2": {
    "jp": "subject:子供が|object:コップを|action:壊しました。|subject:コップが|action:壊れました。",
    "id": "subject:Anak itu|action: merusak|object: gelas.|subject: Gelasnya|action: rusak."
  },
  "29:4:3": {
    "jp": "reason:風で|subject:ドアが|action:開きました。",
    "id": "subject:Pintu|action: terbuka|reason: karena angin."
  },
  "29:4:4": {
    "jp": "subject:誰かが|object:窓を|action:閉めました。|subject:窓が|action:閉まりました。",
    "id": "subject:Seseorang|action: menutup|object: jendela.|subject: Jendelanya|action: tertutup."
  },
  "29:4:5": {
    "jp": "subject:母が|object:ドアを|action:閉めました。|subject:ドアが|action:閉まりました。",
    "id": "subject:Ibu|action: menutup|object: pintu.|subject: Pintunya|action: tertutup."
  },
  "29:4:6": {
    "jp": "subject:だれかが|object:電気を|action:つけました。|subject:電気が|action:つきました。",
    "id": "subject:Seseorang|action: menyalakan|object: lampu.|subject: Lampunya|action: menyala."
  },
  "31:0:0": {
    "jp": "modifier:いっしょに|object:昼ご飯を|action:食べよう。",
    "id": "action:Ayo kita makan|object: siang|modifier: bersama."
  },
  "31:0:1": {
    "jp": "quantity:少し|action:休もう。",
    "id": "action:Ayo kita istirahat|quantity: sebentar."
  },
  "31:0:2": {
    "jp": "destination:駅まで|action:歩こう。",
    "id": "action:Ayo kita berjalan|destination: sampai stasiun."
  },
  "31:0:3": {
    "jp": "time:今日は|subject:わたしが|action:料理しよう。",
    "id": "time:Hari ini|subject: biar saya yang|action: memasak."
  },
  "31:0:4": {
    "jp": "reason:もう遅いですから、|action:帰ろう。",
    "id": "reason:Karena sudah larut,|action: ayo kita pulang."
  },
  "31:0:5": {
    "jp": "time:来週、|modifier:また|destination:ここへ|action:来よう。",
    "id": "time:Minggu depan,|action: ayo datang|modifier: lagi|destination: ke sini."
  },
  "31:0:6": {
    "jp": "object:窓を|action:開けよう。",
    "id": "action:Ayo kita buka|object: jendelanya."
  },
  "31:0:7": {
    "jp": "topic:わたしは|modifier:先に|action:帰ろう。",
    "id": "topic:Saya|action: akan pulang|modifier: lebih dahulu."
  },
  "31:1:0": {
    "jp": "time:来年、|destination:日本へ|action:留学しようと|predicate:思っています。",
    "id": "complement:Saya|predicate: sedang berencana|action: belajar|destination: di Jepang|time: tahun depan."
  },
  "31:1:1": {
    "jp": "time:将来、|object:自分の会社を|action:作ろうと|predicate:思っています。",
    "id": "complement:Saya|predicate: berniat|action: mendirikan|object: perusahaan sendiri|time: pada masa depan."
  },
  "31:1:2": {
    "jp": "object:日本語を|modifier:もっと|action:勉強しようと|predicate:思っています。",
    "id": "complement:Saya|predicate: sedang berencana|action: belajar|object: bahasa Jepang|modifier: lebih giat."
  },
  "31:1:3": {
    "jp": "time:来月から|time:毎朝|action:走ろうと|predicate:思っています。",
    "id": "complement:Saya|predicate: berniat|action: mulai berlari|time: setiap pagi|time: bulan depan."
  },
  "31:1:4": {
    "jp": "time:週末は|object:部屋を|action:片づけようと|predicate:思っています。",
    "id": "complement:Saya|predicate: berencana|action: membereskan|object: kamar|time: pada akhir pekan."
  },
  "31:1:5": {
    "jp": "time:来年、|relation:家族と|action:旅行しようと|predicate:思っています。",
    "id": "complement:Saya|predicate: berencana|action: berwisata|relation: bersama keluarga|time: tahun depan."
  },
  "31:1:6": {
    "jp": "time:来月から|time:毎日|object:漢字を|action:練習しようと|predicate:思っています。",
    "id": "time:Mulai bulan depan,|complement: saya|predicate: berniat|action: berlatih|object: kanji|time: setiap hari."
  },
  "31:2:0": {
    "jp": "topic:レポートは|time:もう|action:出しました|question:か。|-:—|question:いいえ、|time:まだ|action:出して|-:いません。",
    "id": "question:Apakah|topic: laporannya|time: sudah|action: diserahkan?|-: —|question: Belum,|complement: saya|time: belum|action: menyerahkannya."
  },
  "31:2:1": {
    "jp": "object:昼ご飯を|time:まだ|action:食べて|-:いません。",
    "id": "complement:Saya|time: belum|action: makan|object: siang."
  },
  "31:2:2": {
    "jp": "topic:宿題は|time:まだ|action:終わって|-:いません。",
    "id": "topic:PR-nya|time: belum|action: selesai."
  },
  "31:2:3": {
    "jp": "topic:田中さんは|time:まだ|action:来て|-:いません。",
    "id": "topic:Tanaka|time: belum|action: datang."
  },
  "31:2:4": {
    "jp": "topic:その映画は|time:まだ|action:見て|-:いません。",
    "id": "complement:Saya|time: belum|action: menonton|topic: film itu."
  },
  "31:2:5": {
    "jp": "topic:新しい車は|time:まだ|action:買って|-:いません。",
    "id": "complement:Saya|time: belum|action: membeli|topic: mobil baru."
  },
  "31:2:6": {
    "jp": "time:もう|action:朝ご飯を食べました|question:か。|-:—|question:いいえ、|time:まだ|action:食べて|-:いません。",
    "id": "question:Apakah kamu|time: sudah|action: sarapan?|-: —|question: Belum,|complement: saya|time: belum|action: makan."
  },
  "31:3:0": {
    "jp": "time:来年、|destination:大学に|action:入る|predicate:つもりです。",
    "id": "complement:Saya|predicate: berniat|action: masuk|destination: universitas|time: tahun depan."
  },
  "31:3:1": {
    "jp": "time:今年は|object:車を|action:買わない|predicate:つもりです。",
    "id": "time:Tahun ini|complement: saya|predicate: berniat|action: tidak membeli|object: mobil."
  },
  "31:3:2": {
    "jp": "time:週末は|location:家で|modifier:ゆっくり|action:休む|predicate:つもりです。",
    "id": "time:Akhir pekan ini|complement: saya|predicate: berniat|action: beristirahat|modifier: santai|location: di rumah."
  },
  "31:3:3": {
    "jp": "time:もう|object:お酒は|action:飲まない|predicate:つもりです。",
    "id": "complement:Saya|predicate: berniat|action: tidak minum|object: alkohol|time: lagi."
  },
  "31:3:4": {
    "jp": "reason:卒業したら、|location:日本で|action:働く|predicate:つもりです。",
    "id": "reason:Setelah lulus,|complement: saya|predicate: berniat|action: bekerja|location: di Jepang."
  },
  "31:3:5": {
    "jp": "time:今日は|action:残業しない|predicate:つもりです。",
    "id": "time:Hari ini|complement: saya|predicate: berniat|action: tidak lembur."
  },
  "31:3:6": {
    "jp": "time:今年は|object:新しい|object:パソコンを|action:買わない|predicate:つもりです。",
    "id": "time:Tahun ini|complement: saya|predicate: berniat|action: tidak membeli|object: komputer|object: baru."
  },
  "31:4:0": {
    "jp": "time:来月、|destination:大阪へ|action:出張する|predicate:予定です。",
    "id": "time:Bulan depan|complement: saya|predicate: dijadwalkan|action: melakukan perjalanan dinas|destination: ke Osaka."
  },
  "31:4:1": {
    "jp": "topic:会議は|subject:三時の|predicate:予定です。",
    "id": "topic:Rapat|predicate: dijadwalkan|subject: pukul tiga."
  },
  "31:4:2": {
    "jp": "topic:飛行機は|time:午後六時に|action:到着する|predicate:予定です。",
    "id": "topic:Pesawat|predicate: dijadwalkan|action: tiba|time: pukul enam sore."
  },
  "31:4:3": {
    "jp": "time:来週は|subject:健康診断の|predicate:予定です。",
    "id": "time:Minggu depan|predicate: dijadwalkan ada|subject: pemeriksaan kesehatan."
  },
  "31:4:4": {
    "jp": "topic:卒業式は|subject:三月の|predicate:予定です。",
    "id": "topic:Upacara kelulusan|predicate: dijadwalkan|subject: pada bulan Maret."
  },
  "31:4:5": {
    "jp": "topic:新幹線は|time:午前九時に|action:出発する|predicate:予定です。",
    "id": "topic:Shinkansen|predicate: dijadwalkan|action: berangkat|time: pukul sembilan pagi."
  },
  "31:4:6": {
    "jp": "time:今日は|time:午後に|subject:面接の|predicate:予定です。",
    "id": "time:Hari ini|predicate: jadwal saya|subject: wawancara|time: pada sore hari."
  },
  "31:5:0": {
    "jp": "time:そろそろ|action:帰ろう|question:か。",
    "id": "question:Bagaimana kalau kita|action: pulang|time: sebentar lagi?"
  },
  "31:5:1": {
    "jp": "quantity:少し|action:休もう|question:か。",
    "id": "question:Bagaimana kalau kita|action: istirahat|quantity: sebentar?"
  },
  "31:5:2": {
    "jp": "object:荷物を|action:持とう|question:か。",
    "id": "question:Perlukah saya|action: bawakan|object: barangnya?"
  },
  "31:5:3": {
    "jp": "object:窓を|action:開けよう|question:か。",
    "id": "question:Bagaimana kalau saya|action: buka|object: jendelanya?"
  },
  "31:5:4": {
    "jp": "object:この荷物、|action:持とう|question:か。",
    "id": "question:Bagaimana kalau saya|action: bawakan|object: barang ini?"
  },
  "31:5:5": {
    "jp": "time:帰る前に、|object:写真を|action:撮ろう|question:か。",
    "id": "question:Bagaimana kalau kita|action: mengambil|object: foto|time: sebelum pulang?"
  },
  "31:5:6": {
    "jp": "object:窓を|action:閉めよう|question:か。",
    "id": "question:Perlukah saya|action: menutup|object: jendelanya?"
  },
  "32:0:0": {
    "jp": "reason:熱がありますから、|destination:病院へ|action:行った|predicate:ほうがいいです。",
    "id": "reason:Karena demam,|predicate: sebaiknya|action: pergi|destination: ke rumah sakit."
  },
  "32:0:1": {
    "jp": "reason:疲れているなら、|modifier:早く|action:寝た|predicate:ほうがいいです。",
    "id": "reason:Karena sedang lelah,|predicate: sebaiknya|action: tidur|modifier: lebih awal."
  },
  "32:0:2": {
    "jp": "reason:体に|reason:悪いですから、たばこを|action:吸わないほうが|predicate:いいです。",
    "id": "reason:Karena buruk|reason: bagi tubuh,|predicate: sebaiknya jangan|action: merokok."
  },
  "32:0:3": {
    "jp": "reason:雨が降るかもしれませんから、|action:出かけない|predicate:ほうがいいですよ。",
    "id": "reason:Mungkin akan hujan, jadi|predicate: sebaiknya jangan|action: pergi keluar."
  },
  "32:0:4": {
    "jp": "modifier:そんなに|action:急がないほうが|predicate:いいと|predicate:思います。",
    "id": "predicate:Menurut saya,|predicate: sebaiknya jangan|action: terburu-buru|modifier: seperti itu."
  },
  "32:0:5": {
    "jp": "topic:薬は|time:説明書を|time:読んでから|action:飲んだほうが|predicate:いいです。",
    "id": "predicate:Sebaiknya|action: minum|topic: obat|time: setelah membaca|time: petunjuknya."
  },
  "32:0:6": {
    "jp": "reason:疲れているなら、|time:今日は|modifier:早く|action:寝た|predicate:ほうがいいですよ。",
    "id": "reason:Kalau sedang lelah,|predicate: sebaiknya|action: tidur|modifier: lebih awal|time: hari ini."
  },
  "32:1:0": {
    "jp": "time:明日は|subject:雪が|predicate:降る|relation:でしょう。",
    "id": "time:Besok|relation: sepertinya|predicate: akan turun|subject: salju."
  },
  "32:1:1": {
    "jp": "topic:田中さんは|time:今日|predicate:来ない|relation:でしょう。",
    "id": "topic:Tanaka|relation: sepertinya|predicate: tidak akan datang|time: hari ini."
  },
  "32:1:2": {
    "jp": "topic:この問題は|predicate:難しい|relation:でしょう。",
    "id": "topic:Soal ini|relation: sepertinya|predicate: sulit."
  },
  "32:1:3": {
    "jp": "time:明日は|predicate:暑くない|relation:でしょう。",
    "id": "time:Besok|relation: sepertinya|predicate: tidak panas."
  },
  "32:1:4": {
    "jp": "topic:彼は|predicate:元気|relation:でしょう。",
    "id": "topic:Dia|relation: sepertinya|predicate: sehat/bersemangat."
  },
  "32:1:5": {
    "jp": "topic:この町は|predicate:静かではない|relation:でしょう。",
    "id": "topic:Kota ini|relation: sepertinya|predicate: tidak tenang."
  },
  "32:1:6": {
    "jp": "time:明日は|predicate:休み|relation:でしょう。",
    "id": "time:Besok|relation: sepertinya|predicate: hari libur."
  },
  "32:1:7": {
    "jp": "topic:昨日の試験は|predicate:簡単だった|relation:でしょう。",
    "id": "topic:Ujian kemarin|relation: sepertinya|predicate: mudah."
  },
  "32:1:8": {
    "jp": "time:昨日は|subject:雪が|predicate:降った|relation:でしょう。",
    "id": "time:Kemarin|relation: sepertinya|predicate: turun|subject: salju."
  },
  "32:1:9": {
    "jp": "topic:田中さんは|time:昨日|predicate:来なかった|relation:でしょう。",
    "id": "topic:Tanaka|relation: sepertinya|predicate: tidak datang|time: kemarin."
  },
  "32:1:10": {
    "jp": "time:昨日は|predicate:寒かった|relation:でしょう。",
    "id": "time:Kemarin|relation: sepertinya|predicate: dingin."
  },
  "32:1:11": {
    "jp": "time:昨日は|modifier:あまり|predicate:寒くなかった|relation:でしょう。",
    "id": "time:Kemarin|relation: sepertinya|modifier: tidak terlalu|predicate: dingin."
  },
  "32:1:12": {
    "jp": "topic:彼は|time:昨日|predicate:元気だった|relation:でしょう。",
    "id": "topic:Dia|relation: sepertinya|predicate: sehat/bersemangat|time: kemarin."
  },
  "32:1:13": {
    "jp": "topic:彼は|time:昨日|predicate:元気ではなかった|relation:でしょう。",
    "id": "topic:Dia|relation: sepertinya|predicate: tidak sehat|time: kemarin."
  },
  "32:1:14": {
    "jp": "time:昨日は|predicate:休みではなかった|relation:でしょう。",
    "id": "time:Kemarin|relation: sepertinya|predicate: bukan hari libur."
  },
  "32:2:0": {
    "jp": "time:午後から|subject:雨が|predicate:降る|relation:かもしれません。",
    "id": "relation:Mungkin|subject: hujan|predicate: akan turun|time: mulai sore."
  },
  "32:2:1": {
    "jp": "topic:田中さんは|time:もう|predicate:帰った|relation:かもしれません。",
    "id": "topic:Tanaka|relation: mungkin|time: sudah|predicate: pulang."
  },
  "32:2:2": {
    "jp": "topic:この薬は|predicate:高い|relation:かもしれません。",
    "id": "topic:Obat ini|relation: mungkin|predicate: mahal."
  },
  "32:2:3": {
    "jp": "time:明日は|modifier:あまり|predicate:寒くない|relation:かもしれません。",
    "id": "time:Besok|relation: mungkin|modifier: tidak terlalu|predicate: dingin."
  },
  "32:2:4": {
    "jp": "topic:あの人は|predicate:先生|relation:かもしれません。",
    "id": "topic:Orang itu|relation: mungkin|predicate: seorang guru."
  },
  "32:2:5": {
    "jp": "topic:この道は|predicate:安全ではない|relation:かもしれません。",
    "id": "topic:Jalan ini|relation: mungkin|predicate: tidak aman."
  },
  "32:2:6": {
    "jp": "topic:彼は|time:昨日|predicate:病気だった|relation:かもしれません。",
    "id": "topic:Dia|relation: mungkin|predicate: sakit|time: kemarin."
  },
  "32:2:7": {
    "jp": "reason:バスが遅れていますから、|destination:会議に|predicate:間に合わない|relation:かもしれません。",
    "id": "reason:Karena bus terlambat,|relation: mungkin|complement: saya|predicate: tidak akan sempat tiba|destination: untuk rapat."
  },
  "32:2:8": {
    "jp": "topic:この店は|predicate:便利|relation:かもしれません。",
    "id": "topic:Toko ini|relation: mungkin|predicate: praktis/mudah dijangkau."
  },
  "32:2:9": {
    "jp": "time:昨日は|predicate:休みではなかった|relation:かもしれません。",
    "id": "time:Kemarin|relation: mungkin|predicate: bukan hari libur."
  },
  "32:3:0": {
    "jp": "topic:この|topic:仕事は|quantity:三時間で|action:終わります。",
    "id": "topic:Pekerjaan|topic: ini|action: selesai|quantity: dalam waktu tiga jam."
  },
  "32:3:1": {
    "jp": "topic:家族は|quantity:全員で五人|polite:です。",
    "id": "topic:Jumlah anggota keluarga kami|quantity: semuanya lima orang."
  },
  "32:3:2": {
    "jp": "object:この|object:自転車を|quantity:一万円で|action:買いました。",
    "id": "complement:Saya|action: membeli|object: sepeda|object: ini|quantity: seharga 10.000 yen."
  },
  "32:3:3": {
    "jp": "quantity:三人で|-:旅行に|action:行きます。",
    "id": "quantity:Kami bertiga|action: pergi|complement: berwisata."
  },
  "32:3:4": {
    "jp": "topic:この|topic:本は|quantity:一日で|action:読めます。",
    "id": "topic:Buku|topic: ini|action: bisa dibaca|quantity: dalam satu hari."
  },
  "32:3:5": {
    "jp": "topic:この|topic:仕事は|quantity:二時間で|action:終わりました。",
    "id": "topic:Pekerjaan|topic: ini|action: selesai|quantity: dalam dua jam."
  },
  "32:3:6": {
    "jp": "quantity:家族四人で|-:旅行に|action:行きます。",
    "id": "quantity:Kami sekeluarga berempat|action: pergi|complement: berwisata."
  },
  "33:0:0": {
    "jp": "modifier:危ない！|action:逃げろ！",
    "id": "modifier:Bahaya!|action: Lari!"
  },
  "33:0:1": {
    "jp": "modifier:早く|action:走れ！",
    "id": "modifier:Cepat|action: lari!"
  },
  "33:0:2": {
    "jp": "object:前を|action:見ろ！",
    "id": "action:Lihat|object: ke depan!"
  },
  "33:0:3": {
    "jp": "method:大きな|method:声で|action:話せ！",
    "id": "action:Bicaralah|method: dengan suara|method: keras!"
  },
  "33:0:4": {
    "jp": "time:今すぐ|action:来い！",
    "id": "action:Datanglah|time: sekarang juga!"
  },
  "33:0:5": {
    "jp": "object:宿題を|action:出せ！",
    "id": "action:Serahkan|object: PR!"
  },
  "33:0:6": {
    "jp": "modifier:もっと|action:勉強しろ！",
    "id": "action:Belajarlah|modifier: lebih giat!"
  },
  "33:0:7": {
    "jp": "action:急げ！|subject:バスが|predicate:出るぞ。",
    "id": "action:Cepatlah!|subject: Bus|predicate: akan berangkat."
  },
  "33:1:0": {
    "jp": "destination:ここに|action:入る|question:な。",
    "id": "question:Jangan|action: masuk|destination: ke sini."
  },
  "33:1:1": {
    "jp": "reason:危険ですから、|action:触る|question:な。",
    "id": "reason:Berbahaya, jadi|question: jangan|action: sentuh."
  },
  "33:1:2": {
    "jp": "object:写真を|action:撮る|question:な。",
    "id": "question:Jangan|action: mengambil|object: foto."
  },
  "33:1:3": {
    "jp": "location:ここで|action:泳ぐ|question:な。",
    "id": "question:Jangan|action: berenang|location: di sini."
  },
  "33:1:4": {
    "jp": "action:心配する|question:な。",
    "id": "question:Jangan|action: khawatir."
  },
  "33:1:5": {
    "jp": "action:諦める|question:な。",
    "id": "question:Jangan|action: menyerah."
  },
  "33:1:6": {
    "jp": "object:この機械を|action:使う|question:な。",
    "id": "question:Jangan|action: gunakan|object: mesin ini."
  },
  "33:2:0": {
    "jp": "location:ここに|object:「禁煙」と|action:書いてあります。",
    "id": "location:Di sini|action: tertulis|object: “dilarang merokok”."
  },
  "33:2:1": {
    "jp": "topic:この|topic:漢字は|question:何と|question:読みますか。",
    "id": "topic:Kanji|topic: ini|question: dibaca|question: apa?"
  },
  "33:2:2": {
    "jp": "object:「入口」と|action:読みます。",
    "id": "action:Dibaca|object: “iriguchi” (pintu masuk)."
  },
  "33:2:3": {
    "jp": "location:ドアに|object:「押す」と|action:書いてあります。",
    "id": "location:Di pintu|action: tertulis|object: “dorong”."
  },
  "33:2:4": {
    "jp": "topic:この名前は|object:「さとう」と|action:読みます。",
    "id": "topic:Nama ini|action: dibaca|object: “Satō”."
  },
  "33:2:5": {
    "jp": "location:駅の|location:前に|object:「駐車禁止」と|action:書いてあります。",
    "id": "location:Di depan|location: stasiun|action: tertulis|object: “dilarang parkir”."
  },
  "33:2:6": {
    "jp": "topic:この|topic:漢字は|question:何と|question:読みますか。—|object:「港」と|action:読みます。",
    "id": "topic:Kanji|topic: ini|question: dibaca|question: apa?|-: —|action: Dibaca|object: “minato”."
  },
  "33:3:0": {
    "jp": "topic:この標識は|object:「駐車禁止」という|predicate:意味です。",
    "id": "topic:Rambu ini|predicate: berarti|object: “dilarang parkir”."
  },
  "33:3:1": {
    "jp": "topic:「立入禁止」は|object:「入るな」という|predicate:意味です。",
    "id": "topic:“Tachiiri kinshi”|predicate: berarti|object: “jangan masuk”."
  },
  "33:3:2": {
    "jp": "topic:この|topic:言葉は|question:どういう|predicate:意味ですか。",
    "id": "question:Apa|predicate: arti|topic: kata|topic: ini?"
  },
  "33:3:3": {
    "jp": "topic:「禁煙」は|object:たばこを|object:吸ってはいけないという|predicate:意味です。",
    "id": "topic:“Kin’en”|predicate: berarti|object: tidak boleh|object: merokok."
  },
  "33:3:4": {
    "jp": "topic:「非常口」は|object:緊急の|object:ときに|object:使う|object:出口という|predicate:意味です。",
    "id": "topic:“Hijōguchi”|predicate: berarti|object: pintu keluar|object: yang digunakan|object: saat|object: keadaan darurat."
  },
  "33:3:5": {
    "jp": "topic:「休業」は|object:店が|object:休みだという|predicate:意味です。",
    "id": "topic:“Kyūgyō”|predicate: berarti|object: toko sedang|object: tutup/libur."
  },
  "33:3:6": {
    "jp": "topic:「禁煙」は|object:たばこを|object:吸ってはいけないという|predicate:意味です。",
    "id": "topic:“Kin'en”|predicate: berarti|object: tidak boleh|object: merokok."
  },
  "33:4:0": {
    "jp": "topic:田中さんは|time:明日|predicate:休むと|action:言っていました。",
    "id": "topic:Tanaka|action: mengatakan bahwa|time: besok|complement: dia|predicate: libur."
  },
  "33:4:1": {
    "jp": "topic:山田さんは|time:来週|destination:大阪へ|predicate:出張すると|action:言っていました。",
    "id": "topic:Yamada|action: mengatakan bahwa|time: minggu depan|complement: dia|predicate: akan dinas|destination: ke Osaka."
  },
  "33:4:2": {
    "jp": "topic:先生は|subject:試験は|predicate:難しいと|action:言っていました。",
    "id": "topic:Guru|action: mengatakan bahwa|subject: ujiannya|predicate: sulit."
  },
  "33:4:3": {
    "jp": "topic:母は|time:今日は|predicate:忙しいと|action:言っていました。",
    "id": "topic:Ibu|action: mengatakan bahwa|time: hari ini|complement: beliau|predicate: sibuk."
  },
  "33:4:4": {
    "jp": "relation:田中さんに、|quantity:十分ほど|predicate:遅れると|polite:伝えていただけませんか。",
    "id": "polite:Bisakah Anda menyampaikan|relation: kepada Tanaka bahwa|complement: saya|predicate: akan terlambat|quantity: sekitar sepuluh menit?"
  },
  "33:4:5": {
    "jp": "destination:部長に、会議に|predicate:出席できないと|polite:伝えて|polite:いただけませんか。",
    "id": "polite:Bisakah Anda menyampaikan|destination: kepada kepala bagian bahwa|complement: saya|predicate: tidak bisa menghadiri rapat?"
  },
  "33:4:6": {
    "jp": "topic:鈴木さんは|time:来月|predicate:結婚すると|action:言っていました。",
    "id": "topic:Suzuki|action: mengatakan bahwa|time: bulan depan|complement: dia|predicate: akan menikah."
  },
  "34:0:0": {
    "jp": "subject:先生が|action:言った|relation:とおりに、|action:書いてください。",
    "id": "action:Tolong tulis|relation: sesuai dengan|action: yang dikatakan|subject: guru."
  },
  "34:0:1": {
    "jp": "subject:説明書の|relation:とおりに、|object:機械を|action:組み立てます。",
    "id": "complement:Saya|action: merakit|object: mesin|relation: sesuai|subject: petunjuk."
  },
  "34:0:2": {
    "jp": "subject:わたしが|action:した|relation:とおりに、|action:やってください。",
    "id": "action:Tolong lakukan|relation: persis seperti|subject: yang saya|action: lakukan."
  },
  "34:0:3": {
    "jp": "location:地図に|action:書かれた|relation:とおりに、|action:歩きました。",
    "id": "complement:Saya|action: berjalan|relation: sesuai dengan|action: yang tertulis|location: di peta."
  },
  "34:0:4": {
    "jp": "subject:見本の|relation:とおりに、|object:名前を|action:書いてください。",
    "id": "action:Tolong tulis|object: nama|relation: sesuai|subject: contoh."
  },
  "34:0:5": {
    "jp": "action:約束した|relation:とおりに、|time:午前九時に|action:来ました。",
    "id": "complement:Saya|action: datang|time: pukul sembilan pagi|relation: sesuai dengan|action: janji."
  },
  "34:0:6": {
    "jp": "subject:先生が|location:黒板に|action:書いた|relation:とおりに、|location:ノートに|action:書いてください。",
    "id": "action:Tolong tulis|location: di buku catatan|relation: sesuai dengan|action: yang ditulis|subject: guru|location: di papan tulis."
  },
  "34:1:0": {
    "jp": "subject:仕事が|action:終わった|time:あとで、|object:友達に|action:会います。",
    "id": "time:Setelah|subject: pekerjaan|action: selesai,|complement: saya|action: bertemu|object: teman."
  },
  "34:1:1": {
    "jp": "object:晩ご飯を|action:食べた|time:あとで、|object:宿題を|action:します。",
    "id": "time:Setelah|action: makan|object: malam,|complement: saya|action: mengerjakan|object: PR."
  },
  "34:1:2": {
    "jp": "subject:授業の|time:あとで、|destination:図書館へ|action:行きます。",
    "id": "time:Setelah|subject: kelas,|complement: saya|action: pergi|destination: ke perpustakaan."
  },
  "34:1:3": {
    "jp": "destination:日本へ|action:来た|time:あとで、|object:日本語を|action:勉強し始めました。",
    "id": "time:Setelah|action: datang|destination: ke Jepang,|complement: saya|action: mulai belajar|object: bahasa Jepang."
  },
  "34:1:4": {
    "jp": "subject:会議の|time:あとで、|object:報告書を|action:作ります。",
    "id": "time:Setelah|subject: rapat,|complement: saya|action: membuat|object: laporan."
  },
  "34:1:5": {
    "jp": "action:シャワーを浴びた|time:あとで、|action:寝ます。",
    "id": "time:Setelah|action: mandi,|complement: saya|action: tidur."
  },
  "34:1:6": {
    "jp": "object:手を|action:洗った|time:あとで、|object:料理を|action:始めます。",
    "id": "time:Setelah|action: mencuci|object: tangan,|complement: saya|action: mulai|object: memasak."
  },
  "34:2:0": {
    "jp": "method:はしを使って、|object:ご飯を|action:食べます。",
    "id": "complement:Saya|action: makan|object: nasi|method: dengan menggunakan sumpit."
  },
  "34:2:1": {
    "jp": "method:めがねをかけて、|object:本を|action:読みます。",
    "id": "complement:Saya|action: membaca|object: buku|method: dengan memakai kacamata."
  },
  "34:2:2": {
    "jp": "method:砂糖を入れて、|object:コーヒーを|action:飲みます。",
    "id": "complement:Saya|action: minum|object: kopi|method: dengan menambahkan gula."
  },
  "34:2:3": {
    "jp": "method:音楽を聞いて、|action:勉強します。",
    "id": "complement:Saya|action: belajar|method: sambil mendengarkan musik."
  },
  "34:2:4": {
    "jp": "method:傘をさして、|action:歩きます。",
    "id": "complement:Saya|action: berjalan|method: sambil menggunakan payung."
  },
  "34:2:5": {
    "jp": "method:電気をつけて、|object:本を|action:読みました。",
    "id": "complement:Saya|action: membaca|object: buku|method: dengan menyalakan lampu."
  },
  "34:2:6": {
    "jp": "method:辞書を|method:使って、|object:新しい言葉を|action:調べます。",
    "id": "complement:Saya|action: mencari|object: kata baru|method: dengan|method: menggunakan kamus."
  },
  "34:3:0": {
    "jp": "action:朝ご飯を食べないで、|destination:学校へ|action:行きました。",
    "id": "complement:Saya|action: pergi|destination: ke sekolah|action: tanpa sarapan."
  },
  "34:3:1": {
    "jp": "object:辞書を|action:使わないで、|action:漢字を読みました。",
    "id": "complement:Saya|action: membaca|object: kanji|action: tanpa menggunakan kamus."
  },
  "34:3:2": {
    "jp": "action:電気を消さないで、|action:寝てしまいました。",
    "id": "complement:Saya|action: tertidur|action: tanpa mematikan lampu."
  },
  "34:3:3": {
    "jp": "action:傘を持たないで、|action:出かけました。",
    "id": "complement:Saya|action: pergi keluar|action: tanpa membawa payung."
  },
  "34:3:4": {
    "jp": "object:何も|action:言わないで、|action:部屋を出ました。",
    "id": "complement:Saya|action: keluar|object: dari kamar|action: tanpa mengatakan apa pun."
  },
  "34:3:5": {
    "jp": "action:休まないで|action:働くと、|destination:体に|predicate:よくないです。",
    "id": "action:Kalau bekerja|action: tanpa beristirahat,|predicate: itu tidak baik|destination: bagi tubuh."
  },
  "34:3:6": {
    "jp": "object:辞書を|action:使わないで、|object:この文章を|action:読んでみました。",
    "id": "complement:Saya|action: mencoba membaca|object: kalimat|object: ini|action: tanpa menggunakan kamus."
  },
  "34:4:0": {
    "jp": "subject:先生が|action:言う|relation:とおりに、|action:答えてください。",
    "id": "action:Tolong jawab|relation: sesuai dengan|action: yang dikatakan|subject: guru."
  },
  "34:4:1": {
    "jp": "location:説明書に|action:書いてある|relation:とおりに、|object:ボタンを|action:押してください。",
    "id": "action:Tolong tekan|object: tombol|relation: sesuai dengan|action: yang tertulis|location: di buku petunjuk."
  },
  "34:4:2": {
    "jp": "subject:母が|time:いつも|action:言う|relation:とおりに、|object:野菜を|quantity:たくさん|action:食べます。",
    "id": "complement:Saya|action: makan|quantity: banyak|object: sayur|relation: sesuai dengan|complement: yang|time: selalu|action: dikatakan|subject: ibu."
  },
  "34:4:3": {
    "jp": "location:壁に|action:書いてある|relation:とおりに、|location:ここに|object:名前を|action:書いてください。",
    "id": "action:Tolong tulis|object: nama|location: di sini|relation: sesuai dengan|action: yang tertulis|location: di dinding."
  },
  "34:4:4": {
    "jp": "location:説明書に|action:書いてある|relation:とおりに、|action:組み立ててください。",
    "id": "action:Tolong rakit|relation: sesuai dengan|location: petunjuk|action: yang tertulis|complement: di buku panduan."
  },
  "34:4:5": {
    "jp": "subject:先生が|action:言う|relation:とおりに、|action:発音してみてください。",
    "id": "action:Cobalah melafalkannya|relation: sesuai dengan|action: yang dikatakan|subject: guru."
  },
  "34:4:6": {
    "jp": "location:地図に|action:書いてある|relation:とおりに、|action:歩きました。",
    "id": "complement:Saya|action: berjalan|relation: sesuai dengan|action: yang tertulis|location: di peta."
  },
  "35:0:0": {
    "jp": "subject:時間が|reason:あれば、|object:映画を|predicate:見ます。",
    "id": "reason:Jika ada|subject:waktu,|complement:saya|predicate:akan menonton|object:film."
  },
  "35:0:1": {
    "jp": "time:春に|reason:なれば、|subject:桜が|predicate:咲きます。",
    "id": "reason:Jika|time:musim semi|complement:tiba,|subject:bunga sakura|predicate:akan mekar."
  },
  "35:0:2": {
    "jp": "modifier:この|object:ボタンを|reason:押せば、|subject:ドアが|predicate:開きます。",
    "id": "reason:Jika|object:tombol|modifier:ini|complement:ditekan,|subject:pintunya|predicate:akan terbuka."
  },
  "35:0:3": {
    "jp": "time:毎日|reason:練習すれば、|modifier:上手に|predicate:なります。",
    "id": "reason:Jika berlatih|time:setiap hari,|modifier:kemampuan|predicate:akan meningkat."
  },
  "35:0:4": {
    "jp": "destination:駅まで|reason:歩けば、|quantity:十分ぐらい|predicate:です。",
    "id": "reason:Kalau berjalan|destination:ke stasiun,|predicate:waktunya|quantity:sekitar sepuluh menit."
  },
  "35:0:5": {
    "jp": "object:説明を|reason:読めば、|subject:使い方が|predicate:わかります。",
    "id": "reason:Jika membaca|object:penjelasannya,|subject:cara penggunaan|predicate:akan dimengerti."
  },
  "35:0:6": {
    "jp": "object:薬を|reason:飲めば、|subject:熱が|predicate:下がる|relation:かもしれません。",
    "id": "reason:Jika minum|object:obat,|subject:demam|relation:mungkin|predicate:akan turun."
  },
  "35:1:0": {
    "jp": "time:六時に|reason:起きなければ、|destination:会社に|predicate:遅れます。",
    "id": "reason:Jika tidak bangun|time:pukul enam,|complement:saya|predicate:akan terlambat|destination:ke kantor."
  },
  "35:1:1": {
    "jp": "reason:急がなければ、|object:電車に|predicate:間に合いません。",
    "id": "reason:Jika tidak bergegas,|complement: saya|predicate: tidak akan sempat|object: naik kereta."
  },
  "35:1:2": {
    "jp": "reason:勉強しなければ、|object:試験に|predicate:合格できません。",
    "id": "reason:Jika tidak belajar,|complement: saya|predicate: tidak bisa lulus|object: ujian."
  },
  "35:1:3": {
    "jp": "object:薬を|reason:飲まなければ、|modifier:よく|predicate:なりません。",
    "id": "reason:Jika tidak minum|object:obat,|modifier:kondisi|predicate:tidak akan membaik."
  },
  "35:1:4": {
    "jp": "reason:予約しなければ、|predicate:入れない|relation:かもしれません。",
    "id": "reason:Jika tidak memesan terlebih dahulu,|relation: mungkin|predicate: tidak bisa masuk."
  },
  "35:1:5": {
    "jp": "modifier:早く|reason:出なければ、|object:バスに|predicate:乗れません。",
    "id": "reason:Jika tidak berangkat|modifier:lebih awal,|complement:saya|predicate:tidak bisa naik|object:bus."
  },
  "35:1:6": {
    "jp": "subject:時間が|reason:なければ、|time:明日|predicate:続きをします。",
    "id": "reason:Kalau tidak ada|subject:waktu,|complement:saya|predicate:akan melanjutkannya|time:besok."
  },
  "35:2:0": {
    "jp": "reason:天気がよければ、|destination:散歩に|predicate:行きます。",
    "id": "reason:Jika cuacanya bagus,|-: saya|predicate: akan|destination: berjalan-jalan."
  },
  "35:2:1": {
    "jp": "modifier:安ければ、|modifier:この|object:靴を|action:買います。",
    "id": "modifier:Jika murah,|-: saya|action: akan membeli|object: sepatu|modifier: ini."
  },
  "35:2:2": {
    "jp": "reason:都合がよければ、|time:明日|action:会いましょう。",
    "id": "reason:Jika waktunya cocok,|action: mari bertemu|time: besok."
  },
  "35:2:3": {
    "jp": "modifier:静か|reason:なら、|modifier:この|object:部屋を|predicate:借りたいです。",
    "id": "reason:Jika|modifier:tenang,|complement:saya|predicate:ingin menyewa|object:kamar|modifier:ini."
  },
  "35:2:4": {
    "jp": "modifier:便利|reason:なら、|method:電車で|predicate:行きましょう。",
    "id": "reason:Kalau|modifier: praktis,|predicate: mari pergi|method: naik kereta."
  },
  "35:2:5": {
    "jp": "subject:日曜日|reason:なら、|object:時間が|predicate:あります。",
    "id": "reason:Kalau|subject: hari Minggu,|complement: saya|predicate: punya|object: waktu."
  },
  "35:2:6": {
    "jp": "-:A: |destination:北海道へ|predicate:行きたいです。|-:B: |subject:北海道|reason:なら、|time:冬が|predicate:いいですよ。",
    "id": "-:A: |complement:Saya|predicate: ingin pergi|destination: ke Hokkaido.|-: B: |reason:Kalau|subject: Hokkaido,|time: musim dingin|predicate: bagus, lho."
  },
  "35:3:0": {
    "jp": "destination:東京スカイツリーに|reason:上りたいんですが、|question:どう|-:すれば|-:いいですか。",
    "id": "complement:Saya|reason: ingin naik|destination: ke Tokyo Skytree.|question: Sebaiknya bagaimana?"
  },
  "35:3:1": {
    "jp": "modifier:この|topic:漢字は|question:どう|action:読めば|-:いいですか。",
    "id": "question:Bagaimana sebaiknya|action:cara membaca|topic:kanji|modifier:ini?"
  },
  "35:3:2": {
    "jp": "destination:駅へは|question:どこで|action:降りれば|-:いいですか。",
    "id": "question:Di mana|action: sebaiknya saya turun|destination: untuk ke stasiun?"
  },
  "35:3:3": {
    "jp": "object:申込書は|question:いつ|action:出せば|-:いいですか。",
    "id": "question:Kapan|action: sebaiknya saya menyerahkan|object: formulir pendaftaran?"
  },
  "35:3:4": {
    "jp": "subject:パソコンが|reason:動かないんですが、|question:どう|action:すれば|-:いいですか。",
    "id": "subject:Komputer saya|reason: tidak berfungsi.|question: Apa yang sebaiknya|complement: saya|action: lakukan?"
  },
  "35:3:5": {
    "jp": "destination:駅へ|reason:行くには、|question:どのバスに|action:乗れば|-:いいですか。",
    "id": "reason:Untuk pergi|destination:ke stasiun,|action:sebaiknya saya naik|question:bus yang mana?"
  },
  "35:3:6": {
    "jp": "subject:日本語が|modifier:上手に|reason:なりたければ、|time:毎日|action:練習すれば|predicate:いいです。",
    "id": "reason:Kalau ingin menjadi|modifier:mahir|subject:berbahasa Jepang,|predicate:sebaiknya|action:berlatih|time:setiap hari."
  },
  "35:4:0": {
    "jp": "reason:練習すれば|relation:するほど、|modifier:上手に|polite:なります。",
    "id": "relation:Semakin|reason:banyak berlatih,|complement:semakin|modifier:mahir."
  },
  "35:4:1": {
    "jp": "modifier:この|topic:本は|reason:読めば|relation:読むほど、|predicate:面白いです。",
    "id": "topic:Buku|modifier:ini|relation:semakin|reason:dibaca,|complement:semakin|predicate:menarik."
  },
  "35:4:2": {
    "jp": "reason:考えれば|relation:考えるほど、|predicate:わからなくなります。",
    "id": "relation:Semakin|reason: dipikirkan,|complement: semakin|predicate: tidak mengerti."
  },
  "35:4:3": {
    "jp": "reason:安ければ|relation:安いほど、|modifier:よく|predicate:売れます。",
    "id": "relation:Semakin|reason: murah,|complement: semakin|modifier: laris|predicate: terjual."
  },
  "35:4:4": {
    "jp": "reason:考えれば|relation:考えるほど、|predicate:分からなくなります。",
    "id": "relation:Semakin|reason: dipikirkan,|complement: semakin|predicate: tidak mengerti."
  },
  "35:4:5": {
    "jp": "reason:練習すれば|relation:するほど、|modifier:速く|predicate:読めるようになります。",
    "id": "relation:Semakin|reason: sering berlatih,|complement: semakin|modifier: cepat|predicate: bisa membaca."
  },
  "35:4:6": {
    "jp": "modifier:この|topic:町は|reason:便利であれば|relation:あるほど、|subject:人気が|predicate:高くなります。",
    "id": "relation:Semakin|reason:praktis|topic:kota|modifier:ini,|complement:semakin|predicate:tinggi|subject:popularitasnya."
  },
  "36:0:0": {
    "jp": "subject:日本語が|action:話せる|reason:ように、|time:毎日|action:練習します。",
    "id": "complement:Saya|action: berlatih|time:setiap hari|reason:agar|action:bisa berbicara|subject:bahasa Jepang."
  },
  "36:0:1": {
    "jp": "action:忘れない|reason:ように、|destination:手帳に|action:書いて|polite:おきます。",
    "id": "complement:Saya|action: menulisnya|destination:di agenda|reason:agar|action:tidak lupa."
  },
  "36:0:2": {
    "jp": "-:後ろの|subject:人にも|action:聞こえる|reason:ように、|-:大きい|method:声で|action:話してください。",
    "id": "action:Tolong berbicara|method:dengan suara keras|reason:agar|subject:orang di belakang juga|action:bisa mendengar."
  },
  "36:0:3": {
    "jp": "object:試験に|action:合格できる|reason:ように、|time:毎晩|action:勉強しています。",
    "id": "complement:Saya|action: belajar|time:setiap malam|reason:agar|action:bisa lulus|object:ujian."
  },
  "36:0:4": {
    "jp": "-:道に|action:迷わない|reason:ように、|object:地図を|-:持って|action:行きます。",
    "id": "complement:Saya|action: membawa|object:peta|reason:agar|action:tidak tersesat."
  },
  "36:0:5": {
    "jp": "subject:誰でも|action:読める|reason:ように、|method:ひらがなで|action:書きます。",
    "id": "complement:Saya|action: menulis|method:dengan hiragana|reason:agar|subject:siapa pun|action:dapat membacanya."
  },
  "36:0:6": {
    "jp": "action:忘れない|reason:ように、|object:予定を|destination:ノートに|action:書きます。",
    "id": "reason:Agar|action:tidak lupa,|complement:saya|action: menulis|object:jadwal|destination:di buku catatan."
  },
  "36:1:0": {
    "jp": "subject:ひらがなが|action:読める|predicate:ようになりました。",
    "id": "predicate:Sekarang saya sudah|action:bisa membaca|subject:hiragana."
  },
  "36:1:1": {
    "jp": "method:日本語で|modifier:簡単な|subject:会話が|action:できる|predicate:ようになりました。",
    "id": "predicate:Sekarang saya sudah|action:bisa melakukan|subject:percakapan|modifier:sederhana|method:dalam bahasa Jepang."
  },
  "36:1:2": {
    "jp": "modifier:最近、|modifier:早く|action:起きる|predicate:ようになりました。",
    "id": "modifier:Akhir-akhir ini|complement:saya|predicate: mulai|action:bangun|modifier:lebih pagi."
  },
  "36:1:3": {
    "jp": "modifier:甘い|object:物を|modifier:あまり|action:食べない|predicate:ようになりました。",
    "id": "predicate:Sekarang saya jadi|modifier:tidak terlalu sering|action:makan|object:makanan|modifier:manis."
  },
  "36:1:4": {
    "jp": "quantity:一人で|destination:買い物に|action:行ける|predicate:ようになりました。",
    "id": "predicate:Sekarang saya sudah|action:bisa pergi|destination:berbelanja|quantity:sendiri."
  },
  "36:1:5": {
    "jp": "time:毎日|object:新聞を|action:読む|predicate:ようになりました。",
    "id": "predicate:Sekarang saya menjadi terbiasa|action:membaca|object:koran|time:setiap hari."
  },
  "36:1:6": {
    "jp": "time:毎日|-:練習して、|subject:日本語が|action:話せる|predicate:ようになりました。",
    "id": "complement:Setelah berlatih|time:setiap hari,|complement:saya|predicate: menjadi|action:bisa berbicara|subject:bahasa Jepang."
  },
  "36:2:0": {
    "jp": "time:毎日|method:歩いて、|object:健康を|action:保つ|predicate:ようにしています。",
    "id": "complement:Saya|predicate: berusaha|action:menjaga|object:kesehatan|method:dengan berjalan kaki|time:setiap hari."
  },
  "36:2:1": {
    "jp": "action:寝る|relation:前に、|object:スマートフォンを|action:見ない|predicate:ようにしています。",
    "id": "relation:Sebelum|action:tidur,|complement:saya|predicate: berusaha|action:tidak melihat|object:ponsel."
  },
  "36:2:2": {
    "jp": "modifier:できるだけ|object:野菜を|action:食べる|predicate:ようにしています。",
    "id": "complement:Saya|predicate: berusaha|action:makan|object:sayuran|modifier:sebisa mungkin."
  },
  "36:2:3": {
    "jp": "time:毎朝、|object:水を|modifier:一杯|action:飲む|predicate:ようにしています。",
    "id": "complement:Saya|predicate: berusaha|action:minum|modifier:segelas|object:air|time:setiap pagi."
  },
  "36:2:4": {
    "jp": "action:遅刻しない|reason:ように、|modifier:早く|object:家を|action:出る|predicate:ようにしています。",
    "id": "reason:Agar|action:tidak terlambat,|complement:saya|predicate: berusaha|action:berangkat|object:dari rumah|modifier:lebih awal."
  },
  "36:2:5": {
    "jp": "modifier:仕事の|time:後は、|modifier:甘い|object:物を|action:食べすぎない|predicate:ようにしています。",
    "id": "time:Setelah|modifier:bekerja,|complement:saya|predicate: berusaha|action:tidak makan|object:makanan|modifier:manis|complement:berlebihan."
  },
  "36:2:6": {
    "jp": "modifier:健康の|reason:ために、|time:毎朝|action:歩く|predicate:ようにしています。",
    "id": "reason:Demi|modifier:kesehatan,|complement:saya|predicate: berusaha membiasakan diri|action:berjalan|time:setiap pagi."
  },
  "36:3:0": {
    "jp": "time:毎日、|object:漢字を|action:復習する|predicate:ようにしてください。",
    "id": "predicate:Tolong usahakan untuk|action:mengulang|object:kanji|time:setiap hari."
  },
  "36:3:1": {
    "jp": "topic:薬は|action:忘れない|predicate:ようにしてください。",
    "id": "predicate:Tolong jangan sampai|action:lupa minum|topic:obat."
  },
  "36:3:2": {
    "jp": "topic:授業には|action:遅れない|predicate:ようにしてください。",
    "id": "predicate:Tolong usahakan agar|action:tidak terlambat|topic:mengikuti kelas."
  },
  "36:3:3": {
    "jp": "subject:分からないことが|reason:あったら、|destination:先生に|action:聞く|predicate:ようにしてください。",
    "id": "reason:Kalau ada|subject:hal yang tidak dimengerti,|predicate:tolong biasakan|action:bertanya|destination:kepada guru."
  },
  "36:3:4": {
    "jp": "-:夜は|-:遅くまで|action:起きていない|predicate:ようにしてください。",
    "id": "predicate:Tolong usahakan untuk|action:tidak begadang."
  },
  "36:3:5": {
    "jp": "topic:書類は|time:金曜日までに|action:出す|predicate:ようにしてください。",
    "id": "predicate:Tolong pastikan|topic:dokumennya|action:diserahkan|time:paling lambat hari Jumat."
  },
  "36:3:6": {
    "jp": "action:出かける|relation:前に、|object:電気を|action:消す|predicate:ようにしてください。",
    "id": "relation:Sebelum|action:keluar,|predicate:tolong usahakan untuk|action:mematikan|object:lampu."
  },
  "37:0:0": {
    "jp": "topic:私は|subject:先生に|action:褒められました。",
    "id": "topic:Saya|action: dipuji|subject: oleh guru."
  },
  "37:0:1": {
    "jp": "topic:弟は|subject:母に|action:叱られました。",
    "id": "topic:Adik laki-laki|action: dimarahi|subject: oleh ibu."
  },
  "37:0:2": {
    "jp": "topic:私は|subject:友達に|action:招待されました。",
    "id": "topic:Saya|action: diundang|subject: oleh teman."
  },
  "37:0:3": {
    "jp": "modifier:この|topic:歌は|subject:多くの|subject:人に|action:愛されています。",
    "id": "topic:Lagu|modifier: ini|action: dicintai|subject: oleh banyak|subject: orang."
  },
  "37:0:4": {
    "jp": "topic:私は|subject:社長に|action:呼ばれました。",
    "id": "topic:Saya|action: dipanggil|subject: oleh direktur."
  },
  "37:0:5": {
    "jp": "topic:彼は|subject:医者に|action:診られました。",
    "id": "topic:Dia|action: diperiksa|subject: oleh dokter."
  },
  "37:0:6": {
    "jp": "modifier:この|topic:手紙は|subject:母に|action:書かれました。",
    "id": "topic:Surat|modifier:ini|action:ditulis|subject:oleh ibu."
  },
  "37:1:0": {
    "jp": "-:私は|subject:弟に|object:ケーキを|action:食べられました。",
    "id": "object:Kue saya|action: dimakan|subject: adik laki-laki."
  },
  "37:1:1": {
    "jp": "-:私は|subject:だれかに|object:財布を|action:盗まれました。",
    "id": "object:Dompet saya|action: dicuri|subject: seseorang."
  },
  "37:1:2": {
    "jp": "-:田中さんは|subject:子どもに|object:眼鏡を|action:壊されました。",
    "id": "object:Kacamata Tanaka|action: dirusak|subject: oleh anaknya."
  },
  "37:1:3": {
    "jp": "-:私は|subject:友達に|object:秘密を|action:話されました。",
    "id": "object:Rahasia saya|action: dibocorkan|subject: oleh teman."
  },
  "37:1:4": {
    "jp": "topic:母は|subject:犬に|object:手を|action:噛まれました。",
    "id": "topic:Ibu|action: digigit|object: tangannya|subject: oleh anjing."
  },
  "37:1:5": {
    "jp": "-:私は|subject:隣の|subject:人に|object:車を|action:傷つけられました。",
    "id": "object:Mobil saya|action: dirusak|subject: oleh|subject: tetangga."
  },
  "37:1:6": {
    "jp": "-:私は|subject:犬に|object:手を|action:かまれました。",
    "id": "object:Tangan saya|action: digigit|subject: anjing."
  },
  "37:2:0": {
    "jp": "topic:私は|-:雨に|action:降られました。",
    "id": "topic:Saya|action: kehujanan"
  },
  "37:2:1": {
    "jp": "subject:赤ちゃんに|action:泣かれて、|modifier:よく|action:眠れませんでした。",
    "id": "complement:Saya|complement: terganggu karena|subject: bayi|action: menangis,|complement: sehingga|action: tidak bisa tidur|modifier: nyenyak."
  },
  "37:2:2": {
    "jp": "relation:友達に|action:帰られて、|-:ひとりになりました。",
    "id": "relation:Teman saya|action: pulang,|complement: sehingga saya ditinggal sendirian."
  },
  "37:2:3": {
    "jp": "-:隣の人に|time:夜遅くまで|action:騒がれて、|-:眠れませんでした。",
    "id": "complement:Saya|action: tidak bisa tidur|complement: karena tetangga berisik|time: sampai larut malam."
  },
  "37:2:4": {
    "jp": "topic:私は|-:隣の人に|time:夜遅くまで|action:騒がれて、|-:眠れませんでした。",
    "id": "topic:Saya|action: tidak bisa tidur|complement: karena tetangga membuat gaduh|time: sampai larut malam."
  },
  "37:2:5": {
    "jp": "topic:私は|-:子供に|-:泣かれて、|predicate:困りました。",
    "id": "topic:Saya|predicate: kerepotan|complement: karena anak itu menangis."
  },
  "37:2:6": {
    "jp": "topic:私は|-:雨に|action:降られて、|subject:服が|predicate:ぬれました。",
    "id": "topic:Saya|action: kehujanan|complement: sehingga|subject: pakaian saya|predicate: basah."
  },
  "37:3:0": {
    "jp": "topic:金閣寺は|time:十四世紀に|action:建てられました。",
    "id": "topic:Kinkakuji|action: dibangun|time: pada abad ke-14."
  },
  "37:3:1": {
    "jp": "modifier:この|topic:美術館は|time:来月|action:改装されます。",
    "id": "topic:Museum|modifier:ini|action:akan direnovasi|time:bulan depan."
  },
  "37:3:2": {
    "jp": "-:新しい|subject:駅が|action:建てられました。",
    "id": "subject:Stasiun baru|action: telah dibangun."
  },
  "37:3:3": {
    "jp": "modifier:この|topic:絵は|subject:ピカソに|action:描かれました。",
    "id": "topic:Lukisan|modifier:ini|action:dilukis|subject:oleh Picasso."
  },
  "37:3:4": {
    "jp": "modifier:この|topic:機械は|location:日本で|action:作られました。",
    "id": "topic:Mesin|modifier:ini|action:dibuat|location:di Jepang."
  },
  "37:3:5": {
    "jp": "topic:会議は|time:来週|action:行われます。",
    "id": "topic:Rapat|action: akan dilaksanakan|time: minggu depan."
  },
  "37:3:6": {
    "jp": "modifier:この|topic:発明は|location:世界中で|action:知られています。",
    "id": "topic:Penemuan|modifier:ini|action:dikenal|location:di seluruh dunia."
  },
  "37:4:0": {
    "jp": "modifier:日本の|topic:車は|location:世界中へ|action:輸出されています。",
    "id": "topic:Mobil|modifier:Jepang|action:diekspor|location:ke seluruh dunia."
  },
  "37:4:1": {
    "jp": "modifier:この|topic:建物は|subject:多くの|subject:人に|action:利用されています。",
    "id": "topic:Gedung|modifier: ini|action: digunakan|subject: oleh banyak|subject: orang."
  },
  "37:4:2": {
    "jp": "modifier:この|topic:歌は|location:世界中で|action:歌われています。",
    "id": "topic:Lagu|modifier:ini|action:dinyanyikan|location:di seluruh dunia."
  },
  "37:4:3": {
    "jp": "modifier:この|topic:祭りは|time:毎年|subject:多くの|subject:人に|action:楽しまれています。",
    "id": "topic:Festival|modifier: ini|action: dinikmati|subject: banyak|subject: orang|time: setiap tahun."
  },
  "37:4:4": {
    "jp": "modifier:この|topic:言葉は|location:日本で|modifier:よく|action:使われています。",
    "id": "topic:Kata|modifier:ini|modifier:sering|action:digunakan|location:di Jepang."
  },
  "37:4:5": {
    "jp": "modifier:この|topic:小説は|-:多くの|-:国で|action:読まれています。",
    "id": "topic:Novel|modifier:ini|action:dibaca|complement:di banyak negara."
  },
  "37:4:6": {
    "jp": "modifier:この|topic:建物は|time:去年|action:建てられました。",
    "id": "topic:Gedung|modifier:ini|action:dibangun|time:tahun lalu."
  },
  "38:0:0": {
    "jp": "quantity:一人で|action:料理するのは|predicate:楽しいです。",
    "id": "action:Memasak|quantity:sendirianitu|predicate:menyenangkan."
  },
  "38:0:1": {
    "jp": "object:日本語を|action:話すのは|modifier:まだ|predicate:難しいです。",
    "id": "action:Berbicara|object:bahasa Jepang|modifier:masih|predicate:sulit."
  },
  "38:0:2": {
    "jp": "-:朝早く|action:起きるのは|predicate:大変です。",
    "id": "action:Bangun|complement:pagi-pagiitu|predicate:berat."
  },
  "38:0:3": {
    "jp": "method:自転車で|destination:学校へ|action:行くのは|predicate:簡単です。",
    "id": "action:Pergi|destination:ke sekolah|method:dengan sepedaitu|predicate:mudah."
  },
  "38:0:4": {
    "jp": "time:夜|quantity:一人で|action:歩くのは|predicate:危険です。",
    "id": "action:Berjalan|quantity: sendirian|time: pada malam hari|predicate: itu berbahaya."
  },
  "38:0:5": {
    "jp": "object:外国語を|action:勉強するのは|predicate:面白いです。",
    "id": "action:Belajar|object:bahasa asingitu|predicate:menarik."
  },
  "38:0:6": {
    "jp": "modifier:新しい|object:言葉を|action:覚えるのは|predicate:楽しいです。",
    "id": "action:Mempelajari|object:kata|modifier:baruitu|predicate:menyenangkan."
  },
  "38:1:0": {
    "jp": "topic:私は|object:本を|action:読むのが|predicate:好きです。",
    "id": "topic:Saya|predicate:suka|action:membaca|object:buku."
  },
  "38:1:1": {
    "jp": "method:カラオケで|action:歌うのが|predicate:嫌いです。",
    "id": "complement:Saya|predicate: tidak suka|action:bernyanyi|method:di karaoke."
  },
  "38:1:2": {
    "jp": "topic:妹は|action:絵を|action:描くのが|predicate:上手です。",
    "id": "topic:Adik perempuan saya|predicate: pandai|action: meng|action:gambar."
  },
  "38:1:3": {
    "jp": "topic:私は|action:料理を|action:作るのが|predicate:下手です。",
    "id": "topic:Saya|predicate: kurang pandai|action: mema|action:sak."
  },
  "38:1:4": {
    "jp": "topic:子供は|method:外で|action:遊ぶのが|predicate:好きです。",
    "id": "topic:Anak-anak|predicate:suka|action:bermain|method:di luar."
  },
  "38:1:5": {
    "jp": "topic:母は|destination:人に|action:教えるのが|predicate:上手です。",
    "id": "topic:Ibu|predicate:pandai|action:mengajar|destination:orang."
  },
  "38:1:6": {
    "jp": "topic:私は|object:音楽を|action:聞くのが|predicate:好きです。",
    "id": "topic:Saya|predicate:suka|action:mendengarkan|object:musik."
  },
  "38:2:0": {
    "jp": "object:電気を|action:消すのを|-:忘れました。",
    "id": "complement:Saya|action: lupa mematikan|object:lampu."
  },
  "38:2:1": {
    "jp": "object:財布を|-:持って|action:来るのを|-:忘れました。",
    "id": "complement:Saya|action: lupa membawa|object:dompet."
  },
  "38:2:2": {
    "jp": "destination:先生に|action:電話するのを|-:忘れました。",
    "id": "complement:Saya|action: lupa menelepon|destination:guru."
  },
  "38:2:3": {
    "jp": "object:宿題を|action:出すのを|-:忘れました。",
    "id": "complement:Saya|action: lupa mengumpulkan|object:PR."
  },
  "38:2:4": {
    "jp": "object:鍵を|action:閉めるのを|action:忘れないで|polite:ください。",
    "id": "polite:Tolong|action: jangan lupa|action: mengunci|object: pintunya."
  },
  "38:2:5": {
    "jp": "object:薬を|action:飲むのを|action:忘れて、|destination:学校へ|-:行きました。",
    "id": "complement:Saya|action: lupa minum|object:obat|action:lalu pergi|destination:ke sekolah."
  },
  "38:2:6": {
    "jp": "object:窓を|action:閉めるのを|-:忘れました。",
    "id": "complement:Saya|action: lupa menutup|object:jendela."
  },
  "38:3:0": {
    "jp": "time:明日|subject:田中さんが|action:来るのを|action:知っていますか。",
    "id": "action:Apakah kamu tahu bahwa|subject:Tanaka|action:akan datang|time:besok?"
  },
  "38:3:1": {
    "jp": "subject:彼が|action:結婚したのを|action:知っていますか。",
    "id": "action:Apakah kamu tahu bahwa|subject:dia|action:sudah menikah?"
  },
  "38:3:2": {
    "jp": "subject:田中さんが|object:会社を|action:辞めたのを|action:知りませんでした。",
    "id": "complement:Saya|action: tidak tahu bahwa|subject:Tanaka|action:sudah berhenti|object:dari perusahaan."
  },
  "38:3:3": {
    "jp": "time:来週|subject:試験が|action:あるのを|action:知っています。",
    "id": "complement:Saya|action: tahu bahwa|time:minggu depan|action:ada|subject:ujian."
  },
  "38:3:4": {
    "jp": "subject:部長が|time:今日|predicate:休み|action:なのを知っていますか。",
    "id": "action:Apakah kamu tahu bahwa|subject:kepala bagian|predicate:libur|time:hari ini?"
  },
  "38:3:5": {
    "jp": "modifier:あの|subject:店が|predicate:有名|action:なのを知っています。",
    "id": "complement:Saya|action: tahu bahwa|subject:toko|modifier:itu|predicate:terkenal."
  },
  "38:3:6": {
    "jp": "subject:田中さんが|action:結婚したのを|action:知っていますか。",
    "id": "action:Apakah kamu tahu bahwa|subject:Tanaka|action:sudah menikah?"
  },
  "38:4:0": {
    "jp": "subject:私が|destination:日本へ|action:来たのは|time:去年の|predicate:三月です。",
    "id": "subject:Saya|action:datang|destination:ke Jepang|predicate:pada bulan Maret|time:tahun lalu."
  },
  "38:4:1": {
    "jp": "subject:父が|action:生まれたのは|modifier:北海道の|-:小さな|predicate:村です。",
    "id": "subject:Tempatayah saya|action:lahir|predicate:adalah sebuah desa|modifier:kecil di Hokkaido."
  },
  "38:4:2": {
    "jp": "subject:わたしが|modifier:初めて|object:日本語を|action:勉強したのは|-:高校の|polite:ときです。",
    "id": "subject:Saya|modifier:pertama kali|action:belajar|object:bahasa Jepang|complement:ketika SMA."
  },
  "38:4:3": {
    "jp": "subject:会議が|action:始まるのは|predicate:午後二時です。",
    "id": "subject:Rapat|action:dimulai|predicate:pukul dua siang."
  },
  "38:4:4": {
    "jp": "subject:私が|action:買ったのは|modifier:この|modifier:赤い|predicate:鞄です。",
    "id": "subject:Yangsaya|action:beli|predicate:adalah tas|modifier:merah|modifier:ini."
  },
  "38:4:5": {
    "jp": "subject:彼が|action:働いているのは|modifier:東京の|predicate:病院です。",
    "id": "subject:Tempatdia|action:bekerja|predicate:adalah rumah sakit|modifier:di Tokyo."
  },
  "38:4:6": {
    "jp": "subject:私が|object:日本語を|action:勉強し始めたのは|predicate:去年です。",
    "id": "subject:Saya|action:mulai belajar|object:bahasa Jepang|predicate:tahun lalu."
  },
  "39:0:0": {
    "jp": "object:ニュースを|reason:聞いて、|action:安心しました。",
    "id": "reason:Karena mendengar|object:berita itu,|complement:saya|action: merasa lega."
  },
  "39:0:1": {
    "jp": "destination:友達に|reason:会って、|-:とても|predicate:嬉しかったです。",
    "id": "complement:Saya|predicate: sangat senang|reason:karena bertemu|destination:teman."
  },
  "39:0:2": {
    "jp": "subject:道が|reason:わからなくて、|action:困りました。",
    "id": "complement:Saya|action: kesulitan|reason:karena tidak tahu|subject:jalan."
  },
  "39:0:3": {
    "jp": "subject:お金が|reason:なくて、|destination:旅行に|action:行けません。",
    "id": "reason:Karena tidak punya|subject:uang,|complement:saya|action: tidak bisa pergi|destination:berwisata."
  },
  "39:0:4": {
    "jp": "subject:漢字が|reason:読めなくて、|subject:意味が|action:わかりませんでした。",
    "id": "reason:Karena tidak bisa membaca|subject:kanji,|complement:saya|action: tidak memahami|subject:artinya."
  },
  "39:0:5": {
    "jp": "subject:電車が|reason:来なくて、|action:遅刻しました。",
    "id": "reason:Karena|subject:kereta|complement:tidak datang,|complement:saya|action: terlambat."
  },
  "39:0:6": {
    "jp": "object:電話を|reason:忘れて、|destination:家に|action:戻りました。",
    "id": "reason:Karena lupa|object:telepon,|complement:saya|action: kembali|destination:ke rumah."
  },
  "39:1:0": {
    "jp": "subject:道が|reason:狭くて、|-:車が|action:通れません。",
    "id": "reason:Karena jalannya sempit,|subject: mobil|action: tidak bisa lewat."
  },
  "39:1:1": {
    "jp": "-:説明が|reason:難しくて、|modifier:よく|action:わかりませんでした。",
    "id": "reason:Karena penjelasannya sulit,|complement: saya|modifier: tidak begitu|action: mengerti."
  },
  "39:1:2": {
    "jp": "modifier:この|topic:町は|reason:静かで、|time:毎日|modifier:よく|action:眠れます。",
    "id": "reason:Karena|topic:kota|modifier:ini|complement:tenang,|complement:saya|action:bisa tidur|modifier:nyenyak|time:setiap hari."
  },
  "39:1:3": {
    "jp": "modifier:この|topic:部屋は|reason:不便で、|modifier:あまり|action:使っていません。",
    "id": "reason:Karena|topic:kamar|modifier:ini|complement:kurang praktis,|complement:saya|modifier:jarang|action:menggunakannya."
  },
  "39:1:4": {
    "jp": "reason:地震で|subject:ビルが|action:倒れました。",
    "id": "subject:Gedung|action: roboh|reason: akibat gempa."
  },
  "39:1:5": {
    "jp": "reason:病気で、|action:学校を休みました。",
    "id": "complement:Saya|action: tidak masuk sekolah|reason: karena sakit."
  },
  "39:1:6": {
    "jp": "reason:事故で|subject:電車が|predicate:遅れています。",
    "id": "subject:Kereta|predicate: mengalami keterlambatan|reason: akibat kecelakaan."
  },
  "39:2:0": {
    "jp": "modifier:体の|subject:調子が|reason:悪いので、|destination:病院へ|action:行きます。",
    "id": "reason:Karena|subject:kondisi|modifier:badan saya|complement:kurang baik,|complement:saya|action:pergi|destination:ke rumah sakit."
  },
  "39:2:1": {
    "jp": "subject:雨が|reason:降っているので、|method:タクシーで|action:帰ります。",
    "id": "reason:Karena sedang|subject:hujan,|complement:saya|action:pulang|method:naik taksi."
  },
  "39:2:2": {
    "jp": "reason:忙しいので、|time:あとで|action:電話します。",
    "id": "reason:Karena sedang sibuk,|complement: saya|action: akan menelepon|time: nanti."
  },
  "39:2:3": {
    "jp": "modifier:この|topic:店は|reason:静かなので、|modifier:よく|action:勉強できます。",
    "id": "reason:Karena|topic:toko/kafe|modifier:ini|complement:tenang,|complement:saya|action:bisa belajar|modifier:dengan baik."
  },
  "39:2:4": {
    "jp": "-:今日は|reason:日曜日なので、|topic:銀行は|predicate:休みです。",
    "id": "reason:Karena hari ini hari Minggu,|topic: bank|predicate: tutup."
  },
  "39:2:5": {
    "jp": "-:昨日は|reason:雨だったので、|action:出かけませんでした。",
    "id": "reason:Karena kemarin hujan,|complement: saya|action: tidak pergi keluar."
  },
  "39:2:6": {
    "jp": "subject:電車が|reason:来なかったので、|method:タクシーに|action:乗りました。",
    "id": "reason:Karena|subject:kereta|complement:tidak datang,|complement:saya|action:naik|method:taksi."
  },
  "39:2:7": {
    "jp": "-:部屋が|reason:便利ではないので、|action:引っ越したいです。",
    "id": "reason:Karena kamar ini tidak praktis,|complement: saya|action: ingin pindah."
  },
  "39:3:0": {
    "jp": "reason:約束したのに、|topic:彼は|action:来ませんでした。",
    "id": "reason:Padahal sudah berjanji,|topic: dia|action: tidak datang."
  },
  "39:3:1": {
    "jp": "modifier:たくさん|reason:勉強したのに、|subject:試験に|action:落ちました。",
    "id": "reason:Padahal sudah|modifier:banyak|complement:belajar,|complement:saya|action:gagal|subject:ujian."
  },
  "39:3:2": {
    "jp": "-:日曜日なのに、|action:仕事をしています。",
    "id": "complement:Padahal hari Minggu,|complement: saya|action: sedang bekerja."
  },
  "39:3:3": {
    "jp": "modifier:この|topic:部屋は|reason:便利なのに、|subject:だれも|action:使いません。",
    "id": "reason:Padahal|topic:kamar|modifier:ini|complement:praktis,|subject:tidak ada yang|action:menggunakannya."
  },
  "39:3:4": {
    "jp": "reason:急いでいるのに、|subject:バスが|-:なかなか|action:来ません。",
    "id": "reason:Padahal sedang terburu-buru,|subject: bus|action: tidak kunjung datang."
  },
  "39:3:5": {
    "jp": "modifier:この|topic:店は|reason:安いのに、|modifier:あまり|subject:人が|action:来ません。",
    "id": "reason:Padahal|topic:toko|modifier:ini|complement:murah,|modifier:tidak banyak|subject:orang|action:yang datang."
  },
  "39:3:6": {
    "jp": "-:日曜日なのに、|subject:銀行が|predicate:開いています。",
    "id": "complement:Padahal hari Minggu,|subject: bank|predicate: buka."
  },
  "39:4:0": {
    "jp": "modifier:家族の|reason:ために、|modifier:一生懸命|action:働きます。",
    "id": "complement:Saya|action: bekerja|modifier:keras|reason:demi|modifier:keluarga."
  },
  "39:4:1": {
    "jp": "destination:日本へ|action:留学する|reason:ために、|action:お金を貯めています。",
    "id": "complement:Saya|action: menabung|reason:untuk|action:belajar|destination:di Jepang."
  },
  "39:4:2": {
    "jp": "modifier:健康の|reason:ために、|time:毎日|action:運動します。",
    "id": "complement:Saya|action: berolahraga|time:setiap hari|reason:demi|modifier:kesehatan."
  },
  "39:4:3": {
    "jp": "object:家を|action:買う|reason:ために、|action:貯金しています。",
    "id": "complement:Saya|action: menabung|reason:untuk|action:membeli|object:rumah."
  },
  "39:4:4": {
    "jp": "modifier:家族の|reason:ために、|time:毎日|action:料理をします。",
    "id": "complement:Saya|action: memasak|time:setiap hari|reason:demi|modifier:keluarga."
  },
  "39:4:5": {
    "jp": "subject:日本語が|modifier:上手に|action:なる|reason:ために、|object:会話を|action:練習します。",
    "id": "complement:Saya|action: berlatih|object:percakapan|reason:agar|action:menjadi|modifier:mahir|subject:berbahasa Jepang."
  },
  "39:4:6": {
    "jp": "-:試験に|action:合格する|reason:ために、|time:毎晩|action:勉強しています。",
    "id": "complement:Saya|action: belajar|time:setiap malam|reason:untuk|action:lulus|complement:ujian."
  },
  "40:0:0": {
    "jp": "location:試験に|question:どんな|question:問題が出るか、|predicate:わかりません。",
    "id": "complement:Saya|predicate: tidak tahu|question: soal seperti apa|question: yang akan keluar|location: di ujian."
  },
  "40:0:1": {
    "jp": "-:駅が|question:どこにあるか、|action:教えてください。",
    "id": "action:Tolong beri tahu|question: di mana letak stasiun."
  },
  "40:0:2": {
    "jp": "-:会議が|question:何時に始まるか、|action:調べます。",
    "id": "complement:Saya|action: akan mencari tahu|question: rapat dimulai pukul berapa."
  },
  "40:0:3": {
    "jp": "question:だれが来るか、|time:まだ|predicate:知りません。",
    "id": "complement:Saya|time: belum|predicate: tahu|question: siapa yang akan datang."
  },
  "40:0:4": {
    "jp": "question:どちらの|question:店が|question:安いか、|action:比べてください。",
    "id": "action:Tolong bandingkan|question: toko mana|question: yang lebih|question: murah."
  },
  "40:0:5": {
    "jp": "question:どちらの|question:部屋が|question:便利か、|action:調べてみます。",
    "id": "complement:Saya|action: akan mencari tahu|question: kamar mana|question: yang lebih|question: praktis."
  },
  "40:0:6": {
    "jp": "-:会議が|question:何曜日か、|action:確認してください。",
    "id": "action:Tolong pastikan|question: rapatnya hari apa."
  },
  "40:0:7": {
    "jp": "question:どうして|subject:電車が|predicate:遅れているか、|-:駅員に|action:聞きました。",
    "id": "complement:Saya|action: bertanya kepada petugas stasiun|question: mengapa|subject: kereta|predicate: terlambat."
  },
  "40:1:0": {
    "jp": "subject:会議室が|question:使えるかどうか、|action:確認してください。",
    "id": "action:Tolong pastikan|question: apakah|subject: ruang rapat|complement: bisa digunakan atau tidak."
  },
  "40:1:1": {
    "jp": "subject:ミラーさんが|question:来るかどうか、|modifier:まだ|action:わかりません。",
    "id": "complement:Saya|modifier: belum|action: tahu|question: apakah|subject: Miller|complement: akan datang atau tidak."
  },
  "40:1:2": {
    "jp": "-:この|subject:料理が|question:辛いかどうか、|action:食べてみます。",
    "id": "complement:Saya|action: akan mencobanya|-: untuk mengetahui|question: apakah|subject: masakan ini|complement: pedas atau tidak."
  },
  "40:1:3": {
    "jp": "subject:田中さんが|question:学生かどうか、|action:知っていますか。",
    "id": "action:Apakah kamu tahu|question: apakah|subject: Tanaka|complement: seorang pelajar atau bukan?"
  },
  "40:1:4": {
    "jp": "-:この|subject:部屋が|question:静かかどうか、|action:見に行きます。",
    "id": "complement:Saya|action: akan pergi melihat|question: apakah|subject: kamar ini|complement: tenang atau tidak."
  },
  "40:1:5": {
    "jp": "time:明日|-:雨が|question:降るかどうか、|object:天気予報を|action:見ます。",
    "id": "complement:Saya|action: akan melihat|object: prakiraan cuaca|-: untuk mengetahui|question: apakah|time: besok|complement: akan hujan atau tidak."
  },
  "40:1:6": {
    "jp": "subject:予約が|question:必要かどうか、|method:電話で|action:聞きます。",
    "id": "complement:Saya|method: akan menelepon|-: untuk|action: bertanya|question: apakah|subject: reservasi|complement: diperlukan atau tidak."
  },
  "40:1:7": {
    "jp": "time:昨日|subject:店が|question:休みだったかどうか、|action:覚えていません。",
    "id": "complement:Saya|action: tidak ingat|question: apakah|subject: toko itu|complement: libur|time: kemarin|complement: atau tidak."
  },
  "40:2:0": {
    "jp": "-:この|object:靴を|action:履いて|predicate:みます。",
    "id": "complement:Saya|predicate: akan mencoba|action: memakai|object: sepatu ini."
  },
  "40:2:1": {
    "jp": "-:この|object:料理を|-:食べて|predicate:みたいです。",
    "id": "complement:Saya|predicate: ingin mencoba|object: makanan ini."
  },
  "40:2:2": {
    "jp": "reason:わからない言葉があったら、|method:辞書で|action:調べて|predicate:みてください。",
    "id": "reason:Kalau ada kata yang tidak dimengerti,|predicate: cobalah|action: mencarinya|method: di kamus."
  },
  "40:2:3": {
    "jp": "-:新しい|object:アプリを|action:使って|predicate:みました。",
    "id": "complement:Saya|predicate: sudah mencoba|action: menggunakan|object: aplikasi baru."
  },
  "40:2:4": {
    "jp": "-:この|object:漢字を|action:書いて|predicate:みてください。",
    "id": "predicate:Cobalah|action: menulis|object: kanji ini."
  },
  "40:2:5": {
    "jp": "object:日本の納豆を|action:食べて|predicate:みましたが、|modifier:まだ|action:好きになれません。",
    "id": "complement:Saya|predicate: sudah mencoba|action: makan|object: natto Jepang,|-: tetapi|modifier: masih|action: belum bisa menyukainya."
  },
  "40:2:6": {
    "jp": "modifier:一度|quantity:一人で|action:旅行して|predicate:みたいです。",
    "id": "complement:Saya|predicate: ingin mencoba|action: bepergian|quantity: sendirian|modifier: sekali."
  },
  "40:2:7": {
    "jp": "method:新しい方法で|action:説明して|predicate:みます。",
    "id": "complement:Saya|predicate: akan mencoba|action: menjelaskannya|method: dengan cara baru."
  },
  "41:0:0": {
    "jp": "topic:わたしは|subject:田中さんに|object:本を|action:いただきました。",
    "id": "topic:Saya|action: menerima|object: buku|subject: dari Tanaka."
  },
  "41:0:1": {
    "jp": "topic:わたしは|subject:先生から|object:辞書を|action:いただきました。",
    "id": "topic:Saya|action: menerima|object: kamus|subject: dari guru."
  },
  "41:0:2": {
    "jp": "topic:この|topic:時計は|subject:社長に|predicate:いただいたものです。",
    "id": "topic:Jam|topic: ini|predicate: adalah barang yang saya terima|subject: dari direktur."
  },
  "41:0:3": {
    "jp": "topic:わたしは|subject:部長に|object:お土産を|action:いただきませんでした。",
    "id": "topic:Saya|action: tidak menerima|object: oleh-oleh|subject: dari kepala bagian."
  },
  "41:0:4": {
    "jp": "topic:わたしは|subject:校長先生から|object:推薦状を|action:いただきました。",
    "id": "topic:Saya|action: menerima|object: surat rekomendasi|subject: dari kepala sekolah."
  },
  "41:0:5": {
    "jp": "time:誕生日に、|subject:先生から|object:万年筆を|action:いただきました。",
    "id": "time:Pada hari ulang tahun,|complement: saya|action: menerima|object: pena fountain|subject: dari guru."
  },
  "41:0:6": {
    "jp": "topic:わたしは|subject:お客様から|object:名刺を|action:いただきました。",
    "id": "topic:Saya|action: menerima|object: kartu nama|subject: dari pelanggan."
  },
  "41:1:0": {
    "jp": "subject:先生が|destination:わたしに|object:辞書を|action:くださいました。",
    "id": "subject:Guru|action: berkenan memberikan|object: kamus|destination: kepada saya."
  },
  "41:1:1": {
    "jp": "topic:社長は|destination:わたしに|object:時計を|action:くださいます。",
    "id": "topic:Direktur|action: memberikan|object: jam|destination: kepada saya."
  },
  "41:1:2": {
    "jp": "subject:部長が|destination:妹に|object:お土産を|action:くださいました。",
    "id": "subject:Kepala bagian|action: memberikan|object: oleh-oleh|destination: kepada adik perempuan saya."
  },
  "41:1:3": {
    "jp": "topic:先生は|destination:わたしに|question:何も|action:くださいませんでした。",
    "id": "topic:Guru|action: tidak memberikan|question: apa pun|destination: kepada saya."
  },
  "41:1:4": {
    "jp": "subject:社長が|destination:わたしたちに|modifier:新しい|object:資料を|action:くださいました。",
    "id": "subject:Direktur|action: berkenan memberikan|object: bahan|modifier: baru|destination: kepada kami."
  },
  "41:1:5": {
    "jp": "subject:先生が|destination:妹に|object:本を|action:くださいました。",
    "id": "subject:Guru|action: berkenan memberikan|object: buku|destination: kepada adik perempuan saya."
  },
  "41:1:6": {
    "jp": "subject:お客様が|destination:わたしに|object:お菓子を|action:くださいました。",
    "id": "subject:Pelanggan|action: berkenan memberikan|object: kue|destination: kepada saya."
  },
  "41:2:0": {
    "jp": "topic:わたしは|destination:子どもに|object:絵本を|action:やりました。",
    "id": "topic:Saya|action: memberikan|object: buku bergambar|destination: kepada anak kecil."
  },
  "41:2:1": {
    "jp": "topic:わたしは|destination:犬に|action:餌を|complement:やります。",
    "id": "topic:Saya|action: memberi makan|destination: anjing."
  },
  "41:2:2": {
    "jp": "destination:花に|action:水を|complement:やりました。",
    "id": "complement:Saya|action: menyiram|destination: bunga."
  },
  "41:2:3": {
    "jp": "topic:わたしは|destination:息子に|object:紙飛行機を|action:作って|complement:やりました。",
    "id": "topic:Saya|action: membuatkan|object: pesawat kertas|destination: untuk anak laki-laki saya."
  },
  "41:2:4": {
    "jp": "topic:わたしは|destination:友達に|object:写真を|action:送って|complement:あげました。",
    "id": "topic:Saya|action: mengirimkan|object: foto|destination: kepada teman."
  },
  "41:2:5": {
    "jp": "topic:わたしは|destination:妹に|object:花を|action:あげました。",
    "id": "topic:Saya|action: memberikan|object: bunga|destination: kepada adik perempuan saya."
  },
  "41:2:6": {
    "jp": "modifier:庭の|destination:木に|time:毎朝|action:水を|complement:やります。",
    "id": "complement:Saya|action: menyiram|destination: pohon|modifier: di taman|time: setiap pagi."
  },
  "41:3:0": {
    "jp": "topic:わたしは|subject:先生に|object:作文を|action:直して|predicate:いただきました。",
    "id": "topic:Saya|predicate: mendapat bantuan|subject: guru|-: untuk|action: mengoreksi|object: karangan saya."
  },
  "41:3:1": {
    "jp": "subject:部長が|destination:わたしに|object:日本語を|action:教えて|predicate:くださいました。",
    "id": "subject:Kepala bagian|predicate: berkenan|action: mengajari|destination: saya|object: bahasa Jepang."
  },
  "41:3:2": {
    "jp": "subject:先生が|-:わたしの|destination:弟に|object:漢字を|action:説明して|predicate:くださいました。",
    "id": "subject:Guru|predicate: berkenan|action: menjelaskan|object: kanji|destination: kepada adik laki-laki saya."
  },
  "41:3:3": {
    "jp": "topic:わたしは|destination:娘に|object:自転車の|object:乗り方を|action:教えて|complement:やりました。",
    "id": "topic:Saya|action: mengajari|destination: anak perempuan saya|object: cara mengendarai|object: sepeda."
  },
  "41:3:4": {
    "jp": "topic:わたしは|object:犬を|destination:散歩に|action:連れて|complement:行って|complement:やりました。",
    "id": "topic:Saya|action: mengajak|object: anjing|destination: berjalan-jalan."
  },
  "41:3:5": {
    "jp": "subject:先生に|modifier:もう|modifier:一度|action:説明して|predicate:いただきました。",
    "id": "subject:Guru|predicate: berkenan|action: menjelaskannya|modifier: sekali|modifier: lagi|complement: kepada saya."
  },
  "41:3:6": {
    "jp": "topic:わたしは|destination:友達に|object:荷物を|action:持って|-:あげました。",
    "id": "topic:Saya|action: membawakan|object: barang|destination: untuk teman."
  },
  "41:3:7": {
    "jp": "topic:わたしは|object:子どもの|object:宿題を|action:見て|predicate:やりました。",
    "id": "topic:Saya|predicate: membantu|action: memeriksa|object: PR|object: anak."
  },
  "41:4:0": {
    "jp": "relation:すみませんが、|modifier:もう一度|action:説明して|predicate:くださいませんか。",
    "id": "relation:Maaf,|predicate: bisakah Anda|action: menjelaskannya|modifier: sekali lagi?"
  },
  "41:4:1": {
    "jp": "object:この|object:漢字の|object:読み方を|action:教えて|predicate:くださいませんか。",
    "id": "predicate:Bisakah Anda|action: mengajari saya|object: cara membaca|object: kanji|object: ini?"
  },
  "41:4:2": {
    "jp": "modifier:ちょっと|object:窓を|action:開けて|predicate:くださいませんか。",
    "id": "predicate:Bisakah Anda|action: membuka|object: jendela|modifier: sebentar?"
  },
  "41:4:3": {
    "jp": "time:あしたまでに|object:この|object:書類を|action:確認して|predicate:くださいませんか。",
    "id": "predicate:Bisakah Anda|action: memeriksa|object: dokumen|object: ini|time: sebelum besok?"
  },
  "41:4:4": {
    "jp": "relation:すみませんが、もう|modifier:少し|modifier:ゆっくり|action:話して|predicate:くださいませんか。",
    "id": "relation:Maaf,|predicate: bisakah Anda|action: berbicara|modifier: sedikit|modifier: lebih pelan?"
  },
  "41:4:5": {
    "jp": "object:この|object:書類の|object:書き方を|action:説明して|predicate:くださいませんか。",
    "id": "predicate:Bisakah Anda|action: menjelaskan|object: cara mengisi|object: dokumen|object: ini?"
  },
  "41:4:6": {
    "jp": "object:駅までの|object:道を|action:教えて|predicate:くださいませんか。",
    "id": "predicate:Bisakah Anda|action: memberi tahu|object: jalan|object: menuju stasiun?"
  },
  "42:0:0": {
    "jp": "reason:健康のために、|time:毎朝|action:歩いています。",
    "id": "-:Saya|action: berjalan kaki|time: setiap pagi|reason: demi kesehatan."
  },
  "42:0:1": {
    "jp": "destination:日本の大学に|reason:入るために、|action:勉強しています。",
    "id": "-:Saya|action: belajar|reason: untuk masuk|destination: universitas di Jepang."
  },
  "42:0:2": {
    "jp": "reason:家族のために、|modifier:もっと|action:働きたいです。",
    "id": "-:Saya|action: ingin bekerja|modifier: lebih keras|reason: demi keluarga."
  },
  "42:0:3": {
    "jp": "object:新しい車を|reason:買うために、|-:お金を|action:貯めています。",
    "id": "-:Saya|action: sedang menabung|reason: untuk membeli|object: mobil baru."
  },
  "42:0:4": {
    "jp": "location:日本で|reason:働くために、|object:日本語を|action:勉強しています。",
    "id": "-:Saya|action: belajar|object: bahasa Jepang|reason: untuk bekerja|location: di Jepang."
  },
  "42:0:5": {
    "jp": "object:家を|reason:買うために、|-:お金を|action:貯めています。",
    "id": "-:Saya|action: menabung|reason: untuk membeli|object: rumah."
  },
  "42:0:6": {
    "jp": "reason:子供のために、|time:毎朝|object:お弁当を|action:作ります。",
    "id": "-:Saya|action: membuat|object: bekal|time: setiap pagi|reason: demi anak."
  },
  "42:1:0": {
    "jp": "object:日本語が|modifier:上手に|action:話せる|reason:ように、|time:毎日|predicate:練習しています。",
    "id": "-:Saya|predicate: berlatih|time: setiap hari|reason: agar|action: bisa berbicara|object: bahasa Jepang|modifier: dengan baik."
  },
  "42:1:1": {
    "jp": "action:忘れない|reason:ように、|location:手帳に|object:予定を|predicate:書いています。",
    "id": "-:Saya|predicate: menulis|object: jadwal|location: di agenda|reason: agar|action: tidak lupa."
  },
  "42:1:2": {
    "jp": "object:電車に|action:遅れない|reason:ように、|modifier:早く|location:家を|predicate:出ます。",
    "id": "-:Saya|predicate: berangkat|location: dari rumah|modifier: lebih awal|reason: agar|action: tidak terlambat|object: naik kereta."
  },
  "42:1:3": {
    "jp": "action:忘れ物をしない|reason:ように、|time:出かける前に|object:かばんを|predicate:確認します。",
    "id": "-:Saya|predicate: memeriksa|object: tas|time: sebelum pergi|reason: agar|action: tidak ada barang yang tertinggal."
  },
  "42:1:4": {
    "jp": "object:漢字が|action:読める|reason:ように、|time:毎日|predicate:練習しています。",
    "id": "-:Saya|predicate: berlatih|time: setiap hari|reason: agar|action: bisa membaca|object: kanji."
  },
  "42:1:5": {
    "jp": "action:風邪をひかない|reason:ように、|object:暖かい服を|predicate:着ます。",
    "id": "-:Saya|predicate: memakai|object: pakaian hangat|reason: agar|action: tidak terkena flu."
  },
  "42:1:6": {
    "jp": "object:大事なことを|action:忘れない|reason:ように、|predicate:メモします。",
    "id": "-:Saya|predicate: membuat catatan|reason: agar|action: tidak melupakan|object: hal penting."
  },
  "42:2:0": {
    "jp": "topic:この|topic:鋏は|object:紙を|method:切るのに|action:使います。",
    "id": "topic:Gunting|topic: ini|action: digunakan|method: untuk memotong|object: kertas."
  },
  "42:2:1": {
    "jp": "topic:この|topic:道具は|object:瓶の|object:蓋を|method:開けるのに|action:使います。",
    "id": "topic:Alat|topic: ini|action: digunakan|method: untuk membuka|object: tutup|object: botol."
  },
  "42:2:2": {
    "jp": "topic:この|topic:機械は|object:金属を|method:切るのに|action:使います。",
    "id": "topic:Mesin|topic: ini|action: digunakan|method: untuk memotong|object: logam."
  },
  "42:2:3": {
    "jp": "topic:この|topic:部屋は|object:会議に|action:使います。",
    "id": "topic:Ruangan|topic: ini|action: digunakan|object: untuk rapat."
  },
  "42:2:4": {
    "jp": "topic:この|topic:ペンは|object:名前を|method:書くのに|action:使います。",
    "id": "topic:Pulpen|topic: ini|action: digunakan|method: untuk menulis|object: nama."
  },
  "42:2:5": {
    "jp": "topic:スマートフォンは|object:写真を|method:撮るのに|action:使います。",
    "id": "topic:Ponsel pintar|action: digunakan|method: untuk mengambil|object: foto."
  },
  "42:2:6": {
    "jp": "topic:この|topic:箱は|object:本を|method:入れるのに|action:使います。",
    "id": "topic:Kotak|topic: ini|action: digunakan|method: untuk menyimpan|object: buku."
  },
  "42:3:0": {
    "jp": "topic:この|topic:靴は|location:山を|method:歩くのに|predicate:いいです。",
    "id": "topic:Sepatu|topic: ini|predicate: bagus|method: untuk berjalan|location: di gunung."
  },
  "42:3:1": {
    "jp": "topic:この|topic:辞書は|object:日本語を|method:勉強するのに|predicate:便利です。",
    "id": "topic:Kamus|topic: ini|predicate: praktis|method: untuk belajar|object: bahasa Jepang."
  },
  "42:3:2": {
    "jp": "topic:この|topic:鞄は|object:旅行に|predicate:便利です。",
    "id": "topic:Tas|topic: ini|predicate: praktis|object: untuk bepergian."
  },
  "42:3:3": {
    "jp": "topic:この|topic:小さい|topic:画面は|object:映画を|method:見るのに|predicate:不便です。",
    "id": "topic:Layar|topic: kecil|topic: ini|predicate: tidak praktis|method: untuk menonton|object: film."
  },
  "42:3:4": {
    "jp": "topic:この|topic:アプリは|object:日本語を|method:勉強するのに|predicate:便利です。",
    "id": "topic:Aplikasi|topic: ini|predicate: praktis|method: untuk belajar|object: bahasa Jepang."
  },
  "42:3:5": {
    "jp": "topic:この|topic:道は|destination:駅へ|method:行くのに|predicate:便利です。",
    "id": "topic:Jalan|topic: ini|predicate: praktis|method: untuk pergi|destination: ke stasiun."
  },
  "42:3:6": {
    "jp": "topic:この|topic:大きな|topic:鍋は|object:スープを|method:作るのに|predicate:いいです。",
    "id": "topic:Panci|topic: besar|topic: ini|predicate: bagus|method: untuk membuat|object: sup."
  },
  "42:4:0": {
    "jp": "destination:駅まで|action:歩くのに|quantity:十分|predicate:かかります。",
    "id": "predicate:Dibutuhkan|quantity: sepuluh menit|action: untuk berjalan kaki|destination: sampai stasiun."
  },
  "42:4:1": {
    "jp": "object:日本語を|action:覚えるのに|quantity:三年|predicate:かかりました。",
    "id": "-:Saya|predicate: membutuhkan|quantity: tiga tahun|action: untuk menguasai|object: bahasa Jepang."
  },
  "42:4:2": {
    "jp": "object:この|object:家を|action:建てるのに|quantity:三千万円|predicate:かかりました。",
    "id": "predicate:Dibutuhkan|quantity: tiga puluh juta yen|action: untuk membangun|object: rumah|object: ini."
  },
  "42:4:3": {
    "jp": "destination:空港まで|action:行くのに、|method:タクシーで|quantity:いくら|predicate:かかりますか。",
    "id": "quantity:Berapa|predicate: biaya|method: taksi|action: untuk pergi|destination: ke bandara?"
  },
  "42:4:4": {
    "jp": "destination:駅まで|method:自転車で|action:行くのに|quantity:十五分|predicate:かかります。",
    "id": "predicate:Dibutuhkan|quantity: lima belas menit|action: untuk pergi|destination: ke stasiun|method: dengan sepeda."
  },
  "42:4:5": {
    "jp": "object:この|object:資料を|action:読むのに|quantity:一時間|predicate:かかりました。",
    "id": "-:Saya|predicate: membutuhkan|quantity: satu jam|action: untuk membaca|object: bahan|object: ini."
  },
  "42:4:6": {
    "jp": "destination:空港まで|action:行くのに、|method:バスで|quantity:四十分|predicate:かかります。",
    "id": "predicate:Dibutuhkan|quantity: empat puluh menit|action: untuk pergi|destination: ke bandara|method: dengan bus."
  },
  "42:5:0": {
    "jp": "destination:駅まで|action:歩くのに|quantity:二十分は|predicate:かかります。",
    "id": "action:Untuk berjalan kaki|destination: ke stasiun,|predicate: dibutuhkan|quantity: setidaknya dua puluh menit."
  },
  "42:5:1": {
    "jp": "object:日本語を|action:勉強するのに|quantity:五年も|predicate:かかりました。",
    "id": "-:Saya|predicate: membutuhkan|quantity: sampai lima tahun|action: untuk belajar|object: bahasa Jepang."
  },
  "42:5:2": {
    "jp": "object:この|object:料理を|action:作るのに|quantity:一時間は|predicate:かかります。",
    "id": "action:Untuk membuat|object: masakan|object: ini,|predicate: dibutuhkan|quantity: setidaknya satu jam."
  },
  "42:5:3": {
    "jp": "location:会場には|quantity:千人も|predicate:集まりました。",
    "id": "quantity:Sampai seribu orang|predicate: berkumpul|location: di tempat acara."
  },
  "42:5:4": {
    "jp": "destination:駅まで|action:歩くのに|quantity:三十分は|predicate:かかります。",
    "id": "action:Untuk berjalan kaki|destination: ke stasiun,|predicate: dibutuhkan|quantity: setidaknya tiga puluh menit."
  },
  "42:5:5": {
    "jp": "topic:この|topic:辞書は|quantity:一万円も|predicate:しました。",
    "id": "topic:Kamus|topic: ini|predicate: harganya|quantity: sampai sepuluh ribu yen."
  },
  "42:5:6": {
    "jp": "location:会場には|quantity:五百人も|predicate:来ました。",
    "id": "quantity:Sampai lima ratus orang|predicate: datang|location: ke tempat acara."
  },
  "43:0:0": {
    "jp": "modifier:今にも|subject:雨が|action:降り|predicate:そうです。",
    "id": "subject:Hujan|complement: sepertinya |predicate: akan|modifier: segera|action: turun."
  },
  "43:0:1": {
    "jp": "subject:コップが|action:落ち|predicate:そうです。",
    "id": "subject:Gelas itu|complement: sepertinya |predicate: akan|action: jatuh."
  },
  "43:0:2": {
    "jp": "topic:あの子どもは|action:泣き|predicate:そうです。",
    "id": "topic:Anak itu|complement: sepertinya |predicate: akan|action: menangis."
  },
  "43:0:3": {
    "jp": "subject:バスが|action:出そうですから、|action:急ぎましょう。",
    "id": "subject:Bus|-: sepertinya akan segera|action: berangkat, jadi|action: mari cepat."
  },
  "43:0:4": {
    "jp": "subject:木が|action:倒れ|predicate:そうでした。",
    "id": "subject:Pohon itu|-: tadi|complement: tampaknya |predicate: hampir|action: tumbang."
  },
  "43:0:5": {
    "jp": "subject:空が|predicate:暗いですね。|time:もうすぐ|subject:雪が|action:降り|predicate:そうです。",
    "id": "subject:Langitnya|predicate: gelap, ya.|predicate: Sepertinya|subject: salju|-: akan|time: segera|action: turun."
  },
  "43:0:6": {
    "jp": "subject:風が|predicate:強いので、|subject:看板が|action:落ち|predicate:そうです。",
    "id": "subject:Karena anginnya|predicate: kencang,|subject: papan itu|complement: sepertinya |predicate: akan|action: jatuh."
  },
  "43:1:0": {
    "jp": "topic:このケーキは|modifier:とても|modifier:おいし|predicate:そうです。",
    "id": "topic:Kue ini|predicate: kelihatannya|modifier: sangat|modifier: enak."
  },
  "43:1:1": {
    "jp": "topic:田中さんは|modifier:元気|predicate:そうです。",
    "id": "topic:Tanaka|predicate: kelihatannya|modifier: sehat/bersemangat."
  },
  "43:1:2": {
    "jp": "topic:あの店は|modifier:高そう|predicate:です。",
    "id": "topic:Toko itu|predicate: kelihatannya|modifier: mahal."
  },
  "43:1:3": {
    "jp": "topic:この料理は|modifier:あまり|modifier:おいしく|relation:なさ|predicate:そうです。",
    "id": "topic:Masakan ini|predicate: kelihatannya|relation: tidak|modifier: terlalu|modifier: enak."
  },
  "43:1:4": {
    "jp": "modifier:新しい|topic:仕事は|modifier:大変|predicate:そうですね。",
    "id": "topic:Pekerjaan|modifier: baru|-: itu|predicate: kelihatannya|modifier: berat,|-: ya."
  },
  "43:1:5": {
    "jp": "topic:この問題は|modifier:簡単|predicate:そうですが、|predicate:難しいです。",
    "id": "topic:Soal ini|predicate: kelihatannya|modifier: mudah, tetapi|predicate: sebenarnya sulit."
  },
  "43:1:6": {
    "jp": "subject:天気が|relation:よさ|predicate:そうですから、|action:出かけましょう。",
    "id": "subject:Cuacanya|predicate: kelihatannya|relation: bagus, jadi|action: mari pergi keluar."
  },
  "43:1:7": {
    "jp": "subject:時間が|relation:なさ|predicate:そうです。",
    "id": "predicate:Sepertinya|relation: tidak punya|subject: waktu."
  },
  "43:1:8": {
    "jp": "topic:田中さんは|modifier:元気じゃ|relation:なさ|predicate:そうです。",
    "id": "topic:Tanaka|predicate: kelihatannya|relation: sedang tidak|modifier: sehat/kurang bersemangat."
  },
  "43:2:0": {
    "jp": "modifier:ちょっと|object:飲み物を|action:買って|complement:来ます。",
    "id": "-:Saya|action: beli|object: minuman|modifier: sebentar,|-: ya."
  },
  "43:2:1": {
    "jp": "location:コンビニで|object:新聞を|action:買って|complement:来ました。",
    "id": "-:Tadi saya|action: beli|object: koran|location: di minimarket."
  },
  "43:2:2": {
    "jp": "modifier:ちょっと|object:手を|action:洗って|complement:来ます。",
    "id": "-:Saya|action: cuci|object: tangan|modifier: sebentar,|-: ya."
  },
  "43:2:3": {
    "jp": "destination:駅まで|object:友達を|action:迎えに|action:行って|complement:来ます。",
    "id": "-:Saya|action: pergi|action: jemput|object: teman|destination: ke stasiun|-: dulu, ya."
  },
  "43:2:4": {
    "jp": "object:コピーを|action:取って|complement:来て|polite:ください。",
    "id": "polite:Tolong|action: buatkan|object: fotokopinya."
  },
  "43:2:5": {
    "jp": "modifier:ちょっと|destination:郵便局へ|action:行って|complement:来ます。",
    "id": "-:Saya|action: pergi|destination: ke kantor pos|modifier: sebentar,|-: ya."
  },
  "43:2:6": {
    "jp": "location:図書館で|object:本を|action:借りて|complement:来ました。",
    "id": "-:Tadi saya|action: pinjam|object: buku|location: di perpustakaan."
  },
  "44:0:0": {
    "jp": "time:ゆうべ|object:お酒を|action:飲みすぎました。",
    "id": "time:Tadi malam|complement: saya|action: minum|object: alkohol|complement: terlalu banyak."
  },
  "44:0:1": {
    "jp": "topic:この|topic:鞄は|predicate:高すぎます。",
    "id": "topic:Tas|topic: ini|predicate: terlalu mahal."
  },
  "44:0:2": {
    "jp": "topic:この|topic:部屋は|predicate:静かすぎて、少し|predicate:怖いです。",
    "id": "topic:Ruangan|topic: ini|predicate: terlalu sepi|complement: sehingga|predicate: agak menakutkan."
  },
  "44:0:3": {
    "jp": "time:きのうは|action:働きすぎて、|predicate:疲れました。",
    "id": "time:Kemarin|complement: saya|action: bekerja terlalu banyak|complement: sehingga|predicate: kelelahan."
  },
  "44:0:4": {
    "jp": "topic:この|topic:説明は|predicate:簡単すぎます。",
    "id": "topic:Penjelasan|topic: ini|predicate: terlalu sederhana."
  },
  "44:0:5": {
    "jp": "topic:その冗談は|predicate:面白すぎて、|action:笑ってしまいました。",
    "id": "topic:Lelucon itu|predicate: terlalu lucu|complement: sampai|complement: saya|action: tertawa."
  },
  "44:0:6": {
    "jp": "topic:弟は|time:夜遅くまで|object:ゲームを|action:しすぎました。",
    "id": "topic:Adik laki-laki|action: bermain|object: gim|time: terlalu lama sampai larut malam."
  },
  "44:1:0": {
    "jp": "topic:この|topic:ペンは|predicate:書きやすいです。",
    "id": "topic:Pena|topic: ini|predicate: mudah digunakan|complement: untuk menulis."
  },
  "44:1:1": {
    "jp": "topic:この漢字は|predicate:複雑で、|predicate:覚えにくいです。",
    "id": "topic:Kanji ini|predicate: rumit|complement: dan|predicate: sulit diingat."
  },
  "44:1:2": {
    "jp": "topic:この本は|subject:字が|predicate:大きくて、|predicate:読みやすいです。",
    "id": "topic:Buku ini|predicate: mudah dibaca|complement: karena|subject: hurufnya|predicate: besar."
  },
  "44:1:3": {
    "jp": "topic:この|topic:道は|predicate:滑りやすいですから、|action:気をつけてください。",
    "id": "topic:Jalan|topic: ini|predicate: mudah membuat orang terpeleset, jadi|action: berhati-hatilah."
  },
  "44:1:4": {
    "jp": "topic:この|topic:説明は|predicate:分かりにくかったです。",
    "id": "topic:Penjelasan|topic: ini|predicate: sulit dipahami."
  },
  "44:1:5": {
    "jp": "topic:この|topic:薬は|predicate:飲みやすいです。",
    "id": "topic:Obat|topic: ini|predicate: mudah diminum."
  },
  "44:1:6": {
    "jp": "topic:この|topic:説明は|predicate:分かりやすくないです。",
    "id": "topic:Penjelasan|topic: ini|predicate: tidak mudah dipahami."
  },
  "44:1:7": {
    "jp": "topic:この|topic:本は|predicate:読みやすかったです。",
    "id": "topic:Buku|topic: ini|predicate: mudah dibaca."
  },
  "44:2:0": {
    "jp": "object:部屋を|predicate:きれいに|action:します。",
    "id": "complement:Saya|action: membersihkan/membuat|object: kamar|predicate: menjadi bersih."
  },
  "44:2:1": {
    "jp": "object:音を|-:小さく|action:してください。",
    "id": "action:Tolong|object: kecilkan|complement: volumenya."
  },
  "44:2:2": {
    "jp": "object:髪を|predicate:短く|action:しました。",
    "id": "complement:Saya|action: memotong|object: rambut|predicate: menjadi pendek."
  },
  "44:2:3": {
    "jp": "object:教室を|predicate:静かに|action:してください。",
    "id": "action:Tolong|predicate: buat|object: ruang kelas|complement: tenang."
  },
  "44:2:4": {
    "jp": "object:温度を|-:低く|action:します。",
    "id": "complement:Saya|action: menurunkan|object: suhu."
  },
  "44:2:5": {
    "jp": "object:生活を|predicate:便利に|action:したいです。",
    "id": "complement:Saya|action: ingin membuat|object: kehidupan|predicate: menjadi lebih praktis."
  },
  "44:2:6": {
    "jp": "object:部屋を|predicate:明るく|action:しました。",
    "id": "complement:Saya|action: membuat|object: kamar|predicate: menjadi lebih terang."
  },
  "44:3:0": {
    "jp": "topic:わたしは|object:コーヒーに|action:します。",
    "id": "topic:Saya|action: pilih|object: kopi."
  },
  "44:3:1": {
    "jp": "topic:ご注文は|question:何に|action:しますか。",
    "id": "topic:Anda|action: mau memesan|question: apa?"
  },
  "44:3:2": {
    "jp": "topic:昼ご飯は|object:カレーに|action:しました。",
    "id": "topic:Saya|action: memilih|object: kari|complement: untuk makan siang."
  },
  "44:3:3": {
    "jp": "topic:ホテルの|topic:部屋は|object:禁煙室に|action:します。",
    "id": "complement:Saya|action: memilih|topic: kamar|topic: hotel|object: bebas rokok."
  },
  "44:3:4": {
    "jp": "topic:サイズは|object:M|object:に|action:します。",
    "id": "topic:Saya|action: pilih|object: ukuran|object: M."
  },
  "44:3:5": {
    "jp": "topic:ホテルは|-:駅の|-:近くに|action:します。",
    "id": "topic:Saya|action: memilih|complement: hotel|complement: yang dekat stasiun."
  },
  "44:3:6": {
    "jp": "topic:お飲み物は|object:水に|action:します。",
    "id": "topic:Saya|action: pilih|object: air putih|complement: untuk minum."
  },
  "44:4:0": {
    "jp": "modifier:この|modifier:写真みたいに|action:切って|action:ください。",
    "id": "action:Tolong|action: potong|modifier: seperti foto|modifier: ini."
  },
  "44:4:1": {
    "jp": "modifier:この|modifier:絵みたいに|action:書いて|action:ください。",
    "id": "action:Tolong|action: tulis/gambar|modifier: seperti gambar|modifier: ini."
  },
  "44:4:2": {
    "jp": "quantity:もう|quantity:少し|predicate:短くして、この|method:写真のように|action:してください。",
    "id": "action:Tolong|predicate: pendekkan|quantity: sedikit|quantity: lagi|complement: dan|complement: buat|method: seperti foto ini."
  },
  "44:4:3": {
    "jp": "modifier:見本みたいに|action:書いてください。",
    "id": "action:Tolong tulis|modifier: seperti contoh."
  },
  "44:4:4": {
    "jp": "modifier:この|modifier:見本みたいに|action:作って|action:ください。",
    "id": "action:Tolong|action: buat|modifier: seperti contoh|modifier: ini."
  },
  "44:4:5": {
    "jp": "modifier:前の|modifier:写真みたいに|object:髪を|action:切ってください。",
    "id": "action:Tolong potong|object: rambut|modifier: seperti foto|modifier: sebelumnya."
  },
  "44:4:6": {
    "jp": "modifier:先生みたいに|object:日本語を|action:話したいです。",
    "id": "complement:Saya|action: ingin berbicara|object: bahasa Jepang|modifier: seperti guru."
  },
  "45:0:0": {
    "jp": "object:カードを|action:無くした|complement:場合は、|time:すぐ|destination:会社に|action:連絡してください。",
    "id": "complement:Jika|object: kartu|action: hilang,|time: segera|action: hubungi|destination: perusahaan."
  },
  "45:0:1": {
    "jp": "topic:地震の|complement:場合は、|object:エレベーターを|action:使わないでください。",
    "id": "complement:Jika terjadi|topic: gempa,|action: jangan gunakan|object: lift."
  },
  "45:0:2": {
    "jp": "subject:熱が|predicate:高い|-:場合は、|destination:病院へ|action:行ってください。",
    "id": "complement:Jika|subject: demamnya|predicate: tinggi,|action: pergilah|destination: ke rumah sakit."
  },
  "45:0:3": {
    "jp": "predicate:病気な|-:場合は、|object:無理を|action:しないでください。",
    "id": "complement:Jika|predicate: sedang sakit,|action: jangan memaksakan|object: diri."
  },
  "45:0:4": {
    "jp": "-:雨の場合は、|object:試合を|action:中止します。",
    "id": "complement:Jika hujan,|object: pertandingan|action: akan dibatalkan."
  },
  "45:0:5": {
    "jp": "object:パスポートを|action:持っていない|-:場合は、|action:入れません。",
    "id": "complement:Jika|action: tidak membawa|object: paspor,|complement: Anda|action: tidak bisa masuk."
  },
  "45:0:6": {
    "jp": "relation:予約に|action:間に合わなかった|-:場合は、|destination:受付に|action:連絡してください。",
    "id": "complement:Jika|action: tidak bisa datang tepat waktu|relation: sesuai reservasi,|action: hubungi|destination: resepsionis."
  },
  "45:1:0": {
    "jp": "reason:たくさん勉強したのに、|-:試験に|action:落ちました。",
    "id": "reason:Padahal sudah banyak belajar,|complement: saya|action: gagal ujian."
  },
  "45:1:1": {
    "jp": "reason:約束したのに、|subject:彼は|action:来ませんでした。",
    "id": "reason:Padahal sudah berjanji,|subject: dia|action: tidak datang."
  },
  "45:1:2": {
    "jp": "-:この店は|reason:高いのに、|subject:客が|predicate:多いです。",
    "id": "reason:Padahal toko ini mahal,|subject: pelanggannya|predicate: banyak."
  },
  "45:1:3": {
    "jp": "-:田中さんは|reason:元気なのに、|time:今日は|action:休みました。",
    "id": "reason:Padahal Tanaka sehat,|time: hari ini|action: dia izin tidak masuk."
  },
  "45:1:4": {
    "jp": "-:日曜日なのに、|destination:会社へ|action:行かなければなりません。",
    "id": "complement:Padahal hari Minggu,|complement: saya|action: harus pergi|destination: ke kantor."
  },
  "45:1:5": {
    "jp": "reason:まだ|reason:時間が|reason:あるのに、もう|question:帰るんですか。",
    "id": "reason:Padahal masih|reason: ada|reason: waktu,|question: apakah kamu sudah mau pulang?"
  },
  "45:1:6": {
    "jp": "-:毎日|reason:練習しているのに、|-:なかなか|predicate:上手になりません。",
    "id": "reason:Padahal berlatih setiap hari,|complement: saya|predicate: tidak kunjung menjadi mahir."
  },
  "45:2:0": {
    "jp": "object:パスポートを|action:無くしたんですが、|question:どうしたらいいですか。",
    "id": "object:Paspor saya|action: hilang.|question: Apa yang sebaiknya saya lakukan?"
  },
  "45:2:1": {
    "jp": "subject:熱が|action:下がらないんですが、|question:どうしたらいいですか。",
    "id": "subject:Demam saya|action: tidak turun.|question: Apa yang sebaiknya saya lakukan?"
  },
  "45:2:2": {
    "jp": "subject:道が|action:分からないんですが、|question:だれに|question:聞いたら|question:いいですか。",
    "id": "-:Saya|action: tidak tahu|subject: jalan.|question: Kepada siapa|question: sebaiknya saya|question: bertanya?"
  },
  "45:2:3": {
    "jp": "topic:パソコンが|action:動かないんですが、|question:どうしたらいいですか。",
    "id": "topic:Komputer saya|action: tidak berfungsi.|question: Apa yang sebaiknya saya lakukan?"
  },
  "45:2:4": {
    "jp": "topic:電車に|action:乗り遅れたんですが、|question:どうしたらいいですか。",
    "id": "topic:Saya|action: ketinggalan kereta.|question: Apa yang sebaiknya saya lakukan?"
  },
  "45:2:5": {
    "jp": "topic:この|topic:言葉の|topic:意味が|action:分からないんですが、|question:どうしたらいいですか。",
    "id": "complement:Saya|action: tidak memahami|topic: arti|topic: kata|topic: ini.|question: Apa yang sebaiknya saya lakukan?"
  },
  "45:2:6": {
    "jp": "-:道に|action:迷ったんですが、|question:どうしたらいいですか。",
    "id": "complement:Saya|action: tersesat.|question: Apa yang sebaiknya saya lakukan?"
  },
  "45:3:0": {
    "jp": "object:宿題を|quantity:全部|action:してしまいました。",
    "id": "complement:Saya|complement: sudah|action: menyelesaikan|quantity: seluruh|object: PR."
  },
  "45:3:1": {
    "jp": "-:大切な|object:写真を|action:消してしまいました。",
    "id": "complement:Saya|action: tidak sengaja menghapus|object: foto penting."
  },
  "45:3:2": {
    "jp": "-:約束の|time:時間に|action:遅れてしまいました。",
    "id": "complement:Saya|action: terlambat|time: dari waktu yang sudah dijanjikan."
  },
  "45:3:3": {
    "jp": "location:電車に|object:傘を|action:忘れてしまいました。",
    "id": "complement:Saya|action: tidak sengaja meninggalkan|object: payung|location: di kereta."
  },
  "45:3:4": {
    "jp": "object:財布を|location:家に|action:忘れてしまいました。",
    "id": "complement:Saya|action: tidak sengaja meninggalkan|object: dompet|location: di rumah."
  },
  "45:3:5": {
    "jp": "object:電気を|object:消すのを|action:忘れてしまいました。",
    "id": "complement:Saya|action: lupa|object: mematikan|object: lampu."
  },
  "45:3:6": {
    "jp": "action:約束を忘れてしまって、|complement:すみません。",
    "id": "complement:Maaf,|complement: saya|complement: sampai|action: lupa janji."
  },
  "46:0:0": {
    "jp": "-:これから|subject:会議が|action:始まるところです。",
    "id": "subject:Rapat|action: akan segera dimulai."
  },
  "46:0:1": {
    "jp": "time:ちょうど|object:昼ご飯を|action:食べているところ|polite:です。",
    "id": "complement:Saya|action: sedang makan|object: siang|time: sekarang."
  },
  "46:0:2": {
    "jp": "time:今、|location:駅に|action:着いたところです。",
    "id": "complement:Saya|time: baru saja|action: tiba|location: di stasiun."
  },
  "46:0:3": {
    "jp": "time:今から|action:出かけるところです。",
    "id": "complement:Saya|time: baru akan|action: berangkat|complement: sekarang."
  },
  "46:0:4": {
    "jp": "complement:すみません。|time:今、|method:電話で|action:話しているところです。",
    "id": "complement:Maaf,|time: sekarang|complement: saya|action: sedang berbicara|method: di telepon."
  },
  "46:0:5": {
    "jp": "time:たった今、|subject:仕事が|action:終ったところです。",
    "id": "subject:Pekerjaan|time: baru saja|action: selesai."
  },
  "46:0:6": {
    "jp": "topic:母は|time:ちょうど|action:料理を|action:作っているところです。",
    "id": "topic:Ibu|action: sedang|action: memasak|time: sekarang."
  },
  "46:1:0": {
    "jp": "time:先月|destination:日本へ|action:来たばかりです。",
    "id": "complement:Saya|action: baru datang|destination: ke Jepang|time: bulan lalu."
  },
  "46:1:1": {
    "jp": "destination:この会社に|action:入ったばかりなので、|time:まだ|object:仕事が|modifier:よく|action:分かりません。",
    "id": "complement:Karena|action: baru masuk|destination: perusahaan ini,|complement: saya|time: masih|modifier: belum begitu|action: memahami|object: pekerjaan."
  },
  "46:1:2": {
    "jp": "action:昼ご飯を食べたばかりですから、|subject:おなかが|predicate:すいていません。",
    "id": "complement:Karena|complement: baru saja|action: makan siang,|subject: saya|predicate: belum lapar."
  },
  "46:1:3": {
    "jp": "modifier:日本へ|modifier:来たばかりの|object:学生に|object:道を|action:教えました。",
    "id": "complement:Saya|action: menunjukkan|object: jalan|object: kepada siswa|modifier: yang baru datang|modifier: ke Jepang."
  },
  "46:1:4": {
    "jp": "action:結婚したばかりなのに、|time:もう|action:引っ越すそうです。",
    "id": "complement:Padahal|action: baru saja menikah,|complement: katanya|complement: mereka|time: sudah akan|action: pindah."
  },
  "46:1:5": {
    "jp": "action:昼ご飯を食べたばかりなので、|time:まだ|subject:おなかが|predicate:いっぱいです。",
    "id": "complement:Karena|time: baru saja|action: makan siang,|subject: saya|complement: masih|predicate: kenyang."
  },
  "46:1:6": {
    "jp": "modifier:買ったばかりの|object:自転車を|modifier:大切に|action:使っています。",
    "id": "complement:Saya|action: menggunakan|object: sepeda|modifier: yang baru saja dibeli|modifier: dengan hati-hati."
  },
  "46:2:0": {
    "jp": "topic:田中さんは|-:もう|destination:家に|action:帰った|predicate:はずです。",
    "id": "topic:Tanaka|predicate: seharusnya sudah|action: pulang|destination: ke rumah."
  },
  "46:2:1": {
    "jp": "time:明日は|predicate:日曜日ですから、|topic:銀行は|predicate:休みの|predicate:はずです。",
    "id": "time:Besok|predicate: hari Minggu, jadi|topic: bank|predicate: seharusnya|predicate: tutup."
  },
  "46:2:2": {
    "jp": "topic:この|topic:道は|predicate:安全な|complement:はずです。",
    "id": "topic:Jalan|topic: ini|predicate: seharusnya aman."
  },
  "46:2:3": {
    "jp": "topic:彼は|subject:日本語が|predicate:上手な|complement:はずです。",
    "id": "topic:Dia|predicate: seharusnya mahir|subject: bahasa Jepang."
  },
  "46:2:4": {
    "jp": "topic:会議は|time:まだ|action:始まらない|complement:はずです。",
    "id": "topic:Rapat|complement: seharusnya|time: belum|action: dimulai."
  },
  "46:2:5": {
    "jp": "topic:この|topic:店は|predicate:高くない|complement:はずです。",
    "id": "topic:Toko|topic: ini|predicate: seharusnya tidak mahal."
  },
  "46:2:6": {
    "jp": "topic:部屋は|predicate:静かではない|complement:はずです。",
    "id": "topic:Ruangan itu|predicate: seharusnya tidak tenang."
  },
  "46:2:7": {
    "jp": "topic:今日は|predicate:休みではない|complement:はずです。",
    "id": "topic:Hari ini|predicate: seharusnya bukan hari libur."
  },
  "46:3:0": {
    "jp": "modifier:真面目な|subject:彼が|action:うそを|action:言う|complement:はずが|complement:ありません。",
    "id": "complement:Tidak mungkin|subject: dia|modifier: yang serius|action: ber|action:bohong."
  },
  "46:3:1": {
    "jp": "modifier:こんな|modifier:簡単な|topic:問題が|action:分からない|complement:はずが|complement:ありません。",
    "id": "complement:Tidak mungkin|topic: soal|modifier: semudah|modifier: ini|action: tidak dipahami."
  },
  "46:3:2": {
    "jp": "topic:彼は|object:約束を|action:忘れる|complement:はずが|complement:ありません。",
    "id": "complement:Tidak mungkin|topic: dia|action: melupakan|object: janji."
  },
  "46:3:3": {
    "jp": "subject:田中さんが|predicate:病気な|complement:はずが|complement:ありません。",
    "id": "complement:Tidak mungkin|subject: Tanaka|predicate: sedang sakit."
  },
  "46:3:4": {
    "jp": "topic:この|topic:時計が|modifier:そんなに|predicate:安い|complement:はずが|complement:ありません。",
    "id": "complement:Tidak mungkin|topic: jam|topic: ini|modifier: semurah|predicate: itu."
  },
  "46:3:5": {
    "jp": "modifier:あの|subject:人が|predicate:先生の|complement:はずが|complement:ありません。",
    "id": "complement:Tidak mungkin|modifier: orang|subject: itu|predicate: adalah guru."
  },
  "46:3:6": {
    "jp": "topic:彼は|time:毎日|object:この|object:道を|action:通っていますから、|action:道を知らない|complement:はずが|complement:ありません。",
    "id": "topic:Dia|action: melewati|object: jalan|object: ini|time: setiap hari, jadi|complement: tidak mungkin dia|action: tidak mengenal jalan ini."
  },
  "46:4:0": {
    "jp": "time:毎日|action:練習しているんですね。|predicate:上手なわけです。",
    "id": "-:Kamu|action: berlatih|time: setiap hari, ya.|predicate: Pantas saja kamu mahir."
  },
  "46:4:1": {
    "jp": "subject:電車が|action:止まっていたんですね。|predicate:遅れたわけですね。",
    "id": "-:Oh, ternyata|subject: keretanya|action: berhenti.|predicate: Pantas kamu terlambat."
  },
  "46:4:2": {
    "jp": "predicate:高ければ|predicate:いい|-:わけでは|-:ありません。",
    "id": "predicate:Bukan berarti|complement: semakin mahal|predicate: semakin bagus."
  },
  "46:4:3": {
    "jp": "subject:彼が|object:このことを|action:知らない|predicate:はずがありません。",
    "id": "predicate:Tidak mungkin|subject: dia|action: tidak mengetahui|object: hal ini."
  },
  "46:4:4": {
    "jp": "time:毎朝|action:走っているんですね。|predicate:元気なわけです。",
    "id": "-:Oh, kamu|action: berlari|time: setiap pagi.|predicate: Pantas saja kamu bugar."
  },
  "46:4:5": {
    "jp": "location:日本に|time:十年も|action:住んでいるから、|subject:日本語が|predicate:上手な|complement:わけです。",
    "id": "complement:Karena sudah|action: tinggal|location: di Jepang|time: selama sepuluh tahun,|complement: pantas saja|subject: bahasa Jepangnya|predicate: mahir."
  },
  "46:4:6": {
    "jp": "subject:高い|subject:物が|time:いつも|predicate:いい|predicate:わけでは|predicate:ありません。",
    "id": "predicate:Bukan|predicate: berarti|subject: barang yang|subject: mahal|time: selalu|predicate: bagus."
  },
  "47:0:0": {
    "jp": "time:明日は|subject:雪が|action:降るそうです。",
    "id": "complement:Katanya,|time: besok|action: akan turun|subject: salju."
  },
  "47:0:1": {
    "jp": "topic:田中さんは|time:来月|action:結婚するそうです。",
    "id": "complement:Katanya|topic: Tanaka|action: akan menikah|time: bulan depan."
  },
  "47:0:2": {
    "jp": "modifier:あの|relation:店の|topic:料理は|predicate:おいしいそうです。",
    "id": "complement: Katanya|topic: masakan|relation: restoran|modifier: itu|predicate: enak."
  },
  "47:0:3": {
    "jp": "topic:鈴木さんは|predicate:元気だそうです。",
    "id": "complement:Katanya|topic: Suzuki|predicate: sehat."
  },
  "47:0:4": {
    "jp": "modifier:新しい|topic:先生は|predicate:日本人だそうです。",
    "id": "complement: Katanya|topic: guru|modifier: baru|complement: itu|predicate: orang Jepang."
  },
  "47:0:5": {
    "jp": "time:昨日、|subject:事故が|action:あったそうです。",
    "id": "complement:Katanya,|time: kemarin|action: terjadi|subject: kecelakaan."
  },
  "47:0:6": {
    "jp": "modifier:その|topic:映画は|modifier:あまり|predicate:おもしろくなかったそうです。",
    "id": "complement: Katanya|topic: film|modifier: itu|modifier: tidak terlalu|predicate: menarik."
  },
  "47:0:7": {
    "jp": "topic:会議は|predicate:中止だったそうです。",
    "id": "complement:Katanya|topic: rapat itu|predicate: dibatalkan."
  },
  "47:0:8": {
    "jp": "topic:この町は|modifier:あまり|predicate:便利ではない|predicate:そうです。",
    "id": "predicate:Katanya|topic: kota ini|modifier: tidak terlalu|predicate: nyaman/praktis."
  },
  "47:0:9": {
    "jp": "topic:あの人は|predicate:先生ではない|predicate:そうです。",
    "id": "predicate:Katanya|topic: orang itu|predicate: bukan guru."
  },
  "47:1:0": {
    "jp": "relation:隣の|location:部屋に|subject:だれか|action:いる|predicate:ようです。",
    "id": "predicate: Sepertinya|action: ada|subject: seseorang|location: di kamar|relation: sebelah."
  },
  "47:1:1": {
    "jp": "-:外は|predicate:静かなようです。",
    "id": "complement:Di luar|complement: tampaknya |predicate: tenang."
  },
  "47:1:2": {
    "jp": "topic:田中さんは|object:風邪を|action:引いたようです。",
    "id": "complement:Sepertinya|topic: Tanaka|action: terkena|object: flu."
  },
  "47:1:3": {
    "jp": "modifier:この|topic:道は|predicate:安全ではないようです。",
    "id": "topic: Jalan|modifier: ini|complement: tampaknya |predicate: tidak aman."
  },
  "47:1:4": {
    "jp": "subject:電気が|action:消えていますから、|topic:店は|predicate:休みのようです。",
    "id": "subject:Lampunya|action: mati, jadi|complement: sepertinya|topic: toko|predicate: sedang tutup."
  },
  "47:1:5": {
    "jp": "subject:誰も|action:返事をしません。|subject:みんな|action:出かけたようです。",
    "id": "subject:Tidak ada yang|action: menjawab.|complement: Sepertinya|subject: semua orang|action: sedang keluar."
  },
  "47:1:6": {
    "jp": "modifier:この|topic:石は|predicate:宝石の|predicate:ようです。",
    "id": "topic: Batu|modifier: ini|complement: tampaknya |predicate: seperti batu|predicate: permata."
  },
  "47:1:7": {
    "jp": "modifier:この|topic:料理は|predicate:辛い|predicate:ようです。",
    "id": "topic: Masakan|modifier: ini|complement: tampaknya |predicate: pe|predicate:das."
  },
  "47:2:0": {
    "jp": "relation:隣の|location:部屋から|modifier:大きな|subject:音が|action:します。",
    "id": "action: Terdengar|subject: suara|modifier: keras|location: dari kamar|relation: sebelah."
  },
  "47:2:1": {
    "jp": "modifier:この|topic:花は|subject:いい|subject:匂いが|action:します。",
    "id": "topic: Bunga|modifier: ini|action: beraroma|subject: ha|subject:rum."
  },
  "47:2:2": {
    "jp": "modifier:この|topic:薬は|subject:苦い|subject:味が|action:します。",
    "id": "topic: Obat|modifier: ini|action: terasa|subject: pa|subject:hit."
  },
  "47:2:3": {
    "jp": "modifier:だれかの|subject:声が|action:します。",
    "id": "action: Terdengar|subject: suara|modifier: seseorang."
  },
  "47:2:4": {
    "jp": "location:この|location:部屋に|modifier:変な|subject:匂いが|action:します。",
    "id": "action: Ada|subject: bau|modifier: aneh|location: di ruangan|location: ini."
  },
  "47:2:5": {
    "jp": "modifier:この|topic:計画は|modifier:危険な|subject:感じが|action:します。",
    "id": "topic:Rencana|modifier: ini|action: terasa|modifier: ber|subject:bahaya."
  },
  "47:2:6": {
    "jp": "location:海の|location:近くで|modifier:潮の|subject:においが|action:します。",
    "id": "action: Tercium|subject: bau|modifier: air laut|location: di dekat|location: pantai."
  },
  "47:3:0": {
    "jp": "topic:田中さんは|time:来月|action:結婚するらしいです。",
    "id": "complement:Katanya|topic: Tanaka|action: akan menikah|time: bulan depan."
  },
  "47:3:1": {
    "jp": "topic:あの|topic:店は|subject:料理が|predicate:おいしいらしいです。",
    "id": "complement: Katanya|subject: masakan|topic: toko|topic: itu|predicate: enak."
  },
  "47:3:2": {
    "jp": "topic:彼は|modifier:子どもらしい|object:考え方を|action:します。",
    "id": "topic:Dia|action: memiliki|object: cara berpikir|modifier: yang kekanak-kanakan."
  },
  "47:3:3": {
    "jp": "topic:田中さんは|predicate:元気らしいです。",
    "id": "complement:Katanya|topic: Tanaka|predicate: sehat."
  },
  "47:3:4": {
    "jp": "time:明日は|predicate:雨らしいです。",
    "id": "complement:Katanya|time: besok|predicate: akan hujan."
  },
  "47:3:5": {
    "jp": "topic:あの|topic:店は|time:今日|predicate:休みらしいです。",
    "id": "complement: Katanya|topic: toko|topic: itu|predicate: tutup|time: hari ini."
  },
  "47:3:6": {
    "jp": "topic:田中さんは|time:まだ|predicate:学生らしいです。",
    "id": "complement:Sepertinya|topic: Tanaka|time: masih|predicate: seorang pelajar."
  },
  "47:4:0": {
    "jp": "modifier:この|topic:雲は|predicate:羊みたいです。",
    "id": "topic: Awan|modifier: ini|predicate: seperti domba."
  },
  "47:4:1": {
    "jp": "-:雨が|action:降っているみたいです。",
    "id": "complement:Sepertinya|action: sedang hujan."
  },
  "47:4:2": {
    "jp": "modifier:あの|topic:人は|predicate:先生みたいです。",
    "id": "topic: Orang|modifier: itu|complement: sepertinya |predicate: guru."
  },
  "47:4:3": {
    "jp": "modifier:子どもみたいに|action:笑わないで|complement:ください。",
    "id": "action: Tolong jangan tertawa|modifier: seperti anak kecil."
  },
  "47:4:4": {
    "jp": "modifier:この|topic:店は|predicate:静かみたいです。",
    "id": "topic: Toko|modifier: ini|complement: sepertinya |predicate: tenang."
  },
  "47:4:5": {
    "jp": "modifier:この|topic:料理は|predicate:おいしいみたいです。",
    "id": "topic: Masakan|modifier: ini|complement: sepertinya |predicate: enak."
  },
  "47:4:6": {
    "jp": "modifier:あの|topic:雲は|predicate:わたあめみたいです。",
    "id": "topic: Awan|modifier: itu|predicate: seperti gulali kapas."
  },
  "48:0:0": {
    "jp": "topic:先生は|relation:学生に|object:本を|action:読ませました。",
    "id": "topic:Guru|action: menyuruh|relation: murid|complement: membaca|object: buku."
  },
  "48:0:1": {
    "jp": "topic:母は|object:子どもを|location:外で|action:遊ばせました。",
    "id": "topic:Ibu|action: membiarkan|object: anak|complement: bermain|location: di luar."
  },
  "48:0:2": {
    "jp": "topic:部長は|object:田中さんを|destination:大阪へ|action:出張させます。",
    "id": "topic:Kepala bagian|action: menyuruh|object: Tanaka|complement: melakukan|destination: perjalanan dinas ke Osaka."
  },
  "48:0:3": {
    "jp": "topic:母は|relation:娘に|object:ピアノを|action:習わせています。",
    "id": "topic:Ibu|action: menyuruh/mengizinkan|relation: anak perempuannya|complement: belajar|object: piano."
  },
  "48:0:4": {
    "jp": "topic:先生は|object:学生を|action:立たせました。",
    "id": "topic:Guru|action: menyuruh|object: murid|complement: berdiri."
  },
  "48:0:5": {
    "jp": "topic:父は|relation:弟に|object:部屋を|action:掃除させました。",
    "id": "topic:Ayah|action: menyuruh|relation: adik laki-laki|complement: membersihkan|object: kamar."
  },
  "48:0:6": {
    "jp": "topic:社長は|object:社員を|action:休ませました。",
    "id": "topic:Direktur|action: mengizinkan|object: karyawan|complement: beristirahat."
  },
  "48:0:7": {
    "jp": "topic:母は|relation:子どもに|object:野菜を|action:食べさせました。",
    "id": "topic:Ibu|action: menyuruh/membiarkan|relation: anak|complement: makan|object: sayur."
  },
  "48:0:8": {
    "jp": "topic:先生は|object:留学生を|destination:教室へ|action:来させました。",
    "id": "topic:Guru|action: menyuruh|object: mahasiswa asing|complement: datang|destination: ke kelas."
  },
  "48:1:0": {
    "jp": "relation:すみませんが、|time:今日は|modifier:早く|action:帰らせて|polite:いただけませんか。",
    "id": "relation:Maaf,|polite: bisakah Anda mengizinkan saya|action: pulang|modifier: lebih awal|time: hari ini?"
  },
  "48:1:1": {
    "jp": "time:あした、|action:休ませて|polite:いただけませんか。",
    "id": "polite:Bisakah saya meminta izin|action: untuk libur|time: besok?"
  },
  "48:1:2": {
    "jp": "modifier:この|topic:仕事は|relation:わたしに|action:やらせて|polite:ください。",
    "id": "polite:Tolong izinkan|relation: saya yang|action: mengerjakan|topic: pekerjaan|modifier: ini."
  },
  "48:1:3": {
    "jp": "modifier:少し|action:説明させて|polite:いただけませんか。",
    "id": "polite:Bisakah saya diberi kesempatan|action: untuk menjelaskan|modifier: sebentar?"
  },
  "48:1:4": {
    "jp": "modifier:先に|action:帰らせて|polite:ください。",
    "id": "polite:Tolong izinkan saya|action: pulang|modifier: lebih dahulu."
  },
  "48:1:5": {
    "jp": "relation:すみませんが、|modifier:少し|object:意見を|action:言わせて|polite:いただけませんか。",
    "id": "relation:Maaf,|polite: bisakah Anda mengizinkan saya|action: menyampaikan|object: pendapat|modifier: sebentar?"
  },
  "48:1:6": {
    "jp": "modifier:この|object:部分を|action:確認させて|polite:ください。",
    "id": "polite:Tolong izinkan saya|action: memeriksa|object: bagian|modifier: ini."
  },
  "48:2:0": {
    "jp": "topic:わたしは|time:子どものとき、|time:毎日|object:野菜を|action:食べさせられました。",
    "id": "time:Waktu kecil,|topic: saya|action: dipaksa makan|object: sayur|time: setiap hari."
  },
  "48:2:1": {
    "jp": "topic:わたしは|subject:上司に|time:遅くまで|action:働かされました。",
    "id": "topic:Saya|action: dipaksa bekerja|time: sampai larut|subject: oleh atasan."
  },
  "48:2:2": {
    "jp": "topic:学生は|subject:先生に|object:作文を|action:書かされました。",
    "id": "topic:Murid|action: dipaksa menulis|object: karangan|subject: oleh guru."
  },
  "48:2:3": {
    "jp": "topic:弟は|subject:母に|object:部屋を|action:掃除させられました。",
    "id": "topic:Adik laki-laki|action: dipaksa membersihkan|object: kamar|subject: oleh ibu."
  },
  "48:2:4": {
    "jp": "topic:わたしは|subject:先生に|object:日本語の|object:スピーチを|action:させられました。",
    "id": "topic:Saya|action: dipaksa|object: berpidato|object: dalam bahasa Jepang|subject: oleh guru."
  },
  "48:2:5": {
    "jp": "topic:わたしは|subject:母に|time:毎日|object:部屋を|action:掃除させられました。",
    "id": "topic:Saya|action: dipaksa|subject: ibu|complement: membersihkan|object: kamar|time: setiap hari."
  },
  "48:2:6": {
    "jp": "topic:学生は|subject:先生に|object:漢字を|modifier:何度も|action:書かされました。",
    "id": "topic:Murid|action: dipaksa|subject: guru|complement: menulis|object: kanji|modifier: berkali-kali."
  },
  "49:0:0": {
    "jp": "topic:先生は|time:明日|action:来られます。",
    "id": "topic:Guru|action: akan datang|time: besok."
  },
  "49:0:1": {
    "jp": "topic:社長は|time:もう|action:帰られました。",
    "id": "topic:Direktur|time: sudah|action: pulang."
  },
  "49:0:2": {
    "jp": "topic:先生は|object:本を|action:お読みになります。",
    "id": "topic:Guru|action: membaca|object: buku."
  },
  "49:0:3": {
    "jp": "topic:お客様は|object:こちらの|object:席を|action:ご利用になります。",
    "id": "topic:Tamu|action: menggunakan|object: tempat duduk|object: ini."
  },
  "49:0:4": {
    "jp": "topic:部長は|question:何時に|action:出かけられますか。",
    "id": "question:Pukul berapa|topic: kepala bagian|action: akan berangkat?"
  },
  "49:0:5": {
    "jp": "complement:どうぞ|location:こちらで|action:お待ちください。",
    "id": "complement:Silakan|action: tunggu|location: di sini."
  },
  "49:0:6": {
    "jp": "object:こちらの|object:資料を|action:ご確認ください。",
    "id": "complement:Silakan|action: periksa|object: dokumen|object: ini."
  },
  "49:1:0": {
    "jp": "topic:先生は|question:何時に|action:来られますか。",
    "id": "question:Pukul berapa|topic: guru|action: akan datang?"
  },
  "49:1:1": {
    "jp": "topic:社長は|time:毎朝|object:コーヒーを|action:飲まれます。",
    "id": "topic:Direktur|action: minum|object: kopi|time: setiap pagi."
  },
  "49:1:2": {
    "jp": "topic:部長は|-:新しい|object:計画を|action:説明されました。",
    "id": "topic:Kepala bagian|action: menjelaskan|object: rencana baru."
  },
  "49:1:3": {
    "jp": "topic:先生は|object:その|object:本を|action:読まれました。",
    "id": "topic:Guru|action: membaca|object: buku|object: itu."
  },
  "49:1:4": {
    "jp": "topic:社長は|time:来週|action:出張されます。",
    "id": "topic:Direktur|action: akan melakukan perjalanan dinas|time: minggu depan."
  },
  "49:1:5": {
    "jp": "topic:お客様は|time:もう|action:帰られました。",
    "id": "topic:Tamu|time: sudah|action: pulang."
  },
  "49:1:6": {
    "jp": "topic:先生は|time:もう|object:昼ご飯を|action:食べられました。",
    "id": "topic:Guru|time: sudah|action: makan|object: siang."
  },
  "49:2:0": {
    "jp": "topic:先生は|time:もう|action:お帰りになりました。",
    "id": "topic:Guru|time: sudah|action: pulang."
  },
  "49:2:1": {
    "jp": "topic:社長は|object:新聞を|action:お読みになります。",
    "id": "topic:Direktur|action: membaca|object: koran."
  },
  "49:2:2": {
    "jp": "topic:お客様は|object:この|object:部屋を|action:ご利用になります。",
    "id": "topic:Tamu|action: menggunakan|object: ruangan|object: ini."
  },
  "49:2:3": {
    "jp": "topic:部長は|question:何時ごろ|action:お出かけになりますか。",
    "id": "question:Kira-kira pukul berapa|topic: kepala bagian|action: akan berangkat?"
  },
  "49:2:4": {
    "jp": "topic:先生は|object:こちらの|object:資料を|action:お使いになりますか。",
    "id": "complement:Apakah|topic: guru|action: akan menggunakan|object: dokumen|object: ini?"
  },
  "49:2:5": {
    "jp": "topic:お客様は|question:何時ごろ|action:お帰りになりますか。",
    "id": "question:Kira-kira pukul berapa|topic: tamu|action: akan pulang?"
  },
  "49:2:6": {
    "jp": "topic:先生は|object:この|object:資料を|action:お読みになります。",
    "id": "topic:Guru|action: membaca|object: dokumen|object: ini."
  },
  "49:3:0": {
    "jp": "topic:先生は|time:今|location:事務所に|predicate:いらっしゃいます。",
    "id": "topic:Guru|time: sekarang|predicate: berada|location: di kantor."
  },
  "49:3:1": {
    "jp": "topic:社長は|question:何を|action:召し上がりますか。",
    "id": "topic:Direktur|action: ingin makan|question: apa?"
  },
  "49:3:2": {
    "jp": "topic:先生は|modifier:そう|action:おっしゃいました。",
    "id": "topic:Guru|action: mengatakan|modifier: demikian."
  },
  "49:3:3": {
    "jp": "topic:社長は|object:この|object:写真を|action:ご覧になりました。",
    "id": "topic:Direktur|action: melihat|object: foto|object: ini."
  },
  "49:3:4": {
    "jp": "topic:部長は|time:明日|action:出張なさいます。",
    "id": "topic:Kepala bagian|action: akan melakukan perjalanan dinas|time: besok."
  },
  "49:3:5": {
    "jp": "topic:先生は|object:新しい|object:学生を|action:ご存じですか。",
    "id": "complement:Apakah|topic: guru|action: mengenal|object: siswa baru|object: itu?"
  },
  "49:3:6": {
    "jp": "topic:社長は|time:もう|action:お休みになりました。",
    "id": "topic:Direktur|time: sudah|action: beristirahat/tidur."
  },
  "49:4:0": {
    "jp": "location:こちらで|quantity:少々|action:お待ちください。",
    "id": "complement:Silakan|action: tunggu|quantity: sebentar|location: di sini."
  },
  "49:4:1": {
    "jp": "object:この|object:資料を|action:ご覧ください。",
    "id": "complement:Silakan|action: lihat|object: dokumen|object: ini."
  },
  "49:4:2": {
    "jp": "object:お名前と|object:電話番号を|action:ご記入ください。",
    "id": "complement:Silakan|action: isi|object: nama dan|object: nomor telepon Anda."
  },
  "49:4:3": {
    "jp": "destination:お席に|action:お戻りください。",
    "id": "complement:Silakan|action: kembali|destination: ke tempat duduk Anda."
  },
  "49:4:4": {
    "jp": "-:お荷物は|location:こちらに|action:お置きください。",
    "id": "complement:Silakan|action: letakkan|complement: barang bawaan Anda|location: di sini."
  },
  "49:4:5": {
    "jp": "object:お手元の|object:資料を|action:ご確認ください。",
    "id": "complement:Silakan|action: periksa|object: dokumen|object: yang ada di tangan Anda."
  },
  "49:4:6": {
    "jp": "destination:こちらの|destination:申込書に|object:必要なことを|action:ご記入ください。",
    "id": "action:Silakan isi|object: informasi yang diperlukan|destination: pada formulir|destination: pendaftaran ini."
  },
  "50:0:0": {
    "jp": "-:わたしが|object:資料を|action:お持ちします。",
    "id": "complement:Biar saya|action: yang membawakan|object: dokumennya."
  },
  "50:0:1": {
    "jp": "time:あとで|location:こちらから|action:ご連絡します。",
    "id": "time:Nanti|complement: kami|action: akan menghubungi|complement: Anda|location: dari sini."
  },
  "50:0:2": {
    "jp": "-:わたしが|destination:会場まで|action:ご案内します。",
    "id": "complement:Saya|action: akan mengantar|complement: Anda|destination: sampai tempat acara."
  },
  "50:0:3": {
    "jp": "-:わたしが|destination:社長に|action:説明いたします。",
    "id": "complement:Saya|action: akan menjelaskan|complement: hal itu|destination: kepada direktur."
  },
  "50:0:4": {
    "jp": "object:この|object:書類を|action:確認いたします。",
    "id": "complement:Saya|action: akan memeriksa|object: dokumen|object: ini."
  },
  "50:0:5": {
    "jp": "-:わたくしが|action:担当します。",
    "id": "complement:Saya|action: yang akan bertanggung jawab|complement: menanganinya."
  },
  "50:0:6": {
    "jp": "predicate:ご不明な点が|action:あれば、|-:わたくしから|-:ご説明します。",
    "id": "complement:Apabila|predicate: ada|complement: hal yang belum jelas,|complement: saya|action: akan menjelaskannya."
  },
  "50:1:0": {
    "jp": "-:わたしが|object:お荷物を|action:お持ちします。",
    "id": "complement:Biar saya|action: yang membawakan|object: barang bawaan Anda."
  },
  "50:1:1": {
    "jp": "time:あとで|-:担当者から|action:ご連絡します。",
    "id": "time:Nanti|complement: petugas penanggung jawab|action: akan menghubungi|complement: Anda."
  },
  "50:1:2": {
    "jp": "-:わたしが|destination:受付まで|action:ご案内します。",
    "id": "complement:Saya|action: akan mengantar|complement: Anda|destination: sampai resepsionis."
  },
  "50:1:3": {
    "jp": "object:この|object:資料を|action:お調べします。",
    "id": "complement:Saya|action: akan memeriksa|object: dokumen|object: ini|complement: untuk Anda."
  },
  "50:1:4": {
    "jp": "-:すぐに|destination:担当者に|action:お伝えします。",
    "id": "complement:Saya|action: akan segera menyampaikannya|destination: kepada petugas penanggung jawab."
  },
  "50:1:5": {
    "jp": "-:わたしから|action:ご説明いたします。",
    "id": "complement:Izinkan saya|action: menjelaskannya."
  },
  "50:1:6": {
    "jp": "object:お客様を|destination:駅まで|action:お迎えします。",
    "id": "complement:Saya|action: akan menjemput|object: tamu|destination: sampai stasiun."
  },
  "50:2:0": {
    "jp": "topic:わたくしは|predicate:田中と|predicate:申します。",
    "id": "topic:Nama saya|predicate: Tanaka|predicate:."
  },
  "50:2:1": {
    "jp": "time:明日|destination:そちらへ|action:参ります。",
    "id": "time:Besok|complement: saya|action: akan datang|destination: ke tempat Anda."
  },
  "50:2:2": {
    "jp": "object:こちらの|object:資料を|action:拝見します。",
    "id": "complement:Saya|action: akan melihat|object: dokumen|object: ini."
  },
  "50:2:3": {
    "jp": "-:詳しいことは|destination:担当者に|action:伺います。",
    "id": "complement:Saya|action: akan menanyakan|complement: detailnya|destination: kepada petugas penanggung jawab."
  },
  "50:2:4": {
    "jp": "time:先日、|-:先生に|action:お目にかかりました。",
    "id": "time:Beberapa hari lalu|complement: saya|action: bertemu|complement: guru."
  },
  "50:2:5": {
    "jp": "topic:この|topic:件は|-:わたしが|action:対応いたします。",
    "id": "topic:Urusan|topic: ini|complement: akan saya|action: tangani."
  },
  "50:2:6": {
    "jp": "-:わたくしは|destination:日本から|action:参りました。",
    "id": "complement:Saya|action: datang|destination: dari Jepang."
  },
  "50:2:7": {
    "jp": "-:そのことは|-:よく|action:存じております。",
    "id": "complement:Saya|action: mengetahui|complement: hal itu|complement: dengan baik."
  },
  "50:2:8": {
    "jp": "relation:では、|object:お茶を|action:いただきます。",
    "id": "relation:Kalau begitu,|complement: saya|complement: akan|action: minum|object: teh."
  },
  "50:3:0": {
    "jp": "topic:お手洗いは|location:あちらに|predicate:ございます。",
    "id": "topic:Toilet|predicate: berada|location: di sebelah sana."
  },
  "50:3:1": {
    "jp": "location:こちらに|subject:資料が|predicate:ございます。",
    "id": "subject:Dokumen|predicate: tersedia|location: di sini."
  },
  "50:3:2": {
    "jp": "topic:わたくしは|predicate:受付の|predicate:田中で|predicate:ございます。",
    "id": "topic:Saya|predicate: Tanaka|predicate: dari bagian|predicate: resepsionis."
  },
  "50:3:3": {
    "jp": "topic:こちらが|predicate:本日の|predicate:会場で|predicate:ございます。",
    "id": "topic:Inilah|predicate: tempat acara|predicate: hari|predicate: ini."
  },
  "50:3:4": {
    "jp": "topic:お名前は|-:こちらで|predicate:よろしいでしょうか。",
    "id": "complement:Apakah|topic: nama Anda|predicate: yang ini|complement: sudah benar?"
  },
  "50:3:5": {
    "jp": "topic:お支払いは|method:現金で|question:よろしいでしょうか。",
    "id": "question:Apakah|topic: pembayarannya|method: dengan uang tunai?"
  },
  "50:3:6": {
    "jp": "predicate:申し訳ございません。",
    "id": "predicate:Saya sungguh minta maaf."
  },
  "50:4:0": {
    "jp": "time:後ほど|-:担当者から|action:ご連絡いたします。",
    "id": "time:Nanti|complement: petugas penanggung jawab|action: akan menghubungi|complement: Anda."
  },
  "50:4:1": {
    "jp": "-:わたくしから|modifier:詳しく|action:ご説明いたします。",
    "id": "complement:Izinkan saya|action: menjelaskannya|modifier: secara terperinci."
  },
  "50:4:2": {
    "jp": "-:お荷物は|-:わたしが|action:お送りいたします。",
    "id": "complement:Saya|action: yang akan mengirim|complement: barang bawaan Anda."
  },
  "50:4:3": {
    "jp": "destination:会場まで|action:ご案内いたします。",
    "id": "complement:Saya|action: akan mengantar|complement: Anda|destination: sampai tempat acara."
  },
  "50:4:4": {
    "jp": "object:お荷物を|action:お預かりいたします。",
    "id": "complement:Izinkan saya|action: menyimpan|object: barang bawaan Anda."
  },
  "50:4:5": {
    "jp": "location:こちらから|action:お電話いたします。",
    "id": "complement:Kami|action: akan menelepon|complement: Anda|location: dari sini."
  },
  "50:4:6": {
    "jp": "time:後ほど|object:書類を|action:お送りいたします。",
    "id": "time:Nanti|complement: kami|action: akan mengirimkan|object: dokumen tersebut."
  },
  "17:0:0": {
    "jp": "location:ここで|action:たばこを|action:吸わないで|polite:ください。",
    "id": "polite:Tolong|action: jangan|action: merokok|location: di sini."
  },
  "17:0:1": {
    "jp": "object:パスポートを|action:忘れないで|polite:ください。",
    "id": "polite:Tolong|action: jangan lupa|object: paspor."
  },
  "17:0:2": {
    "jp": "location:教室で|object:写真を|action:撮らないで|polite:ください。",
    "id": "polite:Tolong|action: jangan mengambil|object: foto|location: di kelas."
  },
  "17:0:3": {
    "jp": "object:宿題を|action:しないで|polite:ください。",
    "id": "polite:Tolong|action: jangan mengerjakan|object: PR."
  },
  "17:0:4": {
    "jp": "destination:ここへ|action:来ないで|polite:ください。",
    "id": "polite:Tolong|action: jangan datang|destination: ke sini."
  },
  "17:0:5": {
    "jp": "location:ここに|object:車を|action:止めないで|polite:ください。",
    "id": "polite:Tolong|action: jangan memarkir|object: mobil|location: di sini."
  },
  "17:0:6": {
    "jp": "destination:この|destination:部屋に|action:入らないで|polite:ください。",
    "id": "polite:Tolong|action: jangan masuk|destination: ke ruangan|destination: ini."
  },
  "28:0:3": {
    "jp": "action:歩きながら、|method:電話で|action:話さないで|polite:ください。",
    "id": "polite:Tolong|action: jangan berbicara|method: lewat telepon|action: sambil berjalan."
  },
  "30:3:3": {
    "jp": "time:まだ|action:使いますから、|object:ドアを|action:閉めないで|complement:おいて|polite:ください。",
    "id": "complement:Karena|time: masih|action: akan digunakan,|polite: tolong|action: jangan tutup|object: pintunya."
  }
};
