# Toolify (Utility Hub)

A suite of 100 free developer and designer utilities that run entirely in the browser. No backend, no accounts, nothing is uploaded. Brutalist, type-driven interface in a dark theme.

Live: https://utility-hub-azure.vercel.app

## Tools

Format, convert and generate without leaving one app. A sample of what is in `artifacts/toolify/src/pages/tools`:

- **Colour and CSS:** colour converter, mixer, shades and palette, contrast checker, colour-blindness preview, gradients, box shadow, glassmorphism, clip-path, flexbox and grid helpers, filters, transitions and animations, type scale
- **SVG and images:** path editor, shapes, optimiser, sprite builder, blob generator, favicon and OG image generators, image resizer, code screenshots, QR codes
- **Data and text:** JSON formatter, JSON path, JSON to CSV and TypeScript, YAML and SQL formatters, regex tester and generator, diff, slug and string utilities, lorem ipsum, Markdown preview
- **Dev config:** Docker Compose, nginx, ESLint, Prettier, tsconfig and Tailwind config generators, .gitignore and README generators, package.json builder, cron expressions, chmod calculator
- **Security and encoding:** JWT decoder, hash generator, Base64, URL and HTML entity encoding, UUID and password generators
- **Network:** API tester, request builder, HTTP status codes, URL parser, IP address tools

Tools are client-side only; recently used tools are kept in local storage.

## Repository layout

pnpm monorepo.

| Path | Contents |
|---|---|
| `artifacts/toolify` | The web app: React 19, Vite, TypeScript, Tailwind CSS 4, shadcn-style components, Wouter, Framer Motion |
| `artifacts/api-server` | Small Express 5 API with a health route (not used by the web app) |
| `artifacts/mockup-sandbox` | Component preview sandbox |
| `lib/*` | Shared packages: OpenAPI spec, generated Zod schemas and React Query client, Drizzle database package |

## Run locally

```bash
pnpm install
pnpm --filter @workspace/toolify dev     # http://localhost:5173
pnpm --filter @workspace/toolify build   # output in artifacts/toolify/dist/public
```

`PORT` and `BASE_PATH` can be set to change the dev port and the base path; they default to `5173` and `/`.

## Deploy

Deployed on Vercel as a static site using the root `vercel.json` (pnpm install, build the `@workspace/toolify` package, serve `artifacts/toolify/dist/public` with an SPA fallback).

## License

MIT, see [LICENSE](LICENSE).

Built by [Waseem Anjum](https://fabwaseem.com).
