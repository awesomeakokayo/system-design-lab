export type SourceRef = {
  title: string;
  publisher: string;
  url: string;
  verifiedOn?: string;
};

export type RubricCriterion = {
  id: string;
  label: string;
  /** Each inner array is a group of interchangeable cues. A criterion is met when every group has a match. */
  keywords: string[][];
};

export type QuestionType = "mcq" | "multi" | "scenario" | "short" | "recall";

export type QuestionOption = {
  id: string;
  text: string;
};

export type QuestionExplanation = {
  correct: string;
  concept: string;
  production: string;
  interview: string;
  /** Per-option feedback keyed by option id. Used to explain why distractors are wrong. */
  options?: Record<string, string>;
};

export type Question = {
  id: string;
  lessonId: string;
  conceptId: string;
  type: QuestionType;
  prompt: string;
  scenario?: string;
  options?: QuestionOption[];
  /** Option id(s) for objective questions. Omitted for open-response questions. */
  correct?: string[];
  rubric?: RubricCriterion[];
  minLength?: number;
  passScore?: number;
  explanation: QuestionExplanation;
  difficulty: 1 | 2 | 3;
  position: number;
};

export type Concept = {
  id: string;
  moduleId: string;
  lessonId: string;
  name: string;
  summary: string;
  keyIdeas: string[];
  recall: {
    prompt: string;
    rubric: RubricCriterion[];
  };
};

export type DiagramSpec =
  | {
      kind: "pipeline";
      title: string;
      caption: string;
      alt: string;
      steps: { label: string; detail?: string; tone?: "neutral" | "accent" | "good" | "warn" }[];
    }
  | {
      kind: "layers";
      title: string;
      caption: string;
      alt: string;
      layers: { label: string; detail?: string; tone?: "neutral" | "accent" | "good" | "warn" }[];
    }
  | {
      kind: "compare";
      title: string;
      caption: string;
      alt: string;
      left: { title: string; items: string[] };
      right: { title: string; items: string[] };
    };

export type InteractionKind =
  | "architecture"
  | "request-flow"
  | "database"
  | "cache"
  | "queue"
  | "scale"
  | "failure"
  | "capacity"
  | "ai-cost"
  | "tokens"
  | "rag"
  | "prompt-cache"
  | "context"
  | "decision"
  | "observability"
  | "api-design";

export type LessonInteraction = {
  kind: InteractionKind;
  title: string;
  description: string;
  /** Preset or initial tab understood by the matching lab component. */
  preset?: string;
  /** Lab-specific starting values or decision configuration. */
  config?: Record<string, unknown>;
  /** Optional success criterion shown above the lab. */
  objective?: string;
};

export type WorkedStep = {
  decision: string;
  why: string;
  tradeoff: string;
};

export type Lesson = {
  id: string;
  moduleId: string;
  position: number;
  title: string;
  objective: string;
  estimatedMinutes: number;
  difficulty: "foundation" | "core" | "advanced";
  kind: "standard";
  concepts: Concept[];
  prerequisites: string[];
  problem: {
    title: string;
    scenario: string;
    prediction: {
      prompt: string;
      options: { id: string; text: string }[];
      correctIds: string[];
      explanation: string;
    };
  };
  concept: {
    heading: string;
    plain: string;
    analogy: string;
    definition: string;
    example: string;
    blocks?: { title: string; body: string }[];
    diagram: DiagramSpec;
  };
  interaction: LessonInteraction;
  worked: {
    title: string;
    scenario: string;
    steps: WorkedStep[];
    takeaway: string;
  };
  practice: {
    title: string;
    prompt: string;
    hints: string[];
    checklist: string[];
    modelAnswer: string;
  };
  questions: Question[];
  teachBack: {
    prompt: string;
    audience: string;
    rubric: RubricCriterion[];
    sampleAnswer: string;
    passScore: number;
  };
  summary: {
    takeaways: string[];
    interviewLine: string;
    furtherReading: SourceRef[];
  };
};

export type Module = {
  id: string;
  week: number;
  position: number;
  title: string;
  subtitle: string;
  goal: string;
  estimatedMinutes: number;
};

export type DecisionOption = {
  id: string;
  label: string;
  description: string;
  /** Positive = a sound choice, negative = a harmful choice, 0 = defensible only with a specific caveat. */
  weight: number;
  feedback: string;
};

export type DecisionConfig = {
  scenario: string;
  instruction: string;
  options: DecisionOption[];
  minSelections?: number;
  maxSelections?: number;
  passScore?: number;
  expertNote: string;
  unit?: string;
};
