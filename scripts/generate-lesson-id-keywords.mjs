/* Generator kamus padanan Jepang → kata Indonesia untuk pewarnaan pasangan kata
   di sesi materi (LessonSession). Jalankan: node scripts/generate-lesson-id-keywords.mjs
   Hasil: lib/lesson-id-keywords.ts (satu string terkompresi, di-parse malas saat dipakai). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readData = (name) => JSON.parse(fs.readFileSync(path.join(root, "data", name), "utf8"));

function stripTags(s) {
  return String(s || "")
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "")
    .replace(/<[^>]+>/g, "");
}
function cleanKey(s) {
  return stripTags(s || "")
    .replace(/[～〜~]/g, "")
    .replace(/\s+/g, "")
    .trim();
}
function meaningKeywords(meaning) {
  const out = [];
  const text = stripTags(meaning || "")
    .replace(/[「」『』]/g, "")
    .replace(/[()（）[\]{}]/g, " ")
    .replace(/[～〜~]/g, " ");
  for (const chunk of text.split(/[\/;；,，、|]/)) {
    let k = chunk
      .toLowerCase()
      .replace(/[^a-zà-ÿ0-9]+/g, " ")
      .replace(/\b(dan|atau)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!k) continue;
    k = k.replace(/^(dengan|untuk|sebagai|secara)\s+/, "").trim();
    if (!k || k.length > 42) continue;
    if (!out.includes(k)) out.push(k);
    if (out.length >= 6) break;
  }
  return out;
}

const map = new Map(); // key -> { kws, prio, manual }
/* Kunci kana pendek yang bentrok dengan bentuk infleksi verba (した=する, きた=来る, よう=volisional);
   padanannya tetap tersedia lewat kunci kanji / bentuk kamus di runtime. */
const SKIP_KANA_KEYS = new Set(["した", "きた", "よう"]);
function addEntry(kanji, kana, meaning, priority, manual = false) {
  const kws = meaningKeywords(meaning);
  if (!kws.length) return;
  for (const rawKey of [kanji, kana]) {
    const key = cleanKey(rawKey);
    if (!key || SKIP_KANA_KEYS.has(key)) continue;
    let entry = map.get(key);
    if (!entry) {
      entry = { kws: [], prio: 99, manual: false };
      map.set(key, entry);
    }
    if (priority < entry.prio) entry.prio = priority;
    if (manual) entry.manual = true;
    for (const kw of kws) if (!entry.kws.includes(kw)) entry.kws.push(kw);
  }
}

/* Padanan inti yang selalu dipertahankan (tanpa melihat korpus). */
const MANUAL = {
  私: ["saya"], わたし: ["saya"], 僕: ["saya"], あなた: ["anda", "kamu"], 彼: ["dia", "beliau"], 彼女: ["dia"],
  田中: ["tanaka"], たなか: ["tanaka"], 山田: ["yamada"], やまだ: ["yamada"], 木村: ["kimura"], きむら: ["kimura"],
  佐藤: ["sato"], 鈴木: ["suzuki"], 高橋: ["takahashi"], ミラー: ["miller"], サントス: ["santos"], ワット: ["wat"],
  この: ["ini"], その: ["itu"], あの: ["itu"], どの: ["yang mana"], これ: ["ini"], それ: ["itu"], あれ: ["itu"],
  ここ: ["di sini", "sini"], そこ: ["di situ", "situ"], あそこ: ["di sana", "sana"], どこ: ["di mana", "mana"],
  何: ["apa"], なに: ["apa"], なん: ["apa"], 誰: ["siapa"], だれ: ["siapa"], いつ: ["kapan"], どう: ["bagaimana"],
  なぜ: ["mengapa", "kenapa"], どうして: ["mengapa", "kenapa"],
  はい: ["ya"], いいえ: ["tidak"], うん: ["ya"],
  そう: ["begitu", "benar", "sepertinya"], そうです: ["begitu", "benar", "sepertinya", "kelihatannya"],
  とても: ["sangat"], すごく: ["sangat"], ちょっと: ["sedikit", "agak"], 少し: ["sedikit", "agak"], すこし: ["sedikit", "agak"],
  たくさん: ["banyak"], 多い: ["banyak"], おおい: ["banyak"], 少ない: ["sedikit"], すくない: ["sedikit"],
  もう: ["sudah"], まだ: ["belum", "masih"], また: ["lagi"], いつも: ["selalu"], よく: ["sering"], 時々: ["kadang-kadang", "kadang"],
  たいてい: ["biasanya"], ふつう: ["biasanya"], 普通: ["biasanya"],
  昨日: ["kemarin"], きのう: ["kemarin"], 今日: ["hari ini"], きょう: ["hari ini"], 明日: ["besok"], あした: ["besok"], あす: ["besok"],
  明後日: ["lusa"], 一昨日: ["kemarin lusa"], 今朝: ["pagi ini"], 今晩: ["malam ini"], 今: ["sekarang"], いま: ["sekarang"],
  先週: ["minggu lalu"], 来週: ["minggu depan"], 今週: ["minggu ini"], 再来週: ["minggu depan lagi"],
  先月: ["bulan lalu"], 来月: ["bulan depan"], 今月: ["bulan ini"], 去年: ["tahun lalu"], 来年: ["tahun depan"], 今年: ["tahun ini"],
  毎日: ["setiap hari"], まいにち: ["setiap hari"], 毎朝: ["setiap pagi"], まいあさ: ["setiap pagi"], 毎晩: ["setiap malam"], まいばん: ["setiap malam"],
  毎週: ["setiap minggu"], 毎月: ["setiap bulan"], 毎年: ["setiap tahun"],
  月曜日: ["senin"], 火曜日: ["selasa"], 水曜日: ["rabu"], 木曜日: ["kamis"], 金曜日: ["jumat"], 土曜日: ["sabtu"], 日曜日: ["minggu"],
  午前: ["pagi", "am"], 午後: ["siang", "sore", "pm"], 朝: ["pagi"], 昼: ["siang"], 夜: ["malam"], 晩: ["malam"], 夕方: ["sore"],
  半: ["30", "setengah"], はん: ["30", "setengah"],
  母: ["ibu"], はは: ["ibu"], 父: ["ayah"], ちち: ["ayah"], お母さん: ["ibu"], お父さん: ["ayah"], 両親: ["orang tua"],
  兄: ["kakak laki-laki"], 姉: ["kakak perempuan"], 弟: ["adik laki-laki"], 妹: ["adik perempuan"],
  お兄さん: ["kakak laki-laki"], お姉さん: ["kakak perempuan"], お爺さん: ["kakek"], お婆さん: ["nenek"],
  仕事: ["pekerjaan", "kerja"], しごと: ["pekerjaan", "kerja"], 漢字: ["kanji"], かんじ: ["kanji"], 試験: ["ujian"], しけん: ["ujian"],
  窓: ["jendela"], まど: ["jendela"], ドア: ["pintu"], 扉: ["pintu"], 鍵: ["kunci"], かぎ: ["kunci"],
  昼ご飯: ["makan siang", "siang"], 昼ごはん: ["makan siang", "siang"], 朝ご飯: ["makan pagi", "sarapan"], 朝ごはん: ["makan pagi", "sarapan"], 晩ご飯: ["makan malam"], 晩ごはん: ["makan malam"],
  果物: ["buah"], くだもの: ["buah"], お金: ["uang"], おかね: ["uang"], お茶: ["teh"], おちゃ: ["teh"], 水: ["air"], みず: ["air"],
  家: ["rumah"], いえ: ["rumah"], うち: ["rumah"], 部屋: ["kamar"], へや: ["kamar"], 駅: ["stasiun"], えき: ["stasiun"],
  学校: ["sekolah"], がっこう: ["sekolah"], 会社: ["perusahaan", "kantor"], かいしゃ: ["perusahaan", "kantor"], 病院: ["rumah sakit"], びょういん: ["rumah sakit"],
  店: ["toko"], みせ: ["toko"], スーパー: ["supermarket", "toko"], 銀行: ["bank"], ぎんこう: ["bank"], 郵便局: ["kantor pos"],
  図書館: ["perpustakaan"], としょかん: ["perpustakaan"], 公園: ["taman"], こうえん: ["taman"], 大学: ["universitas"], だいがく: ["universitas"],
  国: ["negara"], くに: ["negara"], 町: ["kota"], まち: ["kota"], 道: ["jalan"], みち: ["jalan"], 海: ["laut"], うみ: ["laut"], 山: ["gunung"], やま: ["gunung"],
  空: ["langit"], そら: ["langit"], 天気: ["cuaca"], てんき: ["cuaca"], 雨: ["hujan"], あめ: ["hujan"], 雪: ["salju"], ゆき: ["salju"], 風: ["angin"], かぜ: ["angin"],
  春: ["musim semi"], 夏: ["musim panas"], 秋: ["musim gugur"], 冬: ["musim dingin"], 季節: ["musim"], きせつ: ["musim"],
  人: ["orang"], ひと: ["orang"], 方: ["orang"], かた: ["orang"], 友達: ["teman"], ともだち: ["teman"], 家族: ["keluarga"], かぞく: ["keluarga"],
  子ども: ["anak"], 子供: ["anak"], こども: ["anak"], 男: ["laki-laki", "pria"], 女: ["perempuan", "wanita"], 男性: ["laki-laki", "pria"], 女性: ["perempuan", "wanita"],
  先生: ["guru", "dosen"], せんせい: ["guru", "dosen"], 学生: ["pelajar", "siswa", "mahasiswa", "murid"], がくせい: ["pelajar", "siswa", "mahasiswa", "murid"], 留学生: ["mahasiswa asing", "pelajar asing"],
  医者: ["dokter"], いしゃ: ["dokter"], 会社員: ["karyawan", "karyawan perusahaan"], かいしゃいん: ["karyawan", "karyawan perusahaan"], 店員: ["petugas toko", "penjaga toko"],
  警官: ["polisi"], お巡りさん: ["polisi"], 運転手: ["sopir"], 主婦: ["ibu rumah tangga"], 看護師: ["perawat"], 教師: ["guru"], 研究者: ["peneliti"], 技術者: ["teknisi"], 弁護士: ["pengacara"],
  電話: ["telepon"], でんわ: ["telepon"], 手紙: ["surat"], てがみ: ["surat"], 写真: ["foto"], しゃしん: ["foto"], 映画: ["film"], えいが: ["film"],
  本: ["buku"], ほん: ["buku"], 辞書: ["kamus"], じしょ: ["kamus"], 新聞: ["koran"], しんぶん: ["koran"], 雑誌: ["majalah"], ざっし: ["majalah"], ノート: ["buku catatan", "buku"], 手帳: ["buku agenda"], 名刺: ["kartu nama"],
  鉛筆: ["pensil"], ペン: ["pulpen", "pena"], ボールペン: ["pulpen"], かばん: ["tas"], 鞄: ["tas"], 時計: ["jam"], とけい: ["jam"],
  傘: ["payung"], かさ: ["payung"], テレビ: ["televisi", "tv"], ラジオ: ["radio"], カメラ: ["kamera"], パソコン: ["komputer"], コンピューター: ["komputer"], 車: ["mobil", "kendaraan"], くるま: ["mobil", "kendaraan"],
  電車: ["kereta"], でんしゃ: ["kereta"], 地下鉄: ["kereta bawah tanah"], 新幹線: ["shinkansen"], バス: ["bus"], タクシー: ["taksi"], 自転車: ["sepeda"], じてんしゃ: ["sepeda"], 飛行機: ["pesawat"], ひこうき: ["pesawat"], 船: ["kapal"], ふね: ["kapal"],
  切符: ["tiket"], きっぷ: ["tiket"], 空港: ["bandara"], くうこう: ["bandara"], 東京: ["tokyo"], とうきょう: ["tokyo"], 京都: ["kyoto"], きょうと: ["kyoto"], 大阪: ["osaka"], おおさか: ["osaka"], 日本: ["jepang"], にほん: ["jepang"], 富士山: ["gunung fuji", "fuji"],
  食べる: ["makan"], 食べます: ["makan"], たべる: ["makan"], 飲む: ["minum"], 飲みます: ["minum"], のむ: ["minum"], 行く: ["pergi"], 行きます: ["pergi"], いく: ["pergi"],
  来る: ["datang"], 来ます: ["datang"], くる: ["datang"], 帰る: ["pulang"], 帰ります: ["pulang"], かえる: ["pulang"], 見る: ["melihat", "menonton", "lihat"], 見ます: ["melihat", "menonton", "lihat"], みる: ["melihat", "menonton", "lihat"],
  聞く: ["mendengar", "mendengarkan", "bertanya", "tanya"], 聞きます: ["mendengar", "mendengarkan", "bertanya", "tanya"], 読む: ["membaca", "baca"], 読みます: ["membaca", "baca"], 書く: ["menulis", "tulis"], 書きます: ["menulis", "tulis"],
  話す: ["berbicara", "bicara"], 話します: ["berbicara", "bicara"], 言う: ["berkata", "bilang"], 言います: ["berkata", "bilang"], 買う: ["membeli", "beli"], 買います: ["membeli", "beli"],
  撮る: ["memotret", "foto", "mengambil"], 撮ります: ["memotret", "foto", "mengambil"], 待つ: ["menunggu", "tunggu"], 待ちます: ["menunggu", "tunggu"], 作る: ["membuat", "buat"], 作ります: ["membuat", "buat"], 使う: ["menggunakan", "pakai", "digunakan"], 使います: ["menggunakan", "pakai", "digunakan"],
  働く: ["bekerja", "kerja"], 働きます: ["bekerja", "kerja"], 休む: ["beristirahat", "istirahat", "libur"], 休みます: ["beristirahat", "istirahat", "libur"], 勉強する: ["belajar"], 勉強します: ["belajar"],
  起きる: ["bangun"], 起きます: ["bangun"], 寝る: ["tidur"], 寝ます: ["tidur"], 入る: ["masuk"], 入ります: ["masuk"], 出る: ["keluar"], 出ます: ["keluar"], 乗る: ["naik"], 乗ります: ["naik"], 降りる: ["turun"], 降ります: ["turun"],
  分かる: ["mengerti", "paham", "tahu"], わかる: ["mengerti", "paham", "tahu"], 分かります: ["mengerti", "paham", "tahu"], 知る: ["tahu"], 知っています: ["tahu", "mengetahui"], できる: ["bisa", "dapat"], できます: ["bisa", "dapat"],
  ある: ["ada"], あります: ["ada"], いる: ["ada"], います: ["ada"], ない: ["tidak ada", "tidak"], ありません: ["tidak ada", "tidak"],
  する: ["melakukan"], します: ["melakukan"], ください: ["tolong", "silakan", "mohon"],
  好き: ["suka"], すき: ["suka"], 嫌い: ["tidak suka", "benci"], きらい: ["tidak suka", "benci"], 上手: ["mahir", "pandai", "bisa", "baik"], 下手: ["kurang mahir", "tidak pandai"],
  欲しい: ["ingin", "mau"], ほしい: ["ingin", "mau"], たい: ["ingin", "mau"],
  大きい: ["besar"], 小さい: ["kecil"], 新しい: ["baru"], 古い: ["lama", "tua"], いい: ["bagus", "baik"], よい: ["bagus", "baik"], 悪い: ["buruk", "jelek"], 暑い: ["panas"], 寒い: ["dingin"], 熱い: ["panas"], 冷たい: ["dingin"], 高い: ["tinggi", "mahal"], 安い: ["murah"], 低い: ["rendah"], おもしろい: ["menarik", "lucu"], 面白い: ["menarik", "lucu"], おいしい: ["enak"], 忙しい: ["sibuk"], 楽しい: ["menyenangkan", "senang"], 難しい: ["sulit", "susah"], 優しい: ["baik", "lembut"], 暇: ["senggang", "luang"], きれい: ["cantik", "bersih", "indah"], 静か: ["tenang", "sepi"], にぎやか: ["ramai"], 有名: ["terkenal"], 便利: ["praktis", "nyaman"], 不便: ["tidak praktis"], 元気: ["sehat", "bersemangat"], 親切: ["baik", "ramah"], 大丈夫: ["tidak apa-apa", "aman"], 簡単: ["mudah", "gampang", "sederhana"], 複雑: ["rumit", "kompleks"],
  早い: ["cepat", "awal", "pagi"], 速い: ["cepat"], 遅い: ["lambat", "terlambat"], 近い: ["dekat"], 遠い: ["jauh"], 重い: ["berat"], 軽い: ["ringan"], 明るい: ["terang", "cerah"], 暗い: ["gelap"], 長い: ["panjang"], 短い: ["pendek"], 広い: ["luas"], 狭い: ["sempit"], 強い: ["kuat"], 弱い: ["lemah"], 若い: ["muda"], 暖かい: ["hangat"], 涼しい: ["sejuk"], 甘い: ["manis"], 辛い: ["pedas"], 苦い: ["pahit"], 酸っぱい: ["asam"],
  すべて: ["semua"], みんな: ["semua", "semuanya"], 全部: ["semua"], 半分: ["setengah"],
  一つ: ["satu"], 二つ: ["dua"], 三つ: ["tiga"], 四つ: ["empat"], 五つ: ["lima"], 六つ: ["enam"], 七つ: ["tujuh"], 八つ: ["delapan"], 九つ: ["sembilan"], 十: ["sepuluh"],
};

/* Tambahan manual: nama, angka, kata umum, dan verba yang tidak tertangkap filter korpus.
   Tetap disaring korpus supaya tidak membengkakkan berkas. */
const MANUAL_EXTRA = {
  一緒: ["bersama", "bersama-sama"], いっしょ: ["bersama", "bersama-sama"],
  大きな: ["besar"], 小さな: ["kecil"],
  テニス: ["tenis"], メール: ["email", "surel"], IMC: ["imc"], 箱: ["kotak", "boks"], ひらがな: ["hiragana"],
  作文: ["karangan", "komposisi", "esai"], お客様: ["tamu", "pelanggan"], お客さん: ["tamu", "pelanggan"], 客: ["tamu", "pelanggan"],
  奈良: ["nara"], スイス: ["swiss"], ハンサム: ["tampan"], インドネシア: ["indonesia"], ジャカルタ: ["jakarta"],
  コピー: ["kopi", "salinan"], 後: ["setelah", "belakang", "nanti"], 物: ["benda", "barang", "hal"],
  食べ物: ["makanan"], 飲み物: ["minuman"], 買い物: ["belanja", "belanjaan"], 乗り物: ["kendaraan"],
  娘: ["anak perempuan", "putri"], 息子: ["anak laki-laki"], 秘密: ["rahasia"], 村: ["desa"], ビル: ["gedung"],
  餌: ["umpan", "makanan hewan"], 鋏: ["gunting"], 瓶: ["botol"], 蓋: ["tutup"], 象: ["gajah"], ぞう: ["gajah"], 石: ["batu"], 宝石: ["permata"], ピカソ: ["picasso"],
  冗談: ["lelucon", "canda"], ゆうべ: ["tadi malam", "kemarin malam"], 洗濯: ["mencuci", "cucian"], 標識: ["rambu", "tanda"], 緊急: ["darurat"],
  バナナ: ["pisang"], マンゴー: ["mangga"], カフェ: ["kafe"], スマートフォン: ["ponsel"], 推薦状: ["surat rekomendasi", "rekomendasi"],
  いっぱい: ["penuh", "banyak"], そんな: ["seperti itu", "begitu"], こんな: ["seperti ini", "begini"], そろそろ: ["segera", "sebentar lagi"], ちょうど: ["tepat", "sekarang"], 少々: ["sebentar", "sedikit"],
  いっしょに: ["bersama", "bersama-sama"], 一緒に: ["bersama", "bersama-sama"],
  とおりに: ["sesuai dengan", "persis seperti"], とおり: ["sesuai", "persis"],
  降る: ["turun hujan", "turun"], 降ります: ["turun hujan", "turun"],
  出る: ["keluar", "berangkat"], 出ます: ["keluar", "berangkat"],
  今度こそ: ["kali", "inilah", "kali ini"],
  祝日: ["hari libur nasional", "libur nasional", "hari libur"],
  詳しい: ["detail", "terperinci", "tahu"], お使い: ["urusan", "suruhan"], 勉強: ["belajar", "pelajaran"],
  ご覧になる: ["melihat", "menonton"], ご覧: ["melihat"], お越し: ["datang"], お待ち: ["menunggu"], お掛け: ["duduk"], お伝え: ["menyampaikan"], お迎え: ["menjemput", "penjemputan"], お送り: ["mengirim"], ご記入: ["mengisi"], ご不明な: ["tidak jelas"], ご存じ: ["tahu", "mengenal"],
  いらっしゃる: ["datang", "ada", "pergi"], おっしゃる: ["berkata", "bilang"], なさる: ["melakukan"], くださる: ["memberi"], 召し上がる: ["makan", "minum"], 存じる: ["tahu"], 参る: ["datang", "pergi"], 申す: ["berkata", "bilang"], いただく: ["menerima"], 頂く: ["menerima"], 差し上げる: ["memberi"], 伺う: ["bertanya", "berkunjung"], おる: ["ada"],
  頑張る: ["berusaha", "semangat"], 着替える: ["berganti pakaian", "ganti baju"], 亡くなる: ["meninggal"], 捨てる: ["membuang", "buang"], 探す: ["mencari", "cari"], 訪ねる: ["mengunjungi", "berkunjung"], 泊まる: ["menginap"], 太る: ["gemuk"], 痩せる: ["kurus"], 汚れる: ["kotor"], 喜ぶ: ["senang", "gembira"], 沸かす: ["mendidihkan", "merebus"], 拾う: ["memungut", "mengambil"], 塗る: ["mengoles", "mengecat"], 折る: ["melipat", "mematahkan"], 折れる: ["patah"], 飾る: ["menghias", "memasang"], 競争する: ["berlomba", "bersaing"], 喧嘩する: ["bertengkar"], 見物する: ["melihat-lihat", "menonton"], 生産する: ["memproduksi", "produksi"], 退院する: ["pulang dari rumah sakit"], 注射する: ["menyuntik", "suntik"], 捕まえる: ["menangkap"], 包む: ["membungkus", "bungkus"], 釣る: ["memancing", "mancing"], 治る: ["sembuh"], 投げる: ["melempar"], 踏む: ["menginjak"], 放送する: ["menyiarkan", "siaran"], 翻訳する: ["menerjemahkan", "terjemahan"], 貿易する: ["berdagang"], 予習する: ["mempelajari dulu", "persiapan"], 復習する: ["mengulang pelajaran", "mengulang"], 花見する: ["melihat bunga sakura", "hanami"], 遠慮する: ["sungkan", "menahan diri"], 怪我する: ["terluka", "cedera"], 尋ねる: ["bertanya", "menanyakan"], 打つ: ["memukul", "mengetik"], 移る: ["pindah", "berpindah"], 勤める: ["bekerja"], 吹く: ["bertiup", "meniup"], 渡す: ["menyerahkan", "memberikan"], 渡る: ["menyeberang"], 燃える: ["terbakar", "menyala"], 伸びる: ["memanjang", "bertambah"], 祈る: ["berdoa", "mendoakan"], 致す: ["melakukan"], 乗り遅れる: ["ketinggalan", "tertinggal"], 急ぐ: ["bergegas", "cepat"], 逃げる: ["kabur", "melarikan diri"], 滑る: ["terpeleset", "licin"], 倒れる: ["jatuh", "roboh"], 落ちる: ["jatuh"], 泣く: ["menangis", "nangis"], 鳴く: ["berbunyi", "mengeong"], 咲く: ["berbunga", "mekar"], 割れる: ["pecah"], 壊れる: ["rusak"], 汚す: ["mengotori"], 直す: ["memperbaiki"], 治す: ["menyembuhkan"], 慣れる: ["terbiasa", "biasa"], 比べる: ["membandingkan", "bandingkan"], 調べる: ["memeriksa", "meneliti"], 伝える: ["menyampaikan", "memberitahukan"], 届ける: ["mengantarkan", "mengirim"], 届く: ["sampai", "tiba"], 送る: ["mengirim", "mengantar"],
  やっぱり: ["ternyata", "memang"], きっと: ["pasti"], たぶん: ["mungkin"], ぜひ: ["tolong", "sungguh"], なかなか: ["cukup", "tidak juga"], あまり: ["tidak terlalu", "tidak begitu"], 全然: ["sama sekali", "tidak sama sekali"], ぜんぜん: ["sama sekali"], ほとんど: ["hampir"], しばらく: ["sementara", "sebentar"], ずいぶん: ["lumayan", "cukup"], だいぶ: ["lumayan", "cukup"], はっきり: ["jelas", "tegas"], ゆっくり: ["pelan-pelan", "perlahan"], きちんと: ["rapi", "dengan benar"], ちゃんと: ["dengan benar", "rapi"], もちろん: ["tentu saja", "tentu"], やはり: ["ternyata", "memang"],
  取る: ["mengambil", "ambil"], 取り替える: ["mengganti"], 集める: ["mengumpulkan", "kumpulkan"], 集まる: ["berkumpul"], 始める: ["memulai", "mulai"], 始まる: ["dimulai", "mulai"], 終わる: ["selesai", "berakhir"], 終える: ["menyelesaikan", "mengakhiri"], 続ける: ["melanjutkan", "terus"], 続く: ["berlanjut", "lanjut"],
  開ける: ["membuka", "buka"], 開く: ["terbuka", "buka"], 閉める: ["menutup", "tutup"], 閉まる: ["tertutup", "tutup"], つける: ["menyalakan", "memasang"], 消す: ["mematikan", "menghapus"], けす: ["mematikan", "menghapus"], つく: ["menyala", "terpasang"], かける: ["memasang", "menelepon", "menggantung"], かかる: ["membutuhkan", "dibutuhkan", "tergantung", "ada", "dikenakan", "harus dibayar"],
  手伝う: ["membantu", "bantu"], 貸す: ["meminjamkan", "pinjamkan"], 借りる: ["meminjam", "pinjam"], 返す: ["mengembalikan", "kembalikan"], 返る: ["kembali"], 教える: ["mengajarkan", "memberitahu", "mengajar"], 覚える: ["mengingat", "menghafal"], 忘れる: ["lupa", "melupakan"], 思い出す: ["mengingat", "teringat"], 考える: ["berpikir", "memikirkan"], 思う: ["berpikir", "merasa", "rasa"], 感じる: ["merasa", "merasakan"],
  見せる: ["menunjukkan", "tunjukkan"], 見つける: ["menemukan"], 見つかる: ["ditemukan", "ketemu"], 聞こえる: ["terdengar", "kedengaran", "bisa mendengar"], 見える: ["terlihat", "kelihatan", "bisa melihat"], 座る: ["duduk"], 立つ: ["berdiri"], 並ぶ: ["berbaris", "antre"], 並べる: ["menyusun", "mengatur"], 運ぶ: ["mengangkut", "membawa"], 曲がる: ["berbelok", "belok"], 止まる: ["berhenti"], 止める: ["menghentikan"], 通る: ["melewati", "lewat"], 通う: ["bolak-balik", "pergi"], 進む: ["maju", "berjalan"], 進める: ["memajukan", "melanjutkan"],
  売る: ["menjual", "jual"], 払う: ["membayar", "bayar"], 貰う: ["menerima", "dapat"], もらう: ["menerima", "dapat"], あげる: ["memberi", "kasih"], くれる: ["memberi", "kasih"], やる: ["memberi", "melakukan"],
  貯める: ["menabung"], ためる: ["menabung"],
  電話する: ["menelepon", "telepon"], 料理する: ["memasak", "masak"], 掃除する: ["membersihkan", "bersih-bersih"], 洗濯する: ["mencuci"], 散歩する: ["berjalan-jalan", "jalan-jalan"], 旅行する: ["berwisata", "bepergian"], 見学する: ["mengunjungi", "berkunjung"], 練習する: ["berlatih", "latihan"], 説明する: ["menjelaskan"], 紹介する: ["memperkenalkan"], 案内する: ["memandu", "menunjukkan jalan"], 招待する: ["mengundang"], 用意する: ["menyiapkan", "siapkan"], 準備する: ["mempersiapkan", "persiapan"], 連絡する: ["menghubungi", "memberi kabar"], 相談する: ["berkonsultasi", "berdiskusi"], 約束する: ["berjanji", "janji"], 心配する: ["khawatir", "mencemaskan"], 安心する: ["lega", "tenang"], びっくりする: ["terkejut", "kaget"], 我慢する: ["menahan", "sabar"], 後悔する: ["menyesal"], 失敗する: ["gagal", "kegagalan"], 成功する: ["berhasil", "sukses"], 卒業する: ["lulus", "tamat"], 入学する: ["masuk sekolah"], 就職する: ["bekerja", "mendapat pekerjaan"], 結婚する: ["menikah", "kawin"], 離婚する: ["bercerai"], 生まれる: ["lahir", "dilahirkan"], 引っ越す: ["pindah rumah", "pindah"], 出発する: ["berangkat", "keberangkatan"], 到着する: ["tiba", "kedatangan"], 出張する: ["dinas luar", "perjalanan dinas"], 残業する: ["lembur"], 帰国する: ["pulang ke negara asal"], 留学する: ["belajar di luar negeri"], 質問する: ["bertanya", "mengajukan pertanyaan"], 回答する: ["menjawab"], 答え: ["jawaban", "menjawab"], 予約する: ["memesan", "reservasi"], 発音する: ["melafalkan", "pengucapan"], 注意する: ["berhati-hati", "memperhatikan"], 利用する: ["menggunakan", "memanfaatkan"], 経験する: ["mengalami", "pengalaman"], 研究する: ["meneliti", "penelitian"], 計画する: ["merencanakan", "rencana"], 運動する: ["berolahraga", "olahraga"], 買い物する: ["berbelanja", "belanja"], 会話する: ["bercakap", "percakapan"], 挨拶する: ["menyapa", "salam"], 返事する: ["menjawab", "membalas"], 乾かす: ["mengeringkan"], 育てる: ["membesarkan", "merawat"], 乗り換える: ["berpindah kendaraan", "transit"], 冷える: ["dingin", "mendingin"], 降り出す: ["mulai turun"], 役に立つ: ["berguna", "bermanfaat"], 焼ける: ["terbakar", "matang"], 揺れる: ["bergoyang", "bergetar"], 予約: ["reservasi", "pesanan"], 予定: ["rencana", "jadwal"], 都合: ["kesempatan", "kondisi"], 気分: ["suasana hati", "perasaan"], 気持ち: ["perasaan", "rasa"], 興味: ["minat", "ketertarikan"], 趣味: ["hobi", "kegemaran"], 経験: ["pengalaman"], 努力: ["usaha", "kerja keras"], 我慢: ["kesabaran"],
  嬉しい: ["senang", "gembira"], 悲しい: ["sedih"], 寂しい: ["kesepian", "sepi"], 怖い: ["takut", "menakutkan"], 恥ずかしい: ["malu"], 眠い: ["ngantuk", "mengantuk"], 痛い: ["sakit", "nyeri"], かゆい: ["gatal"], つまらない: ["membosankan", "tidak menarik"], すてき: ["bagus", "indah"], 素敵: ["bagus", "indah"], まじめ: ["serius", "rajin"], 真面目: ["serius", "rajin"], 熱心: ["tekun", "bersemangat"], 残念: ["sayang", "menyesal"], 大切: ["penting", "berharga"], 大事: ["penting"], 必要: ["perlu", "perlunya"], 十分: ["cukup"], 充分: ["cukup"], 危ない: ["berbahaya"], 安全: ["aman"], 不思議: ["ajaib", "aneh"], 変: ["aneh", "berubah"], 正しい: ["benar"], 珍しい: ["langka", "jarang"], 詳しい: ["detail", "terperinci"], 優しい: ["baik", "lembut"], 厳しい: ["ketat", "keras"], 美しい: ["indah", "cantik"], うれしい: ["senang"], かなしい: ["sedih"], さびしい: ["kesepian"], こわい: ["takut"], はずかしい: ["malu"], ねむい: ["ngantuk"], いたい: ["sakit"],
  大人: ["dewasa"], 赤ちゃん: ["bayi"], おじいさん: ["kakek"], おばあさん: ["nenek"], おじさん: ["paman"], おばさん: ["bibi"], 兄弟: ["saudara"], 姉妹: ["saudara perempuan"], 夫: ["suami"], 妻: ["istri"], ご主人: ["suami"], 奥さん: ["istri"], 彼氏: ["pacar"], 自分: ["diri sendiri"], 皆: ["semua"], 皆さん: ["semua", "hadirin"], 駅員: ["petugas stasiun"], 係員: ["petugas"], 受付: ["resepsionis", "pendaftaran"], 生徒: ["murid", "siswa"],
  お弁当: ["bekal", "bento"], 弁当: ["bekal", "bento"], 料理: ["masakan"], お菓子: ["kue", "permen"], 野菜: ["sayuran"], 肉: ["daging"], 魚: ["ikan"], 卵: ["telur"], 牛乳: ["susu"], ミルク: ["susu"], パン: ["roti"], ご飯: ["nasi", "makan"], 米: ["beras"], 塩: ["garam"], 砂糖: ["gula"], 醤油: ["kecap"], コーヒー: ["kopi"], 紅茶: ["teh"], ジュース: ["jus"], ビール: ["bir"], 酒: ["alkohol", "sake"], お湯: ["air panas"], スプーン: ["sendok"], フォーク: ["garpu"], ナイフ: ["pisau"], 箸: ["sumpit"], 茶碗: ["mangkok"], 皿: ["piring"], コップ: ["gelas"], グラス: ["gelas"], 鍋: ["panci"], 台所: ["dapur"], キッチン: ["dapur"], 冷蔵庫: ["kulkas"], 洗濯機: ["mesin cuci"], 掃除機: ["penyedot debu"], 電子レンジ: ["microwave"], エアコン: ["ac"], 電気: ["listrik", "lampu"], ガス: ["gas"], 水道: ["air keran"], お風呂: ["kamar mandi", "mandi"], 風呂: ["mandi", "bak mandi"], トイレ: ["toilet"], シャワー: ["shower"], 石鹸: ["sabun"], タオル: ["handuk"], ハンカチ: ["sapu tangan"], ティッシュ: ["tisu"], 薬: ["obat"], 風邪: ["flu", "pilek"], 熱: ["demam", "panas"], 病気: ["penyakit", "sakit"], 怪我: ["luka", "cedera"], 入院: ["rawat inap"], 手術: ["operasi"], 歯: ["gigi"], 目: ["mata"], 耳: ["telinga"], 鼻: ["hidung"], 口: ["mulut"], 手: ["tangan"], 足: ["kaki"], 頭: ["kepala"], 顔: ["wajah"], 体: ["tubuh", "badan"], 声: ["suara"], 心: ["hati"], 血: ["darah"], 髪: ["rambut"],
  ブラジル人: ["orang brasil"], 日本人: ["orang jepang"], インドネシア人: ["orang indonesia"], ブラジル: ["brasil"], アメリカ: ["amerika"], イギリス: ["inggris"], 中国: ["cina", "china"], 韓国: ["korea"], フランス: ["prancis"], ドイツ: ["jerman"], オーストラリア: ["australia"], タイ: ["thailand"], ベトナム: ["vietnam"], フィリピン: ["filipina"], マレーシア: ["malaysia"], シンガポール: ["singapura"], インド: ["india"], イタリア: ["italia"], 何歳: ["berapa umur", "berapa usia", "umur"],
  大学生: ["mahasiswa"], 銀行員: ["pegawai bank"], 社員: ["karyawan"],
  /* Padanan yang dipakai terjemahan contoh N3, walau bukan arti harfiah pertama. */
  毎月: ["setiap bulan", "bulanan"], まいつき: ["setiap bulan", "bulanan"],
  使い方: ["cara", "menggunakan", "cara pakai"], つかいかた: ["cara", "menggunakan", "cara pakai"],
  やすい: ["mudah", "murah"], 支出: ["pengeluaran"],
  いくら: ["berapa", "berapa harganya", "berapa harga"],
  メモする: ["mencatat", "membuat memo", "membuat catatan"],
  しました: ["harganya", "harga"],


   /* Padanan tambahan contoh kosakata N3 (kata pendukung & sinonim terjemahan). */
   かかります: ["membutuhkan waktu", "uang", "ada", "dikenakan", "harus dibayar", "butuh waktu"],
   必要: ["perlu", "penting", "kebutuhan", "diperlukan", "perlunya"],
   孫: ["cucu", "cucunya"],
   長い: ["panjang", "lama"],
   自分: ["diri sendiri", "sendiri"],
   保つ: ["menjaga", "mempertahankan", "pertahankan"],
   舞台: ["panggung"],
   専門家: ["ahli", "tenaga ahli", "spesialis"],
   住民: ["warga", "penduduk", "warga setempat"],
   全員: ["semua", "seluruh", "semua orang", "semua anggota"],
   話し: ["pembicaraan", "diskusi", "pembahasan", "berbicara"],
   影響: ["dampak", "berdampak", "memengaruhi", "pengaruh"],
   弱火: ["api kecil"],
   最後: ["akhir", "terakhir", "selesai"],
   ベンチ: ["bangku"],
   場: ["tempat", "lapangan", "arena"],
   期限: ["batas waktu", "batas waktunya", "tenggat", "batas"],
   役所: ["kantor pemerintah", "kantor"],
   口座: ["rekening", "rekening bank"],
   番組: ["program", "acara"],
   競技: ["pertandingan", "cabang", "olahraga", "bertanding"],
   考え: ["pikiran", "pemikiran", "pendapat", "gagasan"],
   現場: ["lokasi", "tempat kejadian", "lapangan"],
   医療機関: ["fasilitas kesehatan", "rumah sakit", "lembaga medis"],
   区役所: ["kantor distrik", "kantor kota", "kantor"],
   出荷: ["pengiriman", "pengiriman barang", "dikirim"],
   インク: ["tinta"],
   実る: ["berbuah", "berisi", "menghasilkan panen"],
   沖: ["lepas pantai", "perairan lepas pantai"],
   王様: ["raja"],
   登場: ["muncul", "tampil", "munculnya"],
   役: ["peran", "berguna", "guna"],
   立つ: ["berdiri", "berguna", "tegak"],
   教室: ["kelas", "ruang kelas"],
   安全性: ["keselamatan", "keamanan"],
   処理する: ["memproses", "diproses", "mengolah", "menangani"],
   定める: ["menetapkan", "menentukan", "mengatur"],
   国会: ["parlemen", "parlemen jepang", "dewan perwakilan"],
   決める: ["menentukan", "memutuskan", "memilih"],
   通勤時間: ["jam berangkat kerja", "jam sibuk", "waktu berangkat kerja"],
   組む: ["membentuk", "merakit", "menggabungkan"],
   自身: ["sendiri", "diri sendiri"],
   いくつ: ["beberapa", "berapa"],
   光: ["cahaya", "sinar"],
   腕: ["kemampuan", "lengan", "tangan"],
   次第: ["segera setelah", "begitu", "setelah"],
   内容: ["isi", "konten"],
   道: ["jalan", "rute"],
   行き方: ["cara pergi", "jalan ke", "cara menuju"],
   話せる: ["bisa berbicara", "dapat berbicara", "bicara"],
   楽しむ: ["menikmati", "bersenang-senang"],
   評判: ["penilaian", "reputasi", "nama baik"],
   沿岸部: ["pesisir", "wilayah pesisir", "pantai"],
   無線: ["radio", "nirkabel"],
   読む: ["membaca", "baca"],
   残る: ["tersisa", "bertahan", "masih ada"],
   話し合い: ["pembicaraan", "diskusi", "musyawarah"],
   機: ["mesin", "kesempatan"],
   机: ["meja", "meja tulis"],
   隅: ["sudut", "pojok"],
   岸: ["tepi", "seberang", "pantai"],
   不利: ["kurang menguntungkan", "tidak diuntungkan", "merugikan"],
   印象: ["kesan", "membekas"],
   味方: ["pihak", "sekutu"],
   滅多: ["hampir tidak pernah", "jarang"],
   ハンドル: ["pegangan", "setir", "kemudi"],
   人材: ["tenaga kerja", "sumber daya manusia"],
   研究: ["penelitian", "riset", "meneliti"],
   書き方: ["cara menulis", "gaya penulisan", "penulisan"],
   容易: ["mudah", "gampang"],
   議会: ["dewan", "parlemen", "dewan perwakilan"],
   民主主義: ["demokrasi"],
   差: ["perbedaan", "selisih", "beda"],
   芝生: ["rumput", "rumput taman"],
   詩: ["puisi", "sajak"],
   作家: ["penulis", "pengarang"],
   金額: ["jumlah", "nominal", "jumlah uang"],
   プロジェクト: ["proyek"],
   詳しく: ["rinci", "secara rinci", "terperinci"],
   ページ: ["halaman"],
   通学: ["pergi ke sekolah", "ke sekolah"],
   側: ["sisi", "seberang"],
   家具: ["furnitur", "perabot"],
   深い: ["dalam", "mendalam"],
   向こう: ["seberang", "balik", "sana"],
   オーブン: ["oven"],
   身長: ["tinggi badan", "tinggi"],
   判断: ["keputusan", "penilaian", "menilai"],
   布: ["kain", "lap"],
   ボウル: ["mangkuk", "wadah"],
   送金: ["kirim uang", "mengirim uang", "transfer"],
   結ぶ: ["membuat", "menyepakati", "mengikat"],
   解約: ["mengakhiri", "membatalkan", "berhenti"],
   不安定: ["tidak stabil", "lemah", "berubah-ubah"],
   外出する: ["pergi", "keluar", "bepergian"],
   検索する: ["mencari", "menelusuri", "pencarian"],
   フォーム: ["formulir", "borang"],
   削除する: ["menghapus", "hapus", "dihapus"],
   細かい: ["detail", "kecil", "rinci"],
   部分: ["bagian", "bagian kecil"],
   会場: ["tempat acara", "tempat", "gedung"],
   器具: ["peralatan", "alat"],
   種目: ["cabang", "nomor", "jenis olahraga"],
   決勝: ["final", "babak final"],
   丁寧: ["cermat", "sopan", "teliti"],
   後半: ["babak kedua", "paruh kedua", "separuh akhir"],
   贈る: ["memberikan", "menghadiahkan", "memberi"],
   栽培: ["budidaya", "menanam", "pembudidayaan"],
   育てる: ["menanam", "membesarkan", "memelihara"],
   植える: ["menanam", "menanamkan"],
   盛ん: ["berkembang", "ramai", "maju"],
   土: ["tanah"],
   地元: ["setempat", "lokal", "daerah sendiri"],
   夕方: ["petang", "sore", "senja"],
   敷地: ["lahan", "area", "tanah"],
   屋上: ["atap", "atap gedung"],
   工事: ["konstruksi", "pekerjaan", "pembangunan"],
   観測: ["pengamatan", "mengamati", "observasi"],
   高める: ["meningkatkan", "menaikkan", "mempertinggi"],
   合わせる: ["mencocokkan", "menyesuaikan", "sesuai"],
   記述: ["menuliskan", "menggambarkan", "uraian"],
   検証する: ["menguji", "memverifikasi", "verifikasi"],
   導入する: ["menerapkan", "memperkenalkan", "mengadakan"],
   照明: ["lampu", "penerangan", "pencahayaan"],
   エネルギー: ["energi", "tenaga"],
   高さ: ["ketinggian", "tinggi"],
   斜面: ["lereng", "lereng gunung"],
   量: ["jumlah", "banyaknya", "kuantitas"],
   節水する: ["hemat air", "menghemat air", "berhemat air"],
   公正: ["adil", "jujur", "tidak memihak"],
   判決: ["putusan", "keputusan", "vonis"],
   述べる: ["menyampaikan", "mengatakan", "mengutarakan"],
   行う: ["melakukan", "mengadakan", "melaksanakan"],
   対応: ["penanganan", "tanggapan", "menangani"],
   見出し: ["judul", "kepala berita"],
   メディア: ["media", "media massa"],
   診療: ["pelayanan", "pengobatan", "pemeriksaan"],
   悪い: ["buruk", "tidak sehat", "jelek"],
   早め: ["segera", "lebih awal", "dini"],
   病室: ["kamar rawat", "ruang rawat", "kamar pasien"],
   病棟: ["bangsal", "ruang rawat"],
   場合: ["kasus", "saat", "jika", "kalau"],
   服用する: ["mengonsumsi", "meminum", "minum obat"],
   調べる: ["menyelidiki", "memeriksa", "mengecek"],
   警察官: ["polisi", "petugas polisi"],
   旅行: ["bepergian", "perjalanan", "wisata"],
   間に合う: ["sempat", "tepat waktu", "mengejar"],
   改札口: ["gerbang tiket", "pintu tiket", "gerbang"],
   海外: ["luar negeri", "luar negri"],
   申込書: ["formulir permohonan", "formulir pendaftaran", "formulir"],
   技術: ["teknologi", "teknik"],
   増やす: ["meningkatkan", "menambah", "memperbanyak"],
   加工: ["diolah", "mengolah", "pengolahan"],
   組立ライン: ["jalur perakitan", "lini perakitan"],
   発売: ["meluncurkan", "dijual", "peluncuran"],
   合う: ["sesuai", "cocok", "cocok dengan"],
   生かす: ["memanfaatkan", "menggunakan", "menghidupkan"],
   育児休暇: ["cuti pengasuhan anak", "cuti mengasuh anak", "cuti"],
   入社: ["mulai bekerja", "masuk kerja", "bergabung"],
   客室: ["kamar", "kamar tamu", "ruang tamu"],
   観光案内所: ["pusat informasi wisata", "pusat informasi", "informasi wisata"],
   案内する: ["mengarahkan", "memandu", "menunjukkan jalan"],
   回る: ["berkeliling", "mengunjungi", "berputar"],
   みそ: ["miso", "pasta kedelai"],
   裏: ["belakang", "balik", "bagian belakang"],
   豆: ["kacang", "kedelai"],
   パン: ["wajan", "panci", "roti"],
   調理器具: ["peralatan memasak", "alat masak"],
   知られる: ["dikenal", "diketahui", "terkenal"],
   生け花: ["ikebana", "merangkai bunga"],
   売れる: ["terjual", "laris"],
   直す: ["memperbaiki", "membetulkan"],
   続く: ["berlanjut", "berlangsung", "terus"],
   続ける: ["melanjutkan", "meneruskan", "terus"],
   始める: ["memulai", "mulai"],
   始まる: ["dimulai", "mulai"],
   決まる: ["diputuskan", "ditentukan", "ditetapkan"],
   変わる: ["berubah", "berganti"],
   変える: ["mengubah", "mengganti"],
   増える: ["bertambah", "meningkat"],
   減る: ["berkurang", "menurun"],
   届く: ["tiba", "sampai", "terkirim"],
   届ける: ["mengantar", "mengirim", "menyampaikan"],
   支払う: ["membayar", "bayar"],
   払い戻し: ["pengembalian uang", "refund", "pengembalian"],
   引き落とし: ["debit", "pemotongan otomatis", "potongan"],
   振り込む: ["mentransfer", "transfer", "mengirim uang"],
   受け取る: ["menerima", "terima"],
   申し込む: ["mendaftar", "mengajukan", "memesan"],
   予約する: ["memesan", "reservasi", "booking"],
   解約する: ["membatalkan", "mengakhiri", "berhenti"],
   届け出: ["laporan", "pemberitahuan", "pendaftaran"],
   手続き: ["prosedur", "urusan", "tata cara"],
   申請: ["permohonan", "pengajuan", "mengajukan"],
   許可: ["izin", "persetujuan"],
   登録: ["pendaftaran", "daftar", "terdaftar"],
   証明書: ["surat keterangan", "sertifikat", "bukti"],
   印鑑: ["cap", "stempel", "cap pribadi"],
   住民票: ["surat keterangan domisili", "keterangan domisili"],
   税金: ["pajak"],
   保険: ["asuransi"],
   年金: ["pensiun", "dana pensiun"],
   給料: ["gaji"],
   賃金: ["upah", "gaji"],
   費用: ["biaya"],
   料金: ["tarif", "biaya", "ongkos", "biaya layanan"],
   手数料: ["biaya layanan", "biaya administrasi", "biaya"],
   代金: ["harga", "uang pembayaran", "biaya"],
   残高: ["saldo", "sisa saldo"],
   支出: ["pengeluaran", "belanja"],
   収入: ["pemasukan", "pendapatan"],
   貯金: ["tabungan", "menabung"],
   借金: ["utang", "pinjaman"],
   割引: ["diskon", "potongan harga"],
   税込: ["termasuk pajak", "sudah termasuk pajak"],
   税抜: ["tanpa pajak", "belum termasuk pajak"],
   領収書: ["kuitansi", "nota", "tanda terima"],
   請求書: ["tagihan", "faktur", "invoice"],
   見積書: ["penawaran harga", "estimasi", "surat penawaran"],
   /* Token kana utuh, verba majemuk, dan padanan kontekstual N3 lanjutan. */
   つながる: ["menyebabkan", "berujung", "terhubung", "mengakibatkan"],
   うがい: ["berkumur", "kumur"],
   ほか: ["lain", "lainnya"],
   かご: ["kandang", "keranjang"],
   しょうゆ: ["kecap asin", "kecap"],
   さまざま: ["berbagai", "bermacam-macam"],
   おそれ: ["khawatir", "kekhawatiran", "takut"],
   少しずつ: ["sedikit demi sedikit", "sedikit-sedikit", "sedikit"],
   若いころ: ["ketika masih muda", "masa muda", "muda"],
   見当: ["perkiraan", "kira-kira"],
   思い出す: ["mengingat", "teringat"], 思い出した: ["teringat", "ingat"],
   取り付ける: ["memasang"], 取り入れる: ["memasukkan", "memasukan"],
   受け付ける: ["menerima"], 受け付けている: ["menerima"],
   被災者: ["korban", "korban bencana"],
   安全: ["keselamatan", "aman", "keamanan"],
   工場: ["pabrik", "pabrik kecil", "bengkel"],
   米: ["beras", "padi"],
   よく: ["baik", "saksama", "dengan baik"],
   その: ["tersebut"],
   データ: ["data"],
   迷惑: ["gangguan", "mengganggu", "terganggu", "kerugian"],
   新た: ["baru"], 新たな: ["baru"],
   支援: ["mendukung", "dukungan", "bantuan"],
   毒: ["kasihan", "racun"],
   人物: ["sosok", "tokoh", "orang"],
   中心: ["tengah", "pusat"],
   要点: ["poin", "pokok", "inti"],
   筋肉: ["otot"],
   人口: ["penduduk", "populasi"],
   職: ["pekerjaan", "jabatan", "profesi"],
   画家: ["pelukis", "seniman"],
   星: ["bintang"],
   海外: ["luar negeri"],
   駅: ["stasiun"],
   量: ["jumlah", "banyaknya", "produksi"],
   記入: ["isi", "mengisi", "menulis"],
   利用: ["menggunakan", "digunakan", "pemanfaatan"],
   適切: ["tepat", "sesuai", "layak"],
   高める: ["meningkatkan", "menaikkan"],
   手術する: ["mengoperasi", "operasi"],
   送信する: ["mengirim", "mengirimkan"],
   節水する: ["hemat air", "menghemat air"],
   分: ["menit", "porsi", "bagian", "sesuai"],
   三人分: ["tiga porsi", "porsi tiga"],
   一つ: ["satu", "setiap", "satu per satu"],
   毎年: ["setiap tahun"],
   中古: ["bekas", "barang bekas"],
   部門: ["bagian", "departemen"],
};
/* Jam & setengah jam: 九時 → pukul sembilan / jam 9, 三時半 → setengah empat / pukul 3 30. */
const numWords = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas", "dua belas"];
const MANUAL_TIME = {
  何時: ["jam berapa", "pukul berapa", "berapa"], なんじ: ["jam berapa", "pukul berapa", "berapa"],
  何分: ["menit berapa", "berapa menit"], なんぷん: ["menit berapa", "berapa menit"],
};
const hourKanaDigits = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
const hourKanji = (n) => (n < 10 ? hourKanaDigits[n] : n < 20 ? "十" + hourKanaDigits[n % 10] : hourKanaDigits[Math.floor(n / 10)] + "十" + hourKanaDigits[n % 10]);
for (let h = 1; h <= 12; h++) {
  const nw = numWords[h];
  MANUAL_TIME[hourKanji(h) + "時"] = [`pukul ${h}`, `jam ${h}`, `pukul ${nw}`, `jam ${nw}`, nw];
  const next = numWords[h + 1] ?? nw;
  MANUAL_TIME[hourKanji(h) + "時半"] = [`setengah ${next}`, `pukul ${h} 30`, `jam ${h} 30`, `pukul ${nw} 30`, `${nw} 30`];
}
const MANUAL_ORDER = [MANUAL_TIME, MANUAL, MANUAL_EXTRA];
for (const table of MANUAL_ORDER) for (const [k, kws] of Object.entries(table)) if (kws) addEntry(k, "", kws.join("/"), 0, true);

/* Sumber data kurikulum. */
const chunks = [];
for (const f of ["bab-chunk-1-to-10.json", "bab-chunk-11-to-20.json", "bab-chunk-21-to-30.json", "bab-chunk-31-to-40.json", "bab-chunk-41-to-50.json"]) {
  chunks.push(...readData(f));
}
for (const ch of chunks) for (const v of ch.vocab || []) addEntry(v.kanji, v.kana, v.meaning, 1);
const n3 = readData("n3-bunpou.json");
for (const ch of n3) for (const v of ch.vocab || []) addEntry(v.kanji, v.kana, v.meaning, 2);
for (const v of readData("kamus-kerja.json")) addEntry(v.kanji || v.kana, v.kana, v.meaning, 3);
for (const l of readData("irodori-vocab.json")) for (const v of l.vocab || []) addEntry(v.kanji, v.kana, v.meaning, 4);
for (const l of readData("practical-vocab.json")) for (const v of l.vocab || []) addEntry(v.word, v.reading, v.meaning, 5);

/* Angka + satuan: 二時 → jam/2, 十五分 → menit/15, 七月 → bulan/7, dst. */
const kanjiDigits = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
function kanjiNum(n) {
  if (n < 10) return kanjiDigits[n];
  if (n < 20) return "十" + kanjiDigits[n % 10];
  return kanjiDigits[Math.floor(n / 10)] + "十" + kanjiDigits[n % 10];
}
const units = { 時間: "jam", 時: "jam", 分: "menit", 日: "tanggal", 月: "bulan", 年: "tahun", 歳: "tahun", 円: "yen", 人: "orang", 枚: "lembar", 回: "kali", 階: "lantai", 個: "buah" };
const NUM_SATUAN = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
function indoNumberWords(n) {
  if (n <= 0) return "nol";
  if (n < 10) return NUM_SATUAN[n];
  if (n === 10) return "sepuluh";
  if (n === 11) return "sebelas";
  if (n < 20) return `${NUM_SATUAN[n % 10]} belas`;
  if (n < 100) {
    const rest = n % 10;
    return `${NUM_SATUAN[Math.floor(n / 10)]} puluh${rest ? ` ${NUM_SATUAN[rest]}` : ""}`;
  }
  if (n < 1000) {
    if (n === 100) return "seratus";
    const rest = n % 100;
    return `${NUM_SATUAN[Math.floor(n / 100)]} ratus${rest ? ` ${indoNumberWords(rest)}` : ""}`;
  }
  if (n < 1000000) {
    const rest = n % 1000;
    const head = n < 2000 ? "seribu" : `${indoNumberWords(Math.floor(n / 1000))} ribu`;
    return `${head}${rest ? ` ${indoNumberWords(rest)}` : ""}`;
  }
  if (n < 1000000000) {
    const rest = n % 1000000;
    const q = Math.floor(n / 1000000);
    const head = q === 1 ? "satu juta" : `${indoNumberWords(q)} juta`;
    return `${head}${rest ? ` ${indoNumberWords(rest)}` : ""}`;
  }
  const rest = n % 1000000000;
  const q = Math.floor(n / 1000000000);
  const head = q === 1 ? "satu miliar" : `${indoNumberWords(q)} miliar`;
  return `${head}${rest ? ` ${indoNumberWords(rest)}` : ""}`;
}
for (let n = 1; n <= 99; n++) {
  const kn = kanjiNum(n);
  const words = indoNumberWords(n);
  for (const [suffix, pre] of Object.entries(units)) {
    addEntry(kn + suffix, "", `${pre}/${n}/${words} ${pre}`, 6);
  }
  addEntry(kn, "", `${n}/${words}`, 6);
}

/* Korpus kalimat yang tampil di sesi (bank latihan, contoh grammar Minna & N3,
   segmen contoh Minna) untuk menyaring kamus. */
const bank = readData("sentence-practice.json");
let corpus = "";
for (const ch of chunks) for (const g of ch.grammar || []) for (const e of g.examples || []) corpus += stripTags(e.kanji);
for (const key of Object.keys(bank)) for (const it of bank[key]) corpus += stripTags(it.jp);
for (const ch of n3) {
  for (const g of ch.grammar || []) for (const e of g.examples || []) corpus += stripTags(e.kanji);
  // Contoh bab kosakata & pola tambahan juga tampil di sesi, jadi ikut jadi korpus.
  for (const l of ch.vocabLessons || []) for (const e of l.examples || []) corpus += stripTags(e.kanji);
  for (const p of ch.sentencePatterns || []) if (p.example) corpus += stripTags(p.example);
}
const segmentExamples = readData("minna-example-segments.json");
const collectStrings = (value, out) => {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const v of value) collectStrings(v, out);
  else if (value && typeof value === "object") for (const v of Object.values(value)) collectStrings(v, out);
  return out;
};
for (const text of collectStrings(segmentExamples, [])) corpus += stripTags(text);
corpus = corpus.replace(/[a-z-]+:/gi, "");

/* Angka besar + satuan yang muncul di korpus (千人, 一万円, 三千万円, …). */
function kanjiNumberValue(text) {
  let total = 0;
  let section = 0;
  let num = 0;
  for (const ch of text) {
    const digit = "一二三四五六七八九".indexOf(ch);
    if (digit >= 0) {
      num = digit + 1;
    } else if (ch === "十") {
      section += (num || 1) * 10;
      num = 0;
    } else if (ch === "百") {
      section += (num || 1) * 100;
      num = 0;
    } else if (ch === "千") {
      section += (num || 1) * 1000;
      num = 0;
    } else if (ch === "万") {
      total += (section + num || 1) * 10000;
      section = 0;
      num = 0;
    } else if (ch === "億") {
      total = (total + section + num || 1) * 100000000;
      section = 0;
      num = 0;
    } else {
      return 0;
    }
  }
  return total + section + num;
}
const LARGE_UNIT_LABELS = { 時間: "jam", 時: "jam", 分: "menit", 年: "tahun", 歳: "tahun", 円: "yen", 人: "orang", 月: "bulan", 日: "tanggal", 枚: "lembar", 回: "kali", 階: "lantai", 個: "buah" };
const largeNumberRe = /[一二三四五六七八九十百千万億]+(?:時間|時|分|年|歳|円|人|月|日|枚|回|階|個)/gu;
for (const match of corpus.matchAll(largeNumberRe)) {
  const rawKey = match[0];
  const unit = Object.keys(LARGE_UNIT_LABELS).find((suffix) => rawKey.endsWith(suffix));
  if (!unit) continue;
  const numberText = rawKey.slice(0, -unit.length);
  const value = kanjiNumberValue(numberText);
  if (value <= 99) continue;
  addEntry(rawKey, "", `${indoNumberWords(value)} ${LARGE_UNIT_LABELS[unit]}`, 6);
}

const KANA_RE = /[\u3040-\u30ff]/u;
function inCorpus(key) {
  if (corpus.includes(key)) return true;
  if (key.endsWith("する") && key.length >= 3 && corpus.includes(key.slice(0, -2))) return true;
  if (key.length >= 2 && KANA_RE.test(key.slice(-1)) && corpus.includes(key.slice(0, -1))) return true;
  return false;
}
function pruneKeywords(list) {
  const out = [];
  for (const kw of list) {
    if (!kw || kw.length > 26 || kw.split(" ").length > 4) continue;
    out.push(kw);
    if (out.length >= 5) break;
  }
  return out;
}

/* Kunci yang padanan hasil korpusnya terlalu panjang dan merebut kata milik kata isi lain. */
const KEYWORD_OVERRIDE = {
  までに: ["paling lambat", "sebelum"],
};
const entries = new Map();
let dropped = 0;
for (const [key, entry] of [...map.entries()].sort((a, b) => a[1].prio - b[1].prio || a[0].localeCompare(b[0]))) {
  if (!entry.manual && !inCorpus(key)) { dropped++; continue; }
  if (key.includes("|") || key.includes("\n")) continue;
  const kws = pruneKeywords(KEYWORD_OVERRIDE[key] ?? entry.kws);
  if (!kws.length) { dropped++; continue; }
  entries.set(key, kws);
}

const raw = [...entries.entries()].map(([key, kws]) => `${key}|${kws.join("|")}`).join("\n");
const header = `/* BERKAS HASIL GENERATE — jangan diedit manual.
   Sumber: scripts/generate-lesson-id-keywords.mjs
   Format: satu entri per baris, "kataJepang|arti1|arti2". */\n`;
const body = `let cache: Map<string, string[]> | null = null;\n\nconst RAW = ${JSON.stringify(raw)};\n\nexport function getLessonIdKeywords(): Map<string, string[]> {\n  if (cache) return cache;\n  const table = new Map<string, string[]>();\n  for (const line of RAW.split("\\n")) {\n    const [key, ...kws] = line.split("|");\n    if (key && kws.length) table.set(key, kws);\n  }\n  cache = table;\n  return table;\n}\n`;
const target = path.join(root, "lib", "lesson-id-keywords.ts");
fs.writeFileSync(target, header + body, "utf8");
console.log(`lexicon keys: ${entries.size} (dropped ${dropped}), raw bytes: ${raw.length}, file bytes: ${Buffer.byteLength(header + body)}`);
const extraMissing = Object.keys(MANUAL_EXTRA).filter((k) => MANUAL_EXTRA[k] && !entries.has(k));
console.log("manual extra tidak masuk (tidak ada di korpus/duplikat):", extraMissing.join(" "));
