import { ESSAY_BASE, ROUTES } from "@/constants/routes";

export type ResolvedHref =
  /** A page of this site: navigate with the router. */
  | { readonly kind: "route"; readonly to: string }
  /** Another website, an email address, or a file such as the feed: a plain link. */
  | { readonly kind: "external"; readonly href: string };

const EXTERNAL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;
const FILE = /\.(?:xml|txt|mp4|jpg|jpeg|png|svg|pdf|ico)(?:[?#]|$)/i;

/**
 * Maps a link to where it goes on this site. Accepts clean paths ("/programs#x"), and also the
 * file names of the original static site ("programs.html#x", "essay-price-of-effort.html",
 * "index.html"), so older essays and bookmarks keep working.
 */
export function resolveHref(href: string): ResolvedHref {
  if (EXTERNAL.test(href)) return { kind: "external", href };
  if (FILE.test(href)) return { kind: "external", href: href.startsWith("/") ? href : `/${href}` };
  if (href.startsWith("#") || href.startsWith("?")) return { kind: "route", to: href };

  const split = /^([^?#]*)(.*)$/.exec(href);
  const path = split?.[1] ?? "";
  const rest = split?.[2] ?? "";
  return { kind: "route", to: legacyPathToRoute(path) + rest };
}

/** "programs.html" → "/programs"; "essay-x.html" → "/essays/x"; "index.html" → "/". Clean paths pass through. */
export function legacyPathToRoute(path: string): string {
  const trimmed = path.replace(/^\/+/, "");
  if (trimmed === "" || trimmed === "index.html") return ROUTES.home;
  const legacy = /^([a-z0-9-]+)\.html$/i.exec(trimmed);
  if (!legacy?.[1]) return path.startsWith("/") ? path : `/${path}`;
  const name = legacy[1].toLowerCase();
  if (name.startsWith("essay-")) return `${ESSAY_BASE}/${name.slice("essay-".length)}`;
  return `/${name}`;
}

/** Makes a site path absolute for use outside the site (feed, sitemap, structured data). */
export function absoluteUrl(siteUrl: string, href: string): string {
  const resolved = resolveHref(href);
  if (resolved.kind === "external" && EXTERNAL.test(resolved.href)) return resolved.href;
  const path = resolved.kind === "route" ? resolved.to : resolved.href;
  return siteUrl + (path.startsWith("/") ? path : `/${path}`);
}
