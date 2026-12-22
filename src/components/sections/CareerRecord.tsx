import { Container } from "@/components/common/Layout";
import { CAREER_RECORD } from "@/content/profile";

/** The dark strip of career facts under the home page hero. */
export function CareerRecord() {
  return (
    <section className="bg-ink py-[30px] text-white" aria-label="Career record">
      <Container>
        <ul className="grid grid-cols-3 gap-x-10 gap-y-3.5 upto-900:grid-cols-2 upto-560:grid-cols-1">
          {CAREER_RECORD.map((item) => (
            <li
              key={item}
              className="relative pl-6 text-base leading-[1.4] font-medium before:absolute before:top-[0.45em] before:left-0 before:size-2.5 before:rounded-full before:bg-orange"
            >
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
