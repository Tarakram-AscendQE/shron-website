/**
 * Server entry, used only at build time by scripts/prerender.ts to write each page as static HTML,
 * along with the feed, the sitemap, and the redirects for the original site's addresses.
 */
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import App from "./App";
import { config } from "./config/env";
import { essayPath } from "./constants/routes";
import { AUTHOR } from "./constants/site";
import { ESSAYS } from "./content/essays";
import { allPagePaths, getPageMeta, NOT_FOUND_META } from "./routes/pageMeta";
import { headTags, renderHeadHtml } from "./services/head";
import { absoluteUrl } from "./utils/links";
import { blocksToHtml } from "./utils/markdown";

export interface RenderedPage {
  readonly html: string;
  readonly head: string;
}

export function render(url: string): RenderedPage {
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
  return { html, head: renderHeadHtml(headTags(getPageMeta(url))) };
}

export const NOT_FOUND_PATH = NOT_FOUND_META.path;

/** Which page the HTML for a path is: its own path, or the not-found page. Recorded on #root for the client. */
export function pageOf(url: string): string {
  return getPageMeta(url).path;
}

/** Every page to write, as [site path, output file]. */
export function pagesToWrite(): [path: string, file: string][] {
  const pages = allPagePaths().map((path): [string, string] => [
    path,
    path === "/" ? "index.html" : `${path.slice(1)}.html`,
  ]);
  return [...pages, [NOT_FOUND_PATH, "404.html"]];
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** RSS 2.0 feed of the newest twenty essays, with full text, for the newsletter service. */
export function renderFeed(now: Date = new Date()): string {
  const site = config.siteUrl;
  const items = ESSAYS.slice(0, 20).map((essay) => {
    const url = site + essayPath(essay.slug);
    const [year, month, day] = essay.date.split("-").map(Number);
    const published = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1, 3, 30))
      .toUTCString()
      .replace("GMT", "+0000");
    const toAbsolute = (href: string) => absoluteUrl(site, href);
    const body =
      blocksToHtml(essay.body, toAbsolute) +
      `<p><a href="${escapeXml(toAbsolute(essay.link.href))}">${escapeXml(essay.link.label)}</a></p>`;
    return `<item>
<title>${escapeXml(essay.title)}</title>
<link>${url}</link>
<guid isPermaLink="true">${url}</guid>
<pubDate>${published}</pubDate>
<dc:creator>${AUTHOR}</dc:creator>
<category>${escapeXml(essay.topic)}</category>
<description>${escapeXml(essay.summary)}</description>
<content:encoded><![CDATA[${body.replace(/]]>/g, "]]&gt;")}]]></content:encoded>
</item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>SHRON Ventures essays</title>
<link>${site}/writing</link>
<atom:link href="${site}/feed.xml" rel="self" type="application/rss+xml"/>
<description>Essays by Madhu Murty Ronanki on IT services strategy, enterprise AI, the practice of advising, and AI quality engineering.</description>
<language>en</language>
<lastBuildDate>${now.toUTCString().replace("GMT", "+0000")}</lastBuildDate>
${items.join("\n")}
</channel>
</rss>
`;
}

export function renderSitemap(): string {
  const site = config.siteUrl;
  const urls = allPagePaths()
    .map((path) => {
      const essay = ESSAYS.find((e) => essayPath(e.slug) === path);
      const lastmod = essay ? `<lastmod>${essay.date}</lastmod>` : "";
      return `<url><loc>${site}${path === "/" ? "/" : path}</loc>${lastmod}</url>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`;
}

export function renderRobots(): string {
  if (config.preview) return "User-agent: *\nDisallow: /\n";
  return `User-agent: *\nAllow: /\nSitemap: ${config.siteUrl}/sitemap.xml\n`;
}

/** Netlify / Cloudflare Pages redirects from the original site's essay addresses. */
export function renderRedirects(): string {
  const lines = ESSAYS.map((essay) => `/essay-${essay.slug}.html  ${essayPath(essay.slug)}  301`);
  return `# Addresses of the original static site.\n${lines.join("\n")}\n`;
}
