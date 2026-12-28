import { z } from "zod";
import {
  createSession,
  endCurrentSession,
  getCurrentUser,
  mergeGuestIntoAccount,
  normalizeEmail,
  verifyPassword,
} from "@/lib/auth";
import { one, withTransaction } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().trim().max(254),
  password: z.string().min(1).max(200),
});

type AccountRow = {
  id: string;
  email: string;
  name: string | null;
  is_guest: boolean;
  password_hash: string;
};

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "auth-signin", 20, 15 * 60_000);
    const body = schema.parse(await readJson(request));
    const email = normalizeEmail(body.email);
    requireRateLimit(request, `auth-signin-account:${email}`, 8, 15 * 60_000);
    const account = await one<AccountRow>(
      "SELECT id, email, name, is_guest, password_hash FROM users WHERE lower(email) = $1 AND is_guest = false",
      [email],
    );
    const valid = account ? await verifyPassword(body.password, account.password_hash) : false;
    if (!account || !valid) {
      throw new HttpError(401, "Email or password is incorrect.", "invalid_credentials");
    }

    const current = await getCurrentUser();
    if (current && current.id !== account.id) {
      if (current.isGuest) {
        await withTransaction(async (client) => {
          await client.query("DELETE FROM sessions WHERE user_id = $1", [account.id]);
          await mergeGuestIntoAccount(client, current.id, account.id);
        });
      } else {
        await endCurrentSession();
      }
    }
    await createSession(account.id);
    return Response.json({ user: { id: account.id, name: account.name, email: account.email, isGuest: false } });
  } catch (error) {
    return jsonError(error);
  }
}
