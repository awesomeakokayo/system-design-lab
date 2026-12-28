import { z } from "zod";
import { createSession, createUser, getCurrentUser, publicUser } from "@/lib/auth";
import { assertSameOrigin, jsonError, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({}).strict();

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "auth-guest", 20, 10 * 60_000);
    const raw = await request.text();
    if (raw.trim()) {
      const parsed = JSON.parse(raw);
      schema.parse(parsed);
    }
    const existing = await getCurrentUser();
    if (existing) {
      return Response.json({ user: publicUser(existing), created: false });
    }
    const user = await createUser({ isGuest: true });
    await createSession(user.id);
    return Response.json({ user: publicUser(user), created: true }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
