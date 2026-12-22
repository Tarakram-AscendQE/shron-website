/// <reference types="vite/client" />

/** Build-time settings; see .env.example and SiteEnv in src/types/config.ts. */
interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
  readonly VITE_CONTACT_EMAIL?: string;
  readonly VITE_FORM_ENDPOINT?: string;
  readonly VITE_SUBSCRIBE_ENDPOINT?: string;
  readonly VITE_SUBSCRIBE_FIELD?: string;
  readonly VITE_LINKEDIN_URL?: string;
  readonly VITE_PREVIEW?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
