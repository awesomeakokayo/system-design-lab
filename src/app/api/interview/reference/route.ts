import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { FINAL_ASSESSMENT, INTERVIEW_SCENARIO_BY_ID } from "@/content";
import { one } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({ sessionId: z.string().uuid(), stageId: z.string().min(1).max(80) });

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "interview-reference", 80, 10 * 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const session = await one<{ id: string; scenario_id: string; mode: string; status: string; state: { answers?: Record<string, string> } }>(
      "SELECT id, scenario_id, mode, status, state FROM interview_sessions WHERE id = $1 AND user_id = $2",
      [body.sessionId, user.id],
    );
    if (!session) throw new HttpError(404, "Interview session not found.", "session_not_found");
    const scenario = session.scenario_id === FINAL_ASSESSMENT.id ? FINAL_ASSESSMENT : INTERVIEW_SCENARIO_BY_ID[session.scenario_id];
    if (!scenario) throw new HttpError(404, "Scenario not found.", "scenario_not_found");
    const stage = scenario.stages.find((s) => s.id === body.stageId);
    if (!stage) throw new HttpError(404, "Stage not found.", "stage_not_found");

    if (session.status !== "completed" && session.mode !== "untimed") {
      throw new HttpError(403, "Reference reasoning is available after the interview or in untimed practice mode.", "reference_locked");
    }
    if (session.status !== "completed") {
      const answer = (session.state?.answers?.[body.stageId] ?? "").trim();
      if (answer.length < 30) {
        throw new HttpError(403, "Write and save a substantive answer to this stage before revealing the expert reasoning.", "answer_required");
      }
    }
    return Response.json({ hint: stage.hint, expertAnswer: stage.expertAnswer, coaching: stage.coaching });
  } catch (error) {
    return jsonError(error);
  }
}
