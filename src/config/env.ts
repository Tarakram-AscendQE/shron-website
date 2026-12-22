/**
 * Site settings, read once from the build environment (see .env.example).
 * Every value has a safe default, so the site builds and works with no .env file at all.
 */
import type { SiteConfig, SiteEnv } from "@/types/config";

const DEFAULTS = {
  siteUrl: "https://www.shronventures.com",
  email: "hello@shronventures.com",
  subscribeField: "email",
  linkedin: "https://www.linkedin.com/in/mmronanki/",
} as const;

function text(value: string | undefined): string {
  return (value ?? "").trim();
}

/** Accepts only absolute http(s) URLs; anything else is treated as "not set". */
function url(value: string | undefined, name: string): string {
  const raw = text(value);
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return raw;
  } catch {
    /* reported below */
  }
  console.warn(`[config] ${name} is not a valid http(s) URL and was ignored: "${raw}"`);
  return "";
}

function flag(value: string | undefined): boolean {
  return ["1", "true", "yes"].includes(text(value).toLowerCase());
}

export function readConfig(env: SiteEnv): SiteConfig {
  const linkedin =
    env.VITE_LINKEDIN_URL === undefined ? DEFAULTS.linkedin : url(env.VITE_LINKEDIN_URL, "VITE_LINKEDIN_URL");
  return {
    siteUrl: (url(env.VITE_SITE_URL, "VITE_SITE_URL") || DEFAULTS.siteUrl).replace(/\/+$/, ""),
    email: text(env.VITE_CONTACT_EMAIL) || DEFAULTS.email,
    formEndpoint: url(env.VITE_FORM_ENDPOINT, "VITE_FORM_ENDPOINT"),
    subscribeEndpoint: url(env.VITE_SUBSCRIBE_ENDPOINT, "VITE_SUBSCRIBE_ENDPOINT"),
    subscribeField: text(env.VITE_SUBSCRIBE_FIELD) || DEFAULTS.subscribeField,
    linkedin,
    preview: flag(env.VITE_PREVIEW),
  };
}

export const config: SiteConfig = readConfig(import.meta.env);
