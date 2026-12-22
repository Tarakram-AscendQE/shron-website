import { ButtonLink } from "@/components/common/Button";
import { Stack } from "@/components/common/Layout";
import { Tag } from "@/components/common/Tag";
import { Ticks } from "@/components/common/Ticks";
import { joinPath } from "@/constants/routes";
import type { Program, RichText } from "@/types/content";
import { cn } from "@/utils/cn";
import { revealProps } from "@/utils/reveal";

const COLORS: Readonly<Record<Program["color"], string>> = {
  marigold: "bg-marigold [--tone-tick:var(--color-ink)]",
  jade: "bg-jade [--tone-tick:var(--color-ink)]",
  cobalt: "bg-cobalt text-white [--tone-tick:var(--color-marigold)] [--tone-note:rgba(255,255,255,0.12)]",
};

/** Rich text, with a suffix joined onto its last run so the sentence stays one piece of text. */
function Rich({ text, suffix }: { readonly text: RichText; readonly suffix: string }) {
  const last = text.at(-1);
  const parts: RichText = typeof last === "string" ? [...text.slice(0, -1), last + suffix] : [...text, suffix];
  return parts.map((part) => (typeof part === "string" ? part : <em key={part.em}>{part.em}</em>));
}

/** One program on the Programs page: who it is for on the left, what it covers on the right. */
export function ProgramPanel({ program, first }: { readonly program: Program; readonly first: boolean }) {
  const dark = program.color === "cobalt";
  return (
    <article
      id={program.id}
      className={cn(
        "grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-[clamp(28px,5vw,72px)] rounded-card p-[clamp(28px,4.5vw,64px)] upto-860:grid-cols-1",
        !first && "mt-[clamp(20px,3vw,32px)]",
        COLORS[program.color],
      )}
      {...revealProps(true)}
    >
      <Stack>
        <span className="text-[clamp(3.4rem,8vw,6.5rem)] leading-[0.9] font-bold tracking-[-0.05em]" aria-hidden="true">
          {program.number}
        </span>
        <Tag tone={dark ? "white" : "ink"}>{program.tag}</Tag>
        <h3 className="text-[length:clamp(1.6rem,3.2vw,2.5rem)] leading-[1.1] font-bold tracking-[-0.025em]">
          {program.title}
        </h3>
        <p className="mt-1.5 font-semibold">{program.audience}</p>
      </Stack>
      <Stack>
        <p>{program.summary}</p>
        <p>
          <strong>What you will learn</strong>
        </p>
        <Ticks items={program.learn} />
        <p>
          <strong>What you will leave with:</strong>
          {` ${program.outcome}`}
        </p>
        <p className="rounded-tile bg-note px-[18px] py-3.5 text-[0.95rem]">
          <Rich text={program.note} suffix=" Dates and fee are announced with each cohort." />
        </p>
        <ButtonLink variant={dark ? "light" : "ink"} href={joinPath(program.interest)} arrow>
          Join the waitlist
        </ButtonLink>
      </Stack>
    </article>
  );
}
