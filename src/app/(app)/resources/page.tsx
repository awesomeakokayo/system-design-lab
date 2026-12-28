import Link from "next/link";
import { ExternalLink } from "lucide-react";
import PricingTableEditor from "@/components/resources/PricingTableEditor";
import { getCurrentUser } from "@/lib/auth";
import { getPricingRows } from "@/lib/pricingDb";
import { getAiStatus, getRecentAiUsage } from "@/lib/ai";
import { formatCompact, formatCurrency, formatExact } from "@/lib/pricing";
import { relativeTime } from "@/lib/derive";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resources" };

const LEARNING_SCIENCE = [
  { title: "The Science of Effective Learning with Spacing and Retrieval Practice", publisher: "Nature Reviews Psychology (2022)", url: "https://www.nature.com/articles/s44159-022-00089-1", note: "Review of spacing and retrieval practice; informed the review ladder and recall-first design." },
  { title: "Teaching the Science of Learning", publisher: "Cognitive Research: Principles and Implications (2017)", url: "https://link.springer.com/article/10.1186/s41235-017-0087-y", note: "Practical summary of retrieval, spacing, interleaving, and explanatory feedback." },
  { title: "Cognitive-Load Theory: Methods to Manage Working Memory Load", publisher: "Current Directions in Psychological Science (2020)", url: "https://journals.sagepub.com/doi/10.1177/0963721420922183", note: "Why lessons use worked examples first and fade guidance into independent practice." },
  { title: "Transfer of Test-Enhanced Learning", publisher: "PubMed (2018)", url: "https://pubmed.ncbi.nlm.nih.gov/29733621/", note: "Evidence on when retrieval practice transfers to new contexts." },
  { title: "Retrieval Practice and Performance Pressure", publisher: "Applied Cognitive Psychology", url: "https://onlinelibrary.wiley.com/doi/10.1002/acp.3032", note: "Boundary conditions: retrieval practice is not a guarantee under every condition." },
];

const AI_SOURCES = [
  { title: "Reviewing API usage and costs", publisher: "OpenAI Help Center", url: "https://help.openai.com/en/articles/10478918-reviewing-api-usage-and-costs", note: "Where provider-side usage and cost visibility lives." },
  { title: "Token counting guide", publisher: "OpenAI API docs", url: "https://developers.openai.com/api/docs/guides/token-counting", note: "Official input-token counting endpoint." },
  { title: "Pricing and model rates", publisher: "OpenAI API docs", url: "https://developers.openai.com/api/docs/pricing", note: "Source for seeded OpenAI rates." },
  { title: "Token counting", publisher: "Anthropic docs", url: "https://platform.claude.com/docs/en/build-with-claude/token-counting", note: "Count tokens for a specific Claude model." },
  { title: "Prompt caching", publisher: "Anthropic docs", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-caching", note: "Cache write/read mechanics, eligibility, and TTL." },
  { title: "Pricing", publisher: "Anthropic docs", url: "https://platform.claude.com/docs/en/about-claude/pricing", note: "Source for Anthropic rates and cache multipliers." },
  { title: "Gemini API pricing", publisher: "Google AI for Developers", url: "https://ai.google.dev/gemini-api/docs/pricing", note: "Source for Gemini rates." },
  { title: "Gemini API documentation", publisher: "Google AI for Developers", url: "https://ai.google.dev/gemini-api/docs", note: "Usage metadata and token-counting differences." },
];

const ENGINEERING_SOURCES = [
  { title: "AWS Well-Architected Framework", publisher: "Amazon Web Services", url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html", note: "Operational excellence, reliability, security, performance, and cost." },
  { title: "Google Site Reliability Engineering", publisher: "Google", url: "https://sre.google/workbook/", note: "SLOs, error budgets, monitoring, and incident response." },
  { title: "PostgreSQL: Transaction Isolation", publisher: "PostgreSQL docs", url: "https://www.postgresql.org/docs/current/transaction-iso.html", note: "Isolation levels and the anomalies each permits." },
  { title: "PostgreSQL: Indexes", publisher: "PostgreSQL docs", url: "https://www.postgresql.org/docs/current/indexes.html", note: "B-tree and other index types, composite indexes, and when they are unused." },
  { title: "Apache Kafka documentation", publisher: "Apache Software Foundation", url: "https://kafka.apache.org/documentation/", note: "Partitioned logs, consumer groups, and delivery semantics." },
  { title: "RabbitMQ documentation", publisher: "Broadcom / RabbitMQ", url: "https://www.rabbitmq.com/docs", note: "Queues, exchanges, acknowledgements, and dead-lettering." },
  { title: "Cloudflare Learning Center: What is a CDN?", publisher: "Cloudflare", url: "https://www.cloudflare.com/learning/cdn/what-is-a-cdn/", note: "Edge caching and request routing." },
  { title: "pgvector", publisher: "pgvector project", url: "https://github.com/pgvector/pgvector", note: "Vector similarity search inside PostgreSQL." },
];

export default async function ResourcesPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const [rows, aiStatus, aiUsage] = await Promise.all([getPricingRows(), getAiStatus(user.id), getRecentAiUsage(user.id, 20)]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <span className="eyebrow">Resources</span>
          <h1>Sources, pricing, and your AI usage.</h1>
          <p className="lead">Primary references, an editable pricing table, and a transparent ledger for optional AI calls.</p>
        </div>
        <Link href="/lab/ai-cost" className="btn btn-primary">Open AI cost calculator</Link>
      </div>

      <div className="stack stack-8">
        <section className="resource-block" id="pricing">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div>
              <span className="eyebrow">Pricing data</span>
              <h2 style={{ marginTop: 10 }}>Model pricing reference</h2>
            </div>
            <span className="pill pill-outline">Seeded 2026-12-25</span>
          </div>
          <PricingTableEditor initialRows={rows} canEdit={!user.isGuest} />
          <p className="tiny muted" style={{ maxWidth: "80ch" }}>Rates are editable and date-stamped. Open the linked provider page before relying on a current price; documentation changes.</p>
        </section>

        <section className="resource-block" id="ai-usage">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div>
              <span className="eyebrow">Usage</span>
              <h2 style={{ marginTop: 10 }}>Your AI usage ledger</h2>
            </div>
            <span className={`pill ${aiStatus.configured ? "pill-good" : "pill-outline"}`}>{aiStatus.configured ? `${aiStatus.provider} · ${aiStatus.model}` : "No AI provider configured"}</span>
          </div>
          <div className="grid grid-3">
            <div className="stat-card">
              <span className="stat-k">Actions used today</span>
              <div className="stat-v">{aiStatus.usedToday}<small> / {aiStatus.dailyLimit}</small></div>
              <span className="stat-note">Resets at 00:00 UTC.</span>
            </div>
            <div className="stat-card">
              <span className="stat-k">Recent events</span>
              <div className="stat-v">{aiUsage.length}</div>
              <span className="stat-note">Calls logged for this account.</span>
            </div>
            <div className="stat-card">
              <span className="stat-k">Feedback mode</span>
              <div className="stat-v" style={{ fontSize: "1.55rem" }}>{aiStatus.configured ? "AI + rubric" : "Deterministic"}</div>
              <span className="stat-note">The rubric always sets your score.</span>
            </div>
          </div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="table-wrap" style={{ margin: 0, padding: 0 }}>
              <table className="data-table">
                <thead><tr><th>When</th><th>Feature</th><th>Provider / model</th><th className="num">Input</th><th className="num">Cached</th><th className="num">Cache write</th><th className="num">Output</th><th className="num">Latency</th><th className="num">Retries</th><th className="num">Est. cost</th><th>Status</th></tr></thead>
                <tbody>
                  {aiUsage.length === 0 ? <tr><td colSpan={11} style={{ padding: 26, textAlign: "center" }} className="muted">No AI calls yet. Core learning works without a provider; optional calls will appear here.</td></tr> : null}
                  {aiUsage.map((event) => (
                    <tr key={event.id}>
                      <td className="tiny muted" style={{ whiteSpace: "nowrap" }}>{relativeTime(event.created_at)}</td>
                      <td className="small">{event.feature}</td>
                      <td className="tiny"><b>{event.provider}</b><div className="mono muted">{event.model_id}</div></td>
                      <td className="num">{event.input_tokens === null ? "—" : formatCompact(event.input_tokens)}</td>
                      <td className="num">{event.cached_input_tokens === null ? "—" : formatCompact(event.cached_input_tokens)}</td>
                      <td className="num">{event.cache_creation_tokens === null ? "—" : formatCompact(event.cache_creation_tokens)}</td>
                      <td className="num">{event.output_tokens === null ? "—" : formatCompact(event.output_tokens)}</td>
                      <td className="num">{event.latency_ms === null ? "—" : `${formatExact(event.latency_ms)} ms`}</td>
                      <td className="num">{event.retry_count}</td>
                      <td className="num" title={event.pricing_version ?? "no matching pricing row"}>{event.estimated_cost === null ? "—" : formatCurrency(event.estimated_cost, "USD", 4)}</td>
                      <td><span className={`pill ${event.status === "success" ? "pill-good" : "pill-bad"}`}>{event.status}{event.error_code ? ` · ${event.error_code}` : ""}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="small muted" style={{ maxWidth: "84ch" }}>
            <b style={{ color: "var(--ink-2)" }}>Estimated cost is not your invoice.</b> It comes from the usage fields the provider returned and the pricing row selected at call time. Missing accounting fields stay empty rather than becoming zero. Only the text needed for the chosen feature is sent.
          </p>
        </section>

        <section className="resource-block">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div>
              <span className="eyebrow">Sources</span>
              <h2 style={{ marginTop: 10 }}>Primary references</h2>
            </div>
            <span className="pill pill-outline">Checked 2026-12-25</span>
          </div>
          <div className="grid grid-2">
            <div className="card">
              <h3 style={{ fontSize: "1.06rem", marginBottom: 8 }}>Engineering &amp; production systems</h3>
              {ENGINEERING_SOURCES.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="resource-link">
                  <ExternalLink size={15} aria-hidden="true" />
                  <span>
                    <b>{source.title}</b>
                    <span className="tiny muted">{source.publisher}</span>
                    <span className="small muted">{source.note}</span>
                  </span>
                </a>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontSize: "1.06rem", marginBottom: 8 }}>AI application engineering</h3>
              {AI_SOURCES.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="resource-link">
                  <ExternalLink size={15} aria-hidden="true" />
                  <span>
                    <b>{source.title}</b>
                    <span className="tiny muted">{source.publisher}</span>
                    <span className="small muted">{source.note}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="resource-block">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div>
              <span className="eyebrow">Learning design</span>
              <h2 style={{ marginTop: 10 }}>Research behind the experience</h2>
            </div>
          </div>
          <div className="card">
            <div className="grid grid-2" style={{ gap: "0 28px" }}>
              {LEARNING_SCIENCE.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="resource-link">
                  <ExternalLink size={15} aria-hidden="true" />
                  <span>
                    <b>{source.title}</b>
                    <span className="tiny muted">{source.publisher}</span>
                    <span className="small muted">{source.note}</span>
                  </span>
                </a>
              ))}
            </div>
            <hr className="divider" style={{ margin: "18px 0" }} />
            <p className="small muted">Spacing and retrieval practice have solid evidence, but effects vary. This programme is a study aid, not a certification or a guarantee of interview success.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
