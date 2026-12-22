/** Marks an element to fade in on scroll (see useRevealOnScroll). */
export function revealProps(reveal: boolean | undefined): { "data-reveal"?: "" } {
  return reveal ? { "data-reveal": "" } : {};
}
