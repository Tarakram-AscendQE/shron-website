import { Card } from "@/components/common/Card";
import { Grid } from "@/components/common/Layout";
import { LinkArrow } from "@/components/common/LinkArrow";
import { Tag, type TagTone } from "@/components/common/Tag";
import { Muted } from "@/components/common/Text";
import { ROUTES } from "@/constants/routes";

const CARDS: readonly { tone: TagTone; tag: string; title: string; text: string; anchor: string }[] = [
  {
    tone: "marigold",
    tag: "For practitioners",
    title: "The AI Quality Engineer",
    text: "A hands-on program in testing generative and agentic AI systems, for experienced test and quality engineers.",
    anchor: "ai-quality-engineer",
  },
  {
    tone: "cobalt",
    tag: "For leaders",
    title: "Leading Quality in the Age of AI",
    text: "How to organize, staff, and measure quality when AI does more of the work.",
    anchor: "leading-quality",
  },
  {
    tone: "jade",
    tag: "For founders and CEOs",
    title: "The Firm That Deserves to Exist",
    text: "A working group for founders on value, pricing, and capability as AI changes services.",
    anchor: "founders-program",
  },
];

/** Three cards, one per program, linking to its section on the Programs page. */
export function ProgramCards() {
  return (
    <Grid columns={3}>
      {CARDS.map((card) => (
        <Card key={card.anchor} as="article" reveal>
          <Tag tone={card.tone}>{card.tag}</Tag>
          <h3>{card.title}</h3>
          <Muted>{card.text}</Muted>
          <LinkArrow className="mt-auto self-start" href={`${ROUTES.programs}#${card.anchor}`}>
            See the program
          </LinkArrow>
        </Card>
      ))}
    </Grid>
  );
}
