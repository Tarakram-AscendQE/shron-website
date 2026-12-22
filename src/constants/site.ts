export const SITE_NAME = "SHRON Ventures";
export const LEGAL_NAME = "SHRON Ventures LLP";
export const AUTHOR = "Madhu Murty Ronanki";
export const AUTHOR_TITLE = "Founder and Principal Advisor";
export const LOCATION = "Hyderabad, India";
export const TAGLINE = "Grow into it.";
export const THEME_COLOR = "#0A0F1E";

/** Static files served from public/ at fixed addresses (referenced by structured data and the feed). */
export const PUBLIC_FILES = {
  ogImage: "/og.png",
  logo: "/logo-primary.svg",
  film: "/media/shron-manifesto.mp4",
  filmPoster: "/media/manifesto-poster.jpg",
  feed: "/feed.xml",
} as const;

export const FILM = {
  seconds: 47,
  sizeLabel: "MP4, 4 MB",
  uploadDate: "2026-12-21",
} as const;

/** Year printed in the footer before the script updates it to the current year. */
export const BUILD_YEAR = 2026;
