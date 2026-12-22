// Render ulang OG image halaman Marakit Solo: node tools/render-og-solo.mjs (butuh Playwright)
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";
const dir = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto("file://" + path.join(dir, "og-solo.html"), { waitUntil: "networkidle" });
await page.screenshot({ path: path.join(dir, "..", "assets", "og-solo.png") });
await browser.close();
