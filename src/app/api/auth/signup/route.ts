import { z } from "zod";
import { createSession, createUser, endCurrentSession, getCurrentUser, hashPassword, normalizeEmail, publicUser, validatePassword } from "@/lib/auth";
import { query } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email: z.string().trim().max(254).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."),
  password: z.string().min(8).max(200),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "auth-signup", 10, 15 * 60_000);
    const body = schema.parse(await readJson(request));
    validatePassword(body.password);
    const email = normalizeEmail(body.email);
    const current = await getCurrentUser();
    const existing = await query<{ id: string }>("SELECT id FROM users WHERE lower(email) = $1", [email]);
    if (existing.rows.length > 0) {
      throw new HttpError(409, "An account with that email already exists. Sign in instead — your guest progress will be merged.", "email_in_use");
    }

    const passwordHash = await hashPassword(body.password);

    if (current?.isGuest) {
      // Upgrade in place: the user id stays the same, so every progress row and review schedule is preserved.
      await query(
        `UPDATE users SET email = $1, name = $2, password_hash = $3, is_guest = false, updated_at = now() WHERE id = $4`,
        [email, body.name, passwordHash, current.id],
      );
      // Rotate the session token on privilege change (guest → account) to prevent fixation.
      await endCurrentSession();
      await createSession(current.id);
      return Response.json({ user: { ...publicUser(current), name: body.name, email, isGuest: false }, upgraded: true });
    }

    if (current && !current.isGuest) {
      throw new HttpError(409, "You are already signed in. Sign out before creating another account.", "already_signed_in");
    }

    const user = await createUser({ email, name: body.name, passwordHash, isGuest: false });
    await createSession(user.id);
    return Response.json({ user: publicUser(user), upgraded: false }, { status: 201 });
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "23505") {
      return jsonError(new HttpError(409, "An account with that email already exists.", "email_in_use"));
    }
    return jsonError(error);
  }
}
