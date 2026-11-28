// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// T13 参考克隆注册表：APP-HUB 代表项目 → 行业映射 → 风格迁移提示。
// T11 组件注册表：@yyc3/ui 308 导出 → 分类 + 描述 → 智能选件依据。

import type { Industry } from "./spec"

// ─── T13：参考项目注册表（APP-HUB 精选） ───

export interface ReferenceProject {
  name: string
  industry: Industry
  scenario: string
  description: string
  suggestedComponents: string[]
}

/** APP-HUB 代表项目 → 行业/场景/推荐组件（风格迁移种子） */
export const REFERENCE_PROJECTS: ReferenceProject[] = [
  { name: "YYC3-Saas-Landing", industry: "marketing", scenario: "landing", description: "营销落地页——Hero/定价/CTA 经典结构", suggestedComponents: ["Button", "Badge", "Card", "Separator", "Tabs"] },
  { name: "YYC3-Nexus-Portal", industry: "portfolio", scenario: "portal", description: "门户官网——sections 拆分最佳实践", suggestedComponents: ["Button", "Badge", "Card", "Avatar", "Separator", "Tabs"] },
  { name: "YYC3-Portfolio", industry: "portfolio", scenario: "portfolio", description: "作品集——56 件 shadcn 原语库", suggestedComponents: ["Button", "Badge", "Card", "Avatar", "Skeleton"] },
  { name: "YYC3-Futuristic-Dashboard", industry: "data-dashboard", scenario: "dashboard", description: "数据看板——zustand stores + e2e 完备", suggestedComponents: ["Card", "Badge", "Input", "Label", "Switch", "Skeleton"] },
  { name: "YYC3-Learning-Platform", industry: "education", scenario: "console", description: "学习平台——115 组件最大池", suggestedComponents: ["Card", "Tabs", "Input", "Label", "Button", "Badge", "Alert"] },
  { name: "YYC3-Smart-City-Platform", industry: "smart-city", scenario: "dashboard", description: "智慧城市——指标卡+服务矩阵", suggestedComponents: ["Card", "Badge", "Button", "Input", "Separator"] },
  { name: "YYC3-MusAI", industry: "music", scenario: "portal", description: "音乐 AI——music 15 包已发布", suggestedComponents: ["Card", "Badge", "Button", "Avatar", "Tabs"] },
  { name: "YYC3-Financial-Quantitative-Trading-System", industry: "finance", scenario: "dashboard", description: "金融量化——行情+回测面板", suggestedComponents: ["Card", "Badge", "Input", "Label", "Alert", "Skeleton"] },
  { name: "YYC3-HaiLan-Pro", industry: "ecommerce", scenario: "store", description: "电商原型——188 组件（需治理）", suggestedComponents: ["Card", "Badge", "Button", "Input", "Tabs"] },
  { name: "YYC3-Component-Library", industry: "dev-tools", scenario: "library", description: "组件库真值源——88+ 组件扁平导出", suggestedComponents: ["Button", "Badge", "Card", "Input", "Label", "Alert", "Skeleton", "Switch", "Tabs", "Separator", "Avatar"] },
]

/** 按名称查找参考项目 */
export function findReference(name: string): ReferenceProject | null {
  const lower = name.toLowerCase()
  return REFERENCE_PROJECTS.find((r) => r.name.toLowerCase().includes(lower) || lower.includes(r.name.toLowerCase().split("-")[1] ?? "")) ?? null
}

// ─── T11：组件注册表（@yyc3/ui 导出分类） ───

export interface ComponentMeta {
  name: string
  category: "基础" | "布局" | "导航" | "反馈" | "表单" | "数据展示" | "覆层" | "媒体"
  description: string
  verified: boolean // 24 个实证导出之一
}

/** @yyc3/ui 组件注册表（核心组件分类——完整 308 导出见 Object.keys(UI)） */
export const COMPONENT_REGISTRY: ComponentMeta[] = [
  // 基础
  { name: "Button", category: "基础", description: "按钮（多 variant + size）", verified: true },
  { name: "Badge", category: "基础", description: "徽章/标签", verified: true },
  { name: "Avatar", category: "基础", description: "头像", verified: true },
  { name: "Separator", category: "基础", description: "分隔线", verified: true },
  { name: "Skeleton", category: "基础", description: "骨架屏占位", verified: true },
  // 布局
  { name: "Card", category: "布局", description: "卡片容器（Header/Title/Description/Content）", verified: true },
  // 导航
  { name: "Tabs", category: "导航", description: "标签页（List/Trigger/Content）", verified: true },
  { name: "Accordion", category: "导航", description: "折叠面板（Item/Trigger/Content）", verified: true },
  // 反馈
  { name: "Alert", category: "反馈", description: "提示条（Title/Description）", verified: true },
  // 表单
  { name: "Input", category: "表单", description: "输入框", verified: true },
  { name: "Label", category: "表单", description: "表单标签", verified: true },
  { name: "Switch", category: "表单", description: "开关", verified: true },
  // 数据展示
  { name: "Table", category: "数据展示", description: "数据表格", verified: false },
  { name: "Chart", category: "数据展示", description: "图表容器（recharts 集成）", verified: false },
  { name: "Progress", category: "数据展示", description: "进度条", verified: false },
  // 覆层
  { name: "Dialog", category: "覆层", description: "对话框", verified: false },
  { name: "DropdownMenu", category: "覆层", description: "下拉菜单", verified: false },
  { name: "Tooltip", category: "覆层", description: "工具提示", verified: false },
  { name: "Popover", category: "覆层", description: "弹出层", verified: false },
  // 媒体
  { name: "Carousel", category: "媒体", description: "轮播（embla 集成）", verified: false },
]

/** 按分类获取组件 */
export function componentsByCategory(category: ComponentMeta["category"]): ComponentMeta[] {
  return COMPONENT_REGISTRY.filter((c) => c.category === category)
}

/** 获取已验证组件（24 实证集） */
export function verifiedComponents(): ComponentMeta[] {
  return COMPONENT_REGISTRY.filter((c) => c.verified)
}

/** 智能推荐组件（基于参考项目 + 行业上下文） */
export function recommendComponents(reference?: ReferenceProject | null): string[] {
  if (reference) return reference.suggestedComponents
  return verifiedComponents().slice(0, 8).map((c) => c.name)
}
