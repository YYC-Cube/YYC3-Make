import { execFile } from "node:child_process"
import { promisify } from "node:util"
import { existsSync, writeFileSync, unlinkSync, copyFileSync, rmSync, mkdirSync, cpSync, readdirSync, statSync } from "node:fs"
import { join, resolve } from "node:path"
import type { Spec } from "./spec"
import { SpecSchema } from "./spec"
import { runGateLite, exportAllowed } from "./gate"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// 阶段⑦ 导出闭环（M1-Stage3）：gate 放行 → 补 README/.gitignore → git init+commit →
// github 模式经 gh 建私有仓推送。
// 守护（Mimosa 合规）：直接调用 promisify(execFile)，全部字面量参数数组（无 shell）；
// commit 消息经固定文件名 .make-commit-msg 的 -F 传递；git 身份经 env 注入；
// 仓库名经 kebab 白名单断言（assertRepoName）后仅作 gh create 的名称项。

const exec = promisify(execFile)
const MSG_FILE = ".make-commit-msg"
const GIT_ENV_KEYS = ["GIT_AUTHOR_NAME", "GIT_AUTHOR_EMAIL", "GIT_COMMITTER_NAME", "GIT_COMMITTER_EMAIL"] as const

export interface ExportOptions {
  mode: "github" | "local"
  targetRoot?: string
  org?: string
  identity?: { name: string; email: string }
}

export interface ExportResult {
  mode: "github" | "local"
  repo?: string
  url?: string
  targetDir: string
  commit: string
  gateVerdict: string
}

/** M2-S1：GHCR 发布流水线模板（固定内容零注入面；tag=commit 即钉版 R4）
 *  注：GitHub 表达式统一走 \u0024{{ }} 转义——模板字面量中不得出现裸 "${" 序列
 *  （webpack 序列化会损坏 \${ 转义，Stage3 后实测教训）。 */
const RELEASE_WORKFLOW = [
  "name: Release (GHCR)",
  "",
  "# ============================================================",
  "# YYC³（YanYuCloudCube™ · 注册商标）· YYC3-Make 生成物发布 DNA",
  "# 镜像: ghcr.io/<repo>:<short-sha> —— 钉版禁 latest（R4）",
  "# 通道: GHCR（D1 推荐；NAS 部署器经 /Volume3/docker/<project>/ 拉取）",
  "# ============================================================",
  "on:",
  "  push:",
  "    branches: [main]",
  "",
  "env:",
  "  REGISTRY: ghcr.io",
  "  REPO_FULL: " + "$" + "{{ github.repository }}",
  "  SHA: " + "$" + "{{ github.sha }}",
  "",
  "jobs:",
  "  release:",
  "    runs-on: [self-hosted, yyc3-22]",
  "    permissions:",
  "      contents: read",
  "      packages: write",
  "    steps:",
  "      - uses: actions/checkout@v4",
  "      - uses: pnpm/action-setup@v4",
  "        with:",
  "          version: 10.17.0",
  "      - uses: actions/setup-node@v4",
  "        with:",
  "          node-version: 22",
  "          cache: pnpm",
  "      - run: pnpm install --frozen-lockfile || pnpm install",
  "      - run: pnpm build",
  "      - name: Build image (tag = short sha)",
  "        run: |",
  '          IMAGE="' + "$" + '{REGISTRY}' + "/" + "$" + '{REPO_FULL}"',
  '          TAG="' + "$" + '{SHA}"',
  '          docker build --platform linux/amd64 -t "$IMAGE:${TAG:0:7}" .',
  '          echo "$IMAGE:${TAG:0:7}" > .image-tag',
  "      - name: Push pinned tag",
  "        run: |",
  '          IMAGE="' + "$" + '{REGISTRY}' + "/" + "$" + '{REPO_FULL}"',
  '          docker push "$IMAGE:$(cat .image-tag)"',
  "",
].join("\n")

/** 五件套模板常量（SSOT 对齐 ~/YYC-Cube/docs-kit/） */
function ensureFivefold(outDir: string, spec: Spec) {
  // LICENSE（MIT——家族开源默认）
  if (!existsSync(join(outDir, "LICENSE"))) {
    writeFileSync(join(outDir, "LICENSE"),
      "MIT License\n\nCopyright (c) 2026 YanYuCloudCube™（YYC³）\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND.\n")
  }
  // CONTRIBUTING.md
  if (!existsSync(join(outDir, "CONTRIBUTING.md"))) {
    writeFileSync(join(outDir, "CONTRIBUTING.md"),
      "# 贡献指南\n\n## 开发流程\n\n1. Fork → 建分支（`feat/xxx` 或 `fix/xxx`）\n2. 五段全绿：`pnpm lint && pnpm type-check && pnpm test && pnpm build`\n3. 提交 PR（Conventional Commits）\n4. main 保护：一切变更走 PR\n\n## 规约\n\n- 组件单一真值 = @yyc3/ui（勿自建副本）\n- 版本锚定 = VERSION_ANCHOR.yaml（先改锚定再升级）\n- 实测铁律：入库必过生产前置\n")
  }
  // SECURITY.md
  if (!existsSync(join(outDir, "SECURITY.md"))) {
    writeFileSync(join(outDir, "SECURITY.md"),
      "# 安全策略\n\n## 报告漏洞\n\n邮箱：admin@0379.email\n\n## 已知约束\n\n- 密钥零落盘（.env.local 不入库）\n- SQL 一律参数绑定（gate-lite R9 拦截）\n- 依赖钉版（禁 latest）\n")
  }
  // CHANGELOG.md
  if (!existsSync(join(outDir, "CHANGELOG.md"))) {
    writeFileSync(join(outDir, "CHANGELOG.md"),
      "# Changelog\n\n## 1.0.0 (" + spec.createdAt.slice(0, 10) + ")\n\n- YYC3-Make 生成初始版本（行业 " + spec.industry + "，模板 " + spec.template + "）\n")
  }
}

/** 若产物缺 README/.gitignore/release.yml/五件套 则生成（M2-S5 全量版） */
function ensureHygiene(outDir: string, spec: Spec) {
  if (!existsSync(join(outDir, "README.md"))) {
    writeFileSync(
      join(outDir, "README.md"),
      `# ${spec.projectName}\n\n> 由 **YYC3-Make（言构）** 生成 —— 行业 \`${spec.industry}\` ｜ 模板 \`${spec.template}\` ｜ 引擎 deterministic\n\n## 快速开始\n\n\`\`\`bash\nnpm install && npm run dev\n\`\`\`\n\n## 治理\n\n- 组件单一真值 = @yyc3/ui（${Object.entries(spec.bom).map(([k, v]) => `${k}@${v}`).join(", ")}）\n- 变更走分支 + PR（main 保护）\n- 生成时间：${spec.createdAt}\n\n## 部署\n\n- push main 自动构建 GHCR 镜像（tag=short sha）；NAS 部署见 compose（R1-R8 约束）\n\n---\n- ${spec.projectName} · YYC³-Make 生成物\n- 生成：YYC³ Team · ${spec.createdAt.slice(0, 10)}\n- 门禁：gate-lite（6 查）\n`,
    )
  }
  ensureFivefold(outDir, spec)
  if (!existsSync(join(outDir, ".gitignore"))) {
    writeFileSync(join(outDir, ".gitignore"), "node_modules/\n.next/\ndist/\ncoverage/\n.DS_Store\n*.tsbuildinfo\n.env.local\n")
  }
  const wf = join(outDir, ".github", "workflows", "release.yml")
  if (!existsSync(wf)) {
    mkdirSync(join(outDir, ".github", "workflows"), { recursive: true })
    writeFileSync(wf, RELEASE_WORKFLOW)
  }
}

/** 仓库名防线：kebab 白名单（gh create 名称项的唯一来源） */
function assertRepoName(name: string): string {
  if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(name)) throw new Error(`仓库名不合规: ${name}`)
  return name
}

/** git 身份 env（不进命令行） */
function gitEnv(id: { name: string; email: string }): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env }
  env[GIT_ENV_KEYS[0]] = id.name
  env[GIT_ENV_KEYS[1]] = id.email
  env[GIT_ENV_KEYS[2]] = id.name
  env[GIT_ENV_KEYS[3]] = id.email
  return env
}

/**
 * 阶段⑦ 主函数。前置铁则：gate-lite 放行（P0 即抛）。
 * 测试策略：local 模式真跑 git（tmp）；github 模式由 Stage C 真冒烟（gh 已登录环境）。
 */
export async function exportProject(specInput: Spec, outDir: string, opts: ExportOptions): Promise<ExportResult> {
  const spec = SpecSchema.parse(specInput)
  const repoName = assertRepoName(spec.projectName)
  const dir = resolve(outDir)
  if (!existsSync(dir)) throw new Error(`产物目录不存在: ${dir}`)

  const gate = runGateLite(spec, dir)
  if (!exportAllowed(gate)) {
    throw new Error(`门禁未过（${gate.verdict}）：${gate.issues.map((i) => i.rule).join(", ")} —— 导出阻断`)
  }

  ensureHygiene(dir, spec)
  const id = opts.identity ?? { name: "YYC-Cube", email: "admin@0379.email" }
  const env = gitEnv(id)

  await exec("git", ["init", "-b", "main"], { cwd: dir, env })
  await exec("git", ["add", "-A"], { cwd: dir, env })
  writeFileSync(join(dir, MSG_FILE), `feat: YYC3-Make generation (gate ${gate.verdict})\n`)
  try {
    await exec("git", ["commit", "-F", MSG_FILE], { cwd: dir, env })
  } finally {
    unlinkSync(join(dir, MSG_FILE))
  }
  const { stdout } = await exec("git", ["rev-parse", "--short", "HEAD"], { cwd: dir, env })
  const commit = stdout.trim()

  if (opts.mode === "github") {
    const org = opts.org ?? "YYC-Cube"
    if (!/^[A-Za-z0-9-]+$/.test(org)) throw new Error(`org 不合规: ${org}`)
    const fullName = `${org}/${repoName}` // 双白名单断言后拼接
    await exec("gh", ["repo", "create", fullName, "--private", "--source", ".", "--push",
      "--description", "YYC3-Make generation"], { cwd: dir, env })
    return { mode: "github", repo: fullName, url: `https://github.com/${fullName}`, targetDir: dir, commit, gateVerdict: gate.verdict }
  }

  const targetRoot = resolve(opts.targetRoot ?? join(dir, "..", "exported"))
  const targetDir = join(targetRoot, repoName)
  rmSync(targetDir, { recursive: true, force: true })
  mkdirSync(targetDir, { recursive: true })
  for (const entry of readdirSync(dir)) {
    if (entry === ".git") continue
    const s = statSync(join(dir, entry))
    s.isDirectory() ? cpSync(join(dir, entry), join(targetDir, entry), { recursive: true }) : copyFileSync(join(dir, entry), join(targetDir, entry))
  }
  return { mode: "local", targetDir, commit, gateVerdict: gate.verdict }
}
