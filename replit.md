# Overview

This is a pnpm workspace monorepo designed for full-stack development using TypeScript. It consolidates shared libraries and deployable applications, with a primary focus on "Toolify," an all-in-one suite of developer and designer utilities. The project aims to provide a robust and scalable architecture for client-side SaaS-style web applications.

Toolify is envisioned as a premium, client-side SaaS-style web app requiring no backend. It features a unique Kinetic Typography brutalist design system and offers 100 pro-grade tools for developers and designers, covering areas like SVG generation, color tools, text manipulation, code formatting, config generators, and more. Each tool supports multi-format export, presets, and undo/redo functionality.

# User Preferences

I prefer concise and direct communication. When suggesting code changes, provide clear reasoning and focus on functional improvements or bug fixes. For architectural discussions, emphasize scalability and maintainability. I appreciate iterative development and would like to be consulted before any major architectural shifts or significant changes to the core design system. Do not make changes to the `artifacts/api-server` directory.

# System Architecture

The project is structured as a pnpm monorepo, facilitating shared libraries and distinct deployable applications.

## Monorepo Structure

- **`artifacts/`**: Contains deployable applications like `api-server` (Express API) and `toolify` (client-side web app).
- **`lib/`**: Houses shared libraries such as `api-spec` (OpenAPI), `api-client-react` (generated React Query hooks), `api-zod` (generated Zod schemas), and `db` (Drizzle ORM).
- **`scripts/`**: Holds utility scripts.

## Core Technologies

- **Package Manager**: pnpm
- **TypeScript**: Version 5.9
- **API Framework**: Express 5
- **Database**: PostgreSQL with Drizzle ORM
- **Validation**: Zod
- **API Codegen**: Orval (from OpenAPI spec)
- **Build Tool**: esbuild

## Toolify Web App

Toolify is built with React 19, Vite, and TypeScript. It leverages Tailwind CSS v4, customized ShadCN UI components for its brutalist aesthetic, Wouter for routing, and Framer Motion for animations.

### UI/UX Design - Kinetic Typography Brutalist Design System

- **Fonts**: Space Grotesk and JetBrains Mono.
- **Color Scheme**: Rich black background (`#09090B`), off-white foreground (`#FAFAFA`), acid yellow accent (`#DFE104`).
- **Styling**: All headings, buttons, and labels are UPPERCASE. Sharp, 0px border radii everywhere, no shadows for a completely flat design.
- **Motion**: Features infinite marquees (`react-fast-marquee`) and Framer Motion for scroll parallax effects, with hard color inversions on hover. Respects `prefers-reduced-motion`.
- **Accessibility**: Default dark mode is forced.
- **Key Features**: Massive viewport-width typography hero, hairline grid tool cards, parallax scrolling, noise texture overlay.

### Technical Implementations (Toolify Tools)

All 100 tools are client-side only and include features like multi-format export, presets, and undo/redo. Security considerations for client-side operations include:
- Markdown preview: Input escaping and URL sanitization.
- SVG tools: Hex validation for color interpolation.
- UUID/Password generation: Uses `crypto.randomUUID()` and `crypto.getRandomValues()` for cryptographic security.
- JWT Decoder: Clearly labeled as "DECODED" (not "VALID") as signature verification is client-side only.

## TypeScript Configuration

The monorepo uses TypeScript composite projects. Each package extends `tsconfig.base.json` with `composite: true`. Root `tsconfig.json` manages project references. Typechecking is performed from the root, emitting only `.d.ts` files.

# External Dependencies

- **PostgreSQL**: Relational database used with Drizzle ORM.
- **Orval**: API code generation tool, configured to generate client code from OpenAPI specifications.
- **ShadCN UI**: UI component library, customized for the brutalist design.
- **Framer Motion**: Animation library for React.
- **react-fast-marquee**: Library for infinite scrolling marquee effects.
- **Lucide React**: Icon library.
- **Sonner**: Toast notification library.
- **localStorage**: Used for state persistence and recently used tools in Toolify.