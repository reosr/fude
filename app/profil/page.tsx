"use client";

import GoogleAuthButton from "@/components/GoogleAuthButton";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ChangeEvent } from "react";
import {
  Pencil,
  BookOpen,
  Trophy,
  Target,
  Save,
  X,
  Trash2,
  Award,
  MessageCircle,
  BookText,
  Layers,
  Camera,
  AlertCircle,
  Loader2,
} from "lucide-react";
import ProfilePhotoEditor, {
  type ProfilePhotoSettings,
} from "@/components/ProfilePhotoEditor";
import { getProgress } from "../../lib/progress";
import practicalVocabData from "@/data/practical-vocab.json";
import storyIndex from "@/data/story-index.json";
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
import RankFrame, { getRankTier, useRankStyle } from "@/components/RankFrame";
import FrameSelector from "@/components/FrameSelector";

const PROFILE_DESCRIPTION = "Pelajar bahasa Jepang di Fude";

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

// Animasi ringan untuk modal edit profil: hanya opacity dan transform.
const EDIT_CSS = `
@keyframes fude-edit-backdrop {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes fude-edit-panel {
  from { opacity: 0; transform: translateY(18px) scale(0.96); }
  to   { opacity: 1; transform: none; }
}
@keyframes fude-edit-sheen {
  0%   { transform: translateX(-160%) skewX(-18deg); }
  60%, 100% { transform: translateX(420%) skewX(-18deg); }
}
@keyframes fude-edit-spin {
  to { transform: rotate(360deg); }
}
.fude-edit-backdrop { animation: fude-edit-backdrop 0.22s ease-out both; }
.fude-edit-panel { animation: fude-edit-panel 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
.fude-edit-sheen { animation: fude-edit-sheen 4.5s ease-in-out infinite; }
.fude-edit-spin { animation: fude-edit-spin 0.8s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .fude-edit-backdrop, .fude-edit-panel { animation: none; }
  .fude-edit-sheen { display: none; }
  .fude-edit-spin { animation: none; }
}
`;

export default function Profil() {
  const irodoriProgress = useIrodoriProgress();
  const studyProgress = useStudyProgress();
  const [photoEditorFile, setPhotoEditorFile] = useState<File | null>(null);
  const [profile, setProfile] = useState<FudeProfile>(DEFAULT_PROFILE);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [currentBab, setCurrentBab] = useState(1);
  const [completedBab, setCompletedBab] = useState(0);
  const [completedJLPT, setCompletedJLPT] = useState(0);
  const [memorizedWords, setMemorizedWords] = useState(0);
  const [totalXp, setTotalXp] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);
  const [draftName, setDraftName] = useState(DEFAULT_PROFILE.name);
  const [draftPhotoSettings, setDraftPhotoSettings] =
  useState<ProfilePhotoSettings>({
    photoPositionX: 50,
    photoPositionY: 50,
    photoZoom: 1,
  });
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
      }
    };

    const refresh = () => {
      refreshData();
      void loadPhoto();
    };

    const initialRefresh = window.requestAnimationFrame(() => {
      refreshData();
      setIsLoaded(true);
    });
    void loadPhoto();

    window.addEventListener(PROFILE_PHOTO_UPDATED_EVENT, loadPhoto);
    window.addEventListener(PROFILE_UPDATED_EVENT, refreshData);
    window.addEventListener(XP_UPDATED_EVENT, refreshData);
    window.addEventListener("storage", refresh);

    return () => {
      active = false;
      window.cancelAnimationFrame(initialRefresh);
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

  useEffect(() => {
    if (!isEditing) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !photoLoading) {
        setPhotoEditorFile(null);
        setSaveError("");
        setPhotoError("");
        setIsEditing(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isEditing, photoLoading]);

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
    setDraftName(profile.name);

    setDraftPhotoSettings({
      photoPositionX: profile.photoPositionX ?? 50,
      photoPositionY: profile.photoPositionY ?? 50,
      photoZoom: profile.photoZoom ?? 1,
    });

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

  const saveProfile = async () => {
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
      setIsEditing(false);
    } catch {
      setSaveError(
        "Profil belum bisa disimpan. Coba lagi."
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  const handlePhotoUpload = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setPhotoError("");

    if (!file.type.startsWith("image/")) {
      setPhotoError("File harus berupa gambar.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Ukuran foto maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    setPhotoEditorFile(file);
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

  return (
    <div className="fude-profile-page relative max-w-5xl mx-auto space-y-6 pb-14">

      {/* HEADER */}
      <header className="flex items-center justify-between px-1">
        <div>
          <p className="text-[10px] font-bold tracking-[0.3em] text-[rgb(var(--fp-gold))]">
            FUDE • ARSIP KARAKTER
          </p>
          <h1 className="text-2xl md:text-3xl font-black text-[rgb(var(--fp-text))] mt-1">
            旅人の記録
          </h1>
          <p className="text-xs text-[rgb(var(--fp-dim))] mt-1 tracking-wider">
            CATATAN PERJALANAN PEMAIN
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-card))] rounded-full px-4 py-2">
          <span className="w-2 h-2 rounded-full bg-[rgb(var(--fp-accent))]" />
          <span className="text-[10px] font-bold tracking-widest text-[rgb(var(--fp-gold-pale))]">
            STATUS PEMAIN
          </span>
        </div>
      </header>

            {/* CHARACTER HERO */}
      <section
        className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.5)] bg-[rgb(var(--fp-hero-base))] shadow-[0_18px_60px_rgba(0,0,0,0.35)] transition-[border-color,box-shadow] duration-700"
        style={{
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgb(var(--fp-accent) / 0.22), transparent 32%), radial-gradient(circle at 10% 100%, rgb(var(--fp-gold-bright) / 0.12), transparent 40%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 65%)",
          borderColor: `rgba(${rankStyle.color}, 0.55)`,
          boxShadow: `0 18px 60px rgba(0,0,0,0.35), 0 0 42px rgba(${rankStyle.color}, 0.16)`,
        }}
      >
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

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-7 p-6 md:p-9">

          {/* AVATAR */}
          <div className="flex flex-col items-center justify-center pt-12 md:pt-8">
                        <div className="relative">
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
                    <ProfilePicture
                      photoPositionX={profile.photoPositionX}
                      photoPositionY={profile.photoPositionY}
                      photoZoom={profile.photoZoom}
                      photoSrc={photoSrc}
                      size={132}
                      className="border border-[rgb(var(--fp-gold)/0.5)] transition group-hover:border-[rgb(var(--fp-gold-bright))]"
                    />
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
          <div className="min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold tracking-[0.25em] text-[rgb(var(--fp-gold))]">
                冒険者 • PETUALANG
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-[rgb(var(--fp-gold)/0.4)] to-transparent" />
            </div>

            <p className="text-[10px] font-bold tracking-widest text-[rgb(var(--fp-dim))]">
              NAMA PEMAIN
            </p>

            <h2 className="mt-1 text-3xl md:text-4xl font-black text-[rgb(var(--fp-text))] break-words">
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
            <div className="mt-7 rounded-2xl border border-[rgb(var(--fp-line)/0.07)] bg-[rgb(var(--fp-inset)/0.25)] p-4">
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
              className="mt-5 flex items-center justify-center gap-2 w-full sm:w-fit rounded-xl border border-[rgb(var(--fp-gold)/0.4)] bg-[rgb(var(--fp-gold)/0.1)] px-5 py-3 text-xs font-bold tracking-wider text-[rgb(var(--fp-gold-pale))] hover:bg-[rgb(var(--fp-gold)/0.2)] hover:border-[rgb(var(--fp-gold)/0.7)] transition-all"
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

      {/* PLAYER ATTRIBUTES */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 rounded-full bg-[rgb(var(--fp-accent))]" />
          <div>
            <p className="text-[9px] font-bold tracking-[0.25em] text-[rgb(var(--fp-gold))]">
              STATUS • 能力値
            </p>
            <h3 className="text-lg font-black text-[rgb(var(--fp-text))]">
              Atribut Pemain
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-a))] to-[rgb(var(--fp-card-deep))] p-5">
            <div className="absolute -right-3 -top-3 text-6xl text-[rgb(var(--fp-gold)/0.1)] font-serif">
              学
            </div>
            <BookOpen size={21} className="text-[rgb(var(--fp-gold-soft))] mb-4" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]">
              <CountUp value={completedBab} />
            </p>
            <p className="text-xs text-[rgb(var(--fp-muted))] mt-1">
              Bab diselesaikan
            </p>
            <p className="text-[9px] text-[rgb(var(--fp-gold))] mt-2 tracking-widest">
              BAB SELESAI
            </p>
            <MiniBar value={completedBab} max={50} tone="gold" />
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-accent)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-b))] to-[rgb(var(--fp-card-deep))] p-5">
            <div className="absolute -right-3 -top-3 text-6xl text-[rgb(var(--fp-accent)/0.1)] font-serif">
              試
            </div>
            <Trophy size={21} className="text-[rgb(var(--fp-accent))] mb-4" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]">
              <CountUp value={completedJLPT} />
            </p>
            <p className="text-xs text-[rgb(var(--fp-muted))] mt-1">
              Set JLPT selesai
            </p>
            <p className="text-[9px] text-[rgb(var(--fp-accent))] mt-2 tracking-widest">
              UJIAN SELESAI
            </p>
          </div>

          <div className="relative order-first col-span-2 overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-c))] to-[rgb(var(--fp-card-deep))] p-5">
            <div className="absolute -right-3 -top-3 text-6xl text-[rgb(var(--fp-gold)/0.1)] font-serif">
              道
            </div>
            <Award size={21} className="text-[rgb(var(--fp-gold-soft))] mb-4" />
            <p className="text-4xl md:text-5xl font-black text-[rgb(var(--fp-text))]">
              LEVEL {levelInfo.level}
            </p>
            <p className="text-xs text-[rgb(var(--fp-muted))] mt-1">
              {levelInfo.rank}
            </p>
            <p className="text-[9px] text-[rgb(var(--fp-gold))] mt-2 tracking-widest">
              PERINGKAT PEMAIN
            </p>
            <RankTrack level={levelInfo.level} progressPercent={levelInfo.progressPercent} />
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-a))] to-[rgb(var(--fp-card-deep))] p-5">
            <BookOpen size={21} className="mb-4 text-[rgb(var(--fp-gold-soft))]" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]"><CountUp value={completedIrodori} />/72</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Pelajaran Irodori selesai</p>
            <p className="mt-2 text-[9px] tracking-widest text-[rgb(var(--fp-gold))]">JALUR KOMUNIKASI</p>
            <MiniBar value={completedIrodori} max={72} tone="gold" />
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-a))] to-[rgb(var(--fp-card-deep))] p-5">
            <MessageCircle size={21} className="mb-4 text-[rgb(var(--fp-gold-soft))]" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]"><CountUp value={completedPractical} />/{practicalVocabData.length}</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Kategori ungkapan selesai</p>
            <p className="mt-2 text-[9px] tracking-widest text-[rgb(var(--fp-gold))]">KOMUNIKASI PRAKTIS</p>
            <MiniBar value={completedPractical} max={practicalVocabData.length} tone="gold" />
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-info-border)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-info-card))] to-[rgb(var(--fp-card-deep))] p-5">
            <BookText size={21} className="mb-4 text-[rgb(var(--fp-info))]" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]"><CountUp value={completedStories} />/{storyIndex.length}</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Cerita selesai dibaca</p>
            <p className="mt-2 text-[9px] tracking-widest text-[rgb(var(--fp-info))]">LATIHAN BACA</p>
            <MiniBar value={completedStories} max={storyIndex.length} tone="info" />
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-success-border)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-success-card))] to-[rgb(var(--fp-card-deep))] p-5 md:col-span-2">
            <div className="absolute -right-3 -top-3 text-6xl text-[rgb(var(--fp-success)/0.1)] font-serif">
              覚
            </div>
            <Layers size={21} className="mb-4 text-[rgb(var(--fp-success))]" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]"><CountUp value={memorizedWords} /></p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Kata di daftar hafalan</p>
            <p className="mt-2 text-[9px] tracking-widest text-[rgb(var(--fp-success))]">FLASHCARD</p>
          </div>
        </div>
      </section>

      {/* LEARNING QUEST */}
      <section className="relative overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.4)] bg-[rgb(var(--fp-card))] p-6 md:p-7">
        <div className="absolute right-0 top-0 text-[150px] leading-none font-serif text-[rgb(var(--fp-gold)/0.035)] pointer-events-none">
          道
        </div>

        <div className="relative">
          <div className="flex justify-between items-start gap-3 mb-6">
            <div>
              <p className="text-[9px] font-black tracking-[0.25em] text-[rgb(var(--fp-gold))]">
                MISI UTAMA • 学習の旅
              </p>
              <h3 className="text-xl font-black text-[rgb(var(--fp-text))] mt-1">
                Perjalanan Belajar
              </h3>
              <p className="text-xs text-[rgb(var(--fp-dim))] mt-1">
                Minna no Nihongo • Bab 1–50
              </p>
            </div>

            <div className="min-w-[72px] rounded-xl border border-[rgb(var(--fp-gold-dark)/0.55)] bg-[rgb(var(--fp-card-raised))] px-3 py-2 text-right shrink-0 shadow-sm">
              <p className="text-xl font-bold text-[rgb(var(--fp-text))]">
                {progressPercent}%
              </p>
              <p className="text-[8px] font-semibold tracking-widest text-[rgb(var(--fp-accent))]">
                TUNTAS
              </p>
            </div>
          </div>

          <GlowBar
            percent={progressPercent}
            ariaLabel="Progres bab Minna no Nihongo"
            valueNow={completedBab}
            valueMax={50}
          />

          <div className="flex justify-between text-[10px] text-[rgb(var(--fp-muted))] mt-3">
            <span>{completedBab} Bab selesai</span>
            <span>{unlockedBab} / 50 Bab terbuka</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-6">
            <div className="rounded-xl bg-[rgb(var(--fp-inset)/0.2)] border border-[rgb(var(--fp-line)/0.05)] p-3 text-center">
              <p className="text-lg font-black text-[rgb(var(--fp-gold-bright))]">
                {completedBab}
              </p>
              <p className="text-[9px] text-[rgb(var(--fp-dim))]">TUNTAS</p>
            </div>
            <div className="rounded-xl bg-[rgb(var(--fp-inset)/0.2)] border border-[rgb(var(--fp-line)/0.05)] p-3 text-center">
              <p className="text-lg font-black text-[rgb(var(--fp-text))]">
                {unlockedBab}
              </p>
              <p className="text-[9px] text-[rgb(var(--fp-dim))]">TERBUKA</p>
            </div>
            <div className="rounded-xl bg-[rgb(var(--fp-inset)/0.2)] border border-[rgb(var(--fp-line)/0.05)] p-3 text-center">
              <p className="text-lg font-black text-[rgb(var(--fp-text))]">
                {50 - completedBab}
              </p>
              <p className="text-[9px] text-[rgb(var(--fp-dim))]">TERSISA</p>
            </div>
          </div>
        </div>
      </section>

      {/* FRAME & AURA PICKER */}
      <FrameSelector level={levelInfo.level} />

      {/* COLLECTION */}
      <section className="relative overflow-hidden rounded-3xl border border-[rgb(var(--fp-gold)/0.25)] bg-gradient-to-r from-[rgb(var(--fp-card-raised))] to-[rgb(var(--fp-card-deep))] p-5 md:p-6">
        <div className="absolute right-5 top-1 text-8xl font-serif text-[rgb(var(--fp-gold)/0.07)] pointer-events-none">
          宝
        </div>

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[9px] font-black tracking-[0.25em] text-[rgb(var(--fp-gold))]">
              KOLEKSI • 宝物
            </p>
            <h3 className="text-lg font-black text-[rgb(var(--fp-text))] mt-1">
              Perlengkapan & Koleksi
            </h3>
            <p className="text-xs text-[rgb(var(--fp-muted))] mt-1">
              Lencana, bingkai, dan berbagai koleksi karakter.
            </p>
          </div>

          <span
            aria-label="Fitur koleksi belum tersedia"
            className="inline-flex items-center justify-center rounded-xl border border-[rgb(var(--fp-gold-dark)/0.55)] bg-[rgb(var(--fp-card-raised))] px-4 py-3 text-[10px] font-semibold tracking-wider text-[rgb(var(--fp-text))] shadow-sm"
          >
            BELUM TERSEDIA
          </span>
        </div>
      </section>

      {/* ACCOUNT */}
      <section className="rounded-2xl border border-[rgb(var(--fp-line)/0.07)] bg-[rgb(var(--fp-card))] p-4">
        <div className="flex items-center gap-2 mb-3">
          <Target size={16} className="text-[rgb(var(--fp-gold))]" />
          <p className="text-[10px] font-bold tracking-[0.2em] text-[rgb(var(--fp-muted))]">
            AKUN PEMAIN
          </p>
        </div>
        <GoogleAuthButton />
      </section>

      {/* EDIT CHARACTER MODAL */}
{isEditing && portalReady && createPortal(
        <div
          className="fude-edit-backdrop fixed inset-0 z-[220] flex items-center justify-center overflow-y-auto bg-[#090B0E]/70 p-3 backdrop-blur-md sm:p-5"
          onClick={closeEditor}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-busy={photoLoading}
            aria-labelledby="edit-profile-title"
            onClick={(event) => event.stopPropagation()}
            className="fude-edit-panel relative my-auto w-full max-w-[440px] max-h-[92dvh] overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card))] shadow-[0_28px_90px_rgba(0,0,0,0.65),0_0_0_1px_rgb(var(--fp-accent)/0.12),inset_0_1px_0_rgb(255_255_255/0.06)]"
          >
            {/* Latar dekoratif: pendar lembut, titik halus, dan kilau tipis di tepi atas */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgb(var(--fp-gold)/0.14),transparent_60%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_100%,rgb(var(--fp-accent)/0.12),transparent_65%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(rgb(var(--fp-gold)/0.16)_1px,transparent_1px)] opacity-60 [background-size:22px_22px]" />
              <span className="fude-edit-sheen absolute left-0 top-0 h-px w-1/2 bg-gradient-to-r from-transparent via-[rgb(var(--fp-gold-bright)/0.85)] to-transparent" />
            </div>

            <div className="relative max-h-[92dvh] overflow-y-auto p-5 md:p-6">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[rgb(var(--fp-gold)/0.35)] bg-gradient-to-br from-[rgb(var(--fp-gold)/0.18)] to-[rgb(var(--fp-accent)/0.14)] font-serif text-xl leading-none text-[rgb(var(--fp-gold-bright))] shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]"
                  >
                    人
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold tracking-[0.28em] text-[rgb(var(--fp-gold))]">
                      KUSTOMISASI KARAKTER
                    </p>
                    <h3
                      id="edit-profile-title"
                      className="mt-1 text-lg font-black leading-tight text-[rgb(var(--fp-text))] md:text-xl"
                    >
                      人物設定 <span className="text-[rgb(var(--fp-gold)/0.6)]">•</span> Pengaturan Profil
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={photoLoading}
                  aria-label="Tutup"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-btn)/0.75)] text-[rgb(var(--fp-muted))] transition duration-200 hover:rotate-90 hover:border-[rgb(var(--fp-gold)/0.4)] hover:bg-[rgb(var(--fp-btn-hover))] hover:text-[rgb(var(--fp-text))] active:scale-95 disabled:opacity-40"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="mb-5 h-px bg-gradient-to-r from-transparent via-[rgb(var(--fp-gold)/0.35)] to-transparent" />

              <ProfilePhotoEditor
                photoSrc={photoSrc}
                file={photoEditorFile}
                initialSettings={draftPhotoSettings}
                onSettingsChange={setDraftPhotoSettings}
                onChoosePhoto={() => fileInputRef.current?.click()}
              />

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="profile-name"
                    className="text-[10px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))]"
                  >
                    NAMA PEMAIN <span className="text-[rgb(var(--fp-gold)/0.55)]">•</span> 名前
                  </label>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold tabular-nums transition-colors ${
                      draftName.length >= 24
                        ? "border-[rgb(var(--fp-accent)/0.45)] bg-[rgb(var(--fp-accent)/0.14)] text-[rgb(var(--fp-accent))]"
                        : "border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-inset)/0.25)] text-[rgb(var(--fp-muted))]"
                    }`}
                  >
                    {draftName.length}/24
                  </span>
                </div>

                <div className="rounded-2xl bg-gradient-to-r from-[rgb(var(--fp-gold)/0.3)] via-[rgb(var(--fp-accent)/0.3)] to-[rgb(var(--fp-gold)/0.3)] p-px transition-[background,box-shadow] duration-200 focus-within:from-[rgb(var(--fp-gold-bright)/0.9)] focus-within:via-[rgb(var(--fp-accent)/0.75)] focus-within:to-[rgb(var(--fp-gold-bright)/0.9)] focus-within:shadow-[0_0_0_3px_rgb(var(--fp-accent)/0.14)]">
                  <input
                    id="profile-name"
                    type="text"
                    value={draftName}
                    onChange={(event) => setDraftName(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        void saveProfile();
                      }
                    }}
                    maxLength={24}
                    placeholder="Masukkan nama"
                    className="w-full rounded-[15px] border-0 bg-[rgb(var(--fp-bg))] px-4 py-3 text-sm text-[rgb(var(--fp-text))] outline-none transition-colors placeholder:text-[rgb(var(--fp-dim))]"
                  />
                </div>

                <p className="mt-2 text-[10px] text-[rgb(var(--fp-dim))]">
                  Maksimal 24 karakter
                </p>
              </div>

              {photoError && (
                <div
                  role="alert"
                  className="fpe-pop mt-4 flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2.5 text-xs text-red-400"
                >
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <span>{photoError}</span>
                </div>
              )}

              {saveError && (
                <div
                  role="alert"
                  className="fpe-pop mt-4 flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2.5 text-xs text-red-400"
                >
                  <AlertCircle size={14} className="mt-0.5 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={photoLoading}
                  className="flex-1 rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn)/0.85)] py-3.5 text-xs font-bold tracking-wide text-[rgb(var(--fp-text))] transition duration-200 hover:-translate-y-0.5 hover:bg-[rgb(var(--fp-btn-hover))] active:translate-y-0 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
                >
                  BATAL
                </button>

                <button
                  type="button"
                  onClick={() => void saveProfile()}
                  disabled={photoLoading}
                  className="group relative flex-1 overflow-hidden rounded-2xl bg-gradient-to-r from-[rgb(var(--fp-accent-deep))] to-[rgb(var(--fp-accent))] py-3.5 text-xs font-black tracking-wider text-[rgb(var(--fp-on-accent))] shadow-[0_8px_20px_rgb(var(--fp-accent)/0.25)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
                >
                  <span
                    aria-hidden="true"
                    className="fude-edit-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  />
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {photoLoading ? (
                      <Loader2 size={15} className="fude-edit-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    {photoLoading ? "MENYIMPAN..." : "SIMPAN"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      <style>{BAR_CSS}{EDIT_CSS}</style>
    </div>
  );
}