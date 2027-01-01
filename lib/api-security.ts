import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createSessionSupabase } from "@/lib/supabase/server";

export const MAX_AI_BODY_BYTES = 16 * 1024;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Returns the signed-in user id, or null for guests. */
export async function getAuthenticatedUserId(): Promise<string | null> {
  try {
    const supabase = await createSessionSupabase();
    const { data } = await supabase.auth.getClaims();
    const subject = data?.claims?.sub;
    return typeof subject === "string" && UUID_PATTERN.test(subject)
      ? subject
      : null;
  } catch {
    return null;
  }
}

/** Returns a 401 response when there is no signed-in user. */
export async function requireAuthenticatedUser(): Promise<Response | null> {
  const userId = await getAuthenticatedUserId();
  if (!userId) return jsonError(401, "LOGIN_REQUIRED");
  return null;
}

export function jsonError(
  status: number,
  error: string,
  headers?: Record<string, string>
) {
  return Response.json(
    { error },
    {
      status,
      headers: {
        "Cache-Control": "private, no-store",
        ...headers,
      },
    }
  );
}

function getHostname(host: string | null): string {
  if (!host) return "";

  try {
    return new URL(`http://${host.trim()}`).hostname
      .replace(/^\[|\]$/g, "")
      .toLowerCase();
  } catch {
    return "";
  }
}

function isLocalHostname(hostname: string): boolean {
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

function shouldApplyRateLimit(request: Request): boolean {
  if (process.env.VERCEL_ENV) {
    return process.env.VERCEL_ENV === "production";
  }

  if (process.env.NODE_ENV !== "production") {
    return false;
  }

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return !isLocalHostname(getHostname(host));
}

export function isAllowedBrowserRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const expectedHost = (
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    ""
  )
    .split(",")[0]
    .trim()
    .toLowerCase();

  if (origin) {
    if (!expectedHost) return false;

    try {
      if (new URL(origin).host.toLowerCase() !== expectedHost) {
        return false;
      }
    } catch {
      return false;
    }
  }

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return false;
  }

  return true;
}

function getRateLimitBucketHash(
  secret: string,
  namespace: string,
  value: string
): string {
  return createHmac("sha256", secret)
    .update(namespace)
    .update(":")
    .update(value)
    .digest("hex");
}

// In-memory rate limiter (fallback when Supabase is unavailable).
const rateLimitStore = new Map<string, number[]>();

// Klien service role untuk rate limit dipakai ulang agar tidak dibuat per request.
function makeRateLimitClient(supabaseUrl: string, secretKey: string) {
  return createSupabaseClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

let rateLimitClientCache: {
  url: string;
  key: string;
  client: ReturnType<typeof makeRateLimitClient>;
} | null = null;

function getRateLimitClient(supabaseUrl: string, secretKey: string) {
  if (
    rateLimitClientCache &&
    rateLimitClientCache.url === supabaseUrl &&
    rateLimitClientCache.key === secretKey
  ) {
    return rateLimitClientCache.client;
  }
  const client = makeRateLimitClient(supabaseUrl, secretKey);
  rateLimitClientCache = { url: supabaseUrl, key: secretKey, client };
  return client;
}

function checkInMemoryLimit(key: string, limit: number, windowSeconds: number): boolean {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const cutoff = now - windowMs;

  let timestamps = rateLimitStore.get(key);
  if (!timestamps) {
    timestamps = [];
    rateLimitStore.set(key, timestamps);
  }

  while (timestamps.length > 0 && timestamps[0] <= cutoff) {
    timestamps.shift();
  }

  if (timestamps.length >= limit) {
    return false;
  }

  timestamps.push(now);
  return true;
}

async function trySupabaseLimit(
  clientIp: string,
  namespace: string,
  limits: { perMinute: number; perHour: number }
): Promise<boolean | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey) return null;

  try {
    const client = getRateLimitClient(supabaseUrl, secretKey);

    const buckets = [
      {
        key: getRateLimitBucketHash(
          secretKey,
          `${namespace}:ip:minute`,
          clientIp
        ),
        limit: limits.perMinute,
        windowSeconds: 60,
      },
      {
        key: getRateLimitBucketHash(
          secretKey,
          `${namespace}:ip:hour`,
          clientIp
        ),
        limit: limits.perHour,
        windowSeconds: 3600,
      },
    ];

    const results = await Promise.all(
      buckets.map((bucket) =>
        client.rpc("fude_analytics_rate_limit", {
          p_bucket_key: bucket.key,
          p_limit: bucket.limit,
          p_window_seconds: bucket.windowSeconds,
        })
      )
    );

    if (results.some((result) => result.error)) return null; // Fallback to in-memory.
    if (results.some((result) => result.data !== true)) return false; // Rate limited.

    return true;
  } catch {
    return null; // Fallback to in-memory.
  }
}

/**
 * Same-origin check plus rate limit.
 * Uses Supabase when available, otherwise in-memory.
 * Fails open when client address is unavailable.
 */
export async function enforceApiRateLimit(
  request: Request,
  namespace: string,
  limits: { perMinute: number; perHour: number },
  options: { checkOrigin?: boolean } = {}
): Promise<Response | null> {
  if (options.checkOrigin !== false && !isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  if (!shouldApplyRateLimit(request)) return null;

  const forwardedIp = request.headers.get("x-forwarded-for");
  const clientIp = forwardedIp?.split(",")[0]?.trim();

  if (!clientIp || !isIP(clientIp)) {
    return null;
  }

  // Try Supabase global limiter first.
  const supabaseResult = await trySupabaseLimit(clientIp, namespace, limits);
  if (supabaseResult === false) {
    return jsonError(429, "RATE_LIMITED", { "Retry-After": "60" });
  }
  if (supabaseResult === true) {
    return null;
  }

  // Fallback to in-memory.
  const minuteKey = `${namespace}:ip:minute:${clientIp}`;
  const hourKey = `${namespace}:ip:hour:${clientIp}`;

  if (!checkInMemoryLimit(minuteKey, limits.perMinute, 60)) {
    return jsonError(429, "RATE_LIMITED", { "Retry-After": "60" });
  }

  if (!checkInMemoryLimit(hourKey, limits.perHour, 3600)) {
    return jsonError(429, "RATE_LIMITED", { "Retry-After": "3600" });
  }

  return null;
}

/** Same-origin check plus in-memory rate limit for AI routes. */
export async function enforceAiRateLimit(
  request: Request,
  namespace: string,
  limits: { perMinute: number; perHour: number }
): Promise<Response | null> {
  return enforceApiRateLimit(request, namespace, limits);
}

export async function readJsonBody(
  request: Request,
  maxBytes: number
): Promise<{ ok: true; body: unknown } | { ok: false; response: Response }> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isSafeInteger(contentLength) || contentLength < 0) {
      return { ok: false, response: jsonError(400, "INVALID_CONTENT_LENGTH") };
    }
    if (contentLength > maxBytes) {
      return { ok: false, response: jsonError(413, "PAYLOAD_TOO_LARGE") };
    }
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return { ok: false, response: jsonError(400, "INVALID_JSON") };
  }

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
        return { ok: false, response: jsonError(413, "PAYLOAD_TOO_LARGE") };
      }

      chunks.push(value);
    }
  } catch {
    return { ok: false, response: jsonError(400, "INVALID_JSON") };
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(body);
    return { ok: true, body: JSON.parse(text) };
  } catch {
    return { ok: false, response: jsonError(400, "INVALID_JSON") };
  }
}