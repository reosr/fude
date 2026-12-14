// Memasang pemecahan kalimat berwarna ke lib/grammar-visuals.ts.
// Pakai dari root repo:  node apply-minna-segments.mjs
// Aman dijalankan ulang (tidak menggandakan perubahan). Tahan CRLF dan BOM.
import fs from "node:fs";

const file = "lib/grammar-visuals.ts";
if (!fs.existsSync(file)) { console.error(`Tidak menemukan ${file}. Jalankan dari root repo (D:\\fude).`); process.exit(1); }
if (!fs.existsSync("lib/minna-example-segments.ts")) { console.error("Salin dulu lib/minna-example-segments.ts ke folder lib/."); process.exit(1); }

let raw = fs.readFileSync(file, "utf8");
const bom = raw.startsWith("\uFEFF") ? "\uFEFF" : "";
if (bom) raw = raw.slice(1);
const eol = raw.includes("\r\n") ? "\r\n" : "\n";
let s = raw.replace(/\r\n/g, "\n");
const problems = [];

if (s.includes("MINNA_EXAMPLE_SEGMENTS")) {
  console.log("Sudah terpasang sebelumnya — tidak ada yang diubah.");
  process.exit(0);
}

// 1. import
const importLine = 'import { MINNA_EXAMPLE_SEGMENTS } from "@/lib/minna-example-segments";';
const imp = s.match(/^import type \{[^}]*\} from "@\/components\/GrammarPatternDisplay";\s*$/m);
if (imp) s = s.replace(imp[0], imp[0] + "\n" + importLine);
else s = importLine + "\n" + s;

// 2. fungsi pembantu, sebelum inferMinnaExampleRole
const helper = `/** Teks contoh tanpa furigana, tag, dan spasi — dipakai mencocokkan pemecahan kalimat tersimpan. */
function visibleExampleText(html: string): string {
  return html.replace(/<rt>.*?<\\/rt>/g, "").replace(/<[^>]+>/g, "").replace(/\\s+/g, "");
}

`;
if (/^function inferMinnaExampleRole/m.test(s)) s = s.replace(/^function inferMinnaExampleRole/m, helper + "function inferMinnaExampleRole");
else problems.push("function inferMinnaExampleRole tidak ditemukan");

// 3. indeks contoh pada examples.map
const mapRe = /const visualExamples = examples\.map\(\(item\) => \{/;
if (mapRe.test(s)) s = s.replace(mapRe, "const visualExamples = examples.map((item, exampleIndex) => {");
else problems.push("baris 'const visualExamples = examples.map((item) => {' tidak ditemukan");

// 4. pakai segmen tersimpan untuk kalimat Jepang
const useRe = /(\n[ \t]*)japanese \? highlightHtmlWithTargets\(japanese, exampleTargets\) : \[\],/;
if (useRe.test(s)) {
  s = s.replace(useRe, (_m, ind) =>
    `${ind}// Bab yang sudah dipecah per bagian kalimat memakai pemecahan tersimpan selama teks contoh tidak berubah.` +
    `${ind}(() => {` +
    `${ind}  const stored = MINNA_EXAMPLE_SEGMENTS[key]?.[exampleIndex];` +
    `${ind}  if (stored && stored.src === visibleExampleText(japanese)) return stored.segs;` +
    `${ind}  return japanese ? highlightHtmlWithTargets(japanese, exampleTargets) : [];` +
    `${ind}})(),`);
} else problems.push("baris 'japanese ? highlightHtmlWithTargets(japanese, exampleTargets) : [],' tidak ditemukan");

if (problems.length) {
  console.error("GAGAL, file tidak diubah. Bagian yang tidak cocok dengan versi lo:\n- " + problems.join("\n- "));
  process.exit(2);
}
fs.writeFileSync(file, bom + s.replace(/\n/g, eol));
console.log("Selesai: lib/grammar-visuals.ts diperbarui.");
