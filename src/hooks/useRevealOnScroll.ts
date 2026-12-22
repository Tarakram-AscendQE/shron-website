import { useEffect } from "react";

/**
 * Fades in elements marked with data-reveal as they scroll into view, once each.
 * Runs again whenever `key` changes (the current page), to pick up the new page's elements.
 */
export function useRevealOnScroll(key: string): void {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])"));
    if (items.length === 0) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => {
        el.setAttribute("data-revealed", "");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((el) => {
      observer.observe(el);
    });
    return () => {
      observer.disconnect();
    };
  }, [key]);
}
