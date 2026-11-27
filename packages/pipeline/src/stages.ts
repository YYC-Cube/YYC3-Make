// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// 七阶段阶段机（规划 §6 契约）：③⑤⑦ 确定性不经 LLM。

export const PIPELINE_STAGES = [
  { id: 1, key: "intent", name: "意图理解", agent: "qianhang", llm: true },
  { id: 2, key: "spec", name: "规格生成", agent: "thinker+bole", llm: true },
  { id: 3, key: "scaffold", name: "骨架实例化", agent: "tianshu", llm: false },
  { id: 4, key: "populate", name: "组件填充", agent: "grace", llm: true },
  { id: 5, key: "gate", name: "质量门禁", agent: "grandmaster+guardian", llm: false },
  { id: 6, key: "preview", name: "预览迭代", agent: "user+all", llm: true },
  { id: 7, key: "export", name: "导出闭环", agent: "bole", llm: false },
] as const

export type StageKey = (typeof PIPELINE_STAGES)[number]["key"]

export function stageIndex(key: StageKey): number {
  const i = PIPELINE_STAGES.findIndex((s) => s.key === key)
  if (i < 0) throw new Error(`未知阶段: ${key}`)
  return i
}

export function nextStage(key: StageKey): (typeof PIPELINE_STAGES)[number] | null {
  const i = stageIndex(key)
  return i + 1 < PIPELINE_STAGES.length ? PIPELINE_STAGES[i + 1] : null
}

/** 门禁判级：P0 阻断导出 / P1 必修 / P2 提示（规划 §6 ⑤） */
export function gatesExport(verdict: "P0" | "P1" | "P2", issues: number): boolean {
  if (verdict === "P0" && issues > 0) return false
  return true
}
