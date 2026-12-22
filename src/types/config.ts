export interface SiteConfig {
  /** Public origin of the site, without a trailing slash. */
  readonly siteUrl: string;
  /** Address shown on the site and used when no form service is connected. */
  readonly email: string;
  /** Form service endpoint. Empty: forms open the visitor's email app. */
  readonly formEndpoint: string;
  /** Newsletter sign-up form "action". Empty: subscriptions go through the form service or email. */
  readonly subscribeEndpoint: string;
  /** Name of the newsletter service's email field. */
  readonly subscribeField: string;
  /** LinkedIn profile URL. Empty: LinkedIn links are hidden. */
  readonly linkedin: string;
  /** Preview build: forms say nothing was sent, and pages ask not to be indexed. */
  readonly preview: boolean;
}

/** The build-time settings the site reads (see .env.example). */
export interface SiteEnv {
  readonly VITE_SITE_URL?: string;
  readonly VITE_CONTACT_EMAIL?: string;
  readonly VITE_FORM_ENDPOINT?: string;
  readonly VITE_SUBSCRIBE_ENDPOINT?: string;
  readonly VITE_SUBSCRIBE_FIELD?: string;
  readonly VITE_LINKEDIN_URL?: string;
  readonly VITE_PREVIEW?: string;
}
