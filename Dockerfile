# ============================================================
# YYC³（YanYuCloudCube™ · 注册商标）· YYC3-Make 平台 Dockerfile
# 策略：本机预构建 standalone → Docker 仅打包（避免 monorepo 容器内编译）
# 目标：linux/amd64（NAS TOS 7 x86_64）
# 前置：pnpm build（产出 apps/portal/.next/standalone/）
# 注：monorepo standalone 结构 = workspace 镜像（apps/packages/node_modules）
# ============================================================
FROM --platform=linux/amd64 node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0

# 复制整个 standalone 树（含 workspace 结构）
COPY apps/portal/.next/standalone ./

# 静态资产（Next.js CSS/JS chunks）
COPY apps/portal/.next/static ./apps/portal/.next/static

EXPOSE 3000
CMD ["node", "apps/portal/server.js"]
