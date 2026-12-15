// Audit lengkap segmentasi warna contoh Minna (JP vs ID).
// Pakai: node scripts/audit-minna-segments.mjs [--json]
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const asJson = process.argv.includes("--json");
const segments = JSON.parse(fs.readFileSync(path.join(root, "data/minna-example-segments.json"), "utf8"));

const chunkFiles = ["1-to-10", "11-to-20", "21-to-30", "31-to-40", "41-to-50"];
const babs = chunkFiles.flatMap((n) => JSON.parse(fs.readFileSync(path.join(root, `data/bab-chunk-${n}.json`), "utf8")));
const byChapter = new Map(babs.map((b) => [b.bab, b]));

const ROLES = new Set(["topic","predicate","action","object","subject","reason","destination","location","method","time","quantity","relation","question","qmark","polite","modifier","complement","adverb","-"]);
// Dianggap tambahan/penutup, tidak diwajibkan seimbang (konvensi audit Bab 1–10).
const AUX = new Set(["-", "polite", "complement"]);

const visible = (h) => String(h ?? "").replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "").replace(/<rp\b[^>]*>[\s\S]*?<\/rp>/gi, "").replace(/<[^>]+>/g, "").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/gu, "").normalize("NFC");
const parseDsl = (d) => String(d ?? "").split("|").map((part) => {
  const i = part.indexOf(":");
  return { role: i < 0 ? "-" : part.slice(0, i), text: (i < 0 ? part : part.slice(i + 1)).replace(/\s+/gu, "").normalize("NFC") };
});
const roleCounts = (d, all = false) => {
  const m = new Map();
  for (const { role } of parseDsl(d)) {
    if (!all && AUX.has(role)) continue;
    m.set(role, (m.get(role) ?? 0) + 1);
  }
  return m;
};
const compareRoles = (a, b) => {
  const roles = new Set([...a.keys(), ...b.keys()]);
  return [...roles].filter((r) => (a.get(r) ?? 0) !== (b.get(r) ?? 0)).map((r) => `${r} (JP ${a.get(r) ?? 0} / ID ${b.get(r) ?? 0})`);
};

const findings = { unknownRole: [], emptyText: [], badKey: [], staleKey: [], jpMismatch: [], idMismatch: [], roleImbalance: [], strictImbalance: [], grouped: [] };
const perChapter = new Map();
for (const chapter of babs) {
  perChapter.set(chapter.bab, { entries: 0, examples: 0, roleImbalance: 0, strictImbalance: 0, textMismatch: 0, grouped: 0 });
  for (const g of chapter.grammar ?? []) perChapter.get(chapter.bab).examples += (g.examples ?? []).length;
}

for (const [key, value] of Object.entries(segments)) {
  const m = key.match(/^(\d+):(\d+):(\d+)$/u);
  if (!m) { findings.badKey.push(key); continue; }
  const [b, p, e] = m.slice(1).map(Number);
  const example = byChapter.get(b)?.grammar?.[p]?.examples?.[e];
  const row = perChapter.get(b);
  if (row) row.entries++;
  if (!example) { findings.staleKey.push(key); continue; }
  for (const side of ["jp", "id"]) {
    for (const part of parseDsl(value[side])) {
      if (!ROLES.has(part.role)) findings.unknownRole.push(`${key} ${side}: ${part.role}`);
      if (!part.text) findings.emptyText.push(`${key} ${side}: ${part.role}`);
    }
  }
  const srcJp = visible(example.kanji), srcId = visible(example.id ?? example.translation);
  const authJp = parseDsl(value.jp).map((s) => s.text).join("");
  const authId = parseDsl(value.id).map((s) => s.text).join("");
  if (value.jp && srcJp !== authJp) { findings.jpMismatch.push(key); if (row) row.textMismatch++; }
  if (value.id && !srcId.startsWith(authId)) { findings.idMismatch.push(key); if (row) row.textMismatch++; }
  const jc = roleCounts(value.jp), ic = roleCounts(value.id);
  const diff = compareRoles(jc, ic);
  if (diff.length) { findings.roleImbalance.push({ key, diff }); if (row) row.roleImbalance++; }
  const js = roleCounts(value.jp, true), is = roleCounts(value.id, true);
  if (compareRoles(js, is).length) { findings.strictImbalance.push(key); if (row) row.strictImbalance++; }
  // Per-kata: apakah jumlah blok Jepang sudah setara jumlah bunsetsu di sumber?
  const bunsetsu = (String(example.kanji ?? "").replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/gi, "").replace(/<[^>]+>/g, "").trim().match(/\s+/g) ?? []).length + 1;
  const jpBlocks = parseDsl(value.jp).length;
  if (jpBlocks < bunsetsu) { findings.grouped.push({ key, jpBlocks, bunsetsu }); if (row) row.grouped++; }
}

const summary = {
  entries: Object.keys(segments).length,
  chapters: babs.length,
  examples: [...perChapter.values()].reduce((n, r) => n + r.examples, 0),
  entriesWithoutExample: findings.staleKey.length,
  badKeys: findings.badKey.length,
  unknownRoles: findings.unknownRole.length,
  emptyTexts: findings.emptyText.length,
  jpTextMismatch: findings.jpMismatch.length,
  idTextMismatch: findings.idMismatch.length,
  roleImbalance: findings.roleImbalance.length,
  strictRoleImbalance: findings.strictImbalance.length,
  groupedJapanese: findings.grouped.length,
};

if (asJson) {
  process.stdout.write(JSON.stringify({ summary, findings, byChapter: Object.fromEntries(perChapter) }, null, 2) + "\n");
} else {
  console.log("AUDIT SEGMENTASI WARNA MINNA");
  console.log(`Entri: ${summary.entries} | Bab: ${summary.chapters} | Contoh: ${summary.examples}`);
  console.log(`Kunci tanpa contoh: ${summary.entriesWithoutExample} | Kunci salah format: ${summary.badKeys} | Peran tak dikenal: ${summary.unknownRoles} | Teks kosong: ${summary.emptyTexts}`);
  console.log(`Teks Jepang tidak cocok: ${summary.jpTextMismatch} | Terjemahan tidak cocok: ${summary.idTextMismatch}`);
  console.log(`Warna tidak seimbang (tanpa tambahan/penutup): ${summary.roleImbalance} | Termasuk semua peran: ${summary.strictRoleImbalance}`);
  console.log(`Blok Jepang masih gabung (kurang dari jumlah bunsetsu): ${summary.groupedJapanese}`);
  console.log("\nBab | Entri | Contoh | Warna tidak seimbang | Semua peran | Teks beda | Gabung");
  for (const [bab, r] of perChapter) {
    if (!r.entries) continue;
    console.log(`${String(bab).padStart(2, "0")} | ${String(r.entries).padStart(5)} | ${String(r.examples).padStart(6)} | ${String(r.roleImbalance).padStart(20)} | ${String(r.strictImbalance).padStart(11)} | ${String(r.textMismatch).padStart(9)} | ${String(r.grouped).padStart(6)}`);
  }
  const worst = [...perChapter].filter(([, r]) => r.roleImbalance).sort((a, b) => b[1].roleImbalance - a[1].roleImbalance);
  if (worst.length) {
    console.log("\nContoh yang perlu diperbaiki (per bab, maks 6):");
    for (const [bab] of worst) {
      const rows = findings.roleImbalance.filter((x) => x.key.startsWith(bab + ":")).slice(0, 6);
      for (const r of rows) console.log(`- ${r.key}: ${r.diff.join(", ")}`);
    }
  }
}
