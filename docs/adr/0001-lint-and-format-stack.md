# ADR 0001: oxlint (type-aware) + Prettier, no ESLint

**Status:** accepted

- oxlint with `oxlint-tsgolint` covers the strict type-aware rules we used with `typescript-eslint strictTypeChecked` in an earlier project, plus `import`, `react`, `nextjs`, `jsx-a11y` plugins. It runs in milliseconds.
- ESLint is not installed. If a needed rule is missing in oxlint, add ESLint for that rule only through `eslint-plugin-oxlint` so rules are never duplicated.
- Prettier stays the formatter: stable, and `prettier-plugin-tailwindcss` sorts classes.
- Known gap: oxlint has no `import/order`; Prettier does not sort imports either. Import order is kept by convention (packages, `@/`, relative).
