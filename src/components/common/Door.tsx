import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { revealProps } from "@/utils/reveal";
import { SmartLink } from "./SmartLink";
import { Tag } from "./Tag";

export type DoorColor = "orange" | "marigold" | "cobalt" | "jade" | "ink";

const COLORS: Readonly<Record<DoorColor, { readonly door: string; readonly go: string }>> = {
  orange: { door: "bg-orange", go: "bg-ink text-white" },
  marigold: { door: "bg-marigold", go: "bg-ink text-white" },
  jade: { door: "bg-jade", go: "bg-ink text-white" },
  cobalt: { door: "bg-cobalt text-white", go: "bg-white text-ink" },
  ink: { door: "bg-ink text-white", go: "bg-orange text-ink" },
};

/**
 * A large colored card that is one link, ending in a round arrow button.
 * Note: like the original site, the card itself does not lift on hover (its scroll-reveal
 * style takes precedence); only the arrow moves.
 */
export function Door({
  href,
  color,
  tag,
  title,
  children,
  style,
}: {
  readonly href: string;
  readonly color: DoorColor;
  readonly tag: ReactNode;
  readonly title: ReactNode;
  readonly children: ReactNode;
  readonly style?: CSSProperties;
}) {
  const tone = COLORS[color];
  return (
    <SmartLink
      href={href}
      style={style}
      className={cn(
        "group/door relative flex min-h-[340px] flex-col gap-4 rounded-card p-[clamp(26px,3vw,40px)] no-underline",
        tone.door,
      )}
      {...revealProps(true)}
    >
      <Tag tone={color === "cobalt" ? "white" : "ink"}>{tag}</Tag>
      <h3>{title}</h3>
      <p className="text-[1.05rem]">{children}</p>
      <span
        className={cn(
          "mt-auto inline-flex size-14 items-center justify-center rounded-full text-[1.4rem] transition-transform duration-220 ease-[ease] group-hover/door:translate-x-1.5",
          tone.go,
        )}
        aria-hidden="true"
      >
        &rarr;
      </span>
    </SmartLink>
  );
}
