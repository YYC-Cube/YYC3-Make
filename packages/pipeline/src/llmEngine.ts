import type { Spec } from "./spec"
import { INDUSTRY_TEMPLATE_MAP } from "./spec"
import type { PopulateEngine, PopulateResult } from "./populate"
import { deterministicEngine } from "./populate"
import { writeFileSync } from "node:fs"
import { join } from "node:path"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// ④ 组件填充·LLM 引擎（M2-S3）：
// - 接口与 deterministic 同型（PopulateEngine），route 按 MAKE_LLM_PROVIDER 切换
// - 密钥经 env（MAKE_LLM_API_KEY），本包零密钥落盘
// - 提示词约束：只允许 24 个实证 @yyc3/ui 导出 + use client + 行业身份数据
// - LLM 失败自动降级 deterministic（生产可用性优先）

/** 24 个实证导出（冒烟验证集——LLM 生成代码的 import 白名单） */
export const VERIFIED_UI_EXPORTS = [
  "Accordion", "AccordionContent", "AccordionItem", "AccordionTrigger",
  "Alert", "AlertDescription", "AlertTitle",
  "Avatar", "Badge", "Button",
  "Card", "CardContent", "CardDescription", "CardHeader", "CardTitle",
  "Input", "Label", "Separator", "Skeleton", "Switch",
  "Tabs", "TabsContent", "TabsList", "TabsTrigger",
] as const

export interface LlmConfig {
  provider: string
  apiKey: string
  baseUrl?: string
  model?: string
}

/** 从 env 读取 LLM 配置（MAKE_LLM_PROVIDER / MAKE_LLM_API_KEY / MAKE_LLM_BASE_URL） */
export function llmConfigFromEnv(env: NodeJS.ProcessEnv = process.env): LlmConfig | null {
  const provider = env.MAKE_LLM_PROVIDER
  const apiKey = env.MAKE_LLM_API_KEY
  if (!provider || !apiKey) return null
  return {
    provider,
    apiKey,
    baseUrl: env.MAKE_LLM_BASE_URL ?? "https://api.openai.com/v1",
    model: env.MAKE_LLM_MODEL ?? "gpt-4o-mini",
  }
}

/** 构建系统提示词——约束 LLM 只产出合法 @yyc3/ui 消费代码 */
export function buildSystemPrompt(spec: Spec): string {
  const allowed = VERIFIED_UI_EXPORTS.join(", ")
  return [
    "You are a YYC³ UI code generator. Generate ONLY a single Next.js page component.",
    "",
    "Rules (violations will be rejected by gate):",
    "1. First line MUST be: \"use client\"",
    "2. Import ONLY from \"@yyc3/ui\" — allowed exports: " + allowed,
    "3. Use 8-12 of the allowed components (not more, not less)",
    "4. Preserve industry identity: " + spec.industry + " (template " + spec.template + ")",
    "5. Dark Tailwind style (zinc-950 bg, zinc-100 text, white/[0.02] surfaces)",
    "6. NO hardcoded secrets (sk-, api_key=, password=)",
    "7. NO SQL strings or database calls",
    "8. NO local component files — only inline in page.tsx",
    "9. Use `import * as UI from \"@yyc3/ui\"` then destructure",
    "10. Export default function HomePage() with realistic industry data",
    "",
    "Output: raw TSX code only, no markdown fences, no explanations.",
  ].join("\n")
}

/** 构建用户提示词——具体行业与页面描述 */
export function buildUserPrompt(spec: Spec, userIntent?: string): string {
  const template = INDUSTRY_TEMPLATE_MAP[spec.industry]
  return [
    "Project: " + spec.projectName,
    "Industry: " + spec.industry,
    "Template base: " + template,
    userIntent ? "User intent: " + userIntent : "",
    "Pages: " + spec.pages.join(", "),
    "",
    "Generate app/page.tsx for this " + spec.industry + " project.",
    "Include 3-5 realistic data items (names, values, statuses) relevant to the industry.",
  ].filter(Boolean).join("\n")
}

/** LLM API 调用（OpenAI-compatible chat completion） */
async function callLlm(config: LlmConfig, system: string, user: string): Promise<string> {
  const body = JSON.stringify({
    model: config.model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.7,
    max_tokens: 4000,
  })

  const res = await fetch(config.baseUrl + "/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + config.apiKey,
    },
    body,
  })

  if (!res.ok) {
    throw new Error("LLM API " + res.status + ": " + (await res.text()).slice(0, 200))
  }

  const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
  const content = json.choices?.[0]?.message?.content
  if (!content) throw new Error("LLM 返回空内容")
  // 剥离可能的 markdown 围栏
  return content.replace(/^```(?:tsx?|typescript)\n?/, "").replace(/\n?```$/, "").trim()
}

/** 验证 LLM 产出代码的基本合法性（gate-lite 预检） */
export function validateLlmOutput(code: string): { ok: boolean; reason?: string } {
  if (!code.startsWith('"use client"')) return { ok: false, reason: "缺 use client" }
  if (!code.includes('from "@yyc3/ui"')) return { ok: false, reason: "未消费 @yyc3/ui" }
  if (/sk-[a-zA-Z0-9]{16,}/.test(code)) return { ok: false, reason: "含硬编码密钥" }
  if (/api[_-]?key\s*[:=]/i.test(code)) return { ok: false, reason: "含 API key 赋值" }
  if (/SELECT|INSERT|UPDATE|DELETE/i.test(code) && /\$\{|\+/.test(code)) {
    return { ok: false, reason: "疑似 SQL 拼接" }
  }
  if (!code.includes("export default")) return { ok: false, reason: "缺默认导出" }
  return { ok: true }
}

/** LLM 引擎（PopulateEngine 实现）——LLM 失败自动降级 deterministic */
export function createLlmEngine(config: LlmConfig, userIntent?: string): PopulateEngine {
  return {
    name: "llm",
    async populate(spec: Spec, outDir: string): Promise<PopulateResult> {
      try {
        const system = buildSystemPrompt(spec)
        const user = buildUserPrompt(spec, userIntent)
        const code = await callLlm(config, system, user)
        const validation = validateLlmOutput(code)
        if (!validation.ok) {
          console.warn("[llmEngine] 验证失败，降级 deterministic:", validation.reason)
          return deterministicEngine.populate(spec, outDir)
        }
        const file = join(outDir, "app/page.tsx")
        writeFileSync(file, code)
        return { file, engine: "llm" }
      } catch (e) {
        console.warn("[llmEngine] LLM 调用失败，降级 deterministic:", e instanceof Error ? e.message : e)
        return deterministicEngine.populate(spec, outDir)
      }
    },
  }
}

/** 同步版（兼容 PopulateEngine 接口——LLM 异步内部处理） */
export const llmEngine = {
  create: createLlmEngine,
  validate: validateLlmOutput,
  systemPrompt: buildSystemPrompt,
  userPrompt: buildUserPrompt,
  configFromEnv: llmConfigFromEnv,
}
