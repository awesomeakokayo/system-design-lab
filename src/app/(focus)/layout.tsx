import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, LayoutDashboard } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function FocusLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (!user.profile.onboarding_completed) redirect("/onboarding");
  return (
    <div className="focus-shell">
      <header className="focus-topbar">
        <Link className="brand" href="/dashboard">
          <BrandMark />
          <span className="brand-text">
            <span className="brand-name">System Design Lab</span>
            <span className="brand-sub">Focused session</span>
          </span>
        </Link>
        <div className="focus-nav">
          <Link href="/learn" className="btn btn-ghost btn-sm"><BookOpen size={15} aria-hidden="true" /> <span className="hide-mobile">Curriculum</span></Link>
          <Link href="/dashboard" className="btn btn-outline btn-sm"><LayoutDashboard size={15} aria-hidden="true" /> <span className="hide-mobile">Dashboard</span></Link>
        </div>
      </header>
      <main id="main-content" className="focus-main">{children}</main>
    </div>
  );
}
