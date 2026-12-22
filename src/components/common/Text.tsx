import type { ElementType, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { revealProps } from "@/utils/reveal";

interface TextProps {
  readonly children: ReactNode;
  readonly className?: string;
}

/** The large light introduction under a heading. */
export function Lead({
  children,
  className,
  wide,
  muted,
}: TextProps & { readonly wide?: boolean; readonly muted?: boolean }) {
  return (
    <p className={cn("text-lead", wide ? "max-w-[56ch]" : "max-w-[40ch]", muted && "text-muted", className)}>
      {children}
    </p>
  );
}

/** Secondary text: slate on light sections, fog on dark ones. */
export function Muted({ children, className, as: Tag = "p" }: TextProps & { readonly as?: ElementType }) {
  return <Tag className={cn("text-muted", className)}>{children}</Tag>;
}

/** Running text: larger type and generous line height. "tight" sets paragraphs a little closer. */
export function Prose({
  children,
  className,
  tight,
  reveal,
}: TextProps & { readonly tight?: boolean; readonly reveal?: boolean }) {
  return (
    <div
      className={cn("max-w-[62ch] text-prose", tight ? "[&_p+p]:mt-[0.9em]" : "[&_p+p]:mt-[1.1em]", className)}
      {...revealProps(reveal)}
    >
      {children}
    </div>
  );
}
