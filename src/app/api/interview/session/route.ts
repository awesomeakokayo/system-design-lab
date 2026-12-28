import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { FINAL_ASSESSMENT, INTERVIEW_SCENARIO_BY_ID } from "@/content";
import { one, withTransaction } from "@/lib/db";
import { deterministicSummary, evaluateInterview, toEvaluable } from "@/lib/interview";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  sessionId: z.string().uuid(),
  action: z.enum(["save", "complete", "abandon"]),
  currentStep: z.number().int().min(0).max(40).optional(),
  answers: z.record(z.string(), z.string().max(7000)).optional(),
  followUps: z.array(z.object({ stageId: z.string().max(80), question: z.string().max(800), answer: z.string().max(3000) })).max(60).optional(),
});

type SessionRow = {
  id: string;
  scenario_id: string;
  mode: string;
  status: string;
  current_step: number;
  state: { answers?: Record<string, string>; hintsUsed?: Record<string, number>; followUps?: unknown[]; isFinal?: boolean };
  started_at: Date;
  completed_at: Date | null;
  duration_seconds: number;
};

function scenarioFor(id: string) {
  if (id === FINAL_ASSESSMENT.id) return FINAL_ASSESSMENT;
  return INTERVIEW_SCENARIO_BY_ID[id] ?? null;
}

function cleanAnswers(scenario: { stages: { id: string }[] }, incoming: Record<string, string> | undefined, existing: Record<string, string>): Record<string, string> {
  const allowed = new Set(scenario.stages.map((s) => s.id));
  const merged: Record<string, string> = {};
  for (const [key, value] of Object.entries(existing ?? {})) {
    if (allowed.has(key)) merged[key] = String(value).slice(0, 7000);
  }
  for (const [key, value] of Object.entries(incoming ?? {})) {
    if (allowed.has(key)) merged[key] = value.slice(0, 7000);
  }
  return merged;
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "interview-session", 240, 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const session = await one<SessionRow>(
      `SELECT id, scenario_id, mode, status, current_step, state, started_at, completed_at, duration_seconds
       FROM interview_sessions WHERE id = $1 AND user_id = $2`,
      [body.sessionId, user.id],
    );
    if (!session) throw new HttpError(404, "Interview session not found.", "session_not_found");
    const scenario = scenarioFor(session.scenario_id);
    if (!scenario) throw new HttpError(404, "Interview scenario not found.", "scenario_not_found");

    if (session.status === "completed") {
      const assessment = await one<{ id: string }>(
        "SELECT id FROM interview_assessments WHERE session_id = $1 AND user_id = $2 ORDER BY created_at DESC LIMIT 1",
        [session.id, user.id],
      );
      return Response.json({ sessionId: session.id, status: "completed", assessmentId: assessment?.id ?? null, alreadyCompleted: true });
    }

    if (body.action === "abandon") {
      await withTransaction(async (client) => {
        await client.query(
          `UPDATE interview_sessions SET status = 'abandoned', updated_at = now(), completed_at = now(),
             duration_seconds = GREATEST(0, EXTRACT(EPOCH FROM (now() - started_at))::int)
           WHERE id = $1 AND user_id = $2`,
          [session.id, user.id],
        );
      });
      return Response.json({ sessionId: session.id, status: "abandoned" });
    }

    const answers = cleanAnswers(scenario, body.answers, session.state.answers ?? {});
    const nextState = {
      ...session.state,
      answers,
      currentStep: body.currentStep ?? session.current_step,
      followUps: body.followUps ?? session.state.followUps ?? [],
    };

    if (body.action === "save") {
      await withTransaction(async (client) => {
        await client.query(
          `UPDATE interview_sessions SET state = $3, current_step = $4, updated_at = now() WHERE id = $1 AND user_id = $2 AND status = 'in_progress'`,
          [session.id, user.id, JSON.stringify(nextState), nextState.currentStep],
        );
      });
      return Response.json({ sessionId: session.id, status: "in_progress", saved: true });
    }

    // Complete and score.
    const evaluation = evaluateInterview(toEvaluable(scenario), answers);
    const summary = deterministicSummary(scenario.title, evaluation);
    const feedback = {
      summary,
      stageFeedback: evaluation.stageEvaluations.map((stage) => {
        const definition = scenario.stages.find((s) => s.id === stage.stageId)!;
        return {
          ...stage,
          expertAnswer: definition.expertAnswer,
          coaching: definition.coaching,
          hint: definition.hint,
        };
      }),
      strengths: evaluation.strengths,
      gaps: evaluation.gaps,
      unscoredCompetencies: evaluation.unscoredCompetencies,
      source: "deterministic",
    };

    const assessmentId = await withTransaction(async (client) => {
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO interview_assessments (session_id, user_id, scenario_id, competency_scores, overall_score, level, feedback, source)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'deterministic') RETURNING id`,
        [
          session.id,
          user.id,
          session.scenario_id,
          JSON.stringify(evaluation.competencies),
          evaluation.overallScore,
          evaluation.levelLabel,
          JSON.stringify(feedback),
        ],
      );
      await client.query(
        `UPDATE interview_sessions SET status = 'completed', state = $3, current_step = $4, updated_at = now(), completed_at = now(),
           duration_seconds = GREATEST(0, EXTRACT(EPOCH FROM (now() - started_at))::int)
         WHERE id = $1 AND user_id = $2`,
        [session.id, user.id, JSON.stringify(nextState), nextState.currentStep],
      );
      return inserted.rows[0].id;
    });

    return Response.json({ sessionId: session.id, status: "completed", assessmentId, evaluation, summary, feedback });
  } catch (error) {
    return jsonError(error);
  }
}
