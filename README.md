# V.ABHIRAM — Portfolio

Personal portfolio for **V.ABHIRAM**, Creative Technologist.

Built with **Next.js 16 (App Router)**, **TypeScript** and **Tailwind CSS v4**.
Design direction: graphite and ice-blue, smoked glass, editorial typography.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start the dev server     |
| `npm run build` | Production build         |
| `npm start`     | Serve the production app |
| `npm run lint`  | Run ESLint               |

## Structure

```
src/
├── app/
│   ├── globals.css                 # tokens, base styles, hero choreography
│   ├── layout.tsx                  # fonts, metadata, nav + footer shell
│   ├── page.tsx                    # home
│   ├── about|work|services|experiments|contact/page.tsx
│   └── icon.svg                    # favicon mark
├── components/
│   ├── site-nav.tsx                # floating glass MENU + full-screen menu
│   ├── hero.tsx                    # scroll-driven hero
│   ├── character-illustration.tsx  # layered placeholder artwork
│   ├── logo.tsx                    # provisional chrome mark
│   ├── site-footer.tsx
│   ├── page-placeholder.tsx
│   ├── motion/                     # reveal, parallax, scroll progress
│   ├── home/                       # intro, selected work, services, CTA
│   └── ui/action-link.tsx          # reusable link button
└── lib/
    ├── site.ts                     # identity + navigation
    └── projects.ts                 # the two confirmed projects
```

## Design tokens

Defined in `src/app/globals.css` under `@theme`, so utilities are available
directly: `bg-void`, `bg-graphite`, `text-pearl`, `text-smoke`, `text-ice`,
`border-silver/20`, `font-display`, `font-sans`, `font-mono`.

| Token    | Value     | Role                    |
| -------- | --------- | ----------------------- |
| void     | `#0B0C0F` | Page background         |
| abyss    | `#12141A` | Deep surfaces           |
| graphite | `#252830` | Atmospheric surfaces    |
| smoke    | `#777D88` | Secondary text          |
| silver   | `#C5C8CE` | Borders, highlights     |
| pearl    | `#F3F3F0` | Primary text            |
| ice      | `#8CABC0` | Accent, focus, glow     |

Typography: **Instrument Serif** (display), **Inter** (body/UI),
**JetBrains Mono** (labels and metadata).

## Motion

Three layers, all transform/opacity only and all disabled under
`prefers-reduced-motion`:

1. **Hero choreography** — on `lg+` screens the hero pins and a scroll
   progress value is written to a `--p` CSS variable; CSS drives the
   sequence. Mobile/tablet get a static, fully readable hero.
2. **Scroll reveals** — `components/motion/reveal.tsx` uses an
   IntersectionObserver and CSS transitions. The hidden state is gated on
   `@media (scripting: enabled)`, so content is visible without JavaScript.
3. **Ambient motion** — drifting glow, floating panels, slow orbit, marquee
   band and a scroll progress hairline.

Because the hero writes to a CSS variable rather than React state, scrolling
never re-renders the component tree.

## Placeholders to replace

- `src/components/character-illustration.tsx` — the SVG character is a
  placeholder; pass `src` to swap in final artwork.
- `src/components/logo.tsx` — provisional chrome mark, not a final logo.
- Project previews, case-study copy and contact details are not published yet.
