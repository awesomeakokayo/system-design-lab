import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { LESSON_BY_ID } from "@/content";
import { evaluateRubric } from "@/lib/learning";
import { recordMasteryEvidence } from "@/lib/progress";
import { withTransaction } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  lessonId: z.string().min(1).max(40),
  text: z.string().trim().min(20).max(6000),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "teachback", 40, 10 * 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const lesson = LESSON_BY_ID[body.lessonId];
    if (!lesson) throw new HttpError(404, "Lesson not found.", "lesson_not_found");
    const evaluation = evaluateRubric(body.text, lesson.teachBack.rubric, { minLength: 40, passScore: lesson.teachBack.passScore });

    const outcome = await withTransaction(async (client) => {
      const prior = await client.query(
        "SELECT 1 FROM quiz_attempts WHERE user_id = $1 AND lesson_id = $2 AND attempt_kind = 'teach_back' AND is_correct = true LIMIT 1",
        [user.id, lesson.id],
      );
      const alreadyPassed = prior.rows.length > 0;
      const applyEvidence = !alreadyPassed;
      await client.query(
        `INSERT INTO quiz_attempts (user_id, lesson_id, question_id, concept_id, answer, is_correct, score, attempt_kind, feedback)
         VALUES ($1, $2, NULL, $3, $4, $5, $6, 'teach_back', $7)`,
        [
          user.id,
          lesson.id,
          lesson.concepts[0]?.id ?? null,
          JSON.stringify({ text: body.text }),
          evaluation.passed,
          evaluation.score,
          JSON.stringify({ recognized: evaluation.recognized, missed: evaluation.missed }),
        ],
      );
      if (applyEvidence) {
        for (const concept of lesson.concepts) {
          await recordMasteryEvidence(client, user.id, concept.id, {
            correct: evaluation.passed,
            kind: "teach_back",
            questionType: "short",
          });
        }
      }
      return { evidenceApplied: applyEvidence };
    });

    return Response.json({
      evaluation,
      sampleAnswer: lesson.teachBack.sampleAnswer,
      evidenceApplied: outcome.evidenceApplied,
      note: evaluation.passed
        ? outcome.evidenceApplied
          ? "Teach-back recorded as application evidence for this lesson's concepts."
          : "You already passed a teach-back for this lesson, so mastery evidence was not counted twice."
        : "Not passing yet. Use the missed rubric cues to revise your explanation, then submit again. The sample answer is now available to compare.",
    });
  } catch (error) {
    return jsonError(error);
  }
}
