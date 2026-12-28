import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { withTransaction } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({ confirm: z.literal("RESET") });

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "profile-reset", 5, 60 * 60_000);
    const user = await requireUser();
    schema.parse(await readJson(request));
    await withTransaction(async (client) => {
      for (const table of [
        "lesson_progress",
        "quiz_attempts",
        "concept_mastery",
        "review_schedule",
        "review_history",
        "simulation_attempts",
        "interview_assessments",
        "interview_sessions",
      ]) {
        await client.query(`DELETE FROM ${table} WHERE user_id = $1`, [user.id]);
      }
      await client.query("UPDATE ai_usage_events SET user_id = NULL WHERE user_id = $1", [user.id]);
      await client.query(
        `UPDATE profiles SET
           experience_level = NULL, diagnostic_score = NULL, diagnostic_total = NULL, starting_level = NULL,
           goal = NULL, onboarding_completed = false, onboarding_answers = '{}'::jsonb,
           preferences = '{}'::jsonb, updated_at = now()
         WHERE user_id = $1`,
        [user.id],
      );
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
