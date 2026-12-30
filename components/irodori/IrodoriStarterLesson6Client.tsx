"use client";

import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  Utensils,
} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import JapaneseVocabularyReading from "@/components/JapaneseVocabularyReading";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import type { IrodoriStarterLesson6Data } from "@/components/irodori/data/IrodoriStarterLesson6Data";
import InFeedAd from "@/components/InFeedAd";





export default function IrodoriPemulaLessonSixClient({ data }: { data: IrodoriStarterLesson6Data }) {
  const {
    menuConversation,
    fastFoodConversation,
    chooseMealConversation,
    quantityConversation,
    canDos,
    ratingOptions,
    menuBurgers,
    sideMenu,
    drinkMenu,
    mealChoices,
    restaurantSigns,
    quizQuestions,
  } = data;

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [selectedMain, setSelectedMain] = useState("チーズバーガー");
  const [selectedDrink, setSelectedDrink] = useState("オレンジジュース");
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedStyle, setSelectedStyle] = useState("ここで");
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const progress = useIrodoriProgress();
  const ratings = progress.selfEvaluations["starter-06"] ?? {};
  const isCompleted = progress.completedLessons.includes("starter-06");

  const answeredCount = Object.keys(answers).length;
  const score = quizQuestions.filter(
    (question, index) => answers[index] === question.answer
  ).length;
  const canDosRated = canDos.every((canDo) => Boolean(ratings[canDo.id]));

  const resetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  const resetOrder = () => {
    setSelectedMain("チーズバーガー");
    setSelectedDrink("オレンジジュース");
    setSelectedSize("M");
    setSelectedStyle("ここで");
    setOrderConfirmed(false);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-7 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/irodori/starter"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[rgb(var(--fp-card-deep)/0.8)] px-4 py-2 text-xs font-semibold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"
        >
          <ArrowLeft size={15} />
          Daftar Pelajaran
        </Link>
        <span className="rounded-full border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-gold-soft)/0.1)] px-3 py-1.5 text-[10px] font-bold tracking-wider text-[rgb(var(--fp-gold-bright))]">
          PEMULA • A1
        </span>
      </div>

      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold)/0.45)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] via-[rgb(var(--fp-bg))] to-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-6 -top-10 select-none font-mincho text-[190px] leading-none text-[rgb(var(--fp-gold-soft)/0.07)]">
          店
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">
            TOPIK 03 • MAKAN DI LUAR
          </p>
          <p className="mt-5 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
            Pelajaran 6
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Saya pesan burger keju.</h1>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-bright))]">
            チーズバーガー、ください
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar membaca menu, memesan makanan, memilih hidangan bersama
            teman, menyebut jumlah pesanan, meminta perlengkapan tambahan,
            serta mengenali jenis restoran dari papan namanya.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              5 target komunikasi
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              4 dialog orisinal
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              10 soal latihan
            </span>
          </div>
        </div>
      </header>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.22em] text-[rgb(var(--fp-gold))]">
            TUJUAN PEMBELAJARAN
          </p>
          <h2 className="mt-1 text-xl font-black text-[rgb(var(--fp-gold-pale))]">
            Setelah pelajaran ini, kamu bisa...
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {canDos.map((canDo, index) => (
            <div
              key={canDo.id}
              className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--fp-gold)/0.15)] text-[10px] font-black text-[rgb(var(--fp-gold-bright))]">
                0{index + 1}
              </span>
              <p className="text-xs leading-6 text-[rgb(var(--fp-text))]">{canDo.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-soft)/0.15)] text-[rgb(var(--fp-gold-bright))]">
            <ClipboardList size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 01
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Membaca menu restoran cepat saji
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Lihat kategori menu dan perhatikan perbedaan harga satuan serta harga
          paket. Menu latihan ini fiktif, jadi harga hanya digunakan untuk
          latihan membaca informasi.
        </p>
        <IrodoriConversation
          title="Percakapan A · Melihat menu bersama teman"
          speakers={[IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.sota]}
          utterances={menuConversation}
        />

        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
                FUDE BURGER
              </p>
              <h3 className="mt-1 font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]">
                メニュー · DAFTAR MENU
              </h3>
            </div>
            <span className="rounded-lg border border-[rgb(var(--fp-gold-soft)/0.2)] bg-black/20 px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
              ¥ Yen
            </span>
          </div>
          <div className="grid gap-4 p-4 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="mb-3 text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
                BURGER
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {menuBurgers.map((item) => (
                  <article
                    key={item.jp}
                    className="rounded-xl border border-white/[0.07] bg-black/15 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--fp-card))] text-2xl">
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                          contentClassName="font-mincho text-sm font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                          kanaClassName="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-soft))]"
                          romajiClassName="mt-1 text-[10px] text-[rgb(var(--fp-gold))]"
                          translationClassName="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]"
                        >
                          {item.jp}
                        </JapaneseVocabularyReading>
                      </div>
                    </div>
                    <div className="mt-2 flex justify-between gap-2 border-t border-white/[0.06] pt-2 text-[10px]">
                      <span className="text-[rgb(var(--fp-muted))]">Satuan</span>
                      <span className="font-bold text-[rgb(var(--fp-gold-bright))]">{item.single}</span>
                    </div>
                    <div className="mt-1 flex justify-between gap-2 text-[10px]">
                      <span className="text-[rgb(var(--fp-muted))]">Paket</span>
                      <span className="font-bold text-[rgb(var(--fp-gold-bright))]">{item.set}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <p className="mb-3 text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
                  SIDE & DESSERT
                </p>
                <div className="space-y-2">
                  {sideMenu.map((item) => (
                    <div
                      key={item.jp}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/15 p-3"
                    >
                      <span className="text-2xl">{item.icon}</span>
                      <div className="min-w-0 flex-1">
                        <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                          contentClassName="font-mincho text-sm font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                          kanaClassName="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-soft))]"
                          romajiClassName="mt-1 text-[9px] text-[rgb(var(--fp-gold))]"
                          translationClassName="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]"
                        >
                          {item.jp === "ウーロン茶" ? <>ウーロン<ruby>茶<rt>ちゃ</rt></ruby></> : item.jp === "水" ? <ruby>水<rt>みず</rt></ruby> : item.jp}
                        </JapaneseVocabularyReading>
                      </div>
                      <span className="shrink-0 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
                        {item.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-3 text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
                  MINUMAN
                </p>
                <div className="space-y-2">
                  {drinkMenu.map((item) => (
                    <div
                      key={item.jp}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/15 p-3"
                    >
                      <span className="text-xl">{item.icon}</span>
                      <div className="min-w-0 flex-1">
                        <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="font-mincho text-sm font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-[9px] text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 text-[10px] text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
                      </div>
                      <span className="shrink-0 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
                        {item.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-white/[0.07] bg-black/15 px-4 py-3">
            <p className="text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
              Catatan: paket biasanya berisi burger, kentang, dan satu minuman.
              Periksa keterangan menu untuk mengetahui isi paketnya.
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
            Cara membaca harga
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
                <ruby>単品<rt>たんぴん</rt></ruby>
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
                Satuan: membeli satu makanan tanpa paket.
              </p>
            </div>
            <div className="rounded-lg bg-black/15 p-3">
              <p className="font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
                セット
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
                Paket: beberapa menu yang dijual bersama.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-accent)/0.15)] text-[rgb(var(--fp-accent))]">
            <ShoppingBag size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Memesan di restoran cepat saji
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Untuk memesan, sebutkan nama makanan lalu tambahkan ください atau
          お<ruby>願<rt>ねが</rt></ruby>いします. Ungkapan お<ruby>願<rt>ねが</rt></ruby>いします terdengar lebih sopan. Staf juga
          mungkin bertanya apakah kamu makan di tempat atau membawa pulang.
        </p>
        <IrodoriConversation
          title="Percakapan B · Memesan burger keju"
          speakers={[IRODORI_SPEAKERS.kenji, IRODORI_SPEAKERS.yui]}
          utterances={fastFoodConversation}
        />

        <div className="rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <ShoppingBag size={15} className="text-[rgb(var(--fp-gold-bright))]" />
            <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Praktik interaktif · Susun pesananmu
            </p>
          </div>
          <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Pilih burger, minuman, ukuran, dan cara menerima pesanan. Setelah
            itu, tekan tombol untuk melihat bagaimana pesananmu diucapkan.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
                Burger
              </span>
              <select
                value={selectedMain}
                onChange={(event) => {
                  setSelectedMain(event.target.value);
                  setOrderConfirmed(false);
                }}
                className="w-full rounded-xl border border-white/[0.1] bg-[rgb(var(--fp-card-deep))] px-3 py-3 text-sm text-[rgb(var(--fp-gold-pale))] outline-none focus:border-[rgb(var(--fp-gold)/0.5)]"
              >
                {menuBurgers.map((item) => (
                  <option key={item.jp} value={item.jp}>
                    {item.jp === "水" ? "水（みず）" : item.jp}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
                Minuman
              </span>
              <select
                value={selectedDrink}
                onChange={(event) => {
                  setSelectedDrink(event.target.value);
                  setOrderConfirmed(false);
                }}
                className="w-full rounded-xl border border-white/[0.1] bg-[rgb(var(--fp-card-deep))] px-3 py-3 text-sm text-[rgb(var(--fp-gold-pale))] outline-none focus:border-[rgb(var(--fp-gold)/0.5)]"
              >
                {drinkMenu.map((item) => (
                  <option key={item.jp} value={item.jp}>
                    {item.jp} ({item.reading.includes("·") ? item.reading.split("·").pop()?.trim() : item.reading})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
                Ukuran minuman
              </span>
              <select
                value={selectedSize}
                onChange={(event) => {
                  setSelectedSize(event.target.value);
                  setOrderConfirmed(false);
                }}
                className="w-full rounded-xl border border-white/[0.1] bg-[rgb(var(--fp-card-deep))] px-3 py-3 text-sm text-[rgb(var(--fp-gold-pale))] outline-none focus:border-[rgb(var(--fp-gold)/0.5)]"
              >
                <option value="S">S · Kecil</option>
                <option value="M">M · Sedang</option>
                <option value="L">L · Besar</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
                Makan di tempat atau dibawa pulang?
              </span>
              <select
                value={selectedStyle}
                onChange={(event) => {
                  setSelectedStyle(event.target.value);
                  setOrderConfirmed(false);
                }}
                className="w-full rounded-xl border border-white/[0.1] bg-[rgb(var(--fp-card-deep))] px-3 py-3 text-sm text-[rgb(var(--fp-gold-pale))] outline-none focus:border-[rgb(var(--fp-gold)/0.5)]"
              >
                <option value="ここで">ここで · Makan di tempat</option>
                <option value="テイクアウト">テイクアウト · Dibawa pulang</option>
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOrderConfirmed(true)}
              className="fude-btn px-4 py-2.5 text-xs font-bold"
            >
              Tampilkan pesanan
            </button>
            <button
              type="button"
              onClick={resetOrder}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] px-4 py-2.5 text-xs font-bold text-[rgb(var(--fp-text))] hover:border-[rgb(var(--fp-gold)/0.4)]"
            >
              <RefreshCw size={13} />
              Atur ulang
            </button>
          </div>
          {orderConfirmed && (
            <div className="mt-4 rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-black/15 p-4">
              <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
                PESANANMU
              </p>
              <p className="mt-2 font-mincho text-lg leading-8 text-[rgb(var(--fp-gold-pale))]">
                {selectedMain}のセット、お<ruby>願<rt>ねが</rt></ruby>いします。
                <br />
                {selectedDrink}、{selectedSize}サイズ、お<ruby>願<rt>ねが</rt></ruby>いします。
                <br />
                {selectedStyle === "ここで" ? <>ここで<ruby>食<rt>た</rt></ruby>べます。</> : <>テイクアウトでお<ruby>願<rt>ねが</rt></ruby>いします。</>}
              </p>
              <p className="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">
                Ini adalah contoh susunan pesanan. Coba ucapkan dengan suara
                sendiri untuk berlatih.
              </p>
            </div>
          )}
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-success)/0.15)] text-[rgb(var(--fp-success))]">
            <Utensils size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Memilih makanan bersama teman
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Gunakan pola Nにします untuk mengatakan pilihan yang sudah kamu
          tentukan. Pertanyaan 「<ruby>何<rt>なに</rt></ruby>にしますか？」 berarti “Mau pilih yang mana?”. 
        </p>
        <IrodoriConversation
          title="Percakapan C · Memilih makan siang"
          speakers={[IRODORI_SPEAKERS.akiko, IRODORI_SPEAKERS.kenji, IRODORI_SPEAKERS.yui]}
          utterances={chooseMealConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {mealChoices.map((item) => (
            <article
              key={item.jp}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <div className="flex h-16 items-center justify-center rounded-lg bg-black/15 text-3xl">
                {item.icon}
              </div>
              <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="mt-3 font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 mt-1 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
              <p className="mt-3 rounded-lg bg-black/15 px-2 py-2 font-mincho text-sm text-[rgb(var(--fp-gold-bright))]">
                <JapaneseReading allowIndexFallback romaji={item.reading + " ni shimasu."}>{item.jp}</JapaneseReading>にします。
              </p>
            </article>
          ))}
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Pola pilihan</p>
          <p className="mt-2 font-mincho text-xl text-[rgb(var(--fp-gold-pale))]">
            <ruby>何<rt>なに</rt></ruby>にしますか？
          </p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Mau pilih yang mana?</p>
          <p className="mt-3 font-mincho text-xl text-[rgb(var(--fp-gold-bright))]">
            <ruby>私<rt>わたし</rt></ruby>は、カレーにします。
          </p>
          <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Saya pilih kari.</p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-info)/0.15)] text-[rgb(var(--fp-info))]">
            <PackageCheck size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 04
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menyebut jumlah dan meminta barang tambahan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Saat memesan beberapa porsi, letakkan jumlah setelah nama makanan.
          Untuk benda yang dihitung secara umum, pelajari hitungan ひとつ、
          ふたつ, dan seterusnya. Kamu juga bisa bertanya apakah barang yang
          dibutuhkan tersedia dengan pola Nはありますか？
        </p>
        <IrodoriConversation
          title="Percakapan D · Memesan tambahan"
          speakers={[IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.kenji]}
          utterances={quantityConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { num: "1つ", reading: "ひとつ · hitotsu", meaning: "Satu" },
            { num: "2つ", reading: "ふたつ · futatsu", meaning: "Dua" },
            { num: "3つ", reading: "みっつ · mittsu", meaning: "Tiga" },
            { num: "4つ", reading: "よっつ · yottsu", meaning: "Empat" },
            { num: "5つ", reading: "いつつ · itsutsu", meaning: "Lima" },
            { num: "6つ", reading: "むっつ · muttsu", meaning: "Enam" },
            { num: "7つ", reading: "ななつ · nanatsu", meaning: "Tujuh" },
            { num: "8つ", reading: "やっつ · yattsu", meaning: "Delapan" },
            { num: "9つ", reading: "ここのつ · kokonotsu", meaning: "Sembilan" },
            { num: "いくつ", reading: "ikutsu", meaning: "Berapa?" },
          ].map((item) => (
            <article
              key={item.num}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <div>
                <JapaneseVocabularyReading
                  reading={item.reading}
                  meaning={item.meaning}
                  contentClassName="font-mincho text-lg font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-1 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.num}
                </JapaneseVocabularyReading>
              </div>
            </article>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              MEMESAN JUMLAH
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              <ruby>唐揚<rt>からあ</rt></ruby>げ、ふたつください。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
              Dua porsi karaage, tolong.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
              MEMINTA BARANG
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              <ruby>取<rt>と</rt></ruby>り<ruby>皿<rt>ざら</rt></ruby>、ありますか？
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
              Apakah ada piring kecil?
            </p>
          </article>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">Kosakata barang tambahan</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {[
              { jp: <><ruby>取<rt>と</rt></ruby>り<ruby>皿<rt>ざら</rt></ruby></>, reading: "torizara", meaning: "Piring kecil" },
              { jp: "スプーン", reading: "supuun", meaning: "Sendok" },
              { jp: "フォーク", reading: "fooku", meaning: "Garpu" },
              { jp: <ruby>箸<rt>はし</rt></ruby>, reading: "hashi", meaning: "Sumpit" },
              { jp: "ケチャップ", reading: "kechappu", meaning: "Saus tomat" },
              { jp: "マヨネーズ", reading: "mayoneezu", meaning: "Mayones" },
            ].map((item) => (
              <div
                key={item.reading}
                className="flex items-center justify-between gap-3 rounded-lg bg-black/15 px-3 py-2"
              >
                <div>
                  <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                    contentClassName="font-mincho text-sm leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                    kanaClassName="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-soft))]"
                    romajiClassName="mt-1 text-[9px] text-[rgb(var(--fp-gold))]"
                    translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]"
                  >
                    {item.jp}
                  </JapaneseVocabularyReading>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-bright)/0.15)] text-[rgb(var(--fp-gold-pale))]">
            <MapPin size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 05
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Mengenali papan nama restoran
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Papan nama di depan toko sering memakai nama hidangan sebagai petunjuk.
          Perhatikan kata yang paling besar, lalu cocokkan dengan jenis makanan
          yang biasanya tersedia.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {restaurantSigns.map((item, index) => (
            <article
              key={item.sign}
              className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]"
            >
              <div className="flex h-28 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-card))] to-[rgb(var(--fp-card-deep))] p-3">
                <div className="flex h-20 w-full items-center justify-center rounded-lg border-2 border-[rgb(var(--fp-gold-bright)/0.45)] bg-[rgb(var(--fp-gold-pale))] px-2 shadow-lg">
                  <span className="font-mincho text-xl font-black tracking-wider text-[rgb(var(--fp-card-deep))]">
                    {item.sign === "焼肉" ? <ruby>焼肉<rt className="text-[0.5em]">やきにく</rt></ruby> : item.sign}
                  </span>
                </div>
              </div>
              <div className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
                    SIGNBOARD 0{index + 1}
                  </span>
                  <span className="text-xl">{item.icon}</span>
                </div>
                <JapaneseVocabularyReading
                  reading={item.reading}
                  meaning={item.meaning}
                  contentClassName="mt-2 font-mincho text-base font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]"
                >
                  {item.sign}
                </JapaneseVocabularyReading>
                <p className="mt-2 text-xs text-[rgb(var(--fp-muted))]">
                  Petunjuk: {item.clue}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            CATATAN TATA BAHASA
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Pola penting Pelajaran 6
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              01 · MEMESAN SESUATU
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              N、ください / お<ruby>願<rt>ねが</rt></ruby>いします
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              チーズバーガー、ください。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Sebutkan nama barang, lalu tambahkan ください. お<ruby>願<rt>ねが</rt></ruby>いします
              terdengar lebih sopan karena berupa permintaan kepada orang lain.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              02 · MENENTUKAN PILIHAN
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              Nにします
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>私<rt>わたし</rt></ruby>は、カレーにします。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Partikel に digunakan bersama します untuk menyatakan pilihan
              atau keputusan. <ruby>何<rt>なに</rt></ruby>にしますか berarti “Mau pilih yang mana?”.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              03 · MENGHITUNG BARANG
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              N + ひとつ / ふたつ…
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              ポテト、ふたつください。
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Jumlah disebut setelah nama makanan. Untuk hitungan benda umum,
              gunakan ひとつ、ふたつ、みっつ, bukan いち、に、さん.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]">
              04 · BERTANYA KETERSEDIAAN
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              N（は）ありますか？
            </p>
            <p className="mt-1 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>水<rt>みず</rt></ruby>はありますか？
            </p>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Gunakan untuk menanyakan apakah suatu barang tersedia. Dalam
              percakapan, partikel は kadang dihilangkan.
            </p>
          </article>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            KATA-KATA KANJI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Tiga kata kanji dari pelajaran ini
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { jp: <ruby>魚<rt>さかな</rt></ruby>, reading: "sakana", meaning: "Ikan" },
            { jp: <ruby>肉<rt>にく</rt></ruby>, reading: "niku", meaning: "Daging" },
            { jp: <><ruby>好<rt>す</rt></ruby>き</>, reading: "suki", meaning: "Suka" },
          ].map((item) => (
            <article
              key={item.reading}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <JapaneseVocabularyReading reading={item.reading} meaning={item.meaning}
                  contentClassName="font-mincho text-2xl font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 mt-2 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseVocabularyReading>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            TIPS KEHIDUPAN DI JEPANG
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Kebiasaan memesan makanan
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Memilih paket burger
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Banyak restoran cepat saji menawarkan paket berisi makanan utama,
              kentang, dan minuman. Isi paket dapat berbeda, jadi perhatikan
              tulisan pada menu sebelum memesan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Makan di tempat atau dibawa pulang
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Staf dapat bertanya 「こちらでおめしあがりですか？」.
              Jawab ここで jika makan di tempat, atau テイクアウトで
              jika ingin membawa pesanan pulang.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Mesin tiket makanan
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Sebagian tempat makan menggunakan mesin untuk membeli tiket
              pesanan. Pilih menu pada layar atau tombol, simpan tiketnya,
              lalu ikuti petunjuk untuk menerima makanan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Meminta barang tambahan
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Bila membutuhkan sendok, sumpit, atau piring kecil, panggil staf
              dengan sopan menggunakan すみません lalu sampaikan permintaanmu.
            </p>
          </article>
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            LATIHAN SITUASI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Periksa pemahamanmu
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Pilih jawaban terbaik untuk setiap pertanyaan. Semua nomor harus
            dijawab sebelum hasil dapat diperiksa.
          </p>
        </div>
        <div className="space-y-3">
          {quizQuestions.map((question, index) => {
            const selectedAnswer = answers[index];
            const isCorrect = selectedAnswer === question.answer;

            return (
              <article
                key={index}
                className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
              >
                <p className="text-[9px] font-black tracking-[0.16em] text-[rgb(var(--fp-gold))]">
                  SOAL {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-2 text-sm font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]">
                  <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading>
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {question.options.map((option) => {
                    const selected = selectedAnswer === option.key;
                    const correct = option.key === question.answer;

                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          if (quizSubmitted) return;
                          setAnswers((current) => ({
                            ...current,
                            [index]: option.key,
                          }));
                        }}
                        disabled={quizSubmitted}
                        className={
                          "w-full rounded-lg border px-3 py-2.5 text-left text-xs transition-colors " +
                          (quizSubmitted && correct
                            ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200"
                            : quizSubmitted && selected
                              ? "border-red-400/50 bg-red-400/10 text-red-200"
                              : selected
                                ? "border-[rgb(var(--fp-gold)/0.6)] bg-[rgb(var(--fp-gold)/0.1)] text-[rgb(var(--fp-gold-pale))]"
                                : "border-white/[0.07] bg-black/15 text-[rgb(var(--fp-muted))] hover:border-white/20")
                        }
                      >
                        <span className="mr-2 inline-block w-4 text-center">
                          {quizSubmitted && correct ? "✓" : selected ? "●" : "○"}
                        </span>
                        <span className="font-mincho text-sm [&_rt]:text-[0.65em] [&_rt]:text-[rgb(var(--fp-gold-soft))]">
                          <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                    <span
                      className={
                        "mr-1 font-bold " +
                        (isCorrect ? "text-emerald-300" : "text-[rgb(var(--fp-accent))]")
                      }
                    >
                      {isCorrect ? "Benar." : "Belum tepat."}
                    </span>
                    <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.explanation}</JapaneseReading>
                  </p>
                )}
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">
            {quizSubmitted
              ? "Hasil latihan: " + score + " dari " + quizQuestions.length + " benar."
              : answeredCount + " dari " + quizQuestions.length + " pertanyaan dijawab."}
          </p>
          {quizSubmitted ? (
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] hover:bg-[rgb(var(--fp-gold)/0.1)]"
            >
              <RefreshCw size={13} />
              Ulangi latihan
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setQuizSubmitted(true)}
              disabled={answeredCount !== quizQuestions.length}
              className="fude-btn px-4 py-2 text-xs font-bold"
            >
              Periksa jawaban
            </button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-[rgb(var(--fp-gold)/0.25)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-bg))] p-5 md:p-6">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={18} className="text-[rgb(var(--fp-gold-bright))]" />
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
            CEK TARGET KOMUNIKASI
          </p>
        </div>
        <h2 className="mt-2 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
          Coba nilai kemampuanmu
        </h2>
        <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-text))]">
          Nilai kemampuanmu setelah mencoba menu, dialog, praktik pesanan,
          dan latihan membaca papan nama. ★☆☆ berarti sudah bisa tetapi
          masih perlu latihan, ★★☆ berarti sudah bisa, dan ★★★ berarti
          bisa dengan baik. Penilaian ini membantu melihat kemampuan komunikasi yang masih perlu dilatih.
        </p>
        <div className="mt-4 space-y-3">
          {canDos.map((canDo, index) => (
            <div
              key={canDo.id}
              className="rounded-xl border border-white/[0.07] bg-black/15 p-3"
            >
              <p className="text-xs font-semibold leading-5 text-[rgb(var(--fp-gold-pale))]">
                <span className="mr-2 text-[rgb(var(--fp-gold-bright))]">0{index + 1}</span>
                {canDo.text}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ratingOptions.map((option) => {
                  const selected = ratings[canDo.id] === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        const nextRatings = {
                          ...ratings,
                          [canDo.id]: option.value,
                        };
                        saveIrodoriSelfEvaluation("starter-06", nextRatings);
                      }}
                      className={
                        "rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors " +
                        (selected
                          ? "border-[rgb(var(--fp-gold-soft)/0.6)] bg-[rgb(var(--fp-gold)/0.15)] text-[rgb(var(--fp-gold-pale))]"
                          : "border-white/[0.08] bg-[rgb(var(--fp-card-deep))] text-[rgb(var(--fp-muted))] hover:border-white/20 hover:text-[rgb(var(--fp-gold-pale))]")
                      }
                    >
                      <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{option.label}</JapaneseReading>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {isCompleted ? (
            <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-bold text-emerald-200">
              <CheckCircle2 size={15} />
              Pelajaran selesai
            </span>
          ) : (
            <button
              type="button"
              onClick={() => completeIrodoriLesson("starter-06")}
              disabled={!quizSubmitted || !orderConfirmed || !canDosRated}
              className="fude-btn inline-flex items-center gap-2 px-4 py-3 text-xs font-bold"
            >
              <CheckCircle2 size={15} />
              Tandai pelajaran selesai
            </button>
          )}

          <Link
            href="/irodori/starter"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-[rgb(var(--fp-text))] transition-colors hover:border-[rgb(var(--fp-gold)/0.4)] hover:text-[rgb(var(--fp-gold-pale))]"
          >
            Daftar pelajaran
            <ArrowLeft size={15} className="rotate-180" />
          </Link>
        </div>
        {!quizSubmitted || !orderConfirmed || !canDosRated ? (
          <p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
            Selesaikan kuis, susun satu pesanan, dan isi kelima penilaian
            target komunikasi untuk menyelesaikan pelajaran.
          </p>
        ) : null}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
        Materi dan dialog contoh disusun orisinal oleh Fude sebagai latihan
        komunikasi tingkat pemula.
      </p>
    </main>
  );

}
