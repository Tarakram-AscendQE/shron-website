import { Band } from "@/components/common/Band";
import { ButtonLink, ButtonRow } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Faq, type FaqItem } from "@/components/common/Faq";
import { Hero } from "@/components/common/Hero";
import { HeroArt } from "@/components/common/HeroArt";
import { Container, Grid, Split, Stack } from "@/components/common/Layout";
import { LinkArrow } from "@/components/common/LinkArrow";
import { SectionHead } from "@/components/common/SectionHead";
import { Tag } from "@/components/common/Tag";
import { Lead, Muted } from "@/components/common/Text";
import { CtaBand } from "@/components/sections/CtaBand";
import { ProgramPanel } from "@/components/sections/ProgramPanel";
import { BRAND } from "@/constants/brand";
import { INTEREST, joinPath, ROUTES } from "@/constants/routes";
import { PROGRAMS } from "@/content/programs";
import { revealProps } from "@/utils/reveal";

const STEPS = [
  { title: "Apply", text: "Tell me about your work and what you want to change. I review every application." },
  { title: "Learn", text: "Join live online sessions with a small group. Each session is a workshop, not a lecture." },
  {
    title: "Practice",
    text: "Work through labs and tasks between sessions, and finish with skills you have used, not only heard about.",
  },
] as const;

const FACTS = [
  { term: "Format", value: "Live online" },
  { term: "Language", value: "English" },
  { term: "Group size", value: "Small cohort" },
  { term: "Dates and fee", value: "Announced with each cohort" },
] as const;

const FAQ: readonly FaqItem[] = [
  {
    question: "Who teaches the programs?",
    answer: "I do. I lead every program, and some sessions have a second instructor.",
  },
  {
    question: "Are the sessions live?",
    answer: "Yes. Sessions are live and online. The schedule is announced with each cohort.",
  },
  { question: "Which language are the programs in?", answer: "English." },
  {
    question: "Where are you based?",
    answer: "I am based in Hyderabad, India. Participants can join from any country.",
  },
  {
    question: "Can my company enroll a group?",
    answer: "Yes. A group can join an open cohort, or I can run a program privately for your team.",
  },
  {
    question: "How do I apply?",
    answer:
      "Complete the form on the Apply page. Tell me about your work and which program interests you. I will reply to you directly.",
  },
];

/** Facts table: four columns, then two (with inner borders), then one. */
const FACT_CELL =
  "border-r border-line px-7 py-6 last:border-r-0 upto-860:border-b upto-860:nth-[2n]:border-r-0 upto-860:nth-last-[-n+2]:border-b-0 upto-480:border-r-0 upto-480:nth-last-2:border-b";

export default function ProgramsPage() {
  return (
    <>
      <Hero
        tone="cobalt"
        art={
          <HeroArt
            disc={BRAND.marigold}
            symbol={BRAND.white}
            point={BRAND.orange}
            dot={BRAND.jade}
            ring={BRAND.white}
          />
        }
      >
        <Eyebrow>Programs</Eyebrow>
        <h1>Programs built on practice, not lectures.</h1>
        <Lead>
          Live online. Small groups. Taught in English. You learn by doing the work: in labs, on real cases, and on
          decisions from your own job.
        </Lead>
        <ButtonRow>
          <ButtonLink variant="light" href={ROUTES.join} arrow>
            Join the waitlist
          </ButtonLink>
        </ButtonRow>
      </Hero>

      <Band>
        <Container>
          <SectionHead eyebrow="How a program works" title="Apply, learn, practice." />
          <Grid columns={3}>
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className="flex flex-col gap-2.5 border-t-[3px] border-rule pt-[22px]"
                {...revealProps(true)}
              >
                {/* Two text runs, "0" and the number, as the original's CSS counter drew them. */}
                <span className="text-[0.9rem] font-bold tracking-[0.12em]">0{index + 1}</span>
                <h3>{step.title}</h3>
                <Muted>{step.text}</Muted>
              </div>
            ))}
          </Grid>
          <dl
            className="mt-[clamp(40px,6vw,72px)] mb-0 grid grid-cols-4 overflow-hidden rounded-card border border-line bg-white upto-860:grid-cols-2 upto-480:grid-cols-1"
            {...revealProps(true)}
          >
            {FACTS.map((fact) => (
              <div key={fact.term} className={FACT_CELL}>
                <dt className="text-[0.8125rem] font-semibold tracking-[0.12em] text-slate uppercase">{fact.term}</dt>
                <dd className="mt-2 mb-0 ml-0 text-[1.15rem] leading-[1.3] font-semibold">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Band>

      <Band tone="white">
        <Container>
          <SectionHead eyebrow="The programs" title="Choose the program that fits your role." />
          {PROGRAMS.map((program, index) => (
            <ProgramPanel key={program.id} program={program} first={index === 0} />
          ))}
        </Container>
      </Band>

      <Band tone="ink">
        <Split as={Container}>
          <Stack large reveal>
            <Eyebrow>For organizations</Eyebrow>
            <h2>Run a program for your own team.</h2>
          </Stack>
          <Stack reveal>
            <Lead wide>
              Any program can be delivered privately and adapted to your systems and context. This suits organizations
              that want to develop a group of leaders or practitioners together.
            </Lead>
            <ButtonLink variant="orange" href={joinPath(INTEREST.privateProgram)} arrow>
              Ask about a private program
            </ButtonLink>
          </Stack>
        </Split>
      </Band>

      <Band>
        <Grid as={Container} columns={2}>
          <Card reveal>
            <Tag tone="orange">Free</Tag>
            <h3>Monthly open session</h3>
            <Muted>
              Once a month I hold a free, live online session for practitioners. Bring a real problem from your work.
              There are no slides and nothing to buy.
            </Muted>
            <LinkArrow className="mt-auto self-start" href={joinPath(INTEREST.openSession)}>
              Get the next date
            </LinkArrow>
          </Card>
          <Card reveal>
            <Tag tone="jade">Scholarship</Tag>
            <h3>One scholarship place in every cohort</h3>
            <Muted>
              Each cohort reserves one place for someone who cannot afford the fee. Tell me in your application.
            </Muted>
            <LinkArrow className="mt-auto self-start" href={ROUTES.join}>
              Apply
            </LinkArrow>
          </Card>
        </Grid>
      </Band>

      <Band tone="white">
        <Split as={Container} top>
          <Stack reveal>
            <Eyebrow>Questions</Eyebrow>
            <h2>Before you apply</h2>
          </Stack>
          <Faq items={FAQ} reveal />
        </Split>
      </Band>

      <CtaBand
        title="Be the first to know when a cohort opens."
        text="Join the waitlist for the program you want. I will write to you when dates and fees are confirmed."
        primary={{ href: ROUTES.join, label: "Join the waitlist" }}
        secondary={{ href: ROUTES.books, label: "Read the books first" }}
      />
    </>
  );
}
