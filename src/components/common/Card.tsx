import type { CSSProperties, ElementType, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { revealProps } from "@/utils/reveal";

export interface CardProps {
  readonly as?: ElementType;
  readonly id?: string;
  readonly reveal?: boolean;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly children: ReactNode;
}

/** A rounded panel. Its fill follows the section it sits in (white on paper, paper on white, glass on ink). */
export function Card({ as: Tag = "div", id, reveal, className, style, children }: CardProps) {
  return (
    <Tag
      id={id}
      style={style}
      className={cn(
        "flex flex-col gap-3.5 rounded-card border border-card-line bg-card p-[clamp(24px,3vw,36px)]",
        className,
      )}
      {...revealProps(reveal)}
    >
      {children}
    </Tag>
  );
}

/** The small "01" numeral at the top of a card. */
export function CardNumber({ children }: { readonly children: ReactNode }) {
  return <span className="text-[0.9rem] font-bold tracking-[0.12em]">{children}</span>;
}
