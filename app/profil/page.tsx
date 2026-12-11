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
  Palette,
  Check,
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
  saveFudeProfile,
  PROFILE_UPDATED_EVENT,
  XP_UPDATED_EVENT,
  type FudeProfile,
  type FudeThemeId,
} from "../../lib/gamification";
import {
  saveProfilePhoto,
  getProfilePhoto,
  deleteProfilePhoto,
  PROFILE_PHOTO_UPDATED_EVENT,
} from "../../lib/profile-photo";

import "./fude-profile-themes.css";

const PROFILE_DESCRIPTION = "Pelajar bahasa Jepang di Fude";

const FUDE_THEME_OPTIONS: {
  id: FudeThemeId;
  name: string;
  description: string;
  surface: string;
  background: string;
  accent: string;
  secondary: string;
  tertiary?: string;
  text: string;
  muted: string;
}[] = [
  { id: "default", name: "Default", description: "Merah · Emas · Arang", surface: "#211C1C", background: "#121110", accent: "#C93438", secondary: "#D9B66D", text: "#F1EBDD", muted: "#A3A099" },
  { id: "sakura", name: "Sakura", description: "Merah muda · Plum", surface: "#2B1C28", background: "#170F16", accent: "#D8799C", secondary: "#E9B9CA", text: "#FDF8FA", muted: "#B3ADB1" },
  { id: "matcha", name: "Matcha", description: "Hijau sage · Krem", surface: "#1D2B20", background: "#111A15", accent: "#91B17C", secondary: "#D7C99B", text: "#FBFAF5", muted: "#B0B2AD" },
  { id: "yoru", name: "Yoru", description: "Nila malam · Lavender", surface: "#1A1C34", background: "#111320", accent: "#9A8BD7", secondary: "#C4B9F1", text: "#F9F8FE", muted: "#AFAFB7" },
  { id: "fuji", name: "Fuji", description: "Biru langit · Es", surface: "#182A3B", background: "#101A25", accent: "#83B8DF", secondary: "#C3E0F2", text: "#F9FCFE", muted: "#AEB4B9" },
  { id: "momiji", name: "Momiji", description: "Marun · Daun musim gugur", surface: "#301C17", background: "#201310", accent: "#D27A4B", secondary: "#E2B96A", text: "#FCF8F0", muted: "#B6AFA8" },
  { id: "umi", name: "Umi", description: "Biru laut · Toska", surface: "#183137", background: "#0E1B20", accent: "#55B8B1", secondary: "#A8DED3", text: "#F6FCFB", muted: "#ACB4B5" },
  { id: "neon-pop", name: "Neon Pop", description: "Cyan soft · Pink pastel · Lime", surface: "#17263E", background: "#0E1424", accent: "#72D9E6", secondary: "#E99BCF", tertiary: "#C7E889", text: "#FDF5FA", muted: "#B1ADB6" },
  { id: "akari", name: "Akari", description: "Krem hangat · Vermilion · Terang", surface: "#FFF8EF", background: "#F5E9DC", accent: "#B8372A", secondary: "#9A6B12", text: "#2B211A", muted: "#6B5E52" },
  { id: "sumi", name: "Sumi", description: "Arang · Perak · Cap merah", surface: "#1E1E1E", background: "#111111", accent: "#D9D4CB", secondary: "#9C968C", text: "#F5F4F4", muted: "#ACABAB" },
  { id: "tsuki", name: "Tsuki", description: "Malam bulan · Perak biru · Kuning pucat", surface: "#1B222C", background: "#0F1318", accent: "#AFC0DD", secondary: "#E8D79A", text: "#FDFBF5", muted: "#B1B1AE" },
  { id: "kinpaku", name: "Kinpaku", description: "Hitam pekat · Emas daun", surface: "#1B1810", background: "#0C0B09", accent: "#E0B040", secondary: "#F3DFA2", text: "#FEFCF6", muted: "#B1AFAA" },
];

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

  const applyTheme = (themeId: FudeThemeId) => {
    saveFudeProfile({ themeId });
    setProfile((current) => ({ ...current, themeId }));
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
        className="relative isolate overflow-hidden rounded-[28px] border border-[rgb(var(--fp-gold-dark)/0.5)] bg-[rgb(var(--fp-hero-base))] shadow-[0_18px_60px_rgba(0,0,0,0.35)]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgb(var(--fp-accent) / 0.22), transparent 32%), radial-gradient(circle at 10% 100%, rgb(var(--fp-gold-bright) / 0.12), transparent 40%), linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-bg)) 65%)",
        }}
      >
        {/* Japanese ornaments */}
        <div className="absolute right-5 top-0 text-[180px] font-serif leading-none text-[rgb(var(--fp-text)/0.035)] pointer-events-none select-none">
          武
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
          <div className="flex flex-col items-center justify-center">
            <div className="relative p-1.5 rounded-full border border-[rgb(var(--fp-gold)/0.6)] bg-[rgb(var(--fp-card-deep)/0.8)] shadow-[0_0_35px_rgb(var(--fp-gold)/0.12)]">
              <div className="p-1 rounded-full border border-[rgb(var(--fp-accent)/0.5)]">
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

              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[rgb(var(--fp-gold)/0.5)] bg-[rgb(var(--fp-card-raised))] px-4 py-1 text-[9px] font-black tracking-[0.2em] text-[rgb(var(--fp-gold-bright))]">
                PLAYER
              </div>
            </div>

            {photoSrc && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Hapus foto profil?")) {
                    void handleDeletePhoto();
                  }
                }}
                className="mt-5 flex items-center gap-1 text-[10px] text-[rgb(var(--fp-dim))] hover:text-red-400 transition-colors"
              >
                <Trash2 size={12} />
                HAPUS FOTO
              </button>
            )}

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
                    {totalXp.toLocaleString("id-ID")}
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

              <div
                className="h-3 rounded-full bg-[rgb(var(--fp-track))] border border-[rgb(var(--fp-line)/0.04)] overflow-hidden"
                role="progressbar"
                aria-label="Experience menuju level berikutnya"
                aria-valuenow={levelInfo.currentExp}
                aria-valuemin={0}
                aria-valuemax={levelInfo.requiredExp}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-accent-deep))] via-[rgb(var(--fp-accent))] to-[rgb(var(--fp-gold-bright))] shadow-[0_0_12px_rgb(var(--fp-accent)/0.35)] transition-all duration-700"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>

              <p className="text-[10px] text-[rgb(var(--fp-muted))] mt-2 text-right">
                {levelInfo.remainingExp} EXP menuju level berikutnya
              </p>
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

      {/* APPEARANCE THEMES */}
      <section className="rounded-3xl border border-[rgb(var(--fp-line)/0.07)] bg-[rgb(var(--fp-card))] p-5 md:p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.1)]">
            <Palette size={17} className="text-[rgb(var(--fp-gold-bright))]" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-bold tracking-[0.25em] text-[rgb(var(--fp-gold))]">
              PERSONALISASI • 外観
            </p>
            <h3 className="text-lg font-black text-[rgb(var(--fp-text))]">
              Tema Tampilan
            </h3>
            <p className="text-xs text-[rgb(var(--fp-dim))] mt-0.5">
              Pilih suasana warna Fude. Pilihan ini tersimpan di profil.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {FUDE_THEME_OPTIONS.map((theme) => {
            const isSelected = (profile.themeId ?? "default") === theme.id;

            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => applyTheme(theme.id)}
                aria-pressed={isSelected}
                className="min-w-0 rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  borderColor: isSelected ? theme.accent : `${theme.text}33`,
                  background: `linear-gradient(145deg, ${theme.surface}, ${theme.background})`,
                  outlineColor: theme.accent,
                  boxShadow: isSelected ? `0 0 0 1px ${theme.accent}55` : "none",
                }}
              >
                <div className="flex items-center gap-1.5 mb-3">
                  {(theme.tertiary
                    ? [theme.background, theme.accent, theme.secondary, theme.tertiary]
                    : [theme.background, theme.surface, theme.accent, theme.secondary]
                  ).map((color) => (
                    <span
                      key={color}
                      className="h-5 w-5 rounded-full border"
                      style={{ backgroundColor: color, borderColor: `${theme.text}40` }}
                    />
                  ))}
                  <span
                    className="ml-auto flex h-6 w-6 items-center justify-center rounded-full"
                    style={{
                      color: isSelected ? theme.background : theme.secondary,
                      backgroundColor: isSelected ? theme.accent : `${theme.text}1F`,
                    }}
                  >
                    {isSelected ? <Check size={14} strokeWidth={3} /> : null}
                  </span>
                </div>

                <p className="text-sm font-black" style={{ color: theme.text }}>{theme.name}</p>
                <p className="mt-1 text-[10px] leading-relaxed" style={{ color: theme.muted }}>
                  {theme.description}
                </p>
                {isSelected && (
                  <p className="mt-2 text-[9px] font-black tracking-[0.16em]"
                    style={{ color: theme.secondary }}>
                    SEDANG DIPAKAI
                  </p>
                )}
              </button>
            );
          })}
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
              {completedBab}
            </p>
            <p className="text-xs text-[rgb(var(--fp-muted))] mt-1">
              Bab diselesaikan
            </p>
            <p className="text-[9px] text-[rgb(var(--fp-gold))] mt-2 tracking-widest">
              BAB SELESAI
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-accent)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-b))] to-[rgb(var(--fp-card-deep))] p-5">
            <div className="absolute -right-3 -top-3 text-6xl text-[rgb(var(--fp-accent)/0.1)] font-serif">
              試
            </div>
            <Trophy size={21} className="text-[rgb(var(--fp-accent))] mb-4" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]">
              {completedJLPT}
            </p>
            <p className="text-xs text-[rgb(var(--fp-muted))] mt-1">
              Set JLPT selesai
            </p>
            <p className="text-[9px] text-[rgb(var(--fp-accent))] mt-2 tracking-widest">
              UJIAN SELESAI
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-c))] to-[rgb(var(--fp-card-deep))] p-5">
            <div className="absolute -right-3 -top-3 text-6xl text-[rgb(var(--fp-gold)/0.1)] font-serif">
              道
            </div>
            <Award size={21} className="text-[rgb(var(--fp-gold-soft))] mb-4" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]">
              LEVEL {levelInfo.level}
            </p>
            <p className="text-xs text-[rgb(var(--fp-muted))] mt-1">
              {levelInfo.rank}
            </p>
            <p className="text-[9px] text-[rgb(var(--fp-gold))] mt-2 tracking-widest">
              PERINGKAT PEMAIN
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-a))] to-[rgb(var(--fp-card-deep))] p-5">
            <BookOpen size={21} className="mb-4 text-[rgb(var(--fp-gold-soft))]" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]">{completedIrodori}/72</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Pelajaran Irodori selesai</p>
            <p className="mt-2 text-[9px] tracking-widest text-[rgb(var(--fp-gold))]">JALUR KOMUNIKASI</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-gold)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-card-a))] to-[rgb(var(--fp-card-deep))] p-5">
            <MessageCircle size={21} className="mb-4 text-[rgb(var(--fp-gold-soft))]" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]">{completedPractical}/{practicalVocabData.length}</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Kategori ungkapan selesai</p>
            <p className="mt-2 text-[9px] tracking-widest text-[rgb(var(--fp-gold))]">KOMUNIKASI PRAKTIS</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-info-border)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-info-card))] to-[rgb(var(--fp-card-deep))] p-5">
            <BookText size={21} className="mb-4 text-[rgb(var(--fp-info))]" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]">{completedStories}/{storyIndex.length}</p>
            <p className="mt-1 text-xs text-[rgb(var(--fp-muted))]">Cerita selesai dibaca</p>
            <p className="mt-2 text-[9px] tracking-widest text-[rgb(var(--fp-info))]">LATIHAN BACA</p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[rgb(var(--fp-success-border)/0.2)] bg-gradient-to-br from-[rgb(var(--fp-success-card))] to-[rgb(var(--fp-card-deep))] p-5">
            <Layers size={21} className="mb-4 text-[rgb(var(--fp-success))]" />
            <p className="text-3xl font-black text-[rgb(var(--fp-text))]">{memorizedWords}</p>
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

          <div className="h-3 rounded-full overflow-hidden bg-[rgb(var(--fp-track))] border border-[rgb(var(--fp-line)/0.04)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--fp-accent-deep))] via-[rgb(var(--fp-accent))] to-[rgb(var(--fp-gold-bright))] transition-all duration-700"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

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
    </div>
  );
}