import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

export type TagTone = "ink" | "orange" | "marigold" | "jade" | "cobalt" | "white";

const TONES: Readonly<Record<TagTone, string>> = {
  ink: "bg-ink text-white",
  orange: "bg-orange text-ink",
  marigold: "bg-marigold text-ink",
  jade: "bg-jade text-ink",
  cobalt: "bg-cobalt text-white",
  white: "bg-white text-ink",
};

/** A small rounded label: "For practitioners", "Free". */
export function Tag({ tone = "ink", children }: { readonly tone?: TagTone; readonly children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex self-start rounded-full px-3.5 py-1.5 text-[0.8rem] font-semibold tracking-[0.04em]",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}
