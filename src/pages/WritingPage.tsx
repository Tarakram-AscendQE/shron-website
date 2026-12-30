import { Band } from "@/components/common/Band";
import { ButtonLink, ButtonRow } from "@/components/common/Button";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Hero } from "@/components/common/Hero";
import { HeroArt } from "@/components/common/HeroArt";
import { Container, Grid, Split, Stack } from "@/components/common/Layout";
import { SectionHead } from "@/components/common/SectionHead";
import { SmartLink } from "@/components/common/SmartLink";
import { SubscribeForm } from "@/components/common/SubscribeForm";
import { Lead, Muted } from "@/components/common/Text";
import { CtaBand } from "@/components/sections/CtaBand";
import { EssayCards } from "@/components/sections/EssayCards";
import { config } from "@/config/env";
import { BRAND } from "@/constants/brand";
import { essayPath, ROUTES } from "@/constants/routes";
import { PUBLIC_FILES } from "@/constants/site";
import { ESSAYS, LATEST_COUNT } from "@/content/essays";
import { formatMonthYear } from "@/utils/date";
import { hasEmailDomain } from "@/utils/email";
import { revealProps } from "@/utils/reveal";
import { useState } from "react";


export const SUBSCRIBE_ID = "subscribe";

function Archive() {
  const older = ESSAYS.slice(LATEST_COUNT);
  if (older.length === 0) return null;
  return (
    <Band tone="white">
      <Split as={Container} top>
        <Stack reveal>
          <Eyebrow>Archive</Eyebrow>
          <h2>Earlier essays.</h2>
        </Stack>
        <ul className="grid gap-0" {...revealProps(true)}>
          {older.map((essay) => (
            <li
              key={essay.slug}
              className="grid grid-cols-[9.5rem_minmax(0,1fr)] gap-x-6 gap-y-2 border-t border-line py-[22px] last:border-b upto-620:grid-cols-1"
            >
              <time dateTime={essay.date} className="font-medium text-slate">
                {formatMonthYear(essay.date)}
              </time>
              <div>
                <SmartLink href={essayPath(essay.slug)} className="text-[1.15rem] font-semibold underline-offset-4">
                  {essay.title}
                </SmartLink>
                <Muted className="mt-1.5">{essay.summary}</Muted>
              </div>
            </li>
          ))}
        </ul>
      </Split>
    </Band>
  );
}

export default function WritingPage() {
  const [subscribeError, setSubscribeError] = useState("");
  return (
    <>
      <Hero
        tone="jade"
        copyId={SUBSCRIBE_ID}
        art={
          <HeroArt disc={BRAND.marigold} symbol={BRAND.ink} point={BRAND.white} dot={BRAND.orange} ring={BRAND.ink} />
        }
      >
        <Eyebrow>Writing</Eyebrow>
        <h1>Short essays. Hard questions. Plain language.</h1>
        <Lead>
          I write about IT services strategy, enterprise AI, the practice of advising, and the craft of quality.
        </Lead>
        {/*<SubscribeForm id="writing" />*/}
        <div
  onSubmitCapture={(event) => {
    const emailField =
      event.currentTarget.querySelector<HTMLInputElement>('input[type="email"]');

    if (emailField && (!emailField.validity.valid || !hasEmailDomain(emailField.value))) {
      event.preventDefault();
      event.stopPropagation();
      setSubscribeError(
        emailField.validity.valueMissing
          ? "Please enter your email address."
          : "Please enter a valid email address.",
      );
    }
  }}
  onInputCapture={() => setSubscribeError("")}
>
  <SubscribeForm id="writing" />
  {subscribeError && (
    <p role="alert" className="basis-full">
      {subscribeError}
    </p>
  )}
</div>
        
        <p className="text-[0.92rem]">
          One email for each new essay. Nothing else. See the{" "}
          <SmartLink href={ROUTES.privacy}>privacy notice</SmartLink>.
        </p>
      </Hero>

      <Band>
        <Container>
          <SectionHead eyebrow="Latest essays" title="Start with any of these." />
          <Grid columns={2}>
            <EssayCards />
          </Grid>
        </Container>
      </Band>
      <Archive />

      <Band tone="white">
        <Split as={Container}>
          <Stack large reveal>
            <Eyebrow>Where to read</Eyebrow>
            <h2>Every essay is free to read here.</h2>
          </Stack>
          <Stack reveal>
            <Lead wide muted>
              Subscribers receive each new essay by email. I also share them on LinkedIn.
            </Lead>
            <ButtonRow>
              <ButtonLink href={`#${SUBSCRIBE_ID}`} arrow>
                Subscribe by email
              </ButtonLink>
              {config.linkedin ? (
                <ButtonLink variant="ghost" href={config.linkedin} rel="me noopener">
                  Follow on LinkedIn
                </ButtonLink>
              ) : null}
              <ButtonLink variant="ghost" href={PUBLIC_FILES.feed}>
                RSS feed
              </ButtonLink>
            </ButtonRow>
          </Stack>
        </Split>
      </Band>

      <CtaBand
        title="Reading is a start. Practice is better."
        text="If an essay raises a question for you, bring it to a program."
        primary={{ href: ROUTES.programs, label: "See the programs" }}
        secondary={{ href: ROUTES.join, label: "Write to me" }}
      />
    </>
  );
}
