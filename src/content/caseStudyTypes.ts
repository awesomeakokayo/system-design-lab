import type { RubricCriterion, SourceRef } from "./types";

export type CaseStudyStage = {
  id: string;
  title: string;
  phase:
    | "requirements"
    | "estimation"
    | "api"
    | "data"
    | "architecture"
    | "scale"
    | "reliability"
    | "security"
    | "tradeoffs";
  prompt: string;
  hint?: string;
  minLength?: number;
  /** Key ideas the automated rubric looks for in the learner's design note. */
  expectedPoints: RubricCriterion[];
  /** Worked engineering answer shown only after the learner submits this stage. */
  modelAnswer: string;
};

export type CaseStudy = {
  id: string;
  title: string;
  tagline: string;
  category: string;
  difficulty: "foundation" | "core" | "advanced";
  estimatedMinutes: number;
  problemStatement: string;
  userRequirements: string[];
  scaleAssumptions: { label: string; value: string; note?: string }[];
  constraints: string[];
  stages: CaseStudyStage[];
  referenceArchitecture: {
    title: string;
    summary: string;
    flow: { label: string; detail: string }[];
    components: string[];
  };
  apiDesign: { method: string; path: string; purpose: string; idempotency?: string }[];
  databaseConsiderations: string[];
  dataFlow: string[];
  scalingDecisions: string[];
  reliability: string[];
  security: string[];
  costConsiderations: string[];
  alternatives: { approach: string; whenItWins: string; tradeoff: string }[];
  tradeoffs: { decision: string; choice: string; because: string; cost: string }[];
  interviewTraps: string[];
  sources: SourceRef[];
};
