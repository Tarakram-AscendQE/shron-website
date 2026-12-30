import { useState } from "react";
import { Link, useLocation } from "react-router";
import wordmark from "@/assets/images/logo-wordmark.svg";
import { ButtonLink } from "@/components/common/Button";
import { ESSAY_BASE, ROUTES } from "@/constants/routes";
import { MAIN_NAV } from "@/content/navigation";
import { cn } from "@/utils/cn";

const NAV_ID = "nav-links";

const LINK =
  "relative whitespace-nowrap px-0.5 py-2.5 text-[0.97rem] font-medium no-underline after:absolute after:inset-x-0 after:bottom-1 after:h-[3px] after:origin-left after:scale-x-0 after:rounded-[3px] after:bg-orange after:transition-transform after:duration-200 after:ease-[ease] hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 upto-1020:border-b upto-1020:border-line upto-1020:py-4 upto-1020:text-[1.15rem] upto-1020:after:hidden";

function isCurrent(pathname: string, to: string): boolean {
  if (pathname === to) return true;
  return to === ROUTES.writing && pathname.startsWith(`${ESSAY_BASE}/`);
}

/** The sticky site header: logo, main menu, and Apply. Below 1020px the menu folds behind a button. */
export function Header() {
  const { pathname } = useLocation();
  // The menu is open for the page it was opened on, so it closes by itself on navigation.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-[rgba(245,246,248,0.92)] [backdrop-filter:saturate(160%)_blur(12px)] [-webkit-backdrop-filter:saturate(160%)_blur(12px)]">
      <div className="mx-auto flex min-h-[76px] max-w-wrap items-center justify-between gap-6 px-gutter">
        <Link className="inline-flex shrink-0 items-center" to={ROUTES.home} aria-label="SHRON Ventures, home">
          <img src={wordmark} alt="SHRON" width={163} height={28} className="h-[26px] w-auto" />
        </Link>
        <button
          className="group/toggle hidden size-12 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-transparent p-0 upto-1020:inline-flex"
          type="button"
          aria-expanded={open}
          aria-controls={NAV_ID}
          aria-label="Menu"
          onClick={() => {
            setOpenOn(open ? null : pathname);
          }}
        >
          <span className="relative block h-0.5 w-5 rounded-[2px] bg-ink transition-[transform,opacity] duration-200 ease-[ease] group-aria-expanded/toggle:bg-transparent before:absolute before:top-[-6px] before:block before:h-0.5 before:w-5 before:rounded-[2px] before:bg-ink before:transition-[transform,opacity] before:duration-200 before:ease-[ease] group-aria-expanded/toggle:before:[transform:translateY(6px)_rotate(45deg)] after:absolute after:top-1.5 after:block after:h-0.5 after:w-5 after:rounded-[2px] after:bg-ink after:transition-[transform,opacity] after:duration-200 after:ease-[ease] group-aria-expanded/toggle:after:[transform:translateY(-6px)_rotate(-45deg)]" />
        </button>
        <nav
          className={cn(
            "flex items-center gap-[clamp(14px,2vw,30px)] upto-1020:absolute upto-1020:inset-x-0 upto-1020:top-full upto-1020:flex-col upto-1020:items-stretch upto-1020:gap-0 upto-1020:border-b upto-1020:border-line upto-1020:bg-paper upto-1020:px-gutter upto-1020:pt-2 upto-1020:pb-6 upto-1020:max-h-[calc(100dvh-100%)] upto-1020:overflow-y-auto upto-1020:overscroll-contain",
            open ? "upto-1020:flex" : "upto-1020:hidden",
          )}
          id={NAV_ID}
          aria-label="Main"
        >
          {MAIN_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={LINK}
              aria-current={isCurrent(pathname, item.to) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <ButtonLink href={ROUTES.join} size="nav">
            Apply
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
