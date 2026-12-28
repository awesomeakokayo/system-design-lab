/**
 * Saves a signed-in Playwright storage state for the design QA scripts.
 *
 * Usage:
 *   node scripts/design/save-auth-state.mjs
 *
 * Requires .env.local (DATABASE_URL) and an existing email/password test
 * account in that database. Override paths with DESIGN_BASE / AUTH_STATE.
 */
import { chromium } from "@playwright/test";
import { Client } from "pg";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

const base = process.env.DESIGN_BASE ?? "http://localhost:3001";
const statePath = process.env.AUTH_STATE ?? join(tmpdir(), "sdl-auth-state.json");
const env = readFileSync(".env.local", "utf8");
const connectionString = env.match(/^DATABASE_URL=(.+)$/m)?.[1]?.trim();
if (!connectionString) throw new Error("DATABASE_URL was not found in .env.local");

const client = new Client({ connectionString });
await client.connect();
const email = (await client.query("SELECT email FROM users WHERE is_guest = false ORDER BY created_at DESC LIMIT 1")).rows[0]?.email;
await client.end();
if (!email) throw new Error("No non-guest account found. Run the E2E suite or create an account in the app first.");

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
await page.goto(`${base}/signin`, { waitUntil: "networkidle" });
await page.getByLabel("Email").fill(email);
await page.getByLabel("Password").fill("TestPass123!");
await page.getByRole("button", { name: /^Sign in$/ }).click();
await page.waitForURL("**/dashboard");
mkdirSync(dirname(statePath), { recursive: true });
await page.context().storageState({ path: statePath });
console.log(JSON.stringify({ ok: true, email, statePath }, null, 2));
await browser.close();
