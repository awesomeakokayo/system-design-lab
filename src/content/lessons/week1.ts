import type { DecisionConfig, Lesson } from "../types";

/**
 * Week 1 — Thinking like a system design engineer.
 * Lessons m01-l01 through m05-l01.
 */

const m02DecisionConfig: DecisionConfig = {
  scenario:
    "MediBook is a clinic-booking platform preparing its first architecture review. The product brief for the next quarter contains the six statements below. The engineering team can only commit to and instrument a short list of quality targets this quarter.",
  instruction:
    "Select the three statements that belong in the non-functional requirements baseline because they are testable quality constraints — not functional behaviours, not vague wishes, and not impossible bundles. Selecting a statement means you are willing to design, test, and report against it.",
  options: [
    {
      id: "search-latency",
      label: "Search p95 ≤ 400 ms at peak load",
      description:
        "At 300 appointment searches per second, 95% of searches return in ≤ 400 ms as measured at the edge, and no search exceeds 2 s.",
      weight: 2,
      feedback:
        "Sound. It names the metric (p95 plus a tail cap), the target (400 ms and 2 s), the load (300 searches/s), and the measurement point (the edge). It can be verified with a load test and production monitoring.",
    },
    {
      id: "booking-success",
      label: "99.9% monthly booking success, never a duplicate",
      description:
        "Each calendar month, 99.9% of booking requests succeed; failed or retried requests never create duplicate or partial bookings; planned maintenance counts against the target.",
      weight: 2,
      feedback:
        "Sound. It combines an availability target with correctness under retries, defines the measurement window, and closes the 'excluding maintenance' loophole. It drives idempotency, monitoring, and an error budget.",
    },
    {
      id: "backup-recovery",
      label: "RPO ≤ 5 minutes, RTO ≤ 1 hour across zones",
      description:
        "All appointment data must be recoverable to within 5 minutes of a failure (RPO ≤ 5 min) and restored within 1 hour (RTO ≤ 1 h) in a different availability zone, verified by a quarterly restore drill.",
      weight: 2,
      feedback:
        "Sound. Durability and disaster recovery are stated as measurable objectives with a verification method. It forces a backup and replication design plus an operational runbook.",
    },
    {
      id: "booking-features",
      label: "Patients book, reschedule, and cancel online",
      description:
        "Patients can book, reschedule, and cancel appointments from the web and mobile apps.",
      weight: -1,
      feedback:
        "Functional requirement, not an NFR. It is necessary for the product, but it describes behaviour rather than a quality constraint, so it does not belong in the non-functional baseline. It needs its own functional acceptance tests.",
    },
    {
      id: "scalable-flu-season",
      label: "Scalable and instant during flu season",
      description:
        "The platform must be highly scalable, respond instantly, and stay up during flu season.",
      weight: -2,
      feedback:
        "Vague wish. There is no metric, no target, no load figure, and no measurement window, so nobody can pass or fail it. Rewrite it as a peak-load latency and availability target with numbers.",
    },
    {
      id: "kitchen-sink",
      label: "1 s average page load, 99.999% uptime, zero cost growth",
      description:
        "Average page load time must stay under 1 second, the platform must achieve 99.999% uptime, and infrastructure spend must not increase — all delivered within two weeks.",
      weight: -2,
      feedback:
        "Not a usable requirement. An average hides the slow tail, 99.999% uptime (about 26 seconds of downtime per month) conflicts with 'zero cost increase', and the two-week deadline is a schedule wish. It bundles conflicting targets with no priority.",
    },
  ],
  minSelections: 3,
  maxSelections: 3,
  passScore: 0.6,
  expertNote:
    "The three sound statements each give a metric, a target, a condition or scope, and a way to verify them. 'Patients can book, reschedule, and cancel online' is a functional requirement in the wrong section; 'scalable and instant during flu season' has no numbers at all; and the last option uses an average to hide the slow tail while bundling 99.999% uptime with zero cost growth. In a real review, send vague lines back to the author with a rewrite request: how will we measure this, at what load, over what window, and what gives way if targets conflict? Remember that 99.999% monthly uptime on a 30-day month leaves about 26 seconds of downtime — a target few teams can afford or verify.",
};

export const week1Lessons: Lesson[] = [
  {
    id: "m01-l01",
    moduleId: "m01",
    position: 1,
    title: "Introduction to System Design",
    objective:
      "Distinguish low-level from high-level design, compare monoliths, modular monoliths, and microservices, and explain how clients, application tiers, and data stores fit together in a defensible architecture.",
    estimatedMinutes: 35,
    difficulty: "foundation",
    kind: "standard",
    concepts: [
      {
        id: "m01-c1",
        moduleId: "m01",
        lessonId: "m01-l01",
        name: "Low-level design vs high-level design",
        summary:
          "Low-level design zooms into one component's classes, schemas, and algorithms; high-level design zooms out to components, boundaries, data flow, and trade-offs. Strong designers move between the two deliberately.",
        keyIdeas: [
          "High-level design (HLD) answers: which components exist, what each owns, how requests and data flow between them, and how the system scales and fails.",
          "Low-level design (LLD) answers: how one component is built internally — data model, keys and constraints, interfaces, algorithms, concurrency, and error handling.",
          "You need both views: an HLD with no LLD hides integration bugs and missing constraints, while LLD without HLD can optimise a component that should not exist.",
          "In reviews, start high to agree on boundaries and risks, then zoom in only where a risky decision lives.",
        ],
        recall: {
          prompt:
            "Compare low-level design and high-level design. What does each one decide, why do you need both, and how do you use them together in a review?",
          rubric: [
            {
              id: "m01-c1-r1",
              label: "Defines high-level design scope",
              keywords: [
                ["high level design", "high level", "hld"],
                ["component", "service", "boundar", "data flow", "tradeoff", "trade off"],
              ],
            },
            {
              id: "m01-c1-r2",
              label: "Defines low-level design scope",
              keywords: [
                ["low level design", "low level", "lld"],
                ["class", "schema", "table", "algorithm", "function", "data model", "interface", "constraint"],
              ],
            },
            {
              id: "m01-c1-r3",
              label: "Explains why both views are needed together",
              keywords: [
                ["both", "complement", "iterat", "alternat", "zoom", "together", "move between", "top down"],
              ],
            },
            {
              id: "m01-c1-r4",
              label: "Connects the two views with a consequence or example",
              keywords: [
                ["example", "for instance", "tradeoff", "trade off", "constraint", "bottleneck", "risk", "wrong component", "integration", "optimis", "optimiz"],
              ],
            },
          ],
        },
      },
      {
        id: "m01-c2",
        moduleId: "m01",
        lessonId: "m01-l01",
        name: "Monolith, modular monolith, and microservices",
        summary:
          "One deployable with weak internal boundaries, one deployable with strong module boundaries, or many independently deployable services. The right choice depends on team structure, concrete scaling pressures, and operational maturity — not fashion.",
        keyIdeas: [
          "A monolith ships as one deployable: simple to build, test, and operate, and local transactions are easy, but internal coupling can spread unless boundaries are enforced.",
          "A modular monolith keeps one deployable while enforcing module boundaries and separate data ownership per module, so modules can be extracted later without a rewrite.",
          "Microservices give independent deploys, independent scaling, and fault isolation, but add network calls, partial failure, distributed data consistency, and operational overhead.",
          "Extract a service only for a concrete pressure: a very different scaling profile, independent team ownership and release cadence, fault isolation, or a compliance boundary.",
          "A distributed monolith — microservice deployment overhead with tightly coupled releases — is the worst of both worlds.",
        ],
        recall: {
          prompt:
            "Your team is choosing between a monolith, a modular monolith, and microservices. Explain the core trade-offs of each and name the pressures that would make you extract a service.",
          rubric: [
            {
              id: "m01-c2-r1",
              label: "Describes the monolith's strengths and limits",
              keywords: [
                ["monolith"],
                ["simple", "single deploy", "one deploy", "fast", "faster", "easy", "low overhead", "transaction", "coupling"],
              ],
            },
            {
              id: "m01-c2-r2",
              label: "Explains what the modular monolith adds",
              keywords: [
                ["modular"],
                ["module", "boundar", "own data", "coupling", "interface", "separate"],
              ],
            },
            {
              id: "m01-c2-r3",
              label: "States the costs and benefits of microservices",
              keywords: [
                ["microservice", "services"],
                ["network", "distributed", "operational", "overhead", "failure", "complex", "independent", "separate"],
              ],
            },
            {
              id: "m01-c2-r4",
              label: "Names concrete pressures for extraction",
              keywords: [
                ["team", "teams", "scale", "scaling", "pressure", "extract", "extraction", "ownership", "cadence", "compliance", "fault isolation", "independent"],
              ],
            },
          ],
        },
      },
      {
        id: "m01-c3",
        moduleId: "m01",
        lessonId: "m01-l01",
        name: "Client-server, three-tier architecture, and supporting components",
        summary:
          "Most web systems start as a client tier, a stateless application tier, and a data tier, with supporting components such as load balancers, caches, queues, CDNs, and monitoring added only where a named pressure appears.",
        keyIdeas: [
          "The client tier renders the UI and holds no trusted business rules; the application tier runs business logic behind a load balancer; the data tier stores and serves state.",
          "Tiers are logical and often physical. Keeping the application tier stateless lets any instance serve any request, so you can add or remove instances behind a load balancer.",
          "Each supporting component solves one problem: load balancer (traffic distribution and failover), cache (repeat reads), CDN (geography and static bytes), queue (slow or bursty work), monitoring (seeing what happens).",
          "Every added component can fail and must be operated, so start from the simplest architecture that meets the requirements and add pieces only for a named constraint.",
        ],
        recall: {
          prompt:
            "Describe the three-tier architecture, explain what a stateless application tier means for scaling, and name one supporting component with the problem it solves.",
          rubric: [
            {
              id: "m01-c3-r1",
              label: "Names all three tiers",
              keywords: [
                ["client", "presentation", "frontend", "ui"],
                ["application", "app tier", "business logic", "server"],
                ["data", "database", "storage"],
              ],
            },
            {
              id: "m01-c3-r2",
              label: "Explains statelessness and its scaling benefit",
              keywords: [
                ["stateless"],
                ["session", "state", "instance", "server", "horizont", "scale", "any server", "any instance", "add", "adding"],
              ],
            },
            {
              id: "m01-c3-r3",
              label: "Names a load balancer or supporting component",
              keywords: [
                ["load balancer", "cache", "queue", "cdn", "reverse proxy", "monitoring"],
              ],
            },
            {
              id: "m01-c3-r4",
              label: "Mentions a benefit or trade-off of the structure",
              keywords: [
                ["fail", "fails", "failure", "replace", "independent", "scale", "scales", "scaling", "scalable", "complex", "latency", "bottleneck", "single point", "decouple", "add or remove", "redundan", "fault toleran", "elastic"],
              ],
            },
          ],
        },
      },
    ],
    prerequisites: [],
    problem: {
      title: "The Friday deploy that stopped the company",
      scenario:
        "Northwind Travel is a 6-person startup with one web app (Django), one PostgreSQL database, and about 2,000 bookings a day. Every Friday release freezes the product for four hours, two developers keep editing the same order module and breaking each other's code, and search slows down whenever marketing sends a campaign. At the planning meeting the CTO proposes splitting everything into 12 microservices on Kubernetes starting next month. The team has never run Kubernetes or operated a distributed system.",
      prediction: {
        prompt: "What is the strongest first architectural move?",
        options: [
          {
            id: "a",
            text: "Split into 12 microservices immediately; large companies run microservices, so the pain now will pay off as the startup grows.",
          },
          {
            id: "b",
            text: "Keep one deployable for now, enforce module boundaries with clear owners, fix search where it is measured to bottleneck (for example a read replica or search index), and extract a service only when a concrete pressure justifies it.",
          },
          {
            id: "c",
            text: "Keep the monolith unchanged and ask marketing to send smaller campaigns so the database can keep up.",
          },
          {
            id: "d",
            text: "Move the whole application to a NoSQL database and serverless functions so there is nothing left to deploy on Fridays.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "The team's real pain is coupling (shared module edits and all-or-nothing deploys) and an untested scaling pressure on search — not a need for 12 independently deployed services. A modular monolith with clear ownership addresses the coupling at low cost, and a targeted fix for search addresses the measured bottleneck. Microservices are a valid later step once a module has a concrete reason to be extracted and the team has the operational maturity to run it. Option A buys the costs of distribution before the benefits; C ignores customer-facing problems; D swaps a storage technology without tying the change to a requirement.",
      },
    },
    concept: {
      heading: "From one function to a whole system",
      plain:
        "Software development asks 'how do I make this feature work correctly?' System design asks a bigger question: which pieces should exist, what should each own, how should they talk, and what happens when traffic grows, a piece fails, or requirements change? There is rarely one right diagram — only decisions with trade-offs. A monolith is cheaper to run than microservices until independent teams and independent scaling make distribution worth its cost. A cache makes reads faster until stale data causes a bug. Strong system designers do not collect technologies; they connect each choice to a constraint and can explain what that choice costs.",
      analogy:
        "Think of a restaurant. Low-level design is the recipe for one dish: ingredients, steps, timing. High-level design is the restaurant itself: dining room (client), kitchen (application), pantry (data store), a host who seats guests (load balancer), a prep fridge (cache), and a delivery kitchen for takeaway (CDN). A perfect recipe still fails if one stove must serve every table at once. And a chain with five separate kitchens across town (microservices) can cook more cuisines at once — but every order now needs a courier, and a dropped dish is much harder to trace.",
      definition:
        "System design is the discipline of choosing a system's components, boundaries, data flows, and technologies so that it satisfies functional and non-functional requirements — now and under expected change — within cost, time, and team constraints.",
      example:
        "A clinic booking product on a three-tier architecture: browsers and mobile apps (client tier) call an HTTPS API through a load balancer; a stateless application tier handles authentication, availability search, booking rules, and payment calls; a PostgreSQL primary plus a read replica (data tier) stores clinics, slots, and appointments. A queue carries confirmation emails and SMS so a slow email provider never delays a booking, and a CDN serves the booking page's static files. Nothing is exotic — each piece exists because a specific constraint asked for it.",
      blocks: [
        {
          title: "What an architecture description actually contains",
          body: "A useful architecture description answers six questions. (1) Components: what are the major runnable pieces and what does each own? (2) Boundaries: which logic and which data live where, and what stays private? (3) Interfaces: how do components talk — synchronous HTTP/gRPC, asynchronous events, or nothing shared? (4) Data flow: what happens on the main read and write paths, step by step? (5) Qualities: how does the design meet its latency, availability, consistency, and cost targets? (6) Failure and growth: what breaks first under load or when a component dies, and what is the next move? A diagram without those answers is decoration.",
        },
        {
          title: "Modular monolith vs microservices: a decision guide",
          body: "Default to a modular monolith: one deployable, modules with explicit public interfaces, no cross-module table access, and a named owner per module. It gives you monolith-speed delivery with boundaries that keep future options open. Extract a module into a service when at least one concrete pressure exists: it must scale on a different curve (for example GPU model training or image processing), a separate team needs an independent release cadence, a fault must be isolated, or a compliance boundary demands it. The extraction bill is real: network latency, retries, partial failure, distributed transactions or eventual consistency, service discovery, tracing, on-call, and another pipeline. Choose microservices when that bill is smaller than the coordination cost you are paying now.",
        },
      ],
      diagram: {
        kind: "layers",
        title: "A three-tier web architecture with supporting components",
        caption:
          "Each tier has one job. The application tier stays stateless so instances can be added behind the load balancer. Supporting components such as a CDN, cache, queue, and monitoring are added only for a named constraint.",
        alt: "Layered diagram. Client tier: browser and mobile app render the UI and hold no trusted business rules. Edge and delivery: a CDN serves static bytes, a load balancer distributes traffic, and TLS terminates here. Application tier: stateless API servers run business logic, any instance can serve any request, and a queue absorbs slow or bursty work. Data tier: primary database, read replicas, and object storage for files and media. Cross-cutting: monitoring, logs, metrics, traces, and identity apply to every tier.",
        layers: [
          {
            label: "Client tier",
            detail: "Browser and mobile app — render the UI, hold no trusted business rules",
            tone: "neutral",
          },
          {
            label: "Edge and delivery",
            detail: "CDN for static bytes · load balancer distributes traffic · TLS terminates here",
            tone: "accent",
          },
          {
            label: "Application tier (stateless)",
            detail: "API servers run business logic; any instance serves any request; a queue absorbs slow or bursty work",
            tone: "accent",
          },
          {
            label: "Data tier",
            detail: "Primary database · read replicas · object storage for files and media",
            tone: "good",
          },
          {
            label: "Cross-cutting: monitoring and identity",
            detail: "Logs, metrics, traces, and authentication/authorization apply to every tier",
            tone: "warn",
          },
        ],
      },
    },
    interaction: {
      kind: "architecture",
      preset: "basics",
      title: "Build a basic three-tier web architecture",
      description:
        "Start from a browser client and an application server connected by HTTPS. Add the missing data tier, connect it to the application, and verify that the request path runs from client through application to a durable database. Then remove a connection or component to see what breaks, and add only what the product actually needs.",
      objective:
        "Produce a connected three-tier design — client → application server → database — where each tier has a clear job and no component or connection is left dangling.",
    },
    worked: {
      title: "Choosing an architecture for a clinic booking startup",
      scenario:
        "CareSlot is a four-person team with a working clinic-booking product: 300 clinics, 60,000 bookings a month, one Rails app, and one PostgreSQL database. Clinics complain that reminders go out late when the system is busy, and the team wants to add a patient mobile app next quarter. The CTO asks: 'Do we need microservices now?'",
      steps: [
        {
          decision:
            "Start with a modular monolith inside a three-tier architecture — client apps, a load-balanced stateless Rails API, and PostgreSQL — instead of microservices.",
          why: "Four engineers ship faster in one deployable, and no module yet needs an independent scaling curve or release cadence. Modules for scheduling, reminders, billing, and identity with explicit interfaces keep the option to extract later.",
          tradeoff:
            "All modules share a release train, so a bug in billing can still roll back a scheduling fix. Mitigate with strong tests, feature flags, and clear code ownership per module.",
        },
        {
          decision:
            "Move reminder delivery out of the request path using a queue and worker process.",
          why: "Late reminders are a symptom of making slow third-party SMS and email calls synchronously during peak booking traffic. Enqueue a reminder job and let workers retry independently.",
          tradeoff:
            "Reminders become eventually consistent: a job can run late or run twice. Each reminder job needs an idempotency key (for example, reservation ID plus day) and the queue backlog needs monitoring.",
        },
        {
          decision:
            "Add a read replica only if booking search actually saturates the primary, and plan a dedicated search index if clinics need full-text or multi-day availability filtering.",
          why: "Add components in response to measured bottlenecks, not in anticipation of every possible future. A read replica is a cheap first step for read-heavy search; a search engine is justified by query complexity.",
          tradeoff:
            "Replicas introduce replication lag: a slot just booked on the primary may still look open on a replica for a moment. Booking writes must be validated on the primary, and the UI must handle 'slot no longer available' cleanly.",
        },
        {
          decision:
            "Expose a versioned HTTPS API from day one so the clinic web app and the future patient mobile app share one contract.",
          why: "Clients change on different schedules. A clear API boundary lets the mobile app ship independently of the Rails view layer, and it is the only real service boundary needed right now.",
          tradeoff:
            "Maintaining an API contract and versioning adds discipline and leaves old app versions in the wild, but it is far cheaper than splitting the backend into a dozen network-separated services today.",
        },
      ],
      takeaway:
        "Architecture should follow constraints, not fashion. Start from the simplest structure that meets today's requirements, enforce boundaries so future options stay open, and add each new component because a named pressure demands it.",
    },
    practice: {
      title: "Scope the first architecture for ToolShed",
      prompt:
        "ToolShed is a neighbourhood tool-lending library. Members browse tools on a website, reserve a tool for a weekend, and pick it up at a local library desk. The first release launches in one city with 5,000 members, 800 tools, and about 300 reservations a week. The two-person team wants to add three more cities within a year, and librarians need a daily overdue-reminder email. Write a one-page architecture proposal that includes: (1) the three tiers and what runs in each; (2) whether you recommend a monolith, modular monolith, or microservices, with two reasons tied to the scenario; (3) two supporting components you would add and the specific pressure each addresses; and (4) one thing you deliberately leave out for now and the signal that would make you add it.",
      hints: [
        "Start from the requests: 'browse tools' is a read path, 'reserve a tool' is a write path that must not double-book, and 'send overdue reminders' is neither user-facing nor urgent.",
        "With 300 reservations a week, your team's delivery speed and operational simplicity matter far more than internet-scale traffic. Say that explicitly.",
        "Every component you name should answer 'which requirement or pressure does this solve?' If you cannot name one, leave it out and write down the trigger for adding it later.",
      ],
      checklist: [
        "Names the client, application, and data tiers and what runs in each",
        "Recommends a modular monolith with reasons tied to team size, current scale, and multi-city expansion",
        "Keeps the application tier stateless and explains why that helps when adding a second city or a second server",
        "Adds at least two supporting components (for example a load balancer, a queue with a worker, managed backups, monitoring) with a specific pressure for each",
        "Deliberately leaves out at least one advanced component (microservices, cache, search cluster, multi-region) and names the trigger for revisiting",
        "Connects every choice to a requirement or constraint rather than to a trend",
      ],
      modelAnswer:
        "Recommendation: a modular monolith on a three-tier architecture, deployed in one cloud region with automated backups.\n\nTiers. Client tier: the member website (server-rendered pages with light JavaScript) and the librarian admin screens. Application tier: one deployable application behind a load balancer, with four modules — catalogue, reservations, notifications, and admin. Sessions use signed cookies rather than server memory, so the app tier is stateless and we can run two instances during deploys and add capacity for a new city without sticky sessions. Data tier: a managed PostgreSQL database with automated backups and point-in-time recovery, plus object storage for tool photos.\n\nWhy a modular monolith. With two engineers, 300 reservations a week, and 800 tools, the dominant constraints are delivery speed and correctness, not scale. One deployable means one pipeline, one database transaction, and no network failure between modules. Modules keep explicit interfaces — reservations asks catalogue for tool availability instead of reading its tables — so notifications or catalogue search can be extracted later if a real pressure appears. Microservices would add network calls, distributed transactions, multiple deploys, and on-call load for no current benefit.\n\nSupporting components. (1) A queue with a worker for the daily overdue-reminder email and photo processing: sending email is a slow third-party call, and reminders can run as a batch each morning, retry failures, and be deduplicated per reservation and day. (2) A load balancer with health checks so two app instances can run for zero-downtime rolling deploys and survive one instance failing. Baseline monitoring (uptime, error rate, latency, queue depth) and managed database backups with restore drills are part of the foundation, not extras.\n\nCorrectness detail. The reservation write path runs in a single transaction and uses a database constraint or row lock so the same tool cannot be double-booked for the same weekend. Every table carries a city_id from day one, so launching a second city is configuration and data, not a schema rewrite.\n\nDeliberately left out now. Microservices, a Redis cache, a dedicated search cluster, a CDN, and multi-region deployment. Triggers: add a cache when read latency misses its target and database CPU is the measured bottleneck; add a search index when members need full-text or multi-filter search or the catalogue grows beyond tens of thousands of tools; put photos behind a CDN when image egress becomes significant; extract notifications only if it needs an independent scaling or release cadence.\n\nTrade-offs accepted. A single deployable means one bad release affects every module, so we rely on tests, a rolling deploy, and feature flags. Reminder emails may send more than once in rare failures, so the worker is idempotent. We accept these costs because they are small compared with running a distributed system with two engineers.",
    },
    questions: [
      {
        id: "m01-l01-q1",
        lessonId: "m01-l01",
        conceptId: "m01-c1",
        type: "mcq",
        prompt:
          "A team is adding a 'team workspaces' feature to an existing project-management product. Which deliverable is a low-level design rather than a high-level design?",
        options: [
          {
            id: "a",
            text: "A diagram showing the web client, API service, PostgreSQL primary, and a new notification queue, with the request path for inviting a member.",
          },
          {
            id: "b",
            text: "The workspaces and memberships tables with their keys and constraints, the permission-check algorithm, and the interface of the invite method inside the API service.",
          },
          {
            id: "c",
            text: "A list of non-functional requirements for the feature: p95 latency, availability target, and audit-retention policy.",
          },
          {
            id: "d",
            text: "A decision record comparing one shared schema with a schema per workspace, including cost and migration risk.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Low-level design zooms into a single component: data model, keys and constraints, interfaces, algorithms, and error handling. Option B describes exactly that for the workspace feature inside the API service.",
          concept:
            "High-level design decides which components exist, what each owns, and how requests and data flow between them. Low-level design decides how one component works inside — tables, constraints, interfaces, algorithms, and concurrency.",
          production:
            "LLD shows up as migrations, typed interface definitions, and algorithm notes in design docs and pull requests; HLD shows up in architecture diagrams and decision records. Reviews go wrong when one level is missing: a polished diagram with no schema hides integration bugs, and clever code in the wrong component optimises a path that does not matter.",
          interview:
            "When you move from HLD to LLD, say so: 'I am zooming into the payments service now — its schema, keys, idempotency check, and failure handling.' That shows you know which level you are reasoning at.",
          options: {
            a: "This is high-level design: it names components, adds a queue, and traces a request path across them.",
            b: "Correct — tables, constraints, an algorithm, and an internal interface are the zoomed-in view of one component.",
            c: "These are non-functional requirements. They constrain the design but do not describe components, data flow, or internals.",
            d: "This is an architecture decision comparing high-level options and their trade-offs, not a low-level design.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m01-l01-q2",
        lessonId: "m01-l01",
        conceptId: "m01-c2",
        type: "scenario",
        scenario:
          "A 40-engineer company runs a modular monolith with four well-separated modules: catalogue, checkout, recommendations, and search. Recommendations now trains models that need GPU instances and deploys three times a day; the other three modules deploy weekly. Checkout and catalogue share one database and have had transaction bugs when released apart.",
        prompt: "Which proposal is the most defensible next step?",
        options: [
          {
            id: "a",
            text: "Extract the recommendations module into its own service; keep catalogue and checkout together in the monolith.",
          },
          {
            id: "b",
            text: "Extract all four modules into microservices now so the architecture stays consistent.",
          },
          {
            id: "c",
            text: "Keep one deployable and cap recommendations at the weekly release cadence.",
          },
          {
            id: "d",
            text: "Split catalogue and checkout into separate services first to fix their shared-transaction bugs.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "Recommendations has concrete pressures for extraction — a different infrastructure profile (GPU) and a much faster release cadence — while the rest does not. Catalogue and checkout share one database transaction, so keeping them together preserves a local, reliable commit.",
          concept:
            "Microservices are an organisational and scaling tool. Extract a module when independent scaling, independent release cadence, team ownership, fault isolation, or compliance gives a concrete reason; otherwise you take on network calls, partial failure, and distributed consistency for no benefit.",
          production:
            "Extractions go wrong when teams split for symmetry or by layer. A useful test: can the extracted service own its data and release on its own schedule without coordinating with the monolith? Recommendations can; checkout and catalogue, which rely on one transaction, cannot without redesigning that transaction.",
          interview:
            "Phrase the decision as a pressure test: 'Which module has a different scaling or release curve, and can it own its data?' That shows you choose boundaries by coupling and ownership, not by what looks tidy on a diagram.",
          options: {
            a: "Correct. It matches the two real pressures (GPU scaling and deploy cadence) with the module that has them, and keeps the transaction between catalogue and checkout local.",
            b: "Symmetry is not a reason. This split forces network calls, distributed transactions, and GPU operations onto modules that share a weekly cadence and one database transaction.",
            c: "This removes the business benefit of fast model iteration in order to protect a release schedule the other modules are happy with.",
            d: "This splits the two modules with the strongest reason to stay together. Turning one database commit into a distributed consistency problem adds failure modes without addressing a stated pressure.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m01-l01-q3",
        lessonId: "m01-l01",
        conceptId: "m01-c3",
        type: "short",
        prompt:
          "A teammate says: 'Our app tier keeps user session data in each server's memory, so we'll just add a bigger server when traffic grows.' Explain what a stateless application tier is, why the in-memory session design makes scaling harder, and where session state should live instead. Also name one supporting component you would add to handle slow confirmation emails and explain why.",
        rubric: [
          {
            id: "m01-l01-q3-r1",
            label: "Defines a stateless application tier",
            keywords: [
              ["stateless"],
              ["state", "session", "memory", "request", "instance", "server"],
            ],
          },
          {
            id: "m01-l01-q3-r2",
            label: "Explains why in-memory sessions make scaling harder",
            keywords: [
              [
                "sticky",
                "affinity",
                "same server",
                "same instance",
                "lost",
                "log out",
                "logs out",
                "logged out",
                "log people out",
                "log everyone out",
                "any server",
                "any instance",
                "cannot share",
                "can t share",
                "rebalance",
                "drain",
                "new server",
                "second server",
                "pinned",
              ],
            ],
          },
          {
            id: "m01-l01-q3-r3",
            label: "Places session state in a shared external store or token",
            keywords: [
              ["redis", "memcached", "shared", "database", "datastore", "external", "cookie", "token", "session store"],
            ],
          },
          {
            id: "m01-l01-q3-r4",
            label: "Adds a queue or background worker for slow emails and says why",
            keywords: [
              ["queue", "queues", "queued", "worker", "workers", "background job", "asynchronous", "async"],
              [
                "slow",
                "delay",
                "retry",
                "retries",
                "request path",
                "decouple",
                "burst",
                "third party",
                "third party email",
                "email provider",
                "email",
                "emails",
                "notification",
                "notifications",
                "spike",
              ],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "A stateless application tier keeps no session or user state in an individual server's local memory between requests, so any instance can serve any request. When sessions live in each server's memory, users must be pinned to the same server (sticky sessions), a newly added server cannot read existing sessions, and a restart or rebalance logs people out — so a bigger server does not remove the bottleneck and horizontal scaling stays painful. Session state should live in a shared external store such as Redis or a database, or in a signed token or cookie held by the client. For slow confirmation emails, add a queue with background workers: the request saves the booking, enqueues a job, and returns; a worker sends the email and retries failures, so a slow third-party email provider never delays the user's request or drops the message during a burst.",
          concept:
            "A stateless application tier treats every request as independent: state lives in the request, in a shared data store, or in a client-held token, never in one server's memory. That is what lets a load balancer send any request to any instance and lets you add or remove instances freely.",
          production:
            "In-memory sessions typically show up as sticky-session load balancer rules, mysterious logouts after deploys, and uneven load because one big session-heavy user pins traffic to one server. Moving sessions to a shared store or signed tokens is a standard prerequisite for horizontal scaling and zero-downtime deploys.",
          interview:
            "Say 'the app tier is stateless; sessions live in Redis or a signed token, so any instance can serve any request' and then put slow or bursty work like emails and thumbnails behind a queue. Both statements show you understand why tiers scale.",
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m01-l01-q4",
        lessonId: "m01-l01",
        conceptId: "m01-c2",
        type: "multi",
        prompt:
          "Which signals are good reasons to extract a module from a modular monolith into its own service? Select all that apply.",
        options: [
          {
            id: "a",
            text: "The module needs a very different scaling profile — for example, video transcoding that needs GPU workers while the rest of the app is I/O-bound.",
          },
          {
            id: "b",
            text: "A separate team owns the module and is blocked by the weekly release cadence of the shared deployable.",
          },
          {
            id: "c",
            text: "The company wants to say in a conference talk that it runs microservices.",
          },
          {
            id: "d",
            text: "The module's code lives in the same repository as the rest of the application.",
          },
        ],
        correct: ["a", "b"],
        explanation: {
          correct:
            "Independent scaling needs (GPU-heavy transcoding) and independent team release cadence are textbook extraction pressures. Repository layout and conference talks are not.",
          concept:
            "Extract a service when a concrete pressure — different scaling curve, independent ownership and cadence, fault isolation, or compliance — makes the cost of network calls and distributed operations worth paying.",
          production:
            "Teams that extract for fashion often end up with a distributed monolith: many services that must still deploy together, plus network latency and partial failure on every call. Teams that wait for a real pressure keep the monolith cheap for as long as it is the right tool.",
          interview:
            "Justify every boundary with a pressure and a cost: 'I would extract transcoding because it scales on GPU workers independently; I would keep checkout and billing together because they share one transaction.' That is a senior-level answer.",
          options: {
            a: "Correct — a genuinely different scaling profile is one of the strongest reasons to isolate a workload.",
            b: "Correct — independent release cadence for a separate owning team is a classic organisational pressure that microservices address.",
            c: "Not a reason. Architecture choices should follow constraints and costs, not marketing.",
            d: "Not a reason. A monorepo can build and deploy many services, and a polyrepo can hold one monolith; repository layout does not decide deployable boundaries.",
          },
        },
        difficulty: 2,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a new junior engineer why 'we'll use microservices' is not an architecture decision, and walk them through how you would choose an architecture for a 6-person startup's booking product.",
      audience:
        "A junior developer joining your team who has only built features inside a single web application.",
      rubric: [
        {
          id: "m01-l01-tb1",
          label: "Frames architecture as trade-offs tied to constraints",
          keywords: [
            ["tradeoff", "trade off", "tradeoffs", "constraint", "requirement", "pressure", "context", "cost"],
          ],
        },
        {
          id: "m01-l01-tb2",
          label: "Explains the monolith and modular monolith",
          keywords: [
            ["monolith", "modular"],
            ["simple", "single deploy", "one deploy", "fast", "easy", "boundar", "module", "transaction"],
          ],
        },
        {
          id: "m01-l01-tb3",
          label: "Explains microservice costs and benefits",
          keywords: [
            ["microservice", "services"],
            ["network", "distributed", "operational", "overhead", "failure", "complex", "independent", "separate"],
          ],
        },
        {
          id: "m01-l01-tb4",
          label: "Applies the recommendation to the six-person booking startup",
          keywords: [
            ["booking", "startup", "six", "6 person", "small team"],
            ["monolith", "modular", "start simple", "start with the simplest", "one deployable"],
          ],
        },
      ],
      sampleAnswer:
        "Saying 'we'll use microservices' names a deployment style, not an architecture decision. Architecture is about trade-offs tied to constraints: what the product must do, how well, for how many users, with what team and budget. For a six-person startup building a booking product, I would start with the simplest thing that works: a modular monolith. One deployable keeps testing, releasing, and operating simple, and a single database lets a booking and its slot update commit in one transaction. 'Modular' matters: scheduling, payments, notifications, and identity get explicit interfaces and own their data, so modules stay decoupled and can be extracted later. Microservices would buy independent deploys and independent scaling, but they cost network calls, partial failure, distributed consistency, more pipelines, and more on-call load — a bad trade for a small team with modest traffic. I would use a three-tier shape: clients talk through a load balancer to a stateless application tier backed by a database, and I would add a queue for slow work like reminder emails because that pressure is concrete. Then I would extract a service only when a module has a real pressure, such as its own scaling curve or owning team, and can own its data. That is what I would tell a junior engineer: name the constraint, name the trade-off, then choose the simplest design that satisfies it.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "System design is choosing components, boundaries, data flows, and trade-offs against requirements — not collecting technologies.",
        "High-level and low-level design are zoom levels: agree on boundaries and data flow first, then dive into tables, interfaces, and algorithms where the risk lives.",
        "Default to a modular monolith; extract a service only for a concrete pressure such as independent scaling, ownership, release cadence, or fault isolation.",
        "A three-tier design (client, stateless application, data) plus targeted supporting components is the default starting point for web systems.",
      ],
      interviewLine:
        "I start with the simplest architecture that meets the stated constraints, keep module and data boundaries clean so I can extract services later, and justify every component by the pressure it relieves.",
      furtherReading: [
        {
          title: "Monolith First",
          publisher: "Martin Fowler",
          url: "https://martinfowler.com/bliki/MonolithFirst.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Microservices architecture style",
          publisher: "Microsoft Learn (Azure Architecture Center)",
          url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices",
          verifiedOn: "2026-12-25",
        },
        {
          title: "N-tier architecture style",
          publisher: "Microsoft Learn (Azure Architecture Center)",
          url: "https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/n-tier",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m02-l01",
    moduleId: "m02",
    position: 1,
    title: "Requirements Engineering",
    objective:
      "Separate functional from non-functional requirements, turn vague product language into testable constraints, and tell availability, reliability, durability, latency, and cost targets apart.",
    estimatedMinutes: 35,
    difficulty: "foundation",
    kind: "standard",
    concepts: [
      {
        id: "m02-c1",
        moduleId: "m02",
        lessonId: "m02-l01",
        name: "Functional vs non-functional requirements — and making them testable",
        summary:
          "Functional requirements describe what the system does; non-functional requirements constrain how well it must do it. A requirement becomes testable only when it names a metric, a target, a condition or scope, and a way to measure it.",
        keyIdeas: [
          "Functional requirement: a behaviour or rule — 'a patient can cancel an appointment and the slot becomes bookable again'.",
          "Non-functional requirement (quality attribute): a measurable constraint on performance, availability, reliability, durability, security, compliance, cost, or operability.",
          "Non-functional requirements usually shape architecture more than functional ones: they decide whether you need caching, replication, queues, or multiple regions.",
          "A testable NFR names a metric, a target, a condition (load, scope, exclusions), and a measurement window: 'p95 search latency ≤ 400 ms at 300 searches/s, measured at the edge over 5-minute windows'.",
          "Words like fast, scalable, reliable, secure, modern, or user-friendly are wishes until rewritten; a requirement you cannot test is a requirement nobody can accept or reject.",
        ],
        recall: {
          prompt:
            "What is the difference between a functional and a non-functional requirement, and what four elements make a non-functional requirement testable?",
          rubric: [
            {
              id: "m02-c1-r1",
              label: "Defines functional requirements",
              keywords: [
                ["functional"],
                ["what", "behaviour", "behavior", "feature", "does", "action", "rule"],
              ],
            },
            {
              id: "m02-c1-r2",
              label: "Defines non-functional requirements as quality constraints",
              keywords: [
                ["non functional", "nonfunctional", "quality"],
                ["how well", "quality", "performance", "availability", "security", "reliability", "constraint", "attribute"],
              ],
            },
            {
              id: "m02-c1-r3",
              label: "Names the metric and target parts",
              keywords: [
                ["metric", "measure", "percentile", "p95", "latency", "uptime", "throughput", "success rate"],
                ["target", "number", "threshold", "under", "budget", "99", "less than"],
              ],
            },
            {
              id: "m02-c1-r4",
              label: "Names the condition or scope and the window or verification",
              keywords: [
                ["condition", "load", "loads", "scope", "peak", "rps", "per second", "requests per second", "searches per second", "traffic", "concurrent", "exclude", "exclusion", "where", "at edge", "volume"],
                ["window", "windows", "month", "monthly", "minute", "minutes", "measure", "measured", "measurement", "verification", "verified", "verify", "test", "tests", "tested", "drill", "monitor", "monitoring"],
              ],
            },
          ],
        },
      },
      {
        id: "m02-c2",
        moduleId: "m02",
        lessonId: "m02-l01",
        name: "Availability, reliability, and durability are three different promises",
        summary:
          "Availability is how often the service is usable; reliability is how often it does the right thing; durability is whether acknowledged data survives failures. A system can be up and still lose or corrupt data.",
        keyIdeas: [
          "Availability is the fraction of time the service is usable, or the fraction of valid requests served successfully — state which. 99.9% of a 30-day month allows 43.2 minutes of unavailability; 99.99% allows 4.32 minutes.",
          "Reliability is the probability that the system produces correct results over a period. It includes correctness, not just 'not down'.",
          "Durability is the guarantee that data, once acknowledged, survives disk, node, or region failures. It is expressed in nines of durability or as RPO (maximum acceptable data loss) and RTO (maximum acceptable recovery time).",
          "An availability target with an 'excluding maintenance' loophole, or no stated measurement point, is not testable. Say how planned maintenance counts.",
          "Every extra nine costs money and design complexity, so choose targets from user and business impact rather than aspiration.",
        ],
        recall: {
          prompt:
            "Explain the difference between availability, reliability, and durability, and give one concrete example of a system that meets an availability target while failing reliability or durability.",
          rubric: [
            {
              id: "m02-c2-r1",
              label: "Defines availability",
              keywords: [
                ["availability"],
                ["up", "usable", "uptime", "time", "online", "available", "success", "succeed", "successful", "request", "requests", "fraction"],
              ],
            },
            {
              id: "m02-c2-r2",
              label: "Defines reliability as correct success over time",
              keywords: [
                ["reliability"],
                ["correct", "success", "right", "error", "result", "mistake", "bug", "wrong", "accurat"],
              ],
            },
            {
              id: "m02-c2-r3",
              label: "Defines durability as data surviving failure",
              keywords: [
                ["durability", "durable"],
                ["data", "survive", "lost", "loss", "rpo", "rto", "persist", "acknowledg", "corrupt"],
              ],
            },
            {
              id: "m02-c2-r4",
              label: "Gives a concrete example of the distinction",
              keywords: [
                ["example", "for instance", "returns 200", "returns ok", "returns success", "reports success", "reports ok", "says success", "looks healthy", "double charge", "duplicate", "lost write", "loses", "lost", "dropped", "silently"],
              ],
            },
          ],
        },
      },
      {
        id: "m02-c3",
        moduleId: "m02",
        lessonId: "m02-l01",
        name: "Latency targets and cost constraints: NFRs compete",
        summary:
          "Latency targets must be percentiles with a scope under a stated load; cost is also a requirement, not an afterthought. Because non-functional requirements trade off against each other, they need explicit priorities.",
        keyIdeas: [
          "Use percentiles (p50, p95, p99), never averages: a 200 ms average can hide 5% of users waiting 4 seconds.",
          "State where and what is measured: server-side, at the edge, or on the client; which flow; which load; and what is excluded (for example third-party payment time).",
          "Cost constraints are NFRs too: 'infrastructure ≤ $18,000/month at 3× peak' or '≤ $0.40 per 100 orders'. They make trade-offs concrete.",
          "Scalability becomes testable only when quantified: 'handle 5× today's peak (from 4k to 20k requests/s) while keeping p95 ≤ 300 ms and cost per 1,000 requests within budget'.",
          "When NFRs conflict — consistency versus multi-region latency versus cost — rank them and write down which one gives way first.",
        ],
        recall: {
          prompt:
            "How do you write a testable latency target, and why is cost a non-functional requirement that must be prioritised against latency and availability?",
          rubric: [
            {
              id: "m02-c3-r1",
              label: "Uses percentiles rather than averages",
              keywords: [
                ["p95", "p99", "percentile", "percentiles", "p 95", "tail"],
                ["average", "mean", "not average", "distribution", "hide"],
              ],
            },
            {
              id: "m02-c3-r2",
              label: "States load and measurement scope",
              keywords: [
                ["load", "rps", "requests per second", "qps", "peak", "concurrent"],
                ["scope", "where", "edge", "server", "client", "endpoint", "window", "measured", "exclude", "exclusion"],
              ],
            },
            {
              id: "m02-c3-r3",
              label: "Treats cost as an explicit requirement",
              keywords: [
                ["cost", "costs", "budget", "dollar", "dollars", "spend", "spending", "price", "pricing", "money", "unit cost"],
              ],
            },
            {
              id: "m02-c3-r4",
              label: "Explains that competing NFRs must be prioritised",
              keywords: [
                ["tradeoff", "trade off", "tradeoffs", "conflict", "compete", "priorit", "rank", "give way", "sacrifice"],
              ],
            },
          ],
        },
      },
    ],
    prerequisites: ["m01-l01"],
    problem: {
      title: "The refund that paid twice",
      scenario:
        "At an online marketplace, QA signs off on a refund feature: every test confirms that a refund creates exactly one refund record and calls the payment provider once. In production, the mobile app sometimes retries a refund request after a slow response, and support finds customers receiving two refunds. The product manager says: 'Refunds working is a functional requirement, and we implemented it. Retries are an edge case.'",
      prediction: {
        prompt: "Which statement best diagnoses the gap?",
        options: [
          {
            id: "a",
            text: "The refund feature is missing a functional requirement; the team needs a new story that says 'refund each payment once'.",
          },
          {
            id: "b",
            text: "The functional behaviour is specified, but the non-functional requirement for correctness under retries — exactly one refund per logical request, even with duplicate calls — is missing, untestable, and untested.",
          },
          {
            id: "c",
            text: "This is only a low-level design bug; non-functional requirements say nothing about duplicate refunds.",
          },
          {
            id: "d",
            text: "The payment provider is at fault; the system design should assume the network never retries requests.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "Functional requirements describe what the system does in the normal case; they rarely say how it must behave under retries, concurrency, partial failure, or load. 'Customers must never receive more than one refund per refund request, even when the client retries or the network duplicates a call' is a testable reliability NFR (a correctness constraint). Once written down, it drives a design decision (idempotency keys) and a test (send the same request twice, assert one refund). Option A confuses a missing quality under edge conditions with a new user-facing behaviour; C wrongly fences NFRs off from correctness; D accepts a broken promise about a network behaviour that will always occur.",
      },
    },
    concept: {
      heading: "Turn wishes into constraints you can test",
      plain:
        "A product brief is a conversation starter, not a specification. 'Checkout should be fast and reliable during sales' contains two wishes and zero testable requirements. Requirements engineering turns those wishes into engineering constraints. Functional requirements say what the system does; non-functional requirements say how well it must do it — and those qualities are usually what force real architecture decisions. A cache, a read replica, a queue, or a second region exists because of a quality target, and each costs money and adds failure modes. So a strong designer rewrites vague adjectives into measurable statements: a metric, a target, a condition and scope, and a way to verify them. When two targets conflict — say, 99.99% availability inside a fixed budget — that conflict is a design discussion to have now, not a surprise in production.",
      analogy:
        "Building a house: functional requirements are 'three bedrooms, a kitchen with a gas hob, a front door that locks.' Non-functional requirements are 'withstands 120 km/h wind, stays between 20 and 24 °C in winter, costs no more than $X, and is finished by June.' You would not accept 'make the house good and fast' from a builder, you would not gold-plate the garage while the roof leaks, and if the budget cannot cover both the wind rating and the heated floors, you decide before pouring concrete.",
      definition:
        "A functional requirement specifies a behaviour or rule the system must perform. A non-functional requirement (quality attribute) specifies a measurable constraint on how the system performs it, covering performance, availability, reliability, durability, security, compliance, cost, and operability. A requirement is testable when a third party could verify pass or fail with a stated measurement.",
      example:
        "For a clinic booking service. FR-1: 'A patient can cancel a confirmed appointment; the slot becomes bookable again.' NFR-1 (latency): 'Search returns the first page in ≤ 400 ms at p95 when 10,000 future appointments are stored, at loads up to 300 searches per second, measured at the edge over 5-minute windows.' NFR-2 (availability and correctness): '99.9% of booking requests each calendar month succeed without error; failed or retried requests never create duplicate or partial bookings, and planned maintenance counts against the target.' NFR-3 (durability): 'Once a booking is confirmed, it is recoverable with at most 5 minutes of data loss (RPO ≤ 5 min) and restored within 1 hour (RTO ≤ 1 h), verified by a quarterly restore drill.' NFR-4 (cost): 'Monthly infrastructure spend ≤ $12,000 at 3× current peak.'",
      blocks: [
        {
          title: "The four-part test for a non-functional requirement",
          body: "1. Metric: what is measured — p95 latency, success ratio, requests per second, lost writes, dollars per month. 2. Target: the numeric threshold and direction — ≤ 400 ms, ≥ 99.9%, ≤ $12,000. 3. Condition and scope: under what load, for which flow, measured where, and what is excluded — 'at 300 searches/s, at the edge, excluding third-party payment time'. 4. Window and verification: over what period and how it is checked — 'per calendar month', '5-minute windows in synthetic monitoring', 'quarterly restore drill'. Remove any part and disputes follow: an average replaces a tail, a 99.9% claim hides an exclusion list, or a latency number passes in staging and fails on the biggest sales day of the year.",
        },
        {
          title: "How to handle conflicting NFRs",
          body: "Quality targets compete for the same budget: strong multi-region consistency costs latency, 99.99% costs redundancy, and a strict $5,000/month cap limits both. Do not average the conflict away. Write the priority order explicitly — for example, correctness of payments first, availability of browsing second, p95 search latency third, cost fourth — and state the consequence ('if the budget is binding, we keep one warm standby region and accept an RTO of up to 30 minutes instead of 5'). Also separate the requirement from the solution: 'handle 5× peak without exceeding p95 300 ms' is a requirement; 'use Kubernetes with 40 pods' is one possible answer and does not belong in the requirement.",
        },
      ],
      diagram: {
        kind: "compare",
        title: "Functional vs non-functional requirements",
        caption:
          "Functional requirements describe behaviour; non-functional requirements constrain quality. Both need acceptance tests — NFRs simply measure properties (load, uptime, recovery, cost) instead of user actions.",
        alt: "Side-by-side comparison. Functional requirements ask 'what does it do?': patients cancel appointments, the slot is freed, a confirmation is sent; tested with scenario and acceptance steps; usually local to one feature. Non-functional requirements ask 'how well must it do it?': p95 search latency of 400 ms at 300 searches per second, 99.9% monthly booking success with no duplicates, RPO of 5 minutes and RTO of 1 hour, infrastructure cost under a fixed monthly budget; tested by load tests, monitoring, restore drills, and cost reports.",
        left: {
          title: "Functional requirements (what it does)",
          items: [
            "Behaviour and rules: a patient cancels an appointment, the slot is freed, a confirmation is sent",
            "Acceptance test: given a confirmed booking, when the patient cancels, then the slot is bookable again",
            "Usually local to one feature or module",
            "Example: 'A patient may hold at most two active appointments.'",
          ],
        },
        right: {
          title: "Non-functional requirements (how well it must do it)",
          items: [
            "Latency: p95 search ≤ 400 ms at 300 searches/s, measured at the edge",
            "Availability and reliability: 99.9% of monthly bookings succeed; no duplicates on retry",
            "Durability: RPO ≤ 5 minutes, RTO ≤ 1 hour, verified by restore drills",
            "Cost: infrastructure ≤ $12,000/month at 3× peak",
          ],
        },
      },
    },
    interaction: {
      kind: "decision",
      title: "Triage the clinic-booking requirements brief",
      description:
        "Six lines from a product brief land on your desk. Select the three that are testable non-functional requirements you can design and accept against; reject functional behaviours, vague wishes, and contradictory bundles.",
      config: m02DecisionConfig,
      objective:
        "Choose exactly three statements that are testable non-functional requirements and would legitimately shape the architecture.",
    },
    worked: {
      title: "Rewriting 'fast and always available' into a requirements baseline",
      scenario:
        "TicketWave sells event tickets. The brief for its next architecture review says: 'The site must be fast, stay up during popular on-sales, and never lose an order. We must also keep cloud costs under control.' Last year a headline show sold 40,000 tickets in 10 minutes; the site slowed to 12-second page loads at minute two, and two customers were charged twice after retrying.",
      steps: [
        {
          decision:
            "Separate behaviour from quality: list the core functional flows (browse events, view seats, create order, pay, issue ticket) and refuse to accept 'fast' or 'reliable' as written.",
          why: "You cannot design for qualities you have not separated from features. The flows tell you which paths need targets: browsing and the seat map are read-heavy, while order creation and payment are write-heavy and must never double-charge.",
          tradeoff:
            "Spending the first half hour of a review decomposing flows delays diagramming, but it prevents the classic failure of optimising the homepage while checkout falls over.",
        },
        {
          decision:
            "Turn each vague quality into a metric, target, condition, and window. Instead of 'fast': 'During an on-sale of 40,000 tickets in 10 minutes (about 67 orders/s on average; plan for a 5× burst, about 333 orders/s), p95 seat-availability reads are ≤ 300 ms at the edge and p95 order creation is ≤ 800 ms server-side, excluding payment-provider time.' For uptime: '99.9% of order-creation requests succeed per on-sale event; retries never create duplicate charges.'",
          why: "Numbers force scope: you state what is excluded, which load you are sizing for, and what 'up' means (successful orders, not just a green homepage). 40,000 tickets in 10 minutes is 4,000 per minute, about 67 per second on average; the 5× burst of about 333 orders/s is the real design driver, not monthly average traffic.",
          tradeoff:
            "Targets that are too tight inflate cost through extra capacity and complexity; targets that are too loose let the system fail the business. Start from what the business can tolerate and revise after load tests.",
        },
        {
          decision:
            "Write the data promises explicitly: 'Once an order is confirmed, it is never lost inside the region (RPO = 0 for confirmed orders), and any retry of the same checkout attempt produces at most one charge.' Classify both as reliability and durability NFRs, and add a cost constraint: 'infrastructure cost per on-sale ≤ $6,000 at the 5× burst.'",
          why: "The double-charge incident was a missing correctness-under-retry requirement, not a payment-provider bug. Making it explicit creates the acceptance test (replay the same request) and justifies an idempotency key. The cost cap turns 'keep costs under control' into a design constraint that competes openly with over-provisioning.",
          tradeoff:
            "RPO = 0 for confirmed orders inside a region requires synchronous replication and limits how cheaply you can run. If the business prefers lower cost, negotiate RPO ≤ 1 minute and document the accepted risk.",
        },
        {
          decision:
            "Rank the NFRs and map each to a verification method: (1) no duplicate or lost confirmed orders — replay and idempotency tests; (2) 99.9% order success during on-sales — production SLO dashboard; (3) p95 latency targets — on-sale load tests; (4) cost cap — monthly cost report per event.",
          why: "Ranking resolves conflicts in advance: if the cost cap collides with 99.9% success at 5× burst, the team knows which target gives way. Mapping each requirement to a test stops it from becoming decoration in a document nobody opens.",
          tradeoff:
            "A strict ranking can feel rigid when stakeholders disagree. Revisit it at each review, but never leave a conflict unowned.",
        },
      ],
      takeaway:
        "Requirements engineering is not paperwork. It converts product adjectives into design drivers and acceptance tests, exposes conflicts early, and gives you a defensible reason for every component and cost you propose.",
    },
    practice: {
      title: "Rewrite DishDash's launch brief into testable requirements",
      prompt:
        "DishDash is launching scheduled food orders in one city. The product brief reads: (1) 'Customers can schedule an order for a later time and pay in the app.' (2) 'The app must be fast.' (3) 'Restaurants must see new scheduled orders immediately and never miss one.' (4) 'The system should scale for growth and be reliable.' (5) 'We need to keep costs low.' Launch assumptions: 40,000 daily active customers, each placing 0.2 orders per day, with 60% of scheduled orders arriving in the 18:00–20:00 dinner window; restaurants are notified by webhook and a dashboard. Produce a requirements table with at least three testable functional requirements and four testable non-functional requirements (covering performance, availability/reliability, durability, and cost), and identify one conflict between targets with a proposed resolution.",
      hints: [
        "Keep functional requirements as behaviours (schedule, pay, notify, cancel) and convert every 'fast / scalable / reliable / low cost' line into metric + target + condition + window.",
        "Estimate the dinner rush from the assumptions: 40,000 × 0.2 = 8,000 orders/day; 60% = 4,800 orders in the two-hour window, about 0.67 orders/s on average and roughly 2 orders/s at a 3× burst. The numbers are small, so the hard parts are correctness and notification, not internet-scale traffic.",
        "For 'never miss one', write two requirements: availability of the notification path and durability of the order once accepted. For the conflict, compare 'zero notification delay' with 'keep costs low' — decide what you pay for and what you queue and retry.",
      ],
      checklist: [
        "Separates at least three functional behaviours, each with an observable acceptance condition",
        "Writes four NFRs that each include a metric, a target, a condition or scope, and a window or verification method",
        "Distinguishes availability (service usable), reliability (orders handled correctly, notifications not missed), and durability (confirmed orders and schedules survive failure)",
        "Quantifies the dinner-rush load from the given assumptions and uses it in the performance and reliability NFRs",
        "Turns the cost line into a concrete budget or unit-cost constraint",
        "Names a real conflict between targets and states which one takes priority, or the trade-off accepted",
      ],
      modelAnswer:
        "Load baseline. 40,000 DAU × 0.2 orders/day = 8,000 orders/day. 60% are scheduled in the 18:00–20:00 window: 4,800 orders in 120 minutes = 40 orders/minute ≈ 0.67 orders/s on average; at a 3× burst that is about 2 orders/s. These are modest numbers, so the requirements that matter are latency under that load, notification correctness, durability of accepted orders, and cost — not raw throughput.\n\nFunctional requirements.\nFR-1 Schedule an order: a customer selects a future slot at least 30 minutes ahead, pays, and the order becomes status = Scheduled with a visible confirmation; acceptance: the order appears in the customer's list and the restaurant dashboard within 2 seconds of payment success.\nFR-2 Notify the restaurant: for every accepted scheduled order, the system emits an order.scheduled event to the restaurant's webhook endpoint and shows the order in the dashboard; acceptance: an event with a unique event id is delivered for each accepted order.\nFR-3 Cancel or modify: a customer can cancel for free until the restaurant accepts the order; acceptance: the status changes and the restaurant is notified.\nFR-4 Customer status view: the customer sees Scheduled, Preparing, and Cancelled states; acceptance: a status change is visible within 2 seconds.\n\nNon-functional requirements.\nNFR-1 Performance: at dinner peak (2 orders/s, with 10× headroom to 20 orders/s), p95 of POST /orders ≤ 500 ms server-side, excluding payment-provider time, measured over 5-minute windows; restaurant dashboard list p95 ≤ 300 ms at the same load.\nNFR-2 Availability and reliability: 99.9% of order-creation requests each calendar month succeed; 99.95% of order.scheduled notifications are delivered within 5 seconds at p95, with retries for up to 15 minutes. Delivery is at-least-once, so restaurants may receive a duplicate and must deduplicate by event id; no accepted order is ever missing from the dashboard, which is the source of truth.\nNFR-3 Durability: once POST /orders returns 201, the order and its scheduled time survive the loss of any single availability zone; RPO ≤ 1 minute and RTO ≤ 30 minutes, verified by a quarterly restore drill and a zone-failure game day.\nNFR-4 Cost: infrastructure spend ≤ $2,500/month at 3× dinner-peak traffic, with cost per 100 orders ≤ $3.00 reported monthly; scaling beyond the cap raises an alert rather than silently increasing spend.\nNFR-5 Security and compliance (brief): card data never touches our servers (tokenised through the payment provider); personal data is encrypted in transit and at rest.\n\nConflict and resolution. 'Restaurants see new scheduled orders immediately and never miss one' conflicts with 'keep costs low' if it means exactly-once, zero-delay delivery around the clock. Resolution: accept up to 5 seconds p95 notification delay and at-least-once delivery with consumer deduplication, backed by a dashboard that always shows the durable order; do not pay for synchronous fan-out or dedicated capacity for every restaurant. Priority order: no lost accepted orders first, order API latency second, notification speed third, cost cap fourth — and if the cost cap binds, we add a queue and batch retries before adding servers.",
    },
    questions: [
      {
        id: "m02-l01-q1",
        lessonId: "m02-l01",
        conceptId: "m02-c1",
        type: "scenario",
        scenario:
          "A team ships all 48 functional stories for a hotel booking site. QA signs every story off in a staging environment with one test user. On the first holiday weekend, search takes 9 seconds, and some customers who click 'Book' twice are charged twice. The product owner says: 'But every requirement passed.'",
        prompt: "What is the most accurate diagnosis?",
        options: [
          {
            id: "a",
            text: "The functional stories were poorly implemented; the team should rewrite the same stories in more detail.",
          },
          {
            id: "b",
            text: "The functional behaviour is present, but the non-functional requirements — latency under realistic load and correctness under duplicate submissions — were never written as testable constraints or tested.",
          },
          {
            id: "c",
            text: "The requirements are fine; the failures are purely infrastructure problems that no requirement could have anticipated.",
          },
          {
            id: "d",
            text: "The team should have written low-level class designs before any stories; that alone would have prevented both problems.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Functional stories check behaviour under friendly conditions. Nothing in the brief made latency-under-load or exactly-once booking testable, so neither was designed for or verified. Those are missing non-functional requirements, not missing features.",
          concept:
            "Functional requirements describe what the system does; non-functional requirements constrain how well it does it. NFRs are still requirements: they need a metric, target, condition, and test, and they are usually what force design decisions such as caching, load testing, or idempotency keys.",
          production:
            "A common failure pattern is a backlog full of 'As a user, I can…' stories with no quality targets attached. Teams then discover performance and concurrency problems in production because staging with one user never exercises either. Adding NFRs with explicit load profiles and retry tests to the definition of done closes that gap.",
          interview:
            "When a prompt lists features, immediately ask (or propose) the quality targets: how many users, what load, what latency at p95, what happens on retry. That move signals you think like a designer, not just a feature implementer.",
          options: {
            a: "The stories may need more detail, but the failures are not missing behaviours — 'search works' and 'booking works' are implemented. They fail on qualities the stories never constrained.",
            b: "Correct. Missing, untestable NFRs for load and duplicate submissions explain both symptoms, and the single-user staging test explains why QA never saw them.",
            c: "Requirements can and must anticipate qualities: 'p95 search under load' and 'no duplicate bookings on retry' are exactly the kind of constraints that would have driven load tests and idempotency.",
            d: "LLD matters, but no class diagram substitutes for a stated quality target. Without a requirement for retry-safe booking, the design has no reason to include idempotency.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m02-l01-q2",
        lessonId: "m02-l01",
        conceptId: "m02-c2",
        type: "mcq",
        prompt:
          "A photo-backup service advertises 99.9% monthly availability, measured as uptime, on a 30-day month. Last month its API stayed online the entire month, but a replication bug caused 2% of uploaded photos to be acknowledged and then silently lost. Which verdict is correct?",
        options: [
          {
            id: "a",
            text: "It met both availability and reliability, because the API never went offline.",
          },
          {
            id: "b",
            text: "It met the availability uptime number (none of its 43.2-minute monthly budget was used) but failed reliability, because requests did not produce correct results, and failed durability for the lost photos.",
          },
          {
            id: "c",
            text: "It failed availability, because 2% of uploads were lost, so uptime was only 98%.",
          },
          {
            id: "d",
            text: "It failed durability only; reliability is simply another word for uptime.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "A 30-day month has 30 × 24 × 60 = 43,200 minutes; 0.1% of that is 43.2 minutes. The service used none of that budget because it stayed up, so the uptime target was met. But 2% of acknowledged uploads were silently lost: results were not correct (reliability failed) and acknowledged data did not survive (durability failed).",
          concept:
            "Availability is about being usable; reliability is about producing correct, successful results over time; durability is about acknowledged data surviving failures. They are separate promises and need separate targets and tests.",
          production:
            "A service can be 'green' on its uptime dashboard while corrupting or losing data — replication bugs, silent write failures, or backup jobs that have not restored successfully in months. That is why mature teams add correctness SLIs and periodic restore drills rather than trusting uptime alone.",
          interview:
            "If you mention availability, immediately separate reliability and durability: '99.9% uptime, 99.9% of writes correct, and once acknowledged, data survives a zone loss with RPO ≤ 1 minute.' That precision sets you apart.",
          options: {
            a: "Uptime alone does not satisfy reliability. Reliability is about correct results; losing acknowledged photos is a reliability failure even if the API never went down.",
            b: "Correct. 43.2 minutes is the full monthly downtime budget for 99.9%, and losing acknowledged photos breaks both reliability (correct results) and durability (data survives).",
            c: "Availability here is measured as uptime, which was 100%, not 98%. Losing 2% of uploads is a reliability and durability failure rather than downtime — though if availability were defined as upload success rate, the target definition would matter.",
            d: "Reliability is not another word for uptime; it includes correctness. Saying 'durability failed only' misses the reliability failure for customers whose acknowledged uploads vanished.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m02-l01-q3",
        lessonId: "m02-l01",
        conceptId: "m02-c1",
        type: "short",
        prompt:
          "Rewrite each vague line from a ride-hailing brief into a testable non-functional requirement. Each rewrite must include a metric, a target, a condition or scope, and a window or verification method. Lines: (1) 'The app must be fast.' (2) 'The service must be reliable.' (3) 'The system must scale for growth.' (4) 'We must keep costs low.'",
        rubric: [
          {
            id: "m02-l01-q3-r1",
            label: "Turns 'fast' into a percentile latency target under a stated load",
            keywords: [
              ["p95", "p99", "percentile", "p 95"],
              ["latency", "response time", "respond", "ms", "milliseconds", "second", "seconds"],
              ["rps", "requests per second", "peak", "load", "concurrent"],
            ],
          },
          {
            id: "m02-l01-q3-r2",
            label: "Turns 'reliable' into a success or correctness target with a window",
            keywords: [
              ["reliable", "reliability", "success", "succeed", "successful", "correct"],
              ["99", "percent", "error rate", "failure rate"],
              ["month", "peak", "load", "window", "request", "trip", "ride", "booking", "duplicate", "correct"],
            ],
          },
          {
            id: "m02-l01-q3-r3",
            label: "Turns 'scale' into a quantified growth condition with preserved targets",
            keywords: [
              ["scale", "scalab", "growth", "grow", "handle", "support", "capacity"],
              ["times", "double", "triple", "fold", "rps", "peak", "concurrent", "users", "drivers", "requests per second"],
              ["p95", "latency", "within", "without", "maintain", "same", "budget", "hours", "minutes", "days"],
            ],
          },
          {
            id: "m02-l01-q3-r4",
            label: "Turns 'low cost' into a concrete budget or unit-cost constraint",
            keywords: [
              ["cost", "costs", "budget", "spend", "spending", "dollars", "usd", "pricing", "per ride", "per trip", "per request", "per month"],
              ["month", "monthly", "ride", "rides", "trip", "trips", "request", "requests", "user", "users", "order", "orders", "quarter", "year", "cap", "capped", "limit", "limits", "ceiling", "maximum", "max", "budget", "under", "below", "less than", "at most", "no more"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "Model rewrites. (1) Fast: 'At 1,500 ride requests per second during weekday peaks, p95 of POST /rides is ≤ 400 ms server-side and p99 ≤ 1 s, measured over 5-minute windows.' (2) Reliable: 'Each calendar month, 99.9% of ride requests succeed; completed trips are never double-charged and a retried request never creates two trips.' (3) Scale: 'Handle 5× today's peak (from 300 to 1,500 requests per second) while keeping p95 ≤ 400 ms, verified by quarterly load tests at 5×.' (4) Cost: 'Infrastructure spend is ≤ $14,000 per month at 3× peak, and cost per completed trip is ≤ $0.08.' Each rewrite names a metric, a numeric target, a condition or scope, and a window or verification method.",
          concept:
            "A testable NFR = metric + target + condition/scope + window or verification. The same four-part structure works for latency, reliability, scalability, cost, security, and durability.",
          production:
            "When a brief says 'fast, reliable, scalable, cheap', a designer returns four measurable statements and asks stakeholders to confirm or adjust the numbers. That converts arguments about adjectives into decisions about trade-offs and cost.",
          interview:
            "If the interviewer says 'the system must be fast', offer a concrete rewrite with a number and the load condition, then note that you would confirm the target with the interviewer. Proposing testable constraints is a strong signal.",
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m02-l01-q4",
        lessonId: "m02-l01",
        conceptId: "m02-c3",
        type: "multi",
        prompt:
          "Which statements are written as testable non-functional requirements? Select all that apply.",
        options: [
          {
            id: "a",
            text: "At 500 pickup-ETA requests per second, p95 response time is ≤ 250 ms as measured at the edge over 5-minute windows.",
          },
          {
            id: "b",
            text: "Riders can see the driver's location on a map and call the driver from the trip screen.",
          },
          {
            id: "c",
            text: "Once a trip is marked completed, the fare record must survive the loss of any single data-centre zone, with zero acknowledged trips lost.",
          },
          {
            id: "d",
            text: "The app should feel modern, be user-friendly, and handle whatever growth happens.",
          },
        ],
        correct: ["a", "c"],
        explanation: {
          correct:
            "Option A is a testable latency NFR: metric (p95), target (≤ 250 ms), load (500 requests/s), measurement point (edge), and window (5-minute). Option C is a testable durability NFR: a specific failure (loss of one zone) and a measurable outcome (zero acknowledged trips lost).",
          concept:
            "Non-functional requirements constrain qualities — latency, durability, security, cost. They need a measurable condition so that a test, monitor, or drill can prove them.",
          production:
            "NFRs like A become load-test assertions and production SLOs; NFRs like C become failure-injection tests and restore or failover drills. Vague lines like D become endless debates about whether the system is 'good enough'.",
          interview:
            "A quick way to look senior is to classify candidate requirements out loud: 'B is functional; A and C are testable NFRs; D is a wish that needs numbers and priorities.'",
          options: {
            a: "Correct — latency, load, measurement point, and window are all stated, so it is directly testable.",
            b: "This is functional: it describes behaviour a rider can perform, not a measurable quality constraint.",
            c: "Correct — it states a specific failure condition and a measurable durability outcome (zero acknowledged trips lost when one zone is lost).",
            d: "Not testable: 'modern', 'user-friendly', and 'whatever growth happens' contain no metric, target, or condition.",
          },
        },
        difficulty: 2,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "A product manager hands you the line: 'The system must be highly available and fast, and never lose data.' Explain how you would turn it into requirements you can design and test against, using a food-delivery app as the example.",
      audience:
        "A product manager or junior engineer who has not worked with non-functional requirements before.",
      rubric: [
        {
          id: "m02-l01-tb1",
          label: "Separates functional from non-functional requirements",
          keywords: [
            ["functional"],
            ["non functional", "nonfunctional", "quality"],
          ],
        },
        {
          id: "m02-l01-tb2",
          label: "Names the parts of a testable requirement",
          keywords: [
            ["metric", "measure"],
            ["target", "number", "threshold"],
            ["condition", "load", "scope", "window", "peak"],
          ],
        },
        {
          id: "m02-l01-tb3",
          label: "Distinguishes availability, reliability, and durability",
          keywords: [
            ["availability"],
            ["reliability"],
            ["durability", "durable", "rpo", "rto"],
          ],
        },
        {
          id: "m02-l01-tb4",
          label: "Mentions percentile latency and cost or trade-offs",
          keywords: [
            ["p95", "p99", "percentile", "tail", "average"],
            ["cost", "costs", "spending", "budget", "tradeoff", "trade off", "priorit", "conflict", "compete", "competing"],
          ],
        },
      ],
      sampleAnswer:
        "First I would separate functional requirements from non-functional ones. 'Customers can place an order and track a courier' is functional: it describes behaviour. 'Highly available, fast, never lose data' are non-functional requirements — quality constraints on how well the system works — and as written they are wishes, not requirements. To make one testable I add four things: a metric, a target, a condition or scope, and a window or verification method. For example, 'fast' becomes: at dinner peak of 1,200 orders per second, p95 of POST /orders is under 400 ms server-side and p99 under 1 second, measured over five-minute windows. I use percentiles because an average hides the slowest users. Next I split the promises that people lump together. Availability is whether the service is usable — say 99.9% of order requests succeed each calendar month; on a 30-day month that allows about 43 minutes of failure. Reliability is whether results are correct: no duplicate charges when a customer retries, no dropped orders. Durability is whether acknowledged data survives failures: once an order is confirmed, RPO under one minute and RTO under 30 minutes, checked by a restore drill. Finally, cost is an NFR too, so I would add a budget such as infrastructure under a set dollar amount per month at 3x peak, and state the priority order between cost, availability, latency, and consistency. If the budget conflicts with 99.99%, we decide now which target gives way, rather than discovering it during a dinner rush.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Functional requirements say what the system does; non-functional requirements say how well — and they usually drive the architecture.",
        "A requirement is testable only with a metric, a target, a condition or scope, and a window or verification method.",
        "Availability (usable), reliability (correct results over time), and durability (acknowledged data survives) are distinct promises; 99.9% of a 30-day month is 43.2 minutes.",
        "Latency targets use percentiles under a stated load; cost is an NFR too, and conflicting targets must be ranked explicitly.",
      ],
      interviewLine:
        "Before drawing components I turn vague qualities into testable targets — metric, number, load, and window — and rank them, because every target rules some architectures in and others out.",
      furtherReading: [
        {
          title: "Service Level Objectives",
          publisher: "Google (Site Reliability Engineering)",
          url: "https://sre.google/sre-book/service-level-objectives/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Implementing SLOs",
          publisher: "Google (The Site Reliability Workbook)",
          url: "https://sre.google/workbook/implementing-slos/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Reliability Pillar — AWS Well-Architected Framework",
          publisher: "Amazon Web Services",
          url: "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m03-l01",
    moduleId: "m03",
    position: 1,
    title: "Capacity Estimation",
    objective:
      "Estimate requests per second, storage, and bandwidth from explicit assumptions — including peak multipliers, read/write splits, replication, and retention — and communicate uncertainty honestly.",
    estimatedMinutes: 40,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m03-c1",
        moduleId: "m03",
        lessonId: "m03-l01",
        name: "From DAU to QPS: average, peak, and read/write split",
        summary:
          "Daily active users times actions per user gives requests per day. Divide by 86,400 seconds for average QPS, multiply by a peak factor for the load you provision for, and split reads from writes because the two paths scale differently.",
        keyIdeas: [
          "Average QPS = (DAU × actions per user per day) ÷ 86,400 seconds. A day has 86,400 seconds, close to 10^5 for quick mental arithmetic.",
          "Provision for peak, not average: peak QPS = average QPS × peak factor (commonly 2–5× for consumer apps, higher for event-driven spikes), derived from the busiest period rather than guessed.",
          "Split reads and writes: feeds and content apps are usually read-heavy (often 10:1 or more), and the read and write paths use different caches, databases, and scaling strategies.",
          "State every assumption — DAU, actions per user, peak factor — because the arithmetic is easy and defending the inputs is the skill.",
          "Sanity check: 1 million requests per day is about 11.6 requests per second averaged over 24 hours.",
        ],
        recall: {
          prompt:
            "How do you estimate average and peak requests per second from daily active users, and why should reads and writes be estimated separately?",
          rubric: [
            {
              id: "m03-c1-r1",
              label: "States the DAU-to-QPS formula",
              keywords: [
                ["dau", "daily active users", "daily active user", "users", "user", "actions"],
                ["86400", "86 400", "seconds", "day"],
                ["qps", "requests per second", "rps"],
              ],
            },
            {
              id: "m03-c1-r2",
              label: "Applies a peak factor to the average",
              keywords: [
                ["peak", "peaks", "busiest", "spike", "spikes", "peak traffic"],
                ["average", "multipl", "factor", "times", "multiply", "multiplier"],
              ],
            },
            {
              id: "m03-c1-r3",
              label: "Explains why reads and writes are split",
              keywords: [
                ["read", "reads", "reading"],
                ["write", "writes", "writing"],
                ["different", "split", "separate", "ratio", "heavy", "path", "cache", "scale", "database"],
              ],
            },
            {
              id: "m03-c1-r4",
              label: "Mentions stating assumptions explicitly",
              keywords: [
                ["assumption", "assume", "state", "explicit", "document", "justify"],
              ],
            },
          ],
        },
      },
      {
        id: "m03-c2",
        moduleId: "m03",
        lessonId: "m03-l01",
        name: "Storage and bandwidth: writes, bytes, replication, retention",
        summary:
          "Storage grows with writes, not reads: writes per day × bytes per write × replication factor × retention days, plus overhead. Bandwidth is requests per second × payload size, converted from bytes to bits.",
        keyIdeas: [
          "Storage per day = writes per day × average bytes per write. Total = that × replication factor × retention days × (1 + overhead for indexes, metadata, backups, and headroom).",
          "Reads add no stored data apart from caches and derived copies. Writes are cumulative, and media-heavy writes dominate, so estimate images or video separately from text.",
          "Replication multiplies raw storage (3 replicas = 3×); retention multiplies by time (365 days per year, 1,095 days for 3 years, 1,825 days for 5 years).",
          "Bandwidth = requests per second × payload bytes; multiply by 8 for bits per second (1 GB/s = 8 Gbps). In read-heavy products, egress is far larger than ingress.",
          "A CDN or cache can absorb most egress for cacheable content; personalised or dynamic responses still consume origin bandwidth.",
        ],
        recall: {
          prompt:
            "Write the formulas for estimating storage and bandwidth from writes and traffic, and explain which factors usually dominate the answer and why.",
          rubric: [
            {
              id: "m03-c2-r1",
              label: "States the storage formula with replication",
              keywords: [
                ["writes", "write"],
                ["size", "bytes", "kb", "mb"],
                ["replication", "replica", "copies", "factor"],
              ],
            },
            {
              id: "m03-c2-r2",
              label: "Includes retention and overhead",
              keywords: [
                ["retention", "retained", "days", "years", "keep", "kept", "keeping", "time"],
                ["overhead", "overheads", "index", "indexes", "indexed", "indexing", "backup", "backups", "metadata", "headroom", "thumbnail", "thumbnails", "percent"],
              ],
            },
            {
              id: "m03-c2-r3",
              label: "States the bandwidth formula and bit conversion",
              keywords: [
                ["qps", "requests per second", "rps", "requests", "traffic"],
                ["payload", "size", "bytes", "kb", "mb"],
                ["bits", "gbps", "multiply by 8", "times 8", "8"],
              ],
            },
            {
              id: "m03-c2-r4",
              label: "Identifies the factors that dominate the estimate",
              keywords: [
                ["media", "image", "images", "photo", "photos", "video", "payload", "peak", "retention", "replication"],
                ["large", "domina", "cumulative", "multi", "grow", "heavy", "biggest"],
              ],
            },
          ],
        },
      },
      {
        id: "m03-c3",
        moduleId: "m03",
        lessonId: "m03-l01",
        name: "Back-of-the-envelope discipline: round, bound, and sanity-check",
        summary:
          "An estimate is a structured argument about magnitudes, not a prediction to three significant figures. Round aggressively, carry units, give a range, and name the assumption that moves the answer most.",
        keyIdeas: [
          "Useful approximations: 1 day = 86,400 s ≈ 10^5 s; 30 days ≈ 2.6 × 10^6 s; 1 year ≈ 3.15 × 10^7 s; 1 million seconds ≈ 11.6 days.",
          "Round inputs to one or two significant figures and carry units through every step: requests/s, bytes/write, TB/day, Gbps. Most mistakes are unit mistakes, not arithmetic mistakes.",
          "Present a range (low, base, high) and name the dominant assumption — usually peak factor, media share or size, payload size, retention, or replication.",
          "Cross-check against something real: existing telemetry, a pilot, or a benchmark on one machine. Never treat a single server limit or latency number as universal.",
          "End with the decision: headroom (for example, provision for 1.5–2× forecast peak), cost impact, and the metric that would trigger a revision.",
        ],
        recall: {
          prompt:
            "How do you present a capacity estimate so that decision-makers can trust it, and what makes an estimate 'wrong but useful'?",
          rubric: [
            {
              id: "m03-c3-r1",
              label: "States assumptions and carries units",
              keywords: [
                ["assumption", "assume", "explicit", "state"],
                ["unit", "units", "qps", "gb", "tb", "pb", "gbps", "bytes", "megabyte", "megabytes", "gigabyte", "gigabytes", "terabyte", "terabytes", "petabyte", "petabytes"],
              ],
            },
            {
              id: "m03-c3-r2",
              label: "Uses rounding and approximations deliberately",
              keywords: [
                ["round", "rounds", "rounded", "rounding", "approximat", "approximation", "approximate", "order of magnitude", "back of the envelope", "86400", "100000", "10 5", "10^5"],
              ],
            },
            {
              id: "m03-c3-r3",
              label: "Gives a range and identifies the dominant assumption",
              keywords: [
                ["range", "low", "high", "sensitiv", "domina", "which assumption", "best case", "worst case", "uncertain"],
              ],
            },
            {
              id: "m03-c3-r4",
              label: "Ties the estimate to validation and a decision",
              keywords: [
                ["sanity", "cross check", "crosscheck", "measur", "benchmark", "pilot", "observ", "headroom", "decision", "cost", "bottleneck", "trigger"],
              ],
            },
          ],
        },
      },
    ],
    prerequisites: ["m01-l01", "m02-l01"],
    problem: {
      title: "Sizing a flash sale with 2 million daily users",
      scenario:
        "MarketMate runs a shopping app with 2 million daily active users. Each user opens the app 8 times a day and views 10 products per session, where each product view is one API call. The growth team plans a 24-hour flash sale and asks you: 'We have 2 million users — how many servers do we need?' Last year's sale concentrated traffic in the first hour at roughly 6× the daily average, and inventory checks are database writes.",
      prediction: {
        prompt: "Which calculation should drive the capacity plan for the sale?",
        options: [
          {
            id: "a",
            text: "Estimate total daily requests and provision for the daily average, because the sale lasts a full 24 hours.",
          },
          {
            id: "b",
            text: "Estimate average read and write QPS from DAU × actions per day ÷ 86,400, apply the peak factor for the first-hour concentration (about 6×), and size the read and write paths separately.",
          },
          {
            id: "c",
            text: "Take the number of registered users, divide by a vendor's 'servers per million users' figure, and multiply by two.",
          },
          {
            id: "d",
            text: "Provision for the storage volume of the product catalogue, because storage is the bottleneck during sales.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "Capacity planning starts from work, not user counts or catalogue size. 2M DAU × 8 sessions × 10 product views = 160M product-view requests per day, which is 160,000,000 ÷ 86,400 ≈ 1,852 QPS on a normal day. With traffic at 6× the daily average in the sale's first hour, the read path must handle roughly 11,111 QPS. Writes such as orders and inventory checks are a smaller request count but hit the database, so they need their own estimate. Option A would leave the system about six times short at the worst moment; C uses registered rather than active users and ignores the workload entirely; D measures the wrong resource.",
      },
    },
    concept: {
      heading: "Estimate the load before you choose the servers",
      plain:
        "Capacity estimation translates a product description into numbers: requests per second, terabytes per day, gigabits per second. You are not predicting the future precisely. You are getting the order of magnitude right — is peak load a few hundred requests per second or a few hundred thousand? Is five years of data ten terabytes or ten petabytes? — so you choose the right class of architecture. The method is always the same: write down assumptions, convert units step by step, round enough to do the arithmetic in your head, and check which assumption would change the answer most. A designer who says 'about 12,000 requests per second on average, 38,000 at peak, assuming a 3× evening spike' is far more useful than one who says 'it depends' or 'about a million'.",
      analogy:
        "Planning a restaurant kitchen for Friday night. You do not ask how many people live in the city. You estimate: 120 seats, two sittings between 7 and 9 p.m. means 240 covers; 60% order the fish, so 144 fish plates in two hours, about 1.2 plates per minute, with most orders landing in a 30-minute rush. Then you ask what dominates: cold storage for a week's fish, stove burners for the rush, or the dishwasher. Every number comes from a stated assumption, and if you learn the rush factor is wrong, you adjust the plan, not the arithmetic.",
      definition:
        "Capacity estimation (back-of-the-envelope sizing) is the practice of deriving order-of-magnitude requirements for request throughput, storage, and bandwidth from explicit assumptions about users, behaviour, payload sizes, replication, retention, and peak-to-average ratio.",
      example:
        "FeedPulse, a social feed with 50 million DAU: 20 feed requests and 2 write actions per user per day gives 1.1 billion requests per day, about 12,700 QPS on average and 38,200 QPS at a 3× evening peak. Writes generate about 1.035 TB of raw data per day; with 3× replication, five-year retention, and 20% overhead, that is roughly 6.8 PB. Peak feed egress is about 14 Gbps before CDN offload. The worked example below derives every number.",
      blocks: [
        {
          title: "Formula sheet",
          body: "Requests: average QPS = DAU × actions per user per day ÷ 86,400 s; peak QPS = average QPS × peak factor; read QPS and write QPS = total × read or write share. Storage: daily raw = Σ(writes per day × bytes per write); replicated daily = daily raw × replication factor; total = replicated daily × retention days × (1 + overhead). Bandwidth: bytes/s = QPS × payload bytes; Gbps = bytes/s × 8 ÷ 10^9. Unit conventions: 1 KB = 10^3 B, 1 MB = 10^6 B, 1 GB = 10^9 B, 1 TB = 10^12 B, 1 PB = 10^15 B (decimal units, standard for capacity estimates). Time: 1 day = 86,400 s ≈ 10^5 s; 30 days ≈ 2.6 × 10^6 s; 1 year = 365 days = 31,536,000 s ≈ 3.15 × 10^7 s; 1 million seconds ≈ 11.6 days.",
        },
        {
          title: "Which assumptions dominate — and how to challenge them",
          body: "Sensitivity beats precision. A handful of inputs usually decide the answer: peak factor (2× versus 10× can change provisioned capacity fivefold), payload size and media share (images and video dwarf text by orders of magnitude), retention (five years versus one year is 5×), replication (3× or more), and the read/write ratio (it determines which path needs caching). Test the top two explicitly: 'if 50% of posts carried an image instead of 20%, five-year storage would rise from about 6.8 PB to about 16.7 PB.' Then look for a cheap way to validate the dominant assumption — existing analytics, a pilot, or a quick benchmark — and carry a range into the design. Remember that averages hide peaks, and that every estimate exists to support a decision: headroom, cost, or which bottleneck to measure next.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "From users to infrastructure numbers",
        caption:
          "Each step is a formula with named assumptions. Change one assumption and you can see exactly which downstream numbers move.",
        alt: "Pipeline: daily active users feed actions per user per day, which gives requests per day. Dividing by 86,400 gives average QPS; multiplying by a peak factor gives peak QPS; splitting gives reads and writes. Writes feed storage: writes per day × bytes × replication × retention × overhead. Request rate and payload size feed bandwidth: QPS × payload bytes × 8 bits. In the FeedPulse example, 50M DAU become 1.1B requests per day, about 12.7k average QPS, about 38.2k peak QPS, 6.8 PB of storage, and about 14 Gbps of egress.",
        steps: [
          { label: "DAU", detail: "50M daily active users (assumption)", tone: "neutral" },
          { label: "Actions per user per day", detail: "20 feed reads + 2 writes = 22", tone: "neutral" },
          { label: "Requests per day", detail: "1.1B total: 1,000M reads + 100M writes", tone: "neutral" },
          { label: "Average QPS", detail: "÷ 86,400 s → 11,574 read + 1,157 write ≈ 12.7k total", tone: "accent" },
          { label: "Peak QPS", detail: "× 3 peak factor → 34.7k read + 3.5k write ≈ 38.2k total", tone: "accent" },
          { label: "Storage", detail: "writes × bytes × replication 3 × 5 years × 1.2 overhead → 6.8 PB", tone: "good" },
          { label: "Bandwidth", detail: "peak QPS × 50 KB payload × 8 bits → ≈ 14 Gbps egress", tone: "warn" },
        ],
      },
    },
    interaction: {
      kind: "capacity",
      preset: "social-feed",
      title: "Size FeedPulse's social feed",
      description:
        "Starts from the FeedPulse assumptions: 50M DAU, 22 requests per user per day, 9.09% writes, 3× peak, 50 KB responses, 1,825 days of retention, and 3× replication. Change one assumption at a time to see which input moves peak bandwidth and which moves storage most. The calculator counts request plus response payload and applies the peak factor to all traffic, so its Gbps figure runs slightly above the pure egress estimate in the walkthrough.",
      config: {
        dailyActiveUsers: 50000000,
        requestsPerUserPerDay: 22,
        payloadKb: 1,
        responseKb: 50,
        writePercent: 9.09,
        peakMultiplier: 3,
        retentionDays: 1825,
        replicationFactor: 3,
        recordKb: 10.35,
      },
      objective:
        "Build a consistent set of assumptions for a 50M-DAU feed and explain which single input changes peak bandwidth most and which changes storage most.",
    },
    worked: {
      title: "Sizing FeedPulse: from 50 million users to 6.8 petabytes",
      scenario:
        "FeedPulse is a social feed launching in one region. Assumptions: 50 million DAU. Each DAU loads the feed 20 times a day and performs 2 write actions a day on average: 0.2 posts, 0.8 comments, and 1.0 like. An average post is 1 KB of text and metadata, and 20% of posts carry one 500 KB image. A comment is 0.5 KB; a like is 100 bytes. Traffic peaks at 3× the daily average. A feed response (20 posts with thumbnails) is 50 KB. Keep data for 5 years with 3× replication and add 20% for indexes, backups, and headroom. Use decimal units (1 TB = 10^12 bytes).",
      steps: [
        {
          decision:
            "Convert daily activity into average QPS and split reads from writes. Reads: 50M × 20 = 1,000M = 1 billion feed requests per day. Writes: 50M × 2 = 100M writes per day, made up of 10M posts, 40M comments, and 50M likes. Total = 1.1 billion requests per day. Average read QPS = 1,000,000,000 ÷ 86,400 ≈ 11,574. Average write QPS = 100,000,000 ÷ 86,400 ≈ 1,157. Average total ≈ 12,731 QPS. Rough check: 1.1 billion ÷ 10^5 = 11,000, about 14% below the exact value.",
          why: "Reads and writes have different costs: feed reads can be cached and served from many stateless nodes, while writes hit the primary database and create storage. Splitting them exposes a 10:1 read-heavy workload immediately.",
          tradeoff:
            "Averages hide the shape of the day. The average is only a stepping stone; provisioning on it guarantees timeouts during the evening peak.",
        },
        {
          decision:
            "Apply the peak factor. Peak total = 12,731 × 3 ≈ 38,194 QPS, made up of about 34,722 read QPS and 3,472 write QPS. Sensitivity: at a 5× peak factor instead of 3×, total peak would be about 63,657 QPS and peak egress about 23.1 Gbps instead of 13.9 Gbps.",
          why: "Capacity — servers, connection pools, database IOPS, and bandwidth — is sized for the busiest period. The peak factor is often the single most consequential assumption, so state it explicitly and test alternatives.",
          tradeoff:
            "Provisioning for the worst imaginable spike wastes money every other hour. Most teams size for a defined forecast peak with headroom (for example, 1.5–2× the forecast), then use autoscaling, queues, and load shedding for the rest.",
        },
        {
          decision:
            "Estimate storage from writes, bytes, replication, retention, and overhead. Posts: 10M × 1 KB = 10 GB of text per day, plus images: 20% × 10M = 2M images × 500 KB = 1 TB per day, so posts total 1.01 TB/day. Comments: 40M × 0.5 KB = 20 GB = 0.02 TB/day. Likes: 50M × 100 B = 5 GB = 0.005 TB/day. Raw = 1.01 + 0.02 + 0.005 = 1.035 TB/day. With 3× replication: 1.035 × 3 = 3.105 TB/day. Five years = 5 × 365 = 1,825 days: 3.105 × 1,825 = 5,666.6 TB ≈ 5.67 PB. Add 20% overhead: 5,666.6 × 1.2 = 6,800 TB ≈ 6.8 PB.",
          why: "Storage is a cumulative write problem: reads add nothing, while every day of writes is kept and copied. Images are 1 TB of the 1.035 TB daily total, so media — not text, comments, or likes — is what the storage bill is really about.",
          tradeoff:
            "Five years at 3× replication is expensive and operationally heavy. Levers include tiered storage (hot recent data, cold archives), fewer replicas for derived media renditions, and shorter retention policies; each trades cost against access speed or durability.",
        },
        {
          decision:
            "Estimate bandwidth and name the dominant assumptions. Peak egress = 34,722 feed responses/s × 50 KB = 1,736.1 MB/s = 1.736 GB/s; × 8 = 13.9 Gbps. Peak write ingress = 3,472 writes/s × 10.35 KB average write = 35.9 MB/s ≈ 0.29 Gbps, where the average write size is 1.035 TB ÷ 100M writes = 10,350 bytes ≈ 10.35 KB. Egress is roughly 48× ingress. Sensitivity: if 50% of posts carry an image instead of 20%, images grow to 5M × 500 KB = 2.5 TB/day, raw storage to 2.535 TB/day, and five-year storage with replication and overhead to 2.535 × 3 × 1,825 × 1.2 = 16,655 TB ≈ 16.7 PB, up from 6.8 PB.",
          why: "Egress dwarfs ingress, so the read delivery path and CDN strategy matter far more than upload capacity. Naming the dominant assumptions — image share for storage, payload and peak factor for bandwidth — tells the team what to measure and what to protect with caching.",
          tradeoff:
            "A CDN can absorb repeat image and static downloads, but personalised feed JSON is usually not cacheable at the edge, so the origin may still need the full egress unless feeds are precomputed or responses are cached per user. Validate the 50 KB feed payload and the 3× peak against real telemetry before buying capacity.",
        },
      ],
      takeaway:
        "State assumptions, convert units step by step, split reads from writes, and finish by asking which assumption dominates. The goal is a defensible order of magnitude that points to the right architecture — about 38k peak QPS, about 6.8 PB, about 14 Gbps — not a fake-precise number.",
    },
    practice: {
      title: "Estimate SnapAlbum's first three years",
      prompt:
        "SnapAlbum is a photo-sharing app preparing its launch. Assumptions: 20 million DAU. Each DAU makes 10 home-feed requests per day (each response is 200 KB with thumbnails), uploads 0.1 photos per day on average, and performs 3 likes or comments per day. An upload stores 2 MB on average after compression and renditions, plus 50 KB of metadata and thumbnail variants; each like or comment stores 200 bytes. Traffic peaks at 4× the daily average. Plan for 3 years of retention, 3× replication, and 20% overhead for indexes, backups, and headroom. Use decimal units (1 TB = 10^12 bytes). Calculate: (a) average and peak QPS, split into reads and writes; (b) raw and replicated storage per day; (c) three-year storage in PB with overhead; (d) peak egress and peak upload ingress bandwidth in Gbps; (e) the assumption you would validate first and why.",
      hints: [
        "Count API requests separately from media views: 10 feed requests and 0.1 uploads per DAU per day, plus 3 interaction writes, so total writes = 3.1 per DAU per day. Feed reads are 10 per DAU per day.",
        "Keep upload bytes, metadata bytes, and interaction bytes on separate lines before adding them; one of them is about 97% of the total.",
        "For bandwidth, multiply QPS by bytes per request, then multiply by 8 to get bits per second. Peak uploads per second = uploads per day ÷ 86,400 × 4; only upload requests carry a 2 MB photo, not every write.",
      ],
      checklist: [
        "Shows average and peak QPS for reads and writes separately (read QPS counts feed requests, not individual photo views)",
        "Computes daily storage from uploads, metadata, and interactions before applying replication, retention, and overhead",
        "Reports three-year storage in PB with the arithmetic visible",
        "Converts peak egress and peak upload ingress to Gbps using × 8",
        "States at least one assumption to validate first and explains how it could change the answer",
        "Uses consistent decimal units and rounds final answers sensibly",
      ],
      modelAnswer:
        "Baseline. 20M DAU. Reads: 10 feed requests per DAU per day. Writes: 0.1 uploads + 3 likes/comments = 3.1 writes per DAU per day.\n\n(a) Requests and QPS. Reads = 20M × 10 = 200M feed requests/day. Writes = 20M × 3.1 = 62M/day (2M uploads + 60M likes/comments). Total = 262M requests/day. Average QPS: reads 200,000,000 ÷ 86,400 = 2,314.8; writes 62,000,000 ÷ 86,400 = 717.6; total 3,032.4 QPS. Peak at 4×: reads 2,314.8 × 4 = 9,259.3 QPS; writes 717.6 × 4 = 2,870.4 QPS; total 12,129.6 QPS. Peak photo uploads specifically = 2M ÷ 86,400 × 4 = 92.6 uploads/s.\n\n(b) Storage per day. Uploads: 2M × 2 MB = 4 TB/day. Metadata and thumbnails: 2M × 50 KB = 100 GB = 0.1 TB/day. Likes and comments: 60M × 200 B = 12 GB = 0.012 TB/day. Raw = 4 + 0.1 + 0.012 = 4.112 TB/day. Replicated × 3 = 12.336 TB/day.\n\n(c) Three-year storage. 3 years = 3 × 365 = 1,095 days. 12.336 TB/day × 1,095 = 13,507.9 TB ≈ 13.5 PB. With 20% overhead: 13,507.9 × 1.2 = 16,209.5 TB ≈ 16.2 PB. Report it as roughly 13.5 PB of replicated data, about 16 PB once indexes, backups, and headroom are included.\n\n(d) Bandwidth. Peak egress = 9,259.3 feed responses/s × 200 KB = 1,851.9 MB/s = 1.852 GB/s; × 8 = 14.8 Gbps. Peak upload ingress = 92.6 uploads/s × 2 MB = 185.2 MB/s = 0.185 GB/s; × 8 = 1.48 Gbps. (Metadata and interaction writes add only a few MB/s.) Egress is about 10× the upload ingress, and most of those bytes are photos that a CDN can cache and serve from the edge, so origin egress could be much lower than 14.8 Gbps while edge egress stays near it.\n\n(e) Assumption to validate first. Average stored size per upload (2 MB) and the upload rate. Uploads plus their metadata are 4.1 of the 4.112 TB/day — about 99.7% of storage — so storage scales almost linearly with photo size: if the average stored size is 4 MB instead of 2 MB, raw storage becomes 8.112 TB/day and three-year storage with replication and overhead becomes 8.112 × 3 × 1,095 × 1.2 = 31,977.5 TB ≈ 32.0 PB, roughly double. After that, validate the 4× peak factor and 200 KB feed payload for bandwidth, and measure the CDN cache hit ratio to know how much of the 14.8 Gbps the origin actually carries.\n\nSo the defensible headline is: about 3,000 QPS average and 12,100 QPS peak, roughly 13.5 PB replicated (about 16 PB with overhead) over three years, and about 15 Gbps peak edge egress dominated by photo downloads.",
    },
    questions: [
      {
        id: "m03-l01-q1",
        lessonId: "m03-l01",
        conceptId: "m03-c1",
        type: "mcq",
        prompt:
          "An app has 8.64 million daily active users. Each user loads the feed 10 times per day. What is the average feed-request rate, and what is the peak rate if traffic runs at 3× the daily average?",
        options: [
          { id: "a", text: "1,000 requests/s on average; 3,000 requests/s at peak" },
          { id: "b", text: "100 requests/s on average; 300 requests/s at peak" },
          { id: "c", text: "10,000 requests/s on average; 30,000 requests/s at peak" },
          { id: "d", text: "1,000 requests/s on average; 1,000 requests/s at peak, because dividing by 86,400 already accounts for the peak" },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "8.64 million × 10 = 86.4 million feed requests per day. Divide by 86,400 seconds: 86,400,000 ÷ 86,400 = 1,000 requests/s on average. Multiply by the 3× peak factor: 3,000 requests/s at peak.",
          concept:
            "Average QPS = DAU × actions per user per day ÷ 86,400 s; peak QPS = average QPS × peak factor. The daily average assumes traffic is spread evenly, which it never is.",
          production:
            "Sizing capacity on the average produces timeouts every evening. The average tells you the daily volume; the peak, derived from the busiest hour or observed traffic curve, tells you what to provision and where autoscaling or queues must absorb the difference.",
          interview:
            "Show the units out loud: '86.4 million per day over 86,400 seconds is 1,000 per second average; at a 3× peak that is 3,000 per second.' Clean unit cancellation signals you have done this before.",
          options: {
            a: "Correct — 86.4M ÷ 86,400 = 1,000 QPS on average, and × 3 = 3,000 QPS at peak.",
            b: "This is 10× too low; 8.64M × 10 ÷ 86,400 is 1,000, not 100.",
            c: "This is 10× too high. Check the division: 86.4 million divided by 86,400 is 1,000.",
            d: "Dividing by 86,400 gives the average across a full day, including quiet hours. Peak traffic is the average multiplied by the peak factor, which gives 3,000 QPS here.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m03-l01-q2",
        lessonId: "m03-l01",
        conceptId: "m03-c2",
        type: "mcq",
        prompt:
          "A service writes 30 million records per day. Each record is 2 KB. Data is stored with 3× replication and kept for one year (365 days); ignore indexes and other overhead. Which estimate is closest for the total stored data?",
        options: [
          { id: "a", text: "About 66 TB" },
          { id: "b", text: "About 22 TB" },
          { id: "c", text: "About 180 GB" },
          { id: "d", text: "About 526 TB" },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "Raw data per day = 30,000,000 × 2 KB = 60,000,000 KB = 60 GB/day. With 3× replication = 180 GB/day. Over 365 days = 180 × 365 = 65,700 GB = 65.7 TB ≈ 66 TB.",
          concept:
            "Storage = writes/day × bytes/write × replication factor × retention days × (1 + overhead). Replication and retention are multipliers, and forgetting either changes the answer by a factor of 3 or 365.",
          production:
            "Underestimating replication or retention is a classic way to blow a storage budget by an order of magnitude. Real systems also add 20–50% or more for indexes, backups, metadata, and compaction headroom, so treat 66 TB as a floor, not a final purchase order.",
          interview:
            "Write the chain explicitly: '60 GB/day raw, ×3 replicas = 180 GB/day, ×365 days ≈ 66 TB; add overhead for indexes and backups.' The chain, not the final number, is what earns credit.",
          options: {
            a: "Correct — 60 GB/day × 3 replicas × 365 days = 65,700 GB ≈ 66 TB.",
            b: "About 22 TB is 60 GB/day × 365 days: you forgot the 3× replication factor.",
            c: "About 180 GB is just one day of replicated writes (60 GB × 3). It omits retention, which multiplies by 365.",
            d: "About 526 TB is 65.7 TB multiplied by 8, as if converting bytes to bits. That conversion belongs to bandwidth, not storage volume.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m03-l01-q3",
        lessonId: "m03-l01",
        conceptId: "m03-c2",
        type: "short",
        prompt:
          "A teammate estimates storage for a photo app as 'uploads per day × photo size' and stops. Name at least three factors this estimate leaves out, and explain the effect of each on the real storage requirement. Also explain why doubling retention from one year to two years does not change peak bandwidth.",
        rubric: [
          {
            id: "m03-l01-q3-r1",
            label: "Explains replication as a multiplier",
            keywords: [
              ["replication", "replica", "replicas", "copies", "copy", "redundancy"],
              ["multipl", "factor", "times", "three", "3", "double", "triple", "more"],
            ],
          },
          {
            id: "m03-l01-q3-r2",
            label: "Explains retention (time) as a multiplier",
            keywords: [
              ["retention", "retain", "retained", "keep", "kept", "keeping", "years", "days", "months", "time"],
            ],
          },
          {
            id: "m03-l01-q3-r3",
            label: "Names storage overheads such as indexes, metadata, thumbnails, or backups",
            keywords: [
              ["index", "indexes", "metadata", "thumbnail", "thumbnails", "backup", "backups", "overhead", "rendition", "renditions"],
            ],
          },
          {
            id: "m03-l01-q3-r4",
            label: "Explains that retention affects stored data, not the serving rate",
            keywords: [
              ["bandwidth", "egress", "throughput", "gbps"],
              ["not", "does not", "doesn t", "no effect", "unchanged", "same", "independent", "irrelevant"],
              ["read", "request", "traffic", "qps", "rate", "payload", "serving", "serve", "download"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "A realistic estimate also needs replication: storing three copies multiplies raw data by 3, and cross-region copies can add more. It needs retention: data kept for three years is about three times the data kept for one year (1,095 days versus 365), so the daily figure must be multiplied by how long it is kept. It needs overhead: indexes, metadata, thumbnails and resized renditions, backups, and headroom commonly add another 20–50% or more. It should also separate media from text and account for deletes or cold-tier archiving. Doubling retention from one year to two years does not change peak bandwidth, because bandwidth is a rate — requests per second × payload bytes, measured in Gbps — determined by how much data is being served right now. Retention changes how much data is stored and available, not how fast it is read or written, so peak bandwidth still depends on traffic rate and payload size (unless the larger dataset forces a different serving architecture).",
          concept:
            "Storage is cumulative writes × replication × retention × overhead; bandwidth is a concurrent rate (QPS × payload × 8). Mixing up stock (storage) and flow (bandwidth) variables is a common estimation error.",
          production:
            "Photo and video products usually find that media size and retention dominate storage cost, while peak concurrent views and payload size dominate egress cost. Keeping the two models separate lets you answer 'what happens to cost if we keep data twice as long?' (storage rises, bandwidth does not) and 'what if we double video resolution?' (both rise).",
          interview:
            "When you give a storage number, list the multipliers you applied. Interviewers often probe 'what did you leave out?' — having replication, retention, and overhead ready shows you know the estimate is a floor.",
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m03-l01-q4",
        lessonId: "m03-l01",
        conceptId: "m03-c2",
        type: "multi",
        prompt:
          "Your baseline says peak egress is about 14 Gbps. Which changes, each applied by itself, would double that peak bandwidth estimate? Select all that apply.",
        options: [
          {
            id: "a",
            text: "The average feed response payload grows from 50 KB to 100 KB.",
          },
          {
            id: "b",
            text: "Daily active users double while actions per user and the peak factor stay the same.",
          },
          {
            id: "c",
            text: "Retention increases from 5 years to 10 years.",
          },
          {
            id: "d",
            text: "Replication is reduced from 3 copies to 2.",
          },
        ],
        correct: ["a", "b"],
        explanation: {
          correct:
            "Bandwidth = peak requests/s × payload bytes × 8. Doubling payload (A) or doubling request rate by doubling DAU (B) doubles peak egress. Retention and replication change storage volume, not the rate at which data is served.",
          concept:
            "Know which variable moves which output. QPS, peak factor, and payload size drive bandwidth; writes/day, bytes per write, replication, retention, and overhead drive storage.",
          production:
            "This distinction matters in cost reviews: egress bills respond to payload size, traffic, and CDN offload, while storage bills respond to retention and replication. Proposals that change the wrong variable fail to move the number they were meant to fix.",
          interview:
            "When asked 'what would you change to cut bandwidth?', answer with bandwidth variables — compress or resize payloads, cache at the CDN, reduce round trips, or shape traffic — not storage levers.",
          options: {
            a: "Correct — bandwidth is linear in payload size, so doubling the feed response from 50 KB to 100 KB doubles egress to about 28 Gbps.",
            b: "Correct — doubling DAU doubles requests/s at the same peak factor, so peak egress doubles.",
            c: "No. Longer retention multiplies stored data, not the request rate or payload; peak egress is unchanged.",
            d: "No. Reducing replicas lowers stored copies and durability margin, but reads are served from the same request rate and payload, so bandwidth is unaffected.",
          },
        },
        difficulty: 2,
        position: 4,
      },
      {
        id: "m03-l01-q5",
        lessonId: "m03-l01",
        conceptId: "m03-c3",
        type: "short",
        prompt:
          "You have five minutes to present a capacity estimate to leadership. Explain how you would communicate the assumptions and uncertainty, and what you would do if the most influential assumption is still unknown.",
        rubric: [
          {
            id: "m03-l01-q5-r1",
            label: "States assumptions explicitly with units",
            keywords: [
              ["assumption", "assume", "explicit", "state", "list"],
              ["unit", "units", "qps", "gbps", "tb", "pb", "bytes"],
            ],
          },
          {
            id: "m03-l01-q5-r2",
            label: "Presents a range and names the dominant assumption",
            keywords: [
              ["range", "low", "high", "best case", "worst case", "sensitiv", "domina", "most influential", "which assumption"],
            ],
          },
          {
            id: "m03-l01-q5-r3",
            label: "Explains how the key assumption will be validated or measured",
            keywords: [
              ["measure", "pilot", "benchmark", "telemetry", "analytics", "observ", "instrument", "validate", "test", "sample"],
            ],
          },
          {
            id: "m03-l01-q5-r4",
            label: "Connects the estimate to a decision, headroom, or trigger to revisit",
            keywords: [
              ["decision", "headroom", "cost", "capacity", "bottleneck", "plan", "trigger", "revisit", "mandate", "recommend"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "I would open with the decision the estimate supports and the assumptions behind it: 'At 50 million daily active users and a 3× evening peak, we expect about 38,000 requests per second and about 14 Gbps of egress; here are the five inputs that produce those numbers, with units.' Then I would show a range — low, base, and high cases — instead of a single number, and state which assumption is most influential: the 3× peak factor and the 50 KB feed payload together can double or halve the bandwidth answer. Next I would explain how each key input will be validated with real data: a pilot, production telemetry, analytics on actions per user, or a benchmark on one machine. If the most influential assumption is still unknown, I would say so plainly, design for the middle of the plausible range with headroom (for example, provision for 1.5× the base peak and use autoscaling), choose a plan that degrades gracefully if the assumption is wrong, and set a trigger and date to revisit — 'we will measure the first week of real traffic and re-run the estimate before committing to a larger purchase.' I would tie the uncertainty to cost and capacity decisions rather than hiding it behind false precision.",
          concept:
            "An estimate is an argument, not a prophecy. Decision-makers need the assumptions, the dominant sensitivity, a range, and a plan to reduce uncertainty — not three decimal places of false confidence.",
          production:
            "Estimates presented this way survive contact with reality: when actual traffic lands at the low end, the team knows which trigger fires and what to change. Estimates presented as single numbers get blamed or ignored.",
          interview:
            "Close every estimation answer with 'the number I would watch most is X, and here is how I would validate it.' That framing shows judgement about uncertainty, which is what senior interviewers look for.",
        },
        difficulty: 3,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Teach a product manager how you would estimate the servers, storage, and bandwidth needed for a new video-sharing app, using round numbers and explicit assumptions.",
      audience:
        "A non-technical product manager who keeps asking 'how many servers will we need?'",
      rubric: [
        {
          id: "m03-l01-tb1",
          label: "Starts from users and their actions per day",
          keywords: [
            ["users", "user", "dau", "daily active", "daily active users", "people"],
            ["actions", "requests", "per day", "uploads", "views"],
          ],
        },
        {
          id: "m03-l01-tb2",
          label: "Converts to average and peak rates, splitting reads and writes",
          keywords: [
            ["86400", "86 400", "seconds"],
            ["peak", "multipl"],
            ["read", "reads", "reading", "write", "writes", "writing"],
          ],
        },
        {
          id: "m03-l01-tb3",
          label: "Builds storage from replication, retention, and overhead",
          keywords: [
            ["replication", "replica", "copies"],
            ["retention", "years", "days", "keep"],
            ["overhead", "overheads", "index", "indexes", "indexed", "backup", "backups", "metadata", "thumbnail", "thumbnails"],
          ],
        },
        {
          id: "m03-l01-tb4",
          label: "Explains bandwidth and the dominant uncertainty",
          keywords: [
            ["bandwidth", "egress", "gbps", "bits"],
            ["domina", "sensitiv", "range", "uncertain", "validate", "measure", "pilot"],
          ],
        },
      ],
      sampleAnswer:
        "I would start by explaining that 'how many servers' depends on the architecture, so instead we estimate requests, storage, and bandwidth from assumptions about users; those numbers then tell us the size of the system. Step one: take daily active users, say 10 million, and estimate what each person does per day — for example, 30 video views and 0.2 uploads. That gives 300 million views and 2 million uploads per day. Divide by 86,400 seconds in a day to get average rates: about 3,500 views per second on average. Split reads from writes, because views and uploads load the system very differently. Step two: apply a peak multiplier, because traffic is not spread evenly. Evenings might be three to five times the average, so plan for roughly 12,000 to 17,000 views per second at peak. Step three: storage comes from writes, not views. Two million uploads times the average stored video size — say 20 MB — is 40 TB per day raw. Multiply by replication (three copies is 3×), then by retention (three years is about 1,095 days), then add overhead for indexes, metadata, thumbnails, and backups, roughly 20 to 30%. That is how a daily upload figure turns into petabytes. Step four: bandwidth is peak requests per second times payload size, converted to bits. Peak views times a 2 MB stream is tens of Gbps of egress, usually served mostly from a CDN, which is why egress gets more attention than upload capacity. Finally, I would say clearly that these are estimates with a range, not promises. The assumptions that dominate are the peak multiplier, average video size, and retention, so we validate them with a small pilot and real measurements before buying capacity, and we keep headroom for uncertainty.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Average QPS = DAU × actions per user per day ÷ 86,400 s; peak QPS applies a peak factor, and reads and writes are sized separately.",
        "Storage = writes/day × bytes/write × replication × retention × (1 + overhead); reads add no storage, and media usually dominates.",
        "Bandwidth = QPS × payload bytes × 8 bits; read-heavy products are egress-dominated and often CDN-dependent.",
        "Round hard, carry units, present a range, and name the assumption that moves the answer most.",
      ],
      interviewLine:
        "I estimate average QPS from DAU and actions per day, apply an explicit peak factor, split reads from writes, then derive storage from writes × size × replication × retention and bandwidth from peak QPS × payload — and I close by naming the assumption that dominates.",
      furtherReading: [
        {
          title: "Design for required capacity",
          publisher: "Amazon Web Services (AWS Well-Architected Framework — Reliability Pillar)",
          url: "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/design-for-required-capacity.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Design to meet capacity needs",
          publisher: "Amazon Web Services (AWS Well-Architected Framework — Performance Efficiency Pillar)",
          url: "https://docs.aws.amazon.com/wellarchitected/latest/performance-efficiency-pillar/design-to-meet-capacity-needs.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Handling Overload",
          publisher: "Google (Site Reliability Engineering)",
          url: "https://sre.google/sre-book/handling-overload/",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m04-l01",
    moduleId: "m04",
    position: 1,
    title: "Networking Fundamentals",
    objective:
      "Trace a request from browser to backend across DNS, TCP, TLS, HTTP, reverse proxies, and a CDN, and explain where latency comes from and what HTTPS protects.",
    estimatedMinutes: 40,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m04-c1",
        moduleId: "m04",
        lessonId: "m04-l01",
        name: "The request journey: DNS → TCP → TLS → HTTP",
        summary:
          "Before an HTTPS request can be sent on a new connection, the client resolves a name to an address, opens a reliable transport connection, and negotiates encryption. On a reused connection the request can go immediately.",
        keyIdeas: [
          "DNS maps a hostname to an IP address (A/AAAA records) or to another record that leads to one (CNAME, and so on). Answers are cached at the browser, the OS stub resolver, and recursive resolvers according to their TTLs.",
          "TCP opens a reliable, ordered byte stream with a three-way handshake (SYN, SYN-ACK, ACK) and handles retransmission, ordering, and congestion control. QUIC, the transport under HTTP/3, provides reliable streams over UDP with a faster handshake.",
          "TLS authenticates the server through a certificate chaining to a trusted CA and negotiates keys so HTTP traffic is encrypted and tamper-evident. TLS 1.3 needs one round trip before application data (0-RTT resumption is possible with replay caveats); TLS 1.2 needs two.",
          "HTTP is the request/response protocol: method, target, headers, and optional body, answered by a status code, headers, and optional body.",
          "Each cold round trip costs at least one network RTT. Reusing connections (keep-alive, HTTP/2 multiplexing, HTTP/3) removes repeated DNS, TCP, and TLS work from the critical path.",
        ],
        recall: {
          prompt:
            "List the steps that happen before the first HTTPS request can be sent on a brand-new connection, and explain why reusing connections matters.",
          rubric: [
            {
              id: "m04-c1-r1",
              label: "Describes DNS resolution",
              keywords: [
                ["dns"],
                ["ip", "address", "resolve", "resolution", "record", "nameserver"],
              ],
            },
            {
              id: "m04-c1-r2",
              label: "Describes the transport handshake",
              keywords: [
                ["tcp", "quic", "transport"],
                ["handshake", "syn", "connect", "connection", "reliable", "stream"],
              ],
            },
            {
              id: "m04-c1-r3",
              label: "Describes TLS authentication and encryption",
              keywords: [
                ["tls", "ssl"],
                ["handshake", "certificate", "certificates", "encrypt", "encryption", "key", "keys", "key exchange", "cipher", "authenticat"],
              ],
            },
            {
              id: "m04-c1-r4",
              label: "Places HTTP last and explains connection reuse",
              keywords: [
                ["http"],
                ["round trip", "round trips", "rtt", "reuse", "reusing", "keep alive", "persist", "cache", "multiplex", "latency", "fewer"],
              ],
            },
          ],
        },
      },
      {
        id: "m04-c2",
        moduleId: "m04",
        lessonId: "m04-l01",
        name: "Reverse proxies and CDNs: where responses come from",
        summary:
          "A reverse proxy sits in front of origin servers to terminate TLS, route, cache, and protect them. A CDN is a globally distributed layer of caching reverse proxies that serves cacheable content from a nearby point of presence and forwards misses to the origin.",
        keyIdeas: [
          "A reverse proxy hides origins: clients connect to it and it forwards requests upstream. It commonly terminates TLS, routes by host or path, compresses, caches, rate-limits, and adds forwarding headers such as Forwarded, X-Forwarded-For, and X-Forwarded-Proto.",
          "A CDN is a globally distributed layer of caching reverse proxies. Points of presence (PoPs) near users answer cache hits directly; cache misses are fetched from the origin (or the next tier) and may be stored for later requests.",
          "Cacheability depends on the method, URL, and headers: Cache-Control (public vs private, max-age, s-maxage, no-store), Vary, and validators such as ETag and Last-Modified. Revalidation with If-None-Match can return a small 304 Not Modified.",
          "CDNs accelerate cacheable bytes — images, video, scripts, styles, public pages — and can optimise dynamic routing, but they do not make personalised, uncached API responses free: the origin still computes them.",
          "When a CDN or proxy terminates TLS, it sees decrypted HTTP. That is normal for trusted edge infrastructure, and sensitive payloads need care or end-to-end encryption if the edge itself should not read them.",
        ],
        recall: {
          prompt:
            "How does a CDN decide whether it can serve a request without contacting the origin? What kinds of responses benefit most, and which benefit little?",
          rubric: [
            {
              id: "m04-c2-r1",
              label: "Describes the CDN as a distributed caching layer near users",
              keywords: [
                ["cdn", "point of presence", "pop", "edge"],
                ["cache", "cached", "copies", "copy", "copied", "near", "nearby", "geograph", "distribut", "closest"],
              ],
            },
            {
              id: "m04-c2-r2",
              label: "Explains what determines cacheability",
              keywords: [
                ["cache control", "cacheability", "cacheable", "method", "get", "url", "header", "vary", "ttl", "max age"],
              ],
            },
            {
              id: "m04-c2-r3",
              label: "Explains hits, misses, and revalidation",
              keywords: [
                ["hit", "miss", "origin"],
                ["ttl", "expire", "revalidat", "etag", "304", "if none match", "stale", "fresh"],
              ],
            },
            {
              id: "m04-c2-r4",
              label: "Distinguishes cacheable content from personalised or dynamic responses",
              keywords: [
                ["static", "image", "images", "media", "asset", "assets", "video", "public"],
                ["personal", "dynamic", "private", "uncacheable", "uncached", "api", "origin", "authenticated", "per user"],
              ],
            },
          ],
        },
      },
      {
        id: "m04-c3",
        moduleId: "m04",
        lessonId: "m04-l01",
        name: "Latency is not bandwidth; HTTPS protects data in transit",
        summary:
          "Latency is elapsed time for a request; bandwidth is the maximum data transfer rate. Small requests are dominated by round trips and processing, not link capacity. HTTPS encrypts and authenticates traffic in transit, but does not protect data at rest, servers, or application logic.",
        keyIdeas: [
          "Latency = propagation delay (distance ÷ speed in the medium) + transmission delay (bytes ÷ link rate) + processing + queueing. Bandwidth only reduces the transmission term.",
          "Do not quote universal millisecond figures: RTT depends on distance, routing, congestion, and access technology. Measure from where your users are; a cross-continent RTT is commonly a substantial fraction of a second, which is why round-trip count matters so much.",
          "Throughput is completed work per second. A fast link with a long RTT still limits a single small request — handshakes and round trips, not link rate, set the pace.",
          "Tail latency (p95, p99) is what users notice; averages hide slow round trips, retransmissions, and queueing.",
          "HTTPS (HTTP over TLS) provides confidentiality, integrity, and server authentication in transit through certificates. It does not encrypt data at rest, stop injection or broken authorization, or hide plaintext from a proxy or CDN that terminates TLS.",
        ],
        recall: {
          prompt:
            "Explain the difference between latency and bandwidth, why more bandwidth often does not speed up a small request, and what HTTPS protects and does not protect.",
          rubric: [
            {
              id: "m04-c3-r1",
              label: "Defines latency as elapsed time",
              keywords: [
                ["latency"],
                ["time", "delay", "round trip", "rtt", "how long", "elapsed", "duration", "takes"],
              ],
            },
            {
              id: "m04-c3-r2",
              label: "Defines bandwidth as a transfer rate or capacity",
              keywords: [
                ["bandwidth"],
                ["rate", "rates", "capacity", "bits per second", "gbps", "mbps", "amount of data", "pipe"],
              ],
            },
            {
              id: "m04-c3-r3",
              label: "Explains why bandwidth does not remove round-trip latency",
              keywords: [
                ["propagation", "distance", "round trip", "rtt", "handshake", "processing", "queueing", "small"],
              ],
            },
            {
              id: "m04-c3-r4",
              label: "Scopes HTTPS to data in transit and lists what it does not protect",
              keywords: [
                ["https", "tls"],
                ["in transit", "in flight", "encrypt", "confidential", "tamper", "integrity", "eavesdrop"],
                ["at rest", "rest", "compromised", "server", "application", "authoriz", "does not", "not protect", "cdn", "terminat"],
              ],
            },
          ],
        },
      },
    ],
    prerequisites: ["m01-l01"],
    problem: {
      title: "The 10× bandwidth upgrade that fixed nothing",
      scenario:
        "A SaaS company hosts its API in Frankfurt. The API itself answers in about 40 ms. Customers in Sydney report that the first page load of the day takes roughly 600 ms before any content appears, while later actions feel fast. The CTO authorises a 10× bandwidth upgrade on the origin's internet link and predicts the Australia complaints will disappear.",
      prediction: {
        prompt: "What will happen, and why?",
        options: [
          {
            id: "a",
            text: "First requests will get much faster, because more bandwidth directly reduces the time it takes a request to travel to Frankfurt and back.",
          },
          {
            id: "b",
            text: "First requests will barely change: their time is dominated by round trips — DNS, TCP, TLS, and the HTTP exchange across distance — plus origin processing, not link capacity. Reusing connections, serving cacheable content from a CDN, and terminating TLS nearer users will help far more.",
          },
          {
            id: "c",
            text: "Nothing will change because the DNS TTL is too high; lowering the TTL solves the delay.",
          },
          {
            id: "d",
            text: "The upgrade will help only after the company switches from HTTP/2 to HTTP/1.1 so requests stop sharing connections.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "A small API response is a few kilobytes: even on a modest link it takes only a few milliseconds to transmit, so multiplying link bandwidth by ten removes almost none of the 600 ms. The cost is round trips across distance and the work of setting up a new connection — DNS (if not cached), the TCP handshake, the TLS handshake, and then the HTTP request and response — plus server and queueing time. Customers notice it on the first request of the day because the connection is cold; later requests reuse TCP and TLS. The real levers are keeping connections alive, serving static and cacheable content from a CDN point of presence near Sydney, terminating TLS at the edge, reducing origin work, and using HTTP/3 where supported. Lowering DNS TTL adds lookups rather than removing delay, and HTTP/1.1 shares connections worse than HTTP/2, not better.",
      },
    },
    concept: {
      heading: "What actually happens between pressing Enter and the first byte",
      plain:
        "When a user opens https://app.example.com, several protocols take turns before any application code runs. DNS turns the name into an address. TCP opens a reliable connection to that address and agrees how to retransmit lost packets. TLS proves the server is who its certificate says it is and sets up encryption. Only then does HTTP carry the actual request — method, path, headers, maybe a body — and bring back a status code and a response. On a brand-new connection all of that happens in order, and each network round trip adds the time it takes packets to travel there and back. That is why the first request to a distant server feels slow while later ones feel quick: the later ones reuse the open connection. Reverse proxies and CDNs shorten the path by answering from a machine closer to the user and shielding the origin. Understanding this journey explains most 'the site is slow' tickets before you touch a line of code.",
      analogy:
        "Ordering a book from a shop in another city. First you look up the shop's address (DNS). Then you arrange a trackable delivery route with the courier and agree how missing parcels will be resent (TCP). Next you check the shop's certified seal and place your documents in a tamper-proof envelope (TLS). Only then do you send the order and receive a confirmation (HTTP). Each arrangement takes a round trip's worth of time, so the first order is slow. A local bookshop that keeps popular titles in stock (a CDN) can hand you a bestseller immediately; for a custom order, it still contacts the warehouse (the origin). And a bigger delivery truck (more bandwidth) does not move the cities any closer together.",
      definition:
        "A network request is a sequence of layered protocols, each solving one problem: DNS maps names to addresses; TCP (or QUIC) provides reliable, ordered transport; TLS authenticates the server and encrypts data in transit; HTTP defines request and response semantics; reverse proxies and CDNs sit in front of origins to route, protect, and cache.",
      example:
        "First visit of the day to https://app.example.com from Sydney to a Frankfurt origin. (1) DNS resolves app.example.com to the CDN or load-balancer IP (cached locally for the TTL). (2) A TCP handshake runs with that IP: one round trip. (3) A TLS 1.3 handshake runs: one more round trip; the certificate names app.example.com and chains to a trusted CA. (4) The browser sends HTTP GET /. If the domain sits behind a CDN, steps 2–4 terminate at the Sydney point of presence; on a cache miss the CDN fetches from Frankfurt over a warm, optimised connection. Later requests reuse the connection and skip steps 1–3, which is why they feel much faster.",
      blocks: [
        {
          title: "Where the time goes — and what does not fix it",
          body: "Break latency into four parts: propagation (distance divided by the speed of light in the medium, paid once per round trip), transmission (bytes ÷ link rate), processing (TLS handshakes, server work, database queries), and queueing (waiting for a server, a connection pool, or a congested link). For small requests, propagation and round-trip count dominate; extra bandwidth mostly shrinks transmission, so it helps large downloads or congested links, not a 2 KB API call. Levers that remove round trips or distance: reuse connections (keep-alive, HTTP/2, HTTP/3), serve static and cacheable responses from a CDN, terminate TLS at a nearby edge, revalidate cached responses with 304s, batch requests, and cut unnecessary origin calls. Measure p75 and p95 per region rather than trusting one synthetic test, and never present a single millisecond figure as a universal law: RTTs vary with route, congestion, and access technology.",
        },
        {
          title: "What HTTPS protects — and what it leaves exposed",
          body: "HTTPS is HTTP sent inside TLS. In transit it gives three guarantees: confidentiality (eavesdroppers on the network path cannot read the payload), integrity (tampering in transit is detected), and server authentication (the client validates a certificate chain for the hostname against trusted CAs). It does not encrypt data at rest, does not stop SQL injection, cross-site scripting, or broken access control inside the application, and does not protect a user from a malicious or compromised server. It also stops at a TLS-terminating intermediary: a reverse proxy or CDN that terminates TLS sees decrypted HTTP unless you configure TLS pass-through or end-to-end encryption inside the request. That is normal for CDNs — they must be trusted infrastructure — and it is why secrets and card data deserve care even behind 'HTTPS everywhere'.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "The journey of a first HTTPS request",
        caption:
          "On a cold connection DNS, TCP, and TLS complete before HTTP is sent. Reusing a connection skips the first three steps; a CDN cache hit also skips the trip to the origin.",
        alt: "Pipeline. Step 1: DNS lookup resolves app.example.com to an IP address, cached with a TTL. Step 2: TCP handshake SYN, SYN-ACK, ACK creates a reliable stream and costs one round trip. Step 3: TLS handshake validates the server certificate and negotiates keys; TLS 1.3 takes one round trip. Step 4: the HTTP request GET / is sent over the encrypted connection. Step 5: a CDN or reverse proxy answers a cache hit from a nearby point of presence, or on a cache miss forwards to the origin. Step 6: the origin runs business logic and the database and returns status, headers, and body. Reuse: later requests skip DNS, TCP, and TLS and send HTTP over the existing connection.",
        steps: [
          { label: "1. DNS", detail: "app.example.com → IP address, cached by TTL; no address, no connection", tone: "warn" },
          { label: "2. TCP handshake", detail: "SYN → SYN-ACK → ACK: one round trip, reliable ordered byte stream", tone: "accent" },
          { label: "3. TLS handshake", detail: "Validate certificate, authenticate server, negotiate keys; TLS 1.3 = one round trip", tone: "accent" },
          { label: "4. HTTP request", detail: "GET / with host, headers, cookies over the encrypted connection", tone: "accent" },
          { label: "5. CDN / reverse proxy", detail: "Cache hit: answer from a nearby PoP. Cache miss: fetch from the origin over a warm connection", tone: "good" },
          { label: "6. Origin and response", detail: "Business logic and database; status + headers + body return along the path", tone: "good" },
          { label: "Reuse", detail: "Next request: DNS, TCP, and TLS skipped; HTTP goes over the existing connection", tone: "neutral" },
        ],
      },
    },
    interaction: {
      kind: "request-flow",
      preset: "cdn-cache",
      title: "Trace a request through DNS, TLS, and a CDN",
      description:
        "Send a dynamic API request and a static image request from a browser and watch the path through DNS, TCP and TLS, the CDN edge, the load balancer, the application, the cache, and the read replica. Toggle the CDN, the application cache, repeat-visitor connection reuse, and origin health to see which hops disappear and where the milliseconds go. The millisecond values are illustrative teaching numbers, not benchmarks.",
      objective:
        "Explain why a CDN cache hit skips the origin for the image request, why the API request still passes through to the origin, what changes for a repeat visitor, and how caching and a 503 fail-fast behave when the origin is unhealthy.",
    },
    worked: {
      title: "Cutting first-load time for a global news site",
      scenario:
        "The Herald is hosted in London. Readers in Singapore and Sydney complain that articles take several seconds to start loading, especially on the first visit of the day. A page has a small HTML document, two JavaScript bundles (about 700 KB total), fonts, and 15 photos (about 4 MB total). The origin's TTFB for dynamic pages is 80 ms in London. The company signed a CDN contract last quarter, but the team only put one CSS file on it because 'the site is dynamic'.",
      steps: [
        {
          decision:
            "Measure before changing anything: collect real-user (RUM) timing and synthetic checks per region for DNS, connect, TLS, TTFB, and content download, and separate cacheable static requests from the dynamic HTML request.",
          why: "The roughly 4.7 MB of static assets and the small HTML document have completely different latency profiles. RUM shows whether readers wait on connection setup, origin work, or downloading large images over slow links, and reports p75/p95 by region instead of one engineer's laptop.",
          tradeoff:
            "Instrumentation takes a day and adds a small script to the page. Skipping it risks optimising the wrong step — compressing HTML when readers actually wait on a cold TLS handshake or 4 MB of full-size photos.",
        },
        {
          decision:
            "Move all static assets — JavaScript, CSS, fonts, and photos — to the CDN with content-hashed filenames and long Cache-Control max-age (for example one year, immutable), while keeping the HTML document dynamic at the origin.",
          why: "Static bytes are identical for every reader and cacheable at a nearby point of presence. A cache hit removes the cross-continent trip to London for most of the page weight, and content-hashed names let you cache aggressively while deploys stay fresh.",
          tradeoff:
            "Caching mistakes become sticky: a bad asset with a one-year TTL must be replaced by a new filename or purged from the CDN. That is why HTML stays short-lived while hashed assets are immutable. CDN egress also costs money, though usually less than origin egress at scale.",
        },
        {
          decision:
            "Shrink round trips: enable HTTP/2 or HTTP/3 on the CDN, keep connections warm, terminate TLS at the edge, and preconnect to critical third-party origins. For the dynamic HTML, reuse CDN-to-origin connections and consider short-TTL edge caching with explicit purge or stale-while-revalidate.",
          why: "TLS 1.3 terminated at a nearby PoP costs one local round trip instead of a cross-continent TCP and TLS setup, and HTTP/2 or HTTP/3 lets the many asset requests share one connection. Edge-caching article HTML for even 30 seconds absorbs flash crowds from social media.",
          tradeoff:
            "Edge-cached HTML risks readers seeing stale headlines or missing personalisation. Keep personalisation out of cached HTML, use short TTLs with purge on publish, and never cache authenticated responses.",
        },
        {
          decision:
            "Verify with region-level budgets: p75 TTFB and largest contentful paint per region, CDN cache hit ratio for static assets, origin offload, and error rates, compared with the pre-change baseline.",
          why: "User-centred timing in the affected regions is the only proof the fix worked. Cache hit ratio and origin offload explain why it worked and expose the next bottleneck, such as photos that are not resized for phone screens.",
          tradeoff:
            "Monitoring per region and device type costs a little more in tooling, but aggregate averages hide Sydney and Singapore and let regressions reach customers before the dashboard notices.",
        },
      ],
      takeaway:
        "For global users, the biggest latency wins usually come from removing round trips and distance — a CDN cache hit, TLS at the edge, and reused connections — rather than from buying more bandwidth at a single origin.",
    },
    practice: {
      title: "Diagnose a slow checkout from São Paulo",
      prompt:
        "A retail app's checkout API (POST /v1/checkout) runs in Frankfurt and calls a payment provider in Virginia. Static assets are already served from a CDN. Engineers in Frankfurt see checkout finish in about 350 ms; users in São Paulo report 3–4 seconds, and support tickets include 'it spins for a few seconds, then sometimes says try again, and when I retry I'm not sure if I paid.' The origin's CPU, database, and bandwidth utilisation are all low. Trace the full journey of a cold checkout request from a São Paulo phone, list the plausible contributors to the 3–4 seconds, state which ones more origin bandwidth would and would not fix, and propose three concrete changes plus one measurement for each.",
      hints: [
        "Walk the path step by step: DNS → TCP → TLS → HTTP request → Frankfurt origin → database → payment provider in Virginia → response. Which legs cross an ocean, and how many times?",
        "The payment provider is in Virginia while the origin is in Frankfurt: one checkout may cross the Atlantic twice (Brazil to Europe, Europe to North America, back to Europe, back to Brazil). Consider timeouts, retries, and whether the retry is safe.",
        "Separate what happens on a cold connection (handshakes) from what happens per request (origin work, provider call). Low CPU and bandwidth utilisation tell you capacity is not the bottleneck; high round-trip count and sequential waits are.",
      ],
      checklist: [
        "Traces the journey in order: DNS, TCP, TLS, HTTP, Frankfurt origin, database, payment provider call, response",
        "Identifies at least three contributors (for example cross-continent round trips, cold handshakes, sequential downstream calls, provider timeout or retry, mobile network latency and loss)",
        "Explains that more origin bandwidth will not fix round-trip latency or a slow downstream call, and says what it would help",
        "Notes that HTTPS protects data in transit but a TLS-terminating edge sees decrypted traffic, so card data should stay tokenised with the provider",
        "Proposes three changes tied to causes (for example regional edge or gateway, connection reuse and HTTP/3, parallelising independent calls, timeouts plus idempotency keys, provider region choice)",
        "Gives a measurement for each change and flags the danger of retrying a payment without idempotency",
      ],
      modelAnswer:
        "Journey of a cold checkout from a São Paulo phone (static assets are already on a CDN, so POST /v1/checkout is dynamic and goes to the API):\n1. DNS: resolve api.shop.example to an IP address (cached by TTL, so usually cheap, but a miss adds a recursive lookup).\n2. TCP handshake São Paulo → Frankfurt: one intercontinental round trip.\n3. TLS handshake with Frankfurt: TLS 1.3 adds one more round trip plus certificate validation; TLS 1.2 adds two.\n4. HTTP POST /v1/checkout travels to Frankfurt on the encrypted connection.\n5. Frankfurt API authenticates the request, validates the cart, and reads or writes its database (say 50–150 ms), then calls the payment provider in Virginia: another transatlantic round trip plus provider processing time.\n6. If the provider call is slow or times out, the API or mobile client retries: another full provider call, and without an idempotency key that can mean a second charge.\n7. The response travels back Frankfurt → São Paulo.\n\nThe cold connection setup, the sequential São Paulo → Frankfurt → Virginia → Frankfurt → São Paulo hops, and provider processing are what turn a 350 ms Frankfurt checkout into 3–4 seconds for a phone on a high-RTT, lossy mobile network. The exact contributions must be measured per region and network rather than assumed; typical RTTs and provider times vary widely.\n\nPlausible contributors: (a) cold DNS plus TCP plus TLS setup over a high-latency path; (b) the sequential cross-continent call chain with the payment provider; (c) payment-provider processing time and timeout or retry behaviour (including the mobile client's own retry); (d) mobile last-mile latency and packet loss causing retransmissions and tail latency; (e) the origin doing more sequential work than needed (database calls plus provider call).\n\nWhat more origin bandwidth would and would not fix: origin CPU, database, and bandwidth are low, and checkout payloads are a few kilobytes, so extra bandwidth fixes essentially none of the 3–4 seconds. It would help only if large responses saturated the link or transmission time of big payloads dominated — neither holds here. The delay is round-trip latency, sequential waiting, and processing.\n\nThree changes and a measurement for each:\n1. Shorten the path. Put a regional edge or API gateway in South America in front of checkout (TLS terminated locally, dynamic routing over optimised backbone connections to Frankfurt), or deploy the checkout service closer to users and/or to the payment provider; if the provider has other regions or endpoints, choose the closest one. Measure: RUM p75/p95 checkout duration per region plus a distributed trace breaking down client → edge, edge → origin, origin → provider, and provider → origin.\n2. Cut round trips and sequential waits. Use persistent HTTP/2 or HTTP/3 connections from client to edge, TLS 1.3 at the edge, and parallelise independent work (for example, start creating the payment intent at the same time as computing tax and shipping, or prefetch cart and pricing data) instead of running every call in sequence. Measure: connection reuse rate, handshake time, server-side span timings, and TTFB per step.\n3. Make retries safe and bounded. Require an Idempotency-Key on POST /v1/checkout, store the key with the payment result atomically, set a bounded timeout on the provider call with at most one idempotent retry and backoff, and show a 'processing' state instead of letting the UI start a new payment. Measure: duplicate-charge rate (target zero), retry rate, provider timeout rate, and provider p95 latency.\n\nHTTPS note: TLS protects the card and personal data in transit from the phone to the edge, between edge and origin, and on the provider call. But the gateway or CDN edge that terminates TLS sees decrypted plaintext, so card data should stay tokenised with the payment provider (hosted fields or SDK) and never reach our servers or logs. HTTPS does not protect data at rest or fix broken authorization; TLS on the CDN-to-origin hop and encrypted storage are separate controls.\n\nThe first measurement I would take is a per-region RUM plus a trace split between own processing and the payment-provider call. My hypothesis is that the sequential São Paulo → Frankfurt → Virginia call dominates, with cold handshakes adding the rest — not bandwidth.",
    },
    questions: [
      {
        id: "m04-l01-q1",
        lessonId: "m04-l01",
        conceptId: "m04-c1",
        type: "scenario",
        scenario:
          "A browser has an empty cache and no open connections. A user types https://shop.example.com into the address bar for the first time and presses Enter. The browser uses HTTP/2 over TCP rather than HTTP/3.",
        prompt:
          "Which sequence correctly describes what happens before the browser can display the HTTPS page?",
        options: [
          {
            id: "a",
            text: "DNS lookup → TCP handshake → TLS handshake → HTTP request → HTTP response",
          },
          {
            id: "b",
            text: "DNS lookup → TLS handshake → HTTP request → TCP handshake → HTTP response",
          },
          {
            id: "c",
            text: "TCP handshake → DNS lookup → HTTP request → TLS handshake → HTTP response",
          },
          {
            id: "d",
            text: "HTTP request → DNS lookup → TLS handshake → TCP handshake → HTTP response",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "On a cold connection over TCP, the browser must resolve the hostname in DNS, open the TCP connection with a handshake, complete the TLS handshake on that connection, and only then send the HTTP request and receive the response.",
          concept:
            "Protocols are layered in a fixed order: DNS gives an address, TCP connects to it, TLS secures that connection, and HTTP uses it. Each cold step adds at least one round trip before the request can be sent.",
          production:
            "This ordering explains why a first load is slower than later ones: DNS, TCP, and TLS are paid once on a cold connection, and later requests on the same connection skip straight to HTTP. CDNs cut the cost by terminating the first steps at a nearby point of presence.",
          interview:
            "A crisp walk of this order, plus noting that connection reuse and CDNs skip the early steps, answers most 'what happens when you type a URL?' interview questions.",
          options: {
            a: "Correct — DNS resolves the name, TCP connects, TLS secures the connection, then HTTP request and response flow over it.",
            b: "TLS runs inside a TCP connection, so it cannot complete before the TCP handshake.",
            c: "DNS must return an IP address before TCP can connect to it, and TLS runs after TCP, not after the HTTP request.",
            d: "HTTP is carried inside TLS inside TCP, so it is the last step to happen, not the first.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m04-l01-q2",
        lessonId: "m04-l01",
        conceptId: "m04-c3",
        type: "scenario",
        scenario:
          "An API serves 2 KB JSON responses from a single region. A team upgrades the origin's internet link from 1 Gbps to 10 Gbps. Users on another continent still see almost the same time-to-first-byte as before, although large file downloads from the same origin are now noticeably faster.",
        prompt: "Which explanation best fits these observations?",
        options: [
          {
            id: "a",
            text: "The upgrade failed because DNS caches the old bandwidth in its TTL records.",
          },
          {
            id: "b",
            text: "Small responses are dominated by round-trip latency — distance, TCP and TLS setup, and origin processing — not link capacity; the extra bandwidth mainly speeds up large transfers that were limited by link rate.",
          },
          {
            id: "c",
            text: "The server's TLS certificate is too large, and bigger links do not help until the certificate is replaced.",
          },
          {
            id: "d",
            text: "Bandwidth and latency are the same thing, so the upgrade could only help users whose ping time was already low.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "A 2 KB response takes a tiny fraction of a millisecond to transmit even on a 1 Gbps link, so ten times the bandwidth removes almost none of the time-to-first-byte. What remains is propagation across distance, cold TCP and TLS handshakes, and origin processing. Large downloads are transmission-limited, so the upgrade shows up there.",
          concept:
            "Latency is elapsed time (propagation + transmission + processing + queueing); bandwidth is maximum transfer rate. Adding bandwidth shrinks only the transmission term, which matters for large payloads or congested links, not for small requests dominated by round trips.",
          production:
            "When users complain about slowness on small responses, measure RTT, connection setup time, TLS time, TTFB, and downstream latency per region before buying capacity. The usual fixes are connection reuse, a CDN or edge presence, TLS termination near users, and faster origin work.",
          interview:
            "If an interviewer proposes 'add bandwidth' for a latency problem, separate the two: 'That helps large transfers; for small requests I would remove round trips — keep-alive, CDN, edge TLS, HTTP/3 — and cut origin time.'",
          options: {
            a: "DNS TTLs cache address records, not bandwidth; DNS has no concept of link speed.",
            b: "Correct — round trips and processing dominate small responses, while bandwidth matters for the large downloads that were rate-limited.",
            c: "Certificate size is not the bottleneck here, and extra bandwidth does nothing about handshake round trips or origin processing.",
            d: "Bandwidth (capacity in bits per second) and latency (elapsed time) are different quantities. The upgrade helps any transfer that is bandwidth-limited, regardless of the user's ping time.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m04-l01-q3",
        lessonId: "m04-l01",
        conceptId: "m04-c2",
        type: "multi",
        prompt:
          "Returning users on another continent load a popular product image (100 KB, identical for everyone) from your site. Which changes can reduce the time until that image appears? Select all that apply.",
        options: [
          {
            id: "a",
            text: "Serve the image from a CDN point of presence near the user, with headers that allow shared caching so the edge returns a cache hit.",
          },
          {
            id: "b",
            text: "Let the browser and edge reuse open encrypted connections and multiplex requests with HTTP/2 or HTTP/3 instead of redoing TCP and TLS for each request.",
          },
          {
            id: "c",
            text: "Increase the TLS certificate key from 2048-bit RSA to 4096-bit RSA so encryption is stronger.",
          },
          {
            id: "d",
            text: "Lower the DNS TTL from one hour to 30 seconds so resolvers send more frequent fresh DNS queries.",
          },
        ],
        correct: ["a", "b"],
        explanation: {
          correct:
            "A cache hit at a nearby CDN PoP means the image never travels from the distant origin, cutting both distance and origin load. Reusing connections with HTTP/2 or HTTP/3 removes repeated TCP and TLS round trips. Stronger keys and shorter DNS TTLs do not reduce latency.",
          concept:
            "CDNs remove distance for cacheable content, and connection reuse removes repeated handshake round trips. Cacheability depends on the method, URL, and caching headers; a popular, public image is close to ideal.",
          production:
            "For static media, the standard play is content-hashed URLs plus long max-age (often immutable), a CDN in front, TLS 1.3 and HTTP/2 or HTTP/3 at the edge, and careful purging on release. Measure cache hit ratio and p95 image load time per region.",
          interview:
            "When asked how to speed up assets, list both halves: 'put cacheable bytes near the user, and stop paying for handshakes on every request.' That shows you understand distance and round trips separately.",
          options: {
            a: "Correct — a nearby cache hit removes the cross-continent fetch and is the single biggest win for popular public images.",
            b: "Correct — multiplexing over a reused encrypted connection avoids repeating TCP and TLS setup and lets parallel asset requests share one path.",
            c: "No — larger RSA keys make the handshake heavier (more CPU and bytes) and do not remove round trips. Key size is a security choice, not a latency lever.",
            d: "No — shorter TTLs force more DNS lookups and do not remove any round trip; for returning users a longer TTL is usually faster.",
          },
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m04-l01-q4",
        lessonId: "m04-l01",
        conceptId: "m04-c3",
        type: "short",
        prompt:
          "A team puts an HTTPS CDN in front of its API and says: 'Everything is HTTPS now, so nobody can read or tamper with customer data.' Explain what HTTPS protects in transit, what it does not protect, and why the CDN's role matters for sensitive data.",
        rubric: [
          {
            id: "m04-l01-q4-r1",
            label: "States the in-transit guarantees of HTTPS",
            keywords: [
              ["https", "tls"],
              ["transit", "in flight", "eavesdrop", "network", "wire"],
              ["encrypt", "confidential", "tamper", "integrity", "authenticat", "certificate"],
            ],
          },
          {
            id: "m04-l01-q4-r2",
            label: "Explains that data at rest is not protected by HTTPS",
            keywords: [
              ["rest", "database", "disk", "storage", "stored", "logs"],
              ["not", "does not", "doesn t", "no protection", "unencrypted"],
            ],
          },
          {
            id: "m04-l01-q4-r3",
            label: "Names application-layer risks HTTPS does not stop",
            keywords: [
              ["sql", "injection", "xss", "access control", "authoriz", "authorization", "authentication", "auth", "access", "application", "bug", "bugs", "compromis", "malicious server", "insider"],
            ],
          },
          {
            id: "m04-l01-q4-r4",
            label: "Explains TLS termination at the CDN or proxy",
            keywords: [
              ["cdn", "proxy", "load balancer", "edge", "terminat"],
              ["decrypt", "decrypts", "decrypted", "plaintext", "sees", "see", "read", "reads", "readable", "visible", "view", "trusted", "pass through", "end to end", "application layer"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "HTTPS is HTTP carried inside TLS. In transit it provides confidentiality (eavesdroppers on the network path cannot read the request or response), integrity (tampering in transit is detected), and server authentication (the client validates a certificate chain for the hostname). It does not encrypt data at rest in your database, backups, or logs; it does not stop application-level attacks such as SQL injection, XSS, or broken access control; and it does not protect users from a compromised or malicious server. The CDN matters because TLS usually terminates at the CDN edge: the CDN decrypts the request, maybe answers from its cache, and opens a separate TLS connection to the origin. So the CDN can read plaintext customer data inside its trust boundary, and 'HTTPS' alone does not change that. For sensitive data, use tokenisation or end-to-end encryption, or TLS pass-through if the edge should not see the payload; keep secrets out of URLs and logs, restrict access to keys at the edge, and secure the CDN-to-origin hop with TLS as well.",
          concept:
            "HTTPS provides confidentiality, integrity, and server authentication in transit only. Anything that terminates TLS — a CDN, reverse proxy, or load balancer — sees plaintext unless end-to-end encryption or pass-through is used.",
          production:
            "Architectures that terminate TLS at a CDN still need encryption at rest, strict key management, tokenisation for card data, never logging secrets, TLS between edge and origin, and application-level authorization. 'HTTPS everywhere' is a baseline, not a data-protection strategy.",
          interview:
            "State the boundary clearly: 'HTTPS protects the hops, not the endpoints or stored data; a TLS-terminating CDN is inside the trust boundary unless we add end-to-end encryption.' That precision is exactly what security reviewers listen for.",
        },
        difficulty: 2,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a junior engineer what happens between a user typing a URL and seeing the first byte of the page, and why moving images to a CDN makes a global site faster even though the origin's bandwidth is unchanged.",
      audience:
        "A junior developer who knows HTTP basics but has not thought about DNS, TCP, TLS, and CDNs as separate steps.",
      rubric: [
        {
          id: "m04-l01-tb1",
          label: "Names the ordered protocol steps",
          keywords: [
            ["dns"],
            ["tcp", "quic"],
            ["tls"],
            ["http"],
          ],
        },
        {
          id: "m04-l01-tb2",
          label: "Explains what each layer does",
          keywords: [
            ["resolve", "resolves", "resolved", "ip address", "name", "names", "hostname"],
            ["handshake", "reliable", "connection"],
            ["certificate", "certificates", "encrypt", "encryption", "key", "keys", "key exchange", "authenticat"],
            ["request", "response", "status"],
          ],
        },
        {
          id: "m04-l01-tb3",
          label: "Connects round trips and connection reuse to latency",
          keywords: [
            ["round trip", "rtt", "latency"],
            ["reuse", "keep alive", "persist", "multiplex", "http 2", "http 3", "cold"],
          ],
        },
        {
          id: "m04-l01-tb4",
          label: "Explains CDN hits, misses, and origin offload",
          keywords: [
            ["cdn", "edge", "pop", "point of presence"],
            ["cache hit", "cache miss", "hit", "miss"],
            ["origin", "near", "close", "static", "cacheable"],
          ],
        },
      ],
      sampleAnswer:
        "When a user types a URL and presses Enter, several protocols take turns. First DNS resolves the hostname to an IP address so the browser knows which server to contact; answers are cached for a TTL. Next the browser opens a TCP connection to that address with a three-way handshake, which creates a reliable ordered stream and handles retransmissions (HTTP/3 does the same over QUIC). Then TLS runs a handshake: the server presents a certificate, the browser checks that the certificate is valid for the hostname and chains to a trusted authority, and both sides agree on keys so traffic is encrypted. Only then does the browser send the HTTP request — method, path, headers — and receive a status code and response. Each handshake costs at least one round trip, and round-trip latency depends on distance and network conditions, so a cold first request to a distant origin feels slow. Later requests reuse the open connection (keep-alive, HTTP/2 or HTTP/3 multiplexing) and skip DNS, TCP, and TLS, which is why they feel fast. A CDN helps a global site because it places servers — points of presence — near users. When a user requests a static image, it is cacheable and identical for everyone, so the nearest edge answers with a cache hit and never touches the origin. That removes the cross-continent round trips entirely, which is a latency win, not a bandwidth win. On a cache miss, the edge fetches from the origin and stores a copy for the next user. The origin's bandwidth did not change, but most users no longer wait for the origin at all, and the bytes travel a much shorter distance.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "A cold HTTPS request runs DNS → TCP handshake → TLS handshake → HTTP request/response; reusing a connection skips the first three steps.",
        "DNS resolves names via cached records; TCP (or QUIC) provides reliable transport; TLS authenticates the server and encrypts traffic in transit; HTTP carries semantics.",
        "Reverse proxies and CDNs answer from nearer locations when content is cacheable; hits avoid the origin, misses still pay for it.",
        "Latency is not bandwidth: round trips and distance dominate small requests. HTTPS protects data in transit only, and a TLS-terminating CDN sees plaintext.",
      ],
      interviewLine:
        "I trace the request path first — DNS, TCP, TLS, HTTP, CDN, origin — because most latency is round trips and distance, not bandwidth, and I place caching and TLS termination where they remove the most round trips.",
      furtherReading: [
        {
          title: "Overview of HTTP",
          publisher: "MDN Web Docs (Mozilla)",
          url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview",
          verifiedOn: "2026-12-25",
        },
        {
          title: "HTTP caching",
          publisher: "MDN Web Docs (Mozilla)",
          url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching",
          verifiedOn: "2026-12-25",
        },
        {
          title: "RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3",
          publisher: "IETF",
          url: "https://www.rfc-editor.org/rfc/rfc8446.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m05-l01",
    moduleId: "m05",
    position: 1,
    title: "API Design",
    objective:
      "Design resource-oriented APIs with sound methods, status codes, pagination, idempotency, authorization, versioning, and webhook delivery that survive retries and change.",
    estimatedMinutes: 40,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m05-c1",
        moduleId: "m05",
        lessonId: "m05-l01",
        name: "Retry-safe writes: methods, idempotency keys, and status codes",
        summary:
          "URLs name resources and methods carry intent: GET is safe, PUT and DELETE are idempotent, POST is not. Status codes tell clients what to do next, and for non-idempotent writes such as payments an Idempotency-Key lets a retry return the original outcome instead of charging twice.",
        keyIdeas: [
          "Model resources as nouns (/payments, /payments/{id}/refunds) and let methods carry the verb: GET reads without side effects (safe), POST creates or triggers, PUT replaces idempotently, PATCH partially updates, DELETE removes idempotently.",
          "Idempotent means repeating the same request has the same effect as sending it once. PUT and DELETE are idempotent by HTTP semantics; POST is not, so a retried POST after a timeout can double-charge or double-create.",
          "An Idempotency-Key is a client-generated unique value per logical operation. The server stores the key, a fingerprint of the request, and the resulting response: the same key with the same body replays the stored response; the same key with a different body is rejected (typically 409 Conflict or 422).",
          "Persist the key and the side effect atomically — in one transaction or behind one unique constraint — so a crash between 'charged' and 'key saved' is impossible; scope keys per account and document their expiry.",
          "Choose status codes clients can act on: 201 Created with Location for a new resource; 400 malformed syntax; 401 unauthenticated vs 403 authenticated but forbidden; 404 absent or hidden; 409 conflict with current state (reused key with a different body, refund over the remaining amount, version mismatch); 422 well-formed but semantically invalid; 429 rate limited; 503 temporarily unavailable or overloaded; 500 unexpected server bug. Retry 429 or 503 with backoff and Retry-After; do not retry most other 4xx unchanged.",
        ],
        recall: {
          prompt:
            "Why can a retried POST /payments charge a customer twice, and how does an idempotency key prevent that? Include which status codes are safe to retry and which are not.",
          rubric: [
            {
              id: "m05-c1-r1",
              label: "Explains that POST is not idempotent",
              keywords: [
                ["post"],
                ["not idempotent", "non idempotent", "nonidempotent", "twice", "duplicate", "double", "repeat", "side effect"],
              ],
            },
            {
              id: "m05-c1-r2",
              label: "Describes storing the key and replaying the original result",
              keywords: [
                ["idempotency key", "idempotency", "idempotent key", "request key", "client generated key"],
                ["store", "stores", "stored", "storing", "save", "saved", "saves", "saving", "persist", "persisted", "persists", "record", "records", "recorded", "cache", "cached", "database", "remember"],
                ["same response", "original response", "replay", "replays", "stored response", "stored result", "result", "same result", "original outcome", "once"],
              ],
            },
            {
              id: "m05-c1-r3",
              label: "Handles the same key with a different body as a conflict",
              keywords: [
                ["409", "conflict", "422", "different body", "different payload", "different parameters", "fingerprint", "hash"],
              ],
            },
            {
              id: "m05-c1-r4",
              label: "Distinguishes retryable from non-retryable status codes",
              keywords: [
                ["429", "503", "retry after", "rate limit", "rate limited", "unavailable", "overloaded", "overload"],
                ["backoff", "jitter", "retry", "retries", "retrying"],
                ["400", "422", "do not retry", "don t retry", "not retry", "4xx", "client error"],
              ],
            },
          ],
        },
      },
      {
        id: "m05-c2",
        moduleId: "m05",
        lessonId: "m05-l01",
        name: "Pagination that holds up under writes: cursor vs offset",
        summary:
          "Offset pagination is simple and supports page numbers, but slows down on deep pages and duplicates or skips items when the collection changes. Cursor (keyset) pagination uses an opaque token pointing at the last item in a deterministic sort order, giving stable, efficient pages for large, changing collections.",
        keyIdeas: [
          "Offset pagination (limit + offset) is simple and supports page numbers, but the database scans and discards offset rows, so deep pages get slower; inserts and deletes during browsing shift the window and cause duplicates or skipped items.",
          "Cursor (keyset) pagination orders by a deterministic unique key such as (created_at, id), encodes the last seen key in an opaque cursor, and fetches rows strictly after it. With a matching index, cost per page stays roughly constant.",
          "Return an opaque next_cursor and has_more; clients never build or parse cursors. Validate cursors and define their expiry or versioning.",
          "Cursors keep traversal stable when new rows are inserted, but the collection still changes: rows can be updated or deleted between pages, and new items appear only on refresh. Sort order and filters must be fixed or encoded in the cursor.",
          "Choose offset for small, rarely changing datasets that need page jumps (admin tables); choose cursor for feeds, payments, messages, and logs — anything large, append-heavy, or infinite-scroll.",
        ],
        recall: {
          prompt:
            "Compare offset and cursor (keyset) pagination. When would you choose each, and what makes a cursor implementation correct and efficient?",
          rubric: [
            {
              id: "m05-c2-r1",
              label: "Describes offset pagination and its limits",
              keywords: [
                ["offset", "page number", "page numbers", "skip"],
                ["slow", "slows", "slower", "slowly", "scan", "scans", "scanned", "scanning", "discard", "discards", "discarded", "discarding", "large", "deep", "duplicate", "duplicates", "skipped", "shift", "shifts", "insert", "inserts"],
              ],
            },
            {
              id: "m05-c2-r2",
              label: "Describes cursor/keyset mechanics with a stable indexed order",
              keywords: [
                ["cursor", "keyset", "seek"],
                ["last", "token", "tokens", "after", "created at", "sort key", "where", "opaque"],
                ["index", "indexes", "indexed", "indexing", "stable", "efficient", "constant", "order", "ordered", "ordering", "tie", "id"],
              ],
            },
            {
              id: "m05-c2-r3",
              label: "Chooses offset for small, stable datasets that need page jumps",
              keywords: [
                ["offset", "offsets"],
                ["small", "static", "stable", "rarely", "page number", "page numbers", "jump", "jumps", "jumping", "numbered", "admin"],
              ],
            },
            {
              id: "m05-c2-r4",
              label: "Chooses cursor for large or fast-changing collections",
              keywords: [
                ["cursor", "cursors", "keyset"],
                ["large", "feed", "feeds", "changing", "change", "append", "high volume", "infinite", "scroll", "deep", "millions", "payments"],
              ],
            },
          ],
        },
      },
      {
        id: "m05-c3",
        moduleId: "m05",
        lessonId: "m05-l01",
        name: "Beyond request/response: auth, versioning, and webhooks",
        summary:
          "A production API contract also defines who may do what, how it changes over time, and how asynchronous events are delivered. Authentication answers 'who is calling?' (401); authorization answers 'may this caller do this to this object?' (403 or 404). Versioning and additive change protect existing clients, and webhooks need at-least-once delivery with signatures and consumer-side deduplication.",
        keyIdeas: [
          "Authentication verifies identity (API key, OAuth token, session); missing or invalid credentials get 401 Unauthorized. Authorization checks permissions and ownership; a valid caller without access gets 403 Forbidden, or 404 when the object's existence should not be revealed.",
          "Check authorization per object, not only per route or role: GET /invoices/{id} must verify the invoice belongs to the caller's customer or tenant. Broken object-level authorization is a leading API risk.",
          "Prefer additive, backward-compatible changes: add optional fields or new endpoints, never rename or retype existing fields, and never tighten validation on inputs you previously accepted. Use a major version (/v1) for breaking changes, and announce deprecation with Deprecation and Sunset headers plus a migration window.",
          "Webhooks are HTTP callbacks from your service to a subscriber's endpoint. Delivery is at-least-once: timeouts and retries mean duplicates, so each event carries a unique event id, is signed (for example an HMAC signature with a timestamp) so receivers can verify authenticity, and consumers deduplicate and process idempotently.",
          "Acknowledge webhooks quickly with a 2xx and do slow work asynchronously; retry non-2xx responses and timeouts with exponential backoff and jitter for a bounded period, then surface failures through a dead-letter queue or replay tool and monitoring.",
        ],
        recall: {
          prompt:
            "Explain the difference between authentication and authorization in an API, how you would version a public API without breaking clients, and what guarantees a webhook consumer must assume.",
          rubric: [
            {
              id: "m05-c3-r1",
              label: "Separates authentication and authorization, including 401 vs 403/404 and object checks",
              keywords: [
                ["authentication", "authenticate", "authn", "who"],
                ["authorization", "authorize", "authz", "permission", "permissions", "allowed", "access"],
                ["401"],
                ["403", "404", "object", "object level", "per object", "ownership", "tenant", "role", "roles"],
              ],
            },
            {
              id: "m05-c3-r2",
              label: "Explains additive versioning and deprecation",
              keywords: [
                ["version", "versions", "versioning", "v1", "v2"],
                ["additive", "optional field", "backward", "backwards", "compatible", "breaking", "deprecat", "sunset"],
              ],
            },
            {
              id: "m05-c3-r3",
              label: "States at-least-once webhook delivery and consumer deduplication",
              keywords: [
                ["webhook", "webhooks", "callback", "event", "events"],
                ["at least once", "retry", "retries", "redelivery", "duplicate", "duplicates"],
                ["event id", "event ids", "idempotent", "dedupe", "deduplicates", "deduplicate", "unique id"],
              ],
            },
            {
              id: "m05-c3-r4",
              label: "Mentions signature verification and failure handling",
              keywords: [
                ["signature", "signed", "signing", "sign", "hmac", "verify", "secret"],
                ["2xx", "acknowledge", "acknowledgement", "ack", "backoff", "dead letter", "replay", "monitor", "retry", "retries"],
              ],
            },
          ],
        },
      },
    ],
    prerequisites: ["m01-l01", "m02-l01"],
    problem: {
      title: "The double-charged customer",
      scenario:
        "A mobile wallet app calls POST /v1/payments to charge a card. The payment processor takes 2.5 seconds to respond. The mobile client times out after 2 seconds and automatically retries the identical request. The first charge actually succeeded, so the customer is charged twice. Support refunds the duplicate, and the team argues about the fix: the Android developer wants to disable retries, the backend developer wants to return 200 on every retry, and the product manager wants the processor to 'be faster'.",
      prediction: {
        prompt:
          "Which fix addresses the root cause without breaking the product under real network conditions?",
        options: [
          {
            id: "a",
            text: "Disable client retries entirely; a timeout means the user can tap 'Pay' again manually if needed.",
          },
          {
            id: "b",
            text: "Require an Idempotency-Key generated per logical payment attempt, persist it with the request fingerprint and final result in the same atomic operation as the charge, replay the stored response when the same key arrives again, and reject the same key with a different body.",
          },
          {
            id: "c",
            text: "Return HTTP 200 for every retry of a payment request so the client stops retrying.",
          },
          {
            id: "d",
            text: "Move payment creation to a GET endpoint so it becomes safe to retry.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "Retries are necessary: timeouts happen when a response is lost or slow, not only when the server failed. Disabling retries leaves users unsure whether they paid, and returning 200 regardless of outcome hides real failures. Changing POST to GET lies about HTTP semantics and breaks caches and intermediaries. An idempotency key decouples 'how many times the request arrived' from 'how many times the payment happens': the first request charges and stores the result under the key; the retry finds the key and returns the original outcome. Persisting the key atomically with the charge closes the crash window, and rejecting the same key with a different amount or currency (409 Conflict or 422) stops a buggy client from replaying the wrong response.",
      },
    },
    concept: {
      heading: "APIs are promises other teams build on",
      plain:
        "An API is more than a list of URLs. It is a contract: which resources exist, which operations are allowed, what each response means, who may do what, and what happens when a client retries, pages through results, or keeps calling an old version. Good API design borrows the semantics HTTP already gives you. URLs name things (payments, refunds, customers), methods name the verb (GET reads, POST creates, PUT replaces, DELETE removes), and status codes say what happened in a way every client and proxy already understands. The hard parts are the edges: a timeout after a successful charge, page 201 of a list that is still receiving new items, a partner who retries a webhook, or a second version that must not break the mobile app still in users' pockets. Design those edges deliberately and your API survives retries, scale, and time. Ignore them and every client invents its own workaround.",
      analogy:
        "Think of a restaurant with a standard ordering system. The menu lists dishes (resources), and there are agreed ways to interact with them: order (POST), ask what is in a dish (GET), cancel (DELETE). The kitchen answers in standard terms: 'not on the menu' (404), 'we are out of that tonight' (409 — the dish exists, but the current state conflicts with your order), 'that request makes no sense, we do not do half portions of that' (422), 'we are slammed, try again in ten minutes' (503 with Retry-After), or 'you have sent forty orders in a minute, slow down' (429). For large orders the waiter brings numbered trays with a 'next tray' marker (cursor pagination), so dishes added to the menu mid-order do not make the list repeat or skip items. And if a customer resubmits the same paper order slip after a dropped phone call, the ticket number on the slip (idempotency key) tells the kitchen it is the same order, not a second one.",
      definition:
        "An API contract specifies the resources, operations, request and response schemas, status and error semantics, authentication and authorization rules, and the guarantees around retries, pagination, versioning, and asynchronous events that clients can rely on.",
      example:
        "A payments API in practice. POST /v1/payments with header Idempotency-Key → 201 Created, Location: /v1/payments/pay_123, body with id, amount, currency, status. A retry with the same key and body returns the stored 201 response and makes no second charge. The same key with a different amount → 409 Conflict. GET /v1/payments/{id} → 200, or 404 if unknown or not yours. POST /v1/payments/{id}/refunds with an Idempotency-Key → 201; a refund above the remaining amount → 409. GET /v1/payments?limit=50&starting_after=pay_123 → data, has_more, and next_cursor. Errors use application/problem+json with type, title, status, detail, and a request_id. Webhooks (payment.succeeded, refund.created) are signed and retried until the merchant returns 2xx, so each event carries a unique id.",
      blocks: [
        {
          title: "Status codes: choose what the client should do next",
          body: "2xx means success: 200 OK, 201 Created (with Location), 202 Accepted for queued async work, 204 No Content. 4xx means the request as sent cannot succeed by being retried unchanged: 400 Bad Request (malformed syntax), 401 Unauthorized (missing, expired, or invalid credentials — authenticate), 403 Forbidden (authenticated but not permitted), 404 Not Found (absent or intentionally hidden), 409 Conflict (a valid request collides with current state: reused idempotency key with a different body, refund above the remaining amount, version mismatch), 422 Unprocessable Content (well-formed syntax but semantically invalid, for example an unsupported country for an otherwise valid order), 429 Too Many Requests (rate limited — back off and honour Retry-After). 5xx means the server failed even though the request may be valid: 500 Internal Server Error is a bug you must investigate; 503 Service Unavailable means overloaded or under maintenance — retry later, respecting Retry-After. Do not return 200 with an error field inside the body, and do not return 500 for validation failures; clients, dashboards, load balancers, caches, and retry logic all branch on the status code.",
        },
        {
          title: "Who is calling, and what may they touch?",
          body: "Authentication (authn) proves identity: who is making the request? APIs typically use keys, OAuth 2.0 bearer tokens, or session cookies, and return 401 Unauthorized when credentials are missing, expired, or invalid. Authorization (authz) decides what that identity may do: which scopes, roles, and objects. A caller with a valid token but no permission gets 403 Forbidden; for objects whose existence should not be revealed, many APIs return 404 instead. The subtle failure is checking the route but not the object: a GET /v1/invoices/{id} handler that authenticates the user and even checks the 'billing:read' role, then fetches any invoice ID it is given, is vulnerable to broken object-level authorization (BOLA, also called IDOR). Every request that touches a tenant-owned or user-owned object must verify ownership or tenant membership on the server, never trusting an object ID or tenant value supplied by the client. Webhooks and internal endpoints need authentication and authorization too.",
        },
      ],
      diagram: {
        kind: "compare",
        title: "Offset vs cursor pagination on a changing collection",
        caption:
          "Offset counts rows to skip, so inserts shift the window and deep pages get expensive. A cursor remembers the last row seen, so each page seeks directly through an index.",
        alt: "Comparison of offset and cursor pagination on a list of tickets sorted newest first, two per page. Offset: page 1 is limit 2, offset 0. A new ticket is inserted at the top. Page 2 requests limit 2, offset 2, so the old third ticket appears again as a duplicate, and the database must scan and discard the skipped rows. Cursor: page 1 returns tickets 10 and 9 plus an opaque cursor encoding the key of ticket 9. Page 2 asks for rows after that key, and the query seeks straight to tickets 8 and 7 using the (created_at, id) index. No duplicate from shifting, and cost per page stays flat, but there are no page numbers or random jumps.",
        left: {
          title: "Offset pagination",
          items: [
            "GET /tickets?limit=2&offset=2",
            "Each page skips offset rows, then takes limit rows",
            "Inserts or deletes shift rows, causing duplicates or skipped items",
            "Deep offsets scan and discard many rows, so later pages get slower",
            "Supports page numbers and jumping to page 50",
            "Good for small, stable datasets and admin tables",
          ],
        },
        right: {
          title: "Cursor (keyset) pagination",
          items: [
            "GET /tickets?limit=2&cursor=eyJ0IjoiMjAyNi0xMi0yNFQxMDowMCIsImlkIjoiOTkifQ",
            "Opaque cursor encodes the last seen (created_at, id)",
            "Query seeks rows after that key using a matching index, so cost per page stays flat",
            "New inserts do not shift the window, so no duplicates from shifting",
            "No random page jumps; rows can still be updated or deleted between pages",
            "Good for feeds, payments, messages, logs, and other large or changing collections",
          ],
        },
      },
    },
    interaction: {
      kind: "api-design",
      preset: "payments",
      title: "Defend four payments API contracts in review",
      description:
        "Answer four contract questions for a payments API — creating a payment, retrying safely, rejecting an invalid request, and listing millions of payments — and compare your choices with option-by-option reasoning on methods, status codes, idempotency keys, and pagination.",
      objective:
        "Choose the contract you would defend in review: POST with 201 Created for creation, server-side idempotency for retries, structured 4xx errors for invalid input instead of 200 or 500, and cursor pagination for large, changing collections.",
    },
    worked: {
      title: "Designing a retry-safe refunds API for a marketplace",
      scenario:
        "PayMarket processes payments for 4,000 merchants and wants to let them issue full or partial refunds through a public API. Merchants call from web servers, mobile apps, and nightly batch jobs, all of which retry on timeouts. Support can no longer reconcile duplicates by hand. Finance wants an audit trail for every refund, and merchants want a webhook when a refund completes or fails. Many merchants still run 2024 mobile app versions and cannot upgrade quickly.",
      steps: [
        {
          decision:
            "Model refunds as a sub-resource created under a payment: POST /v1/payments/{paymentId}/refunds with body { amount, currency, reason } → 201 Created with Location: /v1/refunds/{refundId}. Return 404 when the payment does not exist or is not owned by the calling merchant, 409 when the refund exceeds the remaining refundable amount or the payment is not refundable, 422 for semantically invalid fields such as a mismatched currency, and 400 only for malformed JSON.",
          why: "POST fits because the server assigns the refund ID, enforces a cap, and may create one of several partial refunds; it is not an idempotent replace. A sub-resource keeps the relationship explicit and makes the cap check natural. Precise status codes let clients decide whether to fix the request (4xx) or retry later (5xx and timeouts).",
          tradeoff:
            "Some APIs model refunds as an action endpoint (POST /payments/{id}/refund) or use 422 instead of 409 for over-refunds. Either can work if documented, but mixing conventions forces every merchant to special-case errors. Choosing 409 for state conflicts means clients must read the payment's remaining amount before trying a different refund.",
        },
        {
          decision:
            "Require an Idempotency-Key header on every POST /refunds and POST /payments. Scope keys to the merchant account, and store the key, a hash of the request body, and the final status code and response body in the same database transaction as the refund ledger entry. On a repeated key with the same body, return the stored response (including 201); with a different body, return 409 Conflict and do not process it. Expire keys after at least 24 hours, and document that lifetime in the API reference.",
          why: "A key is the only way for the server to know that two POSTs represent one business intent. Persisting the response atomically with the ledger write closes the crash window where a refund is issued but the key is not recorded. Hashing the request body catches buggy clients that reuse a key for a different amount.",
          tradeoff:
            "Every write now pays for a key lookup and extra storage, and concurrent requests with the same key must be serialised (for example by a unique constraint on the key) so only one executes. Retention is a policy choice: too short and a delayed batch retry gets processed twice; too long and key storage grows. A documented 24-hour window is a common default.",
        },
        {
          decision:
            "Paginate refund lists with cursors: GET /v1/refunds?payment_id=pay_123&limit=50 returns { data, has_more, next_cursor }. Sort newest-first by (created_at, id) using a composite index; the cursor is an opaque base64 token of the last item's (created_at, id); reject malformed cursors with 400. Do not offer an offset parameter.",
          why: "Refunds are append-heavy. A nightly reconciliation job walking pages while new refunds arrive would see duplicates with offset pagination, and deep offsets get slower as the table grows. Keyset seeks use the index and keep cost per page roughly constant even with millions of rows.",
          tradeoff:
            "Merchants cannot jump to 'page 17' or compute a total page count without an extra count query. That is acceptable for sync jobs and infinite-scroll UIs. If a merchant dashboard truly needs page numbers, offer them only for small filtered date ranges.",
        },
        {
          decision:
            "Keep /v1 backward compatible and add refinements rather than changing it: new response fields are optional and additive, existing fields keep their names and types, and new error details are added inside the problem+json payload. When a breaking change is truly needed, introduce /v2 with a migration guide and announce /v1 deprecation using Deprecation and Sunset response headers. For events, send signed webhooks (refund.updated, refund.failed) with a unique event id, at-least-once delivery, exponential-backoff retries on non-2xx for up to 72 hours, and a replay endpoint. Tell merchants to verify the signature, deduplicate by event id, return 2xx quickly, and re-fetch the refund to get the latest state.",
          why: "Thousands of merchant integrations and old mobile binaries cannot change on your schedule. Additive changes plus a major-version path keep them working. Webhooks are asynchronous and unreliable by nature: a timeout after success causes duplicates, so delivery must be at-least-once and authenticated, and consumers must be idempotent. Events should carry IDs and minimal state rather than being the only source of truth.",
          tradeoff:
            "Maintaining /v1 and /v2 in parallel costs engineering time and doubles some testing, and deprecation timelines must be long enough for partners to migrate. Signed webhooks require merchants to implement verification, which is friction, but unsigned webhooks would let anyone forge refund events.",
        },
      ],
      takeaway:
        "A payments API is mostly a story about edges: duplicate requests, invalid state, huge lists, old clients, and asynchronous events. Use HTTP's existing semantics for the happy path, then make retries, errors, pagination, change, and webhooks explicit in the contract.",
    },
    practice: {
      title: "Design the reservations API for CinemaCo",
      prompt:
        "CinemaCo wants a public API for seat reservations. A customer picks a showtime and seats, holds them for 10 minutes while paying, confirms the booking, or cancels it. Each customer can list their bookings, and CinemaCo's partners need to know when a booking is confirmed or cancelled. Requirements: payments may be retried by flaky mobile clients; a seat can never be double-booked; a hold expires automatically after 10 minutes; partner webhooks must not be lost or applied twice; old app versions must keep working through at least two releases. Design the API: list each endpoint (method + path + success status), the key error status codes for the main failure modes with a one-line reason, your idempotency strategy, pagination choice, webhook delivery and consumer rules, and your versioning approach.",
      hints: [
        "Seats held for a limited time are a resource with a lifecycle: POST /holds creates one (201) and returns its id and expires_at; confirming turns it into a booking, and confirming the same hold twice must never create or charge two bookings.",
        "Decide which failures are 409 (seats no longer available, hold expired, idempotency key reused with a different body) versus 422 (seats do not belong to that showtime, unsupported ticket type) versus 429 or 503 (slow down or retry later).",
        "For webhooks, separate delivery from processing: at-least-once delivery with retries and signatures on the sender side; dedupe by event id and idempotent state transitions on the receiver side.",
      ],
      checklist: [
        "Uses resource-oriented URLs and correct methods with success codes (201 for creating holds, bookings, and cancellations)",
        "Maps at least five real failure modes to distinct status codes (for example 401/403, 404, 409, 422, 429, 503) rather than returning 200 or 500 for everything",
        "Defines idempotency keys for hold creation, confirmation, and cancellation, including same-key/different-body handling and atomic storage with the effect",
        "Prevents double-booking with a server-side atomic hold or constraint and models the 10-minute hold expiry explicitly",
        "Chooses cursor pagination for booking lists with a stable sort key and an opaque token",
        "Specifies signed, at-least-once webhooks with event IDs, retries with backoff, 2xx acknowledgement, and consumer deduplication",
        "Describes additive versioning under /v1 and a deprecation path for breaking changes",
      ],
      modelAnswer:
        "Resources and endpoints (all under /v1, all require authentication; customers see only their own data, partners use scoped client credentials):\n\n1. POST /v1/holds — body { showtime_id, seat_ids[] }, requires Idempotency-Key. Creates a 10-minute hold and returns 201 Created with Location: /v1/holds/{holdId} and body { id, showtime_id, seat_ids, status: \"held\", expires_at, total }. Errors: 409 if any seat is already held or booked for that showtime; 422 if seat_ids do not exist in that showtime or exceed the per-order limit; 400 for malformed JSON.\n2. POST /v1/holds/{holdId}/booking — body { payment_method_id }, requires Idempotency-Key. Confirms the hold and charges payment atomically; returns 201 Created with Location: /v1/bookings/{bookingId} and { id, status: \"confirmed\", seats, total }. Errors: 409 if the hold has expired, was cancelled, or is already confirmed under a different key (the body carries the existing booking id); 409 with code payment_declined if the card is declined (some APIs use 402 Payment Required instead; the hold stays held either way so the customer can retry with another payment method before expires_at); 404 if the hold is unknown or not owned by the caller; 503 if the payment provider is unavailable (Retry-After; nothing is charged).\n3. GET /v1/bookings?limit=50&cursor=...&status=confirmed — 200 OK with { data: [...], has_more, next_cursor }. Newest first by (created_at DESC, id DESC); max limit 100. Only the authenticated customer's bookings are returned.\n4. GET /v1/bookings/{bookingId} — 200 OK, or 404 if it does not exist or belongs to someone else (we return 404 rather than 403 so we do not leak existence).\n5. POST /v1/bookings/{bookingId}/cancellations — requires Idempotency-Key. Creates a cancellation record and refund; returns 201 Created with { id, booking_id, refund_amount, status }. Errors: 409 if the showtime has already started or the booking is already cancelled under another key; 404 if not owned.\n\nError format. All errors use application/problem+json with type, title, status, detail, a stable machine-readable code, and request_id. Authentication failures return 401; authorization or cross-customer access returns 403 for tenant-level actions and 404 for object access; rate limiting returns 429 with Retry-After; overload or maintenance returns 503 with Retry-After; 500 is reserved for genuine bugs. Every request that touches a hold or booking checks ownership on the server, not just the route role.\n\nIdempotency. Every POST accepts an Idempotency-Key (UUID) scoped to the authenticated customer or partner account. The key, a hash of the request body, and the final response are stored in the same transaction as the hold, booking, or cancellation row, with a unique constraint on (account_id, key). Same key and same body replays the stored response (including 201). Same key with a different body returns 409 Conflict. A concurrent duplicate loses the unique-constraint race and returns 409 (in-progress) or waits for the stored response. Keys are kept for 24 hours, documented in the reference.\n\nDouble-booking and expiry. A seat lock is a row keyed by (showtime_id, seat_id) that is valid only while held or booked; a database transaction with a unique or exclusion constraint makes the 201 hold atomic, so two customers cannot both hold the same seat. A background sweeper releases expired holds, and confirmation re-checks expires_at inside the same transaction as the booking insert (and the unique constraint on hold_id ensures one booking per hold). Payment capture happens once per hold: the transaction writes the booking and the idempotency record together, then calls the provider with the key; if the provider times out, the retry with the same key either finds the stored outcome or re-drives the single capture.\n\nPagination. Cursor (keyset) pagination on (created_at, id) with an index on (customer_id, created_at, id). The cursor is an opaque base64 token of the last item's created_at and id; malformed cursors return 400. No offset, because booking lists are large and append-heavy and the apps use infinite scroll.\n\nWebhooks. Events booking.confirmed.v1 and booking.cancelled.v1, each with a unique event id (evt_...), type, created timestamp, api_version, and a minimal data object with the booking id. Delivery is over HTTPS with an HMAC-SHA256 signature header computed over timestamp + payload using a per-partner secret, so receivers can verify authenticity and reject stale timestamps. Delivery is at-least-once: a delivery that does not return 2xx within 5 seconds is retried with exponential backoff and jitter for up to 72 hours; exhausted deliveries go to a dead-letter queue, raise an alert, and are visible in a partner dashboard with a replay button. Consumers must verify the signature, return 2xx quickly, and then process asynchronously; they deduplicate by event id (store processed ids with a unique constraint) or apply idempotent state transitions, and fetch GET /v1/bookings/{id} for the latest state rather than trusting an out-of-order event payload.\n\nVersioning. Start at /v1 in the path. Within v1, only additive changes: new optional response fields, new optional request parameters that preserve default behaviour, and new endpoints. Never rename or retype fields, never tighten validation on previously accepted input, never change status-code meaning. Breaking changes go to /v2 with a migration guide; /v1 is then deprecated with Deprecation and Sunset headers and a migration window long enough to cover at least two partner releases (for example 12 months for mobile clients). Webhook payloads are additive within v1 and carry api_version so partners can opt into v2 events.",
    },
    questions: [
      {
        id: "m05-l01-q1",
        lessonId: "m05-l01",
        conceptId: "m05-c1",
        type: "scenario",
        scenario:
          "A mobile banking client sends POST /v1/transfers with an Idempotency-Key. The request reaches the server and the transfer commits, but the response is lost to a network drop. The client retries the identical request with the same key and the same body.",
        prompt: "What should the server do?",
        options: [
          {
            id: "a",
            text: "Reject the retry with 409 because the key already exists, and tell the client to check its transfer history.",
          },
          {
            id: "b",
            text: "Return the stored result of the original transfer — the same success status and body — without moving money again.",
          },
          {
            id: "c",
            text: "Perform the transfer again but mark the second one as a duplicate.",
          },
          {
            id: "d",
            text: "Return 503 so the client keeps retrying until it receives a fresh success response.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "The same idempotency key with the same request body is a retry of the same logical operation. The server should replay the stored response from the first execution — same status code and body — and perform no new side effect.",
          concept:
            "An idempotency key maps one client intent to one stored outcome. Same key and same body means 'give me the result again'; same key with a different body is a client error (409 Conflict or 422).",
          production:
            "Replaying the stored response makes retries safe for mobile clients, which must retry after timeouts and connection drops. The key and outcome have to be stored atomically with the transfer, and concurrent duplicates need a unique constraint or lock so only one executes.",
          interview:
            "Walk both branches explicitly: 'same key and same body, replay the stored response; same key and different body, return 409.' That shows you have designed the whole key lifecycle, not just memorised the header name.",
          options: {
            a: "409 is the right answer for the same key with a *different* body. For an identical retry it would force clients to reconcile manually and defeat the purpose of idempotency.",
            b: "Correct — replay the stored response for the same key and body, so the client gets its answer and money moves once.",
            c: "Recording a duplicate still creates a second transfer; the point is that a retry must not execute the side effect again.",
            d: "503 says the server is temporarily unable to handle a valid request. The original request already succeeded, so the retry is valid and has a stored result to return; forcing more retries adds load and delays.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m05-l01-q2",
        lessonId: "m05-l01",
        conceptId: "m05-c1",
        type: "scenario",
        scenario:
          "A client sends a syntactically valid JSON body to POST /v1/orders. The JSON parses and all required fields are present, but the requested delivery date is a public holiday on which the store never delivers. Nothing is wrong with the server; the request cannot be accepted as written, and changing the date could make it succeed.",
        prompt: "Which status code best matches the semantics of this failure?",
        options: [
          { id: "a", text: "400 Bad Request" },
          { id: "b", text: "409 Conflict" },
          { id: "c", text: "422 Unprocessable Content" },
          { id: "d", text: "500 Internal Server Error" },
        ],
        correct: ["c"],
        explanation: {
          correct:
            "The request is syntactically well-formed — the server understood it — but its content violates a semantic business rule (no delivery on that holiday). That is exactly what 422 Unprocessable Content describes: the client can fix it by changing the request.",
          concept:
            "400 is for malformed syntax; 422 is for well-formed but semantically invalid content; 409 is for a conflict with the current state of a resource (duplicate, version mismatch, over-limit conflict). 5xx codes are for server faults, not client mistakes.",
          production:
            "Consistent status semantics let clients, SDKs, and monitoring react correctly: 4xx errors are not counted as server outages, clients can show field-level messages for 422, and retry logic knows not to retry unchanged. Many APIs use 400 for semantic errors too, but then clients cannot distinguish a parse bug from a business-rule rejection without reading the body.",
          interview:
            "Explain the decision rule, not just the code: 'Syntax broken → 400; syntax fine but business rule violated → 422; valid request collides with current resource state → 409.' That shows you understand the client's next action.",
          options: {
            a: "400 normally means the server cannot or will not process the request because of malformed syntax (for example invalid JSON). This JSON parsed fine, so 422 is more precise — though some APIs document 400 for all client validation errors.",
            b: "409 means the request conflicts with the current state of the resource — for example a coupon that was valid when the cart was created but has since been fully claimed. A static holiday delivery policy is a validation rule, not a state conflict, so 422 fits better.",
            c: "Correct — well-formed syntax, semantically invalid content. The request is understood and rejected on a business rule; changing the date can fix it.",
            d: "500 says the server hit an unexpected condition. No server fault occurred, and reporting a client mistake as 500 pollutes error budgets and alarms.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m05-l01-q3",
        lessonId: "m05-l01",
        conceptId: "m05-c2",
        type: "scenario",
        scenario:
          "A support-ticket console lists tickets newest-first using GET /v1/tickets?limit=50&offset=5000. Agents scrolling to later pages see the same ticket on two consecutive pages when new tickets arrive, and each deeper page takes longer than the last. The table has millions of rows and an index on (created_at, id).",
        prompt:
          "Which change fixes both the duplicates and the growing page time with the least new complexity?",
        options: [
          {
            id: "a",
            text: "Replace offset with cursor (keyset) pagination ordered by (created_at DESC, id DESC), returning an opaque next_cursor and has_more.",
          },
          {
            id: "b",
            text: "Increase the page size from 50 to 500 so there are fewer pages to fetch.",
          },
          {
            id: "c",
            text: "Add a read replica and keep offset pagination unchanged.",
          },
          {
            id: "d",
            text: "Cache each offset page for 60 seconds and keep offset pagination.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "Cursor pagination encodes the last seen (created_at, id) and asks for rows strictly after it, so the database seeks straight into the index instead of scanning and discarding 5,000 rows. New tickets inserted at the top no longer shift the window, so agents do not see the same ticket twice.",
          concept:
            "Offset pagination is a row count: new rows shift every later page, and deep offsets cost more the deeper you go. Cursor (keyset) pagination is a position: a stable sort key plus a tiebreaker, an opaque token, and a matching composite index make each page cheap and stable under inserts.",
          production:
            "Move large, append-heavy, newest-first lists — support queues, payments, messages, activity logs, audit trails — to cursor pagination. Keep offset only for small, slowly changing tables where page numbers and random jumps are a real product requirement.",
          interview:
            "Say 'keyset on created_at and id, opaque cursor, matching composite index, has_more and next_cursor' and mention the trade-off: no page numbers or jumping to page N. That covers correctness, performance, and the trade-off in one breath.",
          options: {
            a: "Correct — keyset pagination on a stable, unique, indexed sort key fixes both the shifting-window duplicates and the deep-offset scan, at the cost of page jumps.",
            b: "Larger pages reduce the number of requests but make each page heavier, still shift under inserts, and still scan and discard offset rows.",
            c: "A read replica may spread read load, but every page still scans and discards offset rows, and inserts still shift the window and cause duplicates.",
            d: "Caching hides some repeat requests but does not stop shifting between pages, deep scans on cache misses, or seconds of staleness in a support queue.",
          },
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m05-l01-q4",
        lessonId: "m05-l01",
        conceptId: "m05-c3",
        type: "multi",
        prompt:
          "Your team must keep existing v1 mobile clients working. Which changes are backward compatible? Select all that apply.",
        options: [
          {
            id: "a",
            text: "Adding a new optional field, such as loyalty_points, to the JSON response body.",
          },
          {
            id: "b",
            text: "Adding a new optional query parameter whose absence keeps today's behaviour exactly the same.",
          },
          {
            id: "c",
            text: "Changing amount from an integer number of cents (1299) to a decimal string (\"12.99\").",
          },
          {
            id: "d",
            text: "Tightening validation so that a request accepted last month is now rejected with 422.",
          },
        ],
        correct: ["a", "b"],
        explanation: {
          correct:
            "Additive changes that old clients can ignore are backward compatible: a new optional response field does not break clients that do not read it, and a new optional parameter with the same default behaviour leaves existing requests unchanged. Retyping an existing field and rejecting previously valid requests are breaking changes.",
          concept:
            "Backward compatibility means every request a client could send yesterday still works and every response field the client relies on keeps its meaning. Add optional fields and parameters and new endpoints; version or migrate anything that changes existing types, names, validation, or semantics.",
          production:
            "Mobile apps stay installed for months, and partners integrate slowly. Teams use additive changes inside /v1 and reserve /v2 for genuine breaks, announcing deprecation with Deprecation and Sunset headers and tracking which clients still call old fields before removing them.",
          interview:
            "When you propose an API change, label it: 'This is additive, so it stays in v1' or 'This retypes amount, so it needs v2.' Explicitly classifying changes as additive or breaking is a strong API-design signal.",
          options: {
            a: "Compatible — clients that ignore unknown fields keep working; clients that validate strictly should be told to tolerate new fields, which is a standard API-consumption rule.",
            b: "Compatible — existing requests omit the parameter and get today's behaviour unchanged; only callers who opt in see the new behaviour.",
            c: "Breaking — a client expecting an integer 1299 breaks when it receives a string \"12.99\". Changing a field's type is a v2 change or requires a new field name.",
            d: "Breaking — some clients are already sending requests that were valid under the old rules. Tightening validation turns working integrations into 422 errors without warning; add a new validation or a new version instead.",
          },
        },
        difficulty: 2,
        position: 4,
      },
      {
        id: "m05-l01-q5",
        lessonId: "m05-l01",
        conceptId: "m05-c3",
        type: "short",
        prompt:
          "A payments platform sends webhooks when a charge succeeds. Occasionally a merchant's endpoint times out after the charge is already committed. Explain how you would design webhook delivery and consumer handling so events are not lost and a charge is not applied twice. Mention signatures, retries, event IDs, and what the consumer should do on receipt.",
        rubric: [
          {
            id: "m05-l01-q5-r1",
            label: "Specifies at-least-once delivery with bounded retries and backoff",
            keywords: [
              ["at least once", "retry", "retries", "redeliver", "redelivery"],
              ["timeout", "timeouts", "non 2xx", "fail", "fails", "failures", "backoff", "jitter", "dead letter", "durable"],
            ],
          },
          {
            id: "m05-l01-q5-r2",
            label: "Requires signed webhooks that the consumer verifies",
            keywords: [
              ["signature", "signed", "signing", "sign", "hmac"],
              ["secret", "verify", "timestamp", "tamper", "authentic"],
            ],
          },
          {
            id: "m05-l01-q5-r3",
            label: "Uses event IDs and consumer-side deduplication",
            keywords: [
              ["event id", "event ids", "unique id", "id"],
              ["dedupe", "deduplicates", "deduplicate", "deduplication", "idempotent", "idempotency", "already processed", "store", "record", "unique constraint"],
            ],
          },
          {
            id: "m05-l01-q5-r4",
            label: "Describes correct consumer handling: quick 2xx, async or idempotent processing, latest state",
            keywords: [
              ["2xx", "acknowledge", "acknowledgement", "ack", "quickly", "fast"],
              ["async", "asynchronously", "queue", "worker", "background", "transaction", "transactional", "re fetch", "re fetches", "re fetching", "refetch", "refetches", "fetch", "fetches", "fetching", "lookup", "source of truth", "latest", "state", "status"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "Webhook delivery should be at-least-once. When a charge commits, persist an event with a unique event id (for example evt_123) and enqueue it. A worker sends the event over HTTPS, signed with an HMAC signature over the timestamp and payload using a shared secret, and waits for a 2xx response within a few seconds. If the endpoint times out, returns a non-2xx status, or is unreachable, retry with exponential backoff and jitter for a bounded period (for example 24–72 hours); if all retries fail, move the event to a dead-letter queue, alert, and offer a replay tool. Never roll back the committed charge just because the callback timed out: the charge is the source of truth and consumers can always fetch it by id. On the consumer side, verify the signature and timestamp before trusting the event, return 2xx quickly, and process asynchronously if the work is slow. Deduplicate by event id: store processed event ids with a unique constraint, or apply an idempotent update keyed by charge id, so redeliveries and out-of-order events do not apply the charge twice. Check the current state before applying a transition, and fetch the latest charge state if the event payload is incomplete. That turns the sender's at-least-once delivery into effectively-once processing at the consumer.",
          concept:
            "Webhooks are asynchronous callbacks over an unreliable network. The sender guarantees at-least-once delivery with retries; the receiver supplies authentication (signature verification) and idempotency (dedupe by event id) to get correct results despite duplicates and reordering.",
          production:
            "Real webhook systems pair signed payloads and timestamp checks (to prevent replay) with exponential backoff and jitter, a dead-letter queue, delivery logs, and a replay endpoint. Consumers that process events inline before returning 2xx time out, trigger retries, and worsen the duplicate problem.",
          interview:
            "Say 'at-least-once delivery plus idempotent consumers equals effectively-once processing' and then give the mechanics: event id, signature, 2xx quickly, async work, dedupe table, re-fetch state. That is a complete answer in two sentences.",
        },
        difficulty: 3,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a product manager why a payments API needs idempotency keys, precise status codes, and cursor pagination — and why 'just return 200 with an error message' causes problems.",
      audience:
        "A product manager who specifies API behaviour in user stories but has not worked with HTTP semantics.",
      rubric: [
        {
          id: "m05-l01-tb1",
          label: "Explains retries and idempotency keys",
          keywords: [
            ["retry", "retries", "timeout", "duplicate", "duplicates"],
            ["idempotency key", "idempotency", "idempotent"],
            ["once", "same result", "stored", "replay", "original", "same response"],
          ],
        },
        {
          id: "m05-l01-tb2",
          label: "Explains precise status codes",
          keywords: [
            ["201", "409", "422", "429", "503"],
            ["4xx", "5xx", "client", "server", "retry", "conflict", "invalid", "rate limit"],
          ],
        },
        {
          id: "m05-l01-tb3",
          label: "Explains pagination stability",
          keywords: [
            ["cursor", "cursors", "keyset", "offset"],
            ["duplicate", "duplicates", "skipped", "shift", "shifts", "stable", "index", "indexes", "indexed", "large", "slow", "slows", "slower", "slowly"],
          ],
        },
        {
          id: "m05-l01-tb4",
          label: "Explains why 200 plus an error body causes problems",
          keywords: [
            ["200"],
            ["monitor", "monitoring", "metric", "metrics", "dashboard", "alert", "alerts", "cache", "cached", "retry", "client", "load balancer", "observab", "log", "logs", "branch", "semantic"],
          ],
        },
      ],
      sampleAnswer:
        "Think of the API as a contract between our product and every client. A flaky mobile connection means the client will retry a payment request, and sometimes our server already charged the card before the response was lost. If we simply process every retry, the customer pays twice. So each payment request carries an idempotency key — a unique value per payment attempt — and we store that key together with the result. If the same key arrives again with the same body, we return the stored result without charging again; if someone reuses the key with a different amount, we reject it. Retries become safe. Precise status codes matter for the same reason: they tell the client what to do next. 201 means the payment was created; 409 means the request conflicts with the current state, such as reusing a key with different data or refunding more than was paid; 422 means the request was well-formed but a business rule failed; 429 or 503 means slow down or try again later. When we return '200 OK' with an error message inside the body, every client has to read and interpret the body, dashboards and monitors count it as a success, caches may store it, and retries become guesswork. Finally, lists of payments need cursor pagination. With page offsets, a new payment arriving while someone scrolls shifts every later page, so they see duplicates or miss items; a cursor marks the last item seen and continues from there using an index, so it stays stable and fast even with millions of rows. The trade-off is that we do not offer page numbers, which is fine for infinite scroll and reconciliation jobs. In short: idempotency keys protect money, status codes tell clients what to do, and cursors keep long lists honest.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Model nouns as resources, use HTTP methods for intent, and make status codes tell the client whether to fix the request (4xx) or retry later (429, 503, 5xx).",
        "POST is not idempotent: pair non-idempotent writes with client-supplied idempotency keys stored atomically with the effect, replaying the original result on retry and rejecting a reused key with a different body.",
        "Use cursor (keyset) pagination on a stable, indexed sort key for large or changing collections; keep offset pagination for small, stable datasets that need page jumps.",
        "Authentication (401) is not authorization (403/404); check object ownership. Prefer additive changes under /v1, and treat webhooks as signed, at-least-once events that consumers deduplicate by event ID.",
      ],
      interviewLine:
        "I design write endpoints around idempotency keys and actionable status codes, lists around cursor pagination on an indexed sort key, and change around additive /v1 evolution — and webhooks as signed at-least-once events with idempotent consumers.",
      furtherReading: [
        {
          title: "Idempotent requests",
          publisher: "Stripe API Reference",
          url: "https://docs.stripe.com/api/idempotent_requests",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Receive Stripe events in your webhook endpoint",
          publisher: "Stripe Documentation",
          url: "https://docs.stripe.com/webhooks",
          verifiedOn: "2026-12-25",
        },
        {
          title: "RFC 9110: HTTP Semantics",
          publisher: "IETF",
          url: "https://www.rfc-editor.org/rfc/rfc9110.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
];
