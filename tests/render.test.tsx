/** Every page renders on the server, with its own heading and head tags. */
import { describe, expect, it } from "vitest";
import { pagesToWrite, render, renderFeed, renderRedirects, renderSitemap } from "@/entry-server";

const HEADINGS: Readonly<Record<string, string>> = {
  "/": "Sooner or later, the job gets bigger than the one you were hired for.",
  "/programs": "Programs built on practice, not lectures.",
  "/leaders": "You were hired to run delivery. Now you are asked to own the result.",
  "/founders": "Build the firm that deserves to exist.",
  "/writing": "Short essays. Hard questions. Plain language.",
  "/books": "Three books: on value, on trust, and on proof.",
  "/about": "I have spent my career on one question: can this be trusted?",
  "/join": "Tell me about your work.",
  "/privacy": "What this website collects, and why.",
  "/essays/price-of-effort": "The Price of Effort Is Falling",
  "/404": "This page does not exist.",
};

describe("server rendering", () => {
  it("writes every page, each to its own file", () => {
    const files = pagesToWrite().map(([, file]) => file);
    expect(files).toContain("index.html");
    expect(files).toContain("essays/price-of-effort.html");
    expect(files).toContain("404.html");
    expect(new Set(files).size).toBe(files.length);
  });

  it.each(Object.entries(HEADINGS))("%s renders its heading and head", (path, heading) => {
    const { html, head } = render(path);
    expect(html).toContain(`<h1>${heading.replace(/'/g, "&#x27;")}</h1>`);
    expect(head).toMatch(/<title>[^<]+\| SHRON Ventures<\/title>|<title>SHRON Ventures \| Grow into it\.<\/title>/);
    expect(head).toContain('rel="canonical"');
    expect(head.includes('name="robots" content="noindex"')).toBe(path === "/404");
  });

  it("marks the current page in the menu", () => {
    expect(render("/books").html).toMatch(/aria-current="page"[^>]*>Books<|href="\/books"[^>]*aria-current="page"/);
  });

  it("builds a feed, sitemap, and redirects for every essay", () => {
    const feed = renderFeed(new Date("2027-01-01T00:00:00Z"));
    expect(feed).toContain("<lastBuildDate>Fri, 01 Jan 2027 00:00:00 +0000</lastBuildDate>");
    expect(feed).toContain('<a href="https://www.shronventures.com/founders">Coaching for founders and CEOs</a>');
    expect(feed.match(/<item>/g)).toHaveLength(4);
    expect(renderSitemap()).toContain(
      "<loc>https://www.shronventures.com/essays/price-of-effort</loc><lastmod>2026-12-18</lastmod>",
    );
    expect(renderRedirects()).toContain("/essay-price-of-effort.html  /essays/price-of-effort  301");
  });
});
