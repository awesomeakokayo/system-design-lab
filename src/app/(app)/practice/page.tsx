import Link from "next/link";
import { ArrowRight, Brain, MessagesSquare, RefreshCw, RotateCcw, Shuffle, Target } from "lucide-react";
import { CONCEPT_BY_ID, MODULE_BY_ID, questionsForConcept } from "@/content";
import { getCurrentUser } from "@/lib/auth";
import { getDueReviews, getMasteryMap, getReviewSchedules } from "@/lib/progress";
import { many } from "@/lib/db";
import { daysUntil, findWeakConcepts, relativeTime } from "@/lib/derive";

export const dynamic = "force-dynamic";
export const metadata = { title: "Practice" };

type HistoryRow = { concept_id: string; grade: number; new_interval_days: number; reviewed_at: string };

const GRADE_NAMES: Record<number, string> = { 1: "Again", 2: "Hard", 3: "Good", 4: "Easy" };

const LADDER = [
  { grade: "Again", days: "10 min", desc: "Reset and revisit soon.", cls: "pill-bad" },
  { grade: "Hard", days: "Grows slowly", desc: "A shorter step up.", cls: "pill-warn" },
  { grade: "Good", days: "1 → 3 → 7 → 14 → 30d", desc: "The standard ladder.", cls: "pill-good" },
  { grade: "Easy", days: "Skips ahead", desc: "An extra step forward.", cls: "pill-good" },
];

export default async function PracticePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [due, masteryMap, schedules, history, diagMisses] = await Promise.all([
    getDueReviews(user.id, 12),
    getMasteryMap(user.id),
    getReviewSchedules(user.id),
    many<HistoryRow>("SELECT concept_id, grade, new_interval_days, reviewed_at FROM review_history WHERE user_id = $1 ORDER BY reviewed_at DESC LIMIT 6", [user.id]),
    many<{ concept_id: string }>("SELECT DISTINCT concept_id FROM quiz_attempts WHERE user_id = $1 AND attempt_kind = 'diagnostic' AND is_correct = false AND concept_id IS NOT NULL", [user.id]),
  ]);
  const weak = findWeakConcepts(masteryMap, diagMisses.map((m) => m.concept_id), 8);
  const weakQuestionCount = weak.reduce((sum, item) => sum + questionsForConcept(item.concept.id).length, 0);
  const nextDue = schedules.find((s) => new Date(s.dueAt).getTime() > Date.now());

  const modes = [
    {
      href: "/practice/review",
      icon: RotateCcw,
      title: "Daily spaced review",
      text: "Recall due concepts and grade how it felt.",
      meta: due.length > 0 ? `${due.length} ready` : "None due",
      disabled: due.length === 0,
    },
    {
      href: "/practice/drill?mode=mixed",
      icon: Shuffle,
      title: "Mixed drill",
      text: "Eight questions drawn from across the programme.",
      meta: "8 questions",
      disabled: false,
    },
    {
      href: "/practice/drill?mode=weak",
      icon: Target,
      title: "Weak-area drill",
      text: "Targets your lowest-evidence and recently lapsed concepts.",
      meta: weak.length > 0 ? `${weak.length} concepts` : "No weak spots",
      disabled: weak.length === 0,
    },
    {
      href: "/interview",
      icon: MessagesSquare,
      title: "Mock interview",
      text: "Put it all together in a full design discussion.",
      meta: "Interview room",
      disabled: false,
    },
  ];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Practice</span>
          <h1>Review on schedule. Drill what&apos;s weak.</h1>
          <p className="lead">Spaced reviews keep ideas fresh. Mixed drills help you choose the right tool.</p>
        </div>
        <Link href="/learn" className="btn btn-outline">Browse lessons <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>

      <div className="practice-grid">
        <section className="card practice-card">
          <div className="row row-between row-wrap">
            <span className="pill pill-accent"><RotateCcw size={12} aria-hidden="true" /> Daily review</span>
            <span className="tiny muted">{due.length} due now</span>
          </div>
          <h2>{due.length > 0 ? "Reviews are due." : "Nothing due yet."}</h2>
          <p className="muted">
            {due.length > 0
              ? `${due.length} concept${due.length === 1 ? "" : "s"} ready for a quick recall. Grade honestly — the next date adapts.`
              : nextDue
                ? `Your next review returns ${daysUntil(nextDue.dueAt)}. You can still drill now.`
                : "Finish a lesson to start your review schedule."}
          </p>
          <div className="practice-actions">
            {due.length > 0 ? (
              <Link href="/practice/review" className="btn btn-primary btn-lg">Start daily review <ArrowRight size={16} aria-hidden="true" /></Link>
            ) : (
              <Link href="/practice/drill?mode=mixed" className="btn btn-primary btn-lg">Start a mixed drill <Shuffle size={16} aria-hidden="true" /></Link>
            )}
            {nextDue ? <span className="tiny muted">Next review {daysUntil(nextDue.dueAt)}</span> : null}
          </div>
        </section>

        <section className="card practice-card tint">
          <div className="row row-between row-wrap">
            <span className="pill pill-accent"><Target size={12} aria-hidden="true" /> Weak-area drill</span>
            <span className="tiny muted">{weak.length} concept{weak.length === 1 ? "" : "s"} targeted</span>
          </div>
          <h2>{weak.length > 0 ? "Drill what you're least sure of." : "No weak spots yet."}</h2>
          {weak.length > 0 ? (
            <>
              <div className="chips">
                {weak.slice(0, 5).map((item) => <span key={item.concept.id} className={`pill ${item.mastery?.state === "needs_revision" ? "pill-bad" : "pill-warn"}`}>{item.concept.name}</span>)}
              </div>
              <p className="muted">Questions focus on the ideas with the thinnest evidence.</p>
              <div className="practice-actions">
                <Link href="/practice/drill?mode=weak" className="btn btn-accent btn-lg"><Brain size={16} aria-hidden="true" /> Drill weak areas <ArrowRight size={16} aria-hidden="true" /></Link>
                <span className="tiny muted">{weakQuestionCount} question{weakQuestionCount === 1 ? "" : "s"}</span>
              </div>
            </>
          ) : (
            <>
              <p className="muted">Weak spots appear after missed checks or lapses. Until then, try a mixed drill.</p>
              <div className="practice-actions">
                <Link href="/practice/drill?mode=mixed" className="btn btn-primary btn-lg"><Shuffle size={16} aria-hidden="true" /> Start a mixed drill <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
            </>
          )}
        </section>
      </div>

      <div className="grid grid-60-40" style={{ alignItems: "start" }}>
        <section className="card">
          <div className="section-head">
            <h2>Ways to practise</h2>
          </div>
          {modes.map(({ href, icon: Icon, title, text, meta, disabled }) => (
            <div key={title} className="mode-row">
              <div className="mode-main">
                <span className="mode-icon"><Icon size={18} aria-hidden="true" /></span>
                <div>
                  <b>{title}</b>
                  <div className="small muted">{text}</div>
                </div>
              </div>
              {disabled ? (
                <span className="pill pill-outline">{meta}</span>
              ) : (
                <Link href={href} className="btn btn-outline btn-sm">{meta} <ArrowRight size={13} aria-hidden="true" /></Link>
              )}
            </div>
          ))}
        </section>

        <div className="stack stack-4">
          <section className="card card-soft">
            <h2 style={{ fontSize: "1.12rem", marginBottom: 12 }}>The review ladder</h2>
            <div className="stack stack-3">
              {LADDER.map((row) => (
                <div key={row.grade} className="row row-start" style={{ gap: 10 }}>
                  <span className={`pill ${row.cls}`} style={{ minWidth: 58, justifyContent: "center", flexShrink: 0 }}>{row.grade}</span>
                  <div>
                    <b style={{ fontSize: "0.86rem", fontWeight: 600 }}>{row.days}</b>
                    <div className="tiny muted">{row.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <p className="tiny muted" style={{ marginTop: 14 }}>A cue check keeps self-grading honest.</p>
          </section>

          <section className="card">
            <h2 style={{ fontSize: "1.12rem", marginBottom: 12 }}>Recent reviews</h2>
            {history.length === 0 ? (
              <div className="empty" style={{ padding: "22px 16px" }}>
                <div className="empty-icon"><RefreshCw size={18} aria-hidden="true" /></div>
                <h3 style={{ fontSize: "0.98rem" }}>No review history yet</h3>
                <p className="small">Your grades and interval changes will appear here.</p>
              </div>
            ) : (
              <div className="stack stack-3">
                {history.map((row, index) => {
                  const concept = CONCEPT_BY_ID[row.concept_id];
                  return (
                    <div key={`${row.concept_id}-${index}`} className="row row-between row-wrap" style={{ gap: 8, paddingBottom: index < history.length - 1 ? 10 : 0, borderBottom: index < history.length - 1 ? "1px solid var(--line)" : "none" }}>
                      <div style={{ minWidth: 0 }}>
                        <b style={{ fontSize: "0.86rem", fontWeight: 600 }}>{concept?.name ?? row.concept_id}</b>
                        <div className="tiny muted">{concept ? MODULE_BY_ID[concept.moduleId]?.title : ""} · {relativeTime(new Date(row.reviewed_at).toISOString())}</div>
                      </div>
                      <div className="row" style={{ gap: 6 }}>
                        <span className={`pill ${row.grade === 1 ? "pill-bad" : row.grade === 2 ? "pill-warn" : "pill-good"}`}>{GRADE_NAMES[row.grade] ?? row.grade}</span>
                        <span className="tiny muted">{row.new_interval_days < 0.05 ? "10 min" : `${Math.round(row.new_interval_days)}d`}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
