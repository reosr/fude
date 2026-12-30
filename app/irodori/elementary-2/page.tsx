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

export default function IrodoriElementaryTwoPage() {
  const progress = useIrodoriProgress();
  const { isAdmin } = useAdminAccess();
  const guestLoginRequired = useGuestLoginRequired();
  const loginRequiredForNext = guestLoginRequired === true &&
    isIrodoriLessonUnlocked("elementary-2", 2, progress.completedLessons);
  const completedCount = progress.completedLessons.filter((id) =>
    id.startsWith("elementary2-")
  ).length;
  const availableCount = lessons.filter((lesson) =>
    !(guestLoginRequired === true && lesson >= 2) &&
    (isAdmin || isIrodoriLessonUnlocked("elementary-2", lesson, progress.completedLessons))
  ).length;

  return (
    <main className="fude-irodori-course-list mx-auto max-w-5xl space-y-7 pb-12">
      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-info-border)/0.45)] bg-gradient-to-br from-[rgb(var(--fp-info-card))] via-[rgb(var(--fp-bg))] to-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[rgb(var(--fp-info)/0.07)]">
          人
        </div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-info))]">
            IRODORI • DASAR 2
          </p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Dasar 2</h1>
              <p className="mt-1 text-sm font-semibold text-[rgb(var(--fp-info))]">
                Tingkat A2 · 18 Pelajaran
              </p>
            </div>
            <span className="rounded-xl border border-[rgb(var(--fp-info)/0.25)] bg-[rgb(var(--fp-info-border)/0.15)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-info))]">
              {availableCount} dari 18 materi tersedia
            </span>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">
            Perluas kemampuan bahasa Jepang untuk berinteraksi dengan orang baru,
            menjelaskan pengalaman, memahami situasi sehari-hari, dan
            menyampaikan informasi dengan lebih terperinci.
          </p>
          <div className="mt-5 max-w-md rounded-xl border border-white/[0.07] bg-black/20 p-3">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-semibold text-[rgb(var(--fp-muted))]">Progres Irodori Dasar 2</span>
              <span className="font-bold text-[rgb(var(--fp-info))]">{completedCount}/18 selesai</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-card))]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-info-border))] to-[rgb(var(--fp-info))] transition-all"
                style={{ width: (completedCount / 18) * 100 + "%" }}
              />
            </div>
            <p className="mt-2 text-[9px] text-[rgb(var(--fp-muted))]">
              
            </p>
          </div>
        </div>
      </header>

      <section className="space-y-4">
        <div>
          <p className="text-[9px] font-black tracking-[0.22em] text-[rgb(var(--fp-info))]">
            MATERI DASAR 2 A2
          </p>
          <h2 className="mt-1 text-xl font-black text-[rgb(var(--fp-gold-pale))]">
            Daftar pelajaran
          </h2>
          <p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">
            Pelajaran 1–18 tersedia secara berurutan. Setiap pelajaran baru terbuka
            setelah pelajaran sebelumnya selesai.
          </p>
        </div>

        <IrodoriLoginBanner show={loginRequiredForNext} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {lessons.map((lesson) => {
            const lessonId = "elementary2-" + String(lesson).padStart(2, "0");
            const unlockedByProgress = isIrodoriLessonUnlocked("elementary-2", lesson, progress.completedLessons);
            const loginBlocked = guestLoginRequired === true && lesson >= 2;
            const isAvailable = !loginBlocked && (isAdmin || unlockedByProgress);
            const isCompleted = !loginBlocked && progress.completedLessons.includes(lessonId);
            const title = lesson === 1
              ? "Saya baru datang ke Jepang minggu lalu."
              : lesson === 2
                ? "Dia tampak seperti orang yang serius."
                : lesson === 3
                  ? "Saya tidak bisa memakannya karena alergi."
                  : lesson === 4
                    ? "Silakan makan tanpa kecap asin."
                    : lesson === 5
                      ? "Sebaiknya pesan tempat lebih awal."
                      : lesson === 6
                        ? "Saya senang bisa mengunjungi banyak tempat."
                        : lesson === 7
                          ? "Kalau hujan, acara akan diadakan di aula."
                          : lesson === 8
                            ? "Apakah kamu tahu di mana stan makanan?"
                            : lesson === 9
                              ? "Apa yang dilakukan orang pada Hari Kedewasaan?"
                              : lesson === 10
                                ? "Pakaian seperti apa yang sebaiknya saya kenakan?"
                                : lesson === 11
                                  ? "Saya lupa membawa kartu poin."
                                  : lesson === 12
                                    ? "Penyedot debu ini ringan dan mudah dipindahkan."
                                    : lesson === 13
                                      ? "Mereka memajang banyak bahan."
                                      : lesson === 14
                                      ? "Bisakah poni saya dipotong sedikit lebih pendek?"
                                      : lesson === 15
                                        ? "Lampu ruang rapat dibiarkan menyala."
                                        : lesson === 16
                                          ? "Jangan panik jika terjadi gempa."
                                          : lesson === 17
                                            ? "Sekarang saya bisa berbicara bahasa Jepang lebih baik daripada sebelumnya."
                                            : lesson === 18
                                              ? "Saya berpikir untuk mendirikan perusahaan sendiri di masa depan."
                                              : "Pelajaran " + String(lesson).padStart(2, "0");
            const description = lesson === 1
              ? "Memahami peran anggota, memperkenalkan diri lebih lengkap, menceritakan kota asal, dan menulis profil singkat."
              : lesson === 2
                ? "Mengenali ciri seseorang, mendeskripsikan sifat, membicarakan figur favorit, dan memahami artikel wawancara."
                : lesson === 3
                  ? "Menyampaikan alergi dan alasan, memesan tempat, memahami menu, dan membaca kupon restoran."
                  : lesson === 4
                    ? "Memahami rekomendasi hidangan, bertanya tentang cara makan, memperkenalkan makanan, dan membaca ulasan restoran."
                    : lesson === 5
                      ? "Memahami destinasi, menyusun rencana perjalanan, meminta dan memberi saran, serta membaca ulasan perjalanan."
                      : lesson === 6
                        ? "Membaca tiket dan pengumuman kereta, menjelaskan rencana, menceritakan kesan perjalanan, dan menulis unggahan singkat."
                        : lesson === 7
                          ? "Membaca pengumuman lingkungan, bertanya tentang acara, memahami siaran komunitas, dan menanyakan detail kegiatan."
                          : lesson === 8
                            ? "Membaca program festival, menanyakan waktu dan lokasi acara, memahami persyaratan kegiatan serta pengumuman, dan berbagi pengalaman."
                            : lesson === 9
                              ? "Memahami perayaan tahunan, menceritakan liburan, memperkenalkan festival negara sendiri, membaca artikel acara, dan menulis ucapan Tahun Baru."
                              : lesson === 10
                                ? "Menanyakan etiket acara, memilih pakaian yang sesuai, membandingkan kebiasaan antarnegara, membaca unggahan tentang etiket, dan menceritakan pengalaman lintas budaya."
                                : lesson === 11
                                ? "Berbelanja pakaian, menjelaskan kartu poin tertinggal, mencari barang yang tertinggal, dan memahami pengumuman pusat perbelanjaan."
                                : lesson === 12
                                  ? "Meminta saran membeli barang elektronik, memahami iklan barang bekas, membaca tabel perbandingan, dan menanyakan spesifikasi serta harga kepada pegawai toko."
                                  : lesson === 13
                                    ? "Mengenal fasilitas umum, memahami aturan gym dan perpustakaan, membaca panduan layanan, serta memahami tanda larangan."
                                    : lesson === 14
                                      ? "Menggunakan layanan penatu dan pengiriman, memahami pemberitahuan pengiriman ulang, menyampaikan permintaan di salon, serta mengenal layanan untuk warga asing."
                                      : lesson === 15
                                        ? "Membaca poster ramah lingkungan, membicarakan kebiasaan hemat energi dan air, membaca panduan pemilahan sampah, serta bertanya cara membuang sampah."
                                        : lesson === 16
                                          ? "Memahami pengumuman bencana dan latihan kesiapsiagaan, mendengarkan penjelasan tentang gempa, mencari informasi tempat pengungsian, serta membaca brosur pencegahan bencana."
                                          : lesson === 17
                                            ? "Menceritakan perubahan kehidupan, membicarakan perkembangan pekerjaan belakangan ini, menjelaskan kemampuan yang meningkat, serta menulis pesan kabar terbaru kepada guru."
                                            : lesson === 18
                                              ? "Membicarakan impian dan rencana masa depan, memahami pengalaman serta saran, menjelaskan tujuan, dan menyampaikan ucapan terima kasih dalam pidato perpisahan."
                                              : "Materi akan tersedia setelah pelajaran sebelumnya selesai.";

            const card = (
              <div className={"relative isolate h-full overflow-hidden rounded-2xl border p-4 shadow-lg shadow-black/10 transition-all " + (
                isAvailable
                  ? "border-[rgb(var(--fp-info)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-info-card)/0.5)] to-[rgb(var(--fp-bg))] hover:-translate-y-0.5 hover:border-[rgb(var(--fp-info)/0.5)]"
                  : "border-white/[0.07] bg-[rgb(var(--fp-bg)/0.8)] opacity-65"
              )}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-info))]">
                    PELAJARAN {String(lesson).padStart(2, "0")}
                  </span>
                  {isAvailable ? (
                    <CheckCircle2 size={17} className={isCompleted ? "text-emerald-300" : "text-[rgb(var(--fp-info))]"} />
                  ) : (
                    <Lock size={15} className="text-[rgb(var(--fp-dim))]" />
                  )}
                </div>
                <h3 className="mt-5 text-base font-black text-[rgb(var(--fp-gold-pale))]">{title}</h3>
                <p className="mt-2 text-xs leading-5 text-[rgb(var(--fp-muted))]">
                  {loginBlocked && unlockedByProgress
                    ? "Login dengan Google untuk membuka pelajaran ini."
                    : description}
                </p>
                <div className="mt-5 flex items-center justify-between gap-2">
                  <span className={"rounded-full border px-2.5 py-1 text-[9px] font-bold " + (
                    isAvailable
                      ? "border-[rgb(var(--fp-info)/0.3)] bg-[rgb(var(--fp-info-border)/0.15)] text-[rgb(var(--fp-info))]"
                      : "border-white/[0.07] bg-white/[0.03] text-[rgb(var(--fp-muted))]"
                  )}>
                    {isAvailable ? (isCompleted ? "Selesai" : "Bisa dipelajari") : "Terkunci"}
                  </span>
                  {isAvailable && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[rgb(var(--fp-info))]">
                      {isCompleted ? "Buka lagi" : "Mulai"} <BookOpen size={13} />
                    </span>
                  )}
                </div>
              </div>
            );

            return (
              <Fragment key={lesson}>
              {isAvailable ? (
              <Link href={lesson === 1 ? "/irodori/elementary-2/lesson-1" : lesson === 2 ? "/irodori/elementary-2/lesson-2" : lesson === 3 ? "/irodori/elementary-2/lesson-3" : lesson === 4 ? "/irodori/elementary-2/lesson-4" : lesson === 5 ? "/irodori/elementary-2/lesson-5" : lesson === 6 ? "/irodori/elementary-2/lesson-6" : lesson === 7 ? "/irodori/elementary-2/lesson-7" : lesson === 8 ? "/irodori/elementary-2/lesson-8" : lesson === 9 ? "/irodori/elementary-2/lesson-9" : lesson === 10 ? "/irodori/elementary-2/lesson-10" : lesson === 11 ? "/irodori/elementary-2/lesson-11" : lesson === 12 ? "/irodori/elementary-2/lesson-12" : lesson === 13 ? "/irodori/elementary-2/lesson-13" : lesson === 14 ? "/irodori/elementary-2/lesson-14" : lesson === 15 ? "/irodori/elementary-2/lesson-15" : lesson === 16 ? "/irodori/elementary-2/lesson-16" : lesson === 17 ? "/irodori/elementary-2/lesson-17" : "/irodori/elementary-2/lesson-18"} className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fp-info))]">
                {card}
              </Link>
            ) : (
              <div>{card}</div>
            )}
              {(lesson === 6 || lesson === 12) && (
                <InFeedAd slot={lesson === 6 ? 1 : 2} />
              )}
              </Fragment>
            );
          })}
        </div>
      </section>

      <p className="rounded-2xl border border-[rgb(var(--fp-info-border)/0.2)] bg-[rgb(var(--fp-card-deep)/0.7)] p-4 text-xs leading-6 text-[rgb(var(--fp-muted))]">
        <span className="font-bold text-[rgb(var(--fp-info))]">Catatan:</span> Dasar 2
        adalah jalur A2 tersendiri setelah Dasar 1. Progres pelajaran di
        jalur ini tidak mengubah progres Minna no Nihongo atau JLPT.
      </p>
    </main>
  );
}
