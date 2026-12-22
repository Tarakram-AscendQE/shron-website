import { Band } from "@/components/common/Band";
import { BookCover } from "@/components/common/BookCover";
import { ButtonLink, ButtonRow } from "@/components/common/Button";
import { Card, CardNumber } from "@/components/common/Card";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Hero } from "@/components/common/Hero";
import { HeroArt } from "@/components/common/HeroArt";
import { Container, Grid, Split, Stack } from "@/components/common/Layout";
import { SectionHead } from "@/components/common/SectionHead";
import { Lead, Muted } from "@/components/common/Text";
import { Ticks } from "@/components/common/Ticks";
import { BookFeature } from "@/components/sections/BookFeature";
import { CtaBand } from "@/components/sections/CtaBand";
import { BRAND } from "@/constants/brand";
import { INTEREST, joinPath, ROUTES } from "@/constants/routes";
import { BOOKS } from "@/content/books";

const SUBJECTS = [
  { title: "Value", text: "What clients really pay you for, and which parts of it AI is making cheaper." },
  { title: "Capability", text: "What your firm can do that a client cannot get from a tool." },
  { title: "People", text: "How to lead your team through change and keep their trust." },
  { title: "You", text: "The decisions only you can make, and a confidential place to think them through." },
] as const;

export default function FoundersPage() {
  const book = BOOKS.firm;
  return (
    <>
      <Hero
        tone="marigold"
        art={<HeroArt disc={BRAND.orange} symbol={BRAND.ink} point={BRAND.white} dot={BRAND.cobalt} ring={BRAND.ink} />}
      >
        <Eyebrow>For founders and CEOs</Eyebrow>
        <h1>Build the firm that deserves to exist.</h1>
        <Lead>
          AI is changing what clients will pay a services firm for. Strong revenue can hide that change for a while. I
          coach a small number of founders and CEOs each year as they decide what to build next.
        </Lead>
        <ButtonRow>
          <ButtonLink href={joinPath(INTEREST.coaching)} arrow>
            Apply for coaching
          </ButtonLink>
        </ButtonRow>
      </Hero>

      <Band>
        <Container>
          <SectionHead eyebrow="What we work on" title="Four subjects a founder cannot delegate." />
          <Grid columns={4}>
            {SUBJECTS.map((subject, index) => (
              <Card key={subject.title} as="article" reveal>
                <CardNumber>{`0${index + 1}`}</CardNumber>
                <h3>{subject.title}</h3>
                <Muted>{subject.text}</Muted>
              </Card>
            ))}
          </Grid>
        </Container>
      </Band>

      <Band tone="ink">
        <Split as={Container}>
          <Stack large reveal>
            <Eyebrow>How coaching works</Eyebrow>
            <h2>A small number of founders. Full attention for each.</h2>
          </Stack>
          <Stack reveal>
            <Ticks
              items={[
                "Regular one-to-one sessions, online or in person",
                "A candid review of your numbers, your people, and your plans",
                "Time between sessions when an urgent decision comes up",
              ]}
            />
            <Muted>
              I have co-founded and built firms, including TalentSprint and TenXLabs, and I have led large practices
              inside global companies. I will tell you what I see, including what is hard to hear.
            </Muted>
          </Stack>
        </Split>
      </Band>

      <Band tone="white">
        <BookFeature as={Container} cover={<BookCover id="firm" />} reveal>
          <Stack>
            <Eyebrow>The book behind the coaching</Eyebrow>
            <h2>{book.title}</h2>
            <Muted className="text-h3">{book.subtitle}</Muted>
            <p className="max-w-[58ch]">{book.blurb}</p>
            <ButtonRow>
              <ButtonLink href={book.links[0].href} rel="noopener" arrow>
                Buy the book
              </ButtonLink>
              <ButtonLink variant="ghost" href={`${ROUTES.programs}#founders-program`}>
                The founders&apos; program
              </ButtonLink>
            </ButtonRow>
          </Stack>
        </BookFeature>
      </Band>

      <CtaBand
        title="If this question is on your mind, we should talk."
        text="Tell me about your firm and the decision you face. Places are limited."
        primary={{ href: joinPath(INTEREST.coaching), label: "Apply for coaching" }}
        secondary={{ href: `${ROUTES.programs}#founders-program`, label: "See the founders' program" }}
      />
    </>
  );
}
