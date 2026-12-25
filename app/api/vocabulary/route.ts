import "server-only";

import { NextResponse } from "next/server";
import { isAllowedBrowserRequest, jsonError } from "@/lib/api-security";
import minnaVocab from "@/data/kosakata.json";
import n3Source from "@/data/n3-bunpou.json";
import irodoriVocab from "@/data/irodori-vocab.json";
import practicalVocab from "@/data/practical-vocab.json";
import verbDictionary from "@/data/kamus-kerja.json";
import { buildUnlockedVocab, type VocabItem } from "@/lib/vocab-core";
import { buildVerbTypeMap, getVerbType, type VerbEntry } from "@/components/verbType";
import { resolveViewer } from "@/lib/server/n3-access";

const verbTypeMap = buildVerbTypeMap(verbDictionary as VerbEntry[]);

type MergedVocabCacheEntry = {
  items: VocabItem[];
  counts: { minna: number; n3: number; irodori: number };
  irodoriLabel: string;
};

const MAX_MERGED_VOCAB_CACHE_ENTRIES = 6;
const mergedVocabCache = new Map<string, MergedVocabCacheEntry>();

const VALID_TRACKS = new Set(["minna", "n3", "irodori", "practical"]);
const VALID_COURSES = new Set(["starter", "elementary-1", "elementary-2", "pre-intermediate"]);

function integerParam(value: string | null, fallback: number, min: number, max: number): number {
  if (value === null || !/^\d+$/.test(value)) return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function hasSource(item: VocabItem, track: string, categoryId: string | null): boolean {
  return (item.sources ?? []).some((source) => {
    if (source.type !== track) return false;
    return track !== "practical" || !categoryId || (
      source.type === "practical" && source.categoryId === categoryId
    );
  });
}

export async function GET(request: Request) {
  if (!isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  const url = new URL(request.url);
  const track = (url.searchParams.get("track") ?? "minna").toLowerCase();
  if (!VALID_TRACKS.has(track)) {
    return NextResponse.json({ error: "Jalur kosakata tidak valid." }, {
      status: 400, headers: { "Cache-Control": "private, no-store" },
    });
  }

  const rawCategory = url.searchParams.get("category");
  const categoryId = rawCategory && /^[a-z0-9-]{1,80}$/i.test(rawCategory) ? rawCategory : null;
  if (track === "practical" && !categoryId) {
    return NextResponse.json({ error: "Kategori ungkapan praktis tidak valid." }, {
      status: 400, headers: { "Cache-Control": "private, no-store" },
    });
  }
  if (categoryId && !practicalVocab.some((category) => category.id === categoryId)) {
    return NextResponse.json({ error: "Kategori kosakata tidak ditemukan." }, {
      status: 404, headers: { "Cache-Control": "private, no-store" },
    });
  }

  const currentBab = integerParam(url.searchParams.get("bab"), 1, 1, 50);
  // 0 berarti N3 belum terbuka (seluruh bab Minna belum selesai).
  let n3Chapter = integerParam(url.searchParams.get("n3Bab"), 1, 0, 100);
  const requestedCourse = url.searchParams.get("course") ?? "starter";
  const normalizedCourse = requestedCourse.toLowerCase().replace(/[^a-z0-9]/g, "");
  const validCourse = [...VALID_COURSES].some(
    (candidate) => candidate.replace(/[^a-z0-9]/g, "") === normalizedCourse
  ) ? requestedCourse : "starter";
  let includeLocked = url.searchParams.get("includeLocked") === "1";

  // Gating N3 di server untuk akun login: buka N3 hanya bila progres resmi
  // server sudah mencapai bab 51. includeLocked hanya dihormati untuk admin
  // yang diverifikasi server. Tamu tetap memakai gating lokal di klien.
  if (track === "n3" || n3Chapter > 0 || includeLocked) {
    const viewer = await resolveViewer();
    if (viewer.kind === "admin") {
      // Admin terverifikasi server: parameter dihormati.
    } else if (viewer.kind === "guest") {
      includeLocked = false;
    } else if (viewer.kind === "user") {
      includeLocked = false;
      if (viewer.currentBab < 51) n3Chapter = 0;
    } else {
      includeLocked = false;
      n3Chapter = 0;
    }
  }

  const rawCompleted = url.searchParams.get("completed") ?? "";
  const completedLessons = rawCompleted.length <= 4000
    ? [...new Set(rawCompleted.split(",").filter((id) =>
        /^(starter|elementary1|elementary2|preintermediate)-\d{2}$/i.test(id)
      ))].slice(0, 200)
    : [];

  const cacheKey = JSON.stringify({
    currentBab,
    n3Chapter,
    activeCourseId: validCourse,
    completedLessons: [...completedLessons].sort(),
    includeLocked,
    practicalCategoryId: categoryId,
  });

  let cachedBuild = mergedVocabCache.get(cacheKey);
  if (cachedBuild) {
    mergedVocabCache.delete(cacheKey);
    mergedVocabCache.set(cacheKey, cachedBuild);
  } else {
    const mergedVocab = buildUnlockedVocab(
      minnaVocab as Parameters<typeof buildUnlockedVocab>[0],
      n3Source as Parameters<typeof buildUnlockedVocab>[1],
      irodoriVocab as Parameters<typeof buildUnlockedVocab>[2],
      practicalVocab as Parameters<typeof buildUnlockedVocab>[3],
      {
        currentBab,
        n3Chapter,
        activeCourseId: validCourse,
        completedLessons,
        includeLocked,
        practicalCategoryId: categoryId,
      }
    );

    const countFor = (sourceType: "minna" | "n3" | "irodori") =>
      mergedVocab.filter((item) => item.sources?.some((source) => source.type === sourceType)).length;
    const irodoriSource = mergedVocab.flatMap((item) => item.sources ?? []).find((source) => source.type === "irodori");

    cachedBuild = {
      items: mergedVocab,
      counts: {
        minna: countFor("minna"),
        n3: countFor("n3"),
        irodori: countFor("irodori"),
      },
      irodoriLabel: irodoriSource?.type === "irodori" ? irodoriSource.courseLabel : "Irodori",
    };

    mergedVocabCache.set(cacheKey, cachedBuild);
    while (mergedVocabCache.size > MAX_MERGED_VOCAB_CACHE_ENTRIES) {
      const oldestKey = mergedVocabCache.keys().next().value;
      if (!oldestKey) break;
      mergedVocabCache.delete(oldestKey);
    }
  }

  const items = cachedBuild.items.filter((item) => hasSource(item, track, categoryId)).map((item) => {
    const type = getVerbType(verbTypeMap, item.kanji, item.kana, item.romaji);
    return type ? { ...item, verbType: type } : item;
  });

  return NextResponse.json({
    items,
    counts: cachedBuild.counts,
    irodoriLabel: cachedBuild.irodoriLabel,
  }, {
    headers: {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
