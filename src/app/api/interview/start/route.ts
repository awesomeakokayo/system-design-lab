import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { FINAL_ASSESSMENT, INTERVIEW_SCENARIO_BY_ID } from "@/content";
import { one, query } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  scenarioId: z.string().min(1).max(80),
  mode: z.enum(["untimed", "guided", "timed", "weakness"]),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "interview-start", 30, 10 * 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const isFinal = body.scenarioId === FINAL_ASSESSMENT.id;
    const scenario = isFinal ? FINAL_ASSESSMENT : INTERVIEW_SCENARIO_BY_ID[body.scenarioId];
    if (!scenario) throw new HttpError(404, "Interview scenario not found.", "scenario_not_found");
    const mode = isFinal ? "timed" : body.mode;

    // Abandon earlier unfinished attempts of the same kind so "in progress" stays meaningful.
    await query(
      `UPDATE interview_sessions SET status = 'abandoned', updated_at = now(), completed_at = COALESCE(completed_at, now())
       WHERE user_id = $1 AND scenario_id = $2 AND mode = $3 AND status = 'in_progress'`,
      [user.id, body.scenarioId, mode],
    );
    const session = await one<{ id: string }>(
      `INSERT INTO interview_sessions (user_id, scenario_id, mode, state)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [user.id, body.scenarioId, mode, JSON.stringify({ answers: {}, currentStep: 0, hintsUsed: {}, isFinal })],
    );
    return Response.json({ sessionId: session!.id, scenarioId: body.scenarioId, mode, isFinal }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
