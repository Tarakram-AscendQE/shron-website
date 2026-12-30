import { useParams } from "react-router";
import { Band } from "@/components/common/Band";
import { ButtonLink } from "@/components/common/Button";
import { EssayBody } from "@/components/common/EssayBody";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Hero } from "@/components/common/Hero";
import { Container, Split, Stack } from "@/components/common/Layout";
import { LinkArrow } from "@/components/common/LinkArrow";
import { Markdown } from "@/components/common/Markdown";
import { SmartLink } from "@/components/common/SmartLink";
import { SubscribeForm } from "@/components/common/SubscribeForm";
import { Lead, Muted } from "@/components/common/Text";
import { essayPath, ROUTES } from "@/constants/routes";
import { AUTHOR } from "@/constants/site";
import { ESSAYS, findEssay } from "@/content/essays";
import type { Essay } from "@/types/content";
import { formatMonthYear } from "@/utils/date";
import { hasEmailDomain } from "@/utils/email";
import { readingMinutes } from "@/utils/markdown";
import NotFoundPage from "./NotFoundPage";
import { useState } from "react";

const MORE_ESSAYS = 4;

function EssayArticle({ essay }: { readonly essay: Essay }) {
  const others = ESSAYS.filter((other) => other.slug !== essay.slug).slice(0, MORE_ESSAYS);
  const [subscribeError, setSubscribeError] = useState("");
  return (
    <>
      <article>
        <Hero variant="solo">
          <Eyebrow>{`Essay · ${essay.topic}`}</Eyebrow>
          <h1>{essay.title}</h1>
          <Lead wide>{essay.summary}</Lead>
          <Muted>
            {`${AUTHOR} · `}
            <time dateTime={essay.date}>{formatMonthYear(essay.date)}</time>
            {` · ${readingMinutes(essay.words)} minute read`}
          </Muted>
        </Hero>
        <Band tone="white">
          <Container>
            <EssayBody>
              <Markdown blocks={essay.body} />
              <p>
                <ButtonLink href={essay.link.href} arrow>
                  {essay.link.label}
                </ButtonLink>
              </p>
            </EssayBody>
          </Container>
        </Band>
      </article>

      <Band tone="marigold" spacing="tight">
        <Split as={Container}>
          <Stack reveal>
            <Eyebrow>Subscribe</Eyebrow>
            <h2>Get the next essay by email.</h2>
          </Stack>
          <Stack reveal>
            <Lead wide>One email for each new essay. Nothing else. You can unsubscribe at any time.</Lead>
            {/*<SubscribeForm id="essay" />*/}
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
  <SubscribeForm id="essay" />
  {subscribeError && (
    <p role="alert" className="basis-full">
      {subscribeError}
    </p>
  )}
</div>
            <p className="text-[0.92rem]">
              {"Your email is used only to send new essays. See the "}
              <SmartLink href={ROUTES.privacy} className="[color:inherit]">
                privacy notice
              </SmartLink>
              .
            </p>
          </Stack>
        </Split>
      </Band>

      <Band>
        <Split as={Container} top>
          <Stack>
            <Eyebrow>More essays</Eyebrow>
            <h2>Keep reading.</h2>
          </Stack>
          <Stack as="ul">
            {others.map((other) => (
              <li key={other.slug}>
                <LinkArrow href={essayPath(other.slug)}>{other.title}</LinkArrow>
              </li>
            ))}
            <li>
              <LinkArrow href={ROUTES.writing}>All writing</LinkArrow>
            </li>
          </Stack>
        </Split>
      </Band>
    </>
  );
}

export default function EssayPage() {
  const { slug } = useParams();
  const essay = findEssay(slug);
  if (!essay) return <NotFoundPage />;
  // Keyed by slug so that moving between essays starts each one fresh.
  return <EssayArticle key={essay.slug} essay={essay} />;
}
