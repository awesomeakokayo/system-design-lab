import { notFound } from "next/navigation";
import TestOutChallenge from "@/components/lesson/TestOutChallenge";
import { LESSON_BY_ID, nextLesson as getNextLesson } from "@/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = LESSON_BY_ID[lessonId];
  return { title: lesson ? `Test out · ${lesson.title}` : "Test out" };
}

export default async function TestOutPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = LESSON_BY_ID[lessonId];
  if (!lesson) notFound();
  const next = getNextLesson(lesson.id);
  return <TestOutChallenge lesson={lesson} nextLesson={next ? { id: next.id, title: next.title } : null} />;
}
