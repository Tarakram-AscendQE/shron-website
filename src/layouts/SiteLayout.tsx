import { useMemo } from "react";
import { Outlet, useLocation } from "react-router";
import { ButtonLink, ButtonRow } from "@/components/common/Button";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Hero } from "@/components/common/Hero";
import { Lead } from "@/components/common/Text";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SkipLink } from "@/components/layout/SkipLink";
import { config } from "@/config/env";
import { ROUTES } from "@/constants/routes";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { useNavigationScroll } from "@/hooks/useNavigationScroll";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { getPageMeta } from "@/routes/pageMeta";

export const MAIN_ID = "main";

function PageError() {
  return (
    <Hero tone="orange" variant="solo">
      <Eyebrow>Something went wrong</Eyebrow>
      <h1>This page could not be shown.</h1>
      <Lead wide>Please try again in a moment, or write to {config.email}.</Lead>
      <ButtonRow>
        <ButtonLink href={ROUTES.home} arrow>
          Go to the home page
        </ButtonLink>
      </ButtonRow>
    </Hero>
  );
}

/** Header, main content, and footer around every page. */
export function SiteLayout() {
  const { pathname } = useLocation();
  const meta = useMemo(() => getPageMeta(pathname), [pathname]);

  useDocumentHead(meta);
  useNavigationScroll(MAIN_ID);
  useRevealOnScroll(pathname);

  return (
    <>
      <SkipLink target={MAIN_ID} />
      <Header />
      <main id={MAIN_ID} tabIndex={-1} className="focus:outline-none">
        <ErrorBoundary key={pathname} fallback={<PageError />}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </>
  );
}
