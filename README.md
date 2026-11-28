# Events Catalog

[![CI](https://github.com/DanyloDovhopolyi/strapi-events-catalog/actions/workflows/ci.yml/badge.svg)](https://github.com/DanyloDovhopolyi/strapi-events-catalog/actions/workflows/ci.yml)
![Strapi 5](https://img.shields.io/badge/Strapi-5-4945FF?logo=strapi&logoColor=white)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-compose-2496ED?logo=docker&logoColor=white)

A bilingual (Ukrainian / English) catalog of events and venues. **Strapi 5** is the headless CMS where editors manage content, **Next.js 16** renders the public site, **PostgreSQL** stores the data, and the whole stack starts with one `docker compose up`.

The product is small on purpose. The point is the engineering around a headless CMS: a normalized content model, custom API logic with permissions defined in code, draft preview, on-demand revalidation, a layered frontend, and tests at every level.

<p>
  <img src="docs/images/home-light.png" alt="Home page in the light theme: hero and upcoming events as ticket-stub rows" width="49%">
  <img src="docs/images/events-dark.png" alt="Events list in the dark theme with category, city and free-only filters" width="49%">
</p>
<p>
  <img src="docs/images/event-detail-light.png" alt="Event page with a large date, price and the venue on a map" width="74%">
  <img src="docs/images/events-mobile.png" alt="Events list on a phone" width="24%">
</p>

## Contents

- [Quick start](#quick-start)
- [Architecture](#architecture)
- [Content model](#content-model)
- [How content reaches the site](#how-content-reaches-the-site)
- [Backend: Strapi layers](#backend-strapi-layers)
- [Frontend: Feature-Sliced Design](#frontend-feature-sliced-design)
- [Security](#security)
- [Testing and CI](#testing-and-ci)
- [Project structure](#project-structure)
- [Environment variables](#environment-variables)
- [Design decisions](#design-decisions)

## Quick start

```bash
git clone https://github.com/DanyloDovhopolyi/strapi-events-catalog.git
cd strapi-events-catalog
docker compose up --build
```

| What                                                    | URL                                                 |
| ------------------------------------------------------- | --------------------------------------------------- |
| Site (uk / en)                                          | http://localhost:3000                               |
| Strapi admin, create the first admin on the first visit | http://localhost:1337/admin                         |
| REST API example                                        | http://localhost:1337/api/events/upcoming?locale=en |
| GraphQL                                                 | http://localhost:1337/graphql                       |

Demo content (categories, venues in Lviv, Kyiv and Odesa, events, homepage blocks, both languages) is seeded on the first start. The secrets in `docker-compose.yml` are demo defaults; override them for anything public.

<details>
<summary>Local development without Docker for the apps</summary>

```bash
nvm use                                    # Node 22
pnpm install
docker compose up -d db                    # PostgreSQL only
cp apps/cms/.env.example apps/cms/.env     # set real secrets
cp apps/web/.env.example apps/web/.env.local
pnpm dev:cms                               # http://localhost:1337
pnpm dev:web                               # http://localhost:3000
```

| Command                                     | What it does                             |
| ------------------------------------------- | ---------------------------------------- |
| `pnpm lint`                                 | oxlint with type-aware rules, whole repo |
| `pnpm lint:fsd`                             | Steiger: FSD layers and public APIs      |
| `pnpm format:check`                         | Prettier                                 |
| `pnpm typecheck`, `pnpm test`, `pnpm build` | per app                                  |
| `pnpm --filter web test:e2e`                | Playwright against a running stack       |
| `scripts/smoke.sh`                          | API smoke test against a running stack   |

</details>

## Architecture

```mermaid
flowchart LR
    Editor([Editor]) -->|edits, publishes| Admin
    Visitor([Visitor]) -->|browses| Web

    subgraph CMS["apps/cms · Strapi 5"]
        Admin[Admin panel]
        API[REST + GraphQL API]
        DSM[Document Service<br/>middlewares]
    end

    subgraph WEB["apps/web · Next.js 16"]
        Web[Pages, Server Components]
        Cache[(Tagged data cache)]
        Hooks["/api/revalidate<br/>/api/preview"]
    end

    DB[(PostgreSQL 16)]

    Admin --> DSM
    API --> DSM
    DSM --> DB
    Web --> Cache
    Cache -->|cache miss| API
    DSM -.->|publish → POST tags + secret| Hooks
    Hooks -.->|revalidateTag| Cache
    Admin -.->|Open preview| Hooks
```

- Public traffic is served from the Next.js cache; Strapi is hit only on a cache miss, by editors, and by revalidation.
- The CMS is stateless (config from env, uploads in a volume or object storage), so it can run as several instances.
- `next build` never calls the CMS: pages that read it render at request time, so a deploy never depends on Strapi being up.

## Content model

```mermaid
erDiagram
    CATEGORY ||--o{ EVENT : groups
    VENUE ||--o{ EVENT : hosts
    VENUE ||--|| ADDRESS : "has (component)"
    EVENT ||--o| SEO : "has (component)"
    VENUE ||--o| SEO : "has (component)"
    HOMEPAGE ||--o{ BLOCK : "dynamic zone"

    CATEGORY {
        string name "localized"
        uid slug
        string color "#rrggbb"
    }
    VENUE {
        string name "localized"
        uid slug
        blocks description "localized"
        int capacity
        media photos
    }
    ADDRESS {
        string city
        string street
        decimal lat
        decimal lng
    }
    EVENT {
        string title "localized"
        uid slug
        text summary "localized"
        blocks description "localized"
        datetime startsAt
        datetime endsAt
        boolean isFree
        decimal price
        string ticketUrl
        media cover
    }
    BLOCK {
        string type "hero, rich-text, upcoming-events, faq"
    }
```

- Normalized: an event references its venue and category; the city lives only in the venue's address.
- Two locales, `uk` (default) and `en`. Slug, dates, price and media are not localized, so `/uk/events/jazz-night` and `/en/events/jazz-night` differ only by prefix.
- Draft & Publish on events, venues and the homepage; categories are a reference list without drafts.
- The homepage is assembled from blocks, so editors change its structure without a developer. Unknown blocks are skipped by the frontend instead of breaking the page.

## How content reaches the site

### Publish → site updates, no redeploy

```mermaid
sequenceDiagram
    autonumber
    actor Editor
    participant Strapi
    participant MW as Document Service middleware
    participant Next as Next.js /api/revalidate
    participant Cache as Next.js cache
    actor Visitor

    Editor->>Strapi: Publish event
    Strapi->>MW: publish()
    MW->>MW: validate (endsAt > startsAt, free ⇒ no price)
    MW-->>Strapi: saved
    MW-)Next: POST {tags: ["events"]} + secret (3 s timeout, fire and forget)
    Next->>Next: constant-time secret check, allow-listed tags
    Next->>Cache: revalidateTag("events", "max")
    Visitor->>Cache: GET /uk/events
    Cache-->>Visitor: fresh list
```

A changed venue or category also revalidates `events`, because event pages show them. If the frontend is down, the call times out and saving in the admin still succeeds; the cache heals itself through its lifetime.

### Draft preview

```mermaid
sequenceDiagram
    autonumber
    actor Editor
    participant Admin as Strapi admin
    participant Preview as Next.js /api/preview
    participant Page as Next.js page
    participant API as Strapi API

    Editor->>Admin: Open preview
    Admin->>Preview: /api/preview?url=/uk/events/slug&secret=…
    Preview->>Preview: check secret, allow only site-relative paths
    Preview->>Page: enable draftMode, redirect
    Page->>API: GET ?status=draft + read-only token (server only)
    API-->>Page: draft content
    Page-->>Editor: page with a "draft preview" banner
```

Without a token, `?status=draft` is rejected with 403, so drafts never leak through the public API.

## Backend: Strapi layers

```mermaid
flowchart TB
    R["Route<br/>routes/01-custom-*.ts"] --> C["Controller<br/>Zod whitelist of query params, sanitizeOutput"]
    C --> S["Service<br/>use case"]
    S --> D["domain/<br/>pure functions, no Strapi imports"]
    S --> DA["data/<br/>the only place that calls strapi.documents()"]
    DA --> DB[(PostgreSQL)]
    M["Route middlewares<br/>cache-headers, published-only"] -.-> R
```

| Piece                           | Where                                                | Example                                                                              |
| ------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Custom routes                   | `api/*/routes/01-custom-*.ts` (loaded before `/:id`) | `GET /api/events/upcoming`, `GET /api/venues/cities`                                 |
| Pure domain logic               | `src/domain/` (lint forbids `@strapi/*` there)       | upcoming filter, event validation, unique cities, which tags to revalidate           |
| Document Service middlewares    | `register()` in `src/index.ts`                       | event validation and the revalidate webhook, the Strapi 5 replacement for lifecycles |
| Permissions and locales in code | `bootstrap()`                                        | the Public role is synced to an explicit list of read actions on every start         |
| Idempotent seed                 | `src/seed`                                           | `SEED_DEMO_DATA=true`                                                                |

## Frontend: Feature-Sliced Design

```mermaid
flowchart TB
    app["app/ (Next.js routing only)"] --> views
    views["views/ (pages)"] --> widgets
    widgets["widgets/ (header, dynamic zone, preview banner)"] --> features
    features["features/ (event filters, language switch)"] --> entities
    entities["entities/ (event, venue, category, homepage)"] --> shared
    shared["shared/ (ui, lib, config, api, strapi, security)"]
```

- Imports go down only; slices on one layer never import each other and are used only through `index.ts`. Steiger and lint rules enforce it in CI.
- Inside a slice: `model/` (Zod schemas, pure functions) ← `api/` (Strapi DTO → domain) and `ui/`. `model/` cannot import React or Next.
- Server Components by default. Filters live in the URL and the form is a plain `GET`, so it works without JavaScript and every result is a shareable link.
- Data is read through `'use cache'` functions tagged with `cacheTag`; Strapi tells Next which tags are stale.
- SEO: `generateMetadata` from the CMS `seo` component, `schema.org/Event` JSON-LD, `hreflang` alternates.
- Errors and missing pages: a localized 404 inside the site layout (a separate one for unknown events), `error.tsx` with `retry()` that re-fetches once the CMS is back, and `global-error.tsx` as the last resort. `proxy.ts` sends paths without a locale (`/events`) to `/uk/...`.

## Security

- Custom endpoints whitelist and validate parameters with Zod; raw `ctx.query` never reaches the database.
- Public role is read-only and defined in code; drafts need an API token that lives only on the server.
- Webhook and preview secrets are compared in constant time; revalidate tags are allow-listed; the preview path must be site-relative (no open redirect).
- CMS links are rendered only if they are `http(s)`; category colours only if they are `#rrggbb`; JSON-LD is escaped.
- GraphQL has depth and amount limits; sandbox and introspection are off in production.
- CORS only for the site origin; SVG uploads are denied; CSP `frame-ancestors` lets only the admin embed the site.
- Containers run as a non-root user; secrets are never committed (`.env.example` documents each one).

## Testing and CI

| Level       | Tools                        | What it covers                                                                             |
| ----------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| Unit        | Vitest                       | CMS domain functions, query builders, formatters, Zod DTOs, URL and colour guards          |
| Integration | Vitest, Testing Library, MSW | HTTP client (timeouts, retries, error kinds), Strapi adapters against a mocked API         |
| API smoke   | `scripts/smoke.sh`           | live stack: upcoming filter, validation, draft isolation, permissions, cache headers       |
| End to end  | Playwright                   | filters in the URL, language switch, 404, JSON-LD, venue links, secret-protected endpoints |

```mermaid
flowchart LR
    subgraph check
        L[oxlint] --> F[Steiger FSD] --> P[Prettier] --> T[typecheck] --> U[unit + integration] --> B[build both apps]
    end
    subgraph e2e
        D[docker compose up --wait] --> S[API smoke] --> PW[Playwright]
    end
    check --> e2e
```

## Project structure

```
apps/
  cms/                Strapi 5
    src/api/          content types, routes, controllers, services
    src/domain/       pure business logic + tests
    src/data/         Document Service queries
    src/middlewares/  cache-headers, published-only
    src/document-middlewares/  validation, revalidate webhook
    src/bootstrap/    locales, Public role permissions
  web/                Next.js 16
    app/              routes and route handlers
    src/              views / widgets / features / entities / shared
    e2e/              Playwright
packages/config/      shared tsconfig
docs/                 ARCHITECTURE.md, ADRs, screenshots
scripts/smoke.sh      API smoke test
docker-compose.yml    db + cms + web
```

## Environment variables

| Variable                                                                                                | App      | Purpose                                                                           |
| ------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------- |
| `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY` | cms      | Strapi secrets                                                                    |
| `DATABASE_*`                                                                                            | cms      | PostgreSQL connection and pool size                                               |
| `CORS_ORIGINS`                                                                                          | cms      | Allowed site origins                                                              |
| `WEB_URL`, `PUBLIC_WEB_URL`                                                                             | cms      | Site URL for the webhook (internal) and for the preview button (browser)          |
| `REVALIDATE_SECRET`, `PREVIEW_SECRET`                                                                   | cms, web | Shared secrets                                                                    |
| `SEED_DEMO_DATA`                                                                                        | cms      | Seed demo content on start                                                        |
| `STRAPI_URL`, `NEXT_PUBLIC_STRAPI_URL`                                                                  | web      | Strapi for the server (`http://cms:1337` in Docker) and for the browser and media |
| `STRAPI_API_TOKEN`                                                                                      | web      | Read-only token for draft preview, server only                                    |

## Design decisions

Rules live in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md); decisions with trade-offs in [`docs/adr/`](docs/adr):

1. [Lint and format stack: oxlint + Prettier](docs/adr/0001-lint-and-format-stack.md)
2. [shadcn/ui style](docs/adr/0002-shadcn-vega-style.md)
3. [TypeScript flags in the CMS](docs/adr/0003-cms-ts-flags.md)
4. [Caching strategy and scaling](docs/adr/0004-caching-and-scaling.md)
5. [Visual design](docs/adr/0005-visual-design.md)

### Known limits

- Title search uses `$containsi`; PostgreSQL full-text search is the next step.
- An unknown event slug renders a 404 page with `noindex`, but the HTTP status is 200 because the response is already streaming.
- Uploads stay in a Docker volume; production should use an object-storage upload provider.
