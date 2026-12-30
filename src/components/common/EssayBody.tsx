import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * The long-form text column used by essays and the privacy notice. It styles the plain
 * elements inside it (headings, paragraphs, lists, quotes, links), which come from Markdown.
 */
const ESSAY_BODY_CLASSES = cn(
  //"mx-auto max-w-[68ch] text-prose",
  "max-w-[68ch] text-prose",
  "[&_p]:mt-[1.05em] [&_p+p]:mt-[1.1em]",
  "[&_h2]:mt-[1.9em] [&_h2]:mb-[0.2em] [&_h2]:text-[length:clamp(1.4rem,2.6vw,1.9rem)] [&_h2]:tracking-[-0.02em]",
  "[&_a:not([data-button])]:text-ink [&_a:not([data-button])]:decoration-orange [&_a:not([data-button])]:decoration-2 [&_a:not([data-button])]:underline-offset-3",
  "[&_li+li]:mt-[0.45em] [&_ul]:mt-[1.05em] [&_ul]:list-disc [&_ul]:pl-[1.3em]",
  "[&_blockquote]:mt-[1.6em] [&_blockquote]:border-l-4 [&_blockquote]:border-orange [&_blockquote]:pl-5 [&_blockquote]:text-[1.15em]",
);

export function EssayBody({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return <div className={cn(ESSAY_BODY_CLASSES, className)}>{children}</div>;
}
