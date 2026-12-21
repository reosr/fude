import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { createClient as createServiceSupabase } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createClient as createSessionSupabase } from "@/lib/supabase/server";

export const GOOGLE_OAUTH_COOKIE = "fude-google-oauth";
export const GOOGLE_OAUTH_COOKIE_PATH = "/api/auth/google";
export const GOOGLE_OAUTH_COOKIE_MAX_AGE = 600;

export type GoogleOAuthState = {
  state: string;
  verifier: string;
  popup: boolean;
};

export type GoogleOAuthConfig = {
  clientId: string;
  clientSecret: string;
  supabaseUrl: string;
  secretKey: string;
};

export type GoogleProfile = {
  email: string;
  name: string;
  picture: string;
  sub: string;
};

export function getGoogleOAuthConfig(): GoogleOAuthConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!clientId || !clientSecret || !supabaseUrl || !secretKey) {
    return null;
  }

  return { clientId, clientSecret, supabaseUrl, secretKey };
}

export function randomUrlSafeToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function createCodeChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function encodeOAuthState(value: GoogleOAuthState): string {
  return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

export function decodeOAuthState(raw: string | undefined): GoogleOAuthState | null {
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8")
    );

    if (!parsed || typeof parsed !== "object") return null;

    const value = parsed as Record<string, unknown>;
    if (
      typeof value.state !== "string" ||
      value.state.length === 0 ||
      typeof value.verifier !== "string" ||
      value.verifier.length === 0 ||
      typeof value.popup !== "boolean"
    ) {
      return null;
    }

    return {
      state: value.state,
      verifier: value.verifier,
      popup: value.popup,
    };
  } catch {
    return null;
  }
}

export function secureEquals(a: string, b: string): boolean {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function buildOAuthCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: GOOGLE_OAUTH_COOKIE_PATH,
    maxAge: GOOGLE_OAUTH_COOKIE_MAX_AGE,
  };
}

export function clearOAuthCookie(response: NextResponse, secure: boolean) {
  response.cookies.set(GOOGLE_OAUTH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: GOOGLE_OAUTH_COOKIE_PATH,
    maxAge: 0,
  });
}

export function decodeGoogleIdToken(idToken: string): Record<string, unknown> | null {
  const parts = idToken.split(".");
  if (parts.length !== 3) return null;

  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8")
    );
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function validateGoogleIdToken(
  payload: Record<string, unknown>,
  clientId: string
): GoogleProfile | null {
  const issuer = payload.iss;
  const issuerValid =
    issuer === "https://accounts.google.com" || issuer === "accounts.google.com";

  const audience = payload.aud;
  const audienceValid =
    audience === clientId ||
    (Array.isArray(audience) && audience.includes(clientId));

  const nowSeconds = Math.floor(Date.now() / 1000);
  const exp = payload.exp;
  const iat = payload.iat;
  const timeValid =
    typeof exp === "number" &&
    exp > nowSeconds &&
    (typeof iat !== "number" || iat <= nowSeconds + 300);

  const emailVerified =
    payload.email_verified === true || payload.email_verified === "true";

  const email =
    typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const sub = typeof payload.sub === "string" ? payload.sub : "";
  const name =
    typeof payload.name === "string"
      ? payload.name.trim().slice(0, 100)
      : typeof payload.given_name === "string"
        ? payload.given_name.trim().slice(0, 100)
        : "";
  const picture = typeof payload.picture === "string" ? payload.picture : "";

  if (
    !issuerValid ||
    !audienceValid ||
    !timeValid ||
    !emailVerified ||
    !email ||
    !email.includes("@") ||
    !sub
  ) {
    return null;
  }

  return { email, name, picture, sub };
}

/**
 * Creates a real Supabase session for the verified Google email.
 * Uses an admin magic-link token so existing Supabase users, RLS, sync, and
 * storage keep working without changing the rest of the app.
 */
export async function createSupabaseSessionForGoogleUser(
  config: GoogleOAuthConfig,
  profile: GoogleProfile
): Promise<boolean> {
  const admin = createServiceSupabase(config.supabaseUrl, config.secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const userData = {
    full_name: profile.name || undefined,
    name: profile.name || undefined,
    avatar_url: profile.picture || undefined,
    picture: profile.picture || undefined,
    google_sub: profile.sub,
    provider: "google",
  };

  let link = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: profile.email,
    options: { data: userData },
  });

  // Some projects disable public signups; the admin API can still create the
  // account explicitly, then generate the magic-link token again.
  if (link.error || !link.data?.properties?.hashed_token) {
    const created = await admin.auth.admin.createUser({
      email: profile.email,
      email_confirm: true,
      user_metadata: userData,
    });

    const alreadyExists =
      created.error &&
      /already|exists|registered/i.test(created.error.message);

    if (created.error && !alreadyExists) {
      console.error("[google-oauth] createUser failed:", created.error.message);
      return false;
    }

    link = await admin.auth.admin.generateLink({
      type: "magiclink",
      email: profile.email,
      options: { data: userData },
    });
  }

  const tokenHash = link.data?.properties?.hashed_token;
  if (link.error || !tokenHash) {
    console.error(
      "[google-oauth] generateLink failed:",
      link.error?.message ?? "missing hashed token"
    );
    return false;
  }

  const supabase = await createSessionSupabase();
  const { error: verifyError } = await supabase.auth.verifyOtp({
    type: "magiclink",
    token_hash: tokenHash,
  });

  if (verifyError) {
    console.error("[google-oauth] verifyOtp failed:", verifyError.message);
    return false;
  }

  return true;
}

export function buildGoogleAuthPopupResponse(
  origin: string,
  success: boolean
): NextResponse {
  const message = success
    ? "fude-google-auth-success"
    : "fude-google-auth-error";

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Login Fude</title>
</head>
<body>
  <p>${success ? "Login selesai. Jendela ini akan ditutup..." : "Login gagal. Jendela ini akan ditutup..."}</p>
  <script>
    (() => {
      const targetOrigin = ${JSON.stringify(origin)};
      const message = ${JSON.stringify(message)};
      let notified = false;

      try {
        const channel = new BroadcastChannel("fude-google-auth");
        channel.postMessage({ type: message });
        notified = true;
        window.setTimeout(() => channel.close(), 1000);
      } catch {
        // Browser lama memakai postMessage sebagai jalur cadangan.
      }

      try {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage({ type: message }, targetOrigin);
          notified = true;
        }
      } catch {
        // Hubungan opener dapat dibatasi oleh kebijakan isolasi browser.
      }

      if (!notified) {
        document.body.textContent =
          "Login selesai. Kembali ke tab Fude; jendela ini akan ditutup otomatis.";
      }

      window.setTimeout(() => window.close(), 250);
    })();
  </script>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
