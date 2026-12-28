import { notFound, redirect } from "next/navigation";
import InterviewRunner, { type RunnerScenario } from "@/components/interview/InterviewRunner";
import { FINAL_ASSESSMENT, INTERVIEW_SCENARIO_BY_ID } from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { one } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mock interview" };

type SessionRow = {
  id: string;
  scenario_id: string;
  mode: "untimed" | "guided" | "timed" | "weakness";
  status: string;
  current_step: number;
  state: { answers?: Record<string, string>; followUps?: { stageId: string; question: string; answer: string }[] };
  started_at: string | Date;
};

export default async function InterviewSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const session = await one<SessionRow>(
    `SELECT id, scenario_id, mode, status, current_step, state, started_at FROM interview_sessions WHERE id::text = $1 AND user_id = $2`,
    [id, user.id],
  );
  if (!session) notFound();
  if (session.status === "completed") {
    const assessment = await one<{ id: string }>("SELECT id FROM interview_assessments WHERE session_id = $1 AND user_id = $2 ORDER BY created_at DESC LIMIT 1", [session.id, user.id]);
    if (assessment) redirect(`/interview/reports/${assessment.id}`);
    redirect("/interview");
  }
  if (session.status !== "in_progress") redirect("/interview");

  const isFinal = session.scenario_id === FINAL_ASSESSMENT.id;
  const scenario = isFinal ? FINAL_ASSESSMENT : INTERVIEW_SCENARIO_BY_ID[session.scenario_id];
  if (!scenario) notFound();
  const hideSupport = session.mode === "timed" || session.mode === "weakness";
  const finalShape = scenario as typeof scenario & { functionalRequirements?: string[]; nonFunctionalRequirements?: string[]; difficulty?: string; category?: string };
  const runnerScenario: RunnerScenario = {
    id: scenario.id,
    title: scenario.title,
    category: finalShape.category ?? "Final assessment",
    difficulty: finalShape.difficulty ?? "advanced",
    durationMinutes: scenario.durationMinutes,
    prompt: scenario.prompt,
    context: scenario.context,
    scaleAssumptions: scenario.scaleAssumptions,
    functionalRequirements: finalShape.functionalRequirements ?? [
      "Handle the full set of user, organizer, and venue workflows described in the brief.",
      "Keep inventory, orders, payments, and issued tickets consistent through a flash sale.",
    ],
    nonFunctionalRequirements: finalShape.nonFunctionalRequirements ?? [
      "No overselling or double-issued ticket under concurrent demand.",
      "Browsing remains highly available during the sale; payment outcomes are recoverable and auditable.",
      "State clear latency, availability, consistency, security, and cost targets in your answers.",
    ],
    constraints: scenario.constraints,
    isFinal,
    stages: scenario.stages.map((stage) => ({
      id: stage.id,
      phase: stage.phase,
      title: stage.title,
      minutes: stage.minutes,
      prompt: stage.prompt,
      hint: hideSupport ? null : stage.hint,
      followUps: session.mode === "timed" ? [] : stage.followUps,
      competency: stage.competency,
    })),
  };
  const rawFollowUps = Array.isArray(session.state?.followUps) ? session.state.followUps : [];
  const followUps = rawFollowUps
    .filter((item) => item && typeof item.stageId === "string" && typeof item.question === "string")
    .map((item) => ({ stageId: item.stageId.slice(0, 80), question: item.question.slice(0, 900), answer: String(item.answer ?? "").slice(0, 3000) }));

  return (
    <InterviewRunner
      sessionId={session.id}
      scenario={runnerScenario}
      mode={session.mode}
      initialStep={Math.max(0, Math.min(scenario.stages.length - 1, session.current_step || 0))}
      initialAnswers={session.state?.answers ?? {}}
      initialFollowUps={followUps}
      startedAt={new Date(session.started_at).toISOString()}
    />
  );
}
