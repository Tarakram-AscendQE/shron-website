/**
 * The essays. Each one is a Markdown file in this folder's essays/ directory, loaded at build time.
 * Add an essay by copying essays/_template.md; files starting with "_" are ignored.
 */
import type { Essay } from "@/types/content";
import { buildEssayList } from "./parseEssay";

const files = import.meta.glob<string>("./essays/*.md", { query: "?raw", import: "default", eager: true });

export const ESSAYS: readonly Essay[] = buildEssayList(files);

/** How many essays appear as cards on the home and Writing pages; older ones go to the archive. */
export const LATEST_COUNT = 4;

export function findEssay(slug: string | undefined): Essay | undefined {
  return ESSAYS.find((essay) => essay.slug === slug);
}
