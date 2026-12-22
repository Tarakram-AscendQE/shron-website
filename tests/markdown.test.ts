import { describe, expect, it } from "vitest";
import { blocksToHtml, countWords, parseBlocks, parseInline, readingMinutes } from "@/utils/markdown";

describe("parseInline", () => {
  it("reads bold, italic, and links", () => {
    expect(parseInline("**Judgment.** A *tool* can [propose](programs.html).")).toEqual([
      { type: "strong", children: [{ type: "text", value: "Judgment." }] },
      { type: "text", value: " A " },
      { type: "em", children: [{ type: "text", value: "tool" }] },
      { type: "text", value: " can " },
      { type: "link", href: "programs.html", children: [{ type: "text", value: "propose" }] },
      { type: "text", value: "." },
    ]);
  });

  it("allows formatting inside a link and a link inside bold", () => {
    expect(blocksToHtml([{ type: "paragraph", children: parseInline("[**a**](x) **[b](y)**") }])).toBe(
      '<p><a href="x"><strong>a</strong></a> <strong><a href="y">b</a></strong></p>',
    );
  });

  it("leaves stray asterisks alone", () => {
    expect(parseInline("3 * 4 and a*b")).toEqual([{ type: "text", value: "3 * 4 and a*b" }]);
  });
});

describe("parseBlocks", () => {
  it("splits headings, paragraphs, lists, and quotes at blank lines", () => {
    const blocks = parseBlocks("## Title\nFirst line\nsecond line\n\n- one\n- two\n\n> a\n> quote");
    expect(blocksToHtml(blocks)).toBe(
      "<h2>Title</h2>\n<p>First line second line</p>\n<ul><li>one</li><li>two</li></ul>\n<blockquote><p>a quote</p></blockquote>",
    );
  });

  it("escapes HTML in the text", () => {
    expect(blocksToHtml(parseBlocks("Fish & <chips>"))).toBe("<p>Fish &amp; &lt;chips&gt;</p>");
  });
});

describe("reading time", () => {
  it("counts words as the original builder did, with tags as spaces", () => {
    expect(countWords(parseBlocks("**Bold**text and *more*"))).toBe(4);
  });

  it("rounds to the nearest minute, halves to even, never below two", () => {
    expect(readingMinutes(100)).toBe(2);
    expect(readingMinutes(500)).toBe(2);
    expect(readingMinutes(700)).toBe(4);
    expect(readingMinutes(900)).toBe(4);
    expect(readingMinutes(901)).toBe(5);
  });
});
