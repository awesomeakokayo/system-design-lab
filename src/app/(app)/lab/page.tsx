import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  Calculator,
  Clock,
  Coins,
  Database,
  FileSearch,
  Layers,
  ListTree,
  Network,
  Route,
  ShieldAlert,
  SlidersHorizontal,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { LAB_CATALOG } from "@/lib/labCatalog";
import { getCurrentUser } from "@/lib/auth";
import { getRecentSimulationAttempts } from "@/lib/progress";

export const dynamic = "force-dynamic";
export const metadata = { title: "Labs" };

const LAB_VISUALS: Record<string, { icon: LucideIcon; tone: "sky" | "mint" | "peach" | "sun" | "lilac" }> = {
  architecture: { icon: Network, tone: "sky" },
  "request-flow": { icon: Route, tone: "mint" },
  cache: { icon: Blocks, tone: "peach" },
  queue: { icon: ListTree, tone: "lilac" },
  database: { icon: Database, tone: "mint" },
  scale: { icon: TrendingUp, tone: "sky" },
  failure: { icon: ShieldAlert, tone: "peach" },
  "ai-cost": { icon: Calculator, tone: "sun" },
  "prompt-cache": { icon: Layers, tone: "mint" },
  tokens: { icon: Coins, tone: "lilac" },
  rag: { icon: FileSearch, tone: "sky" },
};

const GUIDE = ["Predict what will happen", "Change one variable", "Explain the result"];

function when(value: string): string {
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default async function LabPage() {
  const user = await getCurrentUser();
  const attempts = user ? await getRecentSimulationAttempts(user.id, 10) : [];

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Labs</span>
          <h1>Change one variable. Watch the system answer.</h1>
          <p className="lead">Interactive benches for architecture, data, failure, and AI cost. Each states its assumptions.</p>
        </div>
        <span className="pill pill-accent"><SlidersHorizontal size={13} aria-hidden="true" /> {LAB_CATALOG.length} labs</span>
      </div>

      <div className="lab-guide" aria-label="How to use a lab">
        {GUIDE.map((item, index) => (
          <span key={item} className="guide-item">
            <span className="step-dot" aria-hidden="true">{index + 1}</span>
            {item}
          </span>
        ))}
      </div>

      <div className="grid grid-3">
        {LAB_CATALOG.map((lab) => {
          const visual = LAB_VISUALS[lab.slug] ?? { icon: SlidersHorizontal, tone: "sky" as const };
          const Icon = visual.icon;
          return (
            <Link href={`/lab/${lab.slug}`} key={lab.slug} className="card card-link lab-card">
              <div className="lab-card-top">
                <span className={`lab-card-icon ${visual.tone}`}><Icon size={21} aria-hidden="true" /></span>
                <span className="lab-meta"><Clock size={12} aria-hidden="true" /> {lab.minutes} min</span>
              </div>
              <h2>{lab.title}</h2>
              <p className="small muted">{lab.tagline}</p>
              <div className="lab-card-foot">
                <div className="chips">{lab.tags.map((tag) => <span key={tag} className="pill pill-outline">{tag}</span>)}</div>
                <ArrowRight size={16} aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>

      <section className="card" style={{ marginTop: 26 }}>
        <div className="section-head" style={{ marginBottom: 12 }}>
          <h2>Recent lab runs</h2>
          <span className="small muted">{attempts.length ? `${attempts.length} recorded` : "Nothing yet"}</span>
        </div>
        {attempts.length === 0 ? (
          <div className="row row-between row-wrap" style={{ gap: 14 }}>
            <p className="small muted" style={{ maxWidth: "54ch" }}>Run a simulator, evaluate an architecture, or work through an incident. Your experiments will appear here.</p>
            <Link href="/lab/cache" className="btn btn-primary btn-sm">Try the caching lab <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        ) : (
          <div className="stack" style={{ gap: 0 }}>
            {attempts.map((attempt) => (
              <div key={attempt.id} className="weak-row" style={{ padding: "11px 0" }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.9rem", fontWeight: 550 }}>{attempt.summary ?? attempt.simulation_id}</div>
                  <div className="tiny muted mono" style={{ marginTop: 2 }}>{attempt.simulation_id} · {when(attempt.created_at)}</div>
                </div>
                {attempt.passed !== null ? (
                  <span className={`pill ${attempt.passed ? "pill-good" : "pill-warn"}`}>{attempt.passed ? "Passed" : "Not yet"}{attempt.score !== null ? ` · ${Math.round(attempt.score)}%` : ""}</span>
                ) : (
                  <span className="pill pill-outline">Observation</span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
