"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  ChevronRight,
  CircleAlert,
  Clock,
  Eye,
  Flag,
  Lightbulb,
  LoaderCircle,
  Lock,
  MessageSquare,
  Save,
  Send,
  Timer,
} from "lucide-react";
import { COMPETENCIES } from "@/lib/learning";
import { postJson } from "@/lib/client";

export type RunnerStage = {
  id: string;
  phase: string;
  title: string;
  minutes: number;
  prompt: string;
  hint: string | null;
  followUps: string[];
  competency: string;
};

export type RunnerScenario = {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  durationMinutes: number;
  prompt: string;
  context: string;
  scaleAssumptions: { label: string; value: string }[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  constraints: string[];
  stages: RunnerStage[];
  isFinal: boolean;
};

type FollowUpEntry = { stageId: string; question: string; answer: string };

const MODE_LABEL: Record<string, string> = {
  untimed: "Untimed practice",
  guided: "Guided interview",
  timed: "Timed mock interview",
  weakness: "Weakness-specific practice",
};

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function InterviewRunner({
  sessionId,
  scenario,
  mode,
  initialStep,
  initialAnswers,
  initialFollowUps,
  startedAt,
}: {
  sessionId: string;
  scenario: RunnerScenario;
  mode: "untimed" | "guided" | "timed" | "weakness";
  initialStep: number;
  initialAnswers: Record<string, string>;
  initialFollowUps: FollowUpEntry[];
  startedAt: string;
}) {
  const router = useRouter();
  const stages = scenario.stages;
  const [step, setStep] = useState(Math.max(0, Math.min(stages.length - 1, initialStep)));
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers ?? {});
  const [followUps, setFollowUps] = useState<FollowUpEntry[]>(initialFollowUps ?? []);
  const [hintShown, setHintShown] = useState(false);
  const [reference, setReference] = useState<{ expertAnswer: string; coaching: string } | null>(null);
  const [probe, setProbe] = useState<{ index: number; question: string; fromAi: boolean } | null>(null);
  const [probeBusy, setProbeBusy] = useState(false);
  const [probeError, setProbeError] = useState<string | null>(null);
  const [probeCounter, setProbeCounter] = useState(0);
  const [busy, setBusy] = useState<"save" | "next" | "finish" | "reference" | "exit" | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ai, setAi] = useState<{ configured: boolean; provider: string | null; model: string | null } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [timeUp, setTimeUp] = useState(false);
  const finishing = useRef(false);
  const autoSubmitAttempted = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);
  const answersRef = useRef(answers);
  const followUpsRef = useRef(followUps);
  const stepRef = useRef(step);
  answersRef.current = answers;
  followUpsRef.current = followUps;
  stepRef.current = step;

  const stage = stages[step];
  const answer = answers[stage.id] ?? "";
  const stageFollowUps = followUps.filter((entry) => entry.stageId === stage.id);
  const isTimed = mode === "timed";
  const hintsAllowed = mode === "untimed" || mode === "guided";
  const probesAllowed = mode === "guided" || mode === "weakness";
  const referenceAllowed = mode === "untimed";
  const startMs = useMemo(() => new Date(startedAt).getTime(), [startedAt]);
  const elapsedSeconds = Math.max(0, Math.floor((now - startMs) / 1000));
  const remainingSeconds = Math.max(0, scenario.durationMinutes * 60 - elapsedSeconds);
  const answeredCount = stages.filter((item) => (answers[item.id] ?? "").trim().split(/\s+/).filter(Boolean).length >= 3).length;
  const canContinue = answer.trim().length >= 20;
  const firstUnanswered = stages.findIndex((item) => (answers[item.id] ?? "").trim().length < 20);
  const currentStageNumber = step + 1;

  useEffect(() => {
    let live = true;
    fetch("/api/ai/status")
      .then((response) => response.json() as Promise<{ status?: { configured: boolean; provider: string | null; model: string | null } }>)
      .then((data) => { if (live && data.status) setAi(data.status); })
      .catch(() => { if (live) setAi({ configured: false, provider: null, model: null }); });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  function scrollTop() {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function moveTo(nextStep: number) {
    setStep(nextStep);
    setHintShown(false);
    setReference(null);
    setProbe(null);
    setProbeError(null);
    setProbeCounter(0);
    setError(null);
    setSavedAt(null);
    scrollTop();
  }

  async function persist(action: "save" | "complete", nextStep: number, currentAnswers = answersRef.current, currentFollowUps = followUpsRef.current) {
    return postJson<{ status: string; assessmentId?: string | null }>("/api/interview/session", {
      sessionId,
      action,
      currentStep: nextStep,
      answers: currentAnswers,
      followUps: currentFollowUps,
    });
  }

  async function saveDraft(stepToSave = stepRef.current, silent = false) {
    if (!silent) setBusy("save");
    setError(null);
    try {
      await persist("save", stepToSave);
      setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save your draft.");
      return false;
    } finally {
      if (!silent) setBusy(null);
    }
  }

  async function finish(reason: "manual" | "time" = "manual") {
    if (finishing.current) return;
    finishing.current = true;
    setBusy("finish");
    setError(null);
    if (reason === "time") setTimeUp(true);
    try {
      const data = await persist("complete", stepRef.current);
      if (data.assessmentId) {
        router.push(`/interview/reports/${data.assessmentId}`);
      } else {
        router.push("/interview");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not submit the interview.");
      finishing.current = false;
      setBusy(null);
      setTimeUp(false);
    }
  }

  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    // Auto-submit once when the countdown reaches zero. If the request fails, the learner sees
    // the error and can press Finish manually; we do not hammer the API in a retry loop.
    if (isTimed && remainingSeconds <= 0 && !autoSubmitAttempted.current) {
      autoSubmitAttempted.current = true;
      void finishRef.current("time");
    }
  }, [isTimed, remainingSeconds]);

  async function next() {
    if (!canContinue) return;
    if (step >= stages.length - 1) {
      await finish("manual");
      return;
    }
    setBusy("next");
    setError(null);
    try {
      await persist("save", step + 1);
      setSavedAt("now");
      finishMove(step + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save this stage.");
    } finally {
      setBusy(null);
    }
  }

  function finishMove(nextStep: number) {
    moveTo(nextStep);
  }

  async function previous() {
    if (step === 0) return;
    setBusy("next");
    setError(null);
    try {
      await persist("save", step - 1);
      finishMove(step - 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save before moving back.");
    } finally {
      setBusy(null);
    }
  }

  function jumpTo(index: number) {
    if (index === step || index < 0 || index >= stages.length) return;
    // Jumping is a local navigation action; drafts are saved explicitly or when advancing.
    finishMove(index);
  }

  async function saveAndExit() {
    setBusy("exit");
    const ok = await saveDraft(stepRef.current, true);
    if (ok) router.push("/interview");
    else setBusy(null);
  }

  async function showReference() {
    if (!canContinue) return;
    setBusy("reference");
    setError(null);
    try {
      await persist("save", step);
      const data = await postJson<{ expertAnswer: string; coaching: string }>("/api/interview/reference", { sessionId, stageId: stage.id });
      setReference({ expertAnswer: data.expertAnswer, coaching: data.coaching });
      setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Reference reasoning is not available for this stage.");
    } finally {
      setBusy(null);
    }
  }

  function addProbe(question: string, fromAi: boolean) {
    setFollowUps((current) => [...current, { stageId: stage.id, question, answer: "" }]);
    setProbe({ index: stageFollowUps.length, question, fromAi });
    setProbeError(null);
  }

  function nextDeterministicProbe() {
    if (stage.followUps.length === 0) return;
    const question = stage.followUps[probeCounter % stage.followUps.length];
    setProbeCounter((n) => n + 1);
    addProbe(question, false);
  }

  async function aiProbe() {
    if (!stage.followUps.length) return;
    setProbeBusy(true);
    setProbeError(null);
    try {
      const history = followUps.filter((entry) => entry.stageId === stage.id).flatMap((entry) => [{ role: "interviewer" as const, text: entry.question }, ...(entry.answer.trim() ? [{ role: "candidate" as const, text: entry.answer }] : [])]);
      const data = await postJson<{ reply: string }>("/api/ai/interview", {
        action: "followup",
        scenarioTitle: scenario.title,
        stagePrompt: stage.prompt,
        learnerAnswer: answer,
        candidateProbes: stage.followUps,
        history: history.slice(-6),
      });
      addProbe(data.reply, true);
      setProbeCounter((n) => n + 1);
    } catch (caught) {
      setProbeError(caught instanceof Error ? caught.message : "The AI interviewer is unavailable right now. Use the prepared follow-up probe instead.");
    } finally {
      setProbeBusy(false);
    }
  }

  function updateProbeAnswer(value: string) {
    if (!probe) return;
    const target = stageFollowUps[probe.index];
    if (!target) return;
    setFollowUps((current) => {
      let seen = -1;
      return current.map((entry) => {
        if (entry.stageId !== stage.id) return entry;
        seen += 1;
        return seen === probe.index ? { ...entry, answer: value } : entry;
      });
    });
  }

  const probeAnswer = probe ? stageFollowUps[probe.index]?.answer ?? "" : "";
  const competencyLabel = COMPETENCIES.find((c) => c.id === stage.competency)?.label ?? stage.competency;
  const timerDanger = isTimed && remainingSeconds <= 300;
  const timerWarning = isTimed && remainingSeconds <= 600;

  return (
    <div className="page" style={{ paddingTop: 18 }} ref={topRef}>
      <div className="row row-between row-wrap" style={{ marginBottom: 14 }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={saveAndExit} disabled={busy !== null}><ArrowLeft size={15} aria-hidden="true" /> Save draft & exit</button>
        <div className="row row-wrap" style={{ gap: 7 }}>
          <span className="pill pill-accent">{MODE_LABEL[mode] ?? mode}</span>
          <span className={`pill ${timerDanger ? "pill-bad" : timerWarning ? "pill-warn" : "pill-teal"} mono`} style={{ gap: 5 }}>
            {isTimed ? <Timer size={13} aria-hidden="true" /> : <Clock size={13} aria-hidden="true" />}
            {isTimed ? `Time left ${formatClock(remainingSeconds)}` : `Elapsed ${formatClock(elapsedSeconds)}`}
          </span>
        </div>
      </div>

      <div className="stack stack-2" style={{ marginBottom: 16 }}>
        <span className="eyebrow">{scenario.category} · {scenario.difficulty} · {scenario.isFinal ? "Final assessment" : "Mock interview"}</span>
        <h1 style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)" }}>{scenario.title}</h1>
      </div>

      <div className="grid grid-sidebar" style={{ gap: 20, alignItems: "start" }}>
        <div className="stack stack-4" style={{ minWidth: 0 }}>
          <details className="card card-soft" open={step === 0} style={{ padding: "15px 18px" }}>
            <summary style={{ cursor: "pointer", fontWeight: 750, fontSize: "0.9rem" }}>Scenario brief, requirements & assumptions <span className="muted" style={{ fontWeight: 500 }}>· keep this open if you need it</span></summary>
            <div className="stack stack-4" style={{ marginTop: 14 }}>
              <p className="small" style={{ color: "var(--ink-2)", lineHeight: 1.6 }}>{scenario.prompt}</p>
              <p className="small muted" style={{ lineHeight: 1.6 }}>{scenario.context}</p>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Scale assumption</th><th>Value</th></tr></thead>
                  <tbody>{scenario.scaleAssumptions.map((item) => <tr key={item.label}><td>{item.label}</td><td><b>{item.value}</b></td></tr>)}</tbody>
                </table>
              </div>
              <div className="grid grid-2" style={{ gap: 14 }}>
                <div><div className="field-label" style={{ marginBottom: 6 }}>Likely functional requirements</div><ul className="stack stack-1 small muted" style={{ paddingLeft: 17, margin: 0 }}>{scenario.functionalRequirements.map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div><div className="field-label" style={{ marginBottom: 6 }}>Non-functional expectations</div><ul className="stack stack-1 small muted" style={{ paddingLeft: 17, margin: 0 }}>{scenario.nonFunctionalRequirements.map((item) => <li key={item}>{item}</li>)}</ul></div>
              </div>
              <div><div className="field-label" style={{ marginBottom: 6 }}>Constraints</div><div className="chips">{scenario.constraints.map((item) => <span key={item} className="pill pill-outline" style={{ whiteSpace: "normal", height: "auto", padding: "4px 9px", textAlign: "left" }}>{item}</span>)}</div></div>
              <p className="tiny muted">These are the expected requirements and assumptions for this practice scenario. In a real interview you would clarify them with the interviewer; here, state any extra assumptions in your answer.</p>
            </div>
          </details>

          <div className="card stage-card" style={{ padding: "clamp(18px, 2.6vw, 30px)" }}>
            <div className="row row-between row-wrap" style={{ marginBottom: 10 }}>
              <span className="pill pill-accent">Stage {currentStageNumber} of {stages.length}</span>
              <span className="row row-wrap" style={{ gap: 6 }}><span className="pill pill-teal">{competencyLabel}</span><span className="pill pill-outline"><Clock size={11} aria-hidden="true" /> ~{stage.minutes} min</span></span>
            </div>
            <div className="progress thin" style={{ marginBottom: 18 }}><span className="teal" style={{ width: `${(answeredCount / stages.length) * 100}%` }} /></div>
            <div className="mono tiny muted" style={{ letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>{stage.phase} · {stage.title}</div>
            <h2 style={{ fontSize: "clamp(1.25rem, 2.1vw, 1.6rem)", lineHeight: 1.35, letterSpacing: "-0.02em", marginBottom: 14 }}>{stage.prompt}</h2>

            <label className="field">
              <span className="field-label">Your answer</span>
              <textarea
                className="textarea"
                style={{ minHeight: 210, fontSize: "0.95rem" }}
                value={answer}
                onChange={(event) => { setAnswers((current) => ({ ...current, [stage.id]: event.target.value })); setSavedAt(null); }}
                placeholder="Think out loud here: state your decision, the reason, the trade-off, and what you would monitor. A few focused paragraphs are enough."
                maxLength={7000}
                disabled={busy === "finish"}
              />
              <span className="field-hint row row-between row-wrap" style={{ gap: 8 }}>
                <span>{answer.trim().split(/\s+/).filter(Boolean).length} words · answers saved to this session only when you click Save draft or Continue</span>
                <span>{savedAt ? `Saved ${savedAt === "now" ? "just now" : `at ${savedAt}`}` : "Not yet saved this stage"}</span>
              </span>
            </label>

            <div className="row row-wrap" style={{ marginTop: 12, gap: 8 }}>
              {hintsAllowed && stage.hint ? (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setHintShown((v) => !v)}><Lightbulb size={14} aria-hidden="true" /> {hintShown ? "Hide hint" : "Show hint"}</button>
              ) : !hintsAllowed ? (
                <span className="pill pill-outline"><Lock size={11} aria-hidden="true" /> Hints hidden in {mode === "timed" ? "timed mock" : "weakness-specific"} mode</span>
              ) : null}
              {referenceAllowed && stage.hint ? (
                <button type="button" className="btn btn-outline btn-sm" onClick={showReference} disabled={!canContinue || busy !== null}><Eye size={14} aria-hidden="true" /> {busy === "reference" ? "Loading reference…" : reference ? "Reference shown" : "Show expert reasoning for this stage"}</button>
              ) : null}
              {probesAllowed && stage.followUps.length > 0 ? (
                <>
                  <button type="button" className="btn btn-outline btn-sm" onClick={nextDeterministicProbe} disabled={!canContinue || busy !== null || probeBusy}><MessageSquare size={14} aria-hidden="true" /> {probe ? "Next interviewer probe" : "Get an interviewer follow-up"}</button>
                  {ai?.configured ? <button type="button" className="btn btn-outline btn-sm" onClick={aiProbe} disabled={!canContinue || busy !== null || probeBusy}>{probeBusy ? <LoaderCircle size={14} className="spin" aria-hidden="true" /> : <Bot size={14} aria-hidden="true" />} {probeBusy ? "AI interviewer thinking…" : "AI interviewer follow-up"}</button> : null}
                </>
              ) : null}
            </div>

            {hintsAllowed && hintShown && stage.hint ? <div className="callout lime" style={{ marginTop: 12 }}><Lightbulb size={16} aria-hidden="true" /><div><b>Hint:</b> {stage.hint}</div></div> : null}

            {reference ? (
              <div className="feedback-panel good" style={{ marginTop: 14 }} role="status">
                <div className="feedback-head"><Eye size={17} aria-hidden="true" /> Expert reference reasoning</div>
                <div className="feedback-body">
                  <p className="small" style={{ color: "var(--ink-2)", lineHeight: 1.65 }}>{reference.expertAnswer}</p>
                  <p className="small muted"><b>What separates a strong answer:</b> {reference.coaching}</p>
                  <p className="tiny muted">Compare the reasoning, not the wording. Revise your answer above if it exposed a missing idea; your final scored answer is whatever is saved when you finish.</p>
                </div>
              </div>
            ) : null}

            {probesAllowed && stageFollowUps.length > 0 ? (
              <div className="stack stack-3" style={{ marginTop: 14 }}>
                {stageFollowUps.map((entry, index) => (
                  <div key={`${entry.question}-${index}`} className="card card-soft" style={{ padding: 14, borderColor: probe && probe.index === index ? "var(--teal)" : undefined }}>
                    <div className="row row-start" style={{ gap: 8 }}>
                      <span className="pill pill-teal" style={{ flexShrink: 0 }}>{entry.question === stageFollowUps[index].question && followUps.filter((f) => f.stageId === stage.id).length === 1 && !entry.answer ? "Interviewer" : "Interviewer"}</span>
                      <p className="small" style={{ color: "var(--ink)", fontWeight: 650, lineHeight: 1.5 }}>{entry.question}</p>
                    </div>
                    {probe && probe.index === index ? (
                      <label className="field" style={{ marginTop: 10 }}>
                        <span className="field-label" style={{ fontSize: "0.8rem" }}>Your reply to the follow-up <span className="muted" style={{ fontWeight: 500 }}>(not scored separately; saved with the session)</span></span>
                        <textarea className="textarea" style={{ minHeight: 80 }} value={probeAnswer} onChange={(event) => updateProbeAnswer(event.target.value)} placeholder="Respond to the probe, then strengthen your main answer above if needed." maxLength={2500} />
                      </label>
                    ) : null}
                  </div>
                ))}
                <p className="tiny muted">Follow-up probes are not part of the deterministic score. Use them to test your reasoning; if a probe reveals a gap, improve your main answer above before continuing.</p>
              </div>
            ) : null}
            {probeError ? <div className="callout warn" style={{ marginTop: 10 }}><CircleAlert size={16} aria-hidden="true" /><div>{probeError} <button type="button" className="link-button" onClick={nextDeterministicProbe}>Use a prepared probe</button></div></div> : null}
            {ai?.configured && probesAllowed ? <p className="tiny muted" style={{ marginTop: 8 }}>AI follow-ups use {ai.provider} · {ai.model} through the server and are recorded in your AI usage ledger. They ask questions only; they do not grade you.</p> : null}

            {error ? <div className="callout bad" role="alert" style={{ marginTop: 14 }}><CircleAlert size={16} aria-hidden="true" /><div>{error}</div></div> : null}

            <div className="stage-footer">
              <div className="row row-wrap">
                <button type="button" className="btn btn-ghost" onClick={previous} disabled={step === 0 || busy !== null}><ArrowLeft size={15} aria-hidden="true" /> Previous</button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveDraft(step)} disabled={busy !== null}><Save size={14} aria-hidden="true" /> {busy === "save" ? "Saving…" : "Save draft"}</button>
              </div>
              <div className="row row-wrap" style={{ justifyContent: "flex-end" }}>
                {!canContinue ? <span className="small muted">Write at least a short answer (20+ characters) to continue or save progress.</span> : null}
                <button type="button" className="btn btn-primary btn-lg" onClick={next} disabled={!canContinue || busy !== null}>
                  {busy === "next" || busy === "finish" ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null}
                  {busy === "finish" ? "Scoring your interview…" : busy === "next" ? "Saving…" : step >= stages.length - 1 ? "Finish interview & get report" : "Save & continue"}
                  {!(busy === "next" || busy === "finish") ? (step >= stages.length - 1 ? <Flag size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />) : null}
                </button>
              </div>
            </div>
          </div>
        </div>

        <aside className="interview-aside stack stack-3" aria-label="Interview progress">
          <div className="card card-dark" style={{ padding: 16 }}>
            <div className="row row-between"><span className="mono tiny" style={{ color: "var(--lime)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Room status</span><span className="pill pill-dark">{answeredCount}/{stages.length} answered</span></div>
            <div className="progress dark thin" style={{ marginTop: 9 }}><span className="lime" style={{ width: `${(answeredCount / stages.length) * 100}%` }} /></div>
            <p className="tiny" style={{ color: "#9db2c4", marginTop: 9 }}>
              {isTimed ? "Timer keeps running while you read. At 00:00 the session submits whatever has been saved or typed." : "No timer pressure. Save drafts as you go; answers persist on the server."}
            </p>
            {answeredCount > 0 ? <p className="tiny" style={{ color: "#c9d7e3", marginTop: 7 }}>Unanswered stages: {firstUnanswered === -1 ? "none" : stages.slice(firstUnanswered).map((s) => s.title).slice(0, 3).join(", ") + (stages.length - firstUnanswered > 3 ? "…" : "")}</p> : null}
          </div>

          <div className="card" style={{ padding: 14 }}>
            <span className="mono tiny muted" style={{ letterSpacing: "0.08em", textTransform: "uppercase" }}>Stages</span>
            <div className="stack" style={{ gap: 2, marginTop: 8 }}>
              {stages.map((item, index) => {
                const done = (answers[item.id] ?? "").trim().length >= 20;
                return (
                  <button key={item.id} type="button" className={`stage-list-item ${index === step ? "active" : ""} ${done ? "done" : ""}`} onClick={() => jumpTo(index)} aria-current={index === step ? "step" : undefined} title={item.title}>
                    <span className="n" aria-hidden="true">{index === step ? index + 1 : done ? <Check size={11} /> : index + 1}</span>
                    <span className="grow" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</span>
                    {index === step ? <ChevronRight size={14} aria-hidden="true" /> : null}
                  </button>
                );
              })}
            </div>
            <p className="tiny muted" style={{ marginTop: 9 }}>Jumping between stages does not submit anything. Only “Finish interview” scores the saved answers.</p>
          </div>

          <div className="card card-soft" style={{ padding: 14 }}>
            <span className="pill pill-teal"><Send size={11} aria-hidden="true" /> What is scored</span>
            <p className="small muted" style={{ marginTop: 8, lineHeight: 1.55 }}>Each stage is scored by how many expected reasoning points your saved answer covers. All twelve competencies are rated on a four-level scale; your report shows missed ideas, reference reasoning, and a next step.</p>
            <p className="tiny muted" style={{ marginTop: 7 }}>Complex vocabulary earns nothing on its own. Correct reasoning, appropriate application, and named trade-offs earn the score.</p>
          </div>
        </aside>
      </div>

      {timeUp && busy === "finish" ? (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(10,20,18,.62)", display: "grid", placeItems: "center", padding: 20 }}>
          <div className="card card-dark" style={{ maxWidth: 420, textAlign: "center" }} role="alertdialog" aria-modal="true" aria-label="Time is up">
            <Timer size={26} style={{ color: "var(--lime)", margin: "0 auto 10px" }} aria-hidden="true" />
            <h2 style={{ color: "#fff", fontSize: "1.4rem" }}>Time is up.</h2>
            <p className="small" style={{ color: "#c9d7e3", marginTop: 8 }}>Submitting your answered stages and generating your competency report. You can retry the scenario in untimed or guided mode afterwards.</p>
            <div className="row center" style={{ justifyContent: "center", marginTop: 12 }}><LoaderCircle size={18} className="spin" aria-hidden="true" /><span className="small" style={{ color: "#dce7f1" }}>Scoring…</span></div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
