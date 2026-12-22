import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { revealProps } from "@/utils/reveal";

export interface FaqItem {
  readonly question: string;
  readonly answer: ReactNode;
}

/** Questions that open to show their answer. */
export function Faq({
  items,
  reveal,
  className,
}: {
  readonly items: readonly FaqItem[];
  readonly reveal?: boolean;
  readonly className?: string;
}) {
  return (
    <div className={className} {...revealProps(reveal)}>
      {items.map((item) => (
        <details key={item.question} className="group border-t border-line py-[22px] last:border-b">
          <summary className="flex cursor-pointer list-none justify-between gap-5 text-[1.2rem] font-semibold after:text-[1.5rem] after:leading-none after:font-bold after:text-orange after:content-['+'] group-open:after:content-['–'] [&::-webkit-details-marker]:hidden">
            {item.question}
          </summary>
          <p className={cn("mt-3 max-w-[64ch] text-slate")}>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
