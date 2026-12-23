// Render ulang OG image halaman awal dan Marakit Solo: node tools/render-og-solo.mjs (butuh Playwright)
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";
const dir = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const name of ["og-home", "og-solo", "og-worksheet"]) {
  await page.goto("file://" + path.join(dir, name + ".html"), { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(dir, "..", "assets", name + ".png") });
}
await browser.close();
