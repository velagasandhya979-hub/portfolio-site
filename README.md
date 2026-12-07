# V.ABHIRAM — Portfolio

Personal portfolio for **V.ABHIRAM**, Creative Technologist.

Built with **Next.js 16 (App Router, Cache Components)**, **TypeScript**,
**Tailwind CSS v4** and **Motion** (the Framer Motion library).
Design direction: graphite and ice-blue, editorial typography, open layouts
with hairlines instead of boxes.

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
│   ├── page.tsx                   # home
│   ├── about | services | experiments | contact /page.tsx
│   ├── work/page.tsx              # project index
│   ├── work/[slug]/page.tsx       # case-study template (prerendered per project)
│   ├── not-found.tsx · error.tsx · global-error.tsx
│   ├── robots.ts · sitemap.ts · opengraph-image.tsx
│   └── globals.css                # design tokens + type scale + CSS entrances
├── proxy.ts                       # real HTTP 404 for unknown /work/<slug>
├── components/
│   ├── site-nav.tsx · site-footer.tsx · logo.tsx · character-illustration.tsx
│   ├── home/                      # hero, intro, marquee, work, services, capabilities, CTA
│   ├── work/                      # project row + project visual
│   ├── experiments/               # magnetic button, tilt panel, drag-to-reorder
│   ├── motion/                    # provider, reveal, scroll-words, parallax, progress
│   └── ui/                        # action-link, section-label, page-header
└── lib/
    ├── site.ts                    # identity, navigation, CONTACT DETAILS
    ├── site-url.ts                # canonical origin (server-only)
    ├── projects.ts                # project data
    └── services.ts                # services, process, capabilities
```

## Design tokens

Defined in `src/app/globals.css` under `@theme`:

| Token    | Value     | Role                                   |
| -------- | --------- | -------------------------------------- |
| void     | `#0B0C0F` | Page background                        |
| abyss    | `#12141A` | Deep surfaces                          |
| graphite | `#252830` | Atmospheric surfaces                   |
| smoke    | `#777D88` | Small metadata only                    |
| mist     | `#A4A9B2` | Body copy (added for readability)      |
| silver   | `#C5C8CE` | Borders, highlights                    |
| pearl    | `#F3F3F0` | Primary text                           |
| ice      | `#8CABC0` | Accent, focus, glow                    |

Typography: **Instrument Serif** (display), **Inter** (body/UI),
**JetBrains Mono** (labels). Type helpers: `display-xl/lg/md`, `prose-copy`,
`eyebrow`, `wrap` (page gutter).

## Motion

- **Hero and page headers** use CSS keyframes (`.rise`, `.rise-line`), so the
  largest text paints immediately and never waits on JavaScript.
- **Scroll reveals, scroll-lit text, parallax, the menu and the Experiments
  page** use Motion. `LazyMotion` keeps the initial bundle small.
- `prefers-reduced-motion` is respected: Motion skips transforms, and the
  scroll-linked effects fall back to their final readable state in CSS.
- Without JavaScript, a `<noscript>` rule forces all animated content visible.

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

- `src/components/character-illustration.tsx` — placeholder SVG character;
  pass `src` to use final artwork.
- `src/components/logo.tsx` — provisional mark, not a final logo.
- Project preview artwork — replace with real screenshots via `image` in
  `src/lib/projects.ts`.
