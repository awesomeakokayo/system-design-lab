import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  Clock,
  Database,
  Layers,
  MessagesSquare,
  PenLine,
  RotateCcw,
  Route,
  SlidersHorizontal,
  Timer,
} from "lucide-react";
import styles from "./landing.module.css";
import StartButton from "@/components/LandingActions";
import BrandMark from "@/components/BrandMark";
import { getCurrentUser } from "@/lib/auth";
import { CASE_STUDIES, TOTAL_CONCEPTS, TOTAL_LESSONS, WEEKS_WITH_MODULES } from "@/content";
import { LAB_CATALOG } from "@/lib/labCatalog";

export const dynamic = "force-dynamic";

const WEEK_LINES: Record<number, string> = {
  1: "Requirements, APIs, estimates",
  2: "Databases, indexes, caches",
  3: "Replication, queues, failure",
  4: "Observability, SLOs, incidents",
  5: "Tokens, RAG, agents, evals",
  6: "12 studios and a final review",
};

const AI_TOPICS = ["Tokens & cost", "Context", "Prompt caching", "RAG", "Agents", "Evaluation"];

function ReviewNoteBody() {
  return (
    <>
      <div className={styles.stickyLabel}>
        <RotateCcw size={13} aria-hidden="true" /> Review due <span>· Day 3</span>
      </div>
      <p className={styles.stickyQuestion}>Why can a cache make an outage worse?</p>
      <div className={styles.gradeRow}>
        <span>Again</span>
        <span>Hard</span>
        <span className={styles.gradeGood}>Good</span>
        <span>Easy</span>
      </div>
    </>
  );
}

function LessonCardBody() {
  return (
    <>
      <div className={styles.lessonLabel}>
        <BookOpen size={13} aria-hidden="true" /> Today&apos;s lesson
      </div>
      <p className={styles.lessonTitle}>Caching and content delivery</p>
      <div className={styles.lessonProgress}><span style={{ width: "38%" }} /></div>
      <div className={styles.lessonMeta}><span>Stage 3 of 8</span><span>35 min</span></div>
    </>
  );
}

export default async function LandingPage() {
  const user = await getCurrentUser();
  const startHref = user ? (user.profile.onboarding_completed ? "/dashboard" : "/onboarding") : null;

  return (
    <div className={styles.page}>
      <header className={styles.navWrap}>
        <div className={styles.nav}>
          <Link className="brand" href="/" aria-label="System Design Lab home">
            <BrandMark />
            <span className="brand-text">
              <span className={`brand-name ${styles.brandName}`}>System Design Lab</span>
              <span className={`brand-sub ${styles.brandSub}`}>Practice studio for engineers</span>
            </span>
          </Link>

          <nav className={styles.navLinks} aria-label="Landing page sections">
            <a href="#method">Method</a>
            <a href="#practice">Practice</a>
            <a href="#curriculum">Curriculum</a>
            <a href="#ai">AI systems</a>
          </nav>

          <div className={styles.navActions}>
            {user ? (
              <Link href={startHref!} className="btn btn-primary btn-sm">
                {user.profile.onboarding_completed ? "Open dashboard" : "Continue diagnostic"} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link href="/signin" className={`btn btn-ghost btn-sm ${styles.signIn}`}>
                  Sign in
                </Link>
                <StartButton className="btn btn-primary btn-sm">Take the diagnostic</StartButton>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content">
        <section className={styles.heroSection}>
          <div className={styles.heroFrame}>
            <div className={styles.heroCanvas}>
            <div className={styles.canvasGlowBlue} aria-hidden="true" />
            <div className={styles.canvasGlowPeach} aria-hidden="true" />
            <div className={styles.canvasGlowMint} aria-hidden="true" />
            <div className={styles.canvasFade} aria-hidden="true" />

            <div className={styles.heroStage} aria-hidden="true">
              <div className={`${styles.floatCard} ${styles.floatReview}`}>
                <span className={styles.stickyPin} />
                <ReviewNoteBody />
              </div>

              <div className={`${styles.floatCard} ${styles.floatInterview}`}>
                <div className={styles.floatHead}>
                  <span><MessagesSquare size={14} aria-hidden="true" /> Mock interview</span>
                  <small>Report</small>
                </div>
                <p className={styles.floatTitle}>Competency report</p>
                <div className={styles.reportRows}>
                  <div><span>Architecture</span><i><b style={{ width: "76%" }} /></i><small>76</small></div>
                  <div><span>Trade-offs</span><i><b style={{ width: "68%" }} /></i><small>68</small></div>
                  <div><span>Communication</span><i><b style={{ width: "84%" }} /></i><small>84</small></div>
                </div>
              </div>

              <div className={`${styles.floatCard} ${styles.floatLesson}`}>
                <LessonCardBody />
              </div>

              <div className={`${styles.floatCard} ${styles.floatLab}`}>
                <div className={styles.floatHead}>
                  <span><Database size={14} aria-hidden="true" /> Cache lab</span>
                  <small>Live model</small>
                </div>
                <div className={styles.labMetric}>
                  <b>92 ms</b>
                  <span>p95, from 840</span>
                </div>
                <div className={styles.miniBars}>
                  {[88, 78, 70, 58, 50, 42, 35, 30, 24, 20].map((h, i) => (
                    <i key={i} style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.heroContent}>
              <span className={styles.heroGlyph} aria-hidden="true"><BrandMark /></span>
              <h1 className={styles.heroTitle}>
                <span className={styles.heroTitleLead}>Learn system design</span>
                <span className={styles.heroTitleSecond}>by making the calls.</span>
              </h1>
              <p className={styles.heroDeck}>
                Short lessons, real simulations, and honest feedback for the decisions you&apos;ll have to defend.
              </p>
              <div className={styles.heroCtas}>
                {user ? (
                  <Link href={startHref!} className="btn btn-accent btn-lg">
                    {user.profile.onboarding_completed ? "Open your dashboard" : "Continue your diagnostic"} <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                ) : (
                  <StartButton className="btn btn-accent btn-lg">Take the 5-minute diagnostic</StartButton>
                )}
                <a href="#method" className={`btn btn-outline btn-lg ${styles.heroSecondary}`}>
                  See how it works <ArrowDown size={16} aria-hidden="true" />
                </a>
              </div>
              <p className={styles.heroFacts}>
                <span><Check size={14} aria-hidden="true" /> Free to start</span>
                <span><Check size={14} aria-hidden="true" /> No AI key needed</span>
                <span><Check size={14} aria-hidden="true" /> {TOTAL_LESSONS} guided lessons</span>
              </p>
            </div>

            <div className={styles.heroTray} aria-hidden="true">
              <div className={`${styles.trayCard} ${styles.trayLesson}`}>
                <LessonCardBody />
              </div>
              <div className={`${styles.trayCard} ${styles.trayReview}`}>
                <ReviewNoteBody />
              </div>
            </div>
            </div>

            <div className={styles.heroDecor} aria-hidden="true">
              <div className={`${styles.decor} ${styles.decorOrange}`}>
                <div className={`${styles.tile3d} ${styles.tileOrange}`}>
                  <Layers size={28} strokeWidth={2.2} aria-hidden="true" />
                </div>
              </div>
              <div className={`${styles.decor} ${styles.decorBlue}`}>
                <div className={`${styles.tile3d} ${styles.tileBlue}`}>
                  <Route size={25} strokeWidth={2.3} aria-hidden="true" />
                </div>
              </div>
              <div className={`${styles.decor} ${styles.decorIvory}`}>
                <div className={`${styles.tile3d} ${styles.tileIvory}`}>
                  <Database size={20} strokeWidth={2.2} aria-hidden="true" />
                </div>
              </div>
              <div className={`${styles.decor} ${styles.decorToken}`}>
                <div className={`${styles.tile3d} ${styles.tileToken}`}>
                  <Check size={20} strokeWidth={2.6} aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.showcase} aria-label="Dashboard preview">
          <div className={styles.inner}>
            <p className={styles.showcaseLabel}>
              <span className={styles.liveDot} aria-hidden="true" /> A look inside your dashboard
            </p>
            <div className={styles.previewWrap} role="img" aria-label="Preview of the System Design Lab dashboard showing a caching lesson, review queue, interview readiness, and lab stats">
              <div className={styles.previewWindow}>
                <div className={styles.previewBar}>
                  <span className={styles.windowDots} aria-hidden="true"><i /><i /><i /></span>
                  <span className={styles.previewUrl}>Your dashboard · System Design Lab</span>
                  <span className={styles.previewBadge}><span className={styles.windowLiveDot} aria-hidden="true" /> Dashboard preview</span>
                </div>
                <div className={styles.previewBody}>
                  <div className={styles.previewSide}>
                    <div className={styles.previewBrand}><span /> System Design Lab</div>
                    <span className={styles.previewNavActive}><BookOpen size={14} aria-hidden="true" /> Today</span>
                    <span><Layers size={14} aria-hidden="true" /> Curriculum</span>
                    <span><Brain size={14} aria-hidden="true" /> Practice</span>
                    <span><SlidersHorizontal size={14} aria-hidden="true" /> Labs</span>
                    <span><MessagesSquare size={14} aria-hidden="true" /> Interviews</span>
                  </div>
                  <div className={styles.previewMain}>
                    <div className={styles.previewHeading}>
                      <div>
                        <small>Good morning, Ada</small>
                        <b>Pick up where you left off.</b>
                      </div>
                      <span className={styles.previewChip}><Clock size={12} aria-hidden="true" /> 35 min</span>
                    </div>
                    <div className={styles.previewGrid}>
                      <div className={styles.previewLesson}>
                        <span className={styles.previewLabel}>Today&apos;s lesson</span>
                        <b>Caching and content delivery</b>
                        <p>Choose a cache strategy for a read-heavy catalogue, then predict what happens when a popular key expires.</p>
                        <div className={styles.previewMeta}>
                          <span>Week 2 · Module 10</span>
                          <span>Stage 3 of 8</span>
                        </div>
                        <div className={styles.previewProgress}><span style={{ width: "38%" }} /></div>
                        <div className={styles.previewButton}>Continue lesson <ArrowRight size={13} aria-hidden="true" /></div>
                      </div>
                      <div className={styles.previewSideCol}>
                        <div className={styles.previewMini}>
                          <span className={styles.previewLabel}>Review due</span>
                          <b>3 concepts</b>
                          <div className={styles.previewPills}><span>LRU eviction</span><span>TTL &amp; stale reads</span><span>Cache stampede</span></div>
                        </div>
                        <div className={styles.previewMini}>
                          <span className={styles.previewLabel}>Interview readiness</span>
                          <div className={styles.previewReadiness}><b>72</b><span>/ 100</span></div>
                          <div className={styles.previewProgress}><span style={{ width: "72%" }} /></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.method} id="method">
          <div className={styles.inner}>
            <div className={styles.methodGrid}>
              <div className={styles.photoWrap}>
                <img
                  className={styles.photo}
                  src="/images/people/team-board.jpg"
                  alt="A small engineering team sketching a system on a glass board during a design review"
                  width={1600}
                  height={1067}
                  loading="lazy"
                />
                <div className={styles.photoCard}>
                  <span className={styles.photoCardIcon}><MessagesSquare size={16} aria-hidden="true" /></span>
                  <div>
                    <b>&ldquo;Why not just add a cache?&rdquo;</b>
                    <span>Every lesson starts with a real decision — and a reason to care about the answer.</span>
                  </div>
                </div>
              </div>

              <div className={styles.methodCopy}>
                <span className="eyebrow">How it works</span>
                <h2>A calmer way to get good at system design.</h2>
                <p className={styles.sectionLede}>
                  Watching someone else design a system feels productive. Making the decision yourself is what sticks.
                </p>
                <ol className={styles.steps}>
                  <li>
                    <span className={styles.stepNum}>1</span>
                    <div>
                      <h3>Predict</h3>
                      <p>Commit to an answer before the explanation appears.</p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.stepNum}>2</span>
                    <div>
                      <h3>Test one change</h3>
                      <p>Change a lever in a live lab and watch latency, load, or cost respond.</p>
                    </div>
                  </li>
                  <li>
                    <span className={styles.stepNum}>3</span>
                    <div>
                      <h3>Explain it back</h3>
                      <p>Put the trade-off in your own words, get specific feedback, and revisit it later.</p>
                    </div>
                  </li>
                </ol>
                <a href="#practice" className={styles.textLink}>
                  See what you&apos;ll practise <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.practice} id="practice">
          <div className={styles.inner}>
            <div className={styles.sectionIntro}>
              <span className="eyebrow">One studio, four ways to practise</span>
              <h2>Everything you need to think like a senior engineer.</h2>
            </div>

            <div className={styles.bento}>
              <article className={`${styles.bentoCard} ${styles.bentoLessons}`}>
                <div className={styles.bentoCopy}>
                  <span className={`${styles.bentoIcon} ${styles.iconSky}`}><BookOpen size={20} aria-hidden="true" /></span>
                  <h3>Guided lessons</h3>
                  <p>Short, interactive stages that make you think before they tell.</p>
                  <span className={styles.bentoMeta}>{TOTAL_LESSONS} lessons · {TOTAL_CONCEPTS} concepts</span>
                </div>
                <div className={styles.lessonDemo} aria-hidden="true">
                  <div className={styles.demoTop}><span>Stage 3 of 8</span><span>Explore</span></div>
                  <b>What happens when the hottest key expires?</b>
                  <div className={styles.demoOption}><i>A</i> Requests hit the database until the cache refills.</div>
                  <div className={`${styles.demoOption} ${styles.demoOptionGood}`}><i>B</i> A stampede: many misses rebuild the same key at once.</div>
                  <div className={styles.demoOption}><i>C</i> Nothing changes; expiry is lazy.</div>
                </div>
              </article>

              <article className={`${styles.bentoCard} ${styles.bentoLabs}`}>
                <div className={styles.bentoCopy}>
                  <span className={`${styles.bentoIcon} ${styles.iconPeach}`}><SlidersHorizontal size={20} aria-hidden="true" /></span>
                  <h3>Engineering labs</h3>
                  <p>Change one variable. See the system answer.</p>
                  <span className={styles.bentoMeta}>{LAB_CATALOG.length} interactive benches</span>
                </div>
                <div className={styles.labDemo} aria-hidden="true">
                  <div className={styles.labDemoHead}><span>Cache lab</span><span>TTL 30 · LRU</span></div>
                  <div className={styles.labDemoRow}><span>Hit ratio</span><div><i style={{ width: "82%" }} /></div><b>82%</b></div>
                  <div className={styles.labDemoRow}><span>DB reads</span><div><i className={styles.labDemoWarm} style={{ width: "24%" }} /></div><b>264/s</b></div>
                  <div className={styles.labDemoRow}><span>p95</span><div><i style={{ width: "38%" }} /></div><b>92 ms</b></div>
                </div>
              </article>

              <article className={`${styles.bentoCard} ${styles.bentoStudios}`}>
                <div className={styles.bentoCopy}>
                  <span className={`${styles.bentoIcon} ${styles.iconMint}`}><PenLine size={20} aria-hidden="true" /></span>
                  <h3>Design studios</h3>
                  <p>Make the calls on real systems before the reference unlocks.</p>
                  <span className={styles.bentoMeta}>{CASE_STUDIES.length} systems · end to end</span>
                </div>
                <div className={styles.studioDemo} aria-hidden="true">
                  <div className={styles.studioShot}><img src="/images/cases/ride-hailing.jpg" alt="" width={400} height={300} /><span>Ride-hailing</span></div>
                  <div className={styles.studioShot}><img src="/images/cases/news-feed.jpg" alt="" width={400} height={300} /><span>News feed</span></div>
                  <div className={`${styles.studioShot} ${styles.studioShotFront}`}><img src="/images/cases/url-shortener.jpg" alt="" width={400} height={300} /><span>URL shortener</span></div>
                </div>
              </article>

              <article className={`${styles.bentoCard} ${styles.bentoInterview}`}>
                <div className={styles.bentoCopy}>
                  <span className={`${styles.bentoIcon} ${styles.iconLilac}`}><MessagesSquare size={20} aria-hidden="true" /></span>
                  <h3>Mock interviews</h3>
                  <p>Think out loud. Get scored on reasoning, not vocabulary.</p>
                  <span className={styles.bentoMeta}>7 scenarios + final assessment</span>
                </div>
                <div className={styles.interviewDemo} aria-hidden="true">
                  <div className={styles.interviewDemoTop}><span>Competency report</span><span><Timer size={12} aria-hidden="true" /> 32 min</span></div>
                  <div className={styles.interviewDemoBody}>
                    <div className={styles.interviewScore}><b>74</b><span>Overall</span></div>
                    <div className={styles.interviewBars}>
                      <div><span>Architecture</span><i><b style={{ width: "76%" }} /></i></div>
                      <div><span>Estimation</span><i><b style={{ width: "70%" }} /></i></div>
                      <div><span>Communication</span><i><b style={{ width: "84%" }} /></i></div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.curriculum} id="curriculum">
          <div className={styles.inner}>
            <div className={styles.curriculumHead}>
              <div>
                <span className="eyebrow">The path</span>
                <h2>Six weeks. One clear path.</h2>
              </div>
              <p>Start with one database. Finish by designing a flash sale.</p>
            </div>
            <ol className={styles.weeks}>
              {WEEKS_WITH_MODULES.map((week) => (
                <li key={week.number} className={week.number === 5 ? styles.weekAI : ""}>
                  <span className={styles.weekNum}>{String(week.number).padStart(2, "0")}</span>
                  <b>{week.shortTitle}</b>
                  <small>{WEEK_LINES[week.number]}</small>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.ai} id="ai">
          <div className={styles.inner}>
            <div className={styles.aiCard}>
              <div className={styles.aiCopy}>
                <span className={styles.aiTag}><Layers size={14} aria-hidden="true" /> Week 5 · AI systems</span>
                <h2>AI is a systems problem.</h2>
                <p>
                  Learn to estimate tokens, control context, measure caching, ground retrieval, and keep agents on a budget.
                </p>
                <div className={styles.aiChips}>
                  {AI_TOPICS.map((topic) => (
                    <span key={topic}>{topic}</span>
                  ))}
                </div>
              </div>
              <div className={styles.formulaCard} aria-label="Cost per request formula">
                <div className={styles.formulaHead}>
                  <span>Cost per request</span>
                  <span className={styles.formulaTag}>priced from the live table</span>
                </div>
                <div className={styles.formulaRows}>
                  <div><span>Uncached input</span><b>× input rate</b></div>
                  <div><span>Cached input</span><b>× cached rate</b></div>
                  <div><span>Output</span><b>× output rate</b></div>
                  <div><span>Cache writes &amp; other charges</span><b>as priced</b></div>
                </div>
                <p className={styles.formulaFoot}>Every rate comes from the editable pricing table. No permanent prices hardcoded.</p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.final}>
          <div className={styles.inner}>
            <div className={styles.finalCard}>
              <span className="eyebrow">Start here</span>
              <h2>Start with what you already know.</h2>
              <p>Take the 5-minute diagnostic. You&apos;ll get a starting point and a dashboard built around your gaps.</p>
              <div className={styles.finalActions}>
                {user ? (
                  <Link href={startHref!} className="btn btn-primary btn-lg">
                    {user.profile.onboarding_completed ? "Open dashboard" : "Continue diagnostic"} <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                ) : (
                  <StartButton className="btn btn-primary btn-lg">Take the 5-minute diagnostic</StartButton>
                )}
                <span>14 questions · no signup required · works without an AI key</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Link className="brand" href="/" aria-label="System Design Lab home">
            <BrandMark />
            <span className="brand-text">
              <span className={`brand-name ${styles.footerName}`}>System Design Lab</span>
              <span className={`brand-sub ${styles.footerSub}`}>Practice studio for engineers</span>
            </span>
          </Link>
          <nav className={styles.footerLinks} aria-label="Footer">
            <a href="#method">Method</a>
            <a href="#practice">Practice</a>
            <a href="#curriculum">Curriculum</a>
            <a href="#ai">AI systems</a>
            <Link href="/signin">Sign in</Link>
          </nav>
          <span className={styles.footerNote}>Study aids, not guarantees. © {new Date().getFullYear()} System Design Lab.</span>
        </div>
      </footer>
    </div>
  );
}
