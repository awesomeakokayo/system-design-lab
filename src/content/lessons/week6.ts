import type { DecisionConfig, Lesson } from "../types";

/**
 * Week 6 lesson content.
 *
 * Module m29 (Real-World System Design Case Studies) is rendered separately as twelve
 * case studies, so this file contains only the m28 framework lesson and the m30
 * final-assessment preparation lesson.
 */

const m28Decision: DecisionConfig = {
  scenario:
    "Prompt: 'Design a system that lets on-call doctors view and update patient lab results from hospital workstations and phones.' Ten minutes have passed. You have agreed on four functional priorities (view recent results, acknowledge a critical result, add a clinical note, receive a critical alert) and measurable NFRs: p95 result view under 300 ms inside the hospital network; zero lost or silently overwritten clinical notes; 99.99% availability for viewing; every read and write of a result audited. You have 30 minutes left.",
  instruction:
    "Select 3 or 4 moves that would give the strongest signal in the remaining 30 minutes. Sound moves earn their weight (10 points available); harmful moves subtract 75% of their weight. You need at least 70% of the positive total to pass.",
  options: [
    {
      id: "a",
      label: "Put the API and data model on the board next",
      description:
        "Define the result, acknowledgement, and note endpoints with status codes, auth scopes, and idempotency for writes; then model patients, results, notes, and audit events with keys and ownership.",
      weight: 3,
      feedback:
        "Sound. API contracts before internals expose the real entities, the access patterns (a per-patient timeline and an append-only audit log), and the need for idempotent, attributable writes within a few minutes. It also gives the interviewer concrete artefacts to probe.",
    },
    {
      id: "b",
      label: "Walk one critical write path end to end",
      description:
        "Trace 'doctor adds a note and acknowledges a critical result' from client through authentication, the owning service, the database transaction, and the audit log, including what is synchronous and what is asynchronous.",
      weight: 3,
      feedback:
        "Sound. One concrete write path shows transaction boundaries, ordering, idempotency, and where a failure would lose or duplicate clinical data. That is far more signal than another box on the diagram.",
    },
    {
      id: "c",
      label: "Name the first bottleneck and how you would detect it",
      description:
        "Identify what saturates first — for example audit-log write amplification or the per-patient result store during morning rounds — and name the metric and alert that would show it approaching.",
      weight: 2,
      feedback:
        "Sound. Naming the first bottleneck with a detection metric turns architecture into operations. On hospital networks, connection pools and audit writes are plausible first limits; the metric (p99 write latency, pool saturation, audit lag) is what makes the claim testable.",
    },
    {
      id: "d",
      label: "Stress the failure and security passes together",
      description:
        "Ask what happens when the lab-results store, identity provider, or audit log is unavailable or slow; define bounded retries with jitter; then cover authorisation per patient and ward, break-glass access, rate limits, PII minimisation, and least privilege.",
      weight: 2,
      feedback:
        "Sound. These are the highest-risk areas for clinical data. Pairing failure behaviour with authorisation and audit shows you understand that in healthcare a stale or over-exposed record can be worse than an outage.",
    },
    {
      id: "e",
      label: "Keep drilling the storage estimate until it is precise",
      description:
        "Spend the next eight minutes refining the multi-year storage forecast for lab PDFs and imaging attachments, with per-table growth projections and index sizes, before moving on.",
      weight: -3,
      feedback:
        "Harmful. Storage is rarely the first bottleneck in a clinical results viewer, and eight more minutes of forecasting would consume the time needed for API, data flow, bottlenecks, failures, and security. Estimates should stop once they expose a bottleneck or justify a storage choice.",
    },
    {
      id: "f",
      label: "Let the interviewer pick the stack, then describe each service",
      description:
        "Ask which cloud and database the interviewer prefers, then list the microservices you would deploy (gateway, identity, results, notes, audit, notifications) and the technologies each would use.",
      weight: -3,
      feedback:
        "Harmful. Naming technologies without first deriving responsibilities, contracts, and data ownership produces a catalogue, not a design. Choosing a stack can be a useful side conversation once constraints are known, but it cannot replace the API, data flow, bottleneck, and failure reasoning.",
    },
  ],
  minSelections: 3,
  maxSelections: 4,
  passScore: 0.7,
  expertNote:
    "The strongest remaining 30 minutes look like this: API and data model (about 5–6 minutes), architecture and one write path plus one read path (about 8 minutes), bottleneck analysis with detection (about 6 minutes), then failure, security, trade-offs, and future scaling (about 8–9 minutes), checking in with the interviewer at each transition. Withhold extra precision on storage estimates and spend it where the clinical risk is. Options a–d earn the full 10/10; any three of them earn at least 7/10 (70%) and pass. Selecting a harmful move applies a 2.25-point penalty, so even a, b, c plus e scores only 57% — the harmful choice cannot be recovered by adding another sound move.",
  unit: "points",
};

const m30Decision: DecisionConfig = {
  scenario:
    "Design review: a stadium tenant has 20,000 seats going on sale at 10:00:00 with 60,000 fans waiting, a 5-minute expected sellout, a 99.99% browse target, and hard requirements of no double sale, no duplicate ticket, and no double charge. The platform is multi-tenant, and venue staff scan tickets on flaky cellular. You are choosing which moves belong in the design you present.",
  instruction:
    "Select 3 or 4 moves that belong in a defensible design. Sound moves earn their weight (11 points available); harmful moves subtract 75% of their weight. You need at least 70% of the positive total to pass.",
  options: [
    {
      id: "a",
      label: "Keep browse stale-tolerant and cheap",
      description:
        "Serve event pages and seat-map snapshots from CDN and cache with a short TTL or version, label availability as indicative, and let browse keep working from cache even if the hold path is paused.",
      weight: 3,
      feedback:
        "Sound. A few seconds of staleness on a seat-map display is harmless because the hold step re-checks authoritatively; decoupling browse from the write path is how the 99.99% browse target survives a 60,000-user spike.",
    },
    {
      id: "b",
      label: "Admit fans through a waiting room sized to checkout capacity",
      description:
        "Queue arrivals per event and tenant, admit at a rate checkout can sustain (using Little's law), and issue signed, expiring admission tokens; pause admission when checkout latency or error rate rises.",
      weight: 3,
      feedback:
        "Sound. A waiting room shapes demand before it reaches the seat map and inventory writes, protects fairness, and keeps one tenant's on-sale from starving others. Signing and expiry stop token sharing and replay.",
    },
    {
      id: "c",
      label: "Make one authoritative atomic decision per hold",
      description:
        "Let each seat's hold be granted only by one atomic conditional update (or equivalent single-writer serialisation) in the store that owns the event's inventory, verifying affected rows; reclaim expired holds using the database clock.",
      weight: 3,
      feedback:
        "Sound. This is the invariant that guarantees no overselling. Checking affected rows matters: a read-then-write across requests, or an ephemeral cache as the only authority, can grant the same seat twice.",
    },
    {
      id: "d",
      label: "Make payment, tickets, and reconciliation idempotent",
      description:
        "Use an idempotency key per checkout, record authorisation before the hold can expire, verify and deduplicate webhooks, run a guarded hold-to-sold transition before issuing one ticket per seat, write events through an outbox, and reconcile provider settlements against orders and tickets.",
      weight: 2,
      feedback:
        "Sound. Payments and webhooks are at-least-once, holds expire, and crashes happen between steps. This chain makes every retry converge on one sale and one valid ticket, and reconciliation detects any divergence with a count that should be zero.",
    },
    {
      id: "e",
      label: "Make an ephemeral cache the authority for holds",
      description:
        "Keep holds and remaining-seat counters in a single non-durable in-memory cache with TTLs; persist a seat as sold only when payment succeeds, and skip reconciliation because TTLs release unsold holds automatically.",
      weight: -3,
      feedback:
        "Harmful. If the cache restarts, fails over, or evicts a key, holds and counters vanish while payments are in flight, so two fans can buy one seat. TTLs are a release mechanism, not a durability guarantee, and with no reconciliation nobody detects the mismatch.",
    },
    {
      id: "f",
      label: "Send all 60,000 fans directly to the write path",
      description:
        "Let every waiting fan enter the seat map and hit the inventory database at 10:00:00, add read replicas for availability reads, and rely on client retries with no cap to get everyone through.",
      weight: -3,
      feedback:
        "Harmful. This is a thundering herd aimed at the one component that must stay authoritative; read replicas do not help seat writes and cannot safely grant holds, and uncapped retries amplify load exactly when the system is saturated. Admission control and cached reads exist to prevent this.",
    },
  ],
  minSelections: 3,
  maxSelections: 4,
  passScore: 0.7,
  expertNote:
    "A and B protect browse and shape the burst before it reaches inventory; C enforces the no-oversell invariant; D makes the money-and-ticket chain converge under retries, crashes, and late webhooks. Together they earn 11/11 (100%). Dropping D still passes at 9/11 (82%) but leaves you exposed on double issue and late payments; any three of A–D pass, with B + C + D at 73%. Choosing E or F applies a 2.25-point penalty: even the best combination a, b, c plus a harmful move drops to 61% and fails. In the real review, also mention tenant-scoped quotas and queue isolation, signed QR tickets for flaky cellular, and the metrics you would alert on: hold conflict rate, admission wait, inventory write p99, webhook lag, and reconciliation mismatches (target zero).",
  unit: "points",
};

export const week6Lessons: Lesson[] = [
  // ---------------------------------------------------------------------------
  // m28-l01 — The System Design Interview Framework
  // ---------------------------------------------------------------------------
  {
    id: "m28-l01",
    moduleId: "m28",
    position: 1,
    title: "The System Design Interview Framework",
    objective:
      "Lead a 40-minute system design discussion by treating fourteen reasoning moves as a flexible toolkit: scope what matters, estimate only to expose bottlenecks, define contracts before internals, and defend failures, security, and trade-offs out loud.",
    estimatedMinutes: 45,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m28-c1",
        moduleId: "m28",
        lessonId: "m28-l01",
        name: "Fourteen moves, one flexible toolkit",
        summary:
          "The fourteen-step process is a map of the reasoning a strong design needs, not a train track. You choose the order and depth by dependency and risk, and you say out loud why you are spending time there.",
        keyIdeas: [
          "The fourteen moves: clarify; functional requirements; non-functional requirements; scale assumptions; traffic and storage estimates; API contracts; data model; high-level architecture; data flow; bottlenecks; failures; security; trade-offs; future scaling.",
          "The order is a default, not a rule: dependency order matters (requirements before estimates, API and data model before deep internals), while depth is allocated by risk.",
          "State assumptions explicitly and check them with the interviewer; an assumption you name can be corrected, a hidden one cannot.",
          "Estimates exist to expose bottlenecks, not to show arithmetic prowess: rough is fine, wrong is not, and every figure should change a decision or stop.",
          "Protect time for the last moves — bottlenecks, failures, security, trade-offs, and future scaling — because they carry the strongest senior signal.",
        ],
        recall: {
          prompt:
            "Without notes, list the fourteen moves of the framework and explain in two sentences why you would not spend equal time on each.",
          rubric: [
            {
              id: "m28-c1-r1",
              label:
                "Recalls the framing moves: clarify, functional requirements, non-functional requirements, scale assumptions, and estimates",
              keywords: [
                ["clarify", "clarification", "clarifying"],
                ["functional"],
                ["non functional", "nonfunctional", "non-functional", "nfr", "nfrs"],
                ["assumption", "assumptions"],
                ["estimate", "estimates", "estimation", "estimating"],
              ],
            },
            {
              id: "m28-c1-r2",
              label:
                "Recalls the design moves: API contracts, data model, architecture, data flow, and bottlenecks",
              keywords: [
                ["api"],
                ["data model", "data modelling", "data modeling", "schema"],
                ["architecture"],
                ["data flow", "write path", "read path", "flow"],
                ["bottleneck", "bottlenecks"],
              ],
            },
            {
              id: "m28-c1-r3",
              label:
                "Recalls the defence moves: failures, security, trade-offs, and future scaling",
              keywords: [
                ["failure", "failures", "reliability"],
                ["security", "auth", "abuse"],
                ["trade", "tradeoff", "tradeoffs", "trade off", "trade offs"],
                ["future scaling", "future", "evolve", "evolution", "evolving", "scaling"],
              ],
            },
            {
              id: "m28-c1-r4",
              label: "Explains that time follows risk rather than equal steps",
              keywords: [
                ["risk", "risky", "riskiest", "highest", "prioriti", "prioritise", "prioritize", "flexib", "flexible", "adapt", "not a script", "not a checklist", "depth", "where it matters"],
                ["time", "minute", "minutes", "budget"],
              ],
            },
          ],
        },
      },
      {
        id: "m28-c2",
        moduleId: "m28",
        lessonId: "m28-l01",
        name: "Scope, estimate, and define contracts before internals",
        summary:
          "Drive the first half of the interview by narrowing to 3–5 functional priorities and measurable NFRs, sizing them just enough with correct arithmetic to expose bottlenecks, and fixing API contracts and the data model before deep internals.",
        keyIdeas: [
          "Prioritise 3–5 functional requirements with the interviewer and name what is out of scope.",
          "Make NFRs measurable: metric, threshold, and the load or condition under which the target must hold (for example, p95 feed read under 300 ms at 5× peak).",
          "Correct arithmetic matters more than precision: show the formula and units, round sensibly, sanity-check, and state the assumption behind every number.",
          "Design API contracts before internals: resources, methods, status codes, pagination, and idempotency for critical writes; then the data model, keys, and ownership.",
          "Walk one critical write path and one read path end to end, then name the first bottleneck and the metric that would reveal it approaching.",
        ],
        recall: {
          prompt:
            "You have 4 minutes to show an interviewer how you turn a vague brief into scope and estimates. What do you write down, in what order, and what test must each number pass?",
          rubric: [
            {
              id: "m28-c2-r1",
              label: "Prioritises a small set of functional requirements",
              keywords: [
                ["prioriti", "prioritise", "prioritize", "rank", "top", "three", "four", "five", "3", "4", "5"],
                ["functional", "feature", "features", "use case", "use cases", "requirement", "requirements"],
              ],
            },
            {
              id: "m28-c2-r2",
              label: "Writes non-functional requirements as measurable targets",
              keywords: [
                ["measur", "measure", "measurable", "target", "targets", "p95", "p99", "percentile", "latency", "availability", "throughput"],
                ["nfr", "nfrs", "non functional", "nonfunctional", "non-functional", "slo", "slos"],
              ],
            },
            {
              id: "m28-c2-r3",
              label: "States explicit scale assumptions and computes with correct arithmetic",
              keywords: [
                ["assume", "assumes", "assumption", "assumptions"],
                ["peak", "average", "requests per second", "req s", "rps", "per second", "concurrent", "arithmetic", "calculation", "math", "estimate", "estimates"],
              ],
            },
            {
              id: "m28-c2-r4",
              label: "Uses estimates to expose bottlenecks rather than for their own sake",
              keywords: [
                ["bottleneck", "bottlenecks", "limit", "limits", "constraint", "constraints", "breaks first", "saturate", "saturates"],
              ],
            },
            {
              id: "m28-c2-r5",
              label: "Places API contracts before deep internals",
              keywords: [
                ["api", "apis", "endpoint", "endpoints", "contract", "contracts", "interface"],
                ["before", "first", "prior", "ahead"],
              ],
            },
          ],
        },
      },
      {
        id: "m28-c3",
        moduleId: "m28",
        lessonId: "m28-l01",
        name: "Defend the design: failure, security, trade-offs, and communication",
        summary:
          "Finish the interview — and the design — by stress-testing failures, closing security gaps, and expressing every major choice as a trade-off you could reverse, all while keeping the interviewer oriented and staying honest about what you do not know.",
        keyIdeas: [
          "Failure pass: ask what happens when each dependency is down or slow, then look for retry storms, queue backlog, and data loss.",
          "Security pass: authentication, authorisation and tenant isolation, abuse and rate limits, PII minimisation, least privilege, and integrity checks for webhooks or payments.",
          "A trade-off is not complete until it states the decision, the benefit, the cost, and the signal that would make you reverse the decision.",
          "Communication: signpost each stage, check in with the interviewer every few minutes, and never name-drop a technology without saying what job it does and what it costs.",
          "When you do not know: say what you do know, state your assumption, reason from first principles, and describe how you would verify it — never bluff.",
        ],
        recall: {
          prompt:
            "Give the four-part structure of a trade-off statement and name one concrete failure risk and one security control for a payment-notification service.",
          rubric: [
            {
              id: "m28-c3-r1",
              label: "States decision, benefit, cost, and reversal signal",
              keywords: [
                ["decision", "decide", "choose", "choice", "proposal"],
                ["benefit", "benefits", "upside", "advantage", "gain"],
                ["cost", "costs", "downside", "tradeoff", "trade off", "price", "drawback"],
                ["revers", "reverse", "reversal", "signal", "trigger", "abandon", "change course", "evidence"],
              ],
            },
            {
              id: "m28-c3-r2",
              label: "Names a concrete failure risk such as retry storms, backlog, dependency outage, or data loss",
              keywords: [
                ["retry", "retries", "backoff", "jitter", "storm", "backlog", "queue", "queues", "outage", "down", "loss", "lose", "duplicate", "duplicates", "timeout", "timeouts"],
              ],
            },
            {
              id: "m28-c3-r3",
              label: "Names a security control such as authn/authz, rate limits, PII protection, least privilege, or signature verification",
              keywords: [
                ["auth", "authn", "authz", "authentication", "authorization", "authorisation", "rate limit", "rate limits", "pii", "least privilege", "signature", "signatures", "rbac", "tenant", "tenants", "encryption"],
              ],
            },
            {
              id: "m28-c3-r4",
              label: "Keeps the interviewer oriented and explains choices out loud",
              keywords: [
                ["signpost", "check in", "check-in", "interviewer", "communicat", "communicate", "out loud", "say why", "pause", "narrate"],
              ],
            },
          ],
        },
      },
    ],
    prerequisites: ["m02-l01", "m03-l01", "m05-l01", "m20-l01"],
    problem: {
      title: "Twelve minutes of requirements, twenty-eight minutes of panic",
      scenario:
        "You are watching a recorded mock interview. Prompt: 'Design a service that lets hospital nurses view and update patient lab results.' The candidate spent 12 minutes on clarifying questions and 10 minutes producing a detailed storage forecast, then began drawing a microservice diagram. With 8 minutes left there is no API, no data model, no bottleneck analysis, and no discussion of failures, security, or trade-offs. The interviewer looks at the clock.",
      prediction: {
        prompt:
          "Which diagnosis best explains why this interview went wrong, and what should the candidate do differently next time?",
        options: [
          {
            id: "a",
            text: "Nothing structural is wrong; the candidate simply ran out of time. They should memorise the fourteen steps and finish each one completely before moving to the next.",
          },
          {
            id: "b",
            text: "The candidate treated the framework as equal-time steps instead of prioritising risk. They should time-box each move, stop estimating once a bottleneck is exposed, and reserve the back half for API, data model, bottlenecks, failures, security, and trade-offs.",
          },
          {
            id: "c",
            text: "The candidate should skip requirements entirely and start with the architecture, because interviewers only score what is drawn on the whiteboard.",
          },
          {
            id: "d",
            text: "The candidate should ask the interviewer to choose the database and cloud provider first so the architecture can be completed faster.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "The framework is a reasoning toolkit, not an equal-time checklist. Twelve minutes of clarification and ten of estimation starved the high-signal moves. Clarify until the top 3–5 functional priorities, measurable NFRs, and key scale assumptions are agreed (usually about five minutes), estimate only until the first bottleneck is visible (about four minutes), then define the API and data model, draw the architecture, and walk one write path and one read path before finishing with bottlenecks, failures, security, trade-offs, and future scaling. Rigid completionism (a) and skipping scope (c) both remove the reasoning the interviewer is trying to see.",
      },
    },
    concept: {
      heading: "Fourteen moves, not a fourteen-station train",
      plain:
        "A system design interview is a 40-minute conversation in which an interviewer tries to see how you think. The fourteen-step process lists the moves a complete design needs: clarify; functional requirements; non-functional requirements; scale assumptions; traffic and storage estimates; API contracts; data model; high-level architecture; data flow; bottlenecks; failures; security; trade-offs; future scaling. A weak candidate recites these as an equal-time script and panics when interrupted. A strong candidate uses them as a map: they know which moves must come before others, which ones matter most for this prompt, and how to say out loud why the next five minutes go to one move and only two to another. Two ordering rules nearly always hold. Requirements and stated assumptions come before estimates, because estimates without them are arithmetic about nothing. API contracts and the data model come before deep internals, because endpoints, status codes, keys, and ownership expose the real bottlenecks earlier than a box diagram does. Everything else is depth on demand: if the prompt is about payments, security and idempotency deserve extra minutes; if it is about a feed, fan-out and caching do; if it is about a multi-tenant platform, isolation and noisy neighbours do.",
      analogy:
        "A pilot still walks a pre-flight checklist before every flight, but nobody reads it as a script that says 'spend six minutes on item four'. An engine warning before takeoff gets all the attention; a coffee stain on the seat cushion gets a note. The list guarantees you do not forget the essentials; risk decides where the minutes go.",
      definition:
        "A system design interview framework is a time-boxed set of reasoning moves that turns an ambiguous product brief into explicit requirements, scale assumptions, estimates, contracts, a high-level architecture, bottleneck analysis, failure and security analysis, and defended trade-offs, while keeping the interviewer involved.",
      example:
        "Opening eight minutes for 'Design a service for concert-ticket on-sales'. Clarify: fans buy tickets for venue events; operators manage inventory and check-in; clients are mobile web and apps. Prioritise five functional requirements: browse events, view a seat map, hold seats, pay, and receive and use a QR ticket. Make NFRs measurable with the interviewer: browse at four nines (99.99%) availability; p95 event-page load under 300 ms in the venue's region; no seat sold twice; no duplicate ticket valid for entry. State scale: 60,000 concurrent fans for a popular event, 20,000 seats, sellout expected in about 5 minutes. Estimate one peak: if 60,000 fans refresh the seat map every 2 seconds, that is 60,000 ÷ 2 = 30,000 seat-map reads per second at the top of the hour, while the sale itself is only 20,000 seats ÷ 300 seconds ≈ 67 sales per second on average. The estimate has done its job: the first bottleneck is the read burst and inventory contention, not average sales throughput. So the next moves are a cached or queued read path, admission control, and one atomic write path for holds. Everything in this paragraph takes about eight minutes and produces more signal than twelve minutes of generic questions.",
      blocks: [
        {
          title: "The fourteen moves and what each one is for",
          body:
            "1. Clarify — who the users are, the core actions, what is in and out of scope, and any hard constraints.\n2. Functional requirements — rank the 3–5 things the system must do and confirm priorities with the interviewer.\n3. Non-functional requirements — write measurable targets: metric, threshold, and load or condition.\n4. Scale assumptions — state users, concurrency, data size, read/write ratio, and growth; mark each as an assumption to confirm.\n5. Traffic and storage estimates — compute peak request rates and data growth with correct arithmetic, only until a bottleneck appears.\n6. API contracts — name the resources, methods, paths, status codes, pagination, and idempotency of the critical calls.\n7. Data model — identify entities, keys, relationships, constraints, and which store owns which access pattern.\n8. High-level architecture — draw the minimum components needed to satisfy the contracts and label what each one does.\n9. Data flow — trace one critical write path and one read path end to end, including synchronous and asynchronous hops.\n10. Bottlenecks — name the first component to saturate, why, and the metric that would reveal it before users feel it.\n11. Failures — walk each dependency being slow, down, or returning duplicates; cover retry storms, queue backlog, and data loss.\n12. Security — cover authentication, authorisation, abuse and rate limits, PII minimisation, and least privilege.\n13. Trade-offs — for each major choice state decision, benefit, cost, and the signal that would make you reverse it.\n14. Future scaling — describe what breaks at 10x, what you would change first, and what stays the same.",
        },
        {
          title: "A 40-minute budget that flexes",
          body:
            "A workable default, not a rule: clarify and requirements 5 minutes (clarify 2, functional requirements 1, NFRs 1, scale assumptions 1); estimates 4; API contracts and data model 8 (4 + 4); high-level architecture and data flow 8 (5 + 3); bottlenecks 6; failures and security 5 (3 + 2); trade-offs, future scaling, and closing check 4 (3 + 1). That totals 40. Move minutes toward whichever move carries the most risk in this prompt: a payments prompt should borrow from estimates for failures and security, and a pure read-scaling prompt should borrow for bottlenecks and caching. Say your plan at the start ('I would like to spend about five minutes on scope, then sketch the core API and write path before going deep') and check in before each major shift.",
        },
        {
          title: "What to do when you do not know",
          body:
            "Do not bluff and do not freeze. Name what you do know, isolate the gap, state the assumption you are making, reason from first principles about what the component must guarantee, and say how you would verify it (read the official documentation, run a benchmark, ask the platform team). Example: 'I have not operated a queue that promises exactly-once delivery, and I do not think exactly-once delivery is the right claim anyway. I would make the consumer idempotent using the payment's idempotency key, and I would verify the provider's retry and deduplication semantics in its documentation.' That answer shows honesty, judgement, and transferable reasoning, which is what is being scored.",
        },
        {
          title: "Signals the interviewer is listening for",
          body:
            "Structure (do you drive the discussion and say why each move matters?), correctness (are the arithmetic, consistency claims, and failure claims accurate?), depth (can you go two levels below the box when asked?), trade-offs (can you name what you gave up and when you would change course?), and communication (would a teammate want to work with you on this design?). Technology names are not on that list. Name one only when you can say what job it does, why it fits the access pattern or constraint, and what it costs.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "The fourteen moves with a default 40-minute allocation",
        caption:
          "The minutes are a starting budget, not a rule: requirements precede estimates, contracts precede internals, and the closing moves (bottlenecks, failures, security, trade-offs, future scaling) are protected because they carry the strongest signal.",
        alt: "A fourteen-step pipeline from clarify through future scaling, with default minutes per step summing to forty: clarify 2, functional requirements 1, non-functional requirements 1, scale assumptions 1, estimates 4, API contracts 4, data model 4, high-level architecture 5, data flow 3, bottlenecks 6, failures 3, security 2, trade-offs 3, future scaling 1.",
        steps: [
          { label: "1 · Clarify", detail: "Users, scope, constraints · 2 min", tone: "accent" },
          { label: "2 · Functional reqs", detail: "Rank 3–5 · 1 min" },
          { label: "3 · Non-functional reqs", detail: "Measurable NFRs · 1 min" },
          { label: "4 · Scale assumptions", detail: "State and confirm · 1 min" },
          { label: "5 · Estimates", detail: "Expose bottlenecks · 4 min", tone: "accent" },
          { label: "6 · API contracts", detail: "Resources, status codes, idempotency · 4 min", tone: "accent" },
          { label: "7 · Data model", detail: "Keys, constraints, ownership · 4 min" },
          { label: "8 · High-level architecture", detail: "Minimum components · 5 min" },
          { label: "9 · Data flow", detail: "One write path, one read path · 3 min" },
          { label: "10 · Bottlenecks", detail: "First limit + detection metric · 6 min", tone: "warn" },
          { label: "11 · Failures", detail: "Down, slow, duplicate, backlog · 3 min", tone: "warn" },
          { label: "12 · Security", detail: "Auth, authorisation, abuse, PII, least privilege · 2 min", tone: "warn" },
          { label: "13 · Trade-offs", detail: "Decision, benefit, cost, reversal · 3 min", tone: "good" },
          { label: "14 · Future scaling", detail: "What breaks at 10x · 1 min", tone: "good" },
        ],
      },
    },
    interaction: {
      kind: "decision",
      title: "Choose your next three or four moves",
      description:
        "A 40-minute interview is at minute 10. Pick the moves that give the strongest signal with the time left.",
      config: m28Decision,
      objective:
        "Earn at least 7 of the 10 positive points without selecting a harmful move.",
    },
    worked: {
      title: "Forty minutes on a photo-sharing feed",
      scenario:
        "Prompt: 'Design a photo-sharing app where people upload photos, follow other people, and scroll a home feed.' You have 40 minutes and a whiteboard. Assume 50 million daily active users; an average user opens the feed 10 times a day, and 10% of users upload one photo a day; an average upload is 2 MB of raw image data; peak traffic is five times the daily average. The interviewer will interrupt with questions.",
      steps: [
        {
          decision:
            "Spend the first five minutes scoping: five ranked functional requirements, measurable NFRs, and explicit scale assumptions.",
          why:
            "Clarify: mobile clients; in scope are upload, follow, and a home feed; out of scope are direct messages, stories, and photo editing. Ranked functional requirements: (1) upload a photo, (2) follow or unfollow a user, (3) view a home feed of followees' posts newest first, (4) view a profile grid, (5) delete a post. Measurable NFRs: feed read p95 under 300 ms at peak; upload success at least 99.9% excluding client network failures; a new post appears in followers' feeds within 60 seconds (eventual consistency is acceptable); 99.99% availability for reading the feed. Scale assumptions: 50M daily active users; 10 feed opens per user per day = 500M feed reads/day; 10% of users upload one photo a day = 5M uploads/day; 2 MB raw per upload = 10 TB/day; peak = 5x the daily average.",
          tradeoff:
            "Five functional requirements and measurable NFRs take five minutes and bound everything else. The 60-second feed-visibility target is a deliberate concession: strictly immediate feed updates would force synchronous fan-out to millions of inboxes on every upload.",
        },
        {
          decision:
            "Estimate for four minutes, then write API contracts and the data model before drawing any infrastructure.",
          why:
            "Average feed reads: 500M ÷ 86,400 s ≈ 5,800 reads/s; at 5x peak that is about 29,000 reads/s. Average uploads: 5M ÷ 86,400 s ≈ 58/s; at 5x peak about 290/s. Storage: 10 TB/day × 365 ≈ 3.65 PB/year raw; with roughly 3x overhead for replicas and resized derivatives, plan on about 11 PB/year before lifecycle archiving. Each feed page needs about 20 posts, so a naive read path that fetches each post with its own query would issue 29,000 × 20 ≈ 580,000 post lookups/s at peak. API: POST /uploads returns a short-lived pre-signed URL and media id; POST /posts {mediaId, caption}; POST /follows/{userId}; DELETE /posts/{id}; GET /feed?cursor=...&limit=20 returns post ids, captions, author summaries, and media URLs with an opaque cursor. Data model: users(id); follows(follower_id, followee_id, created_at) with a composite key; posts(id, author_id, created_at, media_id, caption, status); media(id, owner_id, object_key, width, height, status) with bytes in object storage; and a feed inbox per user (user_id, post_id, author_id, created_at) for precomputed entries.",
          tradeoff:
            "Rough numbers are enough: the gap between 5,800 and 29,000 reads/s and the 580,000 lookups/s show that this is a read-dominated system with a fan-out problem, so the design should optimise the read path and batch metadata fetches. The cost is a few minutes of arithmetic and the risk of arithmetic errors, which is why every figure shows its units and formula.",
        },
        {
          decision:
            "Draw the minimum architecture, then walk the write path and the read path.",
          why:
            "Clients fetch images through a CDN and JSON through an API gateway and load balancer. Stateless API services handle auth, posts, follows, and feeds; a relational database holds users, follows, posts, and media metadata; object storage holds originals and resized derivatives behind the CDN; a feed cache holds per-user feed inboxes; a queue and fan-out workers populate them. Write path: POST /uploads creates a pending media row and returns a pre-signed URL; the client uploads directly to object storage; POST /posts verifies that the media belongs to the caller, inserts the post, enqueues PostCreated, and returns 201; a worker marks the post ready, reads the author's follower list, and pushes {post_id, author_id, created_at} into each active follower's feed list (trimmed to the latest ~500 entries); derived image sizes are generated asynchronously and served from the CDN. Read path: GET /feed reads the user's precomputed list, takes the next 20 entries after the cursor, batch-fetches post and author metadata in one multi-get or WHERE id IN (...) query, attaches CDN URLs, and returns. Push fan-out is used for ordinary accounts; posts from accounts with millions of followers are pulled at read time and merged into the feed.",
          tradeoff:
            "Precomputing feeds makes reads fast at the cost of write amplification: one upload by a user with 1,000 followers becomes 1,000 inbox writes, and by an account with 50M followers it would be 50M writes. Hybrid fan-out (push for most accounts, pull for very high-fan-out accounts) removes the worst case at the cost of a merge step and slightly more complex read logic. Keeping media out of the database and serving it through a CDN keeps the metadata store small and predictable.",
        },
        {
          decision:
            "Name the first bottleneck, the metric that detects it, and the mitigation.",
          why:
            "First bottleneck at peak: feed fan-out and hot feed-inbox keys. Fan-out workers must keep up with about 290 uploads/s at peak; if each upload reaches thousands of followers, queue lag grows and new posts miss the 60-second freshness target. On the read side, 29,000 reads/s concentrated on users who follow the same celebrity accounts makes a few inbox shards hot. Detection: consumer lag and the p95 time from post creation to follower visibility for fan-out; per-shard read latency and hot-key counts for the feed cache; and database p99 on the batch metadata query. Mitigations: cap inbox length, fan out only to recently active followers and pull for the rest when they next open the app, batch follower lookups, coalesce cache misses with single-flight, and cache public profiles at the edge. If metadata batch reads dominate later, add a read replica or a post-metadata cache, but only after measuring.",
          tradeoff:
            "Fanning out to all followers is simpler and makes every read cheap, but one viral account can exhaust the queue and breach freshness. Fanning out only to active followers is cheaper, but an infrequent user waits for a pull on their next open. The reversal signal is explicit: if fan-out lag or per-post fan-out cost becomes dominant, move more accounts to pull-on-read; if feed-read p99 suffers from too many celebrity pulls, raise the follower threshold for push.",
        },
        {
          decision:
            "Close with failures, security, trade-offs, and what changes at 10x.",
          why:
            "Failures: if object storage is slow or down, uploads stay pending and clients retry with the same media id, so initiation is idempotent; if a fan-out worker crashes after writing to half the inboxes, redelivery is safe because inbox inserts are idempotent on (user_id, post_id); if the queue backs up, reads keep working from existing inboxes and the freshness SLO is the early warning; if the metadata database fails over, reads may pause briefly rather than accept posts that lose their author or media. Retry storms are prevented with capped exponential backoff plus jitter, timeouts, and a retry budget. Data loss is prevented by durably writing the post before returning 201 and by keeping the original upload until derivatives exist. Security: authenticated users only; pre-signed upload URLs scoped to one object key with a short TTL; authorisation checks on delete and on private accounts' feeds; per-user rate limits on uploads, follows, and comments; EXIF location data stripped from public derivatives; least-privilege roles so fan-out workers can read follows and write inboxes but cannot read private media. Trade-off stated explicitly: precomputed inboxes prioritise read latency and availability over immediate consistency, at the cost of write amplification and transient staleness. Future scaling: at 10x, hot inbox shards and metadata batch lookups break first; the changes would be partitioning inboxes by user, computing a ranked feed at read time from a candidate set, and tiering older media to cheaper object storage, while the API contracts and the ownership of posts, follows, and media stay the same.",
          tradeoff:
            "The closing minute is not a summary of boxes; it is a set of falsifiable claims: if fan-out lag exceeds 30 seconds for five minutes, pull instead of push; if post creation returns 201, the post is durable; private media is never written to public derivatives. Each claim gives the interviewer something concrete to probe, which is exactly what you want with time running out.",
        },
      ],
      takeaway:
        "The candidate never treated the fourteen moves as equal. They spent minutes where the risk was — read fan-out, write amplification, duplicate-safe workers, and private media — and every claim came with a number, a metric, or a reversal signal. The interviewer can now argue with the design, which is the point.",
    },
    practice: {
      title: "Your first eight minutes: electronic prescriptions",
      prompt:
        "You are in a 40-minute interview. Prompt: 'Design a system that lets small clinics send electronic prescriptions to pharmacies, with an audit trail for controlled substances.' Write the first eight minutes as you would say them out loud: (1) five clarification questions or scope statements; (2) 3–5 prioritised functional requirements; (3) three measurable NFRs; (4) three scale assumptions; (5) one estimate that exposes a bottleneck, with your arithmetic shown; and (6) the API call you would define first and why. Finish with the first bottleneck you expect and the metric you would watch.",
      hints: [
        "Start from the people and the risk: who writes the prescription, who dispenses it, who audits it, and what must never happen (for example a controlled-substance prescription altered, lost, or sent twice)? Use that to rank five functional requirements and name two tempting ones you are deferring.",
        "Make each NFR a sentence you could test: metric + threshold + load or condition. 'Fast' is not an NFR; 'p95 of the pharmacy inbox poll under 300 ms at the 9 a.m. peak' is.",
        "Pick one number with a unit you can compute in your head. For example, 200,000 prescriptions per day is 200,000 ÷ 86,400 ≈ 2.3 per second on average; if 30% arrive between 8:00 and 10:00, that is 60,000 ÷ 7,200 ≈ 8.3 per second in that window, and a 5x burst at 9 a.m. is about 42 per second. State what that implies: the bottleneck is probably pharmacy polling or audit checks, not raw prescription volume.",
      ],
      checklist: [
        "Five clarification questions or scope statements that could change the design (users, channels, out-of-scope, regulatory constraint, identity).",
        "3–5 functional requirements, ranked, with at least one item explicitly out of scope.",
        "Three NFRs, each with a metric, a threshold, and the load or condition.",
        "Three explicit scale assumptions.",
        "One estimate with formula, units, and a conclusion about a bottleneck.",
        "The first API call with method, path, authorisation, and idempotency behaviour.",
        "A named first bottleneck with a detection metric.",
      ],
      modelAnswer:
        "Clarify (about 2 minutes). I will assume prescribers are clinicians in small clinics (2–20 providers); pharmacies receive prescriptions electronically and dispense them; patients may choose a pharmacy per prescription; and an auditor can query the full history of any controlled-substance prescription. Questions for you: (1) Are prescriptions signed by an individual clinician's credentials, or can a clinic account act on their behalf? (2) Must the pharmacy acknowledge receipt, and does the prescriber need to see that acknowledgement? (3) Are controlled substances in scope for the first release, and what retention period applies to their audit trail? (4) What should happen if the pharmacy's system is offline — queue the prescription or fail the send? (5) Is a sent prescription ever edited, or only cancelled and reissued? I would treat editing a sent prescription as out of scope: corrections become a cancel plus a new linked prescription, and both appear in the audit trail.\n\nFunctional requirements, ranked: (1) a clinician creates, signs, and sends a prescription to a chosen pharmacy; (2) the pharmacy receives it, acknowledges it, and records dispensed or declined status; (3) the prescriber views status; (4) every create, send, cancel, and status change on a controlled substance is appended to a tamper-evident audit trail; (5) an auditor can search the trail by patient, prescriber, and date. Out of scope for now: insurance claims, pharmacy inventory, and paper-only pharmacies.\n\nNFRs: (1) 99.99% availability for reading prescription status during clinic hours; (2) p95 latency from send to pharmacy receipt under 2 seconds, and p95 status view under 300 ms at the 9 a.m. peak; (3) zero duplicate active prescriptions for one send action and zero audit-record loss — every state change is durably recorded before it is acknowledged.\n\nScale assumptions: 5,000 clinics averaging 40 prescriptions per clinic per day gives 200,000 prescriptions per day; 30% are sent between 8:00 and 10:00; the average prescription payload is about 20 KB including structured fields and signature; audit records are retained for five years.\n\nEstimate: 200,000 ÷ 86,400 ≈ 2.3 prescriptions/s on average. The 8–10 a.m. window carries 60,000 ÷ 7,200 ≈ 8.3/s, and a 5x burst at 9 a.m. is about 42/s. At three to six small audit events per prescription, audit appends stay under roughly 250/s at peak. Storage: 200,000 × 20 KB = 4 GB/day, about 1.5 TB/year before replicas. Conclusion: throughput is not the bottleneck. The likely first bottleneck is the pharmacy inbox path: if every pharmacy terminal polls every 30 seconds, 20,000 active terminals × 2 polls per minute ÷ 60 ≈ 667 polls/s at peak, most returning nothing. So I would push new prescriptions to pharmacies with polling as a fallback, index the inbox by pharmacy and status, and watch inbox read rate and p95 send-to-receipt latency.\n\nFirst API call: POST /prescriptions with an Idempotency-Key generated per send action, a clinician-scoped bearer token, and a body containing patient, pharmacy, line items, and a controlled-substance flag. It returns 201 with the prescription id and status 'sent', or replays the original response on retry. POST /prescriptions/{id}/cancel is idempotent as well. Prescriptions are owned by the prescribing service, and an append-only audit_events table is written in the same transaction as each state change.\n\nFirst bottleneck and metric: pharmacy receipt delivery, not the database write path. I would alert on p95 send-to-acknowledgement latency and pharmacy inbox queue depth, and track duplicate-send rejections as a correctness counter.",
    },
    questions: [
      {
        id: "m28-l01-q1",
        lessonId: "m28-l01",
        conceptId: "m28-c1",
        type: "mcq",
        prompt:
          "You have 12 minutes left in a 40-minute design interview. You have agreed on requirements and estimates but have not yet drawn the architecture or discussed API, bottlenecks, failures, or security. Which plan makes the best use of the remaining time?",
        options: [
          {
            id: "a",
            text: "Skip the API and data model, draw every component you can think of, and mention security and failures only if the interviewer asks.",
          },
          {
            id: "b",
            text: "Define the two or three critical API calls and core entities quickly, draw the minimum architecture, walk one write and one read path, then name the first bottleneck and close with the top failure, security, and trade-off points.",
          },
          {
            id: "c",
            text: "Return to the estimates and make them more precise so the architecture follows automatically from the numbers.",
          },
          {
            id: "d",
            text: "Describe the technology stack in detail, since interviewers mainly evaluate familiarity with production tools.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Option B protects the highest-signal moves first: contracts, a minimal architecture, end-to-end data flow, then bottleneck, failure, security, and trade-off reasoning. It keeps the design complete at the right altitude for the time left.",
          concept:
            "The framework allocates depth by risk and dependency. API and data model come before deep internals, and the last moves (bottlenecks, failures, security, trade-offs) are not optional extras — they are where design judgement shows.",
          production:
            "Real design reviews follow the same pattern: a thin but complete review that surfaces contracts and failure modes beats a beautiful component diagram with no risk analysis. Teams ship the incomplete version when they skip the failure pass.",
          interview:
            "Say the plan out loud: 'With twelve minutes, I will spend about two on the core API and entities, three on the architecture and write path, three on the bottleneck, and the rest on failures, security, and trade-offs.' Then keep to it.",
          options: {
            a: "Wrong. A component catalogue without contracts or risk analysis leaves most competencies unevidenced, and waiting for the interviewer to ask about security or failures reads as not owning the design.",
            b: "Correct. This is the highest-signal ordering for the time left: contracts first, then flow, then the bottleneck and defences.",
            c: "Wrong. More precise estimates do not design the system; estimates earn their keep only when they expose a bottleneck. Another precision pass would consume the time needed for architecture and risk.",
            d: "Wrong. Naming technologies is not the same as designing. A stack list without contracts, data flow, and trade-offs produces no evidence of engineering judgement.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m28-l01-q2",
        lessonId: "m28-l01",
        conceptId: "m28-c2",
        type: "scenario",
        prompt:
          "A launch page expects 2 million visits over a 10-minute campaign window. Marketing expects 40% of those visits to arrive in the first 30 seconds. What peak request rate should you design the read path for, and why does the estimate matter?",
        options: [
          {
            id: "a",
            text: "About 3,333 requests/s — the 10-minute average; design for that and the peak will smooth out.",
          },
          {
            id: "b",
            text: "About 26,667 requests/s — 800,000 visits in 30 seconds; the burst is about 8x the average, so the read path needs edge caching, request coalescing, and admission control rather than capacity for the average alone.",
          },
          {
            id: "c",
            text: "About 8,000 requests/s — 2 million visits divided by 250 seconds.",
          },
          {
            id: "d",
            text: "About 66,667 requests/s — 2 million visits arriving inside the 30-second burst window.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "0.40 × 2,000,000 = 800,000 visits in 30 seconds, so 800,000 ÷ 30 ≈ 26,667 requests/s. The 10-minute average is 2,000,000 ÷ 600 ≈ 3,333/s, so the burst is about 8x the average. The point of the estimate is the design consequence: a burst of this shape concentrates load on the read path and on every downstream service it calls.",
          concept:
            "Estimate peak, not just average. State the arrival pattern, apply the burst fraction, show units, and immediately translate the number into a bottleneck or design requirement.",
          production:
            "Campaign launches, ticket on-sales, and flash sales routinely arrive as bursts far above daily averages. Systems sized for the average fall over in the first minute; caches, CDN offload, request coalescing, and queue-based admission control exist to absorb that shape.",
          interview:
            "Write the formula on the board: 2,000,000 × 0.40 ÷ 30 s ≈ 26.7k req/s, versus 3.3k req/s average. Then say: 'That 8x burst is why the read path must be cached at the edge and protected by a waiting room or rate limit.'",
          options: {
            a: "Wrong. 2,000,000 ÷ 600 s ≈ 3,333/s is the average over the whole window; it hides the 30-second burst that actually determines capacity. Averaging a burst away is how launch pages fall over.",
            b: "Correct. The arithmetic and the conclusion are both right: 800,000 visits in 30 seconds is about 26,667 requests/s, roughly 8x the average, and the read path must be shaped for that peak.",
            c: "Wrong. 8,000 requests/s comes from dividing 2 million by an invented 250-second window; it reflects neither the 10-minute duration nor the 30-second burst.",
            d: "Wrong. 2,000,000 ÷ 30 ≈ 66,667 assumes every visit arrives in the burst, but marketing expects only 40% (800,000) to arrive then.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m28-l01-q3",
        lessonId: "m28-l01",
        conceptId: "m28-c3",
        type: "multi",
        prompt:
          "You are in the failure and security passes of a design for a payment-notification service: when a payment settles, the service emails and pushes a receipt to the customer. Which moves are sound? Select all that apply.",
        options: [
          {
            id: "a",
            text: "Ask what happens if the payment provider's webhook is delayed or delivered twice: verify its signature, deduplicate by event id, process it idempotently, and hand off to the email and push senders through a queue with queue-age alerts and capped exponential backoff with jitter.",
          },
          {
            id: "b",
            text: "Assume the email provider is always available; it only sends notifications, so timeouts, retries, and a dead-letter path are unnecessary.",
          },
          {
            id: "c",
            text: "Put per-user and per-IP rate limits on resend requests, and cap how many notifications one payment can trigger.",
          },
          {
            id: "d",
            text: "Give the notification worker broad read access to the payments and customers tables, including cardholder data, so it can debug any missing receipt.",
          },
        ],
        correct: ["a", "c"],
        explanation: {
          correct:
            "A and C address the real failure and abuse paths: duplicate or delayed webhooks, queue backlog, retry amplification, and resend abuse. A sound answer also says what the customer sees when each dependency fails and gives workers only the data they need to do their job.",
          concept:
            "The failure pass asks what happens when a dependency is slow, down, or duplicates a message, and names retry storms, queue backlog, and data loss. The security pass covers authenticating callers (webhook signatures), abuse limits, PII minimisation, and least privilege.",
          production:
            "Webhook endpoints are internet-facing and receive at-least-once deliveries, so signature verification and idempotency are baseline protections. Notification workers have no legitimate need for cardholder data, and least privilege keeps a compromised worker from exposing payment data.",
          interview:
            "Spend the failure and security minutes on the scariest dependency and the most sensitive data: 'If the email provider is slow, sends queue up but webhooks still return quickly; retries are capped with jitter; the worker can read only what it needs to render a receipt.'",
          options: {
            a: "Sound. Webhooks arrive from the public internet and may be delayed or duplicated; signature verification, event-id deduplication, and idempotent processing protect integrity and correctness, while the queue absorbs slow senders, queue age exposes backlog, and capped backoff with jitter prevents synchronised retry storms.",
            b: "Harmful. Treating a notification provider as always available removes timeouts, retries, and a dead-letter path; one slow dependency can then tie up workers and take down the webhook handler too.",
            c: "Sound. Resend endpoints are an easy abuse target — spamming a victim's inbox or inflating provider costs — so per-user and per-IP limits plus a per-payment cap bound both.",
            d: "Harmful. This violates least privilege and spreads cardholder data unnecessarily. The worker should receive only the minimal fields needed to render a receipt, and card data should stay tokenised inside the payment boundary.",
          },
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m28-l01-q4",
        lessonId: "m28-l01",
        conceptId: "m28-c3",
        type: "short",
        prompt:
          "A teammate proposes resizing uploaded profile photos to every display size synchronously inside the upload request, so images are ready the moment the upload returns. Write the trade-off as you would say it in the interview: state your decision, one benefit, one cost, and the signal that would make you reverse the decision.",
        scenario:
          "The product shows profile photos on profile pages and next to comments. Uploads are rare (under 5 per second at peak), but a single 12 MB phone photo can take several seconds to decode and resize on a CPU-bound worker.",
        rubric: [
          {
            id: "m28-l01-q4-r1",
            label: "States a clear decision about synchronous versus asynchronous resizing",
            keywords: [
              ["decide", "decision", "recommend", "choose", "would keep", "would make", "would move", "prefer", "proposal"],
            ],
          },
          {
            id: "m28-l01-q4-r2",
            label: "Names a concrete benefit tied to user experience or simplicity",
            keywords: [
              ["immediate", "immediately", "instant", "instantly", "simpler", "simple", "simplicity", "user experience", "no queue", "ready right away", "fresh", "available right away"],
            ],
          },
          {
            id: "m28-l01-q4-r3",
            label: "Names a concrete cost such as latency, timeout risk, CPU coupling, or lost uploads",
            keywords: [
              ["latency", "timeout", "timeouts", "slow", "couple", "couples", "coupling", "coupled", "cpu", "retry", "retries", "failure", "failures", "block", "blocks", "blocking", "memory", "delay", "delays", "lose", "loss", "cost"],
            ],
          },
          {
            id: "m28-l01-q4-r4",
            label: "Gives an explicit reversal signal or threshold",
            keywords: [
              ["signal", "reverse", "reversal", "revisit", "abandon", "threshold", "p95", "exceeds", "degrades", "metric", "if", "when", "trigger"],
            ],
          },
        ],
        minLength: 80,
        passScore: 0.6,
        explanation: {
          correct:
            "A strong answer decides (for example, keep the upload request fast and resize asynchronously, or keep synchronous resizing only for a tiny thumbnail while offloading the rest), acknowledges the benefit the teammate wants (images ready immediately, fewer moving parts), names the cost (upload latency and timeout risk, CPU-bound work coupled to the request path, retries that repeat work), and gives a concrete reversal signal (for example, p95 upload latency above 2 seconds, timeout rate above 0.5%, or queue age trending up).",
          concept:
            "Every trade-off has four parts: decision, benefit, cost, and reversal signal. A trade-off without a reversal signal is only an opinion, because it cannot be revisited when evidence changes.",
          production:
            "Image pipelines commonly resize asynchronously because phone photos are large and CPU-heavy, serving a placeholder or the previous image alongside a 'processing' state. Teams that resize in-request often discover the coupling during traffic spikes or when a codec path pegs CPU and uploads time out.",
          interview:
            "Use one sentence per part: 'I would resize asynchronously and serve a placeholder; that gives us fast, predictable uploads and isolates CPU spikes, at the cost of a short period where a placeholder is shown. I would reverse it if uploads were tiny and the product truly needed instant availability with p95 staying well inside budget.'",
        },
        difficulty: 2,
        position: 4,
      },
      {
        id: "m28-l01-q5",
        lessonId: "m28-l01",
        conceptId: "m28-c1",
        type: "short",
        prompt:
          "You are 35 minutes into a 40-minute interview. Your design is a single-region app with a precomputed home feed. The interviewer asks: 'What breaks at 10x traffic?' Write your closing answer: name what breaks first and why, what you would change, and what you would keep. Then state in one sentence how you would respond if the interviewer followed up about a technology you have never used.",
        rubric: [
          {
            id: "m28-l01-q5-r1",
            label: "Identifies a specific first bottleneck at 10x rather than saying 'it scales'",
            keywords: [
              ["first", "break", "breaks", "breakdown", "saturate", "saturates", "bottleneck"],
              ["queue", "queues", "cache", "caches", "shard", "shards", "database", "db", "fan out", "fanout", "inbox", "inboxes", "hot", "hot key", "replica", "replicas", "bandwidth", "storage", "writes", "lookups"],
            ],
          },
          {
            id: "m28-l01-q5-r2",
            label: "Says what would change and what would stay stable",
            keywords: [
              ["change", "changes", "shard", "shards", "sharding", "partition", "partitions", "region", "regions", "cells", "tier", "archive", "move", "add", "split"],
              ["keep", "keeps", "stays", "stay", "same", "unchanged", "remain", "remains", "contract", "contracts", "api", "api contracts"],
            ],
          },
          {
            id: "m28-l01-q5-r3",
            label: "Justifies the change with a number, threshold, or trigger",
            keywords: [
              ["10x", "10 times", "ten times", "10", "requests", "rps", "percent", "p95", "threshold", "trigger", "capacity", "bandwidth", "size", "lag", "exceeds"],
            ],
          },
          {
            id: "m28-l01-q5-r4",
            label: "Handles an unknown technology honestly with reasoning and verification",
            keywords: [
              ["unfamiliar", "never used", "not used", "do not know", "don t know", "new to me", "not my area", "not familiar"],
              ["reason", "first principles", "guarantee", "assume", "assumes", "assumption", "verify", "documentation", "docs", "benchmark", "ask", "learn", "what i do know"],
            ],
          },
        ],
        minLength: 80,
        passScore: 0.6,
        explanation: {
          correct:
            "A strong close names a concrete first limit (for example fan-out inbox shards, hot-key reads, or metadata batch lookups), explains why 10x makes it bind, says what you would change (such as partitioning inboxes, adding regions or cells, or moving to pull or ranked reads) and what stays stable (API contracts and ownership boundaries), and gives a trigger or number. For the unknown technology, it says what you do know, states an assumption, reasons from first principles, and says how you would verify it instead of bluffing.",
          concept:
            "Future scaling is a continuation of bottleneck reasoning, not a new design. Name what breaks, the change that removes the limit, and the parts of the design that remain stable so the evolution is believable rather than a rewrite.",
          production:
            "Architectures evolve by changing the component that saturates first while keeping contracts stable; that is why teams invest in explicit API boundaries, idempotent consumers, and partitioning keys that allow later sharding.",
          interview:
            "Keep it to four sentences: 'At 10x, fan-out inbox shards and metadata lookups go first, because writes per post grow with follower count. I would partition inboxes by user and push only to active followers, adding pull-on-read for the rest. The API contracts and ownership stay the same. I would start moving when fan-out lag exceeds 30 seconds or shard p99 passes 20 ms. As for the technology you mentioned, I have not used it in production; here is what it must guarantee and how I would verify it.'",
        },
        difficulty: 3,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Explain the system design interview framework to a peer who has memorised the fourteen steps as a rigid checklist and freezes when the interviewer interrupts or asks about something they do not know. Cover how the moves fit together, how you decide where the time goes, how you close with failures, security, and trade-offs, and what to do when you do not know something.",
      audience:
        "A peer preparing for their first system design interviews who can recite the fourteen steps but treats them as an equal-time script.",
      rubric: [
        {
          id: "m28-tb-r1",
          label: "Frames the fourteen moves as a flexible toolkit ordered by dependency and risk",
          keywords: [
            ["flexib", "flexible", "toolkit", "adapt", "adaptable", "not a script", "not a checklist", "map"],
            ["risk", "where", "depth", "time", "prioriti", "prioritise", "prioritize", "depend", "dependenc"],
          ],
        },
        {
          id: "m28-tb-r2",
          label: "Names the framing, design, and defence moves across the process",
          keywords: [
            ["clarify", "clarification", "requirements", "nfr", "nfrs", "estimate", "estimates", "estimation"],
            ["api", "data model", "architecture", "data flow", "write path", "read path", "bottleneck"],
            ["failure", "failures", "reliability", "security", "trade", "tradeoff", "tradeoffs", "trade off", "trade offs"],
          ],
        },
        {
          id: "m28-tb-r3",
          label: "Allocates time by risk and keeps the interviewer involved",
          keywords: [
            ["time", "minute", "minutes", "budget"],
            ["signpost", "check in", "check-in", "interviewer", "out loud", "say why", "pause", "communicat", "communicate"],
          ],
        },
        {
          id: "m28-tb-r4",
          label: "Closes with specific failure, security, and trade-off reasoning",
          keywords: [
            ["retry", "retries", "backoff", "jitter", "backlog", "queue", "queues", "down", "outage", "loss", "duplicate", "duplicates"],
            ["auth", "authn", "authentication", "authorization", "authorisation", "rate limit", "rate limits", "pii", "least privilege", "tenant", "tenants", "signature"],
            ["decision", "benefit", "cost", "revers", "reverse", "reversal"],
          ],
        },
        {
          id: "m28-tb-r5",
          label: "Handles not knowing honestly with first-principles reasoning and verification",
          keywords: [
            ["do not know", "don t know", "not know", "unfamiliar", "never used", "don t have", "not sure", "honest", "bluff"],
            ["assume", "assumes", "assumption", "assumptions", "first principles", "first principle", "verify", "documentation", "docs", "benchmark", "reason", "what i do know", "research"],
          ],
        },
      ],
      sampleAnswer:
        "The fourteen moves are a map, not a train track. They are: clarify the problem; functional requirements; non-functional requirements; scale assumptions; traffic and storage estimates; API contracts; data model; high-level architecture; data flow; bottlenecks; failures; security; trade-offs; and future scaling. Two ordering rules almost always hold: requirements and stated assumptions come before estimates, and the API and data model come before deep internals. After that the map is flexible — you spend depth where the risk is highest. In a forty-minute interview I would say my plan out loud, check in with the interviewer before each shift, and move minutes toward whatever this prompt makes risky.\n\nI would not give every move equal time. Scope gets about five minutes: prioritise three to five functional requirements, name what is out of scope, and write non-functional requirements as measurable targets, such as a p95 latency under a stated load. Estimates get a few minutes and exist only to expose bottlenecks; I show the formula and units, compute peak rather than average, and stop once a number changes a design decision. Then I put the critical API calls and entities on the board, draw the minimum architecture, and walk one critical write path and one read path end to end. From that flow I name the first bottleneck and the metric that would reveal it approaching — queue lag, hot-key latency, pool saturation — before users feel it.\n\nThe closing moves are where senior signal lives. For failures I ask what happens when each dependency is slow, down, or delivers duplicates, and I look for retry storms, queue backlog, and data loss; fixes include timeouts, capped retries with backoff and jitter, idempotent consumers, and durable writes before acknowledgement. For security I cover authentication and authorisation, rate limits and abuse controls, PII minimisation, and least privilege. Every big choice gets a trade-off sentence: decision, benefit, cost, and the signal that would make me reverse it. Technology names only appear when I can say what job they do and what they cost.\n\nWhen I do not know something, I do not bluff. I say what I do know, state the assumption I am making, reason from first principles about what the component must guarantee, and say how I would verify it — the official documentation, a benchmark, or a colleague who has run it. That keeps the conversation honest and gives the interviewer something real to evaluate.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "The fourteen moves are a map, not a train track: keep requirements before estimates and API before internals, then spend minutes where the risk is highest.",
        "Prioritise 3–5 functional requirements, make NFRs measurable, and estimate peak traffic with correct arithmetic only until a bottleneck appears.",
        "Walk one critical write path and one read path, then name the first bottleneck and the metric that would reveal it approaching.",
        "Close with failure modes, security controls, and trade-offs stated as decision, benefit, cost, and reversal signal — and say so out loud when you do not know.",
      ],
      interviewLine:
        "I will spend about five minutes getting scope, measurable NFRs, and scale assumptions agreed, then design the critical API and data model before the architecture, walk one write and one read path, and use the last third for bottlenecks, failures, security, and trade-offs — checking in with you before each shift.",
      furtherReading: [
        {
          title: "The System Design Primer",
          publisher: "Donne Martin (GitHub)",
          url: "https://github.com/donnemartin/system-design-primer",
          verifiedOn: "2026-12-25",
        },
        {
          title: "AWS Well-Architected Framework",
          publisher: "Amazon Web Services",
          url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Site Reliability Engineering: How Google Runs Production Systems",
          publisher: "Google",
          url: "https://sre.google/sre-book/table-of-contents/",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },

  // ---------------------------------------------------------------------------
  // m30-l01 — Final Architecture Assessment
  // ---------------------------------------------------------------------------
  {
    id: "m30-l01",
    moduleId: "m30",
    position: 1,
    title: "Final Architecture Assessment",
    objective:
      "Prepare for the separate final assessment by making and defending design-review decisions for an unfamiliar multi-tenant event-ticketing platform under a flash-sale spike, turning vague asks into measurable requirements, and knowing how twelve competencies are scored on a four-level rubric and how to act on the feedback.",
    estimatedMinutes: 60,
    difficulty: "advanced",
    kind: "standard",
    concepts: [
      {
        id: "m30-c1",
        moduleId: "m30",
        lessonId: "m30-l01",
        name: "Defensible decisions, not a correct stack",
        summary:
          "The final assessment is not a hunt for one blessed architecture. It scores a chain of decisions — each tied to a requirement, a mechanism, a cost, and a failure behaviour — across twelve competencies.",
        keyIdeas: [
          "Many architectures are valid: relational conditional updates, serialised per-event queues, or carefully designed durable leases can all be defended if an authoritative store actually enforces the no-oversell invariant.",
          "A defensible decision names the requirement it serves, the mechanism that enforces it, the cost it accepts, and the evidence that would change your mind.",
          "Technology names earn nothing by themselves; what earns credit is the job the component does, why it fits the access pattern, and what can go wrong.",
          "The final assessment scores twelve competencies: clarification, requirements, estimation, API, database, architecture, scalability, reliability, security, cost awareness, trade-offs, and communication.",
          "Each competency is rated on a four-level rubric — Emerging (25–49%), Developing (50–69%), Strong (70–84%), Exemplary (85–100%) — with 'Not evidenced' below 25% when evidence is too thin to earn a level; the report is a diagnostic map for your next practice, not a verdict.",
        ],
        recall: {
          prompt:
            "What makes a design decision 'defensible' in a system design review, and why is there no single correct stack for a ticketing platform?",
          rubric: [
            {
              id: "m30-c1-r1",
              label: "Names requirement, mechanism, cost, and evidence or reversal as parts of a defensible decision",
              keywords: [
                ["requirement", "requirements", "constraint", "constraints", "invariant"],
                ["mechanism", "enforce", "enforces", "guarantee", "guarantees", "atomic", "conditional", "unique", "transaction"],
                ["cost", "costs", "tradeoff", "trade off", "downside", "price", "latency", "complexity"],
                ["evidence", "signal", "reverse", "reversal", "verify", "measure", "metric", "change your mind"],
              ],
            },
            {
              id: "m30-c1-r2",
              label: "Acknowledges that multiple architectures can be valid",
              keywords: [
                ["multiple", "several", "more than one", "different", "various", "valid", "not one", "no single", "depends", "alternative", "alternatives"],
              ],
            },
            {
              id: "m30-c1-r3",
              label: "Grounds correctness in an authoritative invariant rather than a specific product",
              keywords: [
                ["invariant", "oversell", "overselling", "no double", "at most one", "authoritative", "source of truth", "atomic", "unique", "conditional", "consistency", "consistent", "single writer", "single-writer"],
              ],
            },
          ],
        },
      },
      {
        id: "m30-c2",
        moduleId: "m30",
        lessonId: "m30-l01",
        name: "No overselling: holds, atomic reservation, payment, and reconciliation",
        summary:
          "Correctness under a flash sale comes from an explicit seat state machine, one atomic authoritative decision per hold, safe hold expiry, and a payment-to-ticket chain that stays idempotent from intent through reconciliation.",
        keyIdeas: [
          "Seat states: AVAILABLE to HELD (held_by, expires_at) to SOLD, with HELD back to AVAILABLE only when a hold expires unpaid; every transition is guarded in the authoritative store for that event's inventory.",
          "One atomic decision per seat: a conditional update that checks affected rows, a row lock in a short transaction, a unique constraint on active holds, or a single-writer queue per event — with sorted seat ids in multi-seat transactions to avoid deadlocks.",
          "Expiry is part of correctness: compare and reclaim expired holds using the database clock inside the next hold or confirm operation; a background sweeper is housekeeping, not the mechanism that prevents double-holding.",
          "Waiting rooms shape traffic but do not allocate inventory: admit fans at the rate checkout can sustain (Little's law: concurrency = throughput × time per checkout) with signed, expiring admission tokens.",
          "Payments are at-least-once: idempotency keys on payment intents, signature-verified and deduplicated webhooks, authorisation recorded on the hold before expiry, a guarded hold-to-sold transition before issuing one ticket per seat, and reconciliation against provider settlements.",
          "Overselling versus availability is an explicit trade-off: refusing a hold briefly during a failover is usually better than accepting holds on two writers that cannot see each other.",
        ],
        recall: {
          prompt:
            "Two fans click the same seat at the same instant during a flash sale. Describe the seat state machine and the mechanism that prevents both from receiving a valid hold, then explain what happens if the payment webhook arrives after the hold expires.",
          rubric: [
            {
              id: "m30-c2-r1",
              label: "Describes seat states and transitions including expiry",
              keywords: [
                ["available"],
                ["held", "hold", "holds", "reserved", "reservation"],
                ["sold", "paid", "confirmed"],
                ["expire", "expires", "expired", "expiry", "expiration", "ttl", "timeout"],
              ],
            },
            {
              id: "m30-c2-r2",
              label: "Names an atomic, authoritative hold mechanism",
              keywords: [
                ["atomic", "atomically"],
                ["conditional", "compare and set", "cas", "affected", "row count", "unique", "row lock", "for update", "serial", "single writer", "single-writer", "transaction", "constraint", "constraints"],
              ],
            },
            {
              id: "m30-c2-r3",
              label: "Uses the database clock and atomic reclamation for expiry",
              keywords: [
                ["database clock", "db clock", "database time", "server time", "authoritative clock", "now()", "now"],
                ["reclaim", "reclaimed", "reclaimable", "reuse", "reused", "atomic", "expire", "expires", "expired", "expiry"],
              ],
            },
            {
              id: "m30-c2-r4",
              label: "Handles a late payment webhook safely with re-check, compensation or reconciliation",
              keywords: [
                ["webhook", "webhooks", "callback", "payment provider", "provider", "settlement"],
                ["refund", "refunds", "void", "voids", "reverse", "re-acquire", "reacquire", "compensate", "compensation", "reconcil", "reconciliation", "idempotent", "idempotency", "confirm", "guarded"],
              ],
            },
          ],
        },
      },
      {
        id: "m30-c3",
        moduleId: "m30",
        lessonId: "m30-l01",
        name: "Measurable requirements and prioritisation under constraints",
        summary:
          "Turn the brief's numbers and adjectives into testable requirements, rank what matters under flash-sale constraints, and estimate only far enough to see which resource saturates first.",
        keyIdeas: [
          "A measurable requirement names a metric, a target, a scope, and the load or condition: 'browse p95 under 300 ms in the venue's region at 60,000 concurrent users', not 'fast seat maps'.",
          "The brief's real constraints: 2M registered users; 60,000 concurrent fans for a popular event; 20,000 seats sold out in about 5 minutes; 99.99% browse availability; no double sale and no duplicate ticket; acceptable latency in each venue's region.",
          "Separate the stale-tolerant read path (browse and indicative seat maps) from the correctness-critical write path (hold, pay, issue, scan); they deserve different consistency and availability targets.",
          "Estimate the burst, not only the average: 60,000 fans polling every 2 seconds is 30,000 reads/s, while 20,000 seats in 300 seconds is about 67 sales/s on average — the read burst and inventory contention bind long before storage.",
          "Size admission with Little's law so the waiting room admits at the checkout rate the system can sustain, not at the arrival rate.",
          "Multi-tenancy is a requirement, not a deployment detail: tenant-scoped authorisation, per-tenant quotas, and isolated queues stop one venue's flash sale from starving every other tenant.",
        ],
        recall: {
          prompt:
            "Rewrite this ask into measurable requirements and name the two resources most likely to saturate first: 'Seat maps must feel instant, nothing may ever be sold twice, and the site must never go down during a popular on-sale.'",
          rubric: [
            {
              id: "m30-c3-r1",
              label: "Produces measurable NFRs with metric, target, and condition",
              keywords: [
                ["p95", "p99", "percentile", "latency", "milliseconds", "ms"],
                ["99.99", "99 99", "99.9", "four nines", "availability", "slo", "target", "under", "budget"],
              ],
            },
            {
              id: "m30-c3-r2",
              label: "Names no double sale or duplicate ticket as a correctness invariant",
              keywords: [
                ["double", "twice", "oversell", "overselling", "oversold", "duplicate", "at most once", "exactly once", "no seat sold twice", "valid ticket", "one ticket", "one valid ticket"],
              ],
            },
            {
              id: "m30-c3-r3",
              label: "Separates the stale-tolerant read path from the strongly consistent write path",
              keywords: [
                ["read", "reads", "browse", "browsing", "cache", "cached", "cdn", "snapshot", "seat map", "stale"],
                ["write", "writes", "hold", "holds", "inventory", "atomic", "authoritative", "consistent", "consistency", "transaction"],
              ],
            },
            {
              id: "m30-c3-r4",
              label: "Names plausible first bottlenecks such as the seat-map read burst, inventory contention, or checkout capacity",
              keywords: [
                ["read burst", "thundering herd", "poll", "polling", "contention", "hot row", "hot rows", "inventory", "checkout", "admission", "waiting room", "queue", "queues", "concurrent", "lock", "database", "seat map read"],
              ],
            },
          ],
        },
      },
    ],
    prerequisites: ["m28-l01", "m09-l01", "m14-l01", "m18-l01"],
    problem: {
      title: "10:00:00 — twenty thousand seats, sixty thousand fans, five minutes",
      scenario:
        "You are the reviewing architect for a multi-tenant event-ticketing platform. Venues and promoters run their own events, seat maps, staff, and payouts on shared infrastructure. A stadium tenant has an on-sale at 10:00:00: 20,000 seats, 60,000 fans expected to be waiting when the sale opens, and a sellout expected within 5 minutes. The product brief says event pages must stay up while fans are buying; browse availability target is 99.99%; no seat may be sold to two fans and no fan may receive two valid tickets for one seat; payment must never double-charge; fans in the venue's region expect page loads under 300 ms at p95; venue staff scan QR tickets at the gate, sometimes on flaky cellular. You have 45 minutes to produce a design and defend it.",
      prediction: {
        prompt:
          "Which approach gives the strongest first version of the hold-and-purchase design?",
        options: [
          {
            id: "a",
            text: "Keep temporary holds in a single Redis instance with TTLs and no durable log, decrement a cached seat counter, and write the sale to the database only when payment succeeds.",
          },
          {
            id: "b",
            text: "Show cached, slightly stale seat maps; admit fans through a waiting room matched to checkout capacity; decide every hold with one atomic, authoritative operation in the store that owns the event's inventory; and make payment confirmation, ticket issuance, and reconciliation idempotent.",
          },
          {
            id: "c",
            text: "Route all 60,000 fans straight to the primary database and disable caching so every fan always sees exact seat availability; scale by adding read replicas and client retries.",
          },
          {
            id: "d",
            text: "Let fans reserve seats optimistically in their browser, collect payment, and reconcile conflicts afterwards by refunding whoever lost the seat.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "Option B separates the stale-tolerant read path from the correctness-critical write path, controls the burst at admission, and makes the hold, confirm, and ticket chain idempotent and authoritative. Option A puts the no-oversell invariant in an ephemeral cache: failover or eviction can lose holds and counters, so two fans can buy one seat. Option C turns 60,000 clients into a retrying thundering herd against the write path that must stay authoritative, while read replicas do not help seat writes and would show stale holds. Option D knowingly oversells and converts a correctness failure into refunds and angry fans, which violates the stated requirement. There is more than one valid version of option B — conditional updates, serialised per-event writes, or durable leases with fencing — but every valid version keeps one authoritative decider per seat.",
      },
    },
    concept: {
      heading: "Design review on a flash-sale ticketing platform",
      plain:
        "An event-ticketing platform looks simple from the outside: show events, pick seats, pay, show a QR code at the gate. Under a flash sale it becomes a compact tour of the hardest ideas in system design. Multi-tenancy adds isolation and noisy-neighbour problems. A flash sale adds an extreme burst — 60,000 fans arriving at one second for 20,000 seats — that saturates whatever is hot, not whatever is biggest. Seat inventory adds a hard correctness invariant: at most one winner per seat, at most one valid ticket per sold seat, and no double charge. Payments add a dependency that is slow, may time out, and will deliver webhooks more than once. The final assessment drops you into an unfamiliar problem like this one and asks for a design review, not a recitation. No single stack earns full marks. What earns marks is a chain of decisions you can defend: here is the requirement, here is the mechanism that enforces it, here is the cost I accept, here is how I would detect it failing, and here is what would make me change my mind. This lesson mirrors the twelve competencies the separate final assessment scores, so treat it as rehearsal: make the decisions in the interaction, compare them with the expert note, then write your own review under time pressure in the practice.",
      analogy:
        "Picture a coat check with 20,000 numbered tags. Many people can photograph the board that shows which tags are free, and a two-second-old photo is fine. But a tag can only be handed out by one clerk who owns that rack: when two people ask for tag 47, one clerk's 'taken' decision settles it. The line outside is admission control, the claim stub is a temporary hold with an expiry, the cashier is payment, and exchanging the stub for a cloakroom ticket is ticket issuance. A second rack in another building cannot hand out the same tag without a way to agree with the first, which is why 'just add replicas' is not a consistency strategy.",
      definition:
        "A temporary hold is an atomic, time-bounded reservation that gives exactly one checkout attempt the exclusive right to buy specific seats; it is granted and released by the single authoritative store for those seats, expires on that store's clock if payment does not complete, and is converted to a sale only by a guarded, idempotent transition.",
      example:
        "A conditional update in a relational database that owns the event's inventory. Each seat row has (event_id, seat_id, status, hold_id, hold_expires_at). To hold seats, the transaction runs: UPDATE seats SET status = 'held', hold_id = $hold, hold_expires_at = now() + interval '7 minutes' WHERE event_id = $event AND seat_id = $seat AND (status = 'available' OR (status = 'held' AND hold_expires_at <= now())); and accepts the hold only if the affected-row count equals the number of seats requested. Under READ COMMITTED, two concurrent updates of the same row serialise on the row lock, and the second re-evaluates its predicate against the committed row. When seat 12A is already held and unexpired, the second update affects zero rows and the fan gets a clean 'seat unavailable, pick another' response. Multi-seat orders update seat ids in sorted order to avoid deadlocks, or are serialised per event. Expired holds are reclaimable by the next update; a background sweeper only tidies dashboards and caches. The same state machine can be implemented with SELECT ... FOR UPDATE, a unique constraint on active holds, or a single-writer queue per event. The invariant, not the syntax, is what matters.",
      blocks: [
        {
          title: "From brief to measurable requirements",
          body:
            "Vague ask to measurable requirement:\n• 'Seat maps must feel instant' becomes: p95 seat-map snapshot response under 300 ms in the venue's region at 60,000 concurrent users; displayed availability may be stale by up to a few seconds and is labelled indicative.\n• 'The site must never go down' becomes: event browsing at 99.99% monthly availability measured at the edge (about 4.3 minutes of downtime in a 30-day month), with the write path allowed to degrade to a waiting room without failing browse.\n• 'Nothing sold twice' becomes: for every seat, at most one SOLD ticket and at most one active hold at any instant; zero reconciliation mismatches; verified by concurrent-hold tests and a continuous invariant check.\n• 'No double charge' becomes: one captured payment per order; idempotent payment intents and webhook handling; late or duplicate webhooks converge to the same state.\n• 'Sell out in 5 minutes' becomes: sustained checkout of 20,000 seats ÷ 300 s ≈ 67 seats/s on average, with bursts; admission is sized to checkout capacity, not to arrivals.\n• 'Fast at the gate' becomes: QR validation p95 under 500 ms online, with signed offline-verifiable tickets for flaky cellular and idempotent first-scan admission.\nPrioritise for the first release: browse, hold, pay, ticket and scan, plus tenant-scoped admin. Defer: dynamic pricing, resale, seat upgrades, and recommendations.",
        },
        {
          title: "The seat state machine and where the atomic decision lives",
          body:
            "States: AVAILABLE → HELD(hold_id, expires_at) → SOLD(order_id, ticket_id); HELD → AVAILABLE only by expiry when no successful payment is recorded. Every transition is a guarded write in the store that owns the event's inventory.\nOptions, all defensible when they enforce the invariant:\n• Conditional update or row lock in a relational database (one row per seat, one transaction per order). Simple, strongly consistent, easy to audit. The hot event's inventory writes serialise on a small set of rows, which is fine at tens to a few hundred writes per second if the read burst is kept away from the primary.\n• Unique constraint on an active hold row per (event_id, seat_id). Elegant for expiry, because the constraint itself makes two active claims impossible; reclamation and release need slightly more careful transaction design.\n• Serialised single-writer per event (a queue partition or actor keyed by event_id). Makes ordering and fairness explicit and bounds concurrency; the partition becomes a throughput ceiling and needs fast failover with fencing so two writers never coexist.\n• Durable cache leases with fencing tokens. Fast, but only defensible if the lease store is durable (for example a replicated log), the database remains the final authority for SOLD, and stale lease holders are fenced out.\nNot acceptable: an ephemeral cache as the only authority for holds or counters, check-then-act across separate requests, or lock-free writes that can overwrite a committed hold.\nExpiry: compute and compare expiry with the store's clock; let the next hold or confirm reclaim expired state atomically; keep holds short enough to recycle inventory (for example 5–8 minutes) but long enough for checkout. If payment authorisation succeeds before expiry, record that on the hold so expiry cannot reclaim a paid seat while the webhook is still in flight.",
        },
        {
          title: "Payment, ticket issuance, and reconciliation",
          body:
            "1. Checkout start: the client or server generates one idempotency key per checkout attempt; creating the payment intent and the hold are bound to that key. Retries return the original intent instead of creating a second charge.\n2. Authorise or capture while the hold is valid. Record the provider's payment reference on the hold as soon as authorisation succeeds; do not wait for the webhook to make a paid hold un-reclaimable.\n3. Webhook or reconciliation confirms: verify the provider's signature, deduplicate by provider event id, then run one guarded transition — hold to SOLD only if the hold still belongs to this order and is unexpired or already authorised. The same transaction issues the ticket and writes an outbox event for email or SMS delivery.\n4. One valid ticket per seat: a unique constraint on (event_id, seat_id) for active tickets; re-issuing returns the same ticket rather than a second one. The QR payload is a signed token (ticket id, event id, nonce) so scanners can verify authenticity; the first successful scan atomically flips the ticket to USED, and repeat scans return 'already used'.\n5. Late webhook: if payment settles after the hold was reclaimed and the seat is gone, do not take the seat from the new holder; issue a compensating refund or void and notify the fan. If the seat is still free, re-acquire it for the same order idempotently.\n6. Reconciliation: a scheduled and on-demand job compares the provider's settlement list with orders, payments, holds, seat states, and tickets. Invariants it checks: every captured payment maps to at most one order; every SOLD seat has exactly one ticket; every ticket maps to a captured payment; no seat has two active holds. Any mismatch is an incident signal with a count that should be zero.",
        },
        {
          title: "Multi-tenancy and regional latency: the quiet requirements",
          body:
            "Tenants are venues and promoters that share the platform but must never see or affect each other's data or capacity. Enforce tenant_id and role scoping on every query, cache key, queue, and token; use row-level security or repository-level guards as defence in depth; give each tenant its own API credentials; and apply per-tenant quotas, rate limits, and queue partitions so one arena's on-sale cannot starve a community theatre's checkout. Payment credentials and payouts are per tenant, and venue staff get least-privilege roles (scanner, box office, manager). Keep the platform out of card-data scope by using provider-hosted fields or tokenisation. For regional latency, home each event's inventory in a region and route fans there. Accepting one cross-region round trip for fans far from the venue is usually better than active-active writes that can double-sell. Browse, static assets, and signed tickets can live at the edge and in every region. Reversal signal: if cross-region checkout latency for a large international audience breaches the target, add regional read replicas and edge waiting rooms first, then consider regional cells with every event pinned to one home cell.",
        },
        {
          title: "How the final assessment scores you: twelve competencies, four levels",
          body:
            "The separate final assessment is a timed design of an unfamiliar system, scored across twelve competencies taken from the phases you have practised all course:\n1. Problem clarification — asks questions that change the design and states scope.\n2. Requirements identification — prioritises functional requirements and writes measurable NFRs.\n3. Capacity estimation — states assumptions and computes peak traffic and storage with correct arithmetic to expose bottlenecks.\n4. API design — defines resource-oriented contracts, status codes, pagination, and idempotency for critical writes.\n5. Database design — models entities, keys, relationships, indexes, and constraints that fit the access patterns.\n6. Architecture quality — proposes a coherent high-level architecture with clear component responsibilities and a critical data flow.\n7. Scalability — identifies bottlenecks, scales the right tier, and reasons about partitions and hot keys.\n8. Reliability — handles dependency failure, retries, queues, and data loss with timeouts, backoff, idempotency, and recovery.\n9. Security — covers authentication, authorisation, abuse limits, PII, and least privilege.\n10. Cost awareness — connects design choices to infrastructure and operational cost and avoids over-engineering.\n11. Trade-off reasoning — states decision, benefit, cost, and reversal signal, and compares alternatives.\n12. Communication — signposts the discussion, keeps the interviewer involved, and explains technology choices by purpose.\nEach competency receives one of four levels, with 'Not evidenced' (level 0) when your evidence stays below 25% and cannot earn a level:\n• Emerging (1, 25–49%): the competency is attempted, but key ideas are missing or some claims are incorrect.\n• Developing (2, 50–69%): covers the core idea with gaps — for example an estimate without a bottleneck, or failures mentioned without a recovery mechanism.\n• Strong (3, 70–84%): correct, specific, and tied to the system's constraints, with assumptions stated.\n• Exemplary (4, 85–100%): anticipates second-order effects, quantifies where it matters, compares alternatives, and names the evidence that would change the decision.\nUsing the feedback: read the report by competency, not just by total. Fix the lowest levels that block several others first — estimation gaps usually weaken scalability and cost too, and communication gaps can suppress competencies you actually understood. For each competency below Strong, revisit the matching lesson and case-study stage (requirements → m02; estimation → m03; API → m05; database → m07–m09; scalability → m11–m12; reliability → m14–m15; security → m18; cost and trade-offs → m20; communication → m28), then redo this lesson's practice with a 40-minute timer. When you attempt an assessment again, look for evidence that the missing ideas now appear without notes; spacing attempts matters more than repeating them back to back.",
        },
      ],
      diagram: {
        kind: "compare",
        title: "Two paths, two consistency targets",
        caption:
          "Under a flash sale, keep the stale-tolerant read path fast and available while the correctness-critical write path stays small, serialised where necessary, and guarded at every transition.",
        alt: "Left: browse and seat-map read path uses CDN, cached snapshots, waiting-room admission, and graceful degradation. Right: hold, payment, and ticket write path uses one authoritative per-event store, atomic conditional updates, hold expiry with the database clock, idempotent payment and webhooks, one valid ticket per seat, and reconciliation.",
        left: {
          title: "Read path — stale by seconds is fine",
          items: [
            "Event pages, images, and seat-map snapshots served from CDN and cache; availability is labelled indicative",
            "Snapshots carry a version or short TTL; the hold step re-validates against the authoritative store",
            "Waiting room admits fans at checkout capacity with signed, expiring tokens",
            "Read-only browsing keeps working from cache even while the write path is degraded or paused",
            "Isolated per tenant and per event so one on-sale cannot take down browsing for everyone",
          ],
        },
        right: {
          title: "Write path — correctness first",
          items: [
            "One authoritative store and decider per event's seat inventory",
            "Atomic conditional update, row lock, unique active-hold constraint, or single-writer queue per event",
            "Hold carries a database-clock expiry; expired holds are reclaimed atomically by the next operation",
            "Idempotent payment intent; signature-verified, deduplicated webhooks; guarded hold-to-sold transition before issuing tickets",
            "One active ticket per seat with a signed QR; the first scan flips it to USED atomically; reconciliation keeps mismatches at zero",
          ],
        },
      },
    },
    interaction: {
      kind: "decision",
      title: "Design review: what belongs in the on-sale architecture?",
      description:
        "Choose the moves that keep browse available and seat inventory correct when 60,000 fans arrive for 20,000 seats.",
      config: m30Decision,
      objective:
        "Earn at least 70% of the 11 positive points without selecting a harmful move.",
    },
    worked: {
      title: "A 45-minute review of the 10:00:00 on-sale",
      scenario:
        "A venue tenant's stadium on-sale starts in three days: 20,000 seats, 60,000 fans expected at 10:00:00, and a sellout expected in about 5 minutes. The platform is multi-tenant, the 99.99% browse target is contractual, and the business rule is simple: one seat, one buyer, one valid ticket, one charge. Walk through the review decisions you would present, in the order you would present them.",
      steps: [
        {
          decision:
            "Agree the priority functional requirements and write the NFRs as measurable statements before drawing anything. Then compute the burst.",
          why:
            "Functional priorities: browse events and seat maps; hold seats; pay; issue and scan QR tickets; administer events and staff per tenant. NFRs: browse at 99.99% monthly availability measured at the edge; p95 seat-map response under 300 ms in the venue's region at 60,000 concurrent users; zero double sales, zero duplicate tickets, zero double charges; p95 QR validation under 500 ms online with an offline-verifiable fallback; per-tenant isolation of data and capacity. Estimate: 60,000 fans refreshing a seat map every 2 seconds means 60,000 ÷ 2 = 30,000 requests/s at the top of the hour. The sale itself is 20,000 seats ÷ 300 s ≈ 67 seats/s on average, and if 20% of fans click hold within the first minute that is 12,000 ÷ 60 = 200 hold attempts/s, with shorter multi-second bursts several times higher. If a checkout occupies a slot for about 90 seconds and the platform can sustain 150 checkouts/s, Little's law gives 150 × 90 = 13,500 concurrent checkouts as the safe steady state — so admission should be roughly 150 users/s, not 60,000 at once.",
          tradeoff:
            "These are assumptions, not predictions: the product owner can correct the polling interval, the click-through share, or the hold duration. Saying them out loud turns a guess into a shared model. Storage is small — 20,000 seat rows per event — so capacity effort belongs on reads, contention, and admission, not database size.",
        },
        {
          decision:
            "Put a waiting room in front of the seat map, admit fans at about the checkout rate, and serve event pages plus versioned, short-TTL seat-map snapshots from CDN and cache. Label availability as indicative.",
          why:
            "The waiting room removes the 30,000 reads/s thundering herd from the primary and converts arrivals into a controlled stream; the cached seat map absorbs most of what remains. Admit with signed tokens that expire in minutes and are scoped to event and tenant; pause admission automatically when checkout latency or error rate rises. The hold operation is the only place where seat availability must be exact, so stale snapshots do not threaten correctness: a fan who sees a just-taken seat as free simply gets 'seat unavailable, please choose another' from the hold call. Queue and cache keys are namespaced by tenant_id and event_id, and each tenant gets its own admission quota, so the stadium's spike cannot consume the platform's capacity for other tenants.",
          tradeoff:
            "A waiting room adds visible queueing and needs fair ordering, or fans perceive the sale as rigged; tokens that are not signed or do not expire can be shared or replayed to bypass the queue. Serving snapshots from cache trades a few seconds of stale seat availability for an order-of-magnitude reduction in database reads and a browse path that stays up even while holds are paused. Reversal signal: if seat-map read load after caching stays below about 20% of database capacity and hold conflicts are negligible, the waiting room can be relaxed; if hold conflict rate climbs, admission is too loose.",
        },
        {
          decision:
            "Give each event's seat inventory one authoritative relational store and one atomic hold step: a transaction that updates the requested seat rows in sorted order with a conditional predicate, accepts only when the affected-row count equals the seats requested, and sets a 7-minute expiry.",
          why:
            "This is the no-oversell invariant. Two fans clicking seat 12A at the same instant produce two updates on the same row; the row lock serialises them, the second update re-evaluates its predicate against the committed row, affects zero rows, and returns a clean conflict. The predicate accepts a seat only if it is available or held with hold_expires_at at or before the database's now(); sorted seat ids avoid deadlocks for multi-seat orders. A per-event partition or a single-writer queue per event would be an equally valid way to serialise if write volume outgrew one primary. Expired holds need no cron to become reclaimable: the next conditional update can take an expired hold atomically, and a background sweeper only cleans dashboards and caches. Check-then-act in application code, optimistic UI without a gate, or holding a database lock while the fan thinks are all ruled out.",
          tradeoff:
            "Serialising per-seat writes limits hold throughput per event to what one authoritative database or partition can commit — comfortably above the roughly 67–200 writes/s this sale needs, but a ceiling at extreme scale. Independent single-writer shards per seat section add parallelism at the cost of multi-seat orders spanning shards. Refusing a hold for a few seconds during a database failover is the deliberate choice: briefly unavailable beats two primaries each selling seat 12A. Reversal signal: if inventory write p99 approaches the commit budget or failover exceeds the browse error budget, split inventory by seat section with single-writer ownership per section.",
        },
        {
          decision:
            "Create one payment intent per checkout attempt with an idempotency key; record authorisation on the hold immediately; confirm through a verified, deduplicated webhook or provider query and a guarded hold-to-sold transaction that issues exactly one ticket; sign QR payloads; reconcile continuously.",
          why:
            "Payments are a remote side effect that can time out after succeeding, so retries must be keyed and safe. Webhooks arrive at least once and after arbitrary delays, so the hold's expiry decision cannot depend on the webhook arriving in time: recording authorisation synchronously closes the window where a paid seat is resold. In the confirm transaction, the hold becomes SOLD only if it belongs to this order and is either unexpired or already authorised; the ticket insert is protected by a unique constraint on (event_id, seat_id), so two racing webhook deliveries cannot create two tickets. An outbox row in the same transaction prevents the gap where the sale commits but the ticket email or fulfilment event is lost. QR tokens are signed so scanners can verify them offline; the first successful scan atomically flips the ticket to USED and repeat scans report 'already used'. Reconciliation compares provider settlements, orders, holds, seats, and tickets, and its mismatch count should be zero.",
          tradeoff:
            "Recording authorisation adds a synchronous dependency on the payment provider during checkout, so a provider outage blocks new holds from being paid; mitigate with timeouts, a circuit breaker, and pausing admission rather than accepting payments you cannot record. If a payment settles after its hold expired and the seat was sold to someone else, keep the new buyer's seat and compensate the late payer with a void or refund; taking the seat back would break the first buyer's confirmed ticket. Reversal signal: if late-settlement compensations exceed an agreed threshold such as 0.1% of orders, extend the hold-to-payment flow or authorise only at the start of a shorter checkout.",
        },
        {
          decision:
            "Close with the most dangerous failure scenarios, tenant and abuse controls, cost drivers, and the first changes at 10x — each stated as a testable claim.",
          why:
            "Failure scenarios: (1) payment webhook outage or delay — authorisation is already recorded, confirmation waits, reconciliation pulls provider state, and no paid seat is resold; (2) cache or CDN outage — browse degrades to origin with tighter admission while holds continue on the database; (3) database primary failover — one fenced primary per event, holds paused and admission throttled for the failover window, never two writers. Security: tenant-scoped authorisation with row-level guards, per-tenant quotas, least-privilege staff roles (scanner versus box office), bot and abuse controls on hold and checkout endpoints, rate limits per account and device, card data kept in provider-hosted fields so the platform stays out of PCI scope, signed and expiring QR and admission tokens, and audit logs for staff overrides. Cost: the dominant spend is headroom for 60,000-user spikes and redundant infrastructure that idles between on-sales, so the cost lever is shared multi-tenant cells with cached reads and scheduled capacity for known on-sales. At 10x: partition inventory by event and seat section, home events to regional cells with local read replicas and edge waiting rooms, and let scanners validate signed tickets offline with idempotent first-scan sync.",
          tradeoff:
            "Each safeguard has a cost. A waiting room costs conversion and needs careful fairness; per-event single writers cost some availability during failover; provider-hosted payment fields cost checkout customisation; reconciliation costs engineering time and delayed notifications. The defensible position is not 'every safeguard at any cost' but 'these safeguards protect the invariants the business said it will not break, and here is what I would relax first if cost or latency pressure grew' — for example, relaxing snapshot freshness from 2 seconds to 10 seconds long before relaxing admission or hold authoritativeness.",
        },
      ],
      takeaway:
        "Notice the order: measurable requirements and one estimate first, then a stale-tolerant read path and admission, then the one authoritative hold, then the idempotent money-and-ticket chain, and only then the long tail of failures, security, cost, and 10x evolution. At every step the justification is a requirement and an invariant, not a product name. That is what 'defensible decisions' means, and why several different stacks could receive the same Exemplary ratings.",
    },
    practice: {
      title: "Decision memo: a new arena tenant with flaky cellular at the gate",
      prompt:
        "A new arena tenant joins the platform. They have 18,000 seats, an on-sale in three days expected to draw 50,000 concurrent fans and sell out in about 4 minutes, and gate scanners running on flaky cellular. Browse has the same 99.99% target as the rest of the platform, no seat may be sold twice, no duplicate ticket may be valid, and no card may be charged twice. Write a decision memo of about 500 words that a staff engineer could challenge in a design review. Include: (1) five measurable requirements; (2) one estimate that exposes a bottleneck, with arithmetic; (3) your decision for the hold mechanism and why it enforces the no-oversell invariant; (4) how payment confirmation and ticket issuance stay correct if the payment webhook arrives 20 minutes late; (5) how QR validation works with flaky connectivity; (6) two multi-tenant or security controls; (7) the first failure you expect under load and the metric that detects it; and (8) one decision you would reverse, with the signal that would change your mind.",
      hints: [
        "Start with the invariant, not the components: for one seat, list every way two people could both end up with a valid ticket (two holds granted, a hold reclaimed after payment, a webhook processed twice, a ticket re-issued at the gate). Then pick the single mechanism that makes each case impossible or detected.",
        "For the estimate, keep it small and exact: 50,000 fans refreshing every 2 seconds is 25,000 seat-map reads/s; 18,000 seats ÷ 240 s = 75 sales/s on average; at 150 checkouts/s with a 90-second checkout, Little's law gives 150 × 90 = 13,500 concurrent checkouts. Say which of these binds first and what you do about it.",
        "For flaky cellular, separate two questions: how a scanner knows a QR is genuine offline (a signed token verified with the event's public key) and how the system stops the same ticket entering twice when connectivity returns (atomic first-scan state on the server, idempotent sync, and a local record on each device). Name the residual risk under split connectivity instead of pretending it does not exist.",
      ],
      checklist: [
        "Five measurable requirements with metric, target, and condition or scope.",
        "At least one estimate with formula, units, and a stated bottleneck implication.",
        "A named authoritative hold mechanism that guarantees at most one active hold per seat and handles expiry.",
        "A payment-to-ticket flow that survives late, duplicate, or lost webhooks without double issue or double charge.",
        "Signed QR validation for offline scanning plus an idempotent first-scan rule and its residual risk.",
        "At least two tenant-isolation or security controls.",
        "A first failure with a detection metric, and one reversal decision with an explicit signal.",
      ],
      modelAnswer:
        "Requirements.\nR1 (browse): event and seat-map browsing at 99.99% monthly availability measured at the edge, p95 under 300 ms in the arena's region at 50,000 concurrent fans; seat availability on the map may be stale by up to 5 seconds and is labelled indicative.\nR2 (no oversell): at any instant each seat has at most one active hold and at most one SOLD ticket; zero oversell events.\nR3 (payment): at most one captured charge per order, and every captured payment maps to exactly one order.\nR4 (tickets): each SOLD seat has exactly one valid ticket, and a ticket admits its holder once, with p95 scan-to-result under 500 ms when online.\nR5 (tenancy and abuse): a tenant's events, inventory, staff, and payouts are readable and writable only by that tenant's authorised roles, and one tenant's on-sale cannot consume another tenant's admission or checkout capacity.\nDeferred: resale, dynamic pricing, seat upgrades.\n\nEstimate.\n50,000 fans refreshing every 2 seconds produce 25,000 seat-map reads/s at 10:00:00, which must not reach the inventory database. The sale itself is 18,000 seats ÷ 240 s = 75 seats/s averaged over four minutes. At 150 checkouts/s with an average 90-second checkout, Little's law gives 150 × 90 = 13,500 concurrent checkouts as the safe figure. First bottleneck: the seat-map read burst and contention on hot inventory rows, not storage — 18,000 seat rows is tiny.\n\nDecisions.\n1. Read path and admission. Serve event pages and versioned seat-map snapshots from CDN and cache with a 2–5 second TTL, and key every cache and queue entry by tenant and event. Put a waiting room in front of the seat map for the on-sale, admitting about 150 fans/s via signed, three-minute admission tokens, with a separate quota for this tenant and a pause switch if checkout latency rises. If the cache fails, tighter admission keeps the origin alive.\n2. Hold. Each event's inventory has one authoritative relational store. A hold is a single transaction that updates the requested seat rows in sorted order: set status to held, hold_id, and hold_expires_at to now() plus seven minutes, where the seat is available or held with hold_expires_at at or before the database's now(). It is accepted only if the affected-row count equals the seats requested. Two fans clicking 12A serialise on the row; the second affects zero rows and receives a clean conflict response. Expired holds are reclaimed atomically by the next hold; a sweeper only tidies caches. Row locks, a unique active-hold constraint, or a single-writer queue per event would be equally acceptable; an ephemeral cache as the authority would not.\n3. Payment and tickets. One idempotency key per checkout creates the payment intent. On authorisation, the server records the provider reference on the hold in the same store, so expiry cannot reclaim an authorised seat even if the webhook is late. Webhooks are signature-verified and deduplicated by provider event id; confirmation runs one guarded transaction that moves the hold to SOLD (only for its own order, and only if unexpired or already authorised), inserts one ticket protected by a unique (event_id, seat_id) constraint, and enqueues a TicketIssued outbox event. If the webhook arrives 20 minutes late, reconciliation has already polled the provider and confirmed the order; if the hold had expired unpaid and the seat was resold, the fan is refunded or voided and never takes the new holder's seat.\n4. Gate scanning on flaky cellular. Each QR is a signed token (ticket id, event id, nonce) that a scanner verifies offline with the event's public key, so a forged or edited code fails without connectivity. Online, the first valid scan atomically flips the ticket to USED and the result is cached on the device; later scans return 'already used'. While offline, devices admit on the signed token and record the scan locally, then sync idempotently using ticket id and first-scan timestamp. Residual risk: two disconnected scanners can both admit the same ticket before syncing. The arena mitigates this with a local network at the gates, lane assignment, and a short sync interval, and accepts it as a trade-off against refusing entry during an outage.\n5. Security and tenancy. Every row, cache key, token, and queue is scoped by tenant_id with role-based checks (scanner, box office, manager); per-tenant rate limits and quotas bound abuse; card data stays in the provider's hosted fields, keeping the platform out of PCI scope; hold and checkout endpoints carry per-account rate limits and bot checks.\n6. First failure and metrics. Under load I expect inventory row contention and hold-conflict spikes on the most popular seat sections first. I would alert on hold conflict rate, inventory write p99, admission wait time, payment webhook lag, reconciliation mismatch count (must stay zero), and database deadlocks.\n\nReversal.\nI would shorten the seven-minute hold if paid holds routinely block seats other fans want while checkout drop-off stays high, and I would relax the waiting room if cached reads and inventory write p99 show enough headroom to admit fans faster. Explicit signals: hold conflict rate rising above roughly 10% of attempts, or queue conversion falling well below the no-queue baseline. I would also revisit single-writer-per-event inventory if write p99 approaches the commit budget at 10x, splitting inventory by seat section with one owner per section.",
    },
    questions: [
      {
        id: "m30-l01-q1",
        lessonId: "m30-l01",
        conceptId: "m30-c2",
        type: "mcq",
        prompt:
          "Two fans click 'hold' on seat 12A at the same instant. Which server-side approach guarantees that at most one of them receives a valid hold without keeping a lock open while either fan thinks or pays?",
        options: [
          {
            id: "a",
            text: "Both requests read status = 'available', then each writes status = 'held' with its own hold_id; the later write wins.",
          },
          {
            id: "b",
            text: "A single conditional update in the store that owns the event's inventory — for example, UPDATE ... SET status = 'held' ... WHERE seat_id = 12A AND (status = 'available' OR hold_expires_at <= now()) — accepting the hold only if exactly one row was affected.",
          },
          {
            id: "c",
            text: "Store the hold in an in-memory cache with a five-minute TTL and no durable log, since the key will disappear automatically.",
          },
          {
            id: "d",
            text: "Show the seat as held in the UI immediately and write the hold to the database asynchronously a few seconds later.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Option B makes the state transition itself the decision. The database serialises the two updates on the same row; under READ COMMITTED the second update re-evaluates its WHERE clause against the committed row, finds the seat held and unexpired, affects zero rows, and the request is rejected as a conflict. Checking the affected-row count is what turns the write into an atomic test-and-set.",
          concept:
            "No-oversell requires one atomic decision per seat in an authoritative store: a conditional update with a checked affected-row count, a row lock in a short transaction, a unique constraint on active holds, or a single-writer queue per event. Read-then-write across requests and ephemeral caches do not provide that guarantee.",
          production:
            "Flash-sale incidents commonly trace to check-then-act code paths or to a 'reservation' held only in a cache that fails over mid-sale. A database with row-level locking plus a unique constraint on active tickets gives an auditable invariant, and reconciliation confirms it continuously.",
          interview:
            "Say the SQL-shaped idea out loud: 'One conditional UPDATE, accept only if the affected-row count equals the seats requested, and sort seat ids to avoid deadlocks.' Then mention an equally valid alternative and its trade-off, so the interviewer sees a decision rather than a memorised recipe.",
          options: {
            a: "Wrong. This is a lost-update race: both requests saw the seat as available, and the later write silently overwrites the first hold, so two fans believe they own 12A.",
            b: "Correct. The conditional update is an atomic test-and-set in the authoritative store; the row lock serialises the two writers and the second sees the committed hold.",
            c: "Wrong. An in-memory cache can provide fast atomic operations while it is healthy, but with no durability a restart or failover loses holds, and a TTL is not a guarantee that an authoritative record agrees. It is not safe as the only authority.",
            d: "Wrong. Optimistic UI plus an asynchronous write has no gate on concurrent requests; both fans would see success before either write executes, and the race simply moves to the database.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m30-l01-q2",
        lessonId: "m30-l01",
        conceptId: "m30-c3",
        type: "scenario",
        prompt:
          "During a popular on-sale, 60,000 fans keep a seat-map page open and the client refreshes availability every 2 seconds. Separately, a partner integration polls the ticketing API for the same event's remaining-seat count 500 times per second. What read load should you plan for on the seat-map path, and what is the right response?",
        options: [
          {
            id: "a",
            text: "About 30,500 reads/s in total; serve the seat-map load from cache or aggregated snapshots, and rate-limit the partner or give it a dedicated cached feed, so none of it reaches the authoritative inventory store.",
          },
          {
            id: "b",
            text: "About 500 reads/s, because only the partner's requests touch the backend; the fans' refreshes are handled inside their browsers.",
          },
          {
            id: "c",
            text: "About 30,500 reads/s in total; route all of it to the primary inventory database with stronger hardware, because every read must be exact to avoid overselling.",
          },
          {
            id: "d",
            text: "About 60,500 reads/s in total; add read replicas so every fan reads fresh inventory from a replica.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "60,000 fans ÷ 2 seconds = 30,000 requests/s, plus 500/s from the partner = 30,500/s. Only the hold or purchase needs to be exact, so the seat-map display can be served from cached or versioned snapshots, and the partner's polling should be rate-limited or served from a cached feed. The authoritative store sees only admission-controlled holds.",
          concept:
            "Estimate peak read rates from concurrency and refresh interval, add third-party consumers, and then separate the stale-tolerant read path from the strongly consistent write path. Cached reads absorb bursts that would otherwise destroy the store responsible for the no-oversell invariant.",
          production:
            "Public polling clients and partner integrations are a classic source of self-inflicted load; teams cap partner rates, provide cached or push feeds, and cache seat-map snapshots with short TTLs and request coalescing.",
          interview:
            "Show the arithmetic briefly — 60,000 ÷ 2 + 500 = 30,500/s — then say what it changes: 'None of that should touch inventory; the map is stale-tolerant, the hold is not.' That sentence is the whole competency in miniature.",
          options: {
            a: "Correct. The arithmetic is right and the architectural conclusion follows: cache or aggregate the stale-tolerant reads and limit partner polling so the authoritative store is protected.",
            b: "Wrong. Refreshing availability every 2 seconds is a backend request per fan whether it is triggered by JavaScript or a page reload; 60,000 fans generate 30,000 reads/s.",
            c: "Wrong on both counts. The arithmetic is right, but only holds and sales need exact inventory state; sending 30,000 stale-tolerant reads/s to the primary would consume the capacity needed for the hold burst at 10:00:00.",
            d: "Wrong. 60,000 fans refreshing every 2 seconds is 30,000/s, not 60,000/s, and replicas lag: a replica can show a recently held seat as available, and replicas cannot grant holds anyway. They do not solve the read burst by themselves.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m30-l01-q3",
        lessonId: "m30-l01",
        conceptId: "m30-c2",
        type: "multi",
        prompt:
          "You are reviewing the payment-to-ticket chain for the ticketing platform. Which moves are required to keep 'no double charge, no double issue' true under retries, crashes, and late or duplicated webhooks? Select all that apply.",
        options: [
          {
            id: "a",
            text: "Create one payment intent per checkout attempt with an idempotency key, and record successful authorisation on the hold as soon as it happens, so a retry cannot charge again and a delayed webhook cannot let expiry reclaim a paid seat.",
          },
          {
            id: "b",
            text: "Verify the payment provider's webhook signature, deduplicate deliveries by provider event id, and run the hold-to-sold transition as one guarded transaction that also inserts the ticket under a unique (event_id, seat_id) constraint.",
          },
          {
            id: "c",
            text: "Run reconciliation that compares the provider's settlement records with orders, payments, seat states, and tickets, and alert on any mismatch.",
          },
          {
            id: "d",
            text: "Issue the ticket as soon as checkout begins so the fan sees a QR code quickly, and rely on the provider's exactly-once webhook delivery instead of deduplicating.",
          },
        ],
        correct: ["a", "b", "c"],
        explanation: {
          correct:
            "A, B, and C cover the whole chain: idempotent initiation, authorisation recorded before expiry can reclaim a paid seat, an authenticated and deduplicated confirmation, a guarded atomic transition with a uniqueness constraint before any ticket exists, and reconciliation as the safety net. Together they make every retry converge on one sale and one valid ticket.",
          concept:
            "Payments are at-least-once side effects across an unreliable boundary. Exactly-once issuance is achieved by making each step idempotent and the final state transition atomic and guarded, not by assuming the provider or the network is perfect.",
          production:
            "Webhooks are retried for hours or days, can arrive out of order, and can be duplicated; many providers also let you query payment status directly. Systems that record authorisation early and reconcile continuously catch the rare cases that logs alone miss.",
          interview:
            "Walk the chain in order and name the failure at each link: 'retry after timeout, so an idempotency key; late webhook versus expiry, so authorisation is recorded on the hold; duplicate webhook, so dedupe by event id; crash between confirm and issue, so one transaction with a unique ticket constraint and an outbox; unknown divergence, so reconciliation.' Then state the invariant you can monitor: mismatch count equals zero.",
          options: {
            a: "Sound. Timeouts are ambiguous — the charge may have succeeded — so retries must carry one key per logical attempt and return the original result. Recording authorisation on the hold immediately closes the window where a webhook delayed past the hold TTL lets a paid seat be reclaimed and sold again.",
            b: "Sound. Signature verification authenticates the caller, event-id deduplication absorbs duplicate deliveries, and the guarded transition plus unique constraint makes it impossible for one seat to end up with two active tickets.",
            c: "Sound. Reconciliation is the independent check that the business invariants hold across two systems that can each be temporarily wrong about the other; a non-zero mismatch count is an incident.",
            d: "Harmful on both counts. A QR that exists before payment succeeds can be used or shared by someone who never paid, and revoking a code that may already be in a fan's hands creates conflict at the gate. Even a provider that promises not to send duplicate or out-of-order events cannot make your own processing atomic across a crash, so treating webhooks as perfect removes the dedupe and idempotency needed precisely when they are not.",
          },
        },
        difficulty: 3,
        position: 3,
      },
      {
        id: "m30-l01-q4",
        lessonId: "m30-l01",
        conceptId: "m30-c1",
        type: "short",
        prompt:
          "A teammate argues: 'The database is too slow for flash sales. Keep all temporary holds and seat counters in Redis with TTLs, make Redis the source of truth, and write successful sales to the database when payment completes.' Write a 4–6 sentence response you could give in the design review. Acknowledge what is right about the idea, explain the specific risk to the no-oversell requirement, and propose a safer design or the conditions under which their idea would be acceptable.",
        rubric: [
          {
            id: "m30-l01-q4-r1",
            label: "Acknowledges the legitimate benefit of in-memory or cache-based holds",
            keywords: [
              ["fast", "faster", "latency", "throughput", "ttl", "ttls", "expire", "expires", "expiry", "expiration", "reduce", "offload", "contention", "simple", "speed", "performance"],
            ],
          },
          {
            id: "m30-l01-q4-r2",
            label: "Names the concrete correctness risk of making the cache the sole authority",
            keywords: [
              ["failover", "restart", "restarts", "crash", "crashes", "evict", "evicts", "eviction", "loss", "lose", "lost", "durability", "durable", "split", "diverge", "diverges", "divergence", "stale", "replication", "asynchronous", "replica", "replicas"],
            ],
          },
          {
            id: "m30-l01-q4-r3",
            label: "Proposes a safer variant that keeps an authoritative atomic decider",
            keywords: [
              ["database", "durable", "replicated", "fencing", "authoritative", "transaction", "conditional", "unique", "constraint", "source of truth"],
            ],
          },
          {
            id: "m30-l01-q4-r4",
            label: "States the conditions under which cache-authoritative holds could be acceptable",
            keywords: [
              ["if", "when", "only if", "only when", "provided", "as long as", "condition", "conditions", "acceptable"],
              ["durable", "persist", "persistent", "replicated log", "fencing", "reconcil", "reconciliation", "authoritative database", "commit log", "source of truth", "synchronous replication"],
            ],
          },
        ],
        minLength: 80,
        passScore: 0.6,
        explanation: {
          correct:
            "A strong response agrees that in-memory operations are fast and TTLs map naturally to hold expiry, then identifies the exact failure mode: if the cache restarts, fails over to an asynchronous replica, evicts keys under memory pressure, or becomes partitioned, holds and counters disappear or diverge while payments are in flight, so two fans can be granted the same seat. It proposes keeping the database as the authoritative source of truth with an atomic conditional update or unique constraint (optionally caching reads), or using cache holds only when the store is durable or synchronously replicated with fencing tokens, the database remains the final authority, and reconciliation detects divergence.",
          concept:
            "A defensible decision names the requirement (no overselling), the mechanism that enforces it (one authoritative atomic operation), the cost (latency, throughput ceiling, failover behaviour), and the evidence that would change it. 'Fast' does not outweigh an invariant the business refuses to break.",
          production:
            "In-memory stores are excellent for stale-tolerant reads, rate limiting, and ephemeral coordination. They become dangerous when treated as the only record of exclusive rights, because their default replication is asynchronous and their failure semantics are weaker than a transaction log's.",
          interview:
            "Use the four-part structure in miniature: 'I like the speed and TTL expiry. My concern is that a Redis failover can lose or duplicate a hold, which breaks the one-seat-one-owner invariant. I would keep the database as the authoritative decider with a conditional update and use the cache in front of reads; if we wanted cache-authoritative holds, I would need a durable replicated log, fencing, and reconciliation, and I would measure whether the latency gain justifies it.'",
        },
        difficulty: 2,
        position: 4,
      },
      {
        id: "m30-l01-q5",
        lessonId: "m30-l01",
        conceptId: "m30-c3",
        type: "short",
        prompt:
          "A stadium tenant sends this ask for their on-sale: 'Seat maps must feel instant, there can never be a queue, nothing may ever be sold twice, and the site must never go down.' Rewrite the ask as measurable requirements (at least three, each with metric, target, and condition) and put one trade-off on the table that the tenant must accept. Use the platform's constraints: 60,000 concurrent fans for a 20,000-seat event, a target sellout in 5 minutes, a 99.99% browse availability target, and no double issue.",
        rubric: [
          {
            id: "m30-l01-q5-r1",
            label: "Writes measurable requirements with metric, target, and condition",
            keywords: [
              ["p95", "p99", "percentile", "latency", "milliseconds", "ms", "under"],
              ["99.99", "99 99", "99.9", "four nines", "availability", "slo", "target", "zero", "exactly one", "at most one", "budget"],
            ],
          },
          {
            id: "m30-l01-q5-r2",
            label: "Separates browse availability from purchase correctness",
            keywords: [
              ["browse", "browsing", "read", "reads", "seat map", "cached", "cache", "cdn", "stale", "event page"],
              ["hold", "holds", "purchase", "sold", "sale", "payment", "ticket", "tickets", "inventory", "atomic", "authoritative", "correctness"],
            ],
          },
          {
            id: "m30-l01-q5-r3",
            label: "Challenges 'never a queue' with admission control and its cost or consequence",
            keywords: [
              ["queue", "queues", "queueing", "waiting room", "admission", "throttle", "rate limit", "rate limits", "virtual waiting room"],
              ["overload", "overwhelm", "crash", "crashes", "oversell", "saturate", "saturates", "thundering", "collapse", "degrade", "degrades", "convert", "conversion", "fair", "fairness", "slow", "slows"],
            ],
          },
          {
            id: "m30-l01-q5-r4",
            label: "States the no-double-sale invariant and what the write path may do instead of failing",
            keywords: [
              ["double", "twice", "oversell", "overselling", "oversold", "duplicate", "one valid ticket", "exactly one", "at most one"],
              ["queue", "queues", "unavailable", "degrade", "degrades", "waiting", "refuse", "reject", "pause", "honour", "honor", "preferable", "rather than", "instead of", "wait"],
            ],
          },
        ],
        minLength: 80,
        passScore: 0.6,
        explanation: {
          correct:
            "A strong rewrite converts each adjective into a testable requirement: for example, browse at 99.99% monthly availability measured at the edge and p95 event-page load under 300 ms in the venue's region at 60,000 concurrent fans; seat-map snapshots may be stale by a few seconds and are labelled indicative; zero seats sold twice and exactly one valid ticket per sold seat; zero double charges; checkouts admitted at a controlled rate. It then puts the trade-off to the tenant: 'never a queue' conflicts with 'never go down' and 'never oversell' at 60,000 fans for 20,000 seats, so some fans will wait in a waiting room or see a brief 'try again' while the purchase path is protected. Availability of browsing is not the same as instant admission to checkout.",
          concept:
            "Vague superlatives hide conflicts. Turning them into measurable requirements — metric, target, condition, scope — exposes which goals compete, and prioritisation under constraints is a decision the reviewer must make explicit rather than promise everything.",
          production:
            "Product asks such as 'no queue' and 'never down' are common; mature teams negotiate them with numbers: what conversion loss a waiting room causes versus the outage cost it prevents, and which invariants are non-negotiable versus which SLOs can flex during a sale.",
          interview:
            "Say: 'I can commit to 99.99% browse availability and zero double sales. I cannot commit to zero queueing at 60,000 fans for 20,000 seats without risking both; here is the waiting room I would put in front and the metric I would use to keep it as short as possible.' That is prioritisation made visible.",
        },
        difficulty: 2,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a new engineer why a flash-sale ticketing design is judged as a chain of defensible decisions rather than a choice of stack. Use the seat-hold and payment flow to show how you would prevent overselling and double ticket issue, and explain what the final assessment's twelve competencies and four-level rubric are telling you and how you would act on the feedback.",
      audience:
        "A bootcamp graduate who equates system design with picking the right database and is preparing for their final assessment.",
      rubric: [
        {
          id: "m30-tb-r1",
          label: "Frames design as defensible decisions with requirement, mechanism, cost, and reversal or evidence",
          keywords: [
            ["defensib", "defensible", "decision", "decisions", "justify", "requirement", "requirements", "constraint"],
            ["mechanism", "atomic", "conditional", "guarantee", "invariant", "enforce", "unique"],
            ["cost", "costs", "tradeoff", "trade off", "downside", "latency", "complexity", "availability"],
            ["evidence", "signal", "reverse", "reversal", "measure", "metric", "detect"],
          ],
        },
        {
          id: "m30-tb-r2",
          label: "Explains the no-oversell hold mechanism",
          keywords: [
            ["atomic", "atomically", "conditional", "unique", "row lock", "single writer", "single-writer", "transaction", "affected"],
            ["hold", "holds", "reservation", "reserve", "seat", "seats"],
            ["oversell", "overselling", "double", "sold twice", "authoritative", "source of truth", "one winner", "once"],
          ],
        },
        {
          id: "m30-tb-r3",
          label: "Explains idempotent payment, ticket issuance, and reconciliation",
          keywords: [
            ["idempoten", "idempotent", "idempotency", "dedup", "deduplicate", "deduplication"],
            ["webhook", "webhooks", "payment", "payments", "retry", "retries", "duplicate", "duplicates"],
            ["ticket", "tickets", "unique constraint", "reconcil", "reconciliation", "outbox"],
          ],
        },
        {
          id: "m30-tb-r4",
          label: "Names the twelve competencies and the four levels accurately",
          keywords: [
            ["twelve", "12"],
            ["clarification", "requirements"],
            ["estimation", "api", "database"],
            ["architecture", "scalability", "reliability"],
            ["security", "cost", "trade", "communication"],
            ["emerging", "developing", "strong", "exemplary"],
          ],
        },
        {
          id: "m30-tb-r5",
          label: "Explains how to use rubric feedback to choose the next practice",
          keywords: [
            ["feedback", "report"],
            ["lowest", "weakest", "below", "gap", "gaps", "priority", "first"],
            ["practice", "lesson", "lessons", "redo", "revisit", "retake", "evidence", "case study", "case-study", "targeted"],
          ],
        },
      ],
      sampleAnswer:
        "A flash sale is not a test of whether you can name the right database; it is a test of whether you can defend a chain of decisions. For every decision I want four things: the requirement it serves, the mechanism that enforces it, the cost I accept, and the evidence or signal that would make me reverse it. Several stacks are valid — a relational store with conditional updates, a single-writer queue per event, or durable leases with fencing — and each earns credit if it actually protects the invariant.\n\nTake the no-oversell requirement. A ticketing platform may show a slightly stale seat map, because the display is stale-tolerant; the hold is not. Each seat has one authoritative store, and a hold is granted by one atomic operation — for example a conditional update that marks the seat held only if it is available or its hold has expired, and accepts the hold only when the affected-row count equals the seats requested. Expiry uses the database clock, and the next hold can reclaim an expired seat atomically. If the store fails over, I would rather refuse holds for a few seconds than let two writers each sell the same seat.\n\nPayment and tickets continue the chain. Checkout uses an idempotency key, so a retry cannot double-charge. Authorisation is recorded on the hold before expiry, so a late webhook cannot let a paid seat be resold. Webhooks are signature-verified and deduplicated by event id, and a guarded transaction moves the hold to sold and inserts exactly one ticket protected by a unique seat constraint. An outbox carries notifications, and reconciliation compares provider settlements with orders and tickets so mismatches surface as an alert with a target of zero.\n\nThe final assessment scores twelve competencies — clarification, requirements, estimation, API, database, architecture, scalability, reliability, security, cost awareness, trade-offs, and communication — on four levels: Emerging, Developing, Strong, and Exemplary, with Not evidenced when your evidence is too thin to earn even the first level. The report is a diagnostic, not a verdict. I would read it by competency, fix the lowest gaps that weaken several others first — estimation and communication usually do — revisit the matching lessons, and redo the timed practice until I can produce the missing evidence unaided. Then retake the assessment.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "There is no single correct stack: a defensible decision ties a requirement to a mechanism, a cost, and the evidence that would reverse it.",
        "No-oversell comes from one authoritative atomic decision per seat, holds that expire on the store's clock and are reclaimed atomically, and a payment-to-ticket chain that stays idempotent from intent through reconciliation.",
        "Under a flash sale, keep the stale-tolerant read path fast and available, admit fans at checkout capacity, and isolate tenants so one on-sale cannot starve the rest.",
        "The final assessment rates twelve competencies on four levels (Emerging, Developing, Strong, Exemplary; Not evidenced if absent). Use the report to fix the lowest-leverage gaps first, then redo timed practice before another attempt.",
      ],
      interviewLine:
        "I would keep browsing stale-tolerant and cheap, admit fans at the rate checkout can actually sustain, decide every seat hold with one atomic authoritative operation, and make payment, ticket issuance, and reconciliation idempotent — because refusing a hold briefly during a failover is better than selling one seat twice.",
      furtherReading: [
        {
          title: "PostgreSQL Documentation: Transaction Isolation",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/transaction-iso.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Idempotent requests",
          publisher: "Stripe",
          url: "https://docs.stripe.com/api/idempotent_requests",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Handling Overload (Site Reliability Engineering)",
          publisher: "Google",
          url: "https://sre.google/sre-book/handling-overload/",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
];
