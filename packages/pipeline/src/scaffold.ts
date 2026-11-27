import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from "node:fs"
import { join, resolve } from "node:path"
import type { Spec } from "./spec"
import { SpecSchema } from "./spec"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// 阶段③ 骨架实例化（确定性，不经 LLM——规划 §6 铁则）：
// 蓝图目录 → 目标工作区（变量替换 + SPEC 落盘）。同 SPEC 必得同骨架。

export interface ScaffoldOptions {
  /** 蓝图仓库根（含 T01-T20） */
  blueprintsRoot: string
  /** 产物输出根目录 */
  outRoot: string
  /** 存在即先删除（幂等重跑）；默认 true */
  overwrite?: boolean
}

export interface ScaffoldResult {
  outDir: string
  filesCopied: number
  specPath: string
}

const EXCLUDE = new Set(["node_modules", ".next", "package-lock.json", "pnpm-lock.yaml", ".DS_Store", ".verify-build.log"])

/** 目录白名单复制（排除构建产物）；返回复制的文件数 */
function copyTree(src: string, dest: string): number {
  let count = 0
  mkdirSync(dest, { recursive: true })
  cpSync(src, dest, {
    recursive: true,
    filter: (s) => {
      const base = s.split("/").pop()!
      return !EXCLUDE.has(base)
    },
  })
  // cpSync 无计数回调，改用递归遍历统计
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (EXCLUDE.has(e.name)) continue
      const p = join(d, e.name)
      if (e.isDirectory()) walk(p)
      else count++
    }
  }
  walk(dest)
  return count
}

/** 部署 DNA 注入：Dockerfile + next.config.ts standalone（蓝图不带，scaffold 层补齐） */
function ensureDeployable(outDir: string) {
  // Dockerfile（承 Template-NextJS 血统，多阶段 standalone + NAS AMD64 平台）
  if (!existsSync(join(outDir, "Dockerfile"))) {
    writeFileSync(join(outDir, "Dockerfile"), DOCKERFILE_TEMPLATE)
  }
  // next.config.ts 确认含 output: "standalone"（无则追加）
  const ncPath = join(outDir, "next.config.ts")
  if (existsSync(ncPath)) {
    const nc = readFileSync(ncPath, "utf8")
    if (!nc.includes("standalone")) {
      const patched = nc.replace(
        /const (nextConfig(?::\s*NextConfig)?)\s*=\s*\{/,
        'const $1 = {\n  output: "standalone" as const,',
      )
      writeFileSync(ncPath, patched !== nc ? patched : nc + '\n// 部署必要：standalone 输出\n;(nextConfig as any).output = "standalone"\n')
    }
  }
}

const DOCKERFILE_TEMPLATE = [
  "# ============================================================",
  "# YYC³（YanYuCloudCube™ · 注册商标）· YYC3-Make 生成物 Dockerfile",
  "# NAS 部署目标：linux/amd64（TOS 7 x86_64 实测口径）",
  "# ============================================================",
  "FROM --platform=linux/amd64 node:22-alpine AS deps",
  "WORKDIR /app",
  "COPY package.json pnpm-lock.yaml* ./",
  "RUN corepack enable && pnpm install --frozen-lockfile || pnpm install",
  "",
  "FROM --platform=linux/amd64 node:22-alpine AS build",
  "WORKDIR /app",
  "COPY --from=deps /app/node_modules ./node_modules",
  "COPY . .",
  "RUN corepack enable && pnpm build",
  "",
  "FROM --platform=linux/amd64 node:22-alpine AS runner",
  "WORKDIR /app",
  "ENV NODE_ENV=production",
  "COPY --from=build /app/.next/standalone ./",
  "COPY --from=build /app/.next/static ./.next/static",
  "EXPOSE 3000",
  "CMD [\"node\", \"server.js\"]",
  "",
].join("\n")

/**
 * 阶段③ 主函数：蓝图 → 实例化项目。
 * 变量替换：package.json name → spec.projectName；部署 DNA 注入（Dockerfile + standalone）。
 */
export function scaffoldFromSpec(specInput: Spec, opts: ScaffoldOptions): ScaffoldResult {
  const spec = SpecSchema.parse(specInput)
  // 守护：模板目录名只允许 Txx- 前缀白名单形态，杜绝穿越
  if (!/^T\d{2}-[a-z0-9-]+$/.test(spec.template)) {
    throw new Error(`非法模板目录名: ${spec.template}`)
  }
  const src = resolve(opts.blueprintsRoot, spec.template)
  if (!existsSync(src)) throw new Error(`蓝图不存在: ${src}`)

  const outDir = resolve(opts.outRoot, spec.projectName)
  if (existsSync(outDir)) {
    if (opts.overwrite === false) throw new Error(`目标已存在: ${outDir}`)
    rmSync(outDir, { recursive: true, force: true })
  }

  const filesCopied = copyTree(src, outDir)
  ensureDeployable(outDir) // 部署 DNA：Dockerfile + standalone（蓝图不带，此层补齐）
  const pkgPath = join(outDir, "package.json")
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"))
  pkg.name = spec.projectName
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n")

  // SPEC 落盘（阶段④输入与审计凭据）：SPEC.json 机读（⑦导出回读）+ SPEC.yaml.md 人读
  const specPath = join(outDir, "SPEC.yaml.md")
  writeFileSync(
    specPath,
    `# YYC3-Make SPEC（阶段②产物，勿手改）\n\n${"```"}yaml\n${JSON.stringify(spec, null, 2)}\n${"```"}\n`,
  )
  writeFileSync(join(outDir, "SPEC.json"), JSON.stringify(spec, null, 2) + "\n")

  return { outDir, filesCopied, specPath }
}
