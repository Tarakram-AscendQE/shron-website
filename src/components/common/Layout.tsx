/** Layout primitives: page width, vertical stacks, two-column splits, and card grids. */
import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { revealProps } from "@/utils/reveal";

interface BoxProps extends HTMLAttributes<HTMLElement> {
  readonly children?: ReactNode;
  readonly as?: ElementType;
  /** Fade in when scrolled into view. */
  readonly reveal?: boolean;
}

/** Centers content at the site width, with the side padding. */
export function Container({ as: Tag = "div", className, reveal, ...rest }: BoxProps) {
  return <Tag className={cn("mx-auto max-w-wrap px-gutter", className)} {...revealProps(reveal)} {...rest} />;
}

export function Stack({ as: Tag = "div", className, reveal, large, ...rest }: BoxProps & { readonly large?: boolean }) {
  return (
    <Tag
      className={cn("flex flex-col items-start", large ? "gap-8" : "gap-[22px]", className)}
      {...revealProps(reveal)}
      {...rest}
    />
  );
}

/** Two equal columns that stack on narrow screens. */
const SPLIT_CLASSES = "grid grid-cols-2 gap-[clamp(32px,6vw,88px)] upto-860:grid-cols-1";

export function Split({ as: Tag = "div", className, reveal, top, ...rest }: BoxProps & { readonly top?: boolean }) {
  return (
    <Tag
      className={cn(SPLIT_CLASSES, top ? "items-start" : "items-center", className)}
      {...revealProps(reveal)}
      {...rest}
    />
  );
}

const COLUMNS = {
  2: "grid-cols-2 upto-680:grid-cols-1",
  3: "grid-cols-3 upto-980:grid-cols-2 upto-680:grid-cols-1",
  4: "grid-cols-4 upto-980:grid-cols-2 upto-680:grid-cols-1",
} as const;

const gridClasses = (columns: keyof typeof COLUMNS) => cn("grid gap-grid", COLUMNS[columns]);

export function Grid({
  as: Tag = "div",
  className,
  reveal,
  columns,
  ...rest
}: BoxProps & { readonly columns: 2 | 3 | 4 }) {
  return <Tag className={cn(gridClasses(columns), className)} {...revealProps(reveal)} {...rest} />;
}
