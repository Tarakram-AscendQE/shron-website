import type { ReactNode } from "react";
import { revealProps } from "@/utils/reveal";
import { Eyebrow } from "./Eyebrow";

/** Eyebrow, heading, and optional introduction at the top of a section. */
export function SectionHead({
  eyebrow,
  title,
  children,
}: {
  readonly eyebrow: ReactNode;
  readonly title: ReactNode;
  readonly children?: ReactNode;
}) {
  return (
    <div className="mb-[clamp(32px,5vw,60px)] flex max-w-[860px] flex-col gap-[18px]" {...revealProps(true)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
