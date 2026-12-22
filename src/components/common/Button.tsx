import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { Arrow } from "./Arrow";
import { SmartLink, type SmartLinkProps } from "./SmartLink";

export type ButtonVariant = "ink" | "ghost" | "light" | "lightGhost" | "orange";

const BASE =
  "group/arrow inline-flex items-center gap-2.5 rounded-full font-[inherit] leading-[1.2] no-underline border-2 cursor-pointer transition-[transform,translate,background-color,color] duration-180 ease-[ease] hover:-translate-y-0.5";

export type ButtonSize = "default" | "nav";

const SIZES: Readonly<Record<ButtonSize, string>> = {
  default: "min-h-[52px] px-[26px] py-3.5 text-base font-semibold",
  /** The Apply button in the header: the menu's type size and weight, a little smaller. */
  nav: "relative whitespace-nowrap min-h-[46px] px-[22px] py-2.5 text-[0.97rem] font-medium upto-1020:mt-[18px] upto-1020:justify-center upto-1020:text-[1.15rem]",
};

const VARIANTS: Readonly<Record<ButtonVariant, string>> = {
  ink: "bg-ink text-white border-ink",
  ghost: "bg-transparent text-ink border-ink hover:bg-ink hover:text-white",
  light: "bg-white text-ink border-white",
  lightGhost: "bg-transparent text-white border-white hover:bg-white hover:text-ink",
  orange: "bg-orange text-ink border-orange",
};

function buttonClasses(variant: ButtonVariant = "ink", size: ButtonSize = "default", className?: string): string {
  return cn(BASE, SIZES[size], VARIANTS[variant], className);
}

interface CommonProps {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  /** Show the → after the label. */
  readonly arrow?: boolean;
  readonly children: ReactNode;
}

/** A pill button that navigates. */
export function ButtonLink({ variant, size, arrow, children, className, ...rest }: CommonProps & SmartLinkProps) {
  return (
    <SmartLink className={buttonClasses(variant, size, className)} data-button="" {...rest}>
      {children}
      {arrow ? (
        <>
          {" "}
          <Arrow />
        </>
      ) : null}
    </SmartLink>
  );
}

/** A pill button that acts (submits a form). */
export function Button({
  variant,
  size,
  arrow,
  children,
  className,
  type = "button",
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} data-button="" {...rest}>
      {children}
      {arrow ? (
        <>
          {" "}
          <Arrow />
        </>
      ) : null}
    </button>
  );
}

export function ButtonRow({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return <div className={cn("flex flex-wrap gap-3.5", className)}>{children}</div>;
}
