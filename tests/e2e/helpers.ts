import { expect, type Page } from "@playwright/test";
import { Client } from "pg";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { DIAGNOSTIC_QUESTIONS } from "../../src/content";

export function correctDiagnosticAnswers(): Record<string, string> {
  return Object.fromEntries(DIAGNOSTIC_QUESTIONS.map((q) => [q.id, q.correct[0]]));
}

/** Start a guest via the landing page CTA. */
export async function startGuest(page: Page): Promise<void> {
  await page.goto("/");
  const button = page.locator("main").getByRole("button", { name: /Take the (5-minute )?diagnostic/i }).first();
  await button.click();
  await page.waitForURL("**/onboarding");
  await expect(page.getByRole("heading", { name: /Find your starting point/i })).toBeVisible();
}

/** Create a guest session and complete onboarding via the API for tests that are not about the onboarding UI. */
export async function quickOnboard(page: Page, options: { startPreference?: "recommended" | "beginner" } = {}): Promise<void> {
  await page.goto("/");
  const origin = new URL(page.url()).origin;
  const guest = await page.request.post("/api/auth/guest", { data: {}, headers: { Origin: origin } });
  expect(guest.ok(), `guest creation failed: ${guest.status()} ${await guest.text()}`).toBeTruthy();
  const response = await page.request.post("/api/onboarding", {
    data: {
      experience: "mid",
      goal: "all",
      dailyMinutes: 35,
      background: { http: 2, databases: 2, caching: 1, async: 1, cloud: 1, distributed: 0, ai: 1 },
      answers: correctDiagnosticAnswers(),
      startPreference: options.startPreference ?? "beginner",
      name: "Test Learner",
    },
  });
  expect(response.ok(), `onboarding API failed: ${response.status()} ${await response.text()}`).toBeTruthy();
}

export async function exportData(page: Page): Promise<Record<string, any>> {
  const response = await page.request.get("/api/profile/export");
  expect(response.ok()).toBeTruthy();
  return (await response.json()) as Record<string, any>;
}

export function databaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const file of [".env.local", ".env"]) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;
    const content = readFileSync(path, "utf8");
    const match = content.match(/^DATABASE_URL=(.+)$/m);
    if (match) return match[1].trim();
  }
  throw new Error("DATABASE_URL not found for test helper.");
}

export async function makeAllReviewsDue(userId: string): Promise<void> {
  const client = new Client({ connectionString: databaseUrl() });
  await client.connect();
  try {
    await client.query("UPDATE review_schedule SET due_at = now() - interval '1 minute' WHERE user_id = $1", [userId]);
  } finally {
    await client.end();
  }
}
