import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";

export type BandTone = "paper" | "white" | "ink" | "orange" | "marigold" | "cobalt" | "jade";

/**
 * Background and text color of each section tone, and the variables that adjust what sits inside:
 * muted text, card fills, bullet color, focus ring, and rule color.
 */
const BAND_TONES: Readonly<Record<BandTone, string>> = {
  paper: "",
  white: "bg-white [--tone-card-bg:var(--color-paper)] [--tone-card-line:transparent]",
  ink: "bg-ink text-white [--tone-muted:var(--color-fog)] [--tone-card-bg:rgba(255,255,255,0.07)] [--tone-card-line:rgba(255,255,255,0.14)] [--tone-focus:var(--color-marigold)] [--tone-rule:var(--color-white)]",
  orange: "bg-orange [--tone-tick:var(--color-ink)]",
  marigold: "bg-marigold [--tone-tick:var(--color-ink)]",
  cobalt:
    "bg-cobalt text-white [--tone-focus:var(--color-marigold)] [--tone-tick:var(--color-marigold)] [--tone-rule:var(--color-white)]",
  jade: "bg-jade",
};

export type BandSpacing = "default" | "tight" | "hero";

const SPACING: Readonly<Record<BandSpacing, string>> = {
  default: "py-band",
  tight: "py-band-tight",
  hero: "pt-hero-top pb-band",
};

export interface BandProps extends HTMLAttributes<HTMLElement> {
  readonly tone?: BandTone;
  /** Vertical padding: the default, "tight" for slim bands, "hero" for the opening section. */
  readonly spacing?: BandSpacing;
  readonly children: ReactNode;
}

/** A full-width section with a background color. */
export function Band({ tone = "paper", spacing = "default", className, children, ...rest }: BandProps) {
  return (
    <section className={cn("relative overflow-hidden", SPACING[spacing], BAND_TONES[tone], className)} {...rest}>
      {children}
    </section>
  );
}
