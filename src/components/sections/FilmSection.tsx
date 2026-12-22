import type { Ref } from "react";
import { Band } from "@/components/common/Band";
import { FilmPlayer, type FilmPlayerHandle } from "@/components/common/FilmPlayer";
import { Container } from "@/components/common/Layout";
import { SectionHead } from "@/components/common/SectionHead";
import { Lead, Prose } from "@/components/common/Text";
import { FILM } from "@/constants/site";
import { revealProps } from "@/utils/reveal";

export const FILM_SECTION_ID = "film";

/** The manifesto film, with its words underneath for anyone who cannot or prefers not to watch. */
export function FilmSection({ playerRef }: { readonly playerRef?: Ref<FilmPlayerHandle> }) {
  return (
    <Band tone="white" id={FILM_SECTION_ID}>
      <Container>
        <SectionHead eyebrow="The SHRON manifesto" title="Nobody sends a manual.">
          <Lead wide muted>
            {`A ${FILM.seconds}-second film on why this firm exists.`}
          </Lead>
        </SectionHead>
        <FilmPlayer {...(playerRef ? { ref: playerRef } : {})} />
        <details className="mt-7 max-w-[68ch]" {...revealProps(true)}>
          <summary className="cursor-pointer font-semibold underline decoration-orange decoration-2 underline-offset-4">
            Read the film in words
          </summary>
          <Prose tight className="mt-[18px]">
            <p>Sooner or later, the job gets bigger than the one you were hired for.</p>
            <p>
              The engineer was hired to test software, and is now asked to vouch for AI. The manager was hired to run
              delivery, and is now asked to lead across continents. The center was built to execute, and is now asked to
              own the result. The company bought the technology, and is now asked to answer for it.
            </p>
            <p>
              Nobody sends a manual. The title changes: Lead, Senior Manager, Director, Chief. The capability does not
              come with it. It gets built. Slowly. On purpose.
            </p>
            <p>
              SHRON Ventures is led by Madhu Murty Ronanki, Founder and Principal Advisor. He brings four decades in
              engineering and leadership. He co-founded TalentSprint and TenXLabs, and he has written three books.
            </p>
            <p>
              There are three ways in. Coaching for the leader. Consulting for the organization. Education for the
              people who will carry it.
            </p>
            <p>
              <strong>Grow into it.</strong>
            </p>
          </Prose>
        </details>
      </Container>
    </Band>
  );
}
