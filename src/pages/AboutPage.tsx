import { Band } from "@/components/common/Band";
import { ButtonLink } from "@/components/common/Button";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Hero } from "@/components/common/Hero";
import { Container, Grid, Split, Stack } from "@/components/common/Layout";
import { LinkArrow } from "@/components/common/LinkArrow";
import { Portrait } from "@/components/common/Portrait";
import { SectionHead } from "@/components/common/SectionHead";
import { Lead, Muted, Prose } from "@/components/common/Text";
import { Ticks } from "@/components/common/Ticks";
import { CtaBand } from "@/components/sections/CtaBand";
import { FILM_SECTION_ID } from "@/components/sections/FilmSection";
import { INTEREST, joinPath, ROUTES } from "@/constants/routes";
import { revealProps } from "@/utils/reveal";

const BELIEFS = [
  { belief: "Trust is engineered, not declared.", detail: "It comes from evidence that someone gathered on purpose." },
  { belief: "People are not resources to optimize.", detail: "They are the reason the work matters." },
  { belief: "Evidence before enthusiasm.", detail: "Most of all when the technology is exciting." },
  { belief: "Teach from experience.", detail: "I teach only what I have practiced." },
] as const;

const CAREER = [
  {
    name: "SHRON Ventures",
    detail: "Founder and Principal Advisor. Executive coaching, consulting, and professional education.",
  },
  {
    name: "TenXLabs",
    detail: "Co-founder and President. A software testing lab focused on automation and performance engineering.",
  },
  { name: "TalentSprint", detail: "Co-founder. A technology education company, now part of Accenture." },
  { name: "Accenture", detail: "Led the testing practice in India." },
  { name: "Virtusa and Infor", detail: "Leadership roles in delivery and testing." },
] as const;

const SPEAKING = [
  "Keynote speaker, GCC X Hyderabad, 2026",
  "Speaker at the launch of the HFS Research report on generative AI validation, 2026",
  "Panelist, Frost & Sullivan webinar on enterprise AI strategy for 2027",
] as const;

/*
  Testimonials: a section for named quotes is ready to add here once real quotes are supplied.
  Use a white Band with a SectionHead ("In their words" / "What people say after working with me.")
  and a 3-column Grid of <Card as="figure"> each holding <blockquote> and a <Muted as="figcaption">.
*/

export default function AboutPage() {
  return (
    <>
      <Hero art={<Portrait />}>
        <Eyebrow>About</Eyebrow>
        <h1>I have spent my career on one question: can this be trusted?</h1>
        <Lead>
          First the question was about software. Then it was about teams and firms. Now it is about AI. The question is
          the same. The stakes are higher.
        </Lead>
      </Hero>

      <Band tone="white">
        <Split as={Container} top>
          <Stack reveal>
            <Eyebrow>My story</Eyebrow>
            <h2>Practitioner, founder, author.</h2>
          </Stack>
          <Prose reveal>
            <p>I am Madhu Murty Ronanki. I have worked in software engineering and leadership for four decades.</p>
            <p>
              I led Accenture&apos;s testing practice in India and held leadership roles at Virtusa and Infor. I then
              co-founded two companies. TalentSprint is a technology education company that is now part of Accenture.
              TenXLabs is a software testing lab focused on automation and performance engineering.
            </p>
            <p>
              I have written three books. The first is about the future of the IT services firm. The second is about how
              enterprises build and govern AI. The third is about how to test generative AI systems.
            </p>
            <p>
              Today I work independently through my own firm, SHRON Ventures, as its Founder and Principal Advisor. I
              coach, advise, teach, and write. I do not run delivery teams. That is a deliberate choice: it lets me give
              people my honest view.
            </p>
            <p>
              <LinkArrow href={`${ROUTES.home}#${FILM_SECTION_ID}`}>Watch the 47-second manifesto</LinkArrow>
            </p>
          </Prose>
        </Split>
      </Band>

      <Band tone="cobalt">
        <Container>
          <SectionHead eyebrow="What I believe" title="Four convictions behind my work." />
          <Grid columns={2} className="gap-y-[clamp(36px,5vw,60px)]">
            {BELIEFS.map((item) => (
              <div key={item.belief} {...revealProps(true)}>
                <p className="text-[clamp(1.4rem,3vw,2.2rem)] leading-[1.2] font-semibold tracking-[-0.025em]">
                  {item.belief}
                </p>
                <p className="mt-2.5">{item.detail}</p>
              </div>
            ))}
          </Grid>
        </Container>
      </Band>

      <Band>
        <Split as={Container} top>
          <Stack reveal>
            <Eyebrow>Career</Eyebrow>
            <h2>Where my experience comes from.</h2>
          </Stack>
          <ul {...revealProps(true)}>
            {CAREER.map((item) => (
              <li
                key={item.name}
                className="grid grid-cols-[minmax(0,220px)_minmax(0,1fr)] gap-6 border-t border-line py-[22px] last:border-b upto-620:grid-cols-1 upto-620:gap-1.5"
              >
                <strong className="text-[1.25rem] font-bold tracking-[-0.01em]">{item.name}</strong>
                <Muted as="span">{item.detail}</Muted>
              </li>
            ))}
          </ul>
        </Split>
      </Band>

      <Band tone="marigold">
        <Split as={Container} top>
          <Stack large reveal>
            <Eyebrow>Speaking</Eyebrow>
            <h2>Invite me to speak.</h2>
            <ButtonLink href={joinPath(INTEREST.speaking)} arrow>
              Send an invitation
            </ButtonLink>
          </Stack>
          <Ticks items={SPEAKING} reveal style={{ fontSize: "1.15rem", gap: 18 }} />
        </Split>
      </Band>

      <CtaBand
        title="Now tell me about your work."
        text="Apply to a program, ask about coaching or consulting, or invite me to speak. Every message comes to me."
      />
    </>
  );
}
