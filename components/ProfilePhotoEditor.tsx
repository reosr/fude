"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type {
  CSSProperties,
  DragEvent,
  KeyboardEvent,
  PointerEvent,
} from "react";
import {
  Camera,
  ImagePlus,
  Minus,
  Move,
  Plus,
  RotateCcw,
  ZoomIn,
} from "lucide-react";
import { getProfilePhotoLayout } from "@/lib/profile-photo-layout";

export interface ProfilePhotoSettings {
  photoPositionX: number;
  photoPositionY: number;
  photoZoom: number;
}

export const DEFAULT_PHOTO_SETTINGS: ProfilePhotoSettings = {
  photoPositionX: 50,
  photoPositionY: 50,
  photoZoom: 1,
};

interface Props {
  /** URL gambar yang sedang diedit (foto tersimpan atau foto baru yang dipilih). */
  imageUrl: string | null;
  settings: ProfilePhotoSettings;
  onSettingsChange: (settings: ProfilePhotoSettings) => void;
  onChoosePhoto: () => void;
  /** Dipanggil saat foto dijatuhkan (drag and drop) atau ditempel (Ctrl+V). */
  onPickFile: (file: File) => void;
  /** Warna rank dalam format "r, g, b", dipakai untuk cincin jendela crop. */
  accentRgb: string;
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.05;
const clampZoom = (value: number) =>
  Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(value * 100) / 100));

// Hanya transform/opacity yang dianimasikan supaya ringan di HP dan ikut
// berhenti saat pengguna memilih reduced motion.
const PHOTO_EDITOR_CSS = `
@keyframes fpe-orbit { to { transform: rotate(360deg); } }
@keyframes fpe-spin { to { transform: rotate(360deg); } }
@keyframes fpe-breathe { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
.fpe-orbit { animation: fpe-orbit 26s linear infinite; }
.fpe-spin { animation: fpe-spin 0.8s linear infinite; }
.fpe-breathe { animation: fpe-breathe 2.4s ease-in-out infinite; }
.fpe-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 22px;
  background: transparent;
  cursor: pointer;
  outline: none;
  display: block;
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
.fpe-range:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 1px rgb(var(--fp-gold) / 0.65), 0 0 0 5px rgb(var(--fp-gold-bright) / 0.3);
}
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
  .fpe-orbit, .fpe-breathe { animation: none; }
  .fpe-range::-webkit-slider-thumb,
  .fpe-range::-moz-range-thumb { transition: none; }
}
`;

type Gesture =
  | {
      kind: "pan";
      id: number;
      x: number;
      y: number;
      startX: number;
      startY: number;
      zoom: number;
      size: number;
    }
  | { kind: "pinch"; distance: number; zoom: number };

function hasFiles(event: DragEvent<HTMLElement>) {
  return Array.from(event.dataTransfer.types).includes("Files");
}

/** Tanda registrasi di sudut area crop, seperti tombo pada percetakan Jepang. */
function Tombo({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute h-2.5 w-2.5 border-[rgb(var(--fp-gold)/0.55)] ${className}`}
    />
  );
}

interface WorkbenchProps extends Props {
  imageUrl: string | null;
}

function Workbench({
  imageUrl,
  settings,
  onSettingsChange,
  onChoosePhoto,
  onPickFile,
  accentRgb,
}: WorkbenchProps) {
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [windowSize, setWindowSize] = useState(240);
  const [ready, setReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dropActive, setDropActive] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const gestureRef = useRef<Gesture | null>(null);

  // Salinan terbaru untuk listener wheel native, yang dibuat sekali saja.
  const settingsRef = useRef(settings);
  const interactiveRef = useRef(false);
  const onChangeRef = useRef(onSettingsChange);

  const interactive = ready && !loadFailed;

  useEffect(() => {
    settingsRef.current = settings;
    interactiveRef.current = interactive;
    onChangeRef.current = onSettingsChange;
  });

  useEffect(() => {
    const element = windowRef.current;
    if (!element) return;

    const observer = new ResizeObserver(() => {
      setWindowSize(element.getBoundingClientRect().width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Zoom dengan scroll / trackpad. Harus listener native non-passive agar
  // halaman di belakang tidak ikut bergulir.
  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;

    const onWheel = (event: WheelEvent) => {
      if (!interactiveRef.current) return;
      event.preventDefault();

      const current = settingsRef.current;
      const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.006 : 0.0015));
      const zoom = clampZoom(current.photoZoom * factor);
      if (zoom === current.photoZoom) return;

      const next = { ...current, photoZoom: zoom };
      settingsRef.current = next;
      onChangeRef.current(next);
    };

    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  // Tempel foto dari clipboard (Ctrl+V) selama editor terbuka.
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const file = Array.from(event.clipboardData?.files ?? []).find((item) =>
        item.type.startsWith("image/")
      );
      if (!file) return;
      event.preventDefault();
      onPickFile(file);
    };

    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [onPickFile]);

  const layout = imageSize.width
    ? getProfilePhotoLayout(
        imageSize.width,
        imageSize.height,
        windowSize,
        settings
      )
    : null;

  function startGesture() {
    const pointers = Array.from(pointersRef.current.entries());

    if (pointers.length >= 2) {
      const [, a] = pointers[0];
      const [, b] = pointers[1];
      gestureRef.current = {
        kind: "pinch",
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        zoom: settings.photoZoom,
      };
      return;
    }

    const [id, point] = pointers[0];
    gestureRef.current = {
      kind: "pan",
      id,
      x: point.x,
      y: point.y,
      startX: settings.photoPositionX,
      startY: settings.photoPositionY,
      zoom: settings.photoZoom,
      size: windowRef.current?.getBoundingClientRect().width ?? windowSize,
    };
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!interactive) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    setDragging(true);
    startGesture();
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const point = pointersRef.current.get(event.pointerId);
    const gesture = gestureRef.current;
    if (!point || !gesture) return;

    point.x = event.clientX;
    point.y = event.clientY;

    if (gesture.kind === "pinch") {
      const [a, b] = Array.from(pointersRef.current.values());
      if (!a || !b || gesture.distance < 1) return;

      const zoom = clampZoom(
        gesture.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / gesture.distance)
      );
      if (zoom !== settings.photoZoom) {
        onSettingsChange({ ...settings, photoZoom: zoom });
      }
      return;
    }

    if (gesture.id !== event.pointerId) return;

    const centered = getProfilePhotoLayout(
      imageSize.width,
      imageSize.height,
      gesture.size,
      { photoPositionX: 50, photoPositionY: 50, photoZoom: gesture.zoom }
    );
    if (!centered) return;

    const overflowX = centered.width - gesture.size;
    const overflowY = centered.height - gesture.size;

    onSettingsChange({
      ...settings,
      photoPositionX:
        overflowX > 0
          ? clamp(gesture.startX - ((event.clientX - gesture.x) / overflowX) * 100)
          : gesture.startX,
      photoPositionY:
        overflowY > 0
          ? clamp(gesture.startY - ((event.clientY - gesture.y) / overflowY) * 100)
          : gesture.startY,
    });
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId);

    if (pointersRef.current.size === 0) {
      gestureRef.current = null;
      setDragging(false);
      return;
    }

    // Satu jari terangkat saat cubit: lanjutkan sebagai geser dengan jari sisa.
    startGesture();
  }

  function nudgeZoom(delta: number) {
    if (!interactive) return;
    onSettingsChange({
      ...settings,
      photoZoom: clampZoom(settings.photoZoom + delta),
    });
  }

  function nudgePosition(dx: number, dy: number) {
    onSettingsChange({
      ...settings,
      photoPositionX: clamp(settings.photoPositionX + dx),
      photoPositionY: clamp(settings.photoPositionY + dy),
    });
  }

  function resetSettings() {
    onSettingsChange(DEFAULT_PHOTO_SETTINGS);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!imageUrl) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onChoosePhoto();
      }
      return;
    }
    if (!interactive) return;

    const step = event.shiftKey ? 8 : 2;
    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        nudgePosition(step, 0);
        break;
      case "ArrowRight":
        event.preventDefault();
        nudgePosition(-step, 0);
        break;
      case "ArrowUp":
        event.preventDefault();
        nudgePosition(0, step);
        break;
      case "ArrowDown":
        event.preventDefault();
        nudgePosition(0, -step);
        break;
      case "+":
      case "=":
        event.preventDefault();
        nudgeZoom(ZOOM_STEP * 2);
        break;
      case "-":
      case "_":
        event.preventDefault();
        nudgeZoom(-ZOOM_STEP * 2);
        break;
      case "0":
        event.preventDefault();
        resetSettings();
        break;
    }
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    setDropActive(true);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDropActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onPickFile(file);
  }

  const zoomPercent = Math.round(settings.photoZoom * 100);
  const zoomFill = ((settings.photoZoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100;

  const imageStyle: CSSProperties = layout
    ? {
        width: layout.width,
        height: layout.height,
        left: layout.left,
        top: layout.top,
      }
    : { visibility: "hidden" };

  const cursor = !imageUrl
    ? "cursor-pointer"
    : interactive
      ? dragging
        ? "cursor-grabbing"
        : "cursor-grab"
      : "cursor-default";

  return (
    <>
      <div
        ref={stageRef}
        role={imageUrl ? "group" : "button"}
        tabIndex={0}
        aria-label={
          imageUrl
            ? "Area atur foto. Gunakan tombol panah untuk menggeser, plus dan minus untuk zoom, nol untuk reset."
            : "Pilih foto profil. Tekan Enter, atau seret dan tempel foto ke sini."
        }
        className={`group relative mx-auto aspect-square w-full max-w-[320px] touch-none select-none overflow-hidden rounded-[22px] border bg-[rgb(var(--fp-bg))] outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-[rgb(var(--fp-gold-bright)/0.8)] focus-visible:shadow-[0_0_0_3px_rgb(var(--fp-gold-bright)/0.25)] ${cursor} ${
          dropActive
            ? "border-[rgb(var(--fp-gold-bright))] shadow-[0_0_0_4px_rgb(var(--fp-gold-bright)/0.2)]"
            : "border-[rgb(var(--fp-line)/0.1)]"
        }`}
        onClick={!imageUrl ? onChoosePhoto : undefined}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDragOver={handleDragOver}
        onDragLeave={() => setDropActive(false)}
        onDrop={handleDrop}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(rgb(var(--fp-gold)/0.16)_1px,transparent_1px)] [background-size:18px_18px]"
        />

        <Tombo className="left-3 top-3 border-l border-t" />
        <Tombo className="right-3 top-3 border-r border-t" />
        <Tombo className="bottom-3 left-3 border-b border-l" />
        <Tombo className="bottom-3 right-3 border-b border-r" />

        {/* Jendela crop: 74% dari area. Gambar tidak dipotong di kotak ini,
            sehingga bagian di luar lingkaran tetap terlihat redup. */}
        <div
          ref={windowRef}
          className="absolute left-1/2 top-1/2 aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2"
        >
          {imageUrl && layout && (
            <Image
              src={imageUrl}
              alt=""
              aria-hidden="true"
              width={layout.width}
              height={layout.height}
              unoptimized
              draggable={false}
              className="pointer-events-none absolute max-w-none select-none opacity-[0.32]"
              style={imageStyle}
            />
          )}

          <span
            aria-hidden="true"
            className="fpe-orbit pointer-events-none absolute -inset-3 rounded-full border border-dashed"
            style={{ borderColor: `rgba(${accentRgb}, 0.4)` }}
          />

          <div className="absolute inset-0 overflow-hidden rounded-full bg-[rgb(var(--fp-card-deep))]">
            {imageUrl && (
              <Image
                src={imageUrl}
                alt="Pratinjau foto profil"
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
                style={imageStyle}
              />
            )}

            {!imageUrl && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-8 text-center text-[rgb(var(--fp-dim))] transition-colors duration-200 group-hover:text-[rgb(var(--fp-gold-bright))]">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.08)]">
                  <ImagePlus size={22} />
                </span>
                <span className="text-xs font-semibold text-[rgb(var(--fp-muted))]">
                  Pilih foto profil
                </span>
                <span className="text-[11px] leading-snug">
                  Ketuk, seret ke sini, atau tempel dengan Ctrl+V
                </span>
              </div>
            )}

            {imageUrl && !ready && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-[rgb(var(--fp-muted))]">
                <span className="fpe-spin h-5 w-5 rounded-full border-2 border-[rgb(var(--fp-gold)/0.25)] border-t-[rgb(var(--fp-gold-bright))]" />
                Memuat foto...
              </div>
            )}

            {imageUrl && loadFailed && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-6 text-center text-xs text-red-400">
                <span>Foto tidak bisa dibuka.</span>
                <span className="text-[rgb(var(--fp-muted))]">
                  Coba format JPG atau PNG.
                </span>
              </div>
            )}

            {/* Garis sepertiga muncul saat foto digeser */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
                dragging ? "opacity-100" : "opacity-0"
              }`}
            >
              <span className="absolute inset-y-0 left-1/3 w-px bg-white/30" />
              <span className="absolute inset-y-0 left-2/3 w-px bg-white/30" />
              <span className="absolute inset-x-0 top-1/3 h-px bg-white/30" />
              <span className="absolute inset-x-0 top-2/3 h-px bg-white/30" />
            </div>
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full transition-shadow duration-200"
            style={{
              boxShadow: dragging
                ? `0 0 0 2px rgba(${accentRgb}, 1), 0 0 0 7px rgba(${accentRgb}, 0.2), 0 0 32px rgba(${accentRgb}, 0.45)`
                : `0 0 0 2px rgba(${accentRgb}, 0.85), 0 0 26px rgba(${accentRgb}, 0.28)`,
            }}
          />
        </div>

        {dropActive && (
          <div className="absolute inset-0 grid place-items-center bg-[rgb(var(--fp-bg)/0.82)] backdrop-blur-[2px]">
            <span className="fpe-breathe flex items-center gap-2 rounded-full border border-[rgb(var(--fp-gold-bright)/0.6)] bg-[rgb(var(--fp-card-raised))] px-4 py-2 text-xs font-bold text-[rgb(var(--fp-gold-bright))]">
              <Camera size={14} />
              Lepas untuk memakai foto ini
            </span>
          </div>
        )}
      </div>

      <p className="mt-3 flex items-center justify-center gap-2 text-center text-[11px] text-[rgb(var(--fp-dim))]">
        <Move size={12} className="shrink-0 text-[rgb(var(--fp-gold-bright))]" />
        {imageUrl
          ? "Geser untuk memosisikan. Cubit atau scroll untuk zoom."
          : "JPG, PNG, atau WebP, maksimal 5 MB."}
      </p>

      <div className="mt-4 rounded-2xl border border-[rgb(var(--fp-line)/0.07)] bg-[rgb(var(--fp-inset)/0.22)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-2 text-xs font-bold text-[rgb(var(--fp-text))]">
            <ZoomIn size={14} className="text-[rgb(var(--fp-gold-bright))]" />
            Zoom
          </span>
          <span
            aria-live="off"
            className="rounded-full border border-[rgb(var(--fp-gold)/0.3)] bg-[rgb(var(--fp-gold)/0.1)] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[rgb(var(--fp-gold-bright))]"
          >
            {zoomPercent}%
          </span>
        </div>

        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={() => nudgeZoom(-ZOOM_STEP)}
            disabled={!interactive || settings.photoZoom <= MIN_ZOOM}
            aria-label="Perkecil foto"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn))] text-[rgb(var(--fp-text))] transition duration-150 hover:border-[rgb(var(--fp-gold)/0.5)] hover:bg-[rgb(var(--fp-btn-hover))] active:scale-90 disabled:opacity-35 disabled:hover:border-[rgb(var(--fp-line)/0.1)] disabled:hover:bg-[rgb(var(--fp-btn))]"
          >
            <Minus size={14} />
          </button>

          <div className="min-w-0 flex-1 pt-[5px]">
            <input
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={ZOOM_STEP}
              value={settings.photoZoom}
              disabled={!interactive}
              aria-label="Zoom foto profil"
              aria-valuetext={`${zoomPercent} persen`}
              onChange={(event) =>
                onSettingsChange({
                  ...settings,
                  photoZoom: Number(event.target.value),
                })
              }
              className="fpe-range"
              style={{ "--fpe-zoom": `${zoomFill}%` } as CSSProperties}
            />
            <div
              aria-hidden="true"
              className="relative mx-[9px] mt-0.5 h-4 text-[9px] font-semibold tabular-nums text-[rgb(var(--fp-dim))]"
            >
              {[1, 2, 3].map((mark) => (
                <span
                  key={mark}
                  className="absolute top-0 flex -translate-x-1/2 flex-col items-center gap-0.5"
                  style={{
                    left: `${((mark - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100}%`,
                  }}
                >
                  <span className="h-1 w-px bg-[rgb(var(--fp-dim)/0.7)]" />
                  {mark}×
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => nudgeZoom(ZOOM_STEP)}
            disabled={!interactive || settings.photoZoom >= MAX_ZOOM}
            aria-label="Perbesar foto"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[rgb(var(--fp-line)/0.1)] bg-[rgb(var(--fp-btn))] text-[rgb(var(--fp-text))] transition duration-150 hover:border-[rgb(var(--fp-gold)/0.5)] hover:bg-[rgb(var(--fp-btn-hover))] active:scale-90 disabled:opacity-35 disabled:hover:border-[rgb(var(--fp-line)/0.1)] disabled:hover:bg-[rgb(var(--fp-btn))]"
          >
            <Plus size={14} />
          </button>
        </div>

        <button
          type="button"
          onClick={resetSettings}
          disabled={!interactive}
          className="group mt-2 inline-flex items-center gap-2 rounded-lg px-1.5 py-1 text-xs text-[rgb(var(--fp-muted))] transition-colors duration-150 hover:text-[rgb(var(--fp-text))] disabled:opacity-40"
        >
          <RotateCcw
            size={13}
            className="transition-transform duration-300 group-hover:-rotate-180"
          />
          Atur ulang posisi
        </button>
      </div>
    </>
  );
}

export default function ProfilePhotoEditor(props: Props) {
  const { imageUrl, onChoosePhoto } = props;

  return (
    <div>
      <style>{PHOTO_EDITOR_CSS}</style>

      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-[rgb(var(--fp-text))]">
            Foto profil
          </h4>
          <p className="mt-0.5 text-xs text-[rgb(var(--fp-muted))]">
            Atur bagian foto yang tampil di lingkaran.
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
          {imageUrl ? "Ganti foto" : "Pilih foto"}
        </button>
      </div>

      {/* key: ganti foto = mulai ulang status muat, ukuran, dan gesture */}
      <Workbench key={imageUrl ?? "kosong"} {...props} />
    </div>
  );
}