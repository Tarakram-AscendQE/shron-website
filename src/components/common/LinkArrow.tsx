import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { Arrow } from "./Arrow";
import { SmartLink, type SmartLinkProps } from "./SmartLink";

export const LINK_ARROW_CLASSES =
  "group/arrow font-semibold no-underline inline-flex gap-2 items-center border-b-2 border-current pb-0.5";

/** A bold underlined link followed by an arrow: "See the program →". */
export function LinkArrow({ children, className, ...rest }: SmartLinkProps & { readonly children: ReactNode }) {
  return (
    <SmartLink className={cn(LINK_ARROW_CLASSES, className)} {...rest}>
      {children} <Arrow />
    </SmartLink>
  );
}
