import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { FINAL_ASSESSMENT, INTERVIEW_SCENARIO_BY_ID } from "@/content";
import { one } from "@/lib/db";
import { assertAiBudget, callAi, clip, parseStructuredFeedback } from "@/lib/ai";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.object({ sessionId: z.string().uuid() });

const SYSTEM = `You are a rigorous but constructive system design interviewer reviewing a completed mock interview. You will receive the scenario, each stage's verified reference points and expert reasoning, and the candidate's saved answers. Evaluate reasoning quality, not vocabulary or length. Do not invent technical facts, vendor prices, or citations. If the candidate claims something not covered by the reference material, do not treat it as required; mention only clearly incorrect claims you are confident about. Return ONLY valid JSON with keys:
{"summary": string, "strengths": string[], "gaps": string[], "nextStep": string, "score": number}
score is 0-100 and should roughly track coverage of the reference reasoning across stages. At most 4 short strengths and 4 short gaps. No markdown fences.`;

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "interview-ai-feedback", 12, 10 * 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const session = await one<{ id: string; scenario_id: string; status: string; state: { answers?: Record<string, string> } }>(
      "SELECT id, scenario_id, status, state FROM interview_sessions WHERE id = $1 AND user_id = $2",
      [body.sessionId, user.id],
    );
    if (!session) throw new HttpError(404, "Interview session not found.", "session_not_found");
    if (session.status !== "completed") throw new HttpError(409, "Finish the interview before requesting an AI review.", "not_completed");
    const scenario = session.scenario_id === FINAL_ASSESSMENT.id ? FINAL_ASSESSMENT : INTERVIEW_SCENARIO_BY_ID[session.scenario_id];
    if (!scenario) throw new HttpError(404, "Scenario not found.", "scenario_not_found");
    const config = await assertAiBudget(user.id);
    const answers = session.state?.answers ?? {};
    const sections = scenario.stages.map((stage, index) => {
      const answer = (answers[stage.id] ?? "").trim();
      return [
        `STAGE ${index + 1}: ${stage.title} (competency: ${stage.competency})`,
        `Question: ${clip(stage.prompt, 550)}`,
        `Expected reasoning points: ${stage.expectedPoints.map((p) => p.label).join("; ")}`,
        `Reference reasoning: ${clip(stage.expertAnswer, 700)}`,
        `Candidate answer: ${answer ? clip(answer, 800) : "[unanswered]"}`,
      ].join("\n");
    });
    const userPrompt = [
      `Scenario: ${scenario.title}`,
      clip(scenario.prompt, 1000),
      "",
      ...sections.flatMap((section) => [section, ""]),
      "Produce the structured review now.",
    ].join("\n");
    const result = await callAi({ userId: user.id, feature: "interview:ai-review", system: SYSTEM, user: userPrompt, maxOutputTokens: 800, config });
    const parsed = parseStructuredFeedback(result.text);
    const feedback = parsed ?? {
      summary: clip(result.text, 1100),
      strengths: ["The reviewer returned prose instead of structured sections; read the summary above."],
      gaps: [],
      nextStep: "Compare your stage answers with the reference reasoning in this report.",
    };
    return Response.json({
      source: "ai",
      feedback,
      structured: Boolean(parsed),
      meta: { provider: result.provider, model: result.model, latencyMs: result.latencyMs, estimatedCost: result.estimatedCost, currency: result.currency },
    });
  } catch (error) {
    return jsonError(error);
  }
}
