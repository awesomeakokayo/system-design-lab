"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleAlert, Clock, LoaderCircle } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import {
  BACKGROUND_QUESTIONS,
  DIAGNOSTIC_QUESTIONS,
  EXPERIENCE_OPTIONS,
  GOAL_OPTIONS,
  LEVEL_LABELS,
  type DiagnosticQuestion,
} from "@/content/diagnostic-public";

type OnboardingResult = {
  score: number;
  total: number;
  percent: number;
  level: string;
  message: string;
  recommendedLessonId: string;
  startLesson: { id: string; title: string; estimatedMinutes: number };
  usedBeginnerStart: boolean;
  breakdown: { area: string; correct: number; total: number }[];
  missedConcepts: { conceptId: string | null; name: string; area: string }[];
};

const STEPS = ["Profile", "Background", "Diagnostic", "Starting point"];
const RATING_LABELS = ["New to it", "Know basics", "Have used it", "Confident"];

export default function OnboardingFlow({ initialName, isGuest }: { initialName: string | null; isGuest: boolean }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initialName ?? "");
  const [experience, setExperience] = useState<string>("");
  const [goal, setGoal] = useState<string>("all");
  const [dailyMinutes, setDailyMinutes] = useState(35);
  const [background, setBackground] = useState<Record<string, number>>(() =>
    Object.fromEntries(BACKGROUND_QUESTIONS.map((q) => [q.id, 0])),
  );
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OnboardingResult | null>(null);
  const [switching, setSwitching] = useState(false);

  const question: DiagnosticQuestion = DIAGNOSTIC_QUESTIONS[qIndex];
  const totalQ = DIAGNOSTIC_QUESTIONS.length;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, qIndex]);

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  function goStep(next: number) {
    setError(null);
    setStep(next);
  }

  function nextFromProfile() {
    if (!experience) {
      setError("Choose the option that best describes where you are right now.");
      return;
    }
    goStep(1);
  }

  function startDiagnostic() {
    setQIndex(0);
    setSelected(question ? answers[question.id] ?? null : null);
    goStep(2);
  }

  function moveQuestion(direction: 1 | -1) {
    setError(null);
    if (direction === 1) {
      if (qIndex >= totalQ - 1) {
        void submit();
        return;
      }
      const next = qIndex + 1;
      setQIndex(next);
      setSelected(answers[DIAGNOSTIC_QUESTIONS[next].id] ?? null);
    } else {
      const prev = Math.max(0, qIndex - 1);
      setQIndex(prev);
      setSelected(answers[DIAGNOSTIC_QUESTIONS[prev].id] ?? null);
    }
  }

  function chooseOption(optionId: string) {
    setSelected(optionId);
    setAnswers((current) => ({ ...current, [question.id]: optionId }));
  }

  function skipQuestion() {
    setAnswers((current) => ({ ...current, [question.id]: "" }));
    setSelected("");
    if (qIndex >= totalQ - 1) {
      void submit({ ...answers, [question.id]: "" });
    } else {
      const next = qIndex + 1;
      setQIndex(next);
      setSelected(answers[DIAGNOSTIC_QUESTIONS[next].id] ?? null);
    }
  }

  async function submit(overrideAnswers?: Record<string, string>) {
    setLoading(true);
    setError(null);
    try {
      const payloadAnswers = overrideAnswers ?? answers;
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          experience,
          goal,
          dailyMinutes,
          background,
          answers: payloadAnswers,
          startPreference: "recommended",
          name: name.trim() || undefined,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as OnboardingResult & { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save your diagnostic.");
      setResult(data);
      setStep(3);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function switchToWeekOne() {
    setSwitching(true);
    try {
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ startLessonId: "m01-l01" }),
      });
      router.push("/learn/lessons/m01-l01");
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  return (
    <div className="onboard-shell">
      <header className="onboard-top">
        <span className="brand">
          <BrandMark />
          <span className="brand-text">
            <span className="brand-name">System Design Lab</span>
            <span className="brand-sub">Starting-point diagnostic</span>
          </span>
        </span>
        <div className="row gap-3">
          {step < 3 ? (
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => router.push("/dashboard")}>
              Skip for now
            </button>
          ) : null}
          <span className="pill pill-outline">{isGuest ? "Guest session" : "Account"}</span>
        </div>
      </header>

      <main className="onboard-main" id="main-content">
        <div className="onboard-progress" aria-label={`Step ${step + 1} of 4: ${STEPS[step]}`}>
          <div className="bars" aria-hidden="true">
            {STEPS.map((_, index) => <span key={index} className={`bar ${index <= step ? "done" : ""}`} />)}
          </div>
          <span className="mono tiny muted">{step + 1} / 4 · {STEPS[step]}</span>
        </div>

        {step === 0 ? (
          <div className="grid grid-60-40 onboard-grid" style={{ gap: 24, alignItems: "stretch" }}>
            <section className="card" style={{ padding: "clamp(24px, 3vw, 40px)" }}>
              <span className="eyebrow">Step 1 · About you</span>
              <h1 style={{ marginTop: 14, fontSize: "clamp(2rem, 3.4vw, 2.9rem)" }}>Find your starting point.</h1>
              <p className="lead" style={{ marginTop: 10 }}>
                A 5-minute calibration. Your answers shape your dashboard — and you can begin anywhere.
              </p>
              <div className="stack stack-5" style={{ marginTop: 26 }}>
                <label className="field">
                  <span className="field-label">What should we call you? <span className="muted" style={{ fontWeight: 500 }}>(optional)</span></span>
                  <input className="input" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} placeholder="First name or nickname" autoComplete="given-name" />
                </label>
                <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend className="field-label" style={{ marginBottom: 8 }}>Where are you right now?</legend>
                  <div className="choice-grid">
                    {EXPERIENCE_OPTIONS.map((option) => (
                      <button key={option.id} type="button" className={`choice-card ${experience === option.id ? "selected" : ""}`} onClick={() => setExperience(option.id)} aria-pressed={experience === option.id}>
                        <b>{option.label}</b>
                        <span>{option.description}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend className="field-label" style={{ marginBottom: 8 }}>What are you here for?</legend>
                  <div className="choice-grid">
                    {GOAL_OPTIONS.map((option) => (
                      <button key={option.id} type="button" className={`choice-card ${goal === option.id ? "selected" : ""}`} onClick={() => setGoal(option.id)} aria-pressed={goal === option.id}>
                        <b>{option.label}</b>
                        <span>{option.description}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="field">
                  <span className="field-label row row-between"><span>Time you can realistically give per session</span><span className="mono tiny muted">{dailyMinutes} min</span></span>
                  <input type="range" min={20} max={90} step={5} value={dailyMinutes} onChange={(event) => setDailyMinutes(Number(event.target.value))} style={{ accentColor: "var(--accent)", width: "100%" }} aria-valuetext={`${dailyMinutes} minutes`} />
                  <span className="field-hint">Most lessons take 30–40 minutes. You can split one across sessions.</span>
                </label>
              </div>
              {error ? <div className="callout bad" role="alert" style={{ marginTop: 18 }}><CircleAlert size={17} aria-hidden="true" /><div>{error}</div></div> : null}
              <div className="row row-between row-wrap" style={{ marginTop: 26, gap: 12 }}>
                <span className="small muted">Takes about 5 minutes.</span>
                <button className="btn btn-primary btn-lg" type="button" onClick={nextFromProfile}>Continue <ArrowRight size={17} aria-hidden="true" /></button>
              </div>
            </section>

            <aside className="onboard-aside">
              <img src="/images/people/studio-team.jpg" alt="A team sketching ideas together at a whiteboard" width={1600} height={1067} />
              <div className="onboard-aside-note">
                <span className="pill pill-lime"><Clock size={12} aria-hidden="true" /> 5 minutes</span>
                <b>A baseline, not a placement exam.</b>
                <p>14 applied questions. Skip anything you&apos;re not sure of.</p>
              </div>
            </aside>
          </div>
        ) : null}

        {step === 1 ? (
          <section className="card" style={{ padding: "clamp(22px, 3vw, 36px)" }}>
            <span className="eyebrow">Step 2 · Background</span>
            <h1 style={{ marginTop: 14, fontSize: "clamp(1.9rem, 3vw, 2.6rem)" }}>Which of these have you actually done?</h1>
            <p className="lead" style={{ marginTop: 8 }}>
              Not scored. These shape your recommendations and optional refreshers.
            </p>
            <div className="card card-soft" style={{ marginTop: 24, padding: "4px 18px" }}>
              {BACKGROUND_QUESTIONS.map((item) => (
                <div className="rating-row" key={item.id}>
                  <span className="q">{item.prompt}</span>
                  <div className="rating-pills" role="group" aria-label={`${item.topic} experience`}>
                    {RATING_LABELS.map((label, value) => (
                      <button key={label} type="button" className={background[item.id] === value ? "active" : ""} aria-pressed={background[item.id] === value} onClick={() => setBackground((current) => ({ ...current, [item.id]: value }))}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="row row-between" style={{ marginTop: 24 }}>
              <button className="btn btn-ghost" type="button" onClick={() => goStep(0)}><ArrowLeft size={16} aria-hidden="true" /> Back</button>
              <button className="btn btn-primary btn-lg" type="button" onClick={startDiagnostic}>Start the diagnostic <ArrowRight size={17} aria-hidden="true" /></button>
            </div>
          </section>
        ) : null}

        {step === 2 && question ? (
          <div className="stack stack-4">
            <div className="row row-between row-wrap">
              <div>
                <span className="eyebrow">Step 3 · Diagnostic</span>
                <h1 style={{ fontSize: "clamp(1.75rem, 2.7vw, 2.3rem)", marginTop: 10 }}>Reason it through.</h1>
              </div>
              <span className="pill pill-teal">{question.areaLabel}</span>
            </div>
            <section className="card diag-question" aria-live="polite">
              <div className="row row-between" style={{ marginBottom: 14 }}>
                <span className="diag-count">Question {String(qIndex + 1).padStart(2, "0")} / {totalQ}</span>
                <span className="diag-count">{answeredCount} answered</span>
              </div>
              <div className="progress thin" style={{ marginBottom: 22 }} aria-hidden="true"><span style={{ width: `${((qIndex + 1) / totalQ) * 100}%` }} /></div>
              <h2 style={{ fontSize: "clamp(1.2rem, 2vw, 1.55rem)", lineHeight: 1.3, letterSpacing: "-0.02em" }}>{question.prompt}</h2>
              <div className="stack stack-2" style={{ marginTop: 20 }} role="radiogroup" aria-label="Answer options">
                {question.options.map((option) => {
                  const isSelected = selected === option.id;
                  return (
                    <button key={option.id} type="button" role="radio" aria-checked={isSelected} className={`answer-option ${isSelected ? "selected" : ""}`} onClick={() => chooseOption(option.id)}>
                      <span className="marker" aria-hidden="true">{isSelected ? <Check size={13} /> : option.id.toUpperCase()}</span>
                      <span>{option.text}</span>
                    </button>
                  );
                })}
              </div>
              {error ? <div className="callout bad" role="alert" style={{ marginTop: 16 }}><CircleAlert size={17} aria-hidden="true" /><div>{error}</div></div> : null}
              <div className="row row-between row-wrap" style={{ marginTop: 24, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
                <button className="btn btn-ghost" type="button" onClick={() => moveQuestion(-1)} disabled={qIndex === 0 || loading}><ArrowLeft size={16} aria-hidden="true" /> Back</button>
                <div className="row row-wrap">
                  <button className="btn btn-ghost" type="button" onClick={skipQuestion} disabled={loading}>I&apos;m not sure — skip</button>
                  <button className="btn btn-primary btn-lg" type="button" onClick={() => moveQuestion(1)} disabled={!selected || loading}>
                    {loading ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null}
                    {loading ? "Scoring…" : qIndex === totalQ - 1 ? "See my starting point" : "Next question"}
                    {!loading ? <ArrowRight size={17} aria-hidden="true" /> : null}
                  </button>
                </div>
              </div>
            </section>
            <p className="tiny muted">No feedback until the end — this is a baseline, not a practice session.</p>
          </div>
        ) : null}

        {step === 3 && result ? (
          <div className="stack stack-5">
            <section className="card" style={{ padding: "clamp(22px, 3vw, 38px)" }}>
              <span className="eyebrow">Step 4 · Your starting point</span>
              <div className="result-hero" style={{ marginTop: 16 }}>
                <div className="score-ring" style={{ ["--pct" as string]: result.percent }} aria-label={`Diagnostic score: ${result.score} out of ${result.total}, ${result.percent} percent`}>
                  <div className="val"><b>{result.percent}%</b><span>{result.score} / {result.total}</span></div>
                </div>
                <div className="grow" style={{ minWidth: 260 }}>
                  <span className="pill pill-accent">{LEVEL_LABELS[result.level] ?? result.level}</span>
                  <h1 style={{ marginTop: 10, fontSize: "clamp(1.8rem, 3.4vw, 2.8rem)" }}>Here&apos;s where to start.</h1>
                  <p className="lead" style={{ marginTop: 8 }}>{result.message}</p>
                </div>
              </div>

              <div className="grid grid-2" style={{ marginTop: 26, alignItems: "start" }}>
                <div className="card card-soft">
                  <h3 style={{ fontSize: "1rem", marginBottom: 12 }}>Your baseline by area</h3>
                  <div className="stack stack-3">
                    {result.breakdown.map((item) => {
                      const pct = Math.round((item.correct / item.total) * 100);
                      return (
                        <div className="meter-row" key={item.area}>
                          <span className="meter-label">{item.area}</span>
                          <div className="progress thin"><span className={pct >= 70 ? "good" : pct < 40 ? "warn" : ""} style={{ width: `${pct}%` }} /></div>
                          <span className="meter-val">{item.correct}/{item.total}</span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="tiny muted" style={{ marginTop: 14 }}>A starting signal, not a grade. Mastery grows from repeated practice.</p>
                </div>
                <div className="card card-soft">
                  <h3 style={{ fontSize: "1rem", marginBottom: 10 }}>Revisit these first</h3>
                  {result.missedConcepts.length === 0 ? (
                    <p className="small muted">Every answer was correct. Your first reviews will confirm what sticks.</p>
                  ) : (
                    <>
                      <p className="small muted" style={{ marginBottom: 10 }}>Missed or skipped ideas return in practice and reviews.</p>
                      <div className="chips">
                        {result.missedConcepts.slice(0, 8).map((concept, index) => (
                          <span className="pill pill-warn" key={`${concept.conceptId ?? concept.name}-${index}`}>{concept.name}</span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </section>

            <section className="card result-next">
              <div className="grid grid-1-2" style={{ alignItems: "center", gap: 24 }}>
                <div>
                  <span className="eyebrow">Recommended next step</span>
                  <h2 className="display" style={{ fontSize: "clamp(1.9rem, 3vw, 2.6rem)", marginTop: 12, lineHeight: 1.04 }}>
                    {result.startLesson.title}
                  </h2>
                  <p className="muted" style={{ marginTop: 10, fontSize: "0.94rem", lineHeight: 1.55 }}>
                    About {result.startLesson.estimatedMinutes} minutes · one focused session.
                  </p>
                </div>
                <div className="stack stack-3">
                  <button className="btn btn-primary btn-lg btn-block" type="button" onClick={() => { router.push("/dashboard"); router.refresh(); }}>
                    Open my dashboard <ArrowRight size={17} aria-hidden="true" />
                  </button>
                  <button className="btn btn-outline btn-lg btn-block" type="button" onClick={() => { router.push(`/learn/lessons/${result.startLesson.id}`); router.refresh(); }}>
                    Start “{result.startLesson.title}” now
                  </button>
                  {result.usedBeginnerStart ? (
                    <p className="tiny muted" style={{ textAlign: "center" }}>You chose to build from Week 1.</p>
                  ) : result.startLesson.id !== "m01-l01" ? (
                    <button className="btn btn-ghost btn-sm" type="button" onClick={switchToWeekOne} disabled={switching}>
                      {switching ? "Switching…" : "Prefer the beginning? Start from Week 1"}
                    </button>
                  ) : null}
                </div>
              </div>
            </section>
            {isGuest ? (
              <div className="callout info">
                <Clock size={17} aria-hidden="true" />
                <div>Guest progress is saved here. Add an account in Settings later to keep it anywhere.</div>
              </div>
            ) : null}
          </div>
        ) : null}
      </main>
    </div>
  );
}
