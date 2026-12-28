import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { LESSON_BY_ID } from "@/content";
import { evaluateQuestion } from "@/lib/learning";
import { hasPriorCorrectAttempt, markLessonComplete, recordMasteryEvidence } from "@/lib/progress";
import { withTransaction } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  lessonId: z.string().min(1).max(40),
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1).max(80),
        answer: z.object({
          selected: z.array(z.string().max(8)).max(12).optional(),
          text: z.string().max(6000).optional(),
        }),
      }),
    )
    .min(1)
    .max(10),
});

const PASS_SCORE = 0.75;

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "testout", 20, 10 * 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    const lesson = LESSON_BY_ID[body.lessonId];
    if (!lesson) throw new HttpError(404, "Lesson not found.", "lesson_not_found");

    const seen = new Set<string>();
    const evaluated = body.answers.map((entry) => {
      const question = lesson.questions.find((q) => q.id === entry.questionId);
      if (!question || seen.has(question.id)) {
        throw new HttpError(400, "Answers must reference each challenge question once.", "invalid_questions");
      }
      seen.add(question.id);
      return { question, answer: entry.answer, result: evaluateQuestion(question, entry.answer) };
    });
    if (evaluated.length !== lesson.questions.length) {
      throw new HttpError(400, "Answer every question in the test-out challenge.", "incomplete_testout");
    }

    const totalScore = evaluated.reduce((sum, item) => sum + item.result.score, 0) / evaluated.length;
    const passed = totalScore >= PASS_SCORE;

    await withTransaction(async (client) => {
      for (const item of evaluated) {
        const priorCorrect = await hasPriorCorrectAttempt(client, user.id, item.question.id);
        const applyEvidence = !item.result.isCorrect || !priorCorrect;
        await client.query(
          `INSERT INTO quiz_attempts (user_id, lesson_id, question_id, concept_id, answer, is_correct, score, attempt_kind, feedback)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 'test_out', $8)`,
          [
            user.id,
            lesson.id,
            item.question.id,
            item.question.conceptId,
            JSON.stringify(item.answer),
            item.result.isCorrect,
            item.result.score,
            JSON.stringify({ headline: item.result.feedback.headline, passedTestOut: passed }),
          ],
        );
        if (applyEvidence) {
          await recordMasteryEvidence(client, user.id, item.question.conceptId, {
            correct: item.result.isCorrect,
            kind: "test_out",
            questionType: item.question.type,
          });
        }
      }
      if (passed) {
        // Ensure a progress row exists, then mark the lesson complete via the shared helper.
        await client.query(
          "INSERT INTO lesson_progress (user_id, lesson_id) VALUES ($1, $2) ON CONFLICT (user_id, lesson_id) DO NOTHING",
          [user.id, lesson.id],
        );
        await markLessonComplete(client, user.id, lesson.id, true);
      }
    });

    return Response.json({
      lessonId: lesson.id,
      passed,
      score: totalScore,
      passScore: PASS_SCORE,
      passThresholdLabel: `${Math.round(PASS_SCORE * 100)}%`,
      message: passed
        ? "Challenge passed. The lesson is marked complete via test-out, and review items have been scheduled."
        : "Not passed yet. Review the feedback below, then revisit the lesson or try the challenge again after studying.",
      results: evaluated.map((item) => ({
        questionId: item.question.id,
        conceptId: item.question.conceptId,
        type: item.question.type,
        evaluation: item.result,
      })),
    });
  } catch (error) {
    return jsonError(error);
  }
}
