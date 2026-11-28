// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// core 子入口（浏览器安全）：无 node:fs / node:path —— 客户端组件专用。
// 骨架引擎（scaffold）仅主入口（server/route 消费）。

export { PIPELINE_STAGES, FAMILY_AGENTS, stageAgents, stageIndex, nextStage, gatesExport } from "./stages"
export type { StageKey, AgentInfo } from "./stages"
export { REFERENCE_PROJECTS, findReference, COMPONENT_REGISTRY, componentsByCategory, verifiedComponents, recommendComponents } from "./registry"
export type { ReferenceProject, ComponentMeta } from "./registry"
export {
  INDUSTRY_TEMPLATE_MAP,
  SpecSchema,
  buildSpecFromIntent,
  sanitizeProjectName,
} from "./spec"
export type { Industry, Spec, IntentContext } from "./spec"
