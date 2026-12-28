import type { Lesson } from "../types";

export const week3Lessons: Lesson[] = [
  {
    id: "m11-l01",
    moduleId: "m11",
    position: 1,
    title: "Scaling Applications",
    objective:
      "Scale a stateless service tier horizontally, route traffic through load balancers with sensible health checks, and use per-tier measurements to find the real bottleneck before adding capacity.",
    estimatedMinutes: 40,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m11-c1",
        moduleId: "m11",
        lessonId: "m11-l01",
        name: "Vertical vs horizontal scaling",
        summary:
          "Scaling up grows one machine; scaling out adds machines. Each buys capacity with different limits, costs, and operational complexity, and scaling up is often the right first move.",
        keyIdeas: [
          "Vertical scaling (scaling up) adds CPU, memory, or faster storage to a single node; it needs no distribution work but hits a hardware ceiling, non-linear cost, resizing downtime, and remains a single point of failure.",
          "Horizontal scaling (scaling out) adds nodes behind a load balancer; it gives elastic capacity and smaller failure blast radius, but requires statelessness, shared state, and a data tier that can absorb many clients.",
          "Neither direction is always better: a small team with one primary database or a stateful monolith may get more value from scaling up first.",
          "Scaling out often moves the bottleneck downstream rather than removing it; the app tier is rarely the only tier.",
        ],
        recall: {
          prompt:
            "Compare vertical and horizontal scaling. Give one situation where scaling up is the better first move and one reason scaling out is not automatically superior.",
          rubric: [
            {
              id: "m11-c1-r1",
              label: "Defines vertical scaling as adding resources to one node",
              keywords: [
                ["vertical", "scale up", "scaling up"],
                ["cpu", "memory", "ram", "bigger", "larger", "single", "one machine", "one server"],
              ],
            },
            {
              id: "m11-c1-r2",
              label: "Defines horizontal scaling as adding more nodes",
              keywords: [
                ["horizontal", "scale out", "scaling out"],
                ["more instances", "more servers", "more nodes", "more machines", "add instances", "load balancer"],
              ],
            },
            {
              id: "m11-c1-r3",
              label: "Names limits of scaling up (ceiling, cost, downtime, single point of failure)",
              keywords: [["ceiling", "limit", "single point", "downtime", "expensive", "cost", "failure"]],
            },
            {
              id: "m11-c1-r4",
              label: "Names requirements or costs of scaling out (statelessness, shared state, load balancer, data tier)",
              keywords: [
                ["stateless", "shared state", "externali", "session", "state"],
                ["load balancer", "data tier", "database", "complexity", "connections"],
              ],
            },
          ],
        },
      },
      {
        id: "m11-c2",
        moduleId: "m11",
        lessonId: "m11-l01",
        name: "Stateless services and externalised state",
        summary:
          "Horizontal scaling works when any instance can serve any request. That requires moving sessions, files, counters, caches, and background work out of process memory and local disk.",
        keyIdeas: [
          "A stateless service keeps no request-essential data between requests in its own memory or disk; state lives in a shared store, a token, or a database.",
          "Sessions belong in a shared store such as Redis or in signed tokens; uploads belong in object storage; rate-limit counters and idempotency keys need a shared atomic store.",
          "In-process caches and background jobs must be designed for a fleet: local caches create per-instance inconsistency, and scheduled jobs need a leader or a queue so they do not run once per instance.",
          "Sticky sessions are a migration crutch, not a scaling strategy: they create uneven load, pin users to unhealthy instances, lose state on deploys, and obstruct autoscaling.",
        ],
        recall: {
          prompt:
            "A service keeps sessions in memory, stores uploads on local disk, and rate-limits with an in-process counter. Explain what breaks after you run four instances behind a load balancer, and where each piece of state should go.",
          rubric: [
            {
              id: "m11-c2-r1",
              label: "Explains that requests may hit different instances and those instances lack the state",
              keywords: [
                ["different instance", "any instance", "another instance", "other instance", "any server", "each instance"],
                ["missing", "lost", "not found", "inconsistent", "wrong", "break", "fail"],
              ],
            },
            {
              id: "m11-c2-r2",
              label: "Moves sessions to a shared store or signed token",
              keywords: [["session"], ["redis", "shared store", "database", "token", "jwt", "central"]],
            },
            {
              id: "m11-c2-r3",
              label: "Moves uploads to object storage or shared file storage",
              keywords: [["upload", "file", "image", "pdf"], ["object storage", "s3", "blob", "shared storage", "cdn"]],
            },
            {
              id: "m11-c2-r4",
              label: "Moves counters or rate limits to a shared atomic store",
              keywords: [["rate limit", "counter", "quota"], ["redis", "shared", "atomic", "central", "database"]],
            },
          ],
        },
      },
      {
        id: "m11-c3",
        moduleId: "m11",
        lessonId: "m11-l01",
        name: "Load balancing, health checks, and autoscaling",
        summary:
          "A load balancer spreads traffic with an algorithm and removes unhealthy backends; autoscaling adjusts capacity after a delay. Both need per-tier bottleneck reasoning to help rather than hurt.",
        keyIdeas: [
          "Round robin suits uniform requests; least connections suits variable request durations; consistent hashing (affinity) keeps related requests together at the cost of balance and rebalancing work.",
          "Shallow health checks test whether the process can serve traffic; deep checks that call shared dependencies can mark the whole fleet unhealthy during one dependency slowdown.",
          "Autoscaling is a delayed control loop: metric windows, provisioning, and warm-up mean it trails sudden spikes, so headroom and scheduled scaling are still required.",
          "Adding app instances multiplies pressure on shared tiers through connection counts, queries, and third-party rate limits; Little's Law explains why latency rises sharply near saturation.",
        ],
        recall: {
          prompt:
            "Explain when you would choose round robin, least connections, and consistent hashing, and why a load balancer should usually use a shallow health check instead of a deep one.",
          rubric: [
            {
              id: "m11-c3-r1",
              label: "Round robin fits uniform requests; least connections fits variable request duration",
              keywords: [["round robin"], ["equal", "uniform", "same", "similar"]],
            },
            {
              id: "m11-c3-r2",
              label: "Least connections routes by in-flight work",
              keywords: [["least connections"], ["in-flight", "in flight", "active connections", "longer", "variable", "slow", "busy"]],
            },
            {
              id: "m11-c3-r3",
              label: "Consistent hashing provides affinity while limiting key movement",
              keywords: [["consistent hash", "hash", "affinity"], ["same", "affinity", "locality", "room", "key"], ["move", "rebalanc", "virtual node"]],
            },
            {
              id: "m11-c3-r4",
              label: "Deep health checks can remove every backend when a shared dependency fails",
              keywords: [["deep"], ["all", "entire", "whole", "every", "fleet", "correlated"], ["database", "shared dependency", "downstream", "outage", "slow"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m03-l01", "m04-l01", "m10-l01"],
    problem: {
      title: "The Friday-night traffic spike",
      scenario:
        "A ticketing startup runs its API as a single 16 vCPU server at 68% CPU during weekday peaks. Sessions live in process memory, uploaded seat-view photos are written to local disk, and nightly cleanup runs as an in-process cron. Marketing is launching a campaign expected to triple concurrent users next Friday, and the team proposes running four identical API servers behind a load balancer.",
      prediction: {
        prompt: "Which change is the most direct prerequisite before four identical API servers can be put behind a load balancer?",
        options: [
          { id: "a", text: "Raise the database's max_connections setting to 1,000 so all four servers have room." },
          { id: "b", text: "Move sessions to a shared store, uploads to object storage, and scheduled cleanup to a single leader or queue so any instance can serve any request." },
          { id: "c", text: "Enable cookie-based sticky sessions with a 24-hour lifetime so each user keeps returning to the same server." },
          { id: "d", text: "Upgrade the single server to 32 vCPU instead of running four servers." },
        ],
        correctIds: ["b"],
        explanation:
          "Four interchangeable instances only work when they share or can reconstruct the state a request needs. Otherwise a user logs out when their next request lands elsewhere, uploads disappear, and cleanup runs four times. Sticky sessions hide only the session problem, worsen imbalance and deploy breakage, and still leave files and cron jobs broken. Raising max_connections treats a symptom without bounding how many connections four instances open; scaling up avoids the move but does not prepare the service for elastic capacity.",
      },
    },
    concept: {
      heading: "Add capacity without adding assumptions",
      plain:
        "Traffic grows when you need more capacity than one machine can provide, or when one machine is too risky to depend on. Vertical scaling (scaling up) makes that machine bigger: more vCPU, RAM, or faster disks. It is often the fastest, cheapest first move, because nothing about the architecture changes. Its limits are real, though: hardware has a ceiling, large machines cost disproportionately more, resizing usually means a restart, and a single machine is still a single point of failure.\n\nHorizontal scaling (scaling out) adds more machines and puts a load balancer in front of them. Capacity becomes elastic and a failed instance costs only a fraction of the fleet. The price is that every assumption about the one process breaks. A request may land on any instance, so sessions, uploaded files, cached results, and in-flight jobs must live somewhere shared or be rebuilt from tokens. The data tier becomes the next constraint: ten app instances opening fifty connections each can exhaust a database built for one process.\n\nNeither direction is inherently superior. Scaling up is usually the right first step for a small system with a monolithic database or a team without load-balancing experience; scaling out becomes necessary once a single node's ceiling, downtime, or blast radius is the binding constraint. Mature designs combine both and treat autoscaling as a way to follow a trend, not as a substitute for capacity planning.",
      analogy:
        "A busy kitchen can scale up by buying a bigger stove, or scale out by adding more cooks and stations. A bigger stove is simple until no stove is that large. More cooks only help if orders can be handed to any cook: if each cook keeps the only copy of their customers' notes in their head, adding cooks makes the kitchen slower, not faster. You also need an expediter (the load balancer) deciding which cook gets the next ticket, and you must make sure every cook does not stampede the same small pantry (the database) at once.",
      definition:
        "Vertical scaling (scaling up): increasing the resources of a single server, such as CPU, memory, or disk speed. Horizontal scaling (scaling out): adding more server instances behind a load balancer so any instance can serve any request. Stateless service: a service that keeps no request-essential data in local memory or on local disk between requests, so requests can be routed to any instance. Load balancer: a component that distributes incoming connections or requests across a pool of backends and removes unhealthy ones. Autoscaling: automatically adjusting the number of running instances from metrics or a schedule.",
      example:
        "A product-catalogue API serving 400 requests per second runs on one 8-vCPU VM at 60% CPU. Moving sessions to Redis and images to object storage takes two days. After that, three 4-vCPU instances behind an application load balancer handle 1,200 requests per second at 35% CPU each, and losing one instance removes a third of the capacity instead of causing an outage. The next limit is the single PostgreSQL primary, which now receives three times as many queries.",
      blocks: [
        {
          title: "Load-balancing algorithms and when each fits",
          body: "Round robin sends requests to each healthy backend in turn. It is simple and works well when requests cost roughly the same. Least connections sends to the backend with the fewest in-flight requests, which suits variable request times such as report generation or large carts. Consistent hashing (hash-based affinity) maps a key such as a room ID or tenant ID to a backend so related requests stick together; it is useful for cache locality or in-process fan-out, but it can create imbalance and requires rebalancing when the pool changes. Sticky sessions, usually cookie-based, pin one user to one instance so in-memory sessions keep working. They are a migration crutch: they produce uneven load, keep users on unhealthy instances, lose state on deploys, and fight autoscaling. Externalise the state instead.",
        },
        {
          title: "Health checks: shallow vs deep",
          body: "A shallow check answers whether this process is alive and able to handle a request, usually a local HTTP endpoint that calls no dependencies. A deep check also calls the database, cache, and downstream services to test whether the instance can do useful work. Deep checks look safer but are dangerous behind a shared dependency: if the database slows down, every instance reports unhealthy at once, the load balancer removes the entire fleet, and a slowdown becomes an outage. Prefer a cheap load-balancer health check, use deeper readiness checks carefully at startup, and manage runtime quality with passive signals such as error rate and latency. Remember the difference between liveness (restart a wedged process) and readiness (temporarily stop sending it traffic).",
        },
        {
          title: "Why autoscaling lags behind demand",
          body: "Reactive autoscaling is a control loop with delay at every stage: metrics are sampled every 15 to 60 seconds, rules need a window before they fire, provisioning takes one to five minutes, and a new instance may need more time to pull an image, warm a JVM or load a model, and pass readiness. A traffic spike that doubles in 90 seconds will outrun the scaler. Cover the gap with headroom (target 50 to 60% utilisation at peak, not 90%), scheduled scaling for known events, and queueing or load shedding for excess demand. Scale in slowly as well: flapping instances lose warm caches and churn connections.",
        },
        {
          title: "Finding the real bottleneck",
          body: "Adding app instances multiplies every downstream call. Check the whole path: load-balancer capacity, app CPU and memory, total database connections (instances x pool size), database CPU and lock contention, cache throughput, third-party rate limits, and network egress. Little's Law (concurrency = arrival rate x time in system) explains why latency climbs sharply as any tier nears saturation: queues grow non-linearly, so small utilisation increases in the 80 to 90% range produce large latency increases. Scale the tier that is saturated, and protect the others with bounded pools, timeouts, and caching.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "Request path through a scaled web tier",
        caption:
          "Scaling out multiplies the middle of this path, not the ends. The database and shared stores must be sized and protected for the combined load of every instance.",
        alt: "Diagram: clients send requests to a load balancer, which distributes them across stateless app instances; the instances share sessions in Redis and files in object storage, and all of them depend on one database.",
        steps: [
          { label: "Client requests", detail: "Bursty, uneven traffic", tone: "neutral" },
          { label: "Load balancer", detail: "Round robin, least connections, or consistent hashing; shallow health checks", tone: "accent" },
          { label: "Stateless app instances", detail: "Any instance can serve any request", tone: "good" },
          { label: "Shared state", detail: "Sessions in Redis, uploads in object storage", tone: "neutral" },
          { label: "Database", detail: "Connections = instances x pool size; often the next bottleneck", tone: "warn" },
        ],
      },
    },
    interaction: {
      kind: "scale",
      preset: "web-tier",
      title: "Scale the web tier under a traffic spike",
      description:
        "Start with a single server holding sessions and uploads in memory. Add instances, choose a load-balancing strategy and health check, and watch latency, CPU, and error rate as traffic rises.",
      objective:
        "Serve the full traffic spike without errors while every instance stays within the latency target, and identify which tier saturates first after the app tier is no longer the limit.",
    },
    worked: {
      title: "Scaling a checkout API from three instances for a flash sale",
      scenario:
        "A checkout API runs on three stateless instances behind an application load balancer, each with a 50-connection pool to a PostgreSQL primary (100 maximum connections). At normal peak it handles 600 requests per second at 55% CPU with p95 latency of 180 ms; the database is at 45% CPU. Marketing forecasts a flash sale that will triple traffic for two hours. The team proposes scaling straight to nine instances.",
      steps: [
        {
          decision:
            "Measure before choosing a target: break p95 latency down by endpoint and record connection-pool wait time, database CPU, lock waits, and load-balancer 5xx rate during the current peak.",
          why: "The traffic increase is known, but which resource saturates first is not. Without per-tier saturation data the team is guessing whether instances, connections, or database CPU will fail first.",
          tradeoff:
            "A day of instrumentation work before the deadline, in exchange for replacing guesswork with a clear scaling limit.",
        },
        {
          decision:
            "Put a database connection proxy (for example PgBouncer in transaction-pooling mode) in front of PostgreSQL and cap total server connections at 100; then scale the app tier from three to nine instances.",
          why: "Nine instances with 50 connections each would request 450 connections from a database that accepts 100, and even the current three instances sit at 150 in the worst case. Pooling keeps the database's connection count independent of instance count.",
          tradeoff:
            "An extra network hop and a new component to operate and monitor; transaction pooling rules out session-level features on those connections.",
        },
        {
          decision:
            "Configure the load balancer for least connections with a shallow health check, and pre-warm six instances before the sale using a scheduled capacity floor of eight.",
          why: "Checkout latency varies with cart size, so least connections beats round robin. A deep health check that pings the shared database could mark every instance unhealthy during a database hiccup. Pre-warming covers the autoscaler's multi-minute lag when demand jumps at the announced start time.",
          tradeoff:
            "Paying for idle capacity for a short window and accepting a slightly more involved runbook.",
        },
        {
          decision:
            "Set alerts on database CPU, pool wait time, and p95 latency, and agree in advance on a degraded mode that drops personalised recommendations if the database approaches saturation.",
          why: "The forecast may be wrong or another component may saturate first. Deciding which non-essential calls to shed before the incident is faster and safer than improvising under load.",
          tradeoff:
            "Some users get a less personalised page during peaks, in exchange for keeping checkout working.",
        },
      ],
      takeaway:
        "Scaling out worked only after the shared database connections were bounded and the plan covered autoscaling lag, health-check behaviour, and an explicit limit on what the app tier would ask of the database. Add capacity to the bottleneck and protect everything behind it.",
    },
    practice: {
      title: "Write the scaling plan for a live classroom quiz",
      prompt:
        "A live-quiz API currently runs as one 8-vCPU VM with the app, user sessions, and a JSON leaderboard file on local disk; PostgreSQL runs on the same VM. A normal round has 5,000 concurrent students. The next event expects 20,000 concurrent students and a 10x request burst within 30 seconds at the start of each of ten rounds. The team has three weeks and a limited budget. Write a scaling plan: what you would change in the app, how you would route and scale traffic, where state would live, how you would protect the database, what you would measure to find the next bottleneck, and which parts of the current design you would deliberately keep simple.",
      hints: [
        "Start by separating state from compute: list every piece of data the app keeps in memory or on local disk, and decide where it should live so any instance can serve any request.",
        "Autoscaling takes minutes. What covers the 30-second burst, and what protects the database and leaderboard from 20,000 clients refreshing at once?",
        "Not every component needs to be distributed on day one. Identify what a single primary can still handle with caching, pooling, and read replicas, and state what would make you revisit that decision.",
      ],
      checklist: [
        "Externalises sessions, uploaded media, and the leaderboard so the app tier is stateless",
        "Places a load balancer in front of a health-checked pool and justifies the algorithm choice",
        "Explains how the 10x burst is absorbed despite autoscaling lag (headroom, pre-scaling, caching, or load shedding)",
        "Addresses the database specifically: connection pooling, read replicas or caching, and write-path capacity for answer submissions",
        "Names concrete metrics and the threshold that would trigger the next architectural change",
      ],
      modelAnswer:
        "The app becomes a stateless service. Session data moves to Redis (or is replaced by signed tokens), leaderboard state is computed from an append-only answer store in the database or Redis, and any uploaded images go to object storage. Two or three mid-sized instances behind a layer-7 load balancer replace the single VM, using least connections and a shallow health check. Autoscaling has a floor of about four instances and a scheduled raise before each announced round, so a 30-second burst never depends on new machines booting.\n\nTo absorb the burst I would pre-scale before each round and cache the current question payload and leaderboard snapshot in Redis so 20,000 clients polling do not hit PostgreSQL. Answer submissions are the write-heavy path: accept them through the API, queue or batch them into the database, pool connections through PgBouncer, and keep database work to small keyed writes and periodic leaderboard aggregation. If the single primary saturates, the first steps are batching and a synchronous standby for failover; read replicas help only for reads that can tolerate lag.\n\nI would keep one PostgreSQL primary and one Redis primary initially, because three weeks and a limited budget are better spent on statelessness and caching than on sharding quiz data. I would measure per-instance CPU, p95 latency per endpoint, load-balancer queue time, Redis operations per second, database CPU, pool wait time, and error rate. I would revisit the single primary when write CPU stays above 70% at peak or when failover time threatens the event, and then consider partitioning answers by quiz or round.",
    },
    questions: [
      {
        id: "m11-l01-q1",
        lessonId: "m11-l01",
        conceptId: "m11-c1",
        type: "mcq",
        prompt: "Which change is the clearest example of vertical scaling, and what is its main long-term limitation?",
        options: [
          {
            id: "a",
            text: "Add four API instances behind a load balancer; the limitation is that any single instance can still fail.",
          },
          {
            id: "b",
            text: "Move the API from a 4-vCPU, 16 GB server to a single 32-vCPU, 128 GB server; the limitation is a hardware ceiling, non-linear cost, and still a single point of failure.",
          },
          {
            id: "c",
            text: "Split the orders table across four database servers by customer ID; the limitation is cross-shard queries.",
          },
          {
            id: "d",
            text: "Add a read replica for reporting queries; the limitation is replication lag.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Moving to a larger single server is vertical scaling. It needs no distribution work, but a single server has a maximum size, becomes disproportionately expensive at the high end, usually needs downtime to resize, and remains one failure domain.",
          concept:
            "Vertical scaling trades money for capacity on one node; horizontal scaling trades architectural complexity for elastic capacity and failure isolation. Neither is universally better.",
          production:
            "Small teams often scale up first because it is a low-effort infrastructure change; the trigger to revisit is when the next size is unavailable, uneconomical, or its resize downtime exceeds the availability target.",
          interview:
            "If you claim scaling out is always superior, expect the follow-up: what does it require? Statelessness, shared state, bounded connections, and a data tier that keeps up.",
          options: {
            a: "That is horizontal scaling (scaling out). It improves failure isolation but adds routing and state-sharing requirements.",
            b: "Correct. A bigger single machine is vertical scaling; its limits are the hardware ceiling, cost curve, resize downtime, and single point of failure.",
            c: "Splitting one table across several database servers is horizontal scaling of the data tier (sharding), not scaling up one server.",
            d: "A read replica adds another node to serve reads; it is scaling out the read path and introduces replication lag.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m11-l01-q2",
        lessonId: "m11-l01",
        conceptId: "m11-c2",
        type: "multi",
        prompt:
          "The API currently runs as one process and is about to be deployed as four identical instances behind a round-robin load balancer. Which items hold state that must be externalised or redesigned so requests behave correctly on any instance? Select all that apply.",
        options: [
          { id: "a", text: "Login sessions stored in a map in each process's memory" },
          { id: "b", text: "Customer-uploaded PDF invoices saved to the instance's local disk" },
          { id: "c", text: "Static CSS and JavaScript bundles baked into the container image" },
          { id: "d", text: "A per-user rate-limit counter kept in an in-process map that must be accurate across all four instances" },
        ],
        correct: ["a", "b", "d"],
        explanation: {
          correct:
            "In-memory sessions, locally stored uploads, and per-instance counters all produce different answers depending on which instance receives the request. Sessions and counters belong in a shared store such as Redis, and uploads belong in object storage.",
          concept:
            "Statelessness means a request carries or can fetch everything it needs, so any healthy instance can serve it. Anything mutable that lives only inside one process is a hidden routing requirement.",
          production:
            "Sticky sessions can mask the session problem temporarily, but they still break on deploys and unhealthy instances and concentrate users unevenly. Static assets are read-only and identical everywhere, so they are not shared mutable state.",
          interview:
            "Saying make it stateless without naming the state is hand-waving. Naming sessions, files, counters, local caches, and scheduled jobs shows you know what breaks at runtime.",
          options: {
            a: "Correct. A user routed to another instance appears logged out. Move sessions to a shared store or a signed token with a revocation strategy.",
            b: "Correct. Another instance cannot see this disk. Use object storage or shared file storage and store only a reference in the session or database.",
            c: "Not shared mutable state. Every instance has the same read-only assets from the image, so no externalisation is needed (a CDN is a performance choice, not a correctness fix).",
            d: "Correct. Each instance would count separately, letting users exceed the limit by spreading requests. Use a shared atomic counter such as Redis.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m11-l01-q3",
        lessonId: "m11-l01",
        conceptId: "m11-c3",
        type: "scenario",
        prompt:
          "A chat product runs four API instances behind the load balancer. Each room's messages are fanned out through an in-process registry on the instance that owns that room's WebSocket connections. After a deploy, users in the same room report missing messages while CPU is only 30% on every instance. Round robin is distributing new connections evenly. Which load-balancing change best addresses the problem?",
        scenario:
          "Rooms vary from 2 to 500 members, connections last for hours, and the team wants deploys to cause as little disruption as possible.",
        options: [
          {
            id: "a",
            text: "Keep round robin, but increase the WebSocket heartbeat frequency so broken connections are detected sooner.",
          },
          {
            id: "b",
            text: "Switch to least connections alone so busy instances receive fewer new connections.",
          },
          {
            id: "c",
            text: "Route connections with consistent hashing keyed by room ID so every member of a room lands on the same instance, using virtual nodes for balance and connection draining during deploys.",
          },
          {
            id: "d",
            text: "Enable cookie-based sticky sessions with a 24-hour lifetime so each user keeps returning to the same instance.",
          },
        ],
        correct: ["c"],
        explanation: {
          correct:
            "Fan-out through an in-process registry requires all members of a room to be connected to the instance that owns the room. Consistent hashing keyed by room ID gives that co-location, virtual nodes keep load reasonably even, and graceful draining lets rooms reconnect after a deploy without mixing old and new registries.",
          concept:
            "Load-balancing affinity must be keyed by the data that needs locality, not by the client. Consistency hashing also limits how many keys move when an instance is added or removed.",
          production:
            "Rooms still cause imbalance because one 500-member room can saturate an instance. Monitor per-instance connection and fan-out load, cap room size, and drain instances before shutdown so clients reconnect cleanly.",
          interview:
            "A strong answer names the affinity key (room, tenant, document) and explains what happens during scaling events and deploys, not just which algorithm to enable.",
          options: {
            a: "Faster heartbeats detect dead sockets sooner but do nothing to put members of the same room on the same instance.",
            b: "Least connections balances in-flight work, but it still splits a room's members across instances and breaks the in-process registry.",
            c: "Correct. Consistent hashing by room ID co-locates every member of a room, and virtual nodes plus draining keep balance and deploys manageable.",
            d: "Sticky sessions pin each user, not each room, so members still land on different instances; they also concentrate load and lose state on deploys.",
          },
        },
        difficulty: 3,
        position: 3,
      },
      {
        id: "m11-l01-q4",
        lessonId: "m11-l01",
        conceptId: "m11-c3",
        type: "short",
        prompt:
          "An autoscaler adds instances when average CPU across the pool exceeds 70% and removes them below 40%. Instances take about three minutes to boot and become ready. During a flash sale, traffic doubles every 90 seconds for five minutes. p95 latency spikes for several minutes at the start of each surge, and CPU briefly looks fine right after new instances appear. Diagnose what is happening and prescribe two changes that would reduce the latency spikes.",
        rubric: [
          {
            id: "m11-l01-q4-r1",
            label: "Identifies the reactive autoscaling delay (metric window plus boot and warm-up time)",
            keywords: [
              ["lag", "delay", "react", "past", "window", "trailing", "slow", "minute"],
              ["boot", "provision", "warm", "ready", "metric", "start", "new instances"],
            ],
          },
          {
            id: "m11-l01-q4-r2",
            label: "Explains that demand outpaces capacity, so requests queue and latency stays high after CPU averages drop",
            keywords: [
              ["queue", "backlog", "in-flight", "in flight", "already", "average"],
              ["latency", "p95", "drain", "recover", "spike", "wait"],
            ],
          },
          {
            id: "m11-l01-q4-r3",
            label: "Prescribes headroom or scheduled pre-scaling ahead of known surges",
            keywords: [
              ["headroom", "pre-scale", "prescale", "pre-warm", "warm pool", "scheduled", "schedule", "floor", "ahead", "before"],
              ["surge", "sale", "spike", "event", "known", "load", "traffic"],
            ],
          },
          {
            id: "m11-l01-q4-r4",
            label: "Adds a gap-protection mechanism such as load shedding, rate limiting, queueing, or caching",
            keywords: [["shed", "rate limit", "rate-limit", "throttle", "queue", "cache", "admission", "429", "503", "backpressure"]],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "The autoscaler is reactive: it needs a metric window to notice CPU above 70%, then roughly three more minutes to boot and warm each instance. During a surge, demand rises far faster than capacity, so requests queue and p95 climbs; once new instances arrive, average CPU drops while the backlog is still draining. Because surges start at known times, keep a pre-warmed capacity floor or schedule extra instances before each surge, target lower utilisation for more headroom, and protect the gap with load shedding, rate limiting, or caching so overload is rejected early instead of sitting in queues.",
          concept:
            "Autoscaling follows demand with delay. It must be combined with headroom, proactive capacity, and load protection; the average CPU metric also lags the real user experience because queued requests still count as latency.",
          production:
            "Common fixes are a scheduled floor before flash sales, target-tracking autoscaling on a leading signal such as requests per second or queue depth, pre-warmed instance pools, and admission control that returns 429 or 503 quickly when capacity is gone.",
          interview:
            "Naming the control-loop delays (metric, decision, boot, warm-up, scale-in cooldown) is what separates a real autoscaling answer from just enable autoscaling.",
        },
        difficulty: 3,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain why 'just add more servers' is not automatically the first or best fix, and what must be true before adding instances actually helps.",
      audience: "A product manager or engineering manager who is not an infrastructure specialist.",
      rubric: [
        {
          id: "m11-tb-r1",
          label: "Contrasts scaling up with scaling out and gives a reason scaling up can be right first",
          keywords: [
            ["scale up", "scaling up", "vertical", "bigger server", "bigger machine", "larger server", "bigger machine"],
            ["simple", "first", "no code", "ceiling", "limit", "downtime", "cost"],
          ],
        },
        {
          id: "m11-tb-r2",
          label: "Names state that must be externalised before instances are interchangeable",
          keywords: [
            ["stateless", "any instance", "any server", "shared", "external"],
            ["session", "upload", "file", "state", "memory", "disk"],
          ],
        },
        {
          id: "m11-tb-r3",
          label: "Mentions the next bottleneck outside the app tier, especially the shared database",
          keywords: [
            ["database", "data tier", "connections", "downstream", "dependency", "third-party"],
            ["bottleneck", "limit", "saturat", "exhaust", "next"],
          ],
        },
        {
          id: "m11-tb-r4",
          label: "Explains that autoscaling is not instant and needs headroom or advance scaling",
          keywords: [
            ["autoscal"],
            ["minute", "lag", "delay", "slow", "boot", "headroom", "ahead", "before", "pre-warm", "pre-scale"],
          ],
        },
      ],
      sampleAnswer:
        "'Add more servers' only works smoothly when a request can go to any server. Many apps keep login sessions in memory or save uploads to local disk, so a user's next request may land on a machine that has never seen them. Before scaling out, we move that state to shared stores such as Redis or object storage and put a load balancer in front. That is horizontal scaling, or scaling out. Scaling up, making one machine bigger, is still often the right first move: it is simple, needs no code changes, and avoids that complexity until the single machine's cost, ceiling, or downtime risk becomes the real problem.\n\nAdding servers also does not make the database faster. Five app servers can open five times as many database connections and send five times the queries, so the bottleneck simply moves to the shared data tier or to a slow third-party dependency. We have to measure which tier is saturated and protect the database with pooling, caching, or read replicas. Finally, autoscaling is not instant: new instances take minutes to boot and warm up, so sudden spikes need headroom, pre-scaled capacity for known events, or graceful degradation. Adding servers helps only when the app tier is the bottleneck, state is externalised, and the rest of the path can carry the extra load.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Scaling up is simple and often the right first step; scaling out buys elastic capacity and failure isolation at the cost of distribution complexity.",
        "A service can scale horizontally only if any instance can serve any request, so sessions, files, counters, and background work must be externalised or coordinated.",
        "Match the load-balancing algorithm to the traffic (round robin, least connections, consistent hashing for locality) and prefer shallow health checks so one slow dependency cannot remove the whole fleet.",
        "App instances multiply pressure on shared tiers; find the saturated resource, bound database connections, and remember that autoscaling always lags sudden demand.",
      ],
      interviewLine:
        "I scale up until the ceiling, cost curve, or downtime risk forces me to scale out; before I scale out I make the service stateless, bound its database connections, and verify that the next tier can absorb the extra load.",
      furtherReading: [
        {
          title: "What is Elastic Load Balancing?",
          publisher: "Amazon Web Services",
          url: "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Horizontal Pod Autoscaling",
          publisher: "Kubernetes",
          url: "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "NGINX HTTP Load Balancing",
          publisher: "F5 NGINX",
          url: "https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m12-l01",
    moduleId: "m12",
    position: 2,
    title: "Distributed Databases",
    objective:
      "Reason about replication lag and read-your-writes, choose shard keys that avoid hot partitions, explain consistent hashing and resharding, and evaluate 2PC, sagas, and failover risks honestly.",
    estimatedMinutes: 45,
    difficulty: "advanced",
    kind: "standard",
    concepts: [
      {
        id: "m12-c1",
        moduleId: "m12",
        lessonId: "m12-l01",
        name: "Replication and replication lag",
        summary:
          "Replication copies the same data to multiple nodes to scale reads and enable failover. Asynchronous copies lag, producing read-your-writes and monotonic-read anomalies; synchronous copies trade latency and availability for durability.",
        keyIdeas: [
          "Read replicas scale reads but never write capacity; every write still goes to the primary and is replayed by replicas.",
          "Asynchronous replication acknowledges writes before replicas confirm, so failover can lose recently acknowledged writes; synchronous or quorum replication waits for replica acknowledgement at the cost of higher write latency and coupling to replica availability.",
          "Replication lag breaks read-your-writes when a user reads their own recent write from a stale replica.",
          "Monotonic reads break when a user reads a newer replica and then an older one; fix both with primary reads for critical paths, write-position tokens (LSN or GTID), or session pinning.",
        ],
        recall: {
          prompt:
            "Why can a user fail to see their own update when reads are served by asynchronous replicas, and how do you fix it without moving all reads to the primary?",
          rubric: [
            {
              id: "m12-c1-r1",
              label: "Explains that replicas apply the primary's writes asynchronously and can lag behind",
              keywords: [["replica"], ["lag", "behind", "asynchronous", "async", "delay", "catch up"]],
            },
            {
              id: "m12-c1-r2",
              label: "Connects the symptom to read-your-writes when the read hits a stale replica",
              keywords: [["read your writes", "read-your-writes", "own write", "own update", "just wrote", "just saved"]],
            },
            {
              id: "m12-c1-r3",
              label: "Routes freshness-critical reads to the primary or waits for the replica to reach the write position",
              keywords: [["primary", "lsn", "gtid", "log position", "write position", "token", "wait"]],
              },
            {
              id: "m12-c1-r4",
              label: "Keeps other reads on replicas and mentions monotonic reads or session pinning",
              keywords: [["monotonic", "pin", "same replica", "session", "most reads", "other reads", "tolerant"]],
            },
          ],
        },
      },
      {
        id: "m12-c2",
        moduleId: "m12",
        lessonId: "m12-l01",
        name: "Partitioning, sharding, and consistent hashing",
        summary:
          "Partitioning splits data into pieces; sharding spreads those pieces across database nodes to scale writes and storage. The shard key controls balance, query locality, and how painful resharding will be.",
        keyIdeas: [
          "Sharding scales writes and storage where replication cannot; each shard owns a subset of keys.",
          "A good shard key has high cardinality, distributes load evenly, matches the dominant access pattern so common queries stay on one shard, and rarely changes.",
          "Low-cardinality keys, giant tenants, celebrity users, and time-ordered keys cause skew and hot partitions; mitigate with composite keys, hashing, dedicated shards for heavy tenants, caching, or salting.",
          "Modulo hashing remaps nearly all keys when the node count changes; consistent hashing with virtual nodes moves only about 1/(N+1) of keys when adding a node, and fixed logical partitions mapped to physical nodes make resharding manageable.",
        ],
        recall: {
          prompt:
            "What makes a good shard key, and why does resharding go badly when keys are assigned with hash(key) mod N?",
          rubric: [
            {
              id: "m12-c2-r1",
              label: "Defines sharding as splitting data across nodes to scale writes and storage",
              keywords: [["shard", "partition"], ["writes", "storage", "subset", "data"]],
            },
            {
              id: "m12-c2-r2",
              label: "Names properties of a good key: high cardinality, even distribution, access-pattern alignment, stability",
              keywords: [["cardinality", "even", "distribut", "uniform", "balance"], ["access pattern", "co-locat", "same shard", "query", "joins", "stable"]],
            },
            {
              id: "m12-c2-r3",
              label: "Explains hot partitions from low-cardinality keys, giant tenants, celebrities, or time-ordered keys",
              keywords: [["hot", "skew", "imbalance", "overload", "concentrat"], ["tenant", "celebrity", "time", "low cardinality", "monoton", "timestamp"]],
            },
            {
              id: "m12-c2-r4",
              label: "Explains modulo resharding movement and the consistent-hashing alternative",
              keywords: [["modulo", "mod n", "mod n", "mod "], ["consistent hash", "virtual node", "logical partition", "ring"]],
            },
          ],
        },
      },
      {
        id: "m12-c3",
        moduleId: "m12",
        lessonId: "m12-l01",
        name: "Distributed transactions, sagas, and failover",
        summary:
          "2PC gives atomic commit across nodes but holds locks and can block; sagas replace it with local transactions and compensations that are not true rollbacks. Failover can create split-brain unless leadership is protected by quorum and fencing.",
        keyIdeas: [
          "Two-phase commit (2PC) has a coordinator first prepare every participant (locking resources) and then commit or abort; it adds round trips and locks, and a failed coordinator can leave prepared participants blocked.",
          "A saga is a sequence of local transactions connected by events; when a later step fails, compensating transactions semantically undo earlier steps.",
          "Compensations are not rollbacks: intermediate states are visible, isolation is missing, and a compensation may itself fail, so steps must be idempotent, retryable, and paired with explicit pending states.",
          "Failover promotes a replica when the primary is presumed dead; because timeouts cannot distinguish a dead primary from a slow or partitioned one, automated failover needs majority quorum and fencing to prevent two primaries writing at once (split-brain).",
        ],
        recall: {
          prompt:
            "Explain why 2PC can block during a failure, how a saga completes the same business transaction without it, and why a saga is not a drop-in ACID replacement.",
          rubric: [
            {
              id: "m12-c3-r1",
              label: "Describes 2PC prepare and commit phases with locks held between them",
              keywords: [["prepare"], ["commit", "abort"], ["lock", "block", "resource"]],
            },
            {
              id: "m12-c3-r2",
              label: "Names coordinator failure or partition leaving participants blocked or in-doubt",
              keywords: [["coordinator"], ["block", "in-doubt", "in doubt", "stuck", "wait", "unavailable"]],
            },
            {
              id: "m12-c3-r3",
              label: "Describes a saga as local transactions plus compensations on failure",
              keywords: [["local transaction", "local transactions", "sequence", "steps"], ["compensat", "refund", "release", "reverse", "undo"]],
            },
            {
              id: "m12-c3-r4",
              label: "Notes missing isolation, visible intermediate state, or failing compensations",
              keywords: [["isolation", "intermediate", "visible", "pending", "dirty", "partial"], ["compensat", "retry", "fail", "idempoten"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m06-l01", "m07-l01", "m09-l01", "m11-l01"],
    problem: {
      title: "The duplicate reminder",
      scenario:
        "A billing dashboard updates an invoice to 'paid' on the PostgreSQL primary and immediately reloads the page by reading from an asynchronous read replica. Replication lag is usually 50 ms but reaches 1.5 s during nightly batch imports. Support notices that customers occasionally still see 'overdue' right after paying, and some click 'Send reminder' again, producing duplicate emails.",
      prediction: {
        prompt: "Which fix best solves the read-your-writes problem while keeping replicas useful for the rest of the traffic?",
        options: [
          { id: "a", text: "Make every write replicate synchronously to all replicas and serve all reads from replicas." },
          { id: "b", text: "For reads that must reflect a user's own recent write, read from the primary or wait until a replica has applied that write's log position; keep sending lag-tolerant reads to replicas." },
          { id: "c", text: "Add two more replicas so at least one replica is always current." },
          { id: "d", text: "Cache the invoice in Redis after the write and read it from cache for the next hour." },
        ],
        correctIds: ["b"],
        explanation:
          "Replication lag affects every asynchronous replica, so adding copies does not make stale reads disappear. Consistency is a per-query decision: reads that must reflect a just-completed write go to the primary or carry a write-position token (such as an LSN or GTID) that a replica waits to reach, while dashboards and reports stay on replicas. Synchronous replication to all replicas fixes freshness but raises every write's latency and makes writes dependent on all replicas being reachable. A non-atomic cache update on top of an asynchronous replica can serve stale data just as easily.",
      },
    },
    concept: {
      heading: "When one database becomes many",
      plain:
        "A single database eventually meets one of three walls: too many reads, too many writes or too much data, or an unacceptable risk that one machine's failure takes the product down. Distributed databases answer those walls with three separate tools. Replication keeps complete copies of the data on several nodes so reads can be spread out and a standby can take over. Partitioning splits the data into smaller pieces; sharding places those pieces on separate nodes so writes and storage scale too. Coordination protocols decide how nodes agree on commits and on who is in charge when something fails.\n\nEach tool introduces a failure mode that does not exist on one machine. Replicas lag, so a read can be older than a write the user just completed. A shard key that looked fair at launch becomes a hot partition when one tenant grows tenfold. A transaction that was one BEGIN and COMMIT becomes a two-phase protocol that can hold locks and stall when a coordinator dies. And failover automation can promote a replica while the old primary is merely paused, giving you two primaries accepting conflicting writes.\n\nEngineering with distributed databases means naming which consistency each read needs, choosing keys from measured access patterns, and designing failure handling before the failure. The default should be the simplest topology that meets the requirement; most teams reach for sharding long before the write path actually requires it.",
      analogy:
        "Imagine a library with one master catalogue and photocopied branch catalogues. Copies let more people read at once, but a book added at the main library appears in branch copies only when the update arrives (replication lag), so a librarian who files a new book and immediately checks a branch copy may not find it. When the collection outgrows one building, books are split across buildings by category (sharding). Choose the category badly and every popular thriller lands in one building, overloading it (hot partition). Asking for all books by an author whose works sit in several buildings now requires visiting multiple buildings (scatter-gather). If two buildings must update the catalogue as one atomic step, they need a protocol that can stall when the coordinator does not answer (two-phase commit).",
      definition:
        "Replication: keeping copies of the same data on multiple database nodes, usually with one primary accepting writes and one or more replicas applying its change log. Replication lag: the delay between a write committing on the primary and becoming visible on a replica. Sharding: partitioning data across multiple database nodes so each node owns a subset of the keys. Consistent hashing: mapping keys onto a hash ring with virtual nodes so adding or removing a node moves only a small share of keys (about 1/(N+1) when adding to N nodes). Two-phase commit (2PC): a protocol in which a coordinator asks participants to prepare (locking resources), then tells them to commit or abort. Saga: a sequence of local transactions linked by events, with compensating transactions that undo earlier steps semantically if a later step fails.",
      example:
        "A multi-tenant work-order system stores 3 TB of tickets. Writes are sharded by tenant_id across 16 shards; each shard has a synchronous standby and two asynchronous read replicas. The 'my open tickets' page reads from the primary or waits for a write-position token, because a technician must see the ticket they just created. A cross-tenant analytics query consumes change events into a warehouse instead of scattering queries across all 16 shards. Month-end billing, which must not double-charge, runs as a saga with idempotent steps rather than a distributed transaction across the order, billing, and payment services.",
      blocks: [
        {
          title: "Replication: synchronous vs asynchronous",
          body: "In asynchronous replication the primary commits and acknowledges the client, and replicas catch up later. Write latency stays low and a slow replica does not block writes, but if the primary is lost, acknowledged writes that never reached a replica are gone. In synchronous replication the primary waits for one or more replicas to acknowledge before committing. Data is safer, but every write pays a network round trip, and if the required replica is unreachable writes may stall or fail. Many systems offer semi-synchronous or quorum acknowledgement: wait for any one of several replicas, or a majority, rather than all. Decide per transaction: payments, orders, and ledger entries usually justify synchronous or quorum acknowledgement; view counts and activity feeds usually do not.",
        },
        {
          title: "Avoiding stale-read surprises",
          body: "Read replicas are simple until users compare their write with a slightly older read. Three techniques cover most cases. First, route reads that must be fresh (immediately after a write in the same session) to the primary for a short window. Second, record the write's log position (a PostgreSQL LSN or MySQL GTID) and have the replica wait until it has replayed at least that position. Third, keep a session pinned to one replica, which guarantees monotonic reads (a user never moves backwards in time) but not read-your-writes. Writes should also be ordered for the same user; causal consistency requires that a replica apply causally later writes only after the events they depend on.",
        },
        {
          title: "Shard keys, hot partitions, and resharding",
          body: "A shard key decides both balance and which queries are cheap. Hash-based sharding spreads writes evenly but makes range scans across the hash scatter-gather. Range sharding keeps ordered scans local but concentrates writes on the newest range, creating a hot partition at the head unless ranges are split continuously. Tenant IDs are convenient until one tenant becomes a quarter of all traffic. Hash a composite key such as (tenant_id, order_id) when per-tenant ordering is not required; isolate gigantic tenants on dedicated shards; monitor per-shard throughput, not just the average. Resharding is far easier if you create many logical partitions (for example 256 or 1,024) mapped to physical nodes, or use a ring with virtual nodes, so adding capacity means moving individual partitions rather than recomputing hash mod N for every key.",
        },
        {
          title: "Modulo hashing vs consistent hashing",
          body: "With hash(key) mod N, each key's node is tied to the current node count. Going from 8 to 9 nodes changes the modulus for almost every key: only about 1 in 9 keys keeps the same home, so roughly 89% of keys move at once, hammering the cache or database and forcing mass cache misses. Consistent hashing places nodes and keys on a ring; each key belongs to the first node clockwise from it. Adding a ninth node takes over only the ranges between it and its neighbours, moving about 1/9 of keys. Virtual nodes (each physical node represented by many ring positions) even out the distribution and let smaller nodes own proportionally fewer ranges. Consistent hashing still has hot keys, and keys that are hot cannot be spread by hashing alone.",
        },
        {
          title: "Distributed transactions and sagas",
          body: "Two-phase commit gives atomicity across shards or services by having a coordinator first ask every participant to prepare (locking resources and promising to commit), then telling all to commit or abort. It works, but the prepare phase holds locks for an extra round trip, the coordinator is a new failure point, and a prepared participant cannot decide alone. If the coordinator crashes, participants remain blocked and in doubt until it recovers. Sagas avoid distributed locks by breaking the business transaction into local transactions connected by events. If step three fails, earlier steps run compensating transactions such as refunding a payment or releasing a reservation. Sagas are a business-design choice, not a drop-in ACID replacement: other users can see intermediate states, there is no isolation, and a compensation that fails must be retried or escalated. Use 2PC where atomicity is truly required across a small number of reliable participants; use sagas for long-running workflows across services.",
        },
        {
          title: "Failover and split-brain",
          body: "Automated failover watches the primary with heartbeats or a consensus cluster. When heartbeats stop, a replica is promoted. The hard case is a primary that is alive but unable to reach the cluster, because of a network partition or a long pause. If a standby is promoted while the old primary still accepts writes, the cluster has two primaries (split-brain) and the histories diverge. Guard against it with a quorum-based manager where a majority elects the leader, a witness or arbiter reachable by only one side, and fencing that prevents an old primary from writing after losing leadership. Failover automation should trade a short outage for safety: if a majority cannot be reached, refusing writes is correct.",
        },
      ],
      diagram: {
        kind: "compare",
        title: "Replication vs sharding: two different multipliers",
        caption:
          "Replication multiplies read capacity and availability; sharding divides write and storage load. Large systems combine both: every shard is replicated.",
        alt: "Comparison diagram: replication keeps copies of the same data and scales reads and failover, while sharding splits data across nodes and scales writes and storage, introducing shard-key, hotspot, and resharding concerns.",
        left: {
          title: "Replication (copies of the same data)",
          items: [
            "Scales reads and enables failover",
            "Every replica holds the whole dataset",
            "Costs: replication lag, stale reads, write amplification",
            "Failover must handle lag and split-brain",
          ],
        },
        right: {
          title: "Sharding (different data on each node)",
          items: [
            "Scales writes, storage, and cache size",
            "Each shard owns a subset of keys",
            "Costs: shard-key choice, hotspots, cross-shard queries",
            "Resharding moves data between nodes",
          ],
        },
      },
    },
    interaction: {
      kind: "database",
      preset: "replication",
      title: "Read the invoice you just paid",
      description:
        "A billing dashboard writes to the primary and reads from asynchronous replicas. Change replica lag, route critical reads, and decide which queries can safely tolerate staleness.",
      objective:
        "Make the 'paid' confirmation always visible to the customer who just paid while keeping the primary's read load low enough to stay within its capacity.",
    },
    worked: {
      title: "Choosing a read and shard strategy for a ticketing marketplace",
      scenario:
        "A ticket marketplace stores 2 TB of orders (growing 30 GB per month), serves 12,000 reads per second and 1,500 writes per second at peak, and runs one PostgreSQL primary with two asynchronous read replicas that lag up to 4 seconds during on-sale bursts. Seventy percent of reads are public event pages, 20% are buyers checking their own orders right after purchase, and 10% are partner reporting queries. One promoter accounts for 25% of all orders, and the next on-sale is in six weeks.",
      steps: [
        {
          decision:
            "Classify reads by freshness requirement: send public event pages and reporting to replicas, and route post-purchase 'My tickets' reads to the primary or a write-position token for two minutes after a write.",
          why: "Only a minority of reads need read-your-writes. Sending those to the primary fixes the user-visible bug without giving up replica read scaling for the rest.",
          tradeoff: "Slightly more code in the data-access layer to track write positions, and the primary carries the critical read traffic.",
        },
        {
          decision:
            "Keep checkout on one primary for now and reduce write pressure with batching, connection pooling, and an asynchronous path for confirmation emails; do not shard yet.",
          why: "At 1,500 writes per second and 30 GB growth per month, a tuned primary with a synchronous standby can still meet the requirement, and sharding would add cross-shard coordination to a checkout flow that depends on transactions.",
          tradeoff: "Accept a single-primary write ceiling and invest now in failover, monitoring, and connection management instead of premature distribution.",
        },
        {
          decision:
            "When sharding becomes necessary, use a hash of (promoter_id, order_id) as the shard key, and isolate the largest promoter on a dedicated shard if their traffic concentrates on one node.",
          why: "The promoter's on-sale bursts are what will overload a single shard. Hashing order_id spreads load while co-locating each promoter's orders for partner queries.",
          tradeoff: "Cross-promoter queries must scatter-gather or move to the analytics pipeline.",
        },
        {
          decision:
            "Run a synchronous standby and a consensus-backed failover manager, and alert when replica lag exceeds two seconds.",
          why: "Asynchronous failover can lose orders customers already paid for. A quorum manager decides which primary may accept writes, and lag alerts protect the read-your-writes paths and reporting SLAs.",
          tradeoff: "Writes stall briefly if the synchronous standby cannot be reached; the team accepts a small availability cost for durability of paid orders.",
        },
      ],
      takeaway:
        "Replication, sharding, and failover are separate decisions solved by separate mechanisms. Start from the consistency each read really needs, shard only when the write path demands it, and pick keys from measured skew rather than guesses.",
    },
    practice: {
      title: "Design the data tier for a multi-tenant expense platform",
      prompt:
        "A SaaS expense platform stores 4 TB of receipts and approval records across 3,000 tenants, growing 25 GB per day. Peak load is 8,000 reads per second (mostly employees viewing their own reports and managers listing team reports) and 2,000 writes per second. One enterprise tenant produces 35% of all writes and requires its data to stay in one region for compliance. Finance teams run month-end reports that scan an entire month across all tenants. The company runs one PostgreSQL primary with one standby and wants a data-tier plan that scales for three years. Decide the replication topology, when reads go to replicas, the shard key and partition layout, how you handle the hot tenant, how month-end reporting works, and what happens during failover.",
      hints: [
        "Start with the reads: which must reflect the user's own just-saved change, which can tolerate a second of lag, and which should not touch the transactional database at all?",
        "The hot tenant is a property of the data distribution, not a bug. Consider dedicated infrastructure for it rather than forcing every tenant through the same shard key.",
        "Resharding is much cheaper when you choose many logical partitions up front and map them to physical nodes; month-end scans across all tenants rarely belong on the transactional primary.",
      ],
      checklist: [
        "Chooses a replication topology and explains synchronous vs asynchronous acknowledgement per write class",
        "Routes fresh reads with a write-position token or primary read and lag-tolerant reads to replicas",
        "Chooses a shard key with justification and handles the hot tenant explicitly (dedicated shard, composite key, or both)",
        "Explains how resharding works with many logical partitions or consistent hashing instead of modulo N",
        "Moves cross-tenant reporting off the transactional path and describes failover with quorum or fencing",
      ],
      modelAnswer:
        "Replication: run each database node with a synchronous standby for durability and one or two asynchronous read replicas. Employee and manager report views and receipt thumbnails tolerate slight lag and go to replicas; any read in a session after a write (for example an employee who just submitted a report, or a manager about to approve) carries the write's LSN, so it is served by the primary or by a replica that has replayed that LSN. Receipt images are served from object storage and a CDN, not from the database. Writes stay on the primary of each shard, so replication never multiplies write capacity.\n\nSharding: partition by tenant_id into many logical partitions, for example 256, mapped to physical shards through a routing table. Hashing tenant_id spreads ordinary tenants evenly and keeps each tenant's data on one shard, so approval transactions stay local. The enterprise tenant gets a dedicated shard in its required region, which solves skew and compliance together without salting keys for everyone. If that tenant later outgrows one server, its report rows can be keyed by (tenant_id, report_id) while approval state stays on the dedicated shard. Adding a physical shard means moving whole logical partitions, so each expansion moves only a fraction of the data instead of nearly everything as modulo hashing would.\n\nReporting and failure: month-end finance reports consume change-data-capture events into a columnar warehouse, or run on a dedicated analytics replica, so full-month scans never contend with approvals. Each shard has a synchronous standby, and failover is driven by a quorum-based manager (for example Patroni with etcd) so only one primary per shard can accept writes; application clients reconnect through a proxy with health checks. A failed shard briefly affects only its tenants, a much smaller blast radius than one giant database, and alerts fire when replica lag grows or a shard's write latency approaches its SLO.",
    },
    questions: [
      {
        id: "m12-l01-q1",
        lessonId: "m12-l01",
        conceptId: "m12-c1",
        type: "scenario",
        prompt:
          "A payments service uses one primary and one asynchronous replica in a second availability zone. A rack failure destroys the primary at 10:00:00. Monitoring shows the replica had applied every write up to 09:59:57. Failover promotes the replica. What is the consequence, and which design change addresses it most directly?",
        options: [
          {
            id: "a",
            text: "No acknowledged write can be lost because replication is enabled; the only issue is the time it takes to promote the replica.",
          },
          {
            id: "b",
            text: "Up to about three seconds of acknowledged writes may be lost; use synchronous or quorum acknowledgement for payment writes (or reconcile against an external ledger) and accept the added write latency.",
          },
          {
            id: "c",
            text: "The promoted replica will reject all new writes until the old primary returns.",
          },
          {
            id: "d",
            text: "The fix is to add a second asynchronous replica so every write reaches at least one of them.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "With asynchronous replication the primary acknowledged writes before the replica applied them. The replica is missing roughly three seconds of writes that clients were told had succeeded. For money movement that is usually unacceptable, so payment writes should wait for synchronous or quorum acknowledgement, or the system must reconcile against an independent ledger after failover.",
          concept:
            "Asynchronous replication trades durability of the latest writes for lower write latency and independence from replica availability. Synchronous or quorum replication buys durability with latency and availability coupling.",
          production:
            "Teams often mix modes: synchronous for money and orders, asynchronous for low-value events. After an async failover, run reconciliation to find writes that existed only on the lost primary before reopening writes.",
          interview:
            "Saying we have replication therefore no data is lost is a classic red flag. State the acknowledgement mode and what it guarantees on failover.",
          options: {
            a: "Replication alone does not prevent loss; asynchronous replication acknowledges the write before the replica confirms it, so recent writes can disappear.",
            b: "Correct. Roughly three seconds of acknowledged writes can be lost; synchronous or quorum acknowledgement closes that window at the cost of write latency and coupling to replica availability.",
            c: "A promoted replica accepts writes as the new primary; that is the point of failover.",
            d: "A second asynchronous replica lags too, so it does not guarantee that any replica has the latest acknowledged write.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m12-l01-q2",
        lessonId: "m12-l01",
        conceptId: "m12-c2",
        type: "multi",
        prompt:
          "An orders table is split across eight shards using tenant_id as the shard key. During a flash sale, the shard hosting tenant 'MegaRetail' is at 95% CPU while the other seven sit near 15%. Per-order ordering of events is required during checkout, and order IDs are globally unique UUIDs. Which changes are likely to relieve the hot shard without breaking the required ordering? Select all that apply.",
        options: [
          {
            id: "a",
            text: "Give MegaRetail a dedicated shard or a set of sub-shards keyed by order_id with its own capacity, and route via an explicit tenant-to-shard map.",
          },
          {
            id: "b",
            text: "Change the shard key to hash(order_id) for all tenants so writes spread by order, accepting that tenant-plus-date queries must scatter-gather or use a secondary lookup.",
          },
          {
            id: "c",
            text: "Add a second identical shard with the same tenant_id hash range so MegaRetail's writes split across both.",
          },
          {
            id: "d",
            text: "Raise each application instance's connection pool from 20 to 100 so MegaRetail's queries execute in parallel.",
          },
        ],
        correct: ["a", "b"],
        explanation: {
          correct:
            "Ordering is required per order, so any key that keeps one order's events together (order_id or a sub-shard keyed by order_id) preserves it. Giving the giant tenant dedicated capacity removes it from the shared shard with the least disruption to other tenants, and hashing by order_id distributes MegaRetail's writes evenly. Both are valid; the second sacrifices cheap tenant-range queries, which is why the dedicated-tenant option is often preferable when giant tenants are rare.",
          concept:
            "Hot partitions are caused by the distribution of load across keys, not by insufficient hardware. Fix the key or isolate the hot key range; do not duplicate a key range and expect writes to split.",
          production:
            "Real systems often combine both: dedicated shards for the largest tenants and order-level hashing inside those shards. Watch per-shard CPU, lock contention, and queue depth, and keep a routing table so shards can move without rehashing everything.",
          interview:
            "When you propose a new shard key, immediately say which queries become cross-shard. A shard key that fixes writes but breaks your most common read is not a win.",
          options: {
            a: "Correct. Isolating the heavy tenant on dedicated capacity (optionally sub-sharded by order_id) relieves the shared shard and still keeps each order's events together.",
            b: "Correct for write distribution and per-order ordering. The trade-off is that listing one tenant's orders by date now touches every shard, so it works best alongside a lookup index or a tenant-reporting store.",
            c: "Wrong. The same tenant_id maps to the same hash range, so adding a copy does not split that key's writes; you would still have one owner for that range.",
            d: "Wrong. More concurrent connections to an already saturated shard increase contention and queueing rather than capacity.",
          },
        },
        difficulty: 3,
        position: 2,
      },
      {
        id: "m12-l01-q3",
        lessonId: "m12-l01",
        conceptId: "m12-c2",
        type: "mcq",
        prompt:
          "A cache cluster maps keys to eight nodes with hash(key) mod 8. The team adds a ninth node. Roughly what fraction of keys changes node, and which change gives a better resharding property?",
        options: [
          { id: "a", text: "About 1/9 of keys move, because only the new node's share changes." },
          { id: "b", text: "Nearly all keys move (roughly 8/9), because the modulus changes for almost every key; consistent hashing with virtual nodes would move about 1/9 instead." },
          { id: "c", text: "About half the keys move, because each key has two candidate nodes." },
          { id: "d", text: "No keys move, because existing mappings are preserved when a node is added." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "For random keys, hash(key) mod 8 and hash(key) mod 9 agree only about 1 in 9 times, so roughly 8/9 of keys move to a different node. That causes a mass cache-miss storm or a large data migration. Consistent hashing on a ring moves only the ranges now owned by the new node, about 1/(N+1) = 1/9 of keys when adding a ninth node to eight.",
          concept:
            "Modulo hashing ties every key's location to the total node count. Consistent hashing ties a key only to its position relative to neighbouring nodes, so membership changes have local effects.",
          production:
            "Even with consistent hashing, cold-start caches need gradual warm-up and request coalescing or the first requests after a scale-out stampede the database. Virtual nodes also help smaller or larger machines own proportional shares.",
          interview:
            "Be ready to derive the movement: mod N remaps nearly everything when N changes, while consistent hashing moves roughly the new node's fair share.",
          options: {
            a: "That describes consistent hashing, not modulo hashing. With mod 8 to mod 9, only about 1 in 9 keys keeps its old node.",
            b: "Correct. Modulo hashing remaps roughly 8/9 of keys when going from 8 to 9 nodes; consistent hashing moves about 1/9.",
            c: "There is no second candidate node in either scheme as described; each key maps to exactly one node.",
            d: "Modulo mappings are not preserved when the modulus changes; that is exactly why it is unsuitable for elastic clusters.",
          },
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m12-l01-q4",
        lessonId: "m12-l01",
        conceptId: "m12-c3",
        type: "short",
        prompt:
          "Checkout currently wraps three operations in one database transaction: insert the order, decrement inventory, and insert a payment record. The company splits inventory and payments into separate services, each with its own database. A teammate proposes two-phase commit across the three databases; another proposes a saga. Explain the main cost and failure mode of 2PC here, how a saga would coordinate the same checkout, and one risk a saga introduces that a single ACID transaction did not have.",
        rubric: [
          {
            id: "m12-l01-q4-r1",
            label: "Describes 2PC prepare and commit and its cost (extra round trips, locks held across phases, coordinator)",
            keywords: [
              ["prepare", "vote", "phase"],
              ["lock", "block", "round trip", "coordinator", "slow"],
            ],
          },
          {
            id: "m12-l01-q4-r2",
            label: "Notes that prepared participants can be blocked or in-doubt when a coordinator or participant fails",
            keywords: [
              ["block", "in-doubt", "in doubt", "stuck", "wait", "unavailable"],
              ["coordinator", "failure", "crash", "partition", "network"],
            ],
          },
          {
            id: "m12-l01-q4-r3",
            label: "Explains a saga as local transactions plus compensating actions on failure",
            keywords: [
              ["compensat", "refund", "release", "reverse", "undo"],
              ["local transaction", "local transactions", "step", "event", "sequence"],
            ],
          },
          {
            id: "m12-l01-q4-r4",
            label: "Notes saga risks: no isolation or visible intermediate state, and compensations can fail",
            keywords: [
              ["isolation", "visible", "intermediate", "pending", "dirty", "partial"],
              ["fail", "retry", "retried", "retriable", "idempoten"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "2PC has a coordinator ask the inventory and payment databases to prepare, which locks the affected rows; only after all vote yes does it send commit. That holds locks across two round trips, and if the coordinator crashes after prepare, participants stay blocked and in doubt until it recovers, so one slow or unavailable participant stalls checkout. A saga makes order creation a local transaction that emits an event, then a payment step that charges and records it, then an inventory step that reserves stock; if reservation fails, the saga runs compensations such as refunding the charge and marking the order cancelled. Unlike one ACID transaction, a saga has no isolation: a customer or operator can see an order that is pending or paid before it is cancelled, and if a compensation fails it must be retried idempotently rather than assumed rolled back. Design explicit pending states and idempotency keys for every step and compensation.",
          concept:
            "2PC provides atomicity by locking and coordinating; sagas provide atomicity only at the business level through compensations, trading isolation for availability and independent services.",
          production:
            "In practice sagas use an orchestrator or choreographed events, a state machine per order (pending, authorised, reserved, confirmed, cancelled, refunded), idempotency keys on every call, and dashboards for sagas stuck in intermediate states.",
          interview:
            "Do not present sagas as a drop-in ACID replacement. Naming missing isolation and failed-compensation handling is the mark of a candidate who has run one in production.",
        },
        difficulty: 3,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "A backend developer says: 'We're outgrowing our Postgres. Let's just move to a distributed database and we're done.' Explain what new correctness problems appear when one database becomes many nodes, and how you would decide whether the move is justified.",
      audience: "A backend developer who has only worked with a single-node relational database.",
      rubric: [
        {
          id: "m12-tb-r1",
          label: "Explains replication lag and the read-your-writes problem",
          keywords: [
            ["replication lag", "lag", "stale", "asynchronous", "async"],
            ["read your writes", "read-your-writes", "own write", "own update", "see their own", "fresh"],
          ],
        },
        {
          id: "m12-tb-r2",
          label: "Explains sharding, shard-key choice, and hot partitions or resharding",
          keywords: [
            ["shard", "partition"],
            ["hot", "skew", "uneven", "rebalanc", "reshard", "migrat", "cross-shard"],
          ],
        },
        {
          id: "m12-tb-r3",
          label: "Explains distributed transaction costs (2PC blocking or sagas with compensations)",
          keywords: [
            ["2pc", "two-phase", "two phase", "saga", "compensat"],
            ["block", "lock", "coordinator", "isolation", "visible", "fail"],
          ],
        },
        {
          id: "m12-tb-r4",
          label: "Explains split-brain risk and when a bigger single node or replicas remain the better choice",
          keywords: [
            ["failover", "split-brain", "split brain", "quorum", "fenc"],
            ["single node", "bigger", "scale up", "scaling up", "vertical", "read replica", "simpler", "not necessary", "staying"],
          ],
        },
      ],
      sampleAnswer:
        "Moving to a distributed database does not just add capacity; it adds copies, partitions, and failures you now have to reason about. If data is replicated asynchronously, replicas lag behind the primary, so a user who just saved a change might read an old value from another node. That is a read-your-writes problem, usually fixed by routing fresh reads to the primary or waiting for the replica to reach the write's log position. Sharding splits data across nodes, but the shard key decides everything: a low-cardinality key or a celebrity tenant creates a hot partition, and changing the number of shards later means migrating data, which is easier with many logical partitions or consistent hashing.\n\nWrites that span shards or services reopen the transaction question. Two-phase commit keeps atomicity but holds locks and can leave participants blocked if the coordinator fails; sagas replace it with local transactions and compensations, at the cost of visible intermediate states and failed compensations to retry. Failover adds another hazard: if a slow primary is presumed dead and a replica is promoted, both may accept writes, a split-brain, so failover needs quorum and fencing.\n\nSo the move is justified only when a single node has truly hit a ceiling that pooling, indexes, caching, read replicas, or scaling up cannot solve. For many teams, a bigger primary plus replicas is simpler and cheaper; a distributed database pays off when write volume, data size, or geographic latency exceed what one system can deliver.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Replicas scale reads and enable failover, not writes; asynchronous replicas can lag, so route read-your-writes traffic to the primary or wait on a write-position token.",
        "Sharding divides writes and storage across nodes; pick a high-cardinality, evenly distributed, access-aligned key and isolate giant tenants to avoid hot partitions.",
        "Modulo hashing moves nearly every key when node count changes; use logical partitions or consistent hashing with virtual nodes so resharding moves a small share.",
        "2PC holds locks and can block when a coordinator fails; sagas replace it with local transactions and compensations that lack isolation and may themselves fail. Failover needs quorum and fencing to avoid split-brain.",
      ],
      interviewLine:
        "Replication multiplies reads and sharding divides writes; I choose the consistency each read needs, pick shard keys from measured access patterns, and never pretend a saga gives me back the isolation of one ACID transaction.",
      furtherReading: [
        {
          title: "High Availability, Load Balancing, and Replication",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/high-availability.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Sharding",
          publisher: "MongoDB",
          url: "https://www.mongodb.com/docs/manual/sharding/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Best Practices for Designing and Architecting with DynamoDB",
          publisher: "Amazon Web Services",
          url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m13-l01",
    moduleId: "m13",
    position: 3,
    title: "Distributed Systems Fundamentals",
    objective:
      "Explain partial failure, distinguish consistency models, state CAP precisely, compute quorum overlap, describe how consensus works and what it costs, and reason about clocks, leases, and fencing tokens.",
    estimatedMinutes: 45,
    difficulty: "advanced",
    kind: "standard",
    concepts: [
      {
        id: "m13-c1",
        moduleId: "m13",
        lessonId: "m13-l01",
        name: "Partial failure and consistency models",
        summary:
          "In a distributed system some parts fail while others keep running, and callers cannot tell crash from delay from partition. Consistency models state exactly which orderings a store guarantees, and CAP constrains what a partitioned operation can offer.",
        keyIdeas: [
          "A distributed system is a set of independent computers that exchange messages over a network and appear to users as one system; nodes share neither memory nor a reliable clock.",
          "Partial failure means some components fail while others continue; a timeout never tells you whether a node is dead, slow, or cut off by the network.",
          "Consistency models order guarantees from linearizable (strong, respects real time) through sequential, causal, session guarantees (read-your-writes, monotonic reads), to eventual convergence with no staleness bound.",
          "CAP is about a partitioned operation: when nodes holding a key cannot communicate, the store must give up availability or linearizability for that operation; P is a fact of networks, not a design choice.",
          "Without a partition the trade-off does not vanish; it becomes latency versus consistency (PACELC covers the else case).",
        ],
        recall: {
          prompt:
            "State CAP precisely, explain why pick two of three is misleading, and give one example of a latency-versus-consistency choice a store makes when there is no partition.",
          rubric: [
            {
              id: "m13-c1-r1",
              label: "Locates CAP under a network partition and involves availability vs consistency (linearizability)",
              keywords: [["partition"], ["availab"], ["consisten", "linearizab"]],
            },
            {
              id: "m13-c1-r2",
              label: "Rejects pick two of three because partitions are a network fact, not a design choice",
              keywords: [["pick two", "pick 2", "two of three", "two out of three", "not a choice", "not optional", "fact of", "misleading"]],
            },
            {
              id: "m13-c1-r3",
              label: "Notes the choice can be per operation or per key and that consistency in CAP means linearizability",
              keywords: [["per operation", "per key", "per request", "operation", "key", "linearizab", "strong"]],
            },
            {
              id: "m13-c1-r4",
              label: "Gives a no-partition latency vs consistency trade-off (local reads, quorum round trips, PACELC)",
              keywords: [["latency"], ["no partition", "without a partition", "no failure", "healthy", "pacelc", "else", "normal operation"]],
            },
          ],
        },
      },
      {
        id: "m13-c2",
        moduleId: "m13",
        lessonId: "m13-l01",
        name: "Quorums and consensus",
        summary:
          "Quorum overlap (R + W > N) makes reads meet writes; consensus makes a majority agree on one ordered log. Each has assumptions, costs, and failure limits.",
        keyIdeas: [
          "With N replicas, a write acknowledged by W replicas and a read contacting R replicas is guaranteed to overlap when R + W > N, assuming both quorums come from the same N replicas and the reader identifies the newest version.",
          "Quorum overlap is not the same as linearizability: sloppy quorums with hinted handoff, concurrent writes and conflict resolution, read repair, and read-modify-write operations need more than arithmetic.",
          "Consensus protocols such as Raft and Paxos let a majority agree on an ordered log; they keep safety always but can make progress only while a majority is available and the network behaves well enough.",
          "Tolerating f crash failures requires 2f + 1 voting nodes because a majority quorum needs more than half and any two majorities must overlap; terms or epochs order leadership rounds so stale leaders are rejected.",
          "Consensus costs one or more round trips to a majority and is an availability dependency, so it is reserved for metadata, leader election, and configuration rather than every user request.",
        ],
        recall: {
          prompt:
            "A store has five replicas. Show why write and read quorums of three overlap, state one assumption behind that guarantee, and explain why tolerating two failed consensus nodes requires five voting nodes rather than four.",
          rubric: [
            {
              id: "m13-c2-r1",
              label: "States R + W > N and applies it to N = 5, R = W = 3",
              keywords: [["r + w", "r+w", "r plus w", "sum"], ["greater than n", "> n", ">n", "overlap", "intersect", "6 > 5", "six"]],
            },
            {
              id: "m13-c2-r2",
              label: "Names an assumption: same replica set, newest version returned, no sloppy handoff, completed write",
              keywords: [["assum", "same replica", "newest", "latest version", "version", "sloppy", "hinted", "completed write", "all five"]],
            },
            {
              id: "m13-c2-r3",
              label: "Explains majority quorum and why 2f + 1 is needed",
              keywords: [["majority", "more than half", "2f + 1", "2f+1"]],
            },
            {
              id: "m13-c2-r4",
              label: "Shows four nodes cannot tolerate two failures because two is not a majority of four",
              keywords: [["four", "4"], ["two", "2"], ["majority", "not enough", "no quorum", "cannot", "fail"]],
            },
          ],
        },
      },
      {
        id: "m13-c3",
        moduleId: "m13",
        lessonId: "m13-l01",
        name: "Clocks, logical time, and fencing",
        summary:
          "Physical clocks skew and jump, so distributed correctness relies on logical time for ordering and fencing tokens for safety when leases expire.",
        keyIdeas: [
          "Physical clocks drift and NTP can step wall clocks forward or backward; monotonic clocks never go backwards but are only meaningful within one machine, so do not use wall-clock timestamps to measure leases or order events across nodes.",
          "Happens-before is the partial order from each node's event order and send-before-receive; Lamport clocks satisfy L(A) < L(B) whenever A happens-before B, and (clock, node ID) gives a total order, but they cannot detect concurrency on their own.",
          "Leases grant temporary leadership or locks and assume bounded clock drift and bounded message or pause durations; a leaseholder that stalls can resume after its lease expired and act while a new leader exists.",
          "Fencing tokens make leadership changes safe: each new leader or lock holder receives a strictly increasing token and the protected resource rejects writes bearing a token lower than the highest it has seen.",
          "Bounded-uncertainty clocks such as Spanner's TrueTime require special infrastructure (GPS and atomic clocks); most systems cannot assume synchronized wall clocks and must design around skew.",
        ],
        recall: {
          prompt:
            "Why is checking a leadership lease against wall-clock time unsafe, and how do fencing tokens protect a resource even when an old leader wakes up after its lease has expired?",
          rubric: [
            {
              id: "m13-c3-r1",
              label: "Names wall-clock jumps and clock skew; recommends monotonic time for local durations",
              keywords: [["wall clock", "wall-clock", "ntp", "jump", "step", "skew"], ["monotonic", "elapsed", "drift"]],
            },
            {
              id: "m13-c3-r2",
              label: "Explains a paused or delayed leader can resume after expiry and still act on a stale lease",
              keywords: [["pause", "paused", "stall", "gc", "delay", "partition", "resume", "wake"], ["expire", "expiry", "stale", "after"]],
            },
            {
              id: "m13-c3-r3",
              label: "Defines the fencing token as strictly increasing per leadership term or lock grant",
              keywords: [["fencing", "token", "term", "epoch", "sequence number"], ["increas", "higher", "monotonic", "new leader", "each new"]],
            },
            {
              id: "m13-c3-r4",
              label: "The storage or resource checks the token and rejects older holders",
              keywords: [["reject", "refuse", "deny", "ignore"], ["storage", "resource", "database", "server", "service", "write"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m04-l01", "m12-l01"],
    problem: {
      title: "The leader that did not know it was fired",
      scenario:
        "A database shard runs one primary and one standby in different data centers. The standby promotes itself if it receives no heartbeat for two seconds. During a routine host maintenance operation, the primary's virtual machine is paused for 20 seconds. The standby promotes itself after two seconds and starts accepting writes. When the old primary resumes, it still believes it is the leader and accepts a write for the same account, creating a conflicting balance history.",
      prediction: {
        prompt: "What mechanism lets the rest of the system reject writes from the old leader after the new leader has taken over?",
        options: [
          { id: "a", text: "Increase the heartbeat timeout from two to thirty seconds so a healthy primary is never replaced by mistake." },
          { id: "b", text: "Attach a fencing token to leadership: each new leader receives a strictly increasing term number, and storage rejects writes that carry a token older than the highest it has already seen." },
          { id: "c", text: "Replicate synchronously to the standby so the old primary cannot commit writes on its own." },
          { id: "d", text: "Reduce the heartbeat interval to 100 milliseconds so failures are detected and resolved faster." },
        ],
        correctIds: ["b"],
        explanation:
          "No timeout can distinguish a paused or partitioned primary from a dead one: longer timeouts make failover slow, shorter ones make false promotion more likely, and either way the old primary can resume believing it is still leader. Safety comes from fencing. The consensus-backed manager or term mechanism gives each new leader a higher token, and every write carries that token; storage compares it with the highest token it has issued a write for and rejects anything older. Synchronous replication narrows the window for lost writes but does not by itself tell storage which of two leaders is current; it only works if the replication protocol also refuses the old leader's writes, which is fencing by another name.",
      },
    },
    concept: {
      heading: "Partial failure is the default",
      plain:
        "Once a system spans more than one machine, it becomes a distributed system: independent computers that exchange messages over a network and try to behave like one service. Three facts follow from that definition. There is no shared memory, so coordination happens through messages. There is no shared, perfectly accurate clock. And failure is partial: the network can drop or delay messages, a process can pause for seconds while garbage collection runs, and a machine can be unreachable while still running and accepting work from whoever can reach it.\n\nPartial failure makes certainty impossible. If a request gets no reply, the caller cannot tell whether the server crashed before doing the work, is still processing, or finished and its response was lost. Every timeout is therefore a guess, and every automated decision built on timeouts, such as failover or lock expiry, can be wrong.\n\nMuch of distributed systems design is choosing how much certainty each operation needs. Consistency models name the guarantees a data store offers about the order in which operations appear. CAP explains what a store must sacrifice when the network splits. Quorums, consensus, and fencing are the mechanisms that let a majority make safe decisions and keep a stale node from doing damage after it has been replaced. None of them removes the uncertainty; they turn it into explicit, bounded trade-offs.",
      analogy:
        "Picture a company with offices in several cities that coordinate only by mail. No office can see the others, and letters can be delayed, lost, or delivered out of order. If headquarters stops answering, a branch cannot tell whether headquarters burned down, is reorganising, or simply has a backlog of mail. If the branch appoints a new chief executive while the old one is only on a long flight without email, both may sign conflicting contracts. Logical clocks are like numbering every letter and every reply so everyone can agree that a reply came after the request it answers, even without trusting watches. Fencing tokens are like numbered seals on the chief executive's authority: the bank honours only contracts stamped with the highest seal number it has seen.",
      definition:
        "Distributed system: a collection of independent computers that communicate by passing messages over a network and appear to their users as a single coherent system. Partial failure: a failure in which some components stop working or become unreachable while others continue operating, with callers often unable to tell which. Network partition: a network failure that prevents some groups of nodes from communicating with each other while each group may still reach clients. Consistency model: a contract describing which ordering and visibility guarantees a data store provides for reads and writes across replicas. Quorum: the minimum number of replicas (W for a write, R for a read) whose participation is required for an operation to count. Consensus: a protocol by which a group of nodes agrees on one value or one ordered log of decisions despite some nodes failing or messages being delayed. Fencing token: a monotonically increasing value issued to each new leader or lock holder; the protected resource rejects writes carrying a token lower than the highest it has seen.",
      example:
        "A five-replica store spans three availability zones. Each critical write is acknowledged by three replicas and each critical read waits for three; R + W = 6 > 5, so every read quorum includes at least one replica that acknowledged the latest completed write. A separate five-node consensus group, for example an etcd cluster, elects the leader for each shard and stores cluster metadata. When the network splits two nodes from the other three, only the side with three nodes can elect a leader or commit metadata changes. The minority side cannot form a quorum for those writes, though it may still serve stale reads if the product allows it. Application code never uses wall-clock timestamps to decide which write is newer; it uses version numbers and fencing tokens issued by the consensus group.",
      blocks: [
        {
          title: "Consistency models from strongest to weakest",
          body: "Linearizability (often called strong consistency) makes a replicated store behave like one copy: every operation appears to take effect atomically at a single instant between its invocation and its response, respecting real-time order. Once a write completes, any later read sees it or something newer. Sequential consistency requires a single total order of operations consistent with each process's program order, but does not constrain that order by real time, so a read can miss a write that completed long ago if no causal path links them. Causal consistency preserves happens-before: if a write or read depends on another write, every node sees them in that order, while concurrent writes may be seen in different orders on different nodes. Session guarantees apply to one user's session: read-your-writes (your reads see your own writes), monotonic reads (you never observe a value older than one you already saw), and monotonic writes (your writes are applied in order). Eventual consistency promises only that if updates stop, replicas eventually converge; without extra guarantees there is no bound on staleness.",
        },
        {
          title: "What CAP actually says",
          body: "Brewer's theorem, proved formally by Gilbert and Lynch, concerns a distributed data store in which a network partition isolates groups of nodes. For an operation on data replicated across the partition, the store cannot guarantee both linearizability (C) and availability (A, meaning every request to a non-failing node receives a response). It has to choose for that operation: refuse the request on one side, or answer using local data that may conflict with the other side. That is the whole constraint. Partition tolerance is not a property you can drop; networks partition. And many stores make the choice per key or per operation, staying available on the majority side while refusing minority-side writes, or serving stale minority-side reads. When there is no partition, the trade-off does not disappear; it becomes latency versus consistency (PACELC: if Partition, choose A or C; Else, choose Latency or Consistency). Reading from a local replica is fast but may be stale; reading from a quorum or leader is fresher but costs a round trip.",
        },
        {
          title: "Quorums and their assumptions",
          body: "With N replicas, require a write to be acknowledged by W replicas and a read to collect responses from R replicas. If R + W > N, any read quorum and any write quorum must share at least one replica (by the pigeonhole principle), so the read sees at least one copy of the latest completed write, provided the reader picks the newest version. For N = 5, W = 3 and R = 3 work (6 > 5), and the system tolerates two replica failures. W = 2, R = 3 with N = 5 does not guarantee overlap (5 is not greater than 5); W = 1 fails on durability, and W = 5 makes every write depend on all replicas. The arithmetic hides assumptions: all quorums come from the same N replicas (sloppy quorums with hinted handoff can write to substitute nodes a later read never contacts), the write really completed, the reader can identify the newest version when replies disagree, and failed writes or partial writes are repaired. Even with overlap, quorums do not give linearizability for read-modify-write sequences or concurrent updates without additional mechanisms such as consensus, single-writer ownership, or conditional writes.",
        },
        {
          title: "Consensus: majorities, terms, and cost",
          body: "Consensus lets nodes agree on one value or one ordered log despite crashes and delayed messages. Raft and Paxos both rely on quorums. Raft elects a leader for a numbered term by majority vote, the leader appends entries to its log and replicates them to followers, and an entry commits once stored on a majority of the current term. A new leader must contain every committed entry, which a voting rule guarantees because any election quorum intersects the quorum that committed earlier entries. Paxos uses proposers and acceptors with prepare and accept phases by majority. To tolerate f crash failures, a cluster needs 2f + 1 voting nodes: a majority is f + 1, and leaving f + 1 of 2f + 1 alive still forms a majority, while 2f nodes cannot be split into two groups both without a majority. Four nodes still tolerate only one failure (three of four is a majority; two is not). Consensus preserves safety whenever a majority can communicate, but it cannot make progress during a partition that leaves no side with a majority, and every decision needs round trips to a majority, which is slow across regions. That is why consensus usually protects metadata, configuration, leader election, and distributed locks, while the bulk of application data is handled by replicated logs or leader-based replication.",
        },
        {
          title: "Clocks, leases, and fencing tokens",
          body: "Quartz clocks drift, virtual machines drift more, and NTP corrections can step a wall clock forwards or backwards. A monotonic clock only moves forward and is right for measuring elapsed time on one machine, but two machines' monotonic clocks share no epoch. Lamport clocks capture causality: each node keeps a counter, increments it on local events, and attaches it to messages; on receipt, the receiver sets its counter to one plus the maximum of its own and the received value. If A happens-before B then L(A) < L(B), and breaking ties with node IDs yields a total order, but L(A) < L(B) does not prove causation; vector clocks are needed to detect concurrent events. Leases (time-bounded grants of leadership or a lock) assume clock drift and message or processing delays stay within a bound. A leader paused by a long garbage collection or a virtual-machine freeze can wake up after its lease expired, still believing it is leader. Therefore safety cannot rest on lease timing alone: each new leader or lock holder must receive a fencing token, a strictly increasing number, and every write it sends must carry that token. Storage remembers the highest token it has processed and rejects lower ones, so the stale leader's writes fail even after it wakes up.",
        },
      ],
      diagram: {
        kind: "layers",
        title: "Consistency models from strongest to weakest",
        caption:
          "Stronger models rule out more anomalies but require more coordination and latency. Session guarantees sit between causal and eventual consistency and are often enough for user-facing reads.",
        alt: "Layered diagram listing consistency models from strongest at the top to weakest at the bottom: linearizable, sequential, causal, session guarantees, and eventual.",
        layers: [
          {
            label: "Linearizable (strong)",
            detail: "Behaves like one copy: every read sees the latest completed write and respects real-time order. Needs coordination such as consensus or a single leader.",
            tone: "accent",
          },
          {
            label: "Sequential",
            detail: "All operations fit one total order consistent with each process's program order, but the order need not respect real time.",
            tone: "neutral",
          },
          {
            label: "Causal",
            detail: "Operations linked by happens-before are seen in the same order everywhere; concurrent writes may be ordered differently on different nodes.",
            tone: "neutral",
          },
          {
            label: "Session guarantees",
            detail: "Read-your-writes, monotonic reads, and monotonic writes: one user never sees their own writes disappear or time run backwards.",
            tone: "good",
          },
          {
            label: "Eventual",
            detail: "If writes stop, replicas eventually converge. No bound on staleness or ordering without additional guarantees.",
            tone: "warn",
          },
        ],
      },
    },
    interaction: {
      kind: "failure",
      preset: "partition",
      title: "Split the cluster and watch what survives",
      description:
        "Cut the network between replicas, then choose which side keeps serving reads and writes. Switch between quorum and local reads and watch which requests succeed, which return stale or conflicting data, and which are refused.",
      objective:
        "Keep the critical account write correct during a partition while deciding, per request type, whether the minority side should serve stale reads or refuse them.",
    },
    worked: {
      title: "Configuring quorums and fencing for a five-replica store",
      scenario:
        "A store keeps five replicas of each key in three availability zones: two in zone A, two in zone B, and one in zone C. A product team wants account balances to stay correct through the failure of any single zone, while an activity feed should stay writable as long as any replica is reachable. The team also needs one leader per shard for scheduling background reconciliation.",
      steps: [
        {
          decision:
            "Use N = 5, W = 3, R = 3 for account balances, and state explicitly that a partition isolating two replicas makes that side unavailable for balance writes and strongly consistent reads.",
          why: "R + W = 6 > 5 means every read quorum overlaps every write quorum, and any three replicas still form a quorum when a zone with two replicas is lost. The minority side cannot reach three replicas, so it must refuse rather than serve possibly stale balances.",
          tradeoff:
            "Writes and reads each wait for two fast replica replies, and clients on the minority side of a partition see errors for balances until connectivity returns.",
        },
        {
          decision:
            "Keep W = 2 and R = 1 with version-based conflict resolution and read repair for the activity feed, and show users the possibility of missing very recent posts.",
          why: "The feed does not need linearizability. Lower quorums keep it writable on either side of most partitions and reduce latency, and per-post unique IDs make concurrent writes commutative enough to converge.",
          tradeoff:
            "Reads can miss the newest posts when quorums do not overlap, and the application must handle concurrent versions without last-write-wins based on unsynchronised clocks.",
        },
        {
          decision:
            "Run the shard-leader election through a five-member consensus group placed 2-2-1 across the same zones, and issue a fencing token equal to the leadership term to every leader.",
          why: "A leader elected by a majority cannot coexist with another leader in the same term, and placing members 2-2-1 keeps a majority after any single zone fails. The term gives storage a monotonic token to compare on every leader write.",
          tradeoff:
            "Leader changes and metadata updates require a majority round trip across zones, and old leaders can still send writes only to have storage reject them, so clients must retry against the new leader.",
        },
        {
          decision:
            "Use quorum reads (R = 3) that pick the highest version and trigger read repair on stale replicas, and never compare writes by wall-clock timestamps.",
          why: "Quorum overlap only helps if the reader can recognise the newest value and repair the others. Version numbers assigned by the owning leader are reliable; wall clocks are not, and last-write-wins by timestamp can silently discard a newer write whose clock ran behind.",
          tradeoff:
            "Reads carry version metadata and occasionally do extra repair writes, and conflict rules must be defined per data type rather than delegated to the clock.",
        },
      ],
      takeaway:
        "Choose quorums per data type so overlap matches the consistency each feature needs, place every quorum across failure domains, identify versions explicitly, and make leadership safe with consensus plus fencing rather than heartbeat timeouts alone.",
    },
    practice: {
      title: "Write the consistency contract for a collaborative review tool",
      prompt:
        "A five-replica store spans three regions and backs a document-review product. Requirements: (1) a reviewer must always see comments they just posted; (2) once a reply is visible, no viewer should see the reply without the comment it answers; (3) document text edited concurrently by several reviewers must eventually converge to the same content everywhere; (4) only one reviewer may hold the 'final approval' edit lease for a document at a time; (5) auditors need a single agreed order of approvals across all documents. For each requirement, name the weakest consistency model that suffices, say whether consensus is required, recommend quorum sizes if relevant, and explain how you would make the approval lease safe against a paused reviewer's client. State one thing you would deliberately not promise users.",
      hints: [
        "Separate per-user guarantees (session) from global ordering guarantees. Requirement 1 only needs one session to see its own writes; requirement 5 needs a global agreement on order.",
        "Quorum arithmetic gives overlap, not necessarily linearizability: decide which requirements genuinely need a single agreed order and pay consensus only there.",
        "A lease without a fencing token is only a timer. Ask what happens when the old leaseholder's process pauses and then resumes after a new holder is elected.",
      ],
      checklist: [
        "Assigns read-your-writes to a session guarantee without requiring global coordination",
        "Assigns causal ordering to replies and explains how causal metadata or a single-writer path enforces it",
        "Treats document convergence as eventual consistency with deterministic conflict resolution (for example CRDTs or version vectors)",
        "Uses consensus or quorum fencing for the single-approver lease and approval audit order, and does not claim quorum overlap alone gives linearizability",
        "States one explicit non-guarantee, such as bounded staleness for document text or availability of approvals on a minority partition",
      ],
      modelAnswer:
        "Requirement 1 is read-your-writes, a session guarantee. Each client remembers the version or log position of its last comment and either reads from the document's leader for that session or waits until a replica reaches that position. No global coordination is needed. Requirement 2 is causal consistency: a reply carries a dependency on its parent comment, and replicas apply or expose a reply only after its parent is visible, for example with version vectors or by routing a document's comments through one leader per document so per-document order is total and causal order follows. Requirement 3 is eventual consistency. Document text can be modelled as a CRDT (for example a sequence CRDT) or merged with deterministic rules on version vectors; replicas exchange updates and converge without a coordinator. Reviewers may briefly see different document states, and I would not promise that all regions show the same paragraph at the same second.\n\nRequirement 4 needs stronger protection than a timer. Approval rights are granted by a consensus group (five voting members placed across regions so any one region can fail) as a lease, and each grant carries a strictly increasing fencing token. Every approval write goes to the document store tagged with that token, and the store rejects any write whose token is lower than the highest token already accepted for that document. A client that pauses, loses connectivity, or has its wall clock stepped cannot approve after a new holder has written. Clients use monotonic clocks only to renew early, never as proof of still holding the lease. Requirement 5 also belongs in the consensus log: approvals are appended as entries in one replicated log or given sequence numbers from the consensus group, so auditors get one agreed total order even though document bodies stay eventually consistent. Quorum reads and writes of three out of five can speed ordinary reads and survive one region failure, but I am not claiming they give linearizability on their own. The deliberate non-promise is bounded staleness or immediate convergence for document text across regions.",
    },
    questions: [
      {
        id: "m13-l01-q1",
        lessonId: "m13-l01",
        conceptId: "m13-c1",
        type: "scenario",
        prompt:
          "A key is replicated on three nodes A, B, and C. A network partition isolates A from B and C. A client can reach A, and A still accepts a write to the key. Which statement best describes CAP's constraint for this write?",
        scenario:
          "The product requires linearizable reads and writes for this key, and the team is debating whether the node on A's side should accept the write.",
        options: [
          {
            id: "a",
            text: "The system has permanently sacrificed either consistency or availability; CAP says it must choose two of the three properties.",
          },
          {
            id: "b",
            text: "For this partitioned write, node A can either refuse it (unavailable on that side, but not violating linearizability) or accept it locally (available, but it cannot be linearizable with the majority side until they reconnect).",
          },
          {
            id: "c",
            text: "Because the majority side B and C can still communicate, the store remains both available and linearizable under CAP.",
          },
          {
            id: "d",
            text: "CAP requires the store to stay available during a partition as long as any single node is running.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "CAP is a statement about a partitioned operation. A cannot coordinate with B and C, so it cannot order the write with respect to reads served by the majority side. Accepting the write keeps A available but breaks linearizability; refusing it preserves linearizability and makes that key unavailable on A's side. The choice is per operation and can change when the partition heals.",
          concept:
            "During a partition a store must choose availability or consistency (linearizability) for the partitioned operation. Partition tolerance is not optional, and the constraint does not say a system must make one permanent global choice.",
          production:
            "Real stores often let each key or query choose: leader-based systems refuse writes on the minority side, while Dynamo-style systems may accept them and reconcile later according to the configured consistency level.",
          interview:
            "Avoid reciting pick two of three. Say what the store does during a partition, for which operations, and what it gives up when the network is healthy (latency versus consistency).",
          options: {
            a: "CAP is not a permanent menu of two out of three. Partitions are a network fact, and the availability-versus-consistency choice applies to the partitioned operation for as long as it lasts.",
            b: "Correct. A can refuse the write to avoid diverging from the majority, or accept it and give up linearizability for that write until the partition heals.",
            c: "B and C are fine, but A is not: a write accepted by A cannot be ordered with the majority. A system is not linearizable if one side serves operations that conflict with the other.",
            d: "CAP expressly rules out guaranteed availability and linearizability together during a partition; being reachable is not the same as being consistent.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m13-l01-q2",
        lessonId: "m13-l01",
        conceptId: "m13-c1",
        type: "multi",
        prompt: "Which statements about consistency models are accurate? Select all that apply.",
        options: [
          {
            id: "a",
            text: "Linearizability requires each operation to appear to take effect atomically at some point between its invocation and response, respecting real-time order.",
          },
          {
            id: "b",
            text: "Causal consistency guarantees that operations related by happens-before are seen in the same order by all nodes, while concurrent writes may be ordered differently on different nodes.",
          },
          {
            id: "c",
            text: "Eventual consistency guarantees that every read returns a value that is at most one second stale.",
          },
          {
            id: "d",
            text: "Read-your-writes is a session guarantee that can be provided by routing a user's reads to the primary or to a replica caught up to that user's last write, without global coordination.",
          },
        ],
        correct: ["a", "b", "d"],
        explanation: {
          correct:
            "Linearizability is the strong single-copy illusion that respects real time. Causal consistency preserves happens-before, so a reply never appears before the comment it answers, but concurrent writes can be seen in different orders at different nodes. Read-your-writes is a session guarantee and is commonly implemented with primary reads or write-position tokens rather than global coordination.",
          concept:
            "Consistency models are guarantees about visibility and ordering. Stronger models rule out more anomalies and usually cost more coordination or latency; weaker models need application-level reasoning about what anomalies are acceptable.",
          production:
            "Products mix models: a user's own profile edits need read-your-writes, a comment thread needs causality, a like counter can be eventually consistent, and a username claim or payment needs linearizable conditional writes.",
          interview:
            "Interviewers look for the ability to pick different models for different features and to say what anomaly each choice allows, not just to define the words.",
          options: {
            a: "Correct. This is the definition of linearizability: a single atomic point of effect within the operation's real-time interval.",
            b: "Correct. Causal consistency orders only causally related operations; concurrent writes may be ordered differently on different replicas.",
            c: "Wrong. Eventual consistency promises only eventual convergence if updates stop. Without extra mechanisms or assumptions there is no bound on staleness.",
            d: "Correct. Session guarantees bind only one user's session and are cheap because they avoid global agreement.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m13-l01-q3",
        lessonId: "m13-l01",
        conceptId: "m13-c2",
        type: "scenario",
        prompt:
          "A Dynamo-style store keeps N = 5 replicas of each key. A client writes version 7 with W = 3, and the write succeeds on replicas 1, 2, and 3. A later read contacts R replicas and picks the newest version among the replies. What is the smallest R that guarantees the read can see version 7, and which assumption makes that guarantee valid?",
        options: [
          { id: "a", text: "R = 1, because at least one replica always holds the latest write." },
          { id: "b", text: "R = 2, because 2 + 3 = 5 covers all five replicas." },
          { id: "c", text: "R = 3, because 3 + 3 > 5; it assumes the read uses three of the same five replicas, picks the newest version among replies, and the acknowledged write really landed on those three replicas." },
          { id: "d", text: "R = 5, because a read must contact every replica to be certain of seeing the latest version." },
        ],
        correct: ["c"],
        explanation: {
          correct:
            "With W = 3 and N = 5, a read quorum must satisfy R + 3 > 5, so R must be at least 3. Any set of three replicas intersects the write set of three in at least one replica, and because the reader chooses the newest version it sees version 7 or later. The guarantee depends on using the same five replicas, the write actually having been acknowledged by its three replicas, and the reader being able to identify the newest version; sloppy quorums with hinted handoff or a last-write-wins clock rule can break it.",
          concept:
            "R + W > N guarantees quorum intersection, not full linearizability. The guarantee is only as good as the membership, acknowledgement, version-ordering, and repair assumptions behind it.",
          production:
            "Systems with tunable quorums let you pick R and W per query, for example QUORUM reads and writes for user data and ONE for logs. They also use read repair and anti-entropy to bring lagging replicas up to date.",
          interview:
            "Derive the inequality on the spot, then volunteer the assumptions. That shows you understand quorums as an engineering mechanism rather than a formula to memorise.",
          options: {
            a: "R = 1 can land on replica 4 or 5, which did not receive version 7, so it may return stale data.",
            b: "With R = 2 and W = 3 on five replicas, a read set of two can be exactly the two replicas that missed the write; 2 + 3 is not greater than 5.",
            c: "Correct. R = 3 gives 3 + 3 > 5, so read and write quorums overlap, subject to the assumptions about membership, version choice, and a completed write.",
            d: "Reading all five replicas works but is not the minimum; R = 3 already guarantees overlap with any write quorum of three.",
          },
        },
        difficulty: 3,
        position: 3,
      },
      {
        id: "m13-l01-q4",
        lessonId: "m13-l01",
        conceptId: "m13-c2",
        type: "mcq",
        prompt: "A Raft cluster must keep accepting writes when any two voting nodes fail simultaneously. What is the minimum number of voting nodes, and why?",
        options: [
          { id: "a", text: "3 voting nodes, because a three-node cluster keeps working after any single failure." },
          { id: "b", text: "4 voting nodes, because two failures leave two nodes to continue as a majority." },
          { id: "c", text: "5 voting nodes, because two failures leave three nodes, which is a majority of five, and any two majorities of five overlap in at least one node." },
          { id: "d", text: "7 voting nodes, because tolerating failures requires the largest odd cluster available." },
        ],
        correct: ["c"],
        explanation: {
          correct:
            "A majority of five is three. If any two of five nodes fail, three remain and can elect a leader and commit entries. Five is minimal: with four nodes, a majority is three, so two failures leave only two and the cluster cannot make progress. Tolerating f crash failures requires 2f + 1 nodes, here 2(2) + 1 = 5. Seven nodes would tolerate three failures but is not the minimum.",
          concept:
            "Consensus needs a majority quorum for elections and commits. Any two majorities in the same cluster intersect, which is what prevents two leaders from committing conflicting entries in the same term.",
          production:
            "Place the five voting members across failure domains (for example 2-2-1 across three zones) so losing one zone never removes more than two. Adding non-voting learners improves read capacity without increasing quorum cost.",
          interview:
            "State the formula 2f + 1, then test it on the boundary: four nodes tolerate only one failure because two is not a majority of four.",
          options: {
            a: "Three nodes tolerate only one failure; two failures leave one node, which is not a majority of three.",
            b: "Four nodes have a majority of three, so two failures leave only two and no quorum can be formed.",
            c: "Correct. 2f + 1 = 5 for f = 2; three survivors form a majority, and any two majorities of five overlap.",
            d: "Seven nodes would tolerate three failures, but the question asks for the minimum that tolerates two.",
          },
        },
        difficulty: 2,
        position: 4,
      },
      {
        id: "m13-l01-q5",
        lessonId: "m13-l01",
        conceptId: "m13-c3",
        type: "short",
        prompt:
          "A service uses a leader lease so only one node runs a nightly billing job. Each leader stores the lease's expiry as a wall-clock timestamp 30 seconds in the future and checks the wall clock before each batch. NTP adjusts the leader's clock backward by two minutes during the run; the check still shows time remaining, so it continues, while the standby's clock passes the expiry and it takes over the job. What went wrong, and how should leadership and the billing writes be protected?",
        rubric: [
          {
            id: "m13-l01-q5-r1",
            label: "Identifies wall-clock steps and recommends monotonic time for local elapsed lease checks",
            keywords: [
              ["wall clock", "wall-clock", "ntp", "jump", "step", "backward"],
              ["monotonic", "elapsed"],
            ],
          },
          {
            id: "m13-l01-q5-r2",
            label: "Recognises that leases rely on bounded drift and a paused or delayed leader can still act after expiry",
            keywords: [
              ["drift", "bound", "pause", "paused", "gc", "delay", "resume", "partition"],
              ["expire", "expiry", "stale", "after", "still"],
            ],
          },
          {
            id: "m13-l01-q5-r3",
            label: "Has a new leader obtain a higher fencing token or term from consensus or a quorum",
            keywords: [
              ["fencing", "token", "term", "epoch"],
              ["new leader", "standby", "higher", "increas", "monotonic", "consensus", "quorum"],
            ],
          },
          {
            id: "m13-l01-q5-r4",
            label: "Billing storage or payment resource must check the token and reject writes from an older holder",
            keywords: [
              ["reject", "refuse", "check", "fence"],
              ["storage", "database", "billing", "write", "resource"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "The lease was measured with a wall clock, which NTP stepped backward, so the old leader believed it still held the lease after the real 30 seconds had passed. Switching to a monotonic clock fixes clock steps on one host, but a lease is still only a time bound: a paused or delayed leader can wake up after expiry. Leadership should be granted by a quorum-based system that issues a strictly increasing fencing token or term to each new leader. Every billing write must carry that token, and the billing database or payment resource must reject any write whose token is lower than the highest it has already accepted. Batches should also be idempotent by billing period so a stale or retried leader cannot double-charge.",
          concept:
            "Lease timing depends on clock and delay assumptions that real systems violate. Monotonic clocks protect local elapsed-time measurement, while fencing tokens protect shared resources from any stale holder regardless of why it still thinks it is leader.",
          production:
            "In practice, leases are renewed through etcd, ZooKeeper, or Consul sessions, and the fencing token is usually the consensus term, a lock version, or a transaction ID stored with each write and enforced by the database (for example a conditional update on the highest token).",
          interview:
            "Saying just use a lease with a timeout is incomplete. The follow-up is always: what happens when the old holder pauses and wakes up? Fencing tokens are the expected answer.",
        },
        difficulty: 3,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Explain CAP and quorum reads and writes to an engineer who keeps saying 'pick two of three'. Cover what CAP actually constrains, what quorums do and do not guarantee, and where consensus fits.",
      audience: "A senior backend engineer preparing for system design interviews.",
      rubric: [
        {
          id: "m13-tb-r1",
          label: "Explains CAP as a partitioned-operation choice between availability and linearizability, rejecting pick two of three",
          keywords: [
            ["partition"],
            ["availability", "available"],
            ["consistency", "consistent", "linearizab"],
            ["not optional", "misleading", "pick two", "pick 2", "two of three", "fact", "cannot choose", "not a choice"],
          ],
        },
        {
          id: "m13-tb-r2",
          label: "Notes the no-partition latency vs consistency trade-off (PACELC)",
          keywords: [
            ["latency"],
            ["without a partition", "no partition", "healthy", "pacelc", "even when", "else"],
          ],
        },
        {
          id: "m13-tb-r3",
          label: "Explains R + W > N quorum overlap and at least one assumption behind it",
          keywords: [
            ["r + w", "r+w", "quorum"],
            ["overlap", "intersect"],
            ["assumption", "assumes", "sloppy", "newest version", "completed write", "linearizab"],
          ],
        },
        {
          id: "m13-tb-r4",
          label: "Explains majority quorum / 2f + 1 and that consensus is costly and limited",
          keywords: [
            ["majority", "2f+1", "2f + 1", "quorum"],
            ["consensus", "raft", "paxos"],
            ["expensive", "round trip", "metadata", "costly", "not every", "only", "cure"],
          ],
        },
      ],
      sampleAnswer:
        "CAP is often summarized as pick two of three, which is misleading. Partition tolerance is not optional: networks drop messages and split groups of nodes, and you cannot make a network reliable by choosing CP or CA. The real statement is about what a data store does during a partition. When two sides cannot talk, any operation that needs coordination across both sides must either refuse to answer, which gives up availability, or answer using only local data, which gives up linearizability, the strong consistency C in CAP. A system can make this choice per key and per operation, and when the network is healthy the trade-off does not disappear; it becomes latency versus consistency, which PACELC describes.\n\nQuorums give a tunable middle ground. With N replicas, if a write is acknowledged by W replicas and a read contacts R replicas, then R + W > N means every read quorum overlaps every write quorum in at least one replica that has seen the latest completed write. For example, five replicas with write and read quorums of three guarantee overlap. But this assumes the write actually succeeded on those replicas, the read uses the same replica set and picks the newest version among replies, and no sloppy handoff lets the sets miss each other; overlap alone does not give linearizability for read-modify-write operations.\n\nConsensus is the general tool for agreeing on a single order of events, used by systems such as Raft and Paxos for leader election, configuration, and metadata. It needs a majority quorum, so tolerating f failed nodes requires 2f+1 nodes: with five nodes, any two can fail and three still form a majority. Consensus is expensive because every decision needs round trips to a majority, so it is reserved for critical metadata, not every user write, and it still cannot make a partitioned minority available or fix a bad application-level conflict rule.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Distributed systems face partial failure: timeouts cannot distinguish a dead node from a slow or partitioned one, so certainty must be replaced by explicit assumptions and safety mechanisms.",
        "Consistency models range from linearizable to eventual; pick the weakest model each feature can tolerate, and read CAP as a partitioned-operation choice between availability and linearizability rather than pick two of three.",
        "R + W > N makes quorums overlap under stated assumptions, while consensus needs a majority (2f + 1 nodes for f failures), orders leadership by terms, and is too costly for every write.",
        "Wall clocks jump and drift, so measure elapsed time with monotonic clocks, order events with logical clocks, and make leases safe with strictly increasing fencing tokens that storage enforces.",
      ],
      interviewLine:
        "Under a partition a store chooses availability or linearizability for the partitioned operation; I use quorums and consensus only where their assumptions hold, and I never let a stale leader write without a fencing token.",
      furtherReading: [
        {
          title: "Consistency Models",
          publisher: "Jepsen (Kyle Kingsbury)",
          url: "https://jepsen.io/consistency/models",
          verifiedOn: "2026-12-25",
        },
        {
          title: "In Search of an Understandable Consensus Algorithm (Raft)",
          publisher: "Raft project (Stanford University)",
          url: "https://raft.github.io/raft.pdf",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Time, Clocks, and the Ordering of Events in a Distributed System",
          publisher: "Leslie Lamport",
          url: "https://lamport.azurewebsites.net/pubs/time-clocks.pdf",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m14-l01",
    moduleId: "m14",
    position: 4,
    title: "Queues and Asynchronous Processing",
    objective:
      "Decouple requests from slow work with queues or logs, choose sensible delivery and ordering semantics, handle retries, poison messages, and dead-letter queues, and publish events reliably with a transactional outbox.",
    estimatedMinutes: 45,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m14-c1",
        moduleId: "m14",
        lessonId: "m14-l01",
        name: "Synchronous vs asynchronous, queues vs logs",
        summary:
          "Asynchronous processing persists a message before doing slow work. Queues distribute tasks among competing consumers; partitioned logs retain an ordered history that independent consumer groups can read, replay, and scale across partitions.",
        keyIdeas: [
          "A synchronous call makes the caller wait and inherit the callee's latency and failures; asynchronous processing records a message durably, responds, and lets a worker finish later.",
          "A message queue such as RabbitMQ routes messages through exchanges and bindings to queues and delivers each message to one competing consumer, removing it after acknowledgement; it suits task distribution and flexible routing.",
          "A partitioned log such as Kafka appends records to partitions, retains them for a configured window, and lets each consumer group track its own offset, so multiple groups read the same events independently and can replay them.",
          "A log guarantees order only within a partition, so events that must stay ordered need the same key (for example order_id) to land in the same partition; partition count also caps consumer parallelism.",
        ],
        recall: {
          prompt:
            "Compare a message queue such as RabbitMQ with a partitioned log such as Kafka. Which would you choose when every event must be read by three independent services and replayed after a bug fix, and why?",
          rubric: [
            {
              id: "m14-c1-r1",
              label: "Explains queue semantics: one consumer per message, removal or ack, work distribution",
              keywords: [["queue"], ["one consumer", "single consumer", "competing consumer", "removed", "acknowledg", "ack"]],
            },
            {
              id: "m14-c1-r2",
              label: "Explains log semantics: append-only, retained, offsets per consumer group",
              keywords: [["log", "kafka", "stream"], ["offset", "consumer group", "retain", "append-only", "append only"]],
            },
            {
              id: "m14-c1-r3",
              label: "Chooses a log for independent multi-service consumption and replay",
              keywords: [["log", "kafka"], ["replay", "reprocess", "reread", "independent", "consumer group"]],
            },
            {
              id: "m14-c1-r4",
              label: "Notes ordering is per partition and depends on the message key",
              keywords: [["partition"], ["key", "order id", "order_id", "same partition", "per partition", "within a partition"]],
            },
          ],
        },
      },
      {
        id: "m14-c2",
        moduleId: "m14",
        lessonId: "m14-l01",
        name: "Delivery semantics, retries, and poison messages",
        summary:
          "At-least-once delivery plus idempotent consumers yields effectively-once outcomes. Retries need limits, backoff, and jitter, and messages that can never succeed belong in a monitored dead-letter queue.",
        keyIdeas: [
          "At-most-once may lose messages but never duplicates; at-least-once never loses acknowledged work but may duplicate; exactly-once transport delivery is impossible in general because an acknowledgement can be lost after the work succeeds.",
          "Effectively-once processing comes from at-least-once delivery plus idempotent consumers that record a de-duplication key atomically with the side effect.",
          "Kafka's idempotent producer removes duplicates from producer retries within a session, and Kafka transactions make Kafka-to-Kafka read-process-write atomic when offsets are committed in the transaction; neither makes an arbitrary external API call happen once end to end.",
          "Retry transient errors with capped exponential backoff and jitter; stop after a limit; route permanent or poison messages to a dead-letter queue with payload, error, attempt count, and alerts.",
          "Retrying inside a partition blocks later messages for that key; choose explicitly between blocking the key, delayed retry topics, or parking the key, and expect duplicates on any redelivery.",
        ],
        recall: {
          prompt:
            "Define at-most-once, at-least-once, and effectively-once processing. Why is exactly-once delivery not a guarantee a broker can give end to end, and how do you make a consumer safe under at-least-once delivery?",
          rubric: [
            {
              id: "m14-c2-r1",
              label: "Distinguishes at-most-once, at-least-once, and effectively-once",
              keywords: [["at-most-once", "at most once"], ["at-least-once", "at least once"], ["effectively-once", "effectively once", "idempoten"]],
            },
            {
              id: "m14-c2-r2",
              label: "Explains why duplicate or lost processing is unavoidable after a crash or lost acknowledgement",
              keywords: [["acknowledg", "ack"], ["crash", "lost", "duplicate", "cannot tell", "ambiguous", "redeliver"]],
            },
            {
              id: "m14-c2-r3",
              label: "Prescribes idempotent or de-duplicated consumer keyed by event ID",
              keywords: [["idempoten", "dedup", "de-dupe", "de-duplication", "unique"], ["event id", "message id", "key", "table", "constraint"]],
            },
            {
              id: "m14-c2-r4",
              label: "Limits the scope of broker exactly-once features and adds dead-letter handling",
              keywords: [["kafka", "broker", "transaction"], ["external", "not end to end", "not end-to-end", "only", "scope", "limit"]],
            },
          ],
        },
      },
      {
        id: "m14-c3",
        moduleId: "m14",
        lessonId: "m14-l01",
        name: "Transactional outbox and reliable publishing",
        summary:
          "Databases and brokers are separate systems, so direct dual writes can lose or invent events. The outbox pattern commits the event with the state change and relays it at least once, leaving de-duplication to consumers.",
        keyIdeas: [
          "A dual write (commit to the database, then publish to the broker, or the reverse) can fail between the two operations: the first order loses events, the second emits events for transactions that never committed.",
          "The transactional outbox inserts the event into an outbox table inside the same local database transaction as the business change, so the event exists if and only if the change commits.",
          "A relay process publishes outbox rows, either by polling unprocessed rows in order or by reading the database log with change data capture (for example Debezium); it publishes at least once and can repeat after a crash.",
          "Because publishing is at least once, consumers must de-duplicate by event ID, and ordering for one aggregate requires publishing its events in commit order to the same partition.",
        ],
        recall: {
          prompt:
            "What can go wrong if a service writes an order to its database and then publishes OrderPlaced to a broker? Explain how the transactional outbox fixes it and what consumers must still do.",
          rubric: [
            {
              id: "m14-c3-r1",
              label: "Describes the dual-write gap in either order (lost event or phantom event)",
              keywords: [["database", "db", "commit"], ["publish", "broker", "queue", "event"], ["crash", "lost", "phantom", "never", "rollback", "fail"]],
            },
            {
              id: "m14-c3-r2",
              label: "Writes the event to an outbox table in the same local transaction",
              keywords: [["outbox"], ["same transaction", "same local transaction", "same database transaction", "same local database transaction", "atomic"]],
            },
            {
              id: "m14-c3-r3",
              label: "A relay or CDC process publishes after commit, at least once",
              keywords: [["relay", "poller", "poll", "cdc", "debezium", "change data capture"], ["at least once", "at-least-once", "after commit", "publish"]],
            },
            {
              id: "m14-c3-r4",
              label: "Consumers de-duplicate by event ID because publishing may repeat",
              keywords: [["dedup", "de-dupe", "de-duplication", "idempoten", "unique"], ["consumer", "event id", "duplicate", "twice"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m05-l01", "m09-l01", "m11-l01"],
    problem: {
      title: "The order confirmed twice",
      scenario:
        "Checkout writes an order row to PostgreSQL and then publishes an OrderPlaced message to RabbitMQ. After a deploy, a worker crashes after committing four orders but before publishing any messages, so those customers are charged but their orders are never fulfilled. An engineer proposes publishing to RabbitMQ first and writing the database row second; the next release produces three confirmation emails for orders that were rolled back after a failed inventory check.",
      prediction: {
        prompt: "Which pattern makes event publication consistent with the database transaction without relying on a two-phase commit between PostgreSQL and RabbitMQ?",
        options: [
          { id: "a", text: "Enable the broker's exactly-once producer mode so the publish and the database commit become one atomic operation." },
          { id: "b", text: "Use a transactional outbox: write the order and an outbox event row in one local database transaction, then let a relay or change-data-capture process publish outbox rows to the broker at least once." },
          { id: "c", text: "Publish first and catch any database error so the message can be deleted from the queue afterwards." },
          { id: "d", text: "Retry the publish three times in the request handler before returning success." },
        ],
        correctIds: ["b"],
        explanation:
          "The database and the broker are two systems with two independent commit points, so any direct dual write has a gap. The outbox removes the gap inside the database transaction; a separate relay then publishes from the committed outbox, possibly more than once, and consumers de-duplicate. Broker exactly-once modes do not span an external database transaction, deleting a published message that another consumer may already have processed is unreliable, and retrying in the handler still fails if the process dies before or after the publish.",
      },
    },
    concept: {
      heading: "Decouple the request from the work",
      plain:
        "A synchronous request does everything before responding: validate, write the database, charge the card, send the email, update analytics. It is simple to reason about, and it makes the caller's latency and success depend on every downstream system. If the email provider takes eight seconds or is down, checkout either takes eight seconds or fails. Asynchronous processing inserts a durable buffer: the request records a message or task, returns once that record is safe, and a worker does the slow or unreliable part later. The caller is decoupled from the worker in time, the system absorbs bursts by letting a backlog form, and failures can be retried without holding a user's request open.\n\nAsynchrony is not free. The user waits for eventual completion rather than an immediate result, so the product needs pending states, status polling, or notifications. Messages can be delivered twice, so handlers must be idempotent. Work for one entity can be processed out of order, so ordering must be designed through keys and partitions. And the broker becomes another critical component to operate, monitor, and back up.\n\nTwo families of tools dominate. Message queues such as RabbitMQ route messages to queues and hand each message to one worker; they excel at distributing tasks and flexible routing. Logs such as Kafka keep an append-only, partitioned history; consumer groups read independently at their own offsets, which enables multiple subscribers and replay. Reliable systems combine either with retries, dead-letter queues, idempotent consumers, and the transactional outbox pattern for publishing events from a database.",
      analogy:
        "Think of a restaurant kitchen. A waiter who takes an order and stands at the stove until the dish is plated is synchronous: the dining room fills up, and one slow dish blocks the waiter. Writing the order on a ticket and clipping it to the rail is asynchronous: the waiter returns to guests immediately, and the kitchen works through tickets at its own pace. A work queue is a rail where each ticket is taken by one cook and discarded once done. A log is a numbered receipt roll: every station (grill, allergy checker, bookkeeper) reads the same roll at its own position and can re-read yesterday's roll to investigate a mistake. If a ticket is smudged so nobody can read it, pinning it back on the rail forever blocks that spot (a poison message); you move it to a dead-letter tray for the manager. And if a waiter writes the ticket but is interrupted before clipping it to the rail, the order is lost; the fix is to make writing the ticket and filing it one atomic act (the outbox).",
      definition:
        "Message queue: a broker structure that buffers messages and delivers each one to a single consumer for processing, typically removing it after acknowledgement. Event log (stream): an append-only, partitioned, retained sequence of records that multiple independent consumers read by tracking their own offsets. Consumer group: a set of consumers that cooperate to read a log's partitions, with each partition assigned to one member at a time. At-least-once delivery: messages are redelivered until acknowledged, so processing can happen more than once. Effectively-once processing: the observable result of each message being applied exactly once in effect, achieved through at-least-once delivery plus idempotent, de-duplicated consumers. Dead-letter queue (DLQ): a queue where messages that repeatedly fail processing are parked for inspection and replay. Transactional outbox: a table in the same database as the business data where events are inserted in the same transaction as the state change and then relayed to a broker.",
      example:
        "An online store accepts an order, writes the order and an OrderPlaced row to its outbox in one PostgreSQL transaction, and returns 201. A Debezium connector tails the database log and publishes outbox rows to a Kafka topic keyed by order_id, with 12 partitions and seven-day retention. The fulfilment consumer group (four workers), the email group (two workers), and the analytics group each track their own offsets. The email consumer records each processed event_id in a dedupe table in the same transaction that records the send, so a redelivered OrderPlaced event does not send a second confirmation. After five failed attempts with exponential backoff, an event moves to fulfilment.dlq, which pages the on-call engineer and can be replayed after the bug is fixed.",
      blocks: [
        {
          title: "Queues vs logs: choose by consumer model",
          body: "RabbitMQ is built around exchanges, bindings, and queues. Producers publish to an exchange, which routes each message to one or more queues using direct, topic, fanout, or header rules. Consumers on the same queue are competing consumers: each message goes to one of them, stays unacknowledged until acked (with a prefetch limit for fairness), and is removed after acknowledgement. Queues are ideal when each message is a task for one worker, when routing per message matters, or when you want delayed retries and per-message dead-lettering. Once acknowledged, the message is gone, so replay means re-publishing from another source. Kafka is a replicated, partitioned, append-only log. Producers append records to a partition chosen by key, brokers retain them regardless of consumption, and each consumer group tracks offsets per partition. Consumers pull at their own pace, several groups read the same data independently, and resetting an offset replays history within the retention window. Ordering is guaranteed only within a partition, and the number of partitions limits how many consumers in a group can work in parallel. Rule of thumb: many tasks for one worker, choose a queue; facts that many teams read, now or later, choose a log.",
        },
        {
          title: "Delivery semantics and what exactly-once really means",
          body: "At-most-once consumers acknowledge before processing, so a crash loses the message; it is acceptable for metrics that do not matter. At-least-once consumers acknowledge after processing, so a crash before the acknowledgement causes redelivery and possible duplicates. True exactly-once delivery cannot be guaranteed by any transport: if the consumer finishes the work and the acknowledgement is lost, the broker cannot know whether to redeliver. What production systems build is effectively-once processing. Kafka's idempotent producer assigns a producer ID and sequence numbers, so broker-side duplicates from producer retries within that session are discarded, and Kafka transactions can atomically write output records to multiple partitions and commit input offsets in the same transaction; consumers using read_committed then see each transactional output once. That solves Kafka-to-Kafka pipelines, not a card charge at an external provider. For side effects in another system, give every event a stable event_id, store it in a processed_events table with a unique constraint in the same database transaction as the side effect, and pass the same ID as the idempotency key to external APIs that support one. Size the dedupe store to cover your longest redelivery window, and handle the case where the same logical event is produced twice with different IDs by assigning deterministic event IDs.",
        },
        {
          title: "Retries, backoff, and dead-letter queues",
          body: "Classify failures before retrying. Transient errors (timeouts, connection resets, 503 responses, deadlocks) may succeed later; permanent errors (malformed JSON, missing required fields, a product that no longer exists) will fail every time. For transient errors, retry with capped exponential backoff and jitter so many workers do not retry in lockstep, and cap attempts. For RabbitMQ, do not requeue a failing message immediately in a tight loop: it can starve other messages and burn CPU. Publish it to a delayed retry queue with a TTL or use delayed-message features, incrementing an attempt header. For Kafka, either pause the partition and retry with backoff, or forward the record to retry topics with increasing delays; both preserve order per key at the cost of latency for that key. After the attempt limit, or immediately for permanent errors, publish to a dead-letter queue with the original payload, headers, error message, attempt count, and timestamp. A DLQ is a holding area, not a graveyard: alert on its depth and on the age of its oldest message, inspect and fix the cause, then replay. Silently dropping poison messages loses data; retrying them forever blocks the pipeline.",
        },
        {
          title: "The transactional outbox pattern",
          body: "The dual-write problem appears whenever one business action must change a database and notify another system. Commit the database first and the publish fails: the change happened but nobody knows. Publish first and the transaction rolls back: consumers act on something that never existed. Two-phase commit across a database and a broker is rarely available and adds a fragile coordinator. The outbox pattern uses only a local transaction. In the same transaction that updates business state, the service inserts a row into an outbox table with a unique event ID, aggregate key, event type, payload, and creation time. Nothing is published during the transaction. A separate relay either polls the outbox for rows not yet published (ordering by an auto-incrementing ID and marking them sent) or, better for write-heavy tables, uses change data capture such as Debezium to tail the database log and publish each inserted row. Publishing happens after commit, at least once: if the relay crashes after the broker accepts a message but before it marks the row, it publishes again. That is acceptable because consumers are idempotent. To keep per-order ordering, publish rows in outbox ID order and key each event by the aggregate ID so all events for one order share a partition. Finally, purge published rows on a schedule, monitor outbox lag and relay health, and version event schemas so consumers can evolve independently.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "Reliable order processing from database commit to consumer",
        caption:
          "The outbox closes the gap between the database and the broker. Idempotent consumers close the gap between at-least-once delivery and correct side effects.",
        alt: "Pipeline diagram: a checkout database transaction writes the order and an outbox row atomically; a relay or change-data-capture connector publishes to a partitioned topic keyed by order ID; consumer groups process events with idempotent handlers; failures retry with backoff and land in a dead-letter queue after a limit.",
        steps: [
          { label: "Checkout transaction", detail: "Order row + outbox row commit atomically", tone: "good" },
          { label: "Relay or CDC", detail: "Polls the outbox or tails the database log; publishes at least once", tone: "accent" },
          { label: "Partitioned topic", detail: "Key = order_id; ordered within a partition; retained for replay", tone: "neutral" },
          { label: "Consumer group", detail: "Idempotent handler stores event_id with the side effect, then commits offset", tone: "good" },
          { label: "Retry, then DLQ", detail: "Backoff with jitter up to a limit; poison messages parked with context and alerts", tone: "warn" },
        ],
      },
    },
    interaction: {
      kind: "queue",
      preset: "orders",
      title: "Build a reliable order-processing pipeline",
      description:
        "Send orders through a broker to fulfilment workers. Inject worker crashes, duplicate deliveries, and a poison message, then add idempotent handlers, retries with backoff, and a dead-letter queue until every valid order is fulfilled once in effect.",
      objective:
        "Deliver every valid order event without losses or double side effects when workers crash or messages are redelivered, and park only truly unprocessable messages in the dead-letter queue.",
    },
    worked: {
      title: "Stop double-charging on redelivered refund events",
      scenario:
        "A refund worker consumes RefundRequested events from a topic with at-least-once delivery. For each event it calls a payment provider to issue a refund and then commits the offset. During a chaos test in which workers are killed at random, fourteen customers receive two refunds. The payment provider supports idempotency keys on its refund endpoint.",
      steps: [
        {
          decision:
            "Give every refund event a stable refund_id, pass it as the idempotency key to the payment provider, and insert the refund_id and the provider's response into a processed_events table in the same database transaction that records the refund.",
          why: "The duplicate occurs when a worker dies after the side effect but before the offset commit. The provider's idempotency key makes a repeated request return the original result instead of refunding again, and the local record lets the worker skip already-completed events without even calling the provider.",
          tradeoff: "An extra table with a unique index, a retention policy as long as the redelivery window, and dependence on the provider's idempotency guarantee.",
        },
        {
          decision:
            "Commit the database transaction first and the consumer offset second; never commit an offset before the side effect succeeds; bound in-flight messages per worker.",
          why: "Committing the offset first would turn the pipeline into at-most-once and lose refunds on a crash. Recording the dedupe key and committing the work before the offset means a crash can only cause a duplicate delivery, which the previous step absorbs. Bounded prefetch keeps one slow request from hoarding work and balances load across workers.",
          tradeoff: "Duplicates still arrive at the handler by design, so the dedupe path must be fast and tested; strict prefetch limits may reduce throughput per worker.",
        },
        {
          decision:
            "Retry only transient provider errors, using capped exponential backoff with jitter; after eight attempts move the event to a refunds dead-letter topic with the payload, error, attempt count, and trace ID; alert on DLQ depth and replay from a tool after fixing causes.",
          why: "Provider outages clear up, so backoff and retries recover automatically; a permanent error such as an invalid account will never succeed, and retrying it in place would block the partition. A DLQ preserves the event and context for triage and replay.",
          tradeoff: "Affected refunds wait longer before succeeding, and the team must staff and document DLQ triage and replay.",
        },
        {
          decision:
            "Key refund events by payment_id so all events for one payment share a partition, and process a partition with one consumer at a time; when an event needs a delayed retry, hold that key (pause the partition or use a retry topic piped back) rather than letting later events overtake it.",
          why: "Ordering in a log exists only per partition. If a RefundRequested is retried while a RefundCancelled for the same payment is processed first, the final state is wrong. Keeping one key on one partition and one in-order consumer prevents that.",
          tradeoff: "A hot payment key serialises work and delays everything behind it; the partition count caps total refund parallelism.",
        },
      ],
      takeaway:
        "Reliable processing needs three layers working together: at-least-once delivery, idempotent handlers keyed by stable IDs and recorded atomically with the effect, and bounded retries that separate transient failures from poison messages. Ordering and retries must be designed together per key.",
    },
    practice: {
      title: "Design an asynchronous order pipeline for a flash sale",
      prompt:
        "A retailer's checkout currently writes orders to PostgreSQL and then synchronously calls fulfilment, email, and loyalty services. During flash sales checkout times out and orders are left half-completed. Design an asynchronous pipeline: choose queue versus log and justify it; decide the event key and partition count logic; specify delivery semantics and how each consumer achieves correct effects (fulfilment must never reserve stock or ship twice; email should not send duplicates; analytics tolerates duplicates); describe retries, backoff, DLQ handling, and how events are published reliably using an outbox; and explain how you would replay events after a consumer bug. State one user-visible cost of moving to async and how you would handle it.",
      hints: [
        "The three consumers need the same order event independently, and you want replay after bugs. That points to a retained, partitioned log with separate consumer groups rather than a single work queue.",
        "Duplicate safety is a property of each consumer, not the broker. Ask what stable ID each handler can use as an idempotency key and what must be committed atomically with the effect.",
        "Ordering is per partition: choose a key that keeps one order's events together (order_id), and think about what a hot key or a poison message does to everything behind it.",
      ],
      checklist: [
        "Chooses a partitioned log for independent consumer groups and explains ordering per partition via a key such as order_id",
        "Uses a transactional outbox written in the same database transaction as the order, relayed by polling or CDC with at-least-once publishing",
        "Makes fulfilment idempotent with a stable key stored atomically with the side effect and passes an idempotency key to external services",
        "Defines bounded retries with exponential backoff and jitter, error classification, and a monitored, replayable DLQ",
        "Addresses replay after a consumer bug (offset reset or new consumer group), retention, and one user-visible cost of async such as pending status",
      ],
      modelAnswer:
        "I would use a partitioned log such as Kafka rather than a single work queue. Fulfilment, email, and loyalty each need every OrderPlaced event independently, and the team wants to replay events after bugs, so a retained topic with one consumer group per service is the natural fit. The topic has, say, 24 partitions (enough to cover peak consumer count with headroom; more partitions can be added later, though that changes key-to-partition mapping). Events are keyed by order_id, so OrderPlaced, OrderCancelled, and OrderRefunded for one order land in the same partition and are processed in order by one consumer within each group. Consumer count per group is at most the partition count. If one order becomes a hot key, only that key serialises; overall throughput still scales across partitions. A separate dead-letter topic receives parked records.\n\nPublishing is reliable through the transactional outbox. Checkout writes the order row and an outbox row (event_id, aggregate_id, type, payload, created_at) in one PostgreSQL transaction and returns 201 Created with status pending. A relay polls the outbox in ID order, publishes batches to Kafka keyed by order_id, and marks rows published only after broker acknowledgement; alternatively Debezium tails the database log and publishes each inserted row. Either way publishing is at-least-once, so a crash can produce a duplicate event with the same event_id. Checkout never calls the three downstream services directly, and if the outbox relay lags, an alert fires on the age of the oldest unpublished row.\n\nConsumers are idempotent. Fulfilment reserves stock using a reservation key derived from order_id and event_id, records that key in a processed_events table with a unique constraint in the same database transaction as the reservation, and passes the same key to the warehouse API; a redelivered event hits the unique constraint and is skipped. Email stores event_id in a sent_emails table with a unique constraint before or atomically with queueing the email, so duplicate deliveries do not send twice. Loyalty and analytics can also store event_id for convenience, but analytics tolerates duplicates because the model does not require them to be removed. Transient failures (timeouts, 503s) retry with capped exponential backoff and jitter, using retry topics with increasing delay, capped at, say, six attempts over about an hour; permanent failures (bad schema, unknown product) go straight to the service's dead-letter topic with the payload, error, attempt count, and trace ID. Alerts fire on DLQ depth and age, and the DLQ has a replay tool. Because retries can let a later event for the same order overtake a failed one, fulfilment either keeps the partition paused while retrying that key or routes the key's subsequent events to a per-key holding path; I would accept head-of-line blocking for a single order as the simpler, order-preserving default.\n\nReplay after a consumer bug works because Kafka retains events for, say, 14 days: stop the consumer group, deploy the fixed code, reset offsets to a timestamp or event ID, and reprocess. Because handlers are idempotent, replaying events that were already processed is safe. If the old code wrote wrong data rather than skipping work, replay must be paired with a repair step, so I keep consumers' processed_events keys and a version column so a new handler version can re-run. The user-visible cost is that checkout no longer confirms fulfilment synchronously: customers see 'pending' briefly, and a downstream outage delays confirmation instead of failing checkout. I would expose order status through the API and push a confirmation notification when fulfilment completes, so the UX matches the new asynchronous reality.",
    },
    questions: [
      {
        id: "m14-l01-q1",
        lessonId: "m14-l01",
        conceptId: "m14-c1",
        type: "scenario",
        prompt:
          "A payments team publishes an OrderPlaced event. Fraud detection, email receipts, and a new recommendation model must each process every event independently, and the recommendation team wants to reprocess the last seven days of events after a model change. Which broker model fits best?",
        options: [
          { id: "a", text: "A classic work queue with competing consumers, because each message should be handled by exactly one worker and then removed." },
          { id: "b", text: "A partitioned append-only log with at least seven days of retention and a separate consumer group with its own offsets for each team." },
          { id: "c", text: "In-memory pub/sub without persistence, because fan-out is the only requirement." },
          { id: "d", text: "A nightly cron job that scans the orders table, because logs cannot be reread once consumed." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "A retained, partitioned log lets several consumer groups read the same events independently, each at its own offset, and lets the recommendation group reset offsets to reprocess up to the retention window. Keying events by order_id keeps per-order order within a partition.",
          concept:
            "Queues distribute each message to one competing consumer and remove it after acknowledgement, which is ideal for tasks. Logs retain records and separate consumption from retention, which is ideal for events with multiple independent readers and replay needs.",
          production:
            "Retention is a cost and compliance decision: seven days of a high-volume topic can be terabytes. Many teams keep a short retention in the broker and a long-term copy in object storage or a warehouse for older replays.",
          interview:
            "State the consumer model first (one worker per task versus many independent readers), then pick the tool and mention ordering per partition and retention.",
          options: {
            a: "A work queue delivers each message to only one of the three teams and deletes it after acknowledgement, so the others miss it and nothing can be replayed.",
            b: "Correct. A partitioned log retains events, gives each team its own consumer group and offsets, and supports replay within the retention window.",
            c: "In-memory pub/sub loses events on restart or when a subscriber is offline; it cannot satisfy durability, independent consumption, or replay.",
            d: "Scanning the orders table may rebuild state, but it couples every consumer to the database schema, misses events that are not order rows, and does not use the event history the teams need. Logs can be reread by resetting offsets.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m14-l01-q2",
        lessonId: "m14-l01",
        conceptId: "m14-c2",
        type: "scenario",
        prompt:
          "A worker consumes ChargeCard messages with at-least-once delivery. It calls a payment provider, receives a success response, and then crashes before acknowledging; the broker redelivers the message and the customer is charged twice. The provider supports idempotency keys. Which change makes the consumer effectively-once for this side effect?",
        options: [
          { id: "a", text: "Enable exactly-once delivery on the broker so the redelivery never happens." },
          { id: "b", text: "Send the acknowledgement before calling the provider so the message is never redelivered." },
          { id: "c", text: "Use the payment or order ID as an idempotency key on the provider request, record that key and the result in a database table in the same transaction that marks the message processed, and skip messages whose key is already recorded." },
          { id: "d", text: "Retry the provider call up to ten times and rely on the provider rejecting the second charge automatically." },
        ],
        correct: ["c"],
        explanation: {
          correct:
            "The duplicate happens because the side effect succeeded but the acknowledgement was lost. A stable idempotency key sent to the provider ensures a repeated request returns the original result rather than charging again, and storing the key atomically with the local record lets the consumer skip redeliveries before calling the provider. Together they give effectively-once behaviour.",
          concept:
            "Effectively-once processing is at-least-once delivery plus idempotent handlers and durable de-duplication. Broker-level exactly-once features cannot make an arbitrary external API call happen once unless that API participates in the same transactional scope.",
          production:
            "Measure the redelivery window so the dedupe table retains keys long enough; add a unique constraint on the key, and test crash points before the call, after the call, and after the local commit to prove each path is safe.",
          interview:
            "A candidate who says just enable exactly-once has not operated a queue that calls an external service. The expected pattern is an idempotency key plus atomic persistence of the processed marker.",
          options: {
            a: "Broker exactly-once semantics do not extend to an external payment provider; a crash between the charge and the acknowledgement still causes a retry that charges again.",
            b: "Acknowledging first makes delivery at-most-once: a crash before the call loses the charge entirely. Trading double charges for missed charges is not a fix.",
            c: "Correct. The provider's idempotency key prevents a second charge, and the atomic local de-duplication record lets the consumer skip events it already completed.",
            d: "Providers do not deduplicate charges unless you supply an idempotency key; plain retries are exactly what causes the second charge.",
          },
        },
        difficulty: 3,
        position: 2,
      },
      {
        id: "m14-l01-q3",
        lessonId: "m14-l01",
        conceptId: "m14-c2",
        type: "multi",
        prompt: "Which statements about exactly-once semantics, idempotency, and ordering in message systems are accurate? Select all that apply.",
        options: [
          {
            id: "a",
            text: "Kafka's idempotent producer prevents duplicate records caused by producer retries within a producer session, without business-level de-duplication for that specific failure.",
          },
          {
            id: "b",
            text: "Kafka transactions can atomically write output records and commit consumer offsets for a Kafka-to-Kafka read-process-write pipeline when consumers read committed data.",
          },
          {
            id: "c",
            text: "Enabling exactly-once on a broker guarantees that a consumer's call to an external payment API happens only once end to end.",
          },
          {
            id: "d",
            text: "Effectively-once processing is typically achieved with at-least-once delivery plus idempotent consumers that store a de-duplication key atomically with the side effect.",
          },
        ],
        correct: ["a", "b", "d"],
        explanation: {
          correct:
            "Kafka's idempotent producer deduplicates retried batches from the same producer session on the broker, and Kafka transactions extend atomicity to output records plus consumer offsets for Kafka-only pipelines. Neither protects a side effect in an external system. Across systems, effectively-once outcomes come from at-least-once delivery plus idempotent consumers and atomic dedupe keys.",
          concept:
            "Exactly-once is a property of a scoped mechanism (a producer session, a transaction over Kafka partitions and offsets), not a universal delivery guarantee. Always ask which systems are inside the scope.",
          production:
            "A producer restart creates a new producer session, so a business-level duplicate can still occur if the application resends after an ambiguous error; a stable business event ID with a unique constraint upstream or in the consumer covers that gap.",
          interview:
            "Precise scope earns points: say what Kafka's idempotent producer and transactions cover, then say what still requires consumer-side idempotency.",
          options: {
            a: "Correct. Within one producer session, sequence numbers let the broker discard batches that were resent after an ambiguous acknowledgement. A new producer session or an application-level resend still needs its own de-duplication.",
            b: "Correct. The transaction commits output records and the consumed offsets together, and read_committed consumers never see the output of an aborted transaction.",
            c: "Wrong. A broker cannot make an arbitrary external API call atomic with its own offsets, so a crash after the call and before the offset commit can still repeat the call.",
            d: "Correct. This is the standard end-to-end pattern: at-least-once delivery plus idempotent processing keyed by a stable event ID.",
          },
        },
        difficulty: 3,
        position: 3,
      },
      {
        id: "m14-l01-q4",
        lessonId: "m14-l01",
        conceptId: "m14-c3",
        type: "short",
        prompt:
          "An order service commits orders to PostgreSQL and then publishes to RabbitMQ. Sometimes the process crashes after the commit and before publishing, so paid orders are never fulfilled; an engineer proposes publishing first and then committing. Explain the dual-write problem, how a transactional outbox with a relay or CDC solves it, and what the consumer must still handle.",
        rubric: [
          {
            id: "m14-l01-q4-r1",
            label: "Names both failure orders: commit without publish loses the event, publish before commit emits an event for a rolled-back order",
            keywords: [
              ["commit", "database", "db"],
              ["publish", "broker", "event", "message"],
              ["crash", "fail", "lost", "phantom", "never", "rollback", "rolled back"],
            ],
          },
          {
            id: "m14-l01-q4-r2",
            label: "Writes the event to an outbox table in the same local database transaction",
            keywords: [
              ["outbox"],
              ["same transaction", "same local transaction", "same database transaction", "same local database transaction", "same db transaction", "atomically", "atomic"],
            ],
          },
          {
            id: "m14-l01-q4-r3",
            label: "A relay or CDC process publishes after commit, at least once, so duplicates are possible",
            keywords: [
              ["relay", "poll", "cdc", "debezium", "change data capture", "log"],
              ["at least once", "at-least-once", "duplicate", "twice", "again"],
            ],
          },
          {
            id: "m14-l01-q4-r4",
            label: "Consumers must de-duplicate or be idempotent using the event ID",
            keywords: [
              ["idempoten", "dedup", "de-dupe", "de-duplication", "duplicate", "event id", "unique"],
              ["consumer", "handler", "processing"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "Writing to PostgreSQL and publishing to RabbitMQ are two independent operations, so a crash can land between them: commit then crash before publish loses the event and the order is never fulfilled; publish then crash before commit (or a rolled-back transaction) emits an event for an order that does not exist. With the transactional outbox, the service inserts the order and an outbox row containing the event payload and a unique event ID in the same local database transaction, so either both commit or neither does. A relay process then reads unpublished outbox rows in order and publishes them to RabbitMQ, or a CDC connector such as Debezium tails the database log and publishes each new row. The relay marks rows sent only after the broker confirms, so a crash after publishing and before marking causes a duplicate publish. The consumer must therefore be idempotent: it records the event ID in a de-duplication table in the same transaction as the side effect, so a redelivered event is recognised and skipped. It should also tolerate events arriving out of order if the relay runs more than one publisher.",
          concept:
            "The outbox turns a distributed consistency problem into a local transaction plus an at-least-once relay. It guarantees that committed state changes eventually produce events, not that each event is published only once.",
          production:
            "A polling relay is simple but adds query load and latency; CDC is faster and lower-impact but adds a connector to operate and monitor. Either way, alert on outbox lag (oldest unpublished row age), purge published rows in batches, and keep event schemas versioned.",
          interview:
            "Describe the outbox in three beats: same transaction, relay or CDC, at-least-once plus idempotent consumer. Then mention ordering by aggregate key and outbox cleanup to show production awareness.",
        },
        difficulty: 3,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a junior engineer why 'exactly-once delivery' is not a checkbox you enable on a broker, and how you would design an order-processing pipeline that neither loses orders nor charges customers twice.",
      audience: "A junior backend engineer who has used a message queue but never reasoned about delivery guarantees.",
      rubric: [
        {
          id: "m14-tb-r1",
          label: "Distinguishes at-most-once and at-least-once and explains the acknowledgement ambiguity",
          keywords: [
            ["at-most-once", "at most once", "at-least-once", "at least once"],
            ["duplicate", "lost", "acknowledg", "crash", "ambigu", "impossible"],
          ],
        },
        {
          id: "m14-tb-r2",
          label: "Defines effectively-once as at-least-once plus idempotent, de-duplicated consumers",
          keywords: [
            ["effectively-once", "effectively once", "idempoten", "dedup", "de-dupe", "de-duplication", "unique key"],
            ["consumer", "processing", "side effect", "handler", "event id"],
          ],
        },
        {
          id: "m14-tb-r3",
          label: "Explains the transactional outbox and relay or CDC publishing",
          keywords: [
            ["outbox"],
            ["same transaction", "same local transaction", "same database transaction", "same local database transaction", "atomic", "transaction"],
            ["relay", "cdc", "debezium", "poll", "publish"],
          ],
        },
        {
          id: "m14-tb-r4",
          label: "Covers bounded retries with backoff, DLQ handling, and ordering by key or partition",
          keywords: [
            ["dlq", "dead-letter", "dead letter", "dead-letter queue"],
            ["retry", "retries", "backoff", "poison"],
            ["partition", "order id", "order_id", "key"],
          ],
        },
      ],
      sampleAnswer:
        "Exactly-once delivery is not a checkbox because of acknowledgements. If a consumer does its work and crashes before acknowledging, the broker must redeliver, because it cannot tell whether the work happened. If the broker never redelivers, a crash before the work would lose the message (at-most-once). If it redelivers until acknowledged, a message can be processed twice (at-least-once). Since the network can drop the acknowledgement, no transport can make delivery itself happen exactly once.\n\nWhat we can build is effectively-once processing: at-least-once delivery plus idempotent consumers. Every event carries a unique event ID. The consumer performs its side effect and records that event ID in a de-duplication table inside the same database transaction, so a duplicate delivery finds the ID and is skipped. For external APIs such as payments, the event ID or order ID is also sent as the provider's idempotency key. Kafka's idempotent producer and transactions remove duplicates in specific Kafka-to-Kafka paths, but they do not cover a call to an outside payment provider, so the consumer still has to be idempotent.\n\nPublishing is the other half. Writing to the database and then publishing to a broker are two separate operations that can fail between each other, so the service uses the transactional outbox: it writes the order and an outbox event row in the same local transaction, and a relay process or CDC connector publishes those rows to the broker at least once. Consumers de-duplicate, so an occasional repeated publish is harmless. Events are keyed by order ID so all events for one order land in the same partition and stay ordered, and retries use capped exponential backoff with jitter. Messages that keep failing because of bad data are retried a limited number of times and then sent to a dead-letter queue with context and an alert, so one poison message cannot block the pipeline forever. That combination, not a broker setting, is what prevents both lost orders and double charges.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Asynchronous processing decouples a request from slow or unreliable work by persisting a message first; the cost is eventual completion, duplicates, ordering concerns, and another component to operate.",
        "Queues distribute each message to one competing consumer; retained partitioned logs let independent consumer groups read the same events, replay them, and order only within a partition chosen by key.",
        "Exactly-once is not a universal transport guarantee: use at-least-once delivery, idempotent consumers with atomically stored de-duplication keys, and scoped broker features with known limits.",
        "Publish events reliably with a transactional outbox (same transaction, relay or CDC, at-least-once), and handle failures with classified retries, exponential backoff with jitter, and a monitored, replayable dead-letter queue.",
      ],
      interviewLine:
        "I design for at-least-once delivery with idempotent consumers, publish through a transactional outbox, and treat exactly-once as a scoped mechanism, not a broker setting that makes double charges disappear.",
      furtherReading: [
        {
          title: "Apache Kafka Documentation: Design and Message Delivery Semantics",
          publisher: "Apache Software Foundation",
          url: "https://kafka.apache.org/documentation/#semantics",
          verifiedOn: "2026-12-25",
        },
        {
          title: "RabbitMQ Reliability Guide",
          publisher: "Broadcom (RabbitMQ)",
          url: "https://www.rabbitmq.com/docs/reliability",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Transactional Outbox Pattern",
          publisher: "Amazon Web Services Prescriptive Guidance",
          url: "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m15-l01",
    moduleId: "m15",
    position: 5,
    title: "Reliability and Fault Tolerance",
    objective:
      "Remove single points of failure with redundancy across failure domains, contain slow dependencies using timeouts, jittered retries, circuit breakers, bulkheads, and load shedding, and plan tested recovery against explicit RPO and RTO targets.",
    estimatedMinutes: 45,
    difficulty: "advanced",
    kind: "standard",
    concepts: [
      {
        id: "m15-c1",
        moduleId: "m15",
        lessonId: "m15-l01",
        name: "Failure domains, redundancy, and failover",
        summary:
          "Redundancy only improves reliability when copies sit in independent failure domains and survivors can carry the load. Failover is active-passive or active-active, and failure handling ranges from full fault tolerance to deliberate graceful degradation.",
        keyIdeas: [
          "A single point of failure (SPOF) is any component whose loss makes the system or a critical function unavailable: one load balancer, one database primary, one zone, one shared dependency or credential.",
          "Redundancy helps only across independent failure domains (process, host, rack, zone, region) and against correlated failures such as one bad deploy or configuration pushed to every replica.",
          "Surviving capacity must carry the load: N+1 redundancy or active-active instances each running with headroom so remaining nodes can absorb traffic from failed peers.",
          "Fault tolerance keeps the service fully correct through failures using detection and automatic failover; graceful degradation deliberately drops non-essential features or serves read-only or stale responses to keep core functions working.",
          "Active-passive failover is simpler and keeps a single writer but leaves standby capacity idle and takes time to promote; active-active uses all capacity and fails over quickly but must resolve concurrent writes or partition ownership.",
        ],
        recall: {
          prompt:
            "A service runs three replicas in one rack. Explain why adding two more replicas in the same rack barely improves reliability, and contrast fault tolerance with graceful degradation.",
          rubric: [
            {
              id: "m15-c1-r1",
              label: "Explains failure domains and that replicas sharing a rack or zone fail together",
              keywords: [["failure domain", "rack", "same zone", "same rack", "correlated"], ["together", "all", "single", "one failure", "share"]],
            },
            {
              id: "m15-c1-r2",
              label: "Notes survivors must have capacity to absorb load (N+1 or headroom)",
              keywords: [["capacity", "load", "headroom", "n+1", "spare", "absorb"]],
            },
            {
              id: "m15-c1-r3",
              label: "Defines fault tolerance as continuing correct operation via redundancy and failover",
              keywords: [["fault tolerance", "fault-tolerant", "fault tolerant"], ["continue", "correct", "without", "seamless", "redundan", "failover"]],
            },
            {
              id: "m15-c1-r4",
              label: "Defines graceful degradation as reduced but useful functionality",
              keywords: [["degrad", "fallback", "read-only", "read only", "partial"], ["feature", "non-essential", "core", "reduced", "still", "continue"]],
            },
          ],
        },
      },
      {
        id: "m15-c2",
        moduleId: "m15",
        lessonId: "m15-l01",
        name: "Timeouts, retries, circuit breakers, bulkheads, and load shedding",
        summary:
          "Slow dependencies and retry amplification cause many outages. Deadlines, jittered bounded retries under a budget, circuit breakers, isolated resource pools, and early load shedding contain the damage.",
        keyIdeas: [
          "Every network call needs a timeout sized from the caller's latency budget and the dependency's normal latency; too high ties up threads and connections, too low produces false failures and duplicate work.",
          "Retry only transient failures of idempotent operations (or use idempotency keys), at one layer, with capped exponential backoff and jitter, a maximum attempt count, and a retry budget; three layers each retrying twice multiply one request into 27 calls.",
          "A circuit breaker is closed in normal operation, opens after a failure threshold to fail fast, and moves to half-open after a cool-down to admit limited trial calls; successes close it, failures reopen it.",
          "Bulkheads isolate thread pools, connection pools, or entire instances per dependency or tenant so one slow dependency or noisy neighbour cannot consume all shared resources.",
          "Load shedding rejects excess or low-priority requests early (429 or 503 with Retry-After) before work starts, keeping throughput healthy for accepted requests; rate limiting per client controls fairness, not just capacity.",
        ],
        recall: {
          prompt:
            "A dependency slows from 100 milliseconds to four seconds. Explain how timeouts, retries, circuit breakers, bulkheads, and load shedding each help contain the damage, and how retries can make it worse.",
          rubric: [
            {
              id: "m15-c2-r1",
              label: "Timeouts bound how long resources wait and should match the latency budget",
              keywords: [["timeout", "deadline"], ["thread", "connection", "wait", "bound", "budget", "hang"]],
            },
            {
              id: "m15-c2-r2",
              label: "Retries need backoff and jitter, limits, idempotency, and retry at one layer",
              keywords: [["retry", "retries"], ["backoff", "jitter", "budget", "idempoten", "limit", "cap"]],
            },
            {
              id: "m15-c2-r3",
              label: "Circuit breaker fails fast and probes recovery in half-open state",
              keywords: [["circuit breaker"], ["open", "fail fast", "fail-fast", "half-open", "half open"]],
            },
            {
              id: "m15-c2-r4",
              label: "Bulkheads isolate resources and load shedding rejects excess work early",
              keywords: [["bulkhead", "isolat", "pool"], ["shed", "reject", "429", "503", "low-priority", "low priority", "drop"]],
            },
          ],
        },
      },
      {
        id: "m15-c3",
        moduleId: "m15",
        lessonId: "m15-l01",
        name: "Recovery objectives, backups, and multi-region design",
        summary:
          "RPO bounds acceptable data loss and RTO bounds acceptable recovery time. Meeting them needs tested restores and an explicit choice between backup and restore, warm standby, and multi-region active-active with its conflict costs.",
        keyIdeas: [
          "RPO (recovery point objective) is the maximum acceptable data loss measured in time; RTO (recovery time objective) is the maximum acceptable time to restore service after disruption.",
          "Backups set RPO: nightly full backups give an RPO of up to 24 hours; shipping transaction logs every five minutes cuts RPO to about five minutes; RPO 0 requires synchronous replication or no acknowledged-write loss.",
          "RTO is the measured time to restore backups, replay logs, validate data, and cut over traffic; it is not the backup frequency, and a warm standby with automated failover achieves far lower RTO than restoring from object storage.",
          "Backups are unproven until restored: test restores and failover drills regularly, verify integrity, and keep at least one copy isolated or immutable.",
          "Multi-region active-active reduces RTO and latency but must resolve concurrent writes (conflicts, overselling, last-write-wins loss, CRDTs, regional ownership, or consensus), while active-passive warm standby keeps one writer, is simpler and cheaper, and accepts failover time and replication lag.",
        ],
        recall: {
          prompt:
            "Define RPO and RTO. A team backs up nightly and ships logs every five minutes. What are its RPO and its realistic RTO, and what changes if it moves to a warm standby with continuous replication?",
          rubric: [
            {
              id: "m15-c3-r1",
              label: "Defines RPO as acceptable data loss and RTO as acceptable recovery time",
              keywords: [["rpo", "recovery point"], ["data loss", "lose data", "lost data", "how much data"]],
            },
            {
              id: "m15-c3-r2",
              label: "Defines RTO as time to restore service",
              keywords: [["rto", "recovery time"], ["time", "how long", "restore", "recover", "downtime"]],
            },
            {
              id: "m15-c3-r3",
              label: "Derives RPO of about five minutes and an RTO equal to measured restore, replay, and cutover time",
              keywords: [["five minutes", "5 minutes", "5 min", "five min"], ["restore", "replay", "cutover", "cut over", "hours", "measure", "drill"]],
            },
            {
              id: "m15-c3-r4",
              label: "Warm standby with continuous replication and tested failover cuts RPO/RTO",
              keywords: [["warm standby", "standby", "continuous replication", "replica", "active-passive", "active passive"], ["lower", "cut", "reduce", "seconds", "minutes", "faster"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m11-l01", "m13-l01", "m14-l01"],
    problem: {
      title: "The retry storm",
      scenario:
        "An API's home page calls a recommendations endpoint, which calls an internal ranking service. When ranking slows from 150 ms to 3 seconds, every API request thread ends up blocked waiting on rankings. The mobile app retries each failed request immediately up to five times, a client SDK inside the API retries twice, and the load balancer retries failed requests once. Within two minutes the entire API, including login and checkout, is unresponsive, while ranking is the only slow component.",
      prediction: {
        prompt: "Which combination most directly prevents one slow dependency from taking down the whole product?",
        options: [
          { id: "a", text: "Raise the ranking timeout from 2 seconds to 60 seconds and add more API instances so requests have more room to wait." },
          { id: "b", text: "Call rankings through a bulkhead with a short timeout, retry only idempotent calls with capped exponential backoff and jitter under a retry budget, open a circuit breaker when ranking stays unhealthy, and return cached or omitted recommendations." },
          { id: "c", text: "Remove timeouts and send ranking calls asynchronously without tracking the results, so request threads never block." },
          { id: "d", text: "Scale up the ranking service's database so the dependency stops being slow." },
        ],
        correctIds: ["b"],
        explanation:
          "The outage spreads because slow ranking calls hold a shared resource (request threads) and retries at three layers multiply load. A bulkhead gives ranking its own bounded pool, a short timeout frees threads quickly, a circuit breaker stops calls while ranking is unhealthy, jittered retries under a budget stop amplification, and a degraded response keeps the rest of the product working. Longer timeouts and more instances just hold more threads hostage, and untracked asynchronous calls still consume connections and memory. Speeding up ranking's database may treat today's symptom without protecting the caller from the next slowdown.",
      },
    },
    concept: {
      heading: "Design for the bad day",
      plain:
        "Reliable systems assume parts will fail: disks fill, instances disappear, availability zones lose power, a deploy ships a bad configuration, and a dependency that usually answers in 100 milliseconds takes four seconds. What separates a bad afternoon from an outage is how far the failure spreads. A single unhandled slow dependency can consume all request threads, trigger retries that multiply load, and take down features that have nothing to do with it.\n\nReliability engineering therefore works on three levels. First, remove single points of failure and place redundant components in independent failure domains so one loss does not remove all capacity. Second, contain failures: put deadlines on every call, retry sparingly and with jitter, break circuits to unhealthy dependencies, isolate resource pools, and shed load early when saturated. Third, prepare to recover: define how much data you can lose (RPO) and how long recovery may take (RTO), choose a disaster-recovery topology that meets those targets, and prove backups and failover procedures by rehearsing them.\n\nThe goal is not to prevent every failure; it is to keep the failure small, predictable, and survivable. Every protection has a cost: redundancy costs money and adds consistency problems, timeouts can abort work that would have succeeded, retries add load, and circuit breakers reject requests that might have worked. Mature designs choose these trade-offs explicitly and test them before the bad day arrives.",
      analogy:
        "A ship is built with watertight bulkheads. The hull will eventually be breached, so compartments limit how much water any single breach lets in. Lifeboats (graceful degradation) do not keep the ship dry, but they keep people alive while the pumps work. The engine room has a backup generator, and the crew drills abandon-ship procedures regularly, because a plan never rehearsed is only a hope. A sea wall built too low fails in every storm; one built absurdly high wastes the budget. Engineers size it for the storm they are willing to survive, accepting that rarer storms may flood the lower decks while the upper decks stay dry.",
      definition:
        "Single point of failure (SPOF): a component whose failure makes the entire service, or a critical function, unavailable. Failure domain: a set of components that can fail together, such as a process, host, rack, availability zone, region, or shared deployment pipeline. Fault tolerance: the ability to continue operating correctly despite the failure of some components, usually through redundancy, detection, and automatic failover. Graceful degradation: deliberately continuing to provide reduced or fallback functionality when a dependency fails or the system is overloaded. Timeout: the maximum time a caller waits for an operation before treating it as failed. Circuit breaker: a wrapper around a dependency that stops calls after a failure threshold and admits limited trial calls after a cool-down. Bulkhead: an isolation boundary that partitions resources so a failure in one part cannot consume resources needed by others. Load shedding: deliberately rejecting excess or low-priority requests when capacity is insufficient. RPO (recovery point objective): the maximum acceptable data loss, measured as time before the failure. RTO (recovery time objective): the maximum acceptable time to restore service after a disruption.",
      example:
        "A checkout service runs in two availability zones, three instances per zone, each zone sized to carry all traffic at 50% utilisation. Payment calls have a 1.5-second timeout inside a 2.5-second checkout budget, retry once with full jitter only on idempotent requests carrying the order's idempotency key, pass through a circuit breaker, and run in a dedicated bulkhead of 40 concurrent calls. When the provider is slow, the breaker opens and checkout offers 'pay later' or a queued confirmation instead of failing. The orders database ships write-ahead logs to object storage every minute (RPO about one minute) and keeps a warm standby in a second region that can be promoted in about 15 minutes, validated monthly by a restore and failover drill against a 30-minute RTO.",
      blocks: [
        {
          title: "Timeouts and deadline propagation",
          body: "A timeout is a promise to yourself about how long you will wait. Set it from the caller's end-to-end latency budget and the dependency's normal latency, not from the dependency's worst day. If the provider's p99 is 700 ms and checkout must answer within 2.5 seconds, a 1.5-second payment timeout gives room for retries and other work while cutting off the four-second hang. Too high and threads, connections, and memory pile up behind a stuck dependency; too low and healthy-but-slow calls fail, triggering retries and duplicate work. Set connection and request timeouts separately, propagate deadlines to downstream services so they stop working once the caller has given up, and remember that a client timeout does not cancel the server's work: the payment may still complete after the caller sees a timeout, which is why idempotency keys and reconciliation matter.",
        },
        {
          title: "Retries, backoff, jitter, and retry budgets",
          body: "Retries turn one failure into several attempts. They are appropriate only for transient errors, only when the operation is idempotent or protected by an idempotency key, and ideally at one layer of the stack. Layered retries multiply: three layers each making three attempts turn one user request into 27 calls to the deepest service, which can keep an overloaded dependency on the floor. Use exponential backoff with jitter so clients do not retry in lockstep; with full jitter, sleep for a random duration between zero and min(cap, base x 2^attempt). Cap the number of attempts and the total delay, and add a retry budget: a token bucket that allows retries only up to a small fraction of normal requests (for example 10%), so retry traffic can never dominate real traffic. When retries are exhausted, fail fast or hand the work to a queue rather than retrying forever in the request path.",
        },
        {
          title: "Circuit breakers, bulkheads, and load shedding",
          body: "A circuit breaker tracks recent calls to one dependency. In the closed state calls pass through. When the failure rate or consecutive failures cross a threshold over a window, it opens and calls fail immediately without touching the dependency, often returning a fallback. After a cool-down it enters half-open and allows a few trial calls: if they succeed, it closes; if not, it opens again and restarts the timer. Breakers turn a slow dependency into a fast failure and give it room to recover, but they must be tuned per dependency so they neither flap nor stay open too long, and every caller needs a sensible fallback. Bulkheads go further by isolating resources: a separate thread pool or connection pool per dependency, or separate fleets or cells per tenant, so one sick dependency or customer can exhaust only its own share. Load shedding handles overload by rejecting work before spending resources on it, preferring to drop low-priority or randomly selected requests with 429 or 503 and a Retry-After hint. Rate limiting per client is about fairness and abuse; load shedding is about keeping the server alive when demand exceeds capacity.",
        },
        {
          title: "Failover, backups, RPO, and RTO",
          body: "Failover is the process of moving traffic and write ownership to a surviving copy. Its time is detection plus promotion plus redirecting clients, which is why DNS TTLs, connection pools, and health-check intervals all show up in recovery time. Active-passive failover promotes a standby; it is simpler to reason about because only one node writes at a time. Active-active runs several nodes accepting traffic, so capacity is not wasted, but concurrent writers need a consistency plan and a wrong failover can produce split-brain. Recovery objectives make disaster planning concrete. RPO is how much data you can afford to lose, measured in time: a nightly backup at 02:00 gives an RPO of up to 24 hours, while shipping transaction logs every five minutes lowers it to about five minutes, and synchronous replication is needed for RPO 0 on acknowledged writes. RTO is how long recovery may take. Restoring a multi-terabyte backup, replaying logs, validating integrity, and switching traffic can take hours regardless of backup frequency, so RTO must be measured in drills. Common strategies, in increasing cost and decreasing RPO/RTO: backup and restore, pilot light (minimal core kept running), warm standby (scaled-down live copy receiving replication), and multi-site active-active. Keep backups immutable or isolated so a compromised credential or deleted table cannot erase them too.",
        },
        {
          title: "Multi-region: active-active vs active-passive",
          body: "Multi-region protects against the loss of an entire region and can bring data closer to users. Active-active lets every region serve reads and writes. Failover is fast because the other region is already handling traffic, but two regions can now update the same row or sell the same last seat. Last-write-wins timestamps silently discard one update; conflicts must be prevented or resolved with single-region ownership per key, partitioned data, CRDTs, or consensus for critical values, each adding latency or complexity. Some workloads split cleanly: sessions, caches, or user data partitioned by home region. A global inventory counter does not. Active-passive keeps one writer region and a warm standby elsewhere. Writes stay consistent and the standby can be smaller and cheaper, but failover takes minutes, relies on asynchronous replication that may lose recent writes (RPO of seconds), and must be drilled and automated so it actually meets RTO. Choose active-active only when the availability target or latency requirement justifies the conflict-handling cost for that particular data.",
        },
      ],
      diagram: {
        kind: "layers",
        title: "Defence layers around a slow or failing dependency",
        caption:
          "Each layer catches what the previous one missed. The goal is to fail fast or degrade before a slow dependency consumes threads, connections, and retries needed by unrelated features.",
        alt: "Layered defence diagram for a slow dependency: timeout, retry policy with backoff and retry budget, circuit breaker, bulkhead, load shedding, and finally graceful degradation.",
        layers: [
          {
            label: "Timeout / deadline",
            detail: "Every call gets a deadline inside the caller's latency budget, so stuck calls release threads and connections.",
            tone: "neutral",
          },
          {
            label: "Retry policy",
            detail: "Transient, idempotent calls only; capped exponential backoff with full jitter; at one layer; limited by a retry budget.",
            tone: "neutral",
          },
          {
            label: "Circuit breaker",
            detail: "Fail fast while the dependency is unhealthy; half-open trial calls test whether it has recovered.",
            tone: "accent",
          },
          {
            label: "Bulkhead",
            detail: "Separate thread, connection, or instance pools per dependency and tenant so one failure cannot take every resource.",
            tone: "accent",
          },
          {
            label: "Load shedding",
            detail: "Reject excess or low-priority work early with 429 or 503 and Retry-After before spending resources on it.",
            tone: "warn",
          },
          {
            label: "Graceful degradation",
            detail: "Serve a cached, partial, queued, or read-only experience so core features such as login and checkout still work.",
            tone: "good",
          },
        ],
      },
    },
    interaction: {
      kind: "failure",
      preset: "slow-dependency",
      title: "Survive a slow third-party dependency",
      description:
        "Make the payment or ranking dependency slow and unreliable, then tune timeouts, retry limits, backoff and jitter, circuit-breaker thresholds, bulkhead sizes, and fallbacks while watching latency, error rate, and thread-pool saturation.",
      objective:
        "Keep checkout within its latency target while the dependency slows to several seconds, without retrying the rest of the system into collapse or double-charging customers.",
    },
    worked: {
      title: "Keeping checkout alive when the payment provider slows to four seconds",
      scenario:
        "A checkout service runs six identical instances, each with 200 request threads that all endpoints share. Payment authorisation calls go out through a client SDK with a 30-second default timeout and three automatic retries, and the provider's normal p99 is 700 ms. Today the provider is answering in about four seconds and timing out on 20% of calls. Checkout threads are all blocked on payment, and the whole site is failing health checks. Customers are also seeing occasional duplicate charges.",
      steps: [
        {
          decision:
            "Set a 300 ms connection timeout and a 1.5-second request timeout on payment authorisation inside a 2.5-second checkout budget, and propagate the remaining deadline to any downstream calls made during checkout.",
          why: "The 1.5-second timeout is above the provider's normal 700 ms p99, so healthy traffic is unaffected, yet it caps how long a thread can be held by a four-second hang. Deadline propagation prevents downstream work from continuing after the customer's request has already failed.",
          tradeoff: "Some authorisations that would have completed in two seconds now time out on the client while the provider may still complete them, so the service must reconcile by idempotency key.",
        },
        {
          decision:
            "Run payment calls in a dedicated bulkhead of 60 concurrent calls per instance, and put a circuit breaker in front: open when at least 50% of calls fail over a 10-second window with a minimum of 20 calls, then allow 5 trial calls in half-open after a 10-second cool-down.",
          why: "The bulkhead guarantees that slow payments can occupy at most 60 of 200 threads, leaving threads for login, cart, and other endpoints. The breaker stops hammering the provider once it is clearly unhealthy and tests recovery with a small number of probes instead of reopening the floodgates.",
          tradeoff: "While the breaker is open, payments fail fast and users need a fallback; thresholds set too tight will open on normal blips, and per-instance breakers may open at slightly different times.",
        },
        {
          decision:
            "Disable the SDK's automatic retries and retry authorisation at most once, only with the same idempotency key, after a random full-jitter delay of up to 300 ms, while capping total retries at 10% of requests through a retry budget.",
          why: "The SDK retries tripled load on an already struggling provider, and without an idempotency key the retry after a timeout can charge a customer twice. A single jittered retry absorbs brief network blips, and the budget guarantees retry traffic can never amplify load beyond a small fraction of real traffic.",
          tradeoff: "A few transient failures that a second immediate retry would have fixed now surface to the user, and unresolved timeouts require a reconciliation job that checks the provider's status using the idempotency key.",
        },
        {
          decision:
            "When the breaker is open or the bulkhead is full, create the order in a pending_payment state, tell the customer that confirmation will arrive by email, shed new payment attempts early with 503 and Retry-After, alert on breaker state and authorisation latency, and rehearse the whole path in a game day.",
          why: "An explicit degraded mode keeps cart, login, and order capture working and gives the provider room to recover. Load shedding at the edge prevents retry traffic from consuming the threads the rest of the site needs, and a drill proves the thresholds and the pending-payment reconciliation actually work.",
          tradeoff: "Some customers do not get instant confirmation and support must handle pending orders, and the business must accept delayed payment over a site-wide outage.",
        },
      ],
      takeaway:
        "A slow dependency becomes an outage through shared resources and retry amplification. Bound its resources with timeouts and bulkheads, stop calling it when it is unhealthy, retry once with jitter and an idempotency key, and decide the degraded experience before the incident.",
    },
    practice: {
      title: "Write the reliability plan for an online exam platform",
      prompt:
        "An online exam platform runs in one region: two app instances in one data center, one PostgreSQL primary with an asynchronous replica in the same data center, and a synchronous third-party proctoring API that times out during peaks. 50,000 students start an exam at 09:00. Submitted answers must not be lost after the student sees confirmation (RPO 0 for confirmed submissions), and exam delivery must recover within 15 minutes of a regional failure (RTO 15 minutes). Write a reliability plan covering: single points of failure and failure domains; how you protect the exam flow from proctoring slowness; timeout, retry, circuit breaker, bulkhead, and load-shedding choices; a disaster-recovery topology that meets RPO 0 and RTO 15 minutes and what it costs; what you would test in a game day; and which feature you would degrade first under overload.",
      hints: [
        "List every component that has only one copy or shares a failure domain with its backup. A replica in the same data center protects against disk failure, not against losing the building.",
        "Proctoring is not required to record an answer. Put it behind a breaker and a bulkhead, and keep answer saving on a separate, protected path with its own timeouts and idempotent writes.",
        "For RPO 0 you need each confirmed answer acknowledged only after it is durably replicated across failure domains (synchronous commit to a second zone or region). For RTO 15 minutes you need a warm standby already running and automated failover that you have timed in drills.",
      ],
      checklist: [
        "Identifies SPOFs and moves redundancy across failure domains (zones, regions) with enough surviving capacity to carry the peak",
        "Isolates proctoring behind a bulkhead and circuit breaker with a clear fallback so answer submission does not depend on it",
        "Specifies timeouts and bounded, jittered retries with idempotency keys for answer submission so retries cannot lose or duplicate answers",
        "Chooses a DR topology (for example warm standby or active-passive across two regions) and shows how it meets RPO 0 and RTO 15 minutes, including costs and trade-offs",
        "Includes load shedding and an explicit degradation order, plus a game-day test plan for restore, failover, and dependency slowdown",
      ],
      modelAnswer:
        "Failure domains: the current design has a data-center SPOF (two app instances and both database nodes share one building) and a regional SPOF. I would run three app instances in each of two or three availability zones within the primary region, with each zone able to handle the full 09:00 login and submission burst at about 50 to 60% utilisation. That gives N+1-style headroom, so losing one zone leaves enough capacity. The load balancer must itself be multi-zone, and the proctoring integration must never sit on the critical path for saving answers.\n\nContaining proctoring slowness: proctoring runs behind its own bulkhead (for example a separate pool of 80 concurrent calls per instance or a separate worker fleet), with a 1-second timeout inside the 2-second answer-submit budget. The circuit breaker opens after a 50% failure rate over 20 or more calls in 10 seconds and probes with a few half-open calls after 15 seconds. Only idempotent proctor heartbeats are retried, once, with full jitter. When the breaker is open, answers are still accepted and exams continue; proctor findings queue for later review and the UI shows a neutral 'proctoring paused' state. Under overload I would degrade first proctoring events, then live dashboards and analytics, then detailed AI feedback; answer submission and exam navigation are shed last.\n\nAnswer submission: each answer carries a client-generated answer ID and is written idempotently to the primary database, with the client retrying on timeout using the same ID and jittered backoff. A confirmation is shown only after the write is durably committed. The app servers use connection pooling, and load shedding at the edge rejects excess non-critical requests (429 or 503 with Retry-After) before they consume submission threads. Autoscaling is pre-scheduled before 09:00 rather than relying on lagging CPU triggers.\n\nMeeting RPO 0 and RTO 15 minutes: RPO 0 for confirmed answers means the primary region's database commits each answer synchronously to a standby in a second availability zone or region before acknowledging the student. That adds a few milliseconds of write latency and couples availability to the standby: if the synchronous standby is unreachable, submissions must stall or fail over rather than confirm unsafely. For RTO 15 minutes, I would run an active-passive warm standby in a second region, with synchronous replication from the primary, continuous replicated backups, and an automated failover runbook tested to switch DNS or the global load balancer, promote the standby, and verify replication within the window. The warm standby costs roughly double the database infrastructure and a scaled-down app fleet kept ready for promotion, which is less than full active-active and avoids cross-region write conflicts on exam answers. Asynchronous log shipping alone could leave up to several minutes of confirmed answers at risk, so it cannot satisfy RPO 0.\n\nTesting and recovery: backups are taken continuously and kept in an immutable bucket; we run monthly restore drills into an isolated environment and timed regional failover drills that measure real RTO, not the documented one. Before each exam window, a game day injects proctoring latency, kills one availability zone, and runs the load-shedding path under synthetic load to confirm exam navigation and submissions stay within target.",
    },
    questions: [
      {
        id: "m15-l01-q1",
        lessonId: "m15-l01",
        conceptId: "m15-c1",
        type: "mcq",
        prompt:
          "A service runs three replicas on three virtual machines that all sit on the same physical rack and are deployed by the same pipeline with the same configuration. Which change most improves fault tolerance against a rack power failure, and why?",
        options: [
          { id: "a", text: "Add two more replicas on the same rack so five replicas share the load." },
          { id: "b", text: "Spread replicas across three availability zones with replicated data and capacity in each zone, so the survivors can form a quorum or promote a leader." },
          { id: "c", text: "Take backups more often and store them on a server in the same rack." },
          { id: "d", text: "Configure the pipeline to restart all replicas automatically once the rack powers back on." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Replicas in one rack share a failure domain: the same power feed, cooling, and top-of-rack network. Moving replicas into separate availability zones puts them in independent failure domains, and giving each zone enough capacity (or a quorum of replicas) means the loss of one zone still leaves a working, correctly consistent service.",
          concept:
            "Fault tolerance requires redundancy across failure domains plus enough surviving capacity and a failover mechanism. Copies that fail together are not redundancy.",
          production:
            "The same reasoning extends to deployment: rolling rather than all-at-once changes, multi-zone load balancers, and quorum or leader election across zones prevent one failure or one bad deploy from taking every replica.",
          interview:
            "State the failure domain first (rack, zone, region), then say what survives it and how traffic or leadership moves. Redundancy count alone is not an answer.",
          options: {
            a: "Adding replicas in the same rack increases normal capacity but keeps all five in one failure domain, so a rack failure still removes every replica.",
            b: "Correct. Spreading replicas across availability zones with enough capacity and replicated data turns a rack failure into the loss of one copy instead of the whole service.",
            c: "Backups in the same rack are destroyed by the same event and do not keep the service running; backups also need to be isolated or offsite.",
            d: "Automatic restart helps only after power returns. During the outage the service is still down and no failover has happened.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m15-l01-q2",
        lessonId: "m15-l01",
        conceptId: "m15-c2",
        type: "scenario",
        prompt:
          "A request passes through three layers: an edge gateway, an order service, and an inventory service. Each layer independently retries a failed downstream call twice (three attempts per layer for the same request). Inventory is overloaded and every attempt eventually fails. How many inventory attempts does one user request generate?",
        options: [
          { id: "a", text: "3 attempts, because each layer only retries its own call twice." },
          { id: "b", text: "6 attempts, because there are three layers and two retries at each." },
          { id: "c", text: "9 attempts, because three layers with three attempts each add up." },
          { id: "d", text: "27 attempts, because each layer's three attempts multiply the attempts of the layers behind it." },
        ],
        correct: ["d"],
        explanation: {
          correct:
            "Retry amplification multiplies across layers. For each of the gateway's three attempts, the order service makes three attempts, and each of those causes three inventory calls: 3 x 3 x 3 = 27. If all 27 fail and the user retries, the load multiplies again. The fix is to retry at one layer only, with capped exponential backoff and jitter, a retry budget, and a circuit breaker so calls fail fast once inventory is clearly unhealthy.",
          concept:
            "Retries at multiple layers compound rather than add. In a call chain of depth k where each layer makes a attempts, the deepest service sees a^k attempts for one user request.",
          production:
            "Audit every layer for hidden retries: HTTP client SDKs, service meshes, load balancers, and mobile apps all retry by default. Centralise retry policy so layers do not unknowingly stack attempts.",
          interview:
            "Saying we add retries for resilience without saying where, how often, and with what backoff is a red flag. Quantify the amplification and name the single layer that owns retries.",
          options: {
            a: "Three would be true if only the layer calling inventory retried. Retries at the gateway and order service each multiply the calls that reach inventory.",
            b: "Six adds retry counts across layers; the effects multiply. Each of three gateway attempts causes three order attempts, each causing three inventory attempts.",
            c: "Nine accounts for two layers (3 x 3) but misses the third layer's retries, which multiply by another factor of three.",
            d: "Correct. Three attempts at each of three layers multiply to 3 x 3 x 3 = 27 inventory attempts per user request.",
          },
        },
        difficulty: 3,
        position: 2,
      },
      {
        id: "m15-l01-q3",
        lessonId: "m15-l01",
        conceptId: "m15-c2",
        type: "multi",
        prompt:
          "Which measures genuinely reduce the risk of a retry storm or cascading failure when a dependency becomes slow? Select all that apply.",
        options: [
          {
            id: "a",
            text: "Configure every layer in the call path to retry failed calls at least three times so requests almost always succeed.",
          },
          {
            id: "b",
            text: "Retry at one layer only, using capped exponential backoff with jitter and an overall retry budget as a fraction of normal traffic.",
          },
          {
            id: "c",
            text: "Open a circuit breaker so calls fail fast while the dependency is unhealthy, then allow a few half-open trial calls to test recovery.",
          },
          {
            id: "d",
            text: "Place calls to the slow dependency in a separate bounded bulkhead and shed low-priority requests early when capacity is saturated.",
          },
        ],
        correct: ["b", "c", "d"],
        explanation: {
          correct:
            "Single-layer retries with capped exponential backoff, jitter, and a budget prevent synchronized amplification. A circuit breaker stops paying the latency cost of a failing dependency and probes recovery with a few half-open trials. A bulkhead keeps the slow dependency from consuming shared threads or connections, and early load shedding protects capacity for high-priority work.",
          concept:
            "Cascading failure is a resource-exhaustion problem triggered by latency and amplified by retries. The defences work together: bound time and resources, limit retries, stop calling unhealthy dependencies, and reject excess work early.",
          production:
            "These controls need per-dependency configuration and metrics: timeout and retry counts, breaker state, bulkhead saturation, and shed request counts, all reviewed in incident postmortems.",
          interview:
            "Strong candidates describe retries, breakers, bulkheads, and shedding as one system with interacting thresholds, not a list of patterns to name-drop.",
          options: {
            a: "Wrong. Layered retries multiply load (three layers with three attempts send 27 calls to the deepest service) and keep an overloaded dependency down.",
            b: "Correct. One retry layer with jitter spreads retry timing, and a retry budget caps how much extra load retries can add.",
            c: "Correct. The breaker fails fast during the outage and half-open probes verify recovery before restoring full traffic.",
            d: "Correct. Bulkheads isolate resources and early shedding rejects work before it consumes threads or connections.",
          },
        },
        difficulty: 3,
        position: 3,
      },
      {
        id: "m15-l01-q4",
        lessonId: "m15-l01",
        conceptId: "m15-c3",
        type: "scenario",
        prompt:
          "A team takes a full database backup nightly at 02:00 and ships transaction logs to object storage every five minutes. At 14:07 the production storage array is destroyed. Restoring the latest full backup, replaying logs, validating the data, and cutting traffic over to new hardware took about four hours in the last drill. Which statement correctly describes the RPO, the RTO, and a way to improve them?",
        options: [
          { id: "a", text: "RPO is 5 minutes and RTO is 5 minutes, because logs are shipped every five minutes." },
          { id: "b", text: "RPO is at most about 5 minutes (up to five minutes of committed transactions lost), while RTO is roughly the measured four hours of restore, replay, validation, and cutover; a warm standby with continuous replication and automated failover could cut both at higher cost." },
          { id: "c", text: "RPO is 12 hours because the last full backup was at 02:00, and RTO is 4 hours." },
          { id: "d", text: "RPO is zero and RTO is 4 hours because the logs are safely stored in object storage." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "RPO is bounded by how often recoverable data leaves the system. Nightly full backups plus log shipping every five minutes means a failure can lose at most about five minutes of committed transactions (those after the last shipped log). RTO is the time to restore service, which here is the measured restore, replay, validation, and cutover: about four hours, not five minutes. A warm standby with continuous replication and tested automated failover could reduce RPO to near zero and RTO to minutes, but doubles infrastructure and requires conflict-aware single-writer failover.",
          concept:
            "RPO is about how much data you can lose, driven by backup and replication frequency; RTO is about how long recovery takes, driven by the restore and failover process and proven only by drills.",
          production:
            "Restore time grows with database size, so teams that back up successfully can still miss RTO by hours. Measure restore and failover time regularly, keep backups immutable against deletion or ransomware, and validate application-level consistency after replay.",
          interview:
            "Never quote backup frequency as RTO. State RPO from backup and log frequency, state RTO from measured restore or failover, and then name the architecture change that would improve each.",
          options: {
            a: "Log shipping every five minutes limits data loss (RPO), not restore time. Restoring, replaying, and validating still took four hours.",
            b: "Correct. RPO is about five minutes from log shipping, RTO is about four hours from the drill, and a warm standby with continuous replication and automated failover can improve both at extra cost.",
            c: "Twelve hours would be the RPO if only nightly full backups existed. Shipping transaction logs every five minutes reduces potential data loss to about five minutes.",
            d: "Storing logs offsite does not give RPO zero: transactions committed after the last five-minute shipment can still be lost. RPO zero requires synchronous, zero-loss replication of every acknowledged commit.",
          },
        },
        difficulty: 3,
        position: 4,
      },
      {
        id: "m15-l01-q5",
        lessonId: "m15-l01",
        conceptId: "m15-c3",
        type: "short",
        prompt:
          "The CTO proposes running checkout and inventory active-active in two regions so the company can survive a region outage with near-zero RTO. Explain the availability benefit, the main data problems this creates for inventory, and when a warm-standby active-passive design would be the better choice.",
        rubric: [
          {
            id: "m15-l01-q5-r1",
            label: "Explains the active-active benefit: both regions serve traffic, so failover is near-instant and latency/utilization improve",
            keywords: [
              ["both regions", "active-active", "active active", "serve traffic", "two regions"],
              ["failover", "rto", "latency", "utiliz", "near-zero", "near zero", "immediate", "zero", "recovery time"],
            ],
          },
          {
            id: "m15-l01-q5-r2",
            label: "Identifies concurrent write conflicts or overselling inventory when both regions sell the same stock",
            keywords: [
              ["conflict", "concurrent", "both regions", "same item", "same write", "simultaneous"],
              ["oversell", "stock", "inventory", "last-write-wins", "last write wins", "diverg", "race", "consisten"],
            ],
          },
          {
            id: "m15-l01-q5-r3",
            label: "Names conflict-handling approaches and their cost (consensus, regional ownership or sharding, CRDTs)",
            keywords: [
              ["consensus", "shard", "ownership", "own region", "partition", "crdt", "quorum", "coordination", "allocate stock"],
              ["latency", "complexity", "cost", "cross-region", "cross region", "reconcil"],
            ],
          },
          {
            id: "m15-l01-q5-r4",
            label: "Explains when active-passive or warm standby wins: single writer, simpler, cheaper, with RPO/RTO from replication and failover",
            keywords: [
              ["active-passive", "active passive", "warm standby", "warm-standby", "standby", "single writer", "one region writes"],
              ["simpler", "simplicity", "cheaper", "lower cost", "cost", "rpo", "rto", "seconds", "minutes"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "Active-active lets both regions serve checkout traffic, so a region outage moves users to the surviving region with near-zero recovery time, lower latency, and better utilisation. The hard part is inventory: two regions can sell the same last item at the same moment, and if each writes locally the orders conflict. Last-write-wins can silently oversell or lose a reservation, so the business needs a plan: route each item's writes to one owning region, run a consensus or quorum protocol for stock decrements (paying cross-region write latency), or allocate stock per region and reconcile. That coordination and conflict handling adds significant cost and operational complexity. A warm-standby active-passive design keeps a single writer region, so there are no cross-region write conflicts, and the standby can be smaller and cheaper; asynchronous replication gives an RPO of seconds and failover automation plus drills determine the RTO. It is the better choice when the business can accept a short failover and small data-loss window in exchange for simplicity, or when strong consistency on inventory matters more than sub-minute RTO.",
          concept:
            "Active-active improves availability and latency but turns every shared mutable entity into a potential cross-region write conflict. Active-passive keeps consistency simple by having one writer, at the cost of idle standby capacity and slower recovery.",
          production:
            "Many companies run active-active for stateless web tiers and region-owned or partitioned data, while keeping a single writer for money and inventory, or using regional stock allocations with reconciliation. Whatever the choice, failover is drilled because an untested runbook does not meet RTO.",
          interview:
            "Do not treat multi-region active-active as strictly better. Name the conflicting data, how you would prevent or resolve the conflict, the latency that adds, and the simpler alternative when that cost is not justified.",
        },
        difficulty: 3,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a founder why adding redundant servers alone does not make a product reliable, and what else is required to survive a bad day.",
      audience: "A startup founder or non-technical executive.",
      rubric: [
        {
          id: "m15-tb-r1",
          label: "Explains that redundancy must span independent failure domains and surviving capacity must carry the load",
          keywords: [
            ["failure domain", "availability zone", "zone", "rack", "region", "independent"],
            ["single point", "spof", "same", "capacity", "load", "shared", "together"],
          ],
        },
        {
          id: "m15-tb-r2",
          label: "Explains slow dependencies and retries: timeouts, backoff with jitter, circuit breakers, bulkheads, load shedding",
          keywords: [
            ["slow", "latency", "timeout", "retry", "retry storm", "backoff", "jitter", "circuit breaker", "bulkhead", "shed"],
            ["cascade", "spread", "thread", "exhaust", "down", "overload"],
          ],
        },
        {
          id: "m15-tb-r3",
          label: "Explains graceful degradation that keeps core features working",
          keywords: [
            ["degrad", "fallback", "read-only", "read only", "partial", "non-essential"],
            ["core", "checkout", "keep", "still", "remain", "working"],
          ],
        },
        {
          id: "m15-tb-r4",
          label: "Explains RPO/RTO with tested backups and drills, and the active-active conflict cost",
          keywords: [
            ["rpo", "rto", "recovery point", "recovery time", "backup", "restore"],
            ["test", "drill", "rehearse", "practice", "verify", "game day"],
            ["conflict", "active-active", "active active", "multi-region", "second region", "cost"],
          ],
        },
      ],
      sampleAnswer:
        "Servers fail, but adding more of them only helps if they do not all depend on the same thing. If every copy sits in the same data center, rack, or availability zone, one power failure or one bad deploy takes them all down together. Redundancy has to span independent failure domains, and the survivors must have enough spare capacity to carry the whole load. Otherwise you have spent money on copies that fail at the same moment or collapse under twice the traffic.\n\nMost real outages are not clean crashes; they are slow dependencies and overload. A payment or search service that takes four seconds ties up request threads, and clients that retry immediately multiply the load and take down checkout too. Reliable systems put timeouts on every call, retry sparingly with exponential backoff and jitter, stop calling a failing dependency with a circuit breaker, isolate resource pools as bulkheads, and shed low-priority load early when saturated. When a non-essential feature such as recommendations is down, the product should degrade gracefully and keep the core action, such as checkout, still working.\n\nFinally, plan for recovery in numbers. RPO says how much data you can afford to lose and RTO says how long recovery may take; meeting them requires backups and failover procedures that are tested in drills, because an untested backup is only a hope. Running active-active in two regions can give near-zero recovery time, but it costs more and creates data conflicts when both regions accept writes, so many teams start with a single writer and a warm standby. Redundancy plus containment plus rehearsed recovery is what actually makes a product reliable on the bad day.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Remove single points of failure by placing redundancy across independent failure domains with enough surviving capacity to carry peak load, and prefer explicit graceful degradation for non-essential features.",
        "Contain slow dependencies with deadline-based timeouts, single-layer retries using capped exponential backoff with jitter and a retry budget, circuit breakers, bulkheads, and early load shedding.",
        "Retry amplification multiplies across layers; make operations idempotent, stop retrying once unhealthy, and protect shared thread and connection pools from one slow dependency.",
        "Set RPO and RTO explicitly, prove backups and failover with drills, and choose between active-passive warm standby and multi-region active-active by weighing recovery targets against data-conflict complexity and cost.",
      ],
      interviewLine:
        "I assume partial failure and overload: I isolate dependencies with timeouts, jittered retries under a budget, circuit breakers, and bulkheads, degrade non-essential features deliberately, and measure RTO and RPO through restore and failover drills rather than backup schedules.",
      furtherReading: [
        {
          title: "Timeouts, retries, and backoff with jitter",
          publisher: "Amazon Web Services Builders' Library",
          url: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Circuit Breaker pattern",
          publisher: "Microsoft Azure Architecture Center",
          url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Disaster Recovery Workloads on AWS",
          publisher: "Amazon Web Services",
          url: "https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-workloads-on-aws.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
];
