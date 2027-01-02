import "server-only";

import { isAllowedBrowserRequest, jsonError } from "@/lib/api-security";
import {
  loadBankForRequest,
  loadBankSummaries,
  TRANSLATION_BANK_MAX_BAB,
  TRANSLATION_BANK_MIN_BAB,
} from "@/lib/server/translation-practice";
import { isN3Locked, resolveViewer } from "@/lib/server/n3-access";
import type { TranslationPracticeBankSummary } from "@/lib/translation-practice";

async function buildBankList(): Promise<TranslationPracticeBankSummary[]> {
  const banks = await loadBankSummaries();
  let n3Locked = false;
  if (banks.some((bank) => bank.bab >= 51)) {
    const viewer = await resolveViewer();
    n3Locked = isN3Locked(viewer);
  }
  return banks.filter((bank) => (bank.bab >= 51 ? !n3Locked : true));
}

export async function GET(request: Request) {
  if (!isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  const url = new URL(request.url);
  const babParam = url.searchParams.get("bab");

  try {
    if (babParam === null) {
      const banks = await buildBankList();
      return Response.json(
        { ok: true, banks },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const bab = Number(babParam);
    if (
      !Number.isInteger(bab) ||
      bab < TRANSLATION_BANK_MIN_BAB ||
      bab > TRANSLATION_BANK_MAX_BAB
    ) {
      return jsonError(400, "INVALID_BAB");
    }

    const access = await loadBankForRequest(bab);
    if (!access.ok) return jsonError(access.status, access.error);

    return Response.json(
      { ok: true, bank: access.bank },
      {
        headers: {
          "Cache-Control":
            bab >= 51 ? "private, no-store" : "private, max-age=300",
        },
      }
    );
  } catch (error) {
    console.error("Gagal memuat latihan terjemahan:", error);
    return jsonError(503, "TRANSLATION_BANK_LOAD_FAILED");
  }
}