// Skenario latihan terjemahan bab 72 (Kosakata N3 14).

const v = (kanji, kana, meaning) => ({ kanji, kana, meaning });
const q = (patternKey, prompt, answer, kana, a, b) => ({
  patternKey,
  prompt,
  answer,
  kana,
  keyVocab: [a, b],
});

export const bankInfo = {
  bab: 72,
  level: "N3",
  title: "Kosakata N3 14: Perdagangan, Pembayaran, dan Layanan",
  patterns: [
    { key: "lesson-0", label: "Tarif, biaya layanan, dan transaksi", grammarIndex: 0 },
    { key: "lesson-1", label: "Tagihan, kontrak, dan kualitas layanan", grammarIndex: 1 },
    { key: "lesson-2", label: "Pembelian, pengiriman, dan pengembalian", grammarIndex: 2 },
    { key: "lesson-3", label: "Permohonan dan administrasi", grammarIndex: 3 },
    { key: "lesson-4", label: "Transfer dan transaksi", grammarIndex: 4 },
    { key: "lesson-5", label: "Penghentian dan pengelolaan kegiatan", grammarIndex: 5 },
  ],
};

const questions = [
  q("lesson-0", "Selain tarif, dikenakan biaya layanan tambahan.", "料金のほかに、手数料がかかる。", "りょうきんのほかに、てすうりょうがかかる。", v("料金", "りょうきん", "tarif"), v("手数料", "てすうりょう", "biaya layanan")),
  q("lesson-0", "Dia membayar harga barang lalu mencatat pengeluarannya.", "品物の代金を払い、その支出を記録した。", "しなもののだいきんをはらい、そのししゅつをきろくした。", v("代金", "だいきん", "harga barang"), v("支出", "ししゅつ", "pengeluaran")),
  q("lesson-0", "Dia memastikan saldo rekening banknya.", "彼は銀行の口座の残高を確かめた。", "かれはぎんこうのこうざのざんだかをたしかめた。", v("口座", "こうざ", "rekening"), v("残高", "ざんだか", "saldo")),

  q("lesson-1", "Perusahaan mengirim tagihan sesuai isi kontrak.", "会社は契約の内容に沿って請求書を送った。", "かいしゃはけいやくのないようにそってせいきゅうしょをおくった。", v("契約", "けいやく", "kontrak"), v("請求", "せいきゅう", "tagihan")),
  q("lesson-1", "Karena kualitasnya bagus, persediaan di toko cepat berkurang.", "品質がいいので、店の在庫がすぐに減った。", "ひんしつがいいので、みせのざいこがすぐにへった。", v("品質", "ひんしつ", "kualitas"), v("在庫", "ざいこ", "persediaan")),
  q("lesson-1", "Toko-toko mengiklankan produk baru dan bersaing ketat.", "店は新製品を宣伝し、激しく競争している。", "みせはしんせいひんをせんでんし、はげしくきょうそうしている。", v("宣伝する", "せんでんする", "mengiklankan"), v("競争する", "きょうそうする", "bersaing")),

  q("lesson-2", "Jika membeli barang lewat internet, barang dikirim pada hari berikutnya.", "ネットで商品を購入すると、翌日に発送される。", "ねっとでしょうひんをこうにゅうすると、よくじつにはっそうされる。", v("購入する", "こうにゅうする", "membeli"), v("発送する", "はっそうする", "mengirim barang")),
  q("lesson-2", "Setelah mengembalikan barang yang rusak, uangnya dikembalikan.", "壊れた商品を返品したら、代金が返金された。", "こわれたしょうひんをへんぴんしたら、だいきんがへんきんされた。", v("返品する", "へんぴんする", "mengembalikan barang"), v("返金する", "へんきんする", "mengembalikan uang")),
  q("lesson-2", "Sebelum mengembalikan buku yang dipinjam dari perpustakaan, dia membeli buku yang sama.", "図書館で借りた本を返却する前に、同じ本を購入した。", "としょかんでかりたほんをへんきゃくするまえに、おなじほんをこうにゅうした。", v("返却する", "へんきゃくする", "mengembalikan pinjaman"), v("購入する", "こうにゅうする", "membeli")),

  q("lesson-3", "Ketika dia mengajukan permohonan paspor, loket langsung menerimanya.", "彼がパスポートの申請を出すと、窓口がすぐ受け付けた。", "かれがぱすぽーとのしんせいをだすと、まどぐちがすぐうけつけた。", v("申請する", "しんせいする", "mengajukan permohonan"), v("受け付ける", "うけつける", "menerima permohonan")),
  q("lesson-3", "Dia melaporkan perubahan alamat lalu memperbarui kartunya.", "住所の変更を届け出て、カードを更新した。", "じゅうしょのへんこうをとどけでて、かーどをこうしんした。", v("届け出る", "とどけでる", "melaporkan"), v("更新する", "こうしんする", "memperbarui")),
  q("lesson-3", "Dia membatalkan reservasi lalu mengakhiri kontraknya.", "彼は予約を取り消し、契約を解約した。", "かれはよやくをとりけし、けいやくをかいやくした。", v("取り消す", "とりけす", "membatalkan"), v("解約する", "かいやくする", "mengakhiri kontrak")),

  q("lesson-4", "Untuk transaksi itu, dia mentransfer uang ke rekening toko.", "その取引のために、店の口座にお金を振り込んだ。", "そのとりひきのために、みせのこうざにおかねをふりこんだ。", v("取引", "とりひき", "transaksi"), v("振り込む", "ふりこむ", "mentransfer")),
  q("lesson-4", "Biaya bulanan didebit dari rekening, sedangkan uang sewa ditransfer sendiri.", "毎月の料金は口座から引き落とされ、家賃は自分で振り込む。", "まいつきのりょうきんはこうざからひきおとされ、やちんはじぶんでふりこむ。", v("引き落とす", "ひきおとす", "mendebit"), v("振り込む", "ふりこむ", "mentransfer")),

  q("lesson-5", "Karena hujan, penyelenggara mengamankan tempat, tetapi membatalkan acaranya.", "雨のため、主催者は会場を確保したが、イベントを中止した。", "あめのため、しゅさいしゃはかいじょうをかくほしたが、いべんとをちゅうしした。", v("確保する", "かくほする", "mengamankan"), v("中止する", "ちゅうしする", "membatalkan")),
  q("lesson-5", "Dia berhenti memboroskan uang lalu memulai kembali pekerjaannya.", "彼はお金を浪費するのをやめ、仕事を再開した。", "かれはおかねをろうひするのをやめ、しごとをさいかいした。", v("浪費する", "ろうひする", "memboroskan"), v("再開する", "さいかいする", "memulai kembali")),
];

export { questions };