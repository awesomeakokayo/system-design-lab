"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronRight, CircleAlert, Clock, ExternalLink, Lightbulb, ListChecks, LoaderCircle, RotateCcw, Target, X } from "lucide-react";
import type { CaseStudy } from "@/content/caseStudyTypes";
import { evaluateRubric, type RubricResult } from "@/lib/learning";
import { recordLabAttempt } from "@/lib/client";
import { caseMedia } from "@/lib/caseMedia";

type StageAttempt = { text: string; rubric: RubricResult };

export default function CaseStudyStudio({ study, alreadyCompleted }: { study: CaseStudy; alreadyCompleted: boolean }) {
  const [index, setIndex] = useState(0);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [attempts, setAttempts] = useState<Record<string, StageAttempt>>({});
  const [hintShown, setHintShown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(alreadyCompleted ? true : null);
  const [error, setError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const stage = study.stages[index];
  const attempt = attempts[stage.id];
  const currentText = texts[stage.id] ?? "";
  const attemptedCount = study.stages.filter((item) => attempts[item.id]).length;
  const avgCoverage = attemptedCount > 0 ? study.stages.reduce((sum, item) => sum + (attempts[item.id]?.rubric.score ?? 0), 0) / attemptedCount : 0;
  const allAttempted = attemptedCount === study.stages.length;
  const minLength = stage.minLength ?? 80;
  const media = caseMedia(study.id);

  const phaseLabel = useMemo(() => ({
    requirements: "Requirements",
    estimation: "Estimation",
    api: "API design",
    data: "Data model",
    architecture: "Architecture",
    scale: "Scaling",
    reliability: "Reliability",
    security: "Security",
    tradeoffs: "Trade-offs",
  }[stage.phase]), [stage.phase]);

  function submitStage() {
    if (currentText.trim().length < minLength) return;
    const rubric = evaluateRubric(currentText, stage.expectedPoints, { minLength: 25, passScore: 0.5 });
    setAttempts((current) => ({ ...current, [stage.id]: { text: currentText, rubric } }));
    setHintShown(false);
  }

  function reviseStage() {
    setAttempts((current) => {
      const next = { ...current };
      delete next[stage.id];
      return next;
    });
  }

  async function continueNext() {
    if (!attempt) return;
    if (index < study.stages.length - 1) {
      setIndex(index + 1);
      setHintShown(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // Last stage attempted: finish and record once.
    setSubmitting(true);
    setError(null);
    const results = study.stages.map((item) => {
      const entry = item.id === stage.id ? { text: currentText, rubric: evaluateRubric(currentText, item.expectedPoints, { minLength: 25, passScore: 0.5 }) } : attempts[item.id];
      return entry ? { stageId: item.id, coverage: entry.rubric.score, recognized: entry.rubric.recognized, missed: entry.rubric.missed, words: entry.text.trim().split(/\s+/).filter(Boolean).length } : null;
    }).filter(Boolean);
    const average = results.length ? results.reduce((sum, item) => sum + (item?.coverage ?? 0), 0) / results.length : 0;
    const ok = await recordLabAttempt({
      simulationId: `case:${study.id}`,
      score: Math.round(average * 100),
      passed: true,
      summary: `Case study completed: ${study.title} — ${results.length} design stages attempted, ${Math.round(average * 100)}% reference-point coverage`,
      result: { caseId: study.id, stages: results },
    });
    setSaved(ok);
    setSubmitting(false);
    setFinished(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetStudio() {
    setTexts({});
    setAttempts({});
    setIndex(0);
    setHintShown(false);
    setFinished(false);
    setSaved(null);
    setError(null);
  }

  if (finished) {
    return (
      <div className="page" style={{ paddingTop: 18 }}>
        <div className="row row-between row-wrap" style={{ marginBottom: 16 }}>
          <Link href="/learn" className="btn btn-ghost btn-sm"><ArrowLeft size={15} aria-hidden="true" /> Back to curriculum</Link>
          <span className="pill pill-good"><CheckCircle2 size={12} aria-hidden="true" /> Case studio complete</span>
        </div>

        <section className="card card-dark" style={{ padding: "clamp(22px, 3.4vw, 38px)", marginBottom: 18 }}>
          <span className="eyebrow" style={{ color: "var(--lime)" }}>Worked reference now unlocked</span>
          <h1 className="display" style={{ color: "#fff", fontSize: "clamp(2.1rem, 4.2vw, 3.7rem)", lineHeight: 0.98, marginTop: 10 }}>{study.title}</h1>
          <p style={{ color: "#c9d7e3", marginTop: 12, maxWidth: "68ch", lineHeight: 1.65 }}>You attempted all {study.stages.length} stages with {Math.round(avgCoverage * 100)}% average reference-point coverage. It is a self-check cue, not a grade.</p>
          <div className="row row-wrap" style={{ marginTop: 16 }}>
            <Link href="/learn" className="btn btn-lime">Next case study <ArrowRight size={15} aria-hidden="true" /></Link>
            <button type="button" className="btn" onClick={resetStudio} style={{ background: "rgba(255,255,255,.08)", color: "#fff", borderColor: "rgba(255,255,255,.14)" }}><RotateCcw size={15} aria-hidden="true" /> Attempt again</button>
            <Link href="/practice/drill?mode=weak" className="btn btn-ghost" style={{ color: "#dce7f1" }}>Drill weak concepts</Link>
          </div>
          <p className="tiny" style={{ color: "#9db2c4", marginTop: 10 }}>{saved === false ? "Completion could not be recorded on the server, so this case study is not marked complete in your progress." : saved ? "Completion recorded in your lab history." : ""}</p>
        </section>

        <div className="stack stack-5">
          <section className="card">
            <span className="eyebrow">Reference architecture</span>
            <h2 style={{ marginTop: 7, marginBottom: 8, fontSize: "1.3rem" }}>{study.referenceArchitecture.title}</h2>
            <p className="small" style={{ color: "var(--ink-2)", lineHeight: 1.65, marginBottom: 16 }}>{study.referenceArchitecture.summary}</p>
            <div className="ordered-steps">
              {study.referenceArchitecture.flow.map((step, i) => (
                <div key={step.label} className="ordered-step" style={{ paddingBottom: 13 }}>
                  <span className="num" aria-hidden="true">{i + 1}</span>
                  <div><h4>{step.label}</h4><p>{step.detail}</p></div>
                </div>
              ))}
            </div>
            <div className="row row-wrap" style={{ gap: 6, marginTop: 6 }}>{study.referenceArchitecture.components.map((component) => <span key={component} className="pill pill-teal">{component}</span>)}</div>
          </section>

          <div className="grid grid-2" style={{ alignItems: "start" }}>
            <section className="card">
              <h2 style={{ fontSize: "1.12rem", marginBottom: 10 }}>API design</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Method</th><th>Path</th><th>Purpose & idempotency</th></tr></thead>
                  <tbody>{study.apiDesign.map((endpoint) => <tr key={`${endpoint.method}-${endpoint.path}`}><td><span className="pill pill-outline mono">{endpoint.method}</span></td><td className="mono" style={{ fontSize: "0.76rem" }}>{endpoint.path}</td><td>{endpoint.purpose}{endpoint.idempotency ? <span className="muted" style={{ display: "block", marginTop: 3 }}><b>Idempotency:</b> {endpoint.idempotency}</span> : null}</td></tr>)}</tbody>
                </table>
              </div>
            </section>
            <section className="card">
              <h2 style={{ fontSize: "1.12rem", marginBottom: 10 }}>Database considerations</h2>
              <ul className="list-check">{study.databaseConsiderations.map((item) => <li key={item}><Check size={15} style={{ color: "var(--teal)" }} aria-hidden="true" /><span>{item}</span></li>)}</ul>
              <h2 style={{ fontSize: "1.06rem", margin: "16px 0 9px" }}>Data flow</h2>
              <ol className="stack stack-2" style={{ paddingLeft: 19, margin: 0 }}>{study.dataFlow.map((item) => <li key={item} className="small" style={{ color: "var(--ink-2)" }}>{item}</li>)}</ol>
            </section>
          </div>

          <div className="grid grid-2" style={{ alignItems: "start" }}>
            {[
              { title: "Scaling decisions", items: study.scalingDecisions },
              { title: "Reliability", items: study.reliability },
              { title: "Security", items: study.security },
              { title: "Cost considerations", items: study.costConsiderations },
            ].map((block) => (
              <section key={block.title} className="card">
                <h2 style={{ fontSize: "1.12rem", marginBottom: 10 }}>{block.title}</h2>
                <ul className="list-check">{block.items.map((item) => <li key={item}><ChevronRight size={15} style={{ color: "var(--accent)", flexShrink: 0 }} aria-hidden="true" /><span>{item}</span></li>)}</ul>
              </section>
            ))}
          </div>

          <section className="card">
            <h2 style={{ fontSize: "1.12rem", marginBottom: 10 }}>Architectural trade-offs</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Decision</th><th>Choice</th><th>Because</th><th>What it costs</th></tr></thead>
                <tbody>{study.tradeoffs.map((item) => <tr key={item.decision}><td><b>{item.decision}</b></td><td>{item.choice}</td><td>{item.because}</td><td>{item.cost}</td></tr>)}</tbody>
              </table>
            </div>
          </section>

          <div className="grid grid-2" style={{ alignItems: "start" }}>
            <section className="card">
              <h2 style={{ fontSize: "1.12rem", marginBottom: 10 }}>Alternative approaches</h2>
              <div className="stack stack-3">{study.alternatives.map((alt) => <div key={alt.approach} className="card card-soft" style={{ padding: 13 }}><b style={{ fontSize: "0.9rem" }}>{alt.approach}</b><p className="small" style={{ marginTop: 4, color: "var(--ink-2)" }}><b>When it wins:</b> {alt.whenItWins}</p><p className="small muted" style={{ marginTop: 3 }}><b>Trade-off:</b> {alt.tradeoff}</p></div>)}</div>
            </section>
            <section className="stack stack-4">
              <div className="card" style={{ borderColor: "transparent", background: "var(--red-soft)", boxShadow: "none" }}>
                <h2 style={{ fontSize: "1.08rem", marginBottom: 9, color: "var(--red)" }}>Interview traps for this problem</h2>
                <ul className="list-check">{study.interviewTraps.map((trap) => <li key={trap}><CircleAlert size={15} style={{ color: "var(--red)", flexShrink: 0 }} aria-hidden="true" /><span>{trap}</span></li>)}</ul>
              </div>
              <div className="card card-soft">
                <h2 style={{ fontSize: "1.04rem", marginBottom: 8 }}>Sources</h2>
                <div className="stack stack-2">{study.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="row row-start" style={{ gap: 8, textDecoration: "none", fontSize: "0.84rem" }}><ExternalLink size={14} style={{ flexShrink: 0, marginTop: 3 }} aria-hidden="true" /><span><b style={{ color: "var(--ink)" }}>{source.title}</b><span className="muted" style={{ display: "block" }}>{source.publisher}{source.verifiedOn ? ` · checked ${source.verifiedOn}` : ""}</span></span></a>)}</div>
              </div>
            </section>
          </div>
          <div className="callout"><Lightbulb size={17} aria-hidden="true" /><div><b>This reference is one sound design, not the only one.</b> If your design differs but satisfies the requirements, defends its trade-offs, names its failure modes, and controls cost, it may be equally valid. Use the stage feedback to see which ideas you missed, not to memorise a single stack.</div></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page" style={{ paddingTop: 22 }}>
      <div className="row row-between row-wrap" style={{ marginBottom: 20 }}>
        <Link href="/learn" className="btn btn-ghost btn-sm"><ArrowLeft size={15} aria-hidden="true" /> Back to curriculum</Link>
        <span className="pill pill-accent">{study.category}</span>
      </div>

      <div className="case-hero">
        <div className="stack stack-2">
          <span className="eyebrow">Design studio · try before the reveal</span>
          <h1>{study.title}</h1>
          <p className="lead">{study.tagline}</p>
          <div className="row row-wrap" style={{ marginTop: 4 }}>
            <span className="pill pill-outline"><Clock size={12} aria-hidden="true" /> ~{study.estimatedMinutes} min</span>
            <span className="pill pill-outline">{study.stages.length} design stages</span>
            <span className="pill pill-outline cap">{study.difficulty}</span>
            {alreadyCompleted ? <span className="pill pill-good"><Check size={12} aria-hidden="true" /> Previously completed · replay</span> : null}
          </div>
        </div>
        {media ? (
          <div className="case-cover">
            <img src={media.src} alt={media.alt} width={1000} height={750} />
          </div>
        ) : null}
      </div>

      <div className="grid grid-sidebar">
        <div className="stack stack-4" style={{ minWidth: 0 }}>
          <details className="card card-soft" open style={{ padding: "15px 18px" }}>
            <summary style={{ cursor: "pointer", fontWeight: 750, fontSize: "0.9rem" }}>Client brief, requirements, assumptions & constraints</summary>
            <div className="stack stack-4" style={{ marginTop: 14 }}>
              <p className="small" style={{ color: "var(--ink-2)", lineHeight: 1.65 }}>{study.problemStatement}</p>
              <div className="grid grid-2" style={{ gap: 14 }}>
                <div><div className="field-label" style={{ marginBottom: 6 }}>User requirements</div><ul className="stack stack-1 small muted" style={{ margin: 0, paddingLeft: 17 }}>{study.userRequirements.map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div><div className="field-label" style={{ marginBottom: 6 }}>Constraints</div><ul className="stack stack-1 small muted" style={{ margin: 0, paddingLeft: 17 }}>{study.constraints.map((item) => <li key={item}>{item}</li>)}</ul></div>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Scale assumption</th><th>Value</th><th>Note</th></tr></thead>
                  <tbody>{study.scaleAssumptions.map((item) => <tr key={item.label}><td>{item.label}</td><td><b>{item.value}</b></td><td className="small muted">{item.note}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="tiny muted">These scale numbers are illustrative assumptions for this exercise. If you need a different assumption, state it in your design note; what matters is that your reasoning and arithmetic are consistent with it.</p>
            </div>
          </details>

          <section className="card stage-card" style={{ padding: "clamp(18px, 2.6vw, 30px)" }}>
            <div className="row row-between row-wrap" style={{ marginBottom: 10 }}>
              <span className="pill pill-accent">Stage {index + 1} of {study.stages.length}</span>
              <span className="pill pill-teal">{phaseLabel}</span>
            </div>
            <h2 style={{ fontSize: "clamp(1.25rem, 2.1vw, 1.6rem)", lineHeight: 1.32, marginBottom: 12 }}>{stage.title}</h2>
            <p className="small" style={{ color: "var(--ink-2)", lineHeight: 1.65, marginBottom: 14, whiteSpace: "pre-line" }}>{stage.prompt}</p>

            {!attempt ? (
              <>
                <label className="field">
                  <span className="field-label">Your design note</span>
                  <textarea className="textarea" style={{ minHeight: 190, fontSize: "0.94rem" }} value={currentText} onChange={(event) => setTexts((current) => ({ ...current, [stage.id]: event.target.value }))} placeholder="Make a specific decision and defend it: name components, keys, numbers, failure handling, and the trade-off you accept." maxLength={7000} />
                  <span className="field-hint">{currentText.trim().split(/\s+/).filter(Boolean).length} words · write at least {minLength} characters before submitting for feedback. Your note is checked for key design ideas, not exact wording.</span>
                </label>
                <div className="row row-wrap" style={{ marginTop: 12 }}>
                  {stage.hint ? <button type="button" className="btn btn-outline btn-sm" onClick={() => setHintShown((v) => !v)}><Lightbulb size={14} aria-hidden="true" /> {hintShown ? "Hide hint" : "Show a hint"}</button> : null}
                  <button type="button" className="btn btn-primary" onClick={submitStage} disabled={currentText.trim().length < minLength}><Check size={15} aria-hidden="true" /> Submit stage for feedback</button>
                  {currentText.trim().length < minLength ? <span className="small muted">{Math.max(0, minLength - currentText.trim().length)} more characters needed</span> : null}
                </div>
                {hintShown && stage.hint ? <div className="callout lime" style={{ marginTop: 12 }}><Lightbulb size={16} aria-hidden="true" /><div><b>Hint:</b> {stage.hint}</div></div> : null}
              </>
            ) : (
              <>
                <div className={`feedback-panel ${attempt.rubric.passed ? "good" : "bad"}`} role="status">
                  <div className="feedback-head">
                    {attempt.rubric.passed ? <CheckCircle2 size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}
                    {attempt.rubric.passed ? "Your note covers most reference ideas" : "Several reference ideas are still missing"}
                    <span className="mono tiny" style={{ marginLeft: "auto" }}>{attempt.rubric.recognized.length} / {attempt.rubric.criteria.length} ideas detected</span>
                  </div>
                  <div className="feedback-body">
                    <div className="chips">
                      {attempt.rubric.criteria.map((criterion) => <span key={criterion.id} className={`pill ${criterion.met ? "pill-good" : "pill-warn"}`}>{criterion.met ? <Check size={11} aria-hidden="true" /> : <X size={11} aria-hidden="true" />}{criterion.label}</span>)}
                    </div>
                    <p className="tiny muted">The cue check looks for key ideas in any accepted wording. It cannot judge whether your reasoning is fully coherent or whether a different valid design is defensible — use the reference answer and rubric cues to judge that yourself.</p>
                  </div>
                </div>

                <div className="card card-soft" style={{ marginTop: 14, background: "var(--surface-2)" }}>
                  <div className="mono tiny muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 7 }}>Worked reference — {stage.title}</div>
                  <p className="small" style={{ whiteSpace: "pre-line", lineHeight: 1.7, color: "var(--ink-2)" }}>{stage.modelAnswer}</p>
                </div>

                <div className="row row-wrap" style={{ marginTop: 16 }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={reviseStage}><RotateCcw size={14} aria-hidden="true" /> Revise my note</button>
                  <span className="grow" />
                  <button type="button" className="btn btn-primary btn-lg" onClick={continueNext} disabled={submitting}>
                    {submitting ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null}
                    {submitting ? "Saving case study…" : index < study.stages.length - 1 ? "Continue to next stage" : "Finish studio & unlock full reference"} <ArrowRight size={17} aria-hidden="true" />
                  </button>
                </div>
                {index === study.stages.length - 1 && !allAttempted ? <p className="small muted" style={{ marginTop: 8 }}>Complete every stage to unlock the full reference architecture. You have attempted {attemptedCount} of {study.stages.length}.</p> : null}
              </>
            )}
            {error ? <div className="callout bad" role="alert" style={{ marginTop: 12 }}><CircleAlert size={16} aria-hidden="true" /><div>{error}</div></div> : null}
          </section>
        </div>

        <aside className="stack stack-4">
          <div className="card" style={{ padding: 16 }}>
            <div className="row row-between" style={{ marginBottom: 8 }}><span className="mono tiny muted" style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}>Studio progress</span><b className="mono" style={{ fontSize: "0.78rem" }}>{attemptedCount}/{study.stages.length}</b></div>
            <div className="progress thin"><span className={attemptedCount === study.stages.length ? "good" : ""} style={{ width: `${(attemptedCount / study.stages.length) * 100}%` }} /></div>
            <p className="tiny muted" style={{ marginTop: 7 }}>{attemptedCount > 0 ? `Average reference-point coverage: ${Math.round(avgCoverage * 100)}%.` : "Attempt each stage to reveal its worked reasoning."}</p>
          </div>
          <div className="card" style={{ padding: 12 }}>
            <div className="stack" style={{ gap: 2 }}>
              {study.stages.map((item, i) => {
                const done = Boolean(attempts[item.id]);
                const active = i === index;
                return (
                  <button key={item.id} type="button" className={`stage-list-item ${active ? "active" : ""} ${done ? "done" : ""}`} onClick={() => { if (done || active) { setIndex(i); setHintShown(false); window.scrollTo({ top: 0, behavior: "smooth" }); } }} disabled={!done && !active} aria-current={active ? "step" : undefined}>
                    <span className="n" aria-hidden="true">{active ? i + 1 : done ? <Check size={11} /> : i + 1}</span>
                    <span className="grow" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</span>
                    {active ? <ChevronRight size={14} aria-hidden="true" /> : null}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="card card-soft" style={{ padding: 14 }}>
            <span className="pill pill-teal"><Target size={11} aria-hidden="true" /> How to use this studio</span>
            <ul className="list-check" style={{ marginTop: 10 }}>
              <li><Check size={14} aria-hidden="true" /><span>Commit to a concrete design before revealing each stage&apos;s reference.</span></li>
              <li><Check size={14} aria-hidden="true" /><span>Compare ideas, not wording. Alternative valid designs may satisfy the rubric.</span></li>
              <li><Check size={14} aria-hidden="true" /><span>Finish every stage to unlock the full reference architecture, trade-offs, and interview traps.</span></li>
            </ul>
          </div>
          <div className="callout"><ListChecks size={16} aria-hidden="true" /><div>Short on time? Write 3–5 focused sentences per stage. A clear decision with a reason and a trade-off beats a long list of technologies.</div></div>
        </aside>
      </div>
    </div>
  );
}
