"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  CircleAlert,
  Clock,
  ExternalLink,
  Lightbulb,
  ListChecks,
  LoaderCircle,
  Lock,
  MessagesSquare,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import type { Lesson } from "@/content/types";
import type { LessonProgress } from "@/lib/progress";
import ConceptDiagram from "./ConceptDiagram";
import LabEmbed from "@/components/labs/LabEmbed";
import QuestionCard from "./QuestionCard";
import TeachBackPanel from "./TeachBackPanel";
import { postJson } from "@/lib/client";

const STAGES: { n: number; label: string; title: string }[] = [
  { n: 1, label: "Problem", title: "The engineering problem" },
  { n: 2, label: "Concept", title: "Understand the concept" },
  { n: 3, label: "Explore", title: "See how it works" },
  { n: 4, label: "Worked example", title: "Study an engineering solution" },
  { n: 5, label: "Practice", title: "Practise independently" },
  { n: 6, label: "Knowledge check", title: "Check your understanding" },
  { n: 7, label: "Teach-back", title: "Teach it back" },
  { n: 8, label: "Review", title: "Save and schedule review" },
];

function clampStage(value: number): number {
  return Math.max(1, Math.min(8, Math.floor(value)));
}

export default function LessonWorkspace({
  lesson,
  moduleTitle,
  weekNumber,
  initialProgress,
  prerequisites,
  nextLesson,
  initialCompleted,
}: {
  lesson: Lesson;
  moduleTitle: string;
  weekNumber: number;
  initialProgress: LessonProgress | null;
  prerequisites: { id: string; title: string; completed: boolean }[];
  nextLesson: { id: string; title: string } | null;
  initialCompleted: boolean;
}) {
  const initialCompletedStages = initialProgress?.completedStages ?? [];
  const initialStage = initialCompleted ? 1 : clampStage(initialProgress?.currentStage ?? 1);
  const [stage, setStage] = useState(initialStage);
  const [completedStages, setCompletedStages] = useState<Set<number>>(new Set(initialCompleted ? [1, 2, 3, 4, 5, 6, 7, 8] : initialCompletedStages));
  const [maxUnlocked, setMaxUnlocked] = useState(Math.max(1, initialCompleted ? 8 : initialStage, ...initialCompletedStages));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justCompleted, setJustCompleted] = useState(false);
  const timerStart = useRef(Date.now());
  const firstRender = useRef(true);
  const started = useRef(false);

  // Stage 1: prediction
  const [prediction, setPrediction] = useState<string[]>([]);
  const [predictionChecked, setPredictionChecked] = useState(false);
  // Stage 5: practice
  const [practiceText, setPracticeText] = useState("");
  const [hintsShown, setHintsShown] = useState(0);
  const [practiceRevealed, setPracticeRevealed] = useState(false);
  // Stage 6: knowledge check
  const [gradedQuestions, setGradedQuestions] = useState<Set<string>>(new Set());
  // Stage 7: teach-back
  const [teachPassed, setTeachPassed] = useState(false);

  const isCompleted = initialCompleted || completedStages.has(8);
  const totalStages = 8;
  const percent = Math.round((completedStages.size / totalStages) * 100);
  const current = STAGES[stage - 1];

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    postJson("/api/progress/lesson", { lessonId: lesson.id, action: "start" }).catch(() => {
      // Starting is best-effort; the first stage completion will create the progress row.
    });
  }, [lesson.id]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stage]);

  const predictionCorrect = useMemo(() => {
    const correct = [...lesson.problem.prediction.correctIds].sort();
    const chosen = [...prediction].sort();
    return correct.length === chosen.length && correct.every((id, i) => id === chosen[i]);
  }, [lesson.problem.prediction.correctIds, prediction]);

  function togglePrediction(id: string) {
    if (predictionChecked) return;
    if (lesson.problem.prediction.correctIds.length > 1) {
      setPrediction((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    } else {
      setPrediction([id]);
    }
  }

  function unlocked(n: number): boolean {
    return completedStages.has(n) || n <= maxUnlocked;
  }

  function canAdvance(n: number): boolean {
    if (completedStages.has(n) || initialCompleted) return true;
    if (n === 1) return predictionChecked;
    if (n === 5) return practiceRevealed;
    if (n === 6) return lesson.questions.every((q) => gradedQuestions.has(q.id));
    if (n === 7) return teachPassed;
    return true;
  }

  function gateHint(n: number): string | null {
    if (canAdvance(n)) return null;
    if (n === 1) return "Commit to a prediction before the explanation.";
    if (n === 5) return "Write a short attempt, then reveal the worked answer to compare.";
    if (n === 6) return `Answer all ${lesson.questions.length} knowledge checks to continue.`;
    if (n === 7) return "Meet the teach-back rubric to schedule this concept for review.";
    return null;
  }

  function elapsedSeconds(): number {
    const elapsed = Math.floor((Date.now() - timerStart.current) / 1000);
    timerStart.current = Date.now();
    return Math.max(0, Math.min(180, elapsed));
  }

  async function saveStage(n: number, final: boolean): Promise<boolean> {
    setSaving(true);
    setSaveError(null);
    try {
      const data = await postJson<{ progress: LessonProgress }>("/api/progress/lesson", {
        lessonId: lesson.id,
        action: "stage",
        stage: n,
        timeSpentSeconds: elapsedSeconds(),
      });
      const nextCompleted = new Set<number>(data.progress.completedStages);
      setCompletedStages(nextCompleted);
      if (final) {
        setJustCompleted(true);
        setMaxUnlocked(8);
      }
      return true;
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught.message : "Could not save progress. Check your connection and try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function next() {
    if (stage === 8) {
      if (!isCompleted) await saveStage(8, true);
      return;
    }
    if (!canAdvance(stage)) return;
    const alreadyCompleted = completedStages.has(stage);
    if (!alreadyCompleted) {
      const ok = await saveStage(stage, false);
      if (!ok) return;
    }
    const nextStage = clampStage(stage + 1);
    setMaxUnlocked((value) => Math.max(value, nextStage));
    setStage(nextStage);
  }

  function back() {
    if (stage > 1) setStage(stage - 1);
  }

  const showDone = isCompleted && stage === 8 && completedStages.has(8);

  return (
    <div className="page lesson-page" style={{ paddingTop: 20 }}>
      <div className="lesson-shell">
        <div className="lesson-main">
          <div className="row row-between row-wrap">
            <Link href="/learn" className="btn btn-ghost btn-sm"><ArrowLeft size={15} aria-hidden="true" /> Learn</Link>
            <Link href={`/learn/lessons/${lesson.id}/test-out`} className="btn btn-outline btn-sm"><ListChecks size={14} aria-hidden="true" /> Test out of this lesson</Link>
          </div>

          <header className="lesson-header">
            <span className="eyebrow">Week {weekNumber} · {moduleTitle}</span>
            <h1>{lesson.title}</h1>
            <p className="lead">{lesson.objective}</p>
            <div className="row row-wrap">
              <span className="pill pill-outline"><Clock size={12} aria-hidden="true" /> {lesson.estimatedMinutes} min</span>
              <span className="pill pill-outline cap">{lesson.difficulty}</span>
              <span className="pill pill-accent">{lesson.concepts.length} concept{lesson.concepts.length === 1 ? "" : "s"}</span>
              {isCompleted ? <span className="pill pill-good"><Check size={12} aria-hidden="true" /> Completed{initialProgress?.testOut ? " by test-out" : ""}</span> : null}
            </div>
            <div className="stage-rail" role="navigation" aria-label="Lesson stages">
              {STAGES.map((item) => {
                const done = completedStages.has(item.n);
                const active = item.n === stage;
                return (
                  <button
                    key={item.n}
                    type="button"
                    className={`stage-pill ${done ? "done" : ""} ${active ? "current" : ""}`}
                    onClick={() => unlocked(item.n) && setStage(item.n)}
                    disabled={!unlocked(item.n)}
                    aria-current={active ? "step" : undefined}
                    title={unlocked(item.n) ? `Stage ${item.n}: ${item.label}` : "Complete earlier stages to unlock"}
                  >
                    <span className="num" aria-hidden="true">{done && !active ? <Check size={11} /> : item.n}</span>
                    <span className="stage-label">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </header>

          <section className="card stage-card" id="lesson-stage-top" aria-labelledby="stage-title">
            <div className="stage-kicker">
              <span className="pill pill-accent">Stage {current.n} of 8</span>
              <span className="mono tiny muted" style={{ letterSpacing: "0.08em", textTransform: "uppercase" }}>{lesson.id}</span>
            </div>
            <h2 className="stage-title" id="stage-title">{current.title}</h2>

            <div className="stage-body">
              {stage === 1 ? (
                <>
                  <div className="reading prose-wide">
                    <h3 style={{ fontSize: "1.02rem", marginBottom: 6 }}>{lesson.problem.title}</h3>
                    <p style={{ whiteSpace: "pre-line" }}>{lesson.problem.scenario}</p>
                  </div>
                  <div className="prediction-card stack stack-3">
                    <div className="row row-between row-wrap">
                      <span className="pill pill-teal"><Lightbulb size={12} aria-hidden="true" /> {lesson.problem.prediction.correctIds.length > 1 ? "Predict · select all that apply" : "Predict before you learn"}</span>
                      <span className="tiny muted">This prediction is not graded toward mastery. It makes your current model visible.</span>
                    </div>
                    <p className="strong" style={{ fontSize: "0.98rem", lineHeight: 1.5 }}>{lesson.problem.prediction.prompt}</p>
                    <div className="stack stack-2" role="group" aria-label="Prediction options">
                      {lesson.problem.prediction.options.map((option) => {
                        const chosen = prediction.includes(option.id);
                        const isCorrectOption = lesson.problem.prediction.correctIds.includes(option.id);
                        const cls = predictionChecked ? (isCorrectOption ? "correct" : chosen ? "incorrect" : "") : chosen ? "selected" : "";
                        return (
                          <button key={option.id} type="button" className={`answer-option ${lesson.problem.prediction.correctIds.length > 1 ? "multi" : ""} ${cls}`} onClick={() => togglePrediction(option.id)} disabled={predictionChecked} aria-pressed={chosen}>
                            <span className="marker" aria-hidden="true">{predictionChecked && isCorrectOption ? <Check size={13} /> : chosen ? (lesson.problem.prediction.correctIds.length > 1 ? <Check size={13} /> : option.id.toUpperCase()) : option.id.toUpperCase()}</span>
                            <span>{option.text}</span>
                          </button>
                        );
                      })}
                    </div>
                    {!predictionChecked ? (
                      <button className="btn btn-primary" type="button" onClick={() => setPredictionChecked(true)} disabled={prediction.length === 0} style={{ alignSelf: "flex-start" }}>
                        Commit to my prediction <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    ) : (
                      <div className={`feedback-panel ${predictionCorrect ? "good" : "bad"}`} role="status">
                        <div className="feedback-head">{predictionCorrect ? <CheckCircle2 size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}{predictionCorrect ? "That matches the explanation you are about to build." : "Not quite — hold that thought and compare it with the concept ahead."}</div>
                        <div className="feedback-body">
                          <p>{lesson.problem.prediction.explanation}</p>
                          <button className="btn btn-outline btn-sm" type="button" onClick={() => { setPredictionChecked(false); setPrediction([]); }} style={{ alignSelf: "flex-start" }}><RotateCcw size={14} aria-hidden="true" /> Change my prediction</button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : null}

              {stage === 2 ? (
                <>
                  <div className="reading prose-wide stack stack-4">
                    <div>
                      <h3 style={{ fontSize: "1.08rem", marginBottom: 6 }}>{lesson.concept.heading}</h3>
                      <p>{lesson.concept.plain}</p>
                    </div>
                    <div className="callout analogy">
                      <Lightbulb size={17} aria-hidden="true" />
                      <div><div className="callout-title">A practical analogy</div>{lesson.concept.analogy}</div>
                    </div>
                    <div className="definition">
                      <div className="label">Technical definition</div>
                      <p style={{ color: "var(--ink)", fontWeight: 600 }}>{lesson.concept.definition}</p>
                    </div>
                    <div>
                      <h3 style={{ fontSize: "1rem", marginBottom: 5 }}>In a real system</h3>
                      <p style={{ whiteSpace: "pre-line" }}>{lesson.concept.example}</p>
                    </div>
                    {lesson.concept.blocks?.map((block) => (
                      <div key={block.title}>
                        <h3 style={{ fontSize: "1rem", marginBottom: 5 }}>{block.title}</h3>
                        <p style={{ whiteSpace: "pre-line" }}>{block.body}</p>
                      </div>
                    ))}
                  </div>
                  <ConceptDiagram diagram={lesson.concept.diagram} />
                  <div className="callout">
                    <BookOpen size={17} aria-hidden="true" />
                    <div><b>Concepts in this lesson:</b> {lesson.concepts.map((concept) => concept.name).join(" · ")}. Each earns mastery separately from your answers, teach-back, and later reviews.</div>
                  </div>
                </>
              ) : null}

              {stage === 3 ? (
                <>
                  <div className="callout info">
                    <SlidersHorizontal size={17} aria-hidden="true" />
                    <div><b>{lesson.interaction.title}.</b> {lesson.interaction.description}</div>
                  </div>
                  {lesson.interaction.objective ? (
                    <div className="row row-start" style={{ gap: 8, fontSize: "0.88rem", color: "var(--ink-2)" }}>
                      <ListChecks size={16} style={{ flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                      <span><b>Your objective:</b> {lesson.interaction.objective}</span>
                    </div>
                  ) : null}
                  <LabEmbed interaction={lesson.interaction} simulationId={`lesson:${lesson.id}:${lesson.interaction.kind}`} embedded />
                </>
              ) : null}

              {stage === 4 ? (
                <>
                  <div className="reading prose-wide">
                    <h3 style={{ fontSize: "1.04rem", marginBottom: 6 }}>{lesson.worked.title}</h3>
                    <p style={{ whiteSpace: "pre-line" }}>{lesson.worked.scenario}</p>
                  </div>
                  <div className="ordered-steps">
                    {lesson.worked.steps.map((step, index) => (
                      <div className="ordered-step" key={`${step.decision}-${index}`}>
                        <span className="num" aria-hidden="true">{index + 1}</span>
                        <div>
                          <h4>{step.decision}</h4>
                          <p><b>Why:</b> {step.why}</p>
                          <p className="tradeoff"><b>Trade-off:</b> {step.tradeoff}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="callout lime">
                    <CheckCircle2 size={17} aria-hidden="true" />
                    <div><div className="callout-title">Takeaway from the worked example</div>{lesson.worked.takeaway}</div>
                  </div>
                </>
              ) : null}

              {stage === 5 ? (
                <>
                  <div className="callout lime">
                    <ListChecks size={17} aria-hidden="true" />
                    <div><b>{lesson.practice.title}.</b> Work independently before revealing the model answer. Hints are optional and get more specific as you open them.</div>
                  </div>
                  <div className="reading prose-wide">
                    <p style={{ whiteSpace: "pre-line", fontWeight: 600, color: "var(--ink)" }}>{lesson.practice.prompt}</p>
                  </div>
                  <label className="field">
                    <span className="field-label">Your working answer</span>
                    <textarea className="textarea" style={{ minHeight: 180 }} value={practiceText} onChange={(event) => setPracticeText(event.target.value)} placeholder="Show your reasoning: assumptions, calculations or API shape, chosen approach, failure handling, and the trade-off you accept." maxLength={8000} disabled={practiceRevealed} />
                    <span className="field-hint">{practiceText.trim().split(/\s+/).filter(Boolean).length} words. This draft is not graded automatically; compare it honestly with the checklist and model answer.</span>
                  </label>

                  {!practiceRevealed ? (
                    <div className="card card-soft stack stack-3">
                      <div className="row row-between row-wrap">
                        <b style={{ fontSize: "0.9rem" }}>Hints <span className="muted" style={{ fontWeight: 500 }}>({hintsShown}/{lesson.practice.hints.length} revealed)</span></b>
                        <div className="row row-wrap">
                          <button className="btn btn-outline btn-sm" type="button" onClick={() => setHintsShown((n) => Math.min(lesson.practice.hints.length, n + 1))} disabled={hintsShown >= lesson.practice.hints.length}><Lightbulb size={14} aria-hidden="true" /> {hintsShown === 0 ? "Reveal a hint" : hintsShown >= lesson.practice.hints.length ? "All hints shown" : "Reveal next hint"}</button>
                          <button className="btn btn-primary btn-sm" type="button" onClick={() => setPracticeRevealed(true)} disabled={practiceText.trim().length < 30}><Check size={14} aria-hidden="true" /> Reveal model answer</button>
                        </div>
                      </div>
                      {hintsShown === 0 ? <p className="small muted">Try the problem first. Opening hints before attempting reduces the learning benefit.</p> : (
                        <ol className="stack stack-2" style={{ margin: 0, paddingLeft: 18 }}>
                          {lesson.practice.hints.slice(0, hintsShown).map((hint, index) => <li key={index} className="small" style={{ color: "var(--ink-2)" }}>{hint}</li>)}
                        </ol>
                      )}
                      {practiceText.trim().length < 30 ? <p className="tiny muted">Write at least a brief attempt (30+ characters) before the model answer unlocks.</p> : null}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-2" style={{ alignItems: "start" }}>
                        <div className="card card-soft">
                          <h3 style={{ fontSize: "0.96rem", marginBottom: 9 }}>Self-check: did your answer cover these?</h3>
                          <ul className="list-check">
                            {lesson.practice.checklist.map((item) => <li key={item}><Check size={15} style={{ color: "var(--teal)" }} aria-hidden="true" /> <span>{item}</span></li>)}
                          </ul>
                        </div>
                        <div className="card" style={{ background: "var(--surface-2)" }}>
                          <h3 style={{ fontSize: "0.96rem", marginBottom: 9 }}>What a strong answer includes</h3>
                          <p className="small" style={{ whiteSpace: "pre-line", color: "var(--ink-2)", lineHeight: 1.65 }}>{lesson.practice.modelAnswer}</p>
                        </div>
                      </div>
                      <div className="callout">
                        <Lightbulb size={17} aria-hidden="true" />
                        <div><b>Compare, don&apos;t copy.</b> If your design differs from the model answer but satisfies the checklist and defends its trade-offs, that can be a valid engineering choice. If it misses a checklist item, revise your reasoning before moving on.</div>
                      </div>
                    </>
                  )}
                </>
              ) : null}

              {stage === 6 ? (
                <>
                  <div className="row row-between row-wrap">
                    <p className="small" style={{ color: "var(--ink-2)", maxWidth: "62ch" }}>Answer from your own reasoning. Every question gives explanatory feedback for the correct answer and the distractors. Repeated correct answers on the same question do not add extra mastery evidence.</p>
                    <span className={`pill ${canAdvance(6) ? "pill-good" : "pill-outline"}`}>{[...gradedQuestions].filter((id) => lesson.questions.some((q) => q.id === id)).length} / {lesson.questions.length} checked</span>
                  </div>
                  <div className="stack stack-4">
                    {lesson.questions.map((question, index) => (
                      <QuestionCard key={question.id} question={question} index={index} attemptKind="knowledge_check" onGraded={(id) => setGradedQuestions((current) => new Set(current).add(id))} />
                    ))}
                  </div>
                </>
              ) : null}

              {stage === 7 ? <TeachBackPanel lesson={lesson} onEvaluated={() => setTeachPassed(true)} /> : null}

              {stage === 8 ? (
                <>
                  {showDone ? (
                    <div className="callout good" role="status">
                      <CheckCircle2 size={18} aria-hidden="true" />
                      <div><b>Lesson complete{justCompleted ? " — saved and scheduled." : "."}</b> Your performance has been recorded, and review items for this lesson&apos;s concepts are on your schedule. The first successful review is due about one day after the concept is scheduled; weak or missed concepts return sooner.</div>
                    </div>
                  ) : null}
                  <div className="reading prose-wide stack stack-4">
                    <div>
                      <h3 style={{ fontSize: "1.04rem", marginBottom: 8 }}>What to remember</h3>
                      <ul className="list-check">
                        {lesson.summary.takeaways.map((item) => <li key={item}><Check size={15} style={{ color: "var(--teal)", flexShrink: 0 }} aria-hidden="true" /> <span>{item}</span></li>)}
                      </ul>
                    </div>
                    <div className="callout lime">
                      <MessagesSquare size={17} aria-hidden="true" />
                      <div><div className="callout-title">Say this in an interview</div>{lesson.summary.interviewLine}</div>
                    </div>
                    <div>
                      <h3 style={{ fontSize: "1rem", marginBottom: 8 }}>Review schedule created for</h3>
                      <div className="stack stack-2">
                        {lesson.concepts.map((concept) => (
                          <div key={concept.id} className="row row-start" style={{ gap: 9 }}>
                            <span className="pill pill-teal"><Clock size={11} aria-hidden="true" /> review item</span>
                            <div><b style={{ fontSize: "0.88rem" }}>{concept.name}</b><div className="tiny muted">{concept.summary}</div></div>
                          </div>
                        ))}
                      </div>
                      <p className="field-hint" style={{ marginTop: 9 }}>Ladder: 1 → 3 → 7 → 14 → 30 days. “Hard” grows slowly, “Easy” skips ahead, and “Again” resets the ladder and returns in 10 minutes. Mastery changes only from evidence: assessments, teach-back, applications, and reviews.</p>
                    </div>
                    <div>
                      <h3 style={{ fontSize: "1rem", marginBottom: 8 }}>Further reading & sources</h3>
                      <div className="stack stack-2">
                        {lesson.summary.furtherReading.map((source) => (
                          <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="row row-start" style={{ gap: 8, fontSize: "0.86rem", textDecoration: "none" }}>
                            <ExternalLink size={15} style={{ flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                            <span><b style={{ color: "var(--ink)" }}>{source.title}</b> <span className="muted">· {source.publisher}{source.verifiedOn ? ` · link checked ${source.verifiedOn}` : ""}</span></span>
                          </a>
                        ))}
                      </div>
                      <p className="tiny muted" style={{ marginTop: 9 }}>Sources are starting points; product limits and provider pricing change. Verify model-specific details with the primary documentation before relying on them.</p>
                    </div>
                  </div>
                  {isCompleted ? (
                    <div className="row row-wrap" style={{ paddingTop: 4 }}>
                      {nextLesson ? <Link href={`/learn/lessons/${nextLesson.id}`} className="btn btn-primary btn-lg">Next lesson: {nextLesson.title} <ArrowRight size={17} aria-hidden="true" /></Link> : null}
                      <Link href="/learn" className="btn btn-outline btn-lg">Back to curriculum</Link>
                      <Link href="/practice" className="btn btn-ghost btn-lg">Open daily review</Link>
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>

            {saveError ? <div className="callout bad" role="alert" style={{ marginTop: 18 }}><CircleAlert size={16} aria-hidden="true" /><div>{saveError}</div></div> : null}

            <div className="stage-footer">
              <button className="btn btn-ghost" type="button" onClick={back} disabled={stage === 1}><ArrowLeft size={16} aria-hidden="true" /> {stage === 1 ? "Start of lesson" : "Previous stage"}</button>
              <div className="row row-wrap" style={{ justifyContent: "flex-end" }}>
                {gateHint(stage) ? <span className="small muted">{gateHint(stage)}</span> : null}
                {stage < 8 ? (
                  <button className="btn btn-primary btn-lg" type="button" onClick={next} disabled={saving || !canAdvance(stage)}>
                    {saving ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : null}
                    {saving ? "Saving…" : completedStages.has(stage) ? `Continue to ${STAGES[stage].label.toLowerCase()}` : `Complete stage & continue`}
                    {!saving ? <ArrowRight size={17} aria-hidden="true" /> : null}
                  </button>
                ) : !isCompleted ? (
                  <button className="btn btn-accent btn-lg" type="button" onClick={() => saveStage(8, true)} disabled={saving}>
                    {saving ? <LoaderCircle size={17} className="spin" aria-hidden="true" /> : <Check size={17} aria-hidden="true" />} {saving ? "Saving & scheduling…" : "Complete lesson & schedule review"}
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        <aside className="lesson-aside" aria-label="Lesson progress and prerequisites">
          <div className="card" style={{ padding: 18 }}>
            <div className="row row-between" style={{ marginBottom: 7 }}>
              <span className="field-label" style={{ fontSize: "0.84rem" }}>Lesson progress</span>
              <b className="mono" style={{ fontSize: "0.76rem" }}>{percent}%</b>
            </div>
            <div className="progress"><span className={percent === 100 ? "good" : ""} style={{ width: `${percent}%` }} /></div>
            <p className="tiny muted" style={{ marginTop: 7 }}>{completedStages.size} of 8 stages completed{isCompleted ? " · lesson complete" : ""}</p>
          </div>

          <div className="card aside-extra" style={{ padding: 14 }}>
            <span className="field-label" style={{ fontSize: "0.84rem" }}>Stages</span>
            <div className="stack" style={{ gap: 2, marginTop: 8 }}>
              {STAGES.map((item) => {
                const done = completedStages.has(item.n);
                const active = item.n === stage;
                const open = unlocked(item.n);
                return (
                  <button key={item.n} type="button" onClick={() => open && setStage(item.n)} disabled={!open} className={`stage-list-item ${active ? "active" : ""} ${done ? "done" : ""}`} aria-current={active ? "step" : undefined}>
                    <span className="n" aria-hidden="true">{done && !active ? <Check size={11} /> : open ? item.n : <Lock size={10} />}</span>
                    <span className="grow">{item.label}</span>
                    {active ? <ChevronRight size={14} aria-hidden="true" /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card card-soft aside-extra" style={{ padding: 14 }}>
            <span className="field-label" style={{ fontSize: "0.84rem" }}>Prerequisites</span>
            {prerequisites.length === 0 ? (
              <p className="small muted" style={{ marginTop: 7 }}>No prerequisite lesson. You can start here.</p>
            ) : (
              <div className="stack stack-2" style={{ marginTop: 8 }}>
                {prerequisites.map((item) => (
                  <Link key={item.id} href={`/learn/lessons/${item.id}`} className="row row-start" style={{ gap: 7, fontSize: "0.8rem", textDecoration: "none", color: item.completed ? "var(--ink-2)" : "var(--ink)" }}>
                    {item.completed ? <Check size={14} style={{ color: "var(--green)", flexShrink: 0, marginTop: 3 }} aria-hidden="true" /> : <Circle size={12} style={{ color: "var(--muted-2)", flexShrink: 0, marginTop: 3 }} aria-hidden="true" />}
                    <span>{item.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card card-soft aside-extra" style={{ padding: 14 }}>
            <span className="field-label" style={{ fontSize: "0.84rem" }}>Concepts tracked</span>
            <div className="chips" style={{ marginTop: 10 }}>
              {lesson.concepts.map((concept) => <span key={concept.id} className="pill pill-teal">{concept.name}</span>)}
            </div>
            <p className="tiny muted" style={{ marginTop: 10 }}>Each concept has its own mastery and review schedule.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
