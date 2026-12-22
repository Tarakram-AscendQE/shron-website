import type { ElementType, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { revealProps } from "@/utils/reveal";

/** A book cover beside its description. Stacks on narrow screens. */
export function BookFeature({
  as: Tag = "div",
  id,
  cover,
  reveal,
  className,
  children,
}: {
  readonly as?: ElementType;
  readonly id?: string;
  readonly cover: ReactNode;
  readonly reveal?: boolean;
  readonly className?: string | undefined;
  readonly children: ReactNode;
}) {
  return (
    <Tag
      id={id}
      className={cn(
        "grid grid-cols-[minmax(0,280px)_minmax(0,1fr)] items-center gap-[clamp(28px,5vw,72px)] upto-720:grid-cols-1",
        className,
      )}
      {...revealProps(reveal)}
    >
      {cover}
      {children}
    </Tag>
  );
}
