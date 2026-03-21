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
A premium, client-side SaaS-style web app with no backend needed. Features a dark premium UI (inspired by Vercel/Linear) with:
- **Landing page**: Hero with bold heading, tools showcase, stats
- **Tools dashboard**: Search, category filter (Design/Dev), recently used tools
- **5 fully working tools**:
  1. Blob Generator — SVG blob shapes with complexity/randomness controls
  2. Gradient Generator — Linear/Radial gradient with color stops + CSS/Tailwind output
  3. Color Palette Generator — Harmonious color palettes with harmony rules
  4. Box Shadow Generator — Multi-layer CSS box shadow builder
  5. JSON Formatter — Format, minify, validate JSON with syntax highlighting

### Tech Stack (Toolify)
- React 19 + Vite
- TypeScript
- Tailwind CSS v4
- ShadCN UI components
- Wouter (routing)
- Framer Motion (animations)
- Lucide React (icons)
- Sonner (toasts)
- localStorage (recently used tools, state persistence)

### Design System
- Background: `#0B0F19` (HSL: 225 39% 7%)
- Surface/Card: `#111827` (HSL: 221 39% 11%)
- Primary: `#6366F1` Indigo (HSL: 239 84% 67%)
- Accent: `#22D3EE` Cyan (HSL: 188 86% 53%)
- Muted text: `#9CA3AF` (HSL: 218 11% 65%)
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
