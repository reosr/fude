// Membuat pemecahan kalimat berwarna (gaya Bab 1–10) untuk contoh Minna no Nihongo.
// Pakai:  node scripts/segment-minna-examples.mjs 31 35        (bab awal–akhir)
// Hasil:  lib/minna-example-segments.ts  (bab yang sudah ada di file tidak ditimpa)
// Furigana (<ruby>) dipertahankan; pemecahan mengikuti spasi/koma pada data sumber.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const [from, to] = [Number(process.argv[2] ?? 31), Number(process.argv[3] ?? process.argv[2] ?? 35)];
const outFile = path.join(root, "lib/minna-example-segments.ts");
const overridesFile = path.join(root, "scripts/minna-segment-overrides.json");

const chunkFiles = ["31-to-40", "41-to-50"].map((n) => path.join(root, `data/bab-chunk-${n}.json`));
const babs = chunkFiles.flatMap((f) => JSON.parse(fs.readFileSync(f, "utf8")));

const visible = (h) => h.replace(/<rt>.*?<\/rt>/g, "").replace(/<[^>]+>/g, "");

/* ---------- 1. pecah HTML jadi bunsetsu (spasi di luar tag = batas) ---------- */
function toChunks(html) {
  const tokens = html.match(/<ruby>[\s\S]*?<\/ruby>|<[^>]+>|[^<]/g) ?? [];
  const chunks = [];
  let cur = "";
  const push = () => { if (cur) { chunks.push(cur); cur = ""; } };
  for (const t of tokens) {
    if (t.length === 1 && /\s/.test(t)) { push(); continue; }
    if (t === "「") push();
    cur += t;
    if (t.length === 1 && /[、。！？]/.test(t)) push();
    if (t === "—") push();
  }
  push();
  return chunks.map((h) => ({ html: h, text: visible(h) }));
}

/* ---------- 2. aturan peran ---------- */
const TIME = /(今日|明日|昨日|今年|来年|去年|来月|先月|今月|来週|先週|今週|毎日|毎朝|毎晩|毎週|将来|週末|午前|午後|[〇一二三四五六七八九十]+時|[〇一二三四五六七八九十]+月|日曜日|今すぐ|そろそろ|朝|晩|[一二三四五六七八九十]+日)/;
const EXACT_ADV = new Set(["いっしょに", "少し", "もう", "まだ", "もっと", "早く", "あまり", "たくさん", "ゆっくり", "すぐ", "とても", "また", "先に", "そんなに", "よく", "全部", "いつも", "大きな", "新しい", "自分の", "その", "この", "あの", "そんな", "いいえ", "はい", "間に", "急に", "上手に", "速く", "体に"]);
const QUESTION = /^(どう|どこ|いつ|何|どの|どれ|どういう|だれ|誰)/;
const PLACE = /(ここ|そこ|家|日本|店|駅|部屋|学校|会社|図書館|公園|病院|大阪|京都|東京|レストラン|町|道)で$/;
const QTY = /(人|円|時間|日|分|全員|一人|三人)で$/;
const AUX = /^(あります|います|いいです|いいですよ|いいですか|いただけませんか|ください|つもりです|予定です|意味です|意味ですか)/;
const CONNECTOR = /^(前に|あとで|とおりに|後で)/;

const bareOf = (t) => t.replace(/[、。！？]/g, "");

function caseRole(text) {
  const t = bareOf(text);
  if (/[」』]と$/.test(t)) return "object";
  if (/(ですが|んですが|ますが)$/.test(t)) return "reason";
  if (/ほうが$/.test(t)) return "action";
  if (/という$/.test(t)) return "relation";
  if (/ほど$/.test(t)) return "relation";
  if (/ば$/.test(t)) return "reason";
  if (/ときに$/.test(t)) return "time";
  if (/では$|は$/.test(t)) return "topic";
  if (/が$/.test(t)) return "subject";
  if (/を$/.test(t)) return "object";
  if (/へ$/.test(t)) return "destination";
  if (/まで$/.test(t)) return "destination";
  if (/[てで]から$/.test(t)) return "relation";
  if (/から$/.test(t) && !/(ですから|ますから|いますから)$/.test(t)) return TIME.test(t) ? "time" : "location";
  if (/に$/.test(t)) return TIME.test(t) ? "time" : "destination";
  if (/で$/.test(t)) return QTY.test(t) ? "quantity" : PLACE.test(t) ? "location" : "method";
  if (/と$/.test(t)) return "relation";
  if (/の$/.test(t)) return TIME.test(t) ? "time" : "modifier";
  if (/も$/.test(t)) return "subject";
  return null;
}

function subordinateRole(text) {
  const t = bareOf(text);
  if (/(ですが|んですが|ますが|には|から|ば|なら|たら|ので|ければ|なければ)$/.test(t)) return "reason";
  if (/[るうくぐすつぬぶむ]と$/.test(t)) return "reason";
  if (/(とおりに|あとで|前に|まえに|ほど)$/.test(t)) return "relation";
  if (/(て|で|ないで)$/.test(t)) return "method";
  return "action";
}

const isAdjOrNoun = (stem) => {
  if (/(くない|くなかった|かった)$/.test(stem)) return true; // KS-い
  if (/(ではない|ではなかった|じゃない|だった|だ)$/.test(stem)) return true; // KS-な／KB
  if (/(ない|なかった|った|んだ|いた|いだ|した|る|う|く|ぐ|す|つ|ぬ|ぶ|む)$/.test(stem)) return false; // kata kerja
  return true; // KS-い dasar, KS-な, KB
};

function finalRole(text) {
  const t = bareOf(text);
  if (/たいです$/.test(t)) return "action";
  if (/(です|でしょう|ですか|ですよ|だ)$/.test(t) && !/(ます|ません|ました)/.test(t)) return "predicate";
  return "action";
}

function roleChunks(chunks) {
  const roles = new Array(chunks.length).fill(null);
  let start = 0;
  for (let i = 0; i < chunks.length; i++) {
    const ends = /[、。！？]$/.test(chunks[i].text) || chunks[i].text === "—" || i === chunks.length - 1;
    if (!ends) continue;
    if (chunks[i].text === "—") { start = i + 1; continue; }
    const main = /[。！？]$/.test(chunks[i].text) || i === chunks.length - 1;
    for (let k = start; k < i; k++) {
      const tx = chunks[k].text, bare = bareOf(tx);
      if (/^[AB]:$/.test(bare)) { roles[k] = null; continue; }
      if (EXACT_ADV.has(bare)) { roles[k] = "modifier"; continue; }
      if (QUESTION.test(bare)) { roles[k] = "question"; continue; }
      if (k + 1 <= i && CONNECTOR.test(bareOf(chunks[k + 1].text))) {
        roles[k] = /の$/.test(bare) ? (/^前に/.test(bareOf(chunks[k + 1].text)) ? "location" : "relation") : "action";
        continue;
      }
      if (CONNECTOR.test(bare)) { roles[k] = /^前に/.test(bare) && k > 0 && /の$/.test(bareOf(chunks[k - 1].text)) ? "location" : "relation"; continue; }
      if (k + 1 <= i && /^間に/.test(bareOf(chunks[k + 1].text))) { roles[k] = "modifier"; continue; }
      roles[k] = caseRole(tx) ?? (TIME.test(bare) ? "time" : "modifier");
    }
    const last = chunks[i].text, bl = bareOf(last);
    if (/^[AB]:$/.test(bl)) { roles[i] = null; }
    else if (EXACT_ADV.has(bl)) roles[i] = "modifier";
    else if (CONNECTOR.test(bl)) roles[i] = "relation";
    else if (!main && i === start) {
      // klausa satu kata yang berakhir koma: keterangan waktu / objek / kata seru
      const sub = subordinateRole(last);
      roles[i] = /なら$/.test(bl) ? "reason" : TIME.test(bl) ? "time"
        : sub === "reason" || sub === "relation" ? sub
        : caseRole(last) ?? (/具合|荷物|物$/.test(bl) ? "object" : "modifier");
    } else if (!main) roles[i] = subordinateRole(last);
    else if (AUX.test(bl) && i - 1 >= start && !caseRole(chunks[i - 1].text)) {
      const pb = bareOf(chunks[i - 1].text);
      roles[i - 1] = QUESTION.test(pb) ? "question" : /という$/.test(pb) ? "relation" : "action"; roles[i] = "predicate";
    } else if (/ほうが$/.test(bl)) roles[i] = "action";
    else roles[i] = caseRole(last) ?? finalRole(last);
    start = i + 1;
  }
  return roles;
}

/* ---------- 3. pecah penanda di dalam bunsetsu (aman untuk <ruby>) ---------- */
// potong html pada batas karakter tampak ke-n; null bila memotong di tengah <ruby>
function cutHtml(html, n) {
  const toks = html.match(/<ruby>[\s\S]*?<\/ruby>|<[^>]+>|[^<]/g) ?? [];
  let seen = 0, head = "";
  for (let k = 0; k < toks.length; k++) {
    if (seen === n) return [head, toks.slice(k).join("")];
    const t = toks[k];
    const len = t.startsWith("<ruby>") ? visible(t).length : t.startsWith("<") ? 0 : 1;
    if (seen + len > n) return null;
    seen += len; head += t;
  }
  return seen === n ? [head, ""] : null;
}

const MARKERS = [/(でしょう)([。、]?)$/, /(かもしれません)([。、]?)$/, /(ほうが)$/];

function splitMarker(chunk, role) {
  const text = chunk.text;
  if (/^どういう/.test(text)) return [{ text: chunk.html, role: "question" }];
  if (/^どう./.test(text)) {
    const cut = cutHtml(chunk.html, 2);
    if (cut && cut[0] && cut[1]) return [{ text: cut[0], role: "question" }, { text: cut[1], role: /ば$/.test(bareOf(text)) ? "reason" : "action" }];
  }
  for (const re of MARKERS) {
    const m = text.match(re);
    if (!m || m.index === 0) continue;
    const cut = cutHtml(chunk.html, m.index);
    if (!cut || !cut[0] || !cut[1]) continue;
    const stem = text.slice(0, m.index);
    const stemRole = /ほうが/.test(m[1]) ? "action" : isAdjOrNoun(stem) ? "predicate" : "action";
    return [{ text: cut[0], role: stemRole }, { text: cut[1], role: "predicate" }];
  }
  return [{ text: chunk.html, ...(role ? { role } : {}) }];
}

function segment(html) {
  const chunks = toChunks(html);
  const roles = roleChunks(chunks);
  return chunks.flatMap((c, i) => splitMarker(c, roles[i]));
}

/* ---------- 4. jalankan, terapkan override manual, tulis file ---------- */
const overrides = fs.existsSync(overridesFile) ? JSON.parse(fs.readFileSync(overridesFile, "utf8")) : {};

const existing = {};
if (fs.existsSync(outFile)) {
  const src = fs.readFileSync(outFile, "utf8");
  const m = src.match(/= (\{[\s\S]*\});\s*$/);
  if (m) Object.assign(existing, JSON.parse(m[1]));
}

const report = [];
for (const b of babs) {
  if (b.bab < from || b.bab > to) continue;
  b.grammar.forEach((g, pi) => {
    const items = (g.examples ?? []).map((e, ei) => {
      const key = `${b.bab}:${pi}:${ei}`;
      const segs = overrides[key] ? overrides[key] : segment(e.kanji ?? "");
      report.push(`${key}\t` + segs.map((s) => `${visible(s.text)}/${s.role ?? "-"}`).join(" "));
      return { src: visible(e.kanji ?? "").replace(/\s+/g, ""), segs };
    });
    existing[`${b.bab}:${pi}`] = items;
  });
}

const header = `// DIHASILKAN oleh scripts/segment-minna-examples.mjs — pemecahan kalimat berwarna per contoh.
// Kunci: "bab:indeks-pola" → daftar contoh (urut sama dengan data bab). "src" dipakai untuk memastikan
// teks contoh belum berubah; kalau beda, visual otomatis memakai sorotan pola biasa.
// Koreksi manual: tambahkan di scripts/minna-segment-overrides.json lalu jalankan ulang skrip.
import type { GrammarColorSegment } from "@/components/GrammarPatternDisplay";

export const MINNA_EXAMPLE_SEGMENTS: Record<string, { src: string; segs: GrammarColorSegment[] }[]> = `;
const sorted = Object.fromEntries(
  Object.entries(existing).sort(([a], [b]) => {
    const [ab, ai] = a.split(":").map(Number); const [bb, bi] = b.split(":").map(Number);
    return ab - bb || ai - bi;
  }),
);
fs.writeFileSync(outFile, header + JSON.stringify(sorted, null, 1) + ";\n");
const reportFile = path.join(os.tmpdir(), "minna-segment-report.txt");
fs.writeFileSync(reportFile, report.join("\n"));
console.log(`OK: bab ${from}–${to}, ${report.length} contoh → ${path.relative(root, outFile)}\nLaporan untuk dicek: ${reportFile}`);
