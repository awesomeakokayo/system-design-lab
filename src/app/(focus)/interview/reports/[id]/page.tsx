import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CircleAlert, Clock, FlaskConical, MessageSquare, RotateCcw, Target } from "lucide-react";
import AIReportFeedback from "@/components/interview/AIReportFeedback";
import { FINAL_ASSESSMENT, INTERVIEW_SCENARIO_BY_ID } from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { COMPETENCIES, levelFromScore } from "@/lib/learning";

export const dynamic = "force-dynamic";
export const metadata = { title: "Interview report" };

type CompetencyScore = { id: string; label: string; short?: string; score: number | null; level: number; levelLabel: string; stageCount: number; evidenceStageIds: string[] };
type StageFeedback = { stageId: string; title: string; competency: string; score: number; answered: boolean; recognized: string[]; missed: string[]; wordCount: number; expertAnswer: string; coaching: string; hint: string };
type Feedback = { summary: string; stageFeedback: StageFeedback[]; strengths: { id: string; label: string; score: number | null }[]; gaps: { id: string; label: string; score: number | null }[] };

type Row = {
  id: string;
  session_id: string;
  scenario_id: string;
  competency_scores: CompetencyScore[];
  overall_score: string | number;
  level: string;
  feedback: Feedback;
  source: string;
  created_at: string | Date;
  mode: string;
  started_at: string | Date;
  completed_at: string | Date | null;
  duration_seconds: number;
  state: { answers?: Record<string, string> };
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

export default async function InterviewReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const row = await one<Row>(
    `SELECT a.id, a.session_id, a.scenario_id, a.competency_scores, a.overall_score, a.level, a.feedback, a.source, a.created_at,
            s.mode, s.started_at, s.completed_at, s.duration_seconds, s.state
     FROM interview_assessments a JOIN interview_sessions s ON s.id = a.session_id
     WHERE a.id::text = $1 AND a.user_id = $2`,
    [id, user.id],
  );
  if (!row) notFound();
  const isFinal = row.scenario_id === FINAL_ASSESSMENT.id;
  const scenario = isFinal ? FINAL_ASSESSMENT : INTERVIEW_SCENARIO_BY_ID[row.scenario_id];
  if (!scenario) notFound();
  const competencyScores: CompetencyScore[] = Array.isArray(row.competency_scores)
    ? row.competency_scores
    : COMPETENCIES.map((c) => ({ id: c.id, label: c.label, short: c.short, score: null, level: 0, levelLabel: "Not assessed", stageCount: 0, evidenceStageIds: [] }));
  const feedback = row.feedback ?? { summary: "", stageFeedback: [], strengths: [], gaps: [] };
  const overall = Math.round(Number(row.overall_score));
  const overallLevel = levelFromScore(overall);
  const answers = row.state?.answers ?? {};
  const stageFeedback = Array.isArray(feedback.stageFeedback) ? feedback.stageFeedback : [];
  const sortedCompetencies = [...competencyScores].sort((a, b) => COMPETENCIES.findIndex((c) => c.id === a.id) - COMPETENCIES.findIndex((c) => c.id === b.id));
  const assessed = competencyScores.filter((c) => c.score !== null);
  const strengths = assessed.filter((c) => (c.score ?? 0) >= 70).sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 4);
  const gaps = [...assessed].sort((a, b) => (a.score ?? 0) - (b.score ?? 0)).slice(0, 4);
  const created = new Date(row.created_at);

  return (
    <div className="page" style={{ paddingTop: 18 }}>
      <div className="row row-between row-wrap" style={{ marginBottom: 16 }}>
        <Link href="/interview" className="btn btn-ghost btn-sm"><ArrowLeft size={15} aria-hidden="true" /> Interview Room</Link>
        <span className="pill pill-outline">{isFinal ? "Final architecture assessment" : "Mock interview report"} · {row.mode} mode</span>
      </div>

      <section className="card card-dark" style={{ padding: "clamp(22px, 3.4vw, 38px)", marginBottom: 18 }}>
        <div className="grid grid-60-40" style={{ gap: 24, alignItems: "center" }}>
          <div>
            <span className="eyebrow" style={{ color: "var(--lime)" }}>{isFinal ? "Final assessment report" : "Interview report"} · {created.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
            <h1 className="display" style={{ color: "#fff", fontSize: "clamp(2.1rem, 4vw, 3.5rem)", lineHeight: 0.99, marginTop: 10 }}>{scenario.title}</h1>
            <div className="row row-wrap" style={{ marginTop: 14, gap: 7 }}>
              <span className="pill pill-dark"><Clock size={11} aria-hidden="true" /> {formatDuration(row.duration_seconds)}</span>
              <span className="pill pill-dark">{stageFeedback.filter((s) => s.answered).length} of {stageFeedback.length} stages answered</span>
              <span className="pill pill-dark">Rubric level {overallLevel.level} · {overallLevel.label}</span>
            </div>
            <p style={{ color: "#c9d7e3", marginTop: 14, lineHeight: 1.65, fontSize: "0.93rem", maxWidth: "72ch" }}>{feedback.summary}</p>
          </div>
          <div className="row" style={{ justifyContent: "center", gap: 18 }}>
            <div className="score-ring" style={{ ["--pct" as string]: Math.max(0, Math.min(100, overall)), background: `conic-gradient(var(--lime) ${overall}%, rgba(255,255,255,.12) 0)`, width: 148, height: 148 }}>
              <div className="val"><b style={{ color: "#fff", fontSize: "2.3rem" }}>{overall}</b><span style={{ color: "#9db2c4" }}>/ 100 · {overallLevel.label}</span></div>
            </div>
          </div>
        </div>
        <div className="row row-wrap" style={{ marginTop: 20 }}>
          <Link href={isFinal ? "/interview/final" : "/interview"} className="btn btn-lime"><RotateCcw size={15} aria-hidden="true" /> {isFinal ? "Retake final assessment" : "Practise another scenario"}</Link>
          <Link href="/practice/drill?mode=weak" className="btn" style={{ background: "rgba(255,255,255,.08)", color: "#fff", borderColor: "rgba(255,255,255,.14)" }}><Target size={15} aria-hidden="true" /> Drill weak areas</Link>
          <Link href="/dashboard" className="btn btn-ghost" style={{ color: "#dce7f1" }}>Dashboard</Link>
        </div>
      </section>

      <div className="stack stack-5">
        <section className="card">
          <div className="section-head" style={{ marginBottom: 12 }}>
            <div><h2 style={{ fontSize: "1.22rem" }}>Competency assessment</h2><p className="small muted" style={{ marginTop: 4 }}>Rated 0–4 from coverage of the expected reasoning points.</p></div>
          </div>
          <div className="grid grid-2" style={{ gap: 12 }}>
            {sortedCompetencies.map((comp) => (
              <div key={comp.id} className="card card-soft" style={{ padding: "13px 14px" }}>
                <div className="row row-between row-wrap" style={{ gap: 6, marginBottom: 6 }}>
                  <b style={{ fontSize: "0.9rem" }}>{comp.label}</b>
                  <div className="row" style={{ gap: 6 }}><span className={`pill ${comp.level >= 3 ? "pill-good" : comp.level === 2 ? "pill-warn" : comp.level === 1 ? "pill-accent" : "pill-outline"}`}>{comp.score === null ? comp.levelLabel : comp.levelLabel}</span><span className="mono tiny muted">{comp.score === null ? "—" : `${comp.score}%`}</span></div>
                </div>
                <div className="progress thin"><span className={comp.level >= 3 ? "good" : comp.level === 2 ? "warn" : comp.level === 1 ? "" : "bad"} style={{ width: `${comp.score ?? 0}%` }} /></div>
                <div className="tiny muted" style={{ marginTop: 5 }}>Level {comp.level} of 4 · {comp.stageCount} stage{comp.stageCount === 1 ? "" : "s"} assessed{comp.score !== null && comp.score < 25 ? " · below the threshold for Emerging" : ""}</div>
              </div>
            ))}
          </div>
          <div className="row row-wrap" style={{ marginTop: 12, gap: 14 }}>
            <div className="row row-wrap" style={{ gap: 6 }}><span className="mono tiny muted">LEGEND</span><span className="pill pill-outline">0 Not evidenced</span><span className="pill pill-accent">1 Emerging</span><span className="pill pill-warn">2 Developing</span><span className="pill pill-good">3 Strong</span><span className="pill pill-lime">4 Exemplary</span></div>
          </div>
        </section>

        <div className="grid grid-2" style={{ alignItems: "start" }}>
          <section className="card">
            <h2 style={{ fontSize: "1.12rem", marginBottom: 10 }}><Check size={16} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5, color: "var(--green)" }} aria-hidden="true" />Relative strengths</h2>
            {strengths.length === 0 ? <p className="small muted">No competency reached Strong (70%+) this time. Pick one gap, revise it, and retry.</p> : (
              <div className="stack stack-2">
                {strengths.map((item) => <div key={item.id} className="row row-between small" style={{ paddingBottom: 7, borderBottom: "1px solid var(--line)" }}><span><b>{item.label}</b></span><span className="pill pill-good">{item.score}%</span></div>)}
              </div>
            )}
          </section>
          <section className="card">
            <h2 style={{ fontSize: "1.12rem", marginBottom: 10 }}><Target size={16} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5, color: "var(--accent)" }} aria-hidden="true" />Priority gaps</h2>
            {gaps.length === 0 ? <p className="small muted">No assessed competencies yet.</p> : (
              <div className="stack stack-2">
                {gaps.map((item) => <div key={item.id} className="row row-between small" style={{ paddingBottom: 7, borderBottom: "1px solid var(--line)" }}><span><b>{item.label}</b><span className="muted"> · {levelFromScore(item.score ?? 0).label}</span></span><span className={`pill ${(item.score ?? 0) >= 70 ? "pill-good" : (item.score ?? 0) >= 50 ? "pill-warn" : "pill-bad"}`}>{item.score ?? 0}%</span></div>)}
              </div>
            )}
            <p className="tiny muted" style={{ marginTop: 10 }}>Pick one missed cue, rewrite that stage in your own words, then try again.</p>
          </section>
        </div>

        <section className="stack stack-3">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div><h2 style={{ fontSize: "1.22rem" }}>Stage-by-stage feedback & reference reasoning</h2><p className="small muted" style={{ marginTop: 4 }}>Open a stage to compare your answer with one strong reference. It is not the only valid design.</p></div>
          </div>
          {stageFeedback.map((item, index) => {
            const competency = competencyScores.find((c) => c.id === item.competency);
            const learnerAnswer = (answers[item.stageId] ?? "").trim();
            const scorePct = Math.round(item.score * 100);
            return (
              <details key={item.stageId} className="card" open={index < 2 && scorePct < 60} style={{ padding: "16px 18px" }}>
                <summary style={{ cursor: "pointer", listStyle: "none" }}>
                  <div className="row row-between row-wrap" style={{ gap: 10 }}>
                    <div className="row row-start" style={{ gap: 10, flex: 1, minWidth: 240 }}>
                      <span className={`pill ${scorePct >= 70 ? "pill-good" : scorePct >= 50 ? "pill-warn" : "pill-bad"}`}>{String(index + 1).padStart(2, "0")}</span>
                      <div><b style={{ fontSize: "0.95rem" }}>{item.title}</b><div className="tiny muted" style={{ marginTop: 2 }}>{COMPETENCIES.find((c) => c.id === item.competency)?.label ?? item.competency} · {item.answered ? `${item.wordCount} words` : "unanswered"}{competency?.score !== null ? ` · competency ${competency?.score}%` : ""}</div></div>
                    </div>
                    <div className="row row-wrap" style={{ gap: 6 }}><span className={`pill ${scorePct >= 70 ? "pill-good" : scorePct >= 50 ? "pill-warn" : "pill-bad"}`}>{item.answered ? `${Math.round(item.score * (item.missed.length + item.recognized.length))} / ${item.missed.length + item.recognized.length} ideas · ${scorePct}%` : "0% · no answer"}</span><span className="tiny muted">open ↓</span></div>
                  </div>
                </summary>
                <div className="stack stack-3" style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
                  {item.recognized.length + item.missed.length > 0 ? (
                    <div className="chips">
                      {item.recognized.map((cue) => <span key={cue} className="pill pill-good"><Check size={11} aria-hidden="true" /> {cue}</span>)}
                      {item.missed.map((cue) => <span key={cue} className="pill pill-warn"><CircleAlert size={11} aria-hidden="true" /> {cue}</span>)}
                    </div>
                  ) : null}
                  <div className="grid grid-2" style={{ alignItems: "start", gap: 14 }}>
                    <div className="card card-soft" style={{ padding: 14 }}>
                      <div className="mono tiny muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Your saved answer</div>
                      {learnerAnswer ? <p className="small" style={{ whiteSpace: "pre-line", lineHeight: 1.62, color: "var(--ink-2)" }}>{learnerAnswer}</p> : <p className="small muted">You did not answer this stage. A strong answer is shown on the right; compare it with what you would say now.</p>}
                    </div>
                    <div className="card card-soft" style={{ padding: 14, background: "var(--surface-2)" }}>
                      <div className="mono tiny muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Reference reasoning</div>
                      <p className="small" style={{ lineHeight: 1.62, color: "var(--ink-2)" }}>{item.expertAnswer}</p>
                      <p className="small" style={{ marginTop: 9, color: "var(--ink)" }}><b>Coaching note:</b> {item.coaching}</p>
                    </div>
                  </div>
                  <p className="tiny muted">Scored against reasoning-point coverage, not exact wording. If your answer took a different valid approach and named the trade-offs, compare it with the reference rather than rewriting it to match.</p>
                </div>
              </details>
            );
          })}
        </section>

        <AIReportFeedback sessionId={row.session_id} />

        <div className="callout">
          <FlaskConical size={17} aria-hidden="true" />
          <div><b>Turn this report into practice.</b> Pick your lowest competency above and revise that stage in your own words. Then run the same scenario again in guided mode and compare the competency scores, not just the overall number. Readiness combines this evidence with other interviews; one score does not predict hiring outcomes.</div>
        </div>
      </div>

      <div className="row row-wrap" style={{ marginTop: 20 }}>
        <Link href="/interview" className="btn btn-primary"><MessageSquare size={15} aria-hidden="true" /> Back to Interview Room</Link>
        <Link href="/progress" className="btn btn-outline">View progress <ArrowRight size={15} aria-hidden="true" /></Link>
        {isFinal ? <Link href="/learn/lessons/m30-l01" className="btn btn-ghost">Revisit Module 30</Link> : null}
      </div>
    </div>
  );
}
