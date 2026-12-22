import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** The small uppercase label with a dot, above a heading. */
export function Eyebrow({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2.5 text-eyebrow uppercase before:size-3 before:rounded-full before:bg-current",
        className,
      )}
    >
      {children}
    </p>
  );
}
