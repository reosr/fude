import "server-only";

import { createHash } from "node:crypto";

import verbDictionary from "@/data/kamus-kerja.json";
import { isAllowedBrowserRequest, jsonError } from "@/lib/api-security";
import type { ImeVerbEntry } from "@/lib/japanese-ime-dictionary";
import { readCachedDataJson } from "@/lib/server/cached-json";
import {
  loadBankBabs,
  readBank,
} from "@/lib/server/translation-practice";

type VocabGroup = {
  vocab?: Array<{ kanji?: string; kana?: string }>;
};

type KatakanaVocab = {
  items?: Array<{ kanji?: string; kana?: string }>;
};

/**
 * Kamus IME lintas materi (Minna 1–50, N3, serapan katakana) dalam bentuk
 * ringkas: pasangan [kanji, kana] dan daftar kata katakana saja.
 */
export async function GET(request: Request) {
  if (!isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  try {
    const [minnaGroups, n3Chapters, katakana, babs] = await Promise.all([
      readCachedDataJson<VocabGroup[]>("vocab-index.json"),
      readCachedDataJson<VocabGroup[]>("n3-bunpou.json"),
      readCachedDataJson<KatakanaVocab>("katakana-vocab.json"),
      loadBankBabs(),
    ]);
    const banks = await Promise.all(babs.map((bab) => readBank(bab)));

    const vocab: Array<[string, string]> = [];
    const seenVocab = new Set<string>();
    const pushPair = (kanji?: string, kana?: string) => {
      const word = (kanji ?? "").trim();
      const reading = (kana ?? "").trim();
      if (!word || !reading) return;
      const key = word + "|" + reading;
      if (seenVocab.has(key)) return;
      seenVocab.add(key);
      vocab.push([word, reading]);
    };

    for (const group of minnaGroups) {
      for (const item of group.vocab ?? []) pushPair(item.kanji, item.kana);
    }
    // Kata kunci bank latihan bisa memakai kanji yang di materi Minna ditulis
    // kana (mis. 昨日, 描きます). Masukkan sebelum N3 supaya urutannya tetap
    // mengutamakan materi dasar.
    for (const bank of banks) {
      for (const question of bank.questions ?? []) {
        for (const item of question.keyVocab ?? []) {
          pushPair(item.kanji, item.kana);
        }
      }
    }
    for (const chapter of n3Chapters) {
      for (const item of chapter.vocab ?? []) pushPair(item.kanji, item.kana);
    }

    const katakanaWords: string[] = [];
    const seenKatakana = new Set<string>();
    for (const item of katakana.items ?? []) {
      const word = (item.kanji ?? item.kana ?? "").trim();
      if (!word || seenKatakana.has(word)) continue;
      seenKatakana.add(word);
      katakanaWords.push(word);
    }

    // Verba dasar untuk membentuk konjugasi (mis. 書く -> 書きました) di klien.
    const verbs: Array<[string, string, string]> = [];
    const seenVerb = new Set<string>();
    for (const item of verbDictionary as ImeVerbEntry[]) {
      const word = (item.kanji ?? "").trim();
      const reading = (item.kana ?? "").trim();
      const type = (item.type ?? "").trim();
      if (!word || !reading || !type) continue;
      const key = word + "|" + reading;
      if (seenVerb.has(key)) continue;
      seenVerb.add(key);
      verbs.push([word, reading, type]);
    }

    const body = JSON.stringify({
      ok: true,
      vocab,
      katakana: katakanaWords,
      verbs,
    });
    const etag =
      '"' + createHash("sha1").update(body).digest("base64url") + '"';
    const headers = {
      "Cache-Control": "private, max-age=0, must-revalidate",
      ETag: etag,
    };
    if (request.headers.get("if-none-match") === etag) {
      return new Response(null, { status: 304, headers });
    }
    return new Response(body, {
      headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
    });
  } catch (error) {
    console.error("Gagal memuat kamus IME latihan terjemahan:", error);
    return jsonError(503, "TRANSLATION_IME_DICTIONARY_LOAD_FAILED");
  }
}
