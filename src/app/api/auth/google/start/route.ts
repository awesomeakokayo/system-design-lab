import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isSecureRequest } from "@/lib/auth";
import {
  appOrigin,
  buildGoogleAuthorizationUrl,
  createOAuthState,
  createPkcePair,
  getGoogleAuthConfig,
  GOOGLE_OAUTH_COOKIE_MAX_AGE,
  GOOGLE_OAUTH_COOKIE_PATH,
  GOOGLE_PKCE_COOKIE,
  GOOGLE_STATE_COOKIE,
  googleRedirectUri,
} from "@/lib/googleAuth";
import { checkRateLimit, clientKey } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = appOrigin(request);
  const fail = (code: string) => NextResponse.redirect(new URL(`/signin?error=${code}`, origin));

  const config = getGoogleAuthConfig();
  if (!config) return fail("google_not_configured");
  if (!checkRateLimit(`auth-google-start:${clientKey(request)}`, 30, 10 * 60_000).allowed) {
    return fail("google_rate_limited");
  }

  const state = createOAuthState();
  const { verifier, challenge } = createPkcePair();
  const secure = await isSecureRequest();
  const cookieStore = await cookies();
  const cookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: GOOGLE_OAUTH_COOKIE_PATH,
    maxAge: GOOGLE_OAUTH_COOKIE_MAX_AGE,
  };
  cookieStore.set(GOOGLE_STATE_COOKIE, state, cookieOptions);
  cookieStore.set(GOOGLE_PKCE_COOKIE, verifier, cookieOptions);

  return NextResponse.redirect(
    buildGoogleAuthorizationUrl({
      clientId: config.clientId,
      redirectUri: googleRedirectUri(request),
      state,
      codeChallenge: challenge,
    }),
  );
}
