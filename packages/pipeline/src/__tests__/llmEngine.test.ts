import { describe, expect, it } from "vitest"
import { buildSpecFromIntent } from "../spec"
import {
  buildSystemPrompt,
  buildUserPrompt,
  llmConfigFromEnv,
  validateLlmOutput,
  VERIFIED_UI_EXPORTS,
} from "../llmEngine"

// M2-S3 LLM 引擎：提示词构造 / 输出验证 / 配置检测

const spec = buildSpecFromIntent("教育平台「llm-test」", { now: () => "2026-11-28T00:00:00Z" })

describe("llmConfigFromEnv", () => {
  it("两变量齐备才返回配置", () => {
    expect(llmConfigFromEnv({})).toBeNull()
    expect(llmConfigFromEnv({ MAKE_LLM_PROVIDER: "glm" })).toBeNull()
    expect(llmConfigFromEnv({ MAKE_LLM_API_KEY: "sk-xxx" })).toBeNull()
    const cfg = llmConfigFromEnv({ MAKE_LLM_PROVIDER: "glm", MAKE_LLM_API_KEY: "sk-xxx" })
    expect(cfg?.provider).toBe("glm")
    expect(cfg?.apiKey).toBe("sk-xxx")
    expect(cfg?.baseUrl).toContain("openai") // 默认 OpenAI 兼容
  })

  it("自定义 baseUrl 与 model", () => {
    const cfg = llmConfigFromEnv({
      MAKE_LLM_PROVIDER: "glm",
      MAKE_LLM_API_KEY: "k",
      MAKE_LLM_BASE_URL: "https://api.bigmodel.cn/v1",
      MAKE_LLM_MODEL: "glm-4-plus",
    })
    expect(cfg?.baseUrl).toBe("https://api.bigmodel.cn/v1")
    expect(cfg?.model).toBe("glm-4-plus")
  })
})

describe("buildSystemPrompt", () => {
  it("包含 24 白名单导出 + use client + 行业身份 + 安全规则", () => {
    const s = buildSystemPrompt(spec)
    expect(s).toContain('"use client"')
    expect(s).toContain('from "@yyc3/ui"')
    for (const name of VERIFIED_UI_EXPORTS.slice(0, 5)) {
      expect(s).toContain(name)
    }
    expect(s).toContain(spec.industry)
    expect(s).toContain(spec.template)
    expect(s).toContain("NO hardcoded secrets")
    expect(s).toContain("NO SQL")
  })
})

describe("buildUserPrompt", () => {
  it("含项目名/行业/用户意图", () => {
    const u = buildUserPrompt(spec, "做一个在线编程学习平台")
    expect(u).toContain("llm-test")
    expect(u).toContain("education")
    expect(u).toContain("在线编程学习")
  })
})

describe("validateLlmOutput（gate 预检）", () => {
  it("合法代码通过", () => {
    const code = `"use client"\nimport * as UI from "@yyc3/ui"\nexport default function P(){ return null }`
    expect(validateLlmOutput(code).ok).toBe(true)
  })

  it("缺 use client → 拒绝", () => {
    expect(validateLlmOutput('import * as UI from "@yyc3/ui"\nexport default function P(){}').ok).toBe(false)
  })

  it("含密钥 → 拒绝", () => {
    const code = `"use client"\nconst k = "sk-abcdef0123456789xyz"\nimport * as UI from "@yyc3/ui"\nexport default function P(){}`
    expect(validateLlmOutput(code).ok).toBe(false)
  })

  it("缺 ui import → 拒绝", () => {
    expect(validateLlmOutput('"use client"\nexport default function P(){}').ok).toBe(false)
  })
})
