"use client";

import GoogleAuthButton from "@/components/GoogleAuthButton";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { Pencil, Award, Camera, X } from "lucide-react";
import ProfileEditModal from "@/components/ProfileEditModal";
import type { ProfilePhotoSettings } from "@/components/ProfilePhotoEditor";
import { getProgress } from "../../lib/progress";
import practicalVocabData from "@/data/practical-vocab.json";
import storyIndex from "@/data/story-index.json";
import jlptIndex from "@/data/jlpt-index.json";
import { getMemorizedSyncState } from "../../lib/memorized";
import { isMemorizedVocabKey } from "@/lib/vocab-identity";
import { useIrodoriProgress } from "@/lib/irodori-progress";
import { getCompletedJlptSetIds, useStudyProgress } from "@/lib/study-progress";
import LevelBadge from "../../components/LevelBadge";
import ProfilePicture from "../../components/ProfilePicture";
import {
  DEFAULT_PROFILE,
  getFudeProfile,
  getFudeXp,
  getLevelInfo,
  getRankForLevel,
  RANKS,
  saveFudeProfile,
  PROFILE_UPDATED_EVENT,
  XP_UPDATED_EVENT,
  type FudeProfile,
} from "../../lib/gamification";
import {
  saveProfilePhoto,
  getProfilePhoto,
  deleteProfilePhoto,
  PROFILE_PHOTO_UPDATED_EVENT,
} from "../../lib/profile-photo";

import "./fude-profile-themes.css";
import "./profil.css";
import RankFrame, { getRankTier, useRankStyle } from "@/components/RankFrame";
import FrameSelector from "@/components/FrameSelector";
import ProfileInsights from "./ProfileInsights";

const PROFILE_DESCRIPTION = "Pelajar bahasa Jepang di Fude";

const JLPT_TOTAL_SETS = (
  jlptIndex as { sets?: { id: string }[] }[]
).reduce((sum, level) => sum + (level.sets?.length ?? 0), 0);

// Isi bar naik halus dari 0 saat halaman muncul dan setiap nilainya berubah.
// Bila nilai turun (misal naik level), bar mulai lagi dari 0 tanpa animasi mundur.
function useBarFill(target: number) {
  const [fill, setFill] = useState({ width: 0, snap: false });
  const widthRef = useRef(0);

  useEffect(() => {
    let outer = 0;
    let inner = 0;

    const apply = () => {
      widthRef.current = target;
      setFill({ width: target, snap: false });
    };

    outer = window.requestAnimationFrame(() => {
      if (target < widthRef.current) {
        widthRef.current = 0;
        setFill({ width: 0, snap: true });
      }
      inner = window.requestAnimationFrame(apply);
    });

    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
    };
  }, [target]);

  return fill;
}

const BAR_MOVE =
  "transition-[width] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

// Bar utama: isi bergradasi, cahaya berdenyut di belakangnya, dan kilau yang lewat pelan.
function GlowBar({
  percent,
  ariaLabel,
  valueNow,
  valueMax,
}: {
  percent: number;
  ariaLabel: string;
  valueNow: number;
  valueMax: number;
}) {
  const { width, snap } = useBarFill(percent);
  const move = snap ? "" : BAR_MOVE;

  return (
    <div
      className="relative"
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={valueNow}
      aria-valuemin={0}
      aria-valuemax={valueMax}
    >
      <div
        aria-hidden="true"
        className={`fude-bar-glow pointer-events-none absolute inset-y-0 left-0 rounded-full bg-[rgb(var(--fp-accent))] blur-md ${move}`}
        style={{ width: `${width}%` }}
      />
      <div className="relative h-3 overflow-hidden rounded-full border border-[rgb(var(--fp-line)/0.04)] bg-[rgb(var(--fp-track))]">
        <div
          className={`relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[rgb(var(--fp-accent-deep))] via-[rgb(var(--fp-accent))] to-[rgb(var(--fp-gold-bright))] ${move}`}
          style={{ width: `${width}%` }}
        >
          <span aria-hidden="true" className="fude-bar-shine absolute inset-y-0 left-0 w-1/3" />
        </div>
      </div>
    </div>
  );
}

const MINI_TONES = {
  gold: "bg-[rgb(var(--fp-gold))]",
  info: "bg-[rgb(var(--fp-info))]",
  success: "bg-[rgb(var(--fp-success))]",
} as const;

// Bar tipis di dalam kartu atribut yang punya batas jelas (misal 0/72).
function MiniBar({
  value,
  max,
  tone = "gold",
}: {
  value: number;
  max: number;
  tone?: keyof typeof MINI_TONES;
}) {
  const target = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const { width, snap } = useBarFill(target);

  return (
    <div
      aria-hidden="true"
      className="mt-3 h-1.5 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]"
    >
      <div
        className={`h-full rounded-full ${MINI_TONES[tone]} ${snap ? "" : BAR_MOVE}`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

// Angka naik dari nilai sebelumnya ke nilai baru. Langsung tampil bila reduced motion aktif.
function CountUp({ value, duration = 900 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = value < shownRef.current ? 0 : shownRef.current;
    let frame = 0;
    let startedAt = 0;

    const tick = (now: number) => {
      if (!startedAt) startedAt = now;
      const t = reduce ? 1 : Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (value - from) * eased);
      shownRef.current = next;
      setShown(next);
      if (t < 1) frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [value, duration]);

  return <span className="tabular-nums">{shown.toLocaleString("id-ID")}</span>;
}

// Jalur peringkat: dari rank sekarang menuju rank berikutnya, terisi seiring level dan EXP.
function RankTrack({ level, progressPercent }: { level: number; progressPercent: number }) {
  const current = getRankForLevel(level);
  const next = RANKS.find((rank) => rank.from > level);

  const target = next
    ? Math.min(
        100,
        ((level - current.from + progressPercent / 100) / (next.from - current.from)) * 100
      )
    : 100;

  const { width, snap } = useBarFill(target);
  const caption = next
    ? `${next.from - level} level lagi menuju ${next.name}`
    : "Peringkat tertinggi sudah tercapai";

  return (
    <div className="mt-5" role="img" aria-label={`Peringkat ${current.name}. ${caption}`}>
      <p className="mb-3 text-xs text-[rgb(var(--fp-muted))]">{caption}</p>

      <div className="relative h-4">
        <div className="absolute inset-x-[7px] top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-[rgb(var(--fp-track))]">
          <div
            className={`h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-accent-deep))] via-[rgb(var(--fp-accent))] to-[rgb(var(--fp-gold-bright))] ${snap ? "" : BAR_MOVE}`}
            style={{ width: `${width}%` }}
          />
        </div>

        <span
          aria-hidden="true"
          className="absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-[rgb(var(--fp-gold-bright))] bg-[rgb(var(--fp-gold))]"
        />
        <span
          aria-hidden="true"
          className={`absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 ${
            next
              ? "border-[rgb(var(--fp-line)/0.25)] bg-[rgb(var(--fp-card-deep))]"
              : "border-[rgb(var(--fp-gold-bright))] bg-[rgb(var(--fp-gold))]"
          }`}
        />
      </div>

      <div className="mt-2 flex justify-between gap-3 text-[11px]" aria-hidden="true">
        <div>
          <p className="font-black text-[rgb(var(--fp-gold-bright))]">
            {current.name}{" "}
            <span className="font-serif text-[10px] font-bold text-[rgb(var(--fp-muted))]">
              {current.kanji}
            </span>
          </p>
          <p className="text-[10px] text-[rgb(var(--fp-dim))]">LV {current.from}</p>
        </div>

        {next && (
          <div className="text-right">
            <p className="font-semibold text-[rgb(var(--fp-muted))]">
              {next.name}{" "}
              <span className="font-serif text-[10px] font-bold text-[rgb(var(--fp-dim))]">
                {next.kanji}
              </span>
            </p>
            <p className="text-[10px] text-[rgb(var(--fp-dim))]">LV {next.from}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Animasi bar. Kilau dan denyut cahaya mati otomatis bila pengguna memilih reduced motion.
const BAR_CSS = `
@keyframes fude-bar-shine {
  0%   { transform: translateX(-130%) skewX(-20deg); }
  55%, 100% { transform: translateX(430%) skewX(-20deg); }
}
@keyframes fude-bar-glow {
  0%, 100% { opacity: 0.3; }
  50%      { opacity: 0.65; }
}
.fude-bar-shine {
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.45), transparent);
  animation: fude-bar-shine 3.2s ease-in-out infinite;
}
.fude-bar-glow { animation: fude-bar-glow 2.8s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .fude-bar-shine { display: none; }
  .fude-bar-glow { animation: none; opacity: 0.45; }
}
`;

// Cincin progres SVG dengan animasi isi dari 0.
function RingStat({
  percent,
  tone = "var(--fp-gold-bright)",
  size = 62,
  stroke = 5,
  children,
}: {
  percent: number;
  /** Token rgb mentah, misal "var(--fp-gold-bright)". */
  tone?: string;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
}) {
  const target = Math.min(100, Math.max(0, percent));
  const { width } = useBarFill(target);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <span
      className="prof-ring relative inline-grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="prof-ring__track"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - width / 100)}
          className="prof-ring__value"
          style={{
            stroke: `rgb(${tone})`,
            transition: "stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-[11px] font-black tabular-nums text-[rgb(var(--fp-text))]">
        {children ?? `${Math.round(target)}%`}
      </span>
    </span>
  );
}

const TRACK_TONES: Record<"bab" | "jlpt" | "kata", string> = {
  bab: "var(--fp-gold-bright)",
  jlpt: "var(--fp-accent)",
  kata: "var(--fp-success)",
};

function arcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
) {
  const toXY = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };
  const start = toXY(startDeg);
  const end = toXY(endDeg);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function P5Head({
  index,
  kanji,
  kicker,
  title,
  hint,
}: {
  index: string;
  kanji: string;
  kicker: string;
  title: string;
  hint?: string;
}) {
  return (
    <div className="p5-head">
      <span aria-hidden="true" className="p5-head__no font-mincho">
        {index}
      </span>
      <div className="p5-head__text">
        <p className="p5-head__kicker">{kicker}</p>
        <h3 className="p5-head__title">{title}</h3>
        {hint && <p className="p5-head__hint">{hint}</p>}
      </div>
      <span aria-hidden="true" className="p5-head__seal font-mincho">
        {kanji}
      </span>
    </div>
  );
}

export default function Profil() {
  const irodoriProgress = useIrodoriProgress();
  const studyProgress = useStudyProgress();
  const [photoEditorFile, setPhotoEditorFile] = useState<File | null>(null);
  const [profile, setProfile] = useState<FudeProfile>(DEFAULT_PROFILE);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [photoReady, setPhotoReady] = useState(false);
  const [currentBab, setCurrentBab] = useState(1);
  const [completedBab, setCompletedBab] = useState(0);
  const [completedJLPT, setCompletedJLPT] = useState(0);
  const [memorizedWords, setMemorizedWords] = useState(0);
  const [totalXp, setTotalXp] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showFrames, setShowFrames] = useState(false);
  const [selectedStat, setSelectedStat] = useState(0);
  const [gaugeTrack, setGaugeTrack] = useState<"bab" | "jlpt" | "kata">("bab");
  const [wheelRot, setWheelRot] = useState(0);
  const [wheelDragging, setWheelDragging] = useState(false);
  const wheelRef = useRef<HTMLDivElement>(null);
  const wheelDragRef = useRef({ active: false, lastAngle: 0, rot: 0 });

  useEffect(() => {
    if (!showFrames) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowFrames(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showFrames]);
  const [savedStamp, setSavedStamp] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [photoLoading, setPhotoLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshData = () => {
    const progress = Number(getProgress());
    const safeProgress = Number.isFinite(progress)
      ? Math.min(51, Math.max(1, progress))
      : 1;

    setCurrentBab(safeProgress);
    setCompletedBab(Math.min(50, Math.max(0, safeProgress - 1)));
    setCompletedJLPT(getCompletedJlptSetIds().length);
    setMemorizedWords(getMemorizedSyncState().filter(isMemorizedVocabKey).length);
    setTotalXp(getFudeXp());
    setProfile(getFudeProfile());
  };

  const refreshPhoto = async () => {
    try {
      const blob = await getProfilePhoto();
      setPhotoSrc((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return blob ? URL.createObjectURL(blob) : null;
      });
    } catch (error) {
      console.error("Gagal membaca foto profil:", error);
    }
  };

  useEffect(() => {
    let active = true;
    let currentPhotoUrl: string | null = null;

    const loadPhoto = async () => {
      try {
        const blob = await getProfilePhoto();
        if (!active) return;

        if (currentPhotoUrl) URL.revokeObjectURL(currentPhotoUrl);
        currentPhotoUrl = blob ? URL.createObjectURL(blob) : null;
        setPhotoSrc(currentPhotoUrl);
      } catch (error) {
        console.error("Gagal memuat foto profil:", error);
      } finally {
        if (active) setPhotoReady(true);
      }
    };

    const refresh = () => {
      refreshData();
      void loadPhoto();
    };

    refreshData();
    setIsLoaded(true);
    void loadPhoto();

    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, loadPhoto);
    window.addEventListener(PROFILE_UPDATED_EVENT, refreshData);
    window.addEventListener(XP_UPDATED_EVENT, refreshData);
    window.addEventListener("storage", refresh);

    return () => {
      active = false;

      if (currentPhotoUrl) URL.revokeObjectURL(currentPhotoUrl);
      window.removeEventListener(PROFILE_PHOTO_UPDATED_EVENT, loadPhoto);
      window.removeEventListener(PROFILE_UPDATED_EVENT, refreshData);
      window.removeEventListener(XP_UPDATED_EVENT, refreshData);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (photoSrc) URL.revokeObjectURL(photoSrc);
    };
  }, [photoSrc]);

  useEffect(() => {
    if (!isEditing) return;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
    };
  }, [isEditing]);

  const irodoriPrefixes = ["starter-", "elementary1-", "elementary2-", "preintermediate-"];
  const completedIrodori = new Set(
    irodoriProgress.completedLessons.filter((id) =>
      irodoriPrefixes.some((prefix) => {
        if (!id.startsWith(prefix)) return false;
        const lessonNumber = Number(id.slice(prefix.length));
        return Number.isInteger(lessonNumber) && lessonNumber >= 1 && lessonNumber <= 18;
      })
    )
  ).size;
  const completedPractical = new Set(
    studyProgress.completedPracticalCategories.filter((id) =>
      practicalVocabData.some((category) => category.id === id)
    )
  ).size;
  const completedStories = new Set(
    studyProgress.completedStories.filter((id) =>
      storyIndex.some((story) => story.id === id)
    )
  ).size;

  const levelInfo = getLevelInfo(totalXp);
  const rankStyle = useRankStyle(levelInfo.level);
  const unlockedBab = Math.min(50, currentBab);
  const progressPercent = Math.round((completedBab / 50) * 100);

  const openEditor = () => {
    setPhotoEditorFile(null);
    setSaveError("");
    setPhotoError("");
    setIsEditing(true);
  };

  const closeEditor = () => {
    if (photoLoading) return;
    setPhotoEditorFile(null);
    setSaveError("");
    setPhotoError("");
    setIsEditing(false);
  };

  const saveProfile = async (
    draftName: string,
    draftPhotoSettings: ProfilePhotoSettings
  ) => {
    const cleanName = draftName.trim().slice(0, 24);

    if (!cleanName) {
      setSaveError("Nama tidak boleh kosong.");
      return;
    }

    setPhotoLoading(true);
    setSaveError("");

    try {
      // Simpan foto asli jika pengguna menggantinya.
      if (photoEditorFile) {
        await saveProfilePhoto(photoEditorFile);
        await refreshPhoto();
      }

      // Simpan nama dan pengaturan tampilan foto.
      saveFudeProfile({
        name: cleanName,
        ...draftPhotoSettings,
      });

      setPhotoEditorFile(null);

      // Stempel hanko tampil sebentar sebelum modal menutup.
      setSavedStamp(true);
      await new Promise<void>((resolve) => window.setTimeout(resolve, 800));
      setIsEditing(false);
      setSavedStamp(false);
    } catch {
      setSaveError(
        "Profil belum bisa disimpan. Coba lagi."
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  // Dipakai oleh input file, drag and drop, dan tempel (Ctrl+V).
  const acceptPhotoFile = (file: File) => {
    setPhotoError("");

    if (!file.type.startsWith("image/")) {
      setPhotoError("File harus berupa gambar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setPhotoEditorFile(file);
  };

  const handlePhotoUpload = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) acceptPhotoFile(file);
    event.target.value = "";
  };

  const handleDeletePhoto = async () => {
    try {
      await deleteProfilePhoto();
      await refreshPhoto();
      setPhotoError("");
    } catch {
      setPhotoError("Foto belum bisa dihapus. Coba lagi.");
    }
  };

  
  if (!isLoaded) return null;

  const statRows = [
    {
      tone: "var(--fp-gold-bright)",
      kanji: "学",
      short: "Bab",
      label: "Bab diselesaikan",
      tag: "BAB SELESAI",
      desc: "Selesaikan bab Minna no Nihongo satu per satu.",
      value: completedBab,
      max: 50,
    },
    {
      tone: "var(--fp-accent)",
      kanji: "試",
      short: "JLPT",
      label: "Set JLPT selesai",
      tag: "UJIAN SELESAI",
      desc: "Kerjakan set latihan JLPT sampai tuntas.",
      value: completedJLPT,
      max: JLPT_TOTAL_SETS,
    },
    {
      tone: "var(--fp-gold-soft)",
      kanji: "彩",
      short: "Irodori",
      label: "Pelajaran Irodori",
      tag: "JALUR KOMUNIKASI",
      desc: "Ikuti pelajaran Irodori untuk komunikasi sehari-hari.",
      value: completedIrodori,
      max: 72,
    },
    {
      tone: "var(--fp-gold-bright)",
      kanji: "話",
      short: "Praktis",
      label: "Kategori ungkapan",
      tag: "KOMUNIKASI PRAKTIS",
      desc: "Pelajari tiap kategori ungkapan praktis.",
      value: completedPractical,
      max: practicalVocabData.length,
    },
    {
      tone: "var(--fp-info)",
      kanji: "読",
      short: "Cerita",
      label: "Cerita dibaca",
      tag: "LATIHAN BACA",
      desc: "Baca cerita pendek untuk melatih pemahaman.",
      value: completedStories,
      max: storyIndex.length,
    },
    {
      tone: "var(--fp-success)",
      kanji: "覚",
      short: "Hafal",
      label: "Kata dihafal",
      tag: "FLASHCARD • TARGET 50",
      desc: "Hafalkan kosakata lewat flashcard.",
      value: memorizedWords,
      max: 50,
    },
  ];

  const selectedRow = statRows[Math.min(selectedStat, statRows.length - 1)];
  const selectedPercent =
    selectedRow.max > 0
      ? Math.round(Math.min(100, Math.max(0, (selectedRow.value / selectedRow.max) * 100)))
      : 0;

  const gaugeTracks: {
    id: "bab" | "jlpt" | "kata";
    tab: string;
    kanji: string;
    kicker: string;
    value: number;
    total: number;
    sub: string;
    stats: [string, string][];
  }[] = [
    {
      id: "bab",
      tab: "Bab",
      kanji: "章",
      kicker: "BAB • MINNA NO NIHONGO",
      value: completedBab,
      total: 50,
      sub: `Bab ${unlockedBab} sedang dipelajari`,
      stats: [
        ["Selesai", `${completedBab} bab`],
        ["Terbuka", `${Math.min(50, unlockedBab)} bab`],
        ["Tersisa", `${Math.max(0, 50 - completedBab)} bab`],
      ],
    },
    {
      id: "jlpt",
      tab: "JLPT",
      kanji: "試",
      kicker: "UJIAN • JLPT",
      value: completedJLPT,
      total: JLPT_TOTAL_SETS,
      sub: "Latihan ujian JLPT yang sudah tuntas",
      stats: [
        ["Selesai", `${completedJLPT} set`],
        ["Total", `${JLPT_TOTAL_SETS} set`],
        ["Tersisa", `${Math.max(0, JLPT_TOTAL_SETS - completedJLPT)} set`],
      ],
    },
    {
      id: "kata",
      tab: "Flashcard",
      kanji: "覚",
      kicker: "KOSAKATA • FLASHCARD",
      value: memorizedWords,
      total: 50,
      sub: "Kata dihafal dari target 50 kata",
      stats: [
        ["Hafal", `${memorizedWords} kata`],
        ["Target", "50 kata"],
        ["Tersisa", `${Math.max(0, 50 - memorizedWords)} kata`],
      ],
    },
  ];

  const activeTrack =
    gaugeTracks.find((track) => track.id === gaugeTrack) ?? gaugeTracks[0];
  const trackPercent =
    activeTrack.total > 0
      ? Math.round(
          Math.min(100, Math.max(0, (activeTrack.value / activeTrack.total) * 100))
        )
      : 0;
  const wheelAngleAt = (clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const spinWheelTo = (index: number) => {
    setSelectedStat(index);
    setWheelRot((previous) => {
      const base = -index * 60;
      return base + Math.round((previous - base) / 360) * 360;
    });
  };

  const onWheelDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Pointer sintetis atau sudah dilepas: lanjut tanpa capture.
    }
    wheelDragRef.current = {
      active: true,
      lastAngle: wheelAngleAt(event.clientX, event.clientY),
      rot: wheelRot,
    };
    setWheelDragging(true);
  };

  const onWheelMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = wheelDragRef.current;
    if (!drag.active) return;
    const angle = wheelAngleAt(event.clientX, event.clientY);
    let delta = angle - drag.lastAngle;
    delta = ((delta + 540) % 360) - 180;
    drag.lastAngle = angle;
    drag.rot += delta;
    const index = ((Math.round(-drag.rot / 60) % 6) + 6) % 6;
    setWheelRot(drag.rot);
    setSelectedStat((previous) => (previous === index ? previous : index));
  };

  const onWheelUp = () => {
    const drag = wheelDragRef.current;
    if (!drag.active) return;
    drag.active = false;
    setWheelDragging(false);
    const index = ((Math.round(-drag.rot / 60) % 6) + 6) % 6;
    const base = -index * 60;
    setWheelRot(base + Math.round((drag.rot - base) / 360) * 360);
  };

  return (
    <div className="fude-profile-page relative max-w-5xl mx-auto space-y-6 pb-14">

      {/* HEADER */}
      <header className="prof-head flex items-center justify-between gap-4 px-1">
        <div>
          <p className="prof-head__eyebrow text-[10px] font-bold tracking-[0.3em] text-[rgb(var(--fp-gold))]">
            FUDE • ARSIP KARAKTER
          </p>
          <h1 className="text-2xl md:text-3xl font-black text-[rgb(var(--fp-text))] mt-1">
            旅人の記録
          </h1>
          <p className="text-xs text-[rgb(var(--fp-dim))] mt-1 tracking-wider">
            CATATAN PERJALANAN PEMAIN
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="prof-status hidden shrink-0 sm:flex">
            <span className="prof-status__dot" />
            <span className="text-[10px] font-bold tracking-widest text-[rgb(var(--fp-gold-pale))]">
              STATUS PEMAIN
            </span>
          </div>
          <GoogleAuthButton variant="chip" avatarSrc={photoSrc} />
        </div>
      </header>

            {/* CHARACTER HERO */}
      <section
        className="prof-hero"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const el = event.currentTarget;
          const box = el.getBoundingClientRect();
          const x = (event.clientX - box.left) / box.width;
          const y = (event.clientY - box.top) / box.height;
          el.style.setProperty("--mx", `${x * 100}%`);
          el.style.setProperty("--my", `${y * 100}%`);
          el.style.setProperty("--px", `${(x - 0.5) * 12}px`);
          el.style.setProperty("--py", `${(y - 0.5) * 12}px`);
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--px");
          event.currentTarget.style.removeProperty("--py");
        }}
        style={{
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgb(var(--fp-accent) / 0.22), transparent 32%), radial-gradient(circle at 10% 100%, rgb(var(--fp-gold-bright) / 0.12), transparent 40%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 65%)",
          borderColor: `rgba(${rankStyle.color}, 0.55)`,
          boxShadow: `0 18px 60px rgba(0,0,0,0.35), 0 0 42px rgba(${rankStyle.color}, 0.16)`,
        }}
      >
        <span aria-hidden="true" className="pi-spot" />
        {/* Ornamen latar diklip di dalam kartu; aura avatar bebas keluar ke atas */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]">
          {/* Japanese ornaments */}
          <div
            className="absolute right-6 top-6 text-[110px] font-serif leading-none pointer-events-none select-none transition-colors duration-700"
            style={{
              writingMode: "vertical-rl",
              color: `rgba(${rankStyle.color}, 0.1)`,
            }}
          >
            {rankStyle.kanji}
          </div>

          <div className="absolute -right-12 -bottom-24 w-72 h-72 rounded-full border border-[rgb(var(--fp-gold)/0.15)] pointer-events-none" />
          <div className="absolute -right-2 -bottom-16 w-56 h-56 rounded-full border border-[rgb(var(--fp-accent)/0.15)] pointer-events-none" />

          <svg
            className="absolute bottom-0 right-0 w-[55%] max-w-[420px] opacity-[0.13] pointer-events-none"
            viewBox="0 0 420 220"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="310" cy="70" r="48" style={{ fill: "rgb(var(--fp-accent))" }} />
            <path d="M0 210 L100 125 L160 180 L245 105 L420 210Z" style={{ fill: "rgb(var(--fp-dim))" }} />
            <path d="M210 210 V78 M345 210 V78" style={{ stroke: "rgb(var(--fp-gold-bright))" }} strokeWidth="15" />
            <path d="M175 78 H380 M195 55 H360" style={{ stroke: "rgb(var(--fp-accent))" }} strokeWidth="13" />
            <path d="M198 55 L180 78 M375 55 L395 78" style={{ stroke: "rgb(var(--fp-accent))" }} strokeWidth="9" />
          </svg>
        </div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-7 p-6 md:p-9">

          {/* AVATAR */}
          <div className="flex flex-col items-center justify-center pt-12 md:pt-8">
                        <div className="prof-hero__avatar z-10">
              <RankFrame
                level={levelInfo.level}
                className="h-[164px] w-[164px]"
                innerBackground="rgb(var(--fp-card-deep))"
                overlay={
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[rgb(var(--fp-gold)/0.5)] bg-[rgb(var(--fp-card-raised))] px-4 py-1 text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
                    PLAYER
                  </div>
                }
              >
                <div className="flex h-full w-full items-center justify-center">
                  {/* tombol foto yang sama persis seperti sekarang */}
                  <button
                    type="button"
                    onClick={openEditor}
                    aria-label="Ganti foto dan pengaturan profil"
                    title="Ganti foto profil"
                    className="group relative block rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[rgb(var(--fp-gold))]"
                  >
                    {photoReady ? (
                      <ProfilePicture
                        photoPositionX={profile.photoPositionX}
                        photoPositionY={profile.photoPositionY}
                        photoZoom={profile.photoZoom}
                        photoSrc={photoSrc}
                        size={144}
                        className="border border-[rgb(var(--fp-gold)/0.5)] transition group-hover:border-[rgb(var(--fp-gold-bright))]"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="block animate-pulse rounded-full border border-[rgb(var(--fp-gold)/0.35)] bg-[rgb(var(--fp-card-raised))]"
                        style={{ width: 144, height: 144 }}
                      />
                    )}
                    <span className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[rgb(var(--fp-card-deep))] bg-[rgb(var(--fp-gold))] text-[rgb(var(--fp-card-deep))] shadow-lg transition group-hover:scale-105 group-hover:bg-[rgb(var(--fp-gold-bright))]">
                      <Camera size={16} />
                    </span>
                  </button>
                </div>
              </RankFrame>
            </div>



            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />
          </div>

          {/* PLAYER INFORMATION */}
          <div className="relative z-10 min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold tracking-[0.25em] text-[rgb(var(--fp-gold))]">
                冒険者 • PETUALANG
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-[rgb(var(--fp-gold)/0.4)] to-transparent" />
            </div>

            <p className="text-[10px] font-bold tracking-widest text-[rgb(var(--fp-dim))]">
              NAMA PEMAIN
            </p>

            <h2 className="prof-hero__name mt-1 text-3xl md:text-4xl font-black text-[rgb(var(--fp-text))] break-words">
              {profile.name}
            </h2>

            <p className="text-xs text-[rgb(var(--fp-muted))] mt-2">
              {PROFILE_DESCRIPTION}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <LevelBadge currentBab={currentBab} />

              <span className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.1)] px-3 py-1.5 text-[10px] font-bold text-[rgb(var(--fp-gold-bright))]">
                <Award size={13} />
                {levelInfo.rank}
              </span>
            </div>

            {/* EXP */}
            <div className="prof-hero__glass mt-7 p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[10px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold))]">
                    経験値 • PENGALAMAN
                  </p>
                  <p className="text-xs text-[rgb(var(--fp-dim))] mt-1">
                    Progres level
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-black text-[rgb(var(--fp-text))] tabular-nums">
                    <CountUp value={totalXp} />
                  </p>
                  <p className="text-[9px] text-[rgb(var(--fp-dim))]">TOTAL EXP</p>
                </div>
              </div>

              <div className="flex justify-between text-[10px] font-bold mb-2">
                <span className="text-[rgb(var(--fp-muted))]">
                  {levelInfo.currentExp} / {levelInfo.requiredExp} EXP
                </span>
                <span className="text-[rgb(var(--fp-gold-bright))]">
                  {Math.round(levelInfo.progressPercent)}%
                </span>
              </div>

              <GlowBar
                percent={levelInfo.progressPercent}
                ariaLabel="Experience menuju level berikutnya"
                valueNow={levelInfo.currentExp}
                valueMax={levelInfo.requiredExp}
              />

              <div className="mt-2 flex justify-between gap-3 text-[11px] text-[rgb(var(--fp-muted))]">
                <span className="font-bold text-[rgb(var(--fp-text))]">LV {levelInfo.level}</span>
                <span>
                  {levelInfo.remainingExp} EXP menuju LV {levelInfo.level + 1}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={openEditor}
              className="prof-hero__edit mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[rgb(var(--fp-gold)/0.4)] px-5 py-3 text-xs font-bold tracking-wider text-[rgb(var(--fp-gold-pale))] sm:w-fit"
            >
              <Pencil size={14} />
              EDIT KARAKTER
            </button>

            {photoError && (
              <p className="text-xs text-red-400 mt-3">{photoError}</p>
            )}
          </div>
        </div>
      </section>

      <div className="p5-stack">
        {/* COLLECTION */}
        <section>
          <P5Head
            index="01"
            kanji="宝"
            kicker="KOLEKSI • 宝物"
            title="Lemari Aura"
            hint="Buka lemari untuk memasang bingkai."
          />

          <button
            type="button"
            onClick={() => setShowFrames(true)}
            aria-haspopup="dialog"
            className="p5-aura prof-reveal"
          >
            <span aria-hidden="true" className="p5-aura__watermark font-mincho">
              宝
            </span>
            <span aria-hidden="true" className="p5-aura__orb">
              <span className="p5-aura__orb-ring" />
              <span className="p5-aura__orb-core font-mincho">枠</span>
            </span>
            <span className="p5-aura__body">
              <span className="p5-aura__kicker">BINGKAI &amp; AURA • 枠</span>
              <span className="p5-aura__title">Ganti Bingkai Karakter</span>
              <span className="p5-aura__desc">
                Pratinjau langsung di kartu profil dan dock navigasi.
              </span>
            </span>
            <span aria-hidden="true" className="p5-aura__go">
              <span className="p5-aura__go-label">BUKA</span>
              <span className="p5-aura__go-arrow">→</span>
            </span>
          </button>
        </section>

        {/* PLAYER ATTRIBUTES */}
        <section>
          <P5Head
            index="02"
            kanji="力"
            kicker="STATUS • 能力値"
            title="Enam Keahlian"
            hint="Putar roda atau ketuk segel untuk memilih."
          />

          <div
            className="p5-wheel-card prof-reveal"
            style={{ "--tone": selectedRow.tone } as CSSProperties}
          >
            <div className="p5-wheel-card__top">
              <span className="p5-wheel-card__tag font-mincho">六芸</span>
              <span className="p5-wheel-card__cap">SERET UNTUK MEMUTAR</span>
            </div>

            <div
              ref={wheelRef}
              role="group"
              aria-label="Roda enam keahlian. Seret atau pakai tombol panah."
              tabIndex={0}
              onKeyDown={(event) => {
                const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? 5 : 0;
                if (!step) return;
                event.preventDefault();
                spinWheelTo((selectedStat + step) % 6);
              }}
              className={`p5-wheel${wheelDragging ? " is-dragging" : ""}`}
              onPointerDown={onWheelDown}
              onPointerMove={onWheelMove}
              onPointerUp={onWheelUp}
              onPointerCancel={onWheelUp}
            >
              <span aria-hidden="true" className="p5-wheel__needle" />
              <div
                className="p5-wheel__disc"
                style={{ transform: `rotate(${wheelRot}deg)` }}
              >
                <svg viewBox="0 0 320 320" className="p5-wheel__svg" aria-hidden="true">
                  <circle cx="160" cy="160" r="146" className="p5-wheel__ticks" />
                  <circle cx="160" cy="160" r="112" className="p5-wheel__groove" />
                  {statRows.map((row, index) => {
                    const center = -90 + index * 60;
                    const d = arcPath(160, 160, 112, center - 26, center + 26);
                    const percent =
                      row.max > 0
                        ? Math.min(100, Math.max(0, (row.value / row.max) * 100))
                        : 0;
                    const active = selectedStat === index;
                    const rad = (center * Math.PI) / 180;
                    return (
                      <g key={row.tag}>
                        <path
                          d={d}
                          className="p5-wheel__seg"
                          style={{
                            stroke: active ? `rgb(${row.tone} / 0.22)` : undefined,
                          }}
                        />
                        <path
                          d={d}
                          className="p5-wheel__seg-fill"
                          pathLength={1}
                          strokeDasharray="1"
                          strokeDashoffset={1 - percent / 100}
                          style={{
                            stroke: `rgb(${row.tone})`,
                            opacity: active ? 1 : 0.55,
                          }}
                        />
                        <circle
                          cx={160 + 112 * Math.cos(rad)}
                          cy={160 + 112 * Math.sin(rad)}
                          r={active ? 5.5 : 4}
                          className="p5-wheel__node"
                          style={{
                            fill: `rgb(${row.tone})`,
                            opacity: active ? 1 : 0.6,
                          }}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="p5-wheel__hub">
                <span
                  className="p5-wheel__hub-kanji font-mincho"
                  style={{ color: `rgb(${selectedRow.tone})` }}
                >
                  {selectedRow.kanji}
                </span>
                <span className="p5-wheel__hub-pct font-mincho">
                  <CountUp value={selectedPercent} />%
                </span>
                <span className="p5-wheel__hub-label">
                  {selectedRow.tag.split(" • ")[0]}
                </span>
              </div>
            </div>

            <div className="p5-chips" role="group" aria-label="Pilih keahlian">
              {statRows.map((row, index) => (
                <button
                  key={row.tag}
                  type="button"
                  onClick={() => spinWheelTo(index)}
                  aria-pressed={selectedStat === index}
                  className={`p5-chip${selectedStat === index ? " is-active" : ""}`}
                  style={{ "--tone": row.tone } as CSSProperties}
                >
                  <span aria-hidden="true" className="p5-chip__kanji font-mincho">
                    {row.kanji}
                  </span>
                  <span className="p5-chip__label">{row.short}</span>
                </button>
              ))}
            </div>
          </div>

          <div
            key={selectedRow.tag}
            className="p5-plate prof-reveal"
            style={{ "--tone": selectedRow.tone } as CSSProperties}
          >
            <span aria-hidden="true" className="p5-plate__bar" />
            <div className="min-w-0 flex-1">
              <p className="p5-plate__kicker">RINCIAN • {selectedRow.tag}</p>
              <p className="p5-plate__label">{selectedRow.label}</p>
              <p className="p5-plate__desc">{selectedRow.desc}</p>
              <p className="p5-plate__next">
                {selectedRow.value >= selectedRow.max
                  ? "Sudah tuntas. Pertahankan!"
                  : `Kurang ${selectedRow.max - selectedRow.value} lagi menuju ${selectedRow.max}.`}
              </p>
            </div>
            <div className="p5-plate__score">
              <span className="p5-plate__value font-mincho">
                <CountUp value={selectedRow.value} />
              </span>
              <span className="p5-plate__max">/ {selectedRow.max}</span>
            </div>
          </div>
        </section>

        {/* LEARNING QUEST */}
        <section>
          <P5Head
            index="03"
            kanji="歩"
            kicker="MISI • 学習の旅"
            title="Jejak Langkah"
            hint="Ketuk satu pilar untuk melihat rinciannya."
          />

          <div className="p5-pillars prof-reveal">
            <span aria-hidden="true" className="p5-pillars__watermark font-mincho">
              旅
            </span>
            <div
              className="p5-pillars__grid"
              role="group"
              aria-label="Pilih jalur belajar"
            >
              {gaugeTracks.map((track) => {
                const percent =
                  track.total > 0
                    ? Math.min(
                        100,
                        Math.max(0, Math.round((track.value / track.total) * 100))
                      )
                    : 0;
                const active = gaugeTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setGaugeTrack(track.id)}
                    aria-pressed={active}
                    className={`p5-pillar${active ? " is-active" : ""}`}
                    style={
                      {
                        "--tone": TRACK_TONES[track.id],
                        "--fill": `${Math.max(percent, 3)}%`,
                      } as CSSProperties
                    }
                  >
                    <span aria-hidden="true" className="p5-pillar__ink" />
                    <span className="p5-pillar__top">
                      <span
                        aria-hidden="true"
                        className="p5-pillar__kanji font-mincho"
                      >
                        {track.kanji}
                      </span>
                      <span className="p5-pillar__tab">{track.tab}</span>
                    </span>
                    <span className="p5-pillar__bottom">
                      <span className="p5-pillar__pct font-mincho">
                        <CountUp value={percent} />%
                      </span>
                      <span className="p5-pillar__frac">
                        {track.value} / {track.total}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div key={activeTrack.id} className="p5-pillars__read">
              <div className="p5-pillars__head">
                <div className="min-w-0">
                  <p className="p5-pillars__kicker">{activeTrack.kicker}</p>
                  <p className="p5-pillars__sub">{activeTrack.sub}</p>
                </div>
                <span
                  aria-hidden="true"
                  className="p5-pillars__badge font-mincho"
                  style={{ color: `rgb(${TRACK_TONES[activeTrack.id]})` }}
                >
                  {activeTrack.kanji}
                </span>
              </div>
              <dl className="p5-pillars__stats">
                {activeTrack.stats.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section>
          <P5Head
            index="04"
            kanji="道"
            kicker="ARAH • 道しるべ"
            title="Langkah Selanjutnya"
            hint="Ketuk kanji untuk menyorot keahlian di roda."
          />
          <ProfileInsights rows={statRows} selected={selectedStat} onPick={spinWheelTo} />
        </section>
      </div>

      {/* FOOTER QUOTE */}
      <footer className="prof-footer prof-reveal">
        <span aria-hidden="true" className="prof-footer__line" />
        <p className="shrink-0 text-center text-[11px]">
          <span className="font-mincho text-[rgb(var(--fp-gold-bright))]">継続は力なり</span>
          <span className="text-[rgb(var(--fp-dim))]"> — Ketekunan adalah kekuatan</span>
        </p>
        <span aria-hidden="true" className="prof-footer__line" />
      </footer>

      {/* LEMARI AURA (dialog bingkai, portal ke document.body) */}
      {showFrames &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fsd-back"
            onClick={(event) => {
              if (event.target === event.currentTarget) setShowFrames(false);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="fude-frames-title"
              className="fsd-panel"
            >
              <header className="fsd-head">
                <span aria-hidden="true" className="fsd-seal font-mincho">
                  宝
                </span>
                <div className="min-w-0 flex-1">
                  <p className="fsd-kicker">LEMARI AURA • 宝物</p>
                  <h2 id="fude-frames-title" className="fsd-title">
                    Pilih Bingkai &amp; Aura
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFrames(false)}
                  aria-label="Tutup lemari"
                  className="fsd-close"
                >
                  <X size={18} />
                </button>
              </header>
              <div className="fsd-body">
                <FrameSelector level={levelInfo.level} />
              </div>
            </section>
          </div>,
          document.body
        )}

      {/* EDIT CHARACTER MODAL (dirender lewat portal ke document.body) */}
      <ProfileEditModal
        open={isEditing}
        profileName={profile.name}
        profileSettings={{
          photoPositionX: profile.photoPositionX ?? 50,
          photoPositionY: profile.photoPositionY ?? 50,
          photoZoom: profile.photoZoom ?? 1,
        }}
        photoSrc={photoSrc}
        file={photoEditorFile}
        level={levelInfo.level}
        rankName={levelInfo.rank}
        rankColor={rankStyle.color}
        rankKanji={rankStyle.kanji}
        saving={photoLoading}
        saved={savedStamp}
        saveError={saveError}
        photoError={photoError}
        onClose={closeEditor}
        onSave={saveProfile}
        onChoosePhoto={() => fileInputRef.current?.click()}
        onPickFile={acceptPhotoFile}
      />

      <style>{BAR_CSS}</style>
    </div>
  );
}