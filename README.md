# V.ABHIRAM — Portfolio

Personal portfolio for **V.ABHIRAM**, Creative Technologist.

Built with **Next.js 16 (App Router, Cache Components)**, **TypeScript**,
**Tailwind CSS v4** and **Motion** (the Framer Motion library).
Design direction: a conventional, professional agency layout (sticky top bar,
hero with a product-style mockup, services, work, process, FAQ, closing call to
action) in **one palette of seven solid colours**: no gradients, no
transparency, no shadows. Layout patterns were taken from Wise, Notion, Linear,
Framer, Ueno, Basecamp and Brittany Chiang's portfolio.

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
│   ├── template.tsx               # short fade on every navigation
│   ├── page.tsx                   # home
│   ├── about | services | experiments | contact /page.tsx
│   ├── work/page.tsx              # project list
│   ├── work/[slug]/page.tsx       # case-study template (prerendered per project)
│   ├── not-found.tsx · error.tsx · global-error.tsx
│   ├── robots.ts · sitemap.ts · opengraph-image.tsx · icon.svg
│   └── globals.css                # the palette, band themes, type scale
├── proxy.ts                       # real HTTP 404 for unknown /work/<slug>
├── components/
│   ├── site-nav.tsx · site-footer.tsx · logo.tsx
│   ├── home/                      # hero, services, selected work, process, FAQ, CTA, capabilities
│   ├── work/                      # project row, project visual (placeholder art)
│   ├── experiments/               # magnetic, tilt, hover reveal, drag-to-reorder
│   ├── motion/                    # provider, reveal
│   └── ui/                        # section, button-link, page-header, accordion,
│                                  # browser-frame, site-mockup, text-roll
└── lib/
    ├── site.ts                    # identity, navigation, CONTACT DETAILS
    ├── site-url.ts                # canonical origin (server-only)
    ├── projects.ts                # project data
    └── services.ts                # services, process, capabilities, FAQ
```

## Colour system

Exactly **seven solid colours**, defined once in `src/app/globals.css` under
`@theme`. Tailwind's default colours are switched off (`--color-*: initial`),
so these are the only colours any utility class can produce.

| Token   | Value     | Role                                      |
| ------- | --------- | ----------------------------------------- |
| navy    | `#0B1B34` | Text, dark sections, footer               |
| blue    | `#1F4FDB` | Brand: buttons, links, small accents      |
| white   | `#FFFFFF` | Page background                           |
| mist    | `#EEF2F8` | Alternate section background, mockups     |
| slate   | `#526078` | Secondary text                            |
| line    | `#D2D9E5` | Hairline borders (never text)             |
| amber   | `#FFB020` | Highlight on navy (and the logo dot)      |

Measured contrast (WCAG): navy on white 17.2, slate on white 6.4, slate on mist
5.7, blue on white 6.6, blue on mist 5.8, white on blue 6.6, white on navy 17.2,
amber on navy 9.4, mist on navy 15.3, mist on blue 5.8.

Rules:

- **No gradients, no transparency, no shadows, no filters.** Hover states swap
  one palette colour for another. Depth comes from flat offset blocks and
  1px lines.
- **Bands.** A section sets `data-band="white" | "mist" | "navy" | "blue"`
  (use the `Section` component). Each band defines its text, muted, rule,
  accent, focus-ring and button colours as CSS variables, so the right pairing
  is chosen per background, never per component.
- **Pairings to avoid:** white text on amber (1.8:1), slate or blue text on
  navy (2.6-2.7:1). Amber is a fill, or text on navy only.
- **Verified in the rendered site:** a browser audit collected every computed
  colour, gradient, shadow and filter on every page at desktop and mobile
  widths: all seven colours appear and nothing else does. A second audit of
  640 text nodes found none below WCAG AA.
- **Changing the palette** means editing the `@theme` tokens and the
  `[data-band]` blocks in `globals.css`, plus the hex values in `logo.tsx`,
  `icon.svg`, `opengraph-image.tsx`, `global-error.tsx` and
  `work/project-visual.tsx`.

Typography: **Manrope** for headings and body (weight and size create the
hierarchy), **DM Mono** for small labels. Helpers: `title-xl/lg/md`, `lead`,
`prose-copy`, `eyebrow`, `wrap` (page column), `section-y` (vertical rhythm).

## Layout patterns

| Pattern                         | Where                                  |
| ------------------------------- | -------------------------------------- |
| Sticky top bar + one CTA button | `site-nav.tsx`                         |
| Hero + mockup (labelled as illustrative) | `home/hero.tsx`, `ui/site-mockup.tsx` |
| Ruled columns, not boxed cards  | `home/services-preview.tsx`, `process.tsx` |
| Project rows, alternating sides | `work/project-row.tsx`                 |
| Browser-window frame for visuals | `ui/browser-frame.tsx`                |
| Two-column FAQ + accordion      | `home/faq.tsx`, `ui/accordion.tsx`     |
| Closing CTA band                | `home/contact-cta.tsx`                 |

## Motion

Deliberately restrained.

- **Hero and page headers** use a short CSS fade-and-rise, so the largest text
  paints immediately and never waits on JavaScript.
- **Scroll reveals** (a 16px fade-up, once), the mobile menu and the
  Experiments page use Motion. `LazyMotion` keeps the initial bundle small.
- `prefers-reduced-motion` is respected: transitions and animations collapse
  and the pointer-driven experiments stop moving (handled in CSS).
- Without JavaScript, a `<noscript>` rule forces all animated content visible.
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
- The hero mockup (`src/components/ui/site-mockup.tsx`) is generic artwork
  labelled "Illustrative layout, not a client project".
- Project preview artwork (`src/components/work/project-visual.tsx`): abstract
  placeholders. Replace with real screenshots via `image` in
  `src/lib/projects.ts`.
