// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// @yyc3-make/registry-sync —— 版本锚定同步工具（VERSION_ANCHOR.yaml 单向派生）
// 铁律：锚定值 = npm 实测 latest；一切依赖变更先改锚定、后同步。

export const ANCHOR_RELATIVE_PATH = "VERSION_ANCHOR.yaml"

/** 判断依赖版本串是否为锚定允许形态（semver 范围；禁 workspace:/file:/latest） */
export function isAnchorableVersion(v: string): boolean {
  if (!v) return false
  if (/^(workspace:|file:|link:)/.test(v)) return false
  if (v === "latest" || v === "*") return false
  return /^[\^~]?\d+\.\d+\.\d+(-[\w.]+)?$/.test(v)
}

/** BOM 审计：给定依赖表，返回越界（不可锚定）条目 */
export function auditBom(deps: Record<string, string>): string[] {
  return Object.entries(deps)
    .filter(([, v]) => !isAnchorableVersion(v))
    .map(([k, v]) => `${k}@${v}`)
}
