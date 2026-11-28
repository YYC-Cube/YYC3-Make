import { NextResponse } from "next/server"
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs"
import { join, resolve } from "node:path"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// GET /api/projects —— M3-P0 T4：项目列表（已生成项目档案+状态）
// 守护：仅读工作区根内 kebab 目录；SPEC.json 为真值源。

export const runtime = "nodejs"

interface ProjectSummary {
  name: string
  industry: string
  template: string
  createdAt: string
  bom: Record<string, string>
  hasSpec: boolean
  hasDockerfile: boolean
  hasCI: boolean
  fileCount: number
}

function workspaceRoot(): string {
  return resolve(process.env.MAKE_WORKSPACE_ROOT ?? ".make-workspace")
}

export async function GET() {
  const root = workspaceRoot()
  if (!existsSync(root)) {
    return NextResponse.json({ projects: [] })
  }

  const projects: ProjectSummary[] = []
  for (const entry of readdirSync(root)) {
    if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(entry)) continue
    const dir = join(root, entry)
    if (!statSync(dir).isDirectory()) continue

    const specPath = join(dir, "SPEC.json")
    let spec: Record<string, unknown> | null = null
    if (existsSync(specPath)) {
      try { spec = JSON.parse(readFileSync(specPath, "utf8")) } catch { /* 破损 SPEC 跳过 */ }
    }

    let fileCount = 0
    const count = (d: string, depth = 0): void => {
      if (depth > 4) return
      for (const e of readdirSync(d)) {
        if (e === "node_modules" || e === ".next" || e === ".git") continue
        const p = join(d, e)
        statSync(p).isDirectory() ? count(p, depth + 1) : fileCount++
      }
    }
    count(dir)

    projects.push({
      name: entry,
      industry: (spec?.industry as string) ?? "unknown",
      template: (spec?.template as string) ?? "unknown",
      createdAt: (spec?.createdAt as string) ?? "unknown",
      bom: (spec?.bom as Record<string, string>) ?? {},
      hasSpec: !!spec,
      hasDockerfile: existsSync(join(dir, "Dockerfile")),
      hasCI: existsSync(join(dir, ".github", "workflows", "release.yml")),
      fileCount,
    })
  }

  return NextResponse.json({ projects, total: projects.length })
}
