/** Every page of the site. Paths are clean URLs; the build writes one HTML file per path. */
export const ROUTES = {
  home: "/",
  programs: "/programs",
  leaders: "/leaders",
  founders: "/founders",
  writing: "/writing",
  books: "/books",
  about: "/about",
  join: "/join",
  privacy: "/privacy",
} as const;

export type StaticRoute = (typeof ROUTES)[keyof typeof ROUTES];

export const ESSAY_BASE = "/essays";

export function essayPath(slug: string): string {
  return `${ESSAY_BASE}/${slug}`;
}

/** Interest values accepted by the Apply form's ?interest= parameter. */
export const INTEREST = {
  aiQualityEngineer: "ai-quality-engineer",
  leadingQuality: "leading-quality",
  foundersProgram: "founders-program",
  privateProgram: "private-program",
  executiveCoaching: "executive-coaching",
  advisory: "advisory",
  coaching: "coaching",
  openSession: "open-session",
  speaking: "speaking",
  other: "other",
} as const;

export type Interest = (typeof INTEREST)[keyof typeof INTEREST];

export function joinPath(interest?: Interest): string {
  return interest ? `${ROUTES.join}?interest=${interest}` : ROUTES.join;
}
