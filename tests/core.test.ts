import test from "node:test";
import assert from "node:assert/strict";
import {
  applyEvidence,
  emptyMastery,
  evaluateQuestion,
  evaluateRubric,
  scheduleNextReview,
  stateFromSnapshot,
  type Evidence,
  type MasterySnapshot,
} from "../src/lib/learning";
import { cacheBreakEvenReuses, estimateUsageCost, formatCompact } from "../src/lib/pricing";
import { getAiConfig } from "../src/lib/ai";
import { appOrigin, getGoogleAuthConfig, googleRedirectUri } from "../src/lib/googleAuth";
import {
  cacheRequest,
  createCacheState,
  createQueueState,
  estimateCapacity,
  mulberry32,
  queueBacklog,
  runCachePattern,
  simulateScale,
  tickQueue,
  type CacheConfig,
  type QueueConfig,
} from "../src/lib/simulators";
import { chunkText, generateExtractiveAnswer, lexicalTokens, RAG_DEMO_DOCUMENTS, retrieveChunks, simulateEmbedding } from "../src/lib/rag";
import { estimateTokenCount, segmentText } from "../src/lib/tokens";
import { LESSONS, MODULES, CASE_STUDIES, INTERVIEW_SCENARIOS, FINAL_ASSESSMENT, CONCEPTS, QUESTIONS, LESSON_BY_ID, MODULE_BY_ID, DIAGNOSTIC_QUESTIONS, DIAGNOSTIC_TOTAL } from "../src/content/index";
import { computeReadiness, findWeakConcepts, masteries } from "../src/lib/derive";
import { evaluateInterview, toEvaluable } from "../src/lib/interview";
import { estimateTokenCount as tokenCount } from "../src/lib/tokens";

const CACHE_CONFIG: CacheConfig = { capacity: 2, ttlTicks: 5, eviction: "lru", strategy: "cache-aside" };
const QUEUE_CONFIG: QueueConfig = { producersPerTick: 10, consumerCapacity: 10, maxAttempts: 3, retryDelayTicks: 2, failureRate: 0, down: false, idempotentConsumer: true, ackFailureRate: 0 };

test("objective question evaluation explains correct and incorrect answers", () => {
  const lesson = LESSON_BY_ID["m01-l01"];
  const q = lesson.questions.find((item) => item.type === "mcq" || item.type === "scenario");
  assert.ok(q, "expected an objective question");
  const correct = evaluateQuestion(q!, { selected: q!.correct });
  assert.equal(correct.isCorrect, true);
  assert.equal(correct.score, 1);
  assert.ok(correct.feedback.correct.length > 20);
  const wrongIds = (q!.options ?? []).map((o) => o.id).filter((id) => !q!.correct?.includes(id));
  const wrong = evaluateQuestion(q!, { selected: [wrongIds[0]] });
  assert.equal(wrong.isCorrect, false);
  assert.ok(wrong.feedback.optionFeedback);
});

test("multi-select requires the full set and gives partial credit only", () => {
  const lesson = LESSON_BY_ID["m05-l01"];
  const q = lesson.questions.find((item) => item.type === "multi");
  if (!q) return;
  assert.ok((q.correct?.length ?? 0) >= 2);
  const exact = evaluateQuestion(q, { selected: q.correct });
  assert.equal(exact.isCorrect, true);
  const partial = evaluateQuestion(q, { selected: [q.correct![0]] });
  assert.equal(partial.isCorrect, false);
  assert.ok(partial.score > 0 && partial.score < 1);
  const extra = evaluateQuestion(q, { selected: [...q.correct!, ...(q.options ?? []).map((o) => o.id).filter((id) => !q.correct?.includes(id))] });
  assert.equal(extra.isCorrect, false);
});

test("open-response rubric accepts paraphrases and reports missing ideas", () => {
  const lesson = LESSON_BY_ID["m09-l01"];
  const q = lesson.questions.find((item) => item.type === "short");
  assert.ok(q?.rubric);
  const full = evaluateQuestion(q!, { text: q!.explanation.correct });
  assert.equal(full.isCorrect, true);
  const empty = evaluateQuestion(q!, { text: "It is about transactions." });
  assert.equal(empty.isCorrect, false);
  assert.ok((empty.feedback.missed?.length ?? 0) > 0);
  const rubric = evaluateRubric("A queue buffers bursts. Use backoff and jitter for retries, and a dead letter queue for poison messages.", [
    { id: "buffer", label: "Buffers bursts", keywords: [["buffer", "queue", "decouple"]] },
    { id: "retry", label: "Backoff with jitter", keywords: [["backoff", "exponential"], ["jitter"]] },
  ]);
  assert.equal(rubric.criteria.every((c) => c.met), true);
  assert.equal(evaluateRubric("no relevant words here at all", [{ id: "x", label: "x", keywords: [["queue"]] }]).passed, false);
});

test("one correct answer never demonstrates mastery; repeated evidence is required", () => {
  const first = applyEvidence(null, { correct: true, kind: "knowledge_check", questionType: "mcq" });
  assert.equal(first.state, "learning");
  assert.ok(first.strength < 40);
  let snapshot: MasterySnapshot = emptyMastery();
  const evidence: Evidence[] = [
    { correct: true, kind: "knowledge_check", questionType: "mcq" },
    { correct: true, kind: "knowledge_check", questionType: "multi" },
    { correct: true, kind: "knowledge_check", questionType: "scenario" },
    { correct: true, kind: "teach_back", questionType: "short" },
  ];
  for (const item of evidence) snapshot = applyEvidence(snapshot, item);
  assert.notEqual(snapshot.state, "demonstrated", "no recall evidence yet");
  snapshot = applyEvidence(snapshot, { correct: true, kind: "review_recall", grade: 3 });
  snapshot = applyEvidence(snapshot, { correct: true, kind: "review_recall", grade: 4 });
  assert.equal(snapshot.state, "demonstrated");
  assert.ok(snapshot.evidenceCount >= 6);
});

test("lapses move a concept to needs revision and can be recovered", () => {
  let snapshot = emptyMastery();
  for (const item of [
    { correct: true, kind: "knowledge_check", questionType: "mcq" },
    { correct: true, kind: "knowledge_check", questionType: "scenario" },
  ] as Evidence[]) snapshot = applyEvidence(snapshot, item);
  snapshot = applyEvidence(snapshot, { correct: false, kind: "review_recall", grade: 1 });
  assert.equal(stateFromSnapshot({ ...snapshot, lapses: 2, strength: 40 }), "needs_revision");
  snapshot = applyEvidence(snapshot, { correct: true, kind: "review_recall", grade: 4 });
  snapshot = applyEvidence(snapshot, { correct: true, kind: "teach_back", questionType: "short" });
  assert.equal(snapshot.state, "developing");
});

test("spaced repetition follows 1, 3, 7, 14, 30 day ladder and adapts to grades", () => {
  let srs = scheduleNextReview(null, 3);
  assert.equal(srs.intervalDays, 1);
  srs = scheduleNextReview(srs, 3);
  assert.equal(srs.intervalDays, 3);
  srs = scheduleNextReview(srs, 3);
  assert.equal(srs.intervalDays, 7);
  srs = scheduleNextReview(srs, 3);
  assert.equal(srs.intervalDays, 14);
  srs = scheduleNextReview(srs, 3);
  assert.equal(srs.intervalDays, 30);
  const hard = scheduleNextReview({ ...srs, repetitions: 2, intervalDays: 7 }, 2);
  assert.equal(hard.intervalDays, 8.4);
  assert.ok(hard.ease < srs.ease);
  const easy = scheduleNextReview({ intervalDays: 1, ease: 2.5, repetitions: 0, lapses: 0, reviewCount: 0 }, 4);
  assert.equal(easy.intervalDays, 3);
  assert.ok(easy.ease > 2.5);
  const again = scheduleNextReview(srs, 1);
  assert.ok(again.intervalDays < 0.01, "Again returns in about ten minutes");
  assert.equal(again.repetitions, 0);
  assert.equal(again.lapses, 1);
});

test("AI cost formula separates uncached input, cached input, cache writes, and output", () => {
  const pricing = { provider: "Test", model_id: "m", display_name: "Test", input_per_million: 2, cached_input_per_million: 0.2, output_per_million: 10, cache_write_per_million: 2.5, currency: "USD" };
  const result = estimateUsageCost({ users: 1, requestsPerUserPerDay: 1, inputTokens: 1_000_000, outputTokens: 100_000, cachedInputPercent: 50, cacheWritePercent: 10, daysPerMonth: 1, pricing });
  // uncached 400k * $2/M = 0.8; cached 500k * $0.2/M = 0.1; write 100k * $2.5/M = 0.25; output 100k * $10/M = 1.0
  assert.ok(Math.abs(result.costPerRequestInput - 0.8) < 1e-9);
  assert.ok(Math.abs(result.costPerRequestCachedInput - 0.1) < 1e-9);
  assert.ok(Math.abs(result.costPerRequestCacheWrite - 0.25) < 1e-9);
  assert.ok(Math.abs(result.costPerRequestOutput - 1.0) < 1e-9);
  assert.ok(Math.abs(result.costPerRequest - 2.15) < 1e-9);
  assert.equal(result.monthlyCost, result.costPerRequest);
  assert.equal(result.warnings.length, 0);

  const scaled = estimateUsageCost({ users: 10_000, requestsPerUserPerDay: 8, inputTokens: 6_000, outputTokens: 700, cachedInputPercent: 50, cacheWritePercent: 0, daysPerMonth: 30, pricing });
  assert.equal(scaled.requestsPerDay, 80_000);
  assert.equal(scaled.requestsPerMonth, 2_400_000);
  assert.equal(scaled.monthlyCachedInputTokens, 80_000 * 30 * 3_000);

  const noCachedPrice = estimateUsageCost({ users: 1, requestsPerUserPerDay: 1, inputTokens: 1000, outputTokens: 0, cachedInputPercent: 50, pricing: { ...pricing, cached_input_per_million: null } });
  assert.ok(noCachedPrice.warnings.some((w) => w.includes("no cached-input price")));
  assert.ok(Math.abs(noCachedPrice.costPerRequest - (1000 * 2) / 1e6) < 1e-12);
  assert.equal(cacheBreakEvenReuses(2, 2.5, 0.2), 1, "5m-style write premium is recovered on the first reuse");
  assert.equal(cacheBreakEvenReuses(2, 4, 0.2), 2, "2x write premium needs two reuses");
  assert.equal(formatCompact(2_400_000), "2.4M");
});

test("capacity estimator arithmetic is reproducible and linear in retention", () => {
  const base = estimateCapacity({ dailyActiveUsers: 10_000_000, requestsPerUserPerDay: 20, payloadKb: 2, responseKb: 18, writePercent: 10, peakMultiplier: 3, retentionDays: 365, replicationFactor: 3, recordKb: 4 });
  assert.equal(base.requestsPerDay, 200_000_000);
  assert.ok(Math.abs(base.averageRps - 2314.8148) < 0.01);
  assert.ok(Math.abs(base.peakRps - 6944.444) < 0.01);
  assert.ok(Math.abs(base.rawDailyStorageGb - 80) < 1e-9); // 20M writes × 4 KB = 80 GB
  assert.ok(Math.abs(base.replicatedStorageTb - 87.6) < 1e-9); // 80 GB × 365 × 3 / 1000
  assert.equal(base.peakReadRps, base.peakRps * 0.9);
  const doubleRetention = estimateCapacity({ dailyActiveUsers: 10_000_000, requestsPerUserPerDay: 20, payloadKb: 2, responseKb: 18, writePercent: 10, peakMultiplier: 3, retentionDays: 730, replicationFactor: 3, recordKb: 4 });
  assert.ok(Math.abs(doubleRetention.replicatedStorageTb - base.replicatedStorageTb * 2) < 1e-9);
});

test("cache simulator: hits, misses, TTL expiry, eviction, writes, stale reads, invalidation", () => {
  let state = createCacheState(["a", "b", "c"]);
  state = cacheRequest(state, "a", "read", CACHE_CONFIG);
  assert.equal(state.misses, 1);
  assert.equal(state.dbReads, 1);
  state = cacheRequest(state, "a", "read", CACHE_CONFIG);
  assert.equal(state.hits, 1);
  assert.equal(state.dbReads, 1);
  // cache-aside write makes cached copy stale
  state = cacheRequest(state, "a", "write", CACHE_CONFIG);
  assert.equal(state.db.a.version, 2);
  state = cacheRequest(state, "a", "read", CACHE_CONFIG);
  assert.equal(state.staleReads, 1);
  // invalidate then read gets fresh version
  state = cacheRequest(state, "a", "invalidate", CACHE_CONFIG);
  state = cacheRequest(state, "a", "read", CACHE_CONFIG);
  assert.equal(state.staleReads, 1);
  assert.equal(state.entries.a.version, 2);
  // LRU eviction with capacity 2
  let lru = createCacheState(["a", "b", "c"]);
  lru = runCachePattern(lru, ["a", "b", "a", "c"], "read", CACHE_CONFIG);
  assert.equal(lru.evictions, 1);
  assert.ok(lru.entries.a && lru.entries.c && !lru.entries.b, "b was least recently used");
  // write-through keeps cache fresh
  let wt = createCacheState(["a"]);
  wt = cacheRequest(wt, "a", "read", { ...CACHE_CONFIG, strategy: "write-through" });
  wt = cacheRequest(wt, "a", "write", { ...CACHE_CONFIG, strategy: "write-through" });
  wt = cacheRequest(wt, "a", "read", { ...CACHE_CONFIG, strategy: "write-through" });
  assert.equal(wt.staleReads, 0);
  assert.equal(wt.entries.a.version, 2);
  // TTL expiry
  let ttl = createCacheState(["a"]);
  ttl = cacheRequest(ttl, "a", "read", { ...CACHE_CONFIG, capacity: 2, ttlTicks: 2 });
  ttl = cacheRequest(ttl, "a", "read", { ...CACHE_CONFIG, capacity: 2, ttlTicks: 2 });
  ttl = cacheRequest(ttl, "a", "read", { ...CACHE_CONFIG, capacity: 2, ttlTicks: 2 });
  assert.equal(ttl.expirations, 1);
  assert.equal(ttl.misses, 2);
});

test("queue simulator: stable queue, outage backlog, retry, DLQ, duplicates vs idempotency", () => {
  let stable = createQueueState();
  const rng = mulberry32(1);
  for (let i = 0; i < 20; i++) stable = tickQueue(stable, { ...QUEUE_CONFIG, producersPerTick: 10, consumerCapacity: 12 }, rng);
  assert.equal(queueBacklog(stable), 0);
  assert.equal(stable.processed, 200);

  let backlog = createQueueState();
  for (let i = 0; i < 8; i++) backlog = tickQueue(backlog, { ...QUEUE_CONFIG, producersPerTick: 10, consumerCapacity: 10, down: true }, rng);
  assert.equal(queueBacklog(backlog), 80);
  for (let i = 0; i < 4; i++) backlog = tickQueue(backlog, { ...QUEUE_CONFIG, producersPerTick: 5, consumerCapacity: 15 }, rng);
  assert.equal(queueBacklog(backlog), 40);

  let failing = createQueueState();
  for (let i = 0; i < 20; i++) failing = tickQueue(failing, { ...QUEUE_CONFIG, producersPerTick: 2, consumerCapacity: 5, maxAttempts: 3, retryDelayTicks: 2, failureRate: 1 }, mulberry32(3));
  assert.ok(failing.dlq > 0);
  assert.equal(failing.processed, 0);

  let lostAck = createQueueState();
  for (let i = 0; i < 12; i++) lostAck = tickQueue(lostAck, { ...QUEUE_CONFIG, producersPerTick: 2, consumerCapacity: 5, failureRate: 0, ackFailureRate: 1, idempotentConsumer: true }, mulberry32(4));
  assert.ok(lostAck.deduplicated > 0);
  assert.equal(lostAck.duplicates, 0);

  let noDedupe = createQueueState();
  for (let i = 0; i < 12; i++) noDedupe = tickQueue(noDedupe, { ...QUEUE_CONFIG, producersPerTick: 2, consumerCapacity: 5, failureRate: 0, ackFailureRate: 1, idempotentConsumer: false }, mulberry32(4));
  assert.ok(noDedupe.duplicates > 0);
  assert.equal(noDedupe.deduplicated, 0);
});

test("scalability simulator identifies app and database bottlenecks", () => {
  const healthy = simulateScale({ rps: 600, servers: 3, serverCapacityRps: 500, cacheHitRate: 0.7, dbCapacityRps: 300, baseLatencyMs: 40 });
  assert.equal(healthy.status, "healthy");
  assert.equal(healthy.bottleneck, "none");
  // App capacity is 1000 RPS; add servers and DB becomes the bottleneck
  const dbBound = simulateScale({ rps: 3000, servers: 10, serverCapacityRps: 500, cacheHitRate: 0.5, dbCapacityRps: 1000, baseLatencyMs: 40 });
  assert.equal(dbBound.bottleneck, "database");
  assert.ok(dbBound.errorRate > 0);
  assert.equal(dbBound.dbRps, 1500);
  const appBound = simulateScale({ rps: 1200, servers: 2, serverCapacityRps: 500, cacheHitRate: 0.9, dbCapacityRps: 1000, baseLatencyMs: 40 });
  assert.equal(appBound.bottleneck, "app");
  assert.ok(appBound.errorsPerSecond > 0);
  assert.ok(appBound.suggestedServers >= 4);
  const cached = simulateScale({ rps: 1000, servers: 3, serverCapacityRps: 500, cacheHitRate: 0.9, dbCapacityRps: 200, baseLatencyMs: 40 });
  const uncached = simulateScale({ rps: 1000, servers: 3, serverCapacityRps: 500, cacheHitRate: 0.1, dbCapacityRps: 200, baseLatencyMs: 40 });
  assert.ok(cached.dbUtilization < uncached.dbUtilization);
  assert.ok(cached.p95LatencyMs < uncached.p95LatencyMs);
});

test("token segmentation is illustrative and handles text deterministically", () => {
  assert.ok(estimateTokenCount("System design is about trade-offs.") > 4);
  assert.ok(estimateTokenCount("internationalization") > estimateTokenCount("cat"));
  assert.equal(estimateTokenCount(""), 0);
  assert.ok(segmentText("Latency 840 ms!").some((piece) => piece.kind === "number"));
  const longText = "a".repeat(20);
  assert.equal(estimateTokenCount(longText), 5);
});

test("RAG pipeline chunks with overlap, ranks relevant chunks, cites, and abstains when unsupported", () => {
  const chunks = RAG_DEMO_DOCUMENTS.flatMap((doc) => chunkText(doc, 40, 8));
  assert.ok(chunks.length >= 6);
  for (const chunk of chunks) {
    assert.ok(chunk.text.length > 0);
    assert.ok(chunk.wordCount <= 40);
  }
  const vector = simulateEmbedding("opened item refund restocking fee");
  assert.equal(vector.length, 64);
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  assert.ok(Math.abs(norm - 1) < 1e-9);
  const hits = retrieveChunks("Can I return an opened item?", chunks, 3);
  assert.equal(hits.length, 3);
  assert.ok(hits[0].score >= hits[1].score && hits[1].score >= hits[2].score);
  assert.ok(hits[0].docTitle.includes("Returns"));
  const answer = generateExtractiveAnswer("Can I return an opened item?", hits);
  assert.equal(answer.abstained, false);
  assert.ok(answer.citations.length > 0);
  assert.ok(answer.answer.includes("[1]"));
  const unanswerable = retrieveChunks("What is the CEO's salary and holiday allowance?", chunks, 4);
  const abstained = generateExtractiveAnswer("What is the CEO's salary and holiday allowance?", unanswerable);
  assert.equal(abstained.abstained, true);
  assert.equal(abstained.citations.length, 0);
  const noHits = generateExtractiveAnswer("anything", []);
  assert.equal(noHits.abstained, true);
  assert.ok(lexicalTokens("The warehouses are shipping damaged items").some((token) => token.startsWith("warehous")));
});

test("curriculum integrity: 30 modules, 29 standard lessons, 12 case studies, rich assessments", () => {
  assert.equal(MODULES.length, 30);
  assert.equal(LESSONS.length, 29);
  assert.equal(CASE_STUDIES.length, 12);
  assert.equal(CONCEPTS.length, 87);
  assert.ok(QUESTIONS.length >= 116, "at least four knowledge checks per lesson");
  assert.equal(DIAGNOSTIC_TOTAL, DIAGNOSTIC_QUESTIONS.length);
  assert.ok(DIAGNOSTIC_QUESTIONS.length >= 10 && DIAGNOSTIC_QUESTIONS.length <= 15);
  const ids = new Set<string>();
  for (const mod of MODULES) {
    assert.ok(MODULE_BY_ID[mod.id]);
    assert.ok(mod.week >= 1 && mod.week <= 6);
    assert.ok(mod.title.length > 3 && mod.goal.length > 20);
    assert.ok(!ids.has(mod.id));
    ids.add(mod.id);
  }
  const lessonIds = new Set<string>();
  for (const lesson of LESSONS) {
    assert.ok(!lessonIds.has(lesson.id), `duplicate lesson ${lesson.id}`);
    lessonIds.add(lesson.id);
    assert.ok(MODULE_BY_ID[lesson.moduleId], `${lesson.id} has unknown module`);
    assert.ok(lesson.objective.length > 20);
    assert.ok(lesson.concepts.length >= 2, `${lesson.id} concepts`);
    assert.ok(lesson.questions.length >= 4, `${lesson.id} needs at least 4 questions`);
    assert.ok(lesson.questions.some((q) => q.type === "short" || q.type === "recall"), `${lesson.id} needs an open response`);
    assert.ok(lesson.questions.some((q) => q.type !== "short" && q.type !== "recall"), `${lesson.id} needs objective questions`);
    assert.ok(lesson.problem.prediction.options.length >= 3);
    assert.ok(lesson.worked.steps.length >= 3);
    assert.ok(lesson.practice.hints.length >= 2 && lesson.practice.modelAnswer.length > 80);
    assert.ok(lesson.teachBack.rubric.length >= 3 && lesson.teachBack.sampleAnswer.length > 60);
    assert.ok(lesson.summary.furtherReading.length >= 2);
    const lessonQuestionIds = new Set<string>();
    for (const concept of lesson.concepts) {
      assert.equal(concept.lessonId, lesson.id);
      assert.equal(concept.moduleId, lesson.moduleId);
      assert.ok(concept.keyIdeas.length >= 2);
      assert.ok(concept.recall.rubric.length >= 3);
    }
    for (const question of lesson.questions) {
      assert.ok(!lessonQuestionIds.has(question.id), `duplicate question ${question.id}`);
      lessonQuestionIds.add(question.id);
      assert.ok(lesson.concepts.some((c) => c.id === question.conceptId), `${question.id} references missing concept`);
      assert.ok(question.explanation.correct.length > 20);
      assert.ok(question.explanation.concept.length > 10);
      assert.ok(question.explanation.production.length > 10);
      assert.ok(question.explanation.interview.length > 10);
      if (question.type === "short" || question.type === "recall") {
        assert.ok((question.rubric?.length ?? 0) >= 3, `${question.id} rubric`);
        assert.equal(question.options, undefined);
      } else {
        assert.ok((question.options?.length ?? 0) >= 3, `${question.id} options`);
        assert.ok((question.correct?.length ?? 0) >= 1, `${question.id} correct`);
        for (const id of question.correct ?? []) assert.ok(question.options?.some((o) => o.id === id), `${question.id} correct id ${id}`);
        assert.ok(question.explanation.options && Object.keys(question.explanation.options).length >= 3, `${question.id} option feedback`);
      }
    }
    for (const prereq of lesson.prerequisites) {
      if (prereq === lesson.id) assert.fail(`${lesson.id} depends on itself`);
    }
  }
  for (const lesson of LESSONS) {
    for (const prereq of lesson.prerequisites) assert.ok(LESSON_BY_ID[prereq], `${lesson.id} prereq ${prereq} missing`);
  }
  // Interaction configs are present where the UI needs them.
  for (const lesson of LESSONS) {
    if (lesson.interaction.kind === "decision") {
      const config = lesson.interaction.config as { options?: unknown[]; expertNote?: string } | undefined;
      assert.ok(Array.isArray(config?.options) && config!.options!.length >= 4, `${lesson.id} decision options`);
      assert.ok(config?.expertNote, `${lesson.id} expertNote`);
    }
  }
  for (const caseStudy of CASE_STUDIES) {
    assert.ok(caseStudy.stages.length >= 5, `${caseStudy.id} stages`);
    for (const stage of caseStudy.stages) {
      assert.ok(stage.prompt.length > 30);
      assert.ok(stage.modelAnswer.length > 100);
      assert.ok(stage.expectedPoints.length >= 3);
    }
    assert.ok(caseStudy.apiDesign.length >= 4);
    assert.ok(caseStudy.referenceArchitecture.flow.length >= 4);
    assert.ok(caseStudy.tradeoffs.length >= 3);
    assert.ok(caseStudy.interviewTraps.length >= 3);
    assert.ok(caseStudy.sources.length >= 2);
  }
  assert.equal(INTERVIEW_SCENARIOS.length, 7);
  for (const scenario of INTERVIEW_SCENARIOS) {
    assert.ok(scenario.stages.length >= 10);
    const comps = new Set(scenario.stages.map((s) => s.competency));
    for (const expected of ["clarification", "requirements", "estimation", "api", "architecture", "scalability", "reliability", "security", "cost", "tradeoffs", "communication"]) {
      assert.ok(comps.has(expected as never), `${scenario.id} missing ${expected}`);
    }
  }
  assert.equal(FINAL_ASSESSMENT.stages.length, 12);
  assert.equal(new Set(FINAL_ASSESSMENT.stages.map((s) => s.competency)).size, 12);
});

test("every authored sample answer passes its own rubric; canonical wrong answers do not", () => {
  for (const lesson of LESSONS) {
    const teach = evaluateRubric(lesson.teachBack.sampleAnswer, lesson.teachBack.rubric, { minLength: 45, passScore: lesson.teachBack.passScore });
    assert.equal(teach.passed, true, `${lesson.id} teachBack sample failed: ${teach.missed.join(", ")}`);
    for (const q of lesson.questions) {
      if (q.type === "short" || q.type === "recall") {
        const evaluation = evaluateRubric(q.explanation.correct, q.rubric ?? [], { minLength: q.minLength ?? 70, passScore: q.passScore ?? 0.6 });
        assert.equal(evaluation.passed, true, `${q.id} explanation fails its own rubric: ${evaluation.missed.join(", ")}`);
        const bad = evaluateRubric("I would just add more servers and hope it works.", q.rubric ?? [], { minLength: q.minLength ?? 70, passScore: q.passScore ?? 0.6 });
        assert.equal(bad.passed, false, `${q.id} accepted an empty answer`);
      }
    }
    const recall = evaluateRubric(lesson.concepts[0].keyIdeas.join(". "), lesson.concepts[0].recall.rubric, { minLength: 10 });
    assert.ok(recall.score >= 0, `${lesson.id} recall rubric evaluable`);
  }
});

test("interview evaluator covers twelve competencies and does not reward unanswered stages", () => {
  const scenario = toEvaluable(INTERVIEW_SCENARIOS[0]);
  const blank = evaluateInterview(scenario, {});
  assert.equal(blank.overallScore, 0);
  assert.equal(blank.answeredStages, 0);
  assert.equal(blank.competencies.length, 12);
  const answers: Record<string, string> = {};
  for (const stage of scenario.stages) answers[stage.id] = stage.expertAnswer;
  const strong = evaluateInterview(scenario, answers);
  assert.ok(strong.overallScore >= 60, `expert answers scored ${strong.overallScore}`);
  assert.equal(strong.competencies.filter((c) => c.score !== null).length, 12);
  assert.equal(strong.answeredStages, scenario.stages.length);
  const finalEval = evaluateInterview(toEvaluable(FINAL_ASSESSMENT), Object.fromEntries(FINAL_ASSESSMENT.stages.map((s) => [s.id, s.expertAnswer])));
  assert.equal(finalEval.competencies.filter((c) => c.score !== null).length, 12);
  assert.ok(finalEval.overallScore >= 60);
  const jargon = evaluateInterview(scenario, Object.fromEntries(scenario.stages.map((s) => [s.id, "Kafka microservices Kubernetes sharding CAP theorem event sourcing CQRS."])));
  assert.ok(jargon.overallScore < 30, "terminology alone should not earn a high score");
});

test("AI config supports native DeepSeek Responses settings and defaults thinking off", () => {
  const keys = ["AI_PROVIDER", "AI_API_KEY", "AI_MODEL", "AI_BASE_URL", "AI_REASONING_EFFORT"] as const;
  const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  try {
    process.env.AI_PROVIDER = "deepseek";
    process.env.AI_API_KEY = "test-key";
    process.env.AI_MODEL = "deepseek-flash";
    delete process.env.AI_BASE_URL;
    delete process.env.AI_REASONING_EFFORT;
    const config = getAiConfig();
    assert.ok(config);
    assert.equal(config.provider, "deepseek");
    assert.equal(config.baseUrl, "https://api.deepseek.com");
    assert.equal(config.reasoningEffort, "none");
    process.env.AI_REASONING_EFFORT = "high";
    assert.equal(getAiConfig()?.reasoningEffort, "high");
    process.env.AI_PROVIDER = "openai";
    process.env.AI_MODEL = "gpt-6.1-terra";
    delete process.env.AI_REASONING_EFFORT;
    assert.equal(getAiConfig()?.reasoningEffort, null);
  } finally {
    for (const key of keys) {
      const value = saved[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("Google auth config requires both client credentials and derives the callback from APP_URL", () => {
  const keys = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "APP_URL"] as const;
  const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  try {
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_SECRET;
    assert.equal(getGoogleAuthConfig(), null);
    process.env.GOOGLE_CLIENT_ID = "client-id.apps.googleusercontent.com";
    assert.equal(getGoogleAuthConfig(), null);
    process.env.GOOGLE_CLIENT_SECRET = "secret";
    assert.deepEqual(getGoogleAuthConfig(), { clientId: "client-id.apps.googleusercontent.com", clientSecret: "secret" });
    process.env.APP_URL = "https://app.example.com/some/path";
    const request = new Request("http://internal.local/api/auth/google/start");
    assert.equal(appOrigin(request), "https://app.example.com");
    assert.equal(googleRedirectUri(request), "https://app.example.com/api/auth/google/callback");
  } finally {
    for (const key of keys) {
      const value = saved[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("readiness, weak concepts, and derive helpers work on empty and populated evidence", () => {
  const empty = computeReadiness([]);
  assert.equal(empty.overall, null);
  assert.ok(empty.dimensions.every((d) => d.score === null));
  const readiness = computeReadiness([
    { competency_scores: [{ id: "architecture", score: 80 }, { id: "scalability", score: 60 }, { id: "estimation", score: 50 }, { id: "communication", score: null }], overall_score: 63 },
  ]);
  assert.equal(readiness.overall, Math.round((70 + 50) / 2));
  const dims = Object.fromEntries(readiness.dimensions.map((d) => [d.id, d.score]));
  assert.equal(dims.architectural, 70);
  assert.equal(dims.estimation, 50);
  assert.equal(dims.technical, null);
  assert.equal(masteries(undefined), false);
  const weak = findWeakConcepts({ "m09-c1": { conceptId: "m09-c1", state: "needs_revision", strength: 30, evidenceCount: 4, correctCount: 2, applicationCorrect: 1, recallSuccesses: 1, lapses: 2, lastEvidenceAt: null } }, ["m01-c1"]);
  assert.equal(weak[0].concept.id, "m09-c1");
  assert.ok(weak.some((item) => item.concept.id === "m01-c1" && !item.mastery));
});
