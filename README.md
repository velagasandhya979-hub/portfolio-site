# V.ABHIRAM — Portfolio

Personal portfolio for **V.ABHIRAM**, Creative Technologist.

Built with **Next.js 16 (App Router, Cache Components)**, **TypeScript**,
**Tailwind CSS v4** and **Motion** (the Framer Motion library).
Design direction: a full-spectrum rainbow palette on a warm neutral base, big
type, colour-blocked sections, and Framer-style interactions (ticker, scroll
card stack, expanding panels, tabs, accordion, custom cursor, text roll).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command         | Description                          |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start the dev server                 |
| `npm run build` | Production build                     |
| `npm start`     | Serve the production build           |
| `npm run lint`  | Run ESLint                           |

> This repo uses a Next.js version with breaking changes. Read the bundled docs
> in `node_modules/next/dist/docs/` before changing Next-specific code
> (see `AGENTS.md`).

## Before you publish — 3 things only you can fill in

1. **Contact details** — `src/lib/site.ts`, the `contact` object. Empty fields
   are hidden; until at least one is set, the Contact page says details are
   being set up. Only put public, professional details there.
2. **Real project facts** — `src/lib/projects.ts`. Each project has optional
   fields (`image`, `status`, `role`, `year`, `liveUrl`, `features`, `stack`).
   The case-study page renders only what is provided and never invents the
   rest. Add a screenshot via `image` and the placeholder artwork is replaced
   automatically. Only add features and technologies that are genuinely true.
3. **Site URL** — set `NEXT_PUBLIC_SITE_URL` (with `https://`) in your hosting
   dashboard **before building**; it is read at build time and drives the
   canonical URLs, sitemap, robots.txt and social previews. See `.env.example`.

Also worth reviewing: the "Capabilities" list and the About page copy
(`src/lib/services.ts`, `src/app/about/page.tsx`) — confirm they say only what
is true for you.

## Structure

```
src/
├── app/
│   ├── layout.tsx                 # fonts, metadata, JSON-LD, nav + footer shell
│   ├── template.tsx               # page-enter fade/rise on every navigation
│   ├── page.tsx                   # home
│   ├── about | services | experiments | contact /page.tsx
│   ├── work/page.tsx              # project index
│   ├── work/[slug]/page.tsx       # case-study template (prerendered per project)
│   ├── not-found.tsx · error.tsx · global-error.tsx
│   ├── robots.ts · sitemap.ts · opengraph-image.tsx · icon.svg
│   └── globals.css                # tokens, band themes, type scale, keyframes
├── proxy.ts                       # real HTTP 404 for unknown /work/<slug>
├── components/
│   ├── site-nav.tsx · site-footer.tsx · logo.tsx
│   ├── home/                      # hero, intro, selected work, services, capabilities, CTA, FAQ
│   ├── work/                      # project card, index, visual, scroll card stack
│   ├── services/                  # switching tabs, process carousel
│   ├── experiments/               # magnetic, tilt, spotlight, drag-to-reorder
│   ├── motion/                    # provider, reveal, scroll-words, parallax, progress, cursor
│   └── ui/                        # band, ticker, text-roll, sticker, accordion, buttons, headers
└── lib/
    ├── site.ts                    # identity, navigation, CONTACT DETAILS
    ├── site-url.ts                # canonical origin (server-only)
    ├── projects.ts                # project data
    └── services.ts                # services, process, capabilities, FAQ
```

## Colour system

The palette is **eight spectrum hues tuned together** (same saturation and
lightness family, so the rainbow looks designed, not loud) on a neutral
paper/ink base. Defined in `src/app/globals.css` under `@theme`:

| Token  | Value     | Text on it | Contrast |
| ------ | --------- | ---------- | -------- |
| red    | `#FF544C` | ink        | 5.9 : 1  |
| orange | `#FF8F31` | ink        | 8.3 : 1  |
| yellow | `#FFD828` | ink        | 13.5 : 1 |
| green  | `#44DC6B` | ink        | 10.5 : 1 |
| cyan   | `#52DDF0` | ink        | 11.6 : 1 |
| blue   | `#1354E6` | paper      | 5.9 : 1  |
| violet | `#7828E1` | paper      | 6.3 : 1  |
| pink   | `#FF73B4` | ink        | 7.5 : 1  |
| paper  | `#FFFAF0` | ink        | 18.1 : 1 |
| ink    | `#14110F` | paper      | 18.1 : 1 |

Why it is built this way:

- **Bands.** A section sets `data-band="yellow"` (or any tone above, plus
  `paper` / `ink`). That defines `--bg --fg --muted --rule --ring`, and the
  `.band`, `.muted`, `.rule` utilities and the focus outline all read those
  variables. Text and focus colours are therefore always correct for the band
  they sit on; never hard-code a text colour per component.
- **Scroll order.** Pages step through the spectrum section by section, and
  the closing call-to-action is violet everywhere, so it reads as one system.
- **Rainbow devices.** `--rainbow` (the 8 hues in order) drives the scroll
  progress bar, the footer edge, and the ticker stars; the footer wordmark walks
  the spectrum letter by letter; the hero backdrop is a soft spectrum mesh
  (`.mesh`); the handloom artwork is a rainbow warp.
- **Contrast was measured**, not guessed: a Playwright audit of every rendered
  text node on every page (desktop and mobile) found no real AA failures. Light
  blue/violet variants (`blue-light`, `violet-light`) exist for text on ink.
- References used for the approach: guidance that rainbow palettes read as
  professional when every hue is tuned together on a neutral base (60/30/10),
  plus current "bold colour" web trends. The hex values themselves are an
  original composition, not copied from any brand.

Typography: **Bricolage Grotesque** (display), **Instrument Sans** (body),
**DM Mono** (labels). Helpers: `display-xl/lg/md`, `lead`, `prose-copy`,
`eyebrow`, `wrap` (page gutter), `.hl` (highlighted headline words).

## Framer-style components

Original implementations of popular Framer component patterns (the marketplace
items are paid third-party products, so no code was copied):

| Pattern                | Where                                      | Built with        |
| ---------------------- | ------------------------------------------ | ----------------- |
| Ticker / marquee       | `ui/ticker.tsx`                            | CSS               |
| Text roll on hover     | `ui/text-roll.tsx`                         | CSS               |
| Stickers               | `ui/sticker.tsx`                           | SVG + CSS         |
| Expanding cards        | `home/services-preview.tsx`                | CSS               |
| Scroll card stack      | `work/stack.tsx`                           | Motion            |
| Scroll-lit text        | `motion/scroll-words.tsx`                  | Motion            |
| Parallax · progress    | `motion/parallax.tsx`, `scroll-progress.tsx` | Motion          |
| Custom cursor          | `motion/cursor.tsx`                        | Motion            |
| Floating pill nav      | `site-nav.tsx`                             | React + Motion    |
| Switching tabs         | `services/service-tabs.tsx`                | React (URL hash)  |
| Accordion / FAQ        | `ui/accordion.tsx`                         | React + CSS       |
| Snap carousel          | `services/process-carousel.tsx`            | CSS scroll-snap   |
| Magnetic · tilt · mask | `experiments/*`                            | Motion            |
| Drag-to-reorder        | `experiments/reorder-list.tsx`             | Motion            |

## Motion

- **Hero and page headers** use CSS keyframes (`.rise`, `.rise-line`), so the
  largest text paints immediately and never waits on JavaScript.
- **Scroll reveals, scroll-lit text, parallax, the card stack, the cursor, the
  menu and the Experiments page** use Motion. `LazyMotion` keeps the initial
  bundle small.
- `prefers-reduced-motion` is respected: the ticker stops, stickers stop
  moving, the cursor is hidden, and scroll-linked effects show their final,
  readable state (handled in CSS, so there is no hydration mismatch).
- Without JavaScript, a `<noscript>` rule forces all animated content visible,
  and the Services page shows its first tab.
- The mobile menu is a real modal dialog: focus moves into it and wraps, the
  page behind is `inert`, Escape closes it and returns focus.

## Security

- **Headers** (`next.config.ts`): CSP (production), HSTS, `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP;
  `X-Powered-By` removed.
- **CSP trade-off:** scripts allow `'unsafe-inline'` because Next.js emits inline
  bootstrap scripts and a nonce-based policy would force every page to render
  per request. The site has no user input, cookies, forms or third-party
  scripts. Revisit this if any of those are added.
- **Input:** the only user-controlled input is the URL path. `/work/<slug>` is
  checked against a fixed allow-list in `src/proxy.ts`; the slug is never
  rendered.
- **Contact values** are validated (strict email pattern, digits-only WhatsApp,
  https-only profile URLs) before becoming links.
- **Dependencies:** `npm audit` reports 0 vulnerabilities (re-run it after any
  install). No secrets are needed or stored; `.env*` is git-ignored except
  `.env.example`.
- After deploying, check the live site: `curl -sI https://<your-domain>/` should
  show the security headers, and plain `http://` should redirect to `https://`.

## Placeholders still to replace

- `src/components/logo.tsx` and `src/app/icon.svg`: provisional mark, not a
  final logo.
- Project preview artwork (`src/components/work/project-visual.tsx`): abstract
  placeholders. Replace with real screenshots via `image` in
  `src/lib/projects.ts`.
