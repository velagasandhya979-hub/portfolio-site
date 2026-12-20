# Pixel Studios

Website for **Pixel Studios**, the one-person studio of **V. Abhiram**:
websites, AI chatbots and automations for small businesses.
Tagline: *Build. Automate. Grow.*

Built with **Next.js 16 (App Router)**, **TypeScript**,
**Tailwind CSS v4** and **Motion** (the Framer Motion library).

The site is built to win clients from a single visit. Every page leads to one
action ("Start a project"), and it shows the things a client checks before
getting in touch:

- **Real work**: screenshots of two live sites (one client project, one demo),
  with links to the live sites and honest case studies.
- **Clear offers**: four services (AI website development, basic and advanced
  AI chatbots, automation) and the website + chatbot combo, each with what it
  includes, and starting prices on the services and pricing pages. The home
  page shows no prices on purpose: it leads with the work and the offer.
- **Clear terms**: Terms, Privacy and Refund & Cancellation pages, and a set of
  client documents for running a project (see `documents/README.md`).
- **A working demo** of the chatbot service: the real chatbot on the Chandra
  Estates demo, and a small rule-based assistant on this site.
- **An easy brief**: a two-minute form that opens in the visitor's own email or
  WhatsApp, already written.

Design: a professional agency layout in **one palette of seven solid colours**,
with no gradients, transparency or shadows: warm ink and paper with one ember
accent, picked from reference palettes (see "Colour system"). The first screen
is a live pixel field that draws the Pixel Studios mark and reacts to the
pointer. Layout patterns are taken from Wise, Notion, Linear, Framer, Ueno,
Basecamp, Designjoy and Brittany Chiang's portfolio.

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
| `npm run docs`  | Make client documents (see `documents/README.md`)    |
| `npm run docs:check` | Self-check for the document generator          |

> This repo uses a Next.js version with breaking changes. Read the bundled docs
> in `node_modules/next/dist/docs/` before changing Next-specific code
> (see `AGENTS.md`).

## Before you publish

1. **Contact details** go in the `contact` object in `src/lib/site.ts`. The
   business email and the WhatsApp number are set; the profile links are still
   empty.
   - An **email** and/or **WhatsApp number** turns on the brief form's send
     buttons. If both were empty, the form would say "The contact details for
     this form are being set up" and show no send buttons.
   - WhatsApp is digits only, with the country code and no `+`: for example
     `919876543210`.
   - The client documents use the same email and WhatsApp number, so they
     change in one place.
   - Profile links (LinkedIn, GitHub, Instagram) also appear in the footer and
     in the structured data search engines read.
   - Use public, professional details only. Everything here is visible to
     every visitor.
2. **Prices and promises.**
   - `src/lib/pricing.ts` holds every price: the services, the combo, the
     maintenance plans, the extras and the extra revision round. The site, the
     assistant and the client documents all read it.
   - `src/lib/services.ts` holds the services, the How We Work steps and the FAQ.
   - Promise only what you will really do on every project: the revisions each
     service includes, the free month of website maintenance, and a written
     quote before work starts.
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
   `src/app/privacy/page.tsx` (and its date) first. There is no cookie policy
   because there are no cookies; add one if that changes.
6. **Legal review.** The Terms, Privacy and Refund & Cancellation pages and the
   Client Service Agreement are templates, not legal advice. Have them reviewed
   by a qualified professional, such as a lawyer, before you rely on them.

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
| `/`             | Live hero, How We Work, selected work, "I can help you with" (every service and the combo, no prices), chatbot demo, FAQ, CTA |
| `/work`         | Both projects with screenshots                                  |
| `/work/[slug]`  | Case study: live-site gallery, what was built, stack            |
| `/services`     | The four services and the combo, How We Work, FAQ               |
| `/pricing`      | Service prices, the combo, maintenance plans, extras, pricing FAQ |
| `/about`        | The person behind the studio and how the work is done           |
| `/contact`      | The project brief form                                          |
| `/terms`        | Terms & Conditions                                              |
| `/privacy`      | Plain-language privacy notice                                   |
| `/refund-policy` | Refund & Cancellation Policy                                   |
| `/experiments`  | Motion experiments (linked from the footer only)                |

The footer's Legal column links the three legal pages.

The old `/work/chandras-estates` address redirects permanently to
`/work/chandra-estates`, and unknown `/work/<slug>` addresses return a real 404.

## Where to change things

| To change…                               | Edit                                          |
| ---------------------------------------- | --------------------------------------------- |
| Studio name, founder, tagline, intro, navigation, contact | `src/lib/site.ts`            |
| Prices, combo, plans, extras             | `src/lib/pricing.ts`                          |
| Services, How We Work steps, FAQ         | `src/lib/services.ts`                         |
| Legal pages                              | `src/app/terms`, `src/app/privacy`, `src/app/refund-policy` |
| Client documents                         | `documents/` (see its README)                 |
| Projects and their screenshots           | `src/lib/projects.ts`, `public/work/`         |
| Site assistant answers                   | `src/lib/assistant.ts`                        |
| Colours, type scale, section bands       | `src/app/globals.css`                         |
| Logo (mark and lockup)                   | `src/components/logo.tsx`, `src/app/icon.svg` |
| Page titles, descriptions, link previews | each page's `metadata`, `src/lib/metadata.ts` |
| Social-share image                       | `src/app/share-image.png/route.tsx`                 |

**Prices** (`src/lib/pricing.ts`) are in US dollars. A price with a top end
(a range such as `$180–$900`, or a monthly range) is shown only as where it
starts: "Starting from $180". A fixed monthly fee (Care+, $35/month) and a quote
are shown as they are. The top end stays in the file, so it can be shown again
later. `formatPrice()` and the price tag write every price the same way.

## Brand

- **Mark**: three square pixels breaking away from a slanted "P", redrawn as
  flat vector shapes from the original artwork (`MARK_LETTER_PATH` and
  `MARK_PIXELS_PATH` in `src/components/logo.tsx`). The "P" takes
  `currentColor` (ink on light backgrounds, paper on ink); the three pixels are
  always ember. The original's gradient is dropped to fit the solid palette.
- **Lockup** (`Logo` in the same file): the mark beside "PIXEL" over "STUDIOS",
  tracked so both lines are exactly the same width, like the original logo.
  Header and footer use it.
- **App icon**: the paper "P" with ember pixels on an ink rounded tile
  (`src/app/icon.svg`).
  After changing it, run `npm run icons` to rebuild `favicon.ico`,
  `apple-icon.png` and the manifest icons in `public/`. The mark's path is in
  two files, `logo.tsx` (header, footer, share image) and `icon.svg` (every
  icon): change both together.
- **Share image** (`share-image.png/route.tsx`): drawn at build time in
  Instrument Sans, from static font files in `assets/fonts/` (Open Font
  License, see `assets/fonts/OFL.txt`). The client documents use the same files.

## Structure

```
src/
├── app/
│   ├── layout.tsx                 # fonts, default metadata, JSON-LD, nav + footer + assistant
│   ├── template.tsx               # short fade on every navigation
│   ├── page.tsx                   # home
│   ├── about | services | pricing | experiments | contact /page.tsx
│   ├── terms | privacy | refund-policy /page.tsx   # legal pages
│   ├── work/page.tsx              # project list
│   ├── work/[slug]/page.tsx       # case study (prerendered per project)
│   ├── not-found.tsx · error.tsx · global-error.tsx
│   ├── robots.ts · sitemap.ts · manifest.ts · share-image.png/
│   ├── icon.svg · favicon.ico · apple-icon.png
│   └── globals.css                # the palette, band themes, type scale, motion
├── components/
│   ├── site-nav.tsx · site-footer.tsx · logo.tsx
│   ├── home/                      # hero + pixel-field (canvas), process (How We Work),
│   │                              # selected work, offerings, chatbot spotlight, FAQ, CTA
│   ├── work/                      # project row, screenshot image
│   ├── pricing/                   # service cards, combo offer, plans, price tag
│   ├── contact/                   # brief form
│   ├── assistant/                 # site assistant panel + "Ask a question" trigger
│   ├── experiments/               # magnetic, tilt, hover reveal, drag-to-reorder
│   ├── motion/                    # Motion provider, scroll reveal
│   └── ui/                        # section, button-link, page-header, accordion, legal-page,
│                                  # browser-frame, phone-frame, check-list, text-roll
└── lib/
    ├── site.ts                    # identity, navigation, CONTACT DETAILS
    ├── site-url.ts                # canonical origin (server-only)
    ├── metadata.ts                # per-page title, canonical URL and link preview
    ├── pricing.ts                 # every price (site, assistant and documents)
    ├── projects.ts                # project data and screenshots
    ├── services.ts                # services, How We Work steps, FAQ
    └── assistant.ts               # the site assistant's answers (no AI, no network)
public/work/                       # real screenshots of the two live sites (WebP)
public/icon-*.png                  # manifest icons (generated)
assets/fonts/                      # Instrument Sans for the share image and documents + licence
scripts/make-icons.mjs             # builds every bitmap icon from icon.svg
scripts/docs.mjs                   # builds the client documents (PDF + Word)
scripts/docs-check.mjs             # self-check for the document generator
documents/                         # client document wording, styles, templates (not on the site)
```

## Colour system

Exactly **seven solid colours**, defined once in `src/app/globals.css` under
`@theme`. Tailwind's default colours are switched off (`--color-*: initial`),
so these are the only colours any utility class can produce.

| Token | Value     | Role                                                  | From      |
| ----- | --------- | ----------------------------------------------------- | --------- |
| ink   | `#262422` | Text, dark sections, header, footer                   | Endosia   |
| paper | `#FCFCF5` | Page background, text on ink                          | Hallway   |
| sand  | `#F4F3EF` | Alternate section background, frames                  | Endosia   |
| stone | `#6D6D6D` | Secondary text on paper and sand                      | Hallway   |
| ash   | `#D6D2C8` | Hairlines; secondary text on ink                      | derived   |
| ember | `#FF5024` | Accent: buttons, highlights, the logo's pixels        | Endosia   |
| clay  | `#CC7240` | The hero animation's warm trail only (never text)     | Endosia   |

The palette comes from five reference palettes (Hallway, Endosia, Fathum,
Ontology, Sprezza): Endosia's ink, ember, clay and sand with Hallway's paper
and stone. Ash is a warm light grey that sits between them.

Measured contrast (WCAG): ink on paper 15.0, ink on sand 13.9, stone on paper
5.0, stone on sand 4.7, paper on ink 15.0, ash on ink 10.3, ember on ink 4.7,
ink on ember 4.7.

Rules:

- **No gradients, no transparency, no shadows, no filters.** Hover states swap
  one palette colour for another. Depth comes from 1px lines and frames.
- **Bands.** A section sets `data-band="paper" | "sand" | "ink" | "ember"`
  (use the `Section` component). Each band defines its text, muted, rule,
  accent, focus-ring and button colours as CSS variables, so the right pairing
  is chosen per background, never per component.
- **Ember is a fill, or text on ink.** Never ember text on paper or sand (3.2
  and 2.9:1), never paper text on ember (3.2:1): buttons are ember with ink
  text. Stone is never text on ink (3.0:1); ash takes that job. Clay never
  carries text.
- **Changing the palette** means editing the `@theme` tokens and the
  `[data-band]` blocks in `globals.css`, plus the hex values in `icon.svg`
  (then `npm run icons`), `share-image.png/route.tsx`, `global-error.tsx`,
  `manifest.ts`, `home/pixel-field.tsx` and the `themeColor` in `layout.tsx`.

Typography: **Instrument Sans** for headings and body, **JetBrains Mono** for
small labels and eyebrows (both Open Font License, through `next/font`,
self-hosted at build time). Sizes are fluid
(`clamp()` from a `rem` value plus a little `vw`, so zoom still works);
headings are semibold with tighter tracking the larger they get (−0.02 to
−0.04em), body text is never tracked, and paragraphs stop at about 65
characters. Spacing steps are multiples of 8px. Helpers: `title-display`,
`title-xl/lg/md`, `lead`, `prose-copy`, `eyebrow`, `wrap` (page column),
`section-y` (vertical rhythm).

## Layout patterns

| Pattern                                  | Where                                      |
| ---------------------------------------- | ------------------------------------------ |
| Sticky top bar + one CTA button          | `site-nav.tsx`                             |
| Full-screen hero with a live pixel field | `home/hero.tsx`, `home/pixel-field.tsx`    |
| How We Work line that fills as you scroll | `home/process.tsx`                        |
| Project rows with browser + phone frames | `work/project-row.tsx`                     |
| Ruled rows, not boxed cards              | `home/offerings.tsx`                       |
| Service cards aligned row by row         | `pricing/service-cards.tsx` (CSS subgrid)  |
| Two-column FAQ + accordion               | `home/faq.tsx`, `ui/accordion.tsx`         |
| Legal text beside a sticky page list     | `ui/legal-page.tsx`                        |
| Closing CTA band                         | `home/contact-cta.tsx`                     |

## Motion

Deliberately restrained, and nothing waits on JavaScript to become visible.

- **Hero pixel field** (`home/pixel-field.tsx`): a canvas grid of solid
  palette squares that grow and shrink (no fades). On load the "P" of the logo
  assembles from pixels; the pointer leaves a warm trail, a click or tap sends
  out a ring, and a few sparks come and go. The text sits on quiet zones the
  field keeps clear. It pauses when the hero is off screen or the tab is
  hidden, runs at 30 frames a second on touch screens, and draws one still
  frame with `prefers-reduced-motion`. It is decorative and hidden from screen
  readers.
- **Hero headline**: each word rises out of its own mask (CSS only, so it
  never waits for JavaScript). Page headers use a short CSS fade-and-rise.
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

- The visitor picks a service (or the combo), budget and timeline, then
  writes a short description (the only required field).
- **Send by email** opens their email app with the brief filled in.
  **Send on WhatsApp** opens WhatsApp with the same text. "Copy the brief" is
  there in case nothing opens.
- The "Get started" buttons link to `/contact?package=<slug>#brief`, which
  selects that service. Unknown values are ignored.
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

## Client documents

`documents/` holds seven documents for running a project, from "Thank you for
connecting" to the maintenance policy. Each comes as PDF and Word. They are
not part of the website and never go in `public/`. Blank templates are in
`documents/templates/`. `npm run docs` makes a filled-in set for one client
from a details file that git ignores. Prices come from `src/lib/pricing.ts`,
so a document never quotes a different price from the site. How to use it,
the privacy rules and the legal note are in
[`documents/README.md`](documents/README.md).

## Search and sharing

- **Titles**: `Page — Pixel Studios`; the home page is
  `Pixel Studios — Build. Automate. Grow.`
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
  - `?package=` is checked against the list of services and the combo.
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

Last full pass: 11 December 2026, after the new pricing, legal pages, client
documents and typography, on a production build, in Chromium only (not yet
tested in Safari or Firefox).

Re-checked on 20 December 2026, after the business email was set, a website's
included revisions were reworded to "3 revisions", Basic Chatbot Maintenance
became $15–$25/month and the refund wording was made clearer: the production
build, lint, the type check, the document self-check, all 14 Word files in the
Office format validator, 122 behaviour checks, 54 assistant and brief-form
checks (including the real "Send by email" flow), 16 form-hydration checks, 50
scroll-reveal checks, no sideways scrolling on every page at five widths, the
palette audit, contrast (2,395 text nodes on 11 pages, the Terms and Refund
pages, and 347 state checks including the form's error and confirmation
messages) and the GitHub Pages export (40 checks). All passed. Lighthouse was
not re-run, so the scores below are from 11 December.

- **Lighthouse**, mobile:
  - DevTools throttling (slow 4G, 4× slower CPU), three runs each: `/`
    Performance 94–96, Largest Contentful Paint 1.8 s; `/pricing` 96–97,
    1.9 s. Layout shift 0. (9 December: 1.7 s and 1.6 s. The larger body text
    makes the intro paragraph, which fades in, the largest element now.)
  - Simulated throttling (what PageSpeed Insights uses): `/`, `/pricing`,
    `/contact`, `/services` and `/terms` score 94–97 for Performance and 100
    for Accessibility, Best Practices and SEO. Largest Contentful Paint
    2.6–3.1 s (`/` was 3.3 s on 9 December). Layout shift 0.
  - Desktop `/`: 100 in all four categories.
- **Contrast:** 2,383 text nodes on 11 pages at desktop and phone widths, and
  294 more on the two new legal pages, all at WCAG AA or better (checked after
  every scroll reveal has run). 334 more checks covered hover states, focus
  rings, the open assistant and the brief form's choices: all passed.
- **Palette:** every computed colour on every page is one of the seven tokens,
  with no gradients, transparency, shadows or filters.
- **Behaviour:** navigation, the mobile menu, the FAQ, all links, the
  assistant, the brief form (including `?package=` for every service and the
  combo) and the no-JavaScript fallbacks. Every page at 320, 390, 768, 1024
  and 1440 px with no sideways scrolling.
- **Home page:** sections in order (hero, How We Work, work, services,
  chatbot, FAQ, CTA); no prices in the hero or in "I can help you with"; the
  hero canvas animates, and stands still with reduced motion.
- **GitHub Pages export:** built with `GITHUB_PAGES=true` and served under
  `/portfolio-site/` like Pages does: every page, asset and link works, the
  sitemap lists the legal pages, and no client document is in the export.
- **Metadata:** every page has its own title, description, canonical URL and
  share image; unknown pages return a real 404 titled "Page not found".
- **Client documents:** `npm run docs:check` passes. Every Word file passes an
  Office file-format validator. Page layout was checked in PDF and in a
  LibreOffice render of each Word file (not yet in Microsoft Word). Made-up
  values in hostile shapes (HTML, script tags, CSS breakouts) render as plain
  text, and a test confirmed that no business detail leaks into the blank
  templates.

## Still to do

- **Profile links** (LinkedIn, GitHub, Instagram) are empty (see "Before you
  publish"). The email and the WhatsApp number are set.
- **Legal review** of the Terms, Privacy and Refund pages and the Client
  Service Agreement, including the governing law and jurisdiction
  (`legal.jurisdiction` in `src/lib/site.ts`, and `GOVERNING_LAW` and
  `JURISDICTION` for the documents).
- **Check every price** on the pricing page once more against what you will
  really charge.
- **A photo** on the About page would build more trust.
- The Chandra Estates demo is hosted on GitHub Pages, so its address shows the
  GitHub account name. A custom domain or a Vercel deploy would look more
  professional.
- **Test** in Safari, Firefox and Microsoft Word.
