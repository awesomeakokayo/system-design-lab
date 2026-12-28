import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { LESSON_BY_ID } from "@/content";
import { recordLessonStage, startLesson } from "@/lib/progress";
import { assertSameOrigin, HttpError, jsonError, readJson, requireRateLimit } from "@/lib/http";

export const runtime = "nodejs";

const schema = z.object({
  lessonId: z.string().min(1).max(40),
  action: z.enum(["start", "stage"]),
  stage: z.number().int().min(1).max(8).optional(),
  timeSpentSeconds: z.number().int().min(0).max(900).optional(),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    requireRateLimit(request, "lesson-progress", 240, 60_000);
    const user = await requireUser();
    const body = schema.parse(await readJson(request));
    if (!LESSON_BY_ID[body.lessonId]) throw new HttpError(404, "Lesson not found.", "lesson_not_found");

    if (body.action === "start") {
      const progress = await startLesson(user.id, body.lessonId);
      return Response.json({ progress });
    }
    const stage = body.stage ?? 1;
    const progress = await recordLessonStage({
      userId: user.id,
      lessonId: body.lessonId,
      stage,
      timeSpentSeconds: body.timeSpentSeconds,
      isFinalStage: stage === 8,
    });
    return Response.json({ progress });
  } catch (error) {
    return jsonError(error);
  }
}
