"use client";

import Link from "next/link";
import InFeedAd from "@/components/InFeedAd";
import { Fragment } from "react";
import { useStudyProgress } from "@/lib/study-progress";
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  BriefcaseBusiness,
  HeartPulse,
  House,
  Hotel,
  Layers,
  MessageCircle,
  ShoppingBag,
  TrainFront,
  Users,
  Utensils,
  GraduationCap,
} from "lucide-react";
import "../profil/fude-profile-themes.css";

const categories = [
  {
    number: "01",
    id: "salam-perkenalan",
    title: "Salam dan Perkenalan",
    description: "Menyapa, memperkenalkan diri dan orang lain, serta membuka percakapan.",
    icon: Users,
    href: "/ungkapan-praktis/salam-perkenalan",
    available: true,
    lessons: "Materi pertama tersedia",
  },
  {
    number: "02",
    id: "belanja-minimarket",
    title: "Belanja dan Minimarket",
    description: "Bertanya barang, ukuran, harga, pembayaran, dan bantuan pegawai.",
    icon: ShoppingBag,
    href: "/ungkapan-praktis/belanja-minimarket",
    available: true,
    lessons: "Materi kedua tersedia",
  },
  {
    number: "03",
    id: "restoran-makanan",
    title: "Restoran dan Makanan",
    description: "Reservasi, memilih menu, memesan hidangan, dan membayar.",
    icon: Utensils,
    href: "/ungkapan-praktis/restoran-makanan",
    available: true,
    lessons: "Materi ketiga tersedia",
  },
  {
    number: "04",
    id: "transportasi-perjalanan",
    title: "Transportasi dan Perjalanan",
    description: "Tiket, peron, pindah kereta, bus, jadwal, dan kendala perjalanan.",
    icon: TrainFront,
    href: "/ungkapan-praktis/transportasi-perjalanan",
    available: true,
    lessons: "Materi keempat tersedia",
  },
  {
    number: "05",
    id: "tempat-tinggal-sehari-hari",
    title: "Tempat Tinggal dan Kehidupan Sehari-hari",
    description: "Masalah rumah, tetangga, aturan sampah, paket, dan fasilitas gedung.",
    icon: House,
    href: "/ungkapan-praktis/tempat-tinggal-sehari-hari",
    available: true,
    lessons: "Materi kelima tersedia",
  },
  {
    number: "06",
    id: "kesehatan-keadaan-darurat",
    title: "Kesehatan dan Keadaan Darurat",
    description: "Mendaftar di klinik, menjelaskan gejala, bertanya tentang obat, dan meminta bantuan darurat.",
    icon: HeartPulse,
    href: "/ungkapan-praktis/kesehatan-keadaan-darurat",
    available: true,
    lessons: "Materi keenam tersedia",
  },
  {
    number: "07",
    id: "sekolah-pendidikan",
    title: "Sekolah dan Pendidikan",
    description: "Bertanya kepada guru, meminta izin, mengurus tugas, dan kerja kelompok.",
    icon: GraduationCap,
    href: "/ungkapan-praktis/sekolah-pendidikan",
    available: true,
    lessons: "Materi ketujuh tersedia",
  },
  {
    number: "08",
    id: "pekerjaan-kantor",
    title: "Pekerjaan dan Lingkungan Kantor",
    description: "Komunikasi dengan atasan, instruksi kerja, laporan, rapat, dan izin.",
    icon: BriefcaseBusiness,
    href: "/ungkapan-praktis/pekerjaan-kantor",
    available: true,
    lessons: "Materi kedelapan tersedia",
  },
  {
    number: "09",
    id: "hotel-akomodasi",
    title: "Hotel dan Akomodasi",
    description: "Reservasi, check-in, fasilitas kamar, bantuan, dan check-out.",
    icon: Hotel,
    href: "/ungkapan-praktis/hotel-akomodasi",
    available: true,
    lessons: "Materi kesembilan tersedia",
  },
  {
    number: "10",
    id: "komunikasi-hubungan-sosial",
    title: "Komunikasi dan Hubungan Sosial",
    description: "Telepon, pesan, ajakan, penolakan sopan, dan menyampaikan pendapat.",
    icon: MessageCircle,
    href: "/ungkapan-praktis/komunikasi-hubungan-sosial",
    available: true,
    lessons: "Materi kesepuluh tersedia",
  },
];

export default function UngkapanPraktisPage() {
  const progress = useStudyProgress();
  const completedCount = categories.filter((category) =>
    progress.completedPracticalCategories.includes(category.id)
  ).length;
  const completionPercent = Math.round((completedCount / categories.length) * 100);

  return (
    <div className="fude-practical-page pra-index relative mx-auto max-w-5xl space-y-6 pb-10">
      <Link
        href="/"
        aria-label="Kembali ke Beranda"
        className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card)/0.7)] px-3 text-xs font-semibold text-[rgb(var(--fp-gold-bright))] transition-colors hover:border-[rgb(var(--fp-gold)/0.55)] hover:bg-[rgb(var(--fp-card-raised))]"
      >
        <ArrowLeft size={14} />
        Kembali ke Beranda
      </Link>

      <header className="pra-hero">
        <span className="pra-hero__mark" aria-hidden="true">
          話
        </span>
        <div className="pra-hero__inner">
          <p className="pra-kicker">KOMUNIKASI SEHARI-HARI</p>
          <h1 className="pra-title">Ungkapan &amp; Percakapan Praktis</h1>
          <p className="pra-sub">
            Pelajari cara berbicara dalam situasi nyata di Jepang, memahami variasi kesopanan,
            dan memilih respons yang sesuai dengan lawan bicara.
          </p>
          <div className="pra-hero__progress">
            <div className="pra-hero__progress-row">
              <span>Jalur komunikasi praktis · {categories.length} kategori</span>
              <b>
                {completedCount} / {categories.length} selesai
              </b>
            </div>
            <div className="pra-bar" aria-hidden="true">
              <div className="pra-bar__fill" style={{ width: `${completionPercent}%` }} />
            </div>
          </div>
        </div>
      </header>

      <div className="pra-quick">
        <Link href="/kosakata" className="pra-quick__card">
          <BookOpen size={17} className="mt-0.5 shrink-0 text-[rgb(var(--fp-gold-bright))]" />
          <span>
            <span className="pra-quick__title block">Kosakata gabungan</span>
            <span className="pra-quick__desc block">Temukan kata dari Minna, Irodori, dan Ungkapan Praktis.</span>
          </span>
        </Link>
        <Link href="/flashcard" className="pra-quick__card">
          <Layers size={17} className="mt-0.5 shrink-0 text-[rgb(var(--fp-gold-bright))]" />
          <span>
            <span className="pra-quick__title block">Flashcard</span>
            <span className="pra-quick__desc block">Latih ingatan kosakata dari seluruh sumber belajar.</span>
          </span>
        </Link>
        <Link href="/baca" className="pra-quick__card">
          <BookMarked size={17} className="mt-0.5 shrink-0 text-[rgb(var(--fp-gold-bright))]" />
          <span>
            <span className="pra-quick__title block">Latihan Baca</span>
            <span className="pra-quick__desc block">Baca cerita dan lanjutkan ke ungkapan yang relevan.</span>
          </span>
        </Link>
      </div>

      <section className="space-y-3">
        <div className="pra-section-head">
          <div>
            <p className="pra-kicker">PILIH SITUASI</p>
            <h2>Daftar kategori</h2>
            <p className="pra-section-sub">Mulai dari situasi yang paling sering kamu hadapi.</p>
          </div>
          <span className="shrink-0 rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.1)] px-3 py-1.5 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
            {completedCount} / {categories.length} selesai
          </span>
        </div>

        <div className="pra-cats">
          {categories.map((category, index) => {
            const Icon = category.icon;
            const isCompleted = progress.completedPracticalCategories.includes(category.id);
            const content = (
              <>
                <span className="pra-cat__num" aria-hidden="true">
                  {category.number}
                </span>
                <div className="pra-cat__top">
                  <span className="pra-cat__icon">
                    <Icon size={21} />
                  </span>
                  <div className="min-w-0">
                    <span className="pra-cat__label">KATEGORI {category.number}</span>
                    <h3 className="pra-cat__title">{category.title}</h3>
                  </div>
                </div>
                <p className="pra-cat__desc">{category.description}</p>
                <div className="pra-cat__foot">
                  <span className={isCompleted ? "pra-cat__status pra-cat__status--done" : "pra-cat__status"}>
                    {isCompleted ? (
                      <>
                        <CheckCircle2 size={12} /> Selesai dipelajari
                      </>
                    ) : (
                      category.lessons
                    )}
                  </span>
                  {category.available ? (
                    <span className="pra-cat__go">
                      Buka <ArrowRight size={14} />
                    </span>
                  ) : (
                    <span className="pra-cat__status">Segera hadir</span>
                  )}
                </div>
              </>
            );

            return (
              <Fragment key={category.number}>
                {category.available ? (
                  <Link
                    href={category.href}
                    className="group pra-cat"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    {content}
                  </Link>
                ) : (
                  <div
                    aria-disabled="true"
                    className="pra-cat pra-cat--soon"
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    {content}
                  </div>
                )}
                {index === 4 && <InFeedAd slot={1} />}
              </Fragment>
            );
          })}
        </div>
      </section>

      <div className="pra-note">
        <BookOpen className="mt-0.5 shrink-0 text-[rgb(var(--fp-gold))]" size={18} />
        <p>
          <span className="font-bold text-[rgb(var(--fp-text))]">Catatan:</span> materi ini berfokus pada pilihan ungkapan,
          cara merespons, dan etika komunikasi. Untuk membaca cerita lengkap dengan audio, furigana, dan romaji,
          tetap gunakan menu Latihan Baca.
        </p>
      </div>
    </div>
  );
}
