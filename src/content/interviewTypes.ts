import type { RubricCriterion, SourceRef } from "./types";

export type CompetencyKey =
  | "clarification"
  | "requirements"
  | "estimation"
  | "api"
  | "database"
  | "architecture"
  | "scalability"
  | "reliability"
  | "security"
  | "cost"
  | "tradeoffs"
  | "communication";

export type InterviewPhase =
  | "clarify"
  | "requirements"
  | "estimation"
  | "api"
  | "data"
  | "architecture"
  | "scalability"
  | "reliability"
  | "security"
  | "cost"
  | "tradeoffs"
  | "communication";

export type InterviewStage = {
  id: string;
  phase: InterviewPhase;
  title: string;
  /** Suggested minutes in a 40-minute interview; the UI scales for other durations. */
  minutes: number;
  prompt: string;
  hint: string;
  /** Follow-up probes. Guided mode reveals these one at a time after the learner responds. */
  followUps: string[];
  competency: CompetencyKey;
  expectedPoints: RubricCriterion[];
  /** Verified reference reasoning shown after the learner attempts the stage. */
  expertAnswer: string;
  /** Short coaching note for feedback. */
  coaching: string;
};

export type InterviewScenario = {
  id: string;
  title: string;
  category: string;
  difficulty: "foundation" | "core" | "advanced";
  durationMinutes: number;
  prompt: string;
  context: string;
  scaleAssumptions: { label: string; value: string }[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  constraints: string[];
  stages: InterviewStage[];
  referenceArchitecture: string[];
  sources: SourceRef[];
};

export type FinalAssessment = {
  id: string;
  title: string;
  prompt: string;
  context: string;
  scaleAssumptions: { label: string; value: string }[];
  constraints: string[];
  durationMinutes: number;
  stages: InterviewStage[];
  scoringNote: string;
  sources: SourceRef[];
};
