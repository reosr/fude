import "server-only";

import { readdir } from "node:fs/promises";
import path from "node:path";
import { readCachedDataJson } from "@/lib/server/cached-json";
import { isN3Locked, resolveViewer } from "@/lib/server/n3-access";
import type {
  TranslationPracticeBank,
  TranslationPracticeBankSummary,
} from "@/lib/translation-practice";

const BANK_FILE_RE = /^bab-(\d+)\.json$/;
export const TRANSLATION_BANK_MIN_BAB = 1;
export const TRANSLATION_BANK_MAX_BAB = 91;

export async function loadBankBabs(): Promise<number[]> {
  // Jangan cache daftar ini: bank bab bisa bertambah saat dev server berjalan
  // dan readdir untuk puluhan file jauh lebih murah daripada daftar basi.
  const names = await readdir(
    path.join(process.cwd(), "data", "translation-practice")
  );
  const babs: number[] = [];
  for (const name of names) {
    const match = BANK_FILE_RE.exec(name);
    if (!match) continue;
    const bab = Number(match[1]);
    if (
      Number.isInteger(bab) &&
      bab >= TRANSLATION_BANK_MIN_BAB &&
      bab <= TRANSLATION_BANK_MAX_BAB
    ) {
      babs.push(bab);
    }
  }
  return babs.sort((a, b) => a - b);
}

export function readBank(bab: number): Promise<TranslationPracticeBank> {
  return readCachedDataJson<TranslationPracticeBank>(
    "translation-practice/bab-" + bab + ".json"
  );
}

type BankIndexFile = {
  summaries?: TranslationPracticeBankSummary[];
};

/**
 * Ringkasan semua bank dari index.json supaya daftar bab tidak perlu membaca
 * dan mem-parse seluruh file bank. Bab yang belum ada di index dibaca langsung.
 */
export async function loadBankSummaries(): Promise<
  TranslationPracticeBankSummary[]
> {
  const babs = await loadBankBabs();
  const summaryByBab = new Map<number, TranslationPracticeBankSummary>();
  try {
    const index = await readCachedDataJson<BankIndexFile>(
      "translation-practice/index.json"
    );
    for (const item of index.summaries ?? []) {
      if (item && Number.isInteger(item.bab)) {
        summaryByBab.set(item.bab, item);
      }
    }
  } catch {
    // Index belum ada/rusak: fallback baca bank satu per satu di bawah.
  }
  return Promise.all(
    babs.map(async (bab) => {
      const summary = summaryByBab.get(bab);
      if (summary) return { ...summary, bab };
      const bank = await readBank(bab);
      return {
        bab,
        level: bank.level,
        title: bank.title,
        questionCount: bank.summary?.questionCount ?? bank.questions.length,
      };
    })
  );
}

type BankAccessResult =
  | { ok: true; bank: TranslationPracticeBank }
  | { ok: false; status: number; error: string };

export async function loadBankForRequest(
  bab: number
): Promise<BankAccessResult> {
  if (bab >= 51) {
    const viewer = await resolveViewer();
    if (viewer.kind === "unavailable") {
      return { ok: false, status: 503, error: "N3_ACCESS_UNAVAILABLE" };
    }
    if (isN3Locked(viewer)) {
      return { ok: false, status: 403, error: "N3_LOCKED" };
    }
  }

  const babs = await loadBankBabs();
  if (!babs.includes(bab)) {
    return { ok: false, status: 404, error: "BANK_NOT_FOUND" };
  }

  return { ok: true, bank: await readBank(bab) };
}