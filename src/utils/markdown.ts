/**
 * The small Markdown dialect used for essays (see src/content/essays/_template.md):
 * paragraphs, "## " headings, "- " lists, "> " quotes, **bold**, *italic*, and [links](href).
 * It deliberately supports nothing else, so an essay always looks like the rest of the site.
 */
import type { Block, Inline } from "@/types/content";

const BOLD = /\*\*(.+?)\*\*/y;
const ITALIC = /(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?![*\w])/y;
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/y;

/** Parses inline markup. Where two forms could start at the same place, bold wins over italic. */
export function parseInline(source: string): Inline[] {
  const out: Inline[] = [];
  let text = "";
  let i = 0;

  const flush = () => {
    if (text) out.push({ type: "text", value: text });
    text = "";
  };

  while (i < source.length) {
    const ch = source.charAt(i);
    if (ch === "*" || ch === "[") {
      const matched = matchAt(source, i);
      if (matched) {
        flush();
        out.push(matched.node);
        i = matched.end;
        continue;
      }
    }
    text += ch;
    i += 1;
  }
  flush();
  return out;
}

function matchAt(source: string, index: number): { node: Inline; end: number } | null {
  for (const [pattern, build] of [
    [BOLD, (m: RegExpExecArray): Inline => ({ type: "strong", children: parseInline(m[1] ?? "") })],
    [ITALIC, (m: RegExpExecArray): Inline => ({ type: "em", children: parseInline(m[1] ?? "") })],
    [LINK, (m: RegExpExecArray): Inline => ({ type: "link", href: m[2] ?? "", children: parseInline(m[1] ?? "") })],
  ] as const) {
    pattern.lastIndex = index;
    const match = pattern.exec(source);
    if (match) return { node: build(match), end: index + match[0].length };
  }
  return null;
}

/** Splits text into blocks at blank lines, exactly as the original site builder did. */
export function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of source.trim().split(/\n\s*\n/)) {
    let lines = chunk
      .trim()
      .split("\n")
      .map((line) => line.trimEnd())
      .filter((line) => line.trim() !== "");
    if (lines.length === 0) continue;

    const first = lines[0] ?? "";
    if (first.startsWith("## ")) {
      blocks.push({ type: "heading", children: parseInline(first.slice(3).trim()) });
      lines = lines.slice(1);
      if (lines.length === 0) continue;
    }

    if (lines.every((line) => line.trimStart().startsWith("- "))) {
      blocks.push({ type: "list", items: lines.map((line) => parseInline(line.trimStart().slice(2).trim())) });
    } else if (lines.every((line) => line.trimStart().startsWith(">"))) {
      const joined = lines.map((line) => line.trimStart().slice(1).trim()).join(" ");
      blocks.push({ type: "quote", children: parseInline(joined) });
    } else {
      blocks.push({ type: "paragraph", children: parseInline(lines.map((line) => line.trim()).join(" ")) });
    }
  }
  return blocks;
}

function escapeHtml(value: string, attribute = false): string {
  const escaped = value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return attribute ? escaped.replace(/"/g, "&quot;") : escaped;
}

/** Renders inline nodes to an HTML string (for the RSS feed and for word counts). */
export function inlineToHtml(nodes: readonly Inline[], mapHref: (href: string) => string = (h) => h): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case "text":
          return escapeHtml(node.value);
        case "strong":
          return `<strong>${inlineToHtml(node.children, mapHref)}</strong>`;
        case "em":
          return `<em>${inlineToHtml(node.children, mapHref)}</em>`;
        case "link":
          return `<a href="${escapeHtml(mapHref(node.href), true)}">${inlineToHtml(node.children, mapHref)}</a>`;
      }
    })
    .join("");
}

export function blocksToHtml(blocks: readonly Block[], mapHref?: (href: string) => string): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "heading":
          return `<h2>${inlineToHtml(block.children, mapHref)}</h2>`;
        case "paragraph":
          return `<p>${inlineToHtml(block.children, mapHref)}</p>`;
        case "quote":
          return `<blockquote><p>${inlineToHtml(block.children, mapHref)}</p></blockquote>`;
        case "list":
          return `<ul>${block.items.map((item) => `<li>${inlineToHtml(item, mapHref)}</li>`).join("")}</ul>`;
      }
    })
    .join("\n");
}

/** Word count, measured the same way as the original builder: tags become spaces, then split on whitespace. */
export function countWords(blocks: readonly Block[]): number {
  const html = blocks.map((block) => blocksToHtml([block])).join(" ");
  return html
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

/** Reading time in minutes: 200 words a minute, never less than two. */
export function readingMinutes(words: number): number {
  return Math.max(2, roundHalfEven(words / 200));
}

/** Python's round(): halves go to the even neighbour. Keeps reading times identical to the original site. */
function roundHalfEven(value: number): number {
  const floor = Math.floor(value);
  const diff = value - floor;
  if (diff > 0.5) return floor + 1;
  if (diff < 0.5) return floor;
  return floor % 2 === 0 ? floor : floor + 1;
}
