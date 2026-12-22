/**
 * The web server for Node.js hosting: serves the prerendered site in dist/site the way Netlify or
 * Cloudflare Pages would.
 *
 * - Clean page addresses: /programs serves programs.html, /essays/x serves essays/x.html.
 * - Old addresses move permanently: programs.html to /programs, the old essay addresses as listed in
 *   _redirects, and a trailing slash is dropped. The query string is kept (join.html?interest=… still works).
 * - The headers listed in _headers (long caching for fingerprinted files, security headers).
 * - 404.html, with a 404 status, for anything else.
 * - Compression for text, and byte ranges for the film (Safari needs ranges to play video).
 *
 * This file only builds the app; server.js starts it.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import compression from "compression";
import express from "express";

/** @typedef {{ to: string, status: number }} Redirect */
/** @typedef {{ pattern: string, headers: [string, string][] }} HeaderRule */

/** Files that configure other hosts, and the 404 page itself, which is only ever served as a 404. */
const NOT_SERVED = new Set(["/_headers", "/_redirects", "/404", "/404.html"]);

/**
 * Reads a Netlify-style _redirects file: "from  to  [status]" on each line, # starts a comment.
 * Only exact paths and redirect statuses (3xx) are supported; other lines are ignored.
 * @param {string} text
 * @returns {Map<string, Redirect>}
 */
export function parseRedirects(text) {
  /** @type {Map<string, Redirect>} */
  const redirects = new Map();
  for (const line of text.split("\n")) {
    const [from, to, code = "301"] = line.trim().split(/\s+/);
    const status = Number.parseInt(code, 10);
    if (!from || from.startsWith("#") || !to || !(status >= 300 && status < 400)) continue;
    redirects.set(from, { to, status });
  }
  return redirects;
}

/**
 * Reads a Netlify-style _headers file: a path on its own line, then indented "Name: value" lines.
 * A path ending in * matches every address that starts with the part before it.
 * @param {string} text
 * @returns {HeaderRule[]}
 */
export function parseHeaderRules(text) {
  /** @type {HeaderRule[]} */
  const rules = [];
  /** @type {HeaderRule | undefined} */
  let current;
  for (const line of text.split("\n")) {
    const content = line.trim();
    if (!content || content.startsWith("#")) continue;
    if (/^\s/.test(line)) {
      const colon = content.indexOf(":");
      if (current && colon > 0) current.headers.push([content.slice(0, colon).trim(), content.slice(colon + 1).trim()]);
    } else {
      current = { pattern: content, headers: [] };
      rules.push(current);
    }
  }
  return rules;
}

/**
 * The headers that apply to an address, in file order.
 * @param {HeaderRule[]} rules
 * @param {string} pathname
 * @returns {[string, string][]}
 */
export function headersFor(rules, pathname) {
  return rules
    .filter(({ pattern }) => (pattern.endsWith("*") ? pathname.startsWith(pattern.slice(0, -1)) : pathname === pattern))
    .flatMap(({ headers }) => headers);
}

/**
 * Where an address should move to permanently, or undefined if it is already the right one:
 * /index.html and /index go to /, /programs.html goes to /programs (when that page exists), and a
 * trailing slash is dropped. Leading slashes are collapsed to one, so a redirect can never point to
 * another site (//example.com).
 * @param {string} pathname The request path, still percent-encoded.
 * @param {(file: string) => boolean} pageExists Whether a file exists, given its path inside the site.
 * @returns {string | undefined}
 */
export function canonicalPath(pathname, pageExists) {
  if (pathname.includes("\\")) return undefined;
  let path = `/${pathname.replace(/^\/+/, "")}`;
  if (path.length > 1) path = `/${path.slice(1).replace(/\/+$/, "")}`;
  if (path === "/index.html" || path === "/index") {
    path = "/";
  } else if (path.endsWith(".html") && !NOT_SERVED.has(path) && pageExists(path.slice(1))) {
    path = path.slice(0, -".html".length);
  }
  return path === pathname ? undefined : path;
}

/**
 * Builds the server for a built site folder.
 * @param {string} siteDir The prerendered site, normally dist/site.
 * @returns {import("express").Express}
 */
export function createApp(siteDir) {
  const root = resolve(siteDir);
  /** @param {string} name */
  const readSiteFile = (name) => {
    const file = join(root, name);
    return existsSync(file) ? readFileSync(file, "utf8") : "";
  };
  const redirects = parseRedirects(readSiteFile("_redirects"));
  const headerRules = parseHeaderRules(readSiteFile("_headers"));
  const notFoundPage =
    readSiteFile("404.html") || "<!doctype html><title>Page not found</title><h1>Page not found</h1>";

  /** @param {string} file */
  const pageExists = (file) => {
    let decoded;
    try {
      decoded = decodeURIComponent(file);
    } catch {
      return false;
    }
    const target = resolve(root, decoded);
    return target.startsWith(root + sep) && existsSync(target) && statSync(target).isFile();
  };

  /** @param {import("express").Response} res */
  const sendNotFound = (res) => {
    res.status(404).type("html").set("Cache-Control", "no-cache").send(notFoundPage);
  };

  const app = express();
  app.disable("x-powered-by");
  app.use(compression());

  app.use((req, res, next) => {
    for (const [name, value] of headersFor(headerRules, req.path)) res.setHeader(name, value);

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.set("Allow", "GET, HEAD").status(405).type("text/plain").send("Method not allowed");
      return;
    }

    const queryStart = req.originalUrl.indexOf("?");
    const query = queryStart === -1 ? "" : req.originalUrl.slice(queryStart);
    const redirect = redirects.get(req.path);
    if (redirect) {
      res.redirect(redirect.status, redirect.to + query);
      return;
    }
    const canonical = canonicalPath(req.path, pageExists);
    if (canonical !== undefined) {
      res.redirect(301, canonical + query);
      return;
    }
    if (NOT_SERVED.has(req.path)) {
      sendNotFound(res);
      return;
    }
    next();
  });

  // Byte ranges, ETag, and Last-Modified come with express.static. A Cache-Control header set above
  // from _headers takes precedence over its default (public, max-age=0: check for changes every time).
  app.use(express.static(root, { extensions: ["html"], index: ["index.html"], redirect: false, dotfiles: "ignore" }));

  app.use((_req, res) => {
    sendNotFound(res);
  });

  app.use(
    /** @type {import("express").ErrorRequestHandler} */
    (error, _req, res, next) => {
      console.error("Request failed:", error);
      if (res.headersSent) {
        next(error);
        return;
      }
      res.status(500).type("text/plain").send("Something went wrong. Please try again.");
    },
  );

  return app;
}
