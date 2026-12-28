import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { assertAiBudget, callAi, clip, parseStructuredFeedback } from "@/lib/ai";
import { assertSameOrigin, jsonError, readJson } from "@/lib/http";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("followup"),
    scenarioTitle: z.string().trim().min(1).max(160),
    stagePrompt: z.string().trim().min(1).max(1500),
    learnerAnswer: z.string().trim().min(2).max(4000),
    candidateProbes: z.array(z.string().trim().min(1).max(400)).min(1).max(4),
    history: z.array(z.object({ role: z.enum(["interviewer", "candidate"]), text: z.string().max(1500) })).max(8).optional(),
  }),
  z.object({
    action: z.literal("feedback"),
    scenarioTitle: z.string().trim().min(1).max(160),
    stageTitle: z.string().trim().min(1).max(160),
    stagePrompt: z.string().trim().min(1).max(1500),
    learnerAnswer: z.string().trim().min(20).max(5000),
    referencePoints: z.array(z.string().trim().min(1).max(450)).min(1).max(8),
  }),
]);

const FOLLOWUP_SYSTEM = `You are a system design interviewer in a mock interview. Ask exactly ONE concise follow-up question that probes the learner's stated decision. Prefer the supplied candidate probes when they fit; you may adapt one to the learner's answer. Rules:
- Do not answer the question or teach the concept in this turn.
- Do not assert new technical facts, numbers, vendor prices, or claims that are not in the supplied material.
- Do not repeat a question that was already asked in the history.
- If the learner's answer is empty, vague, or off-topic, ask them to make a specific decision and name a trade-off.
- Keep the reply under 45 words. Return only the question, no preamble or markdown.`;

const FEEDBACK_SYSTEM = `You are a rigorous but encouraging system design interviewer. Evaluate the learner's answer ONLY against the supplied reference points and stage prompt. Do not reward jargon or confident tone without correct reasoning. Do not invent facts, vendor prices, or citations. If an important claim is not covered by the reference points, do not grade it as required. Return ONLY valid JSON:
{"summary": string, "strengths": string[], "gaps": string[], "nextStep": string, "score": number}
score is 0-100 for coverage and correctness of reasoning. At most 4 short strengths and 4 short gaps. No markdown fences.`;

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const config = await assertAiBudget(user.id);

    if (body.action === "followup") {
      const history = (body.history ?? []).map((h) => `${h.role === "interviewer" ? "Interviewer" : "Candidate"}: ${clip(h.text, 700)}`).join("\n");
      const userPrompt = [
        `Scenario: ${body.scenarioTitle}`,
        `Current stage question: ${clip(body.stagePrompt, 1200)}`,
        history ? `\nRecent exchange:\n${history}` : "",
        "\nCandidate's latest answer:",
        clip(body.learnerAnswer, 3500),
        "\nCandidate probes you may use (choose or adapt one):",
        ...body.candidateProbes.map((p, i) => `${i + 1}. ${p}`),
        "\nWrite the single follow-up question now.",
      ].join("\n");
      const result = await callAi({ userId: user.id, feature: "interview:followup", system: FOLLOWUP_SYSTEM, user: userPrompt, maxOutputTokens: 220, config });
      return Response.json({
        source: "ai",
        reply: result.text.replace(/^["']|["']$/g, "").slice(0, 700),
        meta: { provider: result.provider, model: result.model, latencyMs: result.latencyMs, estimatedCost: result.estimatedCost, currency: result.currency },
      });
    }

    const userPrompt = [
      `Scenario: ${body.scenarioTitle}`,
      `Stage: ${body.stageTitle}`,
      `Question: ${clip(body.stagePrompt, 1200)}`,
      "\nREFERENCE POINTS (verified course material):",
      ...body.referencePoints.map((p, i) => `${i + 1}. ${clip(p, 400)}`),
      "\nLEARNER ANSWER:",
      clip(body.learnerAnswer, 4500),
    ].join("\n");
    const result = await callAi({ userId: user.id, feature: "interview:feedback", system: FEEDBACK_SYSTEM, user: userPrompt, maxOutputTokens: 650, config });
    const parsed = parseStructuredFeedback(result.text);
    const feedback = parsed ?? {
      summary: clip(result.text, 1000),
      strengths: ["The interviewer returned prose instead of structured sections; read the summary above."],
      gaps: [],
      nextStep: "Compare your answer with the verified reference reasoning for this stage.",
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
