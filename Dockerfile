# ============================================================
# YYC³（YanYuCloudCube™ · 注册商标）· YYC3-Make 平台 Dockerfile
# 目标：linux/amd64（NAS TOS 7 x86_64 实测口径）
# Monorepo：pnpm workspace → portal standalone
# ============================================================
FROM --platform=linux/amd64 node:22-alpine AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/portal/package.json apps/portal/
COPY packages/pipeline/package.json packages/pipeline/
COPY packages/registry-sync/package.json packages/registry-sync/
RUN corepack enable && pnpm install --frozen-lockfile || pnpm install

FROM --platform=linux/amd64 node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/portal/node_modules ./apps/portal/node_modules
COPY --from=deps /app/packages/pipeline/node_modules ./packages/pipeline/node_modules
COPY . .
RUN corepack enable && pnpm --filter @yyc3-make/portal build

FROM --platform=linux/amd64 node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0

COPY --from=build /app/apps/portal/.next/standalone ./
COPY --from=build /app/apps/portal/.next/static ./apps/portal/.next/static
COPY --from=build /app/apps/portal/public ./apps/portal/public 2>/dev/null || true

EXPOSE 3000
CMD ["node", "apps/portal/server.js"]
