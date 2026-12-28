import type { Concept, Lesson, Module, Question } from "./types";
import { MODULES, MODULE_BY_ID } from "./curriculum";
import { week1Lessons } from "./lessons/week1";
import { week2Lessons } from "./lessons/week2";
import { week3Lessons } from "./lessons/week3";
import { week4Lessons } from "./lessons/week4";
import { week5Lessons } from "./lessons/week5";
import { week6Lessons } from "./lessons/week6";
import { CASE_STUDIES } from "./case-studies";
import { INTERVIEW_SCENARIOS as RAW_INTERVIEW_SCENARIOS, FINAL_ASSESSMENT } from "./interviews";
import type { InterviewScenario } from "./interviewTypes";
import type { RubricCriterion } from "./types";

const COMMUNICATION_RUBRIC: RubricCriterion[] = [
  { id: "comm-core", label: "Summarises the core design in plain language", keywords: [["architecture", "design", "system", "solution", "pipeline", "flow"]] },
  { id: "comm-tradeoff", label: "Names a concrete trade-off accepted", keywords: [["trade-off", "tradeoff", "trade off", "sacrifice", "at the expense", "in exchange", "cost"]] },
  { id: "comm-risk", label: "Names a major risk or failure mode", keywords: [["risk", "failure", "fail", "outage", "bottleneck", "lose", "lost", "breach", "abuse", "overload"]] },
  { id: "comm-signal", label: "Names a monitoring signal or next step", keywords: [["monitor", "metric", "alert", "measure", "track", "observability", "p95", "p99", "dashboard", "log"]] },
  { id: "comm-impact", label: "Connects the design to user or business impact", keywords: [["users", "customers", "revenue", "experience", "trust", "business", "cost", "conversion"]] },
];

/** Every practice scenario closes with a communication stage so all twelve competencies are assessed. */
function withCommunicationStage(scenario: InterviewScenario): InterviewScenario {
  if (scenario.stages.some((stage) => stage.competency === "communication")) return scenario;
  return {
    ...scenario,
    stages: [
      ...scenario.stages,
      {
        id: `${scenario.id}-s-close`,
        phase: "communication",
        title: "Close and communicate",
        minutes: 2,
        prompt: "Close the interview: summarise your design for a product manager in four or five sentences. Name the main trade-off you accepted, the biggest risk, and one signal you would monitor after launch.",
        hint: "Translate the architecture into user and business impact. One clear risk with a monitoring signal is stronger than a list of technologies.",
        followUps: ["If the product manager asked you to cut the cloud bill by 30%, what would you change first, and what would users notice?"],
        competency: "communication",
        expectedPoints: COMMUNICATION_RUBRIC,
        expertAnswer: `In plain terms, this ${scenario.title.replace(/\.$/, "")} design follows one clear critical path and keeps the hardest correctness requirement protected. ${scenario.referenceArchitecture.slice(0, 2).join(" ")} The main trade-off is accepting extra operational complexity and some eventual consistency in exchange for scale and availability where it matters. The biggest risk is a failure in the critical path or a surge that overwhelms a downstream dependency, so I would monitor user-facing latency percentiles, error rate, backlog or lag, and the business conversion metric, with alerts tied to symptoms rather than CPU alone.`,
        coaching: "A strong close translates choices into user impact, names one real trade-off and one risk, and commits to a measurable signal — without hiding behind jargon.",
      },
    ],
  };
}

export const INTERVIEW_SCENARIOS: InterviewScenario[] = RAW_INTERVIEW_SCENARIOS.map(withCommunicationStage);
export { FINAL_ASSESSMENT };

export { MODULES, MODULE_BY_ID, WEEKS, WEEKS_WITH_MODULES, LEVEL_LABELS, startingLevelFromScore } from "./curriculum";
export { CASE_STUDIES };
export { DIAGNOSTIC_QUESTIONS, DIAGNOSTIC_TOTAL, BACKGROUND_QUESTIONS, EXPERIENCE_OPTIONS, GOAL_OPTIONS } from "./diagnostic";
export { PRICING_SEED } from "./pricing-seed";
export type * from "./types";
export type * from "./caseStudyTypes";
export type * from "./interviewTypes";

const MODULE_ORDER: Record<string, number> = Object.fromEntries(MODULES.map((m) => [m.id, m.week * 100 + m.position]));

export const LESSONS: Lesson[] = [
  ...week1Lessons,
  ...week2Lessons,
  ...week3Lessons,
  ...week4Lessons,
  ...week5Lessons,
  ...week6Lessons,
].sort((a, b) => (MODULE_ORDER[a.moduleId] ?? 9999) - (MODULE_ORDER[b.moduleId] ?? 9999) || a.position - b.position);

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((lesson) => [lesson.id, lesson]));

export const LESSONS_BY_MODULE: Record<string, Lesson[]> = LESSONS.reduce<Record<string, Lesson[]>>((acc, lesson) => {
  (acc[lesson.moduleId] ??= []).push(lesson);
  return acc;
}, {});

export const CONCEPTS: Concept[] = LESSONS.flatMap((lesson) => lesson.concepts);
export const CONCEPT_BY_ID: Record<string, Concept> = Object.fromEntries(CONCEPTS.map((concept) => [concept.id, concept]));

export const QUESTIONS: Question[] = LESSONS.flatMap((lesson) => lesson.questions);
export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(QUESTIONS.map((question) => [question.id, question]));

export const CASE_STUDY_BY_ID = Object.fromEntries(CASE_STUDIES.map((c) => [c.id, c]));
export const INTERVIEW_SCENARIO_BY_ID = Object.fromEntries(INTERVIEW_SCENARIOS.map((s) => [s.id, s]));

export const TOTAL_LESSONS = LESSONS.length;
export const TOTAL_CASE_STUDIES = CASE_STUDIES.length;
export const TOTAL_CONCEPTS = CONCEPTS.length;

export function getLesson(id: string): Lesson | undefined {
  return LESSON_BY_ID[id];
}

export function getModule(id: string): Module | undefined {
  return MODULE_BY_ID[id];
}

export function getConcept(id: string): Concept | undefined {
  return CONCEPT_BY_ID[id];
}

export function getQuestion(id: string): Question | undefined {
  return QUESTION_BY_ID[id];
}

export function weekOfModule(moduleId: string): number {
  return MODULE_BY_ID[moduleId]?.week ?? 1;
}

/** First lesson in programme order that is not completed, optionally constrained by starting lesson. */
export function nextIncompleteLesson(completed: Set<string>, startAfterLessonId?: string | null): Lesson | null {
  const startIndex = startAfterLessonId ? LESSONS.findIndex((lesson) => lesson.id === startAfterLessonId) : 0;
  for (let i = Math.max(0, startIndex); i < LESSONS.length; i++) {
    if (!completed.has(LESSONS[i].id)) return LESSONS[i];
  }
  for (const lesson of LESSONS) if (!completed.has(lesson.id)) return lesson;
  return null;
}

export function previousLesson(lessonId: string): Lesson | null {
  const index = LESSONS.findIndex((lesson) => lesson.id === lessonId);
  return index > 0 ? LESSONS[index - 1] : null;
}

export function nextLesson(lessonId: string): Lesson | null {
  const index = LESSONS.findIndex((lesson) => lesson.id === lessonId);
  return index >= 0 && index < LESSONS.length - 1 ? LESSONS[index + 1] : null;
}

/** Question IDs that cover a concept and can be reused in mixed drills. */
export function questionsForConcept(conceptId: string): Question[] {
  return QUESTIONS.filter((q) => q.conceptId === conceptId);
}
