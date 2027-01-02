import "server-only";

import {
  enforceApiRateLimit,
  isAllowedBrowserRequest,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import {
  createEconomyServiceClient,
  getSessionUserId,
} from "@/lib/server/economy";
import {
  loadBankForRequest,
  TRANSLATION_BANK_MAX_BAB,
  TRANSLATION_BANK_MIN_BAB,
} from "@/lib/server/translation-practice";
import {
  todayJakartaDate,
  TRANSLATION_HINT_DAILY_LIMIT,
} from "@/lib/translation-practice";

type HintQuota = { used: number; limit: number; remaining: number };

function clampNumber(value: unknown, fallback: number): number {
  const num = Number(value);
  return Number.isFinite(num) ? Math.max(0, Math.trunc(num)) : fallback;
}

function parseQuota(data: unknown): HintQuota {
  const source = (
    data && typeof data === "object" ? data : {}
  ) as Record<string, unknown>;
  const limit = clampNumber(source.limit, TRANSLATION_HINT_DAILY_LIMIT);
  const used = Math.min(clampNumber(source.used, 0), limit);
  const remaining = Math.min(
    clampNumber(source.remaining, limit - used),
    limit - used
  );
  return { used, limit, remaining };
}

function quotaResponse(payload: Record<string, unknown>) {
  return Response.json(payload, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(request: Request) {
  if (!isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  const userId = await getSessionUserId();
  if (!userId) {
    return quotaResponse({
      ok: true,
      authenticated: false,
      limit: TRANSLATION_HINT_DAILY_LIMIT,
    });
  }

  try {
    const service = createEconomyServiceClient();
    const date = todayJakartaDate();
    const { data, error } = await service.rpc("fude_translation_hint_status", {
      p_user_id: userId,
      p_hint_date: date,
      p_limit: TRANSLATION_HINT_DAILY_LIMIT,
    });
    if (error) throw new Error(error.message || "HINT_STATUS_FAILED");
    return quotaResponse({
      ok: true,
      authenticated: true,
      ...parseQuota(data),
    });
  } catch (error) {
    console.error("Gagal membaca kuota hint terjemahan:", error);
    return jsonError(503, "HINT_QUOTA_UNAVAILABLE");
  }
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "translation-hint", {
    perMinute: 30,
    perHour: 200,
  });
  if (limited) return limited;

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as {
    bab?: unknown;
    questionId?: unknown;
    level?: unknown;
  };

  const bab = Number(body?.bab);
  if (
    !Number.isInteger(bab) ||
    bab < TRANSLATION_BANK_MIN_BAB ||
    bab > TRANSLATION_BANK_MAX_BAB
  ) {
    return jsonError(400, "INVALID_BAB");
  }

  const questionId =
    typeof body?.questionId === "string" ? body.questionId.trim() : "";
  if (questionId.length < 1 || questionId.length > 64) {
    return jsonError(400, "INVALID_QUESTION");
  }

  const level = Number(body?.level);
  if (level !== 1 && level !== 2) {
    return jsonError(400, "INVALID_HINT_LEVEL");
  }

  try {
    // Cek sesi dan bank berjalan paralel supaya klaim hint lebih cepat.
    const [userId, access] = await Promise.all([
      getSessionUserId(),
      loadBankForRequest(bab),
    ]);
    if (!userId) return jsonError(401, "AUTH_REQUIRED");
    if (!access.ok) return jsonError(access.status, access.error);

    const question = access.bank.questions.find(
      (item) => item.id === questionId
    );
    if (
      !question ||
      !question.hints.some((hint) => hint.level === level)
    ) {
      return jsonError(404, "HINT_NOT_FOUND");
    }

    const service = createEconomyServiceClient();
    const date = todayJakartaDate();
    const { data, error } = await service.rpc("fude_translation_hint_claim", {
      p_user_id: userId,
      p_hint_date: date,
      p_question_id: questionId,
      p_hint_level: level,
      p_limit: TRANSLATION_HINT_DAILY_LIMIT,
    });
    if (error) throw new Error(error.message || "HINT_CLAIM_FAILED");

    const source = (
      data && typeof data === "object" ? data : {}
    ) as Record<string, unknown>;
    const quota = parseQuota(source);
    return quotaResponse({
      ok: true,
      authenticated: true,
      granted: source.granted === true,
      alreadyUsed: source.alreadyUsed === true,
      exhausted: source.exhausted === true,
      ...quota,
    });
  } catch (error) {
    console.error("Gagal memakai hint terjemahan:", error);
    return jsonError(503, "HINT_QUOTA_UNAVAILABLE");
  }
}