/** Konversi kana → romaji (Hepburn tanpa makron: ou/uu/ee/oo ditulis apa adanya, ー jadi vokal ganda). */
const KANA_BASE: Record<string, string> = {
  あ:"a",い:"i",う:"u",え:"e",お:"o",か:"ka",き:"ki",く:"ku",け:"ke",こ:"ko",さ:"sa",し:"shi",す:"su",せ:"se",そ:"so",
  た:"ta",ち:"chi",つ:"tsu",て:"te",と:"to",な:"na",に:"ni",ぬ:"nu",ね:"ne",の:"no",は:"ha",ひ:"hi",ふ:"fu",へ:"he",ほ:"ho",
  ま:"ma",み:"mi",む:"mu",め:"me",も:"mo",や:"ya",ゆ:"yu",よ:"yo",ら:"ra",り:"ri",る:"ru",れ:"re",ろ:"ro",わ:"wa",を:"o",ん:"n",
  が:"ga",ぎ:"gi",ぐ:"gu",げ:"ge",ご:"go",ざ:"za",じ:"ji",ず:"zu",ぜ:"ze",ぞ:"zo",だ:"da",ぢ:"ji",づ:"zu",で:"de",ど:"do",
  ば:"ba",び:"bi",ぶ:"bu",べ:"be",ぼ:"bo",ぱ:"pa",ぴ:"pi",ぷ:"pu",ぺ:"pe",ぽ:"po",ゔ:"vu",
  ぁ:"a",ぃ:"i",ぅ:"u",ぇ:"e",ぉ:"o",ゎ:"wa",
};
const KANA_SMALL: Record<string, string> = { ゃ: "ya", ゅ: "yu", ょ: "yo" };


export function toHiragana(value: string): string {
  return value.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** Ubah kana (hiragana/katakana) jadi romaji; karakter lain dibiarkan. は/へ di akhir blok dibaca wa/e. */
export function kanaToRomaji(value: string, readParticles = true): string {
  const src = toHiragana(value);
  let out = "";
  let geminate = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === "っ") { geminate = true; continue; }
    if (c === "ー") { const last = out.match(/[aiueo]$/); if (last) out += last[0]; continue; }
    let syl = KANA_BASE[c];
    if (syl === undefined) { out += c; geminate = false; continue; }
    const next = src[i + 1];
    if (next && KANA_SMALL[next]) {
      const y = KANA_SMALL[next];
      const head = syl === "shi" ? "sh" : syl === "chi" ? "ch" : syl === "ji" ? "j" : syl.slice(0, -1);
      syl = head + (head.endsWith("sh") || head.endsWith("ch") || head === "j" ? y.slice(1) : y);
      i++;
    } else if (next && /[ぁぃぅぇぉ]/.test(next) && /^(f|v|sh|ch|j|t|d)/.test(syl)) {
      const v = KANA_BASE[next];
      const head = syl === "fu" ? "f" : syl === "vu" ? "v" : syl === "shi" ? "sh" : syl === "chi" ? "ch" : syl === "ji" ? "j" : syl.slice(0, -1);
      syl = head + v;
      i++;
    }
    const atEnd = i + 1 >= src.length || !/[ぁ-ゖ]/.test(src[i + 1]);
    if (readParticles && atEnd && c === "は" && i > 0) syl = "wa";
    if (readParticles && atEnd && c === "へ" && i > 0) syl = "e";
    if (readParticles && c === "は" && src.length === 1) syl = "wa";
    if (readParticles && c === "へ" && src.length === 1) syl = "e";
    if (geminate) { syl = (syl.startsWith("ch") ? "t" : syl[0]) + syl; geminate = false; }
    if (c === "ん" && /^[aiueoyg]/.test(KANA_BASE[src[i + 1]] ?? "")) syl = "n'";
    out += syl;
  }
  // っ di akhir kata (mis. batang bentuk-て: 買っ、しまっ) terbaca "tt" sebagai
  // batang (買って = katte), bukan hilang.
  if (geminate) out += "tt";
  return out;
}