import Link from "next/link";
import { ArrowRight, FlaskConical, MessagesSquare, Target } from "lucide-react";
import InterviewLauncher, { type LaunchScenario } from "@/components/interview/InterviewLauncher";
import { FINAL_ASSESSMENT, INTERVIEW_SCENARIOS, MODULE_BY_ID, type InterviewScenario } from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { getMasteryMap } from "@/lib/progress";
import { many } from "@/lib/db";
import { computeReadiness, findWeakConcepts, relativeTime } from "@/lib/derive";

export const dynamic = "force-dynamic";
export const metadata = { title: "Interview room" };

type AssessmentRow = { id: string; scenario_id: string; overall_score: string | number; level: string; created_at: string; competency_scores: unknown };

const SCORING_NOTES = [
  "Answers are checked against the reasoning points a strong engineer would cover — not vocabulary.",
  "Twelve competencies, each rated from Not evidenced to Exemplary.",
  "Your score always comes from the rubric. AI feedback is optional and supplementary.",
];

export default async function InterviewPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [assessments, masteryMap, diagMisses] = await Promise.all([
    many<AssessmentRow>("SELECT id, scenario_id, overall_score, level, created_at, competency_scores FROM interview_assessments WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10", [user.id]),
    getMasteryMap(user.id),
    many<{ concept_id: string }>("SELECT DISTINCT concept_id FROM quiz_attempts WHERE user_id = $1 AND attempt_kind = 'diagnostic' AND is_correct = false AND concept_id IS NOT NULL", [user.id]),
  ]);
  const readiness = computeReadiness(assessments);
  const weak = findWeakConcepts(masteryMap, diagMisses.map((m) => m.concept_id), 10);

  const scenarioForDimension: Record<string, string> = { architectural: "video-streaming", technical: "payment-wallet", estimation: "url-shortener", tradeoffs: "news-feed", communication: "ai-customer-support" };
  let recommendedScenarioId = "url-shortener";
  let recommendedReason = "A short scenario for requirements, estimation, and API design.";
  const measuredDims = readiness.dimensions.filter((d): d is typeof d & { score: number } => d.score !== null).sort((a, b) => a.score - b.score);
  if (measuredDims.length > 0) {
    recommendedScenarioId = scenarioForDimension[measuredDims[0].id] ?? "url-shortener";
    recommendedReason = `Your lowest measured area is ${measuredDims[0].label.toLowerCase()} (${measuredDims[0].score}%). This is another rep on it.`;
  } else if (weak.length > 0) {
    const aiWeak = weak.filter((item) => MODULE_BY_ID[item.concept.moduleId]?.week === 5).length;
    const distributedWeak = weak.filter((item) => (MODULE_BY_ID[item.concept.moduleId]?.week ?? 1) >= 3 && (MODULE_BY_ID[item.concept.moduleId]?.week ?? 1) <= 4).length;
    if (aiWeak >= Math.ceil(weak.length / 2)) {
      recommendedScenarioId = "ai-customer-support";
      recommendedReason = "Several of your weak concepts are in AI systems, so this scenario puts them under pressure together.";
    } else if (distributedWeak > 0) {
      recommendedScenarioId = "payment-wallet";
      recommendedReason = "Your weak concepts cluster in scaling, data, and reliability — this scenario tests all three.";
    } else {
      recommendedReason = "Your missed diagnostic ideas are mostly foundational, so this gives you a fast end-to-end rep.";
    }
  }

  const launchScenarios: LaunchScenario[] = INTERVIEW_SCENARIOS.map((scenario: InterviewScenario) => ({
    id: scenario.id,
    title: scenario.title,
    category: scenario.category,
    difficulty: scenario.difficulty,
    durationMinutes: scenario.durationMinutes,
    prompt: scenario.prompt,
    stageCount: scenario.stages.length,
  }));

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Interview room</span>
          <h1>Think out loud. Get scored on reasoning.</h1>
          <p className="lead">Seven realistic scenarios, four ways to practise, and one final assessment.</p>
        </div>
        <Link href="/interview/final" className="btn btn-primary"><FlaskConical size={16} aria-hidden="true" /> Final assessment</Link>
      </div>

      <div className="interview-stats">
        <div className="stat-card readiness">
          <span className="stat-k">Readiness</span>
          <div className="stat-v">{readiness.overall ?? "—"}{readiness.overall === null ? null : <small> / 100</small>}</div>
          <span className="stat-note">{readiness.overall === null ? "Not measured yet" : `Across ${readiness.sessions} recent assessment${readiness.sessions === 1 ? "" : "s"}`}</span>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span className="stat-k">Completed mocks</span><span className="stat-icon mint"><MessagesSquare size={17} aria-hidden="true" /></span></div>
          <div className="stat-v">{assessments.length}</div>
          <span className="stat-note">Scored sessions only.</span>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span className="stat-k">Scenarios</span><span className="stat-icon lilac"><FlaskConical size={17} aria-hidden="true" /></span></div>
          <div className="stat-v">{INTERVIEW_SCENARIOS.length} + 1</div>
          <span className="stat-note">Final assessment included.</span>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span className="stat-k">Weak spots</span><span className="stat-icon sun"><Target size={17} aria-hidden="true" /></span></div>
          <div className="stat-v">{weak.length}</div>
          <span className="stat-note">Feed weakness mode.</span>
        </div>
      </div>

      <InterviewLauncher scenarios={launchScenarios} recommendedScenarioId={recommendedScenarioId} recommendedReason={recommendedReason} hasHistory={assessments.length > 0} />

      <div className="grid grid-2" style={{ marginTop: 34, alignItems: "start" }}>
        <section className="card">
          <div className="section-head" style={{ marginBottom: 12 }}>
            <h2>Your reports</h2>
            <span className="small muted">{assessments.length ? `${assessments.length} completed` : "None yet"}</span>
          </div>
          {assessments.length === 0 ? (
            <div className="empty" style={{ padding: "26px 18px" }}>
              <div className="empty-icon"><MessagesSquare size={20} aria-hidden="true" /></div>
              <h3>No reports yet</h3>
              <p>Finish an interview to see your competency levels, model reasoning, and next step.</p>
            </div>
          ) : (
            <div className="stack stack-2">
              {assessments.slice(0, 6).map((assessment) => {
                const scenario = assessment.scenario_id === FINAL_ASSESSMENT.id ? FINAL_ASSESSMENT : INTERVIEW_SCENARIOS.find((s) => s.id === assessment.scenario_id);
                return (
                  <Link key={assessment.id} href={`/interview/reports/${assessment.id}`} className="side-list-item">
                    <div style={{ minWidth: 0 }}>
                      <b style={{ fontSize: "0.92rem", fontWeight: 600, display: "block" }}>{scenario?.title ?? assessment.scenario_id}</b>
                      <span className="tiny muted">{assessment.scenario_id === FINAL_ASSESSMENT.id ? "Final assessment" : "Mock interview"} · {assessment.level} · {relativeTime(new Date(assessment.created_at).toISOString())}</span>
                    </div>
                    <div className="row" style={{ gap: 7 }}>
                      <span className="pill pill-accent">{Math.round(Number(assessment.overall_score))}/100</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="card card-soft">
          <h2 style={{ fontSize: "1.14rem", marginBottom: 12 }}>How scoring works</h2>
          <ul className="list-check">
            {SCORING_NOTES.map((note) => (
              <li key={note}><Target size={15} aria-hidden="true" /><span>{note}</span></li>
            ))}
          </ul>
          <p className="tiny muted" style={{ marginTop: 14 }}>Reports are private to your account.</p>
        </section>
      </div>
    </div>
  );
}
