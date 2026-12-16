"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/** True saat elemen terlihat di layar. once=true: berhenti mengamati setelah muncul pertama kali. */
export function useInView<T extends HTMLElement>(threshold = 0.3, once = true) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, once]);
  return [ref, inView] as const;
}

/** Diagram sudut pandang memberi/menerima. Animasi murni CSS, berulang sendiri. */
export function GiveReceiveDiagram({
  left = "先生",
  right = "私",
  top = "くださいます · sisi guru",
  bottom = "いただきます · sisi saya",
  ariaLabel = "Guru memberikan buku kepada saya. Dari sisi pemberi dipakai くださいます, dari sisi penerima いただきます.",
  caption,
}: {
  left?: string;
  right?: string;
  top?: string;
  bottom?: string;
  ariaLabel?: string;
  caption?: ReactNode;
} = {}) {
  return (
    <div>
      <svg className="lv2-dg" viewBox="0 0 320 170" role="img" aria-label={ariaLabel}>
        <circle cx="48" cy="80" r="34" />
        <circle cx="272" cy="80" r="34" />
        <text x="48" y="87" textAnchor="middle" fontSize="20">{left}</text>
        <text x="272" y="87" textAnchor="middle" fontSize="20">{right}</text>
        <line className="lv2-fl" x1="90" y1="80" x2="230" y2="80" />
        <rect className="lv2-bk" x="92" y="72" width="16" height="16" rx="2" />
        <text className="lv2-la" x="160" y="50" textAnchor="middle">{top}</text>
        <text className="lv2-lb" x="160" y="122" textAnchor="middle">{bottom}</text>
      </svg>
      <p className="lv2-cap">
        {caption ?? (
          <>
            Barang yang sama, dua sudut pandang. Guru jadi pusat cerita: <span className="jp">先生が くださいます</span>.
            Saya jadi pusat cerita: <span className="jp">私は いただきます</span>.
          </>
        )}
      </p>
    </div>
  );
}

/** Arah へ 行きます / 来ます / 帰ります (bab 5). */
export function DirectionDiagram() {
  return (
    <div>
      <svg
        className="lv2-dg"
        viewBox="0 0 320 124"
        role="img"
        aria-label="Orang berjalan dari rumah ke sekolah dengan 行きます, lalu kembali dengan 帰ります."
      >
        <circle cx="46" cy="60" r="22" />
        <circle cx="274" cy="60" r="22" />
        <text x="46" y="66" textAnchor="middle" fontSize="16">家</text>
        <text x="274" y="66" textAnchor="middle" fontSize="16">学校</text>
        <line x1="72" y1="60" x2="248" y2="60" stroke="var(--gold)" strokeWidth="1.2" strokeDasharray="4 6" />
        <circle className="lv2-dot go" cx="46" cy="60" r="6" />
        <circle className="lv2-dot back" cx="274" cy="60" r="6" />
        <text className="lv2-la" x="160" y="36" textAnchor="middle">行きます →</text>
        <text className="lv2-lb" x="160" y="104" textAnchor="middle">← 帰ります</text>
      </svg>
      <p className="lv2-cap">
        <span className="jp">へ</span> menunjukkan arah. <span className="jp">行きます</span> menjauh dari pembicara,{" "}
        <span className="jp">来ます</span> mendekat, dan <span className="jp">帰ります</span> kembali ke tempat asal.
      </p>
    </div>
  );
}

/** Perbandingan より / のほうが (bab 12). */
export function CompareBars() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className={`lv2-cmp${inView ? " in" : ""}`}>
      <div className="lv2-cmp-row">
        <span className="lv2-cmp-name jp">寿司</span>
        <span className="lv2-cmp-track"><span className="lv2-cmp-fill a" /></span>
        <span className="lv2-cmp-val jp">のほうが 好き</span>
      </div>
      <div className="lv2-cmp-row">
        <span className="lv2-cmp-name jp">ラーメン</span>
        <span className="lv2-cmp-track"><span className="lv2-cmp-fill b" /></span>
        <span className="lv2-cmp-val jp">より …</span>
      </div>
      <p className="lv2-cap">
        <span className="jp">KB1 は KB2 より KS です</span>: KB1 lebih KS daripada KB2.{" "}
        <span className="jp">KB1 のほうが KS です</span> menegaskan yang lebih dipilih.
      </p>
    </div>
  );
}

/** Kondisi → hasil dengan と / たら (bab 23, 25). */
export function ConditionFlow({
  keyword = "と",
  cause = "春に なる",
  effect = "桜が 咲きます",
}: {
  keyword?: string;
  cause?: string;
  effect?: string;
}) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className={`lv2-cflow${inView ? " in" : ""}`} role="img" aria-label={`${cause} ${keyword}, ${effect}`}>
      <div className="lv2-cf-node a"><small>kondisi</small><span className="jp">{cause}</span></div>
      <div className="lv2-cf-arrow" aria-hidden>
        <span className="lv2-cf-key jp">{keyword}</span>
        <span className="lv2-cf-line" />
      </div>
      <div className="lv2-cf-node b"><small>hasil</small><span className="jp">{effect}</span></div>
    </div>
  );
}

/** Izin dan larangan てもいいです / てはいけません (bab 15). */
export function PermissionCards() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className={`lv2-perm${inView ? " in" : ""}`}>
      <div className="lv2-perm-card ok">
        <span className="lv2-perm-mark" aria-hidden>✓</span>
        <div>
          <span className="jp">お酒を 飲んでも いいですか。</span>
          <small>Boleh minum alkohol? → いいです (diizinkan)</small>
        </div>
      </div>
      <div className="lv2-perm-card no">
        <span className="lv2-perm-mark" aria-hidden>✗</span>
        <div>
          <span className="jp">ここで 写真を 撮っては いけません。</span>
          <small>Di sini tidak boleh memotret.</small>
        </div>
      </div>
    </div>
  );
}

/** Bahasa hormat (sonkeigo) dan rendah hati (kenjougo) (bab 49, 50). */
export function PolitenessLadder({ mode }: { mode: "sonkeigo" | "kenjougo" }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const up = mode === "sonkeigo";
  return (
    <div ref={ref} className={`lv2-pol${inView ? " in" : ""} ${up ? "up" : "down"}`}>
      <div className="lv2-pol-word">
        <span className="jp">食べる</span>
        <small>bentuk dasar</small>
      </div>
      <div className="lv2-pol-arrow" aria-hidden>
        <span>{up ? "↑" : "↓"}</span>
        <small>{up ? "menghormati lawan bicara" : "merendahkan diri sendiri"}</small>
      </div>
      <div className="lv2-pol-word target">
        <span className="jp">{up ? "召し上がる" : "いただく"}</span>
        <small>{up ? "sonkeigo: perbuatan orang yang dihormati" : "kenjougo: perbuatan diri sendiri"}</small>
      </div>
    </div>
  );
}

export type ConjStage = { text: string; note: string };
export type ConjWord = { id: string; word: string; meaning: string; stages: ConjStage[] };
export type ConjGroup = { label: string; hint: string; words: ConjWord[] };
export type ConjSet = { formLabel: string; formHint: string; groups: ConjGroup[] };

const cw = (word: string, meaning: string, stages: [string, string][]): ConjWord => ({
  id: `${word}-${meaning}`,
  word,
  meaning,
  stages: stages.map(([text, note]) => ({ text, note })),
});
const G1 = "Akhiran う・く・ぐ・す・つ・ぬ・ぶ・む・る";
const G2 = "Kata kerja -る dengan bunyi sebelum る di baris い／え";
const G3 = "する dan 来る";
const g1 = (words: ConjWord[], hint = G1): ConjGroup => ({ label: "Kelompok 1", hint, words });
const g2 = (words: ConjWord[], hint = G2): ConjGroup => ({ label: "Kelompok 2", hint, words });
const g3 = (words: ConjWord[], hint = G3): ConjGroup => ({ label: "Kelompok 3", hint, words });

const STAGE_MS = 1800;

/** Konjugasi: pilih kelompok → pilih kata → tahap perubahan naik satu per satu, berulang saat terlihat. */
export function ConjugationLab({ set }: { set: ConjSet }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.3, false);
  const [pageVisible, setPageVisible] = useState(true);
  const [groupIdx, setGroupIdx] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const [stage, setStage] = useState(0);
  const [replay, setReplay] = useState(0);
  const [ghost, setGhost] = useState<{ key: number; text: string } | null>(null);
  const ghostKey = useRef(0);

  const group = set.groups[Math.min(groupIdx, set.groups.length - 1)];
  const word = group.words[Math.min(wordIdx, group.words.length - 1)];
  const lastStage = word.stages.length - 1;
  const shownStage = Math.min(stage, lastStage);
  const active = inView && pageVisible;

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    setGhost(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage(lastStage);
      return;
    }
    if (!active) return;
    let step = 0;
    setStage(0);
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        const prev = word.stages[step];
        step = (step + 1) % word.stages.length;
        setGhost({ key: ++ghostKey.current, text: prev.text });
        setStage(step);
        schedule();
      }, STAGE_MS);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [word, active, replay, lastStage]);

  const restart = () => {
    setGhost(null);
    setStage(0);
    setReplay((r) => r + 1);
  };
  const pickGroup = (i: number) => {
    setGroupIdx(i);
    setWordIdx(0);
    setGhost(null);
    setStage(0);
  };
  const pickWord = (i: number) => {
    if (i === wordIdx) restart();
    else {
      setWordIdx(i);
      setGhost(null);
      setStage(0);
    }
  };
  const current = word.stages[shownStage];

  return (
    <div ref={ref} className="lv2-lab">
      <div className="lv2-lab-top">
        <div className="lv2-lab-head">
          <span className="lv2-lab-form">{set.formLabel}</span>
          <span className="lv2-lab-hint">{set.formHint}</span>
        </div>
        <div className="lv2-lab-groups" role="group" aria-label="Kelompok kata kerja">
          {set.groups.map((g, i) => (
            <button key={g.label} type="button" aria-pressed={i === groupIdx} onClick={() => pickGroup(i)}>
              {g.label}
            </button>
          ))}
        </div>
        <div className="lv2-lab-words" role="group" aria-label={`Daftar kata ${group.label}`}>
          {group.words.map((w, i) => (
            <button key={w.id} type="button" aria-pressed={i === wordIdx} onClick={() => pickWord(i)} title={w.meaning}>
              {w.word}
              <small>{w.meaning}</small>
            </button>
          ))}
        </div>
        <p className="lv2-lab-ghint">{group.label} · {group.hint}</p>
      </div>
      <div className="lv2-lab-stage">
        <p className="lv2-lab-cap">Tahap {shownStage + 1} dari {word.stages.length} · {word.meaning}</p>
        <div className="lv2-lab-view">
          {ghost && (
            <span key={ghost.key} className="lv2-lab-word ghost jp" aria-hidden="true" onAnimationEnd={() => setGhost(null)}>
              {ghost.text}
            </span>
          )}
          <span key={`${word.id}-${shownStage}-${replay}-${inView ? "v" : "h"}`} className="lv2-lab-word in jp">
            {current.text}
          </span>
        </div>
        <p className="lv2-lab-rule">{current.note}</p>
        <div className="lv2-lab-steps" aria-hidden="true">
          {word.stages.map((_, i) => (
            <span key={i} className={i <= shownStage ? "on" : undefined} />
          ))}
        </div>
        <button type="button" className="lv2-lab-replay" onClick={restart}>Putar ulang</button>
      </div>
    </div>
  );
}

export const CONJ_TE: ConjSet = {
  formLabel: "Bentuk て",
  formHint: "Untuk meminta, menyambung kegiatan, dan menyatakan keadaan yang sedang berlangsung.",
  groups: [
    g1([
      cw("書きます", "menulis", [["書きます", "Bentuk sopan: 書く + ます."], ["書く", "Buang ます → bentuk kamus."], ["書いて", "Akhiran く berubah menjadi いて."]]),
      cw("飲みます", "minum", [["飲みます", "Bentuk sopan: 飲む + ます."], ["飲む", "Buang ます → bentuk kamus."], ["飲んで", "Akhiran む berubah menjadi んで."]]),
      cw("買います", "membeli", [["買います", "Bentuk sopan: 買う + ます."], ["買う", "Buang ます → bentuk kamus."], ["買って", "Akhiran う berubah menjadi って."]]),
      cw("待ちます", "menunggu", [["待ちます", "Bentuk sopan: 待つ + ます."], ["待つ", "Buang ます → bentuk kamus."], ["待って", "Akhiran つ berubah menjadi って."]]),
      cw("話します", "berbicara", [["話します", "Bentuk sopan: 話す + ます."], ["話す", "Buang ます → bentuk kamus."], ["話して", "Akhiran す berubah menjadi して."]]),
      cw("行きます", "pergi", [["行きます", "Bentuk sopan: 行く + ます."], ["行く", "Buang ます → bentuk kamus."], ["行って", "Pengecualian: akhiran く berubah menjadi って."]]),
    ]),
    g2([
      cw("食べます", "makan", [["食べます", "Bentuk sopan: 食べる + ます."], ["食べる", "Buang ます → bentuk kamus."], ["食べて", "Buang る, lalu tambahkan て."]]),
      cw("見ます", "melihat", [["見ます", "Bentuk sopan: 見る + ます."], ["見る", "Buang ます → bentuk kamus."], ["見て", "Buang る, lalu tambahkan て."]]),
      cw("教えます", "mengajar", [["教えます", "Bentuk sopan: 教える + ます."], ["教える", "Buang ます → bentuk kamus."], ["教えて", "Buang る, lalu tambahkan て."]]),
    ]),
    g3([
      cw("します", "melakukan", [["します", "Bentuk sopan dari する."], ["する", "Bentuk kamus."], ["して", "する berubah menjadi して."]]),
      cw("来ます", "datang", [["来ます", "Bentuk sopan. Dibaca きます."], ["来る", "Bentuk kamus. Dibaca くる."], ["来て", "Bentuk て. Dibaca きて."]]),
    ]),
  ],
};

export const CONJ_NAI: ConjSet = {
  formLabel: "Bentuk ない",
  formHint: "Bentuk negatif biasa untuk larangan, kewajiban, dan 'tanpa melakukan'.",
  groups: [
    g1([
      cw("書きます", "menulis", [["書きます", "Bentuk sopan: 書く + ます."], ["書く", "Buang ます → bentuk kamus."], ["書かない", "Akhiran く pindah ke か, lalu tambahkan ない."]]),
      cw("飲みます", "minum", [["飲みます", "Bentuk sopan: 飲む + ます."], ["飲む", "Buang ます → bentuk kamus."], ["飲まない", "Akhiran む pindah ke ま, lalu tambahkan ない."]]),
      cw("買います", "membeli", [["買います", "Bentuk sopan: 買う + ます."], ["買う", "Buang ます → bentuk kamus."], ["買わない", "Akhiran う pindah ke わ, lalu tambahkan ない."]]),
      cw("待ちます", "menunggu", [["待ちます", "Bentuk sopan: 待つ + ます."], ["待つ", "Buang ます → bentuk kamus."], ["待たない", "Akhiran つ pindah ke た, lalu tambahkan ない."]]),
      cw("話します", "berbicara", [["話します", "Bentuk sopan: 話す + ます."], ["話す", "Buang ます → bentuk kamus."], ["話さない", "Akhiran す pindah ke さ, lalu tambahkan ない."]]),
    ]),
    g2([
      cw("食べます", "makan", [["食べます", "Bentuk sopan: 食べる + ます."], ["食べる", "Buang ます → bentuk kamus."], ["食べない", "Buang る, lalu tambahkan ない."]]),
      cw("見ます", "melihat", [["見ます", "Bentuk sopan: 見る + ます."], ["見る", "Buang ます → bentuk kamus."], ["見ない", "Buang る, lalu tambahkan ない."]]),
    ]),
    g3([
      cw("します", "melakukan", [["します", "Bentuk sopan dari する."], ["する", "Bentuk kamus."], ["しない", "する berubah menjadi しない."]]),
      cw("来ます", "datang", [["来ます", "Bentuk sopan. Dibaca きます."], ["来る", "Bentuk kamus. Dibaca くる."], ["来ない", "Bentuk ない. Dibaca こない."]]),
    ]),
  ],
};

export const CONJ_TA: ConjSet = {
  formLabel: "Bentuk た",
  formHint: "Bentuk lampau, dasar pengalaman, dan rangkaian kegiatan.",
  groups: [
    g1([
      cw("書きます", "menulis", [["書きます", "Bentuk sopan: 書く + ます."], ["書く", "Buang ます → bentuk kamus."], ["書いた", "Akhiran く berubah menjadi いた."]]),
      cw("飲みます", "minum", [["飲みます", "Bentuk sopan: 飲む + ます."], ["飲む", "Buang ます → bentuk kamus."], ["飲んだ", "Akhiran む berubah menjadi んだ."]]),
      cw("買います", "membeli", [["買います", "Bentuk sopan: 買う + ます."], ["買う", "Buang ます → bentuk kamus."], ["買った", "Akhiran う berubah menjadi った."]]),
      cw("待ちます", "menunggu", [["待ちます", "Bentuk sopan: 待つ + ます."], ["待つ", "Buang ます → bentuk kamus."], ["待った", "Akhiran つ berubah menjadi った."]]),
      cw("話します", "berbicara", [["話します", "Bentuk sopan: 話す + ます."], ["話す", "Buang ます → bentuk kamus."], ["話した", "Akhiran す berubah menjadi した."]]),
      cw("行きます", "pergi", [["行きます", "Bentuk sopan: 行く + ます."], ["行く", "Buang ます → bentuk kamus."], ["行った", "Pengecualian: akhiran く berubah menjadi った."]]),
    ]),
    g2([
      cw("食べます", "makan", [["食べます", "Bentuk sopan: 食べる + ます."], ["食べる", "Buang ます → bentuk kamus."], ["食べた", "Buang る, lalu tambahkan た."]]),
      cw("見ます", "melihat", [["見ます", "Bentuk sopan: 見る + ます."], ["見る", "Buang ます → bentuk kamus."], ["見た", "Buang る, lalu tambahkan た."]]),
    ]),
    g3([
      cw("します", "melakukan", [["します", "Bentuk sopan dari する."], ["する", "Bentuk kamus."], ["した", "する berubah menjadi した."]]),
      cw("来ます", "datang", [["来ます", "Bentuk sopan. Dibaca きます."], ["来る", "Bentuk kamus. Dibaca くる."], ["来た", "Bentuk た. Dibaca きた."]]),
    ]),
  ],
};

export const CONJ_POTENTIAL: ConjSet = {
  formLabel: "Bentuk potensial",
  formHint: "Menyatakan kemampuan atau kemungkinan: 'bisa melakukan'.",
  groups: [
    g1([
      cw("書きます", "menulis", [["書きます", "Bentuk sopan: 書く + ます."], ["書く", "Buang ます → bentuk kamus."], ["書ける", "Akhiran く pindah ke け, lalu tambahkan る."]]),
      cw("飲みます", "minum", [["飲みます", "Bentuk sopan: 飲む + ます."], ["飲む", "Buang ます → bentuk kamus."], ["飲める", "Akhiran む pindah ke め, lalu tambahkan る."]]),
      cw("買います", "membeli", [["買います", "Bentuk sopan: 買う + ます."], ["買う", "Buang ます → bentuk kamus."], ["買える", "Akhiran う pindah ke え, lalu tambahkan る."]]),
      cw("待ちます", "menunggu", [["待ちます", "Bentuk sopan: 待つ + ます."], ["待つ", "Buang ます → bentuk kamus."], ["待てる", "Akhiran つ pindah ke て, lalu tambahkan る."]]),
      cw("話します", "berbicara", [["話します", "Bentuk sopan: 話す + ます."], ["話す", "Buang ます → bentuk kamus."], ["話せる", "Akhiran す pindah ke せ, lalu tambahkan る."]]),
    ]),
    g2([
      cw("食べます", "makan", [["食べます", "Bentuk sopan: 食べる + ます."], ["食べる", "Buang ます → bentuk kamus."], ["食べられる", "Buang る, lalu tambahkan られる."]]),
      cw("見ます", "melihat", [["見ます", "Bentuk sopan: 見る + ます."], ["見る", "Buang ます → bentuk kamus."], ["見られる", "Buang る, lalu tambahkan られる."]]),
    ]),
    g3([
      cw("します", "melakukan", [["します", "Bentuk sopan dari する."], ["する", "Bentuk kamus."], ["できる", "Bentuk khusus: する berubah menjadi できる."]]),
      cw("来ます", "datang", [["来ます", "Bentuk sopan. Dibaca きます."], ["来る", "Bentuk kamus. Dibaca くる."], ["来られる", "Bentuk potensial. Dibaca こられる."]]),
    ]),
  ],
};

export const CONJ_VOLITIONAL: ConjSet = {
  formLabel: "Bentuk volisional",
  formHint: "Bentuk ajakan dan niat: 'ayo' atau 'mari'.",
  groups: [
    g1([
      cw("書きます", "menulis", [["書きます", "Bentuk sopan: 書く + ます."], ["書く", "Buang ます → bentuk kamus."], ["書こう", "Akhiran く pindah ke こ, lalu tambahkan う."]]),
      cw("飲みます", "minum", [["飲みます", "Bentuk sopan: 飲む + ます."], ["飲む", "Buang ます → bentuk kamus."], ["飲もう", "Akhiran む pindah ke も, lalu tambahkan う."]]),
      cw("買います", "membeli", [["買います", "Bentuk sopan: 買う + ます."], ["買う", "Buang ます → bentuk kamus."], ["買おう", "Akhiran う pindah ke お, lalu tambahkan う."]]),
      cw("待ちます", "menunggu", [["待ちます", "Bentuk sopan: 待つ + ます."], ["待つ", "Buang ます → bentuk kamus."], ["待とう", "Akhiran つ pindah ke と, lalu tambahkan う."]]),
      cw("話します", "berbicara", [["話します", "Bentuk sopan: 話す + ます."], ["話す", "Buang ます → bentuk kamus."], ["話そう", "Akhiran す pindah ke そ, lalu tambahkan う."]]),
    ]),
    g2([
      cw("食べます", "makan", [["食べます", "Bentuk sopan: 食べる + ます."], ["食べる", "Buang ます → bentuk kamus."], ["食べよう", "Buang る, lalu tambahkan よう."]]),
      cw("見ます", "melihat", [["見ます", "Bentuk sopan: 見る + ます."], ["見る", "Buang ます → bentuk kamus."], ["見よう", "Buang る, lalu tambahkan よう."]]),
    ]),
    g3([
      cw("します", "melakukan", [["します", "Bentuk sopan dari する."], ["する", "Bentuk kamus."], ["しよう", "する berubah menjadi しよう."]]),
      cw("来ます", "datang", [["来ます", "Bentuk sopan. Dibaca きます."], ["来る", "Bentuk kamus. Dibaca くる."], ["来よう", "Bentuk volisional. Dibaca こよう."]]),
    ]),
  ],
};

export const CONJ_PASSIVE: ConjSet = {
  formLabel: "Bentuk pasif",
  formHint: "Subjek menerima tindakan atau terdampak oleh tindakan itu.",
  groups: [
    g1([
      cw("書きます", "menulis", [["書きます", "Bentuk sopan: 書く + ます."], ["書く", "Buang ます → bentuk kamus."], ["書かれる", "Akhiran く pindah ke か, lalu tambahkan れる."]]),
      cw("飲みます", "minum", [["飲みます", "Bentuk sopan: 飲む + ます."], ["飲む", "Buang ます → bentuk kamus."], ["飲まれる", "Akhiran む pindah ke ま, lalu tambahkan れる."]]),
      cw("買います", "membeli", [["買います", "Bentuk sopan: 買う + ます."], ["買う", "Buang ます → bentuk kamus."], ["買われる", "Akhiran う pindah ke わ, lalu tambahkan れる."]]),
      cw("待ちます", "menunggu", [["待ちます", "Bentuk sopan: 待つ + ます."], ["待つ", "Buang ます → bentuk kamus."], ["待たれる", "Akhiran つ pindah ke た, lalu tambahkan れる."]]),
      cw("話します", "berbicara", [["話します", "Bentuk sopan: 話す + ます."], ["話す", "Buang ます → bentuk kamus."], ["話される", "Akhiran す pindah ke さ, lalu tambahkan れる."]]),
    ]),
    g2([
      cw("食べます", "makan", [["食べます", "Bentuk sopan: 食べる + ます."], ["食べる", "Buang ます → bentuk kamus."], ["食べられる", "Buang る, lalu tambahkan られる."]]),
      cw("見ます", "melihat", [["見ます", "Bentuk sopan: 見る + ます."], ["見る", "Buang ます → bentuk kamus."], ["見られる", "Buang る, lalu tambahkan られる."]]),
    ]),
    g3([
      cw("します", "melakukan", [["します", "Bentuk sopan dari する."], ["する", "Bentuk kamus."], ["される", "する berubah menjadi される."]]),
      cw("来ます", "datang", [["来ます", "Bentuk sopan. Dibaca きます."], ["来る", "Bentuk kamus. Dibaca くる."], ["来られる", "Bentuk pasif. Dibaca こられる."]]),
    ]),
  ],
};

export const CONJ_CAUSATIVE: ConjSet = {
  formLabel: "Bentuk kausatif",
  formHint: "Menyuruh atau mengizinkan orang lain melakukan sesuatu.",
  groups: [
    g1([
      cw("書きます", "menulis", [["書きます", "Bentuk sopan: 書く + ます."], ["書く", "Buang ます → bentuk kamus."], ["書かせる", "Akhiran く pindah ke か, lalu tambahkan せる."]]),
      cw("飲みます", "minum", [["飲みます", "Bentuk sopan: 飲む + ます."], ["飲む", "Buang ます → bentuk kamus."], ["飲ませる", "Akhiran む pindah ke ま, lalu tambahkan せる."]]),
      cw("買います", "membeli", [["買います", "Bentuk sopan: 買う + ます."], ["買う", "Buang ます → bentuk kamus."], ["買わせる", "Akhiran う pindah ke わ, lalu tambahkan せる."]]),
      cw("待ちます", "menunggu", [["待ちます", "Bentuk sopan: 待つ + ます."], ["待つ", "Buang ます → bentuk kamus."], ["待たせる", "Akhiran つ pindah ke た, lalu tambahkan せる."]]),
      cw("話します", "berbicara", [["話します", "Bentuk sopan: 話す + ます."], ["話す", "Buang ます → bentuk kamus."], ["話させる", "Akhiran す pindah ke さ, lalu tambahkan せる."]]),
    ]),
    g2([
      cw("食べます", "makan", [["食べます", "Bentuk sopan: 食べる + ます."], ["食べる", "Buang ます → bentuk kamus."], ["食べさせる", "Buang る, lalu tambahkan させる."]]),
      cw("見ます", "melihat", [["見ます", "Bentuk sopan: 見る + ます."], ["見る", "Buang ます → bentuk kamus."], ["見させる", "Buang る, lalu tambahkan させる."]]),
    ]),
    g3([
      cw("します", "melakukan", [["します", "Bentuk sopan dari する."], ["する", "Bentuk kamus."], ["させる", "する berubah menjadi させる."]]),
      cw("勉強します", "belajar", [["勉強します", "Bentuk sopan: 勉強する + ます."], ["勉強する", "Buang ます → bentuk kamus."], ["勉強させる", "Buang る, lalu tambahkan させる."]]),
      cw("来ます", "datang", [["来ます", "Bentuk sopan. Dibaca きます."], ["来る", "Bentuk kamus. Dibaca くる."], ["来させる", "Bentuk kausatif. Dibaca こさせる."]]),
    ]),
  ],
};
