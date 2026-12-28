/**
 * Quick screenshot helper for design review.
 * Usage: node scripts/design/snap.mjs <url> <outfile> [selector] [width] [full]
 */
import { chromium } from "@playwright/test";

const [url, outfile, selector, width = "1440", full = ""] = process.argv.slice(2);
if (!url || !outfile) throw new Error("Usage: node scripts/design/snap.mjs <url> <outfile> [selector] [width] [full]");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: Number(width), height: 950 }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "networkidle" });
if (selector && selector !== "-") {
  const locator = page.locator(selector).first();
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await locator.screenshot({ path: outfile });
} else {
  await page.screenshot({ path: outfile, fullPage: full === "full" });
}
await browser.close();
