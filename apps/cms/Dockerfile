# Build context: repository root (docker compose sets it).
FROM node:22-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH HUSKY=0
RUN corepack enable
WORKDIR /repo

FROM base AS build
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/config packages/config
COPY apps/cms apps/cms
RUN pnpm install --frozen-lockfile --filter cms...
RUN pnpm --filter cms build
# Production dependencies only, self-contained (no workspace symlinks).
RUN pnpm --filter cms deploy --prod --legacy /out

FROM node:22-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /out/node_modules ./node_modules
COPY --from=build --chown=node:node /repo/apps/cms/dist ./dist
COPY --from=build --chown=node:node /repo/apps/cms/public ./public
COPY --from=build --chown=node:node /repo/apps/cms/package.json /repo/apps/cms/favicon.png ./
# Strapi detects a TypeScript project (and its dist/ folder) from tsconfig.json.
# The real one extends a workspace file that does not exist in this image, so a minimal one is written.
RUN echo '{"compilerOptions":{"outDir":"dist","rootDir":"."}}' > tsconfig.json \
 && mkdir -p .tmp database/migrations && chown -R node:node .tmp database tsconfig.json
USER node
EXPOSE 1337
CMD ["node_modules/.bin/strapi", "start"]
