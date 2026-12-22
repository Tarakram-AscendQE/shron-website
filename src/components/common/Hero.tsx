import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { Band, type BandTone } from "./Band";
import { Container } from "./Layout";

export type HeroVariant = "split" | "long" | "solo";

const GRID: Readonly<Record<Exclude<HeroVariant, "solo">, string>> = {
  split: "grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]",
  long: "grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]",
};

const COPY =
  "flex flex-col items-start gap-7 [&_a:not([data-button])]:[color:inherit] [&_a:not([data-button])]:underline-offset-3";

/**
 * The opening section of a page. "split" and "long" put artwork beside the text ("long" for a
 * longer headline); "solo" is text only.
 */
export function Hero({
  tone = "paper",
  variant = "split",
  art,
  copyId,
  children,
}: {
  readonly tone?: BandTone;
  readonly variant?: HeroVariant;
  readonly art?: ReactNode;
  /** An id for the text column, to link to it. */
  readonly copyId?: string;
  readonly children: ReactNode;
}) {
  const copy = (
    <div
      id={copyId}
      className={cn(COPY, variant === "solo" && "max-w-[900px]", variant === "long" && "[&_h1]:text-h1-long")}
    >
      {children}
    </div>
  );

  return (
    <Band tone={tone} spacing="hero">
      {variant === "solo" ? (
        <Container>{copy}</Container>
      ) : (
        <Container className={cn("grid items-center gap-[clamp(32px,5vw,72px)] upto-860:grid-cols-1", GRID[variant])}>
          {copy}
          <div className="relative upto-860:max-w-[360px]">{art}</div>
        </Container>
      )}
    </Band>
  );
}
