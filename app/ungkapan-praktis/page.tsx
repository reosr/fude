"use client";

import Link from "next/link";
import { useStudyProgress } from "@/lib/study-progress";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  BriefcaseBusiness,
  HeartPulse,
  House,
  Hotel,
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
    <div className="fude-practical-page relative mx-auto max-w-5xl space-y-7 pb-10">
      <Link
        href="/"
        aria-label="Kembali ke Beranda"
        className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card)/0.7)] px-3 text-xs font-semibold text-[rgb(var(--fp-gold-bright))] transition-colors hover:border-[rgb(var(--fp-gold)/0.55)] hover:bg-[rgb(var(--fp-card-raised))]"
      >
        <ArrowLeft size={14} />
        Kembali ke Beranda
      </Link>

      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[rgb(var(--fp-gold)/0.32)] bg-[rgb(var(--fp-gold)/0.12)] text-[rgb(var(--fp-gold-bright))]">
          <MessageCircle size={24} />
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[rgb(var(--fp-gold))]">
            KOMUNIKASI SEHARI-HARI
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[rgb(var(--fp-text))] sm:text-3xl">
            Ungkapan &amp; Percakapan Praktis
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[rgb(var(--fp-muted))]">
            Pelajari cara berbicara dalam situasi nyata di Jepang, memahami variasi kesopanan,
            dan memilih respons yang sesuai dengan lawan bicara.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.8)] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[rgb(var(--fp-text))]">Jalur komunikasi praktis</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">10 kategori tersedia · progres penyelesaianmu</p>
          </div>
          <span className="rounded-full border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-bg)/0.65)] px-3 py-1 text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
            {completedCount} / 10 selesai
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[rgb(var(--fp-bg))]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-gold))] to-[rgb(var(--fp-success-border))] transition-all duration-500"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[rgb(var(--fp-dim))]">
          Materi ini melengkapi halaman Baca. Cerita dan latihan membaca yang sudah ada tetap berada di sana.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link href="/kosakata" className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.7)] p-3 transition-colors hover:border-[rgb(var(--fp-gold)/0.5)]">
          <p className="text-xs font-bold text-[rgb(var(--fp-text))]">Kosakata gabungan</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[rgb(var(--fp-muted))]">Temukan kata dari Minna, Irodori, dan Ungkapan Praktis.</p>
        </Link>
        <Link href="/flashcard" className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.7)] p-3 transition-colors hover:border-[rgb(var(--fp-gold)/0.5)]">
          <p className="text-xs font-bold text-[rgb(var(--fp-text))]">Flashcard</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[rgb(var(--fp-muted))]">Latih ingatan kosakata dari seluruh sumber belajar.</p>
        </Link>
        <Link href="/baca" className="rounded-xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card)/0.7)] p-3 transition-colors hover:border-[rgb(var(--fp-gold)/0.5)]">
          <p className="text-xs font-bold text-[rgb(var(--fp-text))]">Latihan Baca</p>
          <p className="mt-1 text-[11px] leading-relaxed text-[rgb(var(--fp-muted))]">Baca cerita dan lanjutkan ke ungkapan yang relevan.</p>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {categories.map((category) => {
          const Icon = category.icon;
          const isCompleted = progress.completedPracticalCategories.includes(category.id);
          const content = (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className={"flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border " + (category.available ? "border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-gold)/0.12)] text-[rgb(var(--fp-gold-bright))]" : "border-[rgb(var(--fp-line)/0.10)] bg-[#262523] text-[rgb(var(--fp-dim))]")}>
                  <Icon size={21} />
                </div>
                <span className="text-[11px] font-bold tracking-wider text-[rgb(var(--fp-dim))]">
                  {category.number}
                </span>
              </div>
              <div className="mt-4">
                <h2 className={"text-base font-bold " + (category.available ? "text-[rgb(var(--fp-text))] group-hover:text-[rgb(var(--fp-gold-bright))]" : "text-[rgb(var(--fp-muted))]")}>
                  {category.title}
                </h2>
                <p className="mt-1.5 min-h-[42px] text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
                  {category.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[rgb(var(--fp-line)/0.08)] pt-3">
                <span className={"inline-flex items-center gap-1 text-[10px] font-semibold " + (isCompleted ? "text-[rgb(var(--fp-success))]" : category.available ? "text-[rgb(var(--fp-muted))]" : "text-[rgb(var(--fp-dim))]")}>
                  {isCompleted ? <><CheckCircle2 size={12} /> Selesai dipelajari</> : category.lessons}
                </span>
                {category.available ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
                    Buka <ArrowRight size={14} />
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-[rgb(var(--fp-dim))]">Segera hadir</span>
                )}
              </div>
            </>
          );

          return category.available ? (
            <Link
              key={category.number}
              href={category.href}
              className="group rounded-2xl border border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-card)/0.9)] p-4 transition-all hover:-translate-y-0.5 hover:border-[rgb(var(--fp-gold)/0.7)] hover:bg-[rgb(var(--fp-card-raised))] sm:p-5"
            >
              {content}
            </Link>
          ) : (
            <div
              key={category.number}
              aria-disabled="true"
              className="rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-deep)/0.7)] p-4 opacity-80 sm:p-5"
            >
              {content}
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-[rgb(var(--fp-line)/0.10)] bg-[rgb(var(--fp-card-deep)/0.8)] p-4">
        <BookOpen className="mt-0.5 shrink-0 text-[rgb(var(--fp-gold))]" size={18} />
        <p className="text-xs leading-relaxed text-[rgb(var(--fp-muted))]">
          <span className="font-semibold text-[rgb(var(--fp-text))]">Catatan:</span> materi baru berfokus pada pilihan ungkapan,
          cara merespons, dan etika komunikasi. Untuk membaca cerita lengkap dengan audio, furigana, dan romaji,
          tetap gunakan menu Latihan Baca.
        </p>
      </div>
    </div>
  );
}
