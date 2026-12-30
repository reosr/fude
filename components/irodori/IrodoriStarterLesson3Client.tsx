"use client";

import { IRODORI_SPEAKERS } from "@/lib/irodori-speakers";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  FileText,
  IdCard,
  MessageCircle,
  RefreshCw,
  Users,
} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import IrodoriVocabularyAudioButton from "@/components/IrodoriVocabularyAudioButton";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import type { IrodoriStarterLesson3Data } from "@/components/irodori/data/IrodoriStarterLesson3Data";
import InFeedAd from "@/components/InFeedAd";



function renderJapaneseTerm(term: string) {
  switch (term) {
    case "氏名":
      return <ruby>氏名<rt>しめい</rt></ruby>;
    case "国籍":
      return <ruby>国籍<rt>こくせき</rt></ruby>;
    case "生年月日":
      return <ruby>生年月日<rt>せいねんがっぴ</rt></ruby>;
    case "ご出身はどちらですか？":
      return <>ご<ruby>出身<rt>しゅっしん</rt></ruby>はどちらですか？</>;
    case "お名前は？":
      return <>お<ruby>名前<rt>なまえ</rt></ruby>は？</>;
    case "インドネシアから来ました":
      return <>インドネシアから<ruby>来<rt>き</rt></ruby>ました</>;
    case "インドネシア語ができます":
      return <>インドネシア<ruby>語<rt>ご</rt></ruby>ができます</>;
    default:
      return term;
  }
}

export default function IrodoriPemulaLessonThreeClient({ data }: { data: IrodoriStarterLesson3Data }) {
  const {
    introductionConversation,
    originConversation,
    canDos,
    ratingOptions,
    vocabulary,
    quizQuestions,
  } = data;

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [nameTagDraft, setNameTagDraft] = useState({
    name: "",
    country: "",
  });
  const [nameTagSubmitted, setNameTagSubmitted] = useState(false);
  const [formDraft, setFormDraft] = useState({
    fullName: "",
    nationality: "",
    birthDate: "",
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const progress = useIrodoriProgress();
  const ratings = progress.selfEvaluations["starter-03"] ?? {};
  const isCompleted = progress.completedLessons.includes("starter-03");

  const answeredCount = Object.keys(answers).length;
  const score = quizQuestions.filter(
    (question, index) => answers[index] === question.answer
  ).length;

  const resetQuiz = () => {
    setAnswers({});
    setQuizSubmitted(false);
  };

  const normalizedNameTag = {
    name: nameTagDraft.name.trim().replace(/\s/g, ""),
    country: nameTagDraft.country.trim().replace(/\s/g, ""),
  };
  const nameTagResults = [
    normalizedNameTag.name === "マリア・プトリ",
    normalizedNameTag.country === "インドネシア",
  ];
  const canCheckNameTag = Object.values(nameTagDraft).every(
    (value) => value.trim().length > 0
  );

  const resetNameTagPractice = () => {
    setNameTagDraft({ name: "", country: "" });
    setNameTagSubmitted(false);
  };

  const normalizedFormDraft = {
    fullName: formDraft.fullName.trim().replace(/\s/g, ""),
    nationality: formDraft.nationality.trim().replace(/\s/g, ""),
    birthDate: formDraft.birthDate.trim().replace(/\s/g, ""),
  };
  const formResults = [
    normalizedFormDraft.fullName === "マリア・プトリ",
    normalizedFormDraft.nationality === "インドネシア",
    normalizedFormDraft.birthDate === "2002年4月18日",
  ];
  const canCheckForm = Object.values(formDraft).every(
    (value) => value.trim().length > 0
  );

  const resetFormPractice = () => {
    setFormDraft({ fullName: "", nationality: "", birthDate: "" });
    setFormSubmitted(false);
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
          名
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">
            TOPIK 02 • TENTANG DIRI SENDIRI
          </p>
          <p className="mt-5 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
            Pelajaran 3
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Senang berkenalan dengan Anda.</h1>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-bright))]">
            はじめまして
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar memperkenalkan diri, menulis kartu nama sederhana,
            menanyakan tempat asal, dan mengenali kolom pada formulir.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              4 target komunikasi
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              2 dialog orisinal
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              7 latihan situasi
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
            <MessageCircle size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 01
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Memperkenalkan diri
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Saat bertemu orang untuk pertama kali, awali dengan はじめまして.
          Sebutkan nama, lalu ceritakan negara atau kota asalmu. Akhiri dengan
          ungkapan sopan どうぞよろしくお願いします.
        </p>
        <IrodoriConversation
          title="Percakapan A · Berkenalan untuk pertama kali"
          speakers={[IRODORI_SPEAKERS.yui, IRODORI_SPEAKERS.sota]}
          utterances={introductionConversation}
        />
        <div className="rounded-xl border border-[rgb(var(--fp-gold)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-bg))] p-4">
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
            POLA PERKENALAN SEDERHANA
          </p>
          <p className="mt-2 font-mincho text-xl leading-[2] text-[rgb(var(--fp-gold-pale))]">
            はじめまして。〇〇です。
          </p>
          <p className="font-mincho text-lg leading-[2] text-[rgb(var(--fp-gold-bright))]">
            〇〇から来ました。
          </p>
          <p className="font-mincho text-lg leading-[2] text-[rgb(var(--fp-gold-bright))]">
            どうぞよろしくお願いします。
          </p>
          <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Ganti 〇〇 dengan nama dan negara atau kota asal pada contoh
            perkenalanmu.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-info)/0.15)] text-[rgb(var(--fp-info))]">
            <IdCard size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menulis kartu nama
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Kartu nama sederhana dapat memuat nama dan negara asal. Nama asing
          sering ditulis menggunakan katakana. Perhatikan contoh kartu nama
          fiktif berikut.
        </p>
        <div className="mx-auto max-w-md rounded-2xl border border-[rgb(var(--fp-gold-soft)/0.3)] bg-gradient-to-br from-[rgb(var(--fp-gold-pale))] to-[rgb(var(--fp-gold-bright))] p-5 text-[rgb(var(--fp-card-deep))] shadow-[0_14px_40px_rgba(0,0,0,0.22)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
                NAME TAG · SAMPLE
              </p>
              <p className="mt-4 font-mincho text-2xl font-bold">
                マリア・プトリ
              </p>
              <p className="mt-1 text-xs text-[rgb(var(--fp-gold))]">
                インドネシア
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--fp-gold-soft)/0.4)] bg-white/35">
              <BadgeCheck size={20} />
            </span>
          </div>
          <div className="mt-5 border-t border-[rgb(var(--fp-gold)/0.25)] pt-3">
            <p className="font-mincho text-sm font-bold">名前（なまえ）</p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-gold))]">
              Nama
            </p>
            <p className="mt-3 font-mincho text-sm font-bold">国（くに）</p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-gold))]">
              Negara
            </p>
          </div>
        </div>
        <p className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3 text-xs leading-6 text-[rgb(var(--fp-muted))]">
          <span className="font-bold text-[rgb(var(--fp-gold-bright))]">Ingat:</span>{" "}
          untuk latihan menulis nama, ikuti cara penulisan nama yang diminta
          pada kartu atau formulir. Contoh di atas hanya memakai tokoh fiktif.
        </p>

        <div className="rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              LATIHAN KARTU NAMA
            </p>
            <h3 className="mt-1 text-sm font-bold text-[rgb(var(--fp-gold-pale))]">
              Salin nama dan negara
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Gunakan contoh kartu nama di atas. Tulis nama dan negara dalam
              bahasa Jepang.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[rgb(var(--fp-text))]">
                <ruby>名前<rt>なまえ</rt></ruby> · Nama
              </span>
              <input
                type="text"
                value={nameTagDraft.name}
                onChange={(event) =>
                  setNameTagDraft((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                disabled={nameTagSubmitted}
                placeholder="マリア・プトリ"
                aria-label="Tulis nama pada kartu nama"
                className="w-full rounded-lg border border-white/[0.1] bg-black/20 px-3 py-3 font-mincho text-base text-[rgb(var(--fp-gold-pale))] outline-none transition-colors placeholder:text-[rgb(var(--fp-dim))] focus:border-[rgb(var(--fp-gold)/0.5)] disabled:opacity-70"
              />
              {nameTagSubmitted && (
                <span className={nameTagResults[0] ? "mt-1 block text-[10px] text-emerald-300" : "mt-1 block text-[10px] text-red-300"}>
                  {nameTagResults[0] ? "Benar" : "Periksa kembali penulisan nama."}
                </span>
              )}
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[rgb(var(--fp-text))]">
                <ruby>国<rt>くに</rt></ruby> · Negara
              </span>
              <input
                type="text"
                value={nameTagDraft.country}
                onChange={(event) =>
                  setNameTagDraft((current) => ({
                    ...current,
                    country: event.target.value,
                  }))
                }
                disabled={nameTagSubmitted}
                placeholder="インドネシア"
                aria-label="Tulis negara pada kartu nama"
                className="w-full rounded-lg border border-white/[0.1] bg-black/20 px-3 py-3 font-mincho text-base text-[rgb(var(--fp-gold-pale))] outline-none transition-colors placeholder:text-[rgb(var(--fp-dim))] focus:border-[rgb(var(--fp-gold)/0.5)] disabled:opacity-70"
              />
              {nameTagSubmitted && (
                <span className={nameTagResults[1] ? "mt-1 block text-[10px] text-emerald-300" : "mt-1 block text-[10px] text-red-300"}>
                  {nameTagResults[1] ? "Benar" : "Periksa kembali nama negara."}
                </span>
              )}
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">
              {nameTagSubmitted
                ? "Hasil: " + nameTagResults.filter(Boolean).length + " dari 2 bagian benar."
                : "Isi kedua kolom menggunakan contoh fiktif."}
            </p>
            {nameTagSubmitted ? (
              <button
                type="button"
                onClick={resetNameTagPractice}
                className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] hover:bg-[rgb(var(--fp-gold)/0.1)]"
              >
                <RefreshCw size={13} />
                Ulangi latihan
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setNameTagSubmitted(true)}
                disabled={!canCheckNameTag}
                className="fude-btn px-4 py-2 text-xs font-bold"
              >
                Periksa kartu nama
              </button>
            )}
          </div>
          <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
            Isian ini hanya untuk latihan dan tidak disimpan ke profil atau progres.
          </p>
        </div>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-soft)/0.15)] text-[rgb(var(--fp-gold-pale))]">
            <Users size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menanyakan nama dan tempat asal
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Setelah berkenalan, kamu dapat menanyakan nama dan tempat asal orang
          lain. Ungkapan pertama menanyakan nama, sedangkan ungkapan kedua
          menanyakan tempat asal dengan sopan.
        </p>
        <IrodoriConversation
          title="Percakapan A · Bertanya tentang asal"
          speakers={[IRODORI_SPEAKERS.akiko, IRODORI_SPEAKERS.kenji]}
          utterances={originConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">
              MENANYAKAN NAMA
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              お<ruby>名前<rt>なまえ</rt></ruby>は？
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
              Siapa nama Anda?
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">
              MENANYAKAN TEMPAT ASAL
            </p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              ご<ruby>出身<rt>しゅっしん</rt></ruby>はどちらですか？
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
              Anda berasal dari mana?
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-success-border)/0.15)] text-[rgb(var(--fp-success))]">
            <FileText size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 04
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Membaca formulir sederhana
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Formulir dapat meminta nama lengkap, kewarganegaraan, dan tanggal
          lahir. Kenali label setiap kolom agar kamu tahu informasi apa yang
          perlu ditulis.
        </p>
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[rgb(var(--fp-card-deep))]">
          <div className="flex items-center justify-between border-b border-white/[0.07] bg-black/15 px-4 py-3">
            <div>
              <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
                SAMPLE FORM
              </p>
              <h3 className="mt-1 text-sm font-bold text-[rgb(var(--fp-gold-pale))]">
                Formulir pendaftaran
              </h3>
            </div>
            <FileText size={18} className="text-[rgb(var(--fp-gold))]" />
          </div>
          <div className="divide-y divide-white/[0.06] p-4">
            <div className="grid gap-1 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-3">
              <p className="text-xs font-semibold text-[rgb(var(--fp-text))]">
                <ruby>氏名<rt>しめい</rt></ruby>
              </p>
              <p className="rounded-lg border border-white/[0.07] bg-black/15 px-3 py-2 font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
                マリア・プトリ
              </p>
            </div>
            <div className="grid gap-1 pt-3 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-3">
              <p className="text-xs font-semibold text-[rgb(var(--fp-text))]">
                <ruby>国籍<rt>こくせき</rt></ruby>
              </p>
              <p className="rounded-lg border border-white/[0.07] bg-black/15 px-3 py-2 font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
                インドネシア
              </p>
            </div>
            <div className="grid gap-1 pt-3 sm:grid-cols-[150px_1fr] sm:items-center sm:gap-3">
              <p className="text-xs font-semibold text-[rgb(var(--fp-text))]">
                <ruby>生年月日<rt>せいねんがっぴ</rt></ruby>
              </p>
              <div>
                <p className="rounded-lg border border-white/[0.07] bg-black/15 px-3 py-2 font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
                  2002<ruby>年<rt>ねん</rt></ruby>4<ruby>月<rt>がつ</rt></ruby>18<ruby>日<rt>じゅうはちにち</rt></ruby>
                </p>
                <p className="mt-1 text-[9px] text-[rgb(var(--fp-muted))]">
                  にせんにねん・しがつ・じゅうはちにち
                </p>
              </div>
            </div>
          </div>
          <p className="border-t border-white/[0.06] px-4 py-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
            Data di atas sepenuhnya fiktif dan hanya digunakan sebagai contoh
            membaca kolom formulir.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              LATIHAN MENULIS
            </p>
            <h3 className="mt-1 text-sm font-bold text-[rgb(var(--fp-gold-pale))]">
              Isi formulir dari contoh
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Salin informasi tokoh fiktif di atas ke dalam kolom Jepang.
              Gunakan nama, negara, dan tanggal yang sama.
            </p>
          </div>

          <div className="mt-4 space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[rgb(var(--fp-text))]">
                <ruby>氏名<rt>しめい</rt></ruby> · Nama lengkap
              </span>
              <input
                type="text"
                value={formDraft.fullName}
                onChange={(event) =>
                  setFormDraft((current) => ({
                    ...current,
                    fullName: event.target.value,
                  }))
                }
                disabled={formSubmitted}
                placeholder="マリア・プトリ"
                aria-label="Tulis nama lengkap dalam katakana"
                className="w-full rounded-lg border border-white/[0.1] bg-black/20 px-3 py-3 font-mincho text-base text-[rgb(var(--fp-gold-pale))] outline-none transition-colors placeholder:text-[rgb(var(--fp-dim))] focus:border-[rgb(var(--fp-gold)/0.5)] disabled:opacity-70"
              />
              {formSubmitted && (
                <span className={formResults[0] ? "mt-1 block text-[10px] text-emerald-300" : "mt-1 block text-[10px] text-red-300"}>
                  {formResults[0] ? "Benar" : "Periksa kembali penulisan nama."}
                </span>
              )}
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[rgb(var(--fp-text))]">
                <ruby>国籍<rt>こくせき</rt></ruby> · Kewarganegaraan
              </span>
              <input
                type="text"
                value={formDraft.nationality}
                onChange={(event) =>
                  setFormDraft((current) => ({
                    ...current,
                    nationality: event.target.value,
                  }))
                }
                disabled={formSubmitted}
                placeholder="インドネシア"
                aria-label="Tulis kewarganegaraan dalam bahasa Jepang"
                className="w-full rounded-lg border border-white/[0.1] bg-black/20 px-3 py-3 font-mincho text-base text-[rgb(var(--fp-gold-pale))] outline-none transition-colors placeholder:text-[rgb(var(--fp-dim))] focus:border-[rgb(var(--fp-gold)/0.5)] disabled:opacity-70"
              />
              {formSubmitted && (
                <span className={formResults[1] ? "mt-1 block text-[10px] text-emerald-300" : "mt-1 block text-[10px] text-red-300"}>
                  {formResults[1] ? "Benar" : "Periksa kembali penulisan negara."}
                </span>
              )}
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[rgb(var(--fp-text))]">
                <ruby>生年月日<rt>せいねんがっぴ</rt></ruby> · Tanggal lahir
              </span>
              <input
                type="text"
                value={formDraft.birthDate}
                onChange={(event) =>
                  setFormDraft((current) => ({
                    ...current,
                    birthDate: event.target.value,
                  }))
                }
                disabled={formSubmitted}
                placeholder="Salin tanggal dari contoh"
                aria-label="Tulis tanggal lahir dalam format Jepang"
                className="w-full rounded-lg border border-white/[0.1] bg-black/20 px-3 py-3 font-mincho text-base text-[rgb(var(--fp-gold-pale))] outline-none transition-colors placeholder:text-[rgb(var(--fp-dim))] focus:border-[rgb(var(--fp-gold)/0.5)] disabled:opacity-70"
              />
              {formSubmitted && (
                <span className={formResults[2] ? "mt-1 block text-[10px] text-emerald-300" : "mt-1 block text-[10px] text-red-300"}>
                  {formResults[2] ? "Benar" : "Periksa kembali urutan tanggal."}
                </span>
              )}
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">
              {formSubmitted
                ? "Hasil: " + formResults.filter(Boolean).length + " dari 3 kolom benar."
                : "Isi ketiga kolom menggunakan contoh fiktif."}
            </p>
            {formSubmitted ? (
              <button
                type="button"
                onClick={resetFormPractice}
                className="inline-flex items-center gap-2 rounded-lg border border-[rgb(var(--fp-gold)/0.35)] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))] hover:bg-[rgb(var(--fp-gold)/0.1)]"
              >
                <RefreshCw size={13} />
                Ulangi latihan
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setFormSubmitted(true)}
                disabled={!canCheckForm}
                className="fude-btn px-4 py-2 text-xs font-bold"
              >
                Periksa isian
              </button>
            )}
          </div>
          <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
            Isian latihan ini hanya berada di halaman selama latihan dan tidak
            disimpan ke profil atau progres Irodori.
          </p>
        </div>
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            PRAKTIK SITUASI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Perkenalan dan informasi diri
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Pilih ungkapan atau arti kolom yang sesuai. Jawab semua pertanyaan,
            lalu periksa hasil latihanmu.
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
                  {question.explanation}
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
            KATA-KATA PENTING
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Kanji sederhana
          </h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {vocabulary.map((item) => (
            <article
              key={item.word}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
<JapaneseReading
                allowIndexFallback
                romaji={item.reading}
                translation={item.meaning}
                contentClassName="font-mincho text-2xl font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                kanaClassName="mt-2 font-mincho text-base leading-relaxed text-[rgb(var(--fp-gold-soft))]"
                romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold))]"
                translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]"
              >
                {item.word}
              </JapaneseReading>
              <IrodoriVocabularyAudioButton word={item.word} reading={item.reading} />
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
            Nama dan cara menyapa
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Menggunakan さん
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              さん diletakkan setelah nama orang sebagai sapaan sopan.
              Contohnya, ユイさん. Biasanya, jangan menambahkan さん pada
              nama sendiri ketika memperkenalkan diri.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Nama asing dan katakana
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Nama dari bahasa lain sering ditulis menggunakan katakana.
              Ejaan dapat disesuaikan dengan bunyi nama, jadi penulisannya
              mungkin tidak sama persis dengan huruf Latin.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4 sm:col-span-2">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Kalender Jepang
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Selain kalender masehi (<ruby>西暦<rt>せいれき</rt></ruby>),
              Jepang juga menggunakan kalender era
              (<ruby>和暦<rt>われき</rt></ruby>) pada beberapa dokumen. Perhatikan
              apakah formulir meminta tahun masehi atau tahun era sebelum mengisi tanggal.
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
          Nilai kemampuanmu setelah mencoba dialog, kartu nama, dan formulir.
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
                        saveIrodoriSelfEvaluation("starter-03", nextRatings);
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
              onClick={() => completeIrodoriLesson("starter-03")}
              disabled={
                !quizSubmitted ||
                !nameTagSubmitted ||
                !formSubmitted ||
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
        {(!quizSubmitted || !nameTagSubmitted || !formSubmitted) && (
          <p className="mt-2 text-[10px] text-[rgb(var(--fp-muted))]">
            Selesaikan kuis situasi, dua latihan menulis, dan isi keempat
            penilaian target komunikasi untuk menyelesaikan pelajaran.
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
