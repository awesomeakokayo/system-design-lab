import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSession,
  endCurrentSession,
  getCurrentUser,
  isSecureRequest,
  mergeGuestIntoAccount,
  normalizeEmail,
} from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import {
  appOrigin,
  getGoogleAuthConfig,
  googleRedirectUri,
  GOOGLE_OAUTH_COOKIE_PATH,
  GOOGLE_PKCE_COOKIE,
  GOOGLE_STATE_COOKIE,
  safeEqualText,
} from "@/lib/googleAuth";
import { checkRateLimit, clientKey } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type GoogleUserInfo = {
  sub?: unknown;
  email?: unknown;
  email_verified?: unknown;
  name?: unknown;
};

type AccountTarget = {
  id: string;
  google_sub: string | null;
  onboarding_completed: boolean;
};

type GoogleProfile = { sub: string; email: string; name: string };

type Outcome =
  | { kind: "ok"; userId: string; onboardingCompleted: boolean; rotate: boolean }
  | { kind: "error"; code: string };

async function exchangeCode(options: {
  code: string;
  verifier: string;
  redirectUri: string;
  clientId: string;
  clientSecret: string;
}): Promise<string | null> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: options.code,
      client_id: options.clientId,
      client_secret: options.clientSecret,
      redirect_uri: options.redirectUri,
      grant_type: "authorization_code",
      code_verifier: options.verifier,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    console.error(`[auth] google token exchange failed with status ${response.status}`);
    return null;
  }
  const data = (await response.json().catch(() => null)) as { access_token?: unknown } | null;
  return typeof data?.access_token === "string" && data.access_token ? data.access_token : null;
}

async function fetchGoogleProfile(accessToken: string): Promise<GoogleProfile | null> {
  const response = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) return null;
  const info = (await response.json().catch(() => null)) as GoogleUserInfo | null;
  const sub = typeof info?.sub === "string" ? info.sub.trim() : "";
  const email = typeof info?.email === "string" ? normalizeEmail(info.email) : "";
  const name = typeof info?.name === "string" ? info.name.trim().slice(0, 80) : "";
  if (!sub || sub.length > 255 || !email || email.length > 254 || info?.email_verified !== true) return null;
  return { sub, email, name };
}

export async function GET(request: Request) {
  const origin = appOrigin(request);
  const fail = (code: string) => NextResponse.redirect(new URL(`/signin?error=${code}`, origin));

  const config = getGoogleAuthConfig();
  if (!config) return fail("google_not_configured");

  const url = new URL(request.url);
  const cookieStore = await cookies();
  const expectedState = cookieStore.get(GOOGLE_STATE_COOKIE)?.value ?? "";
  const verifier = cookieStore.get(GOOGLE_PKCE_COOKIE)?.value ?? "";
  const secure = await isSecureRequest();
  const clearOptions = { httpOnly: true, sameSite: "lax" as const, secure, path: GOOGLE_OAUTH_COOKIE_PATH, maxAge: 0 };
  cookieStore.set(GOOGLE_STATE_COOKIE, "", clearOptions);
  cookieStore.set(GOOGLE_PKCE_COOKIE, "", clearOptions);

  if (!checkRateLimit(`auth-google-callback:${clientKey(request)}`, 40, 10 * 60_000).allowed) {
    return fail("google_rate_limited");
  }
  const googleError = url.searchParams.get("error");
  if (googleError) return fail(googleError === "access_denied" ? "google_cancelled" : "google_failed");

  const code = url.searchParams.get("code") ?? "";
  const state = url.searchParams.get("state") ?? "";
  if (!code || !state || !expectedState || !verifier || !safeEqualText(state, expectedState)) {
    return fail("google_state");
  }

  try {
    const accessToken = await exchangeCode({
      code,
      verifier,
      redirectUri: googleRedirectUri(request),
      clientId: config.clientId,
      clientSecret: config.clientSecret,
    });
    if (!accessToken) return fail("google_failed");
    const profile = await fetchGoogleProfile(accessToken);
    if (!profile) return fail("google_email_unverified");

    const current = await getCurrentUser();

    const outcome = await withTransaction(async (client): Promise<Outcome> => {
      // 1. Returning Google user: match on the stable Google subject id.
      let target = (
        await client.query<AccountTarget>(
          `SELECT u.id, u.google_sub, p.onboarding_completed
           FROM users u JOIN profiles p ON p.user_id = u.id
           WHERE u.google_sub = $1
           FOR UPDATE OF u`,
          [profile.sub],
        )
      ).rows[0];

      // 2. Existing account with the same verified Google email: link Google to it.
      if (!target) {
        const byEmail = (
          await client.query<AccountTarget>(
            `SELECT u.id, u.google_sub, p.onboarding_completed
             FROM users u JOIN profiles p ON p.user_id = u.id
             WHERE lower(u.email) = $1 AND u.is_guest = false
             FOR UPDATE OF u`,
            [profile.email],
          )
        ).rows[0];
        if (byEmail) {
          if (byEmail.google_sub && byEmail.google_sub !== profile.sub) {
            return { kind: "error", code: "google_conflict" };
          }
          if (!byEmail.google_sub) {
            await client.query(
              `UPDATE users SET google_sub = $1, name = COALESCE(NULLIF(btrim(name), ''), $2), updated_at = now() WHERE id = $3`,
              [profile.sub, profile.name || null, byEmail.id],
            );
          }
          target = byEmail;
        }
      }

      // 3. Guest upgrading in place keeps the same user id, so every progress row survives.
      if (!target && current?.isGuest) {
        await client.query(
          `UPDATE users
           SET email = $1, name = COALESCE(NULLIF(btrim(name), ''), $2), google_sub = $3, is_guest = false, updated_at = now()
           WHERE id = $4`,
          [profile.email, profile.name || null, profile.sub, current.id],
        );
        return { kind: "ok", userId: current.id, onboardingCompleted: current.profile.onboarding_completed, rotate: true };
      }

      // 4. Brand-new account created from the Google profile (no password hash).
      if (!target) {
        const inserted = await client.query<{ id: string }>(
          `INSERT INTO users (email, name, password_hash, is_guest, google_sub)
           VALUES ($1, $2, NULL, false, $3) RETURNING id`,
          [profile.email, profile.name || null, profile.sub],
        );
        const userId = inserted.rows[0].id;
        await client.query("INSERT INTO profiles (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING", [userId]);
        return { kind: "ok", userId, onboardingCompleted: false, rotate: Boolean(current && !current.isGuest) };
      }

      // 5. Existing account, different browser session: merge guest work or switch accounts.
      let mergedGuest = false;
      if (current && current.id !== target.id) {
        if (current.isGuest) {
          await client.query("DELETE FROM sessions WHERE user_id = $1", [target.id]);
          await mergeGuestIntoAccount(client, current.id, target.id);
          mergedGuest = true;
        }
      }
      return {
        kind: "ok",
        userId: target.id,
        onboardingCompleted: target.onboarding_completed,
        rotate: Boolean(current && (!current.isGuest || mergedGuest)),
      };
    });

    if (outcome.kind === "error") return fail(outcome.code);

    // Rotate the session token on privilege change (guest upgrade) or account switch.
    if (outcome.rotate) await endCurrentSession();
    await createSession(outcome.userId);
    return NextResponse.redirect(new URL(outcome.onboardingCompleted ? "/dashboard" : "/onboarding", origin));
  } catch (error) {
    console.error("[auth] google sign-in failed:", error instanceof Error ? error.message : error);
    return fail("google_failed");
  }
}
