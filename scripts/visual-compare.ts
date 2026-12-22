/**
 * Visual comparison: the original static site (initial-app/site) against the React build (dist/site).
 *
 * Serves both, takes a full-page screenshot of every page at several widths in Chrome, and compares
 * them pixel by pixel. Writes side-by-side diff images to visual-report/ and exits with an error if any
 * page differs by more than the threshold.
 *
 *   npm run build && npm run test:visual
 *
 * Options (environment variables):
 *   CHROME_PATH        Chrome or Chromium executable (default: google-chrome, then Playwright's cache)
 *   VISUAL_WIDTHS      comma-separated viewport widths (default: 375,768,1024,1280,1440)
 *   VISUAL_PAGES       comma-separated original file names to limit the run (for example index.html,join.html)
 *   VISUAL_THRESHOLD   largest acceptable share of differing pixels, in percent (default: 0.1)
 */
import { readdirSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Browser } from "playwright-core";
import {
  assertBuilt,
  builtDir,
  compareImages,
  findChrome,
  origin,
  originalDir,
  root,
  serve,
  settle,
} from "./lib/harness.ts";

const reportDir = join(root, "visual-report");

const WIDTHS = (process.env.VISUAL_WIDTHS ?? "375,768,1024,1280,1440").split(",").map(Number);
const THRESHOLD = Number(process.env.VISUAL_THRESHOLD ?? "0.1");
const ONLY = process.env.VISUAL_PAGES?.split(",").map((name) => name.trim());

/** Original file name → path on the new site. */
function pagePairs(): [original: string, path: string][] {
  return readdirSync(originalDir)
    .filter((file) => file.endsWith(".html"))
    .filter((file) => !ONLY || ONLY.includes(file))
    .sort()
    .map((file): [string, string] => {
      if (file === "index.html") return [file, "/"];
      if (file === "404.html") return [file, "/this-page-does-not-exist"];
      if (file.startsWith("essay-")) return [file, `/essays/${file.slice(6, -5)}`];
      return [file, `/${file.slice(0, -5)}`];
    });
}

async function shoot(browser: Browser, url: string, width: number): Promise<Buffer> {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("status of 404")) errors.push(message.text());
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await settle(page);
  const png = await page.screenshot({ fullPage: true });
  await page.close();
  if (errors.length) console.warn(`  console errors on ${url}:\n    ${errors.join("\n    ")}`);
  return png;
}

async function main(): Promise<void> {
  assertBuilt();
  await rm(reportDir, { recursive: true, force: true });
  await mkdir(reportDir, { recursive: true });

  const [before, after] = await Promise.all([serve(originalDir, false), serve(builtDir, true)]);
  const browser = await chromium.launch({ executablePath: findChrome() });
  const rows: { page: string; width: number; diff: number }[] = [];

  try {
    for (const [file, path] of pagePairs()) {
      for (const width of WIDTHS) {
        const [a, b] = await Promise.all([
          shoot(browser, `${origin(before)}/${file === "404.html" ? "this-page-does-not-exist" : file}`, width),
          shoot(browser, origin(after) + path, width),
        ]);
        const result = compareImages(a, b);
        rows.push({ page: file, width, diff: result.share });
        if (result.sheet) await writeFile(join(reportDir, `${file.replace(/\.html$/, "")}@${width}.png`), result.sheet);
        const heights = result.heights[0] === result.heights[1] ? `${result.heights[0]}` : result.heights.join(" → ");
        console.log(
          `${result.share > THRESHOLD ? "DIFF" : "ok  "}  ${file.padEnd(40)} ${String(width).padStart(5)}px  ${result.share.toFixed(3).padStart(7)}%  ${String(result.count).padStart(7)} px  height ${heights}`,
        );
      }
    }
  } finally {
    await browser.close();
    before.close();
    after.close();
  }

  const failing = rows.filter((row) => row.diff > THRESHOLD);
  const exact = rows.filter((row) => row.diff === 0).length;
  console.log(
    `\n${rows.length - failing.length}/${rows.length} screenshots within ${THRESHOLD}%, ${exact} pixel-identical. Differences, if any: visual-report/ (original | React | diff)`,
  );
  if (failing.length) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
