# ADR 0004: caching strategy and how it scales

**Status:** accepted

## Decision

- Read paths are cached in Next.js with `'use cache'` + `cacheTag` (`events`, `venues`, `categories`, `homepage`) and `cacheLife("minutes")` (`hours` for categories).
- Strapi calls `POST /api/revalidate` after publish / unpublish / delete (and after any write to types without Draft & Publish). Next calls `revalidateTag(tag, "max")`: stale-while-revalidate, so the first visitor after a publish may still see the old page and the next one sees the new one.
- Anonymous GET responses of Strapi carry `Cache-Control: public, max-age=60, stale-while-revalidate=300`; requests with a token get `no-store`.
- Pages that read the CMS and have no request data (`/`, `/venues`) call `connection()`, so `next build` never needs a running CMS.
- Draft reads (`draftMode`) skip the cache entirely.

## Why this scales

Public traffic hits the Next cache and a CDN, not Strapi. Strapi handles editors, cache misses, and revalidation. It is stateless (config from env, uploads in object storage in production), so more instances can run behind a load balancer; the DB pool size is configurable and PgBouncer fits when instances multiply.

## Data model notes

- Normalized: the city lives only in `venue.address`; events reference venues and categories. Filters go through relations.
- Index `events.starts_at`, `events.ends_at`, relation foreign keys, `(locale, slug)`; verify with `EXPLAIN` on the upcoming query once data grows.
- Pagination is bounded (`maxLimit`) in REST and GraphQL; `populate` is always explicit.

## Revisit when

- Title search needs ranking or typo tolerance: Postgres `tsvector` first, OpenSearch only if that is not enough.
- Webhook delivery must be reliable: add a queue (Redis / BullMQ) and retries. Today a lost call is healed by `cacheLife`.
