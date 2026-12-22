import { Door } from "@/components/common/Door";
import { essayPath } from "@/constants/routes";
import { ESSAYS, LATEST_COUNT } from "@/content/essays";

const CARD_STYLE = { minHeight: 300 } as const;

/** The newest essays as colored cards. */
export function EssayCards({ limit = LATEST_COUNT }: { readonly limit?: number }) {
  return ESSAYS.slice(0, limit).map((essay) => (
    <Door
      key={essay.slug}
      href={essayPath(essay.slug)}
      color={essay.color}
      tag={essay.topic}
      title={essay.title}
      style={CARD_STYLE}
    >
      {essay.summary}
    </Door>
  ));
}
