import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Brain,
  Cloud,
  Compass,
  Globe,
  MessagesSquare,
  Route,
  SearchX,
  ShieldCheck,
  SlidersHorizontal,
  Waypoints,
} from "lucide-react";
import styles from "@/app/not-found.module.css";

const QUICK_LINKS = [
  { href: "/learn", label: "Curriculum", icon: BookOpen },
  { href: "/practice", label: "Practice", icon: Brain },
  { href: "/lab", label: "Labs", icon: SlidersHorizontal },
  { href: "/interview", label: "Interview room", icon: MessagesSquare },
];

const TRACE_STEPS = [
  { icon: Globe, label: "Browser", detail: "Requested this address" },
  { icon: Cloud, label: "Edge", detail: "Reached System Design Lab" },
  { icon: Route, label: "Router", detail: "Looked for a matching page" },
];

/**
 * The 404 content itself. Rendered standalone by app/not-found.tsx and inside
 * the app/focus shells by the route-group not-found files.
 */
export default function NotFoundPanel({ embedded = false }: { embedded?: boolean }) {
  return (
    <div className={embedded ? styles.embedded : styles.panel}>
      <section
        className={`${styles.canvas} ${embedded ? styles.embeddedCanvas : ""}`}
        aria-labelledby="not-found-title"
      >
        <span className={`${styles.glow} ${styles.glowBlue}`} aria-hidden="true" />
        <span className={`${styles.glow} ${styles.glowPeach}`} aria-hidden="true" />
        <span className={`${styles.glow} ${styles.glowMint}`} aria-hidden="true" />
        <span className={styles.fade} aria-hidden="true" />

        <div className={styles.copy}>
          <span className="eyebrow">404 · Route not found</span>
          <h1 id="not-found-title" className={styles.title}>
            <span className={styles.titleLead}>No route to</span>{" "}
            <span className={styles.titleSecond}>this page.</span>
          </h1>
          <p className={styles.lead}>
            The address may be mistyped, outdated, or the page may have moved. Nothing in your learning record was
            changed.
          </p>

          <div className={styles.actions}>
            <Link href="/" className="btn btn-primary btn-lg">
              Back to home <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/signin" className={`btn btn-outline btn-lg ${styles.secondary}`}>
              Sign in to keep learning
            </Link>
          </div>

          <div className={styles.quick}>
            <span className={styles.quickLabel}>Or jump straight to</span>
            <div className={styles.quickLinks}>
              {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className={styles.quickLink}>
                  <Icon size={15} aria-hidden="true" />
                  {label}
                  <ArrowUpRight size={13} aria-hidden="true" className={styles.quickArrow} />
                </Link>
              ))}
            </div>
          </div>

          <p className={styles.reassure}>
            <ShieldCheck size={16} aria-hidden="true" />
            Your progress, review schedule, and interview reports are untouched.
          </p>
        </div>

        <div
          className={styles.visual}
          role="img"
          aria-label="Request trace: the browser requested this address, it reached System Design Lab, the router found no matching page, and returned 404."
        >
          <span className={`${styles.tile} ${styles.tileOrange}`} aria-hidden="true">
            <Waypoints size={26} strokeWidth={2.1} />
          </span>
          <span className={`${styles.tile} ${styles.tileBlue}`} aria-hidden="true">
            <Compass size={25} strokeWidth={2.1} />
          </span>

          <div className={styles.traceCard}>
            <div className={styles.traceHead}>
              <span className={styles.traceLabel}>
                <Waypoints size={15} aria-hidden="true" /> Request trace
              </span>
              <span className={styles.traceStatus}>404</span>
            </div>

            <ol className={styles.steps}>
              {TRACE_STEPS.map(({ icon: Icon, label, detail }, index) => (
                <li key={label} className={styles.step}>
                  <span className={styles.stepIcon}>
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span className={styles.stepText}>
                    <b>
                      <span className={styles.stepNum}>{String(index + 1).padStart(2, "0")}</span>
                      {label}
                    </b>
                    <span>{detail}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className={styles.result}>
              <span className={styles.resultIcon}>
                <SearchX size={21} aria-hidden="true" />
              </span>
              <span className={styles.resultText}>
                <b>No matching route</b>
                <span>Nothing is served at this address.</span>
              </span>
              <span className={styles.resultCode}>404</span>
            </div>

            <div className={styles.traceFoot}>
              <span>
                <i className={styles.dot} aria-hidden="true" /> Platform router
              </span>
              <span className={styles.mono}>response · 404</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
