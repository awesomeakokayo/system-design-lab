import { test, expect, type Page } from "@playwright/test";
import {
  CASE_STUDIES,
  DIAGNOSTIC_QUESTIONS,
  FINAL_ASSESSMENT,
  INTERVIEW_SCENARIOS,
  LESSON_BY_ID,
} from "../../src/content";
import { COMPETENCIES } from "../../src/lib/learning";
import { correctDiagnosticAnswers, exportData, makeAllReviewsDue, quickOnboard, startGuest } from "./helpers";

function unique(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}@example.com`;
}

test("onboarding → personalised dashboard → full lesson → teach-back → spaced review persists", async ({ page }) => {
  await startGuest(page);

  // Step 1: profile
  await page.getByRole("textbox", { name: /What should we call you/i }).fill("Ada");
  await page.getByRole("button", { name: /Early-career developer/i }).click();
  await page.getByRole("button", { name: /Prepare for system design interviews/i }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: /Start the diagnostic/i }).click();

  // Step 2: 14-question diagnostic, all correct.
  await expect(page.getByText("Question 01 / 14")).toBeVisible();
  for (let i = 0; i < DIAGNOSTIC_QUESTIONS.length; i++) {
    const question = DIAGNOSTIC_QUESTIONS[i];
    const correct = question.options.find((option) => option.id === question.correct[0]);
    if (!correct) throw new Error(`missing correct option for ${question.id}`);
    await page.locator('button[role="radio"]').filter({ hasText: correct.text }).first().click();
    const isLast = i === DIAGNOSTIC_QUESTIONS.length - 1;
    await page.getByRole("button", { name: isLast ? /See my starting point/i : /Next question/i }).click();
    if (!isLast) await expect(page.getByText(`Question ${String(i + 2).padStart(2, "0")} / 14`)).toBeVisible();
  }

  // Result screen
  await expect(page.getByRole("heading", { name: /Here.s where to start/i })).toBeVisible();
  await expect(page.getByText("100%")).toBeVisible();
  await page.getByRole("button", { name: /Open my dashboard/i }).click();
  await page.waitForURL("**/dashboard");
  const recommended = LESSON_BY_ID["m21-l01"];
  await expect(page.locator(".today-card .title")).toHaveText(recommended.title);

  // Full m01-l01 lesson
  const lesson = LESSON_BY_ID["m01-l01"];
  await page.goto("/learn/lessons/m01-l01");
  await expect(page.getByRole("heading", { name: lesson.title, exact: true })).toBeVisible();

  // Stage 1 — commit a prediction
  await page.locator(".prediction-card button.answer-option").first().click();
  await page.getByRole("button", { name: /Commit to my prediction/i }).click();
  await expect(page.locator(".prediction-card .feedback-head")).toBeVisible();
  await page.getByRole("button", { name: /Complete stage & continue/i }).click();
  await expect(page.getByRole("heading", { name: "Understand the concept" })).toBeVisible();

  // Stages 2–4
  await page.getByRole("button", { name: /Complete stage & continue/i }).click();
  await expect(page.getByRole("heading", { name: "See how it works" })).toBeVisible();
  await expect(page.locator(".arch-canvas, .lab-shell, .lab-stage").first()).toBeVisible();
  await page.getByRole("button", { name: /Complete stage & continue/i }).click();
  await expect(page.getByRole("heading", { name: "Study an engineering solution" })).toBeVisible();
  await page.getByRole("button", { name: /Complete stage & continue/i }).click();
  await expect(page.getByRole("heading", { name: "Practise independently" })).toBeVisible();

  // Stage 5 — independent practice with gated model answer
  const practice = "I would separate the API into a stateless application tier, put a load balancer in front, and start with one relational database because the first version has clear entities and transactional requirements. The main risk is that every page request hits the database, so I would measure p95 latency and database reads before adding a cache. I would accept slower delivery of richer caching features in exchange for a simpler system that is easier to operate.";
  await page.locator(".stage-card textarea").fill(practice);
  await page.getByRole("button", { name: /Reveal model answer/i }).click();
  await expect(page.getByText("What a strong answer includes")).toBeVisible();
  await page.getByRole("button", { name: /Complete stage & continue/i }).click();
  await expect(page.getByRole("heading", { name: "Check your understanding" })).toBeVisible();

  // Stage 6 — every knowledge check
  const cards = page.locator('article[aria-label^="Question"]');
  const questionCount = await cards.count();
  expect(questionCount).toBe(lesson.questions.length);
  for (let i = 0; i < questionCount; i++) {
    const card = cards.nth(i);
    const textarea = card.locator("textarea");
    if ((await textarea.count()) > 0) {
      await textarea.fill("The mechanism matters because it changes how requests, state, and failure are handled in production. For example, a cache trades freshness for lower database load, while a queue trades immediate completion for resilience. I would name the trade-off explicitly and say what signal would make me revisit the decision.");
      await card.getByRole("button", { name: /Check my explanation/i }).click();
    } else {
      await card.locator("button.answer-option").first().click();
      await card.getByRole("button", { name: /Check answer/i }).click();
    }
    await expect(card.locator(".feedback-panel").first()).toBeVisible();
    await expect(card.getByText("In production", { exact: true })).toBeVisible();
  }
  const stageNext = page.locator(".stage-footer").getByRole("button", { name: /Complete stage & continue/i });
  await expect(stageNext).toBeEnabled();
  await stageNext.click();
  await expect(page.getByRole("heading", { name: "Teach it back" })).toBeVisible();

  // Stage 7 — teach-back with the reference explanation (rubric-validated)
  await page.locator(".stage-card textarea").fill(lesson.teachBack.sampleAnswer);
  await page.getByRole("button", { name: /Evaluate against the rubric/i }).click();
  await expect(page.getByText(/Explanation meets the rubric|Teach-back accepted/).first()).toBeVisible();
  await expect(page.locator(".stage-footer").getByRole("button", { name: /Complete stage & continue/i })).toBeEnabled();
  await page.locator(".stage-footer").getByRole("button", { name: /Complete stage & continue/i }).click();
  await expect(page.getByRole("heading", { name: "Save and schedule review" })).toBeVisible();

  // Stage 8 — complete and persist
  await page.getByRole("button", { name: /Complete lesson & schedule review/i }).click();
  await expect(page.getByText(/Lesson complete — saved and scheduled/i)).toBeVisible();
  await page.reload();
  await expect(page.locator(".lesson-header").getByText(/Completed/).first()).toBeVisible();

  const exported = await exportData(page);
  const userId: string = exported.profile.user_id;
  const progress = exported.lessonProgress.find((item: any) => item.lesson_id === "m01-l01");
  expect(progress?.status).toBe("completed");
  expect(progress?.completed_stages?.sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  const scheduledIds = exported.reviewSchedules.map((item: any) => item.concept_id).sort();
  expect(scheduledIds).toEqual(lesson.concepts.map((concept) => concept.id).sort());
  expect(exported.quizAttempts.filter((item: any) => item.lesson_id === "m01-l01").length).toBeGreaterThanOrEqual(questionCount + 1);
  expect(exported.quizAttempts.some((item: any) => item.attempt_kind === "teach_back" && item.is_correct === true)).toBeTruthy();
  const mastery = exported.conceptMastery.filter((item: any) => lesson.concepts.some((concept) => concept.id === item.concept_id));
  expect(mastery.length).toBe(lesson.concepts.length);
  expect(mastery.every((item: any) => item.evidence_count > 0)).toBeTruthy();

  // Step 7 — bring scheduled reviews forward, then complete the daily review
  await makeAllReviewsDue(userId);
  await page.goto("/practice/review");
  await expect(page.locator(".pill").filter({ hasText: "Daily review · 1 of 3" })).toBeVisible();
  const grades = ["Good", "Easy", "Hard"] as const;
  for (let i = 0; i < 3; i++) {
    await expect(page.getByText("Free recall").first()).toBeVisible();
    await page.locator(".stage-card textarea").fill("The key idea is to state the mechanism, explain why it matters under load or failure, and name the trade-off accepted. I would give a concrete production example and say what would make me revisit the choice.");
    await page.getByRole("button", { name: /Check my recall/i }).click();
    await expect(page.getByText("How well did you recall it?")).toBeVisible();
    await page.locator(".stage-card button.choice-card").filter({ hasText: grades[i] }).first().click();
    await expect(page.getByText(new RegExp(`Recorded as ${grades[i]}`)).first()).toBeVisible();
    await page.getByRole("button", { name: i === 2 ? /Finish daily review/i : /Next concept/i }).click();
  }
  await expect(page.getByText("Daily review complete")).toBeVisible();
  const afterReview = await exportData(page);
  expect(afterReview.reviewHistory.length).toBe(3);
  expect(afterReview.reviewHistory.map((entry: any) => entry.grade).sort()).toEqual([2, 3, 4]);
  const firstGood = afterReview.reviewHistory.find((entry: any) => entry.grade === 3);
  expect(Number(firstGood.new_interval_days)).toBe(1);
  const easy = afterReview.reviewHistory.find((entry: any) => entry.grade === 4);
  expect(Number(easy.new_interval_days)).toBe(3);
  expect(afterReview.reviewSchedules.every((item: any) => new Date(item.due_at).getTime() > Date.now())).toBeTruthy();
});

test("engineering labs perform their advertised actions: cache, architecture, queue, AI cost, tokens, RAG", async ({ page }) => {
  await quickOnboard(page);

  // Caching simulator
  await page.goto("/lab/cache");
  await page.getByRole("button", { name: /Run 12-read burst/i }).click();
  const hitRatioText = (await page.locator(".lab-stat.good .v").first().textContent()) ?? "0%";
  expect(parseInt(hitRatioText, 10)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Read sku-1", exact: true }).click();
  await page.getByRole("button", { name: "Write new version", exact: true }).click();
  await page.getByRole("button", { name: "Read sku-1", exact: true }).click();
  const staleText = (await page.locator(".lab-stat.warn .v").first().textContent()) ?? "0";
  expect(parseInt(staleText, 10)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Invalidate sku-1", exact: true }).click();
  await page.getByRole("button", { name: "Read sku-1", exact: true }).click();
  await page.getByRole("button", { name: /Record run/i }).click();
  await expect(page.getByText("Run recorded in lab history.")).toBeVisible();

  // Architecture builder — add DB, connect app → DB, evaluate rubric
  await page.goto("/lab/architecture");
  await page.locator(".arch-palette button").filter({ hasText: "Primary DB" }).click();
  await page.locator(".arch-node").filter({ hasText: "App server" }).click();
  await page.getByLabel("Label for the next connection").selectOption({ label: "SQL read/write" });
  await page.getByRole("button", { name: /Connect from this node/i }).click();
  await page.locator(".arch-node").filter({ hasText: "Primary DB" }).last().click();
  await expect(page.locator(".arch-edge-label").filter({ hasText: "SQL read/write" })).toBeVisible();
  await page.getByRole("button", { name: /Evaluate my architecture/i }).click();
  await expect(page.locator(".feedback-head").filter({ hasText: /Architecture passes this rubric/i })).toBeVisible();
  await expect(page.getByText("Attempt saved").or(page.getByText("Attempt saved"))).toBeVisible();

  // Queue simulator — backlog grows during outage
  await page.goto("/lab/queue");
  await page.getByRole("button", { name: /Run 10 ticks/i }).click();
  await expect(page.getByText("tick 10")).toBeVisible();
  await page.locator("label").filter({ hasText: "Consumers offline" }).locator("input[type=checkbox]").check();
  await page.getByRole("button", { name: /Run 10 ticks/i }).click();
  await expect(page.getByText("tick 20")).toBeVisible();
  const backlogText = (await page.locator(".lab-stage .lab-stat .v").first().textContent()) ?? "0";
  expect(parseInt(backlogText, 10)).toBeGreaterThan(0);
  await page.locator("label").filter({ hasText: "Consumers offline" }).locator("input[type=checkbox]").uncheck();
  await page.getByRole("button", { name: /Run 25 ticks/i }).click();
  await expect(page.getByText("tick 45")).toBeVisible();

  // AI cost calculator — live recompute, comparison, record
  await page.goto("/lab/ai-cost");
  await expect(page.getByText(/estimated monthly cost/i).first()).toBeVisible();
  const costBefore = (await page.locator(".lab-stat.accent .v").first().textContent()) ?? "";
  const monthlyBefore = (await page.locator(".lab-stat.warn .v").first().textContent()) ?? "";
  expect(costBefore).toContain("$");
  expect(monthlyBefore).toContain("$");
  await page.getByLabel("Active users").fill("20000");
  // Cost per request is unchanged; the monthly bill must recompute with twice the users.
  await expect(page.locator(".lab-stat.accent .v").first()).toHaveText(costBefore);
  await expect(page.locator(".lab-stat.warn .v").first()).not.toHaveText(monthlyBefore);
  await expect(page.getByRole("columnheader", { name: "Configuration B" }).or(page.getByRole("columnheader", { name: "B" }).first())).toBeVisible();
  await page.getByRole("button", { name: /Record this estimate/i }).click();
  await expect(page.getByText("Saved to lab history")).toBeVisible();
  await page.goto("/lab/prompt-cache");
  await expect(page.getByText(/With prompt caching/i)).toBeVisible();
  await expect(page.getByText(/cheaper|Caching costs more here|Break-even/i).first()).toBeVisible();

  // Token playground — illustrative segmentation, provider counter clearly unavailable
  await page.goto("/lab/tokens");
  await expect(page.getByRole("heading", { name: /Illustrative token pieces/i })).toBeVisible();
  await expect(page.getByText(/illustrative (teaching )?segmenter/i).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Measure with provider token counter/i })).toBeDisabled();
  const stats = await page.locator(".lab-stat").allTextContents();
  expect(stats.some((text) => /Illustrative tokens/i.test(text))).toBeTruthy();

  // RAG playground — grounded answer with citations, then abstention on unanswerable query
  await page.goto("/lab/rag");
  await page.getByRole("button", { name: "Can I return an opened item for a full refund?" }).click();
  await expect(page.getByRole("heading", { name: /Retrieved chunks/i })).toBeVisible();
  await expect(page.getByText("Grounded in retrieved text")).toBeVisible();
  await expect(page.getByText(/1\].*Handbook|Customer Returns Handbook/i).first()).toBeVisible();
  await page.getByRole("button", { name: "What is the CEO's salary and holiday allowance?" }).click();
  await expect(page.locator(".pill").filter({ hasText: /^Abstained$/ })).toBeVisible();
  await expect(page.getByText(/don't have enough relevant evidence|do not contain enough overlap/i).first()).toBeVisible();

  // Observability investigation and API design drill
  await page.goto("/lab/failure");
  await expect(page.getByText(/INCIDENT CONSOLE/i)).toBeVisible();
  await page.locator("button.answer-option").filter({ hasText: /Enforce a tight per-call deadline/i }).click();
  await page.locator("button.answer-option").filter({ hasText: /circuit breaker with a half-open probe/i }).click();
  await page.locator("button.answer-option").filter({ hasText: /at most twice with exponential backoff and jitter/i }).click();
  await page.getByRole("button", { name: /Run incident response/i }).click();
  await expect(page.locator(".feedback-head").filter({ hasText: /Failure contained/i })).toBeVisible();

  const exported = await exportData(page);
  expect(exported.simulationAttempts.length).toBeGreaterThanOrEqual(3);
});

test("guided interview produces a twelve-competency report; final assessment works; reports are private", async ({ page, browser }) => {
  await quickOnboard(page);
  await page.goto("/interview");
  await page.getByRole("tab", { name: /Guided interview/i }).click();
  const scenario = INTERVIEW_SCENARIOS[0];
  const card = page.locator("article.card").filter({ has: page.getByRole("heading", { name: scenario.title }) });
  await card.getByRole("button", { name: /Start guided interview/i }).click();
  await page.waitForURL(/\/interview\/session\//);
  await expect(page.getByText(`Stage 1 of ${scenario.stages.length}`)).toBeVisible();

  for (let i = 0; i < scenario.stages.length; i++) {
    await expect(page.getByText(`Stage ${i + 1} of ${scenario.stages.length}`)).toBeVisible();
    await page.locator(".stage-card textarea").first().fill(scenario.stages[i].expertAnswer);
    const isLast = i === scenario.stages.length - 1;
    await page.getByRole("button", { name: isLast ? /Finish interview & get report/i : /Save & continue/i }).click();
    if (!isLast) await expect(page.getByText(`Stage ${i + 2} of ${scenario.stages.length}`)).toBeVisible();
  }
  await page.waitForURL(/\/interview\/reports\//, { timeout: 30_000 });
  const reportUrl = page.url();
  await expect(page.getByRole("heading", { name: "Competency assessment" })).toBeVisible();
  for (const competency of COMPETENCIES) {
    await expect(page.getByText(competency.label, { exact: true }).first()).toBeVisible();
  }
  const overall = Number((await page.locator(".score-ring .val b").first().textContent()) ?? "0");
  expect(overall).toBeGreaterThanOrEqual(60);
  await expect(page.getByRole("heading", { name: /Stage-by-stage feedback/i })).toBeVisible();
  await expect(page.getByText(/Optional AI second opinion/i)).toBeVisible();
  await expect(page.getByText(/deterministic report only/i)).toBeVisible();

  // Reports are scoped to their owner: a different account gets 404.
  const otherContext = await browser.newContext({ baseURL: new URL(page.url()).origin, viewport: { width: 1280, height: 900 } });
  const otherPage = await otherContext.newPage();
  await quickOnboard(otherPage);
  const response = await otherPage.goto(reportUrl);
  expect(response?.status()).toBe(404);
  await otherPage.goto("/interview");
  await otherPage.getByRole("tab", { name: /Guided interview/i }).click();
  const secondCard = otherPage.locator("article.card").filter({ has: otherPage.getByRole("heading", { name: scenario.title }) });
  await expect(secondCard.getByText(/Stage-by-stage|Start guided interview/i).first()).toBeVisible();
  expect((await exportData(otherPage)).interviewAssessments.length).toBe(0);
  await otherContext.close();

  // Final architecture assessment
  await page.goto("/interview/final");
  await expect(page.getByRole("heading", { name: FINAL_ASSESSMENT.title, exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: /Begin the 60-minute final assessment/i }).click();
  await page.waitForURL(/\/interview\/session\//);
  for (let i = 0; i < FINAL_ASSESSMENT.stages.length; i++) {
    await expect(page.getByText(`Stage ${i + 1} of ${FINAL_ASSESSMENT.stages.length}`)).toBeVisible();
    await page.locator(".stage-card textarea").first().fill(FINAL_ASSESSMENT.stages[i].expertAnswer);
    const isLast = i === FINAL_ASSESSMENT.stages.length - 1;
    await page.getByRole("button", { name: isLast ? /Finish interview & get report/i : /Save & continue/i }).click();
    if (!isLast) await expect(page.getByText(`Stage ${i + 2} of ${FINAL_ASSESSMENT.stages.length}`)).toBeVisible();
  }
  await page.waitForURL(/\/interview\/reports\//, { timeout: 30_000 });
  await expect(page.getByText(/Final assessment report/i).first()).toBeVisible();
  for (const competency of COMPETENCIES) {
    await expect(page.getByText(competency.label, { exact: true }).first()).toBeVisible();
  }
  await page.goto("/progress");
  await expect(page.getByText("Evidence, not a completion bar.")).toBeVisible();
  await expect(page.getByText(/Interview readiness/i).first()).toBeVisible();
});

test("case studio unlocks reference after all attempts; guest upgrades to account; sign-in merges; edits are gated and audited", async ({ page }) => {
  await quickOnboard(page);
  const study = CASE_STUDIES[0];
  await page.goto(`/learn/case-studies/${study.id}`);
  for (let i = 0; i < study.stages.length; i++) {
    await expect(page.getByText(`Stage ${i + 1} of ${study.stages.length}`)).toBeVisible();
    await page.locator(".stage-card textarea").fill(study.stages[i].modelAnswer);
    await page.getByRole("button", { name: /Submit stage for feedback/i }).click();
    await expect(page.getByText(/Worked reference —/i)).toBeVisible();
    const isLast = i === study.stages.length - 1;
    await page.getByRole("button", { name: isLast ? /Finish studio & unlock full reference/i : /Continue to next stage/i }).click();
    if (!isLast) await expect(page.getByText(`Stage ${i + 2} of ${study.stages.length}`)).toBeVisible();
  }
  await expect(page.getByText("Worked reference now unlocked")).toBeVisible();
  await expect(page.getByText("Architectural trade-offs")).toBeVisible();
  const beforeUpgrade = await exportData(page);
  expect(beforeUpgrade.simulationAttempts.some((a: any) => a.simulation_id === `case:${study.id}` && a.passed === true)).toBeTruthy();

  // Guests can use pricing but cannot edit it.
  const guestPricing = await page.request.post("/api/pricing", { data: { provider: "X", modelId: "x", displayName: "X", inputPerMillion: 1, outputPerMillion: 1, currency: "USD", effectiveDate: "2026-12-26", notes: null, sourceUrl: null } });
  expect(guestPricing.status()).toBe(403);

  // Upgrade the guest in place.
  const email = unique("ada");
  const password = "TestPass123!";
  await page.goto("/settings#account");
  await expect(page.getByRole("heading", { name: /Save your progress with an account/i })).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill("Ada Lovelace");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: /Create account & keep my progress/i }).click();
  await expect(page.getByText(/Account created/i)).toBeVisible();
  await expect(page.locator("#account").getByText(email)).toBeVisible();
  const upgraded = await exportData(page);
  expect(upgraded.learner.isGuest).toBe(false);
  expect(upgraded.learner.email).toBe(email);
  expect(upgraded.simulationAttempts.some((a: any) => a.simulation_id === `case:${study.id}`)).toBeTruthy();

  // Registered users can add/delete a pricing row; the new row appears live.
  const modelId = `test-model-${Date.now()}`;
  await page.goto("/resources#pricing");
  await page.getByRole("button", { name: /Add pricing row/i }).click();
  const form = page.locator("form").filter({ hasText: "New pricing row" });
  await form.getByLabel("Provider").fill("Test Provider");
  await form.getByLabel("Model identifier").fill(modelId);
  await form.getByLabel("Display name").fill("Test Model (example row)");
  await form.getByLabel("Input / 1M tokens *").fill("1.25");
  await form.getByLabel("Output / 1M tokens").fill("4.00");
  await form.getByLabel("Official source URL").fill("https://example.com/pricing");
  await form.getByRole("button", { name: /^Add pricing row$/ }).click();
  await expect(page.getByText(/Pricing row added/i)).toBeVisible();
  const row = page.locator("tr").filter({ hasText: modelId });
  await expect(row).toBeVisible();
  const livePricing = await page.request.get("/api/pricing");
  expect((await livePricing.json()).rows.some((r: any) => r.model_id === modelId)).toBeTruthy();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: `Delete ${modelId}` }).click();
  await expect(page.getByText(/Pricing row deleted/i)).toBeVisible();
  await expect(page.locator("tr").filter({ hasText: modelId })).toHaveCount(0);

  // Cross-origin mutation is rejected even with a valid session cookie.
  const evil = await page.request.post("/api/simulation/attempt", { headers: { Origin: "https://evil.example" }, data: { simulationId: "csrf-probe", score: 100, passed: true } });
  expect(evil.status()).toBe(403);

  // Sign out, then sign in from a fresh guest session: guest record merges into the account.
  await page.goto("/settings");
  await page.getByRole("button", { name: /Sign out of this browser/i }).click();
  await page.waitForURL((url) => url.pathname === "/");
  await page.context().clearCookies();
  await page.goto("/");
  const origin = new URL(page.url()).origin;
  const guest = await page.request.post("/api/auth/guest", { data: {}, headers: { Origin: origin } });
  expect(guest.ok()).toBeTruthy();
  const started = await page.request.post("/api/progress/lesson", { data: { lessonId: "m02-l01", action: "start" }, headers: { Origin: origin } });
  expect(started.ok()).toBeTruthy();
  await page.goto("/signin");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /^Sign in$/ }).click();
  await page.waitForURL("**/dashboard");
  const merged = await exportData(page);
  expect(merged.learner.email).toBe(email);
  expect(merged.simulationAttempts.some((a: any) => a.simulation_id === `case:${study.id}`)).toBeTruthy();
  expect(merged.lessonProgress.some((p: any) => p.lesson_id === "m02-l01")).toBeTruthy();

  // Wrong password fails with a generic error.
  await page.context().clearCookies();
  await page.goto("/signin");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("WrongPassword999!");
  await page.getByRole("button", { name: /^Sign in$/ }).click();
  await expect(page.getByText(/Email or password is incorrect/i)).toBeVisible();
});

test("custom 404 returns HTTP 404, recovers to key routes, and sits cleanly inside the app shell", async ({ page }) => {
  const missing = await page.goto("/this-page-does-not-exist", { waitUntil: "networkidle" });
  expect(missing?.status()).toBe(404);
  await expect(page).toHaveTitle("Page not found · System Design Lab");
  await expect(page.getByRole("heading", { level: 1, name: "No route to this page." })).toBeVisible();
  await expect(page.getByRole("link", { name: /Back to home/i })).toHaveAttribute("href", "/");
  await expect(page.getByRole("link", { name: "Curriculum" })).toHaveAttribute("href", "/learn");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  expect(await page.locator("main").count()).toBe(1);

  // A notFound() thrown inside the workspace renders the same panel once, inside the app shell.
  await quickOnboard(page);
  const missingLab = await page.goto("/lab/does-not-exist", { waitUntil: "networkidle" });
  expect(missingLab?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "No route to this page." })).toBeVisible();
  await expect(page.locator(".sidebar")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  expect(await page.locator("main").count()).toBe(1);

  // A notFound() inside the focused session shell keeps that shell's top bar, not a second page header.
  const missingLesson = await page.goto("/learn/lessons/no-such-lesson", { waitUntil: "networkidle" });
  expect(missingLesson?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "No route to this page." })).toBeVisible();
  await expect(page.locator(".focus-shell")).toBeVisible();
  expect(await page.locator("main").count()).toBe(1);
  expect(await page.locator("h1").count()).toBe(1);

  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/this-page-does-not-exist", "/lab/does-not-exist"]) {
    await page.goto(path, { waitUntil: "networkidle" });
    const metrics = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
    expect(metrics.scrollWidth, `${path} should not overflow a 390px viewport`).toBeLessThanOrEqual(metrics.innerWidth + 1);
  }
});

test("core pages remain usable on a 390px mobile viewport without body overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const failures: string[] = [];
  async function checkOverflow(label: string) {
    const metrics = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
    if (metrics.scrollWidth > metrics.innerWidth + 1) failures.push(`${label}: scrollWidth ${metrics.scrollWidth} > viewport ${metrics.innerWidth}`);
  }
  await checkOverflow("landing");
  await quickOnboard(page);
  for (const [label, path] of [
    ["dashboard", "/dashboard"],
    ["learn", "/learn"],
    ["lesson", "/learn/lessons/m01-l01"],
    ["practice", "/practice"],
    ["lab", "/lab"],
    ["lab-cache", "/lab/cache"],
    ["lab-queue", "/lab/queue"],
    ["lab-ai-cost", "/lab/ai-cost"],
    ["lab-tokens", "/lab/tokens"],
    ["lab-rag", "/lab/rag"],
    ["interview", "/interview"],
    ["resources", "/resources"],
    ["progress", "/progress"],
    ["settings", "/settings"],
    ["signin", "/signin"],
  ] as const) {
    await page.goto(path, { waitUntil: "networkidle" });
    await checkOverflow(label);
  }
  expect(failures, failures.join("\n")).toEqual([]);
});
