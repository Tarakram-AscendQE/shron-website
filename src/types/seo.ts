export type JsonLd = Readonly<Record<string, unknown>>;

/** Everything a page puts in the document head. */
export interface PageMeta {
  readonly title: string;
  readonly description: string;
  /** Site path of the page, used for the canonical link. */
  readonly path: string;
  readonly ogType: "website" | "article";
  readonly publishedTime?: string;
  readonly noindex?: boolean;
  readonly jsonLd: readonly JsonLd[];
}

export type HeadTag =
  | { readonly tag: "title"; readonly text: string }
  | { readonly tag: "meta"; readonly attrs: Readonly<Record<string, string>> }
  | { readonly tag: "link"; readonly attrs: Readonly<Record<string, string>> }
  | { readonly tag: "jsonld"; readonly json: JsonLd };
