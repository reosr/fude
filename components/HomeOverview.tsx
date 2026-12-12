/* ============================================================
   Beranda + layar loading Fude
   Semua warna berasal dari variabel tema --fude-* (ada di 12 tema, gelap
   maupun terang), jadi tidak butuh aturan tambahan per tema.
   Prefix .fh- sengaja baru supaya tidak bentrok dengan aturan lama .fude-home-*.
   ============================================================ */

.fh-page {
  --fh-a1: var(--fude-primary);
  --fh-a2: var(--fude-secondary);
  --fh-a3: var(--fude-gradient-end);
  --fh-a4: var(--fude-primary-strong);
  --fh-a5: var(--fude-gradient-mid);
  --fh-a6: var(--fude-secondary);
  --fh-card-alpha: 84%;
  --fh-shadow: rgb(0 0 0 / 0.5);
  --fh-line: color-mix(in srgb, var(--fude-border) 78%, transparent);
  --fh-ease: cubic-bezier(0.22, 1, 0.36, 1);
}

/* Aksen modul: putar hue dari warna tema (bila browser mendukung). */
@supports (color: oklch(from red l c h)) {
  .fh-page {
    --fh-a3: oklch(from var(--fude-primary) l c calc(h + 70));
    --fh-a4: oklch(from var(--fude-secondary) l c calc(h - 75));
    --fh-a5: oklch(from var(--fude-primary) l c calc(h - 60));
    --fh-a6: oklch(from var(--fude-secondary) l c calc(h + 80));
  }
}

/* Tema terang memakai wallpaper: kartu dibuat hampir solid supaya teks terbaca. */
html[data-fude-theme="akari"] .fh-page {
  --fh-card-alpha: 97%;
  --fh-shadow: rgb(94 63 45 / 0.2);
}

/* ---------- kartu kaca ---------- */
.fh-card {
  position: relative;
  border-radius: 22px;
  border: 1px solid var(--fh-line);
  background: linear-gradient(
    160deg,
    color-mix(in srgb, var(--fude-surface-card) var(--fh-card-alpha), transparent),
    color-mix(in srgb, var(--fude-surface) var(--fh-card-alpha), transparent)
  );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fude-text) 7%, transparent),
    0 18px 40px -28px var(--fh-shadow);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
  color: var(--fude-text);
}

.fh-inset {
  border-radius: 18px;
  border: 1px solid color-mix(in srgb, var(--fude-border) 60%, transparent);
  background: color-mix(in srgb, var(--fude-surface-deep) 52%, transparent);
  padding: 16px 18px;
}
html[data-fude-theme="akari"] .fh-inset {
  background: color-mix(in srgb, var(--fude-surface) 78%, transparent);
}

.fh-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--fude-primary-text, var(--fude-primary));
}
.fh-muted { color: var(--fude-text-muted); }
.fh-subtle { color: var(--fude-text-subtle); }
.fh-num { font-variant-numeric: tabular-nums; }

/* ---------- hero ---------- */
.fh-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 28px;
  padding: 22px;
  border: 1px solid var(--fh-line);
  background:
    radial-gradient(70% 140% at 0% 0%, color-mix(in srgb, var(--fude-primary) 26%, transparent), transparent 62%),
    radial-gradient(55% 120% at 100% 100%, color-mix(in srgb, var(--fude-secondary) 20%, transparent), transparent 60%),
    linear-gradient(135deg, var(--fude-hero-start), var(--fude-surface-deep));
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fude-text) 8%, transparent),
    0 30px 60px -36px var(--fh-shadow);
}
@media (min-width: 768px) {
  .fh-hero { padding: 34px; }
}
/* Motif seigaiha (ombak) tipis di sisi kanan. */
.fh-hero::before,
.fh-loading::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  opacity: 0.11;
  background-size: 56px 28px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='28' viewBox='0 0 56 28'%3E%3Cg fill='none' stroke='%23888' stroke-width='1.2'%3E%3Ccircle cx='0' cy='28' r='7'/%3E%3Ccircle cx='0' cy='28' r='14'/%3E%3Ccircle cx='0' cy='28' r='21'/%3E%3Ccircle cx='56' cy='28' r='7'/%3E%3Ccircle cx='56' cy='28' r='14'/%3E%3Ccircle cx='56' cy='28' r='21'/%3E%3Ccircle cx='28' cy='14' r='7'/%3E%3Ccircle cx='28' cy='14' r='14'/%3E%3Ccircle cx='28' cy='14' r='21'/%3E%3C/g%3E%3C/svg%3E");
  -webkit-mask-image: linear-gradient(100deg, transparent 20%, #000 100%);
  mask-image: linear-gradient(100deg, transparent 20%, #000 100%);
}
/* Kanji besar sebagai hiasan halus. */
.fh-hero-kanji {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  z-index: -1;
  pointer-events: none;
  user-select: none;
  font-size: clamp(120px, 22vw, 220px);
  line-height: 1;
  font-weight: 700;
  color: var(--fude-primary);
  opacity: 0.1;
}

/* ---------- tombol utama ---------- */
.fh-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 999px;
  padding: 12px 22px;
  font-size: 14px;
  font-weight: 800;
  text-decoration: none;
  color: #fff;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--fude-gradient-mid) 80%, var(--fude-gradient-start)),
    var(--fude-gradient-mid)
  );
  box-shadow:
    0 14px 30px -14px color-mix(in srgb, var(--fude-primary) 85%, transparent),
    inset 0 1px 0 rgb(255 255 255 / 0.28);
  transition: transform 0.2s var(--fh-ease), box-shadow 0.2s var(--fh-ease), filter 0.2s;
}
/* Teks otomatis gelap/terang mengikuti kecerahan warna aksen tema. */
@supports (color: oklch(from red l c h)) {
  .fh-cta { color: oklch(from var(--fude-gradient-mid) clamp(0, (0.62 - l) * 1000, 1) 0 0); }
}
.fh-cta:hover { transform: translateY(-2px); filter: brightness(1.06); }
.fh-cta:active { transform: translateY(0) scale(0.985); }
.fh-cta:focus-visible { outline: 2px solid var(--fude-primary); outline-offset: 3px; }
.fh-cta svg { transition: transform 0.2s var(--fh-ease); }
.fh-cta:hover svg { transform: translateX(3px); }

/* ---------- progress ---------- */
.fh-bar {
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--fude-text) 11%, transparent);
}
.fh-bar > i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--fude-gradient-start), var(--fude-gradient-mid), var(--fude-gradient-end));
  box-shadow: 0 0 14px color-mix(in srgb, var(--fude-primary) 45%, transparent);
  transition: width 1.1s var(--fh-ease);
}

.fh-ring {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
}
.fh-ring svg { transform: rotate(-90deg); }
.fh-ring-track { stroke: color-mix(in srgb, var(--fude-text) 11%, transparent); }
.fh-ring-arc {
  stroke-linecap: round;
  transition: stroke-dashoffset 1.2s var(--fh-ease);
  filter: drop-shadow(0 0 5px color-mix(in srgb, var(--accent, var(--fude-primary)) 45%, transparent));
}
.fh-ring-label {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

/* ---------- tile modul ---------- */
.fh-tile {
  --accent: var(--fh-a1);
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  overflow: hidden;
  isolation: isolate;
  text-decoration: none;
  transition: transform 0.28s var(--fh-ease), border-color 0.25s, box-shadow 0.28s var(--fh-ease);
}
.fh-tile::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(120% 90% at 100% 0%, color-mix(in srgb, var(--accent) 17%, transparent), transparent 62%);
  transition: opacity 0.3s;
}
.fh-tile:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--fude-border));
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fude-text) 9%, transparent),
    0 22px 44px -24px color-mix(in srgb, var(--accent) 60%, transparent);
}
.fh-tile:active { transform: translateY(-1px) scale(0.992); }
.fh-tile:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.fh-tile-arrow {
  color: var(--accent);
  opacity: 0.55;
  transition: transform 0.25s var(--fh-ease), opacity 0.25s;
}
.fh-tile:hover .fh-tile-arrow { opacity: 1; transform: translate(2px, -2px); }

.fh-ico {
  display: grid;
  width: 40px;
  height: 40px;
  flex: none;
  place-items: center;
  border-radius: 14px;
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 14%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
}

/* ---------- tile level JLPT ---------- */
.fh-lvl {
  align-items: center;
  gap: 8px;
  padding: 14px 6px 12px;
  text-align: center;
}
@media (min-width: 640px) {
  .fh-lvl { padding: 18px 12px 14px; }
}
.fh-lvl-n {
  font-size: clamp(22px, 4.2vw, 36px);
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 1;
  color: var(--accent);
}
.fh-lvl .fh-bar { width: 100%; height: 5px; }
.fh-lvl .fh-bar > i { background: var(--accent); box-shadow: none; }

/* ---------- skeleton + animasi masuk ---------- */
.fh-skel {
  border-radius: 8px;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--fude-text) 8%, transparent),
    color-mix(in srgb, var(--fude-text) 17%, transparent),
    color-mix(in srgb, var(--fude-text) 8%, transparent)
  );
  background-size: 200% 100%;
  animation: fh-shimmer 1.4s linear infinite;
}
@keyframes fh-shimmer { to { background-position: -200% 0; } }

.fh-rise { animation: fh-rise 0.65s var(--fh-ease) both; animation-delay: calc(var(--i, 0) * 55ms); }
@keyframes fh-rise {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}

/* ---------- layar loading ---------- */
.fh-loading {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  isolation: isolate;
  background:
    radial-gradient(55% 45% at 50% 42%, color-mix(in srgb, var(--fude-primary) 17%, transparent), transparent 72%),
    var(--fude-page-bg, #121110);
  color: var(--fude-text);
}
.fh-loading::before {
  opacity: 0.07;
  -webkit-mask-image: radial-gradient(circle at 50% 45%, #000 0%, transparent 70%);
  mask-image: radial-gradient(circle at 50% 45%, #000 0%, transparent 70%);
}
.fh-loading-stage { position: relative; width: 11rem; height: 11rem; }
@media (min-width: 768px) { .fh-loading-stage { width: 16rem; height: 16rem; } }
@media (min-width: 1024px) { .fh-loading-stage { width: 18rem; height: 18rem; } }
.fh-loading-glow {
  position: absolute;
  inset: 8%;
  border-radius: 999px;
  background: var(--fude-primary);
  filter: blur(80px);
  opacity: 0.32;
  animation: fh-pulse 2.6s ease-in-out infinite;
}
.fh-loading-logo { position: relative; z-index: 1; width: 100%; height: 100%; object-fit: contain; }
.fh-loading-orbit {
  position: absolute;
  inset: -9%;
  width: 118%;
  height: 118%;
  animation: fh-spin 2.4s linear infinite;
}
.fh-loading-orbit circle { fill: none; stroke-width: 1.6; }
.fh-loading-orbit-track { stroke: color-mix(in srgb, var(--fude-text) 9%, transparent); }
.fh-loading-orbit-arc {
  stroke: var(--fude-primary);
  stroke-linecap: round;
  stroke-dasharray: 110 482;
  filter: drop-shadow(0 0 6px color-mix(in srgb, var(--fude-primary) 70%, transparent));
}
.fh-loading-text {
  margin-top: 2.5rem;
  margin-left: 0.5em;
  font-size: 0.875rem;
  font-weight: 800;
  letter-spacing: 0.5em;
  color: var(--fude-primary-text, var(--fude-primary));
  animation: fh-pulse 1.8s ease-in-out infinite;
}
@media (min-width: 768px) { .fh-loading-text { margin-top: 3.25rem; font-size: 1.05rem; } }
.fh-loading-bar {
  margin-top: 1.25rem;
  width: 9rem;
  height: 3px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--fude-text) 10%, transparent);
}
.fh-loading-bar > i {
  display: block;
  width: 40%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, transparent, var(--fude-primary), var(--fude-secondary), transparent);
  animation: fh-slide 1.5s var(--fh-ease, ease-in-out) infinite;
}
@keyframes fh-spin { to { transform: rotate(360deg); } }
@keyframes fh-pulse { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
@keyframes fh-slide { from { transform: translateX(-110%); } to { transform: translateX(260%); } }

@media (prefers-reduced-motion: reduce) {
  .fh-rise, .fh-skel, .fh-loading-glow, .fh-loading-orbit, .fh-loading-text, .fh-loading-bar > i { animation: none; }
  .fh-tile, .fh-tile:hover, .fh-cta:hover { transform: none; }
  .fh-ring-arc, .fh-bar > i { transition: none; }
}