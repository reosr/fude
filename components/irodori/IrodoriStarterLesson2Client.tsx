"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Languages,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import IrodoriConversation from "@/components/IrodoriConversation";
import JapaneseReading from "@/components/JapaneseReading";
import IrodoriVocabularyAudioButton from "@/components/IrodoriVocabularyAudioButton";
import GrammarPatternDisplay from "@/components/GrammarPatternDisplay";
import { IRODORI_STARTER_2_VISUAL } from "@/lib/grammar-visuals";
import {
  completeIrodoriLesson,
  saveIrodoriSelfEvaluation,
  useIrodoriProgress,
} from "@/lib/irodori-progress";
import type { IrodoriRating } from "@/lib/irodori-progress";
import type { IrodoriStarterLesson2Data } from "@/components/irodori/data/IrodoriStarterLesson2Data";
import InFeedAd from "@/components/InFeedAd";



function renderJapaneseOption(option: string) {
  switch (option) {
    case "はい、少しできます":
      return <>はい、<ruby>少<rt>すこ</rt></ruby>しできます</>;
    case "はい、できます":
    case "いいえ、できません":
      return option;
    case "日本語、できますか？":
      return <><ruby>日本語<rt>にほんご</rt></ruby>、できますか？</>;
    case "英語で何と言いますか？":
      return <><ruby>英語<rt>えいご</rt></ruby>で<ruby>何<rt>なん</rt></ruby>と<ruby>言<rt>い</rt></ruby>いますか？</>;
    case "これは何ですか？":
      return <>これは<ruby>何<rt>なん</rt></ruby>ですか？</>;
    case "英語、できますか？":
      return <><ruby>英語<rt>えいご</rt></ruby>、できますか？</>;
    case "日本語で何と言いますか？":
      return <><ruby>日本語<rt>にほんご</rt></ruby>で<ruby>何<rt>なん</rt></ruby>と<ruby>言<rt>い</rt></ruby>いますか？</>;
    case "これは日本語で何と言いますか？":
      return <>これは<ruby>日本語<rt>にほんご</rt></ruby>で<ruby>何<rt>なん</rt></ruby>と<ruby>言<rt>い</rt></ruby>いますか？</>;
    case "お疲れさまでした":
      return <>お<ruby>疲<rt>つか</rt></ruby>れさまでした</>;
    case "お先に失礼します":
      return <>お<ruby>先<rt>さき</rt></ruby>に<ruby>失礼<rt>しつれい</rt></ruby>します</>;
    case "水":
      return <ruby>水<rt>みず</rt></ruby>;
    default:
      return option;
  }
}

export default function IrodoriPemulaLessonTwoClient({ data }: { data: IrodoriStarterLesson2Data }) {
  const {
    yuiAndSota,
    akikoAndKenji,
    repeatConversation,
    languageConversation,
    wordingConversation,
    situationQuestions,
    canDos,
    ratingOptions,
    katakanaWords,
  } = data;

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const progress = useIrodoriProgress();
  const ratings = progress.selfEvaluations["starter-02"] ?? {};
  const isCompleted = progress.completedLessons.includes("starter-02");

  const answeredCount = Object.keys(answers).length;
  const score = situationQuestions.filter(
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
          聞
        </div>
        <div className="relative z-10 max-w-2xl">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">
            TOPIK 01 • MULAI BERBICARA BAHASA JEPANG
          </p>
          <p className="mt-5 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
            Pelajaran 2
          </p>
          <h1 className="mt-1 font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Maaf, saya kurang mengerti.</h1>
          <p className="mt-2 font-mincho text-2xl text-[rgb(var(--fp-gold-bright))]">
            すみません、よくわかりません
          </p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Belajar meminta pengulangan, membicarakan kemampuan bahasa, dan
            menanyakan cara menyebut sesuatu dalam bahasa Jepang.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              3 target komunikasi
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              3 dialog orisinal
            </span>
            <span className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2 text-[10px] font-semibold text-[rgb(var(--fp-text))]">
              6 latihan situasi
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
              Meminta lawan bicara mengulangi ucapan
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Saat belum memahami ucapan seseorang, kamu tidak perlu menebak.
          Gunakan ungkapan sopan untuk meminta orang tersebut mengulanginya.
          Kamu juga bisa meminta lawan bicara berbicara lebih pelan.
        </p>
        <IrodoriConversation
          title="Percakapan A · Meminta pengulangan"
          speakers={yuiAndSota}
          utterances={repeatConversation}
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">MINTA DIULANGI</p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              もういちど、お願いします。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
              Tolong ulangi sekali lagi.
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">MINTA LEBIH PELAN</p>
            <p className="mt-2 font-mincho text-lg text-[rgb(var(--fp-gold-pale))]">
              ゆっくり、お願いします。
            </p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">
              Tolong lebih pelan.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-info)/0.15)] text-[rgb(var(--fp-info))]">
            <Languages size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 02
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menanyakan kemampuan berbahasa
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          <span className="font-mincho text-[rgb(var(--fp-gold-bright))]">できますか？</span>{" "}
          dapat digunakan untuk menanyakan apakah seseorang bisa melakukan
          sesuatu. Dalam konteks ini, ungkapan tersebut dipakai untuk bertanya
          apakah lawan bicara bisa menggunakan suatu bahasa.
        </p>
        <IrodoriConversation
          title="Percakapan A · Bertanya tentang bahasa"
          speakers={akikoAndKenji}
          utterances={languageConversation}
        />
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">BISA</p>
            <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
              はい、できます。
            </p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">Ya, bisa.</p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">BISA SEDIKIT</p>
            <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
              はい、<ruby>少<rt>すこ</rt></ruby>しできます。
            </p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
              Ya, bisa sedikit.
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-3">
            <p className="text-[9px] font-bold text-[rgb(var(--fp-gold))]">TIDAK BEGITU BISA</p>
            <p className="mt-2 font-mincho text-base text-[rgb(var(--fp-gold-pale))]">
              いいえ、あまりできません。
            </p>
            <p className="mt-1 text-[10px] text-[rgb(var(--fp-muted))]">
              Tidak, tidak begitu bisa.
            </p>
          </div>
        </div>
        <p className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-3 text-xs leading-6 text-[rgb(var(--fp-muted))]">
          <span className="font-bold text-[rgb(var(--fp-gold-bright))]">Perhatikan:</span>{" "}
          あまり biasanya digunakan bersama bentuk negatif. Jadi
          あまりできません berarti tidak begitu bisa.
        </p>
        <p className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-3 text-xs leading-6 text-[rgb(var(--fp-muted))]">
          <span className="font-bold text-[rgb(var(--fp-gold-bright))]">Catatan:</span>{" "}
          sebutkan nama bahasa sebelum できますか？, misalnya
          <span className="font-mincho text-[rgb(var(--fp-gold-bright))]"> <ruby>英語<rt>えいご</rt></ruby>、できますか？</span>{" "}
          untuk menanyakan bahasa Inggris.
        </p>
      </section>
<InFeedAd slot={1} />


      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[rgb(var(--fp-gold-soft)/0.15)] text-[rgb(var(--fp-gold-pale))]">
            <MessageCircle size={18} />
          </span>
          <div>
            <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
              KEGIATAN 03
            </p>
            <h2 className="text-lg font-black text-[rgb(var(--fp-gold-pale))]">
              Menanyakan cara mengatakan sesuatu
            </h2>
          </div>
        </div>
        <p className="text-sm leading-7 text-[rgb(var(--fp-muted))]">
          Saat tidak tahu nama sebuah benda dalam bahasa Jepang, tunjuk bendanya
          dan tanyakan cara menyebutnya. Perhatikan jawaban, lalu ulangi kata
          yang baru kamu pelajari.
        </p>
        <IrodoriConversation
          title="Percakapan A · Bertanya nama benda"
          speakers={yuiAndSota}
          utterances={wordingConversation}
        />
        <GrammarPatternDisplay
          title="Menanyakan nama suatu benda dalam bahasa Jepang"
          intro="Saat belum tahu nama sebuah benda dalam bahasa Jepang, kamu bisa bertanya dengan menyebut bahasa yang ingin digunakan dan menanyakan kata apa yang tepat."
          formula="[Benda yang ditunjuk] + は + [bahasa yang digunakan] + で + 何と + 言いますか。"
          examples={[{
            japanese: "これは日本語で何と言いますか？",
            translation: "Apa bahasa Jepangnya ini?",
          }]}
          visual={IRODORI_STARTER_2_VISUAL}
          note="Ganti benda yang ditunjuk atau kata yang ingin kamu tanyakan. Dengarkan jawaban, lalu coba ucapkan kembali."
        />
      </section>

      <InFeedAd slot={2} />
<section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            PRAKTIK SITUASI
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Pilih ungkapan yang sesuai
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Gunakan petunjuk situasi untuk memilih ungkapan. Jawab semua soal,
            lalu periksa hasil latihanmu.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {situationQuestions.map((question, index) => (
            <article
              key={index}
              className="rounded-2xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
              <p className="text-[9px] font-black tracking-widest text-[rgb(var(--fp-gold))]">
                SITUASI 0{index + 1}
              </p>
              <p className="mt-3 min-h-12 text-xs font-semibold leading-6 text-[rgb(var(--fp-gold-pale))]">
                <JapaneseReading showKana={false} showRomaji={false} allowIndexFallback>{question.prompt}</JapaneseReading>
              </p>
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
                        {renderJapaneseOption(option)}
                      </span>
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && (
                <p className="mt-3 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">
                  {index === 2 ? (
                    <>
                      <ruby>少<rt>すこ</rt></ruby>し berarti “sedikit”.
                      Jawaban ini menyatakan bahwa kamu bisa sedikit.
                    </>
                  ) : index === 3 ? (
                    <>
                      <ruby>英語<rt>えいご</rt></ruby> berarti bahasa Inggris,
                      sedangkan <ruby>日本語<rt>にほんご</rt></ruby> berarti bahasa Jepang.
                    </>
                  ) : index === 4 ? (
                    <>
                      これは<ruby>日本語<rt>にほんご</rt></ruby>で<ruby>何<rt>なん</rt></ruby>と
                      <ruby>言<rt>い</rt></ruby>いますか？ menanyakan cara mengatakan sesuatu
                      dalam bahasa Jepang.
                    </>
                  ) : index === 5 ? (
                    <>
                      <ruby>水<rt>みず</rt></ruby> berarti air.
                    </>
                  ) : (
                    question.explanation
                  )}
                </p>
              )}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
          <p role="status" aria-live="polite" className="text-xs text-[rgb(var(--fp-muted))]">
            {quizSubmitted
              ? "Hasil latihan: " + score + " dari " + situationQuestions.length + " benar."
              : answeredCount + " dari " + situationQuestions.length + " situasi dijawab."}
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
              disabled={answeredCount !== situationQuestions.length}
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
            KATA-KATA KATAKANA
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Baca kata serapan berikut
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Katakana sering digunakan untuk menulis kata yang berasal dari
            bahasa lain. Coba baca bentuk Jepang, romaji, dan artinya.
          </p>
        </div>
        <p className="rounded-xl border border-[rgb(var(--fp-gold)/0.15)] bg-[rgb(var(--fp-card-deep))] p-3 text-xs leading-6 text-[rgb(var(--fp-text))]">
          <span className="font-bold text-[rgb(var(--fp-gold-bright))]">Tanda bunyi panjang:</span>{" "}
          garis ー memanjangkan bunyi vokal sebelumnya, seperti pada
          <span className="font-mincho text-[rgb(var(--fp-gold-bright))]"> コーヒー</span> dan
          <span className="font-mincho text-[rgb(var(--fp-gold-bright))]"> ノート</span>.
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {katakanaWords.map((item) => (
            <article
              key={item.word}
              className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4"
            >
<JapaneseReading
                allowIndexFallback
                romaji={item.romaji}
                translation={item.meaning}
                contentClassName="font-mincho text-2xl font-bold leading-relaxed text-[rgb(var(--fp-gold-pale))]"
                romajiClassName="mt-1 text-sm italic text-[rgb(var(--fp-gold))]"
                translationClassName="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]"
              >
                {item.word}
              </JapaneseReading>
              <IrodoriVocabularyAudioButton word={item.word} reading={item.romaji} />
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
            TIPS KEHIDUPAN DI JEPANG
          </p>
          <h2 className="mt-1 text-lg font-black text-[rgb(var(--fp-gold-pale))]">
            Kenali hal-hal di sekitar
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Kartu izin tinggal
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              <ruby>在留<rt>ざいりゅう</rt></ruby>カード adalah kartu yang
              memuat informasi penting mengenai status tinggal bagi orang
              asing yang memenuhi ketentuan. Kenali namanya saat membaca
              petunjuk atau dokumen resmi, dan simpan dokumen penting dengan aman.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Makanan bernama おでん
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              おでん adalah hidangan berkuah hangat yang populer, terutama saat
              cuaca dingin. Isinya dapat berupa lobak, telur, konnyaku, dan
              aneka olahan ikan.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Singkatan sehari-hari
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              コンビニ adalah singkatan dari コンビニエンスストア. スマホ
              adalah singkatan dari スマートフォン. Bentuk pendek seperti ini
              sering muncul dalam percakapan dan papan informasi.
            </p>
          </article>
          <article className="rounded-xl border border-white/[0.07] bg-[rgb(var(--fp-card-deep))] p-4">
            <h3 className="text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              Mengenal nyamuk
            </h3>
            <p className="mt-2 text-xs leading-6 text-[rgb(var(--fp-muted))]">
              Nyamuk disebut <ruby>蚊<rt>か</rt></ruby> (ka). Nyamuk dapat muncul
              terutama pada musim hangat. Perhatikan kasa jendela dan ikuti
              petunjuk penggunaan perlindungan dari gigitan serangga.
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
          Nilai kemampuanmu setelah mencoba dialog dan latihan. ★☆☆ berarti
          sudah bisa tetapi masih perlu latihan, ★★☆ berarti sudah bisa, dan
          ★★★ berarti bisa dengan baik. Penilaian ini membantu melihat kemampuan komunikasi yang masih perlu dilatih.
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
                        saveIrodoriSelfEvaluation("starter-02", nextRatings);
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
              onClick={() => completeIrodoriLesson("starter-02")}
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
            Selesaikan kuis situasi dan isi ketiga penilaian target komunikasi untuk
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
