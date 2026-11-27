import { NextResponse } from "next/server"
import { readFileSync, existsSync } from "node:fs"
import { join, resolve } from "node:path"
import { SpecSchema, exportProject } from "@yyc3-make/pipeline"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// POST /api/export —— 阶段⑦：从工作区产物导出（github 建私有仓 / local 复制）。
// 守护：project 名仅作目录定位（resolve 后必须仍在工作区根内——防穿越）；
// 导出前由 exportProject 重跑 gate（P0 阻断）。

export const runtime = "nodejs"

function workspaceRoot(): string {
  return resolve(process.env.MAKE_WORKSPACE_ROOT ?? ".make-workspace")
}

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "请求体须为 JSON" }, { status: 400 })
  }
  const { project, mode } = (body ?? {}) as { project?: unknown; mode?: unknown }
  if (typeof project !== "string" || !/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(project)) {
    return NextResponse.json({ error: "project 须为 kebab-case" }, { status: 400 })
  }
  const target = mode !== "local" && mode !== "github" ? "github" : mode

  const dir = resolve(workspaceRoot(), project)
  // 防穿越：产物目录必须位于工作区根内
  if (!dir.startsWith(workspaceRoot() + "/") && dir !== workspaceRoot()) {
    return NextResponse.json({ error: "非法路径" }, { status: 400 })
  }
  const specPath = join(dir, "SPEC.json")
  if (!existsSync(specPath)) {
    return NextResponse.json({ error: `产物不存在（先生成：${project}）` }, { status: 404 })
  }

  try {
    const spec = SpecSchema.parse(JSON.parse(readFileSync(specPath, "utf8")))
    const result = await exportProject(spec, dir, { mode: target })
    return NextResponse.json({ result })
  } catch (e) {
    const msg = e instanceof Error ? e.message : "导出失败"
    return NextResponse.json({ error: msg }, { status: 422 })
  }
}
