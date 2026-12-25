"use client";

/**
 * Latar arena "Puncak Kuil": kuil di puncak gunung waktu malam, berlapis biar ada depth:
 * langit + bulan → pegunungan jauh → bukit kuil (pagoda, balai, torii kecil) →
 * torii besar + lentera batu/gantung → tebing, pinus, dan lentera depan.
 * Tiap lapisan bergeser beda kecepatan mengikuti pointer (CSS var --pl-px/--pl-py);
 * ada juga gerak halus sendiri (awan, lentera goyang, bara naik) yang jalan tanpa pointer.
 * Parallax pointer dimatikan untuk tier low & prefers-reduced-motion.
 */

import { useEffect, useRef, useState } from "react";

// Tinggi panggung acuan 400 unit; lebar viewBox mengikuti rasio arena supaya
// layar lebar dapat pemandangan tambahan (bukan crop langit/bulan) dan layar
// sempit crop kiri-kanan seperti semula.
const VB_W = 640;
const VB_H = 400;

export default function TeraBackdrop() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [viewBox, setViewBox] = useState(`0 0 ${VB_W} ${VB_H}`);

  // Sesuaikan viewBox dengan rasio kotak arena (tinggi selalu 400 unit).
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const fit = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      if (!w || !h) return;
      const aspect = Math.max(1.05, Math.min(3.1, w / h));
      const vw = VB_H * aspect;
      const next = `${(VB_W / 2 - vw / 2).toFixed(1)} 0 ${vw.toFixed(1)} ${VB_H}`;
      setViewBox((prev) => (prev === next ? prev : next));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const host = root?.parentElement;
    if (!root || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (document.documentElement.dataset.fudeTier === "low") return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    const apply = () => {
      raf = 0;
      root.style.setProperty("--pl-px", tx.toFixed(3));
      root.style.setProperty("--pl-py", ty.toFixed(3));
    };
    const queue = () => {
      if (!raf) raf = window.requestAnimationFrame(apply);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      queue();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      queue();
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointercancel", onLeave);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointercancel", onLeave);
    };
  }, []);

  return (
    <div className="pl-scene" aria-hidden="true" ref={rootRef}>
      <span className="pl-sky" />
      <span className="pl-stars" />

      {/* Gradien & pola bersama untuk semua lapisan SVG */}
      <svg className="pl-defs" width="0" height="0" focusable="false">
        <defs>
          <radialGradient id="plMoonGrad" cx="42%" cy="38%" r="68%">
            <stop offset="0%" stopColor="#fff8e2" />
            <stop offset="46%" stopColor="#ffe6ac" />
            <stop offset="80%" stopColor="#f3bb68" />
            <stop offset="100%" stopColor="#dc9540" />
          </radialGradient>
          <radialGradient id="plMoonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd684" stopOpacity=".5" />
            <stop offset="42%" stopColor="#ffb060" stopOpacity=".2" />
            <stop offset="100%" stopColor="#ff9a50" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="plFarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3c367c" />
            <stop offset="55%" stopColor="#2b2b66" />
            <stop offset="100%" stopColor="#1e2052" />
          </linearGradient>
          <linearGradient id="plMidGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e2156" />
            <stop offset="60%" stopColor="#15173f" />
            <stop offset="100%" stopColor="#0e102f" />
          </linearGradient>
          <linearGradient id="plGroundGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a1c4a" />
            <stop offset="100%" stopColor="#0b0d29" />
          </linearGradient>
          <linearGradient id="plToriiTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f05a40" />
            <stop offset="100%" stopColor="#a52a28" />
          </linearGradient>
          <linearGradient id="plToriiPillar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d44537" />
            <stop offset="100%" stopColor="#7c1f22" />
          </linearGradient>
          <radialGradient id="plLanternGrad" cx="50%" cy="42%" r="62%">
            <stop offset="0%" stopColor="#fff8cf" />
            <stop offset="46%" stopColor="#ffd067" />
            <stop offset="82%" stopColor="#ff8f3a" />
            <stop offset="100%" stopColor="#c53a22" />
          </radialGradient>
          <radialGradient id="plLanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffbe64" stopOpacity=".55" />
            <stop offset="48%" stopColor="#ff8c46" stopOpacity=".2" />
            <stop offset="100%" stopColor="#ff7a3c" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {/* ---- Lapisan 1: pegunungan jauh + bulan ---- */}
      <div className="pl-layer pl-layer--far">
        <svg viewBox={viewBox} preserveAspectRatio="xMidYMax slice">
          <circle cx="454" cy="98" r="120" fill="url(#plMoonGlow)" />
          <circle cx="454" cy="98" r="40" fill="url(#plMoonGrad)" />
          <path
            d="M-380 424 L-380 338 L-352 322 L-324 330 L-298 304 L-272 316 L-244 296 L-218 308 L-190 288 L-164 300 L-136 280 L-108 294 L-80 312 L-52 300 L-20 322 L24 300 L58 308 L96 270 L126 282 L162 250 L196 278 L236 300 L282 290 L322 304 L368 294 L414 268 L452 250 L486 270 L520 290 L556 278 L594 294 L636 280 L664 300 L690 306 L720 288 L748 298 L778 274 L808 288 L838 304 L866 292 L896 310 L928 300 L958 320 L992 310 L1020 330 L1020 424 Z"
            fill="url(#plFarGrad)"
          />
          <path d="M-190 288 L-164 300 L-136 280" fill="none" stroke="#b8a8ff" strokeOpacity=".18" strokeWidth="1.4" />
          <path d="M96 270 L126 282 L162 250 L196 278" fill="none" stroke="#b8a8ff" strokeOpacity=".2" strokeWidth="1.4" />
          <path d="M414 268 L452 250 L486 270" fill="none" stroke="#ffcf9e" strokeOpacity=".2" strokeWidth="1.4" />
          <path d="M778 274 L808 288 L838 304" fill="none" stroke="#ffcf9e" strokeOpacity=".18" strokeWidth="1.4" />
          <ellipse cx="320" cy="330" rx="640" ry="26" fill="#9aa6ff" opacity=".07" />
        </svg>
      </div>

      {/* ---- Lapisan 2: bukit kuil (pagoda + balai + torii kecil) ---- */}
      <div className="pl-layer pl-layer--mid">
        <svg viewBox={viewBox} preserveAspectRatio="xMidYMax slice">
          <path
            d="M-380 424 L-380 340 L-350 356 L-322 330 L-292 344 L-262 322 L-232 334 L-204 312 L-176 326 L-148 308 L-120 320 L-92 302 L-64 316 L-40 304 L-20 356 L28 328 L60 300 L92 302 L116 286 L140 294 L182 318 L236 332 L290 342 L336 334 L380 344 L424 334 L452 326 L472 308 L490 286 L502 266 L528 260 L562 258 L586 266 L610 270 L640 278 L664 296 L692 300 L722 290 L752 298 L782 280 L812 292 L842 308 L872 300 L902 316 L932 308 L962 322 L992 314 L1020 326 L1020 424 Z"
            fill="url(#plMidGrad)"
          />

          {/* Torii kecil di punggung kiri */}
          <rect x="66" y="286" width="3.2" height="24" fill="#b6433a" />
          <rect x="88" y="286" width="3.2" height="24" fill="#b6433a" />
          <rect x="62" y="294" width="32" height="3" fill="#a83a34" />
          <path d="M58 285 Q77 292 96 285 L95 289 Q77 296 59 289 Z" fill="#c9503f" />

          {/* Balai kecil di punggung kiri */}
          <rect x="110" y="290" width="26" height="11" fill="#0b0d28" />
          <path d="M101 291 Q105 284 112 282 L134 282 Q141 284 145 291 Z" fill="#070920" />
          <path d="M112 282 L134 282" fill="none" stroke="#ffbe7a" strokeOpacity=".3" strokeWidth="1" />
          <rect x="120" y="293" width="6" height="5" fill="#ffc66e" opacity=".85" />

          {/* Cahaya hangat kompleks kuil */}
          <ellipse cx="538" cy="246" rx="58" ry="22" fill="url(#plLanternGlow)" opacity=".55" />

          {/* Pagoda 3 tingkat */}
          <line x1="494" y1="182" x2="494" y2="206" stroke="#070920" strokeWidth="2.2" />
          <circle cx="494" cy="181" r="1.8" fill="#070920" />
          <line x1="491.6" y1="197" x2="496.4" y2="197" stroke="#070920" strokeWidth="1.2" />
          <line x1="491.6" y1="193" x2="496.4" y2="193" stroke="#070920" strokeWidth="1.2" />
          <line x1="491.6" y1="189" x2="496.4" y2="189" stroke="#070920" strokeWidth="1.2" />
          <rect x="489" y="210" width="10" height="9" fill="#0b0d28" />
          <path d="M483 211 Q487 206 491 205 L497 205 Q501 206 505 211 Z" fill="#070920" />
          <rect x="487" y="224" width="14" height="10" fill="#0b0d28" />
          <path d="M480 225 Q484 219 489 218 L499 218 Q504 219 508 225 Z" fill="#070920" />
          <rect x="492" y="220" width="3.4" height="3.4" fill="#ffc66e" opacity=".85" />
          <rect x="484" y="240" width="20" height="20" fill="#0b0d28" />
          <path d="M476 241 Q480 234 486 232 L502 232 Q508 234 512 241 Z" fill="#070920" />
          <rect x="488" y="244" width="4" height="8" fill="#ffc66e" opacity=".95" />
          <rect x="497" y="244" width="4" height="8" fill="#ffc66e" opacity=".8" />

          {/* Balai utama */}
          <rect x="520" y="240" width="40" height="22" fill="#0b0d28" />
          <rect x="526" y="246" width="6.5" height="12" fill="#ffc66e" opacity=".95" />
          <rect x="536.5" y="246" width="6.5" height="12" fill="#ffd88c" opacity=".9" />
          <rect x="547" y="246" width="6.5" height="12" fill="#ffc66e" opacity=".9" />
          <path d="M508 242 Q514 230 524 226 L556 226 Q566 230 572 242 L566 244 L514 244 Z" fill="#070920" />
          <path d="M522 226 L558 226" fill="none" stroke="#ffbe7a" strokeOpacity=".38" strokeWidth="1.2" />

          {/* Kabut tipis di kaki bukit */}
          <ellipse cx="180" cy="346" rx="210" ry="16" fill="#9aa6ff" opacity=".06" />
          <ellipse cx="510" cy="354" rx="150" ry="14" fill="#9aa6ff" opacity=".05" />
        </svg>
      </div>

      <span className="pl-fog pl-fog--a" />

      {/* ---- Lapisan 3: torii besar + lentera ---- */}
      <div className="pl-layer pl-layer--torii">
        <svg viewBox={viewBox} preserveAspectRatio="xMidYMax slice">
          {/* Tanah puncak */}
          <path
            d="M-380 424 L-380 380 L-300 372 L-220 378 L-140 370 L-60 380 L-20 376 L70 360 L170 366 L260 358 L320 362 L380 358 L470 366 L570 358 L664 372 L740 364 L820 374 L900 366 L980 378 L1020 372 L1020 424 Z"
            fill="url(#plGroundGrad)"
          />
          <path
            d="M-380 380 L-300 372 L-220 378 L-140 370 L-60 380 L-20 376 L70 360 L170 366 L260 358 L320 362 L380 358 L470 366 L570 358 L664 372 L740 364 L820 374 L900 366 L980 378 L1020 372"
            fill="none"
            stroke="#8f96ff"
            strokeOpacity=".16"
            strokeWidth="1.2"
          />

          {/* Cahaya lentera batu */}
          <ellipse cx="150" cy="337" rx="32" ry="28" fill="url(#plLanternGlow)" opacity=".75" />
          <ellipse cx="506" cy="337" rx="32" ry="28" fill="url(#plLanternGlow)" opacity=".75" />

          {/* Lentera batu kiri */}
          <g>
            <path d="M146 316 L154 316 L152 322 L148 322 Z" fill="#0b0e2c" />
            <path d="M137 331 Q146 323 150 322 Q154 323 163 331 Z" fill="#0b0e2c" />
            <rect x="142.5" y="331" width="15" height="13" rx="1" fill="#ffd27a" />
            <rect x="142.5" y="331" width="15" height="13" rx="1" fill="none" stroke="#0b0e2c" strokeWidth="1.8" />
            <rect x="140.5" y="344" width="19" height="3.5" fill="#0b0e2c" />
            <rect x="147.5" y="347.5" width="5" height="15" fill="#0b0e2c" />
            <rect x="138" y="361" width="24" height="7" rx="2" fill="#0b0e2c" />
          </g>
          {/* Lentera batu kanan */}
          <g transform="translate(356 0)">
            <path d="M146 316 L154 316 L152 322 L148 322 Z" fill="#0b0e2c" />
            <path d="M137 331 Q146 323 150 322 Q154 323 163 331 Z" fill="#0b0e2c" />
            <rect x="142.5" y="331" width="15" height="13" rx="1" fill="#ffd27a" />
            <rect x="142.5" y="331" width="15" height="13" rx="1" fill="none" stroke="#0b0e2c" strokeWidth="1.8" />
            <rect x="140.5" y="344" width="19" height="3.5" fill="#0b0e2c" />
            <rect x="147.5" y="347.5" width="5" height="15" fill="#0b0e2c" />
            <rect x="138" y="361" width="24" height="7" rx="2" fill="#0b0e2c" />
          </g>

          {/* Torii: pilar */}
          <path d="M206.5 130 L222 130 L215.5 367 L199.5 367 Z" fill="url(#plToriiPillar)" />
          <path d="M418 130 L433.5 130 L440.5 367 L424.5 367 Z" fill="url(#plToriiPillar)" />
          <path d="M207 130 L204 360" fill="none" stroke="#ff9d5c" strokeOpacity=".32" strokeWidth="1.6" />
          <path d="M431 130 L434.5 360" fill="none" stroke="#ff9d5c" strokeOpacity=".26" strokeWidth="1.6" />
          {/* Batu alas pilar */}
          <rect x="195" y="359" width="27" height="11" rx="3" fill="#0a0d2a" />
          <rect x="421" y="359" width="27" height="11" rx="3" fill="#0a0d2a" />

          {/* Torii: nuki */}
          <rect x="186" y="158" width="268" height="12" rx="1.5" fill="#a52a26" />
          <rect x="186" y="158" width="268" height="2.4" fill="#ff8a5e" opacity=".35" />

          {/* Torii: gakuzuka + kanji */}
          <rect x="306" y="134" width="28" height="26" fill="#2b1310" stroke="#c9964f" strokeWidth="1" />
          <text
            x="320"
            y="153"
            textAnchor="middle"
            fontSize="17"
            fontWeight="700"
            fill="#ffd58a"
            fontFamily="'Yu Mincho','Hiragino Mincho ProN','Noto Serif JP',serif"
          >
            祭
          </text>

          {/* Torii: kasagi melengkung */}
          <path d="M146 98 C204 120 436 120 494 98 L499 113 C437 136 203 136 141 113 Z" fill="url(#plToriiTop)" />
          <path d="M170 118 C220 136 420 136 470 118 L472 124 C420 142 220 142 168 124 Z" fill="#59161c" />
          <path d="M148 99 C205 121 435 121 492 99" fill="none" stroke="#ffb873" strokeOpacity=".45" strokeWidth="1.6" />

          {/* Lentera gantung kiri */}
          <g className="pl-lantern pl-lantern--a">
            <circle cx="250" cy="198" r="30" fill="url(#plLanternGlow)" />
            <line x1="250" y1="170" x2="250" y2="184" stroke="#1b0d12" strokeWidth="1.6" />
            <rect x="242" y="183" width="16" height="4" rx="1.2" fill="#1b0d12" />
            <ellipse cx="250" cy="198" rx="11.5" ry="13.5" fill="url(#plLanternGrad)" />
            <path d="M241 194 Q250 190 259 194 M241 202 Q250 206 259 202" fill="none" stroke="#8a2a1c" strokeOpacity=".3" strokeWidth="1" />
            <rect x="243" y="209" width="14" height="4" rx="1.2" fill="#1b0d12" />
            <line x1="250" y1="213" x2="250" y2="221" stroke="#1b0d12" strokeWidth="1.4" />
          </g>
          {/* Lentera gantung kanan */}
          <g className="pl-lantern pl-lantern--b">
            <circle cx="390" cy="198" r="30" fill="url(#plLanternGlow)" />
            <line x1="390" y1="170" x2="390" y2="184" stroke="#1b0d12" strokeWidth="1.6" />
            <rect x="382" y="183" width="16" height="4" rx="1.2" fill="#1b0d12" />
            <ellipse cx="390" cy="198" rx="11.5" ry="13.5" fill="url(#plLanternGrad)" />
            <path d="M381 194 Q390 190 399 194 M381 202 Q390 206 399 202" fill="none" stroke="#8a2a1c" strokeOpacity=".3" strokeWidth="1" />
            <rect x="383" y="209" width="14" height="4" rx="1.2" fill="#1b0d12" />
            <line x1="390" y1="213" x2="390" y2="221" stroke="#1b0d12" strokeWidth="1.4" />
          </g>
        </svg>
      </div>

      <span className="pl-fog pl-fog--b" />

      {/* ---- Lapisan 4: depan (tebing, pinus, lentera gantung besar) ---- */}
      <div className="pl-layer pl-layer--near">
        <svg viewBox={viewBox} preserveAspectRatio="xMidYMax slice">
          {/* Tebing kiri & kanan (diperpanjang ke luar layar lebar) */}
          <path d="M-380 424 L-380 356 L-346 364 L-310 342 L-274 354 L-236 334 L-198 350 L-160 326 L-122 342 L-86 330 L-54 346 L-30 352 L-30 424 Z" fill="#060919" />
          <path d="M-380 358 L-346 364 L-310 342 L-274 354 L-236 334 L-198 350 L-160 326" fill="none" stroke="#7f8cff" strokeOpacity=".18" strokeWidth="1.3" />
          <path d="M-30 424 L-30 352 L18 344 L40 356 L54 341 L82 352 L102 374 L122 424 Z" fill="#060919" />
          <path d="M-30 352 L18 344 L40 356 L54 341 L82 352 L102 374" fill="none" stroke="#7f8cff" strokeOpacity=".22" strokeWidth="1.3" />
          <path d="M670 424 L670 356 L628 348 L606 361 L586 350 L566 373 L548 424 Z" fill="#060919" />
          <path d="M670 356 L628 348 L606 361 L586 350 L566 373" fill="none" stroke="#7f8cff" strokeOpacity=".18" strokeWidth="1.3" />
          <path d="M1020 424 L1020 354 L986 362 L950 342 L914 356 L876 334 L840 350 L802 332 L766 348 L732 340 L700 352 L670 356 L670 424 Z" fill="#060919" />
          <path d="M1020 356 L986 362 L950 342 L914 356 L876 334 L840 350 L802 332" fill="none" stroke="#7f8cff" strokeOpacity=".18" strokeWidth="1.3" />

          {/* Pinus kanan */}
          <path d="M622 352 C616 330 612 308 610 286 C608 268 604 252 596 240 L600 238 C609 250 614 266 616 284 C620 306 624 328 632 350 Z" fill="#050814" />
          <ellipse cx="598" cy="240" rx="16" ry="5" transform="rotate(-28 598 240)" fill="#050814" />
          <ellipse cx="588" cy="252" rx="13" ry="4.5" transform="rotate(12 588 252)" fill="#050814" />
          <ellipse cx="608" cy="264" rx="13" ry="4.5" transform="rotate(24 608 264)" fill="#050814" />
          <ellipse cx="612" cy="290" rx="12" ry="4" transform="rotate(14 612 290)" fill="#050814" />
          <ellipse cx="622" cy="322" rx="14" ry="4.5" transform="rotate(22 621 322)" fill="#050814" />

          {/* Ranting pinus kiri-atas */}
          <path d="M-14 12 C28 8 62 16 98 28 C106 30 112 28 118 24 C112 34 102 38 90 36 C60 30 28 26 -14 28 Z" fill="#050814" />
          <path d="M-14 46 C22 48 48 56 72 64 C78 66 84 67 90 65 C84 73 74 74 62 70 C40 62 16 56 -14 56 Z" fill="#050814" />
          <ellipse cx="44" cy="8" rx="22" ry="6" transform="rotate(-10 44 8)" fill="#050814" />
          <ellipse cx="82" cy="17" rx="20" ry="5.5" transform="rotate(16 82 17)" fill="#050814" />
          <ellipse cx="106" cy="28" rx="18" ry="5.5" transform="rotate(24 106 28)" fill="#050814" />
          <ellipse cx="64" cy="54" rx="19" ry="5.5" transform="rotate(18 64 54)" fill="#050814" />
          <ellipse cx="86" cy="66" rx="16" ry="5" transform="rotate(26 86 66)" fill="#050814" />
          <ellipse cx="20" cy="34" rx="18" ry="5" transform="rotate(-6 20 34)" fill="#050814" />

          {/* Lentera gantung besar kanan (menggantung dari atas, di bawah bar HP
              supaya tidak menutupi teks HUD kanan) */}
          <g className="pl-lantern pl-lantern--big">
            <circle cx="606" cy="100" r="48" fill="url(#plLanternGlow)" opacity=".85" />
            <line x1="606" y1="-10" x2="606" y2="70" stroke="#150a10" strokeWidth="2.2" />
            <rect x="592" y="70" width="28" height="6" rx="2" fill="#150a10" />
            <ellipse cx="606" cy="100" rx="22" ry="24" fill="url(#plLanternGrad)" />
            <path d="M588 88 Q606 80 624 88 M588 100 Q606 94 624 100 M588 112 Q606 118 624 112" fill="none" stroke="#8a2a1c" strokeOpacity=".35" strokeWidth="1.3" />
            <rect x="594" y="123" width="24" height="6" rx="2" fill="#150a10" />
            <line x1="606" y1="129" x2="606" y2="142" stroke="#150a10" strokeWidth="2" />
            <path d="M606 142 L600 156 L612 156 Z" fill="#ff9a4a" opacity=".7" />
          </g>
        </svg>
      </div>

      {/* Kabut depan + bara naik */}
      <span className="pl-fog pl-fog--c" />
      <span className="pl-embers">
        <i /><i /><i /><i /><i /><i /><i />
      </span>
    </div>
  );
}
