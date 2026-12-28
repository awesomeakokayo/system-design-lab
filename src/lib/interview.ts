import { COMPETENCIES, evaluateRubric, levelFromScore, type CompetencyId } from "./learning";
import type { InterviewScenario, InterviewStage, FinalAssessment } from "@/content/interviewTypes";

export type StageEvaluation = {
  stageId: string;
  title: string;
  competency: CompetencyId;
  score: number; // 0..1
  answered: boolean;
  recognized: string[];
  missed: string[];
  wordCount: number;
};

export type CompetencyResult = {
  id: CompetencyId;
  label: string;
  short: string;
  score: number | null; // 0..100; null when no stage assessed this competency
  level: number; // 0..4
  levelLabel: string;
  stageCount: number;
  evidenceStageIds: string[];
};

export type InterviewEvaluation = {
  overallScore: number; // 0..100 across assessed competencies
  level: number;
  levelLabel: string;
  competencies: CompetencyResult[];
  stageEvaluations: StageEvaluation[];
  strengths: CompetencyResult[];
  gaps: CompetencyResult[];
  answeredStages: number;
  totalStages: number;
  unscoredCompetencies: CompetencyId[];
};

export type EvaluableScenario = {
  id: string;
  title: string;
  stages: InterviewStage[];
};

export function toEvaluable(scenario: InterviewScenario | FinalAssessment): EvaluableScenario {
  return { id: scenario.id, title: scenario.title, stages: scenario.stages };
}

/**
 * Deterministic interview evaluation. Every stage is scored by how many of its expected reasoning
 * elements are present (synonyms accepted via rubric groups). Vocabulary alone scores nothing unless
 * it maps to a required engineering idea. No AI provider is needed.
 */
export function evaluateInterview(scenario: EvaluableScenario, answers: Record<string, string>): InterviewEvaluation {
  const stageEvaluations: StageEvaluation[] = [];
  const byCompetency = new Map<CompetencyId, { sum: number; count: number; stages: string[] }>();

  for (const stage of scenario.stages) {
    const raw = (answers[stage.id] ?? "").trim();
    const wordCount = raw.split(/\s+/).filter(Boolean).length;
    const answered = wordCount >= 3;
    const rubric = answered
      ? evaluateRubric(raw, stage.expectedPoints, { minLength: 8, passScore: 0.6 })
      : { score: 0, passed: false, recognized: [], missed: stage.expectedPoints.map((p) => p.label), criteria: [] };
    const evaluation: StageEvaluation = {
      stageId: stage.id,
      title: stage.title,
      competency: stage.competency,
      score: answered ? rubric.score : 0,
      answered,
      recognized: rubric.recognized,
      missed: rubric.missed,
      wordCount,
    };
    stageEvaluations.push(evaluation);
    const bucket = byCompetency.get(stage.competency) ?? { sum: 0, count: 0, stages: [] };
    bucket.sum += evaluation.score;
    bucket.count += 1;
    bucket.stages.push(stage.id);
    byCompetency.set(stage.competency, bucket);
  }

  const competencies: CompetencyResult[] = COMPETENCIES.map((competency) => {
    const bucket = byCompetency.get(competency.id);
    if (!bucket || bucket.count === 0) {
      return {
        id: competency.id,
        label: competency.label,
        short: competency.short,
        score: null,
        level: 0,
        levelLabel: "Not assessed in this scenario",
        stageCount: 0,
        evidenceStageIds: [],
      };
    }
    const score = Math.round((bucket.sum / bucket.count) * 100);
    // A tiny or partial answer should not earn a level. Level 1 requires at least 25%.
    const { level, label } = levelFromScore(score);
    return {
      id: competency.id,
      label: competency.label,
      short: competency.short,
      score,
      level,
      levelLabel: label,
      stageCount: bucket.count,
      evidenceStageIds: bucket.stages,
    };
  });

  const assessed = competencies.filter((c): c is CompetencyResult & { score: number } => c.score !== null);
  const overallScore = assessed.length ? Math.round(assessed.reduce((sum, c) => sum + c.score, 0) / assessed.length) : 0;
  const overall = levelFromScore(overallScore);
  const sortedForStrength = [...assessed].sort((a, b) => b.score - a.score || b.level - a.level);
  const sortedForGap = [...assessed].sort((a, b) => a.score - b.score || a.level - b.level || COMPETENCIES.findIndex((c) => c.id === a.id) - COMPETENCIES.findIndex((c) => c.id === b.id));

  return {
    overallScore,
    level: overall.level,
    levelLabel: overall.label,
    competencies,
    stageEvaluations,
    strengths: sortedForStrength.filter((c) => c.score >= 50).slice(0, 4),
    gaps: sortedForGap.slice(0, 4),
    answeredStages: stageEvaluations.filter((s) => s.answered).length,
    totalStages: scenario.stages.length,
    unscoredCompetencies: competencies.filter((c) => c.score === null).map((c) => c.id),
  };
}

export function deterministicSummary(scenarioTitle: string, evaluation: InterviewEvaluation): string {
  const gapNames = evaluation.gaps.map((g) => g.short.toLowerCase());
  const strengthNames = evaluation.strengths.map((s) => s.short.toLowerCase());
  const coverage = `${evaluation.answeredStages} of ${evaluation.totalStages} stages had a substantive answer`;
  const strengthText = strengthNames.length
    ? `Relative strengths: ${strengthNames.join(", ")}.`
    : "No competency reached the Strong range yet; that is normal on a first attempt.";
  const gapText = gapNames.length
    ? `Prioritise ${gapNames.slice(0, 3).join(", ")} in your next attempt: use the missed rubric cues on those stages to revise, then re-answer the stage in your own words.`
    : "";
  return `${scenarioTitle}: ${coverage}. Overall rubric level ${evaluation.level} (${evaluation.levelLabel}), ${evaluation.overallScore}/100 across assessed competencies. ${strengthText} ${gapText}`.trim();
}
