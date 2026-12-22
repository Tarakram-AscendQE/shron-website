import { cn } from "@/utils/cn";

/** The → that follows button and link labels. It slides right when its button or link is hovered. */
export function Arrow({ className }: { readonly className?: string }) {
  return (
    <span
      className={cn(
        "inline-block transition-transform duration-180 ease-[ease] group-hover/arrow:translate-x-1",
        className,
      )}
      aria-hidden="true"
    >
      &rarr;
    </span>
  );
}
