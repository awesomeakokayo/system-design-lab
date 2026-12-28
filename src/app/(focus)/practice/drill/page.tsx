import Link from "next/link";
import { ArrowLeft, CircleAlert, Target } from "lucide-react";
import DrillRunner from "@/components/practice/DrillRunner";
import { LESSONS, questionsForConcept, type Question } from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { getMasteryMap } from "@/lib/progress";
import { many } from "@/lib/db";
import { findWeakConcepts } from "@/lib/derive";

export const dynamic = "force-dynamic";
export const metadata = { title: "Practice drill" };

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export default async function DrillPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const params = await searchParams;
  const requested = params.mode === "weak" ? "weak" : "mixed";
  const [masteryMap, diagMisses] = await Promise.all([
    getMasteryMap(user.id),
    many<{ concept_id: string }>("SELECT DISTINCT concept_id FROM quiz_attempts WHERE user_id = $1 AND attempt_kind = 'diagnostic' AND is_correct = false AND concept_id IS NOT NULL", [user.id]),
  ]);

  let questions: Question[] = [];
  let modeLabel = "Mixed drill";
  let fallbackNote: string | null = null;

  if (requested === "weak") {
    const weak = findWeakConcepts(masteryMap, diagMisses.map((m) => m.concept_id), 10);
    const picked: Question[] = [];
    for (const item of weak) {
      const pool = questionsForConcept(item.concept.id).sort((a, b) => a.position - b.position);
      for (const question of pool) {
        if (!picked.some((q) => q.id === question.id)) picked.push(question);
        if (picked.length >= 8) break;
      }
      if (picked.length >= 8) break;
    }
    questions = picked.slice(0, 8);
    modeLabel = "Weak-area drill";
    if (questions.length === 0) {
      fallbackNote = "No weak concepts with practice questions are available yet, so this session uses an interleaved mixed set.";
    }
  }

  if (questions.length === 0) {
    // Interleaved set: deterministic shuffle of lessons, one question from each lesson, spread across modules.
    const ordered = [...LESSONS].sort((a, b) => hash(user.id + a.id) - hash(user.id + b.id));
    const picked: Question[] = [];
    const usedModules = new Map<string, number>();
    for (const lesson of ordered) {
      if (picked.length >= 8) break;
      if ((usedModules.get(lesson.moduleId) ?? 0) >= 1 && ordered.length > 8) continue;
      if (usedModules.size < 8 && (usedModules.get(lesson.moduleId) ?? 0) >= 1) continue;
      const pool = lesson.questions;
      const chosen = pool[hash(user.id + lesson.id + lesson.questions.length) % pool.length];
      if (chosen && !picked.some((q) => q.id === chosen.id)) {
        picked.push(chosen);
        usedModules.set(lesson.moduleId, (usedModules.get(lesson.moduleId) ?? 0) + 1);
      }
    }
    // Fill remaining slots from any lesson if module diversity limited the first pass.
    for (const lesson of ordered) {
      if (picked.length >= 8) break;
      const chosen = lesson.questions.find((q) => !picked.some((p) => p.id === q.id));
      if (chosen) picked.push(chosen);
    }
    questions = picked.slice(0, 8);
    if (requested === "mixed") modeLabel = "Mixed drill";
  }

  return (
    <div className="page page-narrow" style={{ paddingTop: 18 }}>
      <div className="row row-between row-wrap" style={{ marginBottom: 18 }}>
        <Link href="/practice" className="btn btn-ghost btn-sm"><ArrowLeft size={15} aria-hidden="true" /> Practice hub</Link>
        <span className="pill pill-outline"><Target size={12} aria-hidden="true" /> {requested === "weak" ? "Weakness-targeted" : "Interleaved across modules"}</span>
      </div>
      <div className="stack stack-2" style={{ marginBottom: 22 }}>
        <span className="eyebrow">{modeLabel}</span>
        <h1 style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)" }}>{requested === "weak" && !fallbackNote ? "Close the gaps evidence exposed." : "Which concept fits this problem?"}</h1>
        <p className="lead">{requested === "weak" && !fallbackNote ? "Questions target lapses, low strength, and missed diagnostic ideas." : "Questions come from across the programme. Every answer gets full feedback."}</p>
      </div>
      {fallbackNote ? <div className="callout warn" style={{ marginBottom: 18 }}><CircleAlert size={17} aria-hidden="true" /><div>{fallbackNote}</div></div> : null}
      <DrillRunner questions={questions} modeLabel={modeLabel} />
    </div>
  );
}
