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

const implementedLessons = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const lessons = [
  { number: 1, topic: "Hal yang disukai dan kegiatan favorit", title: "Futsal itu apa, ya?", description: "Memahami komentar tentang olahraga favorit, mengundang teman ke acara, dan menulis pesan untuk membatalkan rencana." },
  { number: 2, topic: "Hal yang disukai dan kegiatan favorit", title: "Saya paling suka menonton drama.", description: "Membaca ulasan, membicarakan film atau drama, dan menjelaskan apa yang disukai beserta alasannya." },
  { number: 3, topic: "Di mana kamu akan tinggal?", title: "Bagaimana persiapan pindahanmu?", description: "Mencari informasi tempat tinggal, memahami rekomendasi lokasi, dan meminta bantuan pindahan." },
  { number: 4, topic: "Di mana kamu akan tinggal?", title: "Sepertinya AC-nya rusak...", description: "Melaporkan masalah tempat tinggal, menyampaikan keluhan, dan menjelaskan kondisi lingkungan rumah." },
  { number: 5, topic: "Makanan sehari-hari", title: "Restoran seperti apa yang bagus?", description: "Memesan makanan, merekomendasikan restoran, dan memahami penjelasan tentang makanan khas." },
  { number: 6, topic: "Makanan sehari-hari", title: "Saya memasak sendiri setiap hari.", description: "Membicarakan belanja bahan makanan, kebiasaan makan, dan cara mengatur menu sehari-hari." },
  { number: 7, topic: "Berkenalan dengan orang", title: "Saya berharap bisa berteman dengan banyak orang.", description: "Memahami saran tentang cara berkenalan, mencari informasi klub, dan memperkenalkan diri dengan lebih lengkap." },
  { number: 8, topic: "Berkenalan dengan orang", title: "Bolehkah saya duduk di sebelahmu?", description: "Memulai percakapan dengan orang baru, merespons obrolan ringan, dan memahami artikel tentang kesan pertama." },
  { number: 9, topic: "Bahasa Jepang dan diriku", title: "Apa yang membuatmu tertarik belajar bahasa Jepang?", description: "Menyampaikan tujuan belajar, bertanya tentang dialek, serta menceritakan pengalaman belajar bahasa Jepang." },
  { number: 10, topic: "Bahasa Jepang dan diriku", title: "Bagaimana caramu belajar bahasa Jepang?", description: "Memilih sumber belajar, bertukar cara belajar, dan menulis profil untuk mencari teman bertukar bahasa." },
  { number: 11, topic: "Apa yang kamu lakukan dalam situasi seperti ini?", title: "Ini email penipuan.", description: "Mengenali pesan mencurigakan, memahami aturan, dan menanggapi permintaan untuk mengonfirmasi identitas." },
  { number: 12, topic: "Apa yang kamu lakukan dalam situasi seperti ini?", title: "Saya membutuhkan ambulans.", description: "Menawarkan bantuan, menyampaikan informasi darurat, dan menceritakan pengalaman sulit secara runtut." },
  { number: 13, topic: "Hubungan dengan orang lain", title: "Selamat atas pernikahanmu.", description: "Mengucapkan selamat, bertukar kabar, meminta saran tentang hadiah, dan memahami sambutan dalam sebuah acara." },
  { number: 14, topic: "Hubungan dengan orang lain", title: "Saya sedang menghadapi masalah dengan teman.", description: "Mendengarkan masalah pertemanan, menggambarkan karakter, dan menyampaikan saran yang spesifik." },
  { number: 15, topic: "Serunya bepergian", title: "Saya ingin melihat Sakurajima.", description: "Memahami video dan artikel wisata, lalu menjelaskan tempat yang ingin dikunjungi." },
  { number: 16, topic: "Serunya bepergian", title: "Saya berhasil mengambil banyak foto bagus.", description: "Mengirim kabar selama perjalanan, meminta penyesuaian layanan, dan menceritakan pengalaman berwisata." },
  { number: 17, topic: "Bekerja di Jepang", title: "Saya akan menjelaskan tugas staf di area layanan.", description: "Memberi instruksi saat bekerja, memahami aturan di tempat kerja, dan menyampaikan permintaan atau masalah." },
  { number: 18, topic: "Bekerja di Jepang", title: "Saya senang sekali kalau bisa bekerja di sana.", description: "Memahami laporan tentang pekerjaan, membaca informasi lowongan kerja, dan menjelaskan kemampuan saat wawancara." },
];

export default function IrodoriPreIntermediatePage() {
  const progress = useIrodoriProgress();
  const { isAdmin } = useAdminAccess();
  const guestLoginRequired = useGuestLoginRequired();
  const loginRequiredForNext = guestLoginRequired === true &&
    isIrodoriLessonUnlocked("pre-intermediate", 2, progress.completedLessons);
  const completedCount = progress.completedLessons.filter((id) => id.startsWith("preintermediate-")).length;
  const availableCount = lessons.filter((lesson) =>
    !(guestLoginRequired === true && lesson.number >= 2) &&
    (isAdmin || isIrodoriLessonUnlocked("pre-intermediate", lesson.number, progress.completedLessons))
  ).length;
  const topics = [...new Set(lessons.map((lesson) => lesson.topic))];

  return (
    <main className="fude-irodori-course-list mx-auto max-w-5xl space-y-7 pb-12">
      <header className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-soft)/0.45)] bg-gradient-to-br from-[rgb(var(--fp-card-raised))] via-[rgb(var(--fp-bg))] to-[rgb(var(--fp-bg))] p-6 shadow-[0_18px_60px_rgba(0,0,0,0.3)] md:p-9">
        <div className="pointer-events-none absolute -right-5 -top-10 select-none font-mincho text-[180px] leading-none text-[rgb(var(--fp-gold-pale)/0.08)]">彩</div>
        <div className="relative z-10">
          <p className="text-[9px] font-black tracking-[0.24em] text-[rgb(var(--fp-gold-pale))]">IRODORI • PRA-MENENGAH</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div><h1 className="font-mincho text-3xl font-bold text-[rgb(var(--fp-gold-pale))] md:text-4xl">Pra-Menengah</h1><p className="mt-1 text-sm font-semibold text-[rgb(var(--fp-gold-pale))]">Tingkat A2/B1 · {availableCount} dari 18 terbuka</p></div>
            <span className="rounded-xl border border-[rgb(var(--fp-gold-pale)/0.25)] bg-[rgb(var(--fp-gold-soft)/0.2)] px-3 py-2 text-[10px] font-bold text-[rgb(var(--fp-gold-pale))]">9 topik • {availableCount}/18 terbuka</span>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[rgb(var(--fp-text))]">Mengembangkan kemampuan untuk memahami informasi yang lebih panjang, bertukar pendapat, menjelaskan pengalaman, membaca teks praktis, dan menyampaikan pesan dengan lebih terstruktur.</p>
          <div className="mt-5 max-w-md rounded-xl border border-white/[0.07] bg-black/20 p-3">
            <div className="flex items-center justify-between text-[10px]"><span className="font-semibold text-[rgb(var(--fp-muted))]">Progres Irodori Pra-Menengah</span><span className="font-bold text-[rgb(var(--fp-gold-pale))]">{completedCount}/18 selesai</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-card))]"><div className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-gold-soft))] to-[rgb(var(--fp-gold-pale))] transition-all" style={{ width: (completedCount / 18) * 100 + "%" }} /></div>
            
          </div>
        </div>
      </header>
      <section className="space-y-4">
        <div><p className="text-[9px] font-black tracking-[0.22em] text-[rgb(var(--fp-gold-pale))]">MATERI PRA-MENENGAH A2/B1</p><h2 className="mt-1 text-xl font-black text-[rgb(var(--fp-gold-pale))]">Daftar pelajaran</h2><p className="mt-1 text-xs leading-6 text-[rgb(var(--fp-muted))]">Sembilan topik dengan 18 pelajaran. Pelajaran dibuka bertahap sesuai progresmu; selesaikan satu pelajaran untuk membuka pelajaran berikutnya.</p></div>
        <IrodoriLoginBanner show={loginRequiredForNext} />
        <div className="space-y-5">
          {topics.map((topic, topicIndex) => (
            <Fragment key={topic}>
            <section className="space-y-3">
              <div className="flex items-center gap-3"><span className="h-px flex-1 bg-[rgb(var(--fp-gold-soft)/0.35)]" /><h3 className="text-center text-[10px] font-black tracking-[0.14em] text-[rgb(var(--fp-gold-pale))]">{topic}</h3><span className="h-px flex-1 bg-[rgb(var(--fp-gold-soft)/0.35)]" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                {lessons.filter((lesson) => lesson.topic === topic).map((lesson) => {
                  const lessonId = "preintermediate-" + String(lesson.number).padStart(2, "0");
                  const isImplemented = implementedLessons.includes(lesson.number);
                  const unlockedByProgress = isIrodoriLessonUnlocked("pre-intermediate", lesson.number, progress.completedLessons);
                  const loginBlocked = guestLoginRequired === true && lesson.number >= 2;
                  const isCompleted = !loginBlocked && progress.completedLessons.includes(lessonId);
                  const isAvailable = isImplemented && !loginBlocked && (isAdmin || unlockedByProgress);
                  const card = (
                    <div className={"relative isolate h-full overflow-hidden rounded-2xl border p-4 shadow-lg shadow-black/10 transition-all " + (isAvailable ? "border-[rgb(var(--fp-gold-soft)/0.35)] bg-gradient-to-br from-[rgb(var(--fp-card-raised)/0.6)] to-[rgb(var(--fp-bg))] group-hover:-translate-y-0.5 group-hover:border-[rgb(var(--fp-gold-pale)/0.55)]" : "border-white/[0.07] bg-[rgb(var(--fp-bg)/0.8)] opacity-75")}>
                      <div className="flex items-center justify-between gap-3"><span className="text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-pale))]">PELAJARAN {String(lesson.number).padStart(2, "0")}</span><span className={"inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-bold " + (isCompleted ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300" : isAvailable ? "border-[rgb(var(--fp-gold-pale)/0.25)] bg-[rgb(var(--fp-gold-soft)/0.15)] text-[rgb(var(--fp-gold-pale))]" : "border-white/10 bg-white/[0.04] text-[rgb(var(--fp-muted))]")}>{isCompleted ? <CheckCircle2 size={11} /> : isAvailable ? <BookOpen size={11} /> : <Lock size={11} />}{isCompleted ? "Selesai" : isAvailable ? "Bisa dipelajari" : "Terkunci"}</span></div>
                      <h4 className="mt-3 text-sm font-bold leading-6 text-[rgb(var(--fp-gold-pale))]">{lesson.title}</h4><p className="mt-2 text-[10px] leading-5 text-[rgb(var(--fp-muted))]">{lesson.description}</p>
                    </div>
                  );
                  return isAvailable ? <Link key={lesson.number} href={"/irodori/pre-intermediate/lesson-" + lesson.number} className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--fp-gold-pale))]">{card}</Link> : <div key={lesson.number}>{card}</div>;
                })}
              </div>
            </section>
            {(topicIndex === 2 || topicIndex === 5) && (
              <InFeedAd slot={topicIndex === 2 ? 1 : 2} />
            )}
            </Fragment>
          ))}
        </div>
      </section>
      <p className="rounded-2xl border border-[rgb(var(--fp-gold-soft)/0.25)] bg-[rgb(var(--fp-card)/0.7)] p-4 text-xs leading-6 text-[rgb(var(--fp-muted))]"><span className="font-bold text-[rgb(var(--fp-gold-pale))]">Catatan:</span> Pra-Menengah merupakan jalur A2/B1 tersendiri setelah materi Dasar. Tingkat bahasa pada aktivitas dapat berbeda antara A2 dan B1 sesuai target komunikasi di setiap pelajaran.</p>
    </main>
  );
}
