import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { assertAiBudget, callAi, clip, parseStructuredFeedback } from "@/lib/ai";
import { assertSameOrigin, jsonError, readJson } from "@/lib/http";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.object({
  kind: z.enum(["teach_back", "interview_answer", "case_stage"]),
  title: z.string().trim().min(1).max(200),
  context: z.string().trim().min(1).max(3500),
  learnerAnswer: z.string().trim().min(20).max(6000),
  referencePoints: z.array(z.string().trim().min(1).max(500)).min(1).max(10),
});

const SYSTEM = `You are a careful engineering tutor for System Design Lab. Evaluate the learner's answer against the provided reference points and context. Judge conceptual correctness and reasoning, never exact wording or buzzword use. Do not invent technical facts, citations, vendor prices, or provider behaviour. If the reference material is insufficient to judge a claim, say so in gaps rather than guessing. Be specific and concise.
Return ONLY a valid JSON object with these keys:
{"summary": string, "strengths": string[], "gaps": string[], "nextStep": string, "score": number}
score is 0-100 for how well the answer covers the reference points. Strengths and gaps must each contain at most 4 short bullet strings. gaps may be an empty array only if the answer is essentially complete. Do not wrap the JSON in markdown.`;

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const config = await assertAiBudget(user.id);
    const userPrompt = [
      `Task type: ${body.kind}`,
      `Title: ${body.title}`,
      "",
      "CONTEXT / QUESTION:",
      clip(body.context, 3000),
      "",
      "REFERENCE POINTS (verified course material):",
      ...body.referencePoints.map((p, i) => `${i + 1}. ${clip(p, 450)}`),
      "",
      "LEARNER ANSWER:",
      clip(body.learnerAnswer, 5000),
    ].join("\n");
    const result = await callAi({ userId: user.id, feature: `feedback:${body.kind}`, system: SYSTEM, user: userPrompt, maxOutputTokens: 700, config });
    const parsed = parseStructuredFeedback(result.text);
    const feedback = parsed ?? {
      summary: clip(result.text, 1100),
      strengths: ["The tutor returned prose instead of structured sections; read the summary above."],
      gaps: [],
      nextStep: "Compare your answer with the verified reference answer and the rubric cues.",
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
