import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createUserClient } from "@/lib/supabase/server";


const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  if (!isProductionRequest(request)) {
    return new Response(null, { status: 204 });
  }

  if (!isSameOriginRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  // ⬇️ TAMBAHKAN INI
  const userAgent = request.headers.get("user-agent") ?? "";
  if (!userAgent || BOT_PATTERN.test(userAgent)) {
    return new Response(null, { status: 204 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  ...

type TrackerEvent = "pageview" | "heartbeat" | "pause";
type FunnelEvent =
  | "account_session"
  | "quiz_completed"
  | "material_opened"
  | "material_completed";

type TrackingPayload = {
  kind: "tracking";
  sessionId: string;
  visitorId: string;
  path: string;
  event: TrackerEvent;
  visitorIdStorage?: "local_storage" | "memory_fallback";
  acquisition?: {
    sourceCategory?: string;
    sourceDetail?: string | null;
    medium?: string | null;
    campaign?: string | null;
    referrerHost?: string | null;
    deviceType?: string;
  };
};

type FunnelPayload = {
  kind: "funnel";
  sessionId: string;
  visitorId: string;
  eventName: FunnelEvent;
  eventCategory?: string | null;
  eventKey?: string | null;
};

type AnalyticsPayload = TrackingPayload | FunnelPayload;

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

async function readLimitedBody(request: Request, maxBytes: number) {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return null;
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8", { fatal: true }).decode(body);
}

function isLocalHostname(hostname: string) {
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0" ||
    hostname === "::1" ||
    hostname.endsWith(".local")
  ) {
    return true;
  }

  if (isIP(hostname) === 4) {
    const [a, b] = hostname.split(".").map(Number);
    return (
      a === 10 ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  }

  return false;
}

function isProductionRequest(request: Request) {
  const host = (
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    ""
  ).toLowerCase();

  const hostname = host
    .replace(/^\[([^\]]+)\](?::\d+)?$/, "$1")
    .replace(/:\d+$/, "");

  if (isLocalHostname(hostname)) return false;

  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return false;
  }

  return (
    process.env.VERCEL_ENV === "production" ||
    process.env.NODE_ENV === "production"
  );
}

function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  if (!origin || !host) return false;

  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

function validString(value: unknown, maxLength: number): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= maxLength
  );
}

function asNullableString(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.slice(0, maxLength) : null;
}

function isAnalyticsPayload(value: unknown): value is AnalyticsPayload {
  if (!value || typeof value !== "object") return false;

  const payload = value as Record<string, unknown>;

  if (
    !validString(payload.sessionId, 36) ||
    !UUID_PATTERN.test(payload.sessionId) ||
    !validString(payload.visitorId, 36) ||
    !UUID_PATTERN.test(payload.visitorId)
  ) {
    return false;
  }

  if (payload.kind === "tracking") {
    return (
      validString(payload.path, 300) &&
      payload.path.startsWith("/") &&
      !/[\u0000-\u001f\u007f]/.test(payload.path) &&
      ["pageview", "heartbeat", "pause"].includes(String(payload.event))
    );
  }

  if (payload.kind === "funnel") {
    if (
      ![
        "account_session",
        "quiz_completed",
        "material_opened",
        "material_completed",
      ].includes(String(payload.eventName))
    ) {
      return false;
    }

    if (
      payload.eventCategory !== undefined &&
      payload.eventCategory !== null &&
      !validString(payload.eventCategory, 20)
    ) {
      return false;
    }

    if (
      payload.eventKey !== undefined &&
      payload.eventKey !== null &&
      !validString(payload.eventKey, 80)
    ) {
      return false;
    }

    return true;
  }

  return false;
}

function getBucketHash(secret: string, namespace: string, value: string) {
  return createHmac("sha256", secret)
    .update(namespace)
    .update(":")
    .update(value)
    .digest("hex");
}

function createServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey) {
    throw new Error("ANALYTICS_SERVER_CONFIG_MISSING");
  }

  return createSupabaseClient(supabaseUrl, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export async function POST(request: Request) {
  if (!isProductionRequest(request)) {
    return new Response(null, { status: 204 });
  }

  if (!isSameOriginRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return jsonError(415, "JSON_REQUIRED");
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isSafeInteger(contentLength) || contentLength < 0) {
      return jsonError(400, "INVALID_CONTENT_LENGTH");
    }
    if (contentLength > 4096) {
      return jsonError(413, "PAYLOAD_TOO_LARGE");
    }
  }

  let payload: unknown;
  try {
    const rawBody = await readLimitedBody(request, 4096);
    if (rawBody === null) {
      return jsonError(413, "PAYLOAD_TOO_LARGE");
    }
    payload = JSON.parse(rawBody);
  } catch {
    return jsonError(400, "INVALID_JSON");
  }

  if (!isAnalyticsPayload(payload)) {
    return jsonError(400, "INVALID_ANALYTICS_PAYLOAD");
  }

  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    return jsonError(503, "ANALYTICS_SERVER_NOT_CONFIGURED");
  }

  try {
    const userClient = await createUserClient();
    const { data: claimsData } = await userClient.auth.getClaims();
    const subject = claimsData?.claims?.sub;
    const userId =
      typeof subject === "string" && UUID_PATTERN.test(subject)
        ? subject
        : null;

    const serviceClient = createServiceClient();

    // Check administrator status using the verified Supabase session.
    // The admin table is queried only from this server-side route.
    if (userId) {
      const { data: adminRecord, error: adminError } = await serviceClient
        .from("fude_analytics_admins")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();

      if (adminError) {
        return jsonError(503, "ANALYTICS_ADMIN_CHECK_FAILED");
      }

      if (adminRecord) {
        return new Response(null, { status: 204 });
      }
    }

    const buckets: Array<{ key: string; limit: number }> = [];

    // Vercel overwrites x-forwarded-for at its edge. Do not trust
    // alternate client-provided IP headers for security-related rate limiting.
    const forwardedIp = request.headers.get("x-forwarded-for");
    const candidateIp = forwardedIp?.split(",")[0]?.trim();

    if (candidateIp && isIP(candidateIp)) {
      buckets.push({
        key: getBucketHash(secretKey, "ip", candidateIp),
        limit: 300,
      });
    } else if (process.env.VERCEL_ENV === "production") {
      // Vercel supplies x-forwarded-for. Fail closed if it is unexpectedly absent.
      return jsonError(503, "ANALYTICS_CLIENT_ADDRESS_UNAVAILABLE");
    }

    buckets.push({
      key: getBucketHash(
        secretKey,
        "session",
        payload.sessionId
      ),
      limit: 30,
    });

    for (const bucket of buckets) {
      const { data: allowed, error: limitError } = await serviceClient.rpc(
        "fude_analytics_rate_limit",
        {
          p_bucket_key: bucket.key,
          p_limit: bucket.limit,
          p_window_seconds: 60,
        }
      );

      if (limitError) {
        return jsonError(503, "ANALYTICS_RATE_LIMIT_UNAVAILABLE");
      }

      if (allowed !== true) {
        return new Response(null, {
          status: 429,
          headers: { "Retry-After": "60" },
        });
      }
    }

    if (payload.kind === "tracking") {
      const acquisition = payload.acquisition ?? {};
      const sourceCategory = [
        "direct",
        "search",
        "social",
        "referral",
        "campaign",
        "unknown",
      ].includes(String(acquisition.sourceCategory))
        ? String(acquisition.sourceCategory)
        : "unknown";
      const deviceType = ["mobile", "tablet", "desktop", "unknown"].includes(
        String(acquisition.deviceType)
      )
        ? String(acquisition.deviceType)
        : "unknown";

      const { error } = await serviceClient.rpc("fude_track_analytics_v3", {
        p_session_id: payload.sessionId,
        p_visitor_id: payload.visitorId,
        p_path: payload.path,
        p_event: payload.event,
        p_source_category: sourceCategory,
        p_source_detail: asNullableString(acquisition.sourceDetail, 80),
        p_medium: asNullableString(acquisition.medium, 80),
        p_campaign: asNullableString(acquisition.campaign, 80),
        p_referrer_host: asNullableString(acquisition.referrerHost, 120),
        p_device_type: deviceType,
        p_tracking_environment: "production",
        p_visitor_id_storage:
          payload.visitorIdStorage === "memory_fallback"
            ? "memory_fallback"
            : "local_storage",
      });

      if (error) {
        return jsonError(503, "ANALYTICS_TRACKING_FAILED");
      }
    } else {
      const { error } = await serviceClient.rpc(
        "fude_track_analytics_event_server",
        {
          p_session_id: payload.sessionId,
          p_visitor_id: payload.visitorId,
          p_event_name: payload.eventName,
          p_event_category: payload.eventCategory ?? null,
          p_event_key: payload.eventKey ?? null,
          p_auth_user_id: userId,
        }
      );

      if (error) {
        return jsonError(503, "ANALYTICS_EVENT_FAILED");
      }
    }

    return new Response(null, { status: 204 });
  } catch {
    return jsonError(503, "ANALYTICS_SERVICE_UNAVAILABLE");
  }
}
