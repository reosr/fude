import { NextResponse, type NextRequest } from "next/server";
import {
  GOOGLE_OAUTH_COOKIE,
  buildGoogleAuthPopupResponse,
  clearOAuthCookie,
  createSupabaseSessionForGoogleUser,
  decodeGoogleIdToken,
  decodeOAuthState,
  getGoogleOAuthConfig,
  secureEquals,
  validateGoogleIdToken,
} from "@/lib/server/google-oauth";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const secureCookie = url.protocol === "https:";
  const stored = decodeOAuthState(request.cookies.get(GOOGLE_OAUTH_COOKIE)?.value);
  const popup = stored?.popup === true;

  const fail = () => {
    const response = popup
      ? buildGoogleAuthPopupResponse(url.origin, false)
      : NextResponse.redirect(new URL("/?auth_error=google", request.url));
    clearOAuthCookie(response, secureCookie);
    return response;
  };

  const config = getGoogleOAuthConfig();
  if (!config) return fail();

  if (url.searchParams.get("error")) return fail();

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (!code || !state || !stored || !secureEquals(state, stored.state)) {
    return fail();
  }

  let idToken = "";

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: config.clientId,
        client_secret: config.clientSecret,
        redirect_uri: new URL("/api/auth/google/callback", request.url).toString(),
        grant_type: "authorization_code",
        code_verifier: stored.verifier,
      }),
      cache: "no-store",
    });

    if (!tokenResponse.ok) {
      console.error("[google-oauth] token exchange failed:", tokenResponse.status);
      return fail();
    }

    const tokenData = (await tokenResponse.json()) as { id_token?: unknown };
    if (typeof tokenData.id_token !== "string") return fail();
    idToken = tokenData.id_token;
  } catch (error) {
    console.error(
      "[google-oauth] token exchange error:",
      error instanceof Error ? error.message : "unknown"
    );
    return fail();
  }

  const payload = decodeGoogleIdToken(idToken);
  const profile = payload ? validateGoogleIdToken(payload, config.clientId) : null;

  if (!profile) return fail();

  const sessionCreated = await createSupabaseSessionForGoogleUser(
    config,
    profile
  );

  if (!sessionCreated) return fail();

  const response = popup
    ? buildGoogleAuthPopupResponse(url.origin, true)
    : NextResponse.redirect(new URL("/profil", request.url));
  clearOAuthCookie(response, secureCookie);
  return response;
}
