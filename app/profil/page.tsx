"use client";

import GoogleAuthButton from "@/components/GoogleAuthButton";
import { useEffect, useRef, useState } from "react";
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
    setIsEditing(true);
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
          className="absolute bottom-0 right-0 w-[75%] max-w-[480px] pointer-events-none"
          style={{
            opacity: 0.55,
            WebkitMaskImage:
              "radial-gradient(ellipse 85% 90% at 75% 85%, #000 35%, transparent 100%)",
            maskImage:
              "radial-gradient(ellipse 85% 90% at 75% 85%, #000 35%, transparent 100%)",
          }}
          viewBox="0 0 420 220"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="fh-sun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={`rgb(${rankStyle.color})`} stopOpacity="0.95" />
              <stop offset="55%" stopColor={`rgb(${rankStyle.color})`} stopOpacity="0.5" />
              <stop offset="100%" stopColor={`rgb(${rankStyle.color})`} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="fh-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopOpacity="0.5" style={{ stopColor: "rgb(var(--fp-dim))" }} />
              <stop offset="100%" stopOpacity="0.08" style={{ stopColor: "rgb(var(--fp-dim))" }} />
            </linearGradient>
            <linearGradient id="fh-fuji" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopOpacity="0.85" style={{ stopColor: "rgb(var(--fp-muted))" }} />
              <stop offset="100%" stopOpacity="0.2" style={{ stopColor: "rgb(var(--fp-dim))" }} />
            </linearGradient>
            <linearGradient id="fh-near" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopOpacity="0.75" style={{ stopColor: "rgb(var(--fp-hero-start))" }} />
              <stop offset="100%" stopOpacity="0.95" style={{ stopColor: "rgb(var(--fp-bg))" }} />
            </linearGradient>
          </defs>

          {/* Matahari berpendar, warnanya mengikuti rank */}
          <circle cx="305" cy="84" r="88" fill="url(#fh-sun)" opacity="0.6" />
          <circle cx="305" cy="84" r="38" fill={`rgb(${rankStyle.color})`} opacity="0.85" />
          <circle cx="305" cy="84" r="52" stroke={`rgba(${rankStyle.color},0.5)`} strokeWidth="1" />

          {/* Pegunungan jauh */}
          <path d="M0 210 L0 150 L50 120 L95 150 L140 128 L190 165 L240 135 L300 170 L360 140 L420 160 V210 Z" fill="url(#fh-far)" />

          {/* Gunung Fuji dan puncak saljunya */}
          <path d="M60 210 C120 190 170 110 205 72 L255 72 C290 110 340 190 400 210 Z" fill="url(#fh-fuji)" />
          <path d="M205 72 L255 72 C260 80 266 88 270 95 L255 88 L243 100 L230 89 L217 101 L205 90 L192 95 C196 88 201 80 205 72 Z" fill="rgba(255,255,255,0.4)" />

          {/* Bukit terdekat */}
          <path d="M0 210 L0 178 C60 152 120 188 180 172 C250 152 330 192 420 166 V210 Z" fill="url(#fh-near)" />
        </svg>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-[190px_1fr] gap-7 p-6 md:p-9">

          {/* AVATAR */}
          <div className="flex flex-col items-center justify-center">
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
      {isEditing && (
        <div
          className="fixed inset-0 z-[220] flex items-center justify-center bg-[#090B0E]/65 p-3 backdrop-blur-md sm:p-4"
          onClick={() => {
            setPhotoEditorFile(null);
            setIsEditing(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border border-[rgb(var(--fp-gold-dark)/0.45)] bg-[rgb(var(--fp-card)/0.95)] p-5 md:p-6 shadow-[0_24px_90px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[9px] font-bold tracking-[0.25em] text-[rgb(var(--fp-gold))]">
                  KUSTOMISASI KARAKTER
                </p>
                <h3
                  id="edit-profile-title"
                  className="text-xl font-black text-[rgb(var(--fp-text))] mt-1"
                >
                  人物設定 • Pengaturan Profil
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPhotoEditorFile(null);
                  setIsEditing(false);
                }}
                aria-label="Tutup"
                className="p-2 rounded-full bg-[rgb(var(--fp-btn))] text-[rgb(var(--fp-muted))] hover:text-[rgb(var(--fp-text))]"
              >
                <X size={18} />
              </button>
            </div>

            <ProfilePhotoEditor
              photoSrc={photoSrc}
              file={photoEditorFile}
              initialSettings={draftPhotoSettings}
              onSettingsChange={setDraftPhotoSettings}
              onChoosePhoto={() => fileInputRef.current?.click()}
            />

            <div className="border-t border-[rgb(var(--fp-gold-dark)/0.3)] pt-5 mt-5">
              <label
                htmlFor="profile-name"
                className="block text-[10px] font-black tracking-[0.15em] text-[rgb(var(--fp-gold))] mb-2"
              >
                NAMA PEMAIN • 名前
              </label>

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
                className="w-full bg-[rgb(var(--fp-bg))] border border-[rgb(var(--fp-input-border))] rounded-xl px-4 py-3 text-[rgb(var(--fp-text))] outline-none focus:border-[rgb(var(--fp-gold))] transition-colors"
              />

              <div className="flex justify-between text-[10px] text-[rgb(var(--fp-dim))] mt-2">
                <span>Maksimal 24 karakter</span>
                <span>{draftName.length}/24</span>
              </div>
            </div>

            {photoError && (
              <p className="text-sm text-red-400 mt-4">{photoError}</p>
            )}

            {saveError && (
              <p className="text-sm text-red-400 mt-4">{saveError}</p>
            )}

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  setPhotoEditorFile(null);
                  setIsEditing(false);
                }}
                disabled={photoLoading}
                className="flex-1 py-3 rounded-xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn))] text-[rgb(var(--fp-text))] font-bold text-xs hover:bg-[rgb(var(--fp-btn-hover))] disabled:opacity-50"
              >
                BATAL
              </button>

              <button
                type="button"
                onClick={() => void saveProfile()}
                disabled={photoLoading}
                className="flex-1 py-3 rounded-xl border border-[rgb(var(--fp-gold-bright)/0.3)] bg-gradient-to-r from-[rgb(var(--fp-accent-deep))] to-[rgb(var(--fp-accent))] text-[rgb(var(--fp-on-accent))] font-black text-xs tracking-wider hover:brightness-110 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Save size={15} />
                {photoLoading ? "MENYIMPAN..." : "SIMPAN"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{BAR_CSS}</style>
    </div>
  );
}