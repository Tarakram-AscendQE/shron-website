/** Title, description, and structured data for every page. */
import { config } from "@/config/env";
import { ESSAY_BASE, essayPath, ROUTES } from "@/constants/routes";
import { AUTHOR, AUTHOR_TITLE, FILM, LEGAL_NAME, PUBLIC_FILES, SITE_NAME } from "@/constants/site";
import { ESSAYS, findEssay } from "@/content/essays";
import type { Essay } from "@/types/content";
import type { JsonLd, PageMeta } from "@/types/seo";

const site = config.siteUrl;

const ORGANIZATION_GRAPH: JsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site}/#org`,
      name: SITE_NAME,
      legalName: LEGAL_NAME,
      url: `${site}/`,
      logo: site + PUBLIC_FILES.logo,
      address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" },
      founder: { "@id": `${site}/#madhu` },
    },
    {
      "@type": "Person",
      "@id": `${site}/#madhu`,
      name: AUTHOR,
      jobTitle: AUTHOR_TITLE,
      worksFor: { "@id": `${site}/#org` },
      url: site + ROUTES.about,
    },
  ],
};

const FILM_VIDEO: JsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: "The SHRON Ventures manifesto",
  description:
    "Sooner or later, the job gets bigger than the one you were hired for. A 47-second film on why SHRON Ventures exists: coaching for the leader, consulting for the organization, and education for the people who will carry it.",
  thumbnailUrl: site + PUBLIC_FILES.filmPoster,
  contentUrl: site + PUBLIC_FILES.film,
  uploadDate: FILM.uploadDate,
  duration: `PT${FILM.seconds}S`,
  publisher: { "@id": `${site}/#org` },
};

type StaticMeta = Omit<PageMeta, "path">;

const STATIC_META: Readonly<Record<string, StaticMeta>> = {
  [ROUTES.home]: {
    title: "SHRON Ventures | Grow into it.",
    description:
      "Executive coaching, consulting, and professional education for engineers, leaders, and organizations whose responsibilities have grown. Led by Madhu Murty Ronanki.",
    ogType: "website",
    jsonLd: [ORGANIZATION_GRAPH, FILM_VIDEO],
  },
  [ROUTES.programs]: {
    title: "Programs | SHRON Ventures",
    description:
      "Live online cohort programs: The AI Quality Engineer, Leading Quality in the Age of AI, and The Firm That Deserves to Exist.",
    ogType: "website",
    jsonLd: [],
  },
  [ROUTES.leaders]: {
    title: "For leaders | SHRON Ventures",
    description:
      "Executive coaching, consulting, and private programs for heads of engineering, quality, and global capability centers.",
    ogType: "website",
    jsonLd: [],
  },
  [ROUTES.founders]: {
    title: "For founders and CEOs | SHRON Ventures",
    description:
      "Coaching for founders and CEOs of IT services and engineering firms, from the author of The Firm That Deserves to Exist.",
    ogType: "website",
    jsonLd: [],
  },
  [ROUTES.writing]: {
    title: "Writing | SHRON Ventures",
    description:
      "Essays by Madhu Murty Ronanki on IT services strategy, enterprise AI, the practice of advising, and AI quality engineering.",
    ogType: "website",
    jsonLd: [],
  },
  [ROUTES.books]: {
    title: "Books | SHRON Ventures",
    description:
      "Three books by Madhu Murty Ronanki: The Firm That Deserves to Exist, Trust at Scale, and Generative AI Testing Foundations.",
    ogType: "website",
    jsonLd: [],
  },
  [ROUTES.about]: {
    title: "About Madhu Murty Ronanki | SHRON Ventures",
    description:
      "Madhu Murty Ronanki, Founder and Principal Advisor of SHRON Ventures. Four decades in engineering and leadership, two companies co-founded, three books.",
    ogType: "website",
    jsonLd: [ORGANIZATION_GRAPH],
  },
  [ROUTES.join]: {
    title: "Apply or get in touch | SHRON Ventures",
    description:
      "Join a program waitlist, ask about coaching or consulting, or send a speaking invitation. Every message reaches Madhu Murty Ronanki.",
    ogType: "website",
    jsonLd: [],
  },
  [ROUTES.privacy]: {
    title: "Privacy notice | SHRON Ventures",
    description:
      "What the SHRON Ventures website collects, why, how long it is kept, and how to ask for it to be corrected or deleted.",
    ogType: "website",
    jsonLd: [],
  },
};

export const NOT_FOUND_META: PageMeta = {
  title: "Page not found | SHRON Ventures",
  description: "This page could not be found.",
  path: "/404",
  ogType: "website",
  noindex: true,
  jsonLd: [],
};

function essayMeta(essay: Essay): PageMeta {
  const path = essayPath(essay.slug);
  return {
    title: `${essay.title} | ${SITE_NAME}`,
    description: essay.summary,
    path,
    ogType: "article",
    publishedTime: essay.date,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: essay.title,
        description: essay.summary,
        datePublished: essay.date,
        inLanguage: "en",
        author: { "@type": "Person", "@id": `${site}/#madhu`, name: AUTHOR, url: site + ROUTES.about },
        publisher: { "@id": `${site}/#org` },
        mainEntityOfPage: site + path,
        image: site + PUBLIC_FILES.ogImage,
      },
    ],
  };
}

function normalize(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

/** The head for a path, or the not-found head when no page lives there. */
export function getPageMeta(pathname: string): PageMeta {
  const path = normalize(pathname);
  const fixed = STATIC_META[path];
  if (fixed) return { ...fixed, path: path === ROUTES.home ? "/" : path };
  if (path.startsWith(`${ESSAY_BASE}/`)) {
    const essay = findEssay(path.slice(ESSAY_BASE.length + 1));
    if (essay) return essayMeta(essay);
  }
  return NOT_FOUND_META;
}

/** Every path the build writes a page for, in sitemap order. */
export function allPagePaths(): string[] {
  const statics = [
    ROUTES.home,
    ROUTES.programs,
    ROUTES.leaders,
    ROUTES.founders,
    ROUTES.writing,
    ROUTES.books,
    ROUTES.about,
    ROUTES.join,
  ];
  return [...statics, ...ESSAYS.map((essay) => essayPath(essay.slug)), ROUTES.privacy];
}
