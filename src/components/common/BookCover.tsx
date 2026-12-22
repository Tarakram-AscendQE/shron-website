import firm from "@/assets/images/books/firm.jpg";
import gatf from "@/assets/images/books/gatf.jpg";
import trust from "@/assets/images/books/trust.jpg";
import { AUTHOR } from "@/constants/site";
import { BOOKS } from "@/content/books";
import type { BookId } from "@/types/content";
import { cn } from "@/utils/cn";
import { FallbackImage } from "./FallbackImage";

const COVERS: Readonly<Record<BookId, { readonly src: string; readonly cover: string; readonly dot: string }>> = {
  firm: { src: firm, cover: "bg-ink text-white aspect-[2/3]", dot: "bg-orange" },
  trust: { src: trust, cover: "bg-cobalt text-white aspect-[17/22]", dot: "bg-marigold" },
  gatf: { src: gatf, cover: "bg-jade text-ink aspect-[2/3]", dot: "bg-ink" },
};

/** A book cover photograph, over a drawn cover that shows if the photograph cannot load. */
export function BookCover({ id, className }: { readonly id: BookId; readonly className?: string }) {
  const book = BOOKS[id];
  const look = COVERS[id];
  return (
    <div
      className={cn(
        "relative w-full max-w-[280px] overflow-hidden rounded-[10px] shadow-[0_24px_48px_-20px_rgba(10,15,30,0.45)] upto-720:max-w-[220px]",
        look.cover,
        className,
      )}
    >
      <div className="absolute inset-0 flex flex-col justify-between px-[10%] py-[12%]">
        <i className={cn("block aspect-square w-[26%] rounded-full", look.dot)} />
        <strong className="text-[clamp(1.1rem,2.2vw,1.5rem)] leading-[1.12] font-bold tracking-[-0.02em]">
          {book.title}
        </strong>
        <span className="text-[0.78rem] font-semibold tracking-[0.08em] uppercase">{AUTHOR}</span>
      </div>
      <FallbackImage
        src={look.src}
        alt={`Cover of ${book.title}`}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
    </div>
  );
}
