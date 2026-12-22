import { describe, expect, it } from "vitest";
import { absoluteUrl, legacyPathToRoute, resolveHref } from "@/utils/links";

describe("resolveHref", () => {
  it.each([
    ["programs.html", { kind: "route", to: "/programs" }],
    ["programs.html#ai-quality-engineer", { kind: "route", to: "/programs#ai-quality-engineer" }],
    ["join.html?interest=speaking", { kind: "route", to: "/join?interest=speaking" }],
    ["essay-price-of-effort.html", { kind: "route", to: "/essays/price-of-effort" }],
    ["index.html#film", { kind: "route", to: "/#film" }],
    ["/leaders#coaching", { kind: "route", to: "/leaders#coaching" }],
    ["#subscribe", { kind: "route", to: "#subscribe" }],
    ["https://example.com/x", { kind: "external", href: "https://example.com/x" }],
    ["mailto:hello@shronventures.com", { kind: "external", href: "mailto:hello@shronventures.com" }],
    ["feed.xml", { kind: "external", href: "/feed.xml" }],
  ])("%s", (href, expected) => {
    expect(resolveHref(href)).toEqual(expected);
  });
});

describe("legacyPathToRoute", () => {
  it("maps the original file names and leaves clean paths alone", () => {
    expect(legacyPathToRoute("/index.html")).toBe("/");
    expect(legacyPathToRoute("/About.html")).toBe("/about");
    expect(legacyPathToRoute("/writing")).toBe("/writing");
  });
});

describe("absoluteUrl", () => {
  it("prefixes site paths and keeps other websites as they are", () => {
    expect(absoluteUrl("https://www.shronventures.com", "founders.html")).toBe(
      "https://www.shronventures.com/founders",
    );
    expect(absoluteUrl("https://www.shronventures.com", "https://a.example/b")).toBe("https://a.example/b");
  });
});
