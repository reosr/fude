"use client";

import { useMemo, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Peran kata → warna. Ubah warna di sini, semua halaman ikut.        */
/* ------------------------------------------------------------------ */
export const ROLE_STYLES = {
  n1: { label: "Kata benda 1", color: "#4F9DFF" }, // biru
  n2: { label: "Kata benda 2", color: "#34D399" }, // hijau
  n3: { label: "Kata benda 3", color: "#B67CFF" }, // ungu
  v: { label: "Kata kerja", color: "#FF6B8A" }, // merah muda
  adj: { label: "Kata sifat", color: "#FFB020" }, // oranye
  adv: { label: "Keterangan", color: "#2DD4BF" }, // tosca
  time: { label: "Waktu", color: "#F472B6" }, // pink
  place: { label: "Tempat", color: "#22D3EE" }, // cyan
  q: { label: "Kata tanya", color: "#FACC15" }, // kuning
  p: { label: "Partikel / pelengkap", color: "#94A3B8" }, // abu-abu (tanpa warna)
} as const;

export type Role = keyof typeof ROLE_STYLES;
export type Seg = { role: Role; html: string };

export type ColoredGrammarData = {
  /** Rumus versi Jepang, mis. "[n1:N1]は[n2:N2]です" */
  formula: string;
  /** Rumus dalam urutan bahasa Indonesia, mis. "[n1:N1] adalah [n2:N2]" */
  formulaId?: string;
  examples: { jp: string; id: string }[];
  note?: string;
};

/** Hanya tag <ruby>/<rt> yang lolos; semua markup lain di-escape. */
function toSafeHtml(input: string): string {
  return input
    .split(/(<\/?(?:ruby|rt)>)/g)
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    )
    .join("");
}

/**
 * "[n1:<ruby>私<rt>わたし</rt></ruby>]は[n2:学生]です"
 * Teks di luar tag otomatis menjadi partikel/pelengkap (abu-abu).
 */
export function parseTagged(input: string): Seg[] {
  const out: Seg[] = [];
  const re = /\[(\w+):([^\]]+)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  const plain = (t: string) => {
    if (t) out.push({ role: "p", html: toSafeHtml(t) });
  };
  while ((m = re.exec(input))) {
    plain(input.slice(last, m.index));
    const role = (m[1] in ROLE_STYLES ? m[1] : "p") as Role;
    out.push({ role, html: toSafeHtml(m[2]) });
    last = m.index + m[0].length;
  }
  plain(input.slice(last));
  return out;
}

/** Peran unik (selain partikel) sesuai urutan pertama kali muncul. */
const rolesOf = (segs: Seg[]): Role[] => {
  const seen: Role[] = [];
  segs.forEach((s) => {
    if (s.role !== "p" && !seen.includes(s.role)) seen.push(s.role);
  });
  return seen;
};

function Line({
  segs,
  hover,
  setHover,
  jp,
}: {
  segs: Seg[];
  hover: Role | null;
  setHover: (r: Role | null) => void;
  jp?: boolean;
}) {
  return (
    <p
      className={
        jp
          ? "font-mincho text-center text-lg leading-[2.6] sm:text-xl"
          : "text-center text-sm leading-[2.2] sm:text-base"
      }
      lang={jp ? "ja" : "id"}
    >
      {segs.map((s, i) => {
        if (s.role === "p") {
          return (
            <span
              key={i}
              style={{ whiteSpace: "pre-wrap", opacity: hover ? 0.45 : 0.9 }}
              dangerouslySetInnerHTML={{ __html: s.html }}
            />
          );
        }
        const { color } = ROLE_STYLES[s.role];
        const active = hover === s.role;
        const dim = hover !== null && !active;
        return (
          <span
            key={i}
            onMouseEnter={() => setHover(s.role)}
            onMouseLeave={() => setHover(null)}
            onClick={() => setHover(hover === s.role ? null : s.role)}
            className="cursor-pointer rounded-md px-1 font-bold transition-all duration-200"
            style={{
              whiteSpace: "pre-wrap",
              background: `color-mix(in srgb, ${color} ${active ? 34 : 18}%, transparent)`,
              borderBottom: `2.5px solid ${color}`,
              opacity: dim ? 0.3 : 1,
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
            }}
            dangerouslySetInnerHTML={{ __html: s.html }}
          />
        );
      })}
    </p>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="block text-center text-[10px] font-black uppercase tracking-[0.18em] opacity-55">
      {children}
    </span>
  );
}

export default function SentencePattern({
  formula,
  formulaId,
  examples,
  note,
  className = "",
}: ColoredGrammarData & { className?: string }) {
  const [hover, setHover] = useState<Role | null>(null);

  const f = useMemo(() => parseTagged(formula), [formula]);
  const fi = useMemo(() => (formulaId ? parseTagged(formulaId) : null), [formulaId]);
  const ex = useMemo(
    () => examples.map((e) => ({ jp: parseTagged(e.jp), id: parseTagged(e.id) })),
    [examples],
  );

  const shownTips = new Set<string>();

  const used = useMemo(() => {
    const seen: Role[] = [];
    [f, ...(fi ? [fi] : []), ...ex.flatMap((e) => [e.jp, e.id])].forEach((segs) =>
      rolesOf(segs).forEach((r) => {
        if (!seen.includes(r)) seen.push(r);
      }),
    );
    return seen;
  }, [f, fi, ex]);

  return (
    <div
      className={`rounded-2xl border p-4 text-center sm:p-5 ${className}`}
      style={{
        borderColor: "color-mix(in srgb, currentColor 14%, transparent)",
        background: "color-mix(in srgb, currentColor 4%, transparent)",
      }}
    >
      <div className="mb-3 flex flex-col items-center gap-1 text-center">
        <p className="text-xs font-black tracking-[0.14em] text-[#D6AD4F]">
          SUSUNAN KALIMAT BERWARNA
        </p>
        <span className="text-[10px] opacity-55">ketuk warna untuk menyorot</span>
      </div>

      <div className="space-y-1">
        <Label>Rumus Jepang</Label>
        <Line segs={f} hover={hover} setHover={setHover} jp />
        {fi && (
          <>
            <Label>Urutan bahasa Indonesia</Label>
            <Line segs={fi} hover={hover} setHover={setHover} />
          </>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {ex.map((e, i) => {
          // catatan yang sama cukup tampil sekali per kartu
          const jpRoles = rolesOf(e.jp);
          const idRoles = rolesOf(e.id);
          const common = jpRoles.filter((r) => idRoles.includes(r));
          const orderJp = common;
          const orderId = idRoles.filter((r) => common.includes(r));
          const onlyId = idRoles.filter((r) => !jpRoles.includes(r));
          const tips: string[] = [];
          if (orderJp.join(">") !== orderId.join(">")) {
            const names = (list: Role[]) =>
              list.map((r) => ROLE_STYLES[r].label).join(" → ");
            tips.push(
              `Urutan berbeda. Jepang: ${names(orderJp)}. Indonesia: ${names(orderId)}.`,
            );
          }
          if (onlyId.length) {
            tips.push(
              `${onlyId.map((r) => ROLE_STYLES[r].label).join(", ")} biasanya dihilangkan di kalimat Jepang kalau sudah jelas dari konteks.`,
            );
          }
          const fresh = tips.filter((t) => !shownTips.has(t));
          fresh.forEach((t) => shownTips.add(t));
          return (
            <div
              key={i}
              className="rounded-xl p-3"
              style={{ background: "color-mix(in srgb, currentColor 5%, transparent)" }}
            >
              <Label>Jepang</Label>
              <Line segs={e.jp} hover={hover} setHover={setHover} jp />
              <Label>Artinya</Label>
              <Line segs={e.id} hover={hover} setHover={setHover} />
              {fresh.map((t, k) => (
                <p key={k} className="mt-1 text-center text-[11px] leading-5 opacity-70">
                  💡 {t}
                </p>
              ))}
            </div>
          );
        })}
      </div>

      {note && <p className="mt-3 text-center text-xs leading-5 opacity-70">{note}</p>}

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {used.map((r) => (
          <button
            key={r}
            type="button"
            onMouseEnter={() => setHover(r)}
            onMouseLeave={() => setHover(null)}
            onClick={() => setHover(hover === r ? null : r)}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{
              background: `color-mix(in srgb, ${ROLE_STYLES[r].color} 18%, transparent)`,
              border: `1px solid color-mix(in srgb, ${ROLE_STYLES[r].color} 55%, transparent)`,
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: ROLE_STYLES[r].color }}
            />
            {ROLE_STYLES[r].label}
          </button>
        ))}
      </div>
    </div>
  );
}