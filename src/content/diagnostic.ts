export type DiagnosticQuestion = {
  id: string;
  area: "architecture" | "data" | "distributed" | "production" | "ai";
  areaLabel: string;
  conceptId: string | null;
  prompt: string;
  options: { id: string; text: string }[];
  correct: string[];
  explanation: string;
};

export const EXPERIENCE_OPTIONS = [
  { id: "student", label: "Student or career switcher", description: "Still building foundational software skills." },
  { id: "early", label: "Early-career developer", description: "0–2 years building applications." },
  { id: "mid", label: "Backend or full-stack developer", description: "2–5 years shipping production features." },
  { id: "senior", label: "Senior engineer or tech lead", description: "Responsible for architecture or reliability decisions." },
];

export const BACKGROUND_QUESTIONS = [
  { id: "http", prompt: "I can explain what happens between a browser sending an HTTP request and receiving a response.", topic: "HTTP & APIs" },
  { id: "databases", prompt: "I have designed relational tables, keys, and joins.", topic: "Relational databases" },
  { id: "caching", prompt: "I have used Redis or another cache and dealt with invalidation or expiry.", topic: "Caching" },
  { id: "async", prompt: "I have used a queue, background jobs, or event-driven processing.", topic: "Async processing" },
  { id: "cloud", prompt: "I have deployed and operated something on cloud infrastructure.", topic: "Cloud infrastructure" },
  { id: "distributed", prompt: "I can reason about replication, partitions, or consistency trade-offs.", topic: "Distributed systems" },
  { id: "ai", prompt: "I have built or shipped an application that calls an LLM API.", topic: "AI applications" },
];

export const GOAL_OPTIONS = [
  { id: "interview", label: "Prepare for system design interviews", description: "Practise structured design discussions and defence of decisions." },
  { id: "backend", label: "Become a stronger backend engineer", description: "Design data, APIs, and services that hold up in production." },
  { id: "ai", label: "Engineer production AI applications", description: "Control context, cost, retrieval quality, and agent risk." },
  { id: "all", label: "Build complete architectural confidence", description: "Work through the full programme from foundations to AI systems." },
];

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: "diag-01",
    area: "architecture",
    areaLabel: "Requirements",
    conceptId: "m02-c1",
    prompt: "A product brief says: “The checkout API should respond quickly even during flash sales.” Which rewrite turns this into a testable non-functional requirement?",
    options: [
      { id: "a", text: "The checkout API must use a load balancer and three application servers." },
      { id: "b", text: "At 3× expected peak checkout traffic, p95 server response time for POST /orders must be under 400 ms, excluding payment provider time." },
      { id: "c", text: "Checkout should be fast, scalable, and highly available at all times." },
      { id: "d", text: "Customers must be able to pay with a credit card or digital wallet." },
    ],
    correct: ["b"],
    explanation: "A useful NFR names a measurable condition (load), a metric (p95 response time), a target (<400 ms), and a scope/exclusion. Option A is a solution, C is untestable, and D is functional.",
  },
  {
    id: "diag-02",
    area: "architecture",
    areaLabel: "Estimation",
    conceptId: "m03-c1",
    prompt: "An app has 10 million daily active users. Each user makes 20 requests per day on average, spread fairly evenly. Which average request rate is closest?",
    options: [
      { id: "a", text: "About 23 requests per second" },
      { id: "b", text: "About 230 requests per second" },
      { id: "c", text: "About 2,300 requests per second" },
      { id: "d", text: "About 20,000 requests per second" },
    ],
    correct: ["c"],
    explanation: "10,000,000 × 20 = 200,000,000 requests/day. A day has 86,400 seconds, so 200,000,000 ÷ 86,400 ≈ 2,315 requests/second. Peak traffic is higher once you apply a multiplier.",
  },
  {
    id: "diag-03",
    area: "architecture",
    areaLabel: "Networking",
    conceptId: "m04-c1",
    prompt: "What is the main job of DNS when a user opens `https://api.example.com`?",
    options: [
      { id: "a", text: "It encrypts the HTTP request body before it leaves the browser." },
      { id: "b", text: "It resolves the hostname to an IP address (or another record that leads to one)." },
      { id: "c", text: "It load-balances requests across application servers by default." },
      { id: "d", text: "It guarantees that the request reaches the server exactly once." },
    ],
    correct: ["b"],
    explanation: "DNS maps names to records such as IP addresses. Encryption is TLS, load balancing is a separate tier, and DNS provides no delivery guarantee for later HTTP requests.",
  },
  {
    id: "diag-04",
    area: "data",
    areaLabel: "API design",
    conceptId: "m05-c1",
    prompt: "A mobile client retries `POST /payments` after a timeout, but the first attempt actually succeeded. What is the most direct server-side defence against charging the customer twice?",
    options: [
      { id: "a", text: "Return HTTP 200 for every retry." },
      { id: "b", text: "Require an idempotency key from the client and store the key with the payment result." },
      { id: "c", text: "Use HTTPS and a longer timeout." },
      { id: "d", text: "Move payment creation to a GET endpoint." },
    ],
    correct: ["b"],
    explanation: "An idempotency key lets the server recognise a retry of the same logical operation and return the original outcome instead of performing a second charge. TLS and timeouts do not prevent duplicate business operations.",
  },
  {
    id: "diag-05",
    area: "data",
    areaLabel: "Indexes",
    conceptId: "m08-c1",
    prompt: "A table has a composite B-tree index on `(customer_id, created_at)`. Which query can use the index most effectively for a range lookup?",
    options: [
      { id: "a", text: "Filter by `created_at` alone, with no `customer_id` predicate." },
      { id: "b", text: "Filter by `customer_id = ?` and order or filter `created_at`." },
      { id: "c", text: "Filter by `LOWER(email) = ?`." },
      { id: "d", text: "Filter by `status = 'open'`, which has very low selectivity." },
    ],
    correct: ["b"],
    explanation: "A B-tree composite index is ordered first by `customer_id`, then by `created_at` within each customer. Equality on the leading column plus a range/order on the next column uses it well. A predicate only on `created_at` generally cannot seek efficiently.",
  },
  {
    id: "diag-06",
    area: "data",
    areaLabel: "Concurrency",
    conceptId: "m09-c1",
    prompt: "A wallet balance is 100. Two requests each read 100 and then write 100 − 30 = 70 at the same time. The balance ends at 70 after two debits of 30. What is this anomaly?",
    options: [
      { id: "a", text: "A phantom read" },
      { id: "b", text: "A lost update" },
      { id: "c", text: "A cache stampede" },
      { id: "d", text: "Eventual consistency" },
    ],
    correct: ["b"],
    explanation: "Both transactions based their write on the same stale read, so one debit overwrote the other. An atomic conditional update (`SET balance = balance - 30 WHERE balance >= 30`) or appropriate locking/transaction isolation prevents it.",
  },
  {
    id: "diag-07",
    area: "data",
    areaLabel: "Caching",
    conceptId: "m10-c1",
    prompt: "A popular cache key expires. Ten thousand concurrent requests miss the cache and all query the primary database at once. What is the best name for this failure pattern?",
    options: [
      { id: "a", text: "Cache stampede (thundering herd)" },
      { id: "b", text: "Cache-aside" },
      { id: "c", text: "Write-behind caching" },
      { id: "d", text: "Eventual consistency" },
    ],
    correct: ["a"],
    explanation: "A stampede happens when many clients try to rebuild the same expired key together. Common mitigations include request coalescing/single-flight, a lock for recomputation, probabilistic early expiry, or stale-while-revalidate.",
  },
  {
    id: "diag-08",
    area: "distributed",
    areaLabel: "Scaling",
    conceptId: "m11-c1",
    prompt: "Why does storing login sessions in each application server's local memory make horizontal scaling harder?",
    options: [
      { id: "a", text: "Memory is always slower than a database." },
      { id: "b", text: "A later request may hit a different server that does not know the session, unless requests are pinned or state is shared." },
      { id: "c", text: "Load balancers cannot route HTTP requests to more than one server." },
      { id: "d", text: "Local memory cannot be encrypted." },
    ],
    correct: ["b"],
    explanation: "Local session state makes servers interchangeable only with sticky sessions or replication. Externalising session state to a shared store or signed token keeps the application tier stateless and easier to scale and replace.",
  },
  {
    id: "diag-09",
    area: "distributed",
    areaLabel: "Replication",
    conceptId: "m12-c1",
    prompt: "A user updates their profile on the primary database and is immediately routed to an asynchronous read replica for the next page load. They see the old name. What is the most likely cause?",
    options: [
      { id: "a", text: "The cache has unlimited TTL." },
      { id: "b", text: "Replication lag: the replica has not yet applied the primary's write." },
      { id: "c", text: "The load balancer is using least-connections." },
      { id: "d", text: "The primary database has lost durability." },
    ],
    correct: ["b"],
    explanation: "Asynchronous replicas apply writes after a delay. Read-your-writes is violated when a user reads from a lagging replica immediately after writing. Route the user's own reads to the primary, use a session consistency token/LSN, or wait for the replica to catch up.",
  },
  {
    id: "diag-10",
    area: "distributed",
    areaLabel: "CAP",
    conceptId: "m13-c1",
    prompt: "A network partition separates two replicas of a data store. Which statement best describes the CAP trade-off for an operation that must touch the partitioned replicas?",
    options: [
      { id: "a", text: "A designer may permanently choose any two of consistency, availability, and partition tolerance." },
      { id: "b", text: "During the partition, the store must sacrifice either linearizable consistency or availability for the affected operation; partition tolerance is not optional in a distributed store." },
      { id: "c", text: "CAP says partitions never occur if you use enough replicas." },
      { id: "d", text: "Choosing availability guarantees that all reads return the latest write." },
    ],
    correct: ["b"],
    explanation: "Partitions are a fact of distributed networks. When they occur, a replica set cannot both serve every request and guarantee linearizable reads/writes for the partitioned data. The choice is per operation and can differ by feature.",
  },
  {
    id: "diag-11",
    area: "distributed",
    areaLabel: "Queues",
    conceptId: "m14-c1",
    prompt: "A payment queue guarantees at-least-once delivery, and a consumer crashed after charging a card but before acknowledging the message. What should the consumer do on redelivery?",
    options: [
      { id: "a", text: "Charge the card again because at-least-once means duplicates are expected." },
      { id: "b", text: "Use an idempotency key unique to the logical payment so the retry returns the earlier result instead of charging again." },
      { id: "c", text: "Delete the queue and recreate it." },
      { id: "d", text: "Disable acknowledgements so the message is never redelivered." },
    ],
    correct: ["b"],
    explanation: "At-least-once delivery permits duplicates. The consumer must make handling idempotent—often by passing a stable idempotency key to the payment provider and recording processed message IDs. A broker cannot by itself make an external side effect exactly-once.",
  },
  {
    id: "diag-12",
    area: "distributed",
    areaLabel: "Reliability",
    conceptId: "m15-c1",
    prompt: "A downstream service slows from 50 ms to 8 seconds. Your service retries every failed call three times immediately. What is a likely consequence?",
    options: [
      { id: "a", text: "Retries reduce load on the struggling dependency." },
      { id: "b", text: "Synchronized retries amplify traffic and consume threads/connections, turning a slow dependency into a widespread outage." },
      { id: "c", text: "The load balancer automatically fixes the dependency." },
      { id: "d", text: "The writes become strongly consistent." },
    ],
    correct: ["b"],
    explanation: "Immediate retries multiply load exactly when the dependency is least able to handle it. Use tight deadlines, capped retries with exponential backoff and jitter, circuit breakers, and load shedding so failure stays contained.",
  },
  {
    id: "diag-13",
    area: "ai",
    areaLabel: "AI cost",
    conceptId: "m22-c1",
    prompt: "Using illustrative prices of $2 per million input tokens and $8 per million output tokens, what is the estimated cost of one request with 2,000 input tokens and 500 output tokens?",
    options: [
      { id: "a", text: "$0.0008" },
      { id: "b", text: "$0.008" },
      { id: "c", text: "$0.08" },
      { id: "d", text: "$0.80" },
    ],
    correct: ["b"],
    explanation: "Input: 2,000 ÷ 1,000,000 × $2 = $0.004. Output: 500 ÷ 1,000,000 × $8 = $0.004. Total = $0.008 per request. At 100,000 requests this is $800—which is why unit economics matter.",
  },
  {
    id: "diag-14",
    area: "ai",
    areaLabel: "RAG",
    conceptId: "m25-c1",
    prompt: "In a retrieval-augmented generation system, which change most directly improves the chance that an answer is grounded in the company's own documents?",
    options: [
      { id: "a", text: "Asking the model to answer in a more confident tone." },
      { id: "b", text: "Retrieving relevant passages and instructing the model to cite them and abstain when the evidence is insufficient." },
      { id: "c", text: "Always retrieving as many chunks as fit in the context window." },
      { id: "d", text: "Lowering the output-token limit." },
    ],
    correct: ["b"],
    explanation: "Groundedness depends on supplying relevant evidence, requiring attribution, and permitting abstention. Dumping many chunks adds noise and cost; tone and a shorter output limit do not establish factual grounding.",
  },
];

export const DIAGNOSTIC_TOTAL = DIAGNOSTIC_QUESTIONS.length;
