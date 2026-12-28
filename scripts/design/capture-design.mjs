/**
 * Captures signed-out and signed-in screens for design review.
 *
 * Usage:
 *   node scripts/design/save-auth-state.mjs
 *   node scripts/design/capture-design.mjs <prefix>
 *
 * Environment:
 *   DESIGN_BASE  Base URL (default http://localhost:3001)
 *   AUTH_STATE   Playwright storage state (default <tmp>/sdl-auth-state.json)
 */
import { chromium } from "@playwright/test";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const prefix = process.argv[2] ?? "after";
const base = process.env.DESIGN_BASE ?? "http://localhost:3001";
const statePath = process.env.AUTH_STATE ?? join(tmpdir(), "sdl-auth-state.json");
const outDir = "design-notes/evidence/daylight-studio";
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
const watch = (page, label) => {
  page.on("pageerror", (error) => errors.push(`${label} pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${label} console: ${message.text()}`);
  });
};

// Guest desktop: landing, sign-in, onboarding
const desktop = await browser.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1 });
const page = await desktop.newPage();
watch(page, "desktop");
await page.goto(`${base}/`, { waitUntil: "networkidle" });
await page.screenshot({ path: `${outDir}/${prefix}-landing-hero.png` });
await page.screenshot({ path: `${outDir}/${prefix}-landing-full.png`, fullPage: true });
await page.goto(`${base}/signin`, { waitUntil: "networkidle" });
await page.screenshot({ path: `${outDir}/${prefix}-signin.png` });
const origin = new URL(page.url()).origin;
await page.request.post(`${base}/api/auth/guest`, { data: {}, headers: { Origin: origin } });
await page.goto(`${base}/onboarding`, { waitUntil: "networkidle" });
await page.screenshot({ path: `${outDir}/${prefix}-onboarding-profile.png` });
await desktop.close();

if (existsSync(statePath)) {
  const authed = await browser.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 1, storageState: statePath });
  const app = await authed.newPage();
  watch(app, "app");
  for (const [name, path] of [
    ["dashboard", "/dashboard"],
    ["learn", "/learn"],
    ["practice", "/practice"],
    ["lesson", "/learn/lessons/m01-l01"],
    ["lesson-testout", "/learn/lessons/m01-l01/test-out"],
    ["lab", "/lab/cache"],
    ["lab-index", "/lab"],
    ["lab-architecture", "/lab/architecture"],
    ["lab-ai-cost", "/lab/ai-cost"],
    ["lab-rag", "/lab/rag"],
    ["interview", "/interview"],
    ["interview-final", "/interview/final"],
    ["review", "/practice/review"],
    ["drill", "/practice/drill?mode=mixed"],
    ["case", "/learn/case-studies/url-shortener"],
    ["resources", "/resources"],
    ["settings", "/settings"],
    ["progress", "/progress"],
  ]) {
    await app.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await app.screenshot({ path: `${outDir}/${prefix}-${name}.png` });
  }
  await authed.close();
} else {
  console.log("No auth state found — run scripts/design/save-auth-state.mjs for signed-in screenshots.");
}

// Guest mobile: landing
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const mpage = await mobile.newPage();
watch(mpage, "mobile");
await mpage.goto(`${base}/`, { waitUntil: "networkidle" });
await mpage.screenshot({ path: `${outDir}/${prefix}-landing-mobile-top.png` });
await mpage.screenshot({ path: `${outDir}/${prefix}-landing-mobile.png`, fullPage: true });
await mobile.close();

if (existsSync(statePath)) {
  const authedMobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, storageState: statePath });
  const mapp = await authedMobile.newPage();
  watch(mapp, "mobile-app");
  await mapp.goto(`${base}/dashboard`, { waitUntil: "networkidle" });
  await mapp.screenshot({ path: `${outDir}/${prefix}-dashboard-mobile-top.png` });
  await mapp.screenshot({ path: `${outDir}/${prefix}-dashboard-mobile.png`, fullPage: true });
  await mapp.goto(`${base}/learn/lessons/m01-l01`, { waitUntil: "networkidle" });
  await mapp.screenshot({ path: `${outDir}/${prefix}-lesson-mobile.png` });
  await authedMobile.close();
}

console.log(JSON.stringify({ prefix, errors: errors.slice(0, 12) }, null, 2));
await browser.close();
