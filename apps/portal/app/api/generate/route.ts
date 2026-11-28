import { NextResponse } from "next/server"
import { buildSpecFromIntent, scaffoldFromSpec, getPopulateEngine, runGateLite, exportAllowed, PIPELINE_STAGES, FAMILY_AGENTS, findReference, recommendComponents } from "@yyc3-make/pipeline"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// POST /api/generate —— 阶段①→⑤ 一键执行（chat → SPEC → 骨架 → 填充 → 门禁lite）。
// M1-Stage2：④确定性引擎（LLM 插槽留 Stage3）；⑥预览 = 元数据（devCommand），WebContainer 留 M2。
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
  const referenceName = (body as { reference?: unknown })?.reference
  if (typeof intent !== "string" || intent.trim().length < 2 || intent.length > 500) {
    return NextResponse.json({ error: "intent 须为 2-500 字符字符串" }, { status: 400 })
  }

  try {
    const t0 = Date.now()
    const spec = buildSpecFromIntent(intent)
    // T13 参考克隆：查找参考项目并注入推荐组件
    const reference = typeof referenceName === "string" ? findReference(referenceName) : null
    if (reference) spec.reference = reference.name
    const recommendedComponents = recommendComponents(reference)
    const t1 = Date.now()
    const result = scaffoldFromSpec(spec, roots())
    const t2 = Date.now()
    const engine = await getPopulateEngine()
    const populate = await engine.populate(spec, result.outDir)
    const t3 = Date.now()
    const gate = runGateLite(spec, result.outDir)
    const t4 = Date.now()

    // T5 BOM 审计
    const bomEntries = Object.entries(spec.bom)
    const compliant = bomEntries.filter(([, v]) => /^\^?\d/.test(v)).length
    const bomAudit = {
      total: bomEntries.length,
      compliant,
      rate: bomEntries.length > 0 ? Math.round((compliant / bomEntries.length) * 100) : 0,
      violations: bomEntries.filter(([, v]) => !/^\^?\d/.test(v)).map(([k, v]) => `${k}@${v}`),
    }

    // T3 耗时 + T15 Agent 路由日志
    const timing = { intent: t1 - t0, scaffold: t2 - t1, populate: t3 - t2, gate: t4 - t3, total: t4 - t0 }
    console.log(`[make:metrics] project=${spec.projectName} timing=${JSON.stringify(timing)} bomRate=${bomAudit.rate}% gate=${gate.verdict}`)

    // T15 Agent 路由：每阶段标注执行家族成员
    const agentTrace = PIPELINE_STAGES.slice(0, 5).map((s) => ({
      stage: s.key,
      name: s.name,
      agents: s.agents.map((a) => FAMILY_AGENTS[a]?.name ?? a),
      note: s.agentNote,
      ms: s.key === "intent" ? timing.intent : s.key === "scaffold" ? timing.scaffold : s.key === "populate" ? timing.populate : s.key === "gate" ? timing.gate : 0,
    }))

    return NextResponse.json({
      spec,
      result,
      populate,
      gate,
      exportAllowed: exportAllowed(gate),
      bomAudit,
      timing,
      agentTrace,
      reference: reference ? { name: reference.name, description: reference.description, suggestedComponents: reference.suggestedComponents } : null,
      recommendedComponents,
      preview: { mode: "metadata", devCommand: `cd ${result.outDir} && npm install && npm run dev` },
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : "生成失败"
    return NextResponse.json({ error: msg }, { status: 422 })
  }
}

export function GET() {
  return NextResponse.json({
    stage: "M1-Stage2",
    pipeline: ["intent", "spec", "scaffold", "populate", "gate-lite"],
    llm: "deterministic (LLM slot: MAKE_LLM_PROVIDER)",
    preview: "metadata (WebContainer → M2)",
  })
}
