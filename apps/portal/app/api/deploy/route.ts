import { NextResponse } from "next/server"
import { readFileSync, existsSync } from "node:fs"
import { join, resolve } from "node:path"
import { SpecSchema, deployToNas, nasOccupiedPorts, retireFromNas } from "@yyc3-make/pipeline"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// POST /api/deploy —— ⑦b NAS V3 部署（D2 推荐值：手动触发）。
// 守护：project kebab 白名单 + 工作区内路径校验（防穿越）；occupied 来自
// NAS docker ps 实测（R3）；smoke 模式走 SMOKE-EQ 台账件。
// DELETE 语义（action=retire）仅限 smoke 清理。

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
  const { project, imageTag, smoke, action } = (body ?? {}) as Record<string, unknown>
  if (typeof project !== "string" || !/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(project)) {
    return NextResponse.json({ error: "project 须为 kebab-case" }, { status: 400 })
  }
  const dir = resolve(workspaceRoot(), project)
  if (!dir.startsWith(workspaceRoot() + "/")) {
    return NextResponse.json({ error: "非法路径" }, { status: 400 })
  }

  try {
    if (action === "retire") {
      if (smoke !== true) return NextResponse.json({ error: "retire 仅限 smoke" }, { status: 403 })
      await retireFromNas(project)
      return NextResponse.json({ retired: project })
    }

    const specPath = join(dir, "SPEC.json")
    if (!existsSync(specPath)) {
      return NextResponse.json({ error: `产物不存在（先生成：${project}）` }, { status: 404 })
    }
    if (typeof imageTag !== "string") {
      return NextResponse.json({ error: "imageTag 须为 GHCR 钉版 tag（commit sha 或 semver）" }, { status: 400 })
    }

    const spec = SpecSchema.parse(JSON.parse(readFileSync(specPath, "utf8")))
    const occupied = await nasOccupiedPorts() // R3 实测口径
    const result = await deployToNas(spec, { imageTag, occupied, smoke: smoke === true })
    return NextResponse.json({
      plan: { image: result.plan.image, hostPort: result.plan.hostPort, remoteDir: result.plan.remoteDir },
      ps: result.psOutput,
      ledgerFragment: result.ledgerFragment.slice(0, 400) + "…（全文见 deep-analysis EQ/SMOKE-EQ 件）",
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : "部署失败"
    return NextResponse.json({ error: msg }, { status: 422 })
  }
}
