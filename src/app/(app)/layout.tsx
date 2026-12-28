import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getCurrentUser } from "@/lib/auth";
import { one } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (!user.profile.onboarding_completed) redirect("/onboarding");
  let dueCount = 0;
  try {
    const row = await one<{ count: string }>(
      "SELECT count(*)::text AS count FROM review_schedule WHERE user_id = $1 AND due_at <= now()",
      [user.id],
    );
    dueCount = Math.min(99, Number(row?.count ?? 0));
  } catch {
    dueCount = 0;
  }
  return (
    <AppShell user={{ name: user.name, email: user.email, isGuest: user.isGuest }} dueCount={dueCount}>
      {children}
    </AppShell>
  );
}
