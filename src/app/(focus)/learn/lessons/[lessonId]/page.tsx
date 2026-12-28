import { notFound, redirect } from "next/navigation";
import LessonWorkspace from "@/components/lesson/LessonWorkspace";
import { LESSON_BY_ID, MODULE_BY_ID, nextLesson, previousLesson } from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { getLessonProgress, getLessonProgressMap } from "@/lib/progress";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = LESSON_BY_ID[lessonId];
  return { title: lesson ? lesson.title : "Lesson" };
}

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = LESSON_BY_ID[lessonId];
  if (!lesson) notFound();
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const moduleInfo = MODULE_BY_ID[lesson.moduleId];
  const [progress, progressMap] = await Promise.all([
    getLessonProgress(user.id, lesson.id),
    getLessonProgressMap(user.id),
  ]);
  const prereqs = lesson.prerequisites
    .map((id) => LESSON_BY_ID[id])
    .filter(Boolean)
    .map((item) => ({ id: item.id, title: item.title, completed: progressMap[item.id]?.status === "completed" }));
  const next = nextLesson(lesson.id);

  return (
    <LessonWorkspace
      lesson={lesson}
      moduleTitle={moduleInfo?.title ?? "System design"}
      weekNumber={moduleInfo?.week ?? 1}
      initialProgress={progress}
      prerequisites={prereqs}
      nextLesson={next ? { id: next.id, title: next.title } : null}
      initialCompleted={progress?.status === "completed"}
    />
  );
}
