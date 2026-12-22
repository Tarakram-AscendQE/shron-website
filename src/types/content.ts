import type { Interest } from "@/constants/routes";

/** Plain text with optional italic runs, for short data-driven copy. */
export type RichText = readonly (string | { readonly em: string })[];

export type AccentColor = "orange" | "cobalt" | "marigold" | "jade";

/** Inline text inside an essay paragraph, heading, list item, or quote. */
export type Inline =
  | { readonly type: "text"; readonly value: string }
  | { readonly type: "strong"; readonly children: readonly Inline[] }
  | { readonly type: "em"; readonly children: readonly Inline[] }
  | { readonly type: "link"; readonly href: string; readonly children: readonly Inline[] };

/** One block of an essay body. */
export type Block =
  | { readonly type: "heading"; readonly children: readonly Inline[] }
  | { readonly type: "paragraph"; readonly children: readonly Inline[] }
  | { readonly type: "list"; readonly items: readonly (readonly Inline[])[] }
  | { readonly type: "quote"; readonly children: readonly Inline[] };

export interface EssayLink {
  /** Site path (for example "/founders") or legacy file name ("founders.html"), with optional #hash or ?query. */
  readonly href: string;
  readonly label: string;
}

export interface Essay {
  /** URL slug, from the file name: price-of-effort.md → "price-of-effort". */
  readonly slug: string;
  readonly title: string;
  /** The one-sentence summary shown on cards, in search results, and in the email. */
  readonly summary: string;
  readonly topic: string;
  /** ISO date, YYYY-MM-DD. */
  readonly date: string;
  readonly order: number;
  readonly color: AccentColor;
  readonly link: EssayLink;
  readonly body: readonly Block[];
  readonly words: number;
}

export interface BookLink {
  readonly label: string;
  readonly href: string;
}

export type BookId = "firm" | "trust" | "gatf";

export interface Book {
  readonly id: BookId;
  readonly title: string;
  readonly subtitle: string;
  readonly meta: string;
  readonly blurb: string;
  readonly links: readonly [BookLink, ...BookLink[]];
}

export interface Program {
  readonly id: string;
  readonly number: string;
  readonly color: "marigold" | "cobalt" | "jade";
  readonly tag: string;
  readonly title: string;
  readonly audience: string;
  readonly summary: string;
  readonly learn: readonly string[];
  readonly outcome: string;
  /** Rendered before "Dates and fee are announced with each cohort." */
  readonly note: RichText;
  readonly interest: Interest;
}
