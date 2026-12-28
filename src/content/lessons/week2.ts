import type { Lesson } from "../types";

export const week2Lessons: Lesson[] = [
  {
    id: "m06-l01",
    moduleId: "m06",
    position: 1,
    title: "Database Fundamentals",
    objective:
      "Choose a database family from access patterns, consistency needs, and operational constraints — and defend the choice without treating any family as a default winner.",
    estimatedMinutes: 40,
    difficulty: "foundation",
    kind: "standard",
    concepts: [
      {
        id: "m06-c1",
        moduleId: "m06",
        lessonId: "m06-l01",
        name: "Access patterns come before database brands",
        summary:
          "Database families are bundles of trade-offs. The first design step is describing how data will be written, read, related, and kept correct — not picking a logo.",
        keyIdeas: [
          "An access pattern describes how data is written and read: by key, by range, by relationship, by aggregate, and at what rate.",
          "Query shape, consistency requirements, transaction scope, data volume and growth, and latency targets narrow the candidate families before any benchmark does.",
          "Relational and non-relational systems overlap in capability: modern document databases support multi-document transactions, and SQL databases store JSON. Choose by fit and operational cost, not slogans.",
          "A database decision is expensive to reverse: migrating live data and every query path costs far more than validating the top access patterns with a prototype or a query-level estimate first.",
        ],
        recall: {
          prompt:
            "List the access-pattern properties you would establish before choosing a database family, and explain why 'which database is fastest?' is the wrong first question.",
          rubric: [
            {
              id: "ap-properties",
              label:
                "Names at least three access-pattern properties (read/write shape, query paths, rate/volume, consistency, transactions)",
              keywords: [
                ["read","reads","reading","write","writes","writing","query","queries","lookup","lookups","access","accessing"],
                ["rate","rates","volume","throughput","scale","scales","scaling","growth","latency","consistency","transaction","transactions"],
              ],
            },
            {
              id: "ap-query-shape",
              label: "Mentions how data is queried (by key, range, relationships, aggregates)",
              keywords: [["key", "range", "relationship", "join", "aggregate", "query", "filter"]],
            },
            {
              id: "ap-workload-first",
              label: "Explains that workload and consistency needs drive the choice rather than brand or benchmark",
              keywords: [
                ["workload","workloads","access pattern","requirements","requirement","needs","need","consistency","queries","query"],
                ["benchmark","benchmarks","brand","brands","trend","trends","popular","fashion","product","products","first","logo"],
              ],
            },
            {
              id: "ap-tradeoff",
              label: "Acknowledges trade-offs and the cost of changing the decision later",
              keywords: [["trade-off","trade-offs","tradeoff","tradeoffs","trade off","trade offs","cost","costs","migrat","revers","expensive","hard to change"]],
            },
          ],
        },
      },
      {
        id: "m06-c2",
        moduleId: "m06",
        lessonId: "m06-l01",
        name: "Five families, five different optimisations",
        summary:
          "Relational, document, key-value, wide-column, and graph databases each make a different unit of design central: the relationship, the document, the key, the partition-and-sort, or the edge.",
        keyIdeas: [
          "Relational databases such as PostgreSQL and MySQL store rows in tables, enforce constraints and foreign keys, support joins and multi-row ACID transactions, and are queried with SQL. They scale with indexes, read replicas, partitioning, caching, and sharding.",
          "Document databases store JSON-like aggregates that are usually read and written as one unit. Embedding keeps related data together; joins across documents are limited or handled in application code.",
          "Key-value stores offer fast lookup by a single key with a small operation set (get, put, delete). They are not built for ad hoc queries on non-key attributes.",
          "Wide-column stores such as Apache Cassandra organise rows by a partition key and clustering columns, so tables are designed per query and writes scale across nodes by partitioning.",
          "Graph databases treat relationships as first-class and make multi-hop traversals cheap, but they are a poor fit for bulk aggregate reporting over every record.",
          "No family is universally faster: a relational database with the right indexes routinely beats a poorly modelled 'scale-out' store at modest scale.",
        ],
        recall: {
          prompt:
            "Match each of the five database families to the problem it is designed to optimise, and name one workload where it is a poor fit.",
          rubric: [
            {
              id: "families-named",
              label: "Names all five families: relational, document, key-value, wide-column, graph",
              keywords: [
                ["relational", "postgres", "mysql", "sql"],
                ["document", "mongodb", "json"],
                ["key-value", "key value", "keyvalue", "kv", "redis", "dynamo"],
                ["wide-column", "wide column", "cassandra"],
                ["graph", "neo4j"],
              ],
            },
            {
              id: "relational-role",
              label: "Links relational databases to joins, constraints, and transactions",
              keywords: [["join","joins","constraint","constraints","transaction","transactions","schema","schemas","table","tables"]],
            },
            {
              id: "nonrelational-role",
              label: "Links at least one non-relational family to its core optimisation",
              keywords: [
                ["aggregate", "lookup", "partition", "clustering", "traversal", "relationship", "edge", "query-first", "query first", "one key"],
              ],
            },
            {
              id: "poor-fit",
              label: "Names a poor-fit workload for some family",
              keywords: [["not","poor","bad","unsuitable","weak","avoid","avoids","avoiding","avoided","can't","cannot","poorly","clumsy"]],
            },
          ],
        },
      },
      {
        id: "m06-c3",
        moduleId: "m06",
        lessonId: "m06-l01",
        name: "Choosing under production constraints",
        summary:
          "The right store fits the workload and is something your team can operate, afford, and evolve — including when it fails at 3 a.m.",
        keyIdeas: [
          "'SQL cannot scale' and 'NoSQL is always faster' are both false as general claims. Scalability depends on access patterns, partitioning, replication, and operation, not the label on the store.",
          "Operational maturity is part of the decision: backups, point-in-time recovery, monitoring, managed offerings, and your team's ability to debug the system.",
          "A single relational system of record with the right indexes and constraints is a strong default for transactional products. Add a specialised store only for a clearly named access pattern it serves better.",
          "Polyglot persistence is legitimate, but every extra store adds sync paths, consistency questions, and on-call surface. Adopt one with a plan, not by default.",
          "Write down the measurable threshold at which the choice should be revisited, such as sustained write throughput, p95 latency, or index-maintenance time.",
        ],
        recall: {
          prompt:
            "Why is a relational database a sensible default for a transactional product, and when would you add a specialised store alongside it?",
          rubric: [
            {
              id: "relational-reasons",
              label: "Gives concrete reasons: transactions, constraints, joins, ad hoc queries, or maturity",
              keywords: [["transaction","transactions","acid","constraint","constraints","foreign key","joins","join","ad hoc","report","reports","reporting","matur"]],
            },
            {
              id: "relational-scales",
              label: "States that relational systems can scale via indexes, replicas, partitioning, caching, or sharding",
              keywords: [["replica","replicas","replication","partition","partitions","partitioning","shard","shards","sharding","index","indexes","indexing","cache","caches","caching","scale","scales","scaling"]],
            },
            {
              id: "specialised-condition",
              label: "Names a condition for adding a specialised store",
              keywords: [
                ["write","writes","throughput","time-series","timeseries","event","events","traversal","graph","lookups","lookup","key-value","key value","document","documents","scale","scales","access pattern","full-text","search","hot path","measured"],
              ],
            },
            {
              id: "second-store-cost",
              label: "Mentions the added cost of a second store: sync, consistency, or operations",
              keywords: [["sync","syncing","synchronisation","synchronization","consistency","dual write","dual-write","operat","complex","complexity","on-call","ops","second store","polyglot","staleness","stale"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m03-l01", "m04-l01"],
    problem: {
      title: "The Work-Order Platform",
      scenario:
        "FieldOps runs work orders for 200 facilities teams. Every work order has line items, assignments, comments, and an audit history. Dispatchers update orders thousands of times a day; finance runs ad hoc reports across status, date, and customer; field technicians sync updates from mobile devices and expect each sync to apply fully or not at all. A new engineer proposes moving everything to a document database 'because the mobile payloads are JSON and NoSQL scales'. Volume is about 80,000 orders per day, peaking near 60 writes per second.",
      prediction: {
        prompt: "Which response is the strongest engineering reasoning?",
        options: [
          {
            id: "a",
            text: "Adopt the document database for everything: JSON payloads and horizontal scale matter more than joins or constraints.",
          },
          {
            id: "b",
            text: "Keep a relational system of record, store genuinely variable payloads in JSON/JSONB columns where useful, enforce keys and constraints, and add indexes for the dispatch and reporting queries.",
          },
          {
            id: "c",
            text: "Use a graph database, because orders, line items, and customers are connected to each other.",
          },
          {
            id: "d",
            text: "Split into a relational, a document, and a key-value database on day one so each workload has its own store.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "Roughly 80,000 orders per day and about 60 writes per second are comfortably within a well-indexed PostgreSQL or MySQL deployment. The workload needs multi-row transactions for mobile sync, foreign keys and constraints for integrity, and flexible SQL for finance. JSONB columns absorb variable payloads without abandoning those guarantees. Option a mistakes flexible payloads for a reason to give up relational modelling and adds a new operational system before any measured bottleneck. Option c confuses ordinary one-to-many relationships with the deep, multi-hop traversals graph databases optimise. Option d multiplies sync paths and on-call surface before a single measured need exists.",
      },
    },
    concept: {
      heading: "Fit the store to the access pattern",
      plain:
        "A database is not a generic bucket that holds data; it is an engine optimised for particular shapes of reads, writes, and relationships. Relational databases shine when data is structured, related, constrained, and queried in many different ways. Document stores shine when one aggregate is read and written together. Key-value stores shine when you always look data up by one key. Wide-column stores shine when writes are massive and the queries are known in advance. Graph databases shine when the question is about connections. Choosing well means describing the workload first, then picking the engine whose strengths match it — and whose weaknesses your product can live with.",
      analogy:
        "Think of a warehouse. A relational warehouse has labelled shelves, a strict inventory system, and cross-references between shelves. A key-value warehouse is a wall of numbered lockers opened by one key. A wide-column warehouse has aisles pre-sorted by partition and time. A document warehouse stores each shipment as one sealed crate, and a graph warehouse is a map of connections. All five can hold boxes. They differ in how fast you can find something, how cheaply you can reorganise, and which mistakes they make hard.",
      definition:
        "A database management system (DBMS) is software that stores, retrieves, and protects data according to a data model. The data model defines the structures (tables, documents, keys, partitions, or nodes and edges), the permitted operations, and the integrity rules. A storage choice is a bet about future access patterns: which reads must be fast, which writes must never be lost, which invariants must hold, and how the data will grow.",
      example:
        "FieldOps can model work orders relationally: work_orders(id, customer_id, status, assigned_technician_id, ...), work_order_items(order_id, line_no, sku, quantity), and work_order_events(order_id, seq, event_type, payload jsonb). A dispatcher's update and its audit event commit in one transaction; finance filters orders by region, status, and date with SQL; variable event payloads live in a JSONB column without a second database.",
      blocks: [
        {
          title: "What each family optimises",
          body:
            "Relational (PostgreSQL, MySQL): many-to-many joins, constraints, multi-row ACID transactions, ad hoc SQL, and deep operational tooling. Document (MongoDB and document features in other stores): an aggregate that is read and written as one unit, with flexible fields per document. Key-value (Redis, DynamoDB-style stores): predictable single-key lookups, put/get/delete, very high throughput with a deliberately small query surface. Wide-column (Apache Cassandra and similar): high write throughput across many nodes; the partition key chooses the node, clustering columns sort rows inside the partition, and tables are designed per query. Graph (Neo4j and similar): multi-hop relationship traversal and path queries.",
        },
        {
          title: "Three claims to stop repeating",
          body:
            "'NoSQL is faster' — only for the operations it was designed for; a relational index lookup is very fast for its own workload. 'SQL cannot scale' — PostgreSQL and MySQL scale with read replicas, partitioning, sharding, and caching, and many large products run on them. 'Schema flexibility is free' — document stores push validation, joins, and consistency into application code and later queries. That is a cost, not the absence of a schema.",
        },
        {
          title: "When polyglot persistence earns its keep",
          body:
            "Add a second store when a specific access pattern is both important and clearly mismatched to the system of record: full-text search at scale, very high-volume event ingestion, sub-millisecond key-value lookups under heavy read traffic, or deep relationship traversal. Write down which store is the source of truth, how data reaches the second store (same transaction, outbox, or change stream), what staleness is acceptable, and what happens when the second store is unavailable.",
        },
      ],
      diagram: {
        kind: "compare",
        title: "System of record vs access-pattern specialist",
        caption:
          "A relational core carries invariants and flexible queries; a specialised store is added only for a named access pattern.",
        alt:
          "Comparison of a relational system of record, which handles transactions, constraints, joins and reporting, with specialised stores for documents, key-value lookups, wide-column writes and graph traversal.",
        left: {
          title: "Relational system of record",
          items: [
            "Tables, keys, and constraints enforce invariants",
            "Multi-row transactions keep related writes atomic",
            "SQL supports ad hoc reporting and joins",
            "Scales with indexes, replicas, partitioning, and caching",
            "JSONB covers occasional flexible attributes",
          ],
        },
        right: {
          title: "Specialised stores",
          items: [
            "Document: aggregate read and written as one unit",
            "Key-value: lookup by one key at very high rate",
            "Wide-column: partition + sort-key, query-first tables",
            "Graph: many-hop relationship traversal",
            "Each adds sync paths and on-call surface",
          ],
        },
      },
    },
    interaction: {
      kind: "decision",
      title: "Decision: Choose ParcelPulse's First Data Architecture",
      description:
        "A parcel-tracking platform needs a storage plan for an eight-week launch. Select 3–4 actions that give a defensible first architecture. You must choose all three sound actions and no harmful one to pass; the zero-weight option is defensible only as an optional fourth selection with a stated caveat.",
      objective:
        "Choose all three sound actions, avoid every harmful one, and add the caveated graph option only as an optional fourth selection if you can state its caveat.",
      config: {
        scenario:
          "ParcelPulse tracks parcels for 4,000 merchants. Each parcel produces 20–50 scan events (picked up, sorted, out for delivery, delivered) over its life. Traffic averages 400 events per second and peaks at 1,200. Scans are kept for 18 months. The two hot reads are (1) a tracking page fetching one parcel's latest status and recent timeline, and (2) a merchant dashboard listing a day's scans in time order. Merchants, accounts, billing, and invoices need strict multi-row transactions, and finance writes ad hoc SQL reports. The team of six knows PostgreSQL well, has one engineer who has operated Cassandra, and must launch in eight weeks on managed cloud services.",
        instruction:
          "Select 3–4 actions: all three sound actions, no harmful action, and optionally the zero-weight option only if you accept its caveat. Passing requires every sound action and zero harmful selections.",
        options: [
          {
            id: "relational-core",
            label: "Keep money and merchant data in PostgreSQL",
            description:
              "Merchants, accounts, billing, invoices, and parcel metadata live in a relational schema with primary keys, foreign keys, CHECK constraints, and multi-row transactions.",
            weight: 1,
            feedback:
              "Sound. Billing and accounting need atomic multi-row writes, declarative invariants, and ad hoc SQL for finance. This is exactly the part of the system where a flexible schema or a query-first table would become a liability.",
          },
          {
            id: "partitioned-scans",
            label: "Start scan history in a monthly-partitioned PostgreSQL table",
            description:
              "Create a time-partitioned scan_events table with indexes for (parcel_id, scanned_at DESC) and merchant timelines, drop partitions after 18 months, and load-test the write path before launch.",
            weight: 1,
            feedback:
              "Sound, with evidence required. At 400 events per second average, roughly 18.9 billion events arrive over 18 months (400 × 31.5 million seconds per year × 1.5 years). Partitioning by month with retention by partition drop keeps queries and deletes bounded, and the team already knows PostgreSQL. Insist on a load test that proves ingest latency, index maintenance, and vacuum behave at peak before committing.",
          },
          {
            id: "migration-trigger",
            label: "Agree now on the exit ramp and its trigger",
            description:
              "Define measurable thresholds — sustained ingest above the load-test ceiling, p95 ingest latency, or index-maintenance time — that would move scan history to a wide-column design keyed by parcel and clustered by time.",
            weight: 1,
            feedback:
              "Sound. Writing down the evolution path keeps the simple option honest without paying for a second store on day one. A wide-column table with partition key parcel_id and clustering column scanned_at matches the tracking read; merchant timelines would need a second query-first table. Agreeing on thresholds turns 'we will scale later' into an engineering plan.",
          },
          {
            id: "everything-wide-column",
            label: "Move everything into a wide-column store now",
            description:
              "Put merchants, invoices, and scans in Cassandra-style tables because writes scale horizontally; finance reports will run from a nightly export.",
            weight: -3,
            feedback:
              "Harmful. A wide-column store is query-first: you must know the access patterns and denormalise a table per query. It gives up multi-row transactions and declarative foreign keys exactly where billing needs them, makes ad hoc finance reporting brittle, and adds an unfamiliar operational system before an eight-week launch.",
          },
          {
            id: "documents-for-scans",
            label: "Add a document database for scans and index later",
            description:
              "Store each scan as a JSON document because carrier payloads vary; skip compound indexes at launch and add them once reads slow down.",
            weight: -3,
            feedback:
              "Harmful. Payload flexibility does not remove the need to design for access patterns. Building an index later over billions of documents is slow and expensive, and a second store adds a sync path. If a few fields vary, a JSONB column in PostgreSQL covers that inside the existing transactional system.",
          },
          {
            id: "graph-for-ownership",
            label: "Add a graph database for merchant–parcel relationships",
            description:
              "Model merchants, parcels, and scan events as a graph so the platform can answer which merchant owns which parcel.",
            weight: 0,
            feedback:
              "Defensible only with a specific caveat. Merchant-to-parcel ownership is a simple one-to-many foreign key, so a graph database adds a store and a sync path for no traversal benefit. It becomes justifiable only when the product genuinely needs many-hop queries, such as shared-ownership networks or fraud rings.",
          },
        ],
        minSelections: 3,
        maxSelections: 4,
        passScore: 0.75,
        expertNote:
          "The sound plan is a familiar relational core, a partitioned scan table proven by a load test, and a written trigger plus target design for the day scans outgrow it. Measure before adding a specialist store. When you do add one, choose it by query shape: wide-column tables are built around the queries they must serve, which is why merchant timelines may need a second table. The graph option is not wrong because graphs are bad; it is wrong for this relationship, which is a single foreign key.",
      },
    },
    worked: {
      title: "BookLoop's three queries, three decisions",
      scenario:
        "BookLoop is a used-book marketplace. Buyers browse listings by category, price, and keyword (read-heavy, ad hoc filters). Sellers update a few listings per day. Orders, payments, and payouts must be atomic. The trust team asks 'which accounts share a device or address with a flagged seller?' across up to four hops. The current MySQL database is 200 GB, handles traffic comfortably, but listing filters have slowed and the trust queries, written as hand-rolled recursive SQL, time out.",
      steps: [
        {
          decision: "Keep accounts, listings, orders, payments, and payouts in MySQL as the system of record, and fix the measured listing queries with indexes and keyset pagination first.",
          why: "The evidence shows two specific slow queries, not a capacity ceiling. Transactions, payouts, and financial reporting need the relational guarantees the team already runs well.",
          tradeoff: "Multi-filter search with text relevance will still be mediocre in SQL, and the team must resist adding ad hoc indexes for every filter combination.",
        },
        {
          decision: "Add a dedicated search index (for example an OpenSearch-style engine) for listing discovery, fed from MySQL changes through an outbox or change-data-capture pipeline. MySQL remains the source of truth.",
          why: "Keyword relevance plus category and price filters is a different access pattern from transactional lookups, and listing search can tolerate seconds of staleness.",
          tradeoff: "Search results become eventually consistent, the team now operates another cluster, and reindexing, deletions, and schema changes need their own runbooks.",
        },
        {
          decision: "Handle the trust query with indexed recursive SQL, bounded to four hops, before considering a graph database.",
          why: "It is a low-volume investigative query with a fixed small depth. A graph store would add a second copy of account and device data plus sync work for a query that is not on the hot path.",
          tradeoff: "Recursive SQL is harder to maintain and bounded depth may miss longer chains; adopt a graph store only if investigation depth or query volume grows beyond what indexed SQL can serve.",
        },
        {
          decision: "Write down revisit thresholds: search index lag, p95 for listing pages, trust-query runtime, and monthly run cost of each store.",
          why: "Explicit thresholds make the architecture reviewable and prevent both premature migration and silent degradation.",
          tradeoff: "Thresholds need an owner and dashboards, and they will be revised as the product grows.",
        },
      ],
      takeaway:
        "Keep a relational core for invariants and flexible queries, then add a specialised read store only for the query it serves distinctly better — with staleness, sync, and operational costs stated out loud.",
    },
    practice: {
      title: "Design the storage plan for PulseTrack",
      prompt:
        "PulseTrack ingests 20,000 workout samples per second at peak (heart rate, GPS, pace) and keeps 12 months of raw samples. Users read their last 30 days of samples by (user_id, time range), usually in the app; a leaderboard shows each user's weekly distance; subscriptions and payments need strict transactions; a coach feature traverses 'training partners of training partners' up to three hops. The team of ten runs PostgreSQL and Redis in production and has ten weeks to launch. Recommend a storage architecture: identify the system of record for each data type, which store serves each access pattern, the consistency or staleness you accept, and what you would measure before adding another store.",
      hints: [
        "List the four workloads (samples, leaderboard, billing, coach graph) and write each one's access pattern: key, range, aggregate, transaction, or multi-hop traversal.",
        "For each workload, ask whether PostgreSQL or Redis with the right partitioning, indexes, or precomputation can meet the target, and what the simplest specialised store would be if it cannot.",
        "Name the source of truth for every dataset, how secondary stores are updated, what staleness is acceptable, and which measurable threshold would trigger a change.",
      ],
      checklist: [
        "Assigns each of the four workloads to a store and names the source of truth for every dataset",
        "Justifies raw samples by write rate, retention, and the (user_id, time range) read pattern, ideally with a partitioned table or wide-column exit ramp",
        "Treats the leaderboard as derived data with acceptable staleness and a recomputation path, not as a transactional ledger",
        "Keeps subscriptions and payments in a transactional relational store",
        "Bounds the coach traversal and postpones a graph database until measured need",
        "States consistency or staleness, sync mechanism, and revisit thresholds",
      ],
      modelAnswer:
        "System of record: keep accounts, subscriptions, payments, and workout metadata in PostgreSQL. Payments need multi-row ACID transactions, constraints, and ad hoc reporting; this volume is ordinary for a well-run relational database.\n\nRaw workout samples: this is the only genuinely large workload. At 20,000 samples per second at peak and 12-month retention, even a moderate average rate produces tens of billions of rows. Write once, read by (user_id, time range). Start with a time-partitioned PostgreSQL table — monthly partitions, indexes on (user_id, recorded_at DESC), retention by dropping old partitions — backed by a load test at peak ingest with realistic vacuum and index-maintenance settings. Define a trigger (sustained ingest above the tested ceiling, p95 write latency, or partition-maintenance time) to move raw samples to a wide-column store partitioned by user_id and clustered by recorded_at, while keeping recent summaries in PostgreSQL. Twelve-month retention is a product lever: confirm it before paying to store a year of raw GPS.\n\nLeaderboard: derived data. Compute weekly distances from samples into a leaderboard table or cache; accept a lag of a minute or two stated to the product. Update incrementally with idempotent workers (or recompute the previous week) and store results in Redis sorted sets or a small PostgreSQL summary table. If an update is lost, recompute from raw data.\n\nCoach graph: training-partner links are a small, low-volume table (user_id, partner_id). Answer three-hop queries with a recursive CTE over indexed edges, bounded to depth three. Do not add a graph database for launch; add one only if traversal depth, query volume, or relationship analytics outgrow indexed SQL.\n\nSync and staleness: PostgreSQL is the only system of record. Redis and the leaderboard are rebuildable derived stores, updated asynchronously from the database or a change stream; sample summaries tolerate seconds to minutes of staleness. Raw-sample reads should read-your-writes from the primary or wait for replica catch-up if a user expects to see a just-finished workout.\n\nMeasure before adding anything: sample ingest p95 and lag, partition sizes and vacuum time, rows scanned per user read, leaderboard lag, payment database p95, and monthly cost per store. Revisit when a threshold is crossed, not when a conference talk recommends a new database.\n\nIf the load test shows a single PostgreSQL primary cannot hold peak ingest with the required retention, the defensible next step is a wide-column store for the raw sample firehose — not moving billing or account data with it.",
    },
    questions: [
      {
        id: "m06-l01-q1",
        lessonId: "m06-l01",
        conceptId: "m06-c2",
        type: "multi",
        prompt: "Which statements about database families are technically accurate? Select all that apply.",
        options: [
          {
            id: "a",
            text: "PostgreSQL and MySQL are relational databases that enforce declarative constraints and support multi-row ACID transactions.",
          },
          {
            id: "b",
            text: "A key-value store serves ad hoc queries on secondary attributes as efficiently as lookups by primary key.",
          },
          {
            id: "c",
            text: "A wide-column store such as Apache Cassandra organises rows by partition key and clustering columns, so tables are shaped around the queries they must serve.",
          },
          {
            id: "d",
            text: "Modern document databases cannot participate in multi-document transactions, so they can never store billing data.",
          },
        ],
        correct: ["a", "c"],
        explanation: {
          correct:
            "a and c are accurate. Relational systems combine declarative constraints with multi-row ACID transactions. Wide-column tables are designed query-first around a partition key plus clustering columns. For context, graph databases are built for relationship traversal, and modern document stores can run multi-document transactions; that transaction support does not by itself make a document store the right default for billing.",
          concept:
            "Each database family centres design on a different unit: relations and constraints, aggregates, keys, partitions with sorted clustering, or edges.",
          production:
            "Choosing a wide-column store means agreeing in advance which queries exist, because adding an unanticipated query usually means a new table and a backfill. Graph databases earn their place for fraud rings, social graphs, and dependency chains, not for totals over all customers.",
          interview:
            "A strong answer names what each family optimises and gives a poor-fit workload for it. Saying 'NoSQL is faster' or 'document databases have no transactions' signals outdated knowledge.",
          options: {
            a: "Correct. PostgreSQL and MySQL are relational systems with declarative constraints (NOT NULL, UNIQUE, CHECK, FOREIGN KEY) and multi-row ACID transactions.",
            b: "Incorrect. Key-value stores are optimised for lookup by a single key; queries on other attributes require secondary indexes or an additional system such as a search index or analytics store.",
            c: "Correct. In Cassandra-style wide-column stores, the partition key decides placement and the clustering columns sort rows within the partition, so each table is modelled around a specific query.",
            d: "Incorrect. MongoDB, for example, supports multi-document transactions on replica sets and sharded clusters. Billing data is still usually kept in a relational database for its constraints and reporting, but that is a fit judgement, not an absolute limitation.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m06-l01-q2",
        lessonId: "m06-l01",
        conceptId: "m06-c1",
        type: "scenario",
        prompt: "What is the most defensible next step?",
        scenario:
          "A team wants to replace a 2 TB PostgreSQL database with a document database because 'NoSQL is faster'. Production monitoring shows p95 reads of 8 ms, and the three slowest endpoints all filter on columns that have no index. Data is read as small aggregates with one-to-many children, and reporting is done with ad hoc SQL.",
        options: [
          {
            id: "a",
            text: "Add the missing indexes, re-check the query plans, and consider a different store only if a measured bottleneck remains.",
          },
          {
            id: "b",
            text: "Migrate to a document database now, because JSON documents are always faster than relational rows.",
          },
          {
            id: "c",
            text: "Shard PostgreSQL across 16 nodes before touching the queries.",
          },
          {
            id: "d",
            text: "Move every read into Redis and make Redis the system of record.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. The evidence points to a query-design problem: three endpoints filter on unindexed columns while overall p95 is healthy. Fix the access paths first, then re-measure. A migration would carry the same missing-index problem into a new system while adding cost and risk.",
          concept:
            "Access patterns and measurements determine the fix. A database family cannot compensate for queries that have no supporting index, and 'NoSQL is faster' is not an engineering argument.",
          production:
            "Adding an index is reversible and cheap to test with EXPLAIN ANALYZE. A storage migration is a multi-month project with dual writes, backfill, and cutover risk, so it must be justified by a bottleneck the current store cannot solve.",
          interview:
            "This tests whether you diagnose before prescribing. Say what you would measure: the query plans, selectivity, rows scanned, and whether latency comes from the database, the network, or the application's round trips.",
          options: {
            a: "Correct. Fix the measured cause first: add indexes that match the filters, verify with EXPLAIN ANALYZE, and keep migration as a hypothesis to revisit with evidence.",
            b: "Incorrect. Document stores are not universally faster; they are faster for aggregate-shaped workloads and can be slower for ad hoc reporting and joins.",
            c: "Incorrect. Sharding adds enormous operational complexity and does not make unindexed filters fast within a shard.",
            d: "Incorrect. Redis is an in-memory store that is usually a cache or specialised data store, not the authoritative home for transactional data; making it the system of record changes durability and capacity assumptions.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m06-l01-q3",
        lessonId: "m06-l01",
        conceptId: "m06-c3",
        type: "mcq",
        prompt: "Which store is the best fit as the system of record?",
        scenario:
          "A marketplace must atomically record a buyer charge, a seller payable ledger entry, an inventory decrement, and an order status change. Finance runs ad hoc month-end queries, chargebacks must remain traceable for seven years, and volume is 30,000 orders per day. Some carrier payloads vary in shape.",
        options: [
          {
            id: "a",
            text: "A wide-column store, because it scales writes horizontally and tables are designed per query.",
          },
          {
            id: "b",
            text: "A relational database such as PostgreSQL with transactions, constraints, and indexed tables, using JSON columns for the variable carrier payloads.",
          },
          {
            id: "c",
            text: "A key-value store keyed by order_id, with ledger entries stored as serialised values.",
          },
          {
            id: "d",
            text: "A graph database, because buyers, orders, and sellers are connected.",
          },
        ],
        correct: ["b"],
        explanation: {
          correct:
            "b. Atomic multi-row writes, ledger integrity, traceability, and ad hoc reporting all point to a relational system of record. Thirty thousand orders per day is a modest write rate for a well-indexed relational database, and JSON columns handle occasional payload variation without a second store.",
          concept:
            "Match the store to the invariants and query shapes, not to the data's marketing category. When money moves across several rows, multi-row transactions and constraints are hard to give up.",
          production:
            "The ledger should be append-only with database-enforced amounts and references, and orders should keep the price charged at purchase time. Finance queries run against the same accurate source of record rather than a stale export.",
          interview:
            "A good answer explicitly rejects the scale objection: at 30,000 orders per day the relational database is not the bottleneck. Mention read replicas or partitioning as future options if reporting ever competes with order writes.",
          options: {
            a: "Incorrect for the system of record. A wide-column store can be excellent for high-volume event streams, but multi-row transactions, ledger constraints, and ad hoc queries are a poor match.",
            b: "Correct. Relational transactions and constraints protect the money movements, SQL serves finance, and JSON/JSONB columns absorb variable payloads.",
            c: "Incorrect. Key-value lookups by order_id do not give you multi-row atomicity, ad hoc reporting, or relational integrity between orders and ledger entries.",
            d: "Incorrect. The buyer-order-seller relationships are simple one-to-many links; a graph database adds cost without a traversal need.",
          },
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m06-l01-q4",
        lessonId: "m06-l01",
        conceptId: "m06-c3",
        type: "short",
        prompt:
          "A teammate argues: 'Our user-profile service has 10 million users, is read-heavy by user_id, updates profiles a few times a month, and runs weekly analytics over signup cohorts. SQL cannot scale, so we must move profiles to a wide-column store.' Critique this reasoning and recommend a storage path. Name the access patterns, whether a relational system can scale for them, and the operational trade-offs of your recommendation.",
        rubric: [
          {
            id: "access-pattern",
            label: "Identifies the dominant access pattern as a simple lookup by user_id and separates it from the analytics query",
            keywords: [
              ["user_id", "user id", "primary key", "by key", "key lookup", "lookup by key", "lookup by user"],
              ["analytic","analytics","cohort","cohorts","weekly","report","reports","reporting","aggregate","aggregates","aggregation","scan","scans","scanning"],
            ],
          },
          {
            id: "relational-scales",
            label: "Notes that a relational database can scale this workload with indexes, read replicas, caching, partitioning, or sharding",
            keywords: [["replica","replicas","replication","index","indexes","indexing","cache","caches","caching","partition","partitions","partitioning","shard","shards","sharding","scale","scales","scaling"]],
          },
          {
            id: "recommendation",
            label: "Recommends a relational system of record, optionally with a caching layer and a read replica or analytics replica",
            keywords: [
              ["relational", "postgres", "mysql", "sql"],
              ["cache","caching","cached","redis","replica","replicas","read model","warehouse","materialized","materialised","keep","keeping","stay"],
            ],
          },
          {
            id: "tradeoffs",
            label: "Names trade-offs of moving to a wide-column store: query-first modelling, migration cost, ops burden, weak ad hoc queries or no joins",
            keywords: [
              ["query-first","query first","table per query","denormal","migrat","operat","ops","join","joins","wide-column","wide column","cassandra","complex","complexity","sync","syncing","on-call","training","expertise"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "A strong answer separates the two access patterns. Reading a profile by user_id is a primary-key lookup on 10 million rows — an ordinary indexed query, or a cache in front of a relational store. Weekly cohort analytics is a read-heavy aggregate that suits SQL, a read replica, or an analytics store. Neither pattern justifies 'SQL cannot scale'. A wide-column store is designed query-first, so it would force you to predefine tables for profile access and cohort analytics, give up easy ad hoc joins, and add migration and operational cost for no measured gain.",
          concept:
            "Relational systems scale through indexes, read replicas, caching, partitioning, and sharding. 'SQL cannot scale' is a slogan, not a measurement; a wide-column store is a good tool for specific query-first, write-heavy workloads.",
          production:
            "A sound path: keep profiles in PostgreSQL with the primary key on user_id, add a caching layer only if measured read latency or database load demands it, serve analytics from a read replica or a small analytics store fed asynchronously, and set thresholds (p95 read latency, replica lag, table size) for revisiting. Define what staleness a profile cache may have and invalidate on update.",
          interview:
            "State the access patterns first, then the scale estimate. Ten million profiles at a few updates per month is tiny for a relational database; showing that arithmetic is more persuasive than naming another product.",
        },
        difficulty: 3,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a new backend engineer how you choose a database family for a new service, using one workload as an example. Cover at least three families, the role of access patterns, the operational costs of your choice, and address the claim that 'SQL cannot scale'.",
      audience: "A junior backend engineer about to choose a database for their first production service.",
      rubric: [
        {
          id: "starts-with-access",
          label: "Starts from access patterns and consistency needs rather than database brands",
          keywords: [["access pattern","read","reads","write","writes","workload","workloads","consistency","requirement","requirements"]],
        },
        {
          id: "three-families",
          label: "Accurately describes at least three database families and what each optimises",
          keywords: [
            ["relational", "sql", "postgres", "mysql"],
            ["document", "key-value", "key value", "wide-column", "wide column", "cassandra", "graph"],
            ["aggregate", "lookup", "partition", "clustering", "traversal", "join", "transaction", "relationship", "one key"],
          ],
        },
        {
          id: "myth-check",
          label: "Avoids the myths that SQL cannot scale or that NoSQL is always faster",
          keywords: [
            ["scale","scales","scaling","replica","replicas","replication","partition","partitioning","shard","shards","sharding","index","indexes","indexing"],
            ["not", "myth", "depends", "trade-off", "tradeoff", "trade off", "measure", "slogan", "false"],
          ],
        },
        {
          id: "operational-cost",
          label: "Names operational costs: migration, sync, backups, on-call, or team skills",
          keywords: [["operat","on-call","backup","backups","team","teams","skill","skills","migrat","sync","syncing","cost","costs","complex","complexity","managed"]],
        },
      ],
      sampleAnswer:
        "Start with the workload, not the product list. For a new service I would write down the top reads and writes: is data fetched by one key, by a range, by joining several entities, or by walking relationships? How many writes per second, how much data for how long, and which invariants must hold atomically? That usually narrows the choice to two candidates before anyone runs a benchmark.\n\nThen match the workload to what each family optimises. Relational databases like PostgreSQL give me constraints, joins, multi-row transactions, and ad hoc SQL, which is the right default for anything involving money or many query shapes. A document store fits when one aggregate is always read and written together; a key-value store fits simple lookups by one key at very high throughput; a wide-column store fits very high write volumes when the queries are known in advance; a graph database fits deep relationship traversals.\n\nI would not argue that SQL cannot scale — indexes, read replicas, partitioning, sharding, and caching take relational systems a long way — nor that NoSQL is always faster. The costs I take seriously are operational: a second store needs a sync path, staleness decisions, backups, monitoring, and people who can debug it at 3 a.m. Migration is expensive, so I would start with the simplest store that meets the requirements and write down the measurable threshold that would make me revisit it.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Describe access patterns, consistency needs, and transaction scope before naming a database family; 'fastest' is meaningless without a workload.",
        "Relational, document, key-value, wide-column, and graph engines each optimise a different unit — relations, aggregates, keys, partitions with sorted clustering, or edges.",
        "'SQL cannot scale' and 'NoSQL is always faster' are both false as general rules; relational systems scale with indexes, replicas, partitioning, and caching.",
        "A relational core is a strong default for transactional products; add a specialised store only for a named access pattern, with a sync plan and a revisit threshold.",
      ],
      interviewLine:
        "I choose storage from the access patterns and invariants first: a relational core for transactions and flexible queries, and a specialised store only where a specific read or write shape clearly outgrows it — with the operational and consistency cost stated.",
      furtherReading: [
        {
          title: "PostgreSQL Documentation",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/index.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "MongoDB Manual: Data Modeling",
          publisher: "MongoDB, Inc.",
          url: "https://www.mongodb.com/docs/manual/data-modeling/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Apache Cassandra: Architecture Overview",
          publisher: "Apache Software Foundation",
          url: "https://cassandra.apache.org/doc/latest/cassandra/architecture/overview.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m07-l01",
    moduleId: "m07",
    position: 1,
    title: "Data Modelling",
    objective:
      "Turn a product domain into entities, keys, relationships, and constraints, then decide deliberately when to denormalise and how to evolve the schema without breaking running code.",
    estimatedMinutes: 40,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m07-c1",
        moduleId: "m07",
        lessonId: "m07-l01",
        name: "Entities, keys and constraints",
        summary:
          "A data model is a set of promises: what things exist, how they are identified, how they relate, and which states are forbidden.",
        keyIdeas: [
          "An entity is a thing the business cares about (customer, product, order), a relationship is an association between entities, and an attribute describes an entity or a relationship.",
          "A primary key uniquely identifies each row and must be unique and non-null. A natural key comes from the domain (email, ISBN, order number); a surrogate key (identity bigint or UUID) carries no business meaning and never needs to change.",
          "A foreign key enforces referential integrity: a child row cannot reference a parent that does not exist. Choose ON DELETE behaviour deliberately (RESTRICT, CASCADE, or SET NULL).",
          "Constraints such as NOT NULL, UNIQUE, CHECK, and FOREIGN KEY encode invariants in the database, so every writer — every service, script, and migration — must respect them, not just one application code path.",
          "Human-facing identifiers such as order numbers still deserve a UNIQUE constraint, but they make poor primary keys when they can change, be recycled, be mistyped, or encode business information.",
        ],
        recall: {
          prompt:
            "Explain the difference between a natural key, a surrogate key, a primary key, and a foreign key, and give one constraint you would add to an order_items table.",
          rubric: [
            {
              id: "natural-vs-surrogate",
              label: "Distinguishes natural keys (business meaning) from surrogate keys (generated, meaningless, stable)",
              keywords: [
                ["natural","business meaning","email","emails","isbn","order number","domain"],
                ["surrogate","surrogates","uuid","bigint","identity","auto-increment","auto increment","generated","meaningless","no business meaning"],
              ],
            },
            {
              id: "pk-fk",
              label: "Defines primary key uniqueness/non-null and foreign key reference integrity",
              keywords: [["primary key", "unique"], ["foreign key", "references", "referential", "parent"]],
            },
            {
              id: "constraint-example",
              label: "Names a constraint (CHECK, NOT NULL, UNIQUE, or FOREIGN KEY) with the invariant it protects",
              keywords: [["check", "not null", "unique", "foreign key"], ["quantity", "positive", "price", "status", "null", "reference", "valid", "invariant", "greater than"]],
            },
            {
              id: "constraints-cover-every-writer",
              label: "Explains that database constraints protect against every writer or buggy code path",
              keywords: [["every","all writers","application","applications","code","bug","bugs","script","scripts","database","databases","enforce","enforced","any writer","migration","migrations"]],
            },
          ],
        },
      },
      {
        id: "m07-c2",
        moduleId: "m07",
        lessonId: "m07-l01",
        name: "Relationships and normalisation",
        summary:
          "Cardinality decides where foreign keys live, and normalisation removes duplicated facts so one change happens in one place.",
        keyIdeas: [
          "One-to-many: the foreign key sits on the many side (orders.customer_id). One-to-one: a unique foreign key, often used to split rarely used or sensitive columns. Many-to-many: a junction table such as order_items with foreign keys to both sides.",
          "First normal form (1NF) removes repeating groups: no item_1, item_2 columns and no multi-valued cells; each cell holds one atomic value.",
          "Second normal form (2NF) removes partial dependencies on part of a composite key. Third normal form (3NF) removes transitive dependencies, so non-key attributes depend on the key, the whole key, and nothing but the key.",
          "Redundancy causes update anomalies (one fact changed in some rows but not others), insert anomalies (a fact cannot be recorded without an unrelated one), and delete anomalies (deleting a row destroys another fact).",
          "Some duplication is deliberate history: order_items stores the unit_price_cents charged at purchase time because the price paid is a fact about that order, not a property of the product's current price.",
        ],
        recall: {
          prompt:
            "Describe 1NF, 2NF, and 3NF in plain language, and explain why order_items.unit_price_cents is not a normalisation mistake.",
          rubric: [
            {
              id: "first-normal-form",
              label: "Explains 1NF as atomic values and no repeating groups",
              keywords: [["atomic","repeating","repeat","item_1","item1","multi-valued","multi valued","one value","single value"]],
            },
            {
              id: "second-third-normal-form",
              label: "Explains 2NF/3NF via partial dependencies on part of a key and transitive dependencies of non-key attributes",
              keywords: [
                ["partial", "part of", "composite"],
                ["transitive", "non-key", "non key", "nothing but the key", "depend"],
              ],
            },
            {
              id: "anomalies",
              label: "Names at least one anomaly caused by redundancy",
              keywords: [["update anomaly", "insert anomaly", "delete anomaly", "anomal", "redundan", "inconsisten", "duplicat"]],
            },
            {
              id: "captured-price",
              label: "Justifies captured unit price as a historical fact that must not follow the product's current price",
              keywords: [
                ["price","prices","pricing","unit_price","unit price","amount","amounts"],
                ["at purchase", "at the time", "purchase time", "historical", "history", "snapshot", "paid", "charged", "captured", "as of", "order date"],
              ],
            },
          ],
        },
      },
      {
        id: "m07-c3",
        moduleId: "m07",
        lessonId: "m07-l01",
        name: "Denormalisation and schema evolution",
        summary:
          "Denormalisation is a performance trade, not a style; and schemas change while old code is still running, so migrations move in expand/contract steps.",
        keyIdeas: [
          "Denormalisation stores derived or duplicated data — a counter, a cached total, an embedded copy — to avoid joins or computation on a hot read path. It is justified by measured read cost, not by preference.",
          "The price is write complexity: every write path must update all copies atomically or repair them, and duplicated data can drift where constraints rarely reach.",
          "Safer denormalisation uses the database where possible: indexes, materialised views, generated columns, or transactionally maintained aggregates.",
          "Expand/contract (parallel change): add the new nullable column or table, deploy code that writes both shapes, backfill in batches, switch reads, then drop the old shape in a later release. Each step stays compatible with the version still running.",
          "Migrations belong in version control, run forward in order, and must consider locks, backfill duration, and rollback plans. On a large table, a long exclusive lock can take the service down; PostgreSQL supports transactional DDL and NOT VALID constraints, while MySQL online DDL has its own rules — check your engine.",
        ],
        recall: {
          prompt:
            "When is denormalisation justified, what does it cost, and how would you rename a column used by a live application without downtime?",
          rubric: [
            {
              id: "denormalisation-justification",
              label: "Justifies denormalisation with measured read performance or avoiding joins on a hot path",
              keywords: [["read","reads","join","joins","latency","performance","hot","measured","expens","slow","aggregate","aggregation","counter"]],
            },
            {
              id: "denormalisation-cost",
              label: "Names the costs: write complexity, drift/inconsistency, lost constraints, or harder updates",
              keywords: [["write", "drift", "inconsisten", "stale", "complex", "constraint", "update", "anomal", "sync"]],
            },
            {
              id: "expand-contract-steps",
              label: "Describes expand/contract: add new shape, dual-write and backfill, switch reads, remove old",
              keywords: [
                ["add","adding","added","expand","expanding","expanded","new column","new table","first_name","first name"],
                ["backfill","backfilling","dual-write","dual write","both","copy","copying","copies","write both"],
                ["switch","switching","switched","drop","dropping","contract","remove","removing","stop writing","delete","deleting","deleted"],
              ],
            },
            {
              id: "backward-compatibility",
              label: "Mentions backward compatibility, rolling deploys, or doing the change in releases",
              keywords: [["backward","old code","old version","rolling","compatib","step","steps","release","releases","downtime","two versions","both versions"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m06-l01"],
    problem: {
      title: "The One-Table Marketplace",
      scenario:
        "A small marketplace launched with a single orders table. Each row stores order_id, customer_email, customer_name, item_1_product, item_1_price, item_2_product, item_2_price, item_3_product, item_3_price, category, category_manager_email, and shipping_city. Orders have at most three items. The team now wants to support up to 40 items, let customers change email, rename categories, and let finance re-run last quarter's revenue. Last week a category rename updated 48,000 rows and timed out halfway; a customer who changed email still saw the old address on old orders; and support cannot record a product's category without creating an order.",
      prediction: {
        prompt: "Which diagnosis and redesign is most defensible?",
        options: [
          {
            id: "a",
            text: "Add item_4 through item_40 columns and raise the statement timeout; the single table is fine because order reads need no joins.",
          },
          {
            id: "b",
            text: "The table has repeating groups and duplicated facts, causing update and insert anomalies. Split customers, products, categories, orders, and order_items; keep the price paid on order_items; link entities with keys and constraints.",
          },
          {
            id: "c",
            text: "Convert the whole schema to one JSON document per order so the item count can vary.",
          },
          {
            id: "d",
            text: "Normalise everything, including removing historical prices, so order totals are always computed from each product's current price.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "b. The item_1..item_3 columns are a repeating group (violating 1NF), and customer, category, and price facts are duplicated across rows. That produces the observed anomalies: a category rename must touch every related order row, a customer's email change cannot reach historical copies without rewriting history, and a category cannot be recorded without an order. Splitting the entities and linking orders to products through order_items fixes the anomalies, and capturing unit price on the order line preserves what was actually charged. a repeats the same mistakes forty times over. c varies the item count but still leaves duplicated customer and category facts inside each document and makes cross-order reporting harder. d destroys the historical record finance needs.",
      },
    },
    concept: {
      heading: "Model the facts, then choose what to duplicate",
      plain:
        "Data modelling is deciding what things exist, how they are identified, how they connect, and which rules must always hold. A good model makes each fact live in one place and lets the database enforce the rules. In an e-commerce system, customers, products, categories, orders, and order_items are separate entities; orders and products meet through order_items; and the price charged is stored on the order line because it is a fact about that purchase. Sometimes duplicating or precomputing data is worth it for speed — but that is a deliberate trade with a maintenance cost, not a free shortcut.",
      analogy:
        "A data model is like a library's catalogue. A book's title lives in the book record, a borrower's address lives in the borrower record, and a loan slip records only which copy went to which borrower, when it was due, and its condition at checkout. If you copied the borrower's current address onto every old loan slip and updated all of them when they moved, you would lose the history and eventually miss a slip. The loan's due date, however, must be stored on the loan — it is not a property of the book.",
      definition:
        "A relational data model is a set of relations (tables), each with attributes and a primary key, connected by foreign keys and constrained by integrity rules. Normalisation organises attributes so each fact is stored once: 1NF requires atomic values, 2NF removes partial dependencies on a composite key, and 3NF removes transitive dependencies of non-key attributes on the key. Denormalisation deliberately reintroduces redundancy or derived data to improve a read path, accepting extra write work and consistency risk.",
      example: `A sound core e-commerce schema in PostgreSQL:

CREATE TABLE orders (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_number  text NOT NULL UNIQUE,
  customer_id   bigint NOT NULL REFERENCES customers(id),
  status        text NOT NULL CHECK (status IN ('pending', 'paid', 'shipped', 'cancelled')),
  placed_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  order_id          bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  line_no           smallint NOT NULL CHECK (line_no > 0),
  product_id        bigint NOT NULL REFERENCES products(id),
  quantity          integer NOT NULL CHECK (quantity > 0),
  unit_price_cents  integer NOT NULL CHECK (unit_price_cents >= 0),
  PRIMARY KEY (order_id, line_no)
);

order_items is the junction table between orders and products. line_no lets the same product appear twice on one order, unit_price_cents records what the customer was charged, and order_number is unique for support and customers without being the primary key.`,
      blocks: [
        {
          title: "Normal forms without the ceremony",
          body:
            "1NF: every cell holds one value and there are no repeating groups, so no item_1, item_2 columns. 2NF: in a table with a composite key, every non-key column depends on the whole key, not just part of it; this is why (order_id, product_id) should not carry a product_name that depends only on product_id. 3NF: non-key columns depend on nothing but the key; a category_name stored on products is fine if each product has one category, but copying category_manager_email onto order_items would depend on category, not on the order line. Violations show up as update anomalies (a rename must touch many rows), insert anomalies (cannot add a category without an order), and delete anomalies (deleting the last order erases a product).",
        },
        {
          title: "The price you charge is history",
          body:
            "products.price_cents is the current catalogue price and changes whenever the business wants. order_items.unit_price_cents is what this customer paid for this item on this order and must never change when the catalogue changes. That is not a normalisation violation: the price paid is a fact about the order line, not a copy of a fact about the product. The same logic applies to the tax rate, shipping charge, discount, and the product name shown on the receipt. Store the snapshot at purchase time, and treat product price as a separate, current fact.",
        },
        {
          title: "Expand and contract in practice",
          body:
            "To replace customers.full_name with first_name and last_name on a live system: (1) Expand — add nullable first_name and last_name columns; the old code keeps working. (2) Dual-write and backfill — deploy code that writes both the old and new columns and still reads full_name; backfill existing rows in primary-key batches so locks stay short and live writes are not missed. (3) Switch — once the backfill is verified, deploy code that reads the new columns; add NOT NULL or CHECK constraints after the data conforms (PostgreSQL can add a CHECK as NOT VALID and validate it later with less locking). (4) Contract — stop writing full_name, confirm no deployed version reads it, then drop it in a later migration. Every step is backward compatible with the version still running during a rolling deploy. Lock behaviour differs between PostgreSQL, MySQL, and other engines, so test migrations against production-sized data.",
        },
      ],
      diagram: {
        kind: "layers",
        title: "From domain to schema",
        caption:
          "Move from business nouns and rules, to keys and normalised tables, to physical choices tuned to real queries.",
        alt:
          "Three layers of data modelling: conceptual entities and relationships; logical tables, keys, constraints and normal forms; physical column types, indexes, delete actions and migrations.",
        layers: [
          {
            label: "Conceptual model",
            detail: "Customer places Order; Order contains Order Items; Product belongs to Category — nouns and relationships only",
            tone: "neutral",
          },
          {
            label: "Logical model",
            detail: "Tables, primary and foreign keys, cardinality, constraints, 1NF–3NF; order_items(order_id, line_no) captures unit_price_cents",
            tone: "accent",
          },
          {
            label: "Physical model",
            detail: "Column types, indexes, partitioning, ON DELETE actions, and migration path — tuned to the queries the product actually runs",
            tone: "good",
          },
        ],
      },
    },
    interaction: {
      kind: "decision",
      title: "Decision: Model the Mercato Marketplace Schema",
      description:
        "Six modelling choices for a new e-commerce schema. Select 3–4 that keep facts consistent while serving real queries. You must choose all three sound modelling actions and no harmful one to pass; the zero-weight option is defensible only as an optional fourth selection with a stated caveat.",
      objective:
        "Choose all three sound modelling actions, avoid the harmful ones, and add the caveated cached-total option only as an optional fourth selection if you can state its caveat.",
      config: {
        scenario:
          "Mercato is a home-goods marketplace launching in six weeks on PostgreSQL. Customers place orders with 1–40 line items, and a product may appear in many orders — and twice in one order when it is a gift. Each product belongs to one category today, and categories get renamed. Prices change often, and finance must be able to reconstruct exactly what any past order charged, even after prices and tax rules change. Support looks up orders by a human-readable order number, and customers list their own orders by date. The team has strong SQL skills but little time.",
        instruction:
          "Select 3–4 actions: all three sound actions, no harmful action, and optionally the zero-weight option only if you accept its caveat. Passing requires every sound action and zero harmful selections.",
        options: [
          {
            id: "entities-and-junction",
            label: "Separate entities and use a junction table",
            description:
              "Create customers, categories, products, orders, and order_items tables; model orders-to-products as many-to-many through order_items with foreign keys to orders and products.",
            weight: 1,
            feedback:
              "Sound. Each fact lives in one place, and order_items carries attributes that belong to the relationship itself (quantity, price, line number). Renaming a category updates one row instead of tens of thousands of order rows.",
          },
          {
            id: "capture-price",
            label: "Capture the price on each order line",
            description:
              "Store unit_price_cents, and the product name shown on the receipt, on order_items at purchase time so later catalogue changes never rewrite what a past order charged.",
            weight: 1,
            feedback:
              "Sound. The price paid is history, not a copy of the product's current price. Finance can reconstruct any past order, and a catalogue update never quietly restates revenue. The cost is a fixed snapshot per line, which is exactly what a receipt needs.",
          },
          {
            id: "surrogate-key-and-checks",
            label: "Use a surrogate key plus a unique order number and real constraints",
            description:
              "Give orders a surrogate primary key (identity bigint or UUID) and a separate UNIQUE order_number, and enforce CHECK (quantity > 0), allowed status values, and NOT NULL on required columns.",
            weight: 1,
            feedback:
              "Sound. A stable, opaque key is safe for foreign keys and never changes; the human-readable order number stays unique for support and customers without becoming the identity of the row. Constraints enforce invariants for every writer, including scripts and future services.",
          },
          {
            id: "repeating-columns",
            label: "Add item_1 through item_40 columns for speed",
            description:
              "Put line items in repeating columns item_1_product_id … item_40_product_id with nullable price columns for each slot, so order reads need no joins.",
            weight: -3,
            feedback:
              "Harmful. Repeating groups violate first normal form: most of the 40 columns sit NULL, queries must UNION across slots, constraints cannot express 'quantity > 0 for every item', and the 40-item limit is baked into the schema. The next product change requires another migration and more code that knows about item_37.",
          },
          {
            id: "flatten-for-reads",
            label: "Copy current product, category, and customer details onto orders",
            description:
              "Denormalise product name, the product's current price, category name, and customer email onto each order row and update those copies whenever the source changes, so order pages need only single-table reads.",
            weight: -3,
            feedback:
              "Harmful. A price copied from the current catalogue would rewrite what past orders charged, and customer email or category copies drift and produce update anomalies. Every source change becomes a mass update; and single-table order reads are rarely the bottleneck when the tables are properly indexed.",
          },
          {
            id: "cached-total",
            label: "Maintain orders.total_cents in the same transaction",
            description:
              "Add orders.total_cents maintained by application code in the same transaction as item writes, keeping order_items as the source of truth and running a reconciliation check.",
            weight: 0,
            feedback:
              "Defensible only with a stated caveat. A stored total is useful for list pages and sorting, but it is derived data: it must be updated in the same transaction as every item insert, update, refund, and discount, be protected from negative or overflow values, and be checked by periodic reconciliation. If the team cannot commit to that, compute the total from order_items or use a materialised view later, once a measured read problem exists.",
          },
        ],
        minSelections: 3,
        maxSelections: 4,
        passScore: 0.75,
        expertNote:
          "Normalise the facts: customers, categories, products, orders, and order_items linked by keys. Capture history on the order line: the price and name the customer actually saw. Protect invariants in the database with a surrogate primary key, a unique order number, foreign keys, and CHECK constraints. A denormalised total is an optional optimisation only when it is maintained transactionally and reconciled; it never replaces order_items as the record of what was charged.",
      },
    },
    worked: {
      title: "Evolving a live customers table without downtime",
      scenario:
        "StyleHub has 12 million rows in customers(id, email, full_name, phone). Product wants separate first_name and last_name columns for personalised emails, and finance wants email uniqueness enforced case-insensitively. The old monolith and a new service both read and write customers, and deploys are rolling, so two versions of the code run at the same time.",
      steps: [
        {
          decision: "Expand: ship a migration that adds nullable first_name and last_name columns and creates a unique index on lower(email) only after finding and resolving existing duplicate emails.",
          why: "Adding nullable columns leaves the old code's inserts and selects working. Checking duplicates before building the unique index avoids a migration that fails in production halfway through.",
          tradeoff: "The new columns are NULL for existing rows and for writes from the old code until the next step; the unique index takes a brief lock to build and must be validated against real data.",
        },
        {
          decision: "Dual-write and backfill: deploy code that writes full_name and the new split columns on every update, and run an idempotent background backfill in primary-key batches, re-checking recently updated rows.",
          why: "Old readers still use full_name while new readers will use the split columns. Batched updates keep locks and replication lag small, and re-reading recently changed rows catches writes made during the backfill.",
          tradeoff: "Temporary dual-write code and a backfill job add complexity, and the backfill must be restartable and observable. Rows edited between batch snapshots need a second pass or a trigger.",
        },
        {
          decision: "Switch reads and tighten constraints: once backfill verification passes, deploy code that reads first_name and last_name, then enforce NOT NULL on them (and validate any CHECK constraint separately where the engine supports NOT VALID).",
          why: "Reads can move independently of writes and old code. Constraints are added only when the data already conforms, so they cannot fail on legacy rows.",
          tradeoff: "One more deploy and a validation scan; during rollout the two app versions must tolerate each other's writes, so the old version keeps writing full_name until contract.",
        },
        {
          decision: "Contract: after confirming no deployed version reads full_name, stop writing it and drop the column in a later migration, then remove the dual-write code.",
          why: "Removing dead schema and code reduces confusion and prevents new code from depending on a column that is about to disappear. Waiting for a full deploy window guarantees no running instance still selects it.",
          tradeoff: "The change spans several releases and needs coordination; dropping a column is irreversible without a backup, so take a verified backup or keep an archive first.",
        },
      ],
      takeaway:
        "Schema changes are deployments, not single events: expand, dual-write and backfill, switch reads, then contract — each step compatible with the code already running.",
    },
    practice: {
      title: "Model returns for a clothing store",
      prompt:
        "Threadly sells clothing online. Customers place orders containing line items; each line item references a product variant (size and colour) and records the price paid. A customer can return part of an order — specific quantities of specific lines — within 30 days; refunds reference the return and the original payment. Finance needs to know the exact amount charged and refunded for any order. Write the tables with primary keys, foreign keys, and at least four constraints; state where you normalised, where you deliberately duplicated data, and how you would add a gift_message field to orders without downtime.",
      hints: [
        "Start with the nouns: customer, order, order_item, product, variant (product + size + colour), return, return_item, payment, refund. Draw which side of each relationship holds the foreign key.",
        "Decide what is a fact about the order line (price paid, quantity) versus a fact about the relationship between a return and an order line (quantity returned). A partial return needs a quantity on the return line, not a boolean on order_items.",
        "For each table, ask which invalid states a CHECK, UNIQUE, or FOREIGN KEY can forbid, then check the gift_message change against rolling deploys.",
      ],
      checklist: [
        "Tables for customers, orders, order_items, products, variants, returns, return_items, payments, and refunds with primary keys and foreign keys",
        "A composite or unique key prevents returning more than the ordered quantity across multiple returns (or a clearly described application-plus-constraint check)",
        "At least four concrete constraints (for example CHECK quantity > 0 on order_items and return_items, CHECK unit_price_cents >= 0, CHECK amount_cents > 0 on refunds, NOT NULLs, foreign keys with deliberate ON DELETE actions)",
        "unit_price_cents captured on order_items; refund amount captured on refunds; current product price stored separately on variants or products",
        "gift_message added via expand/contract: nullable column, dual-write or default, backfill not needed, switch reads, no long lock",
      ],
      modelAnswer: `Core tables (PostgreSQL sketch):

CREATE TABLE orders (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_number  text NOT NULL UNIQUE,
  customer_id   bigint NOT NULL REFERENCES customers(id),
  status        text NOT NULL CHECK (status IN ('placed', 'paid', 'shipped', 'returned', 'cancelled')),
  placed_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  order_id          bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  line_no           smallint NOT NULL CHECK (line_no > 0),
  variant_id        bigint NOT NULL REFERENCES product_variants(id),
  quantity          integer NOT NULL CHECK (quantity > 0),
  unit_price_cents  integer NOT NULL CHECK (unit_price_cents >= 0),
  PRIMARY KEY (order_id, line_no)
);

CREATE TABLE product_variants (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id  bigint NOT NULL REFERENCES products(id),
  size        text NOT NULL,
  colour      text NOT NULL,
  UNIQUE (product_id, size, colour)
);

CREATE TABLE payments (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id      bigint NOT NULL REFERENCES orders(id),
  amount_cents  integer NOT NULL CHECK (amount_cents > 0),
  provider_ref  text NOT NULL UNIQUE,
  captured_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE returns (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id     bigint NOT NULL REFERENCES orders(id),
  requested_at timestamptz NOT NULL DEFAULT now(),
  status       text NOT NULL CHECK (status IN ('requested', 'received', 'refunded', 'rejected'))
);

CREATE TABLE return_items (
  return_id         bigint NOT NULL REFERENCES returns(id) ON DELETE CASCADE,
  order_id          bigint NOT NULL,
  line_no           smallint NOT NULL,
  quantity          integer NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (return_id, order_id, line_no),
  FOREIGN KEY (order_id, line_no) REFERENCES order_items(order_id, line_no)
);

CREATE TABLE refunds (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  return_id       bigint NOT NULL REFERENCES returns(id),
  payment_id      bigint NOT NULL REFERENCES payments(id),
  amount_cents    integer NOT NULL CHECK (amount_cents > 0),
  refunded_at     timestamptz NOT NULL DEFAULT now()
);

Normalisation: customers, products, product_variants (product_id + size + colour, UNIQUE(product_id, size, colour)), and orders each store their own facts once; order_items is the junction between orders and variants; return_items is the junction between returns and order lines, so a return can carry a returned quantity for each line without altering the original order. A composite key on return_items ties each returned quantity to a real order line.

Deliberate duplication of history: order_items.unit_price_cents stores the price paid at purchase, and refunds.amount_cents stores what was actually refunded — these are facts about past events, not copies of current catalogue prices. The current catalogue price lives on product_variants or products and may change freely.

Constraints beyond keys: CHECK (quantity > 0) on order_items and return_items; CHECK (unit_price_cents >= 0); CHECK (amount_cents > 0) on refunds; CHECK (status IN (...)) on orders and returns; NOT NULL on required columns; a UNIQUE (payment_id, return_id) or idempotency key on refunds if the provider API allows partial refunds. The 30-day return window depends on the current date, so it is enforced in application logic or a trigger, and a trigger or transaction should reject cumulative returned quantity above the ordered quantity. Document the ON DELETE behaviour: RESTRICT deleting orders that have returns, and CASCADE only for child rows that have no independent meaning.

Adding gift_message to orders without downtime: it is a nullable text column with no default, so Release 1 adds it in a fast metadata-only ALTER TABLE ADD COLUMN and old code ignores it. Release 2 deploys code that writes and reads gift_message when present. No backfill is needed because NULL means no gift message; if a non-null default were required, add it as nullable, backfill in batches, then set the default or NOT NULL. In PostgreSQL an index would be added CONCURRENTLY only if queries actually need it.`,
    },
    questions: [
      {
        id: "m07-l01-q1",
        lessonId: "m07-l01",
        conceptId: "m07-c2",
        type: "mcq",
        prompt: "What happens to February's revenue report, and what is the correct design?",
        scenario:
          "On 28 February a customer buys a coat for 24,990 cents. On 1 March the catalogue list price rises to 29,990 cents. In April, finance reruns February revenue by joining each order line to the product's current price in the products table. A teammate defends the approach as 'avoiding denormalisation'.",
        options: [
          {
            id: "a",
            text: "February revenue is restated at 29,990 cents, overstating what customers paid; store unit_price_cents on order_items at purchase time and report from that column.",
          },
          {
            id: "b",
            text: "February revenue is reported correctly at 24,990 cents, because a join always uses the price as of the order date.",
          },
          {
            id: "c",
            text: "The report is correct as long as the products table is in third normal form.",
          },
          {
            id: "d",
            text: "Using the current price is correct; historical prices are a denormalisation that should be removed.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. A join to products reads the current row, so the February line is restated at 29,990 cents and revenue is overstated by 5,000 cents per coat. The price paid is a fact about the order line and must be captured in order_items.unit_price_cents when the order is placed.",
          concept:
            "Capturing the unit price at purchase time is deliberate historical duplication, not a normalisation error. The current catalogue price and the price paid are two different facts with different lifetimes.",
          production:
            "Finance, tax, and dispute handling all depend on immutable order history. Changing a catalogue price or product name must never mutate past orders; snapshots on the order line keep receipts reproducible.",
          interview:
            "Say the rule out loud: current facts live with the entity, historical facts live with the event. Then note the write cost: the snapshot is written once and never updated.",
          options: {
            a: "Correct. Joining to the current product price rewrites history; the snapshot on order_items keeps February at 24,990 cents.",
            b: "Incorrect. A plain SQL join has no concept of 'price at order date' unless you store it or keep a full price-history table and join on time ranges.",
            c: "Incorrect. Normal forms do not preserve history; the current price lives in products precisely because there is one current price per product.",
            d: "Incorrect. Removing historical prices makes accurate reporting and refunds impossible; deliberate history is a valid reason to store the same attribute on an event row.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m07-l01-q2",
        lessonId: "m07-l01",
        conceptId: "m07-c2",
        type: "multi",
        prompt: "Which statements about normalisation, relationships, and denormalisation are correct? Select all that apply.",
        options: [
          {
            id: "a",
            text: "A repeating group such as item_1, item_2, item_3 columns satisfies first normal form as long as all the columns have the same data type.",
          },
          {
            id: "b",
            text: "Keeping category_name on every order_items row can cause an update anomaly when a category is renamed.",
          },
          {
            id: "c",
            text: "A junction table such as order_items resolves a many-to-many relationship and can carry attributes of the relationship, such as quantity and unit price.",
          },
          {
            id: "d",
            text: "Denormalisation removes the need for database constraints because the application keeps every copy in sync.",
          },
        ],
        correct: ["b", "c"],
        explanation: {
          correct:
            "b and c are correct. Duplicating category_name across order lines means a rename must update every copy or leave inconsistent data. order_items is a junction table that carries attributes of the relationship itself (quantity, price, line number). For reference, third normal form requires non-key attributes to depend on the key, the whole key, and nothing but the key.",
          concept:
            "1NF removes repeating groups; 2NF and 3NF remove partial and transitive dependencies; junction tables model many-to-many relationships; denormalisation adds copies rather than removing the need for constraints.",
          production:
            "Every denormalised copy is a promise that every write path will update it. That is why copies are kept few, documented, and ideally backed by reconciliation jobs or database-enforced derivation.",
          interview:
            "Be precise about what 1NF forbids: repeating groups of columns or multi-valued cells. Same data type across item_1 and item_2 does not make them atomic or make querying them sane.",
          options: {
            a: "Incorrect. item_1, item_2, item_3 are repeating groups and violate 1NF regardless of data type; they also bake an item limit into the schema.",
            b: "Correct. A category rename would need to update every order_items row carrying that name, and any missed row leaves stale data.",
            c: "Correct. In a many-to-many relationship the relationship itself can have attributes; quantity and unit price belong to the order-product pairing.",
            d: "Incorrect. Denormalisation increases the need for careful writes, reconciliation, and constraints; copies can drift wherever constraints do not reach.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m07-l01-q3",
        lessonId: "m07-l01",
        conceptId: "m07-c3",
        type: "scenario",
        prompt: "Which approach would have avoided the outage?",
        scenario:
          "During a rolling deploy, both version A and version B of the orders service are running. A database migration renames customers.full_name to first_name and drops full_name in one statement. Version A immediately starts throwing 'column full_name does not exist' errors, and the deploy is rolled back.",
        options: [
          {
            id: "a",
            text: "Expand and contract: add first_name while full_name stays, dual-write and backfill, switch reads, and drop full_name in a later release after version A is gone.",
          },
          {
            id: "b",
            text: "Run the rename inside one transaction so version A's queries wait until the rename is finished.",
          },
          {
            id: "c",
            text: "Add an index on full_name before renaming it so version A keeps working.",
          },
          {
            id: "d",
            text: "Take a backup before the migration and restore it if version A throws errors.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. During a rolling deploy, old and new code share one schema. Expand/contract keeps both versions working at every step: the old column exists until no running code reads it. Restoring a backup (option d) may recover data but still leaves old and new code needing different schemas; it is not a migration strategy.",
          concept:
            "Schemas evolve backward compatibly: add before you remove, dual-write while both shapes exist, and contract only after all readers have moved.",
          production:
            "Treat each migration as paired with a code release. Expand, migrate, switch, then contract over separate deploys, and test the migration against a production-sized copy while watching locks and replication lag.",
          interview:
            "Mentioning 'old and new code run at the same time during rolling deploys' is the key insight. Then outline the four steps and how you would verify the backfill before switching reads.",
          options: {
            a: "Correct. Each step is compatible with the code still running, and the old column is dropped only after the last reader is gone.",
            b: "Incorrect. Version A still queries full_name after the rename commits; serialising DDL and queries does not make the old name exist.",
            c: "Incorrect. An index on a dropped column cannot help; the query fails at name resolution, not because of a missing index.",
            d: "Incorrect. Restoring a backup rolls back data and still leaves two code versions expecting different schemas; a planned expand/contract avoids the outage entirely.",
          },
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m07-l01-q4",
        lessonId: "m07-l01",
        conceptId: "m07-c1",
        type: "short",
        prompt:
          "For a marketplace, explain why the orders table should use a surrogate primary key plus a separate unique order number rather than using the order number as the primary key. Then name three constraints for order_items(order_id, line_no, product_id, quantity, unit_price_cents) and the invariant each protects.",
        rubric: [
          {
            id: "surrogate-rationale",
            label: "Explains the surrogate primary key: stable, never changes, compact or opaque for foreign keys and indexes",
            keywords: [
              ["surrogate", "uuid", "bigint", "identity", "generated", "auto-increment", "auto increment"],
              ["stable", "never change", "never changes", "does not change", "opaque", "compact", "foreign key", "fk", "reference", "index", "small", "meaningless"],
            ],
          },
          {
            id: "order-number-rationale",
            label: "Explains the order number as a human-facing identifier: unique, but changeable, mistyped by users, or capable of leaking volume",
            keywords: [
              ["order number", "order_number", "human", "customer", "support", "unique"],
              ["change","changes","changed","recycl","mistyp","mistyped","typo","typing","user","users","expose","exposes","leak","leaks","enumerat","guess","volume","sequential","business"],
            ],
          },
          {
            id: "three-constraints",
            label: "Names three constraints with the invariants they protect (primary key, foreign keys, CHECK constraints, NOT NULL)",
            keywords: [
              ["primary key", "unique", "unique (order_id, line_no)", "order_id, line_no"],
              ["foreign key", "references", "reference"],
              ["check", "not null", "quantity > 0", "quantity >= 1", "unit_price_cents >= 0", "price >= 0", "price > 0"],
            ],
          },
          {
            id: "database-enforced",
            label: "Connects constraints to guarantees enforced for every writer, not just one application path",
            keywords: [["enforce", "database", "any writer", "every writer", "application", "guarantee", "invariant", "cannot", "invalid", "bug", "script", "all writers"]],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "A surrogate key such as an identity bigint or UUID has no business meaning, never changes, and is compact and safe for foreign keys. The order number is still valuable to customers and support, so it gets a UNIQUE constraint, but it should not be the primary key: customers mistype it, businesses sometimes recycle or reformat numbers, sequential numbers leak order volume, and changing a business identifier would ripple through every foreign key. For order_items, a composite primary key or UNIQUE (order_id, line_no) guarantees each line is unique within an order; foreign keys to orders and products guarantee the line references real rows; CHECK (quantity > 0) rejects zero or negative quantities; CHECK (unit_price_cents >= 0) rejects negative prices; NOT NULL on every required column stops missing facts. The point of putting them in the database is that constraints hold for every writer — services, scripts, admin tools, and buggy code paths — not just the one code path that remembers to validate.",
          concept:
            "Keys identify and constraints forbid invalid states. Surrogate keys give stable identity; natural keys from the business become UNIQUE attributes; foreign keys and CHECK constraints encode the invariants of relationships.",
          production:
            "Choose ON DELETE behaviour deliberately: RESTRICT or NO ACTION for orders that have financial records, CASCADE only for child rows with no independent meaning. A CHECK constraint that fails in production is usually catching a real bug or a missing validation earlier in the pipeline.",
          interview:
            "Lead with 'stable identity' and 'human-facing identifier' as two different jobs. Then map each constraint to the invariant it protects rather than listing SQL keywords.",
        },
        difficulty: 3,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a product manager why the marketplace schema stores prices on order lines and separates customers, products, and orders into different tables. Use a concrete example of what goes wrong if you do not, and say when duplicating data for speed is acceptable.",
      audience: "A product manager who has heard the words 'normalisation' and 'denormalisation' but is not a database engineer.",
      rubric: [
        {
          id: "one-place-per-fact",
          label: "Explains that each fact lives in one place (single source of truth) instead of being duplicated",
          keywords: [["one place", "single source", "once", "duplicat", "copy", "copies", "redundan", "repeat", "separate"]],
        },
        {
          id: "concrete-anomaly",
          label: "Gives a concrete anomaly: a rename/email update touching many rows or leaving stale copies, or a fact that cannot be recorded alone",
          keywords: [["category","email","rename","miss","missed","missing","half","cannot","record","delete","deleting","deleted","lose","inconsisten","stale","48,000","48000","timeout","old"]],
        },
        {
          id: "price-is-history",
          label: "Explains the captured price as a historical fact about the purchase, not the product's current price",
          keywords: [
            ["price","prices","pricing","unit_price","unit price","amount","amounts"],
            ["history", "historical", "at purchase", "at the time", "paid", "charged", "purchase", "receipt", "snapshot", "order date", "what the customer"],
          ],
        },
        {
          id: "tradeoff",
          label: "Names a trade-off or when duplicating data is acceptable (measured read benefit, maintained copies, reconciliation)",
          keywords: [["trade-off", "tradeoff", "trade off", "cost", "write", "complex", "performance", "read", "reconcil", "materiali", "drift", "measured", "speed", "faster"]],
        },
      ],
      sampleAnswer:
        "Each fact should live in one place. A customer's email belongs to the customer, a product's name and category belong to the product, and an order just says which customer bought which products. If we copy the customer's email and the category name onto every order, then when marketing renames a category or a customer changes their email, we have to find and update thousands of rows — and if we miss some, the system disagrees with itself. That is an update anomaly, and it is what caused the one-table marketplace's failed 48,000-row rename.\n\nPrices are the interesting exception. The product's current price belongs to the product and changes over time. But the price a customer paid is a fact about that purchase, so we store it on the order line the moment the order is placed. If we did not, then a price change would quietly rewrite last quarter's revenue, and refunds or receipts would show the wrong amount. That is not duplication for convenience; it is history.\n\nDuplicating data for speed is sometimes worth it — for example, keeping a cached order total if order pages are measured slow — but then every write has to keep the copy in sync, and we need a reconciliation check to catch drift. So the default is one fact in one place, plus deliberate snapshots where the business needs to remember what was true at a point in time.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Entities, keys, and constraints encode the domain: surrogate primary keys give stable identity, unique natural keys serve humans, and foreign keys plus CHECK constraints enforce invariants for every writer.",
        "Model cardinality explicitly — a junction table such as order_items resolves many-to-many relationships and carries attributes that belong to the relationship itself.",
        "Normalisation (1NF–3NF) removes repeating groups and duplicated facts that cause update, insert, and delete anomalies; capturing the price paid on order_items is deliberate history, not a mistake.",
        "Denormalise only for measured read benefit, and evolve schemas with expand/contract migrations that stay compatible with code running during rolling deploys.",
      ],
      interviewLine:
        "I normalise facts so each lives in one place, capture historical facts like price paid on the event row, and denormalise only when a measured read path justifies the write and consistency cost — with migrations done as expand/contract.",
      furtherReading: [
        {
          title: "PostgreSQL Documentation: Constraints",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "PostgreSQL Documentation: ALTER TABLE",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/sql-altertable.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "ParallelChange (Expand/Collapse)",
          publisher: "martinfowler.com",
          url: "https://martinfowler.com/bliki/ParallelChange.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m08-l01",
    moduleId: "m08",
    position: 1,
    title: "Indexing and Query Performance",
    objective:
      "Explain how B-tree and composite indexes serve queries, read a query plan, and fix slow endpoints caused by missing indexes, N+1 queries, or connection exhaustion.",
    estimatedMinutes: 40,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m08-c1",
        moduleId: "m08",
        lessonId: "m08-l01",
        name: "B-trees: sorted lookups, not magic",
        summary:
          "A B-tree index keeps key values sorted so the database can jump to matching rows, ranges, and ordered results — at the cost of storage and write maintenance.",
        keyIdeas: [
          "An index is an auxiliary structure that maps column values to row locations; the table (heap) remains the source of truth.",
          "A B-tree keeps keys sorted in a balanced tree of pages, so equality, range checks (>, <, BETWEEN), ordered retrieval (ORDER BY), and anchored prefix matches such as LIKE 'abc%' (when the column's collation and operator class support it) can be answered in a few page reads instead of scanning every row.",
          "Without a usable index the database performs a sequential (full table) scan, reading every row. For a selective predicate on a large table that is far more work than a few index and heap page reads.",
          "Indexes are not free: every INSERT, every UPDATE of an indexed column, and every DELETE must maintain each affected index, and every index consumes storage and cache memory.",
          "B-tree is the default index type for good reason, but other types exist for other problems: hash indexes for equality, GIN for arrays, JSONB, and full-text search, GiST for geometric and range data, and BRIN for very large naturally ordered tables.",
          "The planner is cost-based. It may ignore an index when the predicate is not selective (matching a large share of rows), statistics are stale, a function or leading wildcard hides the column, or a scan is estimated to be cheaper.",
        ],
        recall: {
          prompt:
            "What kinds of query can a B-tree index accelerate, why does the planner sometimes choose a full table scan even when an index exists, and what does an index cost?",
          rubric: [
            {
              id: "btree-queries",
              label: "Names equality, range, and/or ordered queries that a B-tree accelerates",
              keywords: [["equality", "=", "exact", "range", "between", "order by", "sort", "prefix", "greater", "less", "min", "max"]],
            },
            {
              id: "sorted-structure",
              label: "Explains that the sorted structure lets the database jump to matching keys instead of scanning all rows",
              keywords: [["sorted","ordered","tree","trees","jump","jumps","jumping","seek","log","page","pages","balanced"]],
            },
            {
              id: "planner-ignores-index",
              label: "Gives a valid reason the planner ignores an index: low selectivity, small table, function on column, leading wildcard, stale statistics, or cost estimate",
              keywords: [["selectiv","many rows","large fraction","most rows","large share","small table","function","wildcard","stale","statistic","cost","cheaper","scan","scans","scanning","scanned"]],
            },
            {
              id: "index-cost",
              label: "Mentions that indexes cost write maintenance, storage, or memory",
              keywords: [["write","writes","insert","inserts","inserting","update","updates","updating","delete","deletes","deleting","maintain","maintained","maintenance","storage","disk","memory","cache","caches","cached","caching","space"]],
            },
            {
              id: "other-index-types",
              label: "Mentions at least one non-B-tree index type and what it is for",
              keywords: [["hash", "gin", "gist", "brin", "full-text", "full text", "jsonb", "array", "spatial", "geometric", "equality"]],
            },
          ],
        },
      },
      {
        id: "m08-c2",
        moduleId: "m08",
        lessonId: "m08-l01",
        name: "Composite and covering indexes",
        summary:
          "In a composite index, column order decides which queries it can serve; a covering index avoids heap fetches by carrying the columns a query needs.",
        keyIdeas: [
          "A composite index on (a, b, c) is sorted by a, then by b within equal a, then by c within equal a and b.",
          "Leftmost prefix rule: the index seeks efficiently on a leading prefix of its columns — (a), (a, b), (a, b, c) — while a query filtering only on b or c cannot use it as a search key.",
          "Put equality predicates first and the range or ORDER BY column after them. A range condition on b generally stops the index from seeking on later columns, although they can still be checked as filters.",
          "One composite index designed around the real query often beats several single-column indexes: equality on the leading columns plus ordering on the last lets WHERE, ORDER BY, and LIMIT finish in one pass.",
          "A covering index includes every column the query needs (as key columns or non-key INCLUDE columns), enabling an index-only scan that skips the table heap; the price is a wider index, more storage, and more write work.",
          "Every index on a write-heavy table taxes every write. Keep indexes justified by measured query patterns, and drop redundant or unused ones.",
        ],
        recall: {
          prompt:
            "For an index on orders(customer_id, status, created_at), which queries can use it efficiently, what is a covering index, and what does each extra index cost?",
          rubric: [
            {
              id: "leftmost-prefix",
              label: "Explains the leftmost prefix: efficient for customer_id, customer_id + status, all three; not for status or created_at alone",
              keywords: [
                ["customer_id", "customer id", "leftmost", "prefix", "leading"],
                ["status", "created_at", "first column", "prefix"],
              ],
            },
            {
              id: "column-order",
              label: "Explains column ordering: equality columns first, range or sort column after them",
              keywords: [["equality", "equal", "="], ["range","order by","sort","sorts","sorting","sorted","created_at"]],
            },
            {
              id: "covering-index",
              label: "Defines a covering index / index-only scan: contains all needed columns and avoids heap or table lookups",
              keywords: [["covering","cover","covers","include","includes","including","index-only","index only","index-only scan"], ["heap","table lookup","fetch","fetches","fetching","avoid","avoids","avoiding","read the table","row lookup","skip the table"]],
            },
            {
              id: "index-cost",
              label: "Names the cost: wider index, more storage, slower writes",
              keywords: [["write","writes","insert","inserts","update","updates","storage","size","wider","larger","cost","costs","maintain","maintained","maintenance","memory"]],
            },
          ],
        },
      },
      {
        id: "m08-c3",
        moduleId: "m08",
        lessonId: "m08-l01",
        name: "Reading query plans and spotting N+1",
        summary:
          "EXPLAIN shows what the database actually plans to do; N+1 queries and exhausted connection pools are application-level performance bugs that look like database problems.",
        keyIdeas: [
          "EXPLAIN shows the chosen plan with estimated costs and row counts. EXPLAIN ANALYZE executes the statement and adds actual rows, time, and loops — use it on a test copy, or inside a rolled-back transaction when testing writes.",
          "Look for the expensive node: a Seq Scan on a large table with a selective filter, a nested loop with a huge actual row count, a large gap between estimated and actual rows from stale statistics or correlated columns, or a large 'Rows Removed by Filter'.",
          "Plan nodes are evidence, not verdicts: Bitmap Heap Scan, Index Only Scan, Hash Join, and Merge Join all have legitimate uses. Read costs and actual row counts, not just node names.",
          "N+1 queries: the ORM loads N parent rows, then issues one query per parent for its children — 1 + N round trips where a JOIN, an IN list, or a batched dataloader needs two. The symptom grows with page size.",
          "Connection pools cap concurrent database connections per application process. When a pool is exhausted, requests queue for a connection and then time out, so keep transactions short, never hold a connection while waiting on an external service, and keep total pools across all instances below what the database can serve. A pooler such as PgBouncer can multiplex many clients onto fewer server connections.",
        ],
        recall: {
          prompt:
            "What is an N+1 query, how would you detect it, and why can a bigger connection pool make an overloaded database worse?",
          rubric: [
            {
              id: "n-plus-one-definition",
              label: "Defines N+1: one query for a list plus one per row for related data, fixed with JOIN, IN, or batching",
              keywords: [
                ["one query","1 + n","1+n","1 n","per row","per parent","each row","every row","n queries","loop","loops","one per"],
                ["join","joins","in list","batch","batched","batching","batches","dataloader","eager","prefetch","two queries","single query"],
              ],
            },
            {
              id: "n-plus-one-detection",
              label: "Detects it with query logs, APM/tracing, request query counts, or the query plan",
              keywords: [["log","logs","logging","tracing","trace","apm","monitor","monitoring","count","counts","counting","query count","metric","metrics","observ","measure","explain"]],
            },
            {
              id: "pool-exhaustion",
              label: "Explains pool exhaustion: requests wait for a connection and time out, and more connections can increase contention on the database",
              keywords: [
                ["pool","pools","connection","connections"],
                ["wait","waits","waiting","queue","queued","queuing","timeout","timeouts","exhaust","exhausted","exhaustion","contention","overload","cpu","context switch","thrash","memory"],
              ],
            },
            {
              id: "connection-discipline",
              label: "Mentions short transactions, releasing connections before network calls, or a pooler",
              keywords: [["short transaction","short transactions","short-lived","release","releases","releasing","released","hold","holds","holding","held","external","http","network","pgbouncer","pooler","checkout","check out"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m06-l01", "m07-l01"],
    problem: {
      title: "The 2.4-Second Order History",
      scenario:
        "An order-history endpoint runs SELECT id, total_cents, created_at FROM orders WHERE customer_id = $1 AND status = 'shipped' ORDER BY created_at DESC LIMIT 20. The orders table has 8 million rows and only its primary key index. On a cold cache the query takes about 2.4 seconds. The ORM then loads line items for each of the 20 returned orders with 20 separate queries, and the endpoint keeps its database connection checked out while calling a shipping API to decorate each order. During a flash sale, p99 reaches 9 seconds and the pool reports requests waiting for connections. The team proposes 'add an index on every column and double the pool size'.",
      prediction: {
        prompt: "Which fix set addresses the actual bottlenecks?",
        options: [
          {
            id: "a",
            text: "Add a composite B-tree index on (customer_id, status, created_at DESC), fetch line items in one batched query (JOIN or IN), release the connection before the shipping API calls, and size the pool against database capacity.",
          },
          {
            id: "b",
            text: "Add single-column indexes on id, status, customer_id, total_cents, and created_at, and raise the pool from 20 to 200 connections per instance.",
          },
          {
            id: "c",
            text: "Move line-item loading into a loop with a longer statement timeout and cache the shipping API response forever.",
          },
          {
            id: "d",
            text: "Convert status to an enum and set the isolation level to Read Uncommitted.",
          },
        ],
        correctIds: ["a"],
        explanation:
          "a. Three problems stack on one endpoint. The composite index matches equality on customer_id and status plus ordering on created_at, so the database seeks to the right entries and reads 20 rows in order instead of scanning 8 million. The N+1 loop becomes a second batched query. Releasing the connection before external calls stops one slow API from starving the pool, and keeping total connections within database capacity avoids making contention worse. Single-column indexes do not give the ordered access path this query needs, and 200 connections per instance multiplies contention instead of removing it. Read Uncommitted does not exist as a distinct behaviour in PostgreSQL and would not fix query planning.",
      },
    },
    concept: {
      heading: "Indexes, plans, and the round trips around them",
      plain:
        "An index is a sorted map from column values to rows. When a query filters on an indexed column, the database can jump close to the matching entries instead of reading the whole table. Composite indexes extend the idea: they are sorted by several columns in a fixed order, so they match only queries that use a leading prefix of those columns. Indexes are not free — each one must be updated on writes and takes space — and the planner may skip an index when a scan is cheaper. Once the right index exists, the remaining slowness often comes from how the application talks to the database: too many small queries (N+1) and too few or badly held connections.",
      analogy:
        "A B-tree index is the index at the back of a textbook: instead of reading all 600 pages to find 'isolation', you go to the sorted entry and jump to page 412. A composite index is a phone book sorted by last name, then first name, then street: it is excellent for finding 'Nguyen, An' or everyone named Nguyen, but useless for finding everyone on Oak Street. A covering index is like a summary page that already contains every fact you need, so you never turn back to the main text.",
      definition:
        "An index is a data structure that stores a subset of a table's columns in a searchable order together with pointers to the full rows. A B-tree (a B+ tree variant in most relational databases) keeps entries sorted across balanced pages, so equality, range, and ordered queries visit a small number of index pages plus the matching rows. The query planner compares estimated costs of alternative access paths — sequential scan, index scan, index-only scan, bitmap scan, and various join methods — using statistics about data distribution, and picks the cheapest plan it estimates.",
      example: `The order-history query with a composite index:

CREATE INDEX idx_orders_customer_status_created
  ON orders (customer_id, status, created_at DESC);

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total_cents, created_at
FROM orders
WHERE customer_id = 42 AND status = 'shipped'
ORDER BY created_at DESC
LIMIT 20;

The index is sorted by customer_id, then status, then created_at descending. The database seeks to (42, 'shipped'), reads the newest 20 entries in the required order, and stops at LIMIT. Adding INCLUDE (id, total_cents) would let it answer from the index alone (an index-only scan) when the visibility map shows the pages are all-visible, because id is not stored in an ordinary secondary index. Exact node names and numbers differ by database, version, statistics, and cache state, so treat any sample plan as a pattern to recognise, not a fixed output.`,
      blocks: [
        {
          title: "Illustrative cost: scan vs lookup",
          body:
            "Assume orders has 8,000,000 rows of about 120 bytes each (roughly 1 GB) and an index entry takes about 40 bytes. A sequential scan must touch roughly 120,000 8 KB pages. A B-tree over 8 million entries is about three to four levels deep; for a composite index matching 20 rows, an index scan visits about 3–4 index pages plus up to 20 heap pages — roughly 25–40 page visits, or as few as 4–6 with a covering index-only scan — and never filters 8 million rows. That is thousands of times fewer page visits. Real latency depends on cache hit ratio, storage, and visibility, so confirm with EXPLAIN (ANALYZE, BUFFERS) on your own data.",
        },
        {
          title: "Why the planner ignores a perfectly good index",
          body:
            "Common causes: the predicate is not selective (a lone status filter with three values, matching 40% of rows, is cheaper to scan), the table is small enough that a scan is one or two pages, the query wraps the column in a function (WHERE lower(email) = ... needs an expression index), the pattern starts with a wildcard (LIKE '%smith'), implicit casts or mismatched types prevent index use, or statistics are stale after a bulk load (run ANALYZE). Also check that the ORDER BY and LIMIT can actually stop early: if the index does not match the sort order, the planner may prefer a scan and sort for large result sets.",
        },
        {
          title: "N+1 queries and connection pools: the application side",
          body:
            "An ORM that lazily loads associations turns one list query into 1 + N queries; the fix is eager loading with a JOIN or batched IN queries (two round trips), plus a query-count budget in tests and tracing to catch regressions. Connection pools cap concurrency at the database: ten app instances with a pool of 20 can open 200 server connections. Each connection costs memory and scheduling on the database, so 'more connections' often lowers throughput once the database is saturated. Size pools as (database connection budget − headroom for admin, migrations, and replicas) ÷ instances, set a checkout timeout so requests fail fast, release the connection before rendering or calling external APIs, and consider a pooler such as PgBouncer in transaction mode when you have many instances.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "How a composite index answers a filtered, ordered page",
        caption:
          "One well-ordered index turns a table scan plus sort into a short seek, an ordered read, and an early stop at LIMIT.",
        alt:
          "Pipeline: the query arrives; the B-tree seeks to customer_id and status; entries are read in created_at order; rows or covered columns are fetched; the scan stops at 20 rows.",
        steps: [
          {
            label: "Query arrives",
            detail: "WHERE customer_id = 42 AND status = 'shipped' ORDER BY created_at DESC LIMIT 20",
            tone: "neutral",
          },
          {
            label: "B-tree seek",
            detail: "Walk about 3–4 index pages to the first entry for (42, 'shipped')",
            tone: "accent",
          },
          {
            label: "Read in index order",
            detail: "Following entries are already sorted by created_at descending — no sort step",
            tone: "accent",
          },
          {
            label: "Fetch rows or stay covered",
            detail: "Heap lookups for needed columns, or an index-only scan when the index covers the query",
            tone: "neutral",
          },
          {
            label: "Stop at 20",
            detail: "LIMIT ends the scan early; remaining rows for this customer are never read",
            tone: "good",
          },
        ],
      },
    },
    interaction: {
      kind: "database",
      preset: "index",
      title: "Index Lab: Make the Order-History Query Fast",
      description:
        "Use the index workbench to compare a query that matches a composite B-tree index with queries that do not. Change the table size, toggle the index on (customer_id, created_at), and test the customer-recent query against a created_at-only filter and a lower(email) predicate. The numbers are an illustrative teaching model, not a real query plan.",
      objective:
        "For the customer-recent query, confirm that rows examined drop from millions to a few dozen when the index is on; then switch the index off and run the created_at-only and lower(email) queries to see why the index is not used there.",
      config: {
        tab: "index",
        scenario: "Index lookup on a large orders table with a composite B-tree index on (customer_id, created_at)",
      },
    },
    worked: {
      title: "From 3.1 seconds to 120 milliseconds on a support dashboard",
      scenario:
        "A support dashboard loads a customer's most recent 50 orders with line items. p95 is 3.1 seconds and grows linearly with page size. Traces show one query on orders plus 50 near-identical queries on order_items. EXPLAIN ANALYZE on the orders query shows a Seq Scan on 8 million rows with 'Rows Removed by Filter: 7,999,940'. Twelve app instances each run a 20-connection pool (240 server connections), the database's max_connections is 250, and at peak 30% of requests time out waiting for a connection.",
      steps: [
        {
          decision: "Add a composite index on orders(customer_id, created_at DESC) and confirm with EXPLAIN (ANALYZE, BUFFERS) that the plan switches to a bounded Index Scan reading 50 rows.",
          why: "The dashboard filters by one customer and sorts by newest first. One composite index serves both the filter and the ordering, so the query stops after 50 rows instead of scanning 8 million and sorting.",
          tradeoff: "The index adds roughly 300–400 MB at 8 million rows and a small maintenance cost on every order insert and on updates to customer_id or created_at; it is still a clear win over a 3.1-second read.",
        },
        {
          decision: "Replace the 50 line-item queries with one batched query, such as SELECT ... FROM order_items WHERE order_id = ANY($1), and map results to orders in memory.",
          why: "Fifty-one round trips become two. Latency stops growing with page size, and each checked-out connection does far less waiting.",
          tradeoff: "The data-access layer needs a batch loader instead of lazy association access; very large batches must be chunked, and JOIN-based fetching needs care not to multiply rows before LIMIT.",
        },
        {
          decision: "Release the connection as soon as query results are read, then render JSON and call external services. Reduce each instance's pool so total connections stay under the database budget: (250 − about 30 reserved) ÷ 12 ≈ 18, or lower with a pooler.",
          why: "Timeouts come from waiting for a connection, not from query CPU alone. Holding a connection during rendering or network calls shrinks the effective pool, and pushing connections toward max_connections increases contention and risk for admin tasks.",
          tradeoff: "Smaller pools and a checkout timeout move waiting to the application, where it must be handled with timeouts, bounded queues, and load shedding; a pooler adds a component to operate if you choose that route.",
        },
        {
          decision: "Verify under load and add guards: a per-endpoint query-count check in tests, alerts on pool wait time and p95, and a review rule that new indexes name the query they serve.",
          why: "Performance regressions return quietly through new ORM associations and well-meaning indexes. Query-count budgets and pool-wait metrics catch them before customers do.",
          tradeoff: "Tracing, tests, and dashboards cost engineering time, and unused indexes must be reviewed and dropped rather than accumulated.",
        },
      ],
      takeaway:
        "One matching composite index, one batched query, and disciplined connection use often beat a bigger database. Read the plan, count the round trips, and watch pool wait time.",
    },
    practice: {
      title: "Audit a slow 'my bookings' endpoint",
      prompt:
        "A hotel booking API lists a signed-in user's upcoming bookings: SELECT b.id, b.hotel_id, b.check_in, h.name FROM bookings b JOIN hotels h ON h.id = b.hotel_id WHERE b.user_id = $1 AND b.check_in >= CURRENT_DATE ORDER BY b.check_in LIMIT 25. The bookings table has 40 million rows; existing indexes are bookings_pkey(id) and bookings_hotel_id_idx(hotel_id). The endpoint takes 1.8 seconds. The ORM then queries each hotel's photos in a loop (25 queries). Eight app instances each run a 25-connection pool; the database allows 200 connections; during peak, requests wait 400 ms for a connection. Explain step by step how you would diagnose and fix it: which index you would add and why column order matters, what the plan should change from and to, how to remove the N+1, and what you would change about connection usage and pool sizing. State what you would measure to confirm each fix.",
      hints: [
        "Write down the predicates and ordering on bookings: equality on user_id, then a range on check_in that is also the sort key, with LIMIT 25. Which index column order lets one index serve all three?",
        "Think in round trips and checkouts: how many queries run per request, when is the connection held, and how many server connections do eight instances with 25-connection pools open compared with the 200-connection limit?",
        "Name the expected plan nodes before and after, the shape of the batched photo query, a safe pool size with headroom, and the metric that proves each change.",
      ],
      checklist: [
        "Adds a composite index on bookings(user_id, check_in) and explains equality first, then range/sort, with LIMIT stopping the scan early",
        "Predicts the plan change from Seq Scan plus Sort to an Index Scan (or Index Only Scan with INCLUDE hotel_id) with a small number of rows read, verified with EXPLAIN (ANALYZE, BUFFERS)",
        "Replaces the 25 per-hotel photo queries with one batched query or JOIN and notes the total drops to two round trips",
        "Observes that 8 × 25 = 200 equals max_connections, leaving no headroom, and lowers per-instance pool size with a checkout timeout",
        "Releases the connection before rendering and external calls; mentions a pooler as optional and names metrics to verify each fix",
      ],
      modelAnswer:
        "Diagnose first. Run EXPLAIN (ANALYZE, BUFFERS) on the bookings query and check the trace's query count for one request. Expect a Seq Scan over 40 million rows plus a Sort, with almost every row removed by the filter, and about 26 queries per request.\n\nIndex on bookings: add CREATE INDEX idx_bookings_user_checkin ON bookings (user_id, check_in); optionally INCLUDE (hotel_id) so bookings can be answered by an index-only scan and the join to hotels uses its primary key. user_id is an equality predicate, so it comes first; check_in is both a range predicate and the ORDER BY column, so it comes next. The index is sorted by user_id and then check_in, letting the database seek to the user's first upcoming booking and read 25 rows in order. The plan should change from Seq Scan + Sort to an Index Scan (or Index Only Scan + nested-loop primary-key lookups on hotels) touching a handful of index pages plus the matched rows. An index on (check_in, user_id) would not support the user_id seek, and a single-column index on user_id alone would still have to fetch and sort all of a heavy user's bookings.\n\nN+1: replace the per-hotel photo loop with one query such as SELECT hotel_id, url, position FROM hotel_photos WHERE hotel_id = ANY($1) ORDER BY hotel_id, position, or a JOIN/LATERAL that returns a limited set per hotel. Map the rows to hotels in memory. Total round trips drop from about 26 to 2.\n\nConnections: 8 instances × 25 connections = 200, exactly max_connections, leaving nothing for migrations, admin sessions, or monitoring. Set the total budget to leave about 20% headroom — say 160 connections, or 15–18 per instance, with a checkout timeout of a few hundred milliseconds. Check the connection out only for the two queries, release it before rendering JSON or calling any external service, and wrap only database work in a transaction. If instance count grows, add a transaction-mode pooler such as PgBouncer rather than raising max_connections.\n\nVerify and measure: EXPLAIN (ANALYZE, BUFFERS) rows removed, buffers, and actual time before and after; query count per request in tracing or tests; p95/p99 latency under a realistic load test; pool wait time and checkout timeouts; and database CPU. Keep the index only if those numbers improve and the write cost on bookings is acceptable.",
    },
    questions: [
      {
        id: "m08-l01-q1",
        lessonId: "m08-l01",
        conceptId: "m08-c2",
        type: "mcq",
        prompt:
          "With only the composite index orders(customer_id, status, created_at), which query can it serve most efficiently by seeking to a narrow range of entries?",
        options: [
          {
            id: "a",
            text: "SELECT id FROM orders WHERE customer_id = 42 AND status = 'shipped' ORDER BY created_at DESC LIMIT 20",
          },
          {
            id: "b",
            text: "SELECT id FROM orders WHERE status = 'shipped' ORDER BY created_at DESC LIMIT 20",
          },
          {
            id: "c",
            text: "SELECT id FROM orders WHERE created_at >= '2026-01-01'",
          },
          {
            id: "d",
            text: "SELECT id FROM orders WHERE customer_id = 42 OR status = 'shipped'",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. The query supplies equality values for the two leading columns, customer_id and status, and then orders by the next column, created_at, so the index seeks straight to (42, 'shipped') and reads entries in the requested order until LIMIT 20.",
          concept:
            "Leftmost prefix rule: a composite index on (customer_id, status, created_at) can seek efficiently on a leading prefix of its columns. Equality on the leading columns also makes the next column usable for ordering.",
          production:
            "When a query filters on status and sorts by created_at only, the planner may still choose a full scan or a different index; if that query is hot, it needs its own composite index starting with status, not a reordering that breaks the first query.",
          interview:
            "Walk through the sort order of the index: customer_id, then status, then created_at. Show which predicates pin a single value at each level and where the remaining column becomes an ordered range.",
          options: {
            a: "Correct. Equality on customer_id and status pins the leading two columns, and created_at is then read in the requested order.",
            b: "Incorrect. The query has no customer_id predicate, so it cannot use customer_id as the leading seek key and would have to scan the whole index or table.",
            c: "Incorrect. created_at is the third column; without predicates on customer_id and status the index gives no narrow range to seek to.",
            d: "Incorrect. With OR, the index cannot seek both branches at once; a single composite index is not built for that, and the planner will likely scan the table or use different indexes if they exist.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m08-l01-q2",
        lessonId: "m08-l01",
        conceptId: "m08-c1",
        type: "multi",
        prompt: "Which statements about index costs and planner behaviour are accurate? Select all that apply.",
        options: [
          {
            id: "a",
            text: "Every INSERT into a table must update each index on that table, so extra indexes slow writes.",
          },
          {
            id: "b",
            text: "The planner may choose a sequential scan over an index when the predicate matches a large fraction of the rows.",
          },
          {
            id: "c",
            text: "A B-tree index on one column makes ORDER BY on any other column fast, because the index already sorts the table.",
          },
          {
            id: "d",
            text: "B-tree is the only index type relational databases offer; hash, GIN, and BRIN indexes do not exist.",
          },
        ],
        correct: ["a", "b"],
        explanation: {
          correct:
            "a and b are accurate. Indexes are maintained on every write, so each extra one slows INSERT, DELETE, and relevant UPDATE statements. The planner is cost-based and skips an index when a scan looks cheaper, which is common for low-selectivity predicates that match a large share of rows.",
          concept:
            "B-trees accelerate equality, range, and ordering on their own columns. They are not free, not always chosen, and not the only index type: hash, GIN, GiST, and BRIN indexes serve other data and operators.",
          production:
            "Wrapping an indexed column in a function, as in WHERE upper(email) = ..., also stops an ordinary index on email from being used unless you create a matching expression index. When a low-selectivity filter is slow, question the query or the data model before adding an index.",
          interview:
            "This separates people who memorised 'add an index' from people who know what the planner weighs: selectivity, write cost, sargability, and alternative index types.",
          options: {
            a: "Correct. Each index is a separate structure that must be kept consistent on INSERT, on DELETE, and on UPDATEs of indexed columns.",
            b: "Correct. When many rows qualify, reading them through an index can cost more random page visits than scanning the table sequentially, so the planner picks the scan.",
            c: "Incorrect. An index is sorted by its own key columns; a B-tree on one column does not provide ordering by a different column, so the query still needs a sort or a matching index.",
            d: "Incorrect. PostgreSQL, MySQL, and other relational databases offer multiple index types, including hash, GIN, GiST, BRIN, and full-text indexes, suited to different data and operators.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m08-l01-q3",
        lessonId: "m08-l01",
        conceptId: "m08-c3",
        type: "scenario",
        prompt: "Which diagnosis and fix is strongest?",
        scenario:
          "After a release, an endpoint that lists 30 projects and their owners issues 31 queries where it previously issued 1. Database CPU is only 35%, but during peak traffic requests time out waiting for a connection from each instance's pool. The ORM was changed to load owners lazily for each project.",
        options: [
          {
            id: "a",
            text: "N+1 queries multiply round trips and hold connections longer; fetch owners in one batched query or JOIN, and release the connection as soon as data is loaded.",
          },
          {
            id: "b",
            text: "CPU is only 35%, so the database is not the problem; raise every instance's pool to 500 connections.",
          },
          {
            id: "c",
            text: "The cause is missing indexes; add one index on every column of projects and owners.",
          },
          {
            id: "d",
            text: "Set the pool checkout timeout to zero so requests wait indefinitely instead of timing out.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. Thirty-one queries per request take 31 times the round trips and keep each connection busy far longer, so incoming requests queue for a connection even though the database CPU is not saturated. Batching owners into one query (or a JOIN) cuts the work per request and frees connections quickly.",
          concept:
            "N+1 queries are an application-side access-path bug: 1 + N round trips where two queries suffice. Pool exhaustion shows up as checkout wait time, not necessarily as high database CPU.",
          production:
            "Raise the pool only after reducing work per request, and keep total connections across instances within database capacity. A zero timeout turns a fast failure into an outage by letting requests pile up indefinitely.",
          interview:
            "Connect the symptom (waiting for a connection with low CPU) to connection occupancy time. Then fix the per-request query count before touching pool size, and verify with query counts per request and pool wait-time metrics.",
          options: {
            a: "Correct. The regression is 31 queries per request; batching owners removes the N+1 and shortens connection occupancy, addressing the pool wait.",
            b: "Incorrect. Massive pools increase contention and memory use on the database while leaving the 31-query-per-request problem untouched.",
            c: "Incorrect. Missing indexes would show up as slow individual queries or high CPU or I/O; here the count of queries is the regression, and indexing every column would slow writes.",
            d: "Incorrect. Waiting forever does not create connections; it converts timeouts into hanging requests and resource exhaustion.",
          },
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m08-l01-q4",
        lessonId: "m08-l01",
        conceptId: "m08-c2",
        type: "short",
        prompt:
          "Your teammate says: 'We added an index on every column of the orders table, so one of them is bound to be used.' Explain why this is poor practice, and describe how you would choose the right index for a query that filters on customer_id and status and sorts by created_at, then confirm and maintain that choice.",
        rubric: [
          {
            id: "write-storage-cost",
            label: "Write cost: every index is maintained on inserts, updates, and deletes and consumes storage and cache memory",
            keywords: [
              ["write", "insert", "update", "delete", "maintain"],
              ["storage", "disk", "space", "memory", "cache", "bloat", "slow"],
            ],
          },
          {
            id: "single-column-limits",
            label: "Explains that the planner uses few indexes per access path, single-column indexes do not provide the combined filter and ordering, and scans may still win",
            keywords: [
              ["single-column", "single column", "one index", "planner", "combine", "order", "sort", "scan", "choose", "composite", "multi-column", "multicolumn"],
            ],
          },
          {
            id: "composite-design",
            label: "Recommends a composite index on (customer_id, status, created_at) with equality columns first and the sort column last",
            keywords: [
              ["composite","composites","multi-column","multicolumn","combined","index on","indexes on"],
              ["customer_id", "customer id"],
              ["created_at","order","orders","ordered","ordering","sort","sorts","sorting","sorted"],
            ],
          },
          {
            id: "verify-and-prune",
            label: "Verifies with EXPLAIN / EXPLAIN ANALYZE and drops unused or redundant indexes",
            keywords: [
              ["explain","explains","explaining","plan","plans","analyze","analyse","measure","measured","measuring"],
              ["drop","drops","dropping","remove","removes","removing","unused","redundant","review","prune","pruning","delete","deletes","deleting"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "An index is not free: each one must be updated on every insert, delete, and relevant update, and each consumes disk and cache memory. Indexing every column multiplies write work and storage while leaving the planner to pick, usually, one access path. Single-column indexes on customer_id, status, and created_at individually do not give the combined access the query needs: the database can seek on customer_id, but then has to fetch and filter status and sort by created_at, or combine indexes with extra work. The right index is composite: (customer_id, status, created_at DESC). Equality predicates on customer_id and status come first, then the ordering column created_at, so the database seeks to the matching customer and status and reads rows in the required order until LIMIT stops it. Confirm the plan with EXPLAIN (ANALYZE, BUFFERS) before and after, drop indexes that no query uses, and avoid adding a second index with the same leading columns.",
          concept:
            "Composite index column order encodes the query: equality columns first, range or sort column last; and each index levies a write and storage tax.",
          production:
            "Review index usage periodically from database statistics (such as pg_stat_user_indexes in PostgreSQL) and drop unused indexes after confirming no reporting job depends on them. Every index should have a named query it protects.",
          interview:
            "Show the reasoning: list the predicates, mark which are equality, identify the ordering, and design one index that serves the whole access path. Then mention write cost and plan verification so the answer is balanced.",
        },
        difficulty: 3,
        position: 4,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a backend teammate why an index on (customer_id, status, created_at) speeds up one orders query but not another, and why adding indexes slows writes. Include how you would confirm the index is actually used.",
      audience: "A backend developer who has used an ORM but never read a query plan.",
      rubric: [
        {
          id: "sorted-leftmost",
          label: "Explains the sorted index structure and the leftmost prefix using the concrete column order",
          keywords: [
            ["sorted", "ordered", "tree", "seek", "jump", "page"],
            ["leftmost", "prefix", "leading", "first column", "customer_id", "order"],
          ],
        },
        {
          id: "counterexample",
          label: "Gives an example query the index cannot serve efficiently, such as one leading with status or created_at",
          keywords: [
            ["status", "created_at"],
            ["cannot","can't","not","won't","skip","skips","skipping","scan","scans","scanning","scanned","full table","sequential"],
          ],
        },
        {
          id: "write-cost",
          label: "Explains the write and storage cost of every index",
          keywords: [
            ["insert","inserts","inserting","update","updates","updating","delete","deletes","deleting","write","writes","writing"],
            ["maintain","maintains","maintained","maintenance","cost","costs","slow","slows","slowing","storage","space","disk","memory"],
          ],
        },
        {
          id: "confirm-with-explain",
          label: "Describes confirming usage with EXPLAIN / EXPLAIN ANALYZE and checking the plan and row counts",
          keywords: [
            ["explain","explains","explaining","explained","analyze","analyse","plan","plans"],
            ["index scan","index scans","index only","index-only","index-only scan","seq scan","seq scans","rows","buffers","actual"],
          ],
        },
      ],
      sampleAnswer:
        "Think of the index as a phone book sorted by customer_id, then status, then created_at. A query that gives an exact customer_id and status, and then asks for results in created_at order, can jump straight to that customer's shipped orders and read the newest ones first until LIMIT is satisfied. A query that asks for all shipped orders by created_at, with no customer_id, cannot use the phone book that way, because the first sort key is customer_id: it would have to read almost every entry, so the database usually just scans the table instead. Same index, very different usefulness, because the columns are used left to right.\n\nEvery index is also a second copy of data that has to be kept up to date. Each insert, each delete, and each update to an indexed column has to modify every affected index, and each index takes disk space and cache memory. So more indexes mean slower writes and a larger database, which is why we design indexes for real queries rather than indexing every column.\n\nTo confirm an index is used, run EXPLAIN ANALYZE on the real query, ideally with realistic data, and read the plan: look for an Index Scan or Index Only Scan using the index, compare estimated and actual rows, and check how many rows or buffers were touched. If the plan still shows a sequential scan, ask whether the predicate is selective enough, whether the index matches the ORDER BY, and whether a function or type mismatch is hiding the column.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "A B-tree index keeps keys sorted so equality, range, and ordered queries can seek and stop early; it costs storage and write maintenance, and the planner may still prefer a scan when the predicate is not selective.",
        "Composite index order matters: equality columns first, then range or sort; the leftmost prefix rule decides which queries an index can serve.",
        "Covering indexes enable index-only scans at the cost of a wider index; other index types (hash, GIN, GiST, BRIN) exist for other data and operators.",
        "Fix slow endpoints end to end: read EXPLAIN ANALYZE, remove N+1 round trips with JOIN or batched queries, and keep connection pools small, short-lived, and within database capacity.",
      ],
      interviewLine:
        "I design composite indexes around the query's equality predicates and sort order, verify the plan with EXPLAIN ANALYZE, and treat N+1 queries and pool exhaustion as the application-side performance bugs they are.",
      furtherReading: [
        {
          title: "PostgreSQL Documentation: Indexes",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/indexes.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "PostgreSQL Documentation: Multicolumn Indexes",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/indexes-multicolumn.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "PostgreSQL Documentation: Using EXPLAIN",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/using-explain.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m09-l01",
    moduleId: "m09",
    position: 1,
    title: "Transactions and Concurrency",
    objective:
      "Use ACID transactions, isolation levels, locking, and retries to keep invariants true when concurrent requests collide — and explain what each isolation level does and does not prevent.",
    estimatedMinutes: 45,
    difficulty: "advanced",
    kind: "standard",
    concepts: [
      {
        id: "m09-c1",
        moduleId: "m09",
        lessonId: "m09-l01",
        name: "ACID and the anomalies of concurrency",
        summary:
          "A transaction makes a group of writes atomic and durable; isolation is what stops concurrent transactions from observing or corrupting each other's half-finished work.",
        keyIdeas: [
          "Atomicity: all writes in a transaction commit or none do. Consistency: the transaction moves the database between valid states, as defined by constraints and application invariants. Isolation: concurrent transactions do not observe each other's uncommitted work. Durability: committed changes survive crashes.",
          "A lost update happens when two transactions read the same value and both write derived values. Two withdrawals of 6,000 cents from a 10,000-cent wallet both read 10,000 and both write 4,000: 12,000 cents leaves, but the balance drops by only 6,000 and 6,000 cents is created.",
          "A dirty read observes uncommitted data. A non-repeatable read sees a row change between two reads in the same transaction. A phantom read sees new rows appear when a query is re-run.",
          "Write skew: two transactions read overlapping data, make disjoint writes that are each valid on their own, and together break an invariant — for example, two doctors each go off call because each sees the other still on call.",
          "Application-level read-modify-write is the usual source of lost updates. The database only protects what runs inside a transaction and takes locks, checks versions, or detects conflicts; business invariants still need constraints or careful transaction logic.",
        ],
        recall: {
          prompt:
            "Define lost update, write skew, dirty read, non-repeatable read, and phantom read, and explain what ACID does and does not guarantee for application invariants.",
          rubric: [
            {
              id: "lost-update",
              label: "Defines lost update: two transactions overwrite based on the same stale read",
              keywords: [["lost update", "overwrite", "both read", "stale", "same value", "read-modify-write", "read modify write", "same balance"]],
            },
            {
              id: "write-skew",
              label: "Defines write skew: disjoint writes from overlapping reads break an invariant",
              keywords: [["write skew", "disjoint", "different rows", "each", "invariant", "doctor", "on call", "on-call", "together"]],
            },
            {
              id: "read-phenomena",
              label: "Correctly defines at least two of dirty read, non-repeatable read, and phantom read",
              keywords: [["dirty", "uncommitted"], ["non-repeatable", "nonrepeatable", "non repeatable", "changes between", "changes after"], ["phantom", "new rows", "re-run", "rerun", "reappear"]],
            },
            {
              id: "acid-letters",
              label: "Explains atomicity, isolation, and durability accurately",
              keywords: [["atomic", "all or nothing", "commit or none", "all-or-nothing"], ["durab","crash","crashes","survive","survives"], ["isolation", "concurrent", "uncommitted"]],
            },
            {
              id: "invariants-not-automatic",
              label: "Notes that invariants still depend on constraints or correct transaction logic, not on ACID alone",
              keywords: [["invariant", "business", "application", "constraint", "logic", "not enough", "does not guarantee", "doesn't guarantee", "responsibility"]],
            },
          ],
        },
      },
      {
        id: "m09-c2",
        moduleId: "m09",
        lessonId: "m09-l01",
        name: "Isolation levels are a per-database contract",
        summary:
          "Read Committed, Repeatable Read, and Serializable trade concurrency for protection, and the same name can behave differently across PostgreSQL, MySQL, and other engines.",
        keyIdeas: [
          "Read Committed (the default in PostgreSQL, Oracle Database, and SQL Server) lets each statement see a snapshot of data committed before that statement began. Two reads in one transaction can see different values, and read-then-write logic can still lose updates.",
          "Repeatable Read: in PostgreSQL, a transaction sees one snapshot taken at its first query and aborts if it tries to update a row changed by another committed transaction. In MySQL InnoDB, the default REPEATABLE READ uses a consistent snapshot for plain reads while locking reads and writes use next-key locks. Never assume identical behaviour from the name alone.",
          "Serializable is the strongest level: outcomes must equal some serial order. PostgreSQL uses Serializable Snapshot Isolation (SSI), running transactions optimistically and aborting one with a serialization failure when dangerous dependencies form, so the application must retry.",
          "Write skew can occur under snapshot-based Repeatable Read: two transactions read overlapping rows, write different rows, and neither sees a direct conflict on the same row. PostgreSQL's Repeatable Read allows this; its Serializable level is designed to detect such cycles, and explicit locking can also prevent them.",
          "MySQL InnoDB's locking reads (SELECT ... FOR UPDATE, FOR SHARE) take next-key locks under REPEATABLE READ; under READ COMMITTED, gap locking is largely disabled except for foreign-key and duplicate-key checks. Behaviour varies by engine, version, and configuration, so test the database you actually deploy.",
        ],
        recall: {
          prompt:
            "Compare Read Committed, Repeatable Read, and Serializable: what each prevents, and why you must check the specific database's implementation.",
          rubric: [
            {
              id: "read-committed",
              label: "Read Committed: each statement sees data committed before the statement began",
              keywords: [["read committed"], ["statement", "each statement", "per statement", "commit", "snapshot"]],
            },
            {
              id: "repeatable-read",
              label: "Repeatable Read: transaction-level snapshot or equivalent; prevents non-repeatable reads",
              keywords: [["repeatable read"], ["snapshot", "transaction", "repeatable", "non-repeatable", "same snapshot", "one snapshot"]],
            },
            {
              id: "serializable",
              label: "Serializable: strongest level, equivalent to a serial order, and may abort transactions that must be retried",
              keywords: [["serializable"], ["serial","abort","aborts","aborted","retry","retries","retrying","serialization failure","conflict","conflicts"]],
            },
            {
              id: "implementation-differences",
              label: "Notes differences across databases or engines (PostgreSQL MVCC/SSI vs MySQL InnoDB locking) and mentions write skew",
              keywords: [
                ["postgres","mysql","innodb","implementation","implementations","database","databases","engine","engines","differ","varies","vary"],
                ["write skew","lock","locks","locking","locked","ssi","next-key","gap lock","snapshot"],
              ],
            },
          ],
        },
      },
      {
        id: "m09-c3",
        moduleId: "m09",
        lessonId: "m09-l01",
        name: "Locks, atomic updates, deadlocks and idempotency",
        summary:
          "Prevent lost updates with atomic conditional writes or explicit locking, prevent deadlocks with consistent lock ordering and short transactions, and make retries safe with idempotency.",
        keyIdeas: [
          "Simplest correct update: let the database apply the change atomically with a guard: UPDATE wallets SET balance_cents = balance_cents - 6000 WHERE user_id = $1 AND balance_cents >= 6000. The row lock serialises concurrent writers, and zero updated rows means insufficient funds.",
          "Pessimistic locking (SELECT ... FOR UPDATE) reserves rows up front. It is predictable under high contention on the same rows, but locks are held until commit, so keep transactions short and never wait on users or external network calls while holding them.",
          "Optimistic concurrency adds a version column and updates with WHERE id = $1 AND version = $2. Zero rows updated means someone changed the row, so reload and retry. It avoids blocking when conflicts are rare, but wastes work under heavy contention.",
          "A deadlock occurs when transactions hold locks in a cycle: transaction 1 locks account A and waits for B while transaction 2 locks B and waits for A. Databases detect this and abort one transaction (PostgreSQL raises deadlock_detected, SQLSTATE 40P01); the application should retry it.",
          "Reduce deadlocks by acquiring locks in a consistent order (for example, always the lower account id first), keeping transactions short, and using indexes so the database locks the rows it needs rather than many more from a scan.",
          "Retries require idempotency: a timeout does not prove the transaction did not commit, so retrying a charge or transfer needs a client-supplied idempotency key with a unique constraint, or a deduplication table, so the same request executes once. Idempotency complements transactions; it does not replace them.",
          "Serialization failures are normal under Serializable isolation. Wrap the transaction in a bounded retry loop with backoff and jitter, and make the unit of work safe to rerun.",
        ],
        recall: {
          prompt:
            "How can a single SQL statement prevent a lost update on a wallet withdrawal, how do you make retries safe when a transaction times out, and how do you reduce deadlocks?",
          rubric: [
            {
              id: "atomic-conditional-update",
              label: "Shows an atomic conditional UPDATE with a balance guard and a rows-affected check, relying on the row lock",
              keywords: [
                ["update", "set balance", "balance = balance", "balance = balance_cents"],
                ["where","guard","guards","guarded","condition","conditions","rows affected","row count","returning","0 rows","zero rows","no rows"],
              ],
            },
            {
              id: "pessimistic-vs-optimistic",
              label: "Compares pessimistic (FOR UPDATE, blocking, high contention) with optimistic (version column, retry, low contention)",
              keywords: [
                ["for update","pessimistic","lock","locks","locking","locked"],
                ["version", "optimistic", "cas"],
              ],
            },
            {
              id: "deadlocks",
              label: "Explains deadlocks as a wait cycle that the database breaks by aborting a transaction, prevented with lock ordering and short transactions",
              keywords: [
                ["deadlock","deadlocks","cycle","each other","wait","waits","waiting"],
                ["order","orders","ordered","ordering","same order","ascending","lower id","retry","retries","retrying","retried","short"],
              ],
            },
            {
              id: "idempotency",
              label: "Explains idempotency keys or deduplication so retries cannot double-charge",
              keywords: [["idempoten","dedup","unique","request id","request_id","key","keys"]],
            },
            {
              id: "bounded-retry",
              label: "Mentions bounded retry with backoff or jitter for deadlocks or serialization failures",
              keywords: [["retry","retries","retrying","retried","backoff","jitter","limit","limits","bounded","attempts"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m06-l01", "m07-l01"],
    problem: {
      title: "The 6,000-Cent Vanishing Act",
      scenario:
        "A wallet service implements transfers as separate queries: SELECT balance_cents FROM wallets WHERE user_id = $1; check balance >= amount in application code; UPDATE wallets SET balance_cents = $newBalance WHERE user_id = $1; then credit the recipient. Alice has 10,000 cents. Two transfer requests of 6,000 cents each run concurrently. Both SELECTs return 10,000; both checks pass; both UPDATEs write 4,000; both credits add 6,000 to Bob. Each transfer runs in its own database transaction at the default isolation level (Read Committed on PostgreSQL).",
      prediction: {
        prompt: "What is the final state of Alice's wallet, and what is the root cause?",
        options: [
          {
            id: "a",
            text: "Alice's balance is -2,000 cents; the database violated ACID atomicity.",
          },
          {
            id: "b",
            text: "Alice's balance is 4,000 cents, yet 12,000 cents was debited across two successful transfers: a lost update from read-modify-write without a row lock or guard.",
          },
          {
            id: "c",
            text: "Alice's balance is 4,000 cents, and the second transfer should have failed automatically because its UPDATE ran inside a transaction.",
          },
          {
            id: "d",
            text: "Alice's balance is 10,000 cents because the database must roll back one of the two transactions.",
          },
        ],
        correctIds: ["b"],
        explanation:
          "b. Each transaction was atomic, but both read 10,000 before either wrote, so both computed 10,000 − 6,000 = 4,000. The second UPDATE waits for the first transaction's row lock, then writes 4,000 again, overwriting the first write with the same value. Alice loses only 6,000 cents on paper while 12,000 cents was debited and credited, so 6,000 cents is created. Read Committed prevents dirty reads; it does not make a read-then-write sequence in application code atomic. The fix is to let the database perform check and decrement as one guarded UPDATE (or lock the row, or use a version/serializable scheme), not to rely on the transaction boundary alone.",
      },
    },
    concept: {
      heading: "When two requests collide",
      plain:
        "A database transaction groups writes so they happen all-or-nothing and survive a crash. But running each request in a transaction is not enough on its own: if two transactions read the same value before either writes, both can act on stale information. The classic example is a wallet: two withdrawals each read 100.00, each decide 60.00 is affordable, and each write 40.00. The database kept every transaction atomic — it just never knew the two reads and writes were supposed to be one decision. Preventing this means using isolation levels, atomic updates, locks, or version checks, plus retries that are safe to repeat.",
      analogy:
        "Imagine two bank tellers working from paper ledgers. Isolation is the rule about which ledgers a teller may look at before another teller finishes. Read Committed lets a teller read the latest completed entry each time they look; Repeatable Read gives them a photocopy of the ledger from when they started; Serializable makes the head teller reject one transaction if the two tellers' work could not have happened one after the other. Locks are how tellers reserve a ledger page; a deadlock happens when each holds one page and waits for the page the other holds.",
      definition:
        "A transaction is a unit of work whose effects either all commit or all roll back, leaving the database in a consistent state that survives failures. ACID describes atomicity, consistency, isolation, and durability. Isolation levels define which anomalies are possible when transactions run concurrently. Under Read Committed each statement reads committed data as of the statement start; snapshot-based Repeatable Read reads from one snapshot for the whole transaction; Serializable guarantees an outcome equivalent to some serial execution, typically by aborting transactions that create dangerous dependencies so the application can retry.",
      example: `A safe wallet transfer with an atomic guarded debit:

BEGIN;
-- Check and subtract in one statement: the row lock serialises concurrent writers.
UPDATE wallets
   SET balance_cents = balance_cents - 6000
 WHERE user_id = 'alice' AND balance_cents >= 6000;
-- If the UPDATE reports 0 rows, ROLLBACK and return 'insufficient funds'.
UPDATE wallets
   SET balance_cents = balance_cents + 6000
 WHERE user_id = 'bob';
INSERT INTO ledger_entries (transfer_id, account_id, amount_cents)
VALUES ('trace-7f3a', 'alice', -6000), ('trace-7f3a', 'bob', 6000);
COMMIT;

Concurrent trace under PostgreSQL Read Committed: Alice has 10,000 cents.
1. Tx1 runs the guarded debit: Alice's row is locked and becomes 4,000 (uncommitted).
2. Tx2 runs the same guarded debit and waits on the row lock.
3. Tx1 credits Bob and commits.
4. Tx2 wakes, re-checks the WHERE condition against the newly committed row (4,000 >= 6,000 is false), updates 0 rows, and rolls back.
Result: Alice 4,000, Bob +6,000 once. Under PostgreSQL Repeatable Read, Tx2 would instead abort with a serialization failure when it tries to update the changed row; the application retries it, the retry reads 4,000, and it fails with 'insufficient funds'. Either way, the invariant holds.`,
      blocks: [
        {
          title: "Isolation levels at a glance — then check your database",
          body:
            "Read Committed (default in PostgreSQL, Oracle Database, SQL Server): each statement sees data committed before that statement started. Prevents dirty reads; permits non-repeatable reads, phantoms, and lost updates in application read-modify-write code. Repeatable Read: in PostgreSQL, one snapshot per transaction; prevents non-repeatable reads and aborts a transaction that tries to update a row changed since its snapshot, but write skew is still possible. In MySQL InnoDB, REPEATABLE READ is the default: plain SELECTs read from a consistent snapshot, while UPDATE, DELETE, and locking reads use next-key locks that block inserts into scanned ranges. Serializable: PostgreSQL's SSI detects dangerous read/write dependency cycles and aborts one transaction with SQLSTATE 40001; MySQL InnoDB makes plain SELECTs shared-locking like SELECT ... FOR SHARE. Oracle Database offers Read Committed, Serializable, and Read-Only; SQL Server also offers snapshot isolation and read-committed snapshot. Same names, different machinery — verify against the docs and tests for the version you run.",
        },
        {
          title: "Lost update vs write skew",
          body:
            "Lost update: two transactions read the same row, compute a new value, and write it; the second write silently discards the first. The wallet withdrawal is the canonical case. Write skew: two transactions read overlapping data, then write different rows, so there is no direct row conflict, yet together they break an invariant. Example: a hospital rule says at least one doctor must be on call. Dr. A and Dr. B both check 'are at least two doctors on call?' (yes), and each sets their own on_call = false in their own transaction. Under a plain snapshot both commit, and now nobody is on call. Fixes: materialise the conflict (lock a shared row or the set of on-call rows with SELECT ... FOR UPDATE), use Serializable and retry on serialization failure, or enforce the rule with a constraint or a serialised counter row.",
        },
        {
          title: "Deadlocks and retries without double charging",
          body:
            "Deadlock recipe: Tx1 locks account A, Tx2 locks account B, then Tx1 asks for B and Tx2 asks for A. Neither can proceed; the database detects the cycle after a short timeout and aborts one with a deadlock error (PostgreSQL: deadlock_detected, SQLSTATE 40P01; MySQL InnoDB also rolls back a victim). Prevention: update or lock rows in a deterministic order, such as ascending account id, keep transactions short, and touch as few rows as possible. Some deadlocks are unavoidable, so retry bounded times with backoff and jitter. Retrying is only safe if the operation is idempotent: a client timeout may mean the commit actually succeeded. Put a client-supplied idempotency key in a table with a UNIQUE constraint inside the same transaction as the money movement (for example, idempotency_keys(key PRIMARY KEY, request_hash, response jsonb, created_at)). If the insert conflicts, return the stored response instead of moving money again; if the key is reused with a different payload, reject it.",
        },
      ],
      diagram: {
        kind: "pipeline",
        title: "A safe wallet transfer under concurrency",
        caption:
          "Guard the invariant inside the atomic write, order locks consistently, and make retries idempotent so a collision ends in 'insufficient funds', not in created money.",
        alt:
          "Pipeline of a safe wallet transfer: begin transaction with an idempotency key; atomic guarded debit; check rows affected; credit and write ledger entries in a consistent lock order; commit or retry on deadlock or serialization failure with the same idempotency key.",
        steps: [
          {
            label: "Begin with an idempotency key",
            detail: "The client sends a unique key; insert it under a UNIQUE constraint in the same transaction as the money movement",
            tone: "neutral",
          },
          {
            label: "Atomic guarded debit",
            detail: "UPDATE wallets SET balance_cents = balance_cents - 6000 WHERE user_id = 'alice' AND balance_cents >= 6000",
            tone: "accent",
          },
          {
            label: "Check rows affected",
            detail: "0 rows → rollback: insufficient funds. 1 row → Alice's row stays locked until commit",
            tone: "warn",
          },
          {
            label: "Credit and write ledger entries",
            detail: "Lock accounts in a consistent order (lower account id first) so opposite-direction transfers cannot deadlock",
            tone: "accent",
          },
          {
            label: "Commit — or retry safely",
            detail: "On deadlock or serialization failure, retry with backoff and the same idempotency key; duplicates return the stored result",
            tone: "good",
          },
        ],
      },
    },
    interaction: {
      kind: "database",
      preset: "transactions",
      title: "Concurrency Lab: Stop the Double Spend",
      description:
        "Two requests try to debit the same wallet at the same time. Run the naive read-modify-write first, then compare an atomic conditional update, a pessimistic row lock, and an optimistic version check. Set the debit to 60 against the 100-unit starting balance — the same 60% ratio as two 6,000-cent debits from 10,000 cents.",
      objective:
        "Run both debits with no anomalies: each request applies exactly once or is rejected for insufficient funds, and the final balance equals the starting balance minus the successful debits.",
      config: {
        tab: "transactions",
        scenario: "Two concurrent debits from one wallet (100 units; try 60 per request)",
      },
    },
    worked: {
      title: "Designing wallet transfers that survive retries and deadlocks",
      scenario:
        "A payments team is adding wallet-to-wallet transfers. The mobile client retries on timeout, and the API runs on six instances behind a load balancer. Under load tests, opposite-direction transfers (A to B while B to A) trigger occasional deadlocks, and a client retry after a gateway timeout once created a duplicate transfer. Current code reads both balances in the application, computes new values, and writes them back inside a Read Committed transaction.",
      steps: [
        {
          decision: "Move the invariant into the write: a guarded UPDATE for the debit (balance_cents >= amount), an increment for the credit, and ledger rows appended in the same transaction. Treat zero updated rows on the debit as 'insufficient funds' and roll back.",
          why: "The row lock held by the UPDATE makes the check and subtraction atomic, eliminating the lost update under Read Committed without holding locks across the application's read logic.",
          tradeoff: "Business logic moves into SQL and the application can no longer rely on a pre-check for correctness; it must map zero-row results correctly. The credit and debit become two statements that need a fixed order.",
        },
        {
          decision: "Acquire locks in a deterministic order regardless of transfer direction: sort the accounts involved by id and lock or update them in ascending id order, whichever account is debited or credited. Keep the transaction to database work only, and retry deadlock or serialization failures with bounded exponential backoff and jitter.",
          why: "A consistent lock order removes the circular wait behind deadlocks, and short transactions release locks quickly. Retrying a deadlock is expected: the database aborted one transaction cleanly and it had no effect.",
          tradeoff: "Retries add a little tail latency under contention and require the transaction body to be fully rerunnable. Keeping external calls outside the transaction means orchestration must happen before or after the database unit of work.",
        },
        {
          decision: "Require an Idempotency-Key header on transfer creation. In the same transaction, insert the key and a hash of the request under a UNIQUE constraint, and store the response. A duplicate key with the same request returns the stored response; the same key with a different payload is rejected.",
          why: "A timeout does not tell the client whether the commit happened. Without deduplication, retrying a transfer that already committed would move money twice.",
          tradeoff: "Adds a table, retention and cleanup policy for keys, and an extra write per transfer. The key must cover the whole operation and be stored atomically with the money movement, or there is still a crash window.",
        },
        {
          decision: "Prove it with concurrent tests: two simultaneous same-direction transfers (expect one success, Alice at 4,000, Bob credited once), opposite-direction transfers (expect no deadlock visible to clients, retries succeed, total money conserved), and a duplicate client retry with the same key (expect one set of ledger entries). Monitor deadlock and serialization failure rates, retry counts, and idempotency conflicts.",
          why: "Concurrency guarantees depend on the actual isolation level, indexes, and lock order of the deployed database. Tests and production metrics are the only evidence that the invariant holds.",
          tradeoff: "Concurrency tests need orchestration to run truly in parallel and can be flaky if built on sleeps; deterministic barriers or fault injection add test complexity.",
        },
      ],
      takeaway:
        "Put the invariant into an atomic guarded write, keep transactions short with a consistent lock order, retry only with idempotency, and prove it with concurrent tests.",
    },
    practice: {
      title: "Prevent overselling at a flash sale",
      prompt:
        "FlashCart sells 500 units of a limited-edition shoe. Checkout does: SELECT stock FROM products WHERE id = $1; if stock >= quantity, UPDATE products SET stock = $newStock WHERE id = $1; INSERT INTO orders ...; with each request in its own Read Committed transaction. Load tests show stock going negative and 620 orders confirmed for 500 units. A retry after a five-second client timeout also created a duplicate order. Redesign the checkout write path: show SQL for the inventory decrement and order creation, explain which anomalies the current code permits and why, describe what you would change to prevent deadlocks when an order contains multiple products, and explain how you would make retries idempotent. State which isolation level you would use and why, and what you would test.",
      hints: [
        "Start from the invariant: stock must never drop below zero, and an order with its stock decrements must commit together. Which single statement can both check and decrement?",
        "Two guarded UPDATEs on the same product row serialise on that row. What happens when two orders touch the same two products in opposite orders? How would a lock order or retry policy handle it?",
        "For duplicate orders, where should the idempotency key live relative to the stock update and the order insert? What concurrent tests would prove the invariant?",
      ],
      checklist: [
        "Replaces read-then-write with an atomic guarded UPDATE (SET stock = stock - $qty WHERE id = $id AND stock >= $qty) and checks rows affected",
        "Wraps all decrements, the order, order items, and the idempotency key in one transaction; rolls back on any zero-row decrement",
        "Explains lost updates under Read Committed and why the guarded write (plus retry on serialization failure) fixes it",
        "Handles multi-product orders with a deterministic lock order (or an ordered SELECT ... FOR UPDATE), short transactions, and bounded retries on deadlock/serialization failure",
        "Makes retries idempotent with a UNIQUE idempotency key stored in the same transaction, and names a CHECK (stock >= 0) backstop plus concurrency tests",
      ],
      modelAnswer: `Why the current code oversells: each request reads stock at Read Committed, decides in application code, then writes a computed new value. Two requests can both read stock = 1, both decide the unit is available, and both write 0 or a negative value; the later write overwrites the earlier one (a lost update) and each inserts a separate order. The transaction boundary did not help because no lock or guard covered the read-check-write sequence. The stock CHECK is missing as a backstop, and retries have no deduplication.

Safe decrement and order creation (PostgreSQL, Read Committed):

BEGIN;

-- Idempotency: claim this request key atomically with the business writes.
INSERT INTO idempotency_keys (key, request_hash)
VALUES ($idem_key, $request_hash)
ON CONFLICT (key) DO NOTHING;
-- If 0 rows were inserted: ROLLBACK, load the stored response and status for the key
-- (reject with 409/422 if the stored request_hash differs), and return it.

-- Atomic guard: check and decrement in one statement; the row lock serialises writers.
UPDATE products
   SET stock = stock - $qty
 WHERE id = $product_id AND stock >= $qty;
-- If 0 rows are affected: ROLLBACK and return 'sold out' (or a retryable conflict if using a stricter isolation level).

INSERT INTO orders (id, customer_id, status, idempotency_key)
VALUES ($order_id, $customer_id, 'confirmed', $idem_key);
INSERT INTO order_items (order_id, line_no, product_id, quantity, unit_price_cents)
VALUES ($order_id, 1, $product_id, $qty, $unit_price);

-- Store the response for this key in the same transaction.
UPDATE idempotency_keys SET response = $response::jsonb, status = 'completed' WHERE key = $idem_key;

COMMIT;

Isolation level: Read Committed is sufficient when every invariant is enforced by guarded single-statement writes, because the second concurrent UPDATE waits on the row lock and then re-evaluates the WHERE condition against the committed row, updating 0 rows if stock is now insufficient. Serializable would also be correct but turns some conflicts into serialization failures that must be retried, adding abort load under a hot flash sale without improving on the guarded UPDATE. If the code ever needs multi-row invariants that cannot be expressed in a guard, use Serializable or explicit locking for those cases.

Multiple products in one order: acquire locks in a deterministic order so two orders containing products A and B cannot each hold one and wait for the other. The clearest approach is to sort the requested product ids ascending and run one guarded UPDATE per product in that order inside the same transaction, rolling back all of them if any reports 0 rows. Alternatively, lock the rows first in ascending id order with SELECT id FROM products WHERE id = ANY($ids) ORDER BY id FOR UPDATE (check the plan and test the lock order on your engine), then run the guarded decrements in that order; the ordered locking removes the cycle. Keep the transaction short (no payment-provider or email calls inside it), add CHECK (stock >= 0) on products.stock as a last line of defence, and retry deadlock_detected (40P01) or serialization failures (40001) a bounded number of times with backoff and jitter — safe because the idempotency key makes a rerun idempotent and the client can also retry with the same key.

Idempotency details: the key is generated by the client per checkout attempt and reused on retry. Because the key insert shares the transaction with the stock decrement and order insert, either both the key claim and the order commit, or neither does. If the client times out after a successful commit, its retry hits the conflict, finds the stored response, and returns the original order instead of placing a second one. Expire keys after a window comfortably longer than the retry window. Use a hash of the request body so a key reused for a different cart is rejected.

Tests: fire 1,000 concurrent single-unit checkouts at 500 units and assert exactly 500 orders, stock = 0, and no negative stock; fire concurrent multi-product orders in opposite product orders and assert no unhandled deadlocks and that every client-visible result is success or sold out; submit the same idempotency key twice concurrently and after a simulated timeout, asserting one order and one stock decrement; run the same suite at Serializable if that level is chosen and confirm retries converge to the same invariants.`,
    },
    questions: [
      {
        id: "m09-l01-q1",
        lessonId: "m09-l01",
        conceptId: "m09-c1",
        type: "mcq",
        prompt: "What is the final stored balance, and how much money was withdrawn?",
        scenario:
          "A wallet holds 10,000 cents. Two concurrent requests each withdraw 6,000 cents using read balance, check balance >= 6,000, then write balance - 6,000. Both reads return 10,000, both checks pass, and both writes commit. No database constraint prevents a negative balance.",
        options: [
          {
            id: "a",
            text: "Stored balance 4,000 cents; 12,000 cents withdrawn — 6,000 cents more than the wallet held.",
          },
          {
            id: "b",
            text: "Stored balance -2,000 cents; 12,000 cents withdrawn.",
          },
          {
            id: "c",
            text: "Stored balance 4,000 cents; 6,000 cents withdrawn, because the second write overwrote the first withdrawal.",
          },
          {
            id: "d",
            text: "Stored balance 8,000 cents; 6,000 cents withdrawn, because the transactions serialise automatically.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. Both requests compute 10,000 − 6,000 = 4,000. The second write overwrites the first with the same value, 4,000, so the balance falls by only 6,000 cents while 12,000 cents was actually paid out. Six thousand cents was created from a lost update — the stored balance never goes negative, so even a CHECK (balance >= 0) would not have caught this bug.",
          concept:
            "A lost update happens when two transactions read the same value and both write based on it. The second write silently discards the effect of the first.",
          production:
            "This is why a pre-check in application code is not enough under Read Committed. Use a guarded UPDATE (SET balance = balance - 6000 WHERE balance >= 6000), check rows affected, and reconcile wallet balances against the ledger regularly.",
          interview:
            "Show the arithmetic: both read 10,000, both write 4,000, so 12,000 was debited but the balance dropped by 6,000. Then reach for an atomic conditional update or a row lock.",
          options: {
            a: "Correct. 10,000 − 6,000 = 4,000 in both writes; 6,000 + 6,000 = 12,000 was withdrawn, creating 6,000 cents.",
            b: "Incorrect. The code writes a computed value of 4,000 in both cases; it never subtracts 6,000 from the already-updated row, so the balance does not go negative.",
            c: "Incorrect. Each request dispensed 6,000 cents after its own check passed; the overwritten write hides the second withdrawal from the balance but does not undo the payout.",
            d: "Incorrect. Read Committed does not serialise application read-then-write logic, and the arithmetic of two 6,000-cent withdrawals from 10,000 cannot leave 8,000.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m09-l01-q2",
        lessonId: "m09-l01",
        conceptId: "m09-c2",
        type: "multi",
        prompt: "Which statements about isolation levels are accurate? Select all that apply.",
        options: [
          {
            id: "a",
            text: "In PostgreSQL, under Read Committed, each statement sees a snapshot of data committed before that statement began, so two SELECTs in one transaction can return different values.",
          },
          {
            id: "b",
            text: "In PostgreSQL, Repeatable Read prevents every anomaly, including write skew, without explicit locking.",
          },
          {
            id: "c",
            text: "PostgreSQL Serializable uses Serializable Snapshot Isolation and may abort a transaction with a serialization failure, which the application should retry.",
          },
          {
            id: "d",
            text: "Read Committed, Repeatable Read, and Serializable behave identically in PostgreSQL, MySQL InnoDB, and Oracle Database.",
          },
        ],
        correct: ["a", "c"],
        explanation: {
          correct:
            "a and c are accurate. PostgreSQL Read Committed takes a fresh snapshot per statement, so two reads in one transaction can see different committed values. Serializable uses Serializable Snapshot Isolation and aborts transactions on dangerous dependency cycles, so applications must retry. PostgreSQL Repeatable Read does not prevent write skew: two transactions can read overlapping rows, write different rows, and both commit.",
          concept:
            "Isolation level names describe guarantees, but the machinery differs by database: PostgreSQL uses MVCC snapshots with SSI at Serializable, MySQL InnoDB adds next-key locks, and Oracle offers Read Committed, Serializable, and Read-Only.",
          production:
            "When you raise the isolation level, you must also add retry logic for serialization failures; otherwise the new level converts a subtle data bug into user-visible errors. Write skew under snapshot isolation is prevented by locking the rows the invariant depends on or by using a level that detects the cycle. Test the exact database and version you run.",
          interview:
            "A strong answer names the anomaly each level does and does not prevent for a specific engine, then says that Serializable shifts complexity to retries. Claiming Repeatable Read eliminates all anomalies is a common trap.",
          options: {
            a: "Correct. Read Committed takes a new snapshot per statement, so a re-read after another transaction commits can see the new value.",
            b: "Incorrect. PostgreSQL Repeatable Read can allow write skew: two transactions may read overlapping rows, write different rows, and both commit. Use explicit locking or Serializable where that matters.",
            c: "Correct. PostgreSQL Serializable Snapshot Isolation detects dangerous structures and aborts one transaction with SQLSTATE 40001; the application retries the whole transaction.",
            d: "Incorrect. Implementations differ substantially. For example, InnoDB's REPEATABLE READ is its default and uses next-key locking for locking reads, while PostgreSQL's Serializable relies on SSI; Oracle does not even offer Repeatable Read as a distinct level.",
          },
        },
        difficulty: 3,
        position: 2,
      },
      {
        id: "m09-l01-q3",
        lessonId: "m09-l01",
        conceptId: "m09-c3",
        type: "mcq",
        prompt: "Which statement best describes this concurrency control, and when does the alternative win?",
        scenario:
          "A collaborative document editor saves a page with: UPDATE pages SET body = $body, version = version + 1 WHERE id = $id AND version = $version. If zero rows are updated, the API returns 409 Conflict and the client reloads before retrying.",
        options: [
          {
            id: "a",
            text: "Optimistic concurrency control using a version column; it avoids blocking when edits rarely collide, while pessimistic SELECT ... FOR UPDATE is preferable when the same rows are contested frequently.",
          },
          {
            id: "b",
            text: "Pessimistic locking; it blocks every other editor from reading the page until the first editor saves.",
          },
          {
            id: "c",
            text: "Serializable isolation; the database automatically retries conflicting saves with the latest version.",
          },
          {
            id: "d",
            text: "It is unsafe, because a version check cannot prevent lost updates between concurrent saves.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. No lock is held between reading and saving; the UPDATE only succeeds if the version is still the one the editor loaded, so a concurrent save causes a conflict instead of a silent overwrite. That is optimistic concurrency control. When the same rows collide constantly, repeated conflicts and retries waste work, and pessimistic row locks (held briefly around the read-modify-write, not while a human thinks) serialise writers more efficiently.",
          concept:
            "Optimistic control checks at write time (version column, rows affected) and retries on conflict; pessimistic control blocks with row locks such as SELECT ... FOR UPDATE before changing data.",
          production:
            "Never hold SELECT ... FOR UPDATE across user think time or network calls. For long-lived edits, optimistic version checks or a merge/conflict UI are the usual design; for short automated updates to hot rows, atomic guarded updates or brief pessimistic locks work better.",
          interview:
            "State the trade-off in terms of conflict probability: optimistic is cheap when conflicts are rare and wasteful when they are common; pessimistic is predictable under contention but requires short transactions to avoid blocking.",
          options: {
            a: "Correct. The conditional version update is optimistic concurrency control: no lock while editing, detect conflict at save time, reload and retry; pessimistic locking wins when the same rows are updated constantly.",
            b: "Incorrect. There is no row lock before the UPDATE, and other editors are not blocked from reading the page while someone has it open.",
            c: "Incorrect. The version check is application-level optimistic concurrency; the database is not automatically retrying saves.",
            d: "Incorrect. Concurrent saves cannot both succeed silently: the second UPDATE matches zero rows because version changed, so the conflict is surfaced instead of losing an update.",
          },
        },
        difficulty: 2,
        position: 3,
      },
      {
        id: "m09-l01-q4",
        lessonId: "m09-l01",
        conceptId: "m09-c3",
        type: "scenario",
        prompt: "Which change most directly prevents the deadlock without weakening correctness?",
        scenario:
          "Two transfer requests run at the same time: request 1 moves money from account A to account B, and request 2 moves money from B to A. Each transaction updates the source account first and the destination second. Both hang, and the database aborts one with a deadlock error.",
        options: [
          {
            id: "a",
            text: "In every transfer, lock or update the account with the lower id first regardless of direction, keep the transaction short, and retry if a deadlock still occurs.",
          },
          {
            id: "b",
            text: "Split each transfer into two autocommit UPDATE statements so no locks are held between them.",
          },
          {
            id: "c",
            text: "Switch the session to Read Uncommitted so neither transaction has to wait for locks.",
          },
          {
            id: "d",
            text: "Catch the deadlock error, ignore it, and report success to the client because the other transaction succeeded.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. The deadlock is a lock-order cycle: request 1 holds A and wants B, request 2 holds B and wants A. Acquiring locks in a consistent global order (ascending account id) makes both transactions request the same account first, so one waits for the other instead of forming a cycle. Keeping the transaction short reduces the window, and retrying covers the rare deadlocks that remain.",
          concept:
            "Deadlocks are cycles in the wait-for graph. Databases detect them and abort a victim; applications prevent them with consistent lock ordering and short transactions, and retry when one still happens.",
          production:
            "If each transfer must remain atomic across debit, credit, and ledger entries, splitting into autocommit statements breaks the business invariant. Ignoring a deadlock error while the transaction was rolled back misreports failure and loses money movement.",
          interview:
            "Draw the wait-for cycle, then break it by construction: both transactions take locks in the same order. Mention that retries need idempotency keys and that deadlock errors are expected under concurrency, not necessarily a bug.",
          options: {
            a: "Correct. A global lock order removes the circular wait; short transactions shrink contention, and bounded retries handle residual deadlocks.",
            b: "Incorrect. Removing the transaction means a debit can commit without its matching credit, breaking atomicity and creating or destroying money.",
            c: "Incorrect. Read Uncommitted does not remove write locks in PostgreSQL (it behaves like Read Committed), and weakening isolation does not break the lock-order cycle.",
            d: "Incorrect. The aborted transaction did not happen; reporting success would tell a client money moved when it did not, and the cycle can recur.",
          },
        },
        difficulty: 3,
        position: 4,
      },
      {
        id: "m09-l01-q5",
        lessonId: "m09-l01",
        conceptId: "m09-c3",
        type: "short",
        prompt:
          "A payment endpoint does: BEGIN; debit wallet; call payment provider over HTTP; insert ledger row; COMMIT. The provider call can take two seconds and sometimes times out. Describe two failure modes this design creates, and redesign the transaction boundary so money is neither lost nor double-charged when clients retry. Mention how retries interact with idempotency.",
        rubric: [
          {
            id: "locks-during-network",
            label: "Holding a database transaction and its locks open during a slow network call blocks others, risks timeouts, and ties up connections",
            keywords: [
              ["lock","locks","locked","hold","holds","holding","held","long","longer","open","network","http","provider","call","calls","calling","called","two seconds","slow"],
              ["transaction","transactions","block","blocks","blocked","blocking","wait","waits","waiting","timeout","timeouts","connection","connections","idle"],
            ],
          },
          {
            id: "partial-failure",
            label: "Names partial failure or ambiguity: provider charged but database rolls back, or database commits while provider failed or timed out",
            keywords: [
              ["charge","charges","charged","charging","debit","debits","debited","provider"],
              ["rollback","rolls back","rolled back","commit","commits","committed","committing","fail","fails","failed","failing","failure","timeout","timeouts","unknown","ambigu","in doubt","partial","lost","loses","losing"],
            ],
          },
          {
            id: "redesign-boundary",
            label: "Redesign: short local transaction records intent or pending state with an idempotency key, calls the provider outside the transaction, then records the result and reconciles or retries asynchronously",
            keywords: [
              ["pending","state","states","intent","intents","outbox","idempotency key","idempoten","record","records","recorded","recording"],
              ["outside","separate","separately","after commit","worker","workers","async","asynchronously","reconcil","retry","retries","retrying","status","two-phase","back","later"],
            ],
          },
          {
            id: "idempotent-retries",
            label: "Uses idempotency keys with the provider and for client retries, and checks status or reconciles before repeating a charge",
            keywords: [
              ["idempoten", "same key", "dedup", "unique", "at most once", "exactly once"],
              ["retry","retries","retrying","retried","reconcil","check status","checking status","poll","polls","polling","lookup","reuse","reuses","reusing","reused"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "Two failure modes dominate. First, the transaction and its row locks are held across a two-second external call: concurrent requests touching the same wallet block, connections sit idle in transaction, and the provider's latency becomes database contention. Second, the call and the database commit are not one atomic action. If the provider charges and then the database rolls back (or the app crashes), money is taken with no ledger record. If the database commits and the provider fails or times out, the ledger says paid when it is not. A timeout is ambiguous: the charge may have succeeded. Idempotency keys make retries safe: reusing the same key returns the recorded outcome instead of charging again, and a worker reconciles by checking the provider's status for that key.",
          concept:
            "Keep database transactions short and local. Third-party calls belong outside the transaction boundary, coordinated with a durable intent (pending state), idempotency keys, retries, and reconciliation.",
          production:
            "A sound flow: in a short transaction, write a payment attempt with a unique idempotency key and status 'pending' (an outbox row). After commit, call the provider with that idempotency key. In a new short transaction, mark the attempt 'succeeded' or 'failed' from the provider's response. If the response is lost, a worker polls the provider by idempotency key or runs reconciliation; clients retrying the endpoint reuse the same key and receive the recorded outcome instead of a new charge. Ledger entries are written only for confirmed results, and refunds or reversals handle definitive failures after a provisional debit.",
          interview:
            "Call out the anti-pattern immediately: no network calls inside a transaction. Then draw the state machine — pending → provider call → succeeded or failed — and explain how an idempotency key makes every retry safe and how reconciliation closes the ambiguity window.",
        },
        difficulty: 3,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a teammate why two correct-looking wallet withdrawals can overdraw an account when they run concurrently, and how you would make the operation safe, deadlock-resistant, and safe to retry.",
      audience: "A backend developer who writes application code against PostgreSQL but has not reasoned about isolation levels.",
      rubric: [
        {
          id: "lost-update-interleaving",
          label: "Explains the lost update through the read-check-write interleaving with numbers",
          keywords: [
            ["read","reads","reading","both"],
            ["overwrite","overwrites","overwritten","overwriting","lost update","same value","stale","4,000","4000","write","writes","writing","wrote","10,000","10000"],
          ],
        },
        {
          id: "concrete-fix",
          label: "Gives a concrete fix: atomic conditional update with a guard, a row lock, a version check, or Serializable with retry",
          keywords: [
            ["atomic","conditional","balance = balance","set balance","update","updates","updating","updated"],
            ["where","guard","guards","guarded","for update","version","versions","lock","locks","locking","locked","serializable"],
          ],
        },
        {
          id: "isolation-specifics",
          label: "Mentions isolation-level specifics and that a Read Committed read-then-write is unsafe on its own",
          keywords: [["read committed", "isolation", "snapshot", "repeatable read", "serializable"]],
        },
        {
          id: "deadlock-order-retry-idempotency",
          label: "Covers deadlocks and retries: consistent lock order, short transactions, bounded retries, and an idempotency key",
          keywords: [
            ["deadlock","deadlocks","order","orders","ordered","ordering"],
            ["idempoten", "dedup", "unique", "request id"],
            ["retry", "retries", "backoff", "attempts"],
          ],
        },
      ],
      sampleAnswer:
        "Suppose Alice has 10,000 cents and two withdrawals of 6,000 cents run at the same time. Each request reads the balance, sees 10,000, decides 6,000 is affordable, and writes 10,000 − 6,000 = 4,000. Both transactions commit. The second write overwrites the first with the same 4,000, so the ledger says Alice still has 4,000 while 12,000 cents actually left. Each transaction was atomic — the bug is that the read, check, and write were three separate steps that another transaction could interleave with. Under Read Committed, each statement sees the latest committed data, but nothing stops both requests reading before either writes.\n\nThe simplest fix is to let the database do the check and subtraction in one statement: UPDATE wallets SET balance_cents = balance_cents - 6000 WHERE user_id = 'alice' AND balance_cents >= 6000. The UPDATE locks the row; the second request waits, then re-checks its WHERE clause against the updated row, finds 4,000, and updates zero rows, so we roll it back as insufficient funds. Alternatives are SELECT ... FOR UPDATE before reading, optimistic version checks with retry for low-contention edits, or Serializable isolation with retry when several rows must stay consistent together, as in write skew cases.\n\nFor deadlocks: if transfers lock two accounts, always acquire the locks in a consistent order, such as the lower account id first, keep the transaction short and free of network calls, and be ready to retry when the database aborts a deadlock victim. Retrying is only safe with idempotency: a client timeout might mean the transfer already committed, so each request carries a unique idempotency key stored under a UNIQUE constraint in the same transaction as the money movement. A retry with the same key returns the original result instead of moving money twice. Retries should be bounded, with backoff and jitter, and the whole thing should be verified with concurrent tests.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "ACID makes transactions atomic and durable, but isolation is what governs concurrent visibility; application read-modify-write can still lose updates under Read Committed.",
        "Isolation levels differ by database implementation: PostgreSQL uses MVCC snapshots and SSI for Serializable; MySQL InnoDB combines snapshots with next-key locks. Verify the engine you run and handle serialization failures with retries.",
        "Prefer atomic guarded updates for single-row invariants, use pessimistic locking or Serializable for multi-row invariants, and keep transactions short with consistent lock ordering to prevent deadlocks.",
        "Idempotency keys make retries safe after timeouts, deadlocks, or serialization failures — transactions and idempotency complement each other.",
      ],
      interviewLine:
        "I prevent lost updates with atomic guarded writes or explicit locking, choose the isolation level by the anomalies I need to exclude for that specific database, avoid deadlocks with consistent lock order and short transactions, and make every retry idempotent.",
      furtherReading: [
        {
          title: "PostgreSQL Documentation: Transaction Isolation",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/transaction-iso.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "PostgreSQL Documentation: Explicit Locking",
          publisher: "PostgreSQL Global Development Group",
          url: "https://www.postgresql.org/docs/current/explicit-locking.html",
          verifiedOn: "2026-12-25",
        },
        {
          title: "MySQL 8.4 Reference Manual: Transaction Isolation Levels",
          publisher: "Oracle Corporation",
          url: "https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
  {
    id: "m10-l01",
    moduleId: "m10",
    position: 1,
    title: "Caching and Content Delivery",
    objective:
      "Place caches deliberately across browser, CDN, application, and database layers; choose a cache pattern, TTL, and invalidation strategy; and protect the origin from stampedes and stale data.",
    estimatedMinutes: 45,
    difficulty: "core",
    kind: "standard",
    concepts: [
      {
        id: "m10-c1",
        moduleId: "m10",
        lessonId: "m10-l01",
        name: "Cache patterns and cache layers",
        summary:
          "A cache is a bet that the same answer will be needed again soon and that some staleness is acceptable; the pattern decides who fills the cache and when the source of truth is written.",
        keyIdeas: [
          "Cache-aside (lazy loading): the application reads the cache first, loads from the database on a miss, then populates the cache. It is simple and resilient — if the cache is down, requests fall through to the database — but the first read is slow and cached data can be stale until TTL or invalidation.",
          "Read-through: the cache layer or library loads from the database on a miss, so callers always talk to the cache. It gives the same lazy population as cache-aside, with loading logic owned by the cache tier.",
          "Write-through: every write goes through the cache to the database synchronously before it is acknowledged. The cache stays warm and consistent with successful writes, but write latency includes both stores and rarely-read data can pollute the cache.",
          "Write-behind (write-back): the write is acknowledged after updating the cache, and the database is updated asynchronously later. Writes are fast, but acknowledged data can live only in the cache for a window and be lost if it fails — unsuitable for money or anything that must be durable on acknowledgement.",
          "Caches live at many layers: browser HTTP cache (Cache-Control, ETag), CDN edge, application in-process memory, distributed cache such as Redis or Memcached, and the database's own buffer pool and materialised views. Each layer has different ownership, TTL controls, and invalidation reach.",
          "Redis and Memcached are both in-memory key-value caches, not interchangeable defaults. Redis offers rich data structures (hashes, sorted sets, streams), optional persistence, replication, scripting, and pub/sub; Memcached is a simpler multithreaded object cache with TTLs and no built-in persistence or replication. For plain object caching, Memcached is a reasonable, simple choice; choose Redis when its data structures or extra capabilities earn the operational cost.",
        ],
        recall: {
          prompt:
            "Compare cache-aside, read-through, write-through, and write-behind, name one place a cache can live between a user's browser and the database, and state one reason to pick Redis over Memcached.",
          rubric: [
            {
              id: "cache-aside",
              label: "Cache-aside: the app checks the cache, and on a miss loads the database and populates the cache",
              keywords: [["cache-aside","cache aside","lazy","lazy loading","lazy-loading"], ["miss","misses","missed","populate","populates","populated","load","loads","loaded","loading","database","db","store","stores","stored"]],
            },
            {
              id: "write-patterns",
              label: "Write-through vs write-behind: synchronous both-sides write vs asynchronous flush, and write-behind risks data loss",
              keywords: [
                ["write-through", "write through"],
                ["write-behind", "write behind", "write-back", "write back"],
                ["async", "lost", "loss", "durab", "flush", "delay", "acknowledg"],
              ],
            },
            {
              id: "layers",
              label: "Names read-through or a concrete cache layer (browser, CDN, application, database)",
              keywords: [["read-through","read through","browser","cdn","edge","application cache","in-process","buffer pool","materialis","materializ","http cache"]],
            },
            {
              id: "redis-vs-memcached",
              label: "Gives one real distinction between Redis and Memcached: data structures or persistence vs simple in-memory object caching",
              keywords: [
                ["redis"],
                ["memcached"],
                ["data structure","data structures","persist","simple","hash","hashes","sorted set","sorted sets","aof","rdb","stream","streams","pub/sub","script","scripting"],
              ],
            },
          ],
        },
      },
      {
        id: "m10-c2",
        moduleId: "m10",
        lessonId: "m10-l01",
        name: "TTL, eviction and invalidation",
        summary:
          "Every cache needs a policy for what to keep, when to forget it, and how much staleness the product can tolerate.",
        keyIdeas: [
          "A TTL (time to live) bounds how long a cached value can be served. It is the simplest invalidation strategy and guarantees eventual freshness, not freshness within the TTL.",
          "Eviction policies decide what to discard when memory is full: LRU evicts the least recently used entry, LFU the least frequently used, and random or TTL-based variants also exist. Redis approximates LRU and LFU by sampling, and a scan through many one-off keys can push hot entries out — cache pollution.",
          "Invalidation approaches: TTL expiry; explicit delete or update on write (write-invalidate); versioned keys such as product:v7:<id> so a release or schema change switches namespaces; and change-data-capture streams that invalidate keys. More precise invalidation means more moving parts.",
          "The cache-aside invalidation race: a read misses and fetches old value v1; a writer commits v2 and deletes the key; then the reader stores v1 in the cache, leaving it stale until the TTL expires. Bounded TTLs, deleting after the database commit, versioned keys, or write-through narrow this window; no pattern removes it for free.",
          "Staleness is a product decision: a 60-second-old product rating is fine, while the price used at checkout or a wallet balance is not. Decide the authority (database or cache) per field, not per application.",
          "Negative caching stores 'not found' briefly so repeated lookups of missing keys do not hit the database (cache penetration); keep negative TTLs short so newly created records appear quickly.",
        ],
        recall: {
          prompt:
            "What does a TTL guarantee and not guarantee, how would you invalidate a cached product page when the product changes, why does eviction policy matter, and why is staleness a per-field decision?",
          rubric: [
            {
              id: "ttl-bounds-staleness",
              label: "TTL bounds staleness and guarantees freshness only after expiry, not within the TTL",
              keywords: [
                ["ttl","ttls","expire","expires","expired","expiry","expiration","time to live","time-to-live"],
                ["stale", "bound", "eventual", "within", "guarantee", "after", "old", "limit"],
              ],
            },
            {
              id: "invalidation-approach",
              label: "Names an invalidation approach: delete on write, update on write, versioned keys, change-data-capture, or TTL",
              keywords: [["delete","deletes","deleting","invalidate","invalidates","invalidated","invalidation","update","updates","updating","version","versioned","versions","cdc","change data","purge","purged","purging","expire","expires","write-through","write through"]],
            },
            {
              id: "invalidation-race",
              label: "Mentions the race between a read miss and a concurrent delete or write",
              keywords: [["race","races","concurrent","repopulat","re-populat","old value","stale","reader","readers","miss","misses","missed","before"]],
            },
            {
              id: "eviction",
              label: "Explains eviction: finite memory, LRU/LFU (or approximation), and hot keys can be evicted by scans",
              keywords: [["lru","least recently used","lfu","least frequently used","lrm","evict","evicts","evicted","eviction","memory","capacity","pollution","sample"]],
            },
            {
              id: "per-field-staleness",
              label: "Explains that acceptable staleness depends on the field: display data can be old, prices at checkout or balances cannot",
              keywords: [["staleness","tolerate","tolerable","checkout","price","prices","balance","balances","payment","payments","rating","ratings","display","displayed","per field","per-field","authorit"]],
            },
          ],
        },
      },
      {
        id: "m10-c3",
        moduleId: "m10",
        lessonId: "m10-l01",
        name: "Stampedes, hot keys and protecting the origin",
        summary:
          "A cache that suddenly stops absorbing traffic can take the origin down with it; design for misses, expiry, and cold starts before they happen.",
        keyIdeas: [
          "A cache stampede (thundering herd, dogpile) happens when a popular key expires or is invalidated and many concurrent requests miss at once, all recomputing the same value and hitting the database. A cold or restarted cache can cause the same effect on a larger scale.",
          "Request coalescing (single-flight): the first miss takes a per-key lock or in-flight promise and recomputes while other requests for that key wait for the result or serve a stale value. Across several application instances, coalescing needs a shared mechanism such as a distributed lock, or a cache layer that collapses requests.",
          "Jittered TTLs spread expiries so keys created together do not expire together. Early or probabilistic refresh (refresh ahead of expiry when remaining TTL is low) keeps hot keys warm; stale-while-revalidate serves stale content while one worker refreshes it; stale-if-error serves stale content when the origin is failing.",
          "Warm the cache before a known event such as a flash sale or launch, and cap database concurrency so a stampede degrades gracefully instead of saturating the database.",
          "Related failure modes: cache penetration (repeated misses for keys that do not exist) is mitigated by negative caching and input validation; hot-key concentration can be mitigated by local caches, key replication, or request splitting; a cache outage should fall back to a rate-limited database path with timeouts and circuit breakers, not aggressive retries.",
          "Measure hit ratio, origin request rate, evictions, expired keys, and p95/p99 latency. A 99% hit ratio can still hide a stampede on one hot key every time it expires.",
        ],
        recall: {
          prompt:
            "What causes a cache stampede, and describe three mitigations and the trade-off each makes.",
          rubric: [
            {
              id: "stampede-definition",
              label: "Defines stampede: a popular key expires, is invalidated, or the cache is cold, and many concurrent misses hit the database",
              keywords: [
                ["expire","expires","expired","expiry","expiration","invalidat","evict","evicted","eviction","cold","miss","misses","missed","restart"],
                ["many","concurrent","simultaneous","all","burst","bursts","herd","thundering","stampede","stampedes","thousands"],
                ["database", "origin", "db", "backend"],
              ],
            },
            {
              id: "single-flight",
              label: "Single-flight or request coalescing: one request recomputes while others wait or serve stale",
              keywords: [["single-flight","single flight","singleflight","coalesc","lock","locks","locking","locked","one request","only one","in-flight","inflight"]],
            },
            {
              id: "ttl-jitter-early-refresh",
              label: "Jittered TTLs or early/probabilistic refresh spreads or avoids expiries",
              keywords: [["jitter","jittered","jittering","spread","random","early","refresh ahead","probabilistic","x fetch","x-fetch","pre-warm","pre-warming","prewarm","warm","warms","warming","warmed"]],
            },
            {
              id: "stale-serving",
              label: "Serves stale content while revalidating or on origin errors",
              keywords: [["stale-while-revalidate","stale while revalidate","stale-if-error","stale if error","serve stale","serves stale","served stale","serving stale","stale"]],
            },
            {
              id: "tradeoffs",
              label: "Names a trade-off: brief staleness, extra complexity, distributed coordination, or waiting latency",
              keywords: [["stale","staleness","trade-off","tradeoff","trade off","complex","wait","waits","waiting","latency","delay","delays","coordina","lock","locks","cost","costs"]],
            },
          ],
        },
      },
    ],
    prerequisites: ["m04-l01", "m08-l01"],
    problem: {
      title: "The Flash Sale That Took Down the Catalogue",
      scenario:
        "ShopFast serves product pages with cache-aside: the API checks Redis for product:<id> (TTL 60 seconds) and on a miss reads PostgreSQL and writes the JSON back. A flash sale sends 9,000 requests per second to the most popular product page. At 12:00:00 its cache key expires. Within the next 200 ms, roughly 1,800 requests miss (9,000 per second × 0.2 seconds), each runs the same multi-join query against PostgreSQL, and the primary's CPU pins at 100%. Queries queue, API requests time out, clients retry, and the whole catalogue becomes slow for unrelated products too. A proposal is to 'set the TTL to 24 hours and double the database size'.",
      prediction: {
        prompt: "Which diagnosis and first response is strongest?",
        options: [
          {
            id: "a",
            text: "A cache stampede on the expired hot key saturated the database with duplicate work; add request coalescing (single-flight), serve stale while one request refreshes, and jitter TTLs, then add load protection at the database.",
          },
          {
            id: "b",
            text: "Redis TTL expiry is unreliable; remove the cache and let PostgreSQL serve every product page from a bigger instance.",
          },
          {
            id: "c",
            text: "The database needs more connections; raise max_connections and every pool so all 9,000 requests per second can run the query at once.",
          },
          {
            id: "d",
            text: "Set every catalogue TTL to 24 hours with no invalidation, which removes all stampedes permanently.",
          },
        ],
        correctIds: ["a"],
        explanation:
          "a. One expired hot key turned every concurrent request into the same expensive recomputation. The database is not short of an index or a CPU core; it is being asked to do the same work thousands of times in 200 ms. Single-flight collapses those duplicate recomputations into one, stale-while-revalidate keeps users served during the refresh, and jitter plus early refresh stop hot keys from expiring in lockstep. Load protection at the database (concurrency limits, timeouts, bounded retries from clients) keeps a surge from cascading into unrelated products. Removing the cache or raising connections pushes far more traffic onto the database; a 24-hour TTL merely moves the same cliff later, still stampedes when a key is invalidated or the cache restarts, and serves day-old prices.",
      },
    },
    concept: {
      heading: "Caches: faster, cheaper, and easier to get wrong",
      plain:
        "A cache stores a copy of data where it is cheaper to read. Because the copy is not the source of truth, every cache design answers four questions: who fills it and when, how long a copy may be trusted, what happens when it is wrong or missing, and what protects the source when many requests miss at once. Caches sit at several layers — the browser, a CDN, the application process, a distributed cache such as Redis or Memcached, and the database's own buffers. Used deliberately, a cache cuts latency and database load by orders of magnitude. Used carelessly, it serves stale prices, leaks one user's data to another, or turns one expired key into an outage.",
      analogy:
        "Think of a refrigerator and a supermarket. The fridge (cache) is small, close, and fast; the supermarket (database) has everything, but the trip costs time. Cache-aside means checking the fridge and, if the milk is missing, driving to the supermarket and bringing one back. A TTL is the 'best before' date you write on the milk. A stampede is what happens when the milk expires and everyone in the house drives to the supermarket at the same moment. A CDN is a corner shop that keeps copies of the most popular items for the whole neighbourhood.",
      definition:
        "A cache is a smaller, faster storage layer holding copies of data whose authoritative version lives elsewhere (the origin). A cache hit is served from the cache; a miss is served from the origin and may populate the cache. The hit ratio is hits divided by hits plus misses. TTL (time to live) is the maximum lifetime of a cached entry; eviction removes entries to stay within capacity; invalidation removes or replaces entries because the underlying data changed. A CDN is a geographically distributed reverse-proxy cache that serves HTTP responses close to users according to cache headers and its own configuration.",
      example: `Cache-aside with a negative cache, single-flight, and a jittered TTL (TypeScript-style pseudocode; singleFlight coalesces concurrent calls with the same key inside one process):

async function getProduct(id: string): Promise<Product> {
  const key = "product:v3:" + id;
  const hit = await redis.get(key);
  if (hit === "null") throw new NotFoundError(id);        // negative cache
  if (hit) return JSON.parse(hit) as Product;

  return singleFlight(key, async () => {                  // one rebuild per key per process
    const product = await db.findProduct(id);
    if (!product) {
      await redis.set(key, "null", "EX", 30);             // short negative TTL
      throw new NotFoundError(id);
    }
    const ttlSeconds = 300 + Math.floor(Math.random() * 60); // jitter avoids synchronized expiry
    await redis.set(key, JSON.stringify(product), "EX", ttlSeconds);
    return product;
  });
}

For public product pages, let shared caches hold the response too:

Cache-Control: public, max-age=60, stale-while-revalidate=30
ETag: "product-4821-v7"

Note the limits: singleFlight collapses misses inside one process, so ten API instances can still send ten recomputations; pair it with stale-while-revalidate at the CDN or a shared refresh mechanism. Personalised responses must not use public caching; mark them Cache-Control: private, no-store, or fetch the personalised fragment separately.`,
      blocks: [
        {
          title: "The four patterns in one line each",
          body:
            "Cache-aside: application reads cache, on miss reads database, then writes cache; writes go to the database and usually delete the key. Read-through: same lazy load, but the cache layer performs the database read on a miss. Write-through: the write updates cache and database synchronously before it is acknowledged; reads stay warm, writes are slower. Write-behind: the write updates the cache and is acknowledged, and the database is updated asynchronously; fast writes, but acknowledged data can be lost if the cache fails before flushing. Rule of thumb: cache-aside is the safe default for reads; write-through suits data that is written and immediately re-read; write-behind belongs only where losing the last few seconds of acknowledged writes is acceptable.",
        },
        {
          title: "Redis or Memcached?",
          body:
            "Memcached is a multithreaded in-memory key-value store built for simple object caching: flat string or blob values, TTLs, LRU eviction, and no built-in persistence, replication, or querying by anything but the key. Redis is an in-memory data-structure server: strings, hashes, lists, sets, sorted sets, streams, plus optional persistence (RDB snapshots and AOF), replication, transactions/Lua scripting, pub/sub, and configurable eviction including approximated LRU and LFU. If all you need is to cache rendered pages or objects by key, Memcached is simple and does that job well. If you need sorted-set leaderboards, atomic counters, rate-limit tokens, streams, or persistence, Redis earns its extra surface area. Neither is a system of record by default: both can lose data on a crash unless persistence and replication are deliberately configured and tested, so keep authoritative data in the database.",
        },
        {
          title: "The invalidation race",
          body:
            "Suppose a product page is cached. Reader R misses, reads the product from the database, and gets v1. Before R writes to Redis, Writer W updates the product to v2 in the database and deletes the cache key. R then writes its stale v1 into Redis, where it survives until the TTL expires. The window is small but real, and it widens with replication lag, because a read from a lagging replica can fetch v1 even after the cache was invalidated. Mitigations: keep TTLs short for volatile data and delete the key only after the database commit; version keys or values so stale writes are ignored; use write-through when writes are well serialised per key; feed invalidations from the database change stream rather than relying on every code path remembering to delete; or read-your-writes from the primary for data a user just changed. Bounded TTL is the backstop that makes every other mechanism safe.",
        },
      ],
      diagram: {
        kind: "layers",
        title: "Caching layers around a product page",
        caption:
          "Requests should be absorbed as close to the user as possible; each layer needs its own freshness, ownership, and invalidation story.",
        alt:
          "Five caching layers from the user inward: browser cache with Cache-Control and ETag; CDN edge cache for public responses keyed by URL and Vary; application in-process cache; distributed cache such as Redis or Memcached; and the database with its buffer pool and materialised views as the source of truth.",
        layers: [
          {
            label: "Browser cache",
            detail: "Per user; Cache-Control private/public, max-age, ETag with If-None-Match → 304; fast and free, but you cannot reliably purge it server-side before max-age",
            tone: "neutral",
          },
          {
            label: "CDN / edge cache",
            detail: "Shared HTTP cache near users; keys on URL plus Vary; cache public responses only, purge by API or versioned URLs, use stale-while-revalidate; never cache personalised HTML publicly",
            tone: "accent",
          },
          {
            label: "Application / in-process cache",
            detail: "Per-instance memory with no network hop; great for tiny hot objects and single-flight maps; isolated per process, so invalidation and memory limits are your problem",
            tone: "accent",
          },
          {
            label: "Distributed cache (Redis / Memcached)",
            detail: "Shared by all app instances; TTL, LRU/LFU eviction, cache-aside or write-through; adds a network hop and serialisation; design for cache outage and stampedes",
            tone: "accent",
          },
          {
            label: "Database (source of truth)",
            detail: "PostgreSQL or MySQL: buffer pool, indexes, materialised views; protect it with concurrency limits, timeouts, and bounded retries when caches miss",
            tone: "good",
          },
        ],
      },
    },
    interaction: {
      kind: "cache",
      preset: "catalogue",
      title: "Catalogue Cache Lab: Hits, Expiry, Eviction, and Stale Reads",
      description:
        "Operate a small catalogue cache for six product SKUs. Read keys, run the 12-read burst, write a new product version, and invalidate the key. Compare cache-aside with write-through, and LRU, LFU, and FIFO eviction to see hits, database reads, evictions, expirations, and stale reads. TTL is counted in operations in this teaching model, not seconds.",
      objective:
        "Reach a high hit ratio with zero stale reads: after writing a new product version, invalidate the key (or use write-through) before the next read, and choose TTL and capacity that fit the burst's working set.",
      config: {
        scenario: "Catalogue cache for six product SKUs under bursty reads (TTL counted in operations)",
        keys: ["sku-1", "sku-2", "sku-3", "sku-4", "sku-5", "sku-6"],
        capacity: 3,
        ttlTicks: 12,
        eviction: "lru",
        strategy: "cache-aside",
      },
    },
    worked: {
      title: "Caching prices without selling yesterday's price",
      scenario:
        "DealDash shows 200,000 product offers. Product pages receive 30,000 requests per second at peak, while the database can comfortably serve about 2,500 simple reads per second. Prices change up to a few hundred times per hour, and a flash sale can multiply traffic to one offer by 100× within seconds. Marketing wants price updates visible 'immediately'; finance insists checkout must never charge a price different from the one the customer sees. Logged-in product pages include a personalised 'saved' badge.",
      steps: [
        {
          decision: "Split display from authority: cache public offer display data (title, image, display price by currency) at the CDN and in Redis, but have checkout re-read the authoritative price from the database inside the order transaction and return a 'price changed' response if it differs.",
          why: "Stale display data is recoverable; charging a stale price is a money bug. Checkout volume is a tiny fraction of browse traffic, so authoritative reads there are affordable.",
          tradeoff: "Occasionally a shopper clicks buy and is told the price changed; the UI must present that gracefully. The displayed price and charged price can differ for a moment by design.",
        },
        {
          decision: "Use cache-aside with a short TTL plus jitter (60–120 seconds), keys versioned by offer and currency, and delete or re-version keys after a price change commits. Mark personalised pages Cache-Control: private, no-store and fetch the saved badge separately.",
          why: "TTL bounds staleness even when an invalidation event is missed; event-driven invalidation after commit makes common updates visible in about a second. Personalised content must never sit in a shared CDN cache under a shared URL key.",
          tradeoff: "The invalidation race can still leave a stale value until TTL expires, especially with replica lag; purging many CDN URLs is slow, so use surrogate keys or a version prefix you can bump.",
        },
        {
          decision: "Protect hot keys and the origin: single-flight rebuilds per offer key in each API instance, stale-while-revalidate at the CDN, jittered TTLs, pre-warm flash-sale offers before the event, negative-cache missing offers for 30 seconds, and cap concurrent database queries with timeouts and a load shedder.",
          why: "The flash sale concentrates traffic on a handful of keys; without coalescing and stale serving, each expiry becomes a stampede. Pre-warming turns a predictable cold start into a warm one, and origin limits keep any remaining surge from cascading.",
          tradeoff: "Stale-while-revalidate briefly serves a slightly older price than the TTL promises; negative caching means a newly created offer may return 'not found' for up to 30 seconds; and pre-warming adds a runbook step to launch plans.",
        },
        {
          decision: "Instrument hit ratio by layer, origin queries per second, stale-serve rate, price-changed-at-checkout rate, evictions, and p95/p99 latency; alert on origin load and stale-serve spikes.",
          why: "Hit ratio alone hides hot-key stampedes and stale windows. Origin load and checkout price-mismatch rate directly measure the two risks that matter here.",
          tradeoff: "More metrics and alerts cost some engineering time and attention; keep them tied to the decisions they inform.",
        },
      ],
      takeaway:
        "Cache the display, verify at the point of truth, bound staleness with TTL and invalidation, and make hot-key expiry a single refresh instead of a thundering herd.",
    },
    practice: {
      title: "Keep a leaderboard fast without lying",
      prompt:
        "ArcadeArena shows a top-100 leaderboard built from game results. Two million players are active; the leaderboard endpoint receives 20,000 requests per second at peak, while the database can serve about 1,500 reads per second. Scores update constantly (about 800 writes per second); players tolerate a leaderboard lagging by up to 10 seconds, but a player's own score shown after a game must reflect their latest result. A weekend tournament makes the top-3 entries far hotter than everything else, and moderators want a 'refresh now' button after cheating bans. Design the caching approach: which layers and patterns you would use, TTLs and invalidation, how you handle the hot top-3 entries and cache stampedes, how a player sees their own fresh score, and what you would measure. Mention where a CDN helps and where it does not.",
      hints: [
        "Separate the publicly tolerable-stale top-100 list from the per-player 'my latest score' read, and decide which cache layers can serve each.",
        "For the top-100 list, consider computing it on a schedule (or incrementally) and serving the result from Redis or a CDN; for individual scores, use key lookups by player id; for 'refresh now', bump a version or delete the key and let single-flight rebuild it.",
        "Name TTLs, jitter, stale-while-revalidate, single-flight, CDN headers and cache keys, negative caching, and the metrics that would prove the design works.",
      ],
      checklist: [
        "Separates the top-100 list (staleness up to 10 s acceptable) from a player's own score (must be fresh after a game)",
        "Uses a materialised or periodically recomputed leaderboard cached in Redis and/or at the CDN with a short TTL, jitter, and stale-while-revalidate",
        "Protects top-3 hot keys with single-flight, pre-warming, and origin concurrency limits; jittered TTLs avoid synchronized expiry",
        "Makes moderator refresh immediate with a version bump or delete-after-commit plus rebuild, and invalidates the CDN layer too",
        "Explains where a CDN helps (public, identical responses) and where it does not (per-player fresh score, personalised responses), and lists metrics",
      ],
      modelAnswer:
        "Split the problem into three reads with different freshness contracts. (1) The public top-100 list: identical for every visitor, tolerates up to 10 seconds of staleness, and has extremely skewed popularity. (2) A player's own latest score: individual, must include the game just finished. (3) Moderator refresh: rare, must take effect promptly.\n\nTop-100 list. Treat it as derived data, not a live query. A background worker recomputes the top 100 every few seconds (or maintains it incrementally in a Redis sorted set from score events) and publishes a snapshot under a versioned key, for example leaderboard:v42. The API reads that snapshot cache-aside from Redis; on a miss it loads the snapshot from the database or rebuilds it under single-flight. Give the snapshot a TTL longer than the refresh period, with jitter, and let the worker write the next version before the old one expires, so readers rarely miss. If the vast majority of the 20,000 requests/s are anonymous and identical, serve the snapshot from a CDN with Cache-Control: public, max-age=5, stale-while-revalidate=10, keyed by a versioned URL such as /leaderboard/top100?v=42. Purging becomes a version bump, not a purge-everything operation. The CDN absorbs the flash traffic near users; Redis protects the database on cache misses; single-flight in each API instance plus a cap on concurrent database queries prevents a stampede when the snapshot is rebuilt.\n\nTop-3 hot keys. They are the hottest entries, so precompute them and apply the same versioned snapshot, single-flight, and stale-while-revalidate. With jittered TTLs and background refresh ahead of expiry, no client ever waits on a rebuild. If you cache individual entries, replicate or keep them in an in-process cache with a very short TTL as a second line of defence, and accept a few seconds of staleness, which the product allows.\n\nPlayer's own score. Serve it by player id from Redis (cache-aside, key score:v3:player_id) backed by the database. After a game result is committed, the score service updates or deletes that player's key before acknowledging the result, so the next read sees the new value; if a read hits a miss, single-flight recomputes it. This is a small key, so per-player writes are cheap. Do not serve this from a shared CDN cache, and do not bury it in the top-100 snapshot.\n\nModerator refresh. The button increments the leaderboard version (for example v42 → v43), recomputes and writes the new snapshot, and the CDN and API immediately switch to the new versioned URL or key. Old versions expire naturally. This avoids purging every edge location and avoids the invalidation race, because new readers never see the old key.\n\nWhat the CDN does not solve: per-player fresh score reads, personalised content, and consistency after a write. Those belong at the application and data layer.\n\nMeasure: hit ratio at CDN and Redis, origin/DB queries per second, snapshot age and recompute duration, stale-serve rate, p95/p99 latency at each layer, evictions, single-flight wait time, moderator refresh latency, and the rate of 'score mismatch' reports. Load-test the tournament scenario with the top-3 keys forced to expire together, then verify that jitter and background refresh prevent a database spike.",
    },
    questions: [
      {
        id: "m10-l01-q1",
        lessonId: "m10-l01",
        conceptId: "m10-c1",
        type: "scenario",
        prompt: "Which description of what happened is correct?",
        scenario:
          "A team counts ad clicks in Redis and flushes increments to the database every 30 seconds (write-behind). The Redis node restarts without persistence configured and loses its in-memory data. The last 30 seconds of acknowledged increments — about 40,000 clicks — vanish from the database.",
        options: [
          {
            id: "a",
            text: "This is the write-behind trade-off: writes were acknowledged before they were durable in the database, so a cache failure lost recent acknowledged writes. Writing to the database first, or write-through, would not lose acknowledged writes this way.",
          },
          {
            id: "b",
            text: "This is a cache-aside bug; cache-aside always delays database writes by 30 seconds.",
          },
          {
            id: "c",
            text: "This is impossible because Redis persists every write to disk synchronously by default before acknowledging it.",
          },
          {
            id: "d",
            text: "This shows why reads should use read-through; read-through would have kept the clicks.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. Write-behind acknowledges the write once the cache is updated and flushes to the database later. Until that flush commits, the cache is the only copy, so a crash without persistence loses acknowledged data. That is an acceptable trade for some counters or telemetry where loss is tolerable; it is unacceptable for orders, payments, or anything a user was told succeeded. Cache-aside or write-through acknowledges only after the database write succeeds.",
          concept:
            "Write-behind optimises write latency and absorbs write bursts at the cost of a durability window. Write-through and cache-aside write the database synchronously and do not lose acknowledged writes when a cache node dies.",
          production:
            "If write-behind is used for click counts, state the tolerance, configure persistence and replication for the cache, and accept that even then an asynchronous flush can be lost. Keep the authoritative count or ledger in the database for anything that must not vanish.",
          interview:
            "Identify the pattern from the symptom: acknowledged writes existed only in the cache. Then contrast write-through and cache-aside, and note where write-behind is legitimately used.",
          options: {
            a: "Correct. The write is acknowledged before the database commit, so the cache failure loses recent writes; synchronous database-first patterns do not have this window.",
            b: "Incorrect. Cache-aside writes to the database first and then deletes or updates the cache; it never delays the authoritative write.",
            c: "Incorrect. Redis persistence (RDB and AOF) is configurable and asynchronous by default; it does not synchronously fsync every write before acknowledging, and data since the last snapshot or fsync can be lost.",
            d: "Incorrect. Read-through only affects how cache misses load data; it does not make writes durable.",
          },
        },
        difficulty: 2,
        position: 1,
      },
      {
        id: "m10-l01-q2",
        lessonId: "m10-l01",
        conceptId: "m10-c2",
        type: "multi",
        prompt: "Which statements about TTLs, eviction, and invalidation are accurate? Select all that apply.",
        options: [
          {
            id: "a",
            text: "A TTL bounds how long a value may be served, but within that TTL the cached value can be stale after the source changes.",
          },
          {
            id: "b",
            text: "LFU evicts the least recently used entry, while LRU evicts the entry with the fewest accesses.",
          },
          {
            id: "c",
            text: "In cache-aside, a read that missed just before a write can repopulate the cache with the old value after the writer deletes the key, leaving it stale until the TTL expires.",
          },
          {
            id: "d",
            text: "Longer TTLs are always safe because they improve the hit ratio.",
          },
        ],
        correct: ["a", "c"],
        explanation: {
          correct:
            "a and c are accurate. TTL is a bound on staleness, not a freshness guarantee within the window. The cache-aside miss-then-write race can restore an old value after invalidation, leaving the cache stale until the TTL expires.",
          concept:
            "TTL, eviction, and invalidation are separate controls: TTL limits age, eviction limits memory, and invalidation reacts to changes. LRU evicts the least recently used entry and LFU the least frequently used; their interactions with TTL create stale windows and cache pollution.",
          production:
            "Use jittered TTLs to avoid synchronized expiry, choose LFU or a scan-resistant policy when rare bulk scans could push hot keys out (cache pollution), and treat TTL as the backstop that makes imperfect invalidation survivable. For volatile data, delete keys after commit and consider versioned keys to close the repopulation race.",
          interview:
            "Interviewers listen for the order: LRU is recency, LFU is frequency, and TTL is age. Then mention that invalidation has races, so a bounded TTL is still required even with delete-on-write.",
          options: {
            a: "Correct. Until the TTL expires (or the key is invalidated), the cache can serve whatever copy it holds, even if the database changed a second after it was cached.",
            b: "Incorrect. The definitions are swapped: LRU evicts the least recently used entry, while LFU evicts the least frequently used. Under LRU, a scan of one-off keys can push hot keys out.",
            c: "Correct. This is the classic cache-aside invalidation race; bounded TTLs and versioning limit how long the stale value survives.",
            d: "Incorrect. Longer TTLs raise the hit ratio only if the data does not change often; they also lengthen the stale window and increase memory use.",
          },
        },
        difficulty: 2,
        position: 2,
      },
      {
        id: "m10-l01-q3",
        lessonId: "m10-l01",
        conceptId: "m10-c3",
        type: "scenario",
        prompt: "What happens after the in-process single-flight map is added?",
        scenario:
          "A product key with a 60-second TTL serves 12,000 requests per second across 10 API instances. The hit ratio is 99.5%, yet every minute the database receives a burst of about 3,000 identical queries within a few hundred milliseconds. A developer adds an in-process single-flight map around the cache-miss path on every instance.",
        options: [
          {
            id: "a",
            text: "Each instance coalesces its own misses, so the database sees at most 10 concurrent recomputations instead of thousands; pair it with stale-while-revalidate, jittered or early refresh, or a shared refresh so the origin stays protected.",
          },
          {
            id: "b",
            text: "The burst disappears completely, because the in-process map is shared by all ten instances.",
          },
          {
            id: "c",
            text: "The database burst doubles because single-flight causes every instance to retry the query twice.",
          },
          {
            id: "d",
            text: "Nothing changes, because single-flight only helps write-through caches.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. In-process state is not shared across instances, so single-flight collapses thousands of waiting requests per instance into one recomputation each. That is already a huge reduction, but ten instances can still send ten identical queries at the moment of expiry, and the burst repeats every minute. Serving stale content while one refresh runs, jittering and refreshing ahead of expiry, or coordinating the refresh through a shared lock removes the repeated origin bursts.",
          concept:
            "Request coalescing limits duplicate work per process; a stampede on a hot key needs protection at the cache layer and around the origin as well, especially across many application instances.",
          production:
            "Measure origin queries per second and p99, not just hit ratio: a 99.5% hit ratio still produced a database burst every minute. Pre-warm predictable hot keys and cap concurrent origin queries with timeouts so remaining bursts degrade gracefully.",
          interview:
            "Say explicitly what single-flight does and does not cover. Per-process maps reduce N concurrent misses to one per process; cross-instance coordination or stale serving reduces it further; jitter and early refresh stop synchronized expiry in the first place.",
          options: {
            a: "Correct. Single-flight is per process: thousands of misses become one query per instance, but cross-instance refresh and stale serving are still needed to protect the origin robustly.",
            b: "Incorrect. An in-process map lives inside each instance's memory and is not shared across the ten instances.",
            c: "Incorrect. Single-flight suppresses duplicate concurrent calls; it does not add retries or double the queries.",
            d: "Incorrect. Single-flight is a read-path stampede mitigation for cache-aside and read-through caches; it is not specific to write-through.",
          },
        },
        difficulty: 3,
        position: 3,
      },
      {
        id: "m10-l01-q4",
        lessonId: "m10-l01",
        conceptId: "m10-c1",
        type: "scenario",
        prompt: "What is the cause and the correct fix?",
        scenario:
          "A product page is personalised with the shopper's name and cart count. A developer sets Cache-Control: public, max-age=300 on the HTML response, and the CDN caches it keyed by URL alone. Minutes later, shoppers report seeing another person's name and cart count on the page.",
        options: [
          {
            id: "a",
            text: "A shared CDN cache stored a personalised response under a shared URL key. Mark personalised HTML Cache-Control: private, no-store (or serve it from the origin and cache only non-personalised fragments and assets); reserve public caching for non-personalised responses.",
          },
          {
            id: "b",
            text: "The CDN needs a longer TTL so the page does not change while a request is in flight.",
          },
          {
            id: "c",
            text: "Redis evicted the user's session; configure LRU eviction on the CDN.",
          },
          {
            id: "d",
            text: "The database returned another user's row under Read Committed; switch to Serializable isolation.",
          },
        ],
        correct: ["a"],
        explanation: {
          correct:
            "a. public tells every shared cache that the response is safe to reuse for any user, and the CDN keyed it only by URL, so the first shopper's personalised HTML was served to others. Personalised responses must be marked private, no-store (or not cached at shared layers at all), and shared caches should hold only identical, non-personalised content. If the page must be fast and personalised, render the shell statically, cache it publicly, and load the personalised fragments with private or uncached requests.",
          concept:
            "Cache layers differ in who shares them. Browser caches are per user; CDNs and reverse proxies are shared by everyone, so their keys and Cache-Control directives must keep personalised data out of public entries.",
          production:
            "Audit Cache-Control on every HTML and JSON response that depends on authentication. Use Vary carefully (for example Vary: Accept-Encoding, and never rely on Cookie as a safe sharing key), and add tests or a lint rule that flags public caching on authenticated routes.",
          interview:
            "Name the layer and the exact directive mismatch: shared cache, public response, URL-only key, personalised content. Then give the layered fix: private/no-store for personalised HTML, public caching for static assets and shared fragments.",
          options: {
            a: "Correct. public opted the personalised HTML into shared caching, and the URL-only key made one user's page another user's page.",
            b: "Incorrect. A longer TTL extends how long the wrong page is served to the wrong people.",
            c: "Incorrect. Session storage in Redis is unrelated; the leak came from the CDN serving a cached response created for a different shopper.",
            d: "Incorrect. The database returned the correct row for each request; the CDN answered later requests without consulting the database or the session at all.",
          },
        },
        difficulty: 2,
        position: 4,
      },
      {
        id: "m10-l01-q5",
        lessonId: "m10-l01",
        conceptId: "m10-c2",
        type: "short",
        prompt:
          "Your team caches product prices in Redis for 10 minutes. Product managers complain that sale prices take too long to appear, while checkout must always charge the live price. Propose a caching strategy for a high-traffic catalogue: say what may be cached and for how long, how price changes are invalidated, how you would protect a hot product key when it expires, and what you would monitor.",
        rubric: [
          {
            id: "display-vs-authority",
            label: "Separates display caching from checkout authority: checkout reads or revalidates the live price in the database, cache serves display or browse",
            keywords: [
              ["checkout","checkouts","purchase","purchases","payment","payments","order","orders","charge","charges","charged","charging"],
              ["database", "authoritative", "authority", "source of truth", "live", "revalidat", "verify", "current price"],
            ],
          },
          {
            id: "ttl-and-invalidation",
            label: "Sets a short or jittered TTL and invalidates explicitly on price change (delete or update after commit, versioned keys, events)",
            keywords: [
              ["ttl","ttls","expire","expires","expired","expiry","short","shorter","jitter","jittered","seconds","minutes"],
              ["invalidate","invalidates","invalidated","invalidation","delete","deletes","deleting","version","versioned","versions","event","events","purge","purging","update the key","after commit","bump","bumps","bumping"],
            ],
          },
          {
            id: "stampede-protection",
            label: "Protects hot keys from stampedes with single-flight or request coalescing, stale-while-revalidate, jitter, early refresh, or pre-warming",
            keywords: [
              ["stampede","stampedes","thundering","herd","hot key","hot keys","coalesc","coalescing","single-flight","single flight","singleflight","lock","locks","locking","dogpile"],
              ["stale-while-revalidate","stale while revalidate","jitter","jittered","jittering","early","pre-warm","pre-warming","prewarmed","prewarm","stale","stale-if-error","one request","refresh ahead","single-flight","singleflight","coalescing"],
            ],
          },
          {
            id: "monitoring",
            label: "Monitors hit ratio, origin load, stale window or age, and price mismatches at checkout",
            keywords: [
              ["monitor","monitoring","monitors","measure","measures","measuring","metric","metrics","hit ratio","hit rate","alert","alerts","dashboard","dashboards","log","logs","logging","track","tracks","tracking"],
              ["origin","origins","stale","age","mismatch","mismatches","repric","reprices","repricing","hit ratio","hit rate","latency","load","loads"],
            ],
          },
        ],
        minLength: 70,
        passScore: 0.6,
        explanation: {
          correct:
            "A strong answer separates what can be stale from what cannot. Product page display data can be cached, but with a short TTL (say 30–60 seconds) plus jitter, and price changes should invalidate or version the affected keys after the database commit so sale prices usually appear within a second or two. Checkout must not trust the cache: it re-reads the authoritative price in the database within the order transaction and either charges that price or tells the user the price changed. Hot product keys need stampede protection — single-flight per key, stale-while-revalidate, early refresh or pre-warming for flash sales, and jittered TTLs — plus an origin concurrency limit. Monitoring should cover hit ratio, origin queries per second, stale-serve rate, cache age for hot keys, and the rate at which checkout reprices or rejects because the displayed price differed.",
          concept:
            "TTL bounds staleness, explicit invalidation shortens the common case, and checkout is the authority boundary where cached data must never decide the amount charged.",
          production:
            "A cache is not a consistency mechanism on its own. The invalidation race means a stale price can survive until TTL if a reader repopulates an old value, so keep TTLs short for prices and make checkout verify. Version keys when the cached shape changes, and plan for the cache being empty after a restart.",
          interview:
            "State the authority boundary first, then TTL and invalidation, then stampede protection, then metrics. That order shows you think about correctness before performance.",
        },
        difficulty: 3,
        position: 5,
      },
    ],
    teachBack: {
      prompt:
        "Explain to a product manager why a product page may show a price that is a few minutes old, why that can be acceptable while checkout must still charge the current price, what can go wrong when a popular cached page expires, and why a shopper's personalised content must never come from a shared cache. Give one mitigation for each risk.",
      audience: "A product manager who owns the catalogue and the flash-sale roadmap.",
      rubric: [
        {
          id: "cache-copy-and-ttl",
          label: "Explains the cache as a copy and TTL as a deliberate staleness trade-off",
          keywords: [
            ["copy", "copies", "cached", "cache", "fridge", "shortcut"],
            ["ttl", "stale", "minutes", "seconds", "expire", "fresh", "delay", "old"],
          ],
        },
        {
          id: "display-vs-checkout",
          label: "Separates display staleness from checkout authority: checkout verifies the current price",
          keywords: [
            ["checkout","checkouts","purchase","purchases","payment","payments","charge","charges","charged","charging","buy","buying"],
            ["database", "authoritative", "source of truth", "live", "revalidat", "current price", "verify", "confirm"],
          ],
        },
        {
          id: "stampede-and-mitigation",
          label: "Explains the stampede risk when a popular entry expires or is invalidated, and names a mitigation",
          keywords: [
            ["stampede", "thundering", "herd", "all at once", "many requests", "collapse", "coalesc", "same time", "expire", "expires"],
            ["single-flight", "single flight", "stale-while-revalidate", "stale while revalidate", "jitter", "one request", "lock", "warm", "refresh", "stale"],
          ],
        },
        {
          id: "personalisation-risk",
          label: "Mentions that personalised pages must not be publicly cached, or how they are kept private",
          keywords: [
            ["personal","personalised","personalized","private","user","users","shared","leak","leaks","login","logged"],
            ["no-store", "no store", "private", "vary", "not cache", "don't cache", "do not cache", "separate", "fragment", "origin", "server"],
          ],
        },
      ],
      sampleAnswer:
        "A cache is a fast copy of data kept close to the user — like keeping milk in the fridge instead of driving to the supermarket for every cup of tea. The TTL is the 'best before' time we put on that copy. It means a product page can show a price that is up to a minute or two old, which is a deliberate trade: the site stays fast and the database is not flooded. When the price changes, we also try to refresh the copy right away, but the TTL is our safety net.\n\nThat is acceptable for browsing because the worst case is a shopper briefly seeing the previous price. Checkout is different: it always re-reads the current price from the database before charging, so nobody pays a price that is not live. If the price changed since the page loaded, checkout tells the shopper rather than quietly charging the new amount.\n\nThe risky moment is when a popular page's copy expires. If thousands of people ask for it at once, every request may try to rebuild the same copy from the database simultaneously — a stampede — and that can slow down the whole site. We prevent it in three ways: only one request rebuilds while the others briefly get the almost-current copy (single-flight and stale-while-revalidate), slightly random TTLs so popular pages do not all expire together, and pre-warming pages we know will be hot before a flash sale. Finally, personalised content like a shopper's name or cart never goes into the shared cache; it is marked private or loaded separately, because a shared copy could otherwise show one person's details to another.",
      passScore: 0.65,
    },
    summary: {
      takeaways: [
        "Cache patterns decide who fills the cache and when the source of truth is written: cache-aside and read-through for lazy reads, write-through for synchronous warm writes, write-behind only where losing recent acknowledged writes is acceptable.",
        "TTL bounds staleness, eviction (LRU/LFU) bounds memory, and invalidation reacts to change — no strategy removes the cache-aside invalidation race, so short TTLs and versioned keys are the backstop.",
        "Caches live at the browser, CDN, application, distributed-cache, and database layers; shared caches must never hold personalised responses, and each layer needs its own freshness story.",
        "Hot keys and cold caches cause stampedes; use single-flight, stale-while-revalidate, jittered TTLs, early refresh, pre-warming, negative caching, and origin concurrency limits, and monitor origin load rather than hit ratio alone.",
      ],
      interviewLine:
        "I decide staleness per field, cache display data with TTL and post-commit invalidation, keep checkout authoritative on the database, and protect hot keys from stampedes with coalescing, stale serving, and jitter — with hit ratio and origin load measured separately.",
      furtherReading: [
        {
          title: "MDN Web Docs: HTTP Caching",
          publisher: "Mozilla",
          url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Redis Docs: Key Eviction",
          publisher: "Redis",
          url: "https://redis.io/docs/latest/develop/reference/eviction/",
          verifiedOn: "2026-12-25",
        },
        {
          title: "Amazon Builders' Library: Caching Challenges and Strategies",
          publisher: "Amazon Web Services",
          url: "https://aws.amazon.com/builders-library/caching-challenges-and-strategies/",
          verifiedOn: "2026-12-25",
        },
      ],
    },
  },
];
