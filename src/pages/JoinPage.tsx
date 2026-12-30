import { useState, useSyncExternalStore } from "react";
import { useSearchParams } from "react-router";
import { Band } from "@/components/common/Band";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Eyebrow } from "@/components/common/Eyebrow";
import { FormStatus, SelectField, TextAreaField, TextField } from "@/components/common/Form";
import { Hero } from "@/components/common/Hero";
import { Container, Split, Stack } from "@/components/common/Layout";
import { LINK_ARROW_CLASSES } from "@/components/common/LinkArrow";
import { SmartLink } from "@/components/common/SmartLink";
import { Lead, Muted } from "@/components/common/Text";
import { config } from "@/config/env";
import { INTEREST, ROUTES, type Interest } from "@/constants/routes";
import { useContactForm } from "@/hooks/useContactForm";
import { BRAND } from "@/constants/brand";
import { cn } from "@/utils/cn";
import { revealProps } from "@/utils/reveal";

const INTEREST_OPTIONS: readonly { value: Interest; label: string }[] = [
  { value: INTEREST.aiQualityEngineer, label: "Program waitlist: The AI Quality Engineer" },
  { value: INTEREST.leadingQuality, label: "Program waitlist: Leading Quality in the Age of AI" },
  { value: INTEREST.foundersProgram, label: "Program waitlist: The Firm That Deserves to Exist" },
  { value: INTEREST.privateProgram, label: "A private program for my team" },
  { value: INTEREST.executiveCoaching, label: "Executive coaching for a leader" },
  { value: INTEREST.advisory, label: "Consulting for a leadership team" },
  { value: INTEREST.coaching, label: "Founder or CEO coaching" },
  { value: INTEREST.openSession, label: "The free monthly session" },
  { value: INTEREST.speaking, label: "A speaking invitation" },
  { value: INTEREST.other, label: "Something else" },
];

const ASIDE_PAPER = { background: BRAND.paper, borderColor: "transparent" } as const;
const ASIDE_MARIGOLD = { background: BRAND.marigold, borderColor: "transparent" } as const;

const FIRST_OPTION = INTEREST.aiQualityEngineer;
const SUBJECT = "A message from shronventures.com";
const noSubscribe = () => () => undefined;

function isInterest(value: string | null): value is Interest {
  return INTEREST_OPTIONS.some((option) => option.value === value);
}

/**
 * The interest a link asked for (?interest=…). Read after the page has loaded, as the original
 * script did, so the prerendered page and the browser agree on the first render.
 */
function useRequestedInterest(): Interest {
  const [params] = useSearchParams();
  const requested = params.get("interest");
  const hydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  return hydrated && isInterest(requested) ? requested : FIRST_OPTION;
}

function ContactForm() {
  const requested = useRequestedInterest();
  // The visitor's own choice, remembered against the interest the link asked for.
  const [choice, setChoice] = useState<{ for: Interest; value: Interest } | null>(null);
  const interest = choice?.for === requested ? choice.value : requested;
  const { status, onSubmit, fieldErrors } = useContactForm(SUBJECT);

  return (
    <form
      className="grid grid-cols-2 gap-5 upto-680:grid-cols-1 [&_a:not([data-button])]:[color:inherit] [&_a:not([data-button])]:underline-offset-3"
      noValidate
      onSubmit={onSubmit}
      {...revealProps(true)}
    >
      <div className="flex flex-col gap-2">
        <TextField id="name" label="Your name" name="name" type="text" autoComplete="name" required />
        {fieldErrors.name && <p className="text-sm text-red-600" role="alert">{fieldErrors.name}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <TextField id="email" label="Email address" name="email" type="email" autoComplete="email" required />
        {fieldErrors.email && <p className="text-sm text-red-600" role="alert">{fieldErrors.email}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <TextField id="role" label="Your role" name="role" type="text" autoComplete="organization-title"  required />
        {fieldErrors.role && <p className="text-sm text-red-600" role="alert">{fieldErrors.role}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <TextField id="org" label="Organization" name="organization" type="text" autoComplete="organization" required />
        {fieldErrors.organization && <p className="text-sm text-red-600" role="alert">{fieldErrors.organization}</p>}
      </div>
      <div className="col-span-full flex flex-col gap-2">
        <TextField
          id="country"
          label="Country and time zone"
          name="country"
          type="text"
          autoComplete="country-name"
          required
        />
        {fieldErrors.country && <p className="text-sm text-red-600" role="alert">{fieldErrors.country}</p>}
      </div>
      <SelectField
        id="interest"
        label="What are you interested in?"
        name="interest"
        full
        options={INTEREST_OPTIONS}
        value={interest}
        onChange={(event) => {
          const value = event.target.value;
          if (isInterest(value)) setChoice({ for: requested, value });
        }}
      />
      <div className="col-span-full flex flex-col gap-2">
        <TextAreaField
          id="message"
          label="Your work, and what you want to change"
          name="message"
          required
        />
        {fieldErrors.message && <p className="text-sm text-red-600" role="alert">{fieldErrors.message}</p>}
      </div>
      <div className="col-span-full flex flex-col gap-2">
        <Button type="submit" arrow>
          Send message
        </Button>
      </div>
      <FormStatus message={status} />
      <Muted className="col-span-full text-[0.92rem]">
        {"I use your details only to reply to you. I do not sell or share them. See the "}
        <SmartLink href={ROUTES.privacy}>privacy notice</SmartLink>.
      </Muted>
    </form>
  );
}

export default function JoinPage() {
  return (
    <>
      <Hero tone="cobalt" variant="solo">
        <Eyebrow>Apply or get in touch</Eyebrow>
        <h1>Tell me about your work.</h1>
        <Lead wide>A few lines are enough. Every message comes to me, and I reply myself.</Lead>
      </Hero>

      <Band tone="white">
        <Split as={Container} top>
          <ContactForm />
          <Stack as="aside" large reveal>
            <Card style={ASIDE_PAPER}>
              <h2 className="text-h3">Prefer email?</h2>
              <Muted>Write to me directly.</Muted>
              <a className={cn(LINK_ARROW_CLASSES, "mt-auto self-start")} href={`mailto:${config.email}`}>
                {config.email}
              </a>
            </Card>
            <Card style={ASIDE_MARIGOLD}>
              <h2 className="text-h3">Scholarship places</h2>
              <p>Each cohort reserves one place for someone who cannot afford the fee. Mention it in your message.</p>
            </Card>
            <Card style={ASIDE_PAPER}>
              <h2 className="text-h3">Where I am</h2>
              <Muted>I am based in Hyderabad, India, and I work with people worldwide, online.</Muted>
            </Card>
          </Stack>
        </Split>
      </Band>
    </>
  );
}
