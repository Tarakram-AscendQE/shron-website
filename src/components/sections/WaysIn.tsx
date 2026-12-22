import { Band } from "@/components/common/Band";
import { Door } from "@/components/common/Door";
import { Container, Grid } from "@/components/common/Layout";
import { LinkArrow } from "@/components/common/LinkArrow";
import { SectionHead } from "@/components/common/SectionHead";
import { ROUTES } from "@/constants/routes";
import { revealProps } from "@/utils/reveal";

/** "Three ways in": coaching, consulting, and education. */
export function WaysIn() {
  return (
    <Band>
      <Container>
        <SectionHead eyebrow="Three ways in" title="Choose where to start." />
        <Grid columns={3}>
          <Door href={`${ROUTES.leaders}#coaching`} color="marigold" tag="For the leader" title="Coaching">
            One-to-one work with a leader whose role has grown: a wider scope, a global team, or accountability for AI.
          </Door>
          <Door href={`${ROUTES.leaders}#consulting`} color="cobalt" tag="For the organization" title="Consulting">
            Advisory work with a leadership team on engineering, quality, and enterprise AI. I advise. I do not supply
            delivery teams.
          </Door>
          <Door href={ROUTES.programs} color="jade" tag="For the people who will carry it" title="Education">
            Live cohort programs that build skill through practice. The first is The AI Quality Engineer.
          </Door>
        </Grid>
        <p className="mt-8" {...revealProps(true)}>
          Do you run a services firm? <LinkArrow href={ROUTES.founders}>See coaching for founders and CEOs</LinkArrow>
        </p>
      </Container>
    </Band>
  );
}
