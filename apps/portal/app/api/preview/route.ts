import { NextResponse } from "next/server"
import { readFileSync, existsSync } from "node:fs"
import { join, resolve } from "node:path"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// GET /api/preview?project=<kebab> —— ⑥ 预览双通道数据源：
// ① 代码预览：返回生成物 app/page.tsx 全文
// ② NAS 实时：若已部署（/Volume3/docker/<p>/compose.yaml 存在）返回嵌入 URL
// 守护：project kebab 白名单 + 工作区路径防穿越。

export const runtime = "nodejs"

function workspaceRoot(): string {
  return resolve(process.env.MAKE_WORKSPACE_ROOT ?? ".make-workspace")
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const project = url.searchParams.get("project")
  if (!project || !/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(project)) {
    return NextResponse.json({ error: "project 须为 kebab-case" }, { status: 400 })
  }

  const dir = resolve(workspaceRoot(), project)
  if (!dir.startsWith(workspaceRoot() + "/")) {
    return NextResponse.json({ error: "非法路径" }, { status: 400 })
  }

  const pagePath = join(dir, "app/page.tsx")
  if (!existsSync(pagePath)) {
    return NextResponse.json({ error: `产物不存在：${project}` }, { status: 404 })
  }

  const code = readFileSync(pagePath, "utf8")
  const specPath = join(dir, "SPEC.json")
  const spec = existsSync(specPath) ? JSON.parse(readFileSync(specPath, "utf8")) : null

  return NextResponse.json({
    project,
    code,
    spec: spec ? { industry: spec.industry, template: spec.template, theme: spec.theme } : null,
    lines: code.split("\n").length,
    // NAS 实时预览 URL（若已部署到 8610-8699 段；具体端口由部署记录决定）
    nasPreviewUrl: null, // M2-S4 后续：从部署状态查端口填入
  })
}
