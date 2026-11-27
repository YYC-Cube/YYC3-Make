import { NextResponse } from "next/server"
import { buildSpecFromIntent, scaffoldFromSpec } from "@yyc3-make/pipeline"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// POST /api/generate —— 阶段①②③ 一键执行（chat → SPEC → 骨架）。
// M1-Stage1 范围：确定性替身（无 LLM 密钥依赖）；④填充留 M1-Stage2。
// 守护：intent 仅作为字符串解析输入，绝不拼接 shell/SQL；产物落仓内工作区。

export const runtime = "nodejs"

/** 请求时读取（12-factor；模块级缓存会吞掉测试/运行时的 env 变更） */
function roots() {
  return {
    blueprintsRoot: process.env.MAKE_BLUEPRINTS_ROOT ?? "../../YYC3-Blueprints",
    outRoot: process.env.MAKE_WORKSPACE_ROOT ?? ".make-workspace",
  }
}

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "请求体须为 JSON" }, { status: 400 })
  }
  const intent = (body as { intent?: unknown })?.intent
  if (typeof intent !== "string" || intent.trim().length < 2 || intent.length > 500) {
    return NextResponse.json({ error: "intent 须为 2-500 字符字符串" }, { status: 400 })
  }

  try {
    const spec = buildSpecFromIntent(intent)
    const result = scaffoldFromSpec(spec, roots())
    return NextResponse.json({ spec, result })
  } catch (e) {
    const msg = e instanceof Error ? e.message : "生成失败"
    return NextResponse.json({ error: msg }, { status: 422 })
  }
}

export function GET() {
  return NextResponse.json({ stage: "M1-Stage1", pipeline: ["intent", "spec", "scaffold"], llm: "deterministic-stub" })
}
