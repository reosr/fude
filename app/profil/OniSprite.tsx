"use client";

/**
 * Oni arena dari sprite sheet WebP transparan (public/oni/*.webp).
 * Satu gambar 9x9 frame diperbesar di <canvas> dengan ping-pong, jadi:
 * - tanpa video / decode alpha tiap frame (ringan untuk HP low-end),
 * - loop idle mulus (maju lalu mundur, tanpa lompatan),
 * - klip reaksi (hit / missed / defeated) dipicu dari state duel di ProfileScreen.
 * Kalau sprite gagal dimuat, kembali ke LanternOni (SVG) supaya arena tetap hidup.
 */

import { useEffect, useRef, useState } from "react";
import LanternOni from "./LanternOni";

export type OniClip = "idle" | "hit" | "missed" | "defeated";
export type OniTrigger = string | number | undefined;

type ClipDef = {
  /** Frame pertama & terakhir yang dipakai (0-80). */
  from: number;
  to: number;
  /** Pengali kecepatan putar. */
  speed: number;
  /** true = main sekali (maju), lalu kembali ke klip yang diminta. */
  once: boolean;
};

const FRAME_SIZE = 160;
const COLS = 9;
const FPS = 16;
const CANVAS_SIZE = 320;

const CLIPS: Record<OniClip, ClipDef> = {
  // Napas naik-turun: ping-pong penuh biar sambungannya nggak pernah kelihatan.
  idle: { from: 0, to: 80, speed: 1, once: false },
  // Terpental lalu berdiri lagi (frame 48 ke atas sudah tenang).
  hit: { from: 0, to: 48, speed: 1.4, once: true },
  // Ngejek lalu tenang. Saat kalah, klip yang sama diping-pong terus.
  missed: { from: 0, to: 46, speed: 1.4, once: true },
  // Nangis sambil kibarin bendera putih selama menang.
  defeated: { from: 0, to: 80, speed: 1, once: false },
};

// ?v=9: tambal lubang alpha (putih kepotong keyer) di idle (f1 mulut, f73/f74 kain), missed (f22, f39, f48, f50, f52, f56, f66, f71), defeated (mata kiri f37/38/64/67/68, mata kanan f48/60/72, air mata f60, f15, f18, f19, f21, f27, f29, f30, f70) + keyer v4 + defringe idle (awan debu + bayangan + speed line klip hit dipertahankan; kain bendera defeated tidak ikut terhapus; kantong putih dibersihkan; tepi pucat idle dibersihkan sampai radius 3) — ganti angka kalau sprite di-build ulang.
const SOURCES: Record<OniClip, string> = {
  idle: "/oni/idle.webp?v=9",
  hit: "/oni/hit.webp?v=7",
  missed: "/oni/missed.webp?v=9",
  defeated: "/oni/defeated.webp?v=9",
};

// Cache lintas-mount: gambar cukup di-decode sekali per klip.
const sheetCache = new Map<OniClip, HTMLImageElement>();
const sheetPending = new Map<OniClip, Promise<HTMLImageElement>>();

function loadSheet(clip: OniClip): Promise<HTMLImageElement> {
  const cached = sheetCache.get(clip);
  if (cached) return Promise.resolve(cached);
  const pending = sheetPending.get(clip);
  if (pending) return pending;
  const task = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      sheetCache.set(clip, img);
      sheetPending.delete(clip);
      resolve(img);
    };
    img.onerror = () => {
      sheetPending.delete(clip);
      reject(new Error(`Sprite Oni "${clip}" gagal dimuat`));
    };
    img.src = SOURCES[clip];
  });
  sheetPending.set(clip, task);
  return task;
}

/** Indeks frame ping-pong: 0..span..1..0 (tanpa menjeda di ujung). */
function pingPong(step: number, span: number) {
  if (span <= 0) return 0;
  const cycle = span * 2;
  const pos = ((step % cycle) + cycle) % cycle;
  return pos <= span ? pos : cycle - pos;
}

type SyncFn = (clip: OniClip, trigger: OniTrigger) => void;

export default function OniSprite({
  clip,
  trigger,
  className,
}: {
  clip: OniClip;
  trigger?: OniTrigger;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);
  const clipRef = useRef(clip);
  const triggerRef = useRef(trigger);
  const syncRef = useRef<SyncFn | null>(null);

  // Prop terbaru selalu tersedia buat engine tanpa perlu bongkar-pasang loop.
  useEffect(() => {
    clipRef.current = clip;
    triggerRef.current = trigger;
    syncRef.current?.(clip, trigger);
  }, [clip, trigger]);

  useEffect(() => {
    if (failed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      setFailed(true);
      return;
    }

    const root = document.documentElement;
    const lowTier = root.dataset.fudeTier === "low";
    const fps = lowTier ? Math.min(FPS, 12) : FPS;
    // Di tier low, loop digerakkan timer ~fps (bukan rAF 60Hz) supaya main thread
    // tidak dibangunkan 60x/detik padahal frame sprite cuma ganti 12x/detik.
    const timerInterval = 1000 / fps;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = lowTier ? "low" : "high";

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = {
      active: "idle" as OniClip,
      elapsed: 0,
      last: 0,
      raf: 0,
      timer: 0,
      running: false,
      onScreen: true,
      hidden: document.hidden,
      reduced: reducedQuery.matches,
      failed: false,
      disposed: false,
    };
    let lastTrigger: OniTrigger = triggerRef.current;

    // Frame terakhir yang sudah digambar: rAF boleh jalan tiap tick, tapi kanvas
    // hanya digambar ulang saat indeks frame sprite berubah (hemat di HP low).
    let lastPaint = "";
    const draw = (name: OniClip, frame: number) => {
      const img = sheetCache.get(name);
      if (!img) return;
      const span = CLIPS[name].to - CLIPS[name].from;
      const index = CLIPS[name].from + Math.max(0, Math.min(span, frame));
      const key = `${name}:${index}`;
      if (key === lastPaint) return;
      lastPaint = key;
      const sx = (index % COLS) * FRAME_SIZE;
      const sy = Math.floor(index / COLS) * FRAME_SIZE;
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.drawImage(img, sx, sy, FRAME_SIZE, FRAME_SIZE, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
    };

    const currentFrame = (name: OniClip) => {
      const def = CLIPS[name];
      const span = def.to - def.from;
      const step = Math.floor((state.elapsed * fps * def.speed) / 1000);
      if (!def.once) return pingPong(step, span);
      // Klip "sekali jalan": maju dulu; kalau masih diminta setelah selesai (mis. kalah),
      // pingPong melanjutkan dengan mundur mulus dari frame terakhir.
      return step <= span ? step : pingPong(step, span);
    };

    const render = () => draw(state.active, currentFrame(state.active));

    const schedule = () => {
      if (lowTier) {
        state.timer = window.setTimeout(() => {
          state.timer = 0;
          tick(performance.now());
        }, timerInterval);
      } else {
        state.raf = requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      state.running = false;
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
      if (state.timer) window.clearTimeout(state.timer);
      state.timer = 0;
    };

    const tick = (now: number) => {
      if (!state.running || state.disposed) return;
      schedule();
      const dt = Math.min(100, Math.max(0, now - state.last));
      state.last = now;
      state.elapsed += dt;

      const name = state.active;
      const def = CLIPS[name];
      const span = def.to - def.from;
      const step = Math.floor((state.elapsed * fps * def.speed) / 1000);

      if (def.once && step > span) {
        const wanted = clipRef.current;
        if (wanted !== name) {
          // Klip reaksi sudah selesai dan state duel sudah minta klip lain.
          if (!sheetCache.has(wanted)) {
            // Gambar belum siap: tahan di frame terakhir, jangan lompat ke frame kosong.
            draw(name, span);
            return;
          }
          state.active = wanted;
          state.elapsed = 0;
          lastTrigger = triggerRef.current;
          render();
          return;
        }
        // Masih diminta (mis. kalah): lanjut mundur mulus dari frame terakhir.
        draw(name, pingPong(step, span));
        return;
      }

      render();
    };

    const start = () => {
      if (state.running || state.disposed || state.failed || state.reduced) return;
      if (!state.onScreen || state.hidden) return;
      if (!sheetCache.has(state.active)) return;
      state.running = true;
      state.last = performance.now();
      schedule();
    };

    const switchTo = (next: OniClip) => {
      state.active = next;
      state.elapsed = 0;
      if (state.reduced || !sheetCache.has(next)) return;
      state.last = performance.now();
      render();
      if (!state.running) start();
    };

    const fail = () => {
      if (state.disposed) return;
      state.failed = true;
      stop();
      setFailed(true);
    };

    const sync: SyncFn = (nextClip, nextTrigger) => {
      if (state.disposed || state.failed) return;
      const triggerChanged = nextTrigger !== lastTrigger;
      lastTrigger = nextTrigger;

      if (nextClip === "idle") {
        // Jangan potong klip reaksi yang sedang berjalan; tick yang akan balik ke idle.
        if (state.active === "idle") return;
        if (CLIPS[state.active].once) return;
        if (state.reduced) return;
        // Klip loop yang tidak diminta lagi (mis. defeated) langsung balik ke idle.
        if (state.active === "defeated") switchTo("idle");
        return;
      }

      if (nextClip === state.active && !triggerChanged) return;

      // Klip reaksi: mulai dari awal. Kalau gambarnya belum ada, muat dulu.
      if (sheetCache.has(nextClip)) {
        if (state.reduced) return;
        switchTo(nextClip);
        return;
      }
      loadSheet(nextClip)
        .then(() => {
          if (state.disposed) return;
          // Abaikan kalau sementara itu state duel sudah pindah ke klip lain.
          if (clipRef.current !== nextClip) return;
          if (state.active === nextClip) return;
          if (state.reduced) return;
          switchTo(nextClip);
        })
        .catch(() => {
          // Klip reaksi gagal dimuat tapi idle aman: tetap pakai klip yang ada.
        });
    };

    // ---------- Mulai: muat idle dulu, baru loop jalan ----------
    loadSheet("idle")
      .then(() => {
        if (state.disposed) return;
        // Klip reaksi yang sempat diminta sebelum idle siap dihormati lewat sync.
        sync(clipRef.current, triggerRef.current);
        if (state.reduced) {
          draw("idle", 0);
          return;
        }
        if (state.active === "idle") {
          draw("idle", 0);
          start();
        } else if (sheetCache.has(state.active)) {
          state.last = performance.now();
          render();
          start();
        }
      })
      .catch(() => fail());

    // Preload klip lain setelah idle aman, biar reaksi pertama nggak nunggu.
    const preloadTimer = window.setTimeout(() => {
      for (const name of ["hit", "missed", "defeated"] as OniClip[]) {
        loadSheet(name).catch(() => {});
      }
    }, lowTier ? 1500 : 800);

    // ---------- Hemat: berhenti saat arena di luar layar / tab disembunyikan ----------
    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              const entry = entries[entries.length - 1];
              state.onScreen = entry ? entry.isIntersecting : true;
              if (state.onScreen) start();
              else stop();
            },
            { threshold: 0.05 }
          );
    observer?.observe(canvas);

    const onVisibility = () => {
      state.hidden = document.hidden;
      if (state.hidden) stop();
      else start();
      if (!state.hidden && state.reduced) draw("idle", 0);
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onReducedChange = () => {
      state.reduced = reducedQuery.matches;
      if (state.reduced) {
        stop();
        switchTo("idle");
        draw("idle", 0);
      } else {
        state.active = clipRef.current;
        state.elapsed = 0;
        state.last = performance.now();
        render();
        start();
      }
    };
    if (typeof reducedQuery.addEventListener === "function") {
      reducedQuery.addEventListener("change", onReducedChange);
    }

    syncRef.current = sync;

    return () => {
      state.disposed = true;
      syncRef.current = null;
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(preloadTimer);
      if (typeof reducedQuery.removeEventListener === "function") {
        reducedQuery.removeEventListener("change", onReducedChange);
      }
    };
  }, [failed]);

  if (failed) {
    return <LanternOni className={className} />;
  }

  return (
    <canvas
      ref={canvasRef}
      className={className}
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      aria-hidden="true"
    />
  );
}
