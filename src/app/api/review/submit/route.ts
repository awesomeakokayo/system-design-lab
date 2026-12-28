import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getConcept, getQuestion } from "@/content";
import { evaluateQuestion, evaluateRubric, type ReviewGrade } from "@/lib/learning";
import { applyReviewGrade } from "@/lib/progress";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("recall"),
    conceptId: z.string().min(1).max(60),
    text: z.string().trim().min(10).max(6000),
    grade: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  }),
  z.object({
    mode: z.literal("mcq"),
    conceptId: z.string().min(1).max(60),
    questionId: z.string().min(1).max(80),
    selected: z.array(z.string().max(8)).min(1).max(12),
  }),
]);

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "review-submit", 120, 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const concept = getConcept(body.conceptId);
    if (!concept) throw new HttpError(404, "Concept not found.", "concept_not_found");

    if (body.mode === "recall") {
      const evaluation = evaluateRubric(body.text, concept.recall.rubric, { minLength: 30, passScore: 0.6 });
      const grade = body.grade as ReviewGrade;
      const outcome = await applyReviewGrade({
        userId: user.id,
        conceptId: concept.id,
        grade,
        mode: "recall",
        isCorrect: grade >= 3,
      });
      return Response.json({
        mode: "recall",
        outcome,
        rubric: evaluation,
        keyIdeas: concept.keyIdeas,
        feedback: "Self-graded recall recorded. The rubric cues above show which key ideas were detected in your wording; use them honestly when grading yourself.",
      });
    }

    const question = getQuestion(body.questionId);
    if (!question || question.conceptId !== concept.id || !question.options || question.type === "short" || question.type === "recall") {
      throw new HttpError(400, "This question is not a valid review check for the concept.", "invalid_review_question");
    }
    const evaluation = evaluateQuestion(question, { selected: body.selected });
    const grade: ReviewGrade = evaluation.isCorrect ? 3 : 1;
    const outcome = await applyReviewGrade({
      userId: user.id,
      conceptId: concept.id,
      grade,
      mode: "mcq",
      isCorrect: evaluation.isCorrect,
      questionType: question.type,
      selected: body.selected,
    });
    return Response.json({
      mode: "mcq",
      outcome,
      evaluation,
      feedback: evaluation.isCorrect
        ? "Correct. The item moves forward on the 1 → 3 → 7 → 14 → 30 day ladder."
        : "Incorrect. This counts as a lapse, returns to the start of the ladder, and is due again in ten minutes.",
    });
  } catch (error) {
    return jsonError(error);
  }
}
