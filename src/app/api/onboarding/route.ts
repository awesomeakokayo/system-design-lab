import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { DIAGNOSTIC_QUESTIONS, DIAGNOSTIC_TOTAL, startingLevelFromScore, LESSON_BY_ID, CONCEPT_BY_ID } from "@/content";
import { evaluateQuestion } from "@/lib/learning";
import { recordMasteryEvidence } from "@/lib/progress";
import { withTransaction } from "@/lib/db";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  experience: z.enum(["student", "early", "mid", "senior"]),
  goal: z.enum(["interview", "backend", "ai", "all"]),
  dailyMinutes: z.number().int().min(20).max(90).default(35),
  background: z.record(z.string(), z.number().min(0).max(4)).default({}),
  answers: z.record(z.string(), z.string()).default({}),
  startPreference: z.enum(["recommended", "beginner"]).default("recommended"),
  name: z.string().trim().max(80).optional(),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "onboarding", 15, 10 * 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));

    const breakdown = new Map<string, { area: string; correct: number; total: number }>();
    const evaluated = DIAGNOSTIC_QUESTIONS.map((question) => {
      const selected = body.answers[question.id];
      const answer = { selected: selected ? [selected] : [] };
      const result = evaluateQuestion(
        {
          id: question.id,
          lessonId: "",
          conceptId: question.conceptId ?? "",
          type: "mcq",
          prompt: question.prompt,
          options: question.options,
          correct: question.correct,
          explanation: { correct: question.explanation, concept: "", production: "", interview: "" },
          difficulty: 2,
          position: 0,
        },
        answer,
      );
      const bucket = breakdown.get(question.areaLabel) ?? { area: question.areaLabel, correct: 0, total: 0 };
      bucket.total += 1;
      if (result.isCorrect) bucket.correct += 1;
      breakdown.set(question.areaLabel, bucket);
      return { question, selected: selected ?? null, result };
    });

    const score = evaluated.filter((item) => item.result.isCorrect).length;
    const recommendation = startingLevelFromScore(score, DIAGNOSTIC_TOTAL);
    // The diagnostic can suggest a faster start, but the learner may always choose Week 1.
    const chosenLessonId = body.startPreference === "beginner" ? "m01-l01" : recommendation.startLessonId;
    const chosenLesson = LESSON_BY_ID[chosenLessonId] ?? LESSON_BY_ID["m01-l01"];

    await withTransaction(async (client) => {
      for (const item of evaluated) {
        await client.query(
          `INSERT INTO quiz_attempts (user_id, lesson_id, question_id, concept_id, answer, is_correct, score, attempt_kind)
           VALUES ($1, NULL, $2, $3, $4, $5, $6, 'diagnostic')`,
          [
            user.id,
            item.question.id,
            item.question.conceptId,
            JSON.stringify({ selected: item.selected }),
            item.result.isCorrect,
            item.result.score,
          ],
        );
        if (item.question.conceptId && CONCEPT_BY_ID[item.question.conceptId]) {
          await recordMasteryEvidence(client, user.id, item.question.conceptId, {
            correct: item.result.isCorrect,
            kind: "diagnostic",
            questionType: "mcq",
          });
        }
      }

      const onboardingAnswers = {
        background: body.background,
        answers: body.answers,
        recommendation,
        startLessonId: chosenLessonId,
        startPreference: body.startPreference,
        completedAt: new Date().toISOString(),
      };

      await client.query(
        `UPDATE profiles SET
           experience_level = $2, diagnostic_score = $3, diagnostic_total = $4, starting_level = $5,
           goal = $6, daily_minutes = $7, onboarding_completed = true, onboarding_answers = $8,
           preferences = COALESCE(preferences, '{}'::jsonb) || jsonb_build_object('startLessonId', $9::text),
           updated_at = now()
         WHERE user_id = $1`,
        [
          user.id,
          body.experience,
          score,
          DIAGNOSTIC_TOTAL,
          recommendation.level,
          body.goal,
          body.dailyMinutes,
          JSON.stringify(onboardingAnswers),
          chosenLessonId,
        ],
      );
      if (body.name && body.name.trim()) {
        await client.query("UPDATE users SET name = $2, updated_at = now() WHERE id = $1", [user.id, body.name.trim()]);
      }
    });

    return Response.json({
      score,
      total: DIAGNOSTIC_TOTAL,
      percent: Math.round((score / DIAGNOSTIC_TOTAL) * 100),
      level: recommendation.level,
      message: recommendation.message,
      recommendedLessonId: recommendation.startLessonId,
      startLesson: {
        id: chosenLesson.id,
        title: chosenLesson.title,
        estimatedMinutes: chosenLesson.estimatedMinutes,
      },
      usedBeginnerStart: body.startPreference === "beginner" && recommendation.startLessonId !== "m01-l01",
      breakdown: [...breakdown.values()],
      missedConcepts: evaluated
        .filter((item) => !item.result.isCorrect && item.question.conceptId)
        .map((item) => ({
          conceptId: item.question.conceptId,
          name: item.question.conceptId ? CONCEPT_BY_ID[item.question.conceptId]?.name ?? item.question.areaLabel : item.question.areaLabel,
          area: item.question.areaLabel,
        })),
    });
  } catch (error) {
    return jsonError(error);
  }
}
