import { NextResponse, type NextRequest } from "next/server";
import {
  GOOGLE_OAUTH_COOKIE,
  buildOAuthCookieOptions,
  createCodeChallenge,
  encodeOAuthState,
  getGoogleOAuthConfig,
  randomUrlSafeToken,
} from "@/lib/server/google-oauth";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const config = getGoogleOAuthConfig();

  if (!config) {
    console.error("[google-oauth] GOOGLE_CLIENT_ID/SECRET belum diatur.");
    return NextResponse.redirect(new URL("/?auth_error=google", request.url));
  }

  const state = randomUrlSafeToken(32);
  const verifier = randomUrlSafeToken(48);
  const popup = url.searchParams.get("popup") === "1";
  const redirectUri = new URL("/api/auth/google/callback", request.url).toString();

  const authorizeUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorizeUrl.searchParams.set("client_id", config.clientId);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", "openid email profile");
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("code_challenge", createCodeChallenge(verifier));
  authorizeUrl.searchParams.set("code_challenge_method", "S256");
  authorizeUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(
    GOOGLE_OAUTH_COOKIE,
    encodeOAuthState({ state, verifier, popup }),
    buildOAuthCookieOptions(url.protocol === "https:")
  );

  return response;
}
