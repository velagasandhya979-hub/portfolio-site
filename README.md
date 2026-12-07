# V.ABHIRAM — Portfolio

Personal portfolio for **V.ABHIRAM**, Creative Technologist.

Built with **Next.js 16 (App Router, Cache Components)**, **TypeScript**,
**Tailwind CSS v4** and **Motion** (the Framer Motion library).
Design direction: a deliberately small, professional palette (indigo + coral +
navy on warm paper, with soft tints), big type, colour-blocked sections, and
Framer-style interactions (ticker, scroll card stack, expanding panels, tabs,
accordion, custom cursor, text roll).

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

A small palette, built the way professional brand systems are: roughly **60%
neutral, 30% brand colour, 10% accent**. Defined in `src/app/globals.css`
under `@theme`:

| Role      | Token         | Value     | Text on it | Contrast |
| --------- | ------------- | --------- | ---------- | -------- |
| Neutral   | paper         | `#FAF8F3` | ink        | 17.2 : 1 |
| Neutral   | ink (navy)    | `#0E1230` | paper      | 17.2 : 1 |
| Brand     | indigo        | `#4B3FEF` | paper      | 6.1 : 1  |
| Accent    | coral         | `#FF5B3F` | ink        | 5.9 : 1  |
| Highlight | sun           | `#FFC83D` | ink        | 11.8 : 1 |
| Tint      | lilac         | `#E5E2FF` | ink        | 14.5 : 1 |
| Tint      | peach         | `#FFE3D6` | ink        | 15.0 : 1 |

`indigo-light` (`#A39DFF`) is used for shapes and text on the dark navy band.

Rules that keep it looking professional:

- **Bands.** A section sets `data-band="indigo"` (or `paper`, `ink`, `coral`,
  `sun`, `lilac`, `peach`). That defines `--bg --fg --muted --rule --ring`, and
  the `.band`, `.muted`, `.rule` utilities and the focus outline all read those
  variables, so text and focus colours are always correct for the band they sit
  on. Never hard-code a text colour per component.
- **Coral is a fill colour.** It is only 2.9 : 1 on paper, so use it as a
  background (with ink text), never as small text on paper.
- **Each page has an identity colour** (About indigo, Work coral, Services sun,
  Experiments lilac, Contact peach); every closing call to action is coral.
- **Contrast was measured**, not guessed: a Playwright audit of every rendered
  text node on every page (desktop and mobile) found no real AA failures.
- **Swapping the palette** only means editing the `@theme` tokens and the
  `[data-band]` blocks in `globals.css`, plus the hex values in the logo, icon,
  share image and project art (`src/components/work/project-visual.tsx`).
- References used: Stripe (navy + indigo), Airbnb (coral-red accent), and 2026
  web-design guidance that favours warm off-white bases, one deep brand colour
  and one hot accent. The values are an original composition, not a copy of any
  brand.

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
