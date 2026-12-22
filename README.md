# SHRON Ventures website

The website for SHRON Ventures (www.shronventures.com): executive coaching, consulting, and professional
education, led by Madhu Murty Ronanki.

Built with **React 19, TypeScript (strict), Tailwind CSS 4, React Router, and Vite**. Every page is
prerendered to static HTML at build time, then the script takes over in the browser. Any web host that
serves files can run it; there is no server code and no database.

This is a technology migration of the original hand-built HTML site, which is kept unchanged in
[`initial-app/`](initial-app/) as the visual reference. The new site matches it **pixel for pixel**: all 14 pages
at five screen widths, plus hover, focus, menu, film, and form behavior (see [Verification](#verification)).

## Quick start

Requires Node.js 22.18 or later.

```bash
npm install
npm run dev          # http://localhost:5173, with instant reload
npm run build        # type-check, build, and prerender to dist/site
npm run preview      # serve dist/site at http://localhost:4173
```

## Scripts

| Command                     | What it does                                                                      |
| --------------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`               | Development server.                                                               |
| `npm run build`             | Type-check, then build the browser and server bundles, then prerender every page. |
| `npm run preview`           | Serve the finished site from `dist/site`.                                         |
| `npm run typecheck`         | TypeScript, all projects (app, tests, build scripts).                             |
| `npm run lint`              | ESLint, including accessibility rules.                                            |
| `npm run format`            | Prettier, including Tailwind class ordering.                                      |
| `npm test`                  | Unit and rendering tests (Vitest).                                                |
| `npm run test:visual`       | Pixel comparison of every page against `initial-app` (needs a build and Chrome).  |
| `npm run test:interactions` | Behavior comparison against `initial-app` (needs a build and Chrome).             |
| `npm run check`             | Lint, test, and build: run before every deploy.                                   |

## Project structure

```text
SHRON-Ventures-website/
├── initial-app/             The original HTML site, unchanged. Reference only; nothing here is used at runtime.
├── public/                  Files served at fixed addresses: icons, share image, the film and its poster, _headers
├── scripts/
│   ├── prerender.ts         Writes dist/site: one HTML file per page, feed.xml, sitemap.xml, robots.txt, _redirects
│   ├── visual-compare.ts    Screenshot comparison with initial-app
│   ├── interaction-compare.ts  Behavior comparison with initial-app
│   └── lib/harness.ts       Shared test servers and image diffing
├── src/
│   ├── assets/              Fonts (Sora, self-hosted) and images, fingerprinted by the build
│   ├── components/
│   │   ├── common/          Reusable building blocks: Band, Hero, Button, Card, Door, Tag, Eyebrow, forms, film player…
│   │   ├── layout/          Header, Footer, SkipLink, ErrorBoundary
│   │   └── sections/        Sections shared by several pages: CtaBand, ProgramCards, EssayCards, FilmSection…
│   ├── config/env.ts        Site settings from environment variables, validated, with safe defaults
│   ├── constants/           Routes, brand colors, site facts
│   ├── content/             Site content: essays (Markdown), books, programs, navigation
│   ├── hooks/               Scroll reveal, navigation scroll and focus, document head, form handling
│   ├── layouts/             SiteLayout: header, main, footer around every page
│   ├── pages/               One component per page
│   ├── routes/              Route table and each page's title, description, and structured data
│   ├── services/            Form delivery (form service, newsletter, or email), document head
│   ├── styles/index.css     Tailwind theme tokens and base styles
│   ├── types/               Shared TypeScript types
│   ├── utils/               Markdown, links, dates, class names
│   ├── App.tsx
│   ├── main.tsx             Browser entry
│   └── entry-server.tsx     Build-time entry for prerendering, feed, and sitemap
├── tests/                   Vitest tests
├── .env.example             Every setting, documented
└── index.html               Page shell used by the build
```

## Settings

Copy `.env.example` to `.env`, or set the same variables in the host's dashboard, then rebuild. Every
setting has a safe default, so the site builds with none. None of them is secret: they end up in the
public pages.

| Variable                  | Default                         | Purpose                                                                 |
| ------------------------- | ------------------------------- | ----------------------------------------------------------------------- |
| `VITE_SITE_URL`           | `https://www.shronventures.com` | Canonical links, share image, feed, sitemap.                            |
| `VITE_CONTACT_EMAIL`      | `hello@shronventures.com`       | Shown on the site; used when no form service is set.                    |
| `VITE_FORM_ENDPOINT`      | empty                           | Form service URL (Formspree, Basin, Getform…). Empty: forms open email. |
| `VITE_SUBSCRIBE_ENDPOINT` | empty                           | Newsletter sign-up form `action` (Buttondown, Kit…).                    |
| `VITE_SUBSCRIBE_FIELD`    | `email`                         | The newsletter service's email field name.                              |
| `VITE_LINKEDIN_URL`       | Madhu's profile                 | Empty hides the LinkedIn links.                                         |
| `VITE_PREVIEW`            | `false`                         | Preview builds: forms send nothing and say so; search engines kept out. |

How the forms deliver, in order: a newsletter service (subscriptions only; the browser posts to it in a new
tab and the service asks the reader to confirm), then the form service, then the visitor's email app with the
message filled in. This is the same as the original site. The newsletter setup steps are in
[`initial-app/README.md`](initial-app/README.md), Steps 5 and 6.

## Adding an essay

1. Copy `src/content/essays/_template.md` to a new file named in lowercase with hyphens, for example
   `who-answers-for-the-ai.md`. The name becomes the address: `/essays/who-answers-for-the-ai`.
2. Fill in the settings at the top (title, summary, topic, date, color, link) and write the essay below.
3. `npm run build`. A mistake in the file stops the build with a plain message saying what to fix.
4. Upload `dist/site`. The newest four essays appear as cards on the home and Writing pages; older ones move
   to the archive. The feed updates, so an RSS-to-email newsletter sends the new essay by itself.

This replaces `python3 source/build.py` in [`initial-app/ESSAY-PLAN.md`](initial-app/ESSAY-PLAN.md); the
rest of that plan (rhythm, house style, topics) still applies. Links inside essays can use site paths
(`/programs#ai-quality-engineer`) or the original file names (`programs.html#ai-quality-engineer`).

## Deploying

Upload the **contents** of `dist/site` to the web root, or point the host's build at this repository:

| Host             | Build command   | Output folder | Notes                                                                |
| ---------------- | --------------- | ------------- | -------------------------------------------------------------------- |
| Netlify          | `npm run build` | `dist/site`   | Reads `_redirects` and `_headers`. Clean URLs work out of the box.   |
| Cloudflare Pages | `npm run build` | `dist/site`   | Reads `_redirects` and `_headers`. Clean URLs work out of the box.   |
| Vercel           | `npm run build` | `dist/site`   | Add `"cleanUrls": true` in Vercel settings; add the essay redirects. |
| GitHub Pages     | `npm run build` | `dist/site`   | Clean URLs work; old essay addresses redirect in the browser.        |

Set the custom 404 page to `404.html` if the host asks. Domain, HTTPS, and search-engine steps are unchanged:
see [`initial-app/README.md`](initial-app/README.md), Steps 3, 7, and 8.

### Addresses

Pages now have clean addresses: `/programs` instead of `programs.html`, and essays live under `/essays/`
(`/essays/price-of-effort` instead of `essay-price-of-effort.html`). The original addresses still work: hosts
serve `programs.html` at both, `_redirects` sends old essay addresses to the new ones with a permanent
redirect, and on any host the not-found page forwards an old `.html` address to its new home.

## How it works

**Prerendering.** `npm run build` makes two bundles: one for the browser and one for the build itself.
`scripts/prerender.ts` renders every route to HTML with the second, and writes it into the page shell with
that page's title, description, canonical link, share tags, and structured data (JSON-LD). In the browser,
React attaches to that HTML (hydration) only if it was rendered for the current address (the root carries
`data-page`); otherwise it renders afresh. So a host that answers unknown addresses with the home page
still shows the right page.

**Navigation.** Links between pages are handled in the browser: no reload, and the header stays in place.
Each navigation goes to the top of the new page, or to its `#section`, moves keyboard focus to the main
content, and updates the title and share tags, as a full page load did. Back and Forward restore the
previous position.

**Styling.** Everything is Tailwind utilities in the components. `src/styles/index.css` holds the theme
(the brand palette, the type scale, spacing, radii), the original site's exact breakpoints as variants
(`upto-860:` means "860px wide or less"), and base element styles. Tailwind's own reset is deliberately not
used, so that browser defaults match the original. Sections pass styles down through CSS variables: a dark
`Band` sets `--tone-muted`, so `text-muted` inside it turns light, as the original's `.on-dark .muted` did.

**Content.** Essays are Markdown in `src/content/essays/`, in the same small dialect as before; tests check
that each one renders to exactly the HTML the original builder produced. Books, programs, and navigation
are typed data in `src/content/`.

## Verification

The migration is checked against the original in a real browser. Both commands serve `initial-app/site`
and `dist/site` side by side and run Chrome. Set `CHROME_PATH` if Chrome is not found.

- `npm run test:visual` screenshots all 14 pages at 375, 768, 1024, 1280, and 1440px and compares them pixel by
  pixel. Result at handover: **70 of 70 pixel-identical**. Differences, if any, are written to
  `visual-report/` as original | React | difference.
- `npm run test:interactions` checks 38 behaviors on both sites: the mobile menu; every kind of hover; keyboard
  focus rings; FAQ and transcript disclosure; the film's play button, controls, and reset at the end; form
  validation, the exact email draft each form opens, and status messages; scroll reveal; links to sections;
  navigation titles, scroll, and current menu item; Back. It also visits every page of the new build and
  fails on any console error or hydration warning. Result at handover: **all match**.

## Deliberate fidelity notes

These behaviors of the original were kept on purpose. Change them as a design decision, not a migration
fix.

- **Colored cards do not lift on hover.** The original stylesheet gives `.door` a hover lift, but its
  scroll-reveal rule overrides it, so only the round arrow moves. The new site does the same.
- **The film has no captions yet.** Captions need the narration script (see
  [`initial-app/CONTENT-CHECKLIST.md`](initial-app/CONTENT-CHECKLIST.md)). The film's words are on the page under
  it. Add a `<track>` in `src/components/common/FilmPlayer.tsx` when the script arrives.
- **Testimonials are off**, as before. A note in `src/pages/AboutPage.tsx` describes the section to add.
- **Focus ring color.** Keyboard focus is cobalt, and marigold on ink and cobalt sections, as before; the
  footer keeps cobalt on ink.

## What not to change

- **No third-party scripts, fonts, analytics, or video embeds.** The site is self-contained on purpose: it keeps
  pages fast and keeps the privacy notice ("no tracking") true. If analytics are ever added, update the
  privacy notice first. See [`initial-app/PRIVACY-APPROACH.md`](initial-app/PRIVACY-APPROACH.md).
- **Keep the film in `public/media/`** under the same names. The structured data and the download link point at it.

## Other documents

The planning documents from the original package are in `initial-app/` and still apply:
[CONTENT-CHECKLIST.md](initial-app/CONTENT-CHECKLIST.md) (what Madhu still has to supply),
[ESSAY-PLAN.md](initial-app/ESSAY-PLAN.md) (how essays are written and sent), and
[PRIVACY-APPROACH.md](initial-app/PRIVACY-APPROACH.md) (finalizing the privacy notice).
