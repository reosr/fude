import type {
  GrammarColorSegment,
  GrammarRole,
  GrammarSentenceBuild,
  GrammarSentenceBuildStep,
} from "@/components/GrammarPatternDisplay";

/**
 * Mengubah contoh kalimat bertahap menjadi rumus susunan berslot (KB, KS, KK,
 * KK～て, dan sebagainya) untuk bagian Rumus. Kalimat aslinya tetap dipakai
 * sebagai contoh kalimat yang bervariasi.
 */

const SLOT_BY_ROLE: Partial<Record<GrammarRole, string>> = {
  topic: "KB",
  subject: "KB",
  object: "KB",
  modifier: "KB",
  relation: "KB",
  destination: "Tempat",
  location: "Tempat",
  time: "Waktu",
  method: "Sarana",
  quantity: "Jumlah",
  reason: "Klausa",
  question: "KT",
  predicate: "KS",
  action: "KK",
};

const END_PUNCTUATION = /([。、！？!?，,]+)$/u;

const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/u;

function splitPunctuation(text: string): [string, string] {
  const match = text.match(END_PUNCTUATION);
  return match
    ? [text.slice(0, -match[1].length), match[1]]
    : [text, ""];
}

const NOMINAL_SUFFIXES = [
  "のほうが",
  "のほう",
  "のために",
  "について",
  "のように",
  "みたいに",
  "とおりに",
  "ことが",
  "のが",
  "のを",
  "から",
  "まで",
  "より",
  "ほど",
  "だけ",
  "ぐらい",
  "くらい",
  "しか",
  "の",
  "に",
  "で",
  "へ",
  "を",
  "は",
  "も",
  "が",
  "と",
  "や",
];

const FIXED_PARTICLES = new Set([
  "は", "が", "を", "に", "で", "と", "へ", "も", "の", "か", "や", "ね", "よ", "な",
  "より", "ほど", "だけ", "ぐらい", "くらい", "しか", "から", "まで", "ながら",
  "ば", "たら", "なら", "ても", "でも", "のに", "ので", "し", "や", "など", "って",
]);

const DEMONSTRATIVE_STEMS = new Set([
  "ここ", "そこ", "あそこ", "どこ", "こちら", "そちら", "あちら", "どちら",
]);

const PRESERVED_PREDICATES = new Set([
  "思います", "思いました", "思っています", "思っていました",
  "言います", "言いました", "見えます", "聞こえます", "できます", "できません",
]);

const NA_ADJECTIVE_STEMS = new Set([
  "きれい", "嫌い", "きらい", "上手", "下手", "静か", "便利", "不便", "元気",
  "大丈夫", "有名", "親切", "簡単", "暇", "賑やか", "にぎやか", "好き", "すき",
  "大切", "大事", "必要", "十分", "じょうず", "へた", "しずか", "べんり", "ゆうめい",
]);

const KEEP_AS_IS = new Set([
  "です", "だ", "でした", "だった", "じゃありません", "ではありません", "ですか", "か",
  "でしょうか", "でしょう", "ます", "ました", "ません", "ませんでした", "そう", "→",
]);

const TE_FORM_ENDINGS: Array<[string, string]> = [
  ["てくださいませんか", "[KK～て] くださいませんか"],
  ["ていただけませんか", "[KK～て] いただけませんか"],
  ["てください", "[KK～て] ください"],
  ["てしまいました", "[KK～て] しまいました"],
  ["てしまいます", "[KK～て] しまいます"],
  ["ていませんでした", "[KK～て] いませんでした"],
  ["ていました", "[KK～て] いました"],
  ["ていません", "[KK～て] いません"],
  ["ています", "[KK～て] います"],
  ["てありました", "[KK～て] ありました"],
  ["てあります", "[KK～て] あります"],
  ["ておきました", "[KK～て] おきました"],
  ["ておきます", "[KK～て] おきます"],
  ["てみました", "[KK～て] みました"],
  ["てみます", "[KK～て] みます"],
  ["てもいいですか", "[KK～て] もいいですか"],
  ["てもいいです", "[KK～て] もいいです"],
  ["てはいけません", "[KK～て] はいけません"],
  ["てから", "[KK～て] から"],
  ["ておく", "[KK～て] おく"],
];

const VERB_ENDINGS: Array<[string, string]> = [
  ["じゃありませんでした", "じゃありませんでした"],
  ["ではありませんでした", "ではありませんでした"],
  ["なければなりません", "なければなりません"],
  ["なくてもいいです", "なくてもいいです"],
  ["ないでください", "ないでください"],
  ["たことがありません", "たことがありません"],
  ["たことがあります", "たことがあります"],
  ["たほうがいいです", "たほうがいいです"],
  ["ないほうがいいです", "ないほうがいいです"],
  ["ようになりました", "ようになりました"],
  ["ようになりません", "ようになりません"],
  ["ようにしています", "ようにしています"],
  ["ようにしてください", "ようにしてください"],
  ["ことができません", "ことができません"],
  ["ことができます", "ことができます"],
  ["わけではありません", "わけではありません"],
  ["わけではありません", "わけではありません"],
  ["はずがありません", "はずがありません"],
  ["かもしれません", "かもしれません"],
  ["ましょうか", "ましょうか"],
  ["ませんでしたか", "ませんでしたか"],
  ["ませんでした", "ませんでした"],
  ["ませんか", "ませんか"],
  ["ましたか", "ましたか"],
  ["ますか", "ますか"],
  ["ましょう", "ましょう"],
  ["ました", "ました"],
  ["ません", "ません"],
  ["ます", "ます"],
  ["たいです", "たいです"],
  ["たくないです", "たくないです"],
  ["たかったです", "たかったです"],
  ["たくなかったです", "たくなかったです"],
  ["なかったです", "なかったです"],
  ["くないです", "くないです"],
  ["くなかったです", "くなかったです"],
  ["かったです", "かったです"],
  ["じゃありません", "じゃありません"],
  ["ではありません", "ではありません"],
  ["じゃなかった", "じゃなかった"],
  ["じゃないです", "じゃないです"],
  ["じゃない", "じゃない"],
  ["でしょう", "でしょう"],
  ["くださいませんか", "くださいませんか"],
  ["いただけませんか", "いただけませんか"],
  ["ください", "ください"],
  ["ございます", "ございます"],
  ["ございません", "ございません"],
  ["すぎて", "すぎて"],
  ["すぎます", "すぎます"],
  ["すぎました", "すぎました"],
  ["すぎない", "すぎない"],
  ["なければ", "なければ"],
  ["なかった", "なかった"],
  ["なくて", "なくて"],
  ["ないで", "ないで"],
  ["ないと", "ないと"],
  ["たら", "たら"],
  ["れば", "れば"],
  ["ば", "ば"],
  ["なら", "なら"],
  ["ても", "ても"],
  ["でも", "でも"],
  ["ながら", "ながら"],
  ["くて", "くて"],
  ["くなりました", "くなりました"],
  ["くなります", "くなります"],
  ["になりました", "になりました"],
  ["になります", "になります"],
  ["かった", "かった"],
  ["くない", "くない"],
  ["よう", "よう"],
  ["ろう", "よう"],
  ["せる", "せる"],
  ["れる", "れる"],
  ["られる", "られる"],
  ["される", "される"],
  ["させる", "させる"],
  ["た", "た"],
  ["て", "[KK～て]"],
  ["で", "[KK～て]"],
  ["ろ", "ろ"],
  ["な", "な"],
  ["る", ""],
  ["う", ""],
  ["む", ""],
  ["ぶ", ""],
  ["く", ""],
  ["ぐ", ""],
  ["す", ""],
  ["つ", ""],
  ["ぬ", ""],
  ["い", ""],
];

function abstractVerbPhrase(core: string): string {
  if (KEEP_AS_IS.has(core)) return core;
  if (PRESERVED_PREDICATES.has(core)) return core;
  for (const ending of ["なくてもいいですか", "なくてもいいです", "なくてもいい", "なくていいです"]) {
    if (core.endsWith(ending) && core.length > ending.length) {
      return `[KK] ${ending}`;
    }
  }
  // Klausa kata kerja + んです／のです: 行かないんです → [KK] ないんです.
  for (const ending of ["んです", "のです"]) {
    if (core.endsWith(ending) && core.length > ending.length) {
      const before = core.slice(0, -ending.length);
      if (before && before !== "な" && before !== "なん") {
        const base = abstractVerbPhrase(before);
        return `${base} ${ending}`.replace("] ", "] ").replace("[KK] ます", "[KK] ます");
      }
    }
  }
  for (const [ending, replacement] of TE_FORM_ENDINGS) {
    if (core.endsWith(ending) && core.length > ending.length) {
      return replacement;
    }
  }
  for (const [ending, replacement] of VERB_ENDINGS) {
    if (core.endsWith(ending) && core.length > ending.length) {
      if (replacement.startsWith("[KK")) return replacement;
      return replacement ? `[KK] ${replacement}` : "[KK]";
    }
  }
  // Bentuk khusus yang berdiri sendiri (mis. ください, ございます).
  for (const [ending, replacement] of VERB_ENDINGS) {
    if (core === ending) {
      return replacement.startsWith("[KK") ? replacement : `[KK] ${replacement}`.trim();
    }
  }
  // Kutipan klausa + と: 降ると → [KK] と.
  if (core.endsWith("と") && core.length > 1) {
    const before = core.slice(0, -1);
    if (isVerbLikeCore(before) || /[うくぐすつぬぶむる]$/u.test(before)) {
      return `${abstractVerbPhrase(before)} と`;
    }
  }
  return "[KK]";
}

function isVerbLikeCore(core: string): boolean {
  if (/^(ます|ました|ません|ませんでした|ましょう|ましょうか|ませんか|たい|たいです|たくない|たくないです|たかった|たかったです|たくなかった|たくなかったです|ない|なかった|た|て|で|れば|ば|たら|なら|よう|う|ろ|る)$/u.test(core)) {
    return false;
  }
  return (
    /(ます|ました|ません|ましょう|ませんか|たいです|たくないです|たかったです|たくなかったです|なければ|なくて|ないで|ないと|なかった|ない|てください|ていただけ|ています|てしま|てあり|ておき|てみ|てもいい|てはいけ|すぎ|ながら|たら|れば|ば|られる|させる|される|れる|せる|んです|のです)$/u.test(core) ||
    /(する|した|来る|来た|来て|いる|いた|ある|あった|なる|なった|できる|できた|分かる|分かった|わかる|わかった)$/u.test(core) ||
    /(たい|たくない|たかった|たくなかった)$/u.test(core) ||
    /[うくぐすつぬぶむる]$/u.test(core) ||
    /(た|だ|て|で)$/u.test(core)
  );
}

function isAdjectiveLike(before: string): boolean {
  const base = before.replace(/(です|だ)$/u, "");
  if (/(くなかった|くない)$/u.test(base)) return true;
  if (/なかった$/u.test(base)) return false;
  if (/(じゃない|ではない)$/u.test(base)) return true;
  if (/かった$/u.test(base)) return true;
  if (/い$/u.test(base)) return true;
  if (NA_ADJECTIVE_STEMS.has(base)) return true;
  return false;
}

function abstractPredicate(core: string, adjectiveContext: boolean): string {
  if (KEEP_AS_IS.has(core)) return core;
  if (/という\s*意味(です|でした|ですか|でしょう)?$/u.test(core)) {
    return "という [KB] 意味" + (core.match(/(です|でした|ですか|でしょう)$/u)?.[0] ?? "");
  }
  if (core.endsWith("と") && core.length > 1) {
    const before = core.slice(0, -1);
    if (/(い|くない|くなかった|かった)$/u.test(before)) return "[KS-i] と";
    if (/(な|だ|だった|じゃない|ではない)$/u.test(before)) return "[KS-na] と";
    if (isVerbLikeCore(before)) return `${abstractVerbPhrase(before)} と`;
    return "[Klausa] と";
  }
  if (core.endsWith("に") && core.length > 1) {
    return adjectiveContext ? "[KS-na] に" : "[KB] に";
  }
  if (core.endsWith("く") && core.length > 1) {
    return "[KS-i] く";
  }

  const copulaNegatives = ["じゃありませんでした", "ではありませんでした", "じゃありません", "ではありません", "じゃなかった", "じゃないです", "じゃない", "ではない"];
  for (const ending of copulaNegatives) {
    if (core.endsWith(ending) && core.length > ending.length) {
      const stem = core.slice(0, -ending.length);
      const slot = adjectiveContext || /い$/u.test(stem) ? "KS" : "KB";
      return `[${slot}] ${ending}`;
    }
  }

  const pastCopula = ["でした", "だった"];
  for (const ending of pastCopula) {
    if (core.endsWith(ending) && core.length > ending.length) {
      const stem = core.slice(0, -ending.length);
      const slot = adjectiveContext || /い$/u.test(stem) ? "KS" : "KB";
      return `[${slot}] ${ending}`;
    }
  }

  if (/なかった(です|でした)?$/u.test(core) && !/くなかった/u.test(core)) {
    return core.endsWith("でした") ? "[KK] なかったでした" : core.endsWith("です") ? "[KK] なかったです" : "[KK] なかった";
  }
  const adjectiveEndings = ["くなかったです", "くないです", "かったです", "くて", "くない", "かった"];
  for (const ending of adjectiveEndings) {
    if (core.endsWith(ending) && core.length > ending.length) {
      return `[KS-i] ${ending}`;
    }
  }

  if (isVerbLikeCore(core) && !/(です|だ)$/u.test(core)) {
    return abstractVerbPhrase(core);
  }

  const conjectureEndings = [
    "らしいです", "みたいです", "ようです", "そうです",
    "はずです", "つもりです", "わけです", "のです", "んです",
  ];
  for (const ending of conjectureEndings) {
    if (core.endsWith(ending) && core.length > ending.length) {
      const stem = core.slice(0, -ending.length);
      // Kata sifat + そうです／ようです／らしいです／みたいです memakai slot [KS-i]／[KS-na],
      // bukan [Klausa] generik, supaya jelas bentuk apa yang menempel pada pola itu.
      const adjectiveSlotFor = (stemCore: string): string | null => {
        const base = stemCore.endsWith("な") ? stemCore.slice(0, -1) : stemCore;
        if (NA_ADJECTIVE_STEMS.has(base) || NA_ADJECTIVE_STEMS.has(stemCore)) return "[KS-na]";
        if (/い$/u.test(base)) return "[KS-i]";
        return null;
      };
      if (ending === "そうです") {
        const adjectiveSlot =
          adjectiveSlotFor(stem) ?? (adjectiveContext ? "[KS-i]" : null);
        if (adjectiveSlot) return `${adjectiveSlot} そうです`;
        const slot = /(いそう|なさそう|よさそう)$/u.test(stem) ? "KS" : "Klausa";
        return `[${slot}] そうです`;
      }
      if (ending === "ようです" || ending === "らしいです" || ending === "みたいです" || ending === "はずです" || ending === "わけです") {
        const adjectiveSlot = adjectiveSlotFor(stem);
        return adjectiveSlot ? `${adjectiveSlot} ${ending}` : `[Klausa] ${ending}`;
      }
      if (ending === "つもりです") {
        return `${isVerbLikeCore(stem) ? abstractVerbPhrase(stem) : "[KK]"} つもりです`;
      }
      if (ending === "んです" || ending === "のです") {
        for (const suffix of ["くなかった", "かった", "くない"]) {
          if (stem.endsWith(suffix)) return `[KS-i] ${suffix} ${ending}`;
        }
        if (/い$/u.test(stem)) return `[KS-i] ${ending}`;
        if (/な$|だ$|だった$|じゃない$|ではない$/u.test(stem)) return `[KS-na] ${ending.replace(/^ん/, "なん")}`;
        if (isVerbLikeCore(stem)) {
          const verb = abstractVerbPhrase(stem);
          return `${verb} ${ending}`;
        }
        return `[KB] ${ending}`;
      }
      return `${isVerbLikeCore(stem) ? abstractVerbPhrase(stem) : "[Klausa]"} ${ending}`;
    }
  }

  if (core.endsWith("です") && core.length > 2) {
    const stem = core.slice(0, -2);
    if (isVerbLikeCore(stem)) return `${abstractVerbPhrase(stem)} です`;
    if (/い$/u.test(stem) && !NA_ADJECTIVE_STEMS.has(stem)) return "[KS-i] です";
    if (NA_ADJECTIVE_STEMS.has(stem) || adjectiveContext) return "[KS-na] です";
    if (/い$/u.test(stem)) return "[KS-i] です";
    return "[KB] です";
  }

  if (adjectiveContext) return "[KS]";
  if (/い$/u.test(core)) return "[KS-i]";
  return "[KB]";
}

function abstractModifier(core: string): string {
  if (core.endsWith("の")) {
    const before = core.slice(0, -1);
    if (/(た|だ|る|ない|てある|ている|した|する)$/u.test(before) && before.length > 1) {
      return `${abstractVerbPhrase(before)} の`;
    }
    const suffix = core.endsWith("の") ? "の" : "";
    return `[KB] ${suffix}`.trim();
  }
  if (/な$/u.test(core) && core.length > 1) return "[KS-na]";
  if (/[い]$/u.test(core) && core.length > 1) return "[KS-i]";
  if (isVerbLikeCore(core)) return abstractVerbPhrase(core);
  return "[KB]";
}

function abstractRelation(core: string): string {
  if (KEEP_AS_IS.has(core)) return core;
  if (core.includes("ながら")) return "[KK] ながら";
  for (const exact of ["場合は", "ときは", "ときに", "とき", "ために", "ように"]) {
    if (core === exact) return exact;
  }
  if (/^[「『"].*[」』"]$/u.test(core)) return core;
  if (/[、。！？]$/u.test(core)) return core;

  const fixed: Array<[string, string]> = [
    ["のために", "[KB] のために"],
    ["について", "[KB] について"],
    ["のように", "[KB] のように"],
    ["みたいに", "[KB] みたいに"],
    ["とおりに", "とおりに"],
    ["のほうが", "[KB] のほうが"],
    ["のほう", "[KB] のほう"],
    ["じゃなかったら", "[KS] たら"],
    ["ではなかったら", "[KS] たら"],
  ];
  for (const [ending, replacement] of fixed) {
    if (core.endsWith(ending)) return replacement;
  }

  // Klausa + penghubung.
  const clauseEndings = ["ので", "のに", "から", "たら", "れば", "ば", "なら", "ても", "でも", "ながら", "ために", "ように", "場合は", "ときは", "とき"];
  for (const ending of clauseEndings) {
    if (core.endsWith(ending) && core.length > ending.length) {
      const before = core.slice(0, -ending.length);
      const adjectiveBefore = isAdjectiveLike(before);
      if (ending === "から") {
        if (/(て|で)$/u.test(before)) return "[KK～て] から";
        if (adjectiveBefore) return `[KS-i] から`;
        if (/(です|ます)$/u.test(before) || before.length <= 4 && !isVerbLikeCore(before)) return "[KB] から";
        if (isVerbLikeCore(before)) return `[KK] から`;
        return "[KB] から";
      }
      if (ending === "ために" || ending === "ように") {
        if (isVerbLikeCore(before)) return `[KK] ${ending}`;
        return `[KB] の ${ending}`;
      }
      if (ending === "場合は" || ending === "ときは" || ending === "とき") {
        if (adjectiveBefore) return `[KS-i] ${ending}`;
        if (isVerbLikeCore(before)) return `[KK] ${ending}`;
        return `[KB] の ${ending}`;
      }
      if (ending === "たら" || ending === "れば" || ending === "ば" || ending === "なら" || ending === "ても" || ending === "でも" || ending === "ながら") {
        if (adjectiveBefore) return `[KS-i] ${ending}`;
        return `[KK] ${ending}`;
      }
      if (ending === "ので" || ending === "のに") {
        if (adjectiveBefore) return `[KS-i] ${ending}`;
        if (isVerbLikeCore(before)) return `[KK] ${ending}`;
        return `[Klausa] ${ending}`;
      }
      if (isVerbLikeCore(before)) {
        const stem = abstractVerbPhrase(before);
        return stem.startsWith("[KK") ? `${stem} ${ending}` : `[Klausa] ${ending}`;
      }
      return `[Klausa] ${ending}`;
    }
  }

  // Ungkapan percakapan / penghubung yang dipertahankan.
  if (/^(そして|それから|でも|しかし|だから|ところで|もし|まだ|いちばん|そう|はい|いいえ|ううん|ええ|すみません)/u.test(core)) {
    return core;
  }
  if (/^[「『"]/u.test(core)) return core;

  for (const suffix of ["より", "ほど", "だけ", "ぐらい", "くらい", "しか"]) {
    if (core === suffix) return suffix;
    if (core.endsWith(suffix) && core.length > suffix.length) {
      return `[KB] ${suffix}`;
    }
  }
  for (const suffix of ["に", "で", "へ", "を", "は", "も", "が", "と", "や"]) {
    if (core === suffix) return suffix;
    if (core.endsWith(suffix) && core.length > suffix.length) {
      if (suffix === "に" && /(ため|よう|とおり|みたい|について)/u.test(core)) return `[KB] ${suffix}`;
      return `[KB] ${suffix}`;
    }
  }
  if (isVerbLikeCore(core)) return abstractVerbPhrase(core);
  return "[KB]";
}

function abstractReason(core: string): string {
  if (!core) return "";
  if (core === "ですから" || core === "だから" || core === "ますから") return core;
  for (const ending of ["んですが", "んだけど", "のですが"]) {
    if (core.endsWith(ending) && core.length > ending.length) {
      const stem = core.slice(0, -ending.length);
      if (isVerbLikeCore(stem) || /(たい|たくない|たかった|たくなかった)$/.test(stem)) return `[KK] ${ending}`;
      for (const suffix of ["くなかった", "かった", "くない"]) {
        if (stem.endsWith(suffix)) return `[KS-i] ${suffix}${ending}`;
      }
      if (/い$/u.test(stem)) return `[KS-i] ${ending}`;
      if (NA_ADJECTIVE_STEMS.has(stem)) return `[KS-na] なん${ending.slice(1)}`;
      return `[KK] ${ending}`;
    }
  }
  for (const ending of ["から", "ので", "のに", "し", "て", "で", "ば", "たら", "なら", "ても", "でも", "ですが", "けれど", "が"]) {
    if (core.endsWith(ending) && core.length > ending.length) {
      const before = core.slice(0, -ending.length);
      if (ending === "て" || ending === "で") {
        if (before.endsWith("く")) return "[KS-i] くて";
        return "[KK～て]";
      }
      if (ending === "し") {
        if (isAdjectiveLike(before)) return "[KS-i] し";
        if (before.endsWith("だ")) {
          const stem = before.slice(0, -1);
          if (NA_ADJECTIVE_STEMS.has(stem)) return "[KS-na] し";
          return "[KB] し";
        }
        return "[KK] し";
      }
      if (ending === "から" || ending === "ので" || ending === "のに" || ending === "たら" || ending === "れば" || ending === "ば" || ending === "なら" || ending === "ても" || ending === "でも") {
        if (isAdjectiveLike(before)) return `[KS-i] ${ending}`;
        if (isVerbLikeCore(before)) return `[KK] ${ending}`;
        return `[Klausa] ${ending}`;
      }
      if (ending === "ですが" || ending === "けれど" || ending === "が") {
        if (isVerbLikeCore(before)) {
          const base = abstractVerbPhrase(before);
          return `${base} ${ending}`;
        }
        return `[Klausa] ${ending}`;
      }
      if (isVerbLikeCore(before)) return `${abstractVerbPhrase(before)} ${ending}`;
      return `[Klausa] ${ending}`;
    }
    if (core === ending) return ending;
  }
  if (isVerbLikeCore(core)) return abstractVerbPhrase(core);
  return "[Klausa]";
}
function abstractTime(core: string): string {
  if (core.includes("とき")) {
    const index = core.indexOf("とき");
    const before = core.slice(0, index);
    const after = core.slice(index);
    if (NA_ADJECTIVE_STEMS.has(before.replace(/な$/u, ""))) return `[KS-na] ${after}`;
    if (before && isVerbLikeCore(before)) return `${abstractVerbPhrase(before)} ${after}`;
    if (isAdjectiveLike(before)) return `[KS-i] ${after}`;
    if (before) return `[KB] の ${after}`;
    return after;
  }
  for (const suffix of ["までに", "まで", "から", "に", "は", "の", "で", "しか"]) {
    if (core === suffix) return suffix;
    if (core.endsWith(suffix) && core.length > suffix.length) {
      return `[Waktu] ${suffix}`;
    }
  }
  return "[Waktu]";
}

function abstractNominal(core: string, slot: string): string {
  for (const suffix of NOMINAL_SUFFIXES) {
    if (core === suffix) return suffix;
    if (core.endsWith(suffix) && core.length > suffix.length) {
      const before = core.slice(0, -suffix.length);
      if (suffix === "のが" || suffix === "のを" || suffix === "ことが") {
        if (isVerbLikeCore(before)) {
          return `${abstractVerbPhrase(before)} ${suffix}`;
        }
        if (suffix === "ことが" && /(た|る|ない)$/u.test(before)) {
          return `${abstractVerbPhrase(before)} ことが`;
        }
        return `[Klausa] ${suffix}`;
      }
      if (SUFFIX_TAKES_BEFORE_VERB.has(suffix) && isVerbLikeCore(before)) {
        return `${abstractVerbPhrase(before)} ${suffix}`;
      }
      return `[${slot}] ${suffix}`.trim();
    }
  }
  return `[${slot}]`;
}

const SUFFIX_TAKES_BEFORE_VERB = new Set(["の", "ために", "ように", "ときに", "とき"]);

function abstractSegment(text: string, role: GrammarRole | undefined, adjectiveContext: boolean): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  const [coreRaw, punctuation] = splitPunctuation(trimmed);
  const core = coreRaw.trim();
  if (!core) return punctuation;
  if (role === "complement") return "";
  if (!JAPANESE.test(core)) return core + punctuation;
  if (KEEP_AS_IS.has(core) && role !== "action" && role !== "predicate") return core + punctuation;

  if (!role) return core + punctuation;

  switch (role) {
    case "topic": {
      if (/^(です|だ|でした|だった)$/u.test(core)) return core + punctuation;
      if (DEMONSTRATIVE_STEMS.has(core) || /^(ここ|そこ|あそこ|どこ)(は|も)?$/u.test(core)) {
        return core.replace(/(ここ|そこ|あそこ|どこ)/u, "[Tempat] ") + punctuation;
      }
      const abstracted = abstractNominal(core, "KB");
      return abstracted + punctuation;
    }
    case "subject":
    case "object":
    case "modifier":
      if (role === "modifier") return abstractModifier(core) + punctuation;
      return abstractNominal(core, "KB") + punctuation;
    case "destination":
    case "location": {
      if (/^(です|だ|でした|だった)$/u.test(core)) return core + punctuation;
      if (DEMONSTRATIVE_STEMS.has(core)) return "[Tempat]" + punctuation;
      if (/(ここ|そこ|あそこ|どこ|こちら|そちら|あちら)/u.test(core)) {
        for (const suffix of ["から", "まで", "へ", "に", "で", "を", "は", "も"]) {
          if (core.endsWith(suffix)) return `[Tempat] ${suffix}` + punctuation;
        }
        return "[Tempat]" + punctuation;
      }
      return abstractNominal(core, "Tempat") + punctuation;
    }
    case "time":
      if (/^(です|だ|でした|だった)$/u.test(core)) return core + punctuation;
      return abstractTime(core) + punctuation;
    case "method":
      if (/(て|で)$/u.test(core)) {
        if (core.endsWith("て")) return "[KK～て]" + punctuation;
        const before = core.slice(0, -1);
        if (before.endsWith("徒") || before.length > 1) {
          // 歩いて is already handled above; other tools use noun + で.
        }
      }
      for (const suffix of ["で"]) {
        if (core.endsWith(suffix) && core.length > suffix.length) {
          return `[Sarana] ${suffix}` + punctuation;
        }
      }
      return "[Sarana]" + punctuation;
    case "quantity": {
      // Slot jumlah hanya untuk angka/penghitung sungguhan; kata keterangan
      // seperti とても／もっと memakai slot Keterangan, bukan Jumlah.
      const isTrueQuantity = (text: string) =>
        /[0-9０-９一二三四五六七八九十百千万億]/u.test(text) ||
        /(個|本|枚|台|人|冊|匹|回|階|歳|円|週間|か月|時間|分|秒|杯|箱|缶|瓶|度|メートル|グラム|キロ)/u.test(text) ||
        /^(全部|半分|たくさん)$/u.test(text.trim());
      for (const suffix of ["だけ", "ぐらい", "くらい", "しか", "で", "も"]) {
        if (core.endsWith(suffix) && core.length > suffix.length) {
          const stem = core.slice(0, -suffix.length);
          return `[${isTrueQuantity(stem) ? "Jumlah" : "Keterangan"}] ${suffix}` + punctuation;
        }
      }
      return `[${isTrueQuantity(core) ? "Jumlah" : "Keterangan"}]` + punctuation;
    }
    case "reason":
      return abstractReason(core) + punctuation;
    case "relation":
      return abstractRelation(core) + punctuation;
    case "action":
      return abstractVerbPhrase(core) + punctuation;
    case "predicate":
      return abstractPredicate(core, adjectiveContext) + punctuation;
    case "question":
      for (const suffix of ["から", "まで", "までに", "ごろ", "に", "で", "が", "の", "を"]) {
        if (core.endsWith(suffix) && core.length > suffix.length) {
          return `[KT] ${suffix}` + punctuation;
        }
      }
      return "[KT]" + punctuation;
    case "qmark": {
      if (KEEP_AS_IS.has(core)) return core + punctuation;
      const questionWord = core.match(/^(いつ|どこ|どちら|どなた|だれ|誰|なに|何|なん|いくら|どう|どうして|なぜ|どの|どんな)ですか/u);
      if (questionWord) {
        return `[KT] ですか` + punctuation;
      }
      if (core === "か" || core === "？" || core.startsWith("ですか") || core.startsWith("でしょうか")) {
        return core + punctuation;
      }
      if (core.endsWith("か") && core.length > 1) {
        const before = core.slice(0, -1);
        if (isVerbLikeCore(before)) return `${abstractVerbPhrase(before)} か` + punctuation;
        if (/(い|いです)$/u.test(before)) return "[KS] ですか" + punctuation;
        if (/じゃありません|ではありません/u.test(before)) return `${abstractPredicate(before, adjectiveContext)}` + punctuation;
        if (before === "です") return "ですか" + punctuation;
        return abstractPredicate(before, adjectiveContext) + " か" + punctuation;
      }
      if (/じゃありません|ではありません/u.test(core)) return abstractPredicate(core, adjectiveContext) + punctuation;
      return abstractPredicate(core, adjectiveContext) + punctuation;
    }
    default:
      return `[${SLOT_BY_ROLE[role] ?? "KB"}]` + punctuation;
  }
}

const ROLE_BY_SLOT: Array<[RegExp, GrammarRole]> = [
  [/^KK/u, "action"],
  [/^KS/u, "predicate"],
  [/^KB/u, "topic"],
  [/^KT/u, "question"],
  [/^(Tmp|Tempat)/u, "destination"],
  [/^(Wkt|Waktu)/u, "time"],
  [/^(Srn|Sarana)/u, "method"],
  [/^(Jml|Jumlah)/u, "quantity"],
  [/^Keterangan/u, "adverb"],
  [/^(Kls|Klausa)/u, "reason"],
  [/^Kata tanya/u, "question"],
];

function roleForSlot(inner: string): GrammarRole | undefined {
  return ROLE_BY_SLOT.find(([pattern]) => pattern.test(inner))?.[1];
}

/** Kata/frasa yang berdiri sendiri (bukan ekor slot), jadi harus dapat warna sendiri. */
const STANDALONE_STANDALONE_PATTERNS: Array<[RegExp, GrammarRole]> = [
  [/^(思います|思いました|思っています|思っていました)/u, "predicate"],
  [/^(言います|言いました|見えます|聞こえます|できます|できません)/u, "action"],
  [/^(という|でも|そして|それから|しかし|だから|ところで|もし|はい|いいえ|ううん|ええ|すみません)/u, "relation"],
  [/^(まだ|いちばん|とても|たくさん|もっと|よく|すぐ|早く|ゆっくり|大体|だいたい)/u, "time"],
  [/^[「『"]/u, "relation"],
];

function standaloneRoleFor(token: string, previous?: GrammarColorSegment): GrammarRole | undefined {
  const cleaned = token.trim();
  // Setelah tanda akhir kalimat, kata berikutnya membuka klausa baru: beri warna sendiri.
  if (previous && /[。！？!?]$/u.test(previous.text) && cleaned) {
    return "relation";
  }
  for (const [pattern, role] of STANDALONE_STANDALONE_PATTERNS) {
    if (pattern.test(cleaned)) return role;
  }
  return undefined;
}

function roleForSlotWithOriginal(inner: string, originalRole?: GrammarRole, tailToken?: string): GrammarRole | undefined {
  // Slot generik [KB] mengikuti peran asli segmennya: hanya segmen bertanda は
  // yang berwarna topik; objek を, penerima に, penerang の, dst. warnanya sendiri.
  if (inner.startsWith("KB")) {
    const tail = tailToken?.replace(/[。、！？!?]*$/u, "");
    if (tail === "は") return "topic";
    if (tail === "が") return "subject";
    if (tail === "を") return "object";
    // に／と setelah kata benda umumnya menandai penerima/pendamping (hubungan),
    // kecuali bila segmennya memang tujuan/lokasi/waktu.
    if (tail === "に" || tail === "と") {
      if (tail === "に" && originalRole && ["destination", "location", "time"].includes(originalRole)) {
        return originalRole;
      }
      return "relation";
    }
    return originalRole && originalRole !== "complement" ? originalRole : "topic";
  }
  if (/^Tempat/u.test(inner)) {
    return originalRole === "location" ? "location" : "destination";
  }
  return roleForSlot(inner);
}

interface FormulaPiece {
  text: string;
  role?: GrammarRole;
}

function colorizeFormula(pieces: FormulaPiece[]): GrammarColorSegment[] {
  const segments: GrammarColorSegment[] = [];
  for (const piece of pieces) {
    const tokens = piece.text.match(/\[[^\]]+\]|[^\s\[\]]+|\s+/gu) ?? [];
    for (let tokenIndex = 0; tokenIndex < tokens.length; tokenIndex++) {
      const token = tokens[tokenIndex];
      if (!token || !token.trim()) continue;

      if (token.startsWith("[") && token.endsWith("]")) {
        const inner = token.slice(1, -1);
        // Partikel ekor pertama setelah slot ini menentukan warna slot generik [KB].
        let tailToken: string | undefined;
        for (let look = tokenIndex + 1; look < tokens.length; look++) {
          const peek = tokens[look];
          if (!peek?.trim()) continue;
          if (peek.startsWith("[")) break;
          tailToken = peek;
          break;
        }
        const role = roleForSlotWithOriginal(inner, piece.role, tailToken);
        segments.push({ text: token, ...(role ? { role } : {}), split: true });
        continue;
      }

      const previous = segments[segments.length - 1];

      // Partikel の (penyambung antarkata benda) bukan penanda topik: beri warna
      // hubungan sendiri, jangan menempel dengan warna slot sebelumnya.
      if (
        previous &&
        /^の(?:[がにを])?[、。！？!?]*$/u.test(token) &&
        !token.startsWith("のに")
      ) {
        segments.push({ text: token, role: "relation", split: true });
        continue;
      }

      const standaloneRole = standaloneRoleFor(token, previous);

      // Partikel, penghubung, dan akhiran bentuk kata menempel pada slot sebelumnya:
      // [KK] + ながら menjadi satu chip “[KK]ながら”, bukan teks abu-abu terpisah.
      if (!standaloneRole && previous) {
        previous.text += token;
        continue;
      }

      segments.push({
        text: token,
        role: standaloneRole ?? piece.role ?? previous?.role ?? "relation",
        split: true,
      });
    }
  }
  return segments.length ? segments : [{ text: "[KB]", role: "topic", split: true }];
}

function buildStepFormula(step: GrammarSentenceBuildStep, adjectiveContext: boolean): GrammarColorSegment[] {
  const pieces = step.japanese
    .map((segment) => ({
      text: abstractSegment(segment.text, segment.role, adjectiveContext)
        .replace(/([ぁ-ん]) んです/gu, "$1んです")
        .replace(/([ぁ-ん]) のです/gu, "$1のです")
        .replace(/\[KK\] ようと/gu, "[KK] ようと")
        .replace(/\[KK\] よう と/gu, "[KK] ようと"),
      role: segment.role,
    }))
    .filter((piece) => piece.text.trim().length > 0);
  return colorizeFormula(pieces.length ? pieces : [{ text: "[KB]", role: "topic" }]);
}

export interface SentenceBuildContext {
  pattern?: string;
}

export function composeSentenceBuild(
  sentenceBuild: GrammarSentenceBuild | undefined,
  context: SentenceBuildContext = {},
): GrammarSentenceBuild | undefined {
  if (!sentenceBuild?.steps?.length) return sentenceBuild;
  const adjectiveContext =
    /(い-adj|な-adj|KS|kata sifat|形容詞|adj|\bA\s*です|Aく|Aじゃ|Aで|好き|嫌い|上手|下手|ほしい|欲しい|大丈夫|元気|便利|静か|きれい)/iu.test(
      context.pattern ?? "",
    );
  return {
    ...sentenceBuild,
    steps: sentenceBuild.steps.map((step) => ({
      ...step,
      formulaSegments: buildStepFormula(step, adjectiveContext),
    })),
  };
}

function normalizeExampleText(value: string): string {
  return value
    .replace(/<rt\b[^>]*>[\s\S]*?<\/rt>/giu, "")
    .replace(/<[^>]+>/gu, "")
    .replace(/&nbsp;/giu, "")
    .replace(/[\s。、！？!?.,]/gu, "");
}

/** Kalimat dari langkah penyusunan dipindahkan menjadi contoh kalimat bervariasi. */
export function getSentenceBuildExamples(
  sentenceBuild: GrammarSentenceBuild | undefined,
  existing: Array<{ japanese?: GrammarColorSegment[]; translation?: GrammarColorSegment[] }> = [],
): Array<{ japanese: GrammarColorSegment[]; translation: GrammarColorSegment[] }> {
  if (!sentenceBuild?.steps?.length) return [];
  const seen = new Set(
    existing.map((example) => normalizeExampleText((example.japanese ?? []).map((segment) => segment.text).join(""))),
  );
  const extra: Array<{ japanese: GrammarColorSegment[]; translation: GrammarColorSegment[] }> = [];
  for (const step of sentenceBuild.steps) {
    const japanese = step.japanese ?? [];
    const translation = step.translation ?? [];
    if (!japanese.length || !translation.length) continue;
    const key = normalizeExampleText(japanese.map((segment) => segment.text).join(""));
    if (!key || seen.has(key)) continue;
    seen.add(key);
    extra.push({ japanese, translation });
  }
  return extra;
}
