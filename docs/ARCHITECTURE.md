# Architecture

Rules for all code in this repo. Rationale for non-obvious decisions lives in `docs/adr/`.

**Guiding rule:** add an abstraction when its second real use appears. Every abstraction must be justifiable by a concrete need in this project.

## Monorepo

```
apps/cms   Strapi 5 (TypeScript, PostgreSQL)
apps/web   Next.js App Router (TypeScript, Tailwind 4, shadcn/ui)
packages/config   shared tsconfig base
```

- pnpm workspaces. No shared runtime package yet: `web` parses Strapi responses with its own Zod schemas (anti-corruption layer).
- Shared TS flags live in `packages/config/tsconfig.base.json`; apps extend it.

## Web: FSD

```
apps/web/
  app/        Next.js routing only: thin re-exports of views, route handlers
  src/
    views/    one slice per page (home, events, event-detail, venues, venue-detail)
    widgets/  composed blocks (header, filters bar, dynamic-zone renderer)
    features/ user actions (event-filters, language-switch)
    entities/ event, venue, category
    shared/   api (Strapi client), config (env), lib, ui (shadcn)
```

- The page layer is named `views` so it never collides with Next's `pages/`.
- Imports go down only: `app → views → widgets → features → entities → shared`. Slices on one layer do not import each other. Import a slice only through its `index.ts`. Steiger (`pnpm lint:fsd`) enforces this in CI.
- Aliases: `@/*` → `src/*`. Relative paths stay inside one slice (`./`, `../model`); anything further uses an alias.
- Server-only modules start with `import "server-only"`. Server-only code that other slices need lives in its own shared segment with its own `index.ts` (`shared/strapi`, `shared/security`), never as a side entry of a client-safe segment (Steiger forbids public-API sidesteps).

### Layers inside a slice

```
model/  schemas (Zod), pure functions, ports
api/    adapters: Strapi DTO → domain (implements model's ports)
ui/     React components: call model, never api
```

- `ui → model ← api`. `model` imports only `zod` and `shared/lib`; no React, Next, or `fetch`.
- A DTO schema in `api/` maps into the domain schema in `model/`.

## Web: rendering and cache

- Server Components by default; `"use client"` only for interactive leaves, as low as possible.
- Filters live in URL `searchParams`; the server parses them, client controls only update the URL.
- Data is read through `'use cache'` functions tagged with `cacheTag`; Strapi calls `/api/revalidate` (secret header, allow-listed tags) after publish/unpublish/delete, which calls `revalidateTag(tag, "max")`. Details and scaling notes: ADR 0004.
- Pages that read the CMS without request data call `await connection()` so the build never needs a running CMS.
- Two Strapi URLs: internal (server, `http://cms:1337` in Docker) and public (browser, media).
- Draft preview: `draftMode()` + server-only read-only API token. The token never reaches the browser.
- Check `node_modules/next/dist/docs/` before using caching APIs: they change between versions.
- Errors: `app/[locale]/error.tsx` (client, `retry()` re-fetches the segment, shows the error digest), `app/global-error.tsx` for failures in the locale layout. 404: `app/[locale]/not-found.tsx`, a more specific `events/[slug]/not-found.tsx`, and `[...rest]` so unknown paths inside a locale get the localized page. `proxy.ts` redirects locale-less paths to the default locale (`dynamicParams` is not available with Cache Components).
- Client hooks live outside the `@/shared/lib` barrel (`@/shared/lib/use-current-locale`), so server modules that import the barrel never pull in client-only APIs.

## CMS: layers

```
apps/cms/src/
  api/<name>/   routes (custom first: 01-custom-*.ts), controllers, services, content-types
  domain/       pure functions, NO @strapi/* imports (upcoming filter, event validation, unique cities, revalidate rule)
  data/         the only place that calls strapi.documents(uid) and decides populate
  middlewares/  cache-headers (global::cache-headers)
  index.ts      register(): strapi.documents.use(...); bootstrap(): locales, Public role permissions, idempotent seed
```

- Request flow: route → controller (whitelist query, sanitize output) → service (use-case) → domain + data.
- Controllers never touch `strapi.documents` directly. `domain/` never imports Strapi.
- Public role permissions and locales are set in code (`bootstrap`), never by clicking in the admin.
- Prefer document service middlewares over v4-style lifecycles.
- `documentId` (string), not numeric `id`. Always pass explicit `populate`; never `*`.

## Data and scaling

- Normalized model: `category` and `venue` are separate collections; `event` references them (manyToOne). City lives only in `venue.address`.
- Language-independent fields (slug, dates, price, media) use `localized: false`.
- Index `starts_at`, `ends_at`, foreign keys, and `(locale, slug)`; check `EXPLAIN` on the upcoming query.
- Public reads are served from the Next cache and CDN (`Cache-Control` on anonymous GET), not from Strapi on every request.
- CMS stays stateless: uploads go to an object-storage provider in production, config comes from env, a health endpoint exists. Pool size is configurable; PgBouncer when many instances.
- Pagination is always bounded (`maxLimit`), GraphQL has `depthLimit`/`amountLimit`.
- Revalidate webhook runs in the background with a timeout; a down frontend never breaks saving in the admin.

## TypeScript

- `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`. A flag that conflicts with a library (Strapi) is relaxed in that app only, with an ADR.
- Derive types from Zod schemas (`z.infer`). Parse `unknown` at every boundary (network, URL, env, webhook).
- Discriminated unions, `assertNever` at the end of every `switch`, `as const` instead of `enum`, `satisfies` for configs, `import type` for types.
- Brand identifiers that cross slices (`EventId`).

## Errors

- Error classes extend `AppError` with a discriminant `kind`; handle by `kind`.
- One HTTP client in `shared/api` (`fetchJson`): timeout, abort, typed error kinds, retry GET only on network/timeout/5xx/429 with backoff and jitter.
- Env is validated with Zod at startup (`shared/config/env.ts`, CMS config).

## Security (OWASP)

- Whitelist and validate parameters of custom endpoints; never pass raw `ctx.query` to the DB.
- `sanitizeOutput` in custom controllers. Minimal Public role. API tokens read-only, server-side only.
- CORS only for the frontend origin. Upload types restricted, SVG forbidden. Revalidate and preview secrets checked on every request.
- Secrets never committed; `.env.example` documents every variable.

## Testing (TDD)

- Red → green → refactor. Tests sit next to code as `*.test.ts(x)`.
- **Unit (Vitest):** `domain/` and `model/` pure functions, query builders, formatters, block mapping, Zod DTO → domain.
- **Integration web (Vitest + Testing Library + MSW):** `api/` adapters against mocked Strapi, client components. One shared contract suite per port. No default MSW handlers; unmocked requests fail.
- **Integration cms (Vitest + real Postgres):** custom routes, permissions, draft isolation, document service middlewares.
- **E2E (Playwright):** filters in URL, locale switch, 404, JSON-LD, preview, revalidate.
- Not tested: config, thin library wrappers, routing files, styling.
- Coverage thresholds apply to `domain/`, `model/`, `api/` only.
- Type-level guarantees are proven with `@ts-expect-error`.
