import { Navigate, useLocation } from "react-router";
import { ButtonLink, ButtonRow } from "@/components/common/Button";
import { Eyebrow } from "@/components/common/Eyebrow";
import { Hero } from "@/components/common/Hero";
import { Lead } from "@/components/common/Text";
import { ROUTES } from "@/constants/routes";
import { legacyPathToRoute } from "@/utils/links";

/** Addresses from the original static site ("programs.html", "essay-x.html") move to their new home. */
function legacyTarget(pathname: string): string | null {
  if (!/\.html$/i.test(pathname)) return null;
  const target = legacyPathToRoute(pathname);
  return target === pathname ? null : target;
}

export default function NotFoundPage() {
  const { pathname, search, hash } = useLocation();
  const target = legacyTarget(pathname);
  if (target) return <Navigate to={target + search + hash} replace />;

  return (
    <Hero tone="orange" variant="solo">
      <Eyebrow>Page not found</Eyebrow>
      <h1>This page does not exist.</h1>
      <Lead wide>It may have moved, or the link may be wrong.</Lead>
      <ButtonRow>
        <ButtonLink href={ROUTES.home} arrow>
          Go to the home page
        </ButtonLink>
        <ButtonLink variant="ghost" href={ROUTES.programs}>
          See the programs
        </ButtonLink>
      </ButtonRow>
    </Hero>
  );
}
