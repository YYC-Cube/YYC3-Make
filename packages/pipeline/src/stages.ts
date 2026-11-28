// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// 七阶段阶段机（规划 §6 契约）：③⑤⑦ 确定性不经 LLM。
// M3-P2 T15：8-Agent 显式映射——每阶段标注家族成员/角色/图标/职能。

export interface AgentInfo {
  key: string
  name: string
  emoji: string
  role: string
}

export const FAMILY_AGENTS: Record<string, AgentInfo> = {
  qianhang:   { key: "qianhang",   name: "言启·千行", emoji: "🧭", role: "首席导航员·意图之门" },
  thinker:    { key: "thinker",    name: "语枢·万物", emoji: "🤔", role: "首席思考者·洞察之源" },
  bole:       { key: "bole",       name: "千里·伯乐", emoji: "🎯", role: "首席推荐官·知遇之人" },
  tianshu:    { key: "tianshu",    name: "元启·天枢", emoji: "🧠", role: "总指挥·决策中枢" },
  grace:      { key: "grace",      name: "创想·灵韵", emoji: "🎨", role: "首席创意官·灵感之源" },
  grandmaster:{ key: "grandmaster",name: "格物·宗师", emoji: "📚", role: "首席质量官·进化导师" },
  guardian:   { key: "guardian",   name: "智云·守护", emoji: "🛡️", role: "首席安全官·免疫系统" },
  prophet:    { key: "prophet",    name: "预见·先知", emoji: "🔮", role: "首席预言家·风险雷达" },
  user:       { key: "user",       name: "用户",       emoji: "👤", role: "最高审核者" },
}

export const PIPELINE_STAGES = [
  {
    id: 1, key: "intent", name: "意图理解", llm: true,
    agents: ["qianhang"],
    agentNote: "聆听用户语言，翻译为结构化需求",
  },
  {
    id: 2, key: "spec", name: "规格生成", llm: true,
    agents: ["thinker", "bole"],
    agentNote: "架构设计与技术选型",
  },
  {
    id: 3, key: "scaffold", name: "骨架实例化", llm: false,
    agents: ["tianshu"],
    agentNote: "确定性编排，零 LLM 零漂移",
  },
  {
    id: 4, key: "populate", name: "组件填充", llm: true,
    agents: ["grace"],
    agentNote: "UI/UX 创意生成，奢侈极简审美",
  },
  {
    id: 5, key: "gate", name: "质量门禁", llm: false,
    agents: ["grandmaster", "guardian"],
    agentNote: "质量×安全双门禁，P0 阻断",
  },
  {
    id: 6, key: "preview", name: "预览迭代", llm: true,
    agents: ["user"],
    agentNote: "用户最高审核，迭代回流",
  },
  {
    id: 7, key: "export", name: "导出闭环", llm: false,
    agents: ["bole"],
    agentNote: "交付呈现，建仓+部署",
  },
] as const

export type StageKey = (typeof PIPELINE_STAGES)[number]["key"]

/** T15：获取阶段的完整 Agent 信息（含名号/图标/职能） */
export function stageAgents(key: StageKey): AgentInfo[] {
  const stage = PIPELINE_STAGES.find((s) => s.key === key)
  if (!stage) return []
  return stage.agents.map((a) => FAMILY_AGENTS[a]).filter(Boolean)
}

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
