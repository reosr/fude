import "server-only";

import verbDictionary from "@/data/kamus-kerja.json";
import { isAllowedBrowserRequest, jsonError } from "@/lib/api-security";
import {
  buildImeDictionaryEntries,
  type ImeVerbEntry,
  type ImeVocabItem,
} from "@/lib/japanese-ime-dictionary";
import { readCachedDataJson } from "@/lib/server/cached-json";
import {
  loadBankForRequest,
  TRANSLATION_BANK_MAX_BAB,
  TRANSLATION_BANK_MIN_BAB,
} from "@/lib/server/translation-practice";

type VocabGroup = {
  bab?: number;
  vocab?: ImeVocabItem[];
};

async function loadChapterVocab(bab: number): Promise<ImeVocabItem[]> {
  if (bab <= 50) {
    const groups = await readCachedDataJson<VocabGroup[]>("kosakata.json");
    return groups.find((group) => Number(group.bab) === bab)?.vocab ?? [];
  }
  const chapters = await readCachedDataJson<VocabGroup[]>("n3-bunpou.json");
  return chapters[bab - 51]?.vocab ?? [];
}

export async function GET(request: Request) {
  if (!isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  const url = new URL(request.url);
  const bab = Number(url.searchParams.get("bab"));
  if (
    !Number.isInteger(bab) ||
    bab < TRANSLATION_BANK_MIN_BAB ||
    bab > TRANSLATION_BANK_MAX_BAB
  ) {
    return jsonError(400, "INVALID_BAB");
  }

  try {
    const access = await loadBankForRequest(bab);
    if (!access.ok) return jsonError(access.status, access.error);

    const chapterVocab = await loadChapterVocab(bab);
    const keyVocab = access.bank.questions.flatMap(
      (question) => question.keyVocab ?? []
    );

    const entries = buildImeDictionaryEntries({
      chapterVocab,
      keyVocab,
      dictionaryVocab: [],
      verbs: verbDictionary as ImeVerbEntry[],
    });

    return Response.json(
      { ok: true, entries },
      {
        headers: {
          "Cache-Control":
            bab >= 51 ? "private, no-store" : "private, max-age=300",
        },
      }
    );
  } catch (error) {
    console.error("Gagal memuat kosakata latihan terjemahan:", error);
    return jsonError(503, "TRANSLATION_VOCAB_LOAD_FAILED");
  }
}
