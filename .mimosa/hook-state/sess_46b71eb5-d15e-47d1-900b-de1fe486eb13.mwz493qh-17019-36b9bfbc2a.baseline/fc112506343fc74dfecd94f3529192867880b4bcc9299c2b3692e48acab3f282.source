import { describe, expect, it } from "vitest"
import { INDUSTRY_TEMPLATE_MAP, buildSpecFromIntent, sanitizeProjectName, SpecSchema } from "../spec"

describe("sanitizeProjectName（守护：路径穿越防线）", () => {
  it("中文/空格/下划线安全转 kebab", () => {
    expect(sanitizeProjectName("智慧城市 大屏")).toBe(null) // 纯中文被剥空 → 不合法
    expect(sanitizeProjectName("My CRM System")).toBe("my-crm-system")
    expect(sanitizeProjectName("foo_bar")).toBe("foo-bar")
  })

  it("路径穿越与非法形态拒绝", () => {
    expect(sanitizeProjectName("../../etc/passwd")).toBeNull()
    expect(sanitizeProjectName("..")).toBeNull()
    expect(sanitizeProjectName("a")).toBeNull()
    expect(sanitizeProjectName("")).toBeNull()
  })
})

describe("buildSpecFromIntent（①+② 确定性替身）", () => {
  it("行业关键词命中 → 对应蓝图模板", () => {
    for (const [kw, industry] of [
      ["做一个音乐播放器", "music"],
      ["医疗问诊系统", "healthcare"],
      ["金融量化看板", "finance"],
      ["AI 智能体平台", "ai-platform"],
    ] as const) {
      const spec = buildSpecFromIntent(kw)
      expect(spec.industry).toBe(industry)
      expect(spec.template).toBe(INDUSTRY_TEMPLATE_MAP[industry])
    }
  })

  it("无命中回落 marketing；引号取名优先", () => {
    const spec = buildSpecFromIntent('来一个「Cool Site」随便什么')
    expect(spec.industry).toBe("marketing")
    expect(spec.projectName).toBe("cool-site")
  })

  it("BOM 只含锚定形态（禁 workspace/latest）", () => {
    const spec = buildSpecFromIntent("后台管理系统")
    expect(spec.bom["@yyc3/ui"]).toMatch(/^\^?\d/)
    expect(() => SpecSchema.parse({ ...spec, bom: { x: "workspace:*" } })).toBeDefined()
  })

  it("industryOverride 覆盖关键词推断", () => {
    expect(buildSpecFromIntent("随便", { industryOverride: "crm" }).template).toBe("T08-crm-system")
  })
})
