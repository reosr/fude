"use client";

import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  RefreshCw,
  Users,
} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import IrodoriVocabularyAudioButton from "@/components/IrodoriVocabularyAudioButton";
import { formatGrammarNotation } from "@/lib/japanese-text";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import type { IrodoriStarterLesson4Data } from "@/components/irodori/data/IrodoriStarterLesson4Data";
import InFeedAd from "@/components/InFeedAd";



function optionWithoutFurigana(term: string) {
  if (term === "名古屋の住んでいます") {
    return <><ruby>名古屋<rt>なごや</rt></ruby>の<ruby>住<rt>す</rt></ruby>んでいます</>;
  }
  if (term === "名古屋と住んでいます") {
    return <><ruby>名古屋<rt>なごや</rt></ruby>と<ruby>住<rt>す</rt></ruby>んでいます</>;
  }
  return term;
}

function renderJapaneseTerm(term: string) {
  switch (term) {
    case "妹":
      return <ruby>妹<rt>いもうと</rt></ruby>;
    case "姉":
      return <ruby>姉<rt>あね</rt></ruby>;
    case "兄":
      return <ruby>兄<rt>あに</rt></ruby>;
    case "二十歳（はたち）":
      return <><ruby>二十歳<rt>はたち</rt></ruby></>;
    case "二十歳（にじゅっさい）":
      return <><ruby>二十歳<rt>にじゅっさい</rt></ruby></>;
    case "二十日（はつか）":
      return <><ruby>二十日<rt>はつか</rt></ruby></>;
    case "どこに住んでいますか？":
      return <>どこに<ruby>住<rt>す</rt></ruby>んでいますか？</>;
    case "何歳ですか？":
      return <><ruby>何歳<rt>なんさい</rt></ruby>ですか？</>;
    case "名古屋に住んでいます":
      return <><ruby>名古屋<rt>なごや</rt></ruby>に<ruby>住<rt>す</rt></ruby>んでいます</>;
    case "名古屋の住んでいます":
    case "名古屋と住んでいます":
      return optionWithoutFurigana(term);
    case "私の母です":
      return <><ruby>私<rt>わたし</rt></ruby>の<ruby>母<rt>はは</rt></ruby>です</>;
    case "母と私ですか":
      return <><ruby>母<rt>はは</rt></ruby>と<ruby>私<rt>わたし</rt></ruby>ですか</>;
    case "母に住んでいます":
      return <><ruby>母<rt>はは</rt></ruby>に<ruby>住<rt>す</rt></ruby>んでいます</>;
    case "ジョンは何歳ですか":
      return <>ジョンは<ruby>何歳<rt>なんさい</rt></ruby>ですか</>;
    case "海":
      return <ruby>海<rt>うみ</rt></ruby>;
    default:
      return term;
  }
}

export default function IrodoriPemulaLessonFourClient({ data }: { data: IrodoriStarterLesson4Data }) {
  const {
    familyConversation,
    ageResidenceConversation,
    photoConversation,
    canDos,
    ratingOptions,
    ageExamples,
    quizQuestions,
  } = data;

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const progress = useIrodoriProgress();
  const ratings = progress.selfEvaluations["starter-04"] ?? {};
  const isCompleted = progress.completedLessons.includes("starter-04");

  const answeredCount = Object.keys(answers).length;
  const score = quizQuestions.filter(
    (question, index) => answers[index] === question.answer
  ).length;

  const resetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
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
          住
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">
            TOPIK 02 • TENTANG DIRI SENDIRI
          </p>
          <p className="mt-5 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
            Pelajaran 4
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Saya tinggal di Tokyo.</h1>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-bright))]">
            <ruby>東京<rt>とうきょう</rt></ruby>に<ruby>住<rt>す</rt></ruby>んでいます
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar memahami perkenalan keluarga, bertanya tentang usia dan
            tempat tinggal, membicarakan orang dalam foto, serta membaca
            unggahan singkat dengan bantuan gambar.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              4 target komunikasi
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              3 dialog orisinal
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              8 latihan situasi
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
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-accent)/0.15)] text-[rgb(var(--fp-accent))]">
            <Users size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 01
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Mengenali anggota keluarga
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Saat seseorang memperkenalkan keluarganya, dengarkan kata yang
          digunakan untuk setiap anggota keluarga. Ungkapan 「A と B」 dapat
          menghubungkan dua anggota keluarga dalam satu kalimat.
        </p>
        <IrodoriConversation
          title="Percakapan A · Melihat foto keluarga"
          speakers={[IRODORI_SPEAKERS.sota, IRODORI_SPEAKERS.yui]}
          utterances={familyConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { jp: <ruby>父<rt>ちち</rt></ruby>, reading: "chichi", meaning: "Ayah saya" },
            { jp: <ruby>母<rt>はは</rt></ruby>, reading: "haha", meaning: "Ibu saya" },
            { jp: <ruby>兄<rt>あに</rt></ruby>, reading: "ani", meaning: "Kakak laki-laki saya" },
            { jp: <ruby>姉<rt>あね</rt></ruby>, reading: "ane", meaning: "Kakak perempuan saya" },
            { jp: <ruby>弟<rt>おとうと</rt></ruby>, reading: "otouto", meaning: "Adik laki-laki saya" },
            { jp: <ruby>妹<rt>いもうと</rt></ruby>, reading: "imouto", meaning: "Adik perempuan saya" },
            { jp: <ruby>夫<rt>おっと</rt></ruby>, reading: "otto", meaning: "Suami" },
            { jp: <ruby>妻<rt>つま</rt></ruby>, reading: "tsuma", meaning: "Istri" },
            { jp: <ruby>子ども<rt>こども</rt></ruby>, reading: "kodomo", meaning: "Anak" },
          ].map((item) => (
            <article
              key={item.reading}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3"
            >
              <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-xl font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 mt-1 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseReading>
            </article>
          ))}
        </div>
        <p className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-3 text-xs leading-6 text-[rgb(var(--fp-muted))]">
          <span className="font-bold text-[rgb(var(--fp-gold-bright))]">Catatan:</span>{" "}
          kata seperti <ruby>父<rt>ちち</rt></ruby> dan <ruby>母<rt>はは</rt></ruby> biasanya digunakan saat menyebut keluarga
          sendiri. Saat menyebut keluarga orang lain dengan sopan, kamu dapat
          mendengar お<ruby>父<rt>とう</rt></ruby>さん dan お<ruby>母<rt>かあ</rt></ruby>さん.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-info)/0.15)] text-[rgb(var(--fp-info))]">
            <MapPin size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Bertanya tentang usia dan tempat tinggal
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Dua pertanyaan sederhana yang sering muncul saat berbincang adalah
          <ruby>何歳<rt>なんさい</rt></ruby>ですか？ untuk menanyakan usia dan
          どこに<ruby>住<rt>す</rt></ruby>んでいますか？ untuk menanyakan tempat tinggal.
        </p>
        <IrodoriConversation
          title="Percakapan A · Usia dan tempat tinggal"
          speakers={[IRODORI_SPEAKERS.akiko, IRODORI_SPEAKERS.kenji]}
          utterances={ageResidenceConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">
              MENANYAKAN USIA
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              <ruby>何歳<rt>なんさい</rt></ruby>ですか？
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
              Berapa usia Anda?
            </p>
            <p className="mt-3 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              おいくつですか？
            </p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
              Bentuk pertanyaan yang lebih sopan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">
              MENANYAKAN TEMPAT TINGGAL
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              どこに<ruby>住<rt>す</rt></ruby>んでいますか？
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
              Kamu tinggal di mana?
            </p>
            <p className="mt-3 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>東京<rt>とうきょう</rt></ruby>に<ruby>住<rt>す</rt></ruby>んでいます。
            </p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
              Saya tinggal di Tokyo.
            </p>
          </article>
        </div>

        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-[rgb(var(--fp-card-deep))] p-4">
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
            CARA MENYEBUT USIA
          </p>
          <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Beberapa angka memiliki bacaan khusus saat diikuti
            <ruby>歳<rt>さい</rt></ruby>. Perhatikan contoh berikut.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {ageExamples.map((item) => (
              <div
                key={item.age}
                className="rounded-lg border border-white/[0.06] bg-black/15 p-3"
              >
                <p className="font-mincho text-lg font-bold text-[rgb(var(--fp-gold-pale))]">
                  {item.age === "20" ? (
                    <ruby>二十歳<rt>はたち</rt></ruby>
                  ) : (
                    <>{item.age}<ruby>歳<rt>さい</rt></ruby></>
                  )}
                </p>
                <p className="mt-1 text-[10px] text-[rgb(var(--fp-gold-bright))]">
                  {item.reading}
                </p>
                <p className="mt-0.5 text-[9px] italic text-[rgb(var(--fp-muted))]">
                  <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{formatGrammarNotation(item.note)}</JapaneseReading>
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
            Khusus untuk latihan, gunakan usia tokoh fiktif. Kamu tidak perlu
            membagikan usia atau informasi tempat tinggalmu yang sebenarnya.
          </p>
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-soft)/0.15)] text-[rgb(var(--fp-gold-pale))]">
            <Heart size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Bertanya tentang orang dalam foto
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Saat melihat foto bersama teman, kamu dapat bertanya 「これ、だれですか？」
          (Ini siapa?). Jawaban dapat menyebut hubungan orang tersebut dengan
          pemilik foto.
        </p>
        <IrodoriConversation
          title="Percakapan A · Melihat foto"
          speakers={[IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.sota]}
          utterances={photoConversation}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-2xl">👩</p>
            <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>私<rt>わたし</rt></ruby>の<ruby>母<rt>はは</rt></ruby>です。
            </p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Ini ibu saya.</p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-2xl">🧒</p>
            <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              <ruby>姉<rt>あね</rt></ruby>の<ruby>子<rt>こ</rt></ruby>どもです。
            </p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Ini anak kakak perempuan saya.</p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-2xl">🐶</p>
            <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-bright))]">
              ペットのジョンです。
            </p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Ini John, hewan peliharaan saya.</p>
          </article>
        </div>
        <p className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-3 text-xs leading-6 text-[rgb(var(--fp-muted))]">
          <span className="font-bold text-[rgb(var(--fp-gold-bright))]">Pola の:</span>{" "}
          私の母 berarti ibu saya, sedangkan 姉の子ども berarti anak kakak
          perempuan saya. Partikel の menunjukkan hubungan antara dua kata benda.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-success-border)/0.15)] text-[rgb(var(--fp-success))]">
            <MessageCircle size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 04
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Membaca unggahan singkat
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Baca kalimat pendek pada unggahan, lalu gunakan petunjuk ilustrasi
          untuk memahami topiknya. Tidak semua detail harus dimengerti untuk
          menangkap isi utama.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
            <div className="flex items-center gap-3 border-b border-white/[0.06] p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgb(var(--fp-gold)/0.15)] text-lg">🌸</span>
              <div>
                <p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">sakura_days</p>
                <p className="text-[9px] text-[rgb(var(--fp-muted))]">Unggahan teman · 2 jam lalu</p>
              </div>
            </div>
            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-info-card))] to-[rgb(var(--fp-muted))] text-5xl">
              🌊 ☀️
            </div>
            <div className="p-4">
              <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
                <ruby>友達<rt>ともだち</rt></ruby>と<ruby>海<rt>うみ</rt></ruby>！
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-text))]">
                お<ruby>天気<rt>てんき</rt></ruby>、<ruby>最高<rt>さいこう</rt></ruby>！
              </p>
              <p className="mt-3 text-[10px] text-[rgb(var(--fp-muted))]">
                Petunjuk ilustrasi: beberapa teman sedang berfoto di pantai.
              </p>
            </div>
          </article>
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
            <div className="flex items-center gap-3 border-b border-white/[0.06] p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgb(var(--fp-gold)/0.15)] text-lg">🐾</span>
              <div>
                <p className="text-xs font-bold text-[rgb(var(--fp-gold-pale))]">ken_photo</p>
                <p className="text-[9px] text-[rgb(var(--fp-muted))]">Unggahan teman · Kemarin</p>
              </div>
            </div>
            <div className="flex h-36 items-center justify-center bg-gradient-to-br from-[rgb(var(--fp-dim))] to-[rgb(var(--fp-gold-soft))] text-5xl">
              🐕 🌳
            </div>
            <div className="p-4">
              <p className="font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
                ペットのポチです。
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-text))]">
                かわいいですね！
              </p>
              <p className="mt-3 text-[10px] text-[rgb(var(--fp-muted))]">
                Petunjuk ilustrasi: seekor anjing sedang duduk di taman.
              </p>
            </div>
          </article>
        </div>
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-3 text-xs leading-6 text-[rgb(var(--fp-muted))]">
          <span className="font-bold text-[rgb(var(--fp-gold-bright))]">Strategi membaca:</span>{" "}
          perhatikan nama akun, kata yang berulang, dan ilustrasi. Kata
          <ruby>海<rt>うみ</rt></ruby> berarti laut; ペット berarti hewan peliharaan.
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            PRAKTIK SITUASI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Keluarga, usia, foto, dan unggahan
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Jawab semua pertanyaan berdasarkan materi. Beberapa pilihan
            menampilkan kanji dengan furigana agar mudah dibaca.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {quizQuestions.map((question, index) => (
            <article
              key={index}
              className="rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <p className="text-[9px] font-black tracking-widest text-[rgb(var(--fp-gold))]">
                LATIHAN 0{index + 1}
              </p>
              <p className="mt-3 text-xs font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]">
                <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading>
              </p>
              {question.term && (
                <p className="mt-3 rounded-lg border border-[rgb(var(--fp-gold)/0.2)] bg-black/15 px-3 py-2 text-center font-mincho text-xl text-[rgb(var(--fp-gold-bright))] [&_rt]:text-[0.65em]">
                  {renderJapaneseTerm(question.term)}
                </p>
              )}
              <div className="mt-3 space-y-2">
                {question.options.map((option) => {
                  const selected = answers[index] === option;
                  const correct = option === question.answer;

                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        if (quizSubmitted) return;
                        setAnswers((current) => ({
                          ...current,
                          [index]: option,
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
                        {renderJapaneseTerm(option)}
                      </span>
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && (
                <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                  {index === 0 ? (
                    <>
                      と adalah partikel yang menghubungkan kata benda dengan arti “dan”.
                    </>
                  ) : index === 1 ? (
                    <>
                      <ruby>妹<rt>いもうと</rt></ruby> berarti adik perempuan.
                    </>
                  ) : index === 2 ? (
                    <>
                      <ruby>二十歳<rt>はたち</rt></ruby> adalah bacaan khusus untuk usia 20 tahun.
                    </>
                  ) : index === 3 ? (
                    <>
                      どこに<ruby>住<rt>す</rt></ruby>んでいますか？ digunakan untuk menanyakan tempat tinggal.
                    </>
                  ) : index === 4 ? (
                    <>
                      Gunakan partikel に setelah nama tempat sebelum
                      <ruby>住<rt>す</rt></ruby>んでいます.
                    </>
                  ) : index === 5 ? (
                    <>
                      の menunjukkan hubungan antara dua kata benda.
                      <ruby>私<rt>わたし</rt></ruby>の<ruby>母<rt>はは</rt></ruby> berarti ibu saya.
                    </>
                  ) : index === 6 ? (
                    <>
                      ペットのジョン berarti hewan peliharaan bernama John.
                    </>
                  ) : (
                    <>
                      <ruby>海<rt>うみ</rt></ruby> dibaca umi dan berarti laut.
                      Tulisan dan ilustrasi membantu memahami unggahan.
                    </>
                  )}
                </p>
              )}
            </article>
          ))}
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

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            KATA-KATA KANJI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Empat kanji dari pelajaran ini
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { jp: <ruby>父<rt>ちち</rt></ruby>, reading: "chichi", meaning: "Ayah saya" },
            { jp: <ruby>母<rt>はは</rt></ruby>, reading: "haha", meaning: "Ibu saya" },
            { jp: <><ruby>子<rt>こ</rt></ruby>ども</>, reading: "kodomo", meaning: "Anak" },
            { jp: <ruby>日本<rt>にほん</rt></ruby>, reading: "nihon", meaning: "Jepang" },
          ].map((item) => (
            <article
              key={item.reading}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <JapaneseReading
                  allowIndexFallback
                  romaji={item.reading}
                  translation={item.meaning}
                  contentClassName="font-mincho text-2xl font-bold text-[rgb(var(--fp-gold-pale))]"
                  kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                  romajiClassName="mt-1 mt-1 text-[10px] italic text-[rgb(var(--fp-gold))]"
                  translationClassName="mt-2 mt-2 text-xs text-[rgb(var(--fp-muted))]"
                >
                  {item.jp}
                </JapaneseReading>
              <IrodoriVocabularyAudioButton word={item.jp} reading={item.reading} />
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
            Kota, usia, dan foto keluarga
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Beberapa kota besar
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Jepang memiliki banyak kota. Contohnya <ruby>東京<rt>とうきょう</rt></ruby>{" "}
              (Tokyo), <ruby>大阪<rt>おおさか</rt></ruby> (Osaka),
              <ruby> 名古屋<rt>なごや</rt></ruby> (Nagoya), dan
              <ruby> 札幌<rt>さっぽろ</rt></ruby> (Sapporo).
              Gunakan nama kota setelah partikel に saat mengatakan tempat tinggal.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Menanyakan usia dengan sopan
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              <ruby>何歳<rt>なんさい</rt></ruby>ですか？ adalah pertanyaan umum.
              おいくつですか？ terdengar lebih sopan. Pertanyaan tentang usia
              bisa terasa pribadi, jadi perhatikan kedekatan dan situasinya.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 sm:col-span-2">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Membagikan foto
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Saat membagikan foto keluarga atau teman, perhatikan izin dan
              privasi orang yang ada di dalam foto. Dalam latihan ini, semua
              contoh tokoh dan unggahan adalah fiktif.
            </p>
          </article>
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
          Nilai kemampuanmu setelah mencoba dialog, foto, dan unggahan.
          ★☆☆ berarti sudah bisa tetapi masih perlu latihan, ★★☆ berarti
          sudah bisa, dan ★★★ berarti bisa dengan baik. Penilaian ini membantu melihat kemampuan komunikasi yang masih perlu dilatih.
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
                        saveIrodoriSelfEvaluation("starter-04", nextRatings);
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
              onClick={() => completeIrodoriLesson("starter-04")}
              disabled={
                !quizSubmitted ||
                canDos.some((canDo) => !ratings[canDo.id])
              }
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
        {!quizSubmitted && (
          <p className="mt-2 text-[10px] text-[rgb(var(--fp-muted))]">
            Selesaikan kuis situasi dan isi keempat penilaian target komunikasi untuk
            menyelesaikan pelajaran.
          </p>
        )}
      </section>

      <p className="text-center text-[10px] leading-5 text-[rgb(var(--fp-dim))]">
        Materi dan dialog contoh disusun orisinal oleh Fude sebagai latihan
        komunikasi tingkat pemula.
      </p>
    </main>
  );

}
