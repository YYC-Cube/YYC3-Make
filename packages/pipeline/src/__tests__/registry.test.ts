import { describe, expect, it } from "vitest"
import { COMPONENT_REGISTRY, REFERENCE_PROJECTS, findReference, recommendComponents, verifiedComponents, componentsByCategory } from "../registry"

// T13 参考克隆注册表 + T11 组件注册表

describe("REFERENCE_PROJECTS（T13）", () => {
  it("10 代表项目，覆盖主要行业", () => {
    expect(REFERENCE_PROJECTS.length).toBe(10)
    const industries = new Set(REFERENCE_PROJECTS.map((r) => r.industry))
    expect(industries.size).toBeGreaterThanOrEqual(8)
  })

  it("每个参考有 suggestedComponents（非空数组）", () => {
    for (const r of REFERENCE_PROJECTS) {
      expect(r.suggestedComponents.length).toBeGreaterThanOrEqual(3)
      expect(r.description).toBeTruthy()
    }
  })

  it("findReference 模糊匹配", () => {
    expect(findReference("Saas-Landing")?.industry).toBe("marketing")
    expect(findReference("Nexus")?.industry).toBe("portfolio")
    expect(findReference("不存在的项目")).toBeNull()
  })
})

describe("COMPONENT_REGISTRY（T11）", () => {
  it("20 组件、8 分类全覆盖", () => {
    expect(COMPONENT_REGISTRY.length).toBeGreaterThanOrEqual(20)
    const cats = new Set(COMPONENT_REGISTRY.map((c) => c.category))
    expect(cats.size).toBe(8)
  })

  it("verifiedComponents 返回 12 个实证导出", () => {
    expect(verifiedComponents().length).toBe(12)
    expect(verifiedComponents().every((c) => c.verified)).toBe(true)
  })

  it("componentsByCategory 过滤正确", () => {
    const basics = componentsByCategory("基础")
    expect(basics.every((c) => c.category === "基础")).toBe(true)
    expect(basics.length).toBeGreaterThanOrEqual(5)
  })

  it("recommendComponents：有参考返回其推荐，无参考返回前 8 实证", () => {
    const withRef = recommendComponents(findReference("Portfolio"))
    expect(withRef).toContain("Button")
    expect(withRef.length).toBeGreaterThanOrEqual(3)
    const noRef = recommendComponents(null)
    expect(noRef.length).toBe(8)
  })
})
