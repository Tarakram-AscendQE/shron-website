import { useRef } from "react";
import { Band } from "@/components/common/Band";
import { BookCover } from "@/components/common/BookCover";
import { ButtonLink, ButtonRow } from "@/components/common/Button";
import { Eyebrow } from "@/components/common/Eyebrow";
import type { FilmPlayerHandle } from "@/components/common/FilmPlayer";
import { Hero } from "@/components/common/Hero";
import { HeroArt } from "@/components/common/HeroArt";
import { Container, Grid, Split, Stack } from "@/components/common/Layout";
import { LinkArrow } from "@/components/common/LinkArrow";
import { Portrait } from "@/components/common/Portrait";
import { SectionHead } from "@/components/common/SectionHead";
import { SmartLink } from "@/components/common/SmartLink";
import { Lead, Muted, Prose } from "@/components/common/Text";
import { CareerRecord } from "@/components/sections/CareerRecord";
import { CtaBand } from "@/components/sections/CtaBand";
import { EssayCards } from "@/components/sections/EssayCards";
import { FILM_SECTION_ID, FilmSection } from "@/components/sections/FilmSection";
import { ProgramCards } from "@/components/sections/ProgramCards";
import { SkillsBand } from "@/components/sections/SkillsBand";
import { WaysIn } from "@/components/sections/WaysIn";
import { BRAND } from "@/constants/brand";
import { INTEREST, joinPath, ROUTES } from "@/constants/routes";
import { FILM } from "@/constants/site";
import { BOOK_ORDER, BOOKS } from "@/content/books";
import { revealProps } from "@/utils/reveal";

export default function HomePage() {
  const film = useRef<FilmPlayerHandle>(null);

  return (
    <>
      <Hero
        tone="orange"
        variant="long"
        art={
          <HeroArt disc={BRAND.marigold} symbol={BRAND.ink} point={BRAND.white} dot={BRAND.cobalt} ring={BRAND.white} />
        }
      >
        <Eyebrow>SHRON Ventures</Eyebrow>
        <h1>Sooner or later, the job gets bigger than the one you were hired for.</h1>
        <Lead>
          AI is expanding what engineers, leaders, and organizations must answer for. SHRON Ventures helps them build
          the capability to do it, through executive coaching, consulting, and professional education.
        </Lead>
        <ButtonRow>
          <ButtonLink href={ROUTES.programs} arrow>
            Explore the programs
          </ButtonLink>
          <ButtonLink
            variant="ghost"
            href={`#${FILM_SECTION_ID}`}
            onClick={() => {
              film.current?.play();
            }}
          >
            {`Watch the film (${FILM.seconds} sec)`}
          </ButtonLink>
        </ButtonRow>
      </Hero>
      <CareerRecord />

      <FilmSection playerRef={film} />

      <WaysIn />

      <Band tone="white">
        <Container>
          <SectionHead eyebrow="Programs" title="Three programs. Each one is built on practice.">
            <Lead wide muted>
              Every program is live, online, and taught in English to a small group. You learn by doing the work, not by
              watching slides.
            </Lead>
          </SectionHead>
          <ProgramCards />
          <p className="mt-9">
            <ButtonLink href={ROUTES.programs} arrow>
              All programs
            </ButtonLink>
          </p>
        </Container>
      </Band>
      <SkillsBand />

      <Band>
        <Split as={Container}>
          <div {...revealProps(true)}>
            <Portrait />
          </div>
          <Stack large reveal>
            <Eyebrow>Led by Madhu Murty Ronanki</Eyebrow>
            <h2>I teach what I have practiced.</h2>
            <Prose>
              <p>
                I am the Founder and Principal Advisor of SHRON Ventures. I have worked in software engineering and
                leadership for four decades.
              </p>
              <p>
                I led Accenture&apos;s testing practice in India and held leadership roles at Virtusa and Infor. I
                co-founded TalentSprint, a technology education company that is now part of Accenture, and TenXLabs, a
                software testing lab.
              </p>
              <p>I have written three books. Today I coach, advise, teach, and write through my own firm.</p>
            </Prose>
            <LinkArrow href={ROUTES.about}>Read my story</LinkArrow>
          </Stack>
        </Split>
      </Band>

      <Band tone="white">
        <Container>
          <SectionHead eyebrow="Books" title="Three books: on value, on trust, and on proof." />
          <Grid columns={3}>
            {BOOK_ORDER.map((id) => (
              <SmartLink
                key={id}
                href={`${ROUTES.books}#${id}`}
                className="group/book flex flex-col gap-[18px] no-underline"
                {...revealProps(true)}
              >
                <BookCover
                  id={id}
                  className="transition-transform duration-220 ease-[ease] group-hover/book:[transform:translateY(-6px)_rotate(-1.5deg)]"
                />
                <div>
                  <h3>{BOOKS[id].title}</h3>
                  <Muted>{BOOKS[id].subtitle}</Muted>
                </div>
              </SmartLink>
            ))}
          </Grid>
        </Container>
      </Band>

      <Band tone="cobalt">
        <Split as={Container}>
          <Stack large reveal>
            <Eyebrow>Free monthly session</Eyebrow>
            <h2>Bring a real problem. Leave with a next step.</h2>
          </Stack>
          <Stack reveal>
            <Lead wide>
              Once a month I hold a free, live online session for practitioners. There are no slides and nothing to buy.
            </Lead>
            <ButtonLink variant="light" href={joinPath(INTEREST.openSession)} arrow>
              Get the next date
            </ButtonLink>
          </Stack>
        </Split>
      </Band>

      <Band>
        <Container>
          <SectionHead eyebrow="Writing" title="Essays on strategy, advice, and the craft of quality." />
          <Grid columns={4}>
            <EssayCards />
          </Grid>
        </Container>
      </Band>

      <CtaBand
        title="Not sure where to start? Write to me."
        text="Tell me about your work and what you want to change. I reply to every message myself."
      />
    </>
  );
}
