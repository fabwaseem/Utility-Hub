# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains a full-stack setup with shared libs and the Toolify web app artifact.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   ├── mockup-sandbox/     # Mockup sandbox (design prototyping)
│   └── toolify/            # Toolify - all-in-one dev/design utilities SaaS
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Toolify — All-in-One Developer & Designer Utilities

### Description
A premium, client-side SaaS-style web app with no backend needed. Features a **Kinetic Typography brutalist design system** with:
- **Landing page**: Massive viewport-width typography hero, infinite scrolling marquees, hairline grid tool cards, parallax scroll effects
- **Tools dashboard**: Search, category filter (Design/Dev), recently used tools, massive decorative numbers
- **5 pro-grade tools** (all with multi-format export, presets, undo/redo, URL sharing):
  1. Blob Generator — Multi-layer SVG blobs with style presets (Organic/Liquid/Sharp/Abstract/Smooth), gradient fills, blend modes, lock properties, PNG/JPG/WebP/SVG download
  2. Gradient Generator — Linear/Radial/Conic gradients with unlimited stops, mood presets (Sunset/Ocean/Cyberpunk/Forest/etc.), animation toggle, grain/noise overlay, 1920x1080 image export
  3. Color Palette Generator — 6 harmony modes (Analogous/Complementary/Triadic/Split-Complementary/Monochromatic/Tetradic), shade/tint generator, WCAG contrast checker, HSL info, Figma token export
  4. Box Shadow Generator — Multi-layer shadows, inset toggle, Neumorphism mode (raised/pressed with light angle), Glass presets, preview on different element shapes (card/button/circle/input)
  5. JSON Formatter — 5 view modes (Formatted/Tree/TypeScript types/Zod schema/Diff), collapsible tree with path copy, search, configurable indent, JSON diff viewer

### Tech Stack (Toolify)
- React 19 + Vite
- TypeScript
- Tailwind CSS v4
- ShadCN UI components (customized for brutalist style)
- Wouter (routing)
- Framer Motion (animations, parallax)
- react-fast-marquee (infinite scrolling sections)
- Lucide React (icons)
- Sonner (toasts)
- localStorage (recently used tools, state persistence)

### Design System — Kinetic Typography
- **Font**: Space Grotesk (Google Fonts) + JetBrains Mono
- **Background**: `#09090B` (rich black)
- **Foreground**: `#FAFAFA` (off-white)
- **Accent**: `#DFE104` (acid yellow)
- **Muted**: `#27272A` / `#A1A1AA`
- **Border**: `#3F3F46` (zinc 700)
- **Border radius**: 0px everywhere (sharp brutalist corners)
- **Shadows**: None (completely flat design)
- **Typography**: All headings/buttons/labels UPPERCASE, tracking-tighter on display text, tracking-widest on small labels
- **Hero**: `clamp(3rem,12vw,14rem)` viewport-responsive type
- **Motion**: Infinite marquees (react-fast-marquee), Framer Motion scroll parallax, hard color inversions on hover
- **Noise texture**: SVG feTurbulence overlay, opacity 0.03, mix-blend-overlay
- **Accessibility**: prefers-reduced-motion respected for marquees and animations
- Default dark mode (forced)

### Key Files (Toolify)
- `artifacts/toolify/src/App.tsx` — Router + dark mode init
- `artifacts/toolify/src/index.css` — Design tokens (HSL CSS variables)
- `artifacts/toolify/src/pages/landing.tsx` — Landing page
- `artifacts/toolify/src/pages/dashboard.tsx` — Tools directory
- `artifacts/toolify/src/pages/tools/` — Individual tool pages
- `artifacts/toolify/src/components/navbar.tsx` — Sticky navbar
- `artifacts/toolify/src/components/tool-layout.tsx` — Reusable tool wrapper
- `artifacts/toolify/src/hooks/use-recent-tools.ts` — localStorage recent tools + TOOLS_CATALOG

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/toolify` (`@workspace/toolify`)

Toolify web app — React + Vite, fully client-side.

- Preview path: `/` (root)
- `pnpm --filter @workspace/toolify run dev` — dev server
- `pnpm --filter @workspace/toolify run build` — production static build

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- `pnpm --filter @workspace/api-server run dev` — run the dev server

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL.

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI spec and Orval codegen config.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`
