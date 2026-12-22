/**
 * Interaction comparison: does the React build behave like the original static site?
 *
 * Runs the same steps on both sites in Chrome and compares the outcome: a screenshot for visual states
 * (menu open, hover, focus, FAQ open), and recorded facts for behavior (film playback, form messages,
 * the email draft a form opens, scroll positions, navigation). Also visits every page of the React build
 * and fails on any console error or hydration warning.
 *
 *   npm run build && npm run test:interactions
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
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

const reportDir = join(root, "interaction-report");

type Site = "original" | "react";

interface Context {
  readonly page: Page;
  readonly site: Site;
  /** Opens a page by its original file name ("programs.html?x=1#y"), mapped to the React path when needed. */
  readonly open: (file: string, options?: { readonly settle?: boolean }) => Promise<void>;
  /** The external navigations the page attempted (mailto: links). */
  readonly external: string[];
}

interface Scenario {
  readonly name: string;
  readonly width: number;
  /** Returns a screenshot (compared by pixels) or any JSON value (compared for equality). */
  readonly run: (ctx: Context) => Promise<unknown>;
}

function toReactPath(file: string): string {
  const [, name = "", rest = ""] = /^([^?#]*)(.*)$/.exec(file) ?? [];
  if (name === "" || name === "index.html") return `/${rest}`;
  if (name.startsWith("essay-")) return `/essays/${name.slice(6, -5)}${rest}`;
  return `/${name.replace(/\.html$/, "")}${rest}`;
}

/** Path without the original's ".html", so both sites report comparable locations. */
function where(page: Page): string {
  const url = new URL(page.url());
  const path = url.pathname
    .replace(/\.html$/, "")
    .replace(/^\/index$/, "/")
    .replace(/^\/essay-/, "/essays/");
  return path + url.search + url.hash;
}

async function clip(page: Page, selector: string, margin = 24): Promise<Buffer> {
  await page.locator(selector).first().scrollIntoViewIfNeeded();
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`Nothing to photograph: ${selector}`);
  const viewport = page.viewportSize() ?? { width: 1280, height: 900 };
  const x = Math.max(0, box.x - margin);
  const y = Math.max(0, box.y - margin);
  return page.screenshot({
    clip: {
      x,
      y,
      width: Math.min(viewport.width - x, box.width + margin * 2),
      height: Math.min(viewport.height - y, box.height + margin * 2),
    },
  });
}

async function hoverShot(ctx: Context, file: string, selector: string): Promise<Buffer> {
  await ctx.open(file);
  const target = ctx.page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  await target.hover();
  await ctx.page.waitForTimeout(100);
  return clip(ctx.page, selector, 32);
}

async function filmState(page: Page) {
  return page.evaluate(() => {
    const video = document.querySelector("video");
    const button = document.querySelector<HTMLButtonElement>('button[aria-label^="Play the film"]');
    return {
      playing: video ? !video.paused : null,
      controls: video?.controls ?? null,
      playButtonShown: button ? !button.hidden : null,
      videoFocused: document.activeElement === video,
    };
  });
}

async function status(page: Page, form: string): Promise<string> {
  return (await page.locator(`${form} [role=status]`).first().textContent())?.trim() ?? "";
}

const MENU_TOGGLE = 'button[aria-controls="nav-links"]';

const SCENARIOS: readonly Scenario[] = [
  {
    name: "mobile menu opens",
    width: 375,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.click(MENU_TOGGLE);
      return page.screenshot();
    },
  },
  {
    name: "mobile menu closes again",
    width: 375,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.click(MENU_TOGGLE);
      await page.click(MENU_TOGGLE);
      return {
        expanded: await page.getAttribute(MENU_TOGGLE, "aria-expanded"),
        shot: (await page.screenshot()).length > 0,
      };
    },
  },
  {
    name: "mobile menu link goes to the page with the menu closed",
    width: 375,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.click(MENU_TOGGLE);
      await page.click('#nav-links a:text-is("Books")');
      await page.waitForURL(/books/);
      await page.waitForTimeout(200);
      return {
        at: where(page),
        expanded: await page.getAttribute(MENU_TOGGLE, "aria-expanded"),
        menuVisible: await page.isVisible('#nav-links a:text-is("Books")'),
      };
    },
  },
  {
    name: "hover: primary button",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "index.html", 'a:has-text("Explore the programs")'),
  },
  {
    name: "hover: ghost button",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "index.html", 'a:has-text("Watch the film")'),
  },
  {
    name: "hover: menu link",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "index.html", '#nav-links a:text-is("Books")'),
  },
  {
    name: "hover: Apply in header",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "index.html", '#nav-links a:text-is("Apply")'),
  },
  {
    name: "hover: coaching card",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "index.html", 'a:has(h3:text-is("Coaching"))'),
  },
  {
    name: "hover: book card",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "index.html", 'a:has(h3:text-is("Trust at Scale"))'),
  },
  {
    name: "hover: essay card",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "writing.html", 'a:has(h3:text-is("Advice That Gets Used"))'),
  },
  {
    name: "hover: underlined arrow link",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "index.html", 'a:has-text("Read my story")'),
  },
  {
    name: "hover: footer link",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "index.html", 'footer a:text-is("Programs")'),
  },
  {
    name: "hover: light ghost button on ink",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "about.html", 'a:text-is("See the programs")'),
  },
  {
    name: "hover: film play button",
    width: 1280,
    run: (ctx) => hoverShot(ctx, "index.html", 'button[aria-label^="Play the film"]'),
  },
  {
    name: "keyboard: skip link appears on Tab",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.keyboard.press("Tab");
      return page.screenshot({ clip: { x: 0, y: 0, width: 400, height: 120 } });
    },
  },
  {
    name: "keyboard: focus ring on a light band",
    width: 1280,
    run: async ({ page, open }) => {
      await open("programs.html");
      await page.keyboard.press("Tab");
      await page.focus('a:has-text("Get the next date")');
      return clip(page, 'a:has-text("Get the next date")');
    },
  },
  {
    name: "keyboard: focus ring on a cobalt band",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.keyboard.press("Tab");
      await page.focus('a:has-text("Get the next date")');
      return clip(page, 'a:has-text("Get the next date")');
    },
  },
  {
    name: "keyboard: focus on a form field",
    width: 1280,
    run: async ({ page, open }) => {
      await open("join.html");
      await page.keyboard.press("Tab");
      await page.focus("#email");
      return clip(page, "#email");
    },
  },
  {
    name: "FAQ question opens",
    width: 1280,
    run: async ({ page, open }) => {
      await open("programs.html");
      await page.click('summary:has-text("Who teaches the programs?")');
      return clip(page, 'details:has(summary:has-text("Who teaches the programs?"))');
    },
  },
  {
    name: "film words open",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.click('summary:has-text("Read the film in words")');
      return clip(page, 'details:has(summary:has-text("Read the film in words"))');
    },
  },
  {
    name: "film: before playing",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html");
      return filmState(page);
    },
  },
  {
    name: "film: play button starts the film",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.click('button[aria-label^="Play the film"]');
      await page.waitForTimeout(800);
      return filmState(page);
    },
  },
  {
    name: "film: 'Watch the film' in the hero starts it",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.click('a:has-text("Watch the film")');
      await page.waitForTimeout(800);
      return { ...(await filmState(page)), at: where(page) };
    },
  },
  {
    name: "film: when it ends, the play button returns",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.click('button[aria-label^="Play the film"]');
      const ended = await page.evaluate(
        () =>
          new Promise<boolean>((done) => {
            const video = document.querySelector("video");
            if (!video) {
              done(false);
              return;
            }
            const timer = setTimeout(() => {
              done(false);
            }, 8000);
            video.addEventListener(
              "ended",
              () => {
                clearTimeout(timer);
                setTimeout(() => {
                  done(true);
                }, 300);
              },
              { once: true },
            );
            const seek = () => {
              video.currentTime = Math.max(0, video.duration - 0.3);
            };
            if (video.readyState >= 1) seek();
            else video.addEventListener("loadedmetadata", seek, { once: true });
          }),
      );
      const state = { ...(await filmState(page)), ended };
      return {
        ended: state.ended,
        playing: state.playing,
        controls: state.controls,
        playButtonShown: state.playButtonShown,
      };
    },
  },
  {
    name: "join: ?interest= chooses the option",
    width: 1280,
    run: async ({ page, open }) => {
      const picked: string[] = [];
      for (const interest of ["speaking", "advisory", "open-session", "not-a-real-option"]) {
        await open(`join.html?interest=${interest}`);
        picked.push(await page.inputValue("#interest"));
      }
      return picked;
    },
  },
  {
    name: "join: empty form is not sent",
    width: 1280,
    run: async ({ page, open, external }) => {
      await open("join.html");
      await page.click('form button[type="submit"]');
      await page.waitForTimeout(300);
      return {
        status: await status(page, "form"),
        focused: await page.evaluate(() => document.activeElement?.id),
        external: [...external],
      };
    },
  },
  {
    name: "join: filled form opens an email draft",
    width: 1280,
    run: async ({ page, open, external }) => {
      await open("join.html?interest=advisory");
      await page.fill("#name", "Test Person");
      await page.fill("#email", "test@example.com");
      await page.fill("#role", "Head of QA");
      await page.fill("#message", "Hello.\nA second line.");
      await page.click('form button[type="submit"]');
      await page.waitForTimeout(500);
      return { status: await status(page, "form"), external: [...external] };
    },
  },
  {
    name: "join: screenshot after sending",
    width: 1280,
    run: async ({ page, open }) => {
      await open("join.html");
      await page.fill("#name", "Test Person");
      await page.fill("#email", "test@example.com");
      await page.fill("#message", "Hello.");
      await page.click('form button[type="submit"]');
      await page.waitForTimeout(500);
      await page.evaluate(() => {
        (document.activeElement as HTMLElement | null)?.blur();
      });
      return clip(page, "form");
    },
  },
  {
    name: "subscribe: invalid address is not sent",
    width: 1280,
    run: async ({ page, open, external }) => {
      await open("writing.html");
      await page.fill("#sub-email-writing", "not an address");
      await page.click('form:has(#sub-email-writing) button[type="submit"]');
      await page.waitForTimeout(300);
      return {
        status: await status(page, "form:has(#sub-email-writing)"),
        focused: await page.evaluate(() => document.activeElement?.id),
        external: [...external],
      };
    },
  },
  {
    name: "subscribe: address opens an email request",
    width: 1280,
    run: async ({ page, open, external }) => {
      await open("essay-price-of-effort.html");
      await page.fill("#sub-email-essay", "reader@example.com");
      await page.click('form:has(#sub-email-essay) button[type="submit"]');
      await page.waitForTimeout(500);
      return { status: await status(page, "form:has(#sub-email-essay)"), external: [...external] };
    },
  },
  {
    name: "scroll: elements fade in as they come into view",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html", { settle: false });
      const selector = 'h2:text-is("Choose where to start.")';
      const opacity = () => page.locator(selector).evaluate((el) => getComputedStyle(el.parentElement ?? el).opacity);
      const before = await opacity();
      await page.locator(selector).scrollIntoViewIfNeeded();
      // Smooth scrolling and the 0.6s fade together take about a second; poll until the fade finishes.
      const deadline = Date.now() + 5000;
      let after = await opacity();
      while (after !== "1" && Date.now() < deadline) {
        await page.waitForTimeout(100);
        after = await opacity();
      }
      return { before, after };
    },
  },
  {
    name: "link to a section of another page",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.click('a:has-text("See the program") >> nth=1');
      await page.waitForURL(/leading-quality/);
      await settledScrollY(page);
      // Within the 22px the section moves as it fades in, which both sites can land either side of.
      const offset = await page.evaluate(() =>
        Math.round(document.getElementById("leading-quality")?.getBoundingClientRect().top ?? 9999),
      );
      return { at: where(page), arrivedAtSection: Math.abs(offset) <= 24 };
    },
  },
  {
    name: "opening a page at a #section",
    width: 1280,
    run: async ({ page, open }) => {
      await open("leaders.html#consulting");
      return { scrollY: await settledScrollY(page) };
    },
  },
  {
    name: "menu link: new page, title, position, current item",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html", { settle: false });
      // Start a smooth scroll and click while it is still moving.
      await page.evaluate(() => {
        window.scrollTo(0, 1500);
      });
      await page.click('#nav-links a:text-is("Writing")');
      await page.waitForURL(/writing/);
      await settledScrollY(page);
      return {
        at: where(page),
        title: await page.title(),
        description: await page.getAttribute('meta[name="description"]', "content"),
        scrollY: await page.evaluate(() => window.scrollY),
        current: await page.locator('#nav-links [aria-current="page"]').allTextContents(),
      };
    },
  },
  {
    name: "essay page marks Writing as current",
    width: 1280,
    run: async ({ page, open }) => {
      await open("essay-advice-that-gets-used.html");
      return page.locator('#nav-links [aria-current="page"]').allTextContents();
    },
  },
  {
    name: "back button returns to the previous page",
    width: 1280,
    run: async ({ page, open }) => {
      await open("index.html");
      await page.click('#nav-links a:text-is("About")');
      await page.waitForURL(/about/);
      await page.goBack();
      await page.waitForTimeout(300);
      return { at: where(page), title: await page.title() };
    },
  },
];

function isError(value: unknown): boolean {
  return typeof value === "object" && value !== null && "error" in value;
}

/** Waits until the page stops scrolling (smooth scrolls take up to about a second) and returns the position. */
async function settledScrollY(page: Page): Promise<number> {
  let last = -1;
  for (let i = 0; i < 40; i += 1) {
    const y = await page.evaluate(() => Math.round(window.scrollY));
    if (y === last) return y;
    last = y;
    await page.waitForTimeout(150);
  }
  return last;
}

async function newContext(browser: Browser, site: Site, base: string, width: number): Promise<Context> {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  const external: string[] = [];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.enable");
  cdp.on("Page.frameRequestedNavigation", (event: { url: string }) => {
    if (!event.url.startsWith("http")) external.push(event.url);
  });
  const open = async (file: string, options?: { readonly settle?: boolean }) => {
    external.length = 0;
    await page.goto(base + (site === "original" ? `/${file}` : toReactPath(file)), { waitUntil: "networkidle" });
    if (options?.settle !== false) await settle(page);
  };
  return { page, site, open, external };
}

/** Visits every page of the React build and reports console errors and hydration warnings. */
async function consoleCheck(browser: Browser, base: string, paths: readonly string[]): Promise<string[]> {
  const problems: string[] = [];
  for (const path of paths) {
    const page = await browser.newPage();
    page.on("pageerror", (error) => problems.push(`${path}: ${error.message}`));
    page.on("console", (message) => {
      const text = message.text();
      if ((message.type() === "error" || message.type() === "warning") && !text.includes("status of 404"))
        problems.push(`${path}: ${text}`);
    });
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    await page.close();
  }
  return problems;
}

async function main(): Promise<void> {
  assertBuilt();
  await rm(reportDir, { recursive: true, force: true });
  await mkdir(reportDir, { recursive: true });
  const [before, after] = await Promise.all([serve(originalDir, false), serve(builtDir, true)]);
  const browser = await chromium.launch({ executablePath: findChrome() });
  let failures = 0;

  try {
    for (const scenario of SCENARIOS) {
      const results: unknown[] = [];
      for (const [site, server] of [
        ["original", before],
        ["react", after],
      ] as const) {
        const ctx = await newContext(browser, site, origin(server), scenario.width);
        try {
          results.push(await scenario.run(ctx));
        } catch (error) {
          results.push({ error: error instanceof Error ? error.message.split("\n")[0] : String(error) });
        } finally {
          await ctx.page.close();
        }
      }
      const [a, b] = results;
      let ok: boolean;
      let detail = "";
      if (Buffer.isBuffer(a) && Buffer.isBuffer(b)) {
        const result = compareImages(a, b);
        ok = result.count === 0;
        detail = `${result.count} px differ`;
        if (result.sheet)
          await writeFile(join(reportDir, `${scenario.name.replace(/[^a-z0-9]+/gi, "-")}.png`), result.sheet);
      } else if (isError(a) || isError(b)) {
        ok = false;
        detail = `\n      original: ${JSON.stringify(a)}\n      react:    ${JSON.stringify(b)}`;
      } else {
        ok = JSON.stringify(a) === JSON.stringify(b);
        detail = ok
          ? JSON.stringify(a)
          : `\n      original: ${JSON.stringify(a)}\n      react:    ${JSON.stringify(b)}`;
      }
      if (!ok) failures += 1;
      console.log(`${ok ? "ok  " : "DIFF"}  ${scenario.name.padEnd(58)} ${detail}`);
    }

    const paths = [
      "/",
      "/programs",
      "/leaders",
      "/founders",
      "/writing",
      "/books",
      "/about",
      "/join",
      "/privacy",
      "/essays/price-of-effort",
      "/essays/advice-that-gets-used",
      "/essays/pilots-are-not-a-strategy",
      "/essays/quality-engineer-ai-needs",
      "/no-such-page",
      "/join?interest=speaking",
    ];
    const problems = await consoleCheck(browser, origin(after), paths);
    console.log(
      `${problems.length ? "DIFF" : "ok  "}  ${"React build: no console errors or hydration warnings".padEnd(58)} ${problems.length ? `\n      ${problems.join("\n      ")}` : `${paths.length} pages`}`,
    );
    if (problems.length) failures += 1;

    // Addresses of the original site still lead to the right page.
    const page = await browser.newPage();
    await page.goto(`${origin(after)}/essay-price-of-effort.html#the-honest-test`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    const legacy = new URL(page.url());
    await page.close();
    const legacyOk = legacy.pathname === "/essays/price-of-effort";
    console.log(
      `${legacyOk ? "ok  " : "DIFF"}  ${"React build: an original essay address redirects".padEnd(58)} ${legacy.pathname}${legacy.hash}`,
    );
    if (!legacyOk) failures += 1;
  } finally {
    await browser.close();
    before.close();
    after.close();
  }

  console.log(
    failures
      ? `\n${failures} check(s) differ. Screenshots: interaction-report/ (original | React | diff)`
      : "\nAll interactions match the original.",
  );
  if (failures) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
