import { describe, expect, it } from "vitest"
import { auditBom, isAnchorableVersion } from "../index"

describe("registry-sync 锚定审计", () => {
  it("接受 semver 范围", () => {
    expect(isAnchorableVersion("^2.1.2")).toBe(true)
    expect(isAnchorableVersion("~1.0.0")).toBe(true)
    expect(isAnchorableVersion("3.6.1")).toBe(true)
    expect(isAnchorableVersion("0.1.0-canary.20261111")).toBe(true)
  })

  it("拒绝协议泄漏与浮动（铁律：禁 workspace/file/latest/*）", () => {
    expect(isAnchorableVersion("workspace:*")).toBe(false)
    expect(isAnchorableVersion("file:../ui")).toBe(false)
    expect(isAnchorableVersion("latest")).toBe(false)
    expect(isAnchorableVersion("*")).toBe(false)
    expect(isAnchorableVersion("")).toBe(false)
  })

  it("auditBom 列出越界条目（ui@2.1.0 泄漏案复现）", () => {
    const bad = auditBom({ "@yyc3/theme": "workspace:*", next: "^15.3.0", zod: "latest" })
    expect(bad).toEqual(["@yyc3/theme@workspace:*", "zod@latest"])
  })
})
