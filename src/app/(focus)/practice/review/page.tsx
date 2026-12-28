import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, RefreshCw } from "lucide-react";
import ReviewSession from "@/components/practice/ReviewSession";
import { getCurrentUser } from "@/lib/auth";
import { getDueReviews, getReviewSchedules } from "@/lib/progress";
import { daysUntil } from "@/lib/derive";

export const dynamic = "force-dynamic";
export const metadata = { title: "Daily review" };

export default async function ReviewPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [items, schedules] = await Promise.all([getDueReviews(user.id, 12), getReviewSchedules(user.id)]);
  const nextDue = schedules.find((s) => new Date(s.dueAt).getTime() > Date.now());

  return (
    <div className="page page-narrow" style={{ paddingTop: 18 }}>
      <div className="row row-between row-wrap" style={{ marginBottom: 18 }}>
        <Link href="/practice" className="btn btn-ghost btn-sm"><ArrowLeft size={15} aria-hidden="true" /> Practice hub</Link>
        <span className="pill pill-outline">Recall · Again / Hard / Good / Easy</span>
      </div>

      {items.length === 0 ? (
        <div className="empty" style={{ padding: "48px 24px" }}>
          <div className="empty-icon"><CheckCircle2 size={22} aria-hidden="true" /></div>
          <h1 style={{ fontSize: "1.7rem" }}>No reviews are due right now.</h1>
          <p>{nextDue ? `Next review ${daysUntil(nextDue.dueAt)}.` : "Finish a lesson to add concepts to your review schedule."}</p>
          <div className="row row-wrap" style={{ justifyContent: "center" }}>
            <Link href="/practice/drill?mode=mixed" className="btn btn-primary">Do a mixed drill instead <ArrowRight size={15} aria-hidden="true" /></Link>
            <Link href="/practice" className="btn btn-outline"><RefreshCw size={15} aria-hidden="true" /> Back to practice</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="stack stack-2" style={{ marginBottom: 22 }}>
            <span className="eyebrow">Daily review</span>
            <h1 style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.6rem)" }}>Recall first. Then check.</h1>
            <p className="lead">Work through {items.length} due concept{items.length === 1 ? "" : "s"} without notes. Your grade sets the next date.</p>
          </div>
          <ReviewSession items={items} />
        </>
      )}
    </div>
  );
}
