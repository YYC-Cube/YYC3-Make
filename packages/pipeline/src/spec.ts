import { z } from "zod"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// SPEC 契约（阶段②产物 / 阶段③输入）——YYC3-Make 规划 §6：
// BOM 只能引用 VERSION_ANCHOR 现有条目；模板 = T01-T20 蓝图。

/** 统一 20 行业分类法（清单报告 §四）——模板映射的唯一真值 */
export const INDUSTRY_TEMPLATE_MAP = {
  "ai-platform": "T01-ai-intelligent-center",
  "enterprise-admin": "T02-admin-dashboard",
  marketing: "T03-landing-page",
  healthcare: "T04-ai-medical",
  education: "T05-learning-platform",
  "smart-city": "T06-smart-city",
  immersive: "T07-3d-portal",
  crm: "T08-crm-system",
  "data-dashboard": "T09-data-dashboard",
  "dev-tools": "T10-ai-code-ide",
  finance: "T11-financial-quant",
  music: "T12-music-player",
  devops: "T13-devops-monitor",
  saas: "T14-saas-platform",
  "ai-callcenter": "T15-ai-call-center",
  knowledge: "T16-knowledge-wiki",
  ecommerce: "T17-ecommerce-shop",
  portfolio: "T18-portfolio",
  utilities: "T19-table-converter",
  community: "T20-forum-community",
} as const

export type Industry = keyof typeof INDUSTRY_TEMPLATE_MAP

export const SpecSchema = z.object({
  /** 项目名：kebab-case，3-40 字符（防路径穿越，见 sanitizeProjectName） */
  projectName: z
    .string()
    .min(3)
    .max(40)
    .regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/, "kebab-case"),
  industry: z.enum(Object.keys(INDUSTRY_TEMPLATE_MAP) as [Industry, ...Industry[]]),
  /** 由行业推导的蓝图模板目录名（只读派生） */
  template: z.string(),
  /** 页面清单（M1 至少 1 页；阶段④填充目标） */
  pages: z.array(z.string().min(1)).min(1),
  /** 主题令牌预设（契约唯一 = @yyc3/theme，M1 默认 default） */
  theme: z.string().default("default"),
  /** T13 参考克隆：参考项目名（REFSERENCES 注册表查找，影响组件推荐） */
  reference: z.string().optional(),
  /** BOM 引用：包名→锚定版本（禁 workspace:/file:/latest，见 registry-sync） */
  bom: z.record(z.string(), z.string()).default({}),
  /** 澄清问题（千行：歧义必问；M1 规则引擎可为空） */
  clarifications: z.array(z.string()).default([]),
  createdAt: z.string(),
})

export type Spec = z.infer<typeof SpecSchema>

/** 安全净化：先拒路径形态（../、/、\、\0、空白制表），再转 kebab-case */
export function sanitizeProjectName(raw: string): string | null {
  if (!raw || /[\/\\\0]|\.\./.test(raw)) return null
  const name = raw
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
  return /^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(name) && name.length >= 3 && name.length <= 40 ? name : null
}

/** 行业关键词表（阶段① 千行的 M1 确定性替身；LLM 接入点留接口） */
const INDUSTRY_KEYWORDS: ReadonlyArray<readonly [Industry, readonly string[]]> = [
  ["crm", ["crm", "客户管理", "销售"]],
  ["healthcare", ["医疗", "健康", "诊断", "问诊"]],
  ["education", ["教育", "课程", "学习", "培训"]],
  ["smart-city", ["城市", "政务", "市民"]],
  ["finance", ["金融", "量化", "交易", "行情", "证券"]],
  ["music", ["音乐", "播放器", "歌单", "音频"]],
  ["devops", ["运维", "监控", "告警", "部署"]],
  ["saas", ["saas", "订阅", "多租户"]],
  ["ai-callcenter", ["呼叫", "客服", "外呼", "电销"]],
  ["knowledge", ["知识库", "wiki", "文档"]],
  ["ecommerce", ["电商", "商店", "商品", "购物"]],
  ["portfolio", ["作品集", "个人主页", "简历", "门户"]],
  ["utilities", ["转换", "工具", "表格"]],
  ["community", ["论坛", "社区", "帖子"]],
  ["data-dashboard", ["看板", "仪表盘", "数据大屏", "dashboard"]],
  ["dev-tools", ["ide", "编辑器", "代码"]],
  ["immersive", ["3d", "沉浸", "展厅"]],
  ["enterprise-admin", ["管理后台", "后台管理", "admin"]],
  ["ai-platform", ["ai", "智能体", "大模型", "助手", "agent", "对话"]],
  ["marketing", ["落地页", "官网", "营销", "landing"]],
]

export interface IntentContext {
  /** 可选：显式指定行业（覆盖关键词推断） */
  industryOverride?: Industry
  now?: () => string
}

/**
 * 阶段①+②（M1 确定性实现）：自然语言意图 → SPEC。
 * 规则：命中行业关键词选模板；无命中默认 marketing（最通用）；
 * 项目名取自引号内容或「做一个/创建 X」模式，失败则用 industry+时间戳。
 */
export function buildSpecFromIntent(intent: string, ctx: IntentContext = {}): Spec {
  const text = intent.toLowerCase()
  const industry =
    ctx.industryOverride ?? INDUSTRY_KEYWORDS.find(([, kws]) => kws.some((k) => text.includes(k)))?.[0] ?? "marketing"

  let projectName: string | null = null
  const quoted = intent.match(/[「"'『]([^「"'『」』]+)[」"'』]/)
  if (quoted) projectName = sanitizeProjectName(quoted[1])
  if (!projectName) {
    const made = intent.match(/(?:做一个|创建|生成|build|create)\s*([\u4e00-\u9fa5a-zA-Z0-9\- ]{2,20})/)
    if (made) projectName = sanitizeProjectName(made[1])
  }
  const finalName = projectName ?? sanitizeProjectName(`yyc3-${industry}-${Date.now().toString(36)}`)!

  return SpecSchema.parse({
    projectName: finalName,
    industry,
    template: INDUSTRY_TEMPLATE_MAP[industry],
    pages: ["index"],
    theme: "default",
    bom: { "@yyc3/ui": "^2.1.2" },
    clarifications: [],
    createdAt: ctx.now ? ctx.now() : new Date().toISOString(),
  })
}
