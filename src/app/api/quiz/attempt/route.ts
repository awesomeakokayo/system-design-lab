import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { getQuestion } from "@/content";
import { evaluateQuestion } from "@/lib/learning";
import { ensureReviewSchedule, hasPriorCorrectAttempt, recordMasteryEvidence } from "@/lib/progress";
import { withTransaction } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  questionId: z.string().min(1).max(80),
  answer: z.object({
    selected: z.array(z.string().max(8)).max(12).optional(),
    text: z.string().max(6000).optional(),
  }),
  attemptKind: z.enum(["knowledge_check", "drill"]).default("knowledge_check"),
  confidence: z.enum(["low", "medium", "high"]).optional(),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "quiz-attempt", 180, 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const question = getQuestion(body.questionId);
    if (!question) throw new HttpError(404, "Question not found.", "question_not_found");

    const result = evaluateQuestion(question, body.answer);

    const outcome = await withTransaction(async (client) => {
      const priorCorrect = await hasPriorCorrectAttempt(client, user.id, question.id);
      const applyEvidence = !result.isCorrect || !priorCorrect;
      await client.query(
        `INSERT INTO quiz_attempts (user_id, lesson_id, question_id, concept_id, answer, is_correct, score, attempt_kind, confidence, feedback)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          user.id,
          question.lessonId,
          question.id,
          question.conceptId,
          JSON.stringify(body.answer),
          result.isCorrect,
          result.score,
          body.attemptKind,
          body.confidence ?? null,
          JSON.stringify({ headline: result.feedback.headline, recognized: result.feedback.recognized ?? [], missed: result.feedback.missed ?? [] }),
        ],
      );

      let mastery = null;
      if (applyEvidence) {
        mastery = await recordMasteryEvidence(client, user.id, question.conceptId, {
          correct: result.isCorrect,
          kind: body.attemptKind,
          questionType: question.type,
        });
        await ensureReviewSchedule(client, user.id, question.conceptId, result.isCorrect);
      }
      return { evidenceApplied: applyEvidence, mastery };
    });

    return Response.json({
      evaluation: result,
      evidenceApplied: outcome.evidenceApplied,
      mastery: outcome.mastery,
      repeatNote: outcome.evidenceApplied ? null : "You already answered this question correctly before, so this repeat did not add mastery evidence.",
    });
  } catch (error) {
    return jsonError(error);
  }
}
