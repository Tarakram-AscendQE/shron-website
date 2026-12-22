import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { revealProps } from "@/utils/reveal";

/** A list with round bullets. The bullet color follows the section (orange, ink, or marigold). */
export function Ticks({
  items,
  className,
  style,
  reveal,
}: {
  readonly items: readonly ReactNode[];
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly reveal?: boolean;
}) {
  return (
    <ul className={cn("flex flex-col gap-3", className)} style={style} {...revealProps(reveal)}>
      {items.map((item, index) => (
        <li
          key={index}
          className="relative pl-[30px] before:absolute before:top-[0.55em] before:left-0 before:size-3 before:rounded-full before:bg-tick"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
