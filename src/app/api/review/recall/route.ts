import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getConcept } from "@/content";
import { evaluateRubric } from "@/lib/learning";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  conceptId: z.string().min(1).max(60),
  text: z.string().max(6000),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "review-recall", 120, 60_000);
    await requireUser();
    const body = schema.parse(await readJson(request));
    const concept = getConcept(body.conceptId);
    if (!concept) throw new HttpError(404, "Concept not found.", "concept_not_found");
    const evaluation = evaluateRubric(body.text, concept.recall.rubric, { minLength: 30, passScore: 0.6 });
    return Response.json({
      conceptId: concept.id,
      evaluation,
      keyIdeas: concept.keyIdeas,
    });
  } catch (error) {
    return jsonError(error);
  }
}
