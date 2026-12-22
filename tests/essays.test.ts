/**
 * The essays render exactly as the original site built them. Compares against the original pages
 * in initial-app/site when that folder is present.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ESSAYS } from "@/content/essays";
import { buildEssayList, EssayError, parseEssay } from "@/content/parseEssay";
import { blocksToHtml, readingMinutes } from "@/utils/markdown";

const ORIGINAL = join(process.cwd(), "initial-app", "site");
const hasOriginal = existsSync(join(ORIGINAL, "writing.html"));

describe.runIf(hasOriginal)("essays match the original site", () => {
  it.each(ESSAYS.map((essay) => [essay.slug, essay] as const))(
    "%s: body, reading time, and card color",
    (slug, essay) => {
      const page = readFileSync(join(ORIGINAL, `essay-${slug}.html`), "utf8");
      const body = /<div class="prose essay">\n([\s\S]*?)\n<p class="essay__next">/.exec(page)?.[1];
      expect(blocksToHtml(essay.body)).toBe(body);
      expect(page).toContain(`${readingMinutes(essay.words)} minute read`);
      expect(page).toContain(`<p class="eyebrow">Essay &middot; ${essay.topic}</p>`);
    },
  );

  it("lists the essays in the same order, with the same colors", () => {
    const writing = readFileSync(join(ORIGINAL, "writing.html"), "utf8");
    const cards = Array.from(
      writing.matchAll(/<a class="door door--(\w+) reveal" href="essay-([a-z0-9-]+)\.html"/g),
      (m: RegExpExecArray) => [m[2], m[1]],
    );
    expect(ESSAYS.map((essay) => [essay.slug, essay.color])).toEqual(cards);
  });
});

const VALID = "---\ntitle: T\nsummary: S\ndate: 2027-01-15\n---\n\nBody.";

describe("parseEssay", () => {
  it("reads the settings and applies defaults", () => {
    const essay = parseEssay("x/new-essay.md", VALID);
    expect(essay).toMatchObject({ slug: "new-essay", title: "T", topic: "Essay", order: 0, color: null });
    expect(essay.link).toEqual({ href: "/programs", label: "See the programs" });
  });

  it.each([
    ["no-settings.md", "Just text", "block of settings"],
    ["missing.md", "---\ntitle: T\ndate: 2027-01-15\n---\nBody", "'summary' is missing"],
    ["bad-date.md", "---\ntitle: T\nsummary: S\ndate: 15/01/2027\n---\nBody", "YEAR-MONTH-DAY"],
    ["impossible-date.md", "---\ntitle: T\nsummary: S\ndate: 2027-02-30\n---\nBody", "YEAR-MONTH-DAY"],
    ["Bad Name.md", VALID, "lowercase letters"],
    ["bad-link.md", "---\ntitle: T\nsummary: S\ndate: 2027-01-15\nlink: /programs\n---\nBody", "Button text"],
  ])("explains what to fix: %s", (file, raw, message) => {
    expect(() => parseEssay(file, raw)).toThrow(EssayError);
    expect(() => parseEssay(file, raw)).toThrow(message);
  });

  it("sorts newest first and gives uncolored essays a color by position", () => {
    const list = buildEssayList({
      "a.md": VALID.replace("2027-01-15", "2027-01-01"),
      "b.md": VALID,
      "_template.md": VALID,
    });
    expect(list.map((e) => [e.slug, e.color])).toEqual([
      ["b", "orange"],
      ["a", "cobalt"],
    ]);
  });
});
