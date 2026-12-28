import type { PoolClient } from "pg";
import { many, one, query, withTransaction } from "./db";
import {
  applyEvidence,
  type Evidence,
  type MasterySnapshot,
  type MasteryState,
  type ReviewGrade,
  scheduleNextReview,
  dueAtFromNow,
  type SrsState,
} from "./learning";
import { CONCEPT_BY_ID, questionsForConcept, type Concept, type Question } from "@/content";

export type LessonProgress = {
  lessonId: string;
  status: "in_progress" | "completed";
  currentStage: number;
  completedStages: number[];
  startedAt: string;
  lastActivityAt: string;
  completedAt: string | null;
  timeSpentSeconds: number;
  testOut: boolean;
};

export type ConceptMastery = MasterySnapshot & {
  conceptId: string;
  lastEvidenceAt: string | null;
};

export type ReviewSchedule = {
  conceptId: string;
  dueAt: string;
  intervalDays: number;
  ease: number;
  repetitions: number;
  lapses: number;
  lastGrade: number | null;
  lastReviewedAt: string | null;
  reviewCount: number;
};

type ProgressRow = {
  lesson_id: string;
  status: "in_progress" | "completed";
  current_stage: number;
  completed_stages: number[];
  started_at: Date;
  last_activity_at: Date;
  completed_at: Date | null;
  time_spent_seconds: number;
  test_out: boolean;
};

type MasteryRow = {
  concept_id: string;
  state: MasteryState;
  strength: number;
  evidence_count: number;
  correct_count: number;
  application_correct: number;
  recall_successes: number;
  lapses: number;
  last_evidence_at: Date | null;
};

type ReviewRow = {
  concept_id: string;
  due_at: Date;
  interval_days: number;
  ease: number;
  repetitions: number;
  lapses: number;
  last_grade: number | null;
  last_reviewed_at: Date | null;
  review_count: number;
};

const iso = (date: Date | string | null): string | null => (date ? new Date(date).toISOString() : null);

export function mapProgressRow(row: ProgressRow): LessonProgress {
  return {
    lessonId: row.lesson_id,
    status: row.status,
    currentStage: row.current_stage,
    completedStages: row.completed_stages ?? [],
    startedAt: iso(row.started_at)!,
    lastActivityAt: iso(row.last_activity_at)!,
    completedAt: iso(row.completed_at),
    timeSpentSeconds: row.time_spent_seconds,
    testOut: row.test_out,
  };
}

export function mapMasteryRow(row: MasteryRow): ConceptMastery {
  return {
    conceptId: row.concept_id,
    state: row.state,
    strength: Number(row.strength),
    evidenceCount: row.evidence_count,
    correctCount: row.correct_count,
    applicationCorrect: row.application_correct,
    recallSuccesses: row.recall_successes,
    lapses: row.lapses,
    lastEvidenceAt: iso(row.last_evidence_at),
  };
}

export function mapReviewRow(row: ReviewRow): ReviewSchedule {
  return {
    conceptId: row.concept_id,
    dueAt: iso(row.due_at)!,
    intervalDays: Number(row.interval_days),
    ease: Number(row.ease),
    repetitions: row.repetitions,
    lapses: row.lapses,
    lastGrade: row.last_grade,
    lastReviewedAt: iso(row.last_reviewed_at),
    reviewCount: row.review_count,
  };
}

export async function getLessonProgressMap(userId: string): Promise<Record<string, LessonProgress>> {
  const rows = await many<ProgressRow>(
    `SELECT lesson_id, status, current_stage, completed_stages, started_at, last_activity_at, completed_at, time_spent_seconds, test_out
     FROM lesson_progress WHERE user_id = $1`,
    [userId],
  );
  return Object.fromEntries(rows.map((row) => [row.lesson_id, mapProgressRow(row)]));
}

export async function getLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | null> {
  const row = await one<ProgressRow>(
    `SELECT lesson_id, status, current_stage, completed_stages, started_at, last_activity_at, completed_at, time_spent_seconds, test_out
     FROM lesson_progress WHERE user_id = $1 AND lesson_id = $2`,
    [userId, lessonId],
  );
  return row ? mapProgressRow(row) : null;
}

export async function getMasteryMap(userId: string): Promise<Record<string, ConceptMastery>> {
  const rows = await many<MasteryRow>(
    `SELECT concept_id, state, strength, evidence_count, correct_count, application_correct, recall_successes, lapses, last_evidence_at
     FROM concept_mastery WHERE user_id = $1`,
    [userId],
  );
  return Object.fromEntries(rows.map((row) => [row.concept_id, mapMasteryRow(row)]));
}

export async function getReviewSchedules(userId: string): Promise<ReviewSchedule[]> {
  const rows = await many<ReviewRow>(
    `SELECT concept_id, due_at, interval_days, ease, repetitions, lapses, last_grade, last_reviewed_at, review_count
     FROM review_schedule WHERE user_id = $1 ORDER BY due_at ASC`,
    [userId],
  );
  return rows.map(mapReviewRow);
}

export async function startLesson(userId: string, lessonId: string): Promise<LessonProgress> {
  const row = await one<ProgressRow>(
    `INSERT INTO lesson_progress (user_id, lesson_id) VALUES ($1, $2)
     ON CONFLICT (user_id, lesson_id) DO UPDATE SET last_activity_at = now()
     RETURNING lesson_id, status, current_stage, completed_stages, started_at, last_activity_at, completed_at, time_spent_seconds, test_out`,
    [userId, lessonId],
  );
  return mapProgressRow(row!);
}

export async function recordLessonStage(options: {
  userId: string;
  lessonId: string;
  stage: number;
  timeSpentSeconds?: number;
  isFinalStage?: boolean;
}): Promise<LessonProgress> {
  const { userId, lessonId, stage } = options;
  const elapsed = Math.max(0, Math.min(180, Math.floor(options.timeSpentSeconds ?? 0)));
  return withTransaction(async (client) => {
    const existing = await client.query<ProgressRow>(
      `SELECT lesson_id, status, current_stage, completed_stages, started_at, last_activity_at, completed_at, time_spent_seconds, test_out
       FROM lesson_progress WHERE user_id = $1 AND lesson_id = $2 FOR UPDATE`,
      [userId, lessonId],
    );
    if (existing.rows.length === 0) {
      await client.query("INSERT INTO lesson_progress (user_id, lesson_id) VALUES ($1, $2)", [userId, lessonId]);
    }
    const stageSet = new Set<number>(existing.rows[0]?.completed_stages ?? []);
    stageSet.add(stage);
    const completed = [...stageSet].sort((a, b) => a - b);
    const wasCompleted = existing.rows[0]?.status === "completed";
    const completing = Boolean(options.isFinalStage) && !wasCompleted;
    const row = await client.query<ProgressRow>(
      `UPDATE lesson_progress SET
         completed_stages = $3,
         current_stage = GREATEST(current_stage, $4),
         time_spent_seconds = time_spent_seconds + $5,
         last_activity_at = now(),
         status = CASE WHEN $6 THEN 'completed' ELSE status END,
         completed_at = CASE WHEN $6 THEN now() ELSE completed_at END
       WHERE user_id = $1 AND lesson_id = $2
       RETURNING lesson_id, status, current_stage, completed_stages, started_at, last_activity_at, completed_at, time_spent_seconds, test_out`,
      [userId, lessonId, completed, Math.min(8, stage + 1), elapsed, completing],
    );
    if (completing) {
      await scheduleLessonConcepts(client, userId, lessonId);
    }
    return mapProgressRow(row.rows[0]);
  });
}

export async function markLessonComplete(
  client: PoolClient,
  userId: string,
  lessonId: string,
  testOut: boolean,
): Promise<void> {
  await client.query(
    `UPDATE lesson_progress SET
       status = 'completed', completed_at = COALESCE(completed_at, now()), last_activity_at = now(),
       test_out = test_out OR $3, completed_stages = ARRAY(SELECT DISTINCT unnest(completed_stages || ARRAY[1,2,3,4,5,6,7,8]) ORDER BY 1)
     WHERE user_id = $1 AND lesson_id = $2`,
    [userId, lessonId, testOut],
  );
  await scheduleLessonConcepts(client, userId, lessonId);
}

export async function scheduleLessonConcepts(client: PoolClient, userId: string, lessonId: string): Promise<string[]> {
  const conceptIds = questionsConceptIds(lessonId);
  const scheduled: string[] = [];
  for (const conceptId of conceptIds) {
    const result = await client.query(
      `INSERT INTO review_schedule (user_id, concept_id, due_at, interval_days, ease, repetitions, lapses, review_count)
       VALUES ($1, $2, $3, 1, 2.5, 0, 0, 0)
       ON CONFLICT (user_id, concept_id) DO NOTHING
       RETURNING concept_id`,
      [userId, conceptId, dueAtFromNow(1)],
    );
    if (result.rows.length > 0) scheduled.push(conceptId);
  }
  return scheduled;
}

function questionsConceptIds(lessonId: string): string[] {
  // Avoid importing the runtime lesson list here: concepts are keyed by lesson in the content registry.
  // Dynamic import is unnecessary because content is bundled; lookup via known lesson list.
  const ids: string[] = [];
  for (const concept of Object.values(CONCEPT_BY_ID)) {
    if (concept.lessonId === lessonId) ids.push(concept.id);
  }
  return ids;
}

export async function ensureReviewSchedule(
  client: PoolClient,
  userId: string,
  conceptId: string,
  correct: boolean,
): Promise<void> {
  const interval = correct ? 1 : 10 / 1440;
  await client.query(
    `INSERT INTO review_schedule (user_id, concept_id, due_at, interval_days, ease, repetitions, lapses, review_count)
     VALUES ($1, $2, $3, $4, 2.5, 0, 0, 0)
     ON CONFLICT (user_id, concept_id) DO NOTHING`,
    [userId, conceptId, dueAtFromNow(interval), interval],
  );
}

export async function hasPriorCorrectAttempt(client: PoolClient, userId: string, questionId: string): Promise<boolean> {
  const result = await client.query(
    "SELECT 1 FROM quiz_attempts WHERE user_id = $1 AND question_id = $2 AND is_correct = true LIMIT 1",
    [userId, questionId],
  );
  return result.rows.length > 0;
}

export async function recordMasteryEvidence(
  client: PoolClient,
  userId: string,
  conceptId: string,
  evidence: Evidence,
): Promise<ConceptMastery> {
  if (!CONCEPT_BY_ID[conceptId]) {
    // Unknown concepts are ignored rather than creating orphan mastery rows.
    return { ...emptyMasteryLocal(), conceptId, lastEvidenceAt: new Date().toISOString() };
  }
  await client.query(
    `INSERT INTO concept_mastery (user_id, concept_id) VALUES ($1, $2) ON CONFLICT (user_id, concept_id) DO NOTHING`,
    [userId, conceptId],
  );
  const existing = await client.query<MasteryRow>(
    `SELECT concept_id, state, strength, evidence_count, correct_count, application_correct, recall_successes, lapses, last_evidence_at
     FROM concept_mastery WHERE user_id = $1 AND concept_id = $2 FOR UPDATE`,
    [userId, conceptId],
  );
  const previous = existing.rows[0] ? mapMasteryRow(existing.rows[0]) : null;
  const next = applyEvidence(previous, evidence);
  const row = await client.query<MasteryRow>(
    `UPDATE concept_mastery SET
       state = $3, strength = $4, evidence_count = $5, correct_count = $6,
       application_correct = $7, recall_successes = $8, lapses = $9, last_evidence_at = now(), updated_at = now()
     WHERE user_id = $1 AND concept_id = $2
     RETURNING concept_id, state, strength, evidence_count, correct_count, application_correct, recall_successes, lapses, last_evidence_at`,
    [userId, conceptId, next.state, next.strength, next.evidenceCount, next.correctCount, next.applicationCorrect, next.recallSuccesses, next.lapses],
  );
  return mapMasteryRow(row.rows[0]);
}

function emptyMasteryLocal(): MasterySnapshot {
  return { state: "not_introduced", strength: 0, evidenceCount: 0, correctCount: 0, applicationCorrect: 0, recallSuccesses: 0, lapses: 0 };
}

export type DueReviewItem = {
  conceptId: string;
  conceptName: string;
  moduleId: string;
  mode: "recall" | "mcq";
  prompt: string;
  scenario?: string;
  options?: { id: string; text: string }[];
  questionId?: string;
  questionType?: Question["type"];
  dueAt: string;
  isOverdue: boolean;
  state: MasteryState;
  strength: number;
  intervalDays: number;
  reviewCount: number;
};

export async function getDueReviews(userId: string, limit = 12): Promise<DueReviewItem[]> {
  const rows = await many<ReviewRow & { state: MasteryState | null; strength: number | null }>(
    `SELECT rs.concept_id, rs.due_at, rs.interval_days, rs.ease, rs.repetitions, rs.lapses, rs.last_grade, rs.last_reviewed_at, rs.review_count,
            cm.state, cm.strength
     FROM review_schedule rs
     LEFT JOIN concept_mastery cm ON cm.user_id = rs.user_id AND cm.concept_id = rs.concept_id
     WHERE rs.user_id = $1 AND rs.due_at <= now()
     ORDER BY
       CASE WHEN cm.state = 'needs_revision' THEN 0 ELSE 1 END,
       cm.strength ASC NULLS FIRST,
       rs.due_at ASC
     LIMIT $2`,
    [userId, limit],
  );
  const now = Date.now();
  const items: DueReviewItem[] = [];
  for (const row of rows) {
    const concept = CONCEPT_BY_ID[row.concept_id];
    if (!concept) continue;
    const dueAt = iso(row.due_at)!;
    const item: DueReviewItem = {
      conceptId: concept.id,
      conceptName: concept.name,
      moduleId: concept.moduleId,
      mode: "recall",
      prompt: concept.recall.prompt,
      dueAt,
      isOverdue: now - new Date(dueAt).getTime() > 12 * 3600_000,
      state: row.state ?? "learning",
      strength: Number(row.strength ?? 0),
      intervalDays: Number(row.interval_days),
      reviewCount: row.review_count,
    };
    // Alternate formats: first exposure is free recall; later reviews alternate to an objective check.
    if (row.review_count % 2 === 1) {
      const objective = bestObjectiveQuestion(concept.id);
      if (objective) {
        item.mode = "mcq";
        item.prompt = objective.prompt;
        item.scenario = objective.scenario;
        item.options = objective.options;
        item.questionId = objective.id;
        item.questionType = objective.type;
      }
    }
    items.push(item);
  }
  return items;
}

function bestObjectiveQuestion(conceptId: string): Question | null {
  const candidates = questionsForConcept(conceptId).filter((q) => q.type !== "short" && q.type !== "recall" && q.options?.length);
  return candidates.find((q) => q.type === "scenario") ?? candidates.find((q) => q.type === "mcq") ?? candidates.find((q) => q.type === "multi") ?? null;
}

export type ReviewOutcome = {
  conceptId: string;
  grade: ReviewGrade;
  previousIntervalDays: number;
  newIntervalDays: number;
  nextDueAt: string;
  ease: number;
  mastery: ConceptMastery;
  isCorrect: boolean;
};

export async function applyReviewGrade(options: {
  userId: string;
  conceptId: string;
  grade: ReviewGrade;
  mode: "recall" | "mcq";
  isCorrect: boolean;
  questionType?: Question["type"];
  selected?: string[];
}): Promise<ReviewOutcome> {
  const { userId, conceptId, grade, mode, isCorrect } = options;
  return withTransaction(async (client) => {
    const existing = await client.query<ReviewRow>(
      `SELECT concept_id, due_at, interval_days, ease, repetitions, lapses, last_grade, last_reviewed_at, review_count
       FROM review_schedule WHERE user_id = $1 AND concept_id = $2 FOR UPDATE`,
      [userId, conceptId],
    );
    const previousRow = existing.rows[0];
    const previousSrs: SrsState | null = previousRow
      ? {
          intervalDays: Number(previousRow.interval_days),
          ease: Number(previousRow.ease),
          repetitions: previousRow.repetitions,
          lapses: previousRow.lapses,
          reviewCount: previousRow.review_count,
        }
      : null;
    const previousInterval = previousRow ? Number(previousRow.interval_days) : 0;
    const next = scheduleNextReview(previousSrs, grade);
    const nextDueAt = dueAtFromNow(next.intervalDays);

    if (previousRow) {
      await client.query(
        `UPDATE review_schedule SET
           due_at = $3, interval_days = $4, ease = $5, repetitions = $6, lapses = $7,
           last_grade = $8, last_reviewed_at = now(), review_count = review_count + 1, updated_at = now()
         WHERE user_id = $1 AND concept_id = $2`,
        [userId, conceptId, nextDueAt, next.intervalDays, next.ease, next.repetitions, next.lapses, grade],
      );
    } else {
      await client.query(
        `INSERT INTO review_schedule (user_id, concept_id, due_at, interval_days, ease, repetitions, lapses, last_grade, last_reviewed_at, review_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now(), 1)`,
        [userId, conceptId, nextDueAt, next.intervalDays, next.ease, next.repetitions, next.lapses, grade],
      );
    }
    await client.query(
      `INSERT INTO review_history (user_id, concept_id, grade, previous_interval_days, new_interval_days, ease)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, conceptId, grade, previousInterval, next.intervalDays, next.ease],
    );

    const mastery = await recordMasteryEvidence(client, userId, conceptId, {
      correct: isCorrect,
      kind: mode === "mcq" ? "review_mcq" : "review_recall",
      grade: mode === "recall" ? grade : undefined,
      questionType: options.questionType,
    });

    return {
      conceptId,
      grade,
      previousIntervalDays: previousInterval,
      newIntervalDays: next.intervalDays,
      nextDueAt: nextDueAt.toISOString(),
      ease: next.ease,
      mastery,
      isCorrect,
    };
  });
}

export async function saveSimulationAttempt(options: {
  userId: string;
  simulationId: string;
  score?: number | null;
  passed?: boolean | null;
  summary?: string | null;
  result?: Record<string, unknown>;
}): Promise<{ id: string }> {
  const row = await one<{ id: string }>(
    `INSERT INTO simulation_attempts (user_id, simulation_id, score, passed, summary, result)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [
      options.userId,
      options.simulationId.slice(0, 120),
      options.score ?? null,
      options.passed ?? null,
      options.summary?.slice(0, 500) ?? null,
      JSON.stringify(options.result ?? {}),
    ],
  );
  return row!;
}

export async function getRecentSimulationAttempts(userId: string, limit = 20) {
  const rows = await query<{
    id: string;
    simulation_id: string;
    score: number | null;
    passed: boolean | null;
    summary: string | null;
    created_at: Date;
  }>(
    `SELECT id, simulation_id, score, passed, summary, created_at FROM simulation_attempts
     WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
    [userId, limit],
  );
  return rows.rows.map((row) => ({ ...row, created_at: new Date(row.created_at).toISOString() }));
}

export function conceptForLesson(lessonId: string): Concept[] {
  return Object.values(CONCEPT_BY_ID).filter((c) => c.lessonId === lessonId);
}
