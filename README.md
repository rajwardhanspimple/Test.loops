# Apple Co. — Flagship Landing Page (`apple-co-landing`)

Editorial landing page foundation built with **Vite**, **React**, and **TypeScript**, featuring a semantic Light/Obsidian CSS design system, accessible navigation shell, instant-LCP architectural hero, and strict CI bundle budgets.

> **Attribution:** Independent concept showcase for Apple Co. Not affiliated with Apple Inc.

## Quick Start

```bash
npm ci
npm run dev
```

## Quality Gates & Scripts

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint with TypeScript strict rules, React Hooks, and `jsx-a11y` |
| `npm run typecheck` | Run strict TypeScript project checks (`tsc -b --noEmit`) |
| `npm test` | Run Vitest + React Testing Library unit and accessibility suites |
| `npm run build` | Typecheck and build production static assets into `dist/` |
| `npm run check-bundle` | Verify gzipped initial JS (<= 85 KB target / 120 KB ceiling), initial CSS (<= 25 KB target / 35 KB ceiling), and lazy JS chunks (<= 60 KB per chunk) |

## Architecture Notes

- **Package Naming:** `package.json` uses `"name": "apple-co-landing"` (no dots) to remain compatible with Cloudflare `workers.dev` naming rules.
- **Zero External Assets:** Uses system SF Pro font stacks, inline SVG hardware artwork, and strict CSP headers in `public/_headers` with zero external CDNs or trackers.
- **Design Tokens:** Semantic Light (`#FFFFFF`, `#F5F5F7`) and Obsidian (`#000000`, `#111113`) tokens live in `src/styles/tokens.css`, paired with `reset.css`, `motion.css` (`prefers-reduced-motion` aware), and `global.css`.
