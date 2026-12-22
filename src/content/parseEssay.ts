import type { AccentColor, Essay } from "@/types/content";
import { parseIsoDate, toOrdinal } from "@/utils/date";
import { countWords, parseBlocks } from "@/utils/markdown";

export const ACCENT_COLORS: readonly AccentColor[] = ["orange", "cobalt", "marigold", "jade"];
const DEFAULT_LINK = "/programs | See the programs";

export class EssayError extends Error {
  constructor(file: string, problem: string) {
    super(`${file}: ${problem}`);
    this.name = "EssayError";
  }
}

/** The value, or the fallback when the setting is missing or left empty. */
function orDefault(value: string | undefined, fallback: string): string {
  return value === undefined || value === "" ? fallback : value;
}

function isAccent(value: string): value is AccentColor {
  return (ACCENT_COLORS as readonly string[]).includes(value);
}

/** Parses one essay file. Throws EssayError with a plain-language fix when something is wrong. */
export function parseEssay(file: string, raw: string): Omit<Essay, "color"> & { color: AccentColor | null } {
  const stem = file.replace(/^.*\//, "").replace(/\.md$/, "");
  const source = raw.replace(/\r\n/g, "\n");
  const match = /^\s*---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
  if (!match) throw new EssayError(file, "the file must start with a block of settings between two lines of ---");

  const meta = new Map<string, string>();
  for (const line of (match[1] ?? "").split("\n")) {
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    meta.set(line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim());
  }
  for (const need of ["title", "summary", "date"]) {
    if (!meta.get(need)) throw new EssayError(file, `the setting '${need}' is missing`);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(stem)) {
    throw new EssayError(
      file,
      "name the file with lowercase letters, digits, and hyphens only, for example my-new-essay.md",
    );
  }
  const date = meta.get("date") ?? "";
  if (!parseIsoDate(date)) throw new EssayError(file, "write the date as YEAR-MONTH-DAY, for example 2027-01-15");

  const linkParts = (meta.get("link") ?? DEFAULT_LINK).split("|").map((part) => part.trim());
  const [href, ...label] = linkParts;
  if (!href || label.length === 0) throw new EssayError(file, "write the link as  /page | Button text");

  const color = (meta.get("color") ?? meta.get("colour") ?? "").toLowerCase();
  const body = parseBlocks(match[2] ?? "");
  return {
    slug: stem,
    title: meta.get("title") ?? "",
    summary: meta.get("summary") ?? "",
    topic: orDefault(meta.get("topic"), "Essay"),
    date,
    order: Number.parseInt(meta.get("order") ?? "0", 10) || 0,
    color: isAccent(color) ? color : null,
    link: { href, label: label.join("|") },
    body,
    words: countWords(body),
  };
}

/** Parses, sorts (newest first, then by "order", then title), and assigns card colors. */
export function buildEssayList(files: Record<string, string>): Essay[] {
  const parsed = Object.entries(files)
    .filter(([file]) => !/(^|\/)_[^/]*$/.test(file))
    .map(([file, raw]) => parseEssay(file, raw));

  parsed.sort(
    (a, b) =>
      toOrdinal(b.date) - toOrdinal(a.date) ||
      a.order - b.order ||
      (a.title < b.title ? -1 : a.title > b.title ? 1 : 0),
  );

  return parsed.map((essay, index) => ({
    ...essay,
    color: essay.color ?? ACCENT_COLORS[index % ACCENT_COLORS.length] ?? "orange",
  }));
}
