import { CONCEPT_BY_ID, type Concept } from "@/content";
import type { CompetencyId } from "./learning";
import type { ConceptMastery } from "./progress";

export function masteries(m: ConceptMastery | undefined): boolean {
  return Boolean(m && m.evidenceCount > 0);
}

export function isUnderstood(m: ConceptMastery | undefined): boolean {
  return Boolean(m && (m.state === "developing" || m.state === "demonstrated"));
}

export type ReadinessDimension = {
  id: string;
  label: string;
  score: number | null;
  description: string;
};

const READINESS_MAP: { id: string; label: string; competencies: CompetencyId[]; description: string }[] = [
  { id: "architectural", label: "Architectural reasoning", competencies: ["architecture", "scalability"], description: "Framing components, data flow, and growth" },
  { id: "technical", label: "Technical knowledge", competencies: ["api", "database", "reliability", "security"], description: "APIs, data, failure handling, and controls" },
  { id: "estimation", label: "Estimation", competencies: ["estimation", "cost"], description: "Quantifying traffic, storage, and spend" },
  { id: "tradeoffs", label: "Trade-off analysis", competencies: ["tradeoffs", "requirements"], description: "Defending decisions and what they cost" },
  { id: "communication", label: "Communication", competencies: ["communication", "clarification"], description: "Clarifying, signposting, and summarising" },
];

type AssessmentLike = { competency_scores: unknown; overall_score: number | string; created_at?: string | Date };

/**
 * Aggregate readiness from the most recent mock interview assessments. Each competency is averaged
 * only over assessments where it was actually scored; unscored competencies are not treated as zero
 * evidence of ability, but a dimension with no scored competency is reported as "not measured".
 */
export function computeReadiness(assessments: AssessmentLike[]): { dimensions: ReadinessDimension[]; overall: number | null; sessions: number } {
  const recent = assessments.slice(0, 5);
  const sums: Partial<Record<CompetencyId, { sum: number; count: number }>> = {};
  for (const assessment of recent) {
    const scores = Array.isArray(assessment.competency_scores) ? (assessment.competency_scores as { id?: string; score?: number | null }[]) : [];
    for (const item of scores) {
      if (!item.id || typeof item.score !== "number" || !Number.isFinite(item.score)) continue;
      const key = item.id as CompetencyId;
      const bucket = sums[key] ?? { sum: 0, count: 0 };
      bucket.sum += item.score;
      bucket.count += 1;
      sums[key] = bucket;
    }
  }
  const dimensions: ReadinessDimension[] = READINESS_MAP.map((dimension) => {
    let sum = 0;
    let count = 0;
    for (const competency of dimension.competencies) {
      const bucket = sums[competency];
      if (bucket && bucket.count > 0) {
        sum += bucket.sum / bucket.count;
        count += 1;
      }
    }
    return {
      id: dimension.id,
      label: dimension.label,
      description: dimension.description,
      score: count > 0 ? Math.round(sum / count) : null,
    };
  });
  const measured = dimensions.filter((d): d is ReadinessDimension & { score: number } => d.score !== null);
  const overall = measured.length ? Math.round(measured.reduce((total, d) => total + d.score, 0) / measured.length) : null;
  return { dimensions, overall, sessions: recent.length };
}

export type WeakConcept = { concept: Concept; mastery: ConceptMastery | null; reason: string };

export function findWeakConcepts(masteryMap: Record<string, ConceptMastery>, diagnosticMissedIds: string[], limit = 6): WeakConcept[] {
  const ids = new Set<string>();
  for (const [id, mastery] of Object.entries(masteryMap)) {
    if (!CONCEPT_BY_ID[id]) continue;
    if (mastery.evidenceCount > 0 && (mastery.state === "needs_revision" || mastery.strength < 48 || mastery.lapses >= 2)) ids.add(id);
  }
  for (const id of diagnosticMissedIds) if (CONCEPT_BY_ID[id]) ids.add(id);
  const items: WeakConcept[] = [...ids].map((id) => {
    const concept = CONCEPT_BY_ID[id];
    const mastery = masteryMap[id] ?? null;
    const reason = !mastery || mastery.evidenceCount === 0
      ? "Missed in the diagnostic — not yet practised"
      : mastery.state === "needs_revision"
        ? "Recent lapses or incorrect attempts — needs revision"
        : `Low strength (${Math.round(mastery.strength)}%) — needs more evidence`;
    return { concept, mastery, reason };
  });
  items.sort((a, b) => {
    const aScore = a.mastery ? (a.mastery.state === "needs_revision" ? -100 + a.mastery.strength : a.mastery.strength) : 10;
    const bScore = b.mastery ? (b.mastery.state === "needs_revision" ? -100 + b.mastery.strength : b.mastery.strength) : 10;
    return aScore - bScore;
  });
  return items.slice(0, limit);
}

export function daysUntil(dateIso: string): string {
  const diff = new Date(dateIso).getTime() - Date.now();
  if (diff <= 0) return "now";
  const hours = Math.round(diff / 3_600_000);
  if (hours < 24) return `in ${Math.max(1, hours)}h`;
  return `in ${Math.round(hours / 24)}d`;
}

export function relativeTime(dateIso: string): string {
  const diff = Date.now() - new Date(dateIso).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
