"use client";

import { useMemo, useState } from "react";
import { Check, CircleAlert, CircleCheck, RotateCcw, X } from "lucide-react";
import type { DecisionConfig } from "@/content/types";
import { recordLabAttempt } from "@/lib/client";

export default function DecisionLab({
  config,
  simulationId,
  embedded = false,
}: {
  config: DecisionConfig;
  simulationId: string;
  embedded?: boolean;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);
  const max = config.maxSelections ?? config.options.length;
  const min = config.minSelections ?? 1;
  const rawPass = config.passScore ?? 0.7;
  // Tolerate content authored as either a 0–1 fraction or a 0–10 mark.
  const passScore = rawPass > 1 ? Math.min(1, rawPass / 10) : rawPass;

  const evaluation = useMemo(() => {
    const positiveTotal = config.options.reduce((sum, option) => sum + Math.max(0, option.weight), 0);
    let earned = 0;
    let penalty = 0;
    for (const option of config.options) {
      if (!selected.has(option.id)) continue;
      if (option.weight > 0) earned += option.weight;
      else if (option.weight < 0) penalty += Math.abs(option.weight);
    }
    const raw = positiveTotal > 0 ? (earned - penalty * 0.75) / positiveTotal : 0;
    const score = Math.max(0, Math.min(100, Math.round(raw * 100)));
    const badSelections = config.options.filter((o) => selected.has(o.id) && o.weight < 0).length;
    const goodMissed = config.options.filter((o) => !selected.has(o.id) && o.weight > 0).length;
    return { score, passed: score >= Math.round(passScore * 100) && selected.size >= min && selected.size <= max, badSelections, goodMissed };
  }, [config, selected, passScore, min, max]);

  function toggle(id: string) {
    if (submitted) return;
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else if (next.size < max) next.add(id);
      return next;
    });
  }

  async function submit() {
    if (selected.size < min) return;
    setSubmitted(true);
    setSaving(true);
    const ok = await recordLabAttempt({
      simulationId,
      score: evaluation.score,
      passed: evaluation.passed,
      summary: `Decision lab: selected ${selected.size} of ${config.options.length}; score ${evaluation.score}%`,
      result: { selected: [...selected], score: evaluation.score, passed: evaluation.passed },
    });
    setSaved(ok);
    setSaving(false);
  }

  function reset() {
    setSelected(new Set());
    setSubmitted(false);
    setSaved(null);
  }

  return (
    <div className="stack stack-4">
      {!embedded ? (
        <div>
          <span className="eyebrow">Decision lab</span>
          <h2 style={{ marginTop: 8 }}>{config.scenario}</h2>
        </div>
      ) : (
        <div className="callout"><CircleAlert size={17} aria-hidden="true" /><div><b>Scenario:</b> {config.scenario}</div></div>
      )}

      <div className="row row-between row-wrap">
        <p className="small" style={{ color: "var(--ink-2)", maxWidth: "62ch" }}>{config.instruction}</p>
        <span className="pill pill-outline">{selected.size} / {max} selected · choose at least {min}</span>
      </div>

      <div className="stack stack-3" role="group" aria-label="Design decisions">
        {config.options.map((option) => {
          const isSelected = selected.has(option.id);
          const isGood = option.weight > 0;
          const isBad = option.weight < 0;
          return (
            <div key={option.id} className="stack stack-2">
              <button
                type="button"
                className={`answer-option multi ${isSelected ? "selected" : ""} ${submitted ? (isGood ? "correct" : isBad ? "incorrect" : "selected") : ""}`}
                onClick={() => toggle(option.id)}
                aria-pressed={isSelected}
                disabled={submitted}
              >
                <span className="marker" aria-hidden="true">{isSelected ? <Check size={13} /> : null}</span>
                <span className="grow">
                  <span className="strong" style={{ display: "block" }}>{option.label}</span>
                  <span className="small muted" style={{ display: "block", marginTop: 2 }}>{option.description}</span>
                </span>
                {submitted ? (
                  <span className={`pill ${isSelected ? (isGood ? "pill-good" : isBad ? "pill-bad" : "pill-warn") : isGood ? "pill-warn" : "pill-outline"}`}>
                    {isSelected ? (isGood ? "Sound choice" : isBad ? "Harmful" : "Needs a caveat") : isGood ? "Missed strength" : "Not selected"}
                  </span>
                ) : null}
              </button>
              {submitted ? (
                <div className={`option-feedback ${isSelected ? (isBad ? "bad" : "good") : ""}`} style={{ marginLeft: 36 }}>
                  {option.feedback}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {submitted ? (
        <div className={`feedback-panel ${evaluation.passed ? "good" : "bad"}`} role="status">
          <div className="feedback-head">
            {evaluation.passed ? <CircleCheck size={18} aria-hidden="true" /> : <CircleAlert size={18} aria-hidden="true" />}
            {evaluation.passed ? `Passed this decision review — ${evaluation.score}%` : `Not there yet — ${evaluation.score}%`} 
            <span className="mono tiny" style={{ marginLeft: "auto" }}>pass mark {Math.round(passScore * 100)}%</span>
          </div>
          <div className="feedback-body">
            <p>{evaluation.passed
              ? "Your selected actions cover the core risks without adding disproportionate operational cost or ignoring a constraint."
              : "Some important controls are missing, or a selected action creates new risk. Read each option's feedback, then try the decision again."}</p>
            <div className="callout lime">
              <CircleCheck size={17} aria-hidden="true" />
              <div><div className="callout-title">Expert reasoning</div>{config.expertNote}</div>
            </div>
            <p className="tiny muted">
              {saving ? "Recording attempt…" : saved === false ? "Attempt could not be recorded (session may have expired)." : saved ? "Attempt recorded in your lab history." : ""}
            </p>
          </div>
        </div>
      ) : null}

      <div className="row row-wrap">
        {!submitted ? (
          <>
            <button className="btn btn-primary" type="button" onClick={submit} disabled={selected.size < min || selected.size > max}>
              Submit decision <Check size={16} aria-hidden="true" />
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setSelected(new Set())} disabled={selected.size === 0}>Clear</button>
            {selected.size < min ? <span className="small muted">Select at least {min} {min === 1 ? "action" : "actions"}.</span> : null}
          </>
        ) : (
          <button className="btn btn-outline" type="button" onClick={reset}><RotateCcw size={15} aria-hidden="true" /> Try again</button>
        )}
        {submitted && !evaluation.passed ? <span className="small muted row" style={{ gap: 5 }}><X size={14} aria-hidden="true" /> Review the missed strengths above before retrying.</span> : null}
      </div>
    </div>
  );
}
