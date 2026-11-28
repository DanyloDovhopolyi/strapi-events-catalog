# ADR 0003: `exactOptionalPropertyTypes` off in `apps/cms`

**Status:** accepted

Strapi's generated and public types do not compile with `exactOptionalPropertyTypes`. The flag stays on in `apps/web` and in `packages/config`; `apps/cms` turns it off locally. `src/domain/` is pure TypeScript and is written as if the flag were on.
