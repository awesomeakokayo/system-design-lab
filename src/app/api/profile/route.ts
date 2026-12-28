import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { LESSON_BY_ID } from "@/content";
import { one, withTransaction } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  goal: z.enum(["interview", "backend", "ai", "all"]).optional(),
  experience: z.enum(["student", "early", "mid", "senior"]).optional(),
  dailyMinutes: z.number().int().min(15).max(120).optional(),
  startLessonId: z.string().max(40).optional(),
});

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "profile-update", 40, 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    if (body.startLessonId && !LESSON_BY_ID[body.startLessonId]) {
      throw new HttpError(400, "That starting lesson does not exist.", "invalid_start_lesson");
    }
    await withTransaction(async (client) => {
      if (body.name) {
        await client.query("UPDATE users SET name = $2, updated_at = now() WHERE id = $1", [user.id, body.name]);
      }
      const current = await client.query<{ preferences: Record<string, unknown> }>(
        "SELECT preferences FROM profiles WHERE user_id = $1 FOR UPDATE",
        [user.id],
      );
      const preferences = {
        ...(current.rows[0]?.preferences ?? {}),
        ...(body.startLessonId ? { startLessonId: body.startLessonId } : {}),
      };
      await client.query(
        `UPDATE profiles SET
           goal = COALESCE($2, goal),
           experience_level = COALESCE($3, experience_level),
           daily_minutes = COALESCE($4, daily_minutes),
           preferences = $5,
           updated_at = now()
         WHERE user_id = $1`,
        [user.id, body.goal ?? null, body.experience ?? null, body.dailyMinutes ?? null, JSON.stringify(preferences)],
      );
    });
    const updated = await one<{ name: string | null; goal: string | null; daily_minutes: number; preferences: Record<string, unknown> }>(
      `SELECT u.name, p.goal, p.daily_minutes, p.preferences FROM users u JOIN profiles p ON p.user_id = u.id WHERE u.id = $1`,
      [user.id],
    );
    return Response.json({ profile: updated });
  } catch (error) {
    return jsonError(error);
  }
}
