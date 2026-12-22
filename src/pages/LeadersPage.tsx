import { Band } from "@/components/common/Band";
import { ButtonLink, ButtonRow } from "@/components/common/Button";
import { Card, CardNumber } from "@/components/common/Card";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Hero } from "@/components/common/Hero";
import { HeroArt } from "@/components/common/HeroArt";
import { Container, Grid, Split, Stack } from "@/components/common/Layout";
import { LinkArrow } from "@/components/common/LinkArrow";
import { SectionHead } from "@/components/common/SectionHead";
import { Lead, Muted } from "@/components/common/Text";
import { CtaBand } from "@/components/sections/CtaBand";
import { ProgramCards } from "@/components/sections/ProgramCards";
import { BRAND } from "@/constants/brand";
import { INTEREST, joinPath, ROUTES } from "@/constants/routes";
import { revealProps } from "@/utils/reveal";

const QUESTIONS = [
  "What should quality engineering look like when AI writes much of the code?",
  "Which roles should we develop, which should we phase out, and how do we treat people fairly as we do it?",
  "How do we show the business evidence of quality, not just activity?",
  "How do we govern the use of AI in delivery without slowing delivery down?",
  "Who are our next leaders, and are they ready for a larger role?",
] as const;

export default function LeadersPage() {
  return (
    <>
      <Hero
        tone="ink"
        variant="long"
        art={
          <HeroArt
            disc={BRAND.cobalt}
            symbol={BRAND.white}
            point={BRAND.marigold}
            dot={BRAND.orange}
            ring={BRAND.marigold}
          />
        }
      >
        <Eyebrow>For leaders</Eyebrow>
        <h1>You were hired to run delivery. Now you are asked to own the result.</h1>
        <Lead>
          I coach and advise heads of engineering, quality, and global capability centers as their responsibility grows:
          wider scope, teams across continents, and accountability for AI.
        </Lead>
        <ButtonRow>
          <ButtonLink variant="orange" href={joinPath(INTEREST.advisory)} arrow>
            Start a conversation
          </ButtonLink>
        </ButtonRow>
      </Hero>

      <Band tone="cobalt">
        <Container>
          <SectionHead eyebrow="Questions leaders ask me" title="Five questions I hear most often." />
          <ul {...revealProps(true)}>
            {QUESTIONS.map((question) => (
              <li
                key={question}
                className="flex gap-[22px] border-t border-[rgba(255,255,255,0.22)] py-6 text-[clamp(1.25rem,2.6vw,2rem)] leading-[1.25] font-semibold tracking-[-0.02em] before:shrink-0 before:font-bold before:text-marigold before:content-['?'] last:border-b"
              >
                {question}
              </li>
            ))}
          </ul>
        </Container>
      </Band>

      <Band>
        <Container>
          <SectionHead eyebrow="How I work with leaders" title="Three ways in." />
          <Grid columns={3}>
            <Card as="article" id="coaching" reveal>
              <CardNumber>01</CardNumber>
              <h3>Coaching</h3>
              <Muted>
                For the leader. One-to-one sessions for someone in a larger role than before: global responsibility, a
                bigger organization, or accountability for AI. You get a candid view, in confidence.
              </Muted>
              <LinkArrow className="mt-auto self-start" href={joinPath(INTEREST.executiveCoaching)}>
                Ask about coaching
              </LinkArrow>
            </Card>
            <Card as="article" id="consulting" reveal>
              <CardNumber>02</CardNumber>
              <h3>Consulting</h3>
              <Muted>
                For the organization. Advisory work with you and your leadership team on engineering and quality
                strategy, operating model, and the governance of AI. I bring experience and an outside view. You make
                the decisions.
              </Muted>
              <LinkArrow className="mt-auto self-start" href={joinPath(INTEREST.advisory)}>
                Ask about consulting
              </LinkArrow>
            </Card>
            <Card as="article" id="education" reveal>
              <CardNumber>03</CardNumber>
              <h3>Education</h3>
              <Muted>
                {
                  "For the people who will carry it. Private programs for your next leaders and engineers, built around your systems. Executive briefings on how to build, govern, and scale AI, based on my book "
                }
                <em>Trust at Scale</em>.
              </Muted>
              <LinkArrow className="mt-auto self-start" href={joinPath(INTEREST.privateProgram)}>
                Ask about a private program
              </LinkArrow>
            </Card>
          </Grid>
        </Container>
      </Band>

      <Band tone="white">
        <Split as={Container}>
          <Stack large reveal>
            <Eyebrow>Global capability centers</Eyebrow>
            <h2>For centers moving from delivery to ownership.</h2>
          </Stack>
          <Stack reveal>
            <Lead wide muted>
              Many global capability centers (GCCs) now own products and outcomes, not only tasks. That shift changes
              what a center&apos;s quality organization must be able to do. This is the transition I help GCC leaders
              plan.
            </Lead>
          </Stack>
        </Split>
      </Band>

      <Band tone="marigold">
        <Split as={Container}>
          <Stack large reveal>
            <Eyebrow>Independent advice</Eyebrow>
            <h2>I do not sell delivery teams or tools.</h2>
          </Stack>
          <Stack reveal>
            <Lead wide>
              I coach, advise, and teach. My recommendations do not lead to a larger contract for me. You get a candid
              view with nothing to sell behind it.
            </Lead>
            <LinkArrow href={ROUTES.about}>About me</LinkArrow>
          </Stack>
        </Split>
      </Band>

      <Band tone="white">
        <Container>
          <SectionHead eyebrow="For your teams" title="Programs your people can join." />
          <ProgramCards />
        </Container>
      </Band>

      <CtaBand
        title="Start with one conversation."
        text="Tell me about your organization and what is changing."
        primary={{ href: joinPath(INTEREST.advisory), label: "Start a conversation" }}
      />
    </>
  );
}
