/**
 * The document head for each page: one list of tags, rendered to HTML by the prerender step
 * and applied to the live document on client-side navigation.
 */
import { config } from "@/config/env";
import { PUBLIC_FILES } from "@/constants/site";
import type { HeadTag, PageMeta } from "@/types/seo";

const MANAGED = "data-head";

export function headTags(
  meta: PageMeta,
  siteUrl: string = config.siteUrl,
  preview: boolean = config.preview,
): HeadTag[] {
  const canonical = siteUrl + meta.path;
  const tags: HeadTag[] = [{ tag: "title", text: meta.title }];
  if (meta.noindex || preview) tags.push({ tag: "meta", attrs: { name: "robots", content: "noindex" } });
  tags.push(
    { tag: "meta", attrs: { name: "description", content: meta.description } },
    { tag: "link", attrs: { rel: "canonical", href: canonical } },
    { tag: "meta", attrs: { property: "og:type", content: meta.ogType } },
    { tag: "meta", attrs: { property: "og:title", content: meta.title } },
    { tag: "meta", attrs: { property: "og:description", content: meta.description } },
    { tag: "meta", attrs: { property: "og:url", content: canonical } },
    { tag: "meta", attrs: { property: "og:image", content: siteUrl + PUBLIC_FILES.ogImage } },
    { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
  );
  if (meta.publishedTime) {
    tags.push({ tag: "meta", attrs: { property: "article:published_time", content: meta.publishedTime } });
  }
  for (const json of meta.jsonLd) tags.push({ tag: "jsonld", json });
  return tags;
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** JSON for a <script> element: "<" is escaped so the content can never close the element. */
export function jsonForScript(json: unknown): string {
  return JSON.stringify(json).replace(/</g, "\\u003c");
}

export function renderHeadHtml(tags: readonly HeadTag[]): string {
  return tags
    .map((tag) => {
      switch (tag.tag) {
        case "title":
          return `<title>${escapeAttr(tag.text)}</title>`;
        case "meta":
        case "link": {
          const attrs = Object.entries(tag.attrs)
            .map(([key, value]) => `${key}="${escapeAttr(value)}"`)
            .join(" ");
          return `<${tag.tag} ${MANAGED} ${attrs}>`;
        }
        case "jsonld":
          return `<script ${MANAGED} type="application/ld+json">${jsonForScript(tag.json)}</script>`;
      }
    })
    .join("\n    ");
}

/** Replaces the managed head tags of a live document. */
export function applyHead(doc: Document, meta: PageMeta): void {
  const tags = headTags(meta);
  doc.head.querySelectorAll(`[${MANAGED}]`).forEach((el) => {
    el.remove();
  });
  const anchor = doc.head.querySelector('meta[name="theme-color"]');
  for (const tag of tags) {
    if (tag.tag === "title") {
      doc.title = tag.text;
      continue;
    }
    const el = doc.createElement(tag.tag === "jsonld" ? "script" : tag.tag);
    el.setAttribute(MANAGED, "");
    if (tag.tag === "jsonld") {
      el.setAttribute("type", "application/ld+json");
      el.textContent = JSON.stringify(tag.json);
    } else {
      for (const [key, value] of Object.entries(tag.attrs)) el.setAttribute(key, value);
    }
    doc.head.insertBefore(el, anchor);
  }
}
