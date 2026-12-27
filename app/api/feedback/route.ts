import "server-only";

import {
  enforceApiRateLimit,
  jsonError,
  MAX_AI_BODY_BYTES,
  readJsonBody,
} from "@/lib/api-security";
import {
  createEconomyServiceClient,
  getSessionUserId,
  isEconomyAdmin,
} from "@/lib/server/economy";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_PAGE_PATH_LENGTH = 300;

type FeedbackRow = {
  id: string;
  user_id: string | null;
  email: string | null;
  page_path: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};

async function requireAdminUserId(): Promise<
  { ok: true; userId: string } | { ok: false; response: Response }
> {
  const userId = await getSessionUserId();
  if (!userId) {
    return { ok: false, response: jsonError(401, "LOGIN_REQUIRED") };
  }

  try {
    const isAdmin = await isEconomyAdmin(userId);
    if (!isAdmin) {
      return { ok: false, response: jsonError(403, "ADMIN_REQUIRED") };
    }
  } catch {
    return { ok: false, response: jsonError(503, "ADMIN_CHECK_FAILED") };
  }

  return { ok: true, userId };
}

export async function POST(request: Request) {
  const limited = await enforceApiRateLimit(request, "feedback", {
    perMinute: 3,
    perHour: 10,
  });
  if (limited) return limited;

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;

  const body = parsed.body as { message?: unknown; pagePath?: unknown };
  const message =
    typeof body?.message === "string" ? body.message.trim() : "";
  if (message.length < 1 || message.length > MAX_MESSAGE_LENGTH) {
    return jsonError(400, "INVALID_FEEDBACK_MESSAGE");
  }

  const pagePath =
    typeof body?.pagePath === "string"
      ? body.pagePath.trim().slice(0, MAX_PAGE_PATH_LENGTH)
      : "";

  const userId = await getSessionUserId();
  if (!userId) {
    return jsonError(401, "LOGIN_REQUIRED");
  }

  let service;
  try {
    service = createEconomyServiceClient();
  } catch {
    return jsonError(503, "FEEDBACK_UNAVAILABLE");
  }

  try {
    if (await isEconomyAdmin(userId)) {
      return jsonError(403, "ADMIN_FORBIDDEN");
    }
  } catch {
    return jsonError(503, "FEEDBACK_UNAVAILABLE");
  }

  let email: string | null = null;
  try {
    const { data } = await service.auth.admin.getUserById(userId);
    email = data.user?.email ?? null;
  } catch {
    email = null;
  }

  try {
    const { data, error } = await service
      .from("fude_feedback")
      .insert({
        user_id: userId,
        email,
        page_path: pagePath || null,
        message,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Gagal menyimpan masukan:", error);
      return jsonError(503, "FEEDBACK_UNAVAILABLE");
    }

    return Response.json(
      { ok: true, id: (data as { id: string } | null)?.id ?? null },
      { status: 201, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal menyimpan masukan:", error);
    return jsonError(503, "FEEDBACK_UNAVAILABLE");
  }
}

export async function GET() {
  const admin = await requireAdminUserId();
  if (!admin.ok) return admin.response;

  let service;
  try {
    service = createEconomyServiceClient();
  } catch {
    return jsonError(503, "FEEDBACK_UNAVAILABLE");
  }

  try {
    const [messagesResult, unreadResult] = await Promise.all([
      service
        .from("fude_feedback")
        .select("id, user_id, email, page_path, message, is_read, created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      service
        .from("fude_feedback")
        .select("id", { count: "exact", head: true })
        .eq("is_read", false),
    ]);

    if (messagesResult.error || unreadResult.error) {
      console.error(
        "Gagal memuat masukan:",
        messagesResult.error || unreadResult.error
      );
      return jsonError(503, "FEEDBACK_UNAVAILABLE");
    }

    return Response.json(
      {
        messages: (messagesResult.data ?? []) as FeedbackRow[],
        unreadCount: unreadResult.count ?? 0,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memuat masukan:", error);
    return jsonError(503, "FEEDBACK_UNAVAILABLE");
  }
}

export async function PATCH(request: Request) {
  const limited = await enforceApiRateLimit(request, "feedback-admin", {
    perMinute: 60,
    perHour: 600,
  });
  if (limited) return limited;

  const admin = await requireAdminUserId();
  if (!admin.ok) return admin.response;

  const parsed = await readJsonBody(request, MAX_AI_BODY_BYTES);
  if (!parsed.ok) return parsed.response;

  const body = parsed.body as { id?: unknown; isRead?: unknown };
  const id = typeof body?.id === "string" ? body.id : "";
  if (!UUID_PATTERN.test(id) || typeof body?.isRead !== "boolean") {
    return jsonError(400, "INVALID_FEEDBACK_UPDATE");
  }

  let service;
  try {
    service = createEconomyServiceClient();
  } catch {
    return jsonError(503, "FEEDBACK_UNAVAILABLE");
  }

  try {
    const { data, error } = await service
      .from("fude_feedback")
      .update({ is_read: body.isRead })
      .eq("id", id)
      .select("id, is_read")
      .maybeSingle();

    if (error) {
      console.error("Gagal memperbarui masukan:", error);
      return jsonError(503, "FEEDBACK_UNAVAILABLE");
    }
    if (!data) {
      return jsonError(404, "FEEDBACK_NOT_FOUND");
    }

    return Response.json(
      { ok: true },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Gagal memperbarui masukan:", error);
    return jsonError(503, "FEEDBACK_UNAVAILABLE");
  }
}
