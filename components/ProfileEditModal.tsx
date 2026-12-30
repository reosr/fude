"use client";

import { useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { AlertCircle, Loader2, X } from "lucide-react";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import ProfilePhotoEditor, {
  DEFAULT_PHOTO_SETTINGS,
  type ProfilePhotoSettings,
} from "@/components/ProfilePhotoEditor";
import ProfilePicture from "@/components/ProfilePicture";
import RankFrame from "@/components/RankFrame";
import {
  clampPlayerName,
  countPlayerNameChars,
  normalizePlayerName,
  PLAYER_NAME_MAX_LENGTH,
} from "@/lib/player-name";

const MAX_NAME_LENGTH = PLAYER_NAME_MAX_LENGTH;

// Ukuran asli RankFrame di kartu profil adalah 164px. Di pratinjau kartu ini
// dipakai apa adanya lalu diperkecil dengan transform, jadi bentuk ornamen
// level (mahkota, sayap, aura) tetap sama persis dengan di halaman.
const FRAME_BASE = 164;
const FRAME_SCALE = 0.62;

const NAME_IDEAS = [
  { name: "旅人", gloss: "pengelana" },
  { name: "侍", gloss: "samurai" },
  { name: "忍者", gloss: "ninja" },
  { name: "書生", gloss: "pelajar" },
];

const MODAL_CSS = `
@keyframes pem-backdrop { from { opacity: 0; } to { opacity: 1; } }
@keyframes pem-panel {
  from { opacity: 0; transform: translateY(16px) scale(0.97); }
  to   { opacity: 1; transform: none; }
}
@keyframes pem-sheet { from { transform: translateY(100%); } to { transform: none; } }
@keyframes pem-rise {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: none; }
}
@keyframes pem-stamp {
  0%   { opacity: 0; transform: translate(-50%, -50%) rotate(-20deg) scale(2.2); }
  55%  { opacity: 1; transform: translate(-50%, -50%) rotate(-7deg) scale(0.93); }
  100% { opacity: 1; transform: translate(-50%, -50%) rotate(-7deg) scale(1); }
}
@keyframes pem-dot { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.55); } }
.pem-backdrop { animation: pem-backdrop 0.2s ease-out both; }
.pem-panel { animation: pem-sheet 0.38s cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (min-width: 640px) {
  .pem-panel { animation-name: pem-panel; animation-duration: 0.42s; }
}
.pem-rise {
  animation: pem-rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--i, 0) * 60ms + 90ms);
}
.pem-pop { animation: pem-rise 0.25s cubic-bezier(0.22, 1, 0.36, 1) both; }
.pem-stamp { animation: pem-stamp 0.42s cubic-bezier(0.2, 0.9, 0.3, 1) both; }
.pem-dot { animation: pem-dot 1.8s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .pem-backdrop, .pem-panel, .pem-rise, .pem-pop { animation: none; }
  .pem-stamp { animation: none; transform: translate(-50%, -50%) rotate(-7deg); }
  .pem-dot { animation: none; }
}
`;

/** URL sementara untuk foto yang baru dipilih; dilepas otomatis saat berganti. */
function useObjectUrl(file: File | null) {
  const [entry, setEntry] = useState<{ file: File; url: string } | null>(null);

  useEffect(() => {
    if (!file) return;

    const url = URL.createObjectURL(file);
    const timeoutId = window.setTimeout(() => setEntry({ file, url }), 0);

    return () => {
      window.clearTimeout(timeoutId);
      URL.revokeObjectURL(url);
    };
  }, [file]);

  return file && entry?.file === file ? entry.url : null;
}

function CountRing({ value, max }: { value: number; max: number }) {
  const radius = 9;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, value / max);
  const remaining = max - value;
  const nearLimit = remaining <= 4;

  return (
    <span
      className="relative grid h-[26px] w-[26px] place-items-center"
      role="img"
      aria-label={`${value} dari ${max} karakter`}
    >
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <circle
          cx="13"
          cy="13"
          r={radius}
          fill="none"
          strokeWidth="2.5"
          style={{ stroke: "rgb(var(--fp-track))" }}
        />
        <circle
          cx="13"
          cy="13"
          r={radius}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          transform="rotate(-90 13 13)"
          style={{
            stroke: nearLimit
              ? "rgb(var(--fp-accent))"
              : "rgb(var(--fp-gold-bright))",
            transition: "stroke-dashoffset 0.2s ease, stroke 0.2s ease",
          }}
        />
      </svg>
      {remaining <= 6 && (
        <span
          aria-hidden="true"
          className="absolute text-[9px] font-black tabular-nums text-[rgb(var(--fp-text))]"
        >
          {remaining}
        </span>
      )}
    </span>
  );
}

interface Props {
  open: boolean;
  profileName: string;
  profileSettings: ProfilePhotoSettings;
  /** Foto yang sudah tersimpan (object URL dari induk). */
  photoSrc: string | null;
  /** Foto baru yang dipilih tetapi belum disimpan. */
  file: File | null;
  level: number;
  rankName: string;
  /** Warna rank, format "r, g, b". */
  rankColor: string;
  rankKanji: string;
  saving: boolean;
  /** true sesaat setelah simpan berhasil, untuk menampilkan stempel hanko. */
  saved: boolean;
  saveError: string;
  photoError: string;
  onClose: () => void;
  onSave: (name: string, settings: ProfilePhotoSettings) => void | Promise<void>;
  onChoosePhoto: () => void;
  onPickFile: (file: File) => void;
}

export default function ProfileEditModal(props: Props) {
  if (!props.open || typeof document === "undefined") return null;
  return createPortal(<ModalBody {...props} />, document.body);
}

function ModalBody({
  profileName,
  profileSettings,
  photoSrc,
  file,
  level,
  rankName,
  rankColor,
  rankKanji,
  saving,
  saved,
  saveError,
  photoError,
  onClose,
  onSave,
  onChoosePhoto,
  onPickFile,
}: Props) {
  useBodyScrollLock(true);
  const [name, setName] = useState(() => normalizePlayerName(profileName));
  const [settings, setSettings] = useState<ProfilePhotoSettings>(profileSettings);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  // Foto baru dipilih: mulai dari posisi tengah dan zoom 100%.
  const [seenFile, setSeenFile] = useState<File | null>(file);
  if (file !== seenFile) {
    setSeenFile(file);
    if (file) setSettings(DEFAULT_PHOTO_SETTINGS);
  }

  const panelRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const pressedOnBackdrop = useRef(false);

  const fileUrl = useObjectUrl(file);
  const imageUrl = fileUrl ?? photoSrc;

  const dirty =
    file !== null ||
    name !== profileName ||
    settings.photoPositionX !== profileSettings.photoPositionX ||
    settings.photoPositionY !== profileSettings.photoPositionY ||
    settings.photoZoom !== profileSettings.photoZoom;

  function requestClose() {
    if (saving || saved) return;
    if (dirty) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  }

  // Escape: tutup, atau batalkan konfirmasi bila sedang tampil.
  const escapeHandlerRef = useRef<() => void>(() => {});
  useEffect(() => {
    escapeHandlerRef.current = () => {
      if (confirmDiscard) {
        setConfirmDiscard(false);
        return;
      }
      requestClose();
    };
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") escapeHandlerRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Fokus masuk ke dialog saat dibuka, dan kembali ke tombol pemicu saat ditutup.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => previous?.focus?.();
  }, []);

  function handlePanelKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;

    const nodes = panelRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!nodes || nodes.length === 0) return;

    const first = nodes[0];
    const last = nodes[nodes.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleSave() {
    if (saving || saved) return;
    void onSave(name, settings);
  }

  const trimmedName = name.trim();
  const nameCharCount = countPlayerNameChars(name);

  return (
    <div
      className="pem-backdrop fixed inset-0 z-[220] flex items-end justify-center bg-[#090B0E]/70 backdrop-blur-md sm:items-center sm:p-5"
      onPointerDown={(event) => {
        pressedOnBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        // Hanya tutup bila tekan dan lepas sama-sama di latar, supaya
        // menggeser foto sampai keluar kartu tidak menutup modal.
        if (pressedOnBackdrop.current && event.target === event.currentTarget) {
          requestClose();
        }
        pressedOnBackdrop.current = false;
      }}
    >
      <style>{MODAL_CSS}</style>

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-busy={saving}
        aria-labelledby="edit-profile-title"
        tabIndex={-1}
        onKeyDown={handlePanelKeyDown}
        className="pem-panel relative flex max-h-[94dvh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[28px] border border-b-0 border-[rgb(var(--fp-gold)/0.28)] bg-[rgb(var(--fp-card))] outline-none shadow-[0_-12px_60px_rgba(0,0,0,0.55),0_0_0_1px_rgb(var(--fp-accent)/0.12),inset_0_1px_0_rgb(255_255_255/0.06)] sm:max-h-[92dvh] sm:rounded-[28px] sm:border-b sm:shadow-[0_28px_90px_rgba(0,0,0,0.65),0_0_0_1px_rgb(var(--fp-accent)/0.12),inset_0_1px_0_rgb(255_255_255/0.06)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_0%,rgb(var(--fp-gold)/0.12),transparent_60%)]" />
          <div
            className="absolute inset-0 opacity-[0.07] transition-colors duration-700"
            style={{
              backgroundImage: `radial-gradient(120% 50% at 50% 100%, rgba(${rankColor}, 1), transparent 70%)`,
            }}
          />
        </div>

        <span
          aria-hidden="true"
          className="relative mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-[rgb(var(--fp-line)/0.18)] sm:hidden"
        />

        <header className="relative flex shrink-0 items-center justify-between gap-3 px-5 pb-4 pt-4 sm:pt-5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="font-mincho grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[rgb(var(--fp-gold)/0.35)] bg-gradient-to-br from-[rgb(var(--fp-gold)/0.18)] to-[rgb(var(--fp-accent)/0.14)] text-xl leading-none text-[rgb(var(--fp-gold-bright))] shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]"
            >
              人
            </span>
            <div className="min-w-0">
              <p className="text-[11px] text-[rgb(var(--fp-gold))]">
                <span className="font-mincho">人物設定</span> · Kustomisasi karakter
              </p>
              <h3
                id="edit-profile-title"
                className="mt-0.5 truncate text-xl font-black leading-tight text-[rgb(var(--fp-text))]"
              >
                Pengaturan profil
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={requestClose}
            disabled={saving || saved}
            aria-label="Tutup"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-btn)/0.75)] text-[rgb(var(--fp-muted))] transition duration-200 hover:rotate-90 hover:border-[rgb(var(--fp-gold)/0.4)] hover:bg-[rgb(var(--fp-btn-hover))] hover:text-[rgb(var(--fp-text))] active:scale-95 disabled:opacity-40"
          >
            <X size={17} />
          </button>
        </header>

        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-[rgb(var(--fp-line)/0.07)] px-5 pb-6 pt-5">
          {/* Pratinjau kartu profil, ikut berubah saat foto digeser atau nama diketik */}
          <section
            aria-label="Pratinjau kartu profil"
            className="pem-rise relative overflow-hidden rounded-2xl border p-3.5 pt-5 transition-[border-color,box-shadow] duration-700"
            style={
              {
                "--i": 0,
                borderColor: `rgba(${rankColor}, 0.45)`,
                boxShadow: `0 0 30px rgba(${rankColor}, 0.12)`,
                backgroundImage:
                  "linear-gradient(135deg, rgb(var(--fp-hero-start)), rgb(var(--fp-hero-base)) 72%)",
              } as CSSProperties
            }
          >
            <span
              aria-hidden="true"
              className="font-mincho pointer-events-none absolute -top-1 right-3 select-none text-[88px] leading-none transition-colors duration-700"
              style={{
                writingMode: "vertical-rl",
                color: `rgba(${rankColor}, 0.1)`,
              }}
            >
              {rankKanji}
            </span>

            <div className="relative flex items-center gap-4">
              <div
                className="relative shrink-0"
                style={{
                  width: FRAME_BASE * FRAME_SCALE,
                  height: FRAME_BASE * FRAME_SCALE,
                }}
              >
                <div
                  style={{
                    width: FRAME_BASE,
                    height: FRAME_BASE,
                    transform: `scale(${FRAME_SCALE})`,
                    transformOrigin: "top left",
                  }}
                >
                  <RankFrame
                    level={level}
                    className="h-[164px] w-[164px]"
                    innerBackground="rgb(var(--fp-card-deep))"
                    overlay={null}
                  >
                    <div className="flex h-full w-full items-center justify-center">
                      <ProfilePicture
                        photoPositionX={settings.photoPositionX}
                        photoPositionY={settings.photoPositionY}
                        photoZoom={settings.photoZoom}
                        photoSrc={imageUrl}
                        size={144}
                        className="border border-[rgb(var(--fp-gold)/0.5)]"
                      />
                    </div>
                  </RankFrame>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-[rgb(var(--fp-dim))]">
                  <span className="font-mincho">冒険者</span> · tampilan di kartu profil
                </p>
                <p className="mt-1 line-clamp-2 break-words text-2xl font-black leading-tight text-[rgb(var(--fp-text))]">
                  {trimmedName || (
                    <span className="text-[rgb(var(--fp-dim))]">お名前</span>
                  )}
                </p>
                <span
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold text-[rgb(var(--fp-text))]"
                  style={{
                    borderColor: `rgba(${rankColor}, 0.5)`,
                    backgroundColor: `rgba(${rankColor}, 0.12)`,
                  }}
                >
                  {rankName}
                  <span className="text-[rgb(var(--fp-dim))]">LV {level}</span>
                </span>
              </div>
            </div>
          </section>

          <section className="pem-rise mt-6" style={{ "--i": 1 } as CSSProperties}>
            <ProfilePhotoEditor
              imageUrl={imageUrl}
              settings={settings}
              onSettingsChange={setSettings}
              onChoosePhoto={onChoosePhoto}
              onPickFile={onPickFile}
              accentRgb={rankColor}
            />
          </section>

          <section className="pem-rise mt-6" style={{ "--i": 2 } as CSSProperties}>
            <div className="relative">
              <input
                ref={nameInputRef}
                id="profile-name"
                type="text"
                value={name}
                placeholder=" "
                autoComplete="nickname"
                aria-invalid={saveError ? true : undefined}
                onChange={(event) => setName(clampPlayerName(event.target.value))}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    handleSave();
                  }
                }}
                className="peer w-full rounded-2xl border border-[rgb(var(--fp-input-border)/0.8)] bg-[rgb(var(--fp-bg))] pb-2.5 pl-4 pr-24 pt-6 text-base text-[rgb(var(--fp-text))] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[rgb(var(--fp-gold-bright)/0.9)] focus:shadow-[0_0_0_3px_rgb(var(--fp-accent)/0.16)]"
              />
              <label
                htmlFor="profile-name"
                className="pointer-events-none absolute left-4 top-[17px] text-sm text-[rgb(var(--fp-dim))] transition-all duration-200 peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[rgb(var(--fp-gold-bright))] peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[11px]"
              >
                Nama pemain <span className="font-mincho">名前</span>
              </label>
              <span className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`text-[11px] font-bold tabular-nums ${
                    nameCharCount >= MAX_NAME_LENGTH
                      ? "text-[rgb(var(--fp-accent))]"
                      : "text-[rgb(var(--fp-dim))]"
                  }`}
                >
                  {nameCharCount}/{MAX_NAME_LENGTH}
                </span>
                <CountRing value={nameCharCount} max={MAX_NAME_LENGTH} />
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {NAME_IDEAS.map((idea) => (
                <button
                  key={idea.name}
                  type="button"
                  onClick={() => {
                    setName(idea.name);
                    nameInputRef.current?.focus();
                  }}
                  aria-label={`Pakai nama ${idea.name}, artinya ${idea.gloss}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn)/0.5)] px-3 py-1.5 text-xs transition duration-150 hover:border-[rgb(var(--fp-gold)/0.5)] hover:bg-[rgb(var(--fp-btn-hover)/0.7)] active:scale-95"
                >
                  <span className="font-mincho text-sm font-semibold text-[rgb(var(--fp-text))]">
                    {idea.name}
                  </span>
                  <span className="text-[10px] text-[rgb(var(--fp-dim))]">
                    {idea.gloss}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <footer className="relative shrink-0 border-t border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-card)/0.94)] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 backdrop-blur">
          {(photoError || saveError) && (
            <div
              role="alert"
              className="pem-pop mb-3 flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2.5 text-xs text-red-400"
            >
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{saveError || photoError}</span>
            </div>
          )}

          {confirmDiscard ? (
            <div
              role="alert"
              className="pem-pop flex flex-wrap items-center gap-3 rounded-2xl border border-[rgb(var(--fp-accent)/0.35)] bg-[rgb(var(--fp-accent)/0.1)] p-3"
            >
              <p className="min-w-[10rem] flex-1 text-xs font-semibold text-[rgb(var(--fp-text))]">
                Buang perubahan yang belum disimpan?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmDiscard(false)}
                  className="rounded-xl border border-[rgb(var(--fp-line)/0.12)] bg-[rgb(var(--fp-btn))] px-3.5 py-2 text-xs font-bold text-[rgb(var(--fp-text))] transition hover:bg-[rgb(var(--fp-btn-hover))] active:scale-95"
                >
                  Lanjut edit
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-[rgb(var(--fp-accent)/0.5)] px-3.5 py-2 text-xs font-bold text-[rgb(var(--fp-accent))] transition hover:bg-[rgb(var(--fp-accent)/0.15)] active:scale-95"
                >
                  Buang
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={requestClose}
                disabled={saving || saved}
                className="flex-1 rounded-2xl border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn)/0.85)] py-3.5 text-sm font-bold text-[rgb(var(--fp-text))] transition duration-200 hover:-translate-y-0.5 hover:bg-[rgb(var(--fp-btn-hover))] active:translate-y-0 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || saved}
                className="relative flex-1 overflow-hidden rounded-2xl bg-gradient-to-r from-[rgb(var(--fp-accent-deep))] to-[rgb(var(--fp-accent))] py-3.5 text-sm font-black text-[rgb(var(--fp-on-accent))] shadow-[0_8px_20px_rgb(var(--fp-accent)/0.25)] transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
              >
                <span className="flex items-center justify-center gap-2">
                  {saving ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    dirty && (
                      <span
                        aria-hidden="true"
                        className="pem-dot h-1.5 w-1.5 rounded-full bg-[rgb(var(--fp-on-accent))]"
                      />
                    )
                  )}
                  {saving ? "Menyimpan..." : "Simpan"}
                  {dirty && !saving && (
                    <span className="sr-only">(ada perubahan)</span>
                  )}
                </span>
              </button>
            </div>
          )}
        </footer>

        {saved && (
          <div
            role="status"
            className="absolute inset-0 z-30 bg-[rgb(var(--fp-bg)/0.6)] backdrop-blur-[1px]"
          >
            <div
              className="pem-stamp font-brush absolute left-1/2 top-1/2 grid h-[124px] w-[124px] place-items-center rounded-full border-[5px] text-[46px] leading-none"
              style={{
                borderColor: "rgb(var(--fp-accent))",
                color: "rgb(var(--fp-accent))",
                boxShadow:
                  "inset 0 0 0 4px rgb(var(--fp-bg) / 0.6), inset 0 0 0 6px rgb(var(--fp-accent) / 0.7)",
              }}
            >
              保存
              <span className="sr-only">Profil tersimpan</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
