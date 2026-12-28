import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  Clock,
  Database,
  ListTree,
  MessagesSquare,
  Network,
  Play,
  RotateCcw,
  Shuffle,
  Target,
} from "lucide-react";
import {
  CASE_STUDIES,
  LESSONS,
  LESSONS_BY_MODULE,
  LESSON_BY_ID,
  MODULES,
  MODULE_BY_ID,
  TOTAL_LESSONS,
  nextIncompleteLesson,
  type Lesson,
} from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { getDueReviews, getLessonProgressMap, getMasteryMap, getReviewSchedules } from "@/lib/progress";
import { many } from "@/lib/db";
import { computeReadiness, daysUntil, findWeakConcepts } from "@/lib/derive";
import { MASTERY_LABELS } from "@/lib/learning";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

type AssessmentRow = { competency_scores: unknown; overall_score: string | number; created_at: string; scenario_id: string };

const LAB_LINKS = [
  { href: "/lab/cache", title: "Caching", icon: Database, className: "sky" },
  { href: "/lab/queue", title: "Queue", icon: ListTree, className: "lilac" },
  { href: "/lab/ai-cost", title: "AI cost", icon: Calculator, className: "sun" },
  { href: "/lab/architecture", title: "Architecture", icon: Network, className: "mint" },
] as const;

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [progressMap, masteryMap, dueReviews, schedules, assessments, diagMisses, caseRow] = await Promise.all([
    getLessonProgressMap(user.id),
    getMasteryMap(user.id),
    getDueReviews(user.id, 8),
    getReviewSchedules(user.id),
    many<AssessmentRow>("SELECT competency_scores, overall_score, created_at, scenario_id FROM interview_assessments WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5", [user.id]),
    many<{ concept_id: string }>("SELECT DISTINCT concept_id FROM quiz_attempts WHERE user_id = $1 AND attempt_kind = 'diagnostic' AND is_correct = false AND concept_id IS NOT NULL", [user.id]),
    many<{ count: number }>("SELECT count(DISTINCT simulation_id)::int AS count FROM simulation_attempts WHERE user_id = $1 AND simulation_id LIKE 'case:%' AND passed = true", [user.id]),
  ]);

  const progressList = Object.values(progressMap);
  const inProgress = progressList.filter((p) => p.status === "in_progress").sort((a, b) => new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime())[0] ?? null;
  const inProgressLesson = inProgress ? LESSON_BY_ID[inProgress.lessonId] : null;
  const completedIds = new Set(progressList.filter((p) => p.status === "completed").map((p) => p.lessonId));
  const prefStart = typeof user.profile.preferences?.startLessonId === "string" ? user.profile.preferences.startLessonId : typeof user.profile.onboarding_answers?.startLessonId === "string" ? user.profile.onboarding_answers.startLessonId : null;
  const nextLesson: Lesson | null = nextIncompleteLesson(completedIds, prefStart);
  const nextModule = nextLesson ? MODULE_BY_ID[nextLesson.moduleId] : null;
  const nextModuleNumber = nextModule ? MODULES.findIndex((m) => m.id === nextModule.id) + 1 : null;
  const upcoming = LESSONS.filter((lesson) => !completedIds.has(lesson.id)).slice(0, 4);

  const readiness = computeReadiness(assessments);
  const weakConcepts = findWeakConcepts(masteryMap, diagMisses.map((m) => m.concept_id), 5);
  const casesCompleted = Number(caseRow[0]?.count ?? 0);
  const modulesCompleted = MODULES.filter((mod) => {
    if (mod.id === "m29") return casesCompleted >= CASE_STUDIES.length;
    const lessons = LESSONS_BY_MODULE[mod.id] ?? [];
    return lessons.length > 0 && lessons.every((lesson) => completedIds.has(lesson.id));
  }).length;
  const nextDue = schedules.find((s) => new Date(s.dueAt).getTime() > Date.now());
  const displayName = (user.name || "there").split(" ")[0];
  const dueByConcept = dueReviews.map((item) => ({ ...item, moduleTitle: MODULE_BY_ID[item.moduleId]?.title ?? "Review" }));
  const resumingToday = Boolean(inProgressLesson && nextLesson && inProgressLesson.id === nextLesson.id);

  return (
    <div className="page">
      <div className="dash-welcome">
        <div>
          <span className="eyebrow">Your studio</span>
          <h1>Welcome back, {displayName}.</h1>
          <p>
            {nextLesson
              ? completedIds.size === 0
                ? "Start with one lesson. Your progress saves after every stage."
                : `You've finished ${completedIds.size} of ${TOTAL_LESSONS} lessons. Here's the next useful step.`
              : "Every core lesson is done. Keep your thinking sharp with review or a mock interview."}
          </p>
        </div>
        <Link href="/learn" className="btn btn-outline btn-sm">
          View curriculum <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="dash-top">
        <section className="today-card" aria-labelledby="today-title">
          <span className="label"><Clock size={12} aria-hidden="true" /> Today&apos;s lesson</span>
          {nextLesson && nextModule ? (
            <>
              <h2 className="title" id="today-title">{nextLesson.title}</h2>
              <p className="why"><b>Goal:</b> {nextLesson.objective}</p>
              <div className="meta">
                <span className="pill pill-dark">Week {nextModule.week} · Module {nextModuleNumber}</span>
                <span className="pill pill-dark"><Clock size={11} aria-hidden="true" /> {nextLesson.estimatedMinutes} min</span>
                <span className="pill pill-dark">{nextLesson.concepts.length} concepts</span>
              </div>
              <div className="today-actions">
                <Link href={`/learn/lessons/${nextLesson.id}`} className="btn btn-lime btn-lg">
                  {resumingToday ? "Resume lesson" : "Start today's lesson"} <ArrowRight size={16} aria-hidden="true" />
                </Link>
                {inProgressLesson && !resumingToday ? (
                  <Link href={`/learn/lessons/${inProgressLesson.id}`} className="btn btn-sm today-quiet">
                    <Play size={13} aria-hidden="true" /> Resume {inProgressLesson.title}
                  </Link>
                ) : null}
                {dueReviews.length > 0 ? (
                  <Link href="/practice/review" className="btn btn-sm today-quiet">
                    <RotateCcw size={13} aria-hidden="true" /> Review {dueReviews.length} due
                  </Link>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <h2 className="title" id="today-title">Final Architecture Assessment</h2>
              <p className="why"><b>Goal:</b> Design an unfamiliar ticketing system under flash-sale load and get a twelve-competency report.</p>
              <div className="meta">
                <span className="pill pill-dark">60 min</span>
                <span className="pill pill-dark">Independent design</span>
              </div>
              <div className="today-actions">
                <Link href="/interview/final" className="btn btn-lime btn-lg">Start final assessment <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </>
          )}
        </section>

        <div className="dash-side">
          <div className="dash-side-grid">
            <div className="stat-card">
              <div className="stat-top"><span className="stat-k">Reviews due</span><span className="stat-icon sun"><RotateCcw size={17} aria-hidden="true" /></span></div>
              <div className="stat-v">{dueReviews.length}</div>
              <div className="stat-note">{dueReviews.length > 0 ? "Ready for a quick recall." : nextDue ? `Next review ${daysUntil(nextDue.dueAt)}.` : "Finish a lesson to start reviews."}</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span className="stat-k">Interview readiness</span><span className="stat-icon mint"><MessagesSquare size={17} aria-hidden="true" /></span></div>
              <div className="stat-v">{readiness.overall === null ? "—" : readiness.overall}{readiness.overall === null ? null : <small> / 100</small>}</div>
              <div className="stat-note">{readiness.overall === null ? "Try a mock interview to measure it." : `Across ${readiness.sessions} recent session${readiness.sessions === 1 ? "" : "s"}.`}</div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span className="stat-k">Progress</span><span className="stat-icon lilac"><BookOpen size={17} aria-hidden="true" /></span></div>
              <div className="stat-v">{completedIds.size}<small> / {TOTAL_LESSONS} lessons</small></div>
              <div className="progress thin" style={{ marginTop: 2 }}><span style={{ width: `${(completedIds.size / TOTAL_LESSONS) * 100}%` }} /></div>
              <div className="stat-note">{modulesCompleted} of {MODULES.length} modules complete</div>
            </div>
          </div>
        </div>
      </div>

      <div className="dash-two-col">
        <div className="stack stack-5">
          <section>
            <div className="section-head">
              <h2>Review due</h2>
              <Link href="/practice" className="link-more">Practice hub <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            {dueByConcept.length > 0 ? (
              <div className="card stack stack-4">
                <div className="row row-between row-wrap">
                  <p className="muted">{dueByConcept.length} concept{dueByConcept.length === 1 ? "" : "s"} ready for a quick recall.</p>
                  <Link href="/practice/review" className="btn btn-primary btn-sm"><RotateCcw size={14} aria-hidden="true" /> Start review</Link>
                </div>
                <div className="grid grid-2" style={{ gap: 10 }}>
                  {dueByConcept.slice(0, 4).map((item) => (
                    <div key={item.conceptId} className="lab-stat">
                      <div className="row row-between row-wrap" style={{ gap: 6 }}>
                        <span className={`pill ${item.state === "needs_revision" ? "pill-bad" : item.state === "learning" ? "pill-warn" : "pill-teal"}`}>{MASTERY_LABELS[item.state]}</span>
                        <span className="tiny muted">{item.mode === "mcq" ? "Quick check" : "Free recall"}</span>
                      </div>
                      <div className="strong" style={{ fontSize: "0.92rem", marginTop: 8, lineHeight: 1.35 }}>{item.conceptName}</div>
                      <div className="tiny muted" style={{ marginTop: 3 }}>{item.moduleTitle} · {item.isOverdue ? "overdue" : "due now"}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty">
                <div className="empty-icon"><Check size={20} aria-hidden="true" /></div>
                <h3>Nothing due right now</h3>
                <p>{nextDue ? `Your next review returns ${daysUntil(nextDue.dueAt)}.` : "Finish a lesson and its key ideas will come back for review."}</p>
                <Link href="/practice" className="btn btn-outline btn-sm">Open mixed practice <ArrowRight size={14} aria-hidden="true" /></Link>
              </div>
            )}
          </section>

          <section>
            <div className="section-head">
              <h2>Weak spots</h2>
              <Link href="/progress" className="link-more">Full progress <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            {weakConcepts.length > 0 ? (
              <div className="card">
                {weakConcepts.slice(0, 3).map((item) => (
                  <div key={item.concept.id} className="weak-row">
                    <div className="grow" style={{ minWidth: 200 }}>
                      <div className="row row-wrap" style={{ gap: 8 }}>
                        <b>{item.concept.name}</b>
                        {item.mastery ? <span className={`pill ${item.mastery.state === "needs_revision" ? "pill-bad" : "pill-warn"}`}>{MASTERY_LABELS[item.mastery.state]}</span> : <span className="pill pill-warn">Not practised</span>}
                      </div>
                      <div className="small muted">{item.reason}</div>
                    </div>
                    <Link href={`/learn/lessons/${item.concept.lessonId}`} className="btn btn-outline btn-sm">Revisit <ArrowRight size={13} aria-hidden="true" /></Link>
                  </div>
                ))}
                <div className="row row-between row-wrap" style={{ paddingTop: 16 }}>
                  <span className="tiny muted">From missed checks, lapses, and thin evidence.</span>
                  <Link href="/practice/drill?mode=weak" className="btn btn-primary btn-sm">Drill weak spots <ArrowRight size={14} aria-hidden="true" /></Link>
                </div>
              </div>
            ) : (
              <div className="empty">
                <div className="empty-icon"><Target size={20} aria-hidden="true" /></div>
                <h3>No weak spots yet</h3>
                <p>They&apos;ll show up here after a few knowledge checks and reviews.</p>
              </div>
            )}
          </section>

          <section>
            <div className="section-head">
              <h2>Up next</h2>
              <Link href="/learn" className="link-more">Full curriculum <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            {upcoming.length > 0 ? (
              <div className="card" style={{ paddingTop: 10, paddingBottom: 10 }}>
                {upcoming.map((lesson, index) => {
                  const mod = MODULE_BY_ID[lesson.moduleId];
                  return (
                    <Link key={lesson.id} href={`/learn/lessons/${lesson.id}`} className="week-module-link" style={{ paddingTop: 11, paddingBottom: 11 }}>
                      <span className="mod-status" style={{ background: index === 0 ? "var(--accent)" : "var(--surface-2)", borderColor: index === 0 ? "var(--accent)" : "var(--line-strong)", color: "#fff" }} aria-hidden="true">
                        {index === 0 ? <Play size={10} /> : null}
                      </span>
                      <span className="mod-title">
                        <span style={{ display: "block", fontWeight: 600 }}>{lesson.title}</span>
                        <span className="tiny muted" style={{ display: "block", marginTop: 2, fontWeight: 500 }}>Week {mod?.week} · {lesson.estimatedMinutes} min · {lesson.concepts.length} concepts</span>
                      </span>
                      {index === 0 ? <span className="pill pill-accent">Next</span> : <ArrowRight size={14} style={{ opacity: 0.5, flexShrink: 0 }} aria-hidden="true" />}
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="empty">
                <div className="empty-icon"><BookOpen size={20} aria-hidden="true" /></div>
                <h3>You&apos;ve finished the core lessons</h3>
                <p>Revisit any module, or take the final assessment when you feel ready.</p>
                <Link href="/interview/final" className="btn btn-primary btn-sm">Open final assessment <ArrowRight size={14} aria-hidden="true" /></Link>
              </div>
            )}
          </section>
        </div>

        <aside className="stack stack-4">
          <section className="card info-card">
            <div className="section-head" style={{ marginBottom: 0 }}>
              <h2>Interview readiness</h2>
              <MessagesSquare size={18} style={{ color: "var(--violet)" }} aria-hidden="true" />
            </div>
            {readiness.overall === null ? (
              <>
                <p className="small muted">Not measured yet. A mock interview gives you a competency score.</p>
                <Link href="/interview" className="btn btn-primary btn-sm btn-block">Start a mock interview <ArrowRight size={14} aria-hidden="true" /></Link>
              </>
            ) : (
              <>
                <div className="metric">
                  <span className="metric-value">{readiness.overall}<span style={{ fontSize: "0.95rem", color: "var(--muted)", fontWeight: 500 }}> / 100</span></span>
                  <span className="metric-label">Across {readiness.sessions} recent session{readiness.sessions === 1 ? "" : "s"}</span>
                </div>
                <div className="stack stack-3">
                  {readiness.dimensions.map((dim) => (
                    <div key={dim.id}>
                      <div className="row row-between small" style={{ marginBottom: 5 }}><span title={dim.description}>{dim.label}</span><span className="tiny muted">{dim.score === null ? "Not measured" : `${dim.score}%`}</span></div>
                      <div className="progress thin"><span className={dim.score === null ? "" : dim.score >= 70 ? "good" : dim.score >= 50 ? "warn" : "bad"} style={{ width: `${dim.score ?? 0}%` }} /></div>
                    </div>
                  ))}
                </div>
                <Link href="/interview" className="btn btn-outline btn-sm btn-block">Practice interviews <ArrowRight size={14} aria-hidden="true" /></Link>
              </>
            )}
          </section>

          <section className="card info-card">
            <div className="section-head" style={{ marginBottom: 0 }}>
              <h2>Labs</h2>
              <Link href="/lab" className="link-more">View all <ArrowRight size={13} aria-hidden="true" /></Link>
            </div>
            <div className="lab-links">
              {LAB_LINKS.map(({ href, title, icon: Icon, className }) => (
                <Link key={href} href={href} className="lab-link">
                  <span className="top">
                    <span className={`stat-icon ${className === "sky" ? "" : className === "mint" ? "mint" : className === "lilac" ? "lilac" : "sun"}`} style={{ width: 34, height: 34, borderRadius: 11 }}><Icon size={16} aria-hidden="true" /></span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                  <b>{title}</b>
                </Link>
              ))}
            </div>
          </section>

          <section className="mixed-banner">
            <span className="pill pill-accent"><Shuffle size={12} aria-hidden="true" /> Mixed practice</span>
            <h2>Connect the ideas.</h2>
            <p>Mixed drills pull concepts from different modules into one scenario.</p>
            <Link href="/practice?mode=mixed" className="btn btn-primary btn-sm">Start mixed drill <ArrowRight size={14} aria-hidden="true" /></Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
