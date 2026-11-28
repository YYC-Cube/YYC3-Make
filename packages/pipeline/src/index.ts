// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @yyc3-make/pipeline —— 七阶段生成管线（阶段机内核）
// 对应规划 §6：①意图→②规格→③骨架→④填充→⑤门禁→⑥预览迭代→⑦导出闭环
// 骨架阶段（③）确定性不经 LLM；填充阶段（④）才接入 RAG+streamUI。
// M1-Stage1 已落地：①②（buildSpecFromIntent 确定性替身）+ ③（scaffoldFromSpec）。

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
export { scaffoldFromSpec } from "./scaffold"
export type { ScaffoldOptions, ScaffoldResult } from "./scaffold"
export { deterministicEngine, getPopulateEngine } from "./populate"
export type { PopulateEngine, PopulateResult } from "./populate"
export { runGateLite, exportAllowed } from "./gate"
export type { GateIssue, GateReport } from "./gate"
export { exportProject } from "./exporter"
export type { ExportOptions, ExportResult } from "./exporter"
export {
  NAS_HOSTS, NAS_PROJECT_ROOT, NAS_DOCKER, MAKE_PORT_RANGE,
  allocateHostPort, assertImageTag, buildDeployPlan, buildLedgerFragment,
} from "./deploy"
export type { DeployPlan } from "./deploy"
export { deployToNas, retireFromNas, nasOccupiedPorts } from "./deployNas"
export type { DeployNasOptions, DeployNasResult } from "./deployNas"
export {
  llmEngine, llmConfigFromEnv, createLlmEngine,
  buildSystemPrompt, buildUserPrompt, validateLlmOutput, VERIFIED_UI_EXPORTS,
} from "./llmEngine"
export type { LlmConfig } from "./llmEngine"
