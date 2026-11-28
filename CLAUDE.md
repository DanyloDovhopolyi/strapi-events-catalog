@AGENTS.md

# Strapi Events Catalog

Portfolio project. Goal: show headless-CMS skills (Strapi 5 content modelling, custom logic, roles, i18n, D&P, preview/revalidate, Docker, CI) with production-grade code. Full brief: `PROJECT_BRIEF.md`.

## Stack

- Monorepo (pnpm workspaces): `apps/cms` (Strapi 5, TS, PostgreSQL), `apps/web` (Next.js App Router, TS, Tailwind 4, shadcn/ui `radix-vega` (see ADR 0002))
- Zod at every boundary; Vitest (+ Testing Library + MSW); Playwright for e2e
- oxlint (+ type-aware) + ESLint only for what oxlint lacks; Prettier; Steiger for FSD

## Architecture

Read `docs/ARCHITECTURE.md` before writing or changing any code. Decisions with trade-offs live in `docs/adr/`.

## Skills and docs

- Library/framework/CLI questions (Strapi, Next.js, shadcn, Tailwind...): fetch current docs via Context7 first.
- UI and visual design: the `frontend-design:frontend-design` skill first (plan, review against defaults, then build). HTML/CSS/client JS: `modern-web-guidance:modern-web-guidance` first. If a skill is not listed for this project, read its SKILL.md from `~/.claude/plugins/cache` and follow it.
- React/Next.js performance: read the rules in `.claude/skills/vercel-react-best-practices` before writing components or data fetching.
- A UI step is not done until it was viewed in a browser (Claude in Chrome or Playwright MCP): layout, responsive, console errors.

## Roadmap

0. Repo bootstrap, rules, skills
1. Tooling (TS base, oxlint, Prettier, hooks, Vitest)
2. `apps/web`: Next.js + FSD skeleton + Steiger + shadcn
3. `apps/cms`: Strapi 5 + layers + bootstrap + Docker DB + CI
4. Content model + seed + custom routes (TDD on `domain/`)
5. Web: data layer, events/venues pages, filters in URL, first e2e
6. Cache/revalidate/preview, hardening, full docker compose, README, CI smoke + e2e

## Workflow

- Branches: `main` (releases) ← `dev` (integration) ← `feat/*`, `fix/*`, `chore/*`, `docs/*`, `test/*` from `dev`.
- One step = one commit (Conventional Commits). Steps run back to back without waiting for "далі": after each step a short summary, then the next one. The user gives remarks at the end and they are fixed together.
- Explain key decisions briefly; the user must be able to defend them in an interview.
- Anything outside this roadmap: propose and wait for approval.
- Before committing: `lint`, `format:check`, `typecheck`, `test`, `lint:fsd`, `build` pass.
- Talk to the user in Ukrainian. Write code, comments, commits, and docs in English.
