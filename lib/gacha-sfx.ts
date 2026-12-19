/**
 * SFX gacha prosedural (WebAudio, tanpa file audio), nuansa Jepang:
 * charge  = sapuan kuas (noise), drone yang naik, taiko yang makin rapat, napas shakuhachi (rare+)
 * burst   = taiko besar, hyoshigi (kayu), petikan koto skala hirajoshi, lonceng rin (epic+), akor (legendary)
 * Semua aman dipanggil di mana saja: kalau AudioContext tidak ada / gagal, diam saja.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let verb: ConvolverNode | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = 0.7;
      master.connect(comp);
      comp.connect(ctx.destination);

      const len = Math.floor(ctx.sampleRate * 2.2);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      verb = ctx.createConvolver();
      verb.buffer = ir;
      const vg = ctx.createGain();
      vg.gain.value = 0.32;
      verb.connect(vg);
      vg.connect(master);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noiseSource(c: AudioContext, seconds: number): AudioBufferSourceNode {
  const len = Math.max(1, Math.floor(c.sampleRate * seconds));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

/**
 * Waktu (detik) tiap detak taiko selama charge. Dipakai juga oleh kanvas
 * supaya denyut visual orb persis sinkron dengan suara.
 */
export function chargeBeatTimes(seconds: number): number[] {
  const dur = Math.max(0.3, seconds);
  const out: number[] = [];
  let tt = 0.45;
  let gap = 0.7;
  while (tt < dur - 0.1) {
    out.push(tt);
    gap = Math.max(0.12, gap * 0.86);
    tt += gap;
  }
  return out;
}

/** Mulai suara charge. Mengembalikan fungsi stop (fade cepat). */
export function startChargeSfx(rarity: number, seconds: number): () => void {
  const c = getCtx();
  if (!c || !master) return () => {};
  try {
    const now = c.currentTime;
    const dur = Math.max(0.3, seconds);
    const lv = rarity / 5;
    const bus = c.createGain();
    bus.gain.value = 1;
    bus.connect(master);

    // Sapuan kuas: noise dengan bandpass yang menyapu naik
    const n = noiseSource(c, 2);
    n.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(3800, now + dur);
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.linearRampToValueAtTime(0.16 + 0.1 * lv, now + dur);
    n.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    n.start(now);
    n.stop(now + dur + 0.2);

    // Drone: D2 + A2 naik pelan
    [73.42, 110].forEach((f, i) => {
      const o = c.createOscillator();
      o.type = i === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.5, now + dur);
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(260, now);
      lp.frequency.exponentialRampToValueAtTime(1400, now + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08, now + dur);
      o.connect(lp);
      lp.connect(g);
      g.connect(bus);
      o.start(now);
      o.stop(now + dur + 0.2);
    });

    // Napas shakuhachi (rare ke atas): nada naik D4 -> A4 dengan vibrato
    if (rarity >= 2) {
      const o = c.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(293.66, now + dur * 0.25);
      o.frequency.exponentialRampToValueAtTime(440, now + dur);
      const lfo = c.createOscillator();
      lfo.frequency.value = 5.5;
      const lg = c.createGain();
      lg.gain.value = 5;
      lfo.connect(lg);
      lg.connect(o.frequency);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, now + dur * 0.25);
      g.gain.linearRampToValueAtTime(0.05 + 0.02 * lv, now + dur);
      o.connect(g);
      g.connect(bus);
      if (verb) g.connect(verb);
      o.start(now + dur * 0.25);
      lfo.start(now + dur * 0.25);
      o.stop(now + dur + 0.2);
      lfo.stop(now + dur + 0.2);
    }

    // Legendary: swell kilau naik (seperti simbal terbalik) mengiringi gerhana, memuncak tepat di "cincin berlian"
    if (rarity >= 5) {
      const sw = noiseSource(c, 2);
      sw.loop = true;
      const sh = c.createBiquadFilter();
      sh.type = "highpass";
      sh.frequency.setValueAtTime(1800, now + dur * 0.5);
      sh.frequency.exponentialRampToValueAtTime(7000, now + dur);
      const sg = c.createGain();
      sg.gain.setValueAtTime(0.0001, now + dur * 0.5);
      sg.gain.exponentialRampToValueAtTime(0.22, now + dur * 0.98);
      sw.connect(sh);
      sh.connect(sg);
      sg.connect(bus);
      if (verb) sg.connect(verb);
      sw.start(now + dur * 0.5);
      sw.stop(now + dur + 0.2);
    }

    // Taiko yang makin rapat
    chargeBeatTimes(dur).forEach((tt) => {
      const k = tt / dur;
      const kick = c.createOscillator();
      kick.type = "sine";
      kick.frequency.setValueAtTime(140, now + tt);
      kick.frequency.exponentialRampToValueAtTime(52, now + tt + 0.14);
      const kg = c.createGain();
      kg.gain.setValueAtTime(0.0001, now + tt);
      kg.gain.exponentialRampToValueAtTime(0.14 + 0.3 * k, now + tt + 0.008);
      kg.gain.exponentialRampToValueAtTime(0.0001, now + tt + 0.22);
      kick.connect(kg);
      kg.connect(bus);
      kick.start(now + tt);
      kick.stop(now + tt + 0.26);

      const th = noiseSource(c, 0.12);
      const tl = c.createBiquadFilter();
      tl.type = "lowpass";
      tl.frequency.value = 520;
      const tg = c.createGain();
      tg.gain.setValueAtTime(0.0001, now + tt);
      tg.gain.exponentialRampToValueAtTime(0.06 + 0.12 * k, now + tt + 0.005);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + tt + 0.09);
      th.connect(tl);
      tl.connect(tg);
      tg.connect(bus);
      th.start(now + tt);
      th.stop(now + tt + 0.12);
    });

    return () => {
      try {
        const t0 = c.currentTime;
        bus.gain.cancelScheduledValues(t0);
        bus.gain.setValueAtTime(bus.gain.value, t0);
        bus.gain.linearRampToValueAtTime(0.0001, t0 + 0.08);
        window.setTimeout(() => bus.disconnect(), 160);
      } catch {
        /* abaikan */
      }
    };
  } catch {
    return () => {};
  }
}

// Skala hirajoshi (D E F A Bb) di dua oktaf
const SCALE = [587.33, 659.25, 698.46, 880, 932.33, 1174.66, 1318.51, 1396.91];

/** Taiko besar + hyoshigi + petikan koto saat burst. */
export function playBurstSfx(rarity: number): void {
  const c = getCtx();
  if (!c || !master) return;
  try {
    const now = c.currentTime;
    const lv = rarity / 5;

    // Taiko besar
    const boom = c.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(150, now);
    boom.frequency.exponentialRampToValueAtTime(38, now + 0.6);
    const bg = c.createGain();
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.exponentialRampToValueAtTime(0.7 + 0.25 * lv, now + 0.01);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.9 + 0.5 * lv);
    boom.connect(bg);
    bg.connect(master);
    boom.start(now);
    boom.stop(now + 1.6);

    const skin = noiseSource(c, 0.4);
    const sl = c.createBiquadFilter();
    sl.type = "lowpass";
    sl.frequency.value = 700;
    const sg = c.createGain();
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.exponentialRampToValueAtTime(0.45, now + 0.006);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    skin.connect(sl);
    sl.connect(sg);
    sg.connect(master);
    skin.start(now);
    skin.stop(now + 0.4);

    // Hyoshigi: dua ketukan kayu
    [0, 0.11].forEach((dt) => {
      const w = noiseSource(c, 0.12);
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 2200;
      f.Q.value = 8;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, now + dt);
      g.gain.exponentialRampToValueAtTime(0.4, now + dt + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.07);
      w.connect(f);
      f.connect(g);
      g.connect(master!);
      w.start(now + dt);
      w.stop(now + dt + 0.12);
    });

    // Kilau serbuk emas
    const shim = noiseSource(c, 1.8);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3200;
    const hg = c.createGain();
    hg.gain.setValueAtTime(0.0001, now);
    hg.gain.exponentialRampToValueAtTime(0.1 + 0.1 * lv, now + 0.02);
    hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.7 + 0.7 * lv);
    shim.connect(hp);
    hp.connect(hg);
    hg.connect(master);
    if (verb) hg.connect(verb);
    shim.start(now);
    shim.stop(now + 1.8);

    // Petikan koto (makin banyak di rarity tinggi)
    const notes = Math.min(SCALE.length, 2 + Math.round(rarity * 1.3));
    for (let i = 0; i < notes; i++) {
      const f = SCALE[i];
      const t0 = now + 0.12 + i * 0.085;
      const o = c.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(f * 1.012, t0);
      o.frequency.exponentialRampToValueAtTime(f, t0 + 0.04);
      const o2 = c.createOscillator();
      o2.type = "sine";
      o2.frequency.value = f * 2;
      const g = c.createGain();
      const peak = 0.15 * (0.6 + 0.4 * lv);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.0 + 0.5 * lv);
      const g2 = c.createGain();
      g2.gain.setValueAtTime(0.0001, t0);
      g2.gain.exponentialRampToValueAtTime(peak * 0.35, t0 + 0.003);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
      o.connect(g);
      o2.connect(g2);
      g.connect(master);
      g2.connect(master);
      if (verb) g.connect(verb);
      o.start(t0);
      o2.start(t0);
      o.stop(t0 + 1.8);
      o2.stop(t0 + 0.5);
    }

    // Lonceng rin (epic ke atas)
    if (rarity >= 3) {
      [1, 2.71, 5.4].forEach((m, pi) => {
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = 1174.66 * m * (pi === 0 ? 0.5 : 1);
        const g = c.createGain();
        const t0 = now + 0.35;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.11 / (pi + 1), t0 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.2 - pi * 0.8);
        o.connect(g);
        g.connect(master!);
        if (verb) g.connect(verb);
        o.start(t0);
        o.stop(t0 + 3.4);
      });
    }

    // Rare+: sapuan angin yang menurun mengiringi cincin kejut
    if (rarity >= 2) {
      const w = noiseSource(c, 1.6);
      const wb = c.createBiquadFilter();
      wb.type = "bandpass";
      wb.Q.value = 0.9;
      wb.frequency.setValueAtTime(5200, now);
      wb.frequency.exponentialRampToValueAtTime(260, now + 1.4);
      const wg = c.createGain();
      wg.gain.setValueAtTime(0.0001, now);
      wg.gain.exponentialRampToValueAtTime(0.18 + 0.12 * lv, now + 0.05);
      wg.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
      w.connect(wb);
      wb.connect(wg);
      wg.connect(master);
      if (verb) wg.connect(verb);
      w.start(now);
      w.stop(now + 1.6);
    }

    // Epic+: sub-bass yang jatuh, memberi bobot pada ledakan
    if (rarity >= 3) {
      const sub = c.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(62, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 1.2);
      const sg2 = c.createGain();
      sg2.gain.setValueAtTime(0.0001, now);
      sg2.gain.exponentialRampToValueAtTime(0.5, now + 0.03);
      sg2.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
      sub.connect(sg2);
      sg2.connect(master);
      sub.start(now);
      sub.stop(now + 1.6);
    }

    // Mythic+: letupan listrik, selaras dengan petir di visual
    if (rarity >= 4) {
      [0.04, 0.17, 0.33, 0.48].forEach((dt) => {
        const z = noiseSource(c, 0.1);
        const zh = c.createBiquadFilter();
        zh.type = "highpass";
        zh.frequency.value = 2500;
        const zg = c.createGain();
        zg.gain.setValueAtTime(0.0001, now + dt);
        zg.gain.exponentialRampToValueAtTime(0.22, now + dt + 0.004);
        zg.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.07);
        z.connect(zh);
        zh.connect(zg);
        zg.connect(master!);
        z.start(now + dt);
        z.stop(now + dt + 0.1);
      });
    }

    // Legendary: serangan kedua pada 0,9 detik (taiko + lonceng + tiga petikan koto)
    if (rarity >= 5) {
      const t2 = now + 0.9;
      const hit = c.createOscillator();
      hit.type = "sine";
      hit.frequency.setValueAtTime(130, t2);
      hit.frequency.exponentialRampToValueAtTime(36, t2 + 0.5);
      const hg2 = c.createGain();
      hg2.gain.setValueAtTime(0.0001, t2);
      hg2.gain.exponentialRampToValueAtTime(0.65, t2 + 0.01);
      hg2.gain.exponentialRampToValueAtTime(0.0001, t2 + 1.2);
      hit.connect(hg2);
      hg2.connect(master);
      hit.start(t2);
      hit.stop(t2 + 1.3);
      [1174.66, 1568, 1760].forEach((f, i) => {
        const o = c.createOscillator();
        o.type = "triangle";
        o.frequency.value = f;
        const g = c.createGain();
        const t0 = t2 + 0.04 + i * 0.07;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.8);
        o.connect(g);
        g.connect(master!);
        if (verb) g.connect(verb);
        o.start(t0);
        o.stop(t0 + 1.9);
      });
    }

    // Legendary: akor penutup
    if (rarity >= 5) {
      [146.83, 220, 293.66, 349.23].forEach((f) => {
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now + 0.3);
        g.gain.linearRampToValueAtTime(0.09, now + 0.8);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
        o.connect(g);
        g.connect(master!);
        if (verb) g.connect(verb);
        o.start(now + 0.3);
        o.stop(now + 3.8);
      });
    }
  } catch {
    /* abaikan */
  }
}/**
 * SFX gacha prosedural (WebAudio, tanpa file audio), nuansa Jepang:
 * charge  = sapuan kuas (noise), drone yang naik, taiko yang makin rapat, napas shakuhachi (rare+)
 * burst   = taiko besar, hyoshigi (kayu), petikan koto skala hirajoshi, lonceng rin (epic+), akor (legendary)
 * Semua aman dipanggil di mana saja: kalau AudioContext tidak ada / gagal, diam saja.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let verb: ConvolverNode | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = 0.7;
      master.connect(comp);
      comp.connect(ctx.destination);

      const len = Math.floor(ctx.sampleRate * 2.2);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      verb = ctx.createConvolver();
      verb.buffer = ir;
      const vg = ctx.createGain();
      vg.gain.value = 0.32;
      verb.connect(vg);
      vg.connect(master);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noiseSource(c: AudioContext, seconds: number): AudioBufferSourceNode {
  const len = Math.max(1, Math.floor(c.sampleRate * seconds));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

/**
 * Waktu (detik) tiap detak taiko selama charge. Dipakai juga oleh kanvas
 * supaya denyut visual orb persis sinkron dengan suara.
 */
export function chargeBeatTimes(seconds: number): number[] {
  const dur = Math.max(0.3, seconds);
  const out: number[] = [];
  let tt = 0.45;
  let gap = 0.7;
  while (tt < dur - 0.1) {
    out.push(tt);
    gap = Math.max(0.12, gap * 0.86);
    tt += gap;
  }
  return out;
}

/** Mulai suara charge. Mengembalikan fungsi stop (fade cepat). */
export function startChargeSfx(rarity: number, seconds: number): () => void {
  const c = getCtx();
  if (!c || !master) return () => {};
  try {
    const now = c.currentTime;
    const dur = Math.max(0.3, seconds);
    const lv = rarity / 5;
    const bus = c.createGain();
    bus.gain.value = 1;
    bus.connect(master);

    // Sapuan kuas: noise dengan bandpass yang menyapu naik
    const n = noiseSource(c, 2);
    n.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(3800, now + dur);
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.linearRampToValueAtTime(0.16 + 0.1 * lv, now + dur);
    n.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    n.start(now);
    n.stop(now + dur + 0.2);

    // Drone: D2 + A2 naik pelan
    [73.42, 110].forEach((f, i) => {
      const o = c.createOscillator();
      o.type = i === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.5, now + dur);
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(260, now);
      lp.frequency.exponentialRampToValueAtTime(1400, now + dur);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.08, now + dur);
      o.connect(lp);
      lp.connect(g);
      g.connect(bus);
      o.start(now);
      o.stop(now + dur + 0.2);
    });

    // Napas shakuhachi (rare ke atas): nada naik D4 -> A4 dengan vibrato
    if (rarity >= 2) {
      const o = c.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(293.66, now + dur * 0.25);
      o.frequency.exponentialRampToValueAtTime(440, now + dur);
      const lfo = c.createOscillator();
      lfo.frequency.value = 5.5;
      const lg = c.createGain();
      lg.gain.value = 5;
      lfo.connect(lg);
      lg.connect(o.frequency);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, now + dur * 0.25);
      g.gain.linearRampToValueAtTime(0.05 + 0.02 * lv, now + dur);
      o.connect(g);
      g.connect(bus);
      if (verb) g.connect(verb);
      o.start(now + dur * 0.25);
      lfo.start(now + dur * 0.25);
      o.stop(now + dur + 0.2);
      lfo.stop(now + dur + 0.2);
    }

    // Legendary: swell kilau naik (seperti simbal terbalik) mengiringi gerhana, memuncak tepat di "cincin berlian"
    if (rarity >= 5) {
      const sw = noiseSource(c, 2);
      sw.loop = true;
      const sh = c.createBiquadFilter();
      sh.type = "highpass";
      sh.frequency.setValueAtTime(1800, now + dur * 0.5);
      sh.frequency.exponentialRampToValueAtTime(7000, now + dur);
      const sg = c.createGain();
      sg.gain.setValueAtTime(0.0001, now + dur * 0.5);
      sg.gain.exponentialRampToValueAtTime(0.22, now + dur * 0.98);
      sw.connect(sh);
      sh.connect(sg);
      sg.connect(bus);
      if (verb) sg.connect(verb);
      sw.start(now + dur * 0.5);
      sw.stop(now + dur + 0.2);
    }

    // Taiko yang makin rapat
    chargeBeatTimes(dur).forEach((tt) => {
      const k = tt / dur;
      const kick = c.createOscillator();
      kick.type = "sine";
      kick.frequency.setValueAtTime(140, now + tt);
      kick.frequency.exponentialRampToValueAtTime(52, now + tt + 0.14);
      const kg = c.createGain();
      kg.gain.setValueAtTime(0.0001, now + tt);
      kg.gain.exponentialRampToValueAtTime(0.14 + 0.3 * k, now + tt + 0.008);
      kg.gain.exponentialRampToValueAtTime(0.0001, now + tt + 0.22);
      kick.connect(kg);
      kg.connect(bus);
      kick.start(now + tt);
      kick.stop(now + tt + 0.26);

      const th = noiseSource(c, 0.12);
      const tl = c.createBiquadFilter();
      tl.type = "lowpass";
      tl.frequency.value = 520;
      const tg = c.createGain();
      tg.gain.setValueAtTime(0.0001, now + tt);
      tg.gain.exponentialRampToValueAtTime(0.06 + 0.12 * k, now + tt + 0.005);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + tt + 0.09);
      th.connect(tl);
      tl.connect(tg);
      tg.connect(bus);
      th.start(now + tt);
      th.stop(now + tt + 0.12);
    });

    return () => {
      try {
        const t0 = c.currentTime;
        bus.gain.cancelScheduledValues(t0);
        bus.gain.setValueAtTime(bus.gain.value, t0);
        bus.gain.linearRampToValueAtTime(0.0001, t0 + 0.08);
        window.setTimeout(() => bus.disconnect(), 160);
      } catch {
        /* abaikan */
      }
    };
  } catch {
    return () => {};
  }
}

// Skala hirajoshi (D E F A Bb) di dua oktaf
const SCALE = [587.33, 659.25, 698.46, 880, 932.33, 1174.66, 1318.51, 1396.91];

/** Taiko besar + hyoshigi + petikan koto saat burst. */
export function playBurstSfx(rarity: number): void {
  const c = getCtx();
  if (!c || !master) return;
  try {
    const now = c.currentTime;
    const lv = rarity / 5;

    // Taiko besar
    const boom = c.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(150, now);
    boom.frequency.exponentialRampToValueAtTime(38, now + 0.6);
    const bg = c.createGain();
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.exponentialRampToValueAtTime(0.7 + 0.25 * lv, now + 0.01);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.9 + 0.5 * lv);
    boom.connect(bg);
    bg.connect(master);
    boom.start(now);
    boom.stop(now + 1.6);

    const skin = noiseSource(c, 0.4);
    const sl = c.createBiquadFilter();
    sl.type = "lowpass";
    sl.frequency.value = 700;
    const sg = c.createGain();
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.exponentialRampToValueAtTime(0.45, now + 0.006);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    skin.connect(sl);
    sl.connect(sg);
    sg.connect(master);
    skin.start(now);
    skin.stop(now + 0.4);

    // Hyoshigi: dua ketukan kayu
    [0, 0.11].forEach((dt) => {
      const w = noiseSource(c, 0.12);
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 2200;
      f.Q.value = 8;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, now + dt);
      g.gain.exponentialRampToValueAtTime(0.4, now + dt + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.07);
      w.connect(f);
      f.connect(g);
      g.connect(master!);
      w.start(now + dt);
      w.stop(now + dt + 0.12);
    });

    // Gerbang torii: dentingan rin beruntun dari gerbang terjauh ke terdekat, sinkron dengan kilatan di terowongan
    {
      const gates = 1 + rarity;
      for (let i = 0; i < gates; i++) {
        const t0 = now + 0.04 + (gates - 1 - i) * 0.06;
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = SCALE[i % SCALE.length] * 2;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.05 + 0.03 * lv, t0 + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.7);
        o.connect(g);
        g.connect(master);
        if (verb) g.connect(verb);
        o.start(t0);
        o.stop(t0 + 0.8);
      }
    }

    // Kilau serbuk emas
    const shim = noiseSource(c, 1.8);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3200;
    const hg = c.createGain();
    hg.gain.setValueAtTime(0.0001, now);
    hg.gain.exponentialRampToValueAtTime(0.1 + 0.1 * lv, now + 0.02);
    hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.7 + 0.7 * lv);
    shim.connect(hp);
    hp.connect(hg);
    hg.connect(master);
    if (verb) hg.connect(verb);
    shim.start(now);
    shim.stop(now + 1.8);

    // Petikan koto (makin banyak di rarity tinggi)
    const notes = Math.min(SCALE.length, 2 + Math.round(rarity * 1.3));
    for (let i = 0; i < notes; i++) {
      const f = SCALE[i];
      const t0 = now + 0.12 + i * 0.085;
      const o = c.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(f * 1.012, t0);
      o.frequency.exponentialRampToValueAtTime(f, t0 + 0.04);
      const o2 = c.createOscillator();
      o2.type = "sine";
      o2.frequency.value = f * 2;
      const g = c.createGain();
      const peak = 0.15 * (0.6 + 0.4 * lv);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.0 + 0.5 * lv);
      const g2 = c.createGain();
      g2.gain.setValueAtTime(0.0001, t0);
      g2.gain.exponentialRampToValueAtTime(peak * 0.35, t0 + 0.003);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
      o.connect(g);
      o2.connect(g2);
      g.connect(master);
      g2.connect(master);
      if (verb) g.connect(verb);
      o.start(t0);
      o2.start(t0);
      o.stop(t0 + 1.8);
      o2.stop(t0 + 0.5);
    }

    // Lonceng rin (epic ke atas)
    if (rarity >= 3) {
      [1, 2.71, 5.4].forEach((m, pi) => {
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = 1174.66 * m * (pi === 0 ? 0.5 : 1);
        const g = c.createGain();
        const t0 = now + 0.35;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.11 / (pi + 1), t0 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.2 - pi * 0.8);
        o.connect(g);
        g.connect(master!);
        if (verb) g.connect(verb);
        o.start(t0);
        o.stop(t0 + 3.4);
      });
    }

    // Rare+: sapuan angin yang menurun mengiringi cincin kejut
    if (rarity >= 2) {
      const w = noiseSource(c, 1.6);
      const wb = c.createBiquadFilter();
      wb.type = "bandpass";
      wb.Q.value = 0.9;
      wb.frequency.setValueAtTime(5200, now);
      wb.frequency.exponentialRampToValueAtTime(260, now + 1.4);
      const wg = c.createGain();
      wg.gain.setValueAtTime(0.0001, now);
      wg.gain.exponentialRampToValueAtTime(0.18 + 0.12 * lv, now + 0.05);
      wg.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
      w.connect(wb);
      wb.connect(wg);
      wg.connect(master);
      if (verb) wg.connect(verb);
      w.start(now);
      w.stop(now + 1.6);
    }

    // Epic+: sub-bass yang jatuh, memberi bobot pada ledakan
    if (rarity >= 3) {
      const sub = c.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(62, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 1.2);
      const sg2 = c.createGain();
      sg2.gain.setValueAtTime(0.0001, now);
      sg2.gain.exponentialRampToValueAtTime(0.5, now + 0.03);
      sg2.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
      sub.connect(sg2);
      sg2.connect(master);
      sub.start(now);
      sub.stop(now + 1.6);
    }

    // Mythic+: letupan listrik, selaras dengan petir di visual
    if (rarity >= 4) {
      [0.04, 0.17, 0.33, 0.48].forEach((dt) => {
        const z = noiseSource(c, 0.1);
        const zh = c.createBiquadFilter();
        zh.type = "highpass";
        zh.frequency.value = 2500;
        const zg = c.createGain();
        zg.gain.setValueAtTime(0.0001, now + dt);
        zg.gain.exponentialRampToValueAtTime(0.22, now + dt + 0.004);
        zg.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.07);
        z.connect(zh);
        zh.connect(zg);
        zg.connect(master!);
        z.start(now + dt);
        z.stop(now + dt + 0.1);
      });
    }

    // Legendary: serangan kedua pada 0,9 detik (taiko + lonceng + tiga petikan koto)
    if (rarity >= 5) {
      const t2 = now + 0.9;
      const hit = c.createOscillator();
      hit.type = "sine";
      hit.frequency.setValueAtTime(130, t2);
      hit.frequency.exponentialRampToValueAtTime(36, t2 + 0.5);
      const hg2 = c.createGain();
      hg2.gain.setValueAtTime(0.0001, t2);
      hg2.gain.exponentialRampToValueAtTime(0.65, t2 + 0.01);
      hg2.gain.exponentialRampToValueAtTime(0.0001, t2 + 1.2);
      hit.connect(hg2);
      hg2.connect(master);
      hit.start(t2);
      hit.stop(t2 + 1.3);
      [1174.66, 1568, 1760].forEach((f, i) => {
        const o = c.createOscillator();
        o.type = "triangle";
        o.frequency.value = f;
        const g = c.createGain();
        const t0 = t2 + 0.04 + i * 0.07;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.8);
        o.connect(g);
        g.connect(master!);
        if (verb) g.connect(verb);
        o.start(t0);
        o.stop(t0 + 1.9);
      });
    }

    // Legendary: akor penutup
    if (rarity >= 5) {
      [146.83, 220, 293.66, 349.23].forEach((f) => {
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now + 0.3);
        g.gain.linearRampToValueAtTime(0.09, now + 0.8);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
        o.connect(g);
        g.connect(master!);
        if (verb) g.connect(verb);
        o.start(now + 0.3);
        o.stop(now + 3.8);
      });
    }
  } catch {
    /* abaikan */
  }
}