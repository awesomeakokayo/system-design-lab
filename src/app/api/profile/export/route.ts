import { requireUser } from "@/lib/auth";
import { many, one } from "@/lib/db";
import { jsonError } from "@/lib/http";

export const runtime = "nodejs";

export async function GET() {
  try {
    const user = await requireUser();
    const [
      profile,
      lessons,
      attempts,
      mastery,
      reviews,
      reviewHistory,
      simulations,
      interviews,
      assessments,
      aiUsage,
    ] = await Promise.all([
      one("SELECT user_id, experience_level, diagnostic_score, diagnostic_total, starting_level, goal, daily_minutes, onboarding_completed, preferences, updated_at FROM profiles WHERE user_id = $1", [user.id]),
      many("SELECT lesson_id, status, current_stage, completed_stages, started_at, last_activity_at, completed_at, time_spent_seconds, test_out FROM lesson_progress WHERE user_id = $1 ORDER BY started_at", [user.id]),
      many("SELECT id, lesson_id, question_id, concept_id, answer, is_correct, score, attempt_kind, confidence, created_at FROM quiz_attempts WHERE user_id = $1 ORDER BY created_at", [user.id]),
      many("SELECT concept_id, state, strength, evidence_count, correct_count, application_correct, recall_successes, lapses, last_evidence_at, updated_at FROM concept_mastery WHERE user_id = $1 ORDER BY concept_id", [user.id]),
      many("SELECT concept_id, due_at, interval_days, ease, repetitions, lapses, last_grade, last_reviewed_at, review_count FROM review_schedule WHERE user_id = $1 ORDER BY concept_id", [user.id]),
      many("SELECT concept_id, grade, previous_interval_days, new_interval_days, ease, reviewed_at FROM review_history WHERE user_id = $1 ORDER BY reviewed_at", [user.id]),
      many("SELECT id, simulation_id, score, passed, summary, result, created_at FROM simulation_attempts WHERE user_id = $1 ORDER BY created_at", [user.id]),
      many("SELECT id, scenario_id, mode, status, current_step, state, started_at, completed_at, duration_seconds FROM interview_sessions WHERE user_id = $1 ORDER BY started_at", [user.id]),
      many("SELECT id, session_id, scenario_id, competency_scores, overall_score, level, feedback, source, created_at FROM interview_assessments WHERE user_id = $1 ORDER BY created_at", [user.id]),
      many("SELECT provider, model_id, feature, input_tokens, output_tokens, cached_input_tokens, cache_creation_tokens, reasoning_tokens, latency_ms, retry_count, estimated_cost, pricing_version, status, created_at FROM ai_usage_events WHERE user_id = $1 ORDER BY created_at", [user.id]),
    ]);
    const payload = {
      exportedAt: new Date().toISOString(),
      note: "This export contains learning records stored in System Design Lab for this user. The password hash and session tokens are intentionally excluded.",
      learner: { name: user.name, email: user.email, isGuest: user.isGuest, createdAt: user.createdAt },
      profile,
      lessonProgress: lessons,
      quizAttempts: attempts,
      conceptMastery: mastery,
      reviewSchedules: reviews,
      reviewHistory,
      simulationAttempts: simulations,
      interviewSessions: interviews,
      interviewAssessments: assessments,
      aiUsageEvents: aiUsage,
    };
    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-disposition": `attachment; filename="system-design-lab-export-${new Date().toISOString().slice(0, 10)}.json"`,
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}
