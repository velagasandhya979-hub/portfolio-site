# Pixel Studios

Website for **Pixel Studios**, the one-person studio of **V. Abhiram**:
websites, landing pages and AI chatbots for small businesses.
Tagline: *Build · Automate · Grow*.

Built with **Next.js 16 (App Router)**, **TypeScript**,
**Tailwind CSS v4** and **Motion** (the Framer Motion library).

The site is built to win clients from a single visit. Every page leads to one
action ("Start a project"), and it shows the things a client checks before
getting in touch:

- **Real work**: screenshots of two live sites (one client project, one demo),
  with links to the live sites and honest case studies.
- **Clear prices**: starting prices on the home, services and pricing pages,
  plus what every project includes.
- **A working demo** of the chatbot service: the real chatbot on the Chandra
  Estates demo, and a small rule-based assistant on this site.
- **An easy brief**: a two-minute form that opens in the visitor's own email or
  WhatsApp, already written.

Design: a professional agency layout in **one palette of seven solid colours**,
with no gradients, transparency or shadows. The brand colour is the violet of
the Pixel Studios logo. Layout patterns are taken from Wise, Notion, Linear,
Framer, Ueno, Basecamp, Designjoy and Brittany Chiang's portfolio.

Copy is written in the first person ("I"), because one person does the work.
The studio name is the brand; it never pretends to be a team.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command         | Description                                          |
| --------------- | ---------------------------------------------------- |
| `npm run dev`   | Start the dev server                                 |
| `npm run build` | Production build                                     |
| `npm start`     | Serve the production build                           |
| `npm run lint`  | Run ESLint                                           |
| `npm run icons` | Rebuild the favicon and app icons from `icon.svg`    |

> This repo uses a Next.js version with breaking changes. Read the bundled docs
> in `node_modules/next/dist/docs/` before changing Next-specific code
> (see `AGENTS.md`).

## Before you publish

1. **Contact details** go in the `contact` object in `src/lib/site.ts`.
   - An **email** and/or **WhatsApp number** turns on the brief form's send
     buttons. Until one is set, the form says "The contact details for this
     form are being set up" and shows no send buttons.
   - WhatsApp is digits only, with the country code and no `+`: for example
     `919876543210`.
   - Profile links (LinkedIn, GitHub, Instagram) also appear in the footer and
     in the structured data search engines read.
   - Use public, professional details only. Everything here is visible to
     every visitor.
2. **Prices and promises.**
   - `src/lib/pricing.ts` holds the packages, starting prices, "Every project
     includes" and the extras.
   - `src/lib/services.ts` holds the commitments ("Working together") and the
     FAQ.
   - Promise only what you will really do on every project: two revision
     rounds, hand-over notes, hosting and domain in the client's name, a
     fixed quote before work starts.
3. **Project facts.** Check `src/lib/projects.ts` against the live sites:
   status, features and stack. The case studies say only what was verified
   when they were written.
4. **Site URL.** Set `NEXT_PUBLIC_SITE_URL` (with `https://`) in your hosting
   dashboard **before building**. It is read at build time and drives the
   canonical URLs, sitemap, robots.txt, structured data and social previews.
   See `.env.example`.
5. **Privacy page.** `/privacy` describes exactly what the site does today: no
   cookies, no analytics, a brief that opens in the visitor's own apps. If you
   add analytics, a form that posts to a server or an embedded chatbot, update
   `src/app/privacy/page.tsx` (and its date) first.

## Deploy on GitHub Pages

`.github/workflows/deploy-pages.yml` builds the site as static files and
publishes it to `https://velagasandhya979-hub.github.io/portfolio-site/`.

1. Repo **Settings → Pages → Source: GitHub Actions** (one time).
2. Merge the work into `main`. Every push to `main` deploys; you can also run
   it from the **Actions** tab ("Deploy to GitHub Pages" → Run workflow).

The Pages build (`GITHUB_PAGES=true`) is a static export under `/portfolio-site/`
with trailing-slash URLs. GitHub Pages can't send custom response headers, so
the security headers in `next.config.ts` (CSP, X-Frame-Options and so on) and
the old `/work/chandras-estates` redirect only apply on Vercel or `next start`.

To try the Pages build locally:

```bash
GITHUB_PAGES=true PAGES_BASE_PATH=/portfolio-site npx next build
```

The files land in `out/`.

## Pages

| Route           | What it does                                                    |
| --------------- | --------------------------------------------------------------- |
| `/`             | Hero, selected work, services, chatbot demo, process, pricing, working together, FAQ, CTA |
| `/work`         | Both projects with screenshots                                  |
| `/work/[slug]`  | Case study: live-site gallery, what was built, stack            |
| `/services`     | Landing pages, websites and chatbots, each with its price       |
| `/pricing`      | Packages, extras, pricing FAQ                                   |
| `/about`        | The person behind the studio and how the work is done           |
| `/contact`      | The project brief form                                          |
| `/privacy`      | Plain-language privacy notice (linked from the footer)          |
| `/experiments`  | Motion experiments (linked from the footer only)                |

The old `/work/chandras-estates` address redirects permanently to
`/work/chandra-estates`, and unknown `/work/<slug>` addresses return a real 404.

## Where to change things

| To change…                               | Edit                                          |
| ---------------------------------------- | --------------------------------------------- |
| Studio name, founder, tagline, intro, navigation, contact | `src/lib/site.ts`            |
| Prices, packages, extras                 | `src/lib/pricing.ts`                          |
| Services, process, FAQ, promises         | `src/lib/services.ts`                         |
| Projects and their screenshots           | `src/lib/projects.ts`, `public/work/`         |
| Site assistant answers                   | `src/lib/assistant.ts`                        |
| Colours, type scale, section bands       | `src/app/globals.css`                         |
| Logo (mark and lockup)                   | `src/components/logo.tsx`, `src/app/icon.svg` |
| Page titles, descriptions, link previews | each page's `metadata`, `src/lib/metadata.ts` |
| Social-share image                       | `src/app/share-image.png/route.tsx`                 |

**Pricing switches** (`src/lib/pricing.ts`): set `showPrices: false` to hide
every price at once (each one then reads "Custom quote"). Each package's `from`
value is its starting price in US dollars.

## Brand

- **Mark**: three square pixels breaking away from a slanted "P", redrawn as
  flat vector shapes from the original artwork (`MARK_PATH` in
  `src/components/logo.tsx`). It takes `currentColor`, so it is violet on light
  backgrounds and white on navy. The original's gradient is dropped to fit the
  solid palette.
- **Lockup** (`Logo` in the same file): the mark beside "PIXEL" over "STUDIOS",
  tracked so both lines are exactly the same width, like the original logo.
  Header and footer use it.
- **App icon**: the white mark on a violet rounded tile (`src/app/icon.svg`).
  After changing it, run `npm run icons` to rebuild `favicon.ico`,
  `apple-icon.png` and the manifest icons in `public/`. The mark's path is in
  two files, `logo.tsx` (header, footer, share image) and `icon.svg` (every
  icon): change both together.
- **Founder card**: the "Working together" section shows initials (VA) in a
  violet tile until there is a photo.
- **Share image** (`share-image.png/route.tsx`): drawn at build time in Manrope,
  from static font files in `assets/fonts/` (Open Font License, see
  `assets/fonts/OFL.txt`).

## Structure

```
src/
├── app/
│   ├── layout.tsx                 # fonts, default metadata, JSON-LD, nav + footer + assistant
│   ├── template.tsx               # short fade on every navigation
│   ├── page.tsx                   # home
│   ├── about | services | pricing | experiments | contact | privacy /page.tsx
│   ├── work/page.tsx              # project list
│   ├── work/[slug]/page.tsx       # case study (prerendered per project)
│   ├── not-found.tsx · error.tsx · global-error.tsx
│   ├── robots.ts · sitemap.ts · manifest.ts · share-image.png/
│   ├── icon.svg · favicon.ico · apple-icon.png
│   └── globals.css                # the palette, band themes, type scale, motion
├── components/
│   ├── site-nav.tsx · site-footer.tsx · logo.tsx
│   ├── home/                      # hero, selected work, services, chatbot spotlight,
│   │                              # process, pricing section, why, FAQ, CTA
│   ├── work/                      # project row, screenshot image
│   ├── pricing/                   # package grid, price tag
│   ├── contact/                   # brief form
│   ├── assistant/                 # site assistant panel + "Ask a question" trigger
│   ├── experiments/               # magnetic, tilt, hover reveal, drag-to-reorder
│   ├── motion/                    # Motion provider, scroll reveal
│   └── ui/                        # section, button-link, page-header, accordion,
│                                  # browser-frame, phone-frame, check-list, text-roll
└── lib/
    ├── site.ts                    # identity, navigation, CONTACT DETAILS
    ├── site-url.ts                # canonical origin (server-only)
    ├── metadata.ts                # per-page title, canonical URL and link preview
    ├── pricing.ts                 # packages and prices
    ├── projects.ts                # project data and screenshots
    ├── services.ts                # services, process, commitments, FAQ
    └── assistant.ts               # the site assistant's answers (no AI, no network)
public/work/                       # real screenshots of the two live sites (WebP)
public/icon-*.png                  # manifest icons (generated)
assets/fonts/                      # Manrope for the share image + licence
scripts/make-icons.mjs             # builds every bitmap icon from icon.svg
```

## Colour system

Exactly **seven solid colours**, defined once in `src/app/globals.css` under
`@theme`. Tailwind's default colours are switched off (`--color-*: initial`),
so these are the only colours any utility class can produce.

| Token   | Value     | Role                                      |
| ------- | --------- | ----------------------------------------- |
| navy    | `#0B1B34` | Text, dark sections, footer               |
| violet  | `#6230F6` | Brand (from the logo): buttons, links, accents |
| white   | `#FFFFFF` | Page background                           |
| mist    | `#EEF2F8` | Alternate section background, frames      |
| slate   | `#526078` | Secondary text                            |
| line    | `#D2D9E5` | Hairline borders (never text)             |
| amber   | `#FFB020` | Highlight, on navy only                   |

Measured contrast (WCAG): navy on white 17.2, slate on white 6.4, slate on mist
5.7, violet on white 6.4, violet on mist 5.7, white on violet 6.4, mist on
violet 5.7, white on navy 17.2, amber on navy 9.4, mist on navy 15.3.

Rules:

- **No gradients, no transparency, no shadows, no filters.** Hover states swap
  one palette colour for another. Depth comes from 1px lines and frames.
- **Bands.** A section sets `data-band="white" | "mist" | "navy" | "violet"`
  (use the `Section` component). Each band defines its text, muted, rule,
  accent, focus-ring and button colours as CSS variables, so the right pairing
  is chosen per background, never per component.
- **Pairings to avoid:** white text on amber (1.8:1), slate or violet text on
  navy (2.6–2.7:1), navy or amber on violet (2.7 and 3.5:1). Amber is a fill,
  or text on navy only.
- **Changing the palette** means editing the `@theme` tokens and the
  `[data-band]` blocks in `globals.css`, plus the hex values in `icon.svg`
  (then `npm run icons`), `share-image.png/route.tsx`, `global-error.tsx`,
  `manifest.ts` and the `themeColor` in `layout.tsx`.

Typography: **Manrope** for headings and body (weight and size create the
hierarchy), **DM Mono** for small labels. Helpers: `title-xl/lg/md`, `lead`,
`prose-copy`, `eyebrow`, `wrap` (page column), `section-y` (vertical rhythm).

## Layout patterns

| Pattern                                  | Where                                      |
| ---------------------------------------- | ------------------------------------------ |
| Sticky top bar + one CTA button          | `site-nav.tsx`                             |
| Hero with a real screenshot + phone view | `home/hero.tsx`                            |
| Project rows with browser + phone frames | `work/project-row.tsx`                     |
| Ruled columns, not boxed cards           | `home/services-preview.tsx`, `process.tsx` |
| Pricing cards aligned row by row         | `pricing/package-grid.tsx` (CSS subgrid)   |
| Two-column FAQ + accordion               | `home/faq.tsx`, `ui/accordion.tsx`         |
| Closing CTA band                         | `home/contact-cta.tsx`                     |

## Motion

Deliberately restrained, and nothing waits on JavaScript to become visible.

- **Hero and page headers** use a short CSS fade-and-rise, so the largest text
  paints straight away.
- **Scroll reveals** (`motion/reveal.tsx`): the server HTML hides nothing.
  After the page loads, only blocks that are still below the fold are hidden,
  and each fades in once as it scrolls into view. Keyboard focus reveals a
  block at once, and printing shows everything.
- **Motion** (`LazyMotion`, small bundle) runs the mobile menu, the assistant
  panel and the Experiments page.
- `prefers-reduced-motion` is respected: animations collapse, scroll reveals
  are skipped and the pointer-driven experiments stop moving.
- Without JavaScript, all content shows and the controls that need scripts
  (the assistant and the form's send buttons) are hidden.
- The mobile menu is a real modal dialog: focus moves into it and wraps, the
  page behind is `inert`, Escape closes it and returns focus.

## The brief form

`src/components/contact/brief-form.tsx`. There is no backend: nothing is sent
to or stored on this site.

- The visitor picks a package, budget and timeline, then writes a short
  description (the only required field).
- **Send by email** opens their email app with the brief filled in.
  **Send on WhatsApp** opens WhatsApp with the same text. "Copy the brief" is
  there in case nothing opens.
- The "Get started" buttons link to `/contact?package=<slug>#brief`, which
  selects that package. Unknown values are ignored.
- The form is server-rendered and hydrated in place, so anything typed before
  the scripts finish loading is kept.

## The site assistant

`src/components/assistant/assistant.tsx` and `src/lib/assistant.ts`. A
"Questions?" button opens a small panel that answers common questions about
prices, timelines, work, process, chatbots and the studio itself, with links
to the right page.

- **It is not AI**, and it says so. It matches keywords against a fixed list
  of answers written from this site's own content (prices come straight from
  `pricing.ts`). It makes no network requests and stores nothing.
- Questions it can't match get an honest "Sorry, I can only answer questions
  about this site", with a link to the contact page.
- **To add an answer**, add an entry to `intents` in `src/lib/assistant.ts`
  with an `id`, its `keywords` and a `reply`. Phrases of two or more words
  score higher than single words.

## Search and sharing

- **Titles**: `Page — Pixel Studios`; the home page is
  `Pixel Studios — Websites, Landing Pages & AI Chatbots`.
- **Every page** sets its own description, canonical URL and Open Graph title
  through `pageMetadata()` in `src/lib/metadata.ts`, so a shared link previews
  as that page (with the share image), not as the home page. A page's own
  `openGraph` replaces the layout's whole object in Next.js, which is why the
  helper repeats the image and site name.
- **Structured data** (`layout.tsx`): a `WebSite` (so Google can show
  "Pixel Studios" as the site name) and an `Organization` with the founder,
  slogan, logo and, once filled in, the profile links (`sameAs`).
- `sitemap.xml`, `robots.txt`, a web app manifest (home-screen name and
  icons), `favicon.ico`, an SVG icon and an Apple touch icon.

## Security

- **Headers** (`next.config.ts`): CSP (production), HSTS, `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP;
  `X-Powered-By` removed.
- **CSP trade-off:** scripts allow `'unsafe-inline'` because Next.js emits
  inline bootstrap scripts, and a nonce-based policy would force every page to
  render per request. This is acceptable here because the site has no
  cookies, no logins, no third-party scripts and no server-side form handling.
  The brief form and the assistant run entirely in the browser.
- **Before adding a third-party widget**, such as a hosted chatbot embed,
  update the CSP in `next.config.ts` (`script-src`, `connect-src`,
  `frame-src`) for exactly the hosts it needs, test it on a production build,
  and update the privacy page.
- **Input handling:**
  - `/work/<slug>` is limited to the known slugs (`dynamicParams = false`); anything else is a 404.
  - `?package=` is checked against the package list.
  - Form and assistant inputs have length limits. Brief text is passed through
    `encodeURIComponent` before it goes into a `mailto:` or `wa.me` link.
  - WhatsApp opens with `noopener,noreferrer`.
- **Contact values** are validated (strict email pattern, digits-only
  WhatsApp, https-only profile URLs) before they become links.
- **Dependencies:** `npm audit` reports 0 vulnerabilities (re-run it after any
  install). No secrets are needed or stored; `.env*` is git-ignored except
  `.env.example`.
- After deploying, check the live site: `curl -sI https://<your-domain>/`
  should show the security headers, and plain `http://` should redirect to
  `https://`.

## Verification

Last full pass: 9 December 2026, after the Pixel Studios rebrand, on a
production build, in Chromium only (not yet tested in Safari or Firefox).

- **Lighthouse** (mobile, slow 4G, 4× slower CPU, real throttling) on `/`,
  `/about`, `/pricing` and `/privacy`:
  - Accessibility, Best Practices and SEO: 100 on every page tested.
  - Performance: 95–98.
  - Largest Contentful Paint: 1.6–1.7 s. Layout shift: 0.
- **Contrast:** 1,158 text nodes on 11 pages at desktop and phone widths, all
  at WCAG AA or better. 367 more checks covered hover states, focus rings, the
  open assistant, and the form's error and confirmation messages: all passed.
- **Palette:** every computed colour on every page is one of the seven tokens,
  with no gradients, transparency, shadows or filters.
- **Behaviour:** navigation, the mobile menu, the FAQ, all links, the
  assistant (including questions about the studio), the brief form (with and
  without contact details) and the no-JavaScript fallbacks. Every page at 320,
  390, 768, 1024 and 1440 px with no sideways scrolling.
- **Metadata:** every page has its own title, description, canonical URL and
  share image; unknown pages return a real 404 titled "Page not found".

## Still to do

- **Contact details** are empty (see "Before you publish").
- **A photo** for the founder card and the About page would build more trust
  than initials.
- The Chandra Estates demo is hosted on GitHub Pages, so its address shows the
  GitHub account name. A custom domain or a Vercel deploy would look more
  professional.
