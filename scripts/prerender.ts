/**
 * Writes the finished static site to dist/site:
 * every page as prerendered HTML, plus the feed, sitemap, robots.txt, and redirects.
 *
 * Run after the client and server builds (npm run build does all three).
 */
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

interface ServerEntry {
  render(url: string): { html: string; head: string };
  pageOf(url: string): string;
  pagesToWrite(): [path: string, file: string][];
  renderFeed(): string;
  renderSitemap(): string;
  renderRobots(): string;
  renderRedirects(): string;
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const clientDir = join(root, "dist", "client");
const serverEntry = join(root, "dist", "server", "entry-server.js");
const outDir = join(root, "dist", "site");

async function fontPreload(): Promise<string> {
  const assets = await readdir(join(clientDir, "assets"));
  const bold = assets.find((file) => /^sora-700-.*\.woff2$/.test(file));
  return bold ? `<link rel="preload" href="/assets/${bold}" as="font" type="font/woff2" crossorigin>` : "";
}

async function main(): Promise<void> {
  const server = (await import(pathToFileURL(serverEntry).href)) as ServerEntry;
  const template = await readFile(join(clientDir, "index.html"), "utf8");
  if (!template.includes("<!--app-head-->") || !template.includes("<!--app-html-->")) {
    throw new Error("dist/client/index.html is missing the <!--app-head--> or <!--app-html--> placeholder.");
  }

  await rm(outDir, { recursive: true, force: true });
  await cp(clientDir, outDir, {
    recursive: true,
    filter: (source) => !source.includes(join(clientDir, ".vite")) && source !== join(clientDir, "index.html"),
  });

  const preload = await fontPreload();
  const pageOf = (path: string) => server.pageOf(path);
  const pages = server.pagesToWrite();
  for (const [path, file] of pages) {
    const { html, head } = server.render(path);
    const page = template
      .replace("<!--app-head-->", [head, preload].filter(Boolean).join("\n    "))
      .replace('<div id="root">', `<div id="root" data-page="${pageOf(path)}">`)
      .replace("<!--app-html-->", html);
    const target = join(outDir, file);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, page, "utf8");
  }

  await writeFile(join(outDir, "feed.xml"), server.renderFeed(), "utf8");
  await writeFile(join(outDir, "sitemap.xml"), server.renderSitemap(), "utf8");
  await writeFile(join(outDir, "robots.txt"), server.renderRobots(), "utf8");
  await writeFile(join(outDir, "_redirects"), server.renderRedirects(), "utf8");

  console.log(`prerendered ${pages.length} pages to ${outDir}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
