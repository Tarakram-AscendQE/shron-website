/** Shared helpers for the comparison scripts: static servers, Chrome, settling a page, and image diffs. */
import { existsSync, readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { homedir } from "node:os";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pixelmatch from "pixelmatch";
import type { Page } from "playwright-core";
import { PNG } from "pngjs";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const originalDir = join(root, "initial-app", "site");
export const builtDir = join(root, "dist", "site");

const TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".xml": "application/xml",
  ".ico": "image/x-icon",
};

/** A static file server. With cleanUrls, /programs serves programs.html, as the production hosts do. */
export function serve(dir: string, cleanUrls: boolean): Promise<Server> {
  const server = createServer((request, response) => {
    void (async () => {
      const path = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
      const candidates = path.endsWith("/") ? [`${path}index.html`] : [path, ...(cleanUrls ? [`${path}.html`] : [])];
      for (const candidate of candidates) {
        const file = normalize(join(dir, candidate));
        if (!file.startsWith(dir)) break;
        try {
          const body = await readFile(file);
          const type = TYPES[extname(file)] ?? "application/octet-stream";
          // Byte ranges, so the browser can seek in the film as it does on a real host.
          const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? "");
          if (range) {
            const start = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
            const end = range[1] && range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
            response.writeHead(206, {
              "content-type": type,
              "accept-ranges": "bytes",
              "content-range": `bytes ${start}-${end}/${body.length}`,
              "content-length": end - start + 1,
            });
            response.end(body.subarray(start, end + 1));
            return;
          }
          response.writeHead(200, { "content-type": type, "accept-ranges": "bytes" });
          response.end(body);
          return;
        } catch {
          /* try the next candidate */
        }
      }
      response.writeHead(404, { "content-type": TYPES[".html"] });
      response.end(await readFile(join(dir, "404.html")));
    })();
  });
  return new Promise((done) =>
    server.listen(0, "127.0.0.1", () => {
      done(server);
    }),
  );
}

export function origin(server: Server): string {
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

export function findChrome(): string {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const candidate of ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"]) {
    if (existsSync(candidate)) return candidate;
  }
  const cache = join(homedir(), ".cache", "ms-playwright");
  const dirs = existsSync(cache)
    ? readdirSync(cache)
        .filter((d) => d.startsWith("chromium-"))
        .sort()
        .reverse()
    : [];
  for (const dir of dirs) {
    for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome"]) {
      if (existsSync(join(cache, dir, sub))) return join(cache, dir, sub);
    }
  }
  throw new Error("No Chrome found. Set CHROME_PATH to a Chrome or Chromium executable.");
}

export function assertBuilt(): void {
  if (!existsSync(join(originalDir, "index.html"))) {
    throw new Error(
      `The original site is not in ${originalDir}. Unpack it from the first commit: git archive 8f366b5 initial-app | tar -x`,
    );
  }
  if (!existsSync(join(builtDir, "index.html")))
    throw new Error(`${builtDir} has no index.html. Build first: npm run build`);
}

/** Freezes motion and shows everything that would fade in on scroll, so both pages are compared at rest. */
export const SETTLE_CSS = `html { scroll-behavior: auto !important; }
*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }
.reveal, [data-reveal] { opacity: 1 !important; transform: none !important; }`;

export async function settle(page: Page): Promise<void> {
  await page.addStyleTag({ content: SETTLE_CSS });
  await page.evaluate(async () => {
    document.querySelectorAll("img[loading=lazy]").forEach((img) => {
      img.setAttribute("loading", "eager");
    });
    await document.fonts.ready;
    // decode() starts a deferred (lazy) load and resolves once the image can be painted.
    // "complete" is not enough: Chrome reports a lazy image that has not started loading as complete.
    await Promise.all(Array.from(document.images, (img) => img.decode().catch(() => undefined)));
  });
  await page.waitForTimeout(150);
}

/** Pads an image to a size with magenta, so size differences show up as differences. */
function pad(image: PNG, width: number, height: number): PNG {
  const out = new PNG({ width, height });
  for (let i = 0; i < out.data.length; i += 4) out.data.set([255, 0, 255, 255], i);
  PNG.bitblt(image, out, 0, 0, image.width, image.height, 0, 0);
  return out;
}

export interface Comparison {
  /** Share of differing pixels, in percent. */
  readonly share: number;
  readonly count: number;
  /** Original | new | differences, side by side; null when identical. */
  readonly sheet: Buffer | null;
  readonly heights: [number, number];
}

export function compareImages(before: Buffer, after: Buffer): Comparison {
  const a = PNG.sync.read(before);
  const b = PNG.sync.read(after);
  const w = Math.max(a.width, b.width);
  const h = Math.max(a.height, b.height);
  const [pa, pb] = [pad(a, w, h), pad(b, w, h)];
  const diff = new PNG({ width: w, height: h });
  const count = pixelmatch(pa.data, pb.data, diff.data, w, h, { threshold: 0.1 });
  let sheet: Buffer | null = null;
  if (count > 0) {
    const out = new PNG({ width: w * 3, height: h });
    PNG.bitblt(pa, out, 0, 0, w, h, 0, 0);
    PNG.bitblt(pb, out, 0, 0, w, h, w, 0);
    PNG.bitblt(diff, out, 0, 0, w, h, w * 2, 0);
    sheet = PNG.sync.write(out);
  }
  return { share: (count / (w * h)) * 100, count, sheet, heights: [a.height, b.height] };
}
