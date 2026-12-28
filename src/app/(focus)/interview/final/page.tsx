import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CircleAlert, Clock, FileText, ShieldCheck, Target } from "lucide-react";
import StartFinalButton from "@/components/interview/StartFinalButton";
import { FINAL_ASSESSMENT } from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { many } from "@/lib/db";
import { COMPETENCIES } from "@/lib/learning";

export const dynamic = "force-dynamic";
export const metadata = { title: "Final Architecture Assessment" };

type AttemptRow = { id: string; overall_score: string | number; level: string; created_at: string | Date };

export default async function FinalAssessmentPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const attempts = await many<AttemptRow>("SELECT id, overall_score, level, created_at FROM interview_assessments WHERE user_id = $1 AND scenario_id = $2 ORDER BY created_at DESC LIMIT 5", [user.id, FINAL_ASSESSMENT.id]);
  const totalMinutes = FINAL_ASSESSMENT.stages.reduce((sum, stage) => sum + stage.minutes, 0);

  return (
    <div className="page" style={{ paddingTop: 18 }}>
      <div className="row row-between row-wrap" style={{ marginBottom: 16 }}>
        <Link href="/interview" className="btn btn-ghost btn-sm"><ArrowLeft size={15} aria-hidden="true" /> Interview Room</Link>
        <span className="pill pill-accent">Module 30 · Final Architecture Assessment</span>
      </div>

      <section className="card card-dark" style={{ padding: "clamp(22px, 3.6vw, 40px)", marginBottom: 18 }}>
        <div className="grid grid-60-40" style={{ gap: 26, alignItems: "center" }}>
          <div>
            <span className="eyebrow" style={{ color: "var(--lime)" }}>Unfamiliar problem · independent design</span>
            <h1 className="display" style={{ color: "#fff", fontSize: "clamp(2.2rem, 4.4vw, 3.9rem)", lineHeight: 0.97, marginTop: 10 }}>{FINAL_ASSESSMENT.title}</h1>
            <p style={{ color: "#c9d7e3", lineHeight: 1.65, marginTop: 14, maxWidth: "70ch" }}>{FINAL_ASSESSMENT.prompt}</p>
            <div className="row row-wrap" style={{ marginTop: 16 }}>
              <span className="pill pill-dark"><Clock size={11} aria-hidden="true" /> 60 minutes</span>
              <span className="pill pill-dark">{FINAL_ASSESSMENT.stages.length} stages</span>
              <span className="pill pill-dark">12 competencies</span>
              <span className="pill pill-dark">No hints · reference reasoning after submission</span>
            </div>
          </div>
          <div className="today-card">
            <span className="label">Before you begin</span>
            <div className="title">Design it independently. Get a detailed improvement report.</div>
            <div className="why">Twelve competencies, stage-by-stage feedback, and reference reasoning. No single correct stack.</div>
            <StartFinalButton scenarioId={FINAL_ASSESSMENT.id} />
            <p className="tiny" style={{ color: "#9db2c4" }}>The 60-minute countdown starts immediately. An unfinished attempt is abandoned when you restart.</p>
          </div>
        </div>
      </section>

      <div className="grid grid-sidebar">
        <div className="stack stack-5">
          <section className="card">
            <span className="eyebrow">The brief</span>
            <h2 style={{ marginTop: 7, marginBottom: 10, fontSize: "1.28rem" }}>Context & requirements</h2>
            <p className="small" style={{ color: "var(--ink-2)", lineHeight: 1.65, marginBottom: 14 }}>{FINAL_ASSESSMENT.context}</p>
            <div className="table-wrap" style={{ marginBottom: 14 }}>
              <table className="data-table">
                <thead><tr><th>Scale assumption</th><th>Value</th></tr></thead>
                <tbody>{FINAL_ASSESSMENT.scaleAssumptions.map((item) => <tr key={item.label}><td>{item.label}</td><td><b>{item.value}</b></td></tr>)}</tbody>
              </table>
            </div>
            <div className="field-label" style={{ marginBottom: 7 }}>Constraints</div>
            <div className="chips">{FINAL_ASSESSMENT.constraints.map((item) => <span key={item} className="pill pill-outline" style={{ whiteSpace: "normal", height: "auto", padding: "5px 10px", textAlign: "left", lineHeight: 1.45, maxWidth: "100%" }}>{item}</span>)}</div>
            <p className="tiny muted" style={{ marginTop: 12 }}>Some details are intentionally open. State your assumptions and defend your choices.</p>
          </section>

          <section className="card">
            <div className="section-head" style={{ marginBottom: 10 }}><h2>Assessment stages</h2><span className="small muted">suggested pace ≈ {totalMinutes} min</span></div>
            <div className="ordered-steps">
              {FINAL_ASSESSMENT.stages.map((stage, index) => (
                <div key={stage.id} className="ordered-step" style={{ paddingBottom: 12 }}>
                  <span className="num" aria-hidden="true">{index + 1}</span>
                  <div>
                    <div className="row row-between row-wrap" style={{ gap: 7 }}><h4>{stage.title}</h4><span className="pill pill-outline">{COMPETENCIES.find((c) => c.id === stage.competency)?.label ?? stage.competency} · ~{stage.minutes} min</span></div>
                    <p className="small muted" style={{ marginTop: 3 }}>{stage.prompt}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="stack stack-4">
          <section className="card">
            <span className="pill pill-teal"><Target size={12} aria-hidden="true" /> How you are scored</span>
            <p className="small muted" style={{ marginTop: 9 }}>{FINAL_ASSESSMENT.scoringNote}</p>
            <div className="stack stack-2" style={{ marginTop: 12 }}>
              {[
                ["0 · Not evidenced", "No relevant reasoning shown"],
                ["1 · Emerging", "25–49% of reasoning points covered"],
                ["2 · Developing", "50–69% of reasoning points covered"],
                ["3 · Strong", "70–84% of reasoning points covered"],
                ["4 · Exemplary", "85%+ of reasoning points covered"],
              ].map(([label, desc]) => <div key={label} className="row row-between row-wrap" style={{ fontSize: "0.82rem", paddingBottom: 6, borderBottom: "1px solid var(--line)" }}><b>{label}</b><span className="muted">{desc}</span></div>)}
            </div>
            <p className="tiny muted" style={{ marginTop: 9 }}>Scores reflect reasoning coverage, not vocabulary. This is a study aid, not a certification.</p>
          </section>

          <section className="card card-soft">
            <span className="pill pill-outline"><ShieldCheck size={12} aria-hidden="true" /> Conduct</span>
            <ul className="list-check" style={{ marginTop: 10 }}>
              <li><Check size={15} aria-hidden="true" /><span>Work without notes, AI assistance, or another person.</span></li>
              <li><Check size={15} aria-hidden="true" /><span>Do not stop for polish. Aim for clear decisions and named trade-offs.</span></li>
              <li><Check size={15} aria-hidden="true" /><span>If you run short on time, prioritise requirements, estimates, architecture, data, and reliability.</span></li>
            </ul>
          </section>

          <section className="card">
            <div className="row row-between" style={{ marginBottom: 8 }}><h2 style={{ fontSize: "1.04rem" }}>Previous final attempts</h2><FileText size={16} style={{ color: "var(--teal)" }} aria-hidden="true" /></div>
            {attempts.length === 0 ? <p className="small muted">No attempts yet. Most learners take this after Week 5.</p> : (
              <div className="stack stack-2">
                {attempts.map((attempt) => (
                  <Link key={attempt.id} href={`/interview/reports/${attempt.id}`} className="row row-between" style={{ textDecoration: "none", color: "var(--ink)", background: "var(--surface-2)", padding: "9px 10px", borderRadius: 10 }}>
                    <span className="small"><b>{new Date(attempt.created_at).toLocaleDateString()}</b><span className="muted" style={{ display: "block" }}>{attempt.level}</span></span>
                    <span className="pill pill-accent">{Math.round(Number(attempt.overall_score))}/100 <ArrowRight size={12} aria-hidden="true" /></span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <div className="callout"><CircleAlert size={16} aria-hidden="true" /><div>Need practice first? Return to the <Link href="/interview">Interview Room</Link> for guided or untimed scenarios, or revisit the <Link href="/learn/lessons/m28-l01">interview framework lesson</Link>.</div></div>
        </aside>
      </div>
    </div>
  );
}
