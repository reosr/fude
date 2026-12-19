/**
 * SFX gacha prosedural (WebAudio, tanpa file audio): riser + detak jantung saat charge,
 * lalu dentuman sub-bass, retakan noise, dan lonceng pentatonik saat burst.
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

      const len = Math.floor(ctx.sampleRate * 1.8);
      const ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      }
      verb = ctx.createConvolver();
      verb.buffer = ir;
      const vg = ctx.createGain();
      vg.gain.value = 0.35;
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

    // Riser noise: bandpass menyapu naik
    const n = noiseSource(c, 2);
    n.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 3.5;
    bp.frequency.setValueAtTime(260, now);
    bp.frequency.exponentialRampToValueAtTime(5200, now + dur);
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.linearRampToValueAtTime(0.2 + 0.12 * lv, now + dur);
    n.connect(bp);
    bp.connect(ng);
    ng.connect(bus);
    n.start(now);
    n.stop(now + dur + 0.2);

    // Pitch naik
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(55, now);
    osc.frequency.exponentialRampToValueAtTime(220 * (1 + 0.2 * rarity), now + dur);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(380, now);
    lp.frequency.exponentialRampToValueAtTime(3200, now + dur);
    const og = c.createGain();
    og.gain.setValueAtTime(0.0001, now);
    og.gain.linearRampToValueAtTime(0.09, now + dur);
    osc.connect(lp);
    lp.connect(og);
    og.connect(bus);
    osc.start(now);
    osc.stop(now + dur + 0.2);

    // Detak jantung yang makin rapat
    let tt = 0.45;
    let gap = 0.7;
    while (tt < dur - 0.1) {
      const k = tt / dur;
      const kick = c.createOscillator();
      kick.type = "sine";
      kick.frequency.setValueAtTime(78, now + tt);
      kick.frequency.exponentialRampToValueAtTime(38, now + tt + 0.12);
      const kg = c.createGain();
      kg.gain.setValueAtTime(0.0001, now + tt);
      kg.gain.exponentialRampToValueAtTime(0.1 + 0.28 * k, now + tt + 0.008);
      kg.gain.exponentialRampToValueAtTime(0.0001, now + tt + 0.16);
      kick.connect(kg);
      kg.connect(bus);
      kick.start(now + tt);
      kick.stop(now + tt + 0.2);
      gap = Math.max(0.12, gap * 0.86);
      tt += gap;
    }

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

const SCALE = [587.33, 659.25, 783.99, 880, 987.77, 1174.66, 1318.51, 1567.98]; // D pentatonik

/** Dentuman + kilau saat burst. */
export function playBurstSfx(rarity: number): void {
  const c = getCtx();
  if (!c || !master) return;
  try {
    const now = c.currentTime;
    const lv = rarity / 5;

    // Sub boom
    const boom = c.createOscillator();
    boom.type = "sine";
    boom.frequency.setValueAtTime(110, now);
    boom.frequency.exponentialRampToValueAtTime(32, now + 0.7);
    const bg = c.createGain();
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.exponentialRampToValueAtTime(0.65 + 0.3 * lv, now + 0.01);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.9 + 0.5 * lv);
    boom.connect(bg);
    bg.connect(master);
    boom.start(now);
    boom.stop(now + 1.6);

    // Crash noise
    const n = noiseSource(c, 1.6);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 900;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.exponentialRampToValueAtTime(0.32 + 0.2 * lv, now + 0.012);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.8 + 0.8 * lv);
    n.connect(hp);
    hp.connect(ng);
    ng.connect(master);
    if (verb) ng.connect(verb);
    n.start(now);
    n.stop(now + 1.6);

    // Lonceng arpeggio (makin banyak di rarity tinggi)
    const notes = Math.min(SCALE.length, 2 + Math.round(rarity * 1.3));
    for (let i = 0; i < notes; i++) {
      const f = SCALE[i];
      const t0 = now + 0.05 + i * 0.075;
      const partials = rarity >= 4 ? [1, 2.76] : [1];
      partials.forEach((m, pi) => {
        const o = c.createOscillator();
        o.type = pi === 0 ? "triangle" : "sine";
        o.frequency.value = f * m;
        const g = c.createGain();
        const peak = (0.13 - 0.02 * pi) * (0.6 + 0.4 * lv);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(peak, t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1 + 0.5 * lv);
        o.connect(g);
        g.connect(master!);
        if (verb) g.connect(verb);
        o.start(t0);
        o.stop(t0 + 1.8);
      });
    }

    // Legendary: akor penutup
    if (rarity >= 5) {
      [293.66, 440, 587.33, 880].forEach((f) => {
        const o = c.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now + 0.3);
        g.gain.linearRampToValueAtTime(0.09, now + 0.7);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
        o.connect(g);
        g.connect(master!);
        if (verb) g.connect(verb);
        o.start(now + 0.3);
        o.stop(now + 3.4);
      });
    }
  } catch {
    /* abaikan */
  }
}
