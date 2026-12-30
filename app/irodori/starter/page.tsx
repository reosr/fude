"use client";

import Link from "next/link";
import { BookOpen, CheckCircle2, Lock } from "lucide-react";
import { isIrodoriLessonUnlocked, useIrodoriProgress } from "@/lib/irodori-progress";
import { useAdminAccess } from "@/components/AdminAccessProvider";
import { useGuestLoginRequired } from "@/components/useGuestLoginRequired";
import IrodoriLoginBanner from "@/components/IrodoriLoginBanner";
import InFeedAd from "@/components/InFeedAd";
import { Fragment } from "react";
import "../../profil/fude-profile-themes.css";

const lessons = Array.from({ length: 18 }, (_, index) => index + 1);

export default function IrodoriStarterPage() {
  const progress = useIrodoriProgress();
  const { isAdmin } = useAdminAccess();
  const guestLoginRequired = useGuestLoginRequired();
  const loginRequiredForNext = guestLoginRequired === true &&
    isIrodoriLessonUnlocked("starter", 2, progress.completedLessons);
  const completedCount = progress.completedLessons.filter((id) =>
    id.startsWith("starter-")
  ).length;
  const availableCount = lessons.filter((lesson) =>
    !(guestLoginRequired === true && lesson >= 2) &&
    (isAdmin || isIrodoriLessonUnlocked("starter", lesson, progress.completedLessons))
  ).length;

  return (
    <main className="fude-irodori-course-list mx-auto max-w-5xl space-y-7 pb-12">
      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold)/0.45)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] via-[rgb(var(--fp-bg))] to-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[rgb(var(--fp-gold-soft)/0.07)]">
          入
        </div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-soft))]">
            IRODORI • PEMULA
          </p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Pemula</h1>
              <p className="mt-1 text-sm font-semibold text-[rgb(var(--fp-gold-bright))]">
                Tingkat A1 · 18 Pelajaran
              </p>
            </div>
            <span className="rounded-xl border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-gold-soft)/0.1)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
              {availableCount} dari 18 materi terbuka
            </span>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Mulai dari ungkapan paling dasar untuk berkomunikasi dalam
            kehidupan sehari-hari. Pelajari setiap target komunikasi melalui
            contoh, dialog, dan latihan.
          </p>
          <div className="mt-5 max-w-md rounded-xl border border-white/[0.07] bg-black/20 p-3">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-semibold text-[rgb(var(--fp-muted))]">Progres Irodori Pemula</span>
              <span className="font-bold text-[rgb(var(--fp-gold-bright))]">{completedCount}/18 selesai</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-card))]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-accent))] to-[rgb(var(--fp-gold-soft))] transition-all"
                style={{ width: `${(completedCount / 18) * 100}%` }}
              />
            </div>
            
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.22em] text-[rgb(var(--fp-gold))]">
            MATERI PEMULA A1
          </p>
          <h2 className="mt-1 text-xl font-black text-[rgb(var(--fp-gold-pale))]">
            Daftar pelajaran
          </h2>
        </div>

        <IrodoriLoginBanner show={loginRequiredForNext} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lessons.map((lesson) => {
            const unlockedByProgress = isIrodoriLessonUnlocked("starter", lesson, progress.completedLessons);
            const loginBlocked = guestLoginRequired === true && lesson >= 2;
            const isAvailable = !loginBlocked && (isAdmin || unlockedByProgress);
            const lessonId = `starter-${String(lesson).padStart(2, "0")}`;
            const isCompleted = !loginBlocked && progress.completedLessons.includes(lessonId);
            const lessonTitle =
              lesson === 1
                ? "Selamat pagi!"
                : lesson === 2
                  ? "Maaf, saya kurang mengerti."
                  : lesson === 3
                    ? "Senang berkenalan dengan Anda."
                    : lesson === 4
                    ? "Saya tinggal di Tokyo."
                    : lesson === 5
                      ? "Saya suka udon."
                      : lesson === 6
                        ? "Saya pesan cheeseburger."
                        : lesson === 7
                          ? "Ada empat kamar."
                          : lesson === 8
                            ? "Yamada ada di mana?"
                            : lesson === 9
                              ? "Makan siang pukul 12.00 sampai 13.00."
                              : lesson === 10
                              ? "Tolong pinjamkan stapler."
                              : lesson === 11
                              ? "Kamu suka manga seperti apa?"
                              : lesson === 12
                                ? "Bagaimana kalau kita pergi bersama?"
                                : lesson === 13
                                  ? "Apakah bus ini menuju bandara?"
                                  : lesson === 14
                                    ? "Gedungnya besar, ya."
                                    : lesson === 15
                                      ? "Saya perlu baterai."
                                      : lesson === 16
                                        ? "Berapa harga barang ini?"
                                        : lesson === 17
                                          ? "Saya pergi menonton film."
                                          : "Saya ingin pergi ke pemandian air panas.";
            const lessonDescription =
              lesson === 1
                ? "Sapaan, berpamitan, ucapan terima kasih, dan permintaan maaf."
                : lesson === 2
                  ? "Meminta pengulangan, membicarakan kemampuan bahasa, dan menanyakan cara mengatakan sesuatu."
                  : lesson === 3
                    ? "Memperkenalkan diri, menulis kartu nama, menanyakan asal, dan memahami formulir."
                    : lesson === 4
                    ? "Mengenali keluarga, menanyakan usia dan tempat tinggal, membicarakan foto, serta membaca unggahan singkat."
                    : lesson === 5
                      ? "Menyatakan makanan yang disukai, merespons tawaran minuman, membahas sarapan, dan menulis unggahan makanan."
                      : lesson === 6
                        ? "Membaca menu, memesan makanan, memilih hidangan, menyebut jumlah, meminta barang tambahan, dan mengenali papan nama restoran."
                        : lesson === 7
                          ? "Tur rumah, fasilitas yang tersedia, kondisi rumah, jenis hunian, dan tombol mesin cuci serta remote AC."
                          : lesson === 8
                            ? "Mengenali ruangan di tempat kerja, mencari orang, menanyakan lokasi perlengkapan, dan membaca papan nama ruangan."
                            : lesson === 9
                              ? "Membicarakan jam bangun dan tidur, memahami jadwal kerja, membaca papan jadwal, dan menyepakati waktu bersama."
                              : lesson === 10
                              ? "Memahami instruksi kerja, mengonfirmasi jumlah dan waktu, membaca memo tugas, serta meminjam perlengkapan."
                              : lesson === 11
                              ? "Membahas hobi, hal yang disukai, kegiatan saat libur, dan memahami profil sosial sederhana."
                              : lesson === 12
                                ? "Membaca pengumuman acara, menanyakan kehadiran, mengajak teman, dan membalas undangan."
                                : lesson === 13
                                  ? "Memastikan tujuan kendaraan, menanyakan stasiun, menjelaskan durasi perjalanan, meminta petunjuk rute, dan membaca papan stasiun."
                                  : lesson === 14
                                    ? "Menanyakan letak fasilitas, menjelaskan posisi lewat telepon, menyampaikan kesan tentang tempat, dan membaca jam operasional."
                                    : lesson === 15
                                      ? "Mencari tempat membeli barang, membaca panduan lantai, bertanya kepada staf, memberi komentar produk, dan memahami papan tanda toko."
                                      : lesson === 16
                                        ? "Menanyakan harga, menyebut jumlah barang, menjawab pertanyaan kasir, dan membaca tanda diskon."
                                        : lesson === 17
                                          ? "Menceritakan kegiatan hari libur, menyampaikan kesan, membaca unggahan, memahami daftar tarif, dan mengirim pesan setelah jalan bersama."
                                          : "Menceritakan rencana liburan, menyampaikan keinginan, menulis unggahan, dan berbagi pengalaman perjalanan.";
            const content = (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
                    PELAJARAN {String(lesson).padStart(2, "0")}
                  </span>
                  {isAvailable ? (
                    <CheckCircle2 size={17} className={isCompleted ? "text-emerald-300" : "text-[rgb(var(--fp-gold-bright))]"} />
                  ) : (
                    <Lock size={15} className="text-[rgb(var(--fp-dim))]" />
                  )}
                </div>
                <h3 className="mt-5 text-base font-black text-[rgb(var(--fp-gold-pale))]">
                  {isAvailable ? lessonTitle : `Pelajaran ${lesson}`}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[rgb(var(--fp-muted))]">
                  {isAvailable
                    ? lessonDescription
                    : loginBlocked
                      ? unlockedByProgress
                        ? "Login dengan Google untuk membuka pelajaran ini."
                        : "Login dan selesaikan pelajaran sebelumnya untuk membuka materi ini."
                      : "Selesaikan pelajaran sebelumnya untuk membuka materi ini."}
                </p>
                <div className="mt-5 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[9px] font-bold ${
                      isAvailable
                        ? "border-[rgb(var(--fp-gold-soft)/0.3)] bg-[rgb(var(--fp-gold-soft)/0.1)] text-[rgb(var(--fp-gold-bright))]"
                        : "border-white/[0.07] bg-white/[0.03] text-[rgb(var(--fp-muted))]"
                    }`}
                  >
                    {isAvailable ? (isCompleted ? "Selesai" : "Bisa dipelajari") : "Terkunci"}
                  </span>
                  {isAvailable && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
                      Mulai <BookOpen size={13} />
                    </span>
                  )}
                </div>
              </>
            );

            return (
              <Fragment key={lesson}>
                {isAvailable ? (
                  <Link
                    href={`/irodori/starter/lesson-${lesson}`}
                    className="group rounded-2xl border border-[rgb(var(--fp-gold)/0.35)] bg-gradient-to-br from-[rgb(var(--fp-card-deep))] to-[rgb(var(--fp-card-deep))] p-5 shadow-lg shadow-black/10 transition-all hover:-translate-y-0.5 hover:border-[rgb(var(--fp-gold-soft)/0.6)]"
                  >
                    {content}
                  </Link>
                ) : (
                  <article className="rounded-2xl border border-white/[0.06] bg-[rgb(var(--fp-bg)/0.8)] p-5 opacity-65">
                    {content}
                  </article>
                )}
                {(lesson === 6 || lesson === 12) && (
                  <InFeedAd slot={lesson === 6 ? 1 : 2} />
                )}
              </Fragment>
            );
          })}
        </div>
      </section>

      <p className="rounded-xl border border-white/[0.06] bg-[rgb(var(--fp-card-deep)/0.7)] p-4 text-xs leading-6 text-[rgb(var(--fp-muted))]">
        Selesaikan satu pelajaran untuk membuka pelajaran berikutnya secara otomatis.
      </p>
    </main>
  );
}
