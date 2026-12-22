# SHRON Ventures website

The website for SHRON Ventures (www.shronventures.com): executive coaching, consulting, and professional
education, led by Madhu Murty Ronanki.

Built with **React 19, TypeScript (strict), Tailwind CSS 4, React Router, and Vite**. Every page is
prerendered to static HTML at build time, then the script takes over in the browser. There is no database.
It runs on a Node.js host (currently GoDaddy Node.js Hosting) through a small server, `server.js`, or on any
host that serves plain files.

This is a technology migration of the original hand-built HTML site. The original was kept in `initial-app/`
as the visual reference and has since been removed; it is preserved in the
[first commit](https://github.com/Tarakram-AscendQE/shron-website/tree/8f366b502f84bbfce020962948ba0cf54261e647/initial-app).
The new site matches it **pixel for pixel**: all 14 pages at five screen widths, plus hover, focus, menu, film,
and form behavior (see [Verification](#verification)).

## Quick start

Requires Node.js 22.18 or later.

```bash
npm install
npm run dev          # http://localhost:5173, with instant reload
npm run check        # lint, type-check, test, and build: run before every push
npm start            # serve the build as the host does, at http://localhost:3000
```

## Scripts

| Command                     | What it does                                                                             |
| --------------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`               | Development server.                                                                      |
| `npm run build`             | Build the browser and server bundles, then prerender every page to `dist/site`.          |
| `npm start`                 | Serve `dist/site` with `server.js`, as the Node.js host does (port 3000 locally).        |
| `npm run preview`           | Serve `dist/site` with Vite's preview server.                                            |
| `npm run typecheck`         | TypeScript, all projects (app, tests, build scripts, server).                            |
| `npm run lint`              | ESLint, including accessibility rules.                                                   |
| `npm run format`            | Prettier, including Tailwind class ordering.                                             |
| `npm test`                  | Unit, rendering, and server tests (Vitest).                                              |
| `npm run test:visual`       | Pixel comparison of every page against the original (see [Verification](#verification)). |
| `npm run test:interactions` | Behavior comparison against the original (see [Verification](#verification)).            |
| `npm run check`             | Lint, type-check, test, and build: run before every push.                                |

`npm run build` does not type-check, because the host builds without the development tools; `npm run check`
does.

## Project structure

```text
SHRON-Ventures-website/
├── server.js                Starts the web server (npm start)
├── server/app.js            The web server: clean addresses, redirects, headers, 404 page, compression
├── public/                  Files served at fixed addresses: icons, share image, the film and its poster, _headers
├── scripts/
│   ├── prerender.ts         Writes dist/site: one HTML file per page, feed.xml, sitemap.xml, robots.txt, _redirects
│   ├── visual-compare.ts    Screenshot comparison with the original site
│   ├── interaction-compare.ts  Behavior comparison with the original site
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
├── .npmrc                   Points npm at the public registry (GoDaddy requires it)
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
message filled in. This is the same as the original site. The newsletter setup steps are in the original
[README](https://github.com/Tarakram-AscendQE/shron-website/blob/8f366b502f84bbfce020962948ba0cf54261e647/initial-app/README.md),
Steps 5 and 6.

## Adding an essay

1. Copy `src/content/essays/_template.md` to a new file named in lowercase with hyphens, for example
   `who-answers-for-the-ai.md`. The name becomes the address: `/essays/who-answers-for-the-ai`.
2. Fill in the settings at the top (title, summary, topic, date, color, link) and write the essay below.
3. `npm run check`. A mistake in the file stops the build with a plain message saying what to fix.
4. Commit and push to `main`; the host rebuilds the site. The newest four essays appear as cards on the home
   and Writing pages; older ones move to the archive. The feed updates, so an RSS-to-email newsletter sends
   the new essay by itself.

This replaces `python3 source/build.py` in the original
[ESSAY-PLAN.md](https://github.com/Tarakram-AscendQE/shron-website/blob/8f366b502f84bbfce020962948ba0cf54261e647/initial-app/ESSAY-PLAN.md);
the rest of that plan (rhythm, house style, topics) still applies. Links inside essays can use site paths
(`/programs#ai-quality-engineer`) or the original file names (`programs.html#ai-quality-engineer`).

## Deploying

### GoDaddy Node.js Hosting (the current host)

GoDaddy builds and runs the site from this repository. On each deploy it installs the packages in
`dependencies` (not `devDependencies`), runs `npm run build`, then runs `npm start`. `npm start` runs
`server.js`, which serves `dist/site` on the port GoDaddy sets in `PORT`.

To set it up:

1. In Node.js Hosting, create an app and connect it to this GitHub repository, branch `main`.
2. If it asks: build command `npm run build`, start command `npm start`, Node.js 22 or later.
3. Settings are optional. The defaults suit www.shronventures.com. To change one, add the `VITE_…` variable
   from [Settings](#settings) in the app's environment variables and redeploy: values are fixed into the
   pages at build time.
4. Connect the domain in GoDaddy. HTTPS is included.
5. Check the live site: `/programs` opens, `/essay-price-of-effort.html` moves to `/essays/price-of-effort`, and
   a made-up address shows the "page does not exist" page.

Rules that keep this working (from GoDaddy's [deploy contract](https://github.com/godaddy/nodejs-hosting-agent-skill)):

- **Keep the build's packages in `dependencies`**: `vite`, `@vitejs/plugin-react`, `tailwindcss`, and
  `@tailwindcss/vite`, besides React. Anything the build or the server needs must be there; anything only for
  development (tests, lint, types) stays in `devDependencies`.
- **Keep `main`, `scripts.build`, and `scripts.start`** in `package.json`, and the `.npmrc` file.
- **The server listens on `PORT`.** Never a fixed port number in code.

To try exactly what GoDaddy runs: `npm ci --omit=dev && npm run build && npm start`, then open
http://localhost:3000.

### Other hosts

Any host that runs `npm start` works the same way. For a host that serves plain files, upload the
**contents** of `dist/site` to the web root, or point the host's build at this repository:

| Host             | Build command   | Output folder | Notes                                                                |
| ---------------- | --------------- | ------------- | -------------------------------------------------------------------- |
| Netlify          | `npm run build` | `dist/site`   | Reads `_redirects` and `_headers`. Clean URLs work out of the box.   |
| Cloudflare Pages | `npm run build` | `dist/site`   | Reads `_redirects` and `_headers`. Clean URLs work out of the box.   |
| Vercel           | `npm run build` | `dist/site`   | Add `"cleanUrls": true` in Vercel settings; add the essay redirects. |
| GitHub Pages     | `npm run build` | `dist/site`   | Clean URLs work; old essay addresses redirect in the browser.        |

Set the custom 404 page to `404.html` if the host asks. Search-engine steps are unchanged: see the original
[README](https://github.com/Tarakram-AscendQE/shron-website/blob/8f366b502f84bbfce020962948ba0cf54261e647/initial-app/README.md),
Step 8.

### Addresses

Pages now have clean addresses: `/programs` instead of `programs.html`, and essays live under `/essays/`
(`/essays/price-of-effort` instead of `essay-price-of-effort.html`). The original addresses still work:
`server.js` moves every old address to its new one with a permanent redirect, keeping any `?…` part. Static
hosts serve `programs.html` at both addresses, and `_redirects` moves the old essay addresses. On any host the
not-found page also forwards an old `.html` address to its new home.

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

The original site is no longer in the working folder. For these checks, unpack it from the first commit with
`git archive 8f366b5 initial-app | tar -x`, and delete it afterwards with `rm -rf initial-app`. Git ignores
that folder, so it cannot be committed again by accident.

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
- **The film has no captions yet.** Captions need the narration script (see the original
  [CONTENT-CHECKLIST.md](https://github.com/Tarakram-AscendQE/shron-website/blob/8f366b502f84bbfce020962948ba0cf54261e647/initial-app/CONTENT-CHECKLIST.md)).
  The film's words are on the page under
  it. Add a `<track>` in `src/components/common/FilmPlayer.tsx` when the script arrives.
- **Testimonials are off**, as before. A note in `src/pages/AboutPage.tsx` describes the section to add.
- **Focus ring color.** Keyboard focus is cobalt, and marigold on ink and cobalt sections, as before; the
  footer keeps cobalt on ink.

## What not to change

- **No third-party scripts, fonts, analytics, or video embeds.** The site is self-contained on purpose: it keeps
  pages fast and keeps the privacy notice ("no tracking") true. If analytics are ever added, update the
  privacy notice first. See the original
  [PRIVACY-APPROACH.md](https://github.com/Tarakram-AscendQE/shron-website/blob/8f366b502f84bbfce020962948ba0cf54261e647/initial-app/PRIVACY-APPROACH.md).
- **Keep the film in `public/media/`** under the same names. The structured data and the download link point at it.

## Other documents

The planning documents from the original package are in the first commit and still apply:
[CONTENT-CHECKLIST.md](https://github.com/Tarakram-AscendQE/shron-website/blob/8f366b502f84bbfce020962948ba0cf54261e647/initial-app/CONTENT-CHECKLIST.md)
(what Madhu still has to supply),
[ESSAY-PLAN.md](https://github.com/Tarakram-AscendQE/shron-website/blob/8f366b502f84bbfce020962948ba0cf54261e647/initial-app/ESSAY-PLAN.md)
(how essays are written and sent), and
[PRIVACY-APPROACH.md](https://github.com/Tarakram-AscendQE/shron-website/blob/8f366b502f84bbfce020962948ba0cf54261e647/initial-app/PRIVACY-APPROACH.md)
(finalizing the privacy notice).
