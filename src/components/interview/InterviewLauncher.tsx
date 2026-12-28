"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Clock, Eye, LoaderCircle, MessagesSquare, ShieldAlert, Target, Timer } from "lucide-react";
import { postJson } from "@/lib/client";

export type LaunchScenario = {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  durationMinutes: number;
  prompt: string;
  stageCount: number;
};

const MODES = [
  { id: "untimed", label: "Untimed practice", icon: Eye, blurb: "No clock. Hints and references as you go." },
  { id: "guided", label: "Guided interview", icon: MessagesSquare, blurb: "Follow-up questions that probe your decisions." },
  { id: "timed", label: "Timed mock", icon: Timer, blurb: "A realistic countdown. No hints." },
  { id: "weakness", label: "Weakness-specific", icon: Target, blurb: "Built around your lowest-evidence concepts." },
] as const;

type Mode = (typeof MODES)[number]["id"];

export default function InterviewLauncher({
  scenarios,
  recommendedScenarioId,
  recommendedReason,
}: {
  scenarios: LaunchScenario[];
  recommendedScenarioId: string;
  recommendedReason: string;
  hasHistory?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("guided");
  const [startingId, setStartingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const activeMode = MODES.find((item) => item.id === mode)!;
  const ordered = mode === "weakness" ? [...scenarios].sort((a, b) => (a.id === recommendedScenarioId ? -1 : b.id === recommendedScenarioId ? 1 : 0)) : scenarios;

  async function start(scenarioId: string) {
    setStartingId(scenarioId);
    setError(null);
    try {
      const data = await postJson<{ sessionId: string }>("/api/interview/start", { scenarioId, mode });
      router.push(`/interview/session/${data.sessionId}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start the interview.");
      setStartingId(null);
    }
  }

  return (
    <div className="stack stack-6">
      <section>
        <div className="section-head">
          <h2>Choose a mode</h2>
          <span className="small muted">All modes use the same twelve-competency rubric.</span>
        </div>
        <div className="mode-tabs" role="tablist" aria-label="Interview modes">
          {MODES.map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button key={item.id} type="button" role="tab" aria-selected={active} className={`mode-tab ${active ? "selected" : ""}`} onClick={() => setMode(item.id)}>
                <span className="mode-tab-top">
                  <span className="mode-tab-icon"><Icon size={17} aria-hidden="true" /></span>
                  {active ? <span className="pill pill-accent">Selected</span> : null}
                </span>
                <b>{item.label}</b>
                <span className="mode-tab-blurb">{item.blurb}</span>
              </button>
            );
          })}
        </div>
        {mode === "weakness" ? (
          <div className="callout info" style={{ marginTop: 14 }}>
            <Target size={17} aria-hidden="true" />
            <div>
              <b>Recommended for you: {scenarios.find((s) => s.id === recommendedScenarioId)?.title ?? "URL shortener"}.</b> {recommendedReason}
            </div>
          </div>
        ) : null}
        <p className="tiny muted" style={{ marginTop: 12 }}>Your answers save as you go. Reloading resumes from your last stage.</p>
        {error ? <div className="callout bad" role="alert" style={{ marginTop: 12 }}><ShieldAlert size={17} aria-hidden="true" /><div>{error}</div></div> : null}
      </section>

      <section>
        <div className="section-head">
          <h2>Pick a system to design</h2>
          <span className="small muted">{scenarios.length} scenarios · {activeMode.label}</span>
        </div>
        <div className="grid grid-2">
          {ordered.map((scenario) => {
            const recommended = mode === "weakness" && scenario.id === recommendedScenarioId;
            return (
              <article key={scenario.id} className={`card scenario-card ${recommended ? "card-accent-top" : ""}`}>
                <div className="row row-between row-wrap" style={{ gap: 8 }}>
                  <div className="row row-wrap" style={{ gap: 6 }}>
                    <span className="pill pill-accent">{scenario.category}</span>
                    <span className="pill pill-outline cap">{scenario.difficulty}</span>
                    {recommended ? <span className="pill pill-teal"><Target size={11} aria-hidden="true" /> For your gaps</span> : null}
                  </div>
                  <span className="tiny muted row" style={{ gap: 4 }}><Clock size={12} aria-hidden="true" /> {scenario.durationMinutes} min · {scenario.stageCount} stages</span>
                </div>
                <h3>{scenario.title}</h3>
                <p className="small muted" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{scenario.prompt}</p>
                <button type="button" className={`btn ${recommended ? "btn-accent" : "btn-primary"}`} onClick={() => start(scenario.id)} disabled={startingId !== null}>
                  {startingId === scenario.id ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : null}
                  {startingId === scenario.id ? "Preparing room…" : `Start ${activeMode.label.toLowerCase()}`} {startingId === scenario.id ? null : <ArrowRight size={16} aria-hidden="true" />}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
