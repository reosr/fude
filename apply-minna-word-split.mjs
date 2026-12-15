// Menggabungkan pemecahan warna PERKATA (Bab 35–39) ke data/minna-example-segments.json.
// Pakai dari root repo:  node apply-minna-word-split.mjs
// - Hanya mengubah/menambah key yang ada di minna-word-split-35-39.json; key lain tidak disentuh.
// - Tiap entri divalidasi dulu terhadap data/bab-chunk-*.json milik lo; yang tidak cocok dilewati + dilaporkan.
// - Urutan key, indent, dan line ending (LF/CRLF) file asli dipertahankan. Aman dijalankan ulang.
import fs from "node:fs";

const target = "data/minna-example-segments.json";
const source = new URL("./minna-word-split-35-39.json", import.meta.url);
if (!fs.existsSync(target)) { console.error(`Tidak menemukan ${target}. Jalankan dari root repo.`); process.exit(1); }

const raw = fs.readFileSync(target, "utf8");
const bom = raw.startsWith("\uFEFF") ? "\uFEFF" : "";
const crlf = raw.includes("\r\n");
const text = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
const indent = (text.match(/^\n?\{\n( +)"/) ?? [, " "])[1].length;
const base = JSON.parse(text);
const incoming = JSON.parse(fs.readFileSync(source, "utf8"));

const ROLES = new Set(["topic","predicate","action","object","subject","reason","destination","location","method","time","quantity","relation","question","qmark","polite","modifier","-"]);
const norm = (s) => s.normalize("NFC").replace(/\s+/gu, "");
const vis = (h) => norm(h.replace(/<rt>.*?<\/rt>/g, "").replace(/<[^>]+>/g, ""));
const dslText = (d) => norm(d.split("|").map((s) => s.slice(s.indexOf(":") + 1)).join(""));

const babs = {};
for (const f of fs.readdirSync("data").filter((n) => /^bab-chunk-.*\.json$/.test(n))) {
  for (const r of JSON.parse(fs.readFileSync(`data/${f}`, "utf8"))) babs[r.bab] = r;
}

const skipped = [], accepted = {};
for (const [key, v] of Object.entries(incoming)) {
  const [b, p, e] = key.split(":").map(Number);
  const ex = babs[b]?.grammar?.[p]?.examples?.[e];
  if (!ex) { skipped.push(`${key}: contoh tidak ada di data bab lo`); continue; }
  const rolesOk = [...v.jp.split("|"), ...v.id.split("|")].every((s) => ROLES.has(s.slice(0, s.indexOf(":"))));
  const tr = norm((ex.id ?? ex.translation ?? "").trim());
  if (!rolesOk) skipped.push(`${key}: peran tidak dikenal`);
  else if (dslText(v.jp) !== vis(ex.kanji ?? "")) skipped.push(`${key}: teks Jepang sudah berbeda dari data lo`);
  else if (!tr.startsWith(dslText(v.id))) skipped.push(`${key}: terjemahan sudah berbeda dari data lo`);
  else accepted[key] = v;
}

const kk = (x) => x.split(":").map(Number);
const gt = (a, b) => { const A = kk(a), B = kk(b); for (let i = 0; i < 3; i++) if (A[i] !== B[i]) return A[i] > B[i]; return false; };
const out = { ...base };
let added = 0, changed = 0;
for (const [k, v] of Object.entries(accepted)) {
  if (k in out) { if (JSON.stringify(out[k]) !== JSON.stringify(v)) changed++; out[k] = v; }
}
let items = Object.entries(out);
for (const k of Object.keys(accepted).filter((k) => !(k in base)).sort((a, b) => (gt(a, b) ? 1 : -1))) {
  let pos = items.findIndex(([bk]) => gt(bk, k)); if (pos < 0) pos = items.length;
  items.splice(pos, 0, [k, accepted[k]]); added++;
}
let json = JSON.stringify(Object.fromEntries(items), null, indent) + (text.endsWith("\n") ? "\n" : "");
if (crlf) json = json.replace(/\n/g, "\r\n");
fs.writeFileSync(target, bom + json);

console.log(`Selesai: ${added} contoh baru, ${changed} contoh diperbarui, ${skipped.length} dilewati.`);
if (skipped.length) console.log("Dilewati:\n- " + skipped.join("\n- "));
