import Link from "next/link";
import { ArrowRight, Check, Clock, FlaskConical, Play } from "lucide-react";
import {
  CASE_STUDIES,
  LESSONS_BY_MODULE,
  MODULES,
  TOTAL_LESSONS,
  WEEKS_WITH_MODULES,
  nextIncompleteLesson,
  type Lesson,
} from "@/content";
import { caseMedia } from "@/lib/caseMedia";
import { getCurrentUser } from "@/lib/auth";
import { getLessonProgressMap, getMasteryMap } from "@/lib/progress";
import { many } from "@/lib/db";
import { masteries } from "@/lib/derive";

export const dynamic = "force-dynamic";
export const metadata = { title: "Learn" };

function LessonRow({ lesson, status, masteryCount, conceptCount }: { lesson: Lesson; status: "completed" | "in_progress" | "not_started"; masteryCount: number; conceptCount: number }) {
  return (
    <Link href={`/learn/lessons/${lesson.id}`} className={`week-module-link ${status === "completed" ? "done" : status === "in_progress" ? "active" : ""}`}>
      <span className="mod-status" aria-hidden="true">{status === "completed" ? <Check size={12} /> : status === "in_progress" ? <Play size={10} /> : null}</span>
      <span className="mod-title">
        <span style={{ display: "block", lineHeight: 1.35 }}>{lesson.title}</span>
        <span className="tiny muted" style={{ display: "block", marginTop: 2, fontWeight: 500 }}>
          {status === "completed" ? "Completed" : status === "in_progress" ? "In progress" : `${lesson.estimatedMinutes} min`} · {masteryCount}/{conceptCount} concepts with evidence
        </span>
      </span>
      <ArrowRight size={14} style={{ flexShrink: 0, opacity: 0.45 }} aria-hidden="true" />
    </Link>
  );
}

export default async function LearnPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [progressMap, masteryMap, caseRows] = await Promise.all([
    getLessonProgressMap(user.id),
    getMasteryMap(user.id),
    many<{ simulation_id: string; passed: boolean | null }>(
      "SELECT DISTINCT simulation_id, passed FROM simulation_attempts WHERE user_id = $1 AND simulation_id LIKE 'case:%' ORDER BY simulation_id",
      [user.id],
    ),
  ]);
  const completedIds = new Set(Object.values(progressMap).filter((p) => p.status === "completed").map((p) => p.lessonId));
  const startLessonId = typeof user.profile.preferences?.startLessonId === "string" ? user.profile.preferences.startLessonId : null;
  const nextLesson = nextIncompleteLesson(completedIds, startLessonId);
  const completedCases = new Set(caseRows.filter((r) => r.passed !== false).map((r) => r.simulation_id.replace(/^case:/, "")));
  const overallPct = Math.round((completedIds.size / TOTAL_LESSONS) * 100);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Curriculum</span>
          <h1>Your six-week path.</h1>
          <p className="lead">29 lessons, 12 design studios, and one final assessment. Follow the order, or test out of anything you can already defend.</p>
        </div>
        <div className="learn-progress-card">
          <div className="row row-between">
            <span className="small muted" style={{ fontWeight: 600 }}>Programme progress</span>
            <b className="mono">{overallPct}%</b>
          </div>
          <div className="progress"><span style={{ width: `${overallPct}%` }} /></div>
          <div className="row row-between row-wrap" style={{ gap: 8 }}>
            <span className="small muted">{completedIds.size} of {TOTAL_LESSONS} lessons complete</span>
            {nextLesson ? (
              <Link href={`/learn/lessons/${nextLesson.id}`} className="btn btn-primary btn-sm">Continue <ArrowRight size={14} aria-hidden="true" /></Link>
            ) : (
              <span className="pill pill-good"><Check size={12} aria-hidden="true" /> All lessons done</span>
            )}
          </div>
        </div>
      </div>

      <div className="stack stack-7">
        {WEEKS_WITH_MODULES.map((week) => {
          const weekLessons = week.modules.flatMap((mod) => LESSONS_BY_MODULE[mod.id] ?? []);
          const weekCompleted = weekLessons.filter((lesson) => completedIds.has(lesson.id)).length;
          const weekCases = week.number === 6 ? CASE_STUDIES.filter((c) => completedCases.has(c.id)).length : 0;
          return (
            <section key={week.number} id={`week-${week.number}`} className="section-anchor week-section">
              <div className="week-section-head">
                <div>
                  <span className="eyebrow">Week {String(week.number).padStart(2, "0")} · {week.shortTitle}</span>
                  <h2>{week.title}</h2>
                  <p className="muted small">{week.goal}</p>
                </div>
                <div className="row row-wrap" style={{ gap: 8 }}>
                  {weekLessons.length > 0 ? <span className="pill pill-outline">{weekCompleted}/{weekLessons.length} lessons</span> : null}
                  {week.number === 6 ? <span className="pill pill-outline">{weekCases}/{CASE_STUDIES.length} studios</span> : null}
                  {week.number === 5 ? <span className="pill pill-accent">AI systems</span> : null}
                </div>
              </div>

              <div className="grid grid-2">
                {week.modules.map((mod) => {
                  const lessons = LESSONS_BY_MODULE[mod.id] ?? [];
                  if (mod.id === "m29") {
                    return (
                      <div key={mod.id} className="card span-2" style={{ padding: "clamp(22px, 2.4vw, 30px)" }}>
                        <div className="row row-between row-wrap" style={{ marginBottom: 18 }}>
                          <div>
                            <span className="eyebrow">Module 29 · Design studios</span>
                            <h3 style={{ fontSize: "clamp(1.3rem, 1.9vw, 1.6rem)", marginTop: 10 }}>{mod.title}</h3>
                            <p className="small muted" style={{ marginTop: 6, maxWidth: "68ch" }}>Make the calls first. The worked reference unlocks stage by stage.</p>
                          </div>
                          <span className="pill pill-accent"><FlaskConical size={12} aria-hidden="true" /> {CASE_STUDIES.length} studios</span>
                        </div>
                        <div className="case-grid">
                          {CASE_STUDIES.map((caseStudy, index) => {
                            const done = completedCases.has(caseStudy.id);
                            const media = caseMedia(caseStudy.id);
                            return (
                              <Link key={caseStudy.id} href={`/learn/case-studies/${caseStudy.id}`} className="case-tile">
                                <div className="case-tile-media">
                                  {media ? <img src={media.src} alt={media.alt} width={1000} height={750} loading="lazy" /> : null}
                                </div>
                                <div className="case-tile-body">
                                  <div className="case-tile-meta">
                                    <span>{String(index + 1).padStart(2, "0")} · {caseStudy.category}</span>
                                    {done ? <span className="pill pill-good"><Check size={11} aria-hidden="true" /> Done</span> : <span className="tiny muted" style={{ whiteSpace: "nowrap" }}>{caseStudy.estimatedMinutes} min</span>}
                                  </div>
                                  <b>{caseStudy.title}</b>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }
                  const completedCount = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
                  const moduleDone = completedCount === lessons.length && lessons.length > 0;
                  return (
                    <div key={mod.id} className={`card module-card ${moduleDone ? "card-soft" : ""}`}>
                      <div className="module-kicker">
                        <span>Module {String(MODULES.findIndex((m) => m.id === mod.id) + 1).padStart(2, "0")}</span>
                        {moduleDone ? <span className="pill pill-good"><Check size={11} aria-hidden="true" /> Complete</span> : <span className="pill pill-outline"><Clock size={11} aria-hidden="true" /> {mod.estimatedMinutes} min</span>}
                      </div>
                      <h3>{mod.title}</h3>
                      <p className="small muted">{mod.goal}</p>
                      <div className="stack" style={{ gap: 0, marginTop: "auto" }}>
                        {lessons.map((lesson) => {
                          const progress = progressMap[lesson.id];
                          const status = progress?.status === "completed" ? "completed" : progress ? "in_progress" : "not_started";
                          const masteryCount = lesson.concepts.filter((concept) => masteries(masteryMap[concept.id])).length;
                          return <LessonRow key={lesson.id} lesson={lesson} status={status} masteryCount={masteryCount} conceptCount={lesson.concepts.length} />;
                        })}
                        {mod.id === "m30" ? (
                          <Link href="/interview/final" className="week-module-link" style={{ marginTop: 4 }}>
                            <span className="mod-status" style={{ background: "var(--accent)", borderColor: "var(--accent)", color: "#fff" }} aria-hidden="true"><FlaskConical size={10} /></span>
                            <span className="mod-title"><b style={{ fontSize: "0.88rem" }}>Final Architecture Assessment</b><span className="tiny muted" style={{ display: "block", fontWeight: 500 }}>60 min · 12-competency report</span></span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <p className="small muted" style={{ marginTop: 34 }}>
        Not sure where to begin? Change your starting point in <Link href="/settings">Settings</Link>. Nothing is locked.
      </p>
    </div>
  );
}
