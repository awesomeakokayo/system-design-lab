/**
 * Layout, overflow and console-error smoke check at four viewport widths.
 *
 * Usage:
 *   node scripts/design/save-auth-state.mjs
 *   node scripts/design/check-design.mjs
 *
 * Environment:
 *   DESIGN_BASE  Base URL (default http://localhost:3001)
 *   AUTH_STATE   Playwright storage state (default <tmp>/sdl-auth-state.json)
 */
import { chromium } from "@playwright/test";
import { Client } from "pg";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base = process.env.DESIGN_BASE ?? "http://localhost:3001";
const statePath = process.env.AUTH_STATE ?? join(tmpdir(), "sdl-auth-state.json");

async function latestAccount() {
  const env = readFileSync(".env.local", "utf8");
  const connectionString = env.match(/^DATABASE_URL=(.+)$/m)?.[1]?.trim();
  if (!connectionString) throw new Error("DATABASE_URL was not found in .env.local");
  const client = new Client({ connectionString });
  await client.connect();
  const email = (await client.query("SELECT email FROM users WHERE is_guest = false ORDER BY created_at DESC LIMIT 1")).rows[0]?.email;
  await client.end();
  return email;
}

async function signIn(page, email) {
  await page.goto(`${base}/signin`, { waitUntil: "networkidle" });
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("TestPass123!");
  await page.getByRole("button", { name: /^Sign in$/ }).click();
  await page.waitForURL("**/dashboard");
}

const pagesToCheck = [
  ["dashboard", "/dashboard"],
  ["learn", "/learn"],
  ["practice", "/practice"],
  ["lesson", "/learn/lessons/m01-l01"],
  ["lab-index", "/lab"],
  ["lab-cache", "/lab/cache"],
  ["lab-architecture", "/lab/architecture"],
  ["lab-ai-cost", "/lab/ai-cost"],
  ["lab-rag", "/lab/rag"],
  ["interview", "/interview"],
  ["interview-final", "/interview/final"],
  ["case", "/learn/case-studies/url-shortener"],
  ["resources", "/resources"],
  ["progress", "/progress"],
  ["settings", "/settings"],
];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const allErrors = [];
const email = existsSync(statePath) ? null : await latestAccount();
if (!existsSync(statePath) && !email) throw new Error("No non-guest account found. Run scripts/design/save-auth-state.mjs after creating one.");

let overflowFound = false;
for (const [label, width, height] of [["desktop", 1440, 950], ["tablet", 768, 1024], ["mobile", 390, 844], ["small", 320, 720]]) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    ...(existsSync(statePath) ? { storageState: statePath } : {}),
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => allErrors.push(`${label} pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") allErrors.push(`${label} console: ${message.text()}`);
  });
  await page.goto(`${base}/dashboard`, { waitUntil: "networkidle" });
  if (new URL(page.url()).pathname === "/signin") {
    if (!email) throw new Error("Saved auth state has expired. Run scripts/design/save-auth-state.mjs again.");
    await signIn(page, email);
  }

  const issues = [];
  const checkOverflow = async (name) => {
    const result = await page.evaluate(() => {
      const width = window.innerWidth;
      const overflow = document.documentElement.scrollWidth - width;
      const offenders = [];
      if (overflow > 1) {
        for (const el of document.querySelectorAll("body *")) {
          const rect = el.getBoundingClientRect();
          if (rect.right > width + 1 && rect.width > 0) {
            offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} → ${Math.round(rect.right)}px`);
            if (offenders.length >= 4) break;
          }
        }
      }
      return { overflow, offenders };
    });
    if (result.overflow > 1) {
      overflowFound = true;
      issues.push(`${name}: +${result.overflow}px [${result.offenders.join("; ")}]`);
    }
  };

  for (const [name, path] of pagesToCheck) {
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await checkOverflow(name);
  }

  // Guest landing + onboarding
  await context.clearCookies();
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await checkOverflow("landing");
  const origin = new URL(page.url()).origin;
  await page.request.post(`${base}/api/auth/guest`, { data: {}, headers: { Origin: origin } });
  await page.goto(`${base}/onboarding`, { waitUntil: "networkidle" });
  await checkOverflow("onboarding");

  console.log(`${label} (${width}px): ${issues.length === 0 ? "no horizontal overflow" : issues.join(" | ")}`);
  await context.close();
}

console.log("console/page errors:", allErrors.length ? JSON.stringify([...new Set(allErrors)].slice(0, 12), null, 2) : "none");
await browser.close();
if (overflowFound || allErrors.length) process.exitCode = 1;
