import { once } from "node:events";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer, request as httpRequest, type IncomingHttpHeaders, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { canonicalPath, createApp, headersFor, parseHeaderRules, parseRedirects } from "../server/app.js";

interface Reply {
  status: number;
  headers: IncomingHttpHeaders;
  body: Buffer;
}

let parent = "";
let port = 0;
let server: Server | undefined;

/** A raw HTTP request: unlike fetch, it sends the path exactly as written and does not follow redirects. */
function send(path: string, headers: Record<string, string> = {}, method = "GET"): Promise<Reply> {
  return new Promise((resolvePromise, reject) => {
    const req = httpRequest({ host: "127.0.0.1", port, path, method, headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("end", () => {
        resolvePromise({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks) });
      });
    });
    req.on("error", reject);
    req.end();
  });
}

const FILM = Buffer.from(Array.from({ length: 100 }, (_, i) => i));

beforeAll(async () => {
  parent = await mkdtemp(join(tmpdir(), "shron-server-"));
  const site = join(parent, "site");
  const files: Record<string, string | Buffer> = {
    "index.html": "<h1>Home</h1>",
    "programs.html": "<h1>Programs</h1>",
    "join.html": "<h1>Join</h1>",
    "404.html": "<h1>Not found</h1>",
    "essays/price-of-effort.html": "<h1>Essay</h1>",
    "assets/index-abc123.js": "console.log('a fingerprinted script');\n".repeat(100),
    "media/film.mp4": FILM,
    _redirects: "# Old addresses\n/essay-price-of-effort.html  /essays/price-of-effort  301\n",
    _headers:
      "/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/*\n  X-Content-Type-Options: nosniff\n",
    ".hidden": "hidden",
  };
  for (const [name, content] of Object.entries(files)) {
    await mkdir(dirname(join(site, name)), { recursive: true });
    await writeFile(join(site, name), content);
  }
  await writeFile(join(parent, "outside.txt"), "outside the site");

  server = createServer(createApp(site)).listen(0, "127.0.0.1");
  await once(server, "listening");
  port = (server.address() as AddressInfo).port;
});

afterAll(async () => {
  server?.close();
  await rm(parent, { recursive: true, force: true });
});

describe("pages", () => {
  it("serves the home page and clean page addresses", async () => {
    expect((await send("/")).body.toString()).toBe("<h1>Home</h1>");
    const programs = await send("/programs");
    expect(programs.status).toBe(200);
    expect(programs.headers["content-type"]).toBe("text/html; charset=utf-8");
    expect(programs.body.toString()).toBe("<h1>Programs</h1>");
    expect((await send("/essays/price-of-effort")).body.toString()).toBe("<h1>Essay</h1>");
  });

  it("answers unknown addresses with the 404 page and a 404 status", async () => {
    const reply = await send("/no-such-page");
    expect(reply.status).toBe(404);
    expect(reply.headers["content-type"]).toBe("text/html; charset=utf-8");
    expect(reply.body.toString()).toBe("<h1>Not found</h1>");
  });

  it("answers HEAD without a body, and refuses other methods", async () => {
    const head = await send("/programs", {}, "HEAD");
    expect(head.status).toBe(200);
    expect(head.body.length).toBe(0);
    const post = await send("/programs", {}, "POST");
    expect(post.status).toBe(405);
    expect(post.headers.allow).toBe("GET, HEAD");
  });
});

describe("redirects", () => {
  it("moves .html addresses to their clean form and keeps the query", async () => {
    const reply = await send("/join.html?interest=advisory");
    expect(reply.status).toBe(301);
    expect(reply.headers.location).toBe("/join?interest=advisory");
    expect((await send("/index.html")).headers.location).toBe("/");
    expect((await send("/essays/price-of-effort.html")).headers.location).toBe("/essays/price-of-effort");
  });

  it("follows _redirects for the old essay addresses", async () => {
    const reply = await send("/essay-price-of-effort.html");
    expect(reply.status).toBe(301);
    expect(reply.headers.location).toBe("/essays/price-of-effort");
  });

  it("drops a trailing slash", async () => {
    expect((await send("/programs/")).headers.location).toBe("/programs");
  });

  it("never redirects to another site", async () => {
    const reply = await send("//evil.example/");
    expect(reply.status).toBe(301);
    expect(reply.headers.location).toBe("/evil.example");
  });

  it("does not move a .html address whose page does not exist", async () => {
    expect((await send("/missing.html")).status).toBe(404);
  });
});

describe("files that must not be served", () => {
  it.each(["/_redirects", "/_headers", "/404.html", "/404", "/.hidden", "/..%2Foutside.txt", "/%2e%2e/outside.txt"])(
    "%s answers 404",
    async (path) => {
      const reply = await send(path);
      expect(reply.status).toBe(404);
      expect(reply.body.toString()).toBe("<h1>Not found</h1>");
    },
  );
});

describe("headers, compression, and ranges", () => {
  it("applies _headers rules", async () => {
    const script = await send("/assets/index-abc123.js");
    expect(script.headers["cache-control"]).toBe("public, max-age=31536000, immutable");
    expect(script.headers["x-content-type-options"]).toBe("nosniff");
    const page = await send("/programs");
    expect(page.headers["cache-control"]).toBe("public, max-age=0");
    expect(page.headers["x-content-type-options"]).toBe("nosniff");
    expect(page.headers["x-powered-by"]).toBeUndefined();
  });

  it("compresses text when the browser accepts it", async () => {
    const reply = await send("/assets/index-abc123.js", { "Accept-Encoding": "gzip" });
    expect(reply.headers["content-encoding"]).toBe("gzip");
  });

  it("serves byte ranges of the film", async () => {
    const reply = await send("/media/film.mp4", { Range: "bytes=10-19" });
    expect(reply.status).toBe(206);
    expect(reply.headers["content-type"]).toBe("video/mp4");
    expect(reply.headers["content-range"]).toBe("bytes 10-19/100");
    expect([...reply.body]).toEqual([...FILM.subarray(10, 20)]);
  });
});

describe("parsing host files", () => {
  it("reads _redirects, ignoring comments and non-redirect statuses", () => {
    const redirects = parseRedirects("# comment\n/a  /b\n/c  /d  302\n/e  /f  200\n\n");
    expect([...redirects]).toEqual([
      ["/a", { to: "/b", status: 301 }],
      ["/c", { to: "/d", status: 302 }],
    ]);
  });

  it("reads _headers and matches wildcard and exact paths", () => {
    const rules = parseHeaderRules("# comment\n/assets/*\n  A: 1\n/feed.xml\n  B: 2\n/*\n  C: 3\n");
    expect(headersFor(rules, "/assets/x.js")).toEqual([
      ["A", "1"],
      ["C", "3"],
    ]);
    expect(headersFor(rules, "/feed.xml")).toEqual([
      ["B", "2"],
      ["C", "3"],
    ]);
  });

  it("finds the canonical address", () => {
    const exists = (file: string) => file === "programs.html";
    expect(canonicalPath("/programs", exists)).toBeUndefined();
    expect(canonicalPath("/", exists)).toBeUndefined();
    expect(canonicalPath("/programs.html", exists)).toBe("/programs");
    expect(canonicalPath("/index", exists)).toBe("/");
    expect(canonicalPath("///", exists)).toBe("/");
    expect(canonicalPath("/a\\b", exists)).toBeUndefined();
  });
});
