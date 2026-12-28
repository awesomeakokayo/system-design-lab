import { redirect } from "next/navigation";
import OnboardingFlow from "@/components/OnboardingFlow";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Starting-point diagnostic" };

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  return <OnboardingFlow initialName={user.name} isGuest={user.isGuest} />;
}
