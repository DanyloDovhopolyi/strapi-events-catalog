# Strapi Events Catalog

[![CI](https://github.com/DanyloDovhopolyi/strapi-events-catalog/actions/workflows/ci.yml/badge.svg)](https://github.com/DanyloDovhopolyi/strapi-events-catalog/actions/workflows/ci.yml)

A catalog of events and venues on **Strapi 5 + Next.js 16 + PostgreSQL + Docker**. A small product on purpose: the point is the headless-CMS practice around it, content modelling, custom API logic, permissions in code, i18n, draft preview, on-demand revalidation and CI.

## Architecture

```
            publish / unpublish / delete
  ┌──────────────┐  POST /api/revalidate (secret)   ┌──────────────────┐
  │  Strapi 5    │ ───────────────────────────────▶ │  Next.js 16      │
  │  admin + API │ ◀─────────────────────────────── │  App Router, FSD │
  └──────┬───────┘   REST (tagged cache, Zod DTOs)  └────────▲─────────┘
         │                                                   │
         │ "Open preview" ──▶ /api/preview?secret ──▶ draftMode (server-only token)
  ┌──────▼───────┐
  │ PostgreSQL 16│
  └──────────────┘
```

- `apps/cms`: Strapi, layered as route → controller → service → `domain/` (pure) + `data/` (Document Service).
- `apps/web`: Next.js with Feature-Sliced Design (`views → widgets → features → entities → shared`).
- Rules and rationale: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), decisions: [`docs/adr/`](docs/adr).

## Run it

```bash
docker compose up --build
```

| What                                                      | URL                                       |
| --------------------------------------------------------- | ----------------------------------------- |
| Site (uk / en)                                            | http://localhost:3000                     |
| Strapi admin (create the first admin user on first visit) | http://localhost:1337/admin               |
| API                                                       | http://localhost:1337/api/events/upcoming |

Demo data (3 categories, 3 venues, 6 events, homepage blocks, both languages) is seeded on first start (`SEED_DEMO_DATA=true`, idempotent). The secrets in `docker-compose.yml` are demo-only defaults; override all of them for anything public.

### Local development

```bash
nvm use                      # Node 22
pnpm install
docker compose up -d db      # Postgres only
cp apps/cms/.env.example apps/cms/.env   # then set real secrets
cp apps/web/.env.example apps/web/.env.local
pnpm dev:cms                 # http://localhost:1337
pnpm dev:web                 # http://localhost:3000
```

### Scripts

| Command                                       | What it does                            |
| --------------------------------------------- | --------------------------------------- |
| `pnpm lint`                                   | oxlint (type-aware) for the whole repo  |
| `pnpm lint:fsd`                               | Steiger: FSD layer and public-API rules |
| `pnpm format:check`                           | Prettier                                |
| `pnpm typecheck` / `pnpm test` / `pnpm build` | per app                                 |
| `pnpm --filter web test:e2e`                  | Playwright against a running stack      |
| `scripts/smoke.sh`                            | API smoke test against a running stack  |

## Environment variables

| Variable                                                                                                | App       | Purpose                                                                            |
| ------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------- |
| `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY` | cms       | Strapi secrets                                                                     |
| `DATABASE_*`                                                                                            | cms       | PostgreSQL connection and pool size                                                |
| `CORS_ORIGINS`                                                                                          | cms       | Allowed frontend origins (GET/HEAD/OPTIONS only)                                   |
| `WEB_URL` / `PUBLIC_WEB_URL`                                                                            | cms       | Frontend URL for the webhook (internal) and for the admin preview button (browser) |
| `REVALIDATE_SECRET`, `PREVIEW_SECRET`                                                                   | cms + web | Shared secrets, checked on every request                                           |
| `SEED_DEMO_DATA`                                                                                        | cms       | Seed demo content on start                                                         |
| `STRAPI_URL` / `NEXT_PUBLIC_STRAPI_URL`                                                                 | web       | Strapi for the server (`http://cms:1337` in Docker) and for the browser and media  |
| `STRAPI_API_TOKEN`                                                                                      | web       | Read-only API token for draft preview. Server only                                 |

## What this project demonstrates

- **Content modelling:** normalized `category` / `venue` / `event` (manyToOne), reusable components (`seo`, `address`), a homepage built from a dynamic zone, nested repeatable components (FAQ).
- **i18n and Draft & Publish:** `uk` (default) and `en`; language-independent fields (slug, dates, price, media) are not localized, so URLs differ only by prefix.
- **Custom API:** `GET /api/events/upcoming` and `GET /api/venues/cities` with a Zod whitelist of query params, `sanitizeOutput`, and cache headers (route middleware `global::cache-headers`).
- **Permissions in code:** the Public role is synced from `PUBLIC_ACTIONS` in `bootstrap`, so every environment is identical.
- **Draft isolation:** `?status=draft` needs an API token (route middleware `global::published-only`).
- **Document Service middlewares** (the Strapi 5 replacement for lifecycles): event validation (`endsAt > startsAt`, free event has no price) and the revalidate hook.
- **On-demand revalidation:** publish in the admin, the site updates without a redeploy. The call is fire-and-forget with a timeout, so a down frontend never blocks saving.
- **Draft preview:** the admin "Open preview" button, Next `draftMode`, token only on the server, a banner while previewing.
- **GraphQL** with `depthLimit` / `amountLimit`; sandbox and introspection off in production.
- **Frontend:** FSD enforced by Steiger and lint rules, Zod parsing at the network boundary, filters in the URL (a plain GET form, works without JS), JSON-LD `schema.org/Event`, `generateMetadata`, `next/image`, the build does not need a running CMS.
- **Security (OWASP):** secrets compared in constant time, allow-listed revalidate tags, open-redirect-safe preview path, `http(s)`-only ticket links, escaped JSON-LD, CSP `frame-ancestors`, non-root containers, SVG uploads denied.
- **Design:** ticket-stub agenda rows, light and dark theme from the system setting, Cyrillic display type, category colours from the CMS (see ADR 0005).
- **Quality:** TDD on pure domain code, MSW integration tests, Playwright e2e, CI with a full Docker stack, smoke test and e2e.

## Known limits

- Search by title is `$containsi`; Postgres full-text search is the next step (see ADR 0004).
- Unknown event slugs render a 404 page with `noindex`, but the HTTP status is 200 because the response is already streaming (Partial Prerender).
- Media in production should use an object-storage upload provider; the compose stack keeps uploads in a volume.
