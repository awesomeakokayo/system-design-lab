import type { Question, RubricCriterion } from "@/content/types";

export type MasteryState =
  | "not_introduced"
  | "learning"
  | "practising"
  | "developing"
  | "demonstrated"
  | "needs_revision";

export const MASTERY_LABELS: Record<MasteryState, string> = {
  not_introduced: "Not introduced",
  learning: "Learning",
  practising: "Practising",
  developing: "Developing",
  demonstrated: "Demonstrated",
  needs_revision: "Needs revision",
};

export const MASTERY_ORDER: MasteryState[] = [
  "not_introduced",
  "learning",
  "practising",
  "developing",
  "demonstrated",
  "needs_revision",
];

export type MasterySnapshot = {
  state: MasteryState;
  strength: number;
  evidenceCount: number;
  correctCount: number;
  applicationCorrect: number;
  recallSuccesses: number;
  lapses: number;
};

export type EvidenceKind =
  | "diagnostic"
  | "knowledge_check"
  | "test_out"
  | "drill"
  | "review_mcq"
  | "review_recall"
  | "teach_back";

export type Evidence = {
  correct: boolean;
  kind: EvidenceKind;
  grade?: ReviewGrade;
  questionType?: Question["type"];
};

export type ReviewGrade = 1 | 2 | 3 | 4;

export const REVIEW_GRADES: { grade: ReviewGrade; label: string; description: string }[] = [
  { grade: 1, label: "Again", description: "I could not recall the key ideas." },
  { grade: 2, label: "Hard", description: "I recalled it, but with effort or missed parts." },
  { grade: 3, label: "Good", description: "I recalled the main ideas correctly." },
  { grade: 4, label: "Easy", description: "I explained it fluently and can apply it." },
];

export function emptyMastery(): MasterySnapshot {
  return {
    state: "not_introduced",
    strength: 0,
    evidenceCount: 0,
    correctCount: 0,
    applicationCorrect: 0,
    recallSuccesses: 0,
    lapses: 0,
  };
}

/** Normalise text for rubric matching without requiring exact wording. */
export function normalizeText(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesPhrase(normalizedAnswer: string, phrase: string): boolean {
  const p = normalizeText(phrase);
  if (!p) return false;
  if (p.includes(" ")) return normalizedAnswer.includes(p);
  // Short single words use a light plural/stem tolerance (e.g. "index" matches "indexes" via prefix for long words).
  if (p.length >= 6) {
    const stem = p.slice(0, Math.max(4, p.length - 2));
    return new RegExp(`\\b${escapeRegExp(stem)}[a-z]*\\b`).test(normalizedAnswer);
  }
  return new RegExp(`\\b${escapeRegExp(p)}\\b`).test(normalizedAnswer);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export type RubricResult = {
  score: number;
  passed: boolean;
  criteria: { id: string; label: string; met: boolean }[];
  recognized: string[];
  missed: string[];
};

/**
 * Deterministic rubric evaluation. It checks for the presence of required ideas (and synonyms),
 * not exact wording. It is intentionally transparent: a learner sees which ideas were detected
 * and which were missed. Semantic correctness beyond these cues is left to self-review or the
 * optional AI feedback feature.
 */
export function evaluateRubric(
  answer: string,
  rubric: RubricCriterion[],
  options: { minLength?: number; passScore?: number } = {},
): RubricResult {
  const normalized = normalizeText(answer);
  const words = normalized ? normalized.split(" ").length : 0;
  const criteria = rubric.map((criterion) => {
    const met = criterion.keywords.every((group) => group.some((phrase) => matchesPhrase(normalized, phrase)));
    return { id: criterion.id, label: criterion.label, met };
  });
  const rawScore = rubric.length ? criteria.filter((c) => c.met).length / rubric.length : 0;
  const longEnough = words >= (options.minLength ? Math.min(options.minLength, 12) : 0);
  const score = longEnough ? rawScore : 0;
  const passScore = options.passScore ?? 0.6;
  return {
    score,
    passed: longEnough && rawScore >= passScore,
    criteria,
    recognized: criteria.filter((c) => c.met).map((c) => c.label),
    missed: criteria.filter((c) => !c.met).map((c) => c.label),
  };
}

export type AnswerPayload = { selected?: string[]; text?: string };

export type EvaluationResult = {
  isCorrect: boolean;
  score: number;
  correctAnswer?: string[];
  rubric?: RubricResult;
  feedback: {
    headline: string;
    correct: string;
    concept: string;
    production: string;
    interview: string;
    optionFeedback?: Record<string, string>;
    recognized?: string[];
    missed?: string[];
  };
};

export function isOpenQuestion(question: Question): boolean {
  return question.type === "short" || question.type === "recall";
}

export function evaluateQuestion(question: Question, answer: AnswerPayload): EvaluationResult {
  if (isOpenQuestion(question)) {
    const rubric = evaluateRubric(answer.text ?? "", question.rubric ?? [], {
      minLength: question.minLength,
      passScore: question.passScore,
    });
    const minWords = Math.min(question.minLength ?? 0, 12);
    const wordCount = normalizeText(answer.text ?? "").split(" ").filter(Boolean).length;
    return {
      isCorrect: rubric.passed,
      score: rubric.score,
      rubric,
      feedback: {
        headline: rubric.passed
          ? "Your explanation covers the essential ideas."
          : wordCount < minWords
            ? "Add a fuller explanation before grading it."
            : "Some essential ideas are still missing.",
        correct: question.explanation.correct,
        concept: question.explanation.concept,
        production: question.explanation.production,
        interview: question.explanation.interview,
        recognized: rubric.recognized,
        missed: rubric.missed,
      },
    };
  }

  const correct = [...(question.correct ?? [])].sort();
  const selected = [...new Set(answer.selected ?? [])].sort();
  const exact = correct.length === selected.length && correct.every((id, i) => id === selected[i]);
  let score = 0;
  if (exact) score = 1;
  else if (question.type === "multi" && correct.length > 0) {
    const hits = selected.filter((id) => correct.includes(id)).length;
    const wrong = selected.filter((id) => !correct.includes(id)).length;
    score = Math.max(0, (hits - wrong) / correct.length);
  }
  return {
    isCorrect: exact,
    score: Number(score.toFixed(3)),
    correctAnswer: correct,
    feedback: {
      headline: exact
        ? "Correct — and here is the reasoning."
        : question.type === "multi"
          ? "Not quite. Compare your selection with the complete set."
          : "Not quite. Let's unpack why.",
      correct: question.explanation.correct,
      concept: question.explanation.concept,
      production: question.explanation.production,
      interview: question.explanation.interview,
      optionFeedback: question.explanation.options,
    },
  };
}

export function isApplicationEvidence(kind: EvidenceKind, questionType?: Question["type"]): boolean {
  if (kind === "test_out" || kind === "teach_back") return true;
  if (kind !== "knowledge_check" && kind !== "drill") return false;
  return questionType === "multi" || questionType === "scenario" || questionType === "short" || questionType === "recall";
}

export function stateFromSnapshot(snapshot: Omit<MasterySnapshot, "state">): MasteryState {
  if (snapshot.evidenceCount === 0) return "not_introduced";
  if (snapshot.lapses >= 2 && snapshot.strength < 65) return "needs_revision";
  if (
    snapshot.strength >= 80 &&
    snapshot.evidenceCount >= 5 &&
    snapshot.applicationCorrect >= 1 &&
    snapshot.recallSuccesses >= 2
  ) {
    return "demonstrated";
  }
  if (snapshot.strength >= 58 && snapshot.evidenceCount >= 3) return "developing";
  if (snapshot.evidenceCount >= 2) return "practising";
  return "learning";
}

/**
 * Update a concept mastery snapshot. One correct multiple-choice answer can never mark a concept
 * "demonstrated": that requires at least five pieces of evidence, an application success, and two
 * successful recalls, with no active pattern of lapses.
 */
export function applyEvidence(previous: MasterySnapshot | null, evidence: Evidence): MasterySnapshot {
  const base = previous ?? emptyMastery();
  let delta = 0;
  let correct = evidence.correct;
  let lapse = false;

  if (evidence.kind === "review_recall") {
    const grade = evidence.grade ?? (evidence.correct ? 3 : 1);
    correct = grade >= 3;
    if (grade === 1) {
      delta = -16;
      lapse = true;
    } else if (grade === 2) {
      delta = 8;
    } else if (grade === 3) {
      delta = 18;
    } else {
      delta = 24;
    }
  } else if (evidence.kind === "diagnostic") {
    delta = evidence.correct ? 6 : -2;
  } else {
    const correctByType: Record<string, number> = {
      mcq: 20,
      multi: 22,
      scenario: 24,
      short: 22,
      recall: 22,
    };
    const value = correctByType[evidence.questionType ?? "mcq"] ?? 20;
    const kindMultiplier = evidence.kind === "teach_back" ? 1.05 : evidence.kind === "drill" ? 0.85 : 1;
    delta = evidence.correct ? Math.round(value * kindMultiplier) : evidence.kind === "teach_back" ? -6 : -14;
    lapse = !evidence.correct && evidence.kind !== "teach_back";
  }

  const strength = Math.max(0, Math.min(100, Math.round((base.strength + delta) * 10) / 10));
  const evidenceCount = base.evidenceCount + 1;
  const correctCount = base.correctCount + (correct ? 1 : 0);
  const applicationCorrect = base.applicationCorrect + (correct && isApplicationEvidence(evidence.kind, evidence.questionType) ? 1 : 0);
  const recallSuccesses =
    base.recallSuccesses +
    ((evidence.kind === "review_recall" && evidence.grade && evidence.grade >= 2) ||
    (evidence.kind === "review_mcq" && evidence.correct)
      ? 1
      : 0);
  const lapses = base.lapses + (lapse ? 1 : 0);
  const snapshot = {
    strength,
    evidenceCount,
    correctCount,
    applicationCorrect,
    recallSuccesses,
    lapses,
  };
  return { ...snapshot, state: stateFromSnapshot(snapshot) };
}

export type SrsState = {
  intervalDays: number;
  ease: number;
  repetitions: number;
  lapses: number;
  reviewCount: number;
};

export const REVIEW_STEPS_DAYS = [1, 3, 7, 14, 30] as const;
const AGAIN_INTERVAL_DAYS = 10 / 1440; // ten minutes

/**
 * A spaced-repetition scheduler with the familiar Again/Hard/Good/Easy grades.
 * Initial successful recalls follow 1 → 3 → 7 → 14 → 30 days. Hard grows slowly, Easy skips
 * ahead, and Again resets the sequence and brings the item back in ten minutes.
 */
export function scheduleNextReview(previous: SrsState | null, grade: ReviewGrade): SrsState {
  const state: SrsState = previous ?? { intervalDays: 1, ease: 2.5, repetitions: 0, lapses: 0, reviewCount: 0 };
  const ease = Math.max(1.3, Math.min(3.0, state.ease));
  let intervalDays: number;
  let nextEase = ease;
  let repetitions = state.repetitions;
  let lapses = state.lapses;

  if (grade === 1) {
    intervalDays = AGAIN_INTERVAL_DAYS;
    nextEase = Math.max(1.3, ease - 0.2);
    repetitions = 0;
    lapses += 1;
  } else if (grade === 2) {
    intervalDays = repetitions === 0 ? 1 : Math.max(1, Math.round(state.intervalDays * 1.2 * 10) / 10);
    nextEase = Math.max(1.3, ease - 0.05);
  } else if (grade === 3) {
    intervalDays =
      repetitions < REVIEW_STEPS_DAYS.length
        ? REVIEW_STEPS_DAYS[repetitions]
        : Math.round(state.intervalDays * ease * 10) / 10;
    repetitions += 1;
  } else {
    const easyIndex = repetitions + 1;
    intervalDays =
      easyIndex < REVIEW_STEPS_DAYS.length
        ? REVIEW_STEPS_DAYS[easyIndex]
        : Math.round(state.intervalDays * ease * 1.3 * 10) / 10;
    repetitions = easyIndex + 1;
    nextEase = Math.min(3.0, ease + 0.15);
  }

  return {
    intervalDays,
    ease: Math.round(nextEase * 100) / 100,
    repetitions,
    lapses,
    reviewCount: state.reviewCount + 1,
  };
}

export function dueAtFromNow(intervalDays: number, now = new Date()): Date {
  return new Date(now.getTime() + intervalDays * 86_400_000);
}

export function formatInterval(intervalDays: number): string {
  if (intervalDays < 1 / 24) {
    const minutes = Math.round(intervalDays * 1440);
    return `${minutes} min`;
  }
  if (intervalDays < 1) return `${Math.round(intervalDays * 24)} hr`;
  const rounded = Math.round(intervalDays * 10) / 10;
  return `${rounded} ${rounded === 1 ? "day" : "days"}`;
}

export function formatMinutes(totalSeconds: number): string {
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 1) return "<1 min";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export function percentage(value: number, total: number): number {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Deterministic interview rubric scoring. Each answer is scored as evidence coverage from a list
 * of required reasoning elements. Sophisticated vocabulary alone earns nothing unless it maps to
 * a specific, correct design element.
 */
export type CompetencyId =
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

export const COMPETENCIES: { id: CompetencyId; label: string; short: string }[] = [
  { id: "clarification", label: "Problem clarification", short: "Clarification" },
  { id: "requirements", label: "Requirements identification", short: "Requirements" },
  { id: "estimation", label: "Capacity estimation", short: "Estimation" },
  { id: "api", label: "API design", short: "API" },
  { id: "database", label: "Database design", short: "Data" },
  { id: "architecture", label: "Architecture quality", short: "Architecture" },
  { id: "scalability", label: "Scalability", short: "Scalability" },
  { id: "reliability", label: "Reliability", short: "Reliability" },
  { id: "security", label: "Security", short: "Security" },
  { id: "cost", label: "Cost awareness", short: "Cost" },
  { id: "tradeoffs", label: "Trade-off reasoning", short: "Trade-offs" },
  { id: "communication", label: "Communication", short: "Communication" },
];

export const COMPETENCY_LEVELS = [
  { score: 0, label: "Not evidenced" },
  { score: 1, label: "Emerging" },
  { score: 2, label: "Developing" },
  { score: 3, label: "Strong" },
  { score: 4, label: "Exemplary" },
] as const;

export function levelFromScore(score0to100: number): { level: number; label: string } {
  if (score0to100 >= 85) return { level: 4, label: "Exemplary" };
  if (score0to100 >= 70) return { level: 3, label: "Strong" };
  if (score0to100 >= 50) return { level: 2, label: "Developing" };
  if (score0to100 >= 25) return { level: 1, label: "Emerging" };
  return { level: 0, label: "Not evidenced" };
}
