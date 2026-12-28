import type { DecisionConfig, Lesson } from "../types";

export const week4Lessons: Lesson[] = [
  {
    id: "m16-l01",
    moduleId: "m16",
    position: 1,
    title: "Observability",
    objective:
      "Investigate a slow checkout using logs, metrics, traces, and latency percentiles, and design alerts that page on user-visible symptoms rather than raw causes.",
    estimatedMinutes: 40,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m16-c1",
        moduleId: "m16",
        lessonId: "m16-l01",
        name: "Three signals: logs, metrics, and traces",
        summary:
          "Logs record individual events, metrics aggregate numbers cheaply over time, and traces follow one request across services. Each signal answers a different question, and context propagation is what ties them to the same user action.",
        keyIdeas: [
          "Structured logs with stable fields are queryable; high-cardinality values such as request IDs, customer IDs, and raw URLs belong in logs or span attributes, not metric labels, because every unique label combination creates a new time series.",
          "Metrics are cheap to store, chart, and alert on: counters only go up (requests, errors), gauges move up and down (queue depth, memory), and histograms bucket observations (latency) so percentiles can be computed across dimensions.",
          "A trace is a tree of spans sharing a trace ID. Context propagation carries that ID through HTTP headers, queue messages, and RPC calls so one slow dependency is tied to the user request that suffered.",
          "Dashboards should answer incident questions in order: is the user affected, which segment or dependency, and since when. A wall of every available graph is not observability.",
        ],
        recall: {
          prompt:
            "Why should a request ID or customer ID never be a metric label, and where does that identifier belong instead?",
          rubric: [
            {
              id: "m16-c1-r1",
              label:
                "Explains that each unique label value creates a new time series, causing a cardinality explosion and cost or stability problems",
              keywords: [
                ["cardinality", "time series", "series"],
                ["unique", "each value", "every value", "per request", "per user", "explode", "exponential", "thousands", "millions"],
              ],
            },
            {
              id: "m16-c1-r2",
              label:
                "Places per-request identifiers in structured logs, trace or span attributes, or exemplars instead",
              keywords: [["log", "logs", "logging", "trace", "traces", "tracing", "span", "spans", "exemplar"]],
            },
            {
              id: "m16-c1-r3",
              label:
                "Keeps metric labels bounded and low-cardinality, for example route template, method, status class, or region",
              keywords: [
                ["low-cardinality", "low cardinality", "bounded", "limited", "small number", "finite", "template", "route", "status", "region", "endpoint"],
              ],
            },
          ],
        },
      },
      {
        id: "m16-c2",
        moduleId: "m16",
        lessonId: "m16-l01",
        name: "Percentiles: the tail is the story",
        summary:
          "Averages hide slow requests. p50, p90, p95, and p99 describe the distribution of latency, and percentiles from separate pods or buckets cannot simply be averaged.",
        keyIdeas: [
          "Never judge user experience by average latency: a 190 ms mean can hide 1% of requests waiting at least 1.2 seconds, and those are often the users who retry, abandon, or file tickets.",
          "p99 = 300 ms means 99% of requests completed in 300 ms or less and the slowest 1% took 300 ms or more. It is a position in the distribution, not the average of the slowest 1%.",
          "Percentiles are not additive or averageable: the p95 of two pods is not the average (or the request-weighted average) of their p95s. Merge histogram buckets or query the fleet-level histogram instead.",
          "Tail percentiles need enough samples to be meaningful: p99 over 40 requests is essentially the slowest request, so aggregate across instances or use a longer window for low-traffic routes.",
        ],
        recall: {
          prompt:
            "A teammate says: 'p99 latency is 300 ms, so the slowest 1% of requests average 300 ms.' Correct the statement, then explain why you cannot compute the fleet p95 by averaging the p95 of each pod.",
          rubric: [
            {
              id: "m16-c2-r1",
              label:
                "States p99 correctly: 99% of requests completed in 300 ms or less and the slowest 1% took at least 300 ms",
              keywords: [
                ["99%", "99 percent"],
                ["or less", "or lower", "or faster", "at most", "within", "under", "below", "no more than", "less than", "300", "300ms", "300 ms"],
                ["slowest", "1%", "remaining", "rest", "top 1", "longer"],
              ],
            },
            {
              id: "m16-c2-r2",
              label:
                "Rejects the claim that the slowest 1% average 300 ms: they are at or above 300 ms and may be far slower",
              keywords: [
                ["average", "mean", "exactly"],
                ["above", "slower", "longer", "higher", "more than", "at least", "could be", "may be", "not"],
              ],
            },
            {
              id: "m16-c2-r3",
              label:
                "Explains that percentiles are positional statistics and are not additive or averageable across pods or windows",
              keywords: [
                ["not additive", "aren t additive", "isn t additive", "non-additive", "not average", "aren t averageable", "not be averaged", "cannot average", "can t average", "not averageable", "weighted average", "not valid", "does not work"],
                ["distribution", "position", "histogram", "bucket", "sample", "shape", "merged"],
              ],
            },
            {
              id: "m16-c2-r4",
              label:
                "Recommends merging histograms or bucket counts and computing from the aggregated distribution with enough samples",
              keywords: [["histogram", "bucket", "merged", "aggregat", "fleet", "pool", "pools", "pooling"]],
            },
          ],
        },
      },
      {
        id: "m16-c3",
        moduleId: "m16",
        lessonId: "m16-l01",
        name: "USE, RED, and symptom-based alerting",
        summary:
          "USE covers resource health (utilization, saturation, errors), RED covers request-driven services (rate, errors, duration), and good alerts page on user-visible symptoms instead of every cause.",
        keyIdeas: [
          "USE diagnoses resources such as CPU, memory, disk, and network: utilization (how busy), saturation (work waiting in queues), and errors (dropped packets, failed operations).",
          "RED describes services from the caller's point of view: rate (requests per second), errors (failed requests), and duration (latency distribution, usually p95 or p99 rather than the mean).",
          "Page on symptoms users feel, such as SLO burn, error rate, or sustained tail latency. Cause signals such as high CPU or a restarting replica are usually tickets or dashboard context unless they are about to become user-visible.",
          "Alert fatigue is a production defect: every page should be urgent, actionable, and tied to user harm. Alerts nobody acts on teach responders to ignore the pager, including the pages that matter.",
        ],
        recall: {
          prompt:
            "What do USE and RED each measure, and why is a page on 'CPU above 80% for 5 minutes' usually a poor alert?",
          rubric: [
            {
              id: "m16-c3-r1",
              label: "USE covers resources: utilization, saturation, and errors",
              keywords: [["utilization", "utilisation", "saturation", "resource"]],
            },
            {
              id: "m16-c3-r2",
              label: "RED covers request-driven services: rate, errors, and duration",
              keywords: [["rate", "rates", "request"], ["error"], ["duration", "latency"]],
            },
            {
              id: "m16-c3-r3",
              label:
                "High CPU is a cause signal, not a user-visible symptom; it often resolves without impact and trains responders to ignore pages",
              keywords: [["symptom", "cause", "user", "users", "impact", "fatigue", "ignore"]],
            },
            {
              id: "m16-c3-r4",
              label:
                "Alerts on symptoms such as error rate, p99 latency, or SLO burn, and demotes CPU to a dashboard or ticket",
              keywords: [["slo", "burn", "burns", "burning", "p99", "p95", "error rate", "latency", "symptom", "ticket", "dashboard"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m15-l01"],
    problem: {
      title: "The checkout that looks healthy on the dashboard",
      scenario:
        "It is Friday at 14:10. Support has three tickets saying 'payment spins forever' for some shoppers, and conversion has dropped 6% since 14:00. The checkout service dashboard shows an average latency of 180 ms, a 0.2% 5xx rate, and web-tier CPU at 35%. The only alert is 'CPU above 80%'. Checkout has three endpoints: POST /cart, POST /checkout, and GET /orders/{id}. POST /checkout calls inventory, tax, and a third-party payment provider. A release of version 2026.12.3 went out at 14:02.",
      prediction: {
        prompt:
          "Which single piece of evidence is most likely to tell you why some shoppers are stuck while the headline numbers look healthy?",
        options: [
          { id: "a", text: "The 30-day average latency for the checkout service." },
          { id: "b", text: "p99 latency and error rate for POST /checkout broken down by region and release version over the last 30 minutes, followed by a slow trace." },
          { id: "c", text: "Web-tier CPU utilization at 35%, because healthy CPU rules out application problems." },
          { id: "d", text: "The number of running pods, to confirm the service has not scaled down." },
        ],
        correctIds: ["b"],
        explanation:
          "The complaint describes a subset of users, so the decisive evidence is in the tail of a specific endpoint and segment. A 180 ms average can coexist with a p99 of several seconds if only 1-2% of requests are slow. Splitting by endpoint, region, and version shows when the problem started and which release or dependency is involved; a slow trace then shows the span where time was spent. CPU at 35% and pod count are cause-side capacity signals that cannot rule out a retry loop, lock wait, or slow dependency.",
      },
    },
    concept: {
      heading: "See the system the way users experience it",
      plain:
        "Observability is the ability to ask new questions about a running system without shipping new code. Monitoring answers questions you anticipated: is the error rate above 1%? Observability lets you answer questions you did not anticipate: why did checkout p99 triple only for shoppers in Europe after the 14:02 deploy? You get there with three complementary signals - logs, metrics, and traces - linked by shared context such as a trace ID, plus dashboards and alerts designed around user-visible symptoms instead of whichever graph was easiest to build.",
      analogy:
        "Think of a hospital patient. Metrics are the bedside monitor: heart rate, blood pressure, and oxygen saturation, sampled cheaply and continuously. Logs are the clinical notes: timestamped, detailed events such as '15:04 - dose administered', essential for reconstructing one patient's story. Traces are the patient's journey through the hospital: triage, imaging, lab, surgery, each with a start, an end, and a handoff to the next department. The monitor tells you something is wrong right now; the notes and the journey tell you why this patient and not the average patient.",
      definition:
        "Observability is the property of a system that lets you infer its internal state from its external outputs. In practice those outputs are telemetry: structured logs (discrete timestamped events), metrics (numerically aggregated measurements over time), and traces (causally linked spans representing one request's path across components). Monitoring is the narrower practice of checking predefined conditions and alerting when they fail.",
      example:
        "A checkout request enters the API gateway, which starts a trace and calls the cart, inventory, and payment services. Each service emits a request counter and latency histogram labelled by route and status class, writes one structured log line containing the trace ID, and creates spans for its database query and payment-provider call. After the 14:02 release, the trace for a stuck shopper shows three sequential payment-provider attempts, each timing out after 800 ms plus backoff. The histogram shows this hit POST /checkout p99 but barely moved the mean, and the log line records the provider timeout. One user complaint has become a solvable question.",
      blocks: [
        {
          title: "Signal cheat sheet: which tool for which question",
          body:
            "Logs answer 'what happened in this specific request or component, and in what order?' Metrics answer 'how many, how often, how slow, and since when, in aggregate?' Traces answer 'where did this request spend its time, and which dependency or service is responsible?' Use logs for high-cardinality facts such as trace IDs, order IDs, and error details, while scrubbing secrets and personal data. Use metrics for cheap long-retention trends, dashboards, and alerts, keeping labels bounded. Use traces for causality across service and queue boundaries, and sample deliberately - for example, head-sample 10% and tail-sample to keep every error and slow request.",
        },
        {
          title: "Cardinality is a budget",
          body:
            "A metric labelled by route, method, status class, and region has a small number of label combinations. Add customer_id or raw URL and every customer or URL becomes a new time series; memory, scrape time, and query cost explode, and dashboards get slow exactly when you need them. Keep per-request identifiers in logs and span attributes, or use exemplars that link a histogram bucket to a trace ID. Reduce raw paths to templates such as /orders/{id} before they become labels. A useful rule: if a label's value set grows with your user base, it is not a metric label.",
        },
        {
          title: "Reading percentiles without lying to yourself",
          body:
            "Suppose 10,000 requests produce p50 = 120 ms, p90 = 260 ms, p95 = 420 ms, p99 = 1,200 ms, and a mean of 190 ms. The mean looks healthy, yet 1 in 20 requests waits at least 420 ms and 1 in 100 waits at least 1.2 s. If a checkout page makes 20 calls and each has an independent 1% chance of exceeding its p99, the chance that at least one call is slow is 1 - 0.99^20, about 18% - which is why a '1% tail' can dominate user-perceived latency. Percentiles are positions in a distribution: they are not additive, not averageable across pods or time buckets, and need enough samples. p99 over 40 requests is essentially the single slowest request, so aggregate low-traffic routes across instances or use a longer window. Prometheus histograms approximate percentiles from buckets, so choose bucket boundaries around your latency target (for example 100, 200, 400, 800, 1,600 ms) instead of relying on defaults.",
        },
        {
          title: "USE, RED, and alerts that deserve a page",
          body:
            "Use RED for request-driven services: Rate (requests per second), Errors (failed requests by type), and Duration (latency distribution, usually p95 or p99, not the mean). Use USE for resources: Utilization (how busy), Saturation (work queued or waiting, such as run-queue length, connection-pool wait, or disk await), and Errors (dropped packets, failed devices). Then alert on symptoms: SLO burn rate, a sharp rise in error ratio, or tail latency above threshold sustained long enough to matter. Cause signals such as high CPU, a filling disk, or one unhealthy replica are valuable, but usually as tickets or dashboard context unless they are about to become user-visible. An alert that fires often and is never acted on is worse than no alert, because it teaches responders to ignore the pager. Every page should be urgent, actionable, and tied to a user-visible consequence.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "From an instrumented request to a paged human",
        caption:
          "Each signal answers a different question, and shared context such as a trace ID links them to the same user action.",
        alt: "A checkout request passes through instrumentation that emits metrics, logs, and spans with a shared trace ID, then a collector routes them to a metrics store, log store, and trace store, which feed dashboards for investigation and symptom-based alerts for paging.",
        steps: [
          { label: "Request", detail: "Gateway accepts a checkout call and starts a trace", tone: "neutral" },
          { label: "Instrumentation", detail: "RED metrics, structured logs, spans share one trace ID", tone: "accent" },
          { label: "Collector", detail: "Batches, samples, scrubs sensitive fields, routes by signal", tone: "neutral" },
          { label: "Stores", detail: "Time-series metrics, log index, trace store", tone: "neutral" },
          { label: "Investigate", detail: "Dashboards: who is affected, where, since when?", tone: "good" },
          { label: "Alert", detail: "Page only on user-visible symptoms: SLO burn, p99, error ratio", tone: "warn" },
        ],
      },
    },
    interaction: {
      kind: "observability",
      preset: "checkout-latency",
      title: "Diagnose the slow checkout",
      description:
        "Work the checkout-latency investigation: read the latency distribution and error signals, separate the slow tail from the healthy average, correlate the change with a release and dependency, then follow a trace to the expensive span before touching production.",
      objective:
        "Identify that the problem is in the tail of one endpoint, isolate the affected segment, trace the slow span to its root cause, and choose a symptom-based alert that would have caught it sooner.",
    },
    worked: {
      title: "From 'checkout feels slow' to a root cause in four steps",
      scenario:
        "Friday 14:05. Some shoppers report that payment spins forever, and conversion is down 6% since 14:00. The headline dashboard shows 180 ms average latency, 0.2% 5xx, and 35% web CPU. Version 2026.12.3 was deployed at 14:02 with a change to payment retries. Checkout calls inventory, tax, and a third-party payment provider.",
      steps: [
        {
          decision:
            "Open latency by user path rather than by service average: POST /checkout shows p50 140 ms, p95 900 ms, and p99 3.4 s, rising sharply from 14:02, while POST /cart and GET /orders/{id} are flat.",
          why:
            "The complaint describes a subset of shoppers, so the signal must be able to see a subset: the tail and a breakdown by endpoint and time. This immediately narrows the search to one endpoint and one change window instead of the whole service.",
          tradeoff:
            "Slicing by endpoint, region, and version requires those labels on the histogram and a few extra minutes of investigation. The label cardinality is small and bounded, and the cost is far below guessing or rolling back blindly.",
        },
        {
          decision:
            "Split the checkout histogram by dependency, region, and version, then open a slow trace. Slow traces all come from version 2026.12.3 in eu-west, and each shows three sequential payment-provider calls of roughly 800 ms plus backoff.",
          why:
            "Traces turn an aggregate symptom into a causal path through the system. Version and region attributes connect the slow span to the rollout, and the span timings show the time was spent in retries, not in code or the database.",
          tradeoff:
            "Tracing every request is expensive, so head-sample a fraction and keep all error and slow traces through tail sampling. During an incident you may temporarily raise sampling for the affected route, accepting higher cost for a short time.",
        },
        {
          decision:
            "Confirm with RED metrics and logs before changing traffic: the payment-provider client's error count jumped at 14:02 with HTTP 429 rate-limit responses, and each retry is recorded in structured logs under the same trace ID.",
          why:
            "Two independent signals agreeing rules out a tracing artefact and identifies the failure mode: the new retry logic amplifies provider rate limiting into multi-second waits. The checkout 5xx rate stays low because retries eventually succeed, which is exactly why the error-rate alert stayed silent.",
          tradeoff:
            "Reading logs for one trace ID is cheap; scanning raw logs across all pods is slow and gives no aggregate rate. Use logs to explain a specific event and metrics to size the impact and set thresholds.",
        },
        {
          decision:
            "Mitigate by disabling the new retry with a feature flag or rolling back, then make the detection durable: page on POST /checkout p99 above 1 s sustained for 10 minutes or on SLO burn rate, and demote web CPU to a dashboard panel and a ticket threshold.",
          why:
            "Removing the retry stops the amplification. A symptom alert on tail latency or error-budget burn would have paged within minutes regardless of whether the cause was retries, a slow dependency, or a lock, which is what an alert is for.",
          tradeoff:
            "A p99 alert on a low-traffic route is noisy, so aggregate over longer windows or use burn rate; cause alerts such as provider error rate help responders route the page faster, but should not replace the symptom alert.",
        },
      ],
      takeaway:
        "Average latency and CPU both said 'healthy' while some shoppers could not pay. Percentile breakdowns found the tail, traces found the span, logs explained the cause, and the lasting fix is an alert on the user-visible symptom - not a bigger dashboard.",
    },
    practice: {
      title: "Design the first dashboard and alert set for an order-tracking API",
      prompt:
        "You have joined a team launching OrderTrack, a public order-tracking API with three endpoints (POST /orders, GET /orders/{id}, GET /orders/{id}/events), two dependencies (PostgreSQL and a carrier-status provider), and a new queue worker that polls the carrier and updates status. Traffic averages 200 requests/second with a 4x peak, and the target is p99 of 400 ms for GET requests. The team has no dashboards, traces, or alerts beyond a CPU alarm. Produce a one-page observability plan covering: (1) the metrics you would emit and their labels; (2) what you would log and what you would deliberately exclude; (3) how you would trace requests across the API, database, queue, and carrier call; (4) three alerts with thresholds, windows, and responder actions; and (5) one thing you would not alert on and why.",
      hints: [
        "Start from the three questions a dashboard must answer in the first minute of an incident: is the user affected, which part of the system, and since when?",
        "For every metric label, list the values it can take. If a label can take thousands of values (order_id, email, raw URL path), it belongs in logs or span attributes, not in metrics.",
        "For each alert, name the symptom, the query (for example p99 over 10 minutes by route, or error ratio), the window, and the action a responder takes. If you cannot name the action, make it a ticket or a dashboard panel instead.",
      ],
      checklist: [
        "Metrics cover RED for the API and the carrier dependency, and saturation signals such as queue age, queue depth, and database connection wait, with bounded labels only.",
        "Histogram buckets are chosen around the 400 ms objective so p95 and p99 are measurable rather than guessed between huge buckets.",
        "Logs are structured with trace_id, route, status, latency_ms, and a safe error code, and exclude tokens, full addresses, and raw carrier payloads containing personal data.",
        "Trace context propagates through HTTP headers, database spans, queue message attributes, and the carrier HTTP client, and sampling retains slow and failed traces.",
        "Alerts page on user-visible symptoms with explicit thresholds, windows, and actions; cause signals such as CPU stay on dashboards or tickets.",
        "Low-traffic routes use longer windows or fleet aggregation so a p99 is not computed from a handful of requests.",
      ],
      modelAnswer:
        "Metrics: instrument every request with RED signals and a latency histogram whose buckets surround the target (50, 100, 200, 300, 400, 600, 1000, 2000, 5000 ms). Label requests by route template (/orders, /orders/{id}, /orders/{id}/events), method, and status class (2xx, 4xx, 5xx); label the carrier client by carrier and outcome. Never use order_id, customer email, or raw URL as a label. Add saturation metrics where they explain slowdowns: Postgres connections in use versus the limit, waiting queries, slow-query count, queue depth, oldest queued message age, carrier timeouts and retries by carrier, and pod CPU and memory as context. Dashboard row 1 answers 'is the user affected?': request rate by route, 5xx ratio, 4xx ratio, and p50/p95/p99 by route over 5-minute windows. Row 2 answers 'where?': queue depth and oldest-message age, carrier latency and error rate by carrier, database connection wait and slow queries. Row 3 answers 'since when?': deploy and config-change markers so a spike can be matched to a release.\n\nLogs: emit one structured line per request with timestamp, service, version, route template, status, latency_ms, trace_id, and an error code. Log dependency failures at warn with provider status and retry count, not the full third-party body. Exclude Authorization headers, tokens, addresses, and raw carrier payloads; redact or omit personal data, and do not log debug detail for successful requests beyond a small sample. Workers log a status-update event with order ID in the message and trace_id from the queue, but order ID never becomes a metric label.\n\nTraces: use OpenTelemetry with the trace started at the gateway, one span per database query, one for the carrier HTTP call, and one per queue consume; propagate traceparent in HTTP headers and in queue message attributes. Head-sample 10% and tail-sample to keep every 5xx and every trace slower than 1 s, with a temporary 100% sampling override for a route during an incident.\n\nAlerts: (1) Page when the GET routes' 5xx ratio exceeds 1% for 5 minutes, or when GET p99 exceeds 800 ms (twice the 400 ms target) for 10 minutes - the responder checks the latest deploy and carrier status. (2) Page when the oldest queued carrier update is older than 5 minutes for 10 minutes, because stale tracking data is a user-visible failure even while the API returns 200 - the responder checks carrier error rate and worker health. (3) Page when carrier error rate exceeds 5% or carrier p99 exceeds 3 s for 10 minutes, since tracking will go stale next - the responder switches to the carrier fallback or flags the incident. POST /orders has lower traffic, so alert on its 5xx ratio over 15 minutes and on its p99 over 30 minutes. Once an SLO is agreed, replace static thresholds with multiwindow burn-rate alerts so fast outages and slow burns both get a proportional response.\n\nNot paged: web CPU above 80%. It is a USE cause signal with no direct user impact, and the service can be busy and healthy. Keep it on the dashboard, and open a ticket if saturation persists for 30 minutes or if the autoscaler is at its maximum.",
    },
    questions: [
      {
        id: "m16-l01-q1",
        lessonId: "m16-l01",
        conceptId: "m16-c2",
        type: "mcq",
        prompt: "A service reports a p99 latency of 300 ms over the last hour. Which statement is correct?",
        options: [
          { id: "a", text: "1% of requests took an average of 300 ms, and the other 99% were faster." },
          { id: "b", text: "99% of requests completed in 300 ms or less, and the slowest 1% took 300 ms or more." },
          { id: "c", text: "99% of requests took exactly 300 ms, and 1% took longer." },
          { id: "d", text: "The average latency of all requests is 300 ms, with a 1% margin of error." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "A percentile is a position in the distribution. p99 = 300 ms means 99% of measured requests finished at or below 300 ms, and the remaining 1% took at least 300 ms. It says nothing about the mean of that slowest 1%, which is usually well above 300 ms.",
          concept:
            "Percentiles describe position, not average. p99 marks the boundary above which the slowest 1% of observations sit, and it must be computed from a histogram or full distribution, not from a mean.",
          production:
            "Report p50, p95, and p99 from histograms alongside request counts. A p99 computed from a low-traffic route or pod is noisy, so aggregate over instances or longer windows before acting on it.",
          interview:
            "Define p99 precisely, mention that percentiles are not additive or averageable, and say you would break the tail down by endpoint, region, and dependency before proposing a fix.",
          options: {
            a: "This swaps percentile for average. p99 does not tell you the mean of the slowest 1%; those requests are at or above 300 ms and may take seconds.",
            b: "Correct. p99 = 300 ms is the threshold that 99% of requests finish within; the worst 1% sit at or above it.",
            c: "Requests do not all land on one value. A percentile is a boundary, not a bucket in which 99% of requests sit exactly at 300 ms.",
            d: "p99 is not the mean and does not describe a margin of error. The mean could be far lower, for example 180 ms, while the tail is slow.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m16-l01-q2",
        lessonId: "m16-l01",
        conceptId: "m16-c1",
        type: "multi",
        prompt: "Which of these are sound telemetry practices? Select all that apply.",
        options: [
          { id: "a", text: "Add customer_id and request_id as metric labels so any spike can be traced back to individual users." },
          { id: "b", text: "Emit structured logs with stable fields such as trace_id, route, status, and latency_ms, and keep secrets and personal data out of them." },
          { id: "c", text: "Propagate trace context through HTTP headers and queue message attributes across the gateway, services, and workers." },
          { id: "d", text: "Record request latency only as an average per endpoint to keep storage costs low." },
        ],
        correct: ["b", "c"],
        explanation: {
          correct:
            "Structured logs with stable fields make individual events queryable and linkable to traces, and context propagation is what lets one request be followed across HTTP and queue boundaries. Per-request identifiers belong in logs and spans, not metric labels.",
          concept:
            "Logs, metrics, and traces are complementary: metrics stay cheap because labels are bounded, logs carry high-cardinality detail, and traces depend on propagated context to connect spans into one distributed trace.",
          production:
            "Unbounded metric labels such as customer_id create a time series per customer, inflating memory, scrape time, and cost. Trace context must cross asynchronous queues as well as HTTP, or worker spans start orphaned traces.",
          interview:
            "Say which signal you would use for which question, then give a concrete rule: identifiers that grow with the user base go in logs or span attributes, while metric labels stay low-cardinality.",
          options: {
            a: "Harmful. Each unique customer and request ID creates a new time series, causing a cardinality explosion; put these identifiers in logs and span attributes instead.",
            b: "Correct. Structured fields make logs queryable and correlatable, and excluding secrets and personal data limits breach and compliance risk.",
            c: "Correct. Without propagation through headers and message attributes, traces fragment at service and queue boundaries and cannot explain end-to-end latency.",
            d: "Harmful. An average hides the slow tail, which is usually what users experience; keep histograms so p95 and p99 can be derived.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m16-l01-q3",
        lessonId: "m16-l01",
        conceptId: "m16-c3",
        type: "short",
        prompt:
          "Your team gets about 60 pages a week. Roughly half are 'CPU above 80% for 5 minutes' alerts on the web tier that usually clear on their own, and responders have started acknowledging pages without investigating them. Using USE, RED, and symptom-based alerting, explain how you would rebuild the alert set and what you would do with the CPU alert.",
        rubric: [
          {
            id: "m16-l01-q3-r1",
            label:
              "Recognises alert fatigue and states that every page must be urgent, actionable, and tied to user-visible harm",
            keywords: [
              ["fatigue", "ignore", "acknowledg", "desensit", "noise", "insensitive"],
              ["urgent", "actionable", "user", "users", "symptom", "harm", "harms", "harmful", "impact"],
            ],
          },
          {
            id: "m16-l01-q3-r2",
            label:
              "Replaces cause-based pages with symptom alerts built from RED signals: error rate, tail latency, or SLO burn over meaningful windows",
            keywords: [["red", "error rate", "error ratio", "latency", "p99", "p95", "burn", "burns", "burning", "slo"]],
          },
          {
            id: "m16-l01-q3-r3",
            label:
              "Keeps USE signals such as CPU utilization and saturation as dashboard or ticket context rather than pages",
            keywords: [["use method", "utilization", "utilisation", "saturation", "dashboard", "ticket", "context", "capacity"]],
          },
          {
            id: "m16-l01-q3-r4",
            label:
              "Includes a way to validate the new alert set, such as reviewing page volume, adding runbooks, or tuning thresholds after rollout",
            keywords: [["review", "audits", "volume", "runbook", "tested", "track", "tracks", "tracked", "tracking", "measure", "tuned", "tuning", "postmortem", "post-mortem", "revisit"]],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "A strong answer treats the ignored pages as the primary problem: responders are being trained that pages do not matter. Pages should be rebuilt around user-visible symptoms from RED metrics - error ratio, p99 latency, and SLO burn over windows long enough to be meaningful - so each page implies an urgent action. CPU is a USE utilization signal for the resource: it belongs on a dashboard for diagnosis, with a ticket if saturation persists or the autoscaler hits its ceiling, not a page at an arbitrary 80%. The team should review page volume and actionability after the change and keep thresholds tuned.",
          concept:
            "USE explains resource health (utilization, saturation, errors); RED explains service health from the caller's view (rate, errors, duration). Symptom-based alerting pages on what users feel, while cause signals are used to diagnose and prevent.",
          production:
            "Teams commonly cut page volume by 70-90% after moving from cause thresholds to symptom and burn-rate alerts, and walk through every page in a postmortem or alert review to confirm it was urgent and actionable.",
          interview:
            "Lead with 'alert on symptoms, diagnose with causes', name USE and RED explicitly, and give a concrete replacement for the CPU page plus how you would verify the new alert set is working.",
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m16-l01-q4",
        lessonId: "m16-l01",
        conceptId: "m16-c2",
        type: "scenario",
        prompt:
          "Two pods run the same service. Pod A's p95 is 100 ms on 1,000 requests; Pod B's p95 is 100 ms on 40 requests. A teammate averages the two p95 values and reports a fleet p95 of 100 ms. What is wrong with this, and what should be done instead?",
        options: [
          { id: "a", text: "Nothing is wrong: p95 is additive across instances, so the fleet p95 is the average of the pod p95 values." },
          { id: "b", text: "Averaging per-pod p95 values ignores sample counts and is not a valid percentile; query the fleet-level histogram by merging bucket counts, and treat Pod B's p95 as noisy because it covers only 40 requests." },
          { id: "c", text: "The fleet p95 should be the maximum of the two pod p95 values, which is 100 ms." },
          { id: "d", text: "The fleet p95 should be the request-weighted average of the pod p95 values, so weighting by 1,000 and 40 requests gives 100 ms and fixes the method." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Percentiles are positional, not additive. To get the fleet p95 you must combine the underlying distributions - in practice, merge histogram bucket counts from both pods and compute the quantile from the merged buckets. Pod B's p95 comes from 40 requests, so the 95th percentile sits between the second and third slowest requests; it is too noisy to compare or combine meaningfully on its own.",
          concept:
            "Aggregating percentiles by averaging them, even weighted by request count, is mathematically invalid because the result depends on the shape of each distribution, not just its quantile value. Merge buckets or query a recording rule computed from aggregated histograms.",
          production:
            "Fleet dashboards should aggregate histogram buckets with sum by (le) and then apply histogram_quantile; alerting on per-pod percentiles with low traffic produces flapping pages from a handful of requests.",
          interview:
            "This is a classic trap question. Say 'percentiles are not additive', explain merging histogram buckets, and mention the minimum sample size needed for a tail percentile to mean anything.",
          options: {
            a: "This is the common error. Even when both values happen to be 100 ms, p95 is not additive; a fleet p95 depends on the merged distribution and the relative sample sizes.",
            b: "Correct. Merge bucket counts across pods and compute the quantile from the combined histogram; 40 requests are too few for a stable p95.",
            c: "The maximum of per-pod p95s is not the fleet p95 either; it ignores the share of traffic each pod serves and the distribution inside each pod.",
            d: "Weighted averaging is still invalid for percentiles. It produces 100 ms here only because both pod values are identical; with Pod A at 100 ms and Pod B at 400 ms on 40 requests, the true fleet p95 could be near 100 ms, far from the weighted mean.",
          },
        },
        difficulty: 3,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a new teammate why the checkout dashboard should lead with p95 and p99 by endpoint and page on SLO burn rather than CPU, and why you would not add user_id as a metric label.",
      audience: "A junior backend engineer joining the on-call rotation",
      rubric: [
        {
          id: "m16-tb-r1",
          label:
            "Contrasts averages with percentiles and explains that the slow tail is what users experience",
          keywords: [
            ["average", "mean"],
            ["percentile", "p95", "p99", "tail"],
            ["user", "users", "slower", "experience", "hidden", "hides"],
          ],
        },
        {
          id: "m16-tb-r2",
          label:
            "Explains that percentiles are not averageable across pods and windows and that low-traffic percentiles need aggregation",
          keywords: [
            ["not additive", "not average", "cannot average", "can't average", "not averageable", "weighted average", "merged", "histogram", "bucket"],
            ["pod", "pods", "instance", "window", "sample", "traffic", "fleet"],
          ],
        },
        {
          id: "m16-tb-r3",
          label:
            "Justifies symptom-based alerting with RED and USE: page on user-visible symptoms, use CPU as a cause signal on dashboards or tickets",
          keywords: [
            ["symptom", "burn", "burns", "burning", "error", "latency"],
            ["cause", "cpu", "dashboard", "ticket", "red", "use method"],
          ],
        },
        {
          id: "m16-tb-r4",
          label:
            "Explains cardinality: unique user values create a time series each, so identifiers belong in logs or trace attributes",
          keywords: [
            ["cardinality", "time series", "series"],
            ["log", "logs", "logging", "trace", "traces", "tracing", "span", "spans"],
            ["user id", "user_id", "unique", "labels"],
          ],
        },
      ],
      sampleAnswer:
        "On this dashboard, the average latency is not the number to trust. A checkout endpoint can average 180 ms while 1% of shoppers wait three seconds, and those are the people who abandon or open tickets. So we lead with p95 and p99 broken down by endpoint and region, because that is where a slow subset shows up. Two cautions: percentiles are positions in a distribution, so you cannot average the p99 of two pods or two time windows to get the fleet p99 - you merge histogram buckets and compute from the combined distribution. And if a route has very little traffic, its p99 is just its slowest request or two, so we aggregate over longer windows or across instances before reacting.\n\nFor paging, we alert on symptoms users feel - error ratio, tail latency, and SLO burn rate - not on CPU. CPU is a USE signal for the resource: 80% busy is a cause that may or may not hurt anyone, and paging on it every week teaches us to ignore the pager. We keep CPU on the dashboard and open a ticket if saturation persists or autoscaling hits its ceiling.\n\nFinally, user_id must not be a metric label. Each unique value becomes its own time series, so memory and query cost explode as we add users, and the dashboard slows down right when we need it. Per-request identifiers belong in structured logs and span attributes, with an exemplar linking a slow histogram bucket to a trace when we need to jump from aggregate to individual request.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Logs explain one event, metrics quantify aggregates over time, and traces show where a request spent its time; link them with a trace ID and keep per-request identifiers out of metric labels.",
        "Judge latency with p95 and p99 from histograms, never the mean; percentiles are not additive or averageable and need enough samples to be meaningful.",
        "Use RED for services and USE for resources; page on user-visible symptoms such as SLO burn, error ratio, or sustained tail latency, and demote causes like CPU to dashboards or tickets.",
        "Every page must be urgent, actionable, and tied to user harm; routinely ignored pages are a production defect, not background noise.",
      ],
      interviewLine:
        "Logs tell me what happened to one request, metrics tell me how many and how slow, and traces tell me where the time went; I page on user-visible symptoms like p99 latency and SLO burn, and use RED and USE to move from symptom to cause.",
      furtherReading: [
        {
          title: "Monitoring Distributed Systems (Site Reliability Engineering, Chapter 6)",
          publisher: "Google",
          url: "https://sre.google/sre-book/monitoring-distributed-systems/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Histograms and summaries",
          publisher: "Prometheus",
          url: "https://prometheus.io/docs/practices/histograms/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Traces",
          publisher: "OpenTelemetry",
          url: "https://opentelemetry.io/docs/concepts/signals/traces/",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m17-l01",
    moduleId: "m17",
    position: 2,
    title: "SLI, SLO and SLA",
    objective:
      "Define user-centred SLIs, set SLOs and error budgets with correct arithmetic, distinguish them from SLAs, and apply an error-budget policy to a payments API.",
    estimatedMinutes: 35,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m17-c1",
        moduleId: "m17",
        lessonId: "m17-l01",
        name: "SLI: measure what users actually experience",
        summary:
          "A service level indicator is a ratio of good events to valid events, measured where the user experiences the service. Availability is only one kind of SLI; correctness, latency, freshness, and durability often matter more.",
        keyIdeas: [
          "An SLI is specified as good events divided by valid events, with four details pinned down: where it is measured, which requests count, what makes one 'good', and over what window it is evaluated.",
          "Measure at the user's boundary - edge, load balancer, gateway, or client - not only inside a single service; a 200 OK carrying wrong or stale data is still a bad event, and errors produced before a service is reached are invisible from inside.",
          "Availability, latency, correctness, freshness, durability, and throughput are all legitimate SLIs; pick the two or three that map to the user journey and the promises you make.",
          "Exclusions must be principled and small. Excluding client 4xx validation errors is normal because the user's own input caused them; excluding every request that eventually errored turns the SLI into a vanity metric.",
        ],
        recall: {
          prompt:
            "Write an SLI for a payments API's create-charge endpoint. Specify the good event, the valid events, where it is measured, and one event you would exclude.",
          rubric: [
            {
              id: "m17-c1-r1",
              label: "Expresses the SLI as a proportion of good events over valid events",
              keywords: [
                ["good"],
                ["valid"],
              ],
            },
            {
              id: "m17-c1-r2",
              label:
                "Defines 'good' concretely, such as a successful, correct, non-duplicate charge within a latency threshold",
              keywords: [
                ["200", "2xx", "success", "correct", "non-duplicate", "no duplicate", "not duplicated", "one charge", "latency", "under", "within", "threshold"],
              ],
            },
            {
              id: "m17-c1-r3",
              label:
                "Measures at the user-facing boundary such as the edge, gateway, load balancer, or client",
              keywords: [["edge", "load balancer", "gateway", "client", "user", "users", "external", "boundary", "ingress", "frontend", "front end"]],
            },
            {
              id: "m17-c1-r4",
              label:
                "Excludes client-caused events such as 4xx validation errors, malformed requests, or duplicate idempotency replays",
              keywords: [["4xx", "client error", "validation", "exclude", "invalid", "bad request", "malformed", "rate limit", "ratelimit", "429", "duplicate", "replay"]],
            },
          ],
        },
      },
      {
        id: "m17-c2",
        moduleId: "m17",
        lessonId: "m17-l01",
        name: "SLOs, SLAs, and error budgets",
        summary:
          "An SLO is an internal target for an SLI over a window, an SLA is a contract with consequences, and the error budget (1 minus the SLO) is the amount of unreliability the target permits.",
        keyIdeas: [
          "An SLO is a target value for an SLI over a time window, typically a rolling 28 or 30 days. Choose a target that is just reliable enough for users and affordable to operate, not 100% by reflex.",
          "An SLA is a commitment to customers, usually with financial or service consequences such as credits. It is typically looser than the internal SLO so the SLO provides an early-warning buffer before contract terms are triggered.",
          "Error budget = 1 - SLO. In a 30-day month, 99.9% allows 43m 12s of full-outage equivalent and 99.99% allows 4m 19s - a 10x difference in permitted failure for one extra nine.",
          "Not every feature needs the same target: tier SLOs by user journey (charge authorisation at 99.95%, monthly report downloads at 99.5%), because each additional nine multiplies cost and constrains release speed.",
        ],
        recall: {
          prompt:
            "For a 30-day month, what is the error budget for a 99.9% SLO and for a 99.99% SLO? Why might a payments API promise customers a 99.9% SLA while running an internal SLO of 99.95%?",
          rubric: [
            {
              id: "m17-c2-r1",
              label: "States the 99.9% monthly error budget as about 43 minutes (43 min 12 s)",
              keywords: [["43", "43m", "43.2", "forty three"]],
            },
            {
              id: "m17-c2-r2",
              label: "States the 99.99% monthly error budget as about 4 minutes 19 seconds",
              keywords: [["4m", "4.32", "4 32", "4 19", "4 min", "4 minutes", "four minutes", "19 seconds", "4m 19", "4m19"]],
            },
            {
              id: "m17-c2-r3",
              label:
                "Explains that the internal SLO is tighter than the external SLA so the error budget acts as an early-warning buffer before contractual consequences",
              keywords: [["buffer", "tighter", "looser", "stricter", "early warning", "early-warning", "margin", "headroom", "before the", "so the sla", "before contract"]],
            },
            {
              id: "m17-c2-r4",
              label:
                "Explains that an SLA is a contract with consequences such as credits, reflecting minimum acceptable service rather than the engineering target",
              keywords: [["contract", "credit", "penalt", "consequence", "legal", "commit", "obligation", "refund"]],
            },
          ],
        },
      },
      {
        id: "m17-c3",
        moduleId: "m17",
        lessonId: "m17-l01",
        name: "Burn rate and error-budget policy",
        summary:
          "Burn rate measures how many times faster than sustainable the error budget is being spent. An error-budget policy pre-agrees what the team does when the budget runs low, turning reliability from an argument into a rule.",
        keyIdeas: [
          "Burn rate = observed error rate / error budget rate. With a 99.9% SLO (0.1% budget), 1% errors burn at 10x and would exhaust the 30-day budget in 3 days; 2% errors burn at 20x and last about 36 hours; long-lived burn at 1x lands exactly at the SLO.",
          "Multiwindow burn-rate alerts combine a short window and a long window: fast severe burns page within minutes, slow burns open tickets, and requiring both windows to agree reduces pages from brief spikes.",
          "An error-budget policy names pre-agreed actions: while the budget is healthy, ship at normal cadence; as it runs low, add review and reliability work; when it is exhausted, freeze risky releases and prioritize reliability until the service is back within target.",
          "Error budgets exist to be spent on change, not displayed as a score. A policy with no consequence for exhaustion is just a dashboard, and a target of 100% reliability is the wrong goal because it makes every release an outage risk.",
        ],
        recall: {
          prompt:
            "A 99.9% SLO over rolling 30 days has a 0.1% error budget. Errors run at 2% for 10 minutes. Calculate the burn rate and how long the full 30-day budget would last at that rate, then name the policy action and why alerts use more than one window.",
          rubric: [
            {
              id: "m17-c3-r1",
              label: "Calculates a burn rate of 20x (2% observed error rate divided by the 0.1% budget)",
              keywords: [["20", "twenty", "20x"], ["burns", "burning", "burned", "times", "rates"]],
            },
            {
              id: "m17-c3-r2",
              label: "States the 30-day budget would be exhausted in about 1.5 days (36 hours) if the rate continued",
              keywords: [["1.5", "1 5", "36", "36h", "day and a half", "one and a half", "1 5 days", "a day and a half"]],
            },
            {
              id: "m17-c3-r3",
              label:
                "Names a policy action: page or alert the on-call, halt or roll back the rollout, freeze risky releases, and redirect engineering to reliability until burn is back within target",
              keywords: [
                ["rollback", "roll back", "halt", "halts", "halted", "freeze", "stop", "stops", "stopped", "paused", "revert", "page", "pages", "paged", "paging", "alerted"],
                ["policy", "reliability", "release", "deploy", "incident", "budget"],
              ],
            },
            {
              id: "m17-c3-r4",
              label:
                "Explains multiwindow alerting: a short window catches fast severe burns quickly, a longer window confirms real burn and catches slow leaks while reducing noise",
              keywords: [["short window", "long window", "two window", "multi-window", "multiwindow", "multiple window", "short and long", "both windows", "longer window", "shorter window", "faster", "slower", "confirm", "false", "noise"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m16-l01"],
    problem: {
      title: "The payments team that promises four nines and ships three times a day",
      scenario:
        "ChargeFlow's payments API handles 1.2 billion create-charge requests a month. Product wants to promise 99.99% availability because 'payments deserve it', engineering deploys three times a day and has no error-budget policy, and last month's measured availability was 99.93%. An enterprise customer is negotiating a 99.9% uptime clause with service credits, and product also wants to ship a new automatic-retry feature next sprint.",
      prediction: {
        prompt: "Which target and operating structure is most defensible?",
        options: [
          { id: "a", text: "Commit to 99.99% in the customer SLA and keep the same release pace, because payments demand the highest possible bar." },
          { id: "b", text: "Run an internal SLO slightly above the external SLA (for example 99.95% internal for the charge SLI and 99.9% contractual), and adopt a pre-agreed error-budget policy that trades release risk against reliability work." },
          { id: "c", text: "Drop formal targets and rely on customer complaints and monthly availability reports to decide when to slow down." },
          { id: "d", text: "Set the internal SLO to 100% so the team never has to debate how much unreliability is acceptable." },
        ],
        correctIds: ["b"],
        explanation:
          "An external SLA should state the minimum you commit to customers; an internal SLO set tighter than the SLA gives you an early-warning zone where you can fix problems before credits and churn are triggered. The error budget from that SLO (1 - 99.95% over 30 days is 21m 36s) makes reliability a shared, finite resource, and the policy tells the team what happens when it runs out. Four nines for everything leaves a 4m 19s monthly budget that is incompatible with three deploys a day and without a policy it is just a hope. One hundred percent is unattainable and would freeze all change; complaints and monthly reports are lagging indicators that arrive after customers are already harmed.",
      },
    },
    concept: {
      heading: "Reliability is a product requirement with a number and a rule",
      plain:
        "An SLI measures service quality the way a user experiences it. An SLO is the target you set for that measure. An SLA is the contract you sign with customers, with money or service consequences attached. The gap between 100% and your SLO is the error budget: a quantified amount of unreliability you are allowed to spend on shipping changes. An error-budget policy is the pre-agreed rule for what happens when that budget runs low, so the team does not renegotiate reliability in the middle of an incident.",
      analogy:
        "An error budget is like a monthly data allowance on a phone plan. The allowance is not a target to burn through, but knowing how much is left changes how freely you stream. A plan without a rule for what happens when the data runs out is just a number on a bill; a policy - stop streaming, buy a top-up, or wait for reset - is what turns the number into a decision. And just as you would not buy a 100 GB plan for a sensor that sends one text a day, you do not buy four nines for an avatar upload.",
      definition:
        "A service level indicator (SLI) is a quantitative measure of user-perceived service quality, typically good events divided by valid events. A service level objective (SLO) is a target value or range for an SLI over a time window. A service level agreement (SLA) is a contract with consequences if the service misses an agreed level. The error budget is 1 minus the SLO, expressed in failed events or downtime over the window. Burn rate is the observed error rate divided by the error-budget rate, expressed as a multiple.",
      example:
        "For ChargeFlow's create-charge endpoint, the SLI is measured at the edge load balancer: good events are valid charge requests that return 2xx, complete within 800 ms, and record exactly one correct charge in the ledger; valid events are all non-duplicate charge requests from authenticated merchants, excluding 4xx validation errors. With a 99.95% internal SLO over a rolling 30 days, the error budget is 0.05% of 43,200 minutes, or 21m 36s of full-outage equivalent. A 99.9% SLA with service credits leaves 43m 12s and sits below the internal target, so the team starts fixing things while the budget is half gone rather than after a customer has filed a credit claim.",
      blocks: [
        {
          title: "The arithmetic of nines (30-day month = 43,200 minutes)",
          body:
            "99% allows 432 minutes (7h 12m) of full outage per 30 days. 99.9% allows 43.2 minutes (43m 12s). 99.95% allows 21.6 minutes (21m 36s). 99.99% allows 4.32 minutes (4m 19s). 99.999% allows 0.432 minutes, about 25.9 seconds. Every extra nine cuts the budget by 10x while multiplying the engineering cost of redundancy, testing, and change control. These are full-outage equivalents: for a ratio SLI, a 0.1% error budget can be spent as 0.1% of requests failing for the whole month, or 1% failing for about 3 days, or 100% failing for 43m 12s. Contracts should state whether the window is calendar-month or rolling, because the permitted minutes differ slightly for a 28-, 30-, or 31-day month.",
        },
        {
          title: "SLIs from the user's perspective - and the correctness trap",
          body:
            "Measure where the user meets the system: the edge gateway, load balancer, or client, not just one internal service's handler. A request can fail at the CDN, the gateway, or an upstream dependency without ever reaching your code. More importantly, availability (2xx responses) is not the same as correctness: a 200 response that charges the wrong amount, returns a stale balance after a cache rollback, or creates a duplicate charge is a bad event. Good SLI types include availability (good / valid requests), latency (requests faster than a threshold / valid requests), correctness (requests processed with the right result / valid requests), freshness (data updated within a delay / valid reads), and durability (stored records still readable / records written). Define valid events honestly: excluding client 4xx validation errors is reasonable because the user supplied bad input; excluding any request that eventually failed after retries is just hiding failures. If an exclusion removes a large share of failures, it is gaming the metric.",
        },
        {
          title: "Burn rate without the hand-waving",
          body:
            "Burn rate answers 'how fast is the budget disappearing relative to the SLO?' With a 99.9% SLO the budget rate is 0.1%, so 0.1% errors is 1x burn and would use exactly the whole 30-day budget; 1% errors is 10x burn and would exhaust it in 3 days; 2% errors is 20x burn and would exhaust it in 1.5 days (36 hours). For orientation, 1 hour at 14.4x burn consumes 2% of a 30-day budget, 6 hours at 6x consumes 5%, and 3 days at 1x consumes 10%. Google's SRE Workbook uses exactly these shapes for multiwindow alerting: a short window (for example 1 hour) catches fast, severe incidents quickly; a longer window (for example 6 hours) confirms the burn is real and catches slow leaks; requiring both to be high avoids paging on a brief spike. A practical starter set is page at 14.4x over 1 hour and 6x over 6 hours, and open a ticket at 1x over 3 days, tuned to your own traffic and tolerance for pages.",
        },
        {
          title: "Error-budget policy: the rule you agree before the bad week",
          body:
            "An error-budget policy is written with product and engineering leadership in advance. A common shape: while at least 50% of the budget remains, ship at normal cadence and do not second-guess every deploy; when less than 25% remains or burn is high, risky launches on that journey need extra review and each team carries a reliability item; when the budget is exhausted, freeze non-urgent feature releases on the affected path, roll back risky changes first, and redirect engineering to reliability work until the service is back within target. Exceptions should have a named approver and an expiry date, not a vague agreement. Review which SLIs drove firefighting each month and adjust. The policy applies per SLO, not company-wide: a check-out freeze should not stop work on an internal admin tool that is within its own budget. When the window rolls and the budget recovers, normal cadence resumes - the freeze is a pause, not a punishment.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "From a user journey to an error-budget action",
        caption:
          "Each step narrows an abstract wish for reliability into a measurable target and a pre-agreed response.",
        alt: "Pipeline: user journey defines an SLI of good events over valid events measured at the edge; the SLI gets an SLO target over a window; the error budget is one minus the SLO; burn-rate alerts watch budget consumption; and the error-budget policy decides whether the team ships normally or freezes risky releases and does reliability work.",
        steps: [
          { label: "User journey", detail: "Create a charge, receive a refund, get a webhook", tone: "neutral" },
          { label: "SLI", detail: "Good events / valid events, measured at the edge", tone: "accent" },
          { label: "SLO", detail: "Target over a window, e.g., 99.95% over rolling 30 days", tone: "accent" },
          { label: "Error budget", detail: "1 - SLO = 21m 36s of full-outage equivalent", tone: "neutral" },
          { label: "Burn-rate alerts", detail: "Fast burn pages; slow burn opens a ticket", tone: "warn" },
          { label: "Policy action", detail: "Budget healthy: ship. Exhausted: freeze and fix.", tone: "good" },
        ],
      },
    },
    interaction: {
      kind: "decision",
      title: "Set reliability targets and an error-budget policy for ChargeFlow",
      description:
        "You are the lead engineer for ChargeFlow's payments API. Choose the SLI definition, target structure, alerting approach, and budget policy that will hold up in a contract negotiation and a bad deploy week.",
      objective:
        "Pick the sound reliability choices and reject targets or policies that either over-promise, hide failures, or have no consequence.",
      config: {
        scenario:
          "ChargeFlow processes card charges for 400 merchants through a create-charge endpoint that handled 1.2 billion requests last month (about 460 requests/second on average, peaking near 1,400). The team deploys three times a day, has one on-call rotation, and is negotiating its first enterprise contract with a 99.9% uptime clause and service credits. Product wants to ship an automatic-retry feature next sprint. Leadership asks you to define the reliability targets and the error-budget policy.",
        instruction:
          "Select 3 or 4 choices that form a defensible SLI/SLO/SLA structure and error-budget policy. Sound choices add points; harmful choices subtract points. Passing requires the sound set with no harmful selections.",
        options: [
          {
            id: "sli-edge-charge",
            label: "Primary SLI at the edge: valid create-charge requests that return a correct, non-duplicate charge result within 800 ms",
            description:
              "Valid events are authenticated, non-duplicate charge requests arriving at the edge, excluding client 4xx validation errors. Good events must be 2xx, correctly priced, recorded exactly once, and within 800 ms.",
            weight: 1,
            feedback:
              "Sound. It measures the complete user outcome at the boundary, counts latency and correctness as part of quality, and documents exclusions that are principled rather than failure-hiding.",
          },
          {
            id: "slo-sla-buffer",
            label: "Internal SLO of 99.95% over a rolling 30 days, with an external SLA of 99.9% and service credits",
            description:
              "The 99.95% SLO allows 21m 36s of error budget per 30 days; the 99.9% SLA allows 43m 12s, so the team gets an early-warning buffer before credits and contract consequences apply.",
            weight: 1,
            feedback:
              "Sound. A tighter internal SLO with a looser contractual SLA is the standard structure: you start fixing reliability while the budget is partly spent, before customers are entitled to remedies.",
          },
          {
            id: "burn-policy",
            label: "Pre-agreed error-budget policy with burn-rate alerts: at exhaustion, freeze risky releases, roll back, fix reliability, and resume when back in budget",
            description:
              "Page on fast burn (for example 14.4x over 1 hour or 6x over 6 hours), open tickets for slow burn, and pre-agree actions: normal cadence while healthy, extra review when low, freeze and reliability work when exhausted, with a named approver and expiry for exceptions.",
            weight: 1,
            feedback:
              "Sound. Burn-rate alerting ties detection to how fast budget disappears, and the policy removes negotiation during an incident. The exception path keeps the rule from becoming a blanket veto.",
          },
          {
            id: "four-nines-everything",
            label: "Target 99.99% for every endpoint, including merchant report downloads and webhook retries, because payments demand the highest bar",
            description:
              "One bar for all features, leaving a 4m 19s monthly budget everywhere and implying the same redundancy, testing, and change control for reports as for charging a card.",
            weight: -3,
            feedback:
              "Harmful. One bar for everything wastes money and slows releases on low-risk journeys; reports may be fine at 99.5%. Tier SLOs by user journey and impact, and reserve four nines for a specific case that has been costed.",
          },
          {
            id: "sla-as-target",
            label: "Make the 99.9% SLA the engineering target and review availability in the monthly customer report",
            description:
              "No tighter internal SLO and no burn-rate alerting; the team finds out from the monthly SLA report whether the target was missed.",
            weight: -3,
            feedback:
              "Harmful. The SLA is a lagging contractual floor, not an operating target. Without a buffer, the first warning of trouble is a breach; monthly reporting arrives long after users were harmed. SLOs should be tighter and alerted in near real time.",
          },
          {
            id: "policy-no-consequence",
            label: "Publish the budget on a dashboard, and when it hits zero escalate to a weekly meeting to decide case by case whether to slow down",
            description:
              "The team tracks the error budget, but no action is agreed in advance; each time the budget is exhausted, leadership meets to debate releases one by one.",
            weight: -3,
            feedback:
              "Harmful. A budget without a pre-agreed consequence is just a dashboard. Debating case by case during a bad week adds delay and pressure to keep shipping; the policy must be written while things are calm.",
          },
        ],
        minSelections: 3,
        maxSelections: 4,
        passScore: 0.6,
        expertNote:
          "The defensible package - SLI at the edge with correctness and latency, a 99.95% internal SLO above a 99.9% SLA, burn-rate alerts, and a pre-agreed freeze-and-fix policy - fits together: the SLI sees what users feel, the buffer gives room to react, burn rate gives early warning, and the policy turns warning into action. The harmful options each fail one of those links: uniform four nines ignores tiering, an SLA-as-target has no buffer or early warning, and a budget with no consequence cannot change behaviour when it matters.",
      } satisfies DecisionConfig,
    },
    worked: {
      title: "Negotiating reliability targets for a payments API",
      scenario:
        "ChargeFlow handles 1.2 billion create-charge requests per 30 days. Last month: 99.97% of edge charge requests succeeded (12m 57s of full-outage equivalent consumed), 99.94% completed within 800 ms, and 99.7% of webhooks were delivered within 60 seconds. The enterprise customer wants a 99.9% SLA with credits; product wants a retry feature next sprint; the team deploys three times a day.",
      steps: [
        {
          decision:
            "Define SLIs at the edge for the three user journeys: charge (availability and correctness: 2xx, correctly priced, exactly one ledger entry, within 800 ms), refunds (correct amount within 24 hours), and webhooks (delivered and acknowledged within 60 s).",
          why:
            "Users experience the whole journey. A 200 response with a wrong or duplicate charge is a failure even though an internal availability metric looks perfect. Correctness belongs in the SLI for a payments product because that is the failure customers escalate.",
          tradeoff:
            "Correctness SLIs need a reconciliation source (ledger versus processor) and careful definitions, which adds work before you can publish a number. Measuring only inside the service is easier but blind to gateway failures, provider errors, and wrong-charge bugs.",
        },
        {
          decision:
            "Tier the targets: internal SLO 99.95% availability for charges over a rolling 30 days (budget 21m 36s), 99.9% of charges correct within 800 ms, 99.5% of webhooks delivered within 60 s, and 99.5% for merchant report endpoints. Offer the customer a 99.9% SLA (budget 43m 12s) with credits on charge availability only.",
          why:
            "The internal SLO sits above the SLA, so the team enters a warning zone while there is still headroom before contract remedies. Last month's 12m 57s of burn already used about 60% of a 99.95% budget, which correctly signals that availability needs attention without breaching the SLA. Webhooks and reports do not deserve the same spend as charging a card.",
          tradeoff:
            "A 21m 36s internal budget is half the SLA's 43m 12s, so the team must slow down for reliability sooner than the contract strictly requires. That is the point of the buffer, but it must be negotiated with product so the policy has teeth.",
        },
        {
          decision:
            "Alert on burn rate rather than raw error rate: page at 14.4x over 1 hour or 6x over 6 hours on charge availability and correctness, open a ticket at 1x over 3 days, and wire fast-burn pages to pause the current rollout automatically.",
          why:
            "Burn rate expresses alert urgency in units of budget: 14.4x over an hour spends 2% of the monthly budget, which is a real incident, while 0.3% errors for a minute is noise. Correctness burn catches wrong-charge bugs that availability burn would miss entirely. Auto-pausing the rollout shortens exposure to a bad deploy.",
          tradeoff:
            "Multiwindow alerts mean more rules to tune and maintain, and a strict fast-burn threshold can page on brief provider blips. Aggregating over the long window before paging and routing short spikes to a ticket keeps pages trustworthy.",
        },
        {
          decision:
            "Adopt an error-budget policy owned jointly by product and engineering: at normal cadence while at least 50% of budget remains; below 25% or high burn, risky releases on the charge path need extra review and each squad carries a reliability item; when exhausted, freeze non-urgent charge-path releases, roll back first, and run reliability work until burn returns within target, with a named approver and expiry for exceptions.",
          why:
            "Pre-agreed rules remove negotiation from the middle of an incident, make reliability a shared budget with product, and let the team spend the budget deliberately on shipping when healthy. Last month's burn shows the policy would already have triggered extra review, not a surprise breach.",
          tradeoff:
            "Freezes can delay revenue features and may need an executive exception path. Because the policy applies per SLO, a charge-path freeze does not stop unrelated work, which keeps the rule targeted and credible.",
        },
      ],
      takeaway:
        "A defensible reliability contract starts with what users experience, sets an internal target above the external promise, alerts on how fast the error budget is burning, and decides in advance what happens when it is gone.",
    },
    practice: {
      title: "Write the reliability contract for a subscription billing service",
      prompt:
        "InvoiceRunner bills 4,000 SaaS customers. It charges about 20 million invoices a month through an on-demand POST /invoices/charge endpoint and a nightly batch. Measured over the last 30 days: 99.97% success ratio on on-demand charges, p99 latency of 900 ms, 0.4% of webhooks delivered later than 5 minutes, and one 25-minute batch delay. An enterprise buyer asks for a 99.9% SLA with 10% service credits. The team deploys twice a week. Write the reliability contract: (1) SLI definitions (good and valid events) for at least two user journeys; (2) SLOs with windows and the error-budget arithmetic for each; (3) an SLA recommendation that is looser than the internal SLO; (4) burn-rate alert thresholds; (5) the error-budget policy actions when 50% of budget remains and when it reaches 0%; and (6) three things you would deliberately not promise.",
      hints: [
        "Start with the journeys: charging an invoice on demand, running the nightly batch, and delivering webhooks. For each, ask what a customer would call a bad outcome, including wrong amounts, duplicates, and stale delivery.",
        "Use 43,200 minutes for a 30-day month: multiply by (1 - SLO) to get the budget in minutes. Compare each proposed SLO with the last 30 days of measured performance so the target is neither fantasy nor trivially loose.",
        "For each burn-rate alert, write the threshold, the short and long windows, and whether it pages or opens a ticket. Then make the policy state who is responsible for what at 50% remaining and at 0%.",
      ],
      checklist: [
        "Each SLI names the user journey, the good event, the valid events and exclusions, and where it is measured (edge, batch scheduler, webhook sender).",
        "Correctness is covered explicitly: a 200 response with the wrong amount or a duplicate charge is a bad event, not a success.",
        "SLOs are tiered by journey and their error budgets are calculated in minutes or seconds per 30-day window.",
        "The external SLA is looser than the internal SLO and clearly scoped to what the vendor controls.",
        "Burn-rate alerts use at least two windows and distinguish page from ticket, with thresholds justified in budget terms.",
        "Error-budget policy actions at 50% remaining and at 0% are specific, pre-agreed, owned, and have an exception process.",
        "The 'do not promise' list rejects at least one over-ask (for example 99.99% or real-time batch guarantees) with a reason.",
      ],
      modelAnswer:
        "Scope: the reliability contract covers three journeys - on-demand charging via POST /invoices/charge, the nightly charge batch, and webhook delivery.\n\nSLIs. (1) On-demand charge availability and correctness, measured at the edge: valid events are authenticated charge requests excluding client 4xx validation errors and idempotent retries of an already-completed request; good events return 2xx, record exactly one charge at the amount on the invoice, and complete within 2 seconds. (2) Batch timeliness and success, measured by the batch scheduler and ledger: valid events are invoices due on the schedule; good events are attempted within 10 minutes of schedule, succeed on first attempt, and never double-charge when retried. (3) Webhook freshness, measured at the sender: valid events are webhook deliveries to customer endpoints that responded 2xx within 10 seconds at least once in the window (a customer endpoint that is down for days is not our SLI failure beyond our retry policy, though we still retry); good events are delivered and acknowledged within 5 minutes. (4) Report freshness for the dashboard, measured at the read API: reads reflect charges completed more than 2 minutes ago.\n\nSLOs and budgets (rolling 30 days = 43,200 minutes). On-demand charge availability/correctness: 99.95% SLO, budget 21m 36s; current 99.97% uses about 12m 57s, so the target is met with a slim margin. On-demand charge latency: 99.9% of valid charges complete within 2 seconds (budget 43m 12s; p99 is currently 900 ms, so this is achievable). Batch: 99.5% of invoices good, budget 3h 36m; the recent 25-minute delay used about 12% of that budget. Webhooks: 99.5% delivered within 5 minutes, budget 3h 36m; current 0.4% beyond 5 minutes meets it with little room, so it gets a reliability item. Dashboard freshness: 99.5%, budget 3h 36m.\n\nSLA recommendation. Offer 99.9% availability with 10% service credits for on-demand charge requests only (budget 43m 12s), measured at the edge on all non-4xx charge requests, excluding scheduled maintenance announced 72 hours ahead and failures caused by the customer's credentials or upstream bank/processor outages as defined in the contract. Do not extend the SLA to batch completion times, webhook delivery, or dashboard freshness; publish those as SLOs with status reporting instead. With an internal SLO of 99.95%, 21m 36s of internal budget must burn before the SLA is even at risk, and the SLA is breached only after 43m 12s.\n\nBurn-rate alerts. Availability/correctness: page at 14.4x over 1 hour and 6x over 6 hours; ticket at 1x over 3 days. Latency: page at 14.4x over 1 hour and 6x over 6 hours on the 2-second threshold SLI. Batch and webhooks: page at 6x over 6 hours, ticket at 1x over 3 days; batch delay beyond 60 minutes is also an ops page. Fast-burn pages automatically pause the current deploy.\n\nError-budget policy. At 50% of budget consumed with less than half the window left (or burn above 6x), the owning squad adds a reliability item to the next sprint, risky releases on that journey need an SRE review, and the product manager is notified. At 0% budget, non-urgent feature releases on the affected journey freeze, rollback-first is the default for regressions, the squad works on reliability until the 6-hour and 1-day burn rates are back within target, and exceptions require a named director's approval with an expiry of no more than one week. Normal cadence resumes when the window rolls and the budget is healthy again.\n\nWhat I would not promise. (1) 99.99%: a 4m 19s monthly budget would force a level of redundancy and change control the team and price point cannot support; the buyer has not asked for it specifically and it would radically slow deploys. (2) Real-time batch completion or a hard SLA on the nightly run: batches share infrastructure and bank processing windows vary; we commit to a 99.5% SLO and status transparency instead. (3) Webhook delivery for customer endpoints that continuously reject requests, or any responsibility for delays inside the card networks and banks beyond prompt retries and clear status reporting. (4) Availability during customer-caused failures such as revoked API keys or misconfigured invoice schedules; these are excluded from valid events.",
    },
    questions: [
      {
        id: "m17-l01-q1",
        lessonId: "m17-l01",
        conceptId: "m17-c2",
        type: "mcq",
        prompt:
          "A 30-day month contains 43,200 minutes. What are the error budgets for a 99.9% availability SLO and a 99.99% availability SLO?",
        options: [
          { id: "a", text: "43 minutes 12 seconds and 4 minutes 19 seconds." },
          { id: "b", text: "7 hours 12 minutes and 43 minutes 12 seconds." },
          { id: "c", text: "4 minutes 19 seconds and 26 seconds." },
          { id: "d", text: "43 minutes 12 seconds and 43.2 seconds." },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "0.1% of 43,200 minutes is 43.2 minutes, or 43m 12s. 0.01% of 43,200 minutes is 4.32 minutes, or 4m 19s. One extra nine cuts the monthly budget by a factor of ten.",
          concept:
            "Error budget = 1 - SLO, expressed in time or failed events over the window. For a 30-day month, 100% - 99.9% = 0.1%, and 100% - 99.99% = 0.01%.",
          production:
            "This arithmetic decides whether a target is realistic: a 99.99% target leaves under five minutes a month, less than a single bad deploy and recovery, while 99.9% leaves 43 minutes.",
          interview:
            "Be able to derive the numbers on the spot: 30 days x 24 hours x 60 minutes = 43,200 minutes, then multiply by (1 - SLO). Add that each nine is 10x harder.",
          options: {
            a: "Correct. 43m 12s for 99.9% and 4m 19s for 99.99%.",
            b: "These are the budgets for 99% (7h 12m) and 99.9% (43m 12s); each is one nine looser than the question.",
            c: "These are the budgets for 99.99% (4m 19s) and 99.999% (0.432 min, about 26 seconds).",
            d: "The first value is right, but 99.99% allows 0.01% of 43,200 minutes, which is 4.32 minutes (259 seconds), not 43.2 seconds.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m17-l01-q2",
        lessonId: "m17-l01",
        conceptId: "m17-c1",
        type: "multi",
        prompt: "Which choices are sound when defining SLIs, SLOs, and SLAs for a payments API? Select all that apply.",
        options: [
          { id: "a", text: "Define valid events at the boundary users hit, such as requests arriving at the edge load balancer, and exclude client-side validation errors." },
          { id: "b", text: "Count any HTTP 200 as a good event, even if the response body reports that the processor declined the charge or contains stale balance data." },
          { id: "c", text: "Set the external SLA slightly looser than the internal SLO so the SLO acts as an early-warning buffer before contractual consequences apply." },
          { id: "d", text: "Set every internal SLO to 99.99% because more nines can only improve user trust." },
        ],
        correct: ["a", "c"],
        explanation: {
          correct:
            "Measuring at the user boundary with principled exclusions captures failures the user actually experiences, and a tighter internal SLO creates room to react before an SLA breach triggers credits. A 200 response is not automatically good if the charge was declined or the data is wrong, and a blanket 99.99% ignores tiering and cost.",
          concept:
            "SLIs must reflect user-perceived quality (availability plus correctness and latency); SLOs are internal targets chosen for user needs and cost; SLAs are contractual floors that should sit below the SLO.",
          production:
            "Availability-only SLIs regularly miss 'silent' failures such as stale cache reads, mispriced charges, or declined payments returned with 200. Pairing them with correctness checks and edge measurement is how payments teams detect them.",
          interview:
            "When asked to define reliability for a payment system, say what counts as good and valid, why correctness matters beyond status codes, and why the SLA should be looser than the SLO.",
          options: {
            a: "Correct. Edge measurement sees the journey the user sees, and excluding client validation errors avoids counting user mistakes as service failures.",
            b: "Wrong. A 200 with a declined charge or stale balance is a failed user outcome; the SLI needs a correctness condition, not just a status code.",
            c: "Correct. The buffer means the team is alerted and fixes reliability while the budget is partly spent, before customers are owed credits.",
            d: "Wrong. Four nines for everything multiplies cost and slows releases on low-risk features; tier SLOs by journey and impact.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m17-l01-q3",
        lessonId: "m17-l01",
        conceptId: "m17-c3",
        type: "short",
        prompt:
          "A 99.9% SLO over a rolling 30 days has a 0.1% error budget. At 09:00 a bad deploy causes 2% of requests to fail. Calculate the burn rate and how long the full 30-day budget would last at that rate. Describe what an error-budget policy should do in the next hour, and explain why burn-rate alerts should use more than one window.",
        rubric: [
          {
            id: "m17-l01-q3-r1",
            label: "Calculates the burn rate as 20x",
            keywords: [["20", "twenty", "20x"], ["burns", "burning", "burned", "times", "rates"]],
          },
          {
            id: "m17-l01-q3-r2",
            label: "States the 30-day budget would be exhausted in about 1.5 days (36 hours) if the rate persisted",
            keywords: [["1.5", "1 5", "36", "36h", "day and a half", "one and a half", "1 5 days", "a day and a half"]],
          },
          {
            id: "m17-l01-q3-r3",
            label:
              "Applies the policy: page the on-call, stop or roll back the deploy, and freeze risky releases until burn is back within target",
            keywords: [
              ["rollback", "roll back", "halt", "halts", "halted", "freeze", "stop", "stops", "stopped", "paused", "revert", "page", "pages", "paged", "paging", "alerted", "incident"],
              ["reliability", "release", "deploy", "policy", "rollout", "budget"],
            ],
          },
          {
            id: "m17-l01-q3-r4",
            label:
              "Justifies multiwindow alerting: a short window detects fast severe burn quickly, a longer window confirms real burn and catches slow burns while reducing noise",
            keywords: [["short window", "long window", "two window", "multi-window", "multiwindow", "multiple window", "short and long", "both windows", "longer window", "shorter window", "faster", "slower", "confirm", "false", "noise"]],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "Burn rate is 2% divided by the 0.1% budget, which is 20x. At 20x, a 30-day budget would be used up in 30 / 20 = 1.5 days, or 36 hours, if the error rate continued. Ten minutes at 20x consumes about 0.46% of the monthly budget (10 x 20 / 43,200), small in absolute terms, but the burn rate is severe and the cause is a known bad deploy, so the policy should page immediately, stop or roll back the deploy, and hold risky releases on that path until burn returns within target. Multiwindow alerting pairs a short window (for example 1 hour) with a longer window (for example 6 hours): the short window pages quickly on fast outages, the long window confirms sustained burn and catches slow leaks that never trip a short threshold, and requiring both to agree avoids paging on brief spikes.",
          concept:
            "Burn rate = observed error rate / (1 - SLO). It converts an error rate into how fast the error budget is being consumed, which lets alert urgency scale with budget impact rather than an arbitrary error threshold.",
          production:
            "A 2% error rate for a few minutes is often a deploy or dependency blip. Wiring the page to pause the rollout automatically cuts the exposure from tens of minutes to seconds and shortens the incident.",
          interview:
            "Show the division explicitly ('2% over 0.1% is 20x; 30 days divided by 20 is 1.5 days'), then connect the number to a pre-agreed action and explain why two windows beat one.",
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m17-l01-q4",
        lessonId: "m17-l01",
        conceptId: "m17-c1",
        type: "scenario",
        prompt:
          "Checkout's availability SLI shows 99.98% and no alert fired. However, after a pricing-service cache rollback, 3% of charges were processed at last week's prices for 40 minutes, and merchants reported it. Which assessment is best?",
        options: [
          { id: "a", text: "Nothing is wrong with the SLI; pricing runs in a separate service, so its errors are outside checkout's reliability." },
          { id: "b", text: "The SLI missed a correctness failure: charges returned 200 but were wrong, so the team needs a correctness SLI (for example charges priced within tolerance of the catalog) with its own burn-rate alert." },
          { id: "c", text: "The availability SLI should be redefined to exclude requests that touched the pricing cache." },
          { id: "d", text: "The error budget absorbed the incident, so no metric or follow-up is needed." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Availability counted the wrong thing as success: every charge returned 200, so 99.98% looked healthy while 3% of charges were wrong for 40 minutes. A user-centred SLI for payments must include correctness - whether the charge amount matched the catalog - measured at the edge. With a correctness SLI and burn-rate alert, 3% wrong for 40 minutes would stand out sharply against a sub-1% budget and page the team.",
          concept:
            "SLIs quantify user-perceived quality, and correctness is a distinct dimension from availability. A response can be technically successful and still be a bad event.",
          production:
            "Stale caches and bad config rollbacks are a classic source of 'up but wrong' incidents. Many teams add periodic synthetic correctness checks (known probes priced against the catalog) or ledger reconciliation to detect them.",
          interview:
            "Say that availability alone is not enough for transactional systems: name correctness, latency, and freshness as candidate SLIs and pick the ones tied to user harm.",
          options: {
            a: "Wrong. Users experienced a wrong charge from checkout; the internal service boundary is irrelevant to the SLI, which should be measured at the user edge and include correctness.",
            b: "Correct. The failure was wrong charges with 200 responses, so an edge correctness SLI and burn-rate alert would have caught it; availability alone cannot.",
            c: "Wrong. Excluding the affected requests hides a real user-impacting failure and turns the SLI into a vanity metric.",
            d: "Wrong. The availability budget absorbed nothing because it never saw the failure, and 'no follow-up' guarantees the same blind spot next time.",
          },
        },
        difficulty: 3,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain SLIs, SLOs, SLAs, error budgets, and the error-budget policy to a product manager who is negotiating an enterprise contract and wants to promise 99.99% availability.",
      audience: "A product manager preparing for an enterprise contract negotiation",
      rubric: [
        {
          id: "m17-tb-r1",
          label: "Defines SLI as a user-centred ratio of good events to valid events, including correctness as well as availability",
          keywords: [
            ["good", "valid", "ratios", "proportion"],
            ["user", "users", "edge", "correct", "experience", "boundary"],
          ],
        },
        {
          id: "m17-tb-r2",
          label: "Distinguishes SLO (internal target) from SLA (contract with consequences) and explains the buffer between them",
          keywords: [
            ["slo", "internal"],
            ["sla", "contract", "credit", "penalt", "consequence"],
            ["buffer", "tighter", "looser", "margin", "headroom", "before"],
          ],
        },
        {
          id: "m17-tb-r3",
          label: "Quantifies error budgets: 99.9% is about 43 minutes a month, 99.99% is about 4 minutes, and each nine costs 10x more",
          keywords: [
            ["43", "21", "4m", "4 min", "4.3", "minute"],
            ["10x", "ten times", "factor of ten", "exponen", "cost", "costs", "harder", "budget"],
          ],
        },
        {
          id: "m17-tb-r4",
          label: "Explains burn rate and the pre-agreed policy: ship while budget is healthy, freeze and fix reliability when it is exhausted",
          keywords: [
            ["burn", "burns", "burning", "faster", "slower", "rate", "rates"],
            ["freeze", "paused", "stop", "stops", "stopped", "slow down", "prioriti", "reliability", "rollback", "roll back"],
          ],
        },
      ],
      sampleAnswer:
        "An SLI is the number we use to describe reliability from the customer's point of view: good events divided by valid events. For charging a card, a good event is not just any 200 response - it is a correctly priced, non-duplicate charge returned within our latency limit, measured at the edge where the merchant meets our API. An SLO is the internal target we set for that SLI over a window, for example 99.95% over a rolling 30 days. An SLA is the contract we sign with the customer, with service credits if we miss it; it should be looser than our SLO, such as 99.9%, so the SLO is a warning zone where we fix things before credits are triggered.\n\nThe difference between 100% and the SLO is the error budget. A 99.9% monthly SLO allows about 43 minutes of full outage; 99.99% allows about 4 minutes 19 seconds. That tenth of the allowance is why 99.99% is not just a slightly better promise: it costs roughly ten times more in redundancy, testing, and slower releases, and with three deploys a day we would have almost no room to change anything. For 99.95% internal and 99.9% contractual, we have 21m 36s of internal budget; last month's 99.97% already used about 60% of it, so the honest conversation is about reliability work on the charge path, not a four-nines promise.\n\nWe alert on burn rate - how fast the budget is disappearing - so a bad deploy pages within minutes. And we agree the error-budget policy in advance: while the budget is healthy we ship at normal cadence; when it runs low we add review and reliability work; if it is exhausted we freeze risky releases on that journey, roll back regressions first, and fix reliability until we are back in budget. That way reliability is a shared budget with product, not an argument we have during an incident.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "An SLI is good events over valid events, measured at the user boundary; for payments it must include correctness and latency, not just non-5xx responses.",
        "An SLO is the internal target over a window, an SLA is a contract with consequences, and the SLO should be tighter than the SLA so the error budget is an early-warning buffer.",
        "Error budget = 1 - SLO: in a 30-day month, 99.9% allows 43m 12s and 99.99% allows 4m 19s; tier targets by journey because every nine costs 10x more.",
        "Burn rate turns error rates into budget terms (20x at 2% errors against a 0.1% budget), multiwindow alerts catch fast and slow burns, and an error-budget policy pre-agrees freeze-and-fix actions before the bad week.",
      ],
      interviewLine:
        "I define SLIs from the user's edge, including correctness, set an internal SLO above the external SLA so the error budget is a buffer, and alert on burn rate so the error-budget policy decides when we ship and when we freeze and fix.",
      furtherReading: [
        {
          title: "Service Level Objectives (Site Reliability Engineering, Chapter 4)",
          publisher: "Google",
          url: "https://sre.google/sre-book/service-level-objectives/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Alerting on SLOs (The Site Reliability Workbook, Chapter 5)",
          publisher: "Google",
          url: "https://sre.google/workbook/alerting-on-slos/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Error Budget Policy (The Site Reliability Workbook)",
          publisher: "Google",
          url: "https://sre.google/workbook/error-budget-policy/",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m18-l01",
    moduleId: "m18",
    position: 3,
    title: "Application and Infrastructure Security",
    objective:
      "Threat-model a multi-tenant document app and choose sound controls for identity, authorisation, tenant isolation, data protection, secrets, and common web and network attacks while rejecting harmful shortcuts.",
    estimatedMinutes: 45,
    difficulty: "advanced",
    kind: "standard",
    concepts: [
      {
        id: "m18-c1",
        moduleId: "m18",
        lessonId: "m18-l01",
        name: "Identity and access: authentication, authorisation, sessions and tokens",
        summary:
          "Authentication establishes who is calling; authorisation decides what that principal may do to which resource, enforced server-side on every request. Sessions and JWTs trade revocation and storage against stateless verification, and browser cookies need protective attributes.",
        keyIdeas: [
          "Authentication proves identity; authorisation decides whether this principal may perform this action on this resource. Enforce it server-side, deny by default, on every request - hiding a button or checking a role only in the UI is not a control.",
          "Server-side sessions keep state on the server, so revocation is immediate and the cookie can be an opaque random ID. Signed JWTs verify locally without a session lookup, but remain valid until they expire unless you add revocation checks, so access tokens should be short-lived and paired with revocable refresh tokens.",
          "For browser sessions use cookies marked HttpOnly, Secure, and SameSite=Lax or Strict; do not store session tokens in localStorage, where any injected script can read and exfiltrate them. A JWT is signed (JWS), not encrypted: anyone holding it can read its claims, so never put secrets, passwords, or unnecessary personal data in the payload.",
          "OAuth 2.0 delegates authorisation (an application acting for a user) and OpenID Connect adds authentication on top. For user-facing apps use the Authorization Code flow with PKCE, validate signature, issuer, audience, and expiry, and do not invent your own single sign-on or cryptography. RBAC assigns permissions to roles; ABAC or policy evaluates attributes such as tenant, ownership, classification, and time.",
        ],
        recall: {
          prompt:
            "When would you choose server-side sessions over JWTs for a web app, and what cookie attributes would you set?",
          rubric: [
            {
              id: "m18-c1-r1",
              label: "Chooses server sessions when immediate revocation, logout, or central control matters",
              keywords: [["revoke", "revocable", "revocation", "logout", "log out", "invalidat", "ban", "banned", "disable", "immediate", "central"]],
            },
            {
              id: "m18-c1-r2",
              label:
                "Contrasts the trade-off: JWTs verify statelessly and suit short-lived access tokens, but need short expiry and refresh or revocation handling",
              keywords: [["stateless", "session lookup", "short-lived", "short lived", "expiry", "expire", "refresh token", "refresh"]],
            },
            {
              id: "m18-c1-r3",
              label: "Sets the cookie attributes HttpOnly, Secure, and SameSite (Lax or Strict)",
              keywords: [["httponly"], ["secure"], ["samesite"]],
            },
            {
              id: "m18-c1-r4",
              label: "Rejects localStorage for session tokens because XSS can read it",
              keywords: [["localstorage", "local storage", "xss", "javascript", "script"]],
            },
          ],
        },
      },
      {
        id: "m18-c2",
        moduleId: "m18",
        lessonId: "m18-l01",
        name: "Tenant isolation, data protection, and secrets",
        summary:
          "In a multi-tenant system the tenant boundary is a security boundary: scope every query and object access to a tenant derived from the authenticated session, layer independent checks, encrypt data in transit and at rest, and keep secrets out of code, images, and logs.",
        keyIdeas: [
          "Derive tenant_id from the authenticated principal on the server, never from a client-supplied header, slug, or hidden field. An unguessable ID is not an authorisation check; fetching an object by ID without verifying the caller's right to it is an insecure direct object reference (IDOR).",
          "Layer tenant isolation: tenant-scoped repositories or queries, row-level security as defence in depth (policies enabled, the app role not a table owner or BYPASSRLS, per-transaction SET LOCAL so pooled connections do not leak tenant context), tenant-scoped object keys or buckets, and short-lived presigned URLs minted only after authorisation.",
          "Use TLS for data in transit and KMS-backed encryption at rest; envelope encryption with per-tenant data keys limits blast radius and supports crypto-shredding. Encryption is not access control: an application holding the key still needs authorisation checks.",
          "Secrets belong in a secret manager with rotation and short-lived credentials, never in source control, images, build logs, or chat. Logs, traces, and error reports must be scrubbed of tokens, passwords, card data, and personal data; audit trails record who accessed what, when, and from where without storing document contents.",
        ],
        recall: {
          prompt:
            "A handler loads /api/documents/:id by primary key and returns the document if the caller belongs to any tenant. Explain the vulnerability and two independent layers you would add so one missed check does not leak another tenant's documents.",
          rubric: [
            {
              id: "m18-c2-r1",
              label:
                "Identifies broken object-level authorisation (IDOR / cross-tenant access) rather than guessing IDs",
              keywords: [["idor", "insecure direct object", "object-level", "object level", "broken access control", "missing check", "ownership", "authorization", "authorisation", "cross-tenant", "cross tenant"]],
            },
            {
              id: "m18-c2-r2",
              label: "Derives the tenant from the authenticated session and scopes the database query by it",
              keywords: [["session", "authenticated", "principal", "server-side"], ["tenant", "where", "scoped", "queries", "filter"]],
            },
            {
              id: "m18-c2-r3",
              label:
                "Adds an independent data-layer control such as row-level security, composite tenant keys, tenant partitions, or separate schemas or buckets",
              keywords: [["row-level", "row level", "rls", "policy", "policies", "composite", "partition", "separate schema", "separate database", "per-tenant key", "per tenant key", "per-tenant bucket", "per tenant bucket"]],
            },
            {
              id: "m18-c2-r4",
              label:
                "Mentions a further check: RLS caveats, returning 404 for foreign resources, cross-tenant automated tests, or audit monitoring",
              keywords: [["bypassrls", "bypass", "table owner", "force row", "set local", "pool", "pools", "pooling", "404", "not found", "tested", "audits", "log", "logs", "logging", "alerted", "monitor"]],
            },
          ],
        },
      },
      {
        id: "m18-c3",
        moduleId: "m18",
        lessonId: "m18-l01",
        name: "Web, API, and network attack surfaces",
        summary:
          "Most breaches chain ordinary bugs: inject SQL, script the browser, forge requests, or trick the server into fetching internal URLs. Parameterise queries, encode output, protect state-changing requests, constrain egress, rate-limit abuse, and assume any single layer can fail.",
        keyIdeas: [
          "SQL injection: use parameterised queries or a query builder that binds values, never string concatenation; allowlist dynamic identifiers such as sort columns, and grant each database role only the privileges it needs.",
          "XSS: context-aware output encoding and auto-escaping templates plus a restrictive Content-Security-Policy. CSRF: SameSite cookies plus synchroniser tokens or double-submit checks for state-changing requests. Do not rest a whole boundary on a single control.",
          "SSRF: any feature that fetches a user-supplied URL (webhooks, previews, imports) can be aimed at internal services or the cloud metadata endpoint 169.254.169.254. Use an egress proxy or allowlist, resolve DNS and block private, loopback, link-local, and metadata addresses on the resolved IP including after redirects, and require IMDSv2 so metadata calls need a session token.",
          "Rate limits, quotas, and abuse detection per account, IP, and endpoint slow credential stuffing, scraping, and brute force; they are not authorisation. Defence in depth assumes one layer will fail and least privilege limits the blast radius - which is why a URL-preview worker should not hold a wildcard storage role or long-lived credentials.",
        ],
        recall: {
          prompt:
            "Explain how you would reduce SSRF risk in a 'fetch URL preview' feature, and why checking the URL string for 'localhost' or '169.254.169.254' is insufficient.",
          rubric: [
            {
              id: "m18-c3-r1",
              label:
                "Uses an egress proxy, allowlist, or isolated network for outbound fetches",
              keywords: [["allowlist", "allow list", "egress", "proxies", "dedicated", "isolated", "separate vpc", "no route", "sandbox"]],
            },
            {
              id: "m18-c3-r2",
              label:
                "Resolves DNS and blocks private, loopback, link-local, and metadata addresses on the resolved IP, including redirects",
              keywords: [
                ["resolve", "dns", "ip address", "resolved", "ip"],
                ["private", "link-local", "link local", "loopback", "169.254", "metadata", "internal"],
              ],
            },
            {
              id: "m18-c3-r3",
              label:
                "Explains why string checks fail: alternate IP encodings, DNS rebinding, redirects, IPv6 forms, or other internal hosts",
              keywords: [["redirect", "rebinding", "encode", "decimal", "ipv6", "hex", "octal", "other host", "alternate", "bypass", "resolve", "hostname", "dns"]],
            },
            {
              id: "m18-c3-r4",
              label:
                "Adds defence in depth: IMDSv2, least-privilege instance role with no storage access, timeouts and response size limits",
              keywords: [["imdsv2", "imds", "session token", "least privilege", "role", "credential", "timeout", "size", "limits", "isolated"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m04-l01", "m05-l01", "m16-l01"],
    problem: {
      title: "DocuSpace's pen-test findings, one week before the security review",
      scenario:
        "DocuSpace is a multi-tenant document platform with 12,000 business tenants. A pen test produced four findings. (1) The web app keeps a signed 24-hour JWT (containing email, role, and tenant) in localStorage, and revoked users stay logged in until it expires. (2) GET /api/documents/{id} loads a document by primary key and returns it to any authenticated user who knows the ID. (3) The 'preview from URL' feature fetches any URL a user pastes, and the API runs with an instance role that can read the shared document bucket. (4) Sessions for the server-rendered pages are set as cookies without HttpOnly or Secure flags. The team can only complete one remediation before a partner's security review tomorrow.",
      prediction: {
        prompt: "Which finding is the most direct cross-tenant data breach, and what is the right fix?",
        options: [
          { id: "a", text: "The JWT payload is readable: encrypt the JWT payload, keep it in localStorage, and redeploy." },
          { id: "b", text: "Cross-tenant document access in GET /api/documents/{id}: derive the tenant from the authenticated session, scope the query by tenant, enforce an authorisation check, and add cross-tenant tests." },
          { id: "c", text: "The missing cookie flags: add SameSite=Strict and HttpOnly, which stops cross-tenant document reads." },
          { id: "d", text: "The preview fetcher: block URLs containing '169.254.169.254' and 'localhost', which closes both metadata access and cross-tenant reads." },
        ],
        correctIds: ["b"],
        explanation:
          "Finding 2 is already a live cross-tenant read: any authenticated user can fetch another tenant's document by ID, which is broken object-level authorisation (IDOR). The fix is server-side tenant scoping from the session plus an authorisation check, with tests that try tenant A's session against tenant B's IDs. Encrypting a readable JWT payload does not fix missing authorisation, and localStorage remains exposed to XSS either way. Cookie flags protect the session from theft and CSRF, but an attacker with their own valid session can still call the vulnerable endpoint. A string blocklist for SSRF is bypassable (encodings, DNS rebinding, redirects) and does nothing about the IDOR.",
      },
    },
    concept: {
      heading: "Assume the first control fails; design so the second one still protects tenants",
      plain:
        "Application security is about making sure only the right people can do the right things with the right data, even when one control fails. Authentication answers 'who is calling?', authorisation answers 'may this caller do this to this object?', and tenant isolation makes sure one customer's data can never be reached with another customer's session. Around those boundaries you protect data with TLS, encryption, and secret management, and you close the common ways attackers get in: injection, script injection, forged requests, server-side request forgery, and credential abuse. No single product - not a WAF, not encryption, not a login screen - does all of that.",
      analogy:
        "A multi-tenant app is an apartment building, not a house with a better lock. The front desk checks identity (authentication), but every apartment door needs its own lock that checks whether this person may enter this unit (authorisation and tenant isolation). Fire doors between units stop one incident from spreading (defence in depth), a lost key can be deactivated (revocation), and a master key that opens every apartment should exist only in a safe with strict accounting (least privilege and secrets management). A sign on the lobby door saying 'please do not enter other apartments' is a UI check in a server-side world.",
      definition:
        "Application security is the practice of designing and operating software so that only authorised principals can perform intended actions on the right data, while confidentiality, integrity, and availability are preserved even when individual controls fail. Defence in depth layers preventive, detective, and limiting controls - identity, authorisation, input handling, egress restrictions, encryption, secret management, monitoring, and least privilege - so that no single bug exposes the system. Multi-tenancy adds a tenant-isolation boundary: data and actions belonging to one customer must be unreachable from another customer's session or credentials.",
      example:
        "A user signed in to tenant Acme requests GET /api/documents/8f3c. The server authenticates the session, loads the user's active tenant memberships, derives tenant_id = Acme, and calls a document repository that always includes tenant_id in its query. Even if the handler forgets to check the document's share grant, row-level security rejects rows outside Acme, and the handler returns 404 because the document does not exist in the caller's scope. When the user asks for a download, the API authorises access first and only then mints a five-minute presigned URL scoped to the tenant's key prefix - and the URL is never built from a client-supplied tenant slug.",
      blocks: [
        {
          title: "Sessions vs JWTs: choose revocation or statelessness deliberately",
          body:
            "Server-side sessions keep a record on the server and give the browser an opaque random cookie ID. Logout, admin bans, and role changes take effect immediately; the cost is a session store lookup (or shared cache) on each request and state to replicate. Signed JWTs put claims in a token the resource server can verify locally, which helps stateless APIs and service-to-service calls, but the token stays valid until expiry, so removing access means waiting or maintaining a revocation list. Use both for what they are good at: short-lived access tokens (5-15 minutes) for APIs, refresh tokens that are stored server-side, rotated on use, and revoked on logout or reuse, and an opaque HttpOnly session cookie (or a backend-for-frontend that holds tokens server-side) for browsers. Remember that signing is not encryption: a JWT payload is base64url-encoded and readable by anyone with the token. Never put secrets, passwords, card data, or unnecessary personal data in claims, and never store session tokens in localStorage, where any XSS payload can read them.",
        },
        {
          title: "Multi-tenant request checklist",
          body:
            "For every tenant-scoped request: (1) authenticate the session or token; (2) resolve the active tenant and membership from authoritative storage on the server, not from a request header or hidden field; (3) evaluate a deny-by-default policy for this action, role, ownership, or share grant; (4) execute queries through a tenant-scoped repository or an explicit tenant_id filter, with indexes that include tenant_id; (5) apply the same tenant context to caches, search indexes, queues, background jobs, and object storage keys; (6) return 404 rather than 403 for resources outside the caller's tenant when existence itself is sensitive; (7) write an audit event. Row-level security adds a useful backstop but has caveats: in PostgreSQL, table owners bypass policies unless FORCE ROW LEVEL SECURITY is set, while superusers and roles with BYPASSRLS bypass them regardless, so the application role must have neither attribute; with pooled connections, set tenant context with SET LOCAL inside a transaction so one tenant's setting cannot leak to the next request. Test cross-tenant access automatically - every endpoint that takes an ID should have a test where tenant A asks for tenant B's object.",
        },
        {
          title: "Attack quick reference: cause, primary control, backstop",
          body:
            "SQL injection comes from building queries with string concatenation. Primary control: parameterised queries or bound parameters in a query builder; for dynamic identifiers such as sort columns, map input to an allowlist of known columns and directions. Backstop: least-privilege database roles, no stacked queries, and alerts on SQL errors. XSS comes from rendering untrusted data into HTML, attributes, URLs, or scripts without correct encoding. Primary control: context-aware output encoding and auto-escaping templates, and avoid dangerous sinks such as innerHTML with user content. Backstop: a strict Content-Security-Policy (or nonce-based script policy), HttpOnly cookies, and framework escaping left enabled. CSRF tricks a logged-in browser into sending a state-changing request. Primary control: SameSite=Lax or Strict cookies plus anti-CSRF tokens (synchroniser token or double-submit) on state-changing endpoints. Backstop: check Origin or Sec-Fetch-Site headers, and never change state on GET. SSRF tricks the server into making requests to internal destinations. Primary control: an egress allowlist or proxy and blocking private, loopback, link-local, and metadata addresses on the resolved IP at every hop, including redirects. Backstop: isolated worker roles, IMDSv2, no outbound credentials on the fetcher, timeouts, and response size limits. Credential stuffing and scraping are limited with rate limits, quotas, MFA, breached-password checks, and anomaly detection; they are not authorisation.",
        },
        {
          title: "JWT and OAuth rules of thumb",
          body:
            "A JWS signature proves integrity and origin (who signed it), not confidentiality. The resource server must validate the signature against the right key, enforce an algorithm allowlist (reject 'none' and unexpected algorithms), and check issuer, audience, expiry, and not-before claims. Use OIDC with Authorization Code flow plus PKCE for user login; avoid the implicit flow and do not accept tokens in URLs. The ID token tells the client who the user is; the access token is for the resource server, and it should not be treated as proof of identity by itself. Keep access tokens short-lived, rotate refresh tokens with reuse detection, and support immediate revocation for high-risk actions through server-side session or token version checks. Rotate signing keys with a key ID (kid) so old tokens verify during rollover. Log token errors and issuance, never token values. If a token leaks, the exposure window is its lifetime, which is the strongest argument for short expiry.",
        },
      ],
      diagram: {
        kind: "layers",
        title: "Defence in depth for a multi-tenant document app",
        caption:
          "Each layer enforces its own boundary, so one missed check does not expose every tenant's documents.",
        alt: "Five layers: edge with TLS, WAF, and rate limits; identity with OIDC plus PKCE and HttpOnly Secure SameSite session cookies with short-lived access tokens; authorisation with deny-by-default RBAC or ABAC, tenant derived from the session, and ownership checks; data with tenant-scoped queries, row-level security, per-tenant keys, TLS, KMS encryption, and least-privilege database roles; egress with an isolated preview fetcher, allowlist, resolved-IP checks, and IMDSv2; plus detection with audit logs, anomaly alerts, and cross-tenant tests.",
        layers: [
          { label: "Edge", detail: "TLS termination, WAF rules, rate limits, request size caps, Origin checks", tone: "neutral" },
          { label: "Identity", detail: "OIDC Authorization Code + PKCE; opaque HttpOnly, Secure, SameSite session cookie; short-lived API access tokens", tone: "accent" },
          { label: "Authorisation", detail: "Deny-by-default RBAC or ABAC; tenant and membership from the session; ownership check on every object", tone: "accent" },
          { label: "Data", detail: "Tenant-scoped queries plus RLS backstop; per-tenant keys or prefixes; TLS in transit, KMS at rest; least-privilege DB roles", tone: "good" },
          { label: "Egress", detail: "Isolated preview worker through an egress proxy; allowlist; resolved-IP blocking of private and metadata ranges; IMDSv2", tone: "warn" },
          { label: "Detection", detail: "Audit events without document contents, anomaly alerts, dependency scanning, cross-tenant tests in CI", tone: "neutral" },
        ],
      },
    },
    interaction: {
      kind: "decision",
      title: "Security architecture review for DocuSpace",
      description:
        "DocuSpace is preparing for a partner security review and SOC 2. Choose the controls that belong in its target architecture, and reject shortcuts that substitute client trust or a single perimeter product for server-side enforcement.",
      objective:
        "Select the sound controls for identity, tenant isolation, and egress safety, and avoid options that place long-lived credentials in the browser, rely on a WAF for authorisation, or treat client-supplied tenant prefixes and encryption as isolation.",
      config: {
        scenario:
          "DocuSpace is a 14-person team running a multi-tenant document collaboration product in one cloud region. About 12,000 business tenants store contracts and HR files. The web app is server-rendered with third-party marketing scripts; mobile apps use the same JSON API. Today the web app keeps 24-hour signed JWTs (with tenant, role, and email claims) in localStorage, several handlers load documents by primary key, all tenant files sit in one object-storage bucket under a prefix built from a client-supplied tenant slug, and a 'preview from URL' feature fetches any link a user pastes from the API's own network. A partner security review is in three weeks, and SOC 2 work has just started.",
        instruction:
          "Select the 3-4 controls that belong in DocuSpace's target architecture. Sound controls add points; harmful shortcuts subtract points. Passing requires a sound set with no harmful selections.",
        options: [
          {
            id: "tenant-scope",
            label: "Derive tenant from the authenticated session, scope every query by it, and return 404 for resources outside the caller's tenant",
            description:
              "Membership is resolved server-side on each request. Document, search, and attachment queries filter by tenant_id from that context through a shared repository, with row-level security or composite tenant keys as a backstop and cross-tenant tests in CI.",
            weight: 1,
            feedback:
              "Sound. This closes the IDOR class directly: authorisation is object-level and server-side, tenant context never comes from client input, and the data layer provides a second, independent boundary.",
          },
          {
            id: "oidc-sessions",
            label: "Use OIDC Authorization Code + PKCE; keep web sessions in rotating opaque cookies marked HttpOnly, Secure, SameSite=Lax, and issue short-lived access tokens for the API",
            description:
              "Browser sessions can be revoked immediately and are unreadable by injected scripts. API access tokens last 5-15 minutes, are validated for signature, issuer, audience, and expiry, carry no secrets or unnecessary PII, and pair with rotating refresh tokens with reuse detection.",
            weight: 1,
            feedback:
              "Sound. It matches the tool to the job: revocable opaque sessions in the browser, short-lived signed tokens for stateless API calls, and the standard OIDC flow with PKCE. Removing tokens from localStorage shrinks the XSS blast radius.",
          },
          {
            id: "safe-egress",
            label: "Fetch previews through an isolated egress proxy with an allowlist, resolved-IP checks against private and metadata ranges, and IMDSv2",
            description:
              "The preview worker holds no document-storage credentials, resolves DNS and blocks loopback, private, link-local, and metadata addresses on the resolved IP including redirects, uses a dedicated egress proxy, and runs where instance metadata requires a session token.",
            weight: 1,
            feedback:
              "Sound. SSRF is contained at the network and identity layers: the fetcher cannot reach internal services or cloud metadata, and even if it is compromised it has no storage role and no static credentials to steal.",
          },
          {
            id: "jwt-localstorage",
            label: "Go fully stateless: a 24-hour JWT holding tenant, role, and email in localStorage, with the API scoping from the token's tenant claim and no membership re-check",
            description:
              "No server sessions, no refresh flow, no revocation list. The single-page app reads the token from localStorage and every API handler trusts the tenant claim inside it until the token expires.",
            weight: -3,
            feedback:
              "Harmful. Any XSS - and the app allows third-party scripts - can exfiltrate a 24-hour credential. Demotions, tenant removals, and bans take up to a day to apply, and the claims are readable by anyone holding the token. Tenant scope must come from current membership, not a stale claim; a short-lived token plus server-side checks is the defensible version.",
          },
          {
            id: "waf-only",
            label: "Buy a WAF, rely on it to stop SQL injection, SSRF, and cross-tenant access, and defer parameterised queries and authorisation tests",
            description:
              "A managed WAF rule set sits in front of the API. The team keeps concatenating query text, leaves handlers as they are, and treats the WAF as the security boundary until after the review.",
            weight: -3,
            feedback:
              "Harmful. A WAF is a useful speed bump, not an authorisation or injection boundary: encoded payloads, internal traffic, business-logic flaws like IDOR, and SSRF are not reliably stopped by signatures. Parameterised queries, server-side authorisation, and tests are the controls a review will ask for.",
          },
          {
            id: "shared-bucket",
            label: "Keep one shared bucket with a client-supplied tenant prefix and 7-day presigned URLs, treating encryption at rest as tenant isolation",
            description:
              "Presigned URLs are generated from the tenant slug in the request and stay valid for a week; the application role can read and write every prefix; server-side encryption uses one shared key that the application can use.",
            weight: -3,
            feedback:
              "Harmful. A client-supplied prefix is an IDOR waiting to happen, long-lived presigned URLs are bearer tokens that survive revocation, a wildcard role violates least privilege, and one shared key means one compromised process can decrypt every tenant. Mint short-lived URLs after an authorisation check, scope roles and keys per tenant where isolation matters, and keep encryption as protection for data, not as access control.",
          },
        ],
        minSelections: 3,
        maxSelections: 4,
        passScore: 0.6,
        expertNote:
          "The sound set enforces authorisation at every boundary - identity, object access, and egress - and treats the browser and all client input as untrusted. Each shortcut substitutes trust in the client or in a single perimeter tool for a server-side check: localStorage plus 24-hour claims, a WAF in front of concatenated SQL, and presigned URLs minted from a client-supplied prefix. In the review, be ready to explain how each sound control behaves when the layer in front of it fails.",
      } satisfies DecisionConfig,
    },
    worked: {
      title: "Remediating DocuSpace's pen-test findings in four decisions",
      scenario:
        "The pen test confirmed five issues: IDOR on GET /api/documents/{id}; 24-hour JWTs in localStorage with stale role claims and no revocation; a URL-preview fetcher running with the app's storage role and unrestricted egress; SQL sort parameters concatenated into search queries; and presigned URLs generated from a client-supplied tenant slug with a 7-day lifetime. The engineering team has four weeks before the partner review.",
      steps: [
        {
          decision:
            "Close the authorisation hole first with one shared enforcement point: resolve tenant and membership from the session, load documents through a tenant-scoped repository that always filters by tenant_id, run an object-level policy check, and return 404 for anything outside the tenant. Enable row-level security with a non-owner app role and per-transaction SET LOCAL as a backstop, and add cross-tenant tests for every endpoint that takes an ID.",
          why:
            "IDOR is the only finding that is already leaking data across tenants. Centralising tenant scoping removes the chance that one of several handlers forgets the filter, and the tests make the boundary a regression-protected invariant rather than a code-review hope.",
          tradeoff:
            "A per-request policy evaluation adds a lookup or cache read, and RLS requires careful role and connection-pool configuration so policies are not bypassed or tenant context does not leak between pooled requests. That is a few days of platform work against the risk of a reportable breach.",
        },
        {
          decision:
            "Replace browser-stored JWTs with OIDC Authorization Code + PKCE and an opaque, rotating session cookie marked HttpOnly, Secure, and SameSite=Lax. Issue 10-minute access tokens to the API with audience and issuer validation, rotate refresh tokens with reuse detection, and support session revocation on role change or removal. Tighten CSP against injected scripts.",
          why:
            "Immediate revocation fixes the stale-role finding, and moving credentials out of JavaScript reach means XSS no longer hands an attacker a day-long session. Short access tokens bound the damage if one leaks, while PKCE protects the authorization code on public clients.",
          tradeoff:
            "Sessions need a shared store and refresh-token bookkeeping, which is more moving parts than stateless JWTs. The team buys revocability and a much smaller theft window for a manageable amount of infrastructure.",
        },
        {
          decision:
            "Move URL previews into a dedicated worker with a narrow role that cannot read document storage. Route its egress through a proxy that enforces an allowlist for common document and image hosts (or denies private ranges after DNS resolution), block loopback, private, link-local, and metadata addresses on every hop and redirect, require IMDSv2, and cap timeouts and response size.",
          why:
            "The preview feature is the only place where user input controls a server-side network request. Isolating both its network reach and its credentials means an SSRF bypass still cannot reach tenant files or instance credentials.",
          tradeoff:
            "An allowlist rejects some legitimate links, which creates support requests and UX friction, and a dedicated proxy is another component to run. A background check queue with clear error messages keeps that friction manageable while keeping internal networks out of reach.",
        },
        {
          decision:
            "Fix data access everywhere else: parameterised search queries with an allowlisted sort column and direction, least-privilege database roles, short-lived (minutes) presigned URLs minted only after authorisation from the server-side tenant context, per-tenant key prefixes or per-tenant keys via KMS, secrets moved to a secret manager with rotation, and audit alerts for unusual cross-tenant 404 spikes, blocked egress attempts, and bulk downloads.",
          why:
            "The remaining findings all come from trusting client strings or over-privileged roles. Removing string concatenation, deriving object keys from authorised server-side context, and narrowing credentials closes those paths, while detection shortens the life of any bypass.",
          tradeoff:
            "Per-tenant keys complicate backup, search, and key rotation, and secret rotation requires clients to reload credentials without downtime. Start by isolating the highest-risk tenants and rotate remaining shared secrets first, rather than blocking the review on a full key-management redesign.",
        },
      ],
      takeaway:
        "Security architecture is boundary design: authorisation is enforced on the server for every object, credentials are short-lived and revocable, egress and data roles are least-privilege, and each layer still holds when the one in front of it fails.",
    },
    practice: {
      title: "Threat-model shared links and a webhook tester for DocuSpace",
      prompt:
        "DocuSpace plans two features. (1) Public share links for a document, with an optional password, expiry date, and revocation. (2) A webhook tester that sends a sample payload from the API to a customer-supplied URL and shows the response. Produce a security design for both: the trust boundaries, the three most likely attacks and the controls for each, how tokens and credentials are handled, and what you would log and alert on. Assume the app already has server-side tenant scoping, OIDC sessions, and a shared object bucket.",
      hints: [
        "For share links, treat the link itself as a bearer credential: ask how it is generated, how it is stored, how it can be revoked, and what happens if someone guesses or leaks it.",
        "For the webhook tester, assume the customer's URL is hostile. Ask what network positions the tester can reach, what credentials it holds, what happens on redirects, and how big or slow a response can be before it hurts you.",
        "For detection, list events that are invisible to a legitimate user: abnormal 404 patterns across tenants, blocked egress attempts, unusually many link creations or downloads, and password brute force on share links.",
      ],
      checklist: [
        "Trust boundaries are named for both features: anonymous internet to share-link endpoint, and API VPC to the public internet.",
        "Share-link tokens are high-entropy, stored hashed, scoped to a document and optional version, expiring, revocable, and rate-limited; password protection is slow-hashed and not leakable.",
        "The webhook tester cannot reach private, loopback, link-local, or metadata addresses; redirects are revalidated or disabled; egress is proxied or allowlisted; timeouts and response size caps exist.",
        "The webhook worker holds no storage credentials and is not the same process or role as the document API.",
        "Logs and alerts cover creation, use, revocation, password failures, blocked egress, and cross-tenant 404 spikes without recording link tokens or document contents.",
        "The design says how audit records and tenant-admin visibility let a customer investigate suspicious access.",
      ],
      modelAnswer:
        "Shared links. Trust boundary: anonymous internet to a public endpoint. A share link is a bearer credential, so treat it like a password: generate it server-side with at least 128 bits of randomness from a CSPRNG, return it once, store only a hash (for example SHA-256) so a database leak does not expose live links, and never log the token. A link row records tenant_id, document_id, optional version, created_by, expiry (for example 7 days default, 30 max), revoked_at, optional password hash (argon2id or bcrypt), and access counters. Creation and revocation require an authenticated session with share permission; revocation takes effect immediately because every access checks the row. Link access resolves the tenant and document from the server-side row, never from a client-supplied tenant parameter, and serves the file through a short-lived presigned URL or a streaming handler. Attacks and controls: (1) token guessing or enumeration - 128-bit random tokens, uniform 404 responses, rate limits per IP and per token; (2) link leakage in referrers, chat, or search indexes - no tokens in URLs that third parties see, Referrer-Policy no-referrer, noindex headers, short default expiry, revocation, optional password and email verification for sensitive documents; (3) brute force or credential stuffing on password-protected links - slow password hashing, per-link and per-IP rate limits with exponential backoff, MFA or step-up not needed for anonymous recipients but anomaly alerts and lockout with expiry are. Logging and alerts: emit audit events for link created, accessed (document ID, link ID, IP, user agent, outcome), password failure, revoked, and expired; alert tenant admins and on-call on spikes in password failures, access from many geographies in a short window, or a single link accessed far above its normal rate. Never log the raw token or the document content.\n\nWebhook tester. Trust boundaries: the API VPC to arbitrary customer-controlled destinations, and the tester's own identity to internal services and cloud metadata. The tester must run as a dedicated worker with its own role that cannot read the document bucket or database credentials beyond what it needs; better, the worker receives the payload from the API over an internal queue and has no tenant data access besides that payload. Attacks and controls: (1) SSRF to internal services, loopback, link-local, and cloud metadata (169.254.169.254) - send requests through a dedicated egress proxy that only permits http/https to public addresses; resolve DNS and validate the IP is not private, loopback, link-local, multicast, or metadata (including IPv6 forms), connect to the validated IP or re-resolve and re-validate on every redirect; disable redirects or re-check each hop; require IMDSv2 so metadata needs a session token; run the worker in a network segment with no route to databases or the bucket. (2) Exfiltration of credentials or data via response reflection or long-lived connections - no secrets in the worker environment, timeouts (for example 5 s connect, 10 s total), response size cap (for example 64 KB), limited redirects, block non-HTTP schemes such as file://, gopher://, dict://, and limit concurrency per tenant. (3) Abuse as a request-launching service or internal scanning tool - rate limits per tenant and per destination, allow only POST to the customer's registered webhook host or require domain verification, do not return raw internal error detail, and queue requests asynchronously. Logging and alerts: log webhook test attempts with tenant, destination hostname (not query strings that may contain secrets), resolved IP class, status, duration, and bytes returned; alert on blocked private-address attempts, bursts of tests to many distinct hosts or ports, and repeated blocks from one tenant. Show customers a history of their test attempts so they can self-investigate.\n\nShared detection: central audit log with tamper-resistant retention; alerts for cross-tenant 404 spikes, blocked egress attempts, and abnormal share-link creation or download volume; quarterly review of who can access the share-link signing and webhook worker roles.",
    },
    questions: [
      {
        id: "m18-l01-q1",
        lessonId: "m18-l01",
        conceptId: "m18-c1",
        type: "mcq",
        prompt: "Which statement about a signed JWT used as an API access token is correct?",
        options: [
          { id: "a", text: "Signing encrypts the payload, so secrets and sensitive data can safely be stored in its claims." },
          { id: "b", text: "Anyone holding the token can read its claims; the signature only lets the resource server verify integrity and signer, so claims must not hold secrets and the token should be short-lived." },
          { id: "c", text: "JWTs can never be revoked, so they should not be used for API access at all." },
          { id: "d", text: "Storing JWTs in localStorage is safer than HttpOnly cookies because page scripts cannot read localStorage." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "A JWS signs the header and payload; it does not encrypt them. The payload is base64url-encoded and readable by anyone who holds the token, so it must not contain secrets or unnecessary personal data. Because a signed token verifies without a server lookup, it stays valid until expiry, which is why access tokens should be short-lived and paired with revocable refresh tokens.",
          concept:
            "Signing provides integrity and authenticity (who issued it, unchanged); encryption provides confidentiality. Stateless verification trades immediate revocation for local validation.",
          production:
            "Keep access tokens to minutes, validate signature, issuer, audience, and expiry on every service, rotate signing keys with a key ID, and never log token values. If claims such as role or tenant change, rely on short lifetime plus re-issuance from authoritative data, not on a 24-hour token.",
          interview:
            "State clearly that signed is not encrypted, that JWTs are not automatically the right choice for browser sessions because revocation is hard, and that short expiry plus refresh rotation is how the revocation gap is managed.",
          options: {
            a: "Wrong. Signing is not encryption; JWT claims are readable by anyone with the token, so secrets never belong in the payload.",
            b: "Correct. Confidentiality is not provided by signing, claim contents are readable, and short expiry bounds the damage of a leaked token.",
            c: "Too absolute. JWTs are appropriate for short-lived stateless access tokens; revocation is approximated with short expiry, refresh-token rotation, and server-side checks for high-risk actions.",
            d: "Wrong and backwards. localStorage is readable by any JavaScript on the origin, so XSS steals tokens from it; HttpOnly cookies are not exposed to page scripts.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m18-l01-q2",
        lessonId: "m18-l01",
        conceptId: "m18-c3",
        type: "multi",
        prompt:
          "A 'preview image from URL' endpoint is being abused to reach internal services and cloud metadata. Which controls reduce SSRF risk? Select all that apply.",
        options: [
          { id: "a", text: "Allow only https URLs to an allowlist of approved image hosts, resolve the hostname, and reject private, loopback, link-local, and metadata IPs on the resolved address." },
          { id: "b", text: "Send fetches through a dedicated egress proxy in a network segment that cannot reach internal services, and re-validate or disable every redirect." },
          { id: "c", text: "Reject any URL string containing '169.254.169.254' or 'localhost'; that completes protection because other internal hosts are not sensitive." },
          { id: "d", text: "Enable IMDSv2 on cloud instances so metadata requests require a session token, as one layer of defence in depth." },
        ],
        correct: ["a", "b", "d"],
        explanation: {
          correct:
            "SSRF is reduced by limiting where the server can go and what it can reach there. An allowlist with resolved-IP checks stops most direct attacks; isolating egress and revalidating redirects contains bypasses; IMDSv2 makes the metadata service much harder to abuse even if a request reaches the link-local address. A string blocklist is not a control: alternate numeric encodings, DNS rebinding, redirects, and other internal addresses get around it.",
          concept:
            "SSRF defences work at several layers: destination policy (allowlist), network isolation (egress proxy, no route to internal networks), per-hop validation (resolved IPs and redirects), and credential hardening (IMDSv2, least privilege).",
          production:
            "Real incidents often involve redirects or numeric IP encodings that bypass a simple text check, or a worker that holds a powerful instance role. Review every feature that fetches a URL, including webhooks, importers, and PDF or screenshot generators.",
          interview:
            "Do not stop at 'validate the URL'. Explain what you allow, what the fetcher can reach on the network, what credentials it holds, and how redirects and DNS are handled.",
          options: {
            a: "Correct. Resolving the hostname and checking the actual IP is what prevents a public-looking name from pointing at internal or metadata addresses.",
            b: "Correct. Network isolation and redirect validation contain bypasses and shrink what an attacker can reach even if a fetch succeeds.",
            c: "Wrong. String blocklists are bypassed with alternate IP encodings, IPv6 forms, DNS rebinding, open redirects, and other internal hosts; the check must run on resolved addresses and egress must be constrained.",
            d: "Correct. IMDSv2 is a defence-in-depth measure: metadata calls need a session token, so a blind SSRF is less likely to yield credentials.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m18-l01-q3",
        lessonId: "m18-l01",
        conceptId: "m18-c2",
        type: "short",
        prompt:
          "A code reviewer finds that GET /api/documents/:id loads the document by primary key and returns it whenever the caller belongs to any tenant. Explain the vulnerability class, how you would fix it at the query and policy layers, and one defence-in-depth control that limits the blast radius if another handler repeats the mistake.",
        rubric: [
          {
            id: "m18-l01-q3-r1",
            label:
              "Identifies broken object-level authorisation / IDOR causing cross-tenant data exposure",
            keywords: [["idor", "insecure direct object", "object-level", "object level", "broken access control", "authorization", "authorisation", "ownership", "cross-tenant", "cross tenant"]],
          },
          {
            id: "m18-l01-q3-r2",
            label:
              "Fixes the query layer: derive tenant_id from the authenticated session and filter the query by it (or use a tenant-scoped composite key)",
            keywords: [
              ["session", "authenticated", "principal"],
              ["tenant_id", "tenant id", "where", "scoped", "filter", "queries", "composite key"],
            ],
          },
          {
            id: "m18-l01-q3-r3",
            label:
              "Fixes the policy layer: an explicit deny-by-default authorisation check on role, ownership, or share grant before returning the document",
            keywords: [
              ["policy", "deny", "denied", "rbac", "abac", "role", "permission", "shared", "owner", "ownership", "authorize", "authorise"],
              ["404", "not found", "before", "checked", "every request", "each request"],
            ],
          },
          {
            id: "m18-l01-q3-r4",
            label:
              "Adds defence in depth such as row-level security (with caveats), per-tenant keys or buckets, audit logging, or automated cross-tenant tests",
            keywords: [
              ["row-level", "row level", "rls", "per-tenant", "per tenant", "separate bucket", "separate schema", "tested", "audits", "audit log", "audit logs", "logged", "logging", "alerted", "policy"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "The handler authenticates the caller but never authorises the object: any member of any tenant can read any document by ID. That is broken object-level authorisation, commonly called IDOR, and in a multi-tenant app it is a cross-tenant data breach. At the query layer, derive tenant_id (and user) from the authenticated session on the server and load documents through a repository that always scopes by tenant_id, ideally with composite keys that include the tenant. At the policy layer, run an explicit deny-by-default check for the requested action (view, edit, share) against role, ownership, and share grants, and return 404 if the document is outside the tenant. As defence in depth, enable row-level security with a non-owner application role and per-transaction tenant context (or per-tenant keys or schemas for the most sensitive data), add automated tests where one tenant's session requests another tenant's IDs, and log cross-tenant 404 spikes so a repeated mistake is detected.",
          concept:
            "Object-level authorisation and server-derived tenant scoping are the primary controls; data-layer isolation is a backstop that assumes an application check will be forgotten somewhere.",
          production:
            "IDOR is consistently among the most common and most exploited API weaknesses because it needs no exploit payload - just a changed identifier. Centralising tenant-scoped data access and testing it in CI prevents whole classes of handlers from regressing.",
          interview:
            "Say 'missing object-level authorisation', not 'guessable IDs', then describe query scoping, policy checks, data-layer backstop, and tests in that order.",
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m18-l01-q4",
        lessonId: "m18-l01",
        conceptId: "m18-c1",
        type: "scenario",
        prompt:
          "A team wants to move its same-origin web app's login session from HttpOnly, SameSite=Lax cookies to JWTs kept in localStorage because 'the mobile team already does it'. The web app still uses server-rendered pages and loads occasional inline scripts from a marketing vendor. Which response is best?",
        options: [
          { id: "a", text: "Approve it: localStorage is isolated per origin, so injected scripts cannot read it, and stateless tokens remove the need for sessions." },
          { id: "b", text: "Keep HttpOnly, Secure, SameSite cookies for the web session (or a backend-for-frontend that holds tokens server-side), because any script running on the page can exfiltrate localStorage tokens; if JWTs are used anywhere, keep them short-lived with rotating refresh tokens and restrict scripts with CSP." },
          { id: "c", text: "Move to localStorage and raise the JWT lifetime to 30 days so users are not logged out while you remove the session store." },
          { id: "d", text: "Put the JWT in a non-HttpOnly cookie with SameSite=None and rely on CORS to stop other sites from reading it." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "localStorage is readable by any JavaScript executing on the origin, so a single XSS bug - more likely with third-party inline scripts - turns into session theft. HttpOnly cookies keep the credential out of script reach, and SameSite=Lax plus anti-CSRF measures covers request forgery; a backend-for-frontend can hold tokens server-side if the frontend needs API tokens. If JWTs are used, short lifetimes, refresh rotation, and CSP limit the damage. Mobile apps are a different context: they have OS-level secure storage such as Keychain or Keystore and no shared browser origin, so 'the mobile team does it' is not a reason for the web app.",
          concept:
            "Credential storage is part of the threat model: browser sessions should use HttpOnly, Secure, SameSite cookies (or server-held tokens), because localStorage is accessible to injected scripts and long lifetimes multiply the impact of theft.",
          production:
            "Many real breaches start with an XSS or malicious third-party script that reads tokens from localStorage and exfiltrates them. Short-lived access tokens with refresh-token rotation and reuse detection, plus CSP and a BFF pattern, are common mitigations when tokens must exist in the browser.",
          interview:
            "Link the choice to XSS and revocation: cookies with HttpOnly/Secure/SameSite for browser sessions, short-lived tokens plus refresh rotation for APIs, and a different answer for native apps using OS secure storage.",
          options: {
            a: "Wrong. localStorage is scoped per origin, but any script running on that origin can read it; origin isolation does not protect against XSS.",
            b: "Correct. It keeps session credentials away from page scripts, covers CSRF with SameSite and anti-CSRF measures, and bounds JWT risk with short lifetimes, rotation, and CSP.",
            c: "Harmful. A 30-day token in localStorage means one XSS yields a month of access, and removing the session store makes revocation even harder.",
            d: "Harmful. A cookie without HttpOnly is readable by scripts, SameSite=None enables cross-site sending, and CORS controls reading responses rather than sending credentialed requests.",
          },
        },
        difficulty: 3,
        position: 4,
      },
      {
        id: "m18-l01-q5",
        lessonId: "m18-l01",
        conceptId: "m18-c3",
        type: "scenario",
        prompt:
          "A search endpoint builds SQL like: SELECT id, title FROM documents WHERE tenant_id = <session tenant> ORDER BY <req.query.sort>. Tenant scoping is present, but the sort parameter is concatenated from the query string and accepts values such as 'created_at; DROP TABLE documents' or subqueries. Which fix is most complete?",
        options: [
          { id: "a", text: "Escape single quotes in the sort string and keep concatenating it into the query." },
          { id: "b", text: "Map the sort parameter to an allowlist of known column names and directions, use parameterised queries for values, and keep the search database role least-privilege and read-only." },
          { id: "c", text: "Rely on the WAF to reject requests containing SQL keywords such as DROP or UNION." },
          { id: "d", text: "Hide database error messages so attackers cannot tell whether injection succeeded." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "The tenant filter protects one column, but ORDER BY is SQL structure and cannot be safely parameterised as a value in most databases. The robust pattern is to map user input to a server-side allowlist of column identifiers and a direction enum, bind all data values as parameters, and run search under a read-only, least-privilege role so a future injection has limited impact. Escaping single quotes is fragile and does not cover numeric or identifier contexts; a WAF is bypassable and not a boundary; hiding errors reduces information leakage but leaves the vulnerability exploitable.",
          concept:
            "SQL injection controls must match the query context: values are bound as parameters, while identifiers such as column names and sort direction cannot be parameters and must come from an allowlist. Least privilege limits what any remaining injection can do.",
          production:
            "'ORDER BY injection' is a common miss because teams parameterise WHERE values and then interpolate a sort column. Give the API a fixed sort map (for example newest, oldest, title) rather than a free-form column name.",
          interview:
            "Say that dynamic identifiers must be allowlisted, not escaped or concatenated, and mention least-privilege database roles and ORM/query-builder discipline as layered controls.",
          options: {
            a: "Insufficient and fragile. Escaping quotes does not neutralise SQL injected through identifiers or other contexts, and a single missed edge case reopens the hole.",
            b: "Correct. An allowlist fixes the injection point; parameter binding covers values; a read-only least-privilege role limits blast radius if another query slips.",
            c: "Wrong. Signature-based WAF rules are bypassed with comments, encoding, case variation, and alternate syntax, and they do not address the root cause.",
            d: "Wrong. Hiding errors is at best a minor information-disclosure control; the injection still runs and can still destroy or exfiltrate data.",
          },
        },
        difficulty: 3,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a teammate why DocuSpace's partner security review depends on server-side authorisation and tenant isolation, short-lived revocable credentials, and constrained egress, and why a WAF plus encryption does not replace them.",
      audience: "A backend engineer preparing DocuSpace for a partner security review and SOC 2 audit",
      rubric: [
        {
          id: "m18-tb-r1",
          label:
            "Distinguishes authentication from authorisation and explains server-derived tenant scoping and object-level checks",
          keywords: [
            ["authentication", "authenticate", "who"],
            ["authorisation", "authorization", "authorize", "authorise", "permission", "may"],
            ["tenant", "object-level", "object level", "session", "idor", "ownership"],
          ],
        },
        {
          id: "m18-tb-r2",
          label:
            "Explains credential choices: HttpOnly Secure SameSite cookies for browser sessions, short-lived tokens, revocation, no secrets in readable JWT payloads",
          keywords: [
            ["httponly", "cookie", "session"],
            ["short-lived", "short lived", "expiry", "expire", "revoke", "revocable", "refresh"],
            ["localstorage", "xss", "readable", "payload", "sign"],
          ],
        },
        {
          id: "m18-tb-r3",
          label:
            "Explains defence in depth: layered controls, least privilege, row-level security as a backstop, egress restrictions and IMDSv2",
          keywords: [
            ["defence in depth", "defense in depth", "layer", "backstop", "defence-in-depth", "defense-in-depth"],
            ["least privilege", "row-level", "row level", "rls", "egress", "imds", "ssrf", "allowlist"],
          ],
        },
        {
          id: "m18-tb-r4",
          label:
            "Explains why a WAF and encryption at rest are not authorisation or tenant isolation",
          keywords: [
            ["waf", "firewall"],
            ["encryption", "encrypted", "encrypt"],
            ["not", "bypass", "does not", "isn't", "cannot", "never"],
          ],
        },
      ],
      sampleAnswer:
        "The review will ask one central question: can tenant A ever reach tenant B's documents? Right now, our handler fetches by ID and returns the document to any logged-in user, so the answer is yes. That is a missing object-level authorisation check - IDOR - and the fix is to stop trusting anything from the client about who or which tenant the caller is. The server takes the authenticated session, resolves the user's current tenant membership, runs a deny-by-default policy check for this action on this document, and queries through a repository that always filters by tenant_id. Row-level security adds a second fence in the database, and cross-tenant tests in CI make sure no handler forgets. The tenant slug or tenant ID in a request is never the source of truth.\n\nCredentials come next. A 24-hour JWT in localStorage is readable by any script on the page and stays valid even after we disable a user. For the web app we should use an opaque session cookie marked HttpOnly, Secure, and SameSite=Lax, issued through OIDC Authorization Code with PKCE, so logout and role changes take effect immediately. API access tokens should be short-lived - say ten minutes - and refreshed with rotating refresh tokens; they must not contain secrets or more personal data than needed, because signing does not hide the payload. Mobile apps can use OS secure storage instead of cookies, but the server-side checks stay the same.\n\nThen there is egress. The URL-preview feature lets a user tell our server where to make a request, which is an SSRF invitation to our internal network and cloud metadata. The preview worker should be isolated with its own least-privilege role, no document-storage permissions, and outbound traffic through a proxy with an allowlist and resolved-IP blocking of private and metadata addresses, with redirects revalidated and IMDSv2 enabled. Storage access should use short-lived presigned URLs minted after authorisation, not URLs built from a client-supplied prefix.\n\nA WAF and encryption at rest do not replace any of this. A WAF is a speed bump that misses business-logic flaws like IDOR and can be bypassed with unusual encodings; encryption protects data at rest, but our own application holds the key, so it still needs authorisation checks. Defence in depth means each layer assumes the one in front failed.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Authentication proves who is calling; authorisation decides what they may do to which object, server-side and deny-by-default. In a multi-tenant app, derive tenant_id from the authenticated session and test cross-tenant access in CI.",
        "Browser sessions belong in HttpOnly, Secure, SameSite cookies (or server-held tokens), not localStorage. JWTs are signed, not encrypted: keep them short-lived, put no secrets in claims, and pair them with revocable refresh tokens.",
        "Layer isolation and data protection: RLS as a backstop with proper roles and per-transaction context, short-lived presigned URLs minted after authorisation, TLS plus KMS encryption at rest, least-privilege roles, and secrets in a secret manager.",
        "Parameterise SQL, encode output and add CSP, protect state-changing requests with SameSite plus anti-CSRF tokens, constrain egress to stop SSRF (resolved-IP checks, proxy, IMDSv2), and rate-limit abuse. A WAF and encryption are supplements, never the boundary.",
      ],
      interviewLine:
        "I design security as boundaries: authenticate with OIDC and revocable sessions, authorise every object server-side from session-derived tenant context, keep credentials short-lived and least-privileged, constrain egress against SSRF, and assume any single layer can fail.",
      furtherReading: [
        {
          title: "Authorization Cheat Sheet",
          publisher: "OWASP Cheat Sheet Series",
          url: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Server Side Request Forgery Prevention Cheat Sheet",
          publisher: "OWASP Cheat Sheet Series",
          url: "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "OAuth 2.0 Security Best Current Practice (RFC 9700)",
          publisher: "IETF",
          url: "https://www.rfc-editor.org/rfc/rfc9700.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m19-l01",
    moduleId: "m19",
    position: 4,
    title: "Deployment and Infrastructure",
    objective:
      "Design a delivery pipeline and release strategy proportionate to a small team, choosing containers, orchestration, managed services, infrastructure as code, and safe rollout patterns with verification and rollback.",
    estimatedMinutes: 40,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m19-c1",
        moduleId: "m19",
        lessonId: "m19-l01",
        name: "Pipelines, environments, and immutable artifacts",
        summary:
          "Build once, promote the same immutable artifact through environments, and let an automated pipeline test, scan, deploy, verify, and roll back. Parity between dev, staging, and production is what makes test evidence meaningful.",
        keyIdeas: [
          "Build once and promote the same immutable artifact - ideally a container image referenced by digest - through dev, staging, and production. If staging tested a different build from the one production runs, staging proves very little.",
          "A CI/CD pipeline is a sequence of gates: lint and unit tests, integration tests against realistic dependencies, dependency and image vulnerability scanning, signing and SBOM, deploy, post-deploy verification (smoke tests, error rate, latency), and automated rollback when verification fails.",
          "Dev/staging/production parity means similar runtime, configuration shape, and managed-service versions, while environment-specific config and secrets are injected at runtime - never baked into images or committed to the repository.",
          "Containers package an application with its userland dependencies for consistent runtime and fast starts; VMs virtualise hardware for stronger isolation and support legacy workloads. Containers share the host kernel, so kernel patching, image provenance, non-root execution, and least-privilege runtime still matter.",
        ],
        recall: {
          prompt:
            "List the stages of a CI/CD pipeline for a containerised API and explain why the same image digest is promoted from staging to production.",
          rubric: [
            {
              id: "m19-c1-r1",
              label: "Includes automated tests (lint, unit, integration) as a gate before deployment",
              keywords: [["tested", "lint", "unit", "integration"]],
            },
            {
              id: "m19-c1-r2",
              label: "Includes supply-chain checks such as dependency or image vulnerability scanning, signing, or an SBOM",
              keywords: [["scan", "vulnerab", "sign", "sbom", "provenance"]],
            },
            {
              id: "m19-c1-r3",
              label: "Deploys to an environment and verifies with smoke tests, health checks, or live metrics",
              keywords: [
                ["deploy", "rollout", "release", "promote"],
                ["verify", "smoke", "health", "metric", "error rate", "latency", "canary", "tested"],
              ],
            },
            {
              id: "m19-c1-r4",
              label: "Includes automated rollback when verification fails",
              keywords: [["rollback", "roll back", "rolls back", "rolling back", "rolled back", "revert", "reverts", "previous", "shift back"]],
            },
            {
              id: "m19-c1-r5",
              label:
                "Explains that promoting the identical artifact prevents untested builds or configuration drift from reaching production",
              keywords: [
                ["same", "identical", "digest", "immutable", "once", "promote"],
                ["staging", "production", "environment", "drift", "different", "untested"],
              ],
            },
          ],
        },
      },
      {
        id: "m19-c2",
        moduleId: "m19",
        lessonId: "m19-l01",
        name: "Release strategies and zero-downtime schema change",
        summary:
          "Rolling, blue-green, and canary releases limit risk in different ways. Expand-contract migrations and feature flags keep old and new code compatible with shared state while a change rolls out and while it is rolled back.",
        keyIdeas: [
          "Rolling updates replace instances in batches: cheap and simple, but two versions run at once and rollback is another rollout. Blue-green runs two full environments and switches all traffic at once, giving instant switch-back at roughly double the cost; both versions must tolerate the same shared state. Canary sends 1-5% of traffic to the new version, compares error, latency, and business metrics against baseline, then ramps or rolls back automatically - it needs enough traffic for signal and good observability.",
          "Zero-downtime schema changes follow expand-migrate-contract: add the new column or table, deploy code that writes both shapes and reads the old one, backfill in batches, switch reads, deploy code that stops using the old shape, and only then drop it. Never combine a destructive migration with the code that depends on it.",
          "Feature flags decouple deploy (code present in production) from release (behaviour enabled for users). They give instant kill switches and targeted rollout, but every flag needs an owner, a default, and a cleanup date.",
          "Rollback safety means the previous version still works with the new state: compatible schema, compatible queue messages, and reversible flags. A rollback that cannot restore service is not a rollback plan.",
        ],
        recall: {
          prompt:
            "Compare rolling, blue-green, and canary releases on blast radius, rollback speed, cost, and traffic signal, and name one situation where each is the best fit.",
          rubric: [
            {
              id: "m19-c2-r1",
              label: "Describes rolling updates as batched replacement with low cost, mixed versions, and rollback by another rolling update",
              keywords: [["rolling"], ["batch", "gradual", "instance", "one at a time", "cheap", "simple", "another rollout", "mixed", "two versions"]],
            },
            {
              id: "m19-c2-r2",
              label: "Describes blue-green as two full environments with an all-at-once switch, fast rollback, and roughly double cost",
              keywords: [["blue-green", "blue green", "blue/green"], ["switch", "instant", "both", "double", "two environment", "cost", "costs", "rollback", "parallel"]],
            },
            {
              id: "m19-c2-r3",
              label: "Describes canary as sending a small slice of traffic to the new version, comparing metrics with baseline, and ramping or rolling back",
              keywords: [["canary"], ["small", "1%", "5%", "slice", "subset", "percentage", "fraction", "metric", "signal", "traffic"]],
            },
            {
              id: "m19-c2-r4",
              label: "Names a fitting situation for each strategy (for example blue-green for fast switch-back on a monolith, canary for high-traffic stateless services, rolling as the simple default)",
              keywords: [["best", "fits", "fit", "suitable", "when", "use case", "choose", "for example", "default", "monolith", "high traffic", "high-traffic", "stateless"]],
            },
          ],
        },
      },
      {
        id: "m19-c3",
        moduleId: "m19",
        lessonId: "m19-l01",
        name: "Infrastructure choices and operating cost",
        summary:
          "Kubernetes, managed services, and infrastructure as code are tools with bills measured in money and engineering time. Choose the smallest platform that meets the need, and compare total cost of ownership rather than sticker price.",
        keyIdeas: [
          "Kubernetes provides scheduling, self-healing, rollout primitives, service discovery, autoscaling, and a large ecosystem. It also brings a control plane, networking, ingress, certificates, storage, upgrades, and a new on-call surface. Adopt it when many services or teams need those primitives, not by default for a small team.",
          "Managed services (databases, queues, object storage, container runtimes) trade a higher unit price for lower operational burden and inherited patching, backups, and durability. Self-hosting can win at large predictable scale or for specific compliance or portability needs, but total cost includes on-call time and scarce expertise.",
          "Infrastructure as code declares topology and configuration in version control; plans are reviewed like code, applied through CI, and drift is detected. Declarative tools are idempotent and auditable, which makes environments reproducible and changes reversible.",
          "Object storage suits blobs, backups, and static assets with lifecycle policies and presigned URLs, not low-latency transactional queries. Infrastructure still needs the same observability: health checks, USE and RED metrics, logs, and alerts tied to user-visible services.",
        ],
        recall: {
          prompt:
            "A 6-person team runs four services. When would you recommend a managed container service over a self-managed Kubernetes cluster, and what evidence would change your mind?",
          rubric: [
            {
              id: "m19-c3-r1",
              label: "Favours a managed container service or PaaS for a small team to avoid platform overhead",
              keywords: [["managed", "serverless", "container service", "app runner", "ecs", "cloud run", "paas", "simple", "small team", "burden", "on-call", "on call"]],
            },
            {
              id: "m19-c3-r2",
              label: "Names the hidden costs of Kubernetes: control plane and add-on operations, upgrades, networking, security, and dedicated platform expertise",
              keywords: [["kubernetes", "k8s"], ["complex", "overhead", "operational", "control plane", "upgrade", "platform", "dedicated", "learning", "cost", "costs", "burden", "time", "networking", "on-call"]],
            },
            {
              id: "m19-c3-r3",
              label: "Names what Kubernetes buys: scheduling, self-healing, rollout primitives, ecosystem, portability, or autoscaling across many services",
              keywords: [["scheduling", "self-healing", "self healing", "ecosystem", "many services", "many teams", "portability", "primitive", "autoscal", "service discovery", "rollout"]],
            },
            {
              id: "m19-c3-r4",
              label: "Names evidence that would justify revisiting, such as many services or teams, a platform hire, portability or compliance requirements, or managed-service limits",
              keywords: [["service", "team", "growth", "scale", "compliance", "multi-cloud", "multi cloud", "portability", "trigger", "platform team", "limits", "dozen", "ten", "20"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m11-l01", "m15-l01"],
    problem: {
      title: "The CTO who came back from a Kubernetes conference",
      scenario:
        "Northwind Labs has 7 engineers running a SaaS on two hand-configured VMs and a self-managed PostgreSQL server. Deploys happen by SSH and git pull on Friday afternoons; last quarter a bad release caused a 40-minute outage that was fixed by manually reverting files. There is no automated test suite, no staging environment, and backups are a nightly cron job to the same disk. Revenue is growing, the CTO has just returned from a conference and wants Kubernetes with a service mesh, and the board wants a plan for the next quarter that improves reliability without tripling the cloud bill.",
      prediction: {
        prompt: "What is the highest-leverage next investment for this team?",
        options: [
          { id: "a", text: "Adopt self-managed Kubernetes with a service mesh and a platform team before changing anything else, so the reliability foundation is modern." },
          { id: "b", text: "Automate CI/CD with tests, scanning, one immutable image, and a staging environment; deploy the same artifact with automated rolling or canary verification and one-click rollback; move Postgres to a managed service with point-in-time recovery; defer Kubernetes until service and team count justify it." },
          { id: "c", text: "Keep SSH deploys but add a second on-call rotation and ban releases on Fridays." },
          { id: "d", text: "Rewrite the monolith into serverless functions and microservices so each part can be deployed independently." },
        ],
        correctIds: ["b"],
        explanation:
          "The outages come from untested, unverified, irreversible manual change and unprotected data, not from a lack of orchestration. A pipeline that builds once, tests, scans, deploys progressively, verifies user-facing metrics, and rolls back addresses those causes directly; managed Postgres with PITR removes the single-disk backup risk. Kubernetes might eventually help, but adopting it now adds a control plane, networking, storage, and upgrade work to a 7-person team that has not yet automated the basics. A second on-call rotation does not shorten the feedback loop, and a rewrite increases risk while the fundamentals are missing.",
      },
    },
    concept: {
      heading: "Change is the normal state; make it reversible and observable",
      plain:
        "Deploying is installing a new version somewhere; releasing is exposing new behaviour to users. Modern delivery separates the two: a pipeline builds one tested, scanned, immutable artifact, promotes that exact artifact through environments, and exposes it gradually while watching user-facing metrics, with an automatic way back. Around that pipeline you choose infrastructure proportional to your needs - containers and a managed runtime for most small teams, Kubernetes when its scheduling and platform primitives pay for their operational cost, managed data services unless scale or constraints justify self-hosting, infrastructure described as code, and object storage for blobs. The goal is not the most sophisticated platform; it is the smallest platform that makes change safe, observable, and reversible.",
      analogy:
        "Rolling, blue-green, and canary releases are three ways to open a new road while traffic is still flowing. Rolling replaces lanes one at a time while the old lanes keep moving - cheap, but for a while cars share old and new surfaces. Blue-green builds a parallel bridge, tests it, and then switches every car over at once; if the bridge is bad, you switch everyone back, but you paid to build and staff two bridges. Canary sends a few cars down the new road first and watches whether they arrive at the same rate as cars on the old road before sending more. And a rollback plan that ignores the shared database is like switching back to the old bridge after you have already moved the toll booths.",
      definition:
        "Deployment is the act of installing a new version in an environment; a release exposes new behaviour to users. CI/CD (continuous integration and continuous delivery or deployment) automates integrating, testing, building, and delivering artifacts. Progressive delivery separates those steps so exposure is limited by traffic share, time, and automated verification. Infrastructure as code (IaC) declares topology and configuration in reviewable files that a tool reconciles toward the desired state. A rolling update replaces instances in batches; blue-green runs two environments and switches traffic; a canary releases to a small traffic subset and compares metrics with a baseline before ramping.",
      example:
        "Northwind's API is built into a container image tagged with the commit SHA and pushed by digest. CI runs unit and integration tests against a real Postgres, scans dependencies and the image, and signs the image. Staging runs the same digest with a production-like database. Production deploys 2% of traffic to the new version for 15 minutes; automated checks compare its error ratio and p99 with the stable version, then ramp to 25%, 50%, and 100%. When the 2% canary shows a 4% error rate, the rollout pauses and shifts traffic back to the stable ReplicaSet within a minute, while a feature flag keeps the new pricing logic off until the bug is fixed.",
      blocks: [
        {
          title: "What a pipeline should actually check",
          body:
            "On every pull request: formatting and lint, unit tests, contract tests between services, static analysis for security issues, secret scanning, and a dependency audit. On merge to main: build the image once, tag it with the commit SHA, generate an SBOM, scan the image for known vulnerabilities, and push it to a registry by digest. On staging: deploy that exact digest, run the migration check, run integration and smoke tests, and load-test performance-sensitive changes. On production: deploy progressively, compare error rate, p99 latency, saturation, and a business signal against the stable baseline, and roll back automatically if the comparison fails. Record deploy markers in dashboards so latency or error changes line up with releases. Supply-chain hygiene belongs in the pipeline too: pin and regularly rebuild base images, run as non-root, mount the filesystem read-only where possible, drop Linux capabilities, and never bake secrets into the image - inject them from a secret manager at runtime.",
        },
        {
          title: "Rolling vs blue-green vs canary: which risk are you buying down?",
          body:
            "A rolling update with readiness probes and a max-surge setting is the sensible default for stateless services: no extra fleet, easy automation, bounded disruption. Its weakness is that old and new code serve traffic together for the length of the rollout, so backwards compatibility is mandatory, and a bad build is discovered only after many instances are replaced. Blue-green shines when you want one cutover and instant switch-back - for example a large monolith with low release frequency, a risky framework upgrade, or a compliance-driven change window - and you can afford two full environments and keep shared state compatible across both. It does not test the new version with real traffic before everyone arrives. A canary is the strongest option for high-traffic services where a small slice produces a statistically useful signal: at 5,000 requests per minute, a 2% canary sees about 100 requests per minute, enough to compare error and latency distributions within minutes; at 20 requests per minute, a 2% canary is a coin flip. Canaries need automated analysis, good observability, and care with stateful changes - never canary a migration that the stable version cannot tolerate. In practice, combine a rolling or canary rollout with feature flags so the risky behaviour, not just the binary, can be turned off instantly.",
        },
        {
          title: "Zero-downtime migrations: expand, migrate, contract",
          body:
            "Suppose you need to rename full_name to display_name on a large users table while the old version must keep working. Expand: add a nullable display_name column (in modern PostgreSQL a constant default does not rewrite the table; a volatile default does), and add any indexes concurrently. Dual-write: deploy code that writes both columns and still reads full_name. Backfill: copy existing rows in small batches, throttled and resumable, and verify counts. Switch reads: deploy code that reads display_name (falling back to full_name for rows not yet backfilled), while still writing both. Stop old writes: once backfill is complete and stable, deploy code that writes only display_name. Contract: after a rollback window where no running version needs full_name, drop the old column. Each step is independently deployable and reversible, and no running version ever sees a schema it cannot handle. Watch lock behaviour: set lock_timeout, avoid long ACCESS EXCLUSIVE operations at peak, use NOT VALID plus VALIDATE CONSTRAINT for constraints, and use an online schema-change tool if needed. Feature flags apply the same compatibility rule to behaviour: a flag has an owner, a default-off value for risky changes, and a cleanup ticket.",
        },
        {
          title: "Kubernetes, managed services, and IaC: pay for what you need",
          body:
            "Kubernetes earns its keep when you have many services or teams that need scheduling, self-healing, standard rollout primitives, autoscaling, and a shared ecosystem - and when someone owns the platform. The costs are real: control-plane upgrades, ingress and certificate management, networking and network policy, storage classes, secrets, observability add-ons, admission control, and a new class of on-call incidents. For a small team with a handful of services, a managed container runtime or PaaS gives most of the deployment safety with far less surface; three clusters in three regions multiplies the platform work before it multiplies reliability. Managed databases are usually the best default: you pay a unit-price premium for automated backups, point-in-time recovery, patching, replication, and failover. Self-hosting can be cheaper at large, predictable scale or necessary for specific compliance and portability requirements, but compare total cost of ownership. As a rough anchor, an engineer with a $180,000 loaded annual cost is about $15,000 a month; if a self-managed platform and database consume 25% of two engineers' time, that is $7,500 a month in labour before compute, storage, and the tools you still need to buy. Infrastructure as code - Terraform, OpenTofu, Pulumi, or a cloud-native equivalent - puts the desired state in version control, makes plans reviewable, applies changes through CI with state locking, and detects drift; console changes become break-glass exceptions that are imported back. Use object storage for uploads, backups, and static assets with lifecycle rules and short-lived presigned URLs, and keep latency-sensitive lookups in a database or cache. Whatever you run, instrument it: health checks at every layer, RED metrics for services, USE metrics for hosts and databases, and alerts on user-visible symptoms.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "A build-once, verify-and-roll-back delivery pipeline",
        caption:
          "The artifact is built once and promoted by digest; each later stage adds evidence or limits exposure, and every stage has a way back.",
        alt: "Pipeline: commit triggers CI that runs tests and scans and builds one image; the registry stores the immutable digest and SBOM; staging deploys the same digest with smoke tests and migration checks; production uses a progressive canary from 1% to 100%; automated verification compares errors and latency with baseline; a failed check triggers automatic rollback or traffic shift back and a feature flag kill switch.",
        steps: [
          { label: "Commit", detail: "Pull request reviewed; CI runs lint, unit, contract, and integration tests", tone: "neutral" },
          { label: "Build once", detail: "One image tagged by commit SHA, scanned, signed, SBOM recorded", tone: "accent" },
          { label: "Registry", detail: "Immutable digest; the only thing promoted", tone: "accent" },
          { label: "Staging", detail: "Same digest with prod-like config; smoke tests and migration checks", tone: "neutral" },
          { label: "Progressive rollout", detail: "Canary 1% -> 10% -> 50% -> 100%, or rolling batches", tone: "warn" },
          { label: "Verify vs baseline", detail: "Error ratio, p99, saturation, business KPI, deploy markers", tone: "good" },
          { label: "Roll back or ramp", detail: "Auto-shift traffic back and disable the feature flag on failure", tone: "warn" },
        ],
      },
    },
    interaction: {
      kind: "decision",
      title: "Choose Northwind Labs' release and platform strategy",
      description:
        "Northwind Labs has 8 engineers, 3 services, 4 million API requests a day, a 1 TB PostgreSQL database, and a manual Friday SSH deploy habit. The CTO wants Kubernetes, a service mesh, and multi-region. Select the moves that fit the next quarter.",
      objective:
        "Pick up to 4 sound moves that make releases safer and infrastructure reproducible without over-buying platform complexity, and reject the re-platforming and release-freeze traps.",
      config: {
        scenario:
          "Northwind Labs has 8 engineers, 3 services (a web app, an API, and a batch worker), 4 million API requests per day, and a 1 TB PostgreSQL database on one self-managed server. Deploys are manual SSH on Friday afternoons. A bad release last month caused a 40-minute outage and was fixed by hand. The CTO returned from a conference asking for self-managed Kubernetes, a service mesh, and multi-region active-active this quarter. Leadership wants a plan that cuts outage risk without blowing the budget on platform work.",
        instruction:
          "Select 3 or 4 moves for the next quarter. Sound moves add points; harmful moves subtract points. Passing requires a sound set with no harmful selections.",
        options: [
          {
            id: "ci-pipeline",
            label: "Automate CI/CD: tests, dependency and image scanning, one immutable image per commit, same digest promoted from staging to production",
            description:
              "Every merge runs unit and integration tests, scans dependencies and the image for known vulnerabilities, builds a single container image, and records an SBOM. Staging and production deploy that exact digest with environment config and secrets injected at runtime.",
            weight: 1,
            feedback:
              "Sound. It removes manual drift, catches regressions before users do, and guarantees that what passed staging is what production runs. This is the highest-leverage reliability investment for the team.",
          },
          {
            id: "progressive-rollout",
            label: "Replace Friday SSH deploys with verified progressive releases (rolling or canary) and one-command rollback",
            description:
              "Deploys happen on any weekday through the pipeline. A small canary or rolling batch is compared automatically against the stable version on error ratio and p99 latency, then ramped or rolled back; risky behaviour sits behind a feature flag with a kill switch.",
            weight: 1,
            feedback:
              "Sound. It shrinks blast radius and detection time together: the bad release that cost 40 minutes would be caught in the first batch or canary and reversed in a minute. Deploying on Friday is not the problem; unverified, hard-to-reverse deploys are.",
          },
          {
            id: "managed-foundation",
            label: "Use a managed container runtime or simple autoscaling VMs, managed PostgreSQL with PITR backups, and object storage for uploads",
            description:
              "Stateless services run on a managed container service or an autoscaling group behind a load balancer across zones. PostgreSQL moves to a managed service with automated backups, point-in-time recovery, and tested restores; uploads and backups go to object storage with lifecycle policies. Revisit Kubernetes when many services or teams justify it.",
            weight: 1,
            feedback:
              "Sound. The team buys backups, failover, and patching instead of building them, and keeps compute simple enough that 8 engineers can operate it. 'Managed' does not mean no operations, so still add monitoring and restore drills.",
          },
          {
            id: "iac-expand-contract",
            label: "Adopt expand-contract migrations and infrastructure as code with reviewed plans, so schema and platform changes are reproducible and reversible",
            description:
              "Infrastructure (network, compute, database, buckets, IAM) is declared in version control and applied through CI with reviewed plans. Schema changes add new shapes first, dual-write and backfill, then remove old shapes after old code is gone; each step deploys independently.",
            weight: 1,
            feedback:
              "Sound. IaC ends hand-configured snowflake VMs and makes rebuilds and reviews possible; expand-contract lets the team deploy during business hours without breaking running versions. Start with the resources you already have and import or rebuild them.",
          },
          {
            id: "k8s-now",
            label: "Stand up self-managed Kubernetes with a service mesh and multi-region active-active this quarter before changing the deploy process",
            description:
              "Containerise and re-platform all three services onto a self-managed Kubernetes cluster with a service mesh and an active-active second region, deferring pipeline automation and managed backups until the platform is in place.",
            weight: -3,
            feedback:
              "Harmful. This puts the cart before the horse: an 8-person team would take on control planes, networking, storage, upgrades, mesh certificates, and multi-region data replication before it has automated tests or reversible deploys, while the real cause of last month's outage stays unfixed. It also multiplies cost and on-call load. Revisit Kubernetes when service and team count or scheduling needs justify a platform owner.",
          },
          {
            id: "freeze-and-approve",
            label: "Keep manual SSH deploys, add two approvals, and freeze all releases for the last two weeks of each quarter",
            description:
              "Releases stay manual, with a second sign-off before each and a quarterly release freeze to reduce risk during the busiest business weeks.",
            weight: -3,
            feedback:
              "Harmful. Approvals and freezes make batches bigger and feedback slower without fixing untested artifacts or manual steps. Risk falls when change is small, tested, observable, and easy to reverse - not when it is delayed until after a freeze.",
          },
        ],
        minSelections: 3,
        maxSelections: 4,
        passScore: 0.6,
        expertNote:
          "The four sound moves form one coherent story: build once and test automatically, reveal changes gradually with automated verification and rollback, run on a managed foundation whose backups and failover are tested, and describe both infrastructure and schema evolution in reversible, reviewable steps. Self-managed Kubernetes with a mesh and active-active multi-region is a real architecture for a larger organisation with a platform team; here it would consume the quarter and leave the release process and backup risk untouched.",
      } satisfies DecisionConfig,
    },
    worked: {
      title: "A safer release plan for Northwind Labs in four decisions",
      scenario:
        "Northwind has 8 engineers, 3 services, 4 million API requests a day, a 1 TB self-managed PostgreSQL server, manual Friday deploys, nightly backups to the same disk, and a 40-minute outage last month from a bad release. The CTO wants Kubernetes, a service mesh, and multi-region.",
      steps: [
        {
          decision:
            "Make builds reproducible and deploys boring first: containerise the API and web app with pinned base images, run unit, integration, and vulnerability checks in CI, build one image per commit, and promote the same digest from staging to production. Inject config and secrets at runtime.",
          why:
            "The outage came from an untested build reaching production through manual steps. A single scanned, immutable artifact that staging has already exercised removes a whole class of failures and is a prerequisite for any later platform choice.",
          tradeoff:
            "The team spends a few weeks building tests, pipeline configuration, and a staging environment instead of shipping features, and keeps a simple VM or managed-runtime deploy for now. That delay is repaid the first time a bad build fails in staging instead of at 4 p.m. on a Friday.",
        },
        {
          decision:
            "Replace Friday SSH with verified progressive releases on any weekday: an automated rolling deploy or a canary starting at 2-5% of traffic, automatic comparison of error ratio and p99 against the stable version, a 15-minute bake time per step, one-command and automatic rollback, and feature flags for risky behaviour.",
          why:
            "Progressive rollout limits exposure and shortens detection: the bad release that took 40 minutes to notice and fix by hand would be caught in the first step and reversed in about a minute. Feature flags let the team decouple deploying code from enabling it for customers.",
          tradeoff:
            "Canary analysis needs reliable RED metrics and enough traffic per route to compare distributions; low-traffic paths fall back to rolling batches with smoke tests. Flags add a small amount of configuration debt and need owners and cleanup dates.",
        },
        {
          decision:
            "Adopt expand-contract for schema changes and infrastructure as code for the platform: declare network, compute, database, buckets, and IAM in version control, apply through CI with reviewed plans, and change the schema in separately deployable steps (add nullable column, dual-write, batched backfill, switch reads, then drop old column after the rollback window).",
          why:
            "Scheduled deploys during business hours require old and new versions to tolerate the same database, and reproducible infrastructure ends snowflake VMs and makes rebuilds and audits possible. Both directly reduce the chance that a normal change takes the service down.",
          tradeoff:
            "Expand-contract takes several deploys and a backfill for one logical change, and IaC requires importing or rebuilding existing VMs and accepting slower console changes. That is slower per change but avoids maintenance windows and hand-built drift.",
        },
        {
          decision:
            "Defer Kubernetes, the service mesh, and active-active multi-region. Run the services on a managed container runtime or autoscaling VMs across two availability zones, move PostgreSQL to a managed service with point-in-time recovery and quarterly restore drills, put uploads in object storage, and write down the triggers for revisiting: more than roughly 10-15 services or 3+ delivery teams, a platform hire, a scheduling or portability need managed runtimes cannot meet, or a contracted RTO/RPO that single-region cannot satisfy.",
          why:
            "For 8 engineers and 3 services, the managed foundation buys backups, failover, and patching without a platform team, and it addresses the concrete risks - data loss, single-instance failure, manual deploys - rather than conference-driven architecture. Named triggers turn 'not yet' into a measurable decision instead of a permanent no.",
          tradeoff:
            "The team gives up Kubernetes portability and some fine-grained scheduling control, and pays a managed-service premium and some vendor coupling. If those constraints become real, the triggers say when to revisit; the pipeline, checks, and IaC built now remain useful on Kubernetes.",
        },
      ],
      takeaway:
        "Reliability improves fastest by making change small, tested, observable, and reversible, and by buying managed durability for data - not by adopting the most powerful orchestrator before the basics exist.",
    },
    practice: {
      title: "Plan a zero-downtime column rename and pricing-engine launch",
      prompt:
        "A monolith runs on four VMs behind a load balancer, serves 1.5 million users, and uses PostgreSQL. Deploys happen during business hours and must not cause errors. Two changes are due this month: rename the column price_cents to amount_cents on a 300-million-row orders table, and launch a new pricing engine that changes how discounts are calculated for all customers. Design the rollout: the ordered steps for the rename migration with what code is deployed at each step, the staged rollout of the pricing engine with verification and rollback at each stage, and the signals that would make you pause or reverse. Use rolling deploys, feature flags, expand-contract, and automated verification where appropriate.",
      hints: [
        "For the rename, never let old and new code disagree about the schema. Start by adding the new shape while old code still works, and finish by removing the old shape only after no running version depends on it.",
        "For the pricing engine, separate deploy from release: ship the code dark behind a flag, compare new and old prices on shadow traffic or a deterministic subset, then ramp by cohort percentage while watching business metrics, not just error rates.",
        "Name a pause/reverse threshold for every stage: for example, error ratio above baseline by 0.5 percentage points, p99 above 1.5x baseline, or price mismatch rate above 0.1%.",
      ],
      checklist: [
        "Rename sequence is expand -> dual-write -> batched backfill -> switch reads -> stop old writes -> drop old column, with no step requiring simultaneous code and destructive migration.",
        "Backfill runs in throttled, resumable batches and verification confirms row counts and matching values before reads switch.",
        "Each deploy step is compatible with the previous version and is independently reversible; the drop happens only after a rollback window.",
        "New pricing ships behind a feature flag with a default-off state, shadow or internal validation, then a staged ramp (for example internal -> 1% -> 5% -> 25% -> 50% -> 100%).",
        "Verification compares against a baseline on error rate, p99, price mismatches, conversion or refund rate, and support contacts; thresholds and bake times are explicit.",
        "Rollback is defined per stage: flag off for pricing, redeploy previous version or reverse code step for schema, with a data-repair note for any dual-write mismatch.",
      ],
      modelAnswer:
        "Part 1 - rename price_cents to amount_cents on orders (300M rows). Compatibility rule: every step must work with the version before it and after it.\n\nStep 0, baseline: confirm every query touching price_cents, every ORM mapping, and any reports or ETL reading the table. Verify a rollback plan for each following step.\n\nStep 1, expand: migration adds nullable amount_cents bigint with no default (metadata-only, brief lock), plus any needed index concurrently (CREATE INDEX CONCURRENTLY), with lock_timeout set. No code change. Reversible by dropping the unused column, though that is rarely needed.\n\nStep 2, dual-write deploy: new code writes both price_cents and amount_cents on every insert and update, and still reads price_cents everywhere. Deploy as a rolling update. Verify in a canary or first batch that new orders have amount_cents = price_cents. Rollback is redeploying the previous image; it simply stops writing amount_cents.\n\nStep 3, backfill: a throttled, resumable job updates amount_cents in batches of 5,000-10,000 rows by primary key, pausing when replication lag or lock waits rise. Verify with periodic counts (rows where amount_cents is null or differs from price_cents, sampled plus a final full check on a replica) and reconciliation queries. Reversible by continuing or restarting; it writes only the new column.\n\nStep 4, switch reads: deploy code that reads amount_cents, falling back to price_cents when amount_cents is null during the transition, while still dual-writing. Verify pricing displays, order totals, and error rate. Rollback: redeploy the previous image (reads price_cents), which still works because dual-write is still active.\n\nStep 5, stop old writes: deploy code that writes and reads only amount_cents (after backfill verification is 100% and no nulls can be produced). Verify that dual-write is no longer needed. Rollback now requires a code revert that resumes dual-writing, which is still possible while price_cents exists; keep the old column until the rollback window closes.\n\nStep 6, contract: after a defined window (for example two weeks with no incidents), drop price_cents in a migration after confirming no running version or external consumer references it. This is intentionally irreversible, so it ships only when rollback to pre-rename code is no longer needed.\n\nPart 2 - new pricing engine behind a feature flag. Deploy the code with the flag off so the old and new engines coexist. First run a shadow mode: compute the new price alongside the old for real requests without using it, logging differences by reason code. Review the mismatch distribution; anything above an agreed threshold (for example 0.1% unexplained mismatches) blocks rollout. Then roll out by stable cohort: internal accounts for a day, then 1%, 5%, 25%, 50%, 100% of customers, each with a bake time of at least a few hours to cover daily traffic cycles and a rollback that flips the flag to off instantly. Use sticky assignment by account so a customer does not flip between prices mid-session, and keep the old engine code available until the flag has been at 100% for a full billing cycle.\n\nVerification gates at every stage: 5xx error ratio no more than 0.5 percentage points above baseline, p99 latency no more than 1.5x baseline, pricing mismatch rate below 0.1%, refund rate and support contacts about pricing within normal range, and no increase in duplicate or failed payments. Pause and investigate if any threshold is crossed for 10 minutes; flip the flag off or roll back the last deploy step if it persists. Deploy markers on dashboards tie any anomaly to the exact stage.\n\nRollback notes: the pricing flag is the primary and fastest lever (seconds, no data change). Schema rollbacks use the reverse of each deploy step, and because dual-write kept both columns accurate, reverting code loses no data. Record a short runbook for each step so any on-call engineer can execute it.",
    },
    questions: [
      {
        id: "m19-l01-q1",
        lessonId: "m19-l01",
        conceptId: "m19-c2",
        type: "mcq",
        prompt:
          "A team with 3 million daily requests wants to test a new recommendation model on a small slice of live traffic, compare conversion, latency, and error rate against the current model, and stop automatically if metrics regress. Which release strategy fits best?",
        options: [
          { id: "a", text: "A rolling update that replaces all instances in batches with health checks." },
          { id: "b", text: "A canary release that sends 2% of live traffic to the new model, compares metrics with the baseline, and ramps or rolls back automatically." },
          { id: "c", text: "A blue-green release that runs two environments and switches 100% of traffic to the new version after smoke tests pass." },
          { id: "d", text: "An in-place upgrade of the production servers during a low-traffic window." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "A canary is designed for exactly this: expose a small, statistically useful slice of live traffic to the new version, compare error, latency, and business metrics against the stable baseline, and ramp up or roll back based on automated analysis. High traffic (3 million requests a day) makes a 2% slice meaningful within minutes.",
          concept:
            "Canary releases buy real-traffic evidence with limited blast radius, but only when traffic volume gives enough samples and observability can compare versions. Rolling updates replace everything in batches without necessarily comparing versions; blue-green switches everyone at once; in-place upgrades are not zero-downtime.",
          production:
            "Model and pricing changes especially need canaries gated on business metrics (conversion, revenue, refunds), not just 5xx and latency, because the new version may be technically healthy and behaviourally worse.",
          interview:
            "Say canary, then justify it with traffic signal, baseline comparison, automated ramp or rollback, and a kill switch. Mention that rolling or blue-green solve different problems.",
          options: {
            a: "Wrong. A rolling update replaces all instances with the new version in batches; it does not isolate a small slice for comparison against the old model, and exposure grows with each batch.",
            b: "Correct. Canary gives a small live-traffic slice, baseline comparison, and automated ramp or rollback, and the traffic volume supports a meaningful 2% sample.",
            c: "Wrong. Blue-green sends 100% of traffic to the new version after smoke tests, so any behavioural regression hits everyone at once; smoke tests cannot measure conversion.",
            d: "Wrong. An in-place upgrade is not a progressive delivery strategy, causes downtime or mixed states, and offers no automated metric comparison.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m19-l01-q2",
        lessonId: "m19-l01",
        conceptId: "m19-c2",
        type: "multi",
        prompt: "Which practices support zero-downtime deployments of a stateful service? Select all that apply.",
        options: [
          { id: "a", text: "Ship an additive migration first, deploy code that writes both old and new columns and reads the old one, backfill, then switch reads and remove the old column in a later release." },
          { id: "b", text: "Build one immutable image per commit, test that image in staging, and promote the same image digest to production." },
          { id: "c", text: "Run destructive migrations such as DROP COLUMN or column renames in the same deploy as the code that depends on them so the change is atomic." },
          { id: "d", text: "Put new behaviour behind a feature flag so deploy (code present) and release (behaviour enabled) can be controlled and reversed separately." },
        ],
        correct: ["a", "b", "d"],
        explanation: {
          correct:
            "Zero-downtime delivery depends on compatibility and reversibility. Expand-contract keeps every running version compatible with the database, promoting the same tested digest removes build drift, and feature flags separate shipping code from exposing behaviour, giving an instant kill switch. Destructive migrations in the same deploy as dependent code break old instances during rollout and make rollback impossible.",
          concept:
            "During a rolling or staged deploy, old and new code run at the same time against shared state. Migrations must be additive and backward-compatible until old code is gone, and artifacts and behaviour must be independently reversible.",
          production:
            "A common outage pattern is a 'simple' rename shipped with its code change: old pods crash against the new schema mid-rollout, and rolling back the code fails because the old column is gone. Expand-contract takes more releases but deploys during the day without a maintenance window.",
          interview:
            "Describe the compatibility rule first ('old and new code must both work with the schema at every step'), then walk expand, dual-write, backfill, switch reads, and contract, and mention flags for behaviour.",
          options: {
            a: "Correct. Additive migration plus dual-write and a later cleanup keeps both the old and new versions working during rollout.",
            b: "Correct. Promoting one tested immutable digest prevents an untested build from reaching production and makes rollback a known artifact.",
            c: "Harmful. Destructive migrations in the same deploy break old instances still serving traffic and remove the schema that rollback depends on.",
            d: "Correct. Feature flags decouple deploy from release, so risky behaviour can be enabled gradually and disabled in seconds without redeploying.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m19-l01-q3",
        lessonId: "m19-l01",
        conceptId: "m19-c3",
        type: "short",
        prompt:
          "A 10-person team running 5 services on VMs proposes self-managed Kubernetes in three regions. Give a balanced recommendation: what Kubernetes would buy them, what it would cost, which alternatives to consider, and two signals that would change your recommendation toward Kubernetes.",
        rubric: [
          {
            id: "m19-l01-q3-r1",
            label:
              "Names what Kubernetes buys: scheduling, self-healing, rollout primitives, service discovery, autoscaling, ecosystem, or portability",
            keywords: [["schedul", "self-healing", "self healing", "rollout", "service discovery", "autoscal", "ecosystem", "portability", "orchestrat", "standard"]],
          },
          {
            id: "m19-l01-q3-r2",
            label:
              "Names the operational cost: control plane and add-ons, networking and ingress, upgrades, certificates, storage, observability, security, on-call and platform expertise, multiplied across regions",
            keywords: [["overhead", "operational", "complex", "upgrade", "platform", "on-call", "on call", "expertise", "control plane", "burden", "cost", "costs", "time", "networking", "ingress", "add-on", "addons", "add ons"]],
          },
          {
            id: "m19-l01-q3-r3",
            label: "Proposes proportionate alternatives: a managed container runtime or PaaS, simpler autoscaling VMs with IaC, or a managed Kubernetes service",
            keywords: [["managed", "paas", "serverless", "container service", "ecs", "cloud run", "app runner", "vm", "autoscal", "terraform", "iac", "infrastructure as code"]],
          },
          {
            id: "m19-l01-q3-r4",
            label:
              "Gives two credible signals for revisiting: more services or delivery teams, a platform hire, portability or compliance requirements, or managed-runtime limits",
            keywords: [
              ["service", "team", "microservice", "platform team", "hire"],
              ["portab", "multi-cloud", "multi cloud", "compliance", "scale", "limits", "many", "growth", "scheduling", "dozen", "10", "15", "20"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "A balanced answer credits what Kubernetes provides - scheduling, self-healing, rollout primitives, autoscaling, and a standard ecosystem - and weighs it against the operational load of running control planes, ingress, certificates, storage, upgrades, and observability in three regions with a 10-person team. A managed container service or PaaS, or autoscaling VMs described with IaC, delivers most of the deployment safety at a fraction of the platform burden. Signals to revisit include growing to many services or several delivery teams with a dedicated platform owner, a real portability, multi-cloud, or compliance requirement, or managed-runtime limits on scheduling, networking, or workload types. Using a managed Kubernetes service first is a sensible middle step if container orchestration is truly needed, rather than self-managing three clusters.",
          concept:
            "Infrastructure choices are TCO decisions: the right amount of orchestration is the smallest amount that meets the team's scheduling, reliability, and portability needs without consuming the engineers who build the product.",
          production:
            "Small teams that adopt self-managed Kubernetes often end up with one or two engineers acting as an accidental platform team, slower feature delivery, and higher bills; teams that standardise on a managed runtime usually keep the same reliability benefits for releases without that overhead.",
          interview:
            "Do not say 'Kubernetes is overkill' as a slogan. State what it buys, what it costs, offer a managed middle path, and give concrete triggers for when the answer changes.",
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m19-l01-q4",
        lessonId: "m19-l01",
        conceptId: "m19-c2",
        type: "scenario",
        prompt:
          "A team uses blue-green deployments. Green passes smoke tests, and the load balancer switches 100% of traffic to green. Five minutes later error rates spike on database writes. Blue is still running, so the team switches traffic back to blue, but errors continue. What is the most likely cause?",
        options: [
          { id: "a", text: "The load balancer did not actually switch traffic to green in the first place." },
          { id: "b", text: "Green likely applied a backward-incompatible schema change or wrote data blue cannot read, so switching traffic back does not restore service; both versions must remain compatible with the same shared state." },
          { id: "c", text: "Blue-green deployments cannot work with relational databases and should only be used for static sites." },
          { id: "d", text: "The canary percentage was set too high during the cutover." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Blue-green only switches the application tier; the database is shared. If green ran a migration that removed or renamed something blue needs, or wrote rows in a format blue does not understand, switching traffic back to blue does not undo the data change. Blue-green rollback is only as safe as the compatibility of the shared state: use expand-contract migrations, deploy them separately from destructive cleanup, and keep old and new code compatible with the same schema during and after the switch.",
          concept:
            "Every deployment strategy is subject to rollback safety: the previous version must still be able to operate on the current data and messages. Application rollback cannot reverse an incompatible schema or data migration.",
          production:
            "This is a classic blue-green failure. Teams keep the old environment warm but forget that the first request from the new version may have changed shared state. The fix is a migration discipline, not abandoning blue-green.",
          interview:
            "Bring up rollback safety unprompted: say the database migration must be compatible with both versions and that destructive changes ship separately after the old version is gone.",
          options: {
            a: "Unlikely and inconsistent with the evidence: errors began after traffic moved to green, which is what a new-version problem looks like.",
            b: "Correct. Shared-state incompatibility is the most likely reason switching back to blue fails to restore service.",
            c: "Wrong. Blue-green works with relational databases when migrations are backward-compatible and deployed separately from the code switch.",
            d: "Wrong. Blue-green is an all-at-once switch; there is no canary percentage in the scenario, and that would not explain persistent errors after switching back.",
          },
        },
        difficulty: 3,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain to your CTO why the team should automate delivery and use a managed foundation before adopting Kubernetes, and how rolling, blue-green, and canary releases differ in the risk they reduce.",
      audience: "A startup CTO who returned from a Kubernetes conference and wants to re-platform this quarter",
      rubric: [
        {
          id: "m19-tb-r1",
          label: "Names the real failure causes (manual, untested, unverified, irreversible changes and unprotected data) and how CI/CD plus immutable artifacts address them",
          keywords: [
            ["manual", "untested", "tested", "verify", "automat"],
            ["pipeline", "ci/cd", "cicd", "immutable", "same image", "digest", "rollback", "roll back"],
          ],
        },
        {
          id: "m19-tb-r2",
          label: "Compares rolling, blue-green, and canary by blast radius, cost, rollback, and traffic signal",
          keywords: [
            ["rolling", "canary", "blue-green", "blue green"],
            ["blast", "traffic", "slice", "small", "double", "cost", "costs", "rollback", "instant", "batch"],
          ],
        },
        {
          id: "m19-tb-r3",
          label: "Weighs Kubernetes capability against its operational cost and offers a proportionate managed alternative",
          keywords: [
            ["kubernetes", "k8s"],
            ["overhead", "complex", "platform", "operational", "upgrade", "cost", "costs", "on-call", "on call", "burden"],
            ["managed", "container service", "paas", "autoscaling", "vm", "serverless"],
          ],
        },
        {
          id: "m19-tb-r4",
          label: "Gives explicit triggers or reversal signals for revisiting the platform choice and keeps data protection (managed backups/PITR, expand-contract) in scope",
          keywords: [
            ["trigger", "when", "revisit", "service", "team", "portab", "compliance", "platform team", "many"],
            ["backup", "pitr", "restore", "managed", "expand-contract", "expand contract", "migration", "migrations"],
          ],
        },
      ],
      sampleAnswer:
        "I would frame this as: what actually caused our outage, and what is the cheapest change that removes that cause? Last quarter's 40-minute outage came from a manual, untested deploy that was hard to reverse, and our backups sit on the same disk as the database. Kubernetes and a service mesh would not have prevented either problem - they would have added control planes, networking, storage, ingress, upgrades, and a new on-call surface to an 8-person team.\n\nThe first investment is delivery safety. One pipeline builds an immutable image per commit, runs tests and vulnerability scans, and promotes the same digest to staging and production. We deploy during the day with a small canary or rolling step, compare error rate and latency against the stable version automatically, and roll back in one command or automatically on failure. Risky behaviour goes behind a feature flag. In parallel, PostgreSQL moves to a managed service with point-in-time recovery and quarterly restore drills, and uploads go to object storage.\n\nRolling, blue-green, and canary reduce different risks. Rolling is the cheap default for stateless services: replace instances in batches, accepting that two versions run together for a while. Blue-green runs two full environments and switches everyone at once, so rollback is instant, but cost is roughly double and it does not test the new version with real traffic before cutover. Canary sends 1-5% of live traffic first and compares metrics with the baseline, which is the strongest option when we have enough traffic for signal - and none of these work if a migration breaks the old version's data, so schema changes follow expand-contract.\n\nKubernetes becomes the right tool when we have many services and multiple delivery teams that need scheduling, self-healing, and shared platform primitives, and when someone owns the platform. Today a managed container runtime or autoscaling VMs on infrastructure as code gives us most of the benefit. I would write down the triggers to revisit: more than roughly 10-15 services or three delivery teams, a platform hire, or a genuine portability or compliance requirement. Until then, I would rather spend our engineering time on the pipeline, backups, and the product.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Build once, test and scan automatically, and promote the same immutable artifact through staging and production; parity and runtime-injected config make test evidence mean something.",
        "Choose the release strategy by the risk you are buying down: rolling for simple stateless defaults, blue-green for fast all-at-once switch-back, canary for live-traffic evidence on high-traffic services, and feature flags to separate deploy from release.",
        "Zero-downtime changes require rollback-safe state: expand-contract migrations, dual writes and batched backfills, and destructive cleanup only after old code is gone.",
        "Pick the smallest platform that meets the need: managed databases and container runtimes for small teams, Kubernetes when many services and teams justify the platform cost, infrastructure as code for reproducibility, and object storage for blobs.",
      ],
      interviewLine:
        "I make change small and reversible: one scanned immutable artifact, progressive delivery verified against user-facing metrics, expand-contract migrations, and the smallest managed platform that fits the team - deferring Kubernetes until its primitives pay for their operational cost.",
      furtherReading: [
        {
          title: "CanaryRelease",
          publisher: "Martin Fowler",
          url: "https://martinfowler.com/bliki/CanaryRelease.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Ensuring rollback safety during deployments",
          publisher: "Amazon Builders' Library",
          url: "https://aws.amazon.com/builders-library/ensuring-rollback-safety-during-deployments/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Build, release, run (The Twelve-Factor App)",
          publisher: "Adam Wiggins",
          url: "https://12factor.net/build-release-run",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m20-l01",
    moduleId: "m20",
    position: 5,
    title: "System Design Trade-offs",
    objective:
      "Compare competing architectures across cost, reliability, consistency, latency, and team capacity, and state trade-offs with context, decision, benefit, cost, and a reversal signal while scaling from 10k to 500k users.",
    estimatedMinutes: 40,
    difficulty: "advanced",
    kind: "standard",
    concepts: [
      {
        id: "m20-c1",
        moduleId: "m20",
        lessonId: "m20-l01",
        name: "What trade-offs actually trade",
        summary:
          "Every architectural choice spends one resource to buy another: money, latency, consistency, availability, durability, operational effort, or optionality. Name the tension, the context, and the threshold where the answer flips.",
        keyIdeas: [
          "Cost versus reliability: redundancy, multi-region, and over-provisioning buy uptime with money and operational effort. Match the spend to the value of the failure being prevented, not to a slogan.",
          "Consistency versus availability is forced only during a network partition (CAP): affected operations must either stay available or preserve linearisable consistency, and the choice can be scoped per operation. Outside partitions, replicated systems still trade consistency against latency. Latency versus durability is a separate everyday tension: acknowledging writes before they are fsynced or replicated is faster and can lose acknowledged data on failure, while synchronous versus asynchronous processing trades immediate correctness for responsiveness at the cost of eventual consistency, ordering, and duplicate handling.",
          "SQL versus NoSQL and monolith versus microservices are not maturity levels. Relational databases give transactions, constraints, joins, and a mature operational model; NoSQL stores win on specific access patterns, horizontal write scale, or flexible schemas at the cost of giving up joins, constraints, or strong consistency. Microservices buy independent deploys and scaling at the cost of network failure modes, distributed transactions, observability, and coordination overhead.",
          "More infrastructure is not better design. A cache, queue, second region, or service mesh only helps when it addresses a measured bottleneck or a named failure mode whose cost exceeds the complexity it adds. Premature optimisation spends scarce engineering time on problems that may never arrive, while expensive-to-reverse decisions such as data ownership and public API contracts deserve earlier care.",
        ],
        recall: {
          prompt:
            "Explain the CAP trade-off in one sentence, including what is being traded and when the trade-off is forced. Then give one example of a latency-versus-durability trade-off.",
          rubric: [
            {
              id: "m20-c1-r1",
              label: "Names consistency and availability as the two sides of CAP",
              keywords: [["consistency", "consistent"], ["availability", "available"]],
            },
            {
              id: "m20-c1-r2",
              label: "States that the trade-off is forced specifically when a network partition occurs (or while it lasts)",
              keywords: [["partition"]],
            },
            {
              id: "m20-c1-r3",
              label:
                "Gives a latency-versus-durability example such as acknowledging before fsync or replication, asynchronous replication, or batched disk writes",
              keywords: [["fsync", "disk", "replicat", "durable", "acknowledg", "memory", "batch", "buffer", "flush"]],
            },
            {
              id: "m20-c1-r4",
              label: "States what is gained (lower latency or higher throughput) and what can be lost (acknowledged data on failure)",
              keywords: [
                ["faster", "lower latency", "latency", "speed", "throughput", "quicker"],
                ["lose", "lost", "loss", "risk", "data loss", "dropped", "disappear", "durable"],
              ],
            },
          ],
        },
      },
      {
        id: "m20-c2",
        moduleId: "m20",
        lessonId: "m20-l01",
        name: "Stating a trade-off so a reviewer can challenge it",
        summary:
          "A useful trade-off statement names the context, the decision, the benefit, the accepted cost or risk, and the signal that would reverse it. Quantify where possible and prefer reversible moves.",
        keyIdeas: [
          "A complete trade-off statement has five parts: context and constraints, the decision, the expected benefit, the accepted cost or risk, and the reversal signal that would make you revisit it.",
          "Quantify in the units that matter - dollars per month, p99 milliseconds, RPO/RTO minutes, engineer-weeks, events per second - so reviewers can challenge assumptions instead of adjectives.",
          "Prefer reversible, incremental decisions, and reserve extra deliberation for expensive-to-reverse ones: public API contracts, data ownership boundaries, and vendor lock-in deserve more care than a library choice or a cache.",
          "'It depends' is incomplete. Name the variable it depends on and the threshold where the answer flips - for example, extract a service when a team's deploy cadence is blocked by coupled releases, or shard when one primary's measured write throughput or working set leaves its safe envelope.",
        ],
        recall: {
          prompt:
            "Write a five-part trade-off statement for choosing a managed message queue over a self-hosted one for a 12-person startup.",
          rubric: [
            {
              id: "m20-c2-r1",
              label: "Sets context and constraints: small team, limited operational capacity, and expected message volume",
              keywords: [["startup", "12", "small team", "team", "scale", "volume", "context", "constraint", "engineers", "people"]],
            },
            {
              id: "m20-c2-r2",
              label: "Names the decision explicitly: adopt a managed queue",
              keywords: [["managed", "queues", "sqs", "pub/sub", "pubsub", "service bus", "cloud"]],
            },
            {
              id: "m20-c2-r3",
              label: "States both benefit and accepted cost, such as less operational burden versus higher unit price, vendor lock-in, or fewer tuning options",
              keywords: [
                ["ops", "operational", "on-call", "on call", "burden", "patching", "maintenance", "engineer", "time", "undifferentiated"],
                ["cost", "costs", "price", "premium", "lock-in", "lock in", "vendor", "limits", "less control", "trade", "pay", "per-message", "per message"],
              ],
            },
            {
              id: "m20-c2-r4",
              label: "Includes a reversal signal or threshold that would trigger revisiting the choice",
              keywords: [["revisit", "reverse", "reversal", "trigger", "threshold", "exceeds", "if we", "if the", "if usage", "if volume", "if cost", "when usage", "when volume", "when cost", "when we", "migrate", "move off", "outgrow", "would move", "would switch"]],
            },
          ],
        },
      },
      {
        id: "m20-c3",
        moduleId: "m20",
        lessonId: "m20-l01",
        name: "Scaling from 10k to 500k without wasting the journey",
        summary:
          "Growth changes what breaks, not everything at once. At 10k users optimise for iteration speed; around 100k fix the measured bottleneck with targeted data-tier moves; toward 500k extract services and partition data only where team or scale pressure proves it.",
        keyIdeas: [
          "At 10k users, a modular monolith behind a load balancer, a managed relational primary with backups (and a read replica when reads demand it), object storage plus CDN, a queue for slow or fragile work, and basic observability handle most products. Optimise for shipping and correctness, not hypothetical scale.",
          "Around 100k users, let measurements pick the next move: cache hot reads with deliberate invalidation, move slow or fragile work onto queues, route read-heavy paths to replicas, and fix queries and indexes before adding a new store. The first bottlenecks are usually the database write path, a few expensive queries, synchronous third-party calls, and missing caches - not raw request rate.",
          "Toward 500k users, pressure usually shows up as team coordination, hot partitions, large tables, and single points of failure. Extract services around team and scaling boundaries, use idempotent events between them, add multi-AZ failover with tested drills, and partition or archive the hottest tables while keeping the monolith where it still works.",
          "Do the arithmetic before re-architecting: 10k to 500k users is 50x users, not automatically 50x of every resource. DAU/MAU ratio, requests per user, payload sizes, and the peak-to-average ratio determine actual load. For example, 500k registered users at 25% DAU and 200 API calls per day is about 290 requests/second on average and about 870/second at a 3x peak - a load a modest stateless tier and a well-indexed primary with replicas can usually serve.",
        ],
        recall: {
          prompt:
            "Your startup grew from 10k to 100k users and p95 latency doubled while database CPU is at 70%. Walk through how you would decide the next architectural change and what you would explicitly not do yet.",
          rubric: [
            {
              id: "m20-c3-r1",
              label: "Starts with measurement: traces, metrics, query plans, or profiling to locate where latency is spent",
              keywords: [["measure", "metric", "trace", "traces", "tracing", "profile", "explain", "query plan", "observab", "dashboard", "evidence", "baseline", "p95", "p99", "slow query"]],
            },
            {
              id: "m20-c3-r2",
              label: "Names targeted, cheaper fixes such as indexes or query tuning, caching hot reads, read replicas, connection pooling, or moving slow work to queues",
              keywords: [["indexing", "queries", "cached", "replica", "pool", "pools", "pooling", "async", "queues", "batch", "n+1"]],
            },
            {
              id: "m20-c3-r3",
              label: "Explicitly rejects premature moves such as sharding, microservices, a NoSQL rewrite, or a second region for now",
              keywords: [["sharding", "second region", "multi-region", "multi region", "microservice", "nosql", "rewrite", "re-architect", "rearchitect", "kubernetes"]],
            },
            {
              id: "m20-c3-r4",
              label: "Names a threshold or reversal signal that would justify the bigger move later",
              keywords: [["threshold", "signal", "trigger", "revisit", "if we", "if the", "if usage", "if volume", "if traffic", "if cost", "when usage", "when traffic", "when cost", "when we", "once", "sustained", "after"], ["write", "throughput", "cpu", "storage", "working set", "capacity", "replica", "cached", "indexing", "exceed"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m13-l01", "m17-l01", "m18-l01", "m19-l01"],
    problem: {
      title: "The architecture debate at 10k users",
      scenario:
        "Tally is a team-expense SaaS with 10,000 paying teams (about 60,000 monthly active users), growing 8% month over month. It runs a Django monolith on three VMs, a managed PostgreSQL primary with one read replica, Redis, object storage, and a background worker. Two things hurt: month-end reports time out, receipt OCR blocks upload requests, and four squads keep blocking each other on one release train. In the planning meeting, one engineer argues for splitting into 12 microservices with Kafka and an active-active multi-region database now, because '500k users is coming and we should never have to migrate later'. Another says to freeze the architecture until 500k.",
      prediction: {
        prompt: "Which plan best balances the next 12 months?",
        options: [
          { id: "a", text: "Rewrite into 12 microservices with Kafka and an active-active multi-region database before growth arrives so the 500k architecture is in place on day one." },
          { id: "b", text: "Keep a modular monolith on managed infrastructure, add observability and SLOs, fix the top measured bottleneck at each step (async reports and OCR, caching, read replicas, archival or partitioning), extract services only around real team or scaling boundaries, and set named triggers for bigger moves." },
          { id: "c", text: "Change nothing architectural until 500k users, because premature optimisation is always wrong and growth will not affect this stack." },
          { id: "d", text: "Migrate to a sharded NoSQL database now because relational databases cannot scale past 100k users." },
        ],
        correctIds: ["b"],
        explanation:
          "The evidence points to specific bottlenecks - synchronous OCR in the request path, month-end report queries scanning large tables, and a single release train across four squads - not to request volume. Moving reports and OCR onto queues, pre-aggregating, caching, and fixing queries addresses the actual pain for a fraction of the cost, and extracting only the components with distinct scaling or failure profiles keeps the monolith productive. A 12-service rewrite with active-active multi-region would freeze product work, add distributed-systems failure modes and cost, and bet on a scale that arithmetic may show is modest (roughly a few hundred requests per second on average at 500k users). Doing nothing until 500k ignores real team and month-end pain; and sharded NoSQL does not automatically fix slow reports or remove the need for transactions in billing.",
      },
    },
    concept: {
      heading: "Architecture is a series of explicit bets under constraints",
      plain:
        "A trade-off is a choice that gains one good property by giving up another under stated constraints. Good system designers do not look for an architecture with no downsides; they name the tension, estimate how much of each property they need, choose the cheapest option that meets it, and write down what evidence would make them change their mind. This matters most when scaling: from 10k to 500k users the right answer usually changes gradually as measurements and team size reveal new bottlenecks, not all at once because a conference talk described someone else's system at a different scale.",
      analogy:
        "Choosing architecture for a growing product is like outfitting a delivery fleet. A bicycle is cheapest for a few local parcels; a van wins at city scale; an articulated lorry only pays off on long, heavy routes. Buying the lorry on day one is not foresight if you cannot fill it and cannot park it. The skill is knowing which route you are on, what load you actually carry each day, and what would tell you it is time to buy the next vehicle - not collecting every vehicle in advance.",
      definition:
        "A trade-off is a decision that gains one desirable property at the expense of another under stated constraints. CAP, stated precisely, says that when a network partition occurs, a distributed data store must choose between maintaining linearisable consistency and remaining available for affected operations; outside partitions, the same system may still trade consistency for lower latency. A trade-off statement documents context, decision, benefit, accepted cost or risk, and a reversal signal. Total cost of ownership (TCO) includes infrastructure, licences, and engineering time over the life of a system, not just the monthly cloud bill.",
      example:
        "Tally's p95 for month-end reports is 9 seconds and times out for large teams. The team could add an active-active second region, shard the expenses table, or rewrite in microservices. Instead they measure: 80% of report time is one aggregation query scanning 400 million rows. They add a daily rollup table per team, move report generation to a worker behind the queue, and route heavy reads to a replica. Report time falls to under 2 seconds, the primary's month-end CPU drops from 90% to 45%, and no new service is introduced. The reversal signal is written down: if the primary's sustained write throughput exceeds 60% of its safe capacity or the working set outgrows what one primary can index and vacuum comfortably, the team will evaluate partitioning by team or month.",
      blocks: [
        {
          title: "Six tensions you will meet in every review",
          body:
            "Cost versus reliability: each extra nine, replica, or region costs money and attention, so spend it where failure is expensive and likely. Consistency versus availability: during a network partition, CAP forces a choice per operation - reject writes on the side that cannot reach a quorum (consistency) or accept them locally and reconcile later (availability); when there is no partition, the same replicated systems still trade consistency against latency. Latency versus durability: acknowledging a write as soon as it reaches memory or one node, or before fsync, cuts tail latency but risks losing acknowledged writes if that node fails; payments and ledgers usually need the acknowledgement after a durable, replicated commit. Synchronous versus asynchronous: synchronous calls are simple and immediately consistent but couple availability and latency, while queues and events decouple them at the cost of eventual consistency, ordering, idempotency, and duplicate handling. SQL versus NoSQL: relational stores give transactions, constraints, joins, and a mature operational model; NoSQL wins on specific access patterns, horizontal write scale, or flexible schemas, and gives up joins, constraints, or strong consistency. Monolith versus microservices: microservices buy independent deploys and scaling at the cost of network failures, distributed transactions, observability, and coordination; managed versus self-hosted trades unit price for operational burden.",
        },
        {
          title: "A trade-off statement a reviewer can challenge",
          body:
            "Weak: 'We should use microservices because they scale.' Strong: 'Given four squads blocking on one release train and an OCR workload that scales differently from CRUD traffic, we will extract only OCR and report generation into workers behind the existing queue over the next quarter. Expected benefit: independent scaling and deploys for those two workloads and p99 upload latency under 500 ms, at the cost of two more deployables, idempotent consumers, and roughly one extra engineer-week per month of operational work. We will revisit and consider further extraction if a second module's squads block each other for more than two consecutive sprints, or if OCR volume grows 10x.' The strong version names context, decision, benefit, cost, and reversal signal, and most of its quantities can be checked. Use the same shape for latency budgets ('batching analytics writes for 200 ms cuts write cost by roughly 40%, accepting up to 3% event loss if a node fails; revisit if events become billing-grade'), caching ('a five-minute TTL cuts pricing reads by 60%, accepting price lag up to five minutes; revisit if pricing disputes rise'), and availability ('single-region multi-AZ failover meets our current one-hour RTO at a fraction of active-active cost; revisit if a contract requires a 15-minute RTO').",
        },
        {
          title: "The load arithmetic behind 10k to 500k",
          body:
            "Registered users are not load; daily active users and actions per user are. Suppose Tally reaches 500,000 registered users with 25% daily activity: 125,000 DAU. If each active user makes 200 API calls a day, that is 25 million calls a day, or about 290 requests per second on average, and about 870 per second at a 3x peak. At 20 KB average responses that is roughly 6 MB/s on average and 17 MB/s at peak - modest for a handful of stateless app instances. If each active user makes 20 writes of 2 KB a day, that is 2.5 million writes and about 5 GB of raw new data per day, roughly 1.8 TB a year before indexes and replicas: this is where table growth, index maintenance, vacuum, and month-end reporting pressure appear first. Your own numbers will differ, which is the point: do the multiplication for your product before deciding whether the problem is request rate, write amplification, data volume, hot keys, or team coordination. Often 500k users is a data-tier and team-boundary problem, not a signal to distribute everything.",
        },
        {
          title: "10k to 500k: a default path and its triggers",
          body:
            "Stage 1, around 10k users: a modular monolith behind a load balancer; a managed relational primary with point-in-time backups and a read replica only if reads demand it; object storage plus CDN for media; a managed queue for slow or fragile work; RED/USE metrics, structured logs, traces, and SLOs; one boring deploy pipeline. Avoid microservices, custom sharding, multi-region active-active, and service meshes. Stage 2, toward 100k: find the top bottleneck with traces and query plans; add indexes and fix N+1 queries; cache a few hot read paths with explicit invalidation; offload slow work to workers; add read replicas for read-heavy paths; pre-aggregate reports; archive or partition the largest tables when maintenance or scans start to hurt. Stage 3, toward 500k: extract a module into a service only when it has a distinct scaling or failure profile or when separate teams' release cadences genuinely conflict; communicate with idempotent events through an outbox rather than synchronous chains; run stateless services across zones with tested multi-AZ failover; partition or shard only the hottest tables when measured write throughput or working set exceeds what a well-tuned primary can safely handle; add a second region for reads, disaster recovery, or data residency only when latency, RTO/RPO, or contracts justify the cost. Keep the monolith for everything that has no such pressure.",
        },
      ],
      diagram: {
        kind: "compare",
        title: "Monolith first, then selectively distributed",
        caption:
          "The goal is not more components. It is the smallest architecture that meets measured needs and team boundaries, with explicit triggers for the next step.",
        alt: "Comparison of a start state at 10k to 100k users, built around a modular monolith, managed Postgres with backups, async jobs, targeted caching, CDN and object storage, and one pipeline; versus an evolved state toward 500k users with selective service extraction, idempotent events, partitioning only the hottest tables, multi-AZ high availability with drills, and multi-region read paths only when justified.",
        left: {
          title: "Start: 10k - 100k users",
          items: [
            "Modular monolith behind a load balancer; one deploy pipeline",
            "Managed Postgres primary, PITR backups, read replica when reads demand it",
            "Managed queue for slow or fragile work such as OCR, reports, email",
            "Targeted cache for a few hot read paths with explicit invalidation",
            "Object storage and CDN for media; RED/USE metrics, logs, traces, SLOs",
            "Optimise for iteration speed, correctness, and delivery safety",
          ],
        },
        right: {
          title: "Evolve: toward 500k users",
          items: [
            "Extract a service only for a distinct scaling or failure profile, or blocked team cadence",
            "Idempotent events or queues between extracted parts, with an outbox and DLQs",
            "Partition or archive the hottest, largest tables; shard only if measured writes exceed safe primary capacity",
            "Multi-AZ high availability with tested failover drills; replicas and caching for read-heavy paths",
            "Second region only when latency, RTO/RPO, or data-residency contracts justify the cost",
            "Keep modules in the monolith whenever they have no such pressure",
          ],
        },
      },
    },
    interaction: {
      kind: "decision",
      title: "Choose Tally's plan for 10k to 500k users",
      description:
        "Tally has real month-end and release pain but modest measured load relative to its growth ambitions. Select the moves that form a defensible 12-18 month plan, and reject bets that spend the company's engineering capacity on problems it does not have yet.",
      objective:
        "Pick 3 or 4 sound moves that fix measured bottlenecks, preserve optionality, and improve team delivery, while avoiding the big-bang rewrite and status-driven multi-region traps.",
      config: {
        scenario:
          "Tally is a team-expense SaaS with 10,000 paying teams (about 60,000 monthly active users) growing about 8% month over month toward roughly 500,000 users in 18 months. Today it runs a Django monolith on three VMs, managed PostgreSQL (primary plus one read replica, 600 GB), Redis, object storage, and a background worker. Engineering is 25 people in four squads with one release train. Month-end reports time out for large teams, receipt OCR runs synchronously inside the upload request, and squads now block each other on deploys.",
        instruction:
          "Select 3 or 4 moves that make up a sound plan for the next 12-18 months. Sound moves add points; harmful moves subtract points. Passing requires a sound set with no harmful selections.",
        options: [
          {
            id: "measure-first",
            label: "Rank the first three bottlenecks with evidence: RED metrics and tracing on reports, upload/OCR, and month-end database load, plus an SLO for each user journey",
            description:
              "Instrument the journeys that hurt, break latency down by endpoint, query, and stage, and use the data to choose the next change and to verify it worked.",
            weight: 1,
            feedback:
              "Sound. The team already has concrete pain; instrumentation turns it into a ranked, measurable list and gives every later move an objective before-and-after test. It also provides the SLOs needed for safe releases.",
          },
          {
            id: "extract-narrowly",
            label: "Keep the monolith as the system of record, enforce module boundaries, and extract only OCR and report generation behind queues or APIs",
            description:
              "The monolith keeps CRUD, approvals, auth, and billing. OCR workers and report generation move behind the existing queue because they have distinct scaling and failure profiles, while squads get clear module ownership inside the codebase.",
            weight: 1,
            feedback:
              "Sound. It targets the two workloads that actually hurt requests, gives them independent scaling and retry semantics, and avoids turning a 25-person organisation into a distributed-systems operations team. Module boundaries inside the monolith prepare for future extraction if needed.",
          },
          {
            id: "data-tier-targeted",
            label: "Make reports asynchronous with pre-aggregation; add targeted caching and read replicas for hot reads; archive or partition old expenses once tuning is exhausted",
            description:
              "Daily per-team rollups replace full-table scans, report requests return a job or cached result, hot read paths such as categories and policy rules are cached with explicit invalidation, heavy reads go to replicas, and tables are archived or partitioned by month when scans and maintenance justify it.",
            weight: 1,
            feedback:
              "Sound. These are the classic measured fixes for report timeouts and a 600 GB table that will grow: reduce work per query, take it off the request path, spread reads, and manage table size. Each is cheaper than sharding and can be verified with the new metrics.",
          },
          {
            id: "ha-and-delivery",
            label: "Run app instances across zones, use multi-AZ managed Postgres with tested PITR restores, and give each squad canary releases with feature flags",
            description:
              "Stateless instances sit behind a load balancer across availability zones; the database gets automated multi-AZ failover and regular restore drills; squads own modules and deploy independently through a pipeline with canary verification, feature flags, and rollback.",
            weight: 1,
            feedback:
              "Sound. It removes single points of failure and unblocks the four squads without a big-bang re-architecture. Independent deploys of a well-modularised monolith plus canary verification address the coordination pain directly.",
          },
          {
            id: "microservices-bigbang",
            label: "Pause product work to split the monolith into 15 microservices with Kafka and a service mesh, and move the primary store to a sharded document database before growth arrives",
            description:
              "A full re-platform is scheduled for the next two quarters so the 500k-user architecture exists on day one, with all squads contributing to the migration before returning to product work.",
            weight: -3,
            feedback:
              "Harmful. It spends the company's scarcest resource - engineering time - on problems the load arithmetic has not shown, while adding network partitions, distributed transactions, eventual consistency, and platform operations to a 25-person team. Sharded document storage also puts billing-grade transactions at risk. The existing pain can be fixed incrementally with far less risk.",
          },
          {
            id: "active-active-now",
            label: "Make active-active multi-region writes the top priority now, because design quality is measured by how many components and regions you operate",
            description:
              "Before the other work, convert the primary database to active-active across two regions and split services across regions, on the reasoning that more infrastructure signals a more serious architecture.",
            weight: -3,
            feedback:
              "Harmful. More infrastructure is not better design. Active-active writes force hard choices about conflict resolution or single-writer routing per tenant, multiply cost, and add a new class of on-call incidents, all for a product with no stated latency or contract requiring it. Cross-region backups and a documented disaster-recovery runbook cover the real risk at a small fraction of the effort; revisit when a contract or measured latency demands it.",
          },
        ],
        minSelections: 3,
        maxSelections: 4,
        passScore: 0.6,
        expertNote:
          "The sound moves work together: measure first, extract only the two workloads with genuinely different profiles, apply targeted data-tier fixes and table-size management, and fix reliability and delivery on managed multi-AZ infrastructure. Both harmful options mistake activity for progress - a big-bang rewrite with Kafka and a sharded document store, and active-active multi-region writes - and each would consume the engineering capacity Tally needs for the real bottlenecks. If you selected three sound moves and stopped, ask which of the four would most reduce risk over the next 18 months.",
      } satisfies DecisionConfig,
    },
    worked: {
      title: "A 10k-to-500k plan for Tally in four decisions",
      scenario:
        "Tally: 60,000 monthly active users today, growing toward about 300,000 monthly active users (roughly 500,000 registered) in 18 months. Current load: about 8 million API calls a day, 650 GB in Postgres, month-end report timeouts at 9-15 seconds, synchronous OCR averaging 2.5 seconds inside upload requests, one release train for four squads, and one primary plus one replica in a single zone.",
      steps: [
        {
          decision:
            "Measure before building: instrument the three painful journeys with RED metrics and tracing, calculate future demand from real assumptions (300,000 MAU x 150 API calls/day is 45 million calls/day, about 520 requests/second on average and about 1,560/second at a 3x peak, with roughly 10-15 GB/day of new expense data at month-end), and set an SLO for upload latency and report freshness.",
          why:
            "The numbers show the request rate is modest for a stateless tier; pain is concentrated in specific queries and synchronous work. Evidence ranks the fixes, and the SLOs give each later change a pass/fail test and make canary verification meaningful.",
          tradeoff:
            "A week or two of instrumentation and analysis delays visible feature work and feels less exciting than choosing a new architecture. It prevents spending a quarter on infrastructure that does not address the 9-15 second reports.",
        },
        {
          decision:
            "Move OCR and report generation out of the request path, and only those: upload stores the file, enqueues an OCR job, and returns 202 with a status; OCR workers consume idempotently with retries and a dead-letter queue; reports are generated from daily per-team rollups on a worker and fetched when ready. Keep CRUD, approvals, auth, and billing in the monolith.",
          why:
            "These two workloads have distinct latency and scaling profiles from interactive requests: OCR is slow and depends on an external service, and reports are heavy read aggregations. Extracting them fixes the actual user pain and lets each scale and fail independently, while the monolith keeps transactions for billing and avoids distributed complexity where it adds no value.",
          tradeoff:
            "Uploads become eventually consistent (OCR results appear seconds later) and the team now operates queue consumers, idempotency, retries, and a dead-letter queue. That operational cost is far below splitting the entire product, and the team already has a worker and queue to build on.",
        },
        {
          decision:
            "Scale the data tier with targeted moves and explicit thresholds: add indexes and fix the slowest report queries; route report reads to replicas; cache hot, rarely changing lookups such as categories, currencies, and policy rules with explicit invalidation; add a connection pooler; archive expenses older than 24 months to object storage and partition the live table by month when it passes roughly 2-3 TB or vacuum and index maintenance window exceeds the budget. Plan sharding only if sustained primary write throughput or working set exceeds what a tuned primary can safely handle.",
          why:
            "Each move maps to a measured bottleneck - scans, read contention, repeated lookups, table bloat - and preserves strong transactions where money and approvals live. Thresholds turn 'when should we partition or shard?' into an observable trigger rather than an opinion.",
          tradeoff:
            "Caching introduces staleness (bounded by TTL and explicit invalidation on category or policy changes), replicas introduce replication lag (so report reads must tolerate a second or two behind), and partitioning adds migration and query complexity. These costs are known and bounded; sharding's costs are not needed yet.",
        },
        {
          decision:
            "Fix delivery and reliability on managed infrastructure, and defer multi-region active-active: run stateless instances across two zones, enable multi-AZ managed Postgres failover with quarterly restore drills, give each squad module ownership with independent canary releases and feature flags, and ship cross-region backups plus a documented DR runbook. Revisit multi-region active-active only if an enterprise contract requires a 15-minute RTO with near-zero RPO or measured intercontinental latency dominates; revisit further service extraction if a module's squads block each other for two consecutive sprints or a module needs 3x independent scaling.",
          why:
            "The team pain is coupled releases, not a shortage of services, and the reliability gap is single-zone failure and untested backups rather than the absence of a second active region. Zone redundancy plus drills addresses the realistic failure modes at a fraction of active-active cost and operational load, and the named triggers make the deferred decisions explicit.",
          tradeoff:
            "A regional outage would still cause a longer recovery than active-active, and the monolith still couples some releases. Both are accepted deliberately with a documented threshold for changing course, instead of being discovered during the next incident or planning meeting.",
        },
      ],
      takeaway:
        "Scaling from 10k to 500k is mostly a sequence of small, evidence-driven moves: fix measured bottlenecks, extract only what has a distinct profile, keep transactions and team velocity, manage table growth with triggers, and defer multi-region until a contract or measurement pays for it.",
    },
    practice: {
      title: "Write the trade-off memo for a real-time chat feature",
      prompt:
        "Your 40,000-user B2B SaaS wants real-time chat with read receipts and file attachments for its team workspaces. Leadership has three proposals: (A) store chat in the existing PostgreSQL database and have clients poll for new messages; (B) add a managed pub/sub channel layer and WebSocket gateway while keeping PostgreSQL as the system of record; (C) buy an off-the-shelf chat vendor embedded in the product. Write a trade-off memo for the engineering and product leadership team: state assumptions and estimates, compare the options across cost, latency, consistency, operational burden, and team capacity, give a recommendation with a five-part trade-off statement, and list reversal signals with quantitative triggers.",
      hints: [
        "Estimate before comparing: registered users, daily active users, messages per active user per day, peak factor, average message size, and how many WebSocket connections are concurrently open. The numbers often shrink or reshape the debate.",
        "For each option, name what you are really buying and giving up: A is cheap and consistent but makes chat latency and polling load someone else's problem; B buys sub-second delivery and fan-out at the cost of a new stateful service; C buys features and speed at the cost of per-user fees, vendor data handling, and lock-in.",
        "A recommendation can be conditional and incremental: it is fine to pick a bridge now with a trigger to move to the next step. Make each trigger a number you can measure, not a feeling.",
      ],
      checklist: [
        "Assumptions are explicit: DAU, messages per user per day, peak factor, message size, retention, and concurrency estimates.",
        "All three options are compared on cost, latency, consistency, operational burden, and team capacity, including estimates for polling load and write amplification from read receipts.",
        "The recommendation is a five-part trade-off statement: context, decision, benefit, accepted cost or risk, and reversal signal.",
        "Attachment handling is addressed: object storage with presigned uploads, metadata in the database, scanning and access checks.",
        "Read receipts and fan-out are designed to avoid per-member-per-message write amplification where possible, for example per-conversation high-water marks.",
        "At least three quantitative reversal signals are given, covering traffic or connection growth, operational cost in engineer time or dollars, and a compliance or product requirement.",
      ],
      modelAnswer:
        "Assumptions (to validate with product analytics): 40,000 registered users, 20% daily active (8,000 DAU), each active user sends 30 messages and reads about 200 a day. That is 240,000 messages/day, about 2.8 messages/second on average and perhaps 25-30/second at peak. At roughly 300 bytes of text per message, text volume is under 3 GB a year raw; even 100 million rows with indexes and 10-year retention fit comfortably in a partitioned PostgreSQL table. If 10-15% of DAU are online at peak, that is roughly 800-1,200 concurrent WebSocket connections, with bursts to 3,000 during collaboration peaks - well within what two modest gateway instances can hold. Attachments (say 5% of messages, 1 MB average) go to object storage: about 12,000 files and 12 GB a day, around 4 TB a year, which is an object-storage lifecycle problem, not a database problem. Read receipts are the hidden write amplifier: one message in a 50-member group naively becomes 50 receipt rows; storing a per-user, per-conversation high-water mark reduces that to one small update per reader per conversation.\n\nOption A, PostgreSQL plus polling. Cost: lowest, no new infrastructure. Latency: polling every 3 seconds gives up to 3 seconds of delay and wastes work - 8,000 online clients polling every 3 seconds is about 2,667 queries/second, which would dominate database load for very little value. Long polling or server-sent events with LISTEN/NOTIFY reduce that and can work for a small launch, but push delivery, presence, and fan-out become custom code. Consistency: strong and simple; messages are durable and ordered by the database. Operational burden: low at first, rising as polling or connection count grows. Team capacity: one to two engineers for a basic version. Best when chat is a lightweight 'good enough' feature and speed-to-market dominates.\n\nOption B, managed pub/sub plus WebSocket gateway with PostgreSQL as system of record. Cost: moderate - gateway compute for 1,000-3,000 connections is small (a few instances), managed pub/sub charges per message and connection, and there is new operational surface. Latency: sub-second delivery. Consistency: messages are persisted in PostgreSQL first with a per-conversation sequence number, then published; clients reconnect and fetch anything after their last seen sequence, so the channel layer is a delivery mechanism, not the source of truth. Operational burden: a new stateful gateway service (deploy, autoscale, connection draining, presence, TLS), plus idempotent publishing and reconnect logic; realistically two to three engineer-weeks to build v1 and a recurring fraction of an engineer for operations. Team capacity: the largest build cost, but the team already runs a queue worker and the monolith, so it is a familiar step up. Best when chat is core to retention and must feel real-time.\n\nOption C, vendor chat SDK. Cost: recurring per-MAU fees that grow with adoption, plus integration and theming; typically fast to launch. Latency and reliability: strong, since real-time messaging and presence are the vendor's core product. Consistency and data: message history lives with the vendor, which raises data-residency, retention, export, and procurement questions for B2B customers; deep workflow integration and custom compliance may be limited. Operational burden: lowest for real-time infrastructure, though vendor management, SSO integration, and webhook sync remain. Team capacity: product work in days to weeks. Best when chat is a checkbox feature, speed matters most, and per-user fees are acceptable relative to engineering time saved.\n\nRecommendation. If discovery shows chat is a retention-driving core feature with customers expecting sub-second delivery, choose B, built incrementally: weeks 1-2 persist messages and receipts in PostgreSQL, add per-conversation sequence numbers and high-water-mark receipts, and handle attachments via object storage with presigned uploads and malware scanning; weeks 3-5 add the managed pub/sub channel layer and two WebSocket gateway instances behind the load balancer; keep polling out. If leadership instead sees chat as a secondary convenience and wants zero new real-time operations, C is defensible on speed and feature depth, provided security review accepts vendor data handling. A alone is acceptable only as a short-lived MVP bridge (and then prefer server-sent events over naive polling, because 2,667 queries/second of polling is poor use of the primary).\n\nFive-part trade-off statement (for B). Given 8,000 daily active users with roughly 1,000-3,000 concurrent connections and chat positioned as a core retention feature, we will build real-time delivery on a managed pub/sub channel layer with stateless WebSocket gateways and keep PostgreSQL as the durable system of record, storing receipts as per-conversation high-water marks and attachments in object storage. Expected benefit: sub-second delivery and fan-out that scales horizontally, with messages, receipts, and permissions remaining in our own database and access model. Accepted cost and risk: two to three engineer-weeks to launch, a new stateful gateway service to operate and on-call, managed pub/sub and gateway costs, and eventual consistency between persistence and delivery that clients resolve by sequence number on reconnect. Reversal signals: revisit toward gateways replaced by a managed real-time service or a vendor if peak concurrent connections exceed 25,000, if gateway and pub/sub operations consume more than 15-20% of one engineer's time for two consecutive months, if measured delivery p95 exceeds 1 second at peak, or if an enterprise contract requires data residency or compliance capabilities we cannot meet in-house. Revisit the storage choice if message rows exceed roughly 1 billion or receipt writes exceed 20% of primary write throughput, at which point archive, partition, or a dedicated message store becomes justified; revisit C if per-MAU vendor cost at our projected scale falls below the loaded cost of the B team and chat feature depth becomes the competitive bottleneck.\n\nAttachment note: files never go in the database. The client requests a presigned upload, uploads directly to object storage under a tenant- and conversation-scoped key, and the message references the object ID; the server enforces membership before issuing the URL, scans the file asynchronously, and serves downloads through short-lived presigned URLs. This keeps database growth proportional to text messages and puts large objects behind the storage lifecycle policies already in place.",
    },
    questions: [
      {
        id: "m20-l01-q1",
        lessonId: "m20-l01",
        conceptId: "m20-c1",
        type: "mcq",
        prompt:
          "A distributed database is configured for strong consistency across two regions. A network partition splits the regions. If the team insists on linearisable reads and writes, what must happen to writes on the side that cannot reach a quorum?",
        options: [
          { id: "a", text: "They must be rejected or blocked, trading availability for consistency on the minority side." },
          { id: "b", text: "They must succeed locally and can never be lost, because CAP only applies to NoSQL databases." },
          { id: "c", text: "Both sides accept writes and merge them later with no conflicts, so neither availability nor consistency is affected." },
          { id: "d", text: "Nothing changes; network partitions affect latency only and never consistency." },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "When a partition separates the regions, the minority side cannot reach a quorum or confirm it has the latest data. To preserve linearisable consistency and avoid divergent or lost writes, it must refuse or block writes until connectivity returns - that is availability being sacrificed for consistency (CP for that operation).",
          concept:
            "CAP says that during a network partition a distributed store must choose between consistency and availability for affected operations. The trade-off is scoped to the partition and to each operation; outside partitions a system can be both consistent and available, at a latency and cost price.",
          production:
            "Systems choose per operation: a payments ledger may reject writes on the minority side (consistency), while a presence indicator may keep accepting local updates and reconcile later (availability). Design the user experience for whichever choice you make - an error with a retry path, or a temporarily stale indicator.",
          interview:
            "State that CAP applies during partitions, that the choice can differ by operation, and that even without partitions replicated systems still trade consistency against latency. Avoid saying 'pick two of three' without the partition condition.",
          options: {
            a: "Correct. Preserving linearisable consistency on the minority side requires refusing or blocking writes, sacrificing availability there until the partition heals.",
            b: "Wrong. CAP applies to any replicated distributed store, not only NoSQL, and accepting writes locally without a quorum risks divergence or lost updates.",
            c: "Wrong. Accepting writes on both sides is the availability choice and creates conflicting histories; conflict-free merging requires looser consistency or careful CRDT-style design, not 'no conflicts'.",
            d: "Wrong. Partitions do affect consistency: without coordination, two sides can diverge or serve stale data.",
          },
        },
        difficulty: 1,
        position: 1,
      },
      {
        id: "m20-l01-q2",
        lessonId: "m20-l01",
        conceptId: "m20-c2",
        type: "multi",
        prompt: "Which statements are well-formed trade-offs that a reviewer could challenge and test? Select all that apply.",
        options: [
          { id: "a", text: "We will batch and acknowledge analytics events every 200 ms before fsync because losing up to 3% of events is acceptable for this dashboard, cutting write cost by about 40%; revisit if events become billing-grade." },
          { id: "b", text: "Microservices are more scalable, so we should adopt them." },
          { id: "c", text: "We keep a single-region managed Postgres with multi-AZ failover for now: it meets our current one-hour RTO at roughly half the cost of active-active multi-region, accepting the risk of a longer regional recovery; revisit if a contract requires a 15-minute RTO." },
          { id: "d", text: "We chose a 5-minute cache TTL on pricing to cut database reads by 60%, accepting that price changes can lag up to 5 minutes; revisit if pricing disputes exceed 0.1% of orders." },
        ],
        correct: ["a", "c", "d"],
        explanation: {
          correct:
            "Each sound statement names context, the decision, a quantified or at least concrete benefit, the accepted cost or risk, and a reversal signal. Option b has no context, no cost, no measurement, and no condition under which the answer would change - it is a slogan, not a trade-off.",
          concept:
            "A trade-off becomes reviewable when it names the constraint, the decision, the benefit, the accepted cost or risk, and the signal that would reverse it. Quantification turns adjectives into assumptions others can challenge.",
          production:
            "Design reviews go faster when decisions are written in this shape: reviewers attack the estimate or the reversal threshold instead of debating preferences, and future engineers understand why a choice was made when conditions change.",
          interview:
            "After proposing a component, immediately state what you are giving up and what measurement would make you change it. Interviewers score that explicit reasoning heavily.",
          options: {
            a: "Correct. It names the mechanism, quantifies the trade (40% write-cost reduction for up to 3% loss), and gives a reversal trigger tied to billing use.",
            b: "Incorrect. It is an unsupported generalisation: no context, no quantified benefit, no cost, and no reversal signal.",
            c: "Correct. It names the decision, compares cost and recovery risk against an RTO, and gives a contract-driven trigger for reconsidering.",
            d: "Correct. It states the cache TTL, quantifies the read reduction, names the staleness cost, and sets a measurable reversal signal.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m20-l01-q3",
        lessonId: "m20-l01",
        conceptId: "m20-c3",
        type: "short",
        prompt:
          "Your 50k-user app's p95 latency rose from 300 ms to 900 ms after a launch. The CTO proposes sharding the database and adding a second region. Describe how you would decide what to do first, what evidence you would gather, two cheaper options you would evaluate before sharding, and the signal that would justify sharding.",
        rubric: [
          {
            id: "m20-l01-q3-r1",
            label: "Starts with measurement: tracing and RED metrics by endpoint, slow-query analysis and query plans, and a baseline to compare against",
            keywords: [["measure", "metric", "trace", "traces", "tracing", "profile", "explain", "query plan", "observab", "baseline", "evidence", "p95", "p99", "slow query"]],
          },
          {
            id: "m20-l01-q3-r2",
            label: "Evaluates at least two cheaper options such as indexes or query tuning, caching, read replicas, connection pooling, batching, or asynchronous offload",
            keywords: [
              ["indexing", "query tuning", "query plan", "rewrite", "n+1", "slow query", "queries"],
              ["cached", "replica", "pool", "pools", "pooling", "async", "queues", "batch", "offload", "background job"],
            ],
          },
          {
            id: "m20-l01-q3-r3",
            label: "Defers sharding and a second region until evidence shows the primary or single region is the bottleneck",
            keywords: [["sharding", "second region", "multi-region", "multi region", "not yet", "defer", "before", "premature"]],
          },
          {
            id: "m20-l01-q3-r4",
            label: "Names the sharding trigger in measurable terms: sustained primary write throughput, CPU, storage or working-set size beyond what a tuned primary can safely handle",
            keywords: [
              ["write", "throughput", "cpu", "storage", "working set", "capacity", "iops", "sustained", "vertical", "max"],
              ["sharding", "partition", "split"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "A strong answer refuses to jump to sharding and instead gathers evidence: which endpoints and queries slowed, whether p95 rose across all routes or one, slow-query logs and query plans, connection-pool saturation, cache hit ratio, and lock or I/O waits. Likely causes include a new N+1 query, a missing index, an unbounded query, a table scan, a cache stampede, or a new synchronous dependency. Before sharding, evaluate indexes and query rewrites, targeted caching, read replicas, connection pooling, batching, and moving slow work off the request path. Sharding is justified when measurement shows the primary's sustained write throughput, CPU, working-set size, or index maintenance exceeds what a well-tuned primary with vertical headroom can safely handle, or when data volume makes single-node operations impractical - not simply when p95 rises after a launch.",
          concept:
            "Sharding and multi-region are expensive, hard-to-reverse moves that solve specific problems: write throughput beyond one primary, storage or working set beyond one node, or geographic latency and disaster-recovery requirements. Always match the cost of the fix to the measured cause.",
          production:
            "A large share of latency regressions after launches come from a single new query pattern or a hot key, fixable with an index or a cache in hours. Teams that shard first often find the same slow query on a much more complex system.",
          interview:
            "Show a diagnostic sequence before proposing architecture: baseline, isolate, hypothesise, fix cheaply, then state the measured threshold at which you would move to sharding or multi-region.",
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m20-l01-q4",
        lessonId: "m20-l01",
        conceptId: "m20-c1",
        type: "scenario",
        prompt:
          "A team proposes acknowledging a payment ledger write to the user as soon as it reaches an in-memory queue on the API node, before it is fsynced or replicated, to cut p99 from 180 ms to 40 ms. Which evaluation is best?",
        options: [
          { id: "a", text: "Accept it: lower latency always wins for payments, and the queue can retry later." },
          { id: "b", text: "Reject it as stated for the ledger: acknowledging before durable, replicated storage means a node crash can lose an acknowledged payment. If latency matters, consider batching fsyncs or parallel replication, but keep the acknowledgement after a durable commit." },
          { id: "c", text: "Accept it if the in-memory queue has a retry policy." },
          { id: "d", text: "Accept it and add a dashboard alert for lost writes." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Acknowledging a write before it is durable creates a latency-versus-durability trade: the client is told the payment is recorded, but a crash of that node loses data that may never reach the queue or disk. For a payment ledger that is an unacceptable correctness and reconciliation risk. The latency can usually be improved without giving up durability - acknowledgements after a synchronously replicated or fsynced commit, group commit, parallel replication, or regional placement - though each has its own cost. Retries only help once the write is actually stored somewhere durable.",
          concept:
            "Latency versus durability is a separate trade from CAP: you are deciding how much acknowledged data you are willing to lose on a crash. Asynchronous or in-memory writes buy speed by putting acknowledged data at risk.",
          production:
            "Payment and ledger systems acknowledge after a durable, replicated commit and design for idempotency and reconciliation around that. Analytics and telemetry often make the opposite trade deliberately, with a quantified loss budget and a named reversal signal.",
          interview:
            "Distinguish CAP (partitions) from latency-versus-durability (normal operation). Say what data could be lost under each option and why a ledger has a lower tolerance than a dashboard.",
          options: {
            a: "Wrong. A retry policy cannot recover a payment that was acknowledged and then lost before reaching durable storage; lower latency does not always win.",
            b: "Correct. Durability before acknowledgement is the right default for a ledger; improve latency through batching, replication, and placement while keeping the acknowledgement after a durable commit.",
            c: "Wrong. If the node crashes before the queue persists or replicates the write, there is nothing to retry; the acknowledged payment is gone.",
            d: "Wrong. Detecting lost writes after telling customers they paid does not make the design acceptable; the cost is a reconciliation failure and lost trust.",
          },
        },
        difficulty: 3,
        position: 4,
      },
      {
        id: "m20-l01-q5",
        lessonId: "m20-l01",
        conceptId: "m20-c3",
        type: "scenario",
        prompt:
          "Tally now has 500k users and is deciding whether to extract the expense-approval module from its monolith into a separate service. Which signal is the strongest evidence that extraction is justified?",
        options: [
          { id: "a", text: "The codebase has grown to more than 300,000 lines of code." },
          { id: "b", text: "The module has a distinct scaling or failure profile, or a separate team's release cadence is blocked by coupled deploys, and the cost of network boundaries is lower than the measured coordination or scaling cost." },
          { id: "c", text: "Industry talks recommend microservices once a product passes 500k users." },
          { id: "d", text: "The module reads from more than one database table." },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "Service extraction is justified by a specific pressure that a process boundary actually solves: components that need to scale or fail independently, or teams whose delivery is blocked by shared releases. If network calls, distributed transactions, and extra operational surface cost less than the measured coordination or scaling pain, extraction is the right trade. Code size alone, industry fashion, or reading several tables are not reasons to pay the distributed-systems tax.",
          concept:
            "Microservices buy independent deploys and independent scaling at the cost of network failure modes, data consistency complexity, observability, and operational work. Adopt them at real boundaries, not by size or fashion.",
          production:
            "Teams that extract by pressure usually keep a healthy monolith for stable modules and a few services for genuinely independent workloads. Teams that split by layer or code size often end up with chatty synchronous chains and distributed transactions that make every change harder.",
          interview:
            "Answer with the boundary criterion: extract when scaling, failure isolation, or team ownership gives a measurable benefit larger than the cost of a network boundary; otherwise keep modular boundaries inside the monolith.",
          options: {
            a: "Weak. Code size alone is not a reason to add network boundaries; a large codebase can still have clear modules and one deployable.",
            b: "Correct. Independent scaling or failure profile and blocked team cadence are the pressures a service boundary actually relieves, weighed against its costs.",
            c: "Wrong. User count or conference fashion is not evidence about this module's coupling, scaling profile, or team structure.",
            d: "Wrong. Reading multiple tables is normal inside a module and says nothing about whether a separate service is worth its operational and consistency costs.",
          },
        },
        difficulty: 2,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a non-technical co-founder why the company should not pause the roadmap to rewrite into microservices with active-active multi-region, and how you will decide when the architecture does need to change.",
      audience: "A non-technical co-founder and leadership team deciding whether to fund a re-architecture",
      rubric: [
        {
          id: "m20-tb-r1",
          label: "Uses the product's actual load and evidence to show which bottlenecks are real and which are hypothetical",
          keywords: [
            ["user", "users", "load", "traffic", "request", "dau", "volume", "number", "estimate", "arithmetic"],
            ["bottleneck", "report", "ocr", "database", "queries", "evidence", "measure", "pain"],
          ],
        },
        {
          id: "m20-tb-r2",
          label: "States what microservices and multi-region would buy and what they would cost in money, speed, and reliability risk",
          keywords: [
            ["microservice", "rewrite", "multi-region", "multi region", "active-active", "active active"],
            ["cost", "costs", "slower", "risk", "money", "ops", "operational", "complex", "freeze", "time", "engineering"],
          ],
        },
        {
          id: "m20-tb-r3",
          label: "Offers a cheaper incremental path that fixes the real problems: async jobs, caching, replicas, pre-aggregation, module ownership, canary deploys",
          keywords: [
            ["async", "queues", "cached", "replica", "pre-aggregat", "pre aggregat", "rollup", "roll up", "indexing", "extract"],
            ["monolith", "incremental", "module", "canary", "feature flag", "managed"],
          ],
        },
        {
          id: "m20-tb-r4",
          label: "Gives concrete reversal signals or thresholds that would trigger bigger architectural moves later",
          keywords: [
            ["trigger", "revisit", "threshold", "signal", "when we", "when the", "when usage", "when volume", "when cost", "when it", "if we", "if the", "if usage", "if volume", "if cost"],
            ["write", "throughput", "cost", "costs", "contract", "latency", "team", "sprint", "capacity", "scale"],
          ],
        },
      ],
      sampleAnswer:
        "The question on the table is not 'do we want a modern architecture?' - of course we do. It is 'what is actually slowing us down and what is the cheapest change that fixes it?' Right now three things hurt: month-end reports time out, receipt OCR makes uploads wait, and our four squads block each other on one release train. None of those is caused by having a single codebase or a single database. The load estimates back this up: even at 500,000 registered users with a quarter active daily and 200 actions each, we are looking at roughly a few hundred requests per second on average and under two thousand at peak - a load a modest set of app servers and a well-tuned database can serve. What grows faster is data and coordination, and those have targeted fixes.\n\nSo the plan is incremental. We measure the three painful journeys, move OCR and report generation behind queues so uploads return immediately and reports are pre-computed, add indexes, caching, read replicas and a connection pooler, and archive or partition old expense data when table size crosses a threshold we set now. We run app servers across zones, turn on multi-AZ failover for the managed database, and test restores. We give each squad ownership of modules with independent canary releases, which fixes the release-train blockage without splitting the system into 15 networked pieces.\n\nWhat would microservices and active-active multi-region cost? A paused roadmap for a quarter, a lot more moving parts to operate and debug, new failure modes where one slow service takes down several, and a much larger cloud bill - all before we have evidence those are our constraints. Active-active writes especially force hard choices about which region wins during a network split, which is a poor trade for a product with no customer requiring it.\n\nWe are not saying never. We are writing down the triggers: extract a module if a team's releases are blocked for two straight sprints or a workload needs to scale independently; shard when the primary's measured write load or data size leaves its safe capacity; add active-active multi-region if an enterprise contract requires a recovery time we cannot meet with backups and failover. If those numbers arrive, we will fund the change with evidence instead of guesses.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Name the real tension: cost vs reliability, consistency vs availability during partitions, latency vs durability, sync vs async, SQL vs NoSQL, monolith vs microservices, managed vs self-hosted. More infrastructure is not automatically better design.",
        "A trade-off is complete only when it names context, decision, benefit, accepted cost or risk, and a reversal signal; quantify in dollars, milliseconds, RTO/RPO minutes, engineer-weeks, or requests per second.",
        "Scale in stages: a modular monolith on managed infrastructure at 10k users, measured data-tier fixes around 100k, and selective service extraction or partitioning toward 500k only where team or scale pressure proves it.",
        "Do the arithmetic first. 500k registered users is often a few hundred requests per second on average; the first real limits are usually the database write path, a few queries, synchronous dependencies, table growth, and team coordination.",
      ],
      interviewLine:
        "I make trade-offs explicit: context, decision, benefit, cost, and the signal that would reverse it. I scale a modular monolith on managed infrastructure until measurements or team boundaries prove that more distribution is worth its cost.",
      furtherReading: [
        {
          title: "CAP Twelve Years Later: How the 'Rules' Have Changed",
          publisher: "InfoQ (Eric Brewer)",
          url: "https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "MonolithFirst",
          publisher: "Martin Fowler",
          url: "https://martinfowler.com/bliki/MonolithFirst.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Design Principles (AWS Well-Architected Framework)",
          publisher: "Amazon Web Services",
          url: "https://docs.aws.amazon.com/wellarchitected/latest/framework/design-principles.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
];
