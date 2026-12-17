"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { ZoomIn, Move, RotateCcw, Camera, Minus, Plus } from "lucide-react";
import { getProfilePhotoLayout } from "@/lib/profile-photo-layout";

export interface ProfilePhotoSettings {
  photoPositionX: number;
  photoPositionY: number;
  photoZoom: number;
}

interface Props {
  photoSrc: string | null;
  file: File | null;
  initialSettings: ProfilePhotoSettings;
  onSettingsChange: (settings: ProfilePhotoSettings) => void;
  onChoosePhoto: () => void;
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.05;

// Slider zoom, cincin orbit, dan spinner. Semua animasi hanya transform/opacity
// supaya ringan dan ikut berhenti saat pengguna memilih reduced motion.
const PHOTO_EDITOR_CSS = `
@keyframes fpe-orbit { to { transform: rotate(360deg); } }
@keyframes fpe-spin { to { transform: rotate(360deg); } }
@keyframes fpe-pop { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: none; } }
.fpe-orbit { animation: fpe-orbit 22s linear infinite; }
.fpe-spin { animation: fpe-spin 0.8s linear infinite; }
.fpe-pop { animation: fpe-pop 0.35s cubic-bezier(0.22, 1, 0.36, 1) both; }
.fpe-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 22px;
  background: transparent;
  cursor: pointer;
  outline: none;
}
.fpe-range:disabled { cursor: default; opacity: 0.5; }
.fpe-range::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    rgb(var(--fp-accent)) 0%,
    rgb(var(--fp-gold-bright)) var(--fpe-zoom, 0%),
    rgb(var(--fp-track)) var(--fpe-zoom, 0%)
  );
}
.fpe-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  height: 18px;
  width: 18px;
  margin-top: -6px;
  border-radius: 999px;
  background: rgb(var(--fp-gold-bright));
  border: 3px solid rgb(var(--fp-bg));
  box-shadow: 0 0 0 1px rgb(var(--fp-gold) / 0.65), 0 2px 8px rgb(0 0 0 / 0.35);
  transition: transform 0.15s ease;
}
.fpe-range:hover::-webkit-slider-thumb,
.fpe-range:focus-visible::-webkit-slider-thumb { transform: scale(1.15); }
.fpe-range:active::-webkit-slider-thumb { transform: scale(1.22); }
.fpe-range::-moz-range-track {
  height: 6px;
  border-radius: 999px;
  background: rgb(var(--fp-track));
}
.fpe-range::-moz-range-progress {
  height: 6px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgb(var(--fp-accent)), rgb(var(--fp-gold-bright)));
}
.fpe-range::-moz-range-thumb {
  height: 18px;
  width: 18px;
  border-radius: 999px;
  background: rgb(var(--fp-gold-bright));
  border: 3px solid rgb(var(--fp-bg));
  box-shadow: 0 0 0 1px rgb(var(--fp-gold) / 0.65), 0 2px 8px rgb(0 0 0 / 0.35);
  transition: transform 0.15s ease;
}
.fpe-range:hover::-moz-range-thumb,
.fpe-range:focus-visible::-moz-range-thumb { transform: scale(1.15); }
.fpe-range:active::-moz-range-thumb { transform: scale(1.22); }
@media (prefers-reduced-motion: reduce) {
  .fpe-orbit { animation: none; }
  .fpe-pop { animation: none; }
  .fpe-range::-webkit-slider-thumb,
  .fpe-range::-moz-range-thumb { transition: none; }
}
`;

export default function ProfilePhotoEditor({
  photoSrc,
  file,
  initialSettings,
  onSettingsChange,
  onChoosePhoto,
}: Props) {
  const [fileUrl, setFileUrl] = useState<string | null>(null);

  const [settings, setSettings] = useState(initialSettings);

  const [imageSize, setImageSize] = useState({
    width: 0,
    height: 0,
  });

  const [previewSize, setPreviewSize] = useState(240);
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);   // ⬅️ tambahan

  const previewRef = useRef<HTMLDivElement>(null);

  const didDragRef = useRef(false);
  const suppressClickRef = useRef(false);

  const latestSettingsRef = useRef(initialSettings);

  const dragRef = useRef<{
    id: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    zoom: number;
    size: number;
  } | null>(null);

  const imageUrl = fileUrl ?? photoSrc;

  useEffect(() => {
    if (!file) {
      const clearTimeoutId = window.setTimeout(() => setFileUrl(null), 0);
      return () => window.clearTimeout(clearTimeoutId);
    }

    const url = URL.createObjectURL(file);
    const assignTimeoutId = window.setTimeout(() => setFileUrl(url), 0);

    return () => {
      window.clearTimeout(assignTimeoutId);
      URL.revokeObjectURL(url);
    };
  }, [file]);

  

  useEffect(() => {
    const resetTimeoutId = window.setTimeout(() => {
      setReady(false);
      setLoadFailed(false);                      // ⬅️ tambahan
      setImageSize({ width: 0, height: 0 });
    }, 0);

    return () => window.clearTimeout(resetTimeoutId);
  }, [imageUrl]);

  useEffect(() => {
    const element = previewRef.current;
    if (!element) return;

    const observer = new ResizeObserver(() => {
      setPreviewSize(element.getBoundingClientRect().width);
    });

    observer.observe(element);
    setPreviewSize(element.getBoundingClientRect().width);

    return () => observer.disconnect();
  }, []);

  function updateSettings(next: ProfilePhotoSettings) {
    latestSettingsRef.current = next;
    setSettings(next);
    onSettingsChange(next);
  }

  const layout = imageSize.width
    ? getProfilePhotoLayout(
        imageSize.width,
        imageSize.height,
        previewSize,
        settings
      )
    : null;

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!ready) return;

    didDragRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);

    setDragging(true);
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      startX: settings.photoPositionX,
      startY: settings.photoPositionY,
      zoom: settings.photoZoom,
      size: event.currentTarget.getBoundingClientRect().width,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;

    if (!drag || drag.id !== event.pointerId) return;

    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 4) {
      didDragRef.current = true;
    }

    const centeredLayout = getProfilePhotoLayout(
      imageSize.width,
      imageSize.height,
      drag.size,
      {
        photoPositionX: 50,
        photoPositionY: 50,
        photoZoom: drag.zoom,
      }
    );

    if (!centeredLayout) return;

    const overflowX = centeredLayout.width - drag.size;
    const overflowY = centeredLayout.height - drag.size;

    const next = {
      ...settings,
      photoPositionX:
        overflowX > 0
          ? clamp(drag.startX - ((event.clientX - drag.x) / overflowX) * 100)
          : drag.startX,
      photoPositionY:
        overflowY > 0
          ? clamp(drag.startY - ((event.clientY - drag.y) / overflowY) * 100)
          : drag.startY,
    };

    latestSettingsRef.current = next;
    setSettings(next);   // lokal saja, induk tidak ikut render
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.id === event.pointerId) {
      if (didDragRef.current) {
        onSettingsChange(latestSettingsRef.current);   // ⬅️ tambahan
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 250);
      }
      dragRef.current = null;
    }
    setDragging(false);
  }

  function handlePreviewClick() {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    onChoosePhoto();
  }

  function handlePreviewKeyDown(
    event: KeyboardEvent<HTMLDivElement>
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onChoosePhoto();
    }
  }

  function resetSettings() {
    updateSettings({
      photoPositionX: 50,
      photoPositionY: 50,
      photoZoom: 1,
    });
  }

  function nudgeZoom(delta: number) {
    if (!ready) return;
    const next = Math.max(
      MIN_ZOOM,
      Math.min(MAX_ZOOM, Math.round((settings.photoZoom + delta) * 100) / 100)
    );
    updateSettings({ ...settings, photoZoom: next });
  }

  const zoomPercent = Math.round(settings.photoZoom * 100);
  const zoomFill = ((settings.photoZoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100;

  return (
    <div className="mb-6">
      <style>{PHOTO_EDITOR_CSS}</style>

      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-sm font-bold text-[rgb(var(--fp-text))]">
            Foto Profil
          </h4>
          <p className="text-xs text-[rgb(var(--fp-muted))] mt-1">
            Atur posisi dan pembesaran foto.
          </p>
        </div>

        <button
          type="button"
          onClick={onChoosePhoto}
          className="group flex shrink-0 items-center gap-2 rounded-xl border border-[rgb(var(--fp-input-border)/0.8)] bg-[rgb(var(--fp-btn))] px-3.5 py-2.5 text-xs font-bold text-[rgb(var(--fp-text))] transition duration-200 hover:-translate-y-0.5 hover:border-[rgb(var(--fp-gold)/0.7)] hover:bg-[rgb(var(--fp-btn-hover))] active:translate-y-0 active:scale-[0.98]"
        >
          <Camera
            size={14}
            className="transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110"
          />
          Ganti Foto
        </button>
      </div>

      <div className="relative mx-auto w-full max-w-[244px]">
        <span
          aria-hidden="true"
          className="fpe-orbit pointer-events-none absolute -inset-3 rounded-full border border-dashed border-[rgb(var(--fp-gold)/0.3)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgb(var(--fp-accent)/0.14),transparent_68%)]"
        />

        <div className="relative rounded-full bg-[linear-gradient(135deg,rgb(var(--fp-gold-bright)/0.9),rgb(var(--fp-accent)/0.55),rgb(var(--fp-gold)/0.8))] p-[2px] shadow-[0_10px_30px_rgb(0_0_0/0.35)]">
          <div
            ref={previewRef}
            role="button"
            tabIndex={0}
            aria-label={imageUrl ? "Klik untuk mengganti foto profil, atau geser untuk mengatur posisi" : "Klik untuk memilih foto profil"}
            title="Klik untuk memilih atau mengganti foto"
            className={`group relative aspect-square w-full touch-none overflow-hidden rounded-full bg-[rgb(var(--fp-bg))] transition-shadow duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--fp-gold-bright))] ${
              ready ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-pointer"
            } ${dragging ? "shadow-[0_0_0_4px_rgb(var(--fp-accent)/0.25)]" : ""}`}
            onClick={handlePreviewClick}
            onKeyDown={handlePreviewKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {imageUrl && (
              <Image
                src={imageUrl}
                alt="Preview foto profil"
                width={imageSize.width || 1}
                height={imageSize.height || 1}
                unoptimized
                draggable={false}
                onLoad={(event) => {
                  setImageSize({
                    width: event.currentTarget.naturalWidth,
                    height: event.currentTarget.naturalHeight,
                  });
                  setReady(true);
                }}
                onError={() => {
                  setLoadFailed(true);
                  setReady(true);
                }}
                className="pointer-events-none absolute max-w-none select-none"
                style={
                  layout
                    ? {
                        width: layout.width,
                        height: layout.height,
                        left: layout.left,
                        top: layout.top,
                      }
                    : { visibility: "hidden" }
                }
              />
            )}

            {!imageUrl && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[rgb(var(--fp-dim))] transition-colors duration-200 group-hover:text-[rgb(var(--fp-gold-bright))]">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-[rgb(var(--fp-gold)/0.25)] bg-[rgb(var(--fp-gold)/0.08)]">
                  <Camera size={22} />
                </span>
                <span className="text-xs">Ketuk untuk memilih foto</span>
              </div>
            )}

            {imageUrl && !ready && !loadFailed && (         // ⬅️ tambah && !loadFailed
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-[rgb(var(--fp-muted))]">
              <span className="fpe-spin h-5 w-5 rounded-full border-2 border-[rgb(var(--fp-gold)/0.25)] border-t-[rgb(var(--fp-gold-bright))]" />
              Memuat foto...
            </div>
          )}

          {imageUrl && loadFailed && (                    // ⬅️ blok baru
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-6 text-center text-xs text-red-400">
              <span>Foto tidak bisa dibuka.</span>
              <span className="text-[rgb(var(--fp-muted))]">Coba format JPG atau PNG.</span>
            </div>
          )}

            {/* Panduan lingkaran saat menggeser foto */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-[7%] rounded-full border border-dashed border-white/45 transition-opacity duration-200 ${
                dragging ? "opacity-100" : "opacity-0 group-hover:opacity-60"
              }`}
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-t from-black/65 via-black/15 to-transparent pb-4 pt-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-3 py-1.5 text-[11px] font-bold text-white shadow-lg backdrop-blur-[2px]">
                <Camera size={13} />
                {imageUrl ? "Ganti Foto" : "Pilih Foto"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="mx-auto mt-4 flex w-fit items-center justify-center gap-2 rounded-full border border-[rgb(var(--fp-line)/0.08)] bg-[rgb(var(--fp-btn)/0.4)] px-3 py-1.5 text-[11px] text-[rgb(var(--fp-muted))]">
        <Move size={13} className="text-[rgb(var(--fp-gold-bright))]" />
        Geser foto untuk mengatur posisi
      </p>

      <div className="mt-5 rounded-2xl border border-[rgb(var(--fp-line)/0.07)] bg-[rgb(var(--fp-inset)/0.22)] p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="flex items-center gap-2 text-xs font-bold text-[rgb(var(--fp-text))]">
            <ZoomIn size={14} className="text-[rgb(var(--fp-gold-bright))]" />
            Zoom
          </span>
          <span className="rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.1)] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[rgb(var(--fp-gold-bright))]">
            {zoomPercent}%
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => nudgeZoom(-ZOOM_STEP)}
            disabled={!ready || settings.photoZoom <= MIN_ZOOM}
            aria-label="Perkecil foto"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn))] text-[rgb(var(--fp-text))] transition duration-150 hover:border-[rgb(var(--fp-gold)/0.5)] hover:bg-[rgb(var(--fp-btn-hover))] active:scale-90 disabled:opacity-35 disabled:hover:border-[rgb(var(--fp-line)/0.1)] disabled:hover:bg-[rgb(var(--fp-btn))]"
          >
            <Minus size={14} />
          </button>

          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={ZOOM_STEP}
            value={settings.photoZoom}
            disabled={!ready}
            aria-label="Zoom foto profil"
            onChange={(event) =>
              updateSettings({
                ...settings,
                photoZoom: Number(event.target.value),
              })
            }
            className="fpe-range flex-1"
            style={{ "--fpe-zoom": `${zoomFill}%` } as CSSProperties}
          />

          <button
            type="button"
            onClick={() => nudgeZoom(ZOOM_STEP)}
            disabled={!ready || settings.photoZoom >= MAX_ZOOM}
            aria-label="Perbesar foto"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn))] text-[rgb(var(--fp-text))] transition duration-150 hover:border-[rgb(var(--fp-gold)/0.5)] hover:bg-[rgb(var(--fp-btn-hover))] active:scale-90 disabled:opacity-35 disabled:hover:border-[rgb(var(--fp-line)/0.1)] disabled:hover:bg-[rgb(var(--fp-btn))]"
          >
            <Plus size={14} />
          </button>
        </div>

        <button
          type="button"
          onClick={resetSettings}
          disabled={!ready}
          className="group mt-3 inline-flex items-center gap-2 rounded-lg px-1.5 py-1 text-xs text-[rgb(var(--fp-muted))] transition-colors duration-150 hover:text-[rgb(var(--fp-text))] disabled:opacity-40"
        >
          <RotateCcw
            size={13}
            className="transition-transform duration-300 group-hover:-rotate-180"
          />
          Reset posisi foto
        </button>
      </div>
    </div>
  );
}
