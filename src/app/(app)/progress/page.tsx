import Link from "next/link";
import { ArrowRight, Check, Clock, FlaskConical, MessagesSquare, RotateCcw } from "lucide-react";
import type { Metadata } from "next";
import {
  CASE_STUDIES,
  CONCEPTS,
  CONCEPT_BY_ID,
  FINAL_ASSESSMENT,
  INTERVIEW_SCENARIO_BY_ID,
  LESSONS_BY_MODULE,
  MODULE_BY_ID,
  MODULES,
  TOTAL_CASE_STUDIES,
  TOTAL_CONCEPTS,
  TOTAL_LESSONS,
} from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { getLessonProgressMap, getMasteryMap, getRecentSimulationAttempts, getReviewSchedules } from "@/lib/progress";
import { many } from "@/lib/db";
import { MASTERY_LABELS, MASTERY_ORDER, type MasteryState } from "@/lib/learning";
import { computeReadiness, findWeakConcepts, isUnderstood, relativeTime } from "@/lib/derive";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Progress" };

type HistoryRow = { concept_id: string; grade: number; previous_interval_days: number; new_interval_days: number; reviewed_at: string };
type AssessmentRow = { id: string; scenario_id: string; overall_score: string | number; level: string; created_at: string; competency_scores: { id: string; score: number | null; short?: string; label?: string }[] };

const STATE_COLOR: Record<MasteryState, string> = {
  not_introduced: "var(--line-strong)",
  learning: "var(--amber)",
  practising: "#c2932c",
  developing: "var(--teal)",
  demonstrated: "var(--green)",
  needs_revision: "var(--red)",
};

export default async function ProgressPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [progressMap, masteryMap, schedules, history, assessments, sims, diagMisses, caseRow, thinkbackCount] = await Promise.all([
    getLessonProgressMap(user.id),
    getMasteryMap(user.id),
    getReviewSchedules(user.id),
    many<HistoryRow>("SELECT concept_id, grade, previous_interval_days, new_interval_days, reviewed_at FROM review_history WHERE user_id = $1 ORDER BY reviewed_at DESC LIMIT 10", [user.id]),
    many<AssessmentRow>("SELECT id, scenario_id, overall_score, level, created_at, competency_scores FROM interview_assessments WHERE user_id = $1 ORDER BY created_at DESC LIMIT 8", [user.id]),
    getRecentSimulationAttempts(user.id, 8),
    many<{ concept_id: string }>("SELECT DISTINCT concept_id FROM quiz_attempts WHERE user_id = $1 AND attempt_kind = 'diagnostic' AND is_correct = false AND concept_id IS NOT NULL", [user.id]),
    many<{ count: number }>("SELECT count(DISTINCT simulation_id)::int AS count FROM simulation_attempts WHERE user_id = $1 AND simulation_id LIKE 'case:%' AND passed = true", [user.id]),
    many<{ count: number }>("SELECT count(*)::int AS count FROM quiz_attempts WHERE user_id = $1 AND attempt_kind = 'teach_back' AND is_correct = true", [user.id]),
  ]);

  const completedIds = new Set(Object.values(progressMap).filter((p) => p.status === "completed").map((p) => p.lessonId));
  const masteryValues = Object.values(masteryMap).filter((m) => m.evidenceCount > 0);
  const stateCounts: Record<MasteryState, number> = { not_introduced: TOTAL_CONCEPTS, learning: 0, practising: 0, developing: 0, demonstrated: 0, needs_revision: 0 };
  for (const [id, mastery] of Object.entries(masteryMap)) {
    if (!CONCEPT_BY_ID[id]) continue;
    stateCounts[mastery.state] += 1;
    stateCounts.not_introduced -= 1;
  }
  const understood = masteryValues.filter((m) => isUnderstood(m)).length;
  const casesCompleted = Number(caseRow[0]?.count ?? 0);
  const readiness = computeReadiness(assessments);
  const weak = findWeakConcepts(masteryMap, diagMisses.map((m) => m.concept_id), 8);
  const avgEase = schedules.length ? schedules.reduce((sum, s) => sum + s.ease, 0) / schedules.length : 0;
  const recentAssessments = assessments.slice(0, 4);
  const teachBacks = Number(thinkbackCount[0]?.count ?? 0);

  function masteriesSafe(m: { evidenceCount: number } | undefined): boolean {
    return Boolean(m && m.evidenceCount > 0);
  }
  function moduleStats(moduleId: string) {
    const concepts = CONCEPTS.filter((c) => c.moduleId === moduleId);
    const withEvidence = concepts.filter((c) => masteriesSafe(masteryMap[c.id])).length;
    const understoodCount = concepts.filter((c) => isUnderstood(masteryMap[c.id])).length;
    const revisionCount = concepts.filter((c) => masteryMap[c.id]?.state === "needs_revision").length;
    return { total: concepts.length, withEvidence, understoodCount, revisionCount };
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Progress</span>
          <h1>Evidence, not a completion bar.</h1>
          <p className="lead">Mastery grows from repeated evidence: knowledge checks, teach-backs, and spaced reviews.</p>
        </div>
        <Link href="/practice/review" className="btn btn-primary"><RotateCcw size={15} aria-hidden="true" /> Open daily review</Link>
      </div>

      <div className="stat-row-4">
        <div className="stat-card">
          <span className="stat-k">Lessons complete</span>
          <div className="stat-v">{completedIds.size}<small> / {TOTAL_LESSONS}</small></div>
          <div className="progress thin"><span style={{ width: `${(completedIds.size / TOTAL_LESSONS) * 100}%` }} /></div>
        </div>
        <div className="stat-card">
          <span className="stat-k">Concepts developing or better</span>
          <div className="stat-v">{understood}<small> / {TOTAL_CONCEPTS}</small></div>
          <div className="progress thin"><span style={{ width: `${(understood / TOTAL_CONCEPTS) * 100}%` }} /></div>
        </div>
        <div className="stat-card">
          <span className="stat-k">Concepts demonstrated</span>
          <div className="stat-v">{stateCounts.demonstrated}</div>
          <span className="stat-note">Needs repeated evidence and recall.</span>
        </div>
        <div className="stat-card">
          <span className="stat-k">Design studios complete</span>
          <div className="stat-v">{casesCompleted}<small> / {TOTAL_CASE_STUDIES}</small></div>
          <span className="stat-note">{teachBacks} successful teach-back{teachBacks === 1 ? "" : "s"}.</span>
        </div>
      </div>

      <div className="grid grid-sidebar">
        <div className="stack stack-5">
          <section className="card">
            <div className="section-head" style={{ marginBottom: 16 }}>
              <h2>Concept mastery</h2>
              <span className="small muted">{masteryValues.length} of {TOTAL_CONCEPTS} concepts have evidence</span>
            </div>
            <div className="progress thick" style={{ display: "flex", height: 16, background: "var(--surface-3)", borderRadius: 999 }} aria-label="Concept mastery distribution">
              {MASTERY_ORDER.filter((state) => state !== "not_introduced").map((state) => stateCounts[state] > 0 ? <span key={state} title={`${MASTERY_LABELS[state]}: ${stateCounts[state]}`} style={{ width: `${(stateCounts[state] / TOTAL_CONCEPTS) * 100}%`, background: STATE_COLOR[state], height: "100%" }} /> : null)}
            </div>
            <div className="mastery-legend">
              {MASTERY_ORDER.map((state) => (
                <div key={state} className="mastery-legend-item">
                  <span><span className="dot" style={{ background: STATE_COLOR[state] }} aria-hidden="true" />{MASTERY_LABELS[state]}</span>
                  <b>{stateCounts[state]}</b>
                </div>
              ))}
            </div>
            <p className="field-hint" style={{ marginTop: 14 }}>“Needs revision” means two or more lapses while strength is low. Only new correct evidence moves a concept back up.</p>
          </section>

          <section className="card">
            <div className="section-head" style={{ marginBottom: 12 }}>
              <h2>By module</h2>
              <span className="small muted">Concepts with evidence · developing+ · needs revision</span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Module</th><th>Week</th><th className="num">Lessons</th><th className="num">Evidence</th><th className="num">Developing+</th><th className="num">Revision</th></tr></thead>
                <tbody>
                  {MODULES.map((mod) => {
                    const stats = moduleStats(mod.id);
                    const lessons = LESSONS_BY_MODULE[mod.id] ?? [];
                    const done = lessons.length ? lessons.filter((l) => completedIds.has(l.id)).length : mod.id === "m29" ? casesCompleted : 0;
                    const total = lessons.length || (mod.id === "m29" ? CASE_STUDIES.length : 0);
                    return (
                      <tr key={mod.id}>
                        <td><b style={{ fontWeight: 600 }}>{mod.title}</b>{mod.id === "m29" ? <span className="tiny muted" style={{ display: "block" }}>Counted via studios.</span> : null}</td>
                        <td className="tiny muted">W{mod.week}</td>
                        <td className="num">{total > 0 ? `${done}/${total}` : "—"}</td>
                        <td className="num">{stats.total > 0 ? `${stats.withEvidence}/${stats.total}` : "—"}</td>
                        <td className="num">{stats.total > 0 ? stats.understoodCount : "—"}</td>
                        <td className="num" style={{ color: stats.revisionCount > 0 ? "var(--red)" : undefined }}>{stats.total > 0 ? stats.revisionCount : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <div className="section-head" style={{ marginBottom: 12 }}>
              <h2>Weak areas &amp; revision</h2>
              <Link href="/practice/drill?mode=weak" className="link-more">Drill weak areas <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            {weak.length === 0 ? (
              <div className="empty" style={{ padding: "26px 18px" }}>
                <div className="empty-icon"><Check size={20} aria-hidden="true" /></div>
                <h3>No weak areas flagged</h3>
                <p>Missed checks, lapses, and low-strength concepts will appear here.</p>
              </div>
            ) : (
              <div className="grid grid-2" style={{ gap: 10 }}>
                {weak.map((item) => (
                  <div key={item.concept.id} className="lab-stat">
                    <div className="row row-between row-wrap" style={{ gap: 6 }}>
                      <b style={{ fontSize: "0.9rem", fontWeight: 600 }}>{item.concept.name}</b>
                      <span className={`pill ${item.mastery?.state === "needs_revision" ? "pill-bad" : "pill-warn"}`}>{item.mastery ? `${MASTERY_LABELS[item.mastery.state]} · ${Math.round(item.mastery.strength)}%` : "Not practised"}</span>
                    </div>
                    <div className="small muted" style={{ marginTop: 5 }}>{item.reason}</div>
                    <Link href={`/learn/lessons/${item.concept.lessonId}`} className="small" style={{ display: "inline-flex", gap: 4, alignItems: "center", marginTop: 7, fontWeight: 600 }}>Revisit lesson <ArrowRight size={12} aria-hidden="true" /></Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <div className="section-head" style={{ marginBottom: 12 }}>
              <h2>Recent reviews</h2>
              <span className="small muted">{schedules.length} scheduled · avg ease {schedules.length ? avgEase.toFixed(2) : "—"}</span>
            </div>
            {history.length === 0 ? (
              <div className="empty" style={{ padding: "24px 18px" }}>
                <div className="empty-icon"><Clock size={19} aria-hidden="true" /></div>
                <h3>No review history yet</h3>
                <p>Finish a lesson and your first review will be scheduled.</p>
              </div>
            ) : (
              <div className="stack stack-3">
                {history.map((row, index) => {
                  const concept = CONCEPT_BY_ID[row.concept_id];
                  return (
                    <div key={`${row.concept_id}-${index}`} className="row row-between row-wrap" style={{ gap: 8, paddingBottom: index < history.length - 1 ? 10 : 0, borderBottom: index < history.length - 1 ? "1px solid var(--line)" : "none" }}>
                      <div style={{ minWidth: 0 }}>
                        <b style={{ fontSize: "0.88rem", fontWeight: 600 }}>{concept?.name ?? row.concept_id}</b>
                        <div className="tiny muted">{concept ? MODULE_BY_ID[concept.moduleId]?.title : ""} · {relativeTime(new Date(row.reviewed_at).toISOString())}</div>
                      </div>
                      <div className="row row-wrap" style={{ gap: 6 }}>
                        <span className="tiny muted">{row.previous_interval_days < 0.05 ? "10 min" : `${Math.round(row.previous_interval_days)}d`} → {row.new_interval_days < 0.05 ? "10 min" : `${Math.round(row.new_interval_days)}d`}</span>
                        <span className={`pill ${row.grade === 1 ? "pill-bad" : row.grade === 2 ? "pill-warn" : "pill-good"}`}>{["Again", "Hard", "Good", "Easy"][row.grade - 1]}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="stack stack-4">
          <section className="card info-card">
            <div className="section-head" style={{ marginBottom: 0 }}>
              <h2>Interview readiness</h2>
              <MessagesSquare size={17} style={{ color: "var(--violet)" }} aria-hidden="true" />
            </div>
            {readiness.overall === null ? (
              <p className="small muted">Complete a mock interview to generate competency scores.</p>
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
              </>
            )}
            <Link href="/interview" className="btn btn-outline btn-sm btn-block">Open interview room <ArrowRight size={14} aria-hidden="true" /></Link>
          </section>

          <section className="card info-card">
            <h2>Recent interview reports</h2>
            {recentAssessments.length === 0 ? (
              <p className="small muted">No completed interviews yet.</p>
            ) : (
              <div className="stack stack-2">
                {recentAssessments.map((assessment) => {
                  const scenario = assessment.scenario_id === FINAL_ASSESSMENT.id ? FINAL_ASSESSMENT : INTERVIEW_SCENARIO_BY_ID[assessment.scenario_id];
                  return (
                    <Link key={assessment.id} href={`/interview/reports/${assessment.id}`} className="side-list-item">
                      <div style={{ minWidth: 0 }}>
                        <b style={{ fontSize: "0.86rem", fontWeight: 600, display: "block" }}>{scenario?.title ?? assessment.scenario_id}</b>
                        <span className="tiny muted">{assessment.level} · {relativeTime(new Date(assessment.created_at).toISOString())}</span>
                      </div>
                      <span className="pill pill-accent">{Math.round(Number(assessment.overall_score))}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card info-card">
            <div className="section-head" style={{ marginBottom: 0 }}>
              <h2>Recent lab runs</h2>
              <FlaskConical size={16} style={{ color: "var(--green)" }} aria-hidden="true" />
            </div>
            {sims.length === 0 ? (
              <p className="small muted">No lab runs recorded yet.</p>
            ) : (
              <div className="stack stack-2">
                {sims.map((sim) => (
                  <div key={sim.id} className="row row-between row-wrap" style={{ gap: 7, fontSize: "0.82rem", paddingBottom: 8, borderBottom: "1px solid var(--line)" }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <span style={{ display: "block", color: "var(--ink-2)" }}>{sim.summary ?? sim.simulation_id}</span>
                      <span className="tiny muted">{relativeTime(sim.created_at)}</span>
                    </div>
                    {sim.passed !== null ? <span className={`pill ${sim.passed ? "pill-good" : "pill-warn"}`}>{sim.score !== null ? `${Math.round(sim.score)}%` : sim.passed ? "Passed" : "Not yet"}</span> : null}
                  </div>
                ))}
              </div>
            )}
            <Link href="/lab" className="btn btn-outline btn-sm btn-block">Open labs <ArrowRight size={14} aria-hidden="true" /></Link>
          </section>

          <section className="card card-soft">
            <p className="small muted">No single completion score, streak, or overall mastery number. Just the specific ideas you know and the ones to revisit.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
