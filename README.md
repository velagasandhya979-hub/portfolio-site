# Portfolio Site

Personal portfolio built with **Next.js 16 (App Router)**, **TypeScript** and **Tailwind CSS v4**.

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

## Where things live

```
src/
├── app/
│   ├── globals.css    # Tailwind import + design tokens (colors, fonts)
│   ├── layout.tsx     # Root layout, fonts, metadata
│   └── page.tsx       # Home page sections
├── components/
│   └── site-header.tsx
└── lib/
    └── data.ts        # Profile, skills and projects content
```

Most content edits happen in `src/lib/data.ts` — the hero, skills list and
project cards all read from there.

## Design tokens

Colors are defined as CSS variables in `src/app/globals.css` and exposed to
Tailwind through `@theme inline`, so utilities like `bg-surface`, `text-muted`
and `text-accent` are available everywhere.
