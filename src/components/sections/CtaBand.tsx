import { Band } from "@/components/common/Band";
import { ButtonLink, ButtonRow } from "@/components/common/Button";
import { Container } from "@/components/common/Layout";
import { Lead } from "@/components/common/Text";
import { ROUTES } from "@/constants/routes";

export interface CtaAction {
  readonly href: string;
  readonly label: string;
}

/** The dark closing band on most pages: a heading, a line, and two buttons. */
export function CtaBand({
  title,
  text,
  primary = { href: ROUTES.join, label: "Write to me" },
  secondary = { href: ROUTES.programs, label: "See the programs" },
}: {
  readonly title: string;
  readonly text: string;
  readonly primary?: CtaAction;
  readonly secondary?: CtaAction;
}) {
  return (
    <Band tone="ink">
      <Container className="flex flex-col items-start gap-8">
        <h2 className="max-w-[20ch]">{title}</h2>
        <Lead wide>{text}</Lead>
        <ButtonRow>
          <ButtonLink variant="orange" href={primary.href} arrow>
            {primary.label}
          </ButtonLink>
          <ButtonLink variant="lightGhost" href={secondary.href}>
            {secondary.label}
          </ButtonLink>
        </ButtonRow>
      </Container>
    </Band>
  );
}
