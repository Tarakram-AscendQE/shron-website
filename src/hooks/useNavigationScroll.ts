import { useEffect, useRef } from "react";
import { NavigationType, useLocation, useNavigationType } from "react-router";

/**
 * Jumps to the top at once, cancelling any smooth scroll still running (the site scrolls smoothly,
 * and an instant scrollTo alone does not stop an animation already in progress).
 */
function resetScroll(): void {
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  html.style.scrollBehavior = previous;
}

/**
 * Restores what a full page load used to do on every link: start at the top of the new page, or
 * scroll (smoothly, as the browser does on load) to the #section the link points to, and move
 * keyboard focus to the main content. Back and forward (POP) are left to the browser, which
 * restores the previous scroll position.
 */
export function useNavigationScroll(mainId: string): void {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (navigationType === NavigationType.Pop) return;

    resetScroll();
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (target) {
      target.scrollIntoView();
    } else {
      document.getElementById(mainId)?.focus({ preventScroll: true });
    }
  }, [pathname, hash, key, navigationType, mainId]);
}
