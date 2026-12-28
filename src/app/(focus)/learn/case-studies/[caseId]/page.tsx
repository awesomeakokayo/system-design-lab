import { notFound, redirect } from "next/navigation";
import CaseStudyStudio from "@/components/case-study/CaseStudyStudio";
import { CASE_STUDY_BY_ID } from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { one } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  const study = CASE_STUDY_BY_ID[caseId];
  return { title: study ? `${study.title} · Case studio` : "Case studio" };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/");
  const study = CASE_STUDY_BY_ID[caseId];
  if (!study) notFound();
  const attempt = await one<{ id: string }>(
    "SELECT id FROM simulation_attempts WHERE user_id = $1 AND simulation_id = $2 AND passed = true LIMIT 1",
    [user.id, `case:${study.id}`],
  );
  return <CaseStudyStudio study={study} alreadyCompleted={Boolean(attempt)} />;
}
