# Pixel Studios

Website for **Pixel Studios**, a one-person studio:
websites, AI chatbots and automations for small businesses.
Tagline: *Build. Automate. Grow.*

Built with **Next.js 16 (App Router)**, **TypeScript**,
**Tailwind CSS v4** and **Motion** (the Framer Motion library).

The site is built to win clients from a single visit. Every page leads to one
action ("Start a project"), and it shows the things a client checks before
getting in touch:

- **Real work**: screenshots of two live sites (one client project, one demo),
  with links to the live sites and honest case studies.
- **Clear offers**: five services (AI website development, basic and advanced
  AI chatbots, lead collection + data setup, automation) and the website +
  chatbot combo, each with what it includes, and starting prices on the
  services and pricing pages. The home page shows no prices on purpose: it
  leads with the work and the offer.
- **Four projects**: one client site (Sandya Silks) and three demos, always
  labelled as demos (Chandra Estates, Ironvale gym, Lumora Dental).
- **Clear terms**: Terms, Privacy and Refund & Cancellation pages, and a set of
  client documents for running a project (see `documents/README.md`).
- **A working demo** of the chatbot service: the real chatbot on the Chandra
  Estates demo, and a rule-based assistant on this site that answers the
  common questions, contact details included.
- **An easy brief**: a two-minute form that opens in the visitor's own email or
  WhatsApp, already written.

Design: a professional agency layout in **solid colours only**, with no
white, gradients, transparency or shadows: light blue-grey and graphite with
one ember accent (the "Cool Grey" palette, see "Colour system"). There is a
**light and a dark theme**; every section, the hero included, follows the
theme, so the page always reads as one piece. The first screen is the studio's
name drawn by fine flowing pixels beside a 3D laptop, and scrolling plays a 3D
film of what the studio does, on real client screens (see "Motion"). Layout patterns are
taken from Wise, Notion, Linear, Framer, Ueno, Basecamp, Designjoy and Brittany
Chiang's portfolio.

Copy is written in the first person ("I"), because one person does the work.
The studio name is the brand: no personal name appears anywhere on the site,
and it never pretends to be a team.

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
| `npm run chat:check` | Self-check for the site assistant's answers       |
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
   - WhatsApp is written with the country code, the way it should be shown:
     for example `+91 98765 43210`. Links use the digits only.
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

## Deploy on GitHub Pages (turned off)

The site now runs on Vercel: <https://pixel-studios-site.vercel.app>.
GitHub Pages was unpublished and its workflow disabled on 26 December 2026. The
notes below apply only if it is switched on again.

`.github/workflows/deploy-pages.yml` builds the site as static files and
publishes it under the repository's `github.io` address.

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
| `/`             | Particle-name hero, How We Work, selected work, "I can help you with" (every service and the combo, no prices), chatbot demo, FAQ, CTA |
| `/work`         | Both projects with screenshots                                  |
| `/work/[slug]`  | Case study: live-site gallery, what was built, stack            |
| `/services`     | The five services and the combo, How We Work, FAQ               |
| `/pricing`      | Service prices, the combo, maintenance plans, extras, pricing FAQ |
| `/about`        | The one-person studio, how the work is done, the tools          |
| `/contact`      | The project brief form                                          |
| `/terms`        | Terms & Conditions                                              |
| `/privacy`      | Plain-language privacy notice                                   |
| `/refund-policy` | Refund & Cancellation Policy                                   |
| `/experiments`  | Interface experiments (in the main navigation)                  |

The footer's Legal column links the three legal pages.

The old `/work/chandras-estates` address redirects permanently to
`/work/chandra-estates`, and unknown `/work/<slug>` addresses return a real 404.

## Where to change things

| To change…                               | Edit                                          |
| ---------------------------------------- | --------------------------------------------- |
| Studio name, tagline, pitch, navigation, contact | `src/lib/site.ts`                    |
| Prices, combo, plans, extras             | `src/lib/pricing.ts`                          |
| Services, How We Work steps, FAQ         | `src/lib/services.ts`                         |
| Legal pages                              | `src/app/terms`, `src/app/privacy`, `src/app/refund-policy` |
| Client documents                         | `documents/` (see its README)                 |
| Projects and their screenshots           | `src/lib/projects.ts`, `public/work/`         |
| Site assistant answers                   | `src/lib/assistant.ts`                        |
| Colours, themes, type scale, bands       | `src/app/globals.css`                         |
| Logo (mark and lockup)                   | `src/components/logo.tsx`, `src/app/icon.svg` |
| Page titles, descriptions, link previews | each page's `metadata`, `src/lib/metadata.ts` |
| Social-share image                       | `src/app/share-image.png/route.tsx`                 |

`rust/` holds a separate copy of the whole site written in Rust (see its README).
The live site doesn't use it, and a change in one is not a change in the other.

**Prices** (`src/lib/pricing.ts`) are in US dollars. A price with a top end
(a range such as `$180–$900`, or a monthly range) is shown only as where it
starts: "Starting from $180". A fixed monthly fee (Care+, $35/month) and a quote
are shown as they are. The top end stays in the file, so it can be shown again
later. `formatPrice()` and the price tag write every price the same way.

## Brand

- **Mark**: three square pixels breaking away from a slanted "P", redrawn as
  flat vector shapes from the original artwork (`MARK_LETTER_PATH` and
  `MARK_PIXELS_PATH` in `src/components/logo.tsx`). The "P" takes
  `currentColor` (ink in the light theme, paper in the dark one); the three
  pixels are always ember. The original's gradient is dropped to fit the solid palette.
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
│   ├── layout.tsx                 # fonts, theme script, metadata, JSON-LD, nav + footer + assistant
│   ├── template.tsx               # short fade on every navigation
│   ├── page.tsx                   # home
│   ├── about | services | pricing | experiments | contact /page.tsx
│   ├── terms | privacy | refund-policy /page.tsx   # legal pages
│   ├── work/page.tsx              # project list
│   ├── work/[slug]/page.tsx       # case study (prerendered per project)
│   ├── not-found.tsx · error.tsx · global-error.tsx
│   ├── robots.ts · sitemap.ts · manifest.ts · share-image.png/
│   ├── icon.svg · favicon.ico · apple-icon.png
│   └── globals.css                # the palette, light/dark themes, bands, type scale, motion
├── components/
│   ├── site-nav.tsx · site-footer.tsx · logo.tsx · theme-toggle.tsx
│   ├── home/                      # hero + particle-name (canvas), process (How We Work),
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
    ├── assistant.ts               # the site assistant's answers (no AI, no network)
    └── conversation.ts            # its memory, suggestions, budgets and estimates
public/work/                       # real screenshots of the live projects (WebP)
public/icon-*.png                  # manifest icons (generated)
assets/fonts/                      # Instrument Sans for the share image and documents + licence
scripts/make-icons.mjs             # builds every bitmap icon from icon.svg
scripts/docs.mjs                   # builds the client documents (PDF + Word)
scripts/docs-check.mjs             # self-check for the document generator
documents/                         # client document wording, styles, templates (not on the site)
```

## Colour system

**Solid colours only**, defined once in `src/app/globals.css` under `@theme`.
Tailwind's default colours are switched off (`--color-*: initial`), so these
are the only colours any utility class can produce. No pure white anywhere.

| Token | Value     | Light theme                         | Dark theme                     |
| ----- | --------- | ----------------------------------- | ------------------------------ |
| ink   | `#15181C` | Text                                | Page background (graphite)     |
| night | `#1C2025` | –                                   | Alternate sections             |
| paper | `#E1E5EA` | Page background (light blue-grey)   | Text                           |
| mist  | `#D4D9E0` | Alternate sections and cards        | –                              |
| stone | `#4A525D` | Secondary text                      | –                              |
| ash   | `#B6BEC8` | Hairlines                           | Secondary text                 |
| slate | `#323840` | –                                   | Hairlines                      |
| ember | `#FF5024` | Buttons, highlights, logo pixels    | The same, and accent text      |
| clay  | `#CC7240` | Pixel animations only (never text)  | The same                       |

Each theme uses seven of them. This is the "Cool Grey" palette, picked from
eight options: a light blue-grey instead of white for the light theme,
graphite for the dark one, and the same ember as the logo's pixels in both.
Blue-grey is orange's opposite colour, so the ember stands out most. (The
first version came from five reference palettes: Hallway, Endosia, Fathum,
Ontology, Sprezza.)

Measured contrast (WCAG): light: ink on paper 14.1, ink on mist 12.6, stone on
paper 6.3, stone on mist 5.6. Dark: paper on ink 14.1, paper on night 12.9, ash
on ink 9.5, ash on night 8.7, ember on ink 5.5, ember on night 5.0. Both: ink
on ember 5.5.

**Themes.** Light is the default. A script in the `<head>` of `layout.tsx`
sets `data-theme` on `<html>` before the first paint: the visitor's saved
choice, otherwise their system setting, so there's no flash of the wrong theme.
The switch in the header (`theme-toggle.tsx`) flips it and saves the choice in
`localStorage` ("theme"), which the privacy page mentions. Without JavaScript
the site shows the light theme.

Rules:

- **No gradients, no transparency, no shadows, no filters.** (The 3D film is
  the exception: its objects are lit and cast real shadows.) Hover states swap
  one palette colour for another. Depth comes from 1px lines and frames.
- **Bands.** A section sets `data-band="base" | "alt" | "ember"` (use the
  `Section` component): the page background, the alternate one, or the ember
  call-to-action band. Each band takes its text, muted, rule, accent, focus-ring
  and button colours from the theme as CSS variables. A `Section` paints its
  colour on a layer underneath it (`band-section`), so the 3D film can sit
  between the colour and the content.
- **Components use band colours, not palette names**: `text-fg`, `text-muted`,
  `text-accent`, `bg-surface`, `bg-raised` (cards and boxes on a band),
  `border-line`. The only fixed pairing is ink text on an ember fill (5.5:1 in
  both themes).
- **Ember text only in the dark theme.** On paper it is 2.6:1, so in the light
  theme ember is a fill (with ink text on it). Never paper text on ember
  (2.6:1); stone and slate never carry text on a dark surface. Clay never
  carries text.
- **Changing the palette** means editing the `@theme` tokens and the theme
  blocks in `globals.css`, plus the hex values in `icon.svg` (then
  `npm run icons`), `share-image.png/route.tsx`, `global-error.tsx`,
  `manifest.ts` and the `themeColor` in `layout.tsx`. The hero name and the
  3D film read their colours from the bands, so they follow on their own.
  (The favicon and app icons still use the earlier, near-identical ink.)

Typography: **Instrument Sans** for headings and body, **JetBrains Mono** for
small labels and eyebrows (both Open Font License, through `next/font`,
self-hosted at build time). Sizes are fluid
(`clamp()` from a `rem` value plus a little `vw`, so zoom still works);
headings are semibold with tighter tracking the larger they get (−0.02 to
−0.04em), body text is never tracked, and paragraphs stop at about 65
characters. Spacing steps are multiples of 8px. Helpers: `hero-name`,
`title-xl/lg/md`, `lead`, `prose-copy`, `eyebrow`, `wrap` (page column),
`section-y` (vertical rhythm).

## Layout patterns

| Pattern                                  | Where                                      |
| ---------------------------------------- | ------------------------------------------ |
| Sticky top bar + one CTA button          | `site-nav.tsx`                             |
| Full-screen hero: the name in flowing pixels | `home/hero.tsx`, `home/particle-name.tsx` |
| How We Work line that fills as you scroll | `home/process.tsx`                        |
| Project rows with browser + phone frames | `work/project-row.tsx`                     |
| Ruled rows, not boxed cards              | `home/offerings.tsx`                       |
| Service cards aligned row by row         | `pricing/service-cards.tsx` (CSS subgrid)  |
| Two-column FAQ + accordion               | `home/faq.tsx`, `ui/accordion.tsx`         |
| Legal text beside a sticky page list     | `ui/legal-page.tsx`                        |
| Closing CTA band                         | `home/contact-cta.tsx`                     |

## Motion

Deliberately restrained, and nothing waits on JavaScript to become visible.

- **Hero name in pixels** (`home/particle-name.tsx`): one canvas samples the
  real letters of "PIXEL STUDIOS" (same font, size and spacing as the heading)
  and redraws them as fine square pixels, about 48 to the letter height, with a
  little jitter and size variation so the name reads as pixels in motion
  rather than a block on a grid, plus a few loose pixels drifting around it.
  On load a wave runs through the name and the pixels flow out and settle
  back; after that they drift gently, flow around the pointer and turn clay
  and ember where they're pushed hardest, and a softer wave passes every few
  seconds. A click or tap bursts them outward. Solid colours only, read from
  the band, so it follows the theme. The real `<h1>` stays for screen readers
  and search engines, and its letters only hide once the pixels are drawn, so
  without JavaScript the plain name shows. It starts after the page has loaded
  and the browser is idle, pauses off screen or in a hidden tab, runs at 30
  frames a second on touch screens (sleeping between waves) and draws a still
  name with `prefers-reduced-motion`.
- **The 3D film** (`film/`, home page only): a laptop with the studio's mark
  turns, opens on a real client's store, the page lifts apart into its layers,
  a phone flies out, chat replies pop up, an enquiry travels along a line of
  steps, and the camera pulls back on all of it.
  - *Scrolling is the timeline.* A canvas sticks to the screen while the hero
    and six chapters (`film/chapters.tsx`) scroll over it. Nothing takes over
    the scrolling, and the words are ordinary page text.
  - *Directing it:* `film/scene.ts` holds the camera, laptop and phone moves as
    tables of keys. Whole numbers are chapters. `film/models.ts` builds the
    objects in code; the screens are the real screenshots in `public/work`.
  - *Framing:* the camera measures the free space beside (or, on phones, above)
    the text and steps back until everything fits. Words fade with the camera.
  - *Loading:* the opening shot shows at once as a picture (`poster-*.webp`,
    rendered from the scene). The engine (three.js, about 150 KB compressed)
    loads when the browser is idle. Without a graphics chip it waits for the
    first scroll or mouse move. With reduced motion, or without WebGL or
    JavaScript, each chapter shows a still picture instead.
  - Change the laptop, its colours or the first camera key, and the posters
    must be rendered again.
- **Depth on screenshots** (`motion/depth.tsx`): project screens lean back as
  they enter, stand up in the middle of the screen, tip away as they leave and
  turn towards the mouse, with the phone standing in front.
- **Page headers** use a short CSS fade-and-rise.
- **Scroll reveals** (`motion/reveal.tsx`): the server HTML hides nothing.
  After the page loads, only blocks that are still below the fold are hidden,
  and each swings up out of the page once as it scrolls into view. Keyboard focus reveals a
  block at once, and printing shows everything.
- **Links within a page** glide to their place. Back, reload and opening
  another page go straight there (`motion/providers.tsx`).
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

- The visitor picks any number of services (or the combo) and budgets, one
  timeline (as soon as possible, in 1–2 weeks, within a month, in 1–3
  months), then writes a short description (the only required field). "Not
  sure yet" can't be picked together with anything else.
- **Send by email** opens their email app with the brief filled in.
  **Send on WhatsApp** opens WhatsApp with the same text. "Copy the brief" is
  there in case nothing opens.
- The "Get started" buttons link to `/contact?package=<slug>#brief`, which
  adds that service to the choices. Unknown values are ignored.
- The form is server-rendered and hydrated in place, so anything typed before
  the scripts finish loading is kept.

## The site assistant

`src/components/assistant/assistant.tsx`, `src/lib/assistant.ts` (the answers)
and `src/lib/conversation.ts` (the conversation around them). A
"Questions?" button opens a small panel that answers common questions about
contact details, services, prices, timelines, work, process, payments,
refunds, privacy and the studio itself, with buttons to the right page, or
straight to email and WhatsApp.

- **It is not AI**, and it says so. It matches what the visitor typed against
  about 30 topics written from this site's own data (prices from `pricing.ts`,
  contact details from `site.ts`), so an answer never disagrees with the page.
  It makes no network requests and stores nothing.
- **Matching**: shorthand is expanded ("ur" → "your", "ph no" → "phone
  number"), plurals, endings and small typos ("contcat", "pricng") still
  count, and phrases weigh more than single words. Price questions are
  answered by the service they are about ("how much is a chatbot?").
- **Conversation** (`conversation.ts`): it answers up to three questions in one
  message; remembers what is being discussed, so "and how long?" or "what's
  included?" work; suggests a package for a kind of business; checks a budget;
  adds up starting prices, using the combo when it applies; and leaves out
  what the visitor already has or doesn't want.
- **Handover:** once it knows what someone wants, a "WhatsApp this" button
  opens their own WhatsApp with a short summary. They press send themselves.
- Every amount is worked out from `pricing.ts`, so change prices there only.
  Run `npm run chat:check` after changing prices, services or answers.
- **Adding real AI later** needs a small server for the API key (a static site
  can't keep one secret). `converse()` is the one function to replace.
- Questions it can't match get "I'm not sure I understood that", with the
  email address and WhatsApp number, so nobody is left at a dead end.
- **To add an answer**, add a topic to `topics` in `src/lib/assistant.ts`
  with an `id`, its `keywords` and a `reply`. The order matters only for ties.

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
  "Pixel Studios" as the site name) and an `Organization` with the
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

Last full pass: 22 December 2026, after the 3D film; the pages, layout,
contrast, assistant and export checks again on 23 December, after the Ironvale
and Lumora case studies. All on
a production build, in Chromium only (not yet tested in Safari, Firefox or on
a real phone). Everything below passed, in both themes wherever colour matters.

- **Build:** the production build, lint and the type check.
- **Lighthouse**, home page. The test machine has no graphics chip, and there
  the film starts with the first scroll or mouse move, so these scores cover
  the page up to that moment.
  - Mobile: Performance 82–88 (94–96 before any 3D), Largest Contentful Paint
    2.9–3.6 s simulated, layout shift 0. Accessibility, Best Practices and SEO
    100.
  - Desktop: 100 in all four categories.
  - The film's own code takes 1–2 ms a frame on a processor slowed down four
    times (the drawing left out, as a phone's graphics chip does it).
  - Without a graphics chip a frame takes about 20 ms at phone size and 35–50 ms
    at desktop size, after one stall of about 1.5 s when the film starts. If a
    device stays far too slow, the film steps aside for the still pictures.
- **Contrast**, in each theme: 3,008 text nodes on 13 pages at desktop and
  phone widths, 2,249 on the legal pages, and 366 state checks (hover, focus
  rings, the open assistant, the brief form's choices, errors and
  confirmations), all at WCAG AA or better, checked after every scroll reveal
  has run (section colours read from their underlayer).
- **Palette:** every computed colour on every page, section underlayers
  included, is one of the theme's seven tokens, with no white, gradients,
  transparency, shadows or filters, except the film's opening picture.
- **Theme switch** (23 checks): the first paint follows the system setting;
  the switch changes the theme, saves the choice, keeps it after a reload and
  on other pages, works from the keyboard and repaints the pixel name. It is
  hidden without JavaScript.
- **3D film** (17 checks): it stops drawing off screen and starts again, never
  takes clicks, is hidden from screen readers, survives a theme switch and
  leaving the page, and gives way to still pictures with reduced motion,
  without WebGL or JavaScript, and on a device that is too slow. In 280 views
  at seven screen sizes nothing 3D is behind readable text; the closest are the
  laptop's corner at the edge of the pixel name's line, and on a portrait
  tablet one label while it is still fading in.
- **Behaviour** (134 checks): navigation (Experiments included), the mobile
  menu, the FAQ, all links, the assistant, the brief form (including
  `?package=` for every service and the combo) and the no-JavaScript
  fallbacks. The hero has no prices, screenshots or "recent work" line and no
  dot grid; the pixel name animates, screen readers still read "Pixel
  Studios", and reduced motion gets one still frame. 60 more checks cover the
  scroll reveals.
- **Assistant:** 316 test messages reach the right answer, bar one: 139 single
  questions, 57 turns of longer chats, and 120 new messages in four batches.
  The batches were written before it had seen them; on first contact it got
  82%, 80%, 72% and 95% right, and the causes of the misses were fixed. Expect
  real visitors to find gaps too. 61 browser checks cover the panel and the
  brief form, and 16 more the form's hydration.
- **Layout:** no sideways scrolling on any page at 320, 390, 768, 1024 and
  1440 px (65 checks), the legal pages and `?package=` links included (18).
- **GitHub Pages export** (48 checks): built with `GITHUB_PAGES=true` and
  served under `/portfolio-site/` like Pages does: every page, asset and link
  works, the sitemap lists every page once, the theme switch and the pixel
  name work, and no client document is in the export.
- **Metadata:** every page has its own title, description, canonical URL and
  share image; unknown pages return a real 404 titled "Page not found".
- **Client documents:** `npm run docs:check` passes. All 14 Word files pass an
  Office file-format validator, and every template keeps its page count. Page
  layout was checked in PDF and in a LibreOffice render of each Word file (not
  yet in Microsoft Word). Made-up values in hostile shapes (HTML, script tags,
  CSS breakouts) render as plain text, and a test confirmed that no business
  detail leaks into the blank templates.

## Still to do

- **Profile links** (LinkedIn, GitHub, Instagram) are empty (see "Before you
  publish"). The email and the WhatsApp number are set.
- **Legal review** of the Terms, Privacy and Refund pages and the Client
  Service Agreement, including the governing law and jurisdiction
  (`legal.jurisdiction` in `src/lib/site.ts`, and `GOVERNING_LAW` and
  `JURISDICTION` for the documents).
- **Check every price** on the pricing page once more against what you will
  really charge.
- **Trust without a name:** the site shows no personal name, so client
  reviews, a short intro video or a photo on the About page would help.
- **Vercel plan:** the free Hobby plan is for non-commercial use. A site that
  sells services needs the paid plan or another host. A custom domain would
  also look more professional.
- **Test** in Safari, Firefox and Microsoft Word.
