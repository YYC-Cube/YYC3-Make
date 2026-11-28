import { writeFileSync } from "node:fs"
import { join } from "node:path"
import type { Spec } from "./spec"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// 阶段④ 组件填充（M1-Stage2 确定性引擎 / M2-S3 LLM 引擎）：
// - 确定性：按行业文案表生成消费 @yyc3/ui 的行业样板页（与"一横"同款结构血统）
// - LLM：llmEngine.ts 实现同接口（MAKE_LLM_PROVIDER + MAKE_LLM_API_KEY env 激活）
// - 密钥由宿主 env 提供，本包不落盘；LLM 失败自动降级确定性

export interface PopulateResult {
  file: string
  engine: "deterministic" | "llm"
}

export interface PopulateEngine {
  readonly name: "deterministic" | "llm"
  populate(spec: Spec, outDir: string): PopulateResult | Promise<PopulateResult>
}

/** 行业文案表（20 行业——统一分类法；标题/副题/三条数据卡） */
const INDUSTRY_COPY: Record<string, { title: string; sub: string; stats: [string, string, string] }> = {
  "ai-platform": { title: "AI 智能中心", sub: "多模型接入 · 智能体编排 · 对话即服务", stats: ["模型 12+", "日调用 84K", "延迟 230ms"] },
  "enterprise-admin": { title: "管理后台", sub: "组织 · 权限 · 审计一体", stats: ["用户 12,847", "角色 9", "审计 100%"] },
  marketing: { title: "营销落地页", sub: "转化导向 · 秒级首屏", stats: ["首屏 0.8s", "转化 +23%", "LCP 96"] },
  healthcare: { title: "AI 医疗助手", sub: "症状采集 · 分诊建议 · 隐私优先", stats: ["科室 32", "分诊准确 91%", "隐私 本地"] },
  education: { title: "学习平台", sub: "课程 · 练习 · 成长档案", stats: ["课程 6 门", "学员 3.2K", "完课 78%"] },
  "smart-city": { title: "智慧城市中枢", sub: "城市指标 · 惠民服务 · 一网统管", stats: ["指标 4 域", "服务 8 类", "在线 99.9%"] },
  immersive: { title: "3D 沉浸门户", sub: "WebGL 展厅 · 空间叙事", stats: ["场景 60fps", "资产 2.1G", "压缩 71%"] },
  crm: { title: "CRM 客户管理", sub: "线索 · 商机 · 回款闭环", stats: ["客户 1,205", "商机 ¥2.3M", "赢单 34%"] },
  "data-dashboard": { title: "数据看板", sub: "实时指标 · 日志流 · 异常告警", stats: ["QPS 1.2K", "告警 3", "延迟 45ms"] },
  "dev-tools": { title: "AI 代码 IDE", sub: "补全 · 对话重构 · 仓库感知", stats: ["补全 41%", "语言 8", "索引 5 分钟"] },
  finance: { title: "金融量化终端", sub: "行情 · 回测 · 风控", stats: ["对 12", "回测 10 年", "回撤 -8%"] },
  music: { title: "音乐播放器", sub: "歌单 · 智能推荐 · 无损播放", stats: ["曲库 48K", "日听 2.1h", "推荐 CTR 36%"] },
  devops: { title: "DevOps 监控台", sub: "服务状态 · 部署流水 · 告警响应", stats: ["服务 27", "SLO 99.95%", "MTTR 12m"] },
  saas: { title: "SaaS 工作台", sub: "多租户 · 订阅 · 用量计费", stats: ["租户 84", "MRR ¥41K", "流失 1.2%"] },
  "ai-callcenter": { title: "AI 呼叫中心", sub: "外呼 · 转写 · 质检", stats: ["并发 120", "转写准 97%", "质检 100%"] },
  knowledge: { title: "知识库 Wiki", sub: "文档 · 检索 · 权限分级", stats: ["文档 1,832", "检索 60ms", "周活 412"] },
  ecommerce: { title: "电商商店", sub: "商品 · 购物车 · 订单履约", stats: ["SKU 860", "转化 2.8%", "退货 4%"] },
  portfolio: { title: "作品集门户", sub: "项目叙事 · 联系转化", stats: ["项目 12", "访问 8.4K/月", "咨询 +15%"] },
  utilities: { title: "效率工具", sub: "表格转换 · 批处理 · 离线可用", stats: ["格式 12", "批 5MB", "纯前端"] },
  community: { title: "社区论坛", sub: "帖子 · 板块 · 信誉体系", stats: ["帖子 9.2K", "日活 380", "回复率 64%"] },
}

/** M1-Stage2 确定性填充引擎：生成行业样板页（只消费 24 个实证导出） */
export const deterministicEngine: PopulateEngine = {
  name: "deterministic",
  populate(spec, outDir) {
    const copy = INDUSTRY_COPY[spec.industry] ?? INDUSTRY_COPY.marketing
    const page = `"use client"

// ============================================================
// ${spec.projectName} —— YYC3-Make 阶段④确定性填充产物
// 行业：${spec.industry} ｜ 模板：${spec.template} ｜ 引擎：deterministic
// 组件单一真值 = @yyc3/ui（${Object.keys(spec.bom).join(", ")}）
// ============================================================
import * as UI from "@yyc3/ui"

const { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton, Separator, Tabs, TabsContent, TabsList, TabsTrigger } = UI

const stats: [string, string, string] = ${JSON.stringify(copy.stats, null, 2)}

export default function HomePage() {
  return (
    <main className="min-h-screen space-y-8 bg-zinc-950 p-8 text-zinc-100">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">${copy.title}</h1>
        <p className="text-sm opacity-60">${copy.sub}</p>
        <Badge>${spec.projectName}</Badge>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s}>
            <CardContent className="text-2xl font-semibold">{s}</CardContent>
          </Card>
        ))}
      </section>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">总览</TabsTrigger>
          <TabsTrigger value="loading">骨架</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-3 text-sm opacity-70">
          页面深度内容由阶段④ LLM 引擎按 SPEC 生成（M1-Stage3 接入点）。
        </TabsContent>
        <TabsContent value="loading" className="flex items-center gap-3 pt-3">
          <Skeleton className="h-10 w-10 rounded-full" /><Skeleton className="h-4 w-52" />
        </TabsContent>
      </Tabs>

      <Separator />
      <Button variant="outline">开始使用</Button>
    </main>
  )
}
`
    const file = join(outDir, "app/page.tsx")
    writeFileSync(file, page)
    return { file, engine: "deterministic" }
  },
}

/** 工厂：按 env 选择引擎（LLM 配置齐备时用 llmEngine，否则确定性；密钥 env 不落盘） */
export async function getPopulateEngine(env: NodeJS.ProcessEnv = process.env): Promise<PopulateEngine> {
  if (env.MAKE_LLM_PROVIDER && env.MAKE_LLM_API_KEY) {
    const { createLlmEngine } = await import("./llmEngine")
    return createLlmEngine({ provider: env.MAKE_LLM_PROVIDER, apiKey: env.MAKE_LLM_API_KEY, baseUrl: env.MAKE_LLM_BASE_URL, model: env.MAKE_LLM_MODEL })
  }
  return deterministicEngine
}
