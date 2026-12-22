import { Band } from "@/components/common/Band";
import { Container } from "@/components/common/Layout";
import { Eyebrow } from "@/components/common/Eyebrow";
import { AI_QUALITY_SKILLS } from "@/content/profile";

/** The marigold band listing what The AI Quality Engineer practices. */
export function SkillsBand() {
  return (
    <Band tone="marigold" spacing="tight">
      <Container className="flex flex-col gap-[22px]">
        <Eyebrow>What you practice in The AI Quality Engineer</Eyebrow>
        <ul className="flex flex-wrap gap-3">
          {AI_QUALITY_SKILLS.map((skill) => (
            <li
              key={skill}
              className="rounded-full bg-ink px-[22px] py-2.5 text-[clamp(1rem,1.7vw,1.25rem)] font-semibold text-white"
            >
              {skill}
            </li>
          ))}
        </ul>
      </Container>
    </Band>
  );
}
