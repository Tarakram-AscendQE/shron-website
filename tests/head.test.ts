import { describe, expect, it } from "vitest";
import { headTags, jsonForScript, renderHeadHtml } from "@/services/head";
import type { PageMeta } from "@/types/seo";

const meta: PageMeta = {
  title: 'Quotes " & <tags>',
  description: "A page.",
  path: "/about",
  ogType: "website",
  jsonLd: [{ name: "</script><script>alert(1)</script>" }],
};

describe("head", () => {
  it("escapes text and keeps structured data from closing its script", () => {
    const html = renderHeadHtml(headTags(meta, "https://example.com", false));
    expect(html).toContain("<title>Quotes &quot; &amp; &lt;tags&gt;</title>");
    expect(html).toContain('<link data-head rel="canonical" href="https://example.com/about">');
    expect(html).not.toContain("</script><script>");
    expect(jsonForScript({ a: "<" })).toBe('{"a":"\\u003c"}');
  });

  it("asks search engines not to index preview builds", () => {
    expect(renderHeadHtml(headTags(meta, "https://example.com", true))).toContain('name="robots" content="noindex"');
  });
});
