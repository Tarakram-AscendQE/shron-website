import logoReversed from "@/assets/images/logo-primary-reversed.svg";
import { SmartLink } from "@/components/common/SmartLink";
import { Stack } from "@/components/common/Layout";
import { config } from "@/config/env";
import { ROUTES } from "@/constants/routes";
import { LEGAL_NAME, LOCATION, TAGLINE } from "@/constants/site";
import { MAIN_NAV } from "@/content/navigation";
import { useCurrentYear } from "@/hooks/useCurrentYear";

const COL_HEADING = "mb-4 text-[0.8125rem] font-semibold tracking-[0.16em] text-fog uppercase";
const COL_LINK = "inline-block py-[7px] no-underline hover:text-marigold";

export function Footer() {
  const year = useCurrentYear();
  return (
    <footer className="bg-ink pt-[clamp(56px,7vw,88px)] pb-9 text-white [--tone-muted:var(--color-fog)]">
      <div className="mx-auto max-w-wrap px-gutter">
        <div className="grid grid-cols-[minmax(0,1.3fr)_repeat(2,minmax(0,1fr))] gap-10 upto-760:grid-cols-1">
          <Stack>
            <SmartLink className={COL_LINK} href={ROUTES.home} aria-label="SHRON Ventures, home">
              <img src={logoReversed} alt="SHRON Ventures" width={210} height={60} className="h-auto w-[210px]" />
            </SmartLink>
            <p className="text-[1.35rem] font-bold tracking-[-0.02em] text-white">{TAGLINE}</p>
            <p className="max-w-[36ch] text-muted">Executive coaching, consulting, and professional education.</p>
          </Stack>
          <div>
            <h2 className={COL_HEADING}>Explore</h2>
            <ul>
              {MAIN_NAV.map((item) => (
                <li key={item.to}>
                  <SmartLink className={COL_LINK} href={item.to}>
                    {item.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={COL_HEADING}>Contact</h2>
            <ul>
              <li>
                <SmartLink className={COL_LINK} href={ROUTES.join}>
                  Apply or get in touch
                </SmartLink>
              </li>
              <li>
                <a className={COL_LINK} href={`mailto:${config.email}`}>
                  {config.email}
                </a>
              </li>
              {config.linkedin ? (
                <li>
                  <a className={COL_LINK} href={config.linkedin} rel="me noopener">
                    LinkedIn
                  </a>
                </li>
              ) : null}
              <li>
                <SmartLink className={COL_LINK} href={`${ROUTES.writing}#subscribe`}>
                  Subscribe to essays
                </SmartLink>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-[rgba(255,255,255,0.16)] pt-6 text-[0.9rem] text-fog">
          <span>
            &copy; <span>{year}</span>
            {` ${LEGAL_NAME}, ${LOCATION}`}
          </span>
          <span>
            <SmartLink href={ROUTES.privacy} className="[color:inherit]">
              Privacy notice
            </SmartLink>
          </span>
        </div>
      </div>
    </footer>
  );
}
