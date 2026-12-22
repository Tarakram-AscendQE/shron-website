import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router";
import { resolveHref } from "@/utils/links";

export interface SmartLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  /** A site path ("/programs#x"), a same-page anchor ("#film"), or an external address. */
  readonly href: string;
  readonly children?: ReactNode;
}

/**
 * One link component for the whole site: router navigation for pages of this site,
 * an ordinary link for other websites, email addresses, files, and same-page anchors.
 */
export function SmartLink({ href, children, ...rest }: SmartLinkProps) {
  const resolved = resolveHref(href);
  if (resolved.kind === "external" || resolved.to.startsWith("#")) {
    return (
      <a href={resolved.kind === "external" ? resolved.href : resolved.to} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link to={resolved.to} {...rest}>
      {children}
    </Link>
  );
}
