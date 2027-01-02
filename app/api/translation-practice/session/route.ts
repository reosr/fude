import "server-only";

import {
  enforceApiRateLimit,
  isAllowedBrowserRequest,
  jsonError,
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
  parsePracticeSession,
  validatePracticeSession,
  type TranslationPracticeSession,
} from "@/lib/translation-practice";

const SESSION_TABLE = "fude_translation_sessions";
const MAX_SESSION_BODY_BYTES = 64 * 1024;

function sessionResponse(payload: Record<string, unknown>) {
  return Response.json(payload, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

function parseBab(value: unknown): number | null {
  const bab = Number(value);
  if (
    !Number.isInteger(bab) ||
    bab < TRANSLATION_BANK_MIN_BAB ||
    bab > TRANSLATION_BANK_MAX_BAB
  ) {
    return null;
  }
  return bab;
}

type SessionSummary = {
  bab: number;
  correct: number;
  wrong: number;
  updatedAt?: number;
};

async function listSessionSummaries() {
  const userId = await getSessionUserId();
  if (!userId) {
    return sessionResponse({
      ok: true,
      authenticated: false,
      summaries: [] as SessionSummary[],
    });
  }

  try {
    const service = createEconomyServiceClient();
    const { data, error } = await service
      .from(SESSION_TABLE)
      .select("bab, session, updated_at_ms")
      .eq("user_id", userId);
    if (error) throw new Error(error.message || "SESSION_READ_FAILED");

    const rows = Array.isArray(data)
      ? (data as Array<{
          bab?: unknown;
          session?: unknown;
          updated_at_ms?: unknown;
        }>)
      : [];
    const summaries: SessionSummary[] = [];
    for (const row of rows) {
      const bab = parseBab(row.bab);
      if (bab === null) continue;
      const parsed = parsePracticeSession(
        row.session && typeof row.session === "object" ? row.session : null
      );
      if (!parsed) continue;
      const correct = parsed.attempts.filter(
        (attempt) => attempt.correct === true
      ).length;
      const wrong = parsed.attempts.length - correct;
      if (correct + wrong === 0) continue;
      const updatedAt = Number(row.updated_at_ms);
      summaries.push({
        bab,
        correct,
        wrong,
        ...(Number.isFinite(updatedAt) && updatedAt >= 0
          ? { updatedAt }
          : {}),
      });
    }

    return sessionResponse({
      ok: true,
      authenticated: true,
      summaries,
    });
  } catch (error) {
    console.error("Gagal membaca ringkasan sesi latihan terjemahan:", error);
    return jsonError(503, "SESSION_UNAVAILABLE");
  }
}

export async function GET(request: Request) {
  if (!isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  const rawBab = new URL(request.url).searchParams.get("bab");
  if (rawBab === null) return listSessionSummaries();

  const bab = parseBab(rawBab);
  if (bab === null) return jsonError(400, "INVALID_BAB");

  const userId = await getSessionUserId();
  if (!userId) {
    return sessionResponse({ ok: true, authenticated: false, session: null });
  }

  try {
    const service = createEconomyServiceClient();
    const { data, error } = await service
      .from(SESSION_TABLE)
      .select("session, updated_at_ms")
      .eq("user_id", userId)
      .eq("bab", bab)
      .maybeSingle();
    if (error) throw new Error(error.message || "SESSION_READ_FAILED");

    const row = data as
      | { session?: unknown; updated_at_ms?: unknown }
      | null;
    const updatedAt = Number(row?.updated_at_ms);
    const parsed = row
      ? parsePracticeSession({
          ...(row.session && typeof row.session === "object"
            ? (row.session as Record<string, unknown>)
            : {}),
          updatedAt:
            Number.isFinite(updatedAt) && updatedAt >= 0 ? updatedAt : undefined,
        })
      : null;

    return sessionResponse({
      ok: true,
      authenticated: true,
      session: parsed,
    });
  } catch (error) {
    console.error("Gagal membaca sesi latihan terjemahan:", error);
    return jsonError(503, "SESSION_UNAVAILABLE");
  }
}

export async function PUT(request: Request) {
  const limited = await enforceApiRateLimit(request, "translation-session", {
    perMinute: 60,
    perHour: 600,
  });
  if (limited) return limited;

  if (!isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  const parsedBody = await readJsonBody(request, MAX_SESSION_BODY_BYTES);
  if (!parsedBody.ok) return parsedBody.response;
  const body = parsedBody.body as { bab?: unknown; session?: unknown };

  const bab = parseBab(body?.bab);
  if (bab === null) return jsonError(400, "INVALID_BAB");

  const rawSession = parsePracticeSession(body?.session);
  if (!rawSession) return jsonError(400, "INVALID_SESSION");

  try {
    const [userId, access] = await Promise.all([
      getSessionUserId(),
      loadBankForRequest(bab),
    ]);
    if (!userId) return jsonError(401, "AUTH_REQUIRED");
    if (!access.ok) return jsonError(access.status, access.error);

    const validated = validatePracticeSession(rawSession, access.bank);
    if (!validated) return jsonError(400, "INVALID_SESSION");

    const updatedAt =
      typeof validated.updatedAt === "number"
        ? validated.updatedAt
        : Date.now();
    const stored: Omit<TranslationPracticeSession, "updatedAt"> = {
      order: validated.order,
      current: validated.current,
      attempts: validated.attempts,
      revealed: validated.revealed,
      input: validated.input,
    };

    const service = createEconomyServiceClient();
    const { data, error } = await service.rpc(
      "fude_translation_session_save",
      {
        p_user_id: userId,
        p_bab: bab,
        p_session: stored,
        p_updated_at_ms: updatedAt,
      }
    );
    if (error) throw new Error(error.message || "SESSION_SAVE_FAILED");

    const result = (
      data && typeof data === "object" ? data : {}
    ) as Record<string, unknown>;
    const savedServer = parsePracticeSession(result.session);
    const serverUpdatedAt = Number(result.updatedAt);
    const session = savedServer
      ? {
          ...savedServer,
          updatedAt:
            Number.isFinite(serverUpdatedAt) && serverUpdatedAt >= 0
              ? serverUpdatedAt
              : updatedAt,
        }
      : null;

    return sessionResponse({
      ok: true,
      authenticated: true,
      saved: result.saved === true,
      session,
      updatedAt: session?.updatedAt ?? updatedAt,
    });
  } catch (error) {
    console.error("Gagal menyimpan sesi latihan terjemahan:", error);
    return jsonError(503, "SESSION_UNAVAILABLE");
  }
}
