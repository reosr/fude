import "server-only";

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";
import { requireAuthenticatedUser } from "@/lib/api-security";

const MAX_TEXT_LENGTH = 200;
const PER_MINUTE_LIMIT = 60;
const PER_HOUR_LIMIT = 900;

function jsonError(status: number, error: string, headers?: Record<string, string>) {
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

function isAllowedBrowserRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const expectedHost = (
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    ""
  ).split(",")[0].trim().toLowerCase();

  // Media requests may omit Origin. When it is present, it must match this host.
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

  // Modern browsers set this automatically and do not allow page scripts to override it.
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return false;
  }

  return true;
}

function getBucketKey(secret: string, namespace: string, value: string): string {
  return createHmac("sha256", secret)
    .update(namespace)
    .update(":")
    .update(value)
    .digest("hex");
}

function createRateLimitClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey) {
    throw new Error("TTS_RATE_LIMIT_CONFIG_MISSING");
  }

  return {
    secretKey,
    client: createSupabaseClient(supabaseUrl, secretKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }),
  };
}

async function enforceRateLimit(request: Request): Promise<Response | null> {
  if (!shouldApplyRateLimit(request)) return null;

  if (!isAllowedBrowserRequest(request)) {
    return jsonError(403, "ORIGIN_NOT_ALLOWED");
  }

  // Vercel overwrites x-forwarded-for at its edge. Never use client-controlled
  // alternate IP headers as the identity for a security limit.
  const forwardedIp = request.headers.get("x-forwarded-for");
  const clientIp = forwardedIp?.split(",")[0]?.trim();

  if (!clientIp || !isIP(clientIp)) {
    return jsonError(503, "TTS_CLIENT_ADDRESS_UNAVAILABLE");
  }

  try {
    const { client, secretKey } = createRateLimitClient();
    const buckets = [
      {
        key: getBucketKey(secretKey, "tts:ip:minute", clientIp),
        limit: PER_MINUTE_LIMIT,
        windowSeconds: 60,
      },
      {
        key: getBucketKey(secretKey, "tts:ip:hour", clientIp),
        limit: PER_HOUR_LIMIT,
        windowSeconds: 3600,
      },
    ];

    for (const bucket of buckets) {
      const { data: allowed, error } = await client.rpc(
        "fude_analytics_rate_limit",
        {
          p_bucket_key: bucket.key,
          p_limit: bucket.limit,
          p_window_seconds: bucket.windowSeconds,
        }
      );

      if (error || allowed !== true) {
        if (!error) {
          return jsonError(429, "TTS_RATE_LIMIT_EXCEEDED", {
            "Retry-After": String(bucket.windowSeconds),
          });
        }

        // Fail closed: do not call the upstream TTS provider if the
        // shared database rate limiter is unavailable.
        return jsonError(503, "TTS_RATE_LIMIT_UNAVAILABLE");
      }
    }

    return null;
  } catch {
    return jsonError(503, "TTS_RATE_LIMIT_UNAVAILABLE");
  }
}

/**
 * Proxy TTS: browser memanggil /api/tts?lang=ja&text=..., server yang mengambil
 * audio mp3 dari Google Translate. Cara ini menghindari pemblokiran referrer,
 * CSP, dan CORS yang membuat pemanggilan langsung dari browser sering gagal.
 */
export async function GET(request: NextRequest) {
  const text = (request.nextUrl.searchParams.get("text") ?? "").trim();
  const lang = request.nextUrl.searchParams.get("lang");

  if (!text || text.length > MAX_TEXT_LENGTH || (lang !== "ja" && lang !== "id")) {
    return jsonError(400, "BAD_REQUEST");
  }

  const authError = await requireAuthenticatedUser();
  if (authError) return authError;

  const limitResponse = await enforceRateLimit(request);
  if (limitResponse) return limitResponse;

  const params = new URLSearchParams({
    ie: "UTF-8",
    client: "tw-ob",
    tl: lang,
    q: text,
  });

  try {
    const upstream = await fetch(
      "https://translate.google.com/translate_tts?" + params.toString(),
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
          Referer: "https://translate.google.com/",
        },
        signal: AbortSignal.timeout(8000),
      }
    );

    const contentType = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok || !contentType.startsWith("audio")) {
      return new Response("Upstream error", {
        status: 502,
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    const audio = await upstream.arrayBuffer();
    return new Response(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400, s-maxage=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Upstream error", {
      status: 502,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
}
