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
- **80 pro-grade tools** (all with multi-format export, presets, undo/redo):
  1. Blob Generator — Multi-layer SVG blobs with style presets, gradient fills, blend modes, PNG/JPG/WebP/SVG download
  2. Gradient Generator — Linear/Radial/Conic gradients, mood presets, animation, grain overlay, image export
  3. Color Palette Generator — 6 harmony modes, shade/tint generator, WCAG contrast checker, Figma tokens
  4. Box Shadow Generator — Multi-layer shadows, Neumorphism mode, Glass presets, shape previews
  5. JSON Formatter — 5 view modes (Formatted/Tree/TS types/Zod/Diff), collapsible tree, search
  6. Text Effects — Stroke, gradient, shadow, glow, retro text effects with CSS/Tailwind export
  7. Glassmorphism — Blur, transparency, border controls with live glass card preview
  8. Spacing & Layout — Padding/margin/gap visualizer with flex/grid mode, CSS/Tailwind export
  9. SVG Shapes — Wave, curve, zigzag, steps, blob-divider generators with multi-layer support
  10. Hash & Encode — Base64, URL, HTML encode/decode + SHA-1/256/384/512 hashing
  11. Clip-Path Editor — Visual polygon editor with draggable points, shape presets, CSS/SVG export
  12. Flexbox Playground — Interactive flexbox builder with explain mode, CSS/Tailwind export
  13. Border Radius — Simple & elliptical modes, organic shape generator, CSS export
  14. Regex Tester — Live match highlighting, capture groups, replace preview, JS snippet export
  15. JWT Decoder — Client-side JWT decode, header/payload display, expiry timeline visualization
  16. CSS Filters — 9 filter sliders, before/after preview, preset filters (vintage, neon, etc.)
  17. Unit Converter — CSS (px/rem/em/vw), length, weight, time, data, temperature conversions
  18. Markdown Preview — Live editor with styled preview, GitHub-style rendering, HTML export
  19. UUID Generator — UUID v4 (crypto.randomUUID), Nano ID, custom patterns, bulk generation up to 1000
  20. Base64 File — File drag & drop to Base64, text encode/decode, auto-detection
  21. Contrast Checker — WCAG AA/AAA compliance, contrast ratio, auto-suggestion, palette audit, CSS export
  22. Gradient ↔ Tailwind — CSS gradient to Tailwind converter with reverse mode, presets, JSX export
  23. HTML → JSX — HTML to React JSX converter (class→className, style objects, self-closing, events), component export
  24. SQL Formatter — SQL formatting with keyword highlighting, minify mode, query explanation, presets
  25. Cron Generator — Visual cron builder with expression breakdown, human-readable description, next 5 runs
  26. Password Generator — Secure random + memorable passphrase modes, strength meter, entropy, bulk generation
  27. API Tester — HTTP request tester (GET/POST/PUT/PATCH/DELETE), headers, body, response viewer, saved requests
  28. Image Color Picker — Image upload, click-to-pick colors, auto palette extraction, color frequency
  29. Text Diff — LCS-based text comparison, inline + side-by-side views, colored diff output, presets
  30. URL Parser — URL decomposition (protocol/host/path/hash), query param editor, URL rebuilder
  31. CSS Grid Generator — Visual grid builder with template columns/rows, gap controls, 6 presets, CSS/Tailwind export
  32. Lorem Ipsum — 6 generation modes (paragraphs/sentences/words/lists/names/emails), 3 formats, word/char stats
  33. Timestamp Converter — Unix timestamp ↔ date with 9 date formats, live clock, common epochs, date details
  34. JSON → TypeScript — JSON to TS interfaces/types/Zod schemas, nested object support, 4 presets
  35. Chmod Calculator — Unix file permissions with owner/group/others toggles, octal/symbolic display, 12 presets
  36. Color Converter — HEX/RGB/HSL/HSLA/HWB/CMYK multi-format converter, color picker, 12 presets, copy all
  37. Meta Tags Generator — SEO meta tags, Open Graph, Twitter cards, Google preview, character counters, Next.js export
  38. Aspect Ratio Calculator — GCD-based ratio calculation, 12 common ratios, 12 device presets, visual preview
  39. Placeholder Images — SVG placeholder generator with size/color/text controls, URL/IMG tag/SVG export, 12 presets
  40. CSS Animation — Keyframe animation builder with 10 presets, timing/iteration/direction/fill controls, live preview
  41. CSS Variables — CSS custom properties system builder with 4 presets, CSS/SCSS/JS/Tailwind export, color preview
  42. SVG Path Editor — Visual SVG path command editor with M/L/H/V/Q/C/A/Z commands, 6 shape presets, grid preview
  43. Table Generator — HTML/Markdown/CSV/JSON/JSX table builder with editable grid, header/striped/bordered toggles
  44. Encoding Converter — 9 encoding formats (Text/Binary/Octal/Decimal/Hex/Base64/URL/HTML/Unicode), UTF-8 safe, all-formats view
  45. CSS Transition — Visual transition builder with multi-property support, 8 presets, timing visualization, keyboard-accessible preview
  46. Border Generator — Advanced CSS border builder with uniform/individual sides, outline support, 12 presets
  47. HTTP Status Codes — Searchable reference for 30 HTTP status codes, category filtering, code snippets (Express/Response), use cases
  48. Typography Scale — Modular type scale calculator with 8 ratios, CSS/SCSS/Tailwind/clamp() export, font family presets
  49. CSS → Tailwind — CSS to Tailwind class converter with 70+ property mappings, conversion details, 6 presets
  50. Data Generator — Fake data generator with 18 field types, 4 templates, JSON/CSV/SQL/TypeScript export, identifier sanitization
  51. Text Shadow — Multi-layer text shadow builder with 10 presets (Brutalist, Neon Glow, Retro 3D, Fire, Long Shadow, etc.), per-layer X/Y/blur/color controls
  52. Regex Generator — Visual regex pattern builder with block-based UI, 6 presets (Email, URL, Phone, Hex, IP, Date), flag toggles, live test matching
  53. JSON Path Finder — Interactive JSONPath query tool with sample data, path autocomplete, 10 quick presets, type badges, result copy
  54. CSS Columns — Multi-column layout generator with count/width modes, 7 rule styles, column-fill, span-all, 8 presets
  55. Color Blindness — 9 vision type simulator (Protanopia, Deuteranopia, Tritanopia, etc.), palette comparison, UI preview, 6 color presets
  56. Favicon Generator — Emoji/letter/shape modes, 16 emoji presets, 6 shapes, 8 color themes, multi-size preview (16-128px), SVG download
  57. Scroll Animation — 8 animation types with CSS + IntersectionObserver JS export, easing/duration/delay/threshold controls, live preview
  58. OG Image Designer — 6 templates (Minimal/Blog/Product/Event/Gradient/Split), 8 color themes, 3 sizes, sanitized SVG output
  59. CSS Counter — Counter-style generator with 9 styles + custom symbols, prefix/suffix, 12 presets (Numbered, Roman, Stars, Checks, Chapter, etc.)
  60. Request Builder — HTTP request code generator for cURL/fetch/axios/Python/Go, method/URL/headers/body builder, 6 presets
  61. CSS Mask — CSS clip-path & mask generator with circle/ellipse/inset/polygon shapes, 12 polygon presets, live preview
  62. Cron Builder — Visual 5-field cron expression builder with human-readable description, 12 presets, next 5 runs preview
  63. CSS Filter — Visual CSS filter chain builder with 9 sliders + drop-shadow, 16 presets, original vs filtered preview
  64. Hash Generator — Text hashing with SHA-1/256/384/512 via Web Crypto API, all-algorithms view, hash info stats
  65. JWT Debugger — JWT token decoder with header/payload/signature color-coded sections, claim descriptions, expiry status
  66. Chmod Calculator — Unix file permissions calculator with 3-role matrix, octal input, symbolic display, 12 presets, chmod commands
  67. CSS Print — @media print stylesheet generator with page size/orientation/margins, element hiding, font controls, 8 presets
  68. SVG Optimizer — SVG code cleaner with 8 optimization toggles, size/savings stats, original vs optimized preview
  69. Color Shades — Tint & shade generator from any base color, 5-13 steps, HEX/HSL/RGB/Tailwind/CSS vars export, 12 color presets
  70. README Generator — Project README.md generator with features/tech/badges editors, license selector, install commands, 6 project presets
  71. Image Resizer — Client-side image resize/crop/rotate/flip with format conversion (PNG/JPEG/WebP), quality slider, 12 size presets, drag & drop upload
  72. QR Generator — QR code generator for text/URL/WiFi/email/phone/SMS, error correction levels, dot style (square/round), color customization, SVG download, 12 presets
  73. CSS Specificity — CSS specificity calculator with visual ranking, bar chart comparison, color-coded (IDs/classes/elements) breakdown, 16 selector presets
  74. Emoji Picker — Searchable emoji reference with 8 categories, 6 copy formats (unicode/HTML entity/decimal/shortcode/CSS/JS), recently used, emoji collection builder
  75. IP Address — IPv4/IPv6 validator & subnet calculator, CIDR notation, network/broadcast/host range, binary representation, 12 presets
  76. String Utils — 14 case transforms (camelCase/PascalCase/snake_case/kebab-case/etc.), 12 text tools, word/char/line/byte stats, all conversions panel
  77. Keyframe Animator — Multi-step @keyframes builder with per-keyframe properties, easing/direction/fill controls, live preview with play/pause, CSS output, 12 animation presets
  78. Env Formatter — .env ↔ JSON ↔ YAML ↔ Docker ↔ shell ↔ TOML converter with variable validation, parsed variables view, 6 project presets
  79. HTML Entity — HTML entity encoder/decoder with named/decimal/hex formats, 64-entity reference browser with categories, character breakdown, 12 sample presets
  80. .gitignore Generator — Template-based .gitignore builder with 22 templates (Node/React/Python/Go/Rust/Java/Docker/etc.), custom rules, category filter, comments toggle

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

### Security
- Markdown preview: Input escaped with `escapeHtml()` before parsing, URL sanitization for links
- SVG tools: `sanitizeColor` hex validation before SVG interpolation
- UUID/ID generation: Uses `crypto.randomUUID()` / `crypto.getRandomValues()` (cryptographic)
- Password generation: Uses `crypto.getRandomValues()` (cryptographic)
- JWT Decoder: Labels as "DECODED" not "VALID" (no signature verification — client-side only)
- URL decode: try/catch error handling
- SQL Formatter: HTML entity escaping before `dangerouslySetInnerHTML`

### Key Files (Toolify)
- `artifacts/toolify/src/App.tsx` — Router + dark mode init + lazy loading (80 tool routes)
- `artifacts/toolify/src/index.css` — Design tokens (HSL CSS variables)
- `artifacts/toolify/src/pages/landing.tsx` — Landing page (hero, marquees, FAQ, "why this exists")
- `artifacts/toolify/src/pages/dashboard.tsx` — Tools directory (80 tools)
- `artifacts/toolify/src/pages/tools/` — Individual tool pages (80 tools)
- `artifacts/toolify/src/components/navbar.tsx` — Sticky navbar
- `artifacts/toolify/src/components/tool-layout.tsx` — Reusable tool wrapper
- `artifacts/toolify/src/components/kinetic-heading.tsx` — Reusable kinetic typography heading
- `artifacts/toolify/src/components/marquee-row.tsx` — Reusable marquee primitive
- `artifacts/toolify/src/components/brutal-card.tsx` — Reusable brutalist card with decorative number
- `artifacts/toolify/src/components/faq-accordion.tsx` — Animated FAQ accordion
- `artifacts/toolify/src/hooks/use-recent-tools.ts` — localStorage recent tools + TOOLS_CATALOG (80 tools)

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
