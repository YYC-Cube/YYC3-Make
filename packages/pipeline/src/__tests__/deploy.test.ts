import { describe, expect, it } from "vitest"
import { buildSpecFromIntent } from "../spec"
import { allocateHostPort, assertImageTag, buildDeployPlan, buildLedgerFragment, MAKE_PORT_RANGE, NAS_HOSTS, NAS_PROJECT_ROOT } from "../deploy"

// ⑦b 纯函数内核：compose 计划 / 端口分配 / 台账件

const spec = buildSpecFromIntent("音乐播放器「deploy-unit」", { now: () => "2026-11-27T00:00:00.000Z" })

describe("assertImageTag（R4）", () => {
  it("接受 short sha 与 semver；拒绝 latest/浮动/恶意", () => {
    expect(assertImageTag("0983831")).toBe("0983831")
    expect(assertImageTag("1.2.3")).toBe("1.2.3")
    expect(assertImageTag("1.0.0-rc.1")).toBe("1.0.0-rc.1")
    expect(() => assertImageTag("latest")).toThrow()
    expect(() => assertImageTag("*")).toThrow()
    expect(() => assertImageTag("x; rm -rf /")).toThrow()
  })
})

describe("allocateHostPort（R3）", () => {
  it("段内最小空闲；全占即抛", () => {
    expect(allocateHostPort(new Set())).toBe(MAKE_PORT_RANGE.min)
    const full = new Set<number>()
    for (let p = MAKE_PORT_RANGE.min; p <= MAKE_PORT_RANGE.max; p++) full.add(p)
    expect(() => allocateHostPort(full)).toThrow(/耗尽/)
  })
  it("跳过已占端口", () => {
    expect(allocateHostPort(new Set([MAKE_PORT_RANGE.min, MAKE_PORT_RANGE.min + 1]))).toBe(MAKE_PORT_RANGE.min + 2)
  })
})

describe("buildDeployPlan（R1-R8 编译）", () => {
  const plan = buildDeployPlan(spec, "0a1b2c3", new Set([MAKE_PORT_RANGE.min]))

  it("镜像钉版 + 工作区落自建线", () => {
    expect(plan.image).toBe("ghcr.io/yyc-cube/deploy-unit:0a1b2c3")
    expect(plan.remoteDir).toBe(NAS_PROJECT_ROOT + "/deploy-unit")
  })

  it("compose 要素：双绑 R3 / healthcheck R5 / 无 logging 段 R6 / restart", () => {
    const y = plan.composeYaml
    expect(y).toContain(NAS_HOSTS.tailscale + ":" + plan.hostPort + ":3000")
    expect(y).toContain(NAS_HOSTS.lan + ":" + plan.hostPort + ":3000")
    expect(y).toContain("healthcheck:")
    expect(y).toContain("restart: unless-stopped")
    expect(y).not.toContain("logging:") // R6：继承全局
    expect(y).not.toMatch(/\$\{/) // 零模板插值面（承 M2-S1 教训）
  })
})

describe("buildLedgerFragment（R8 四表）", () => {
  const plan = buildDeployPlan(spec, "0a1b2c3", new Set())
  const frag = buildLedgerFragment(spec, plan, { smoke: false, ts: "20261127230000" })

  it("EQ- 前缀 + 四表行齐备 + 端口/工作区/镜像在案", () => {
    expect(frag.startsWith("# EQ-20261127230000-deploy-unit")).toBe(true)
    for (const t of ["02 应用部署", "03 容器实例", "04 端口占用", "07 自建工程"]) expect(frag).toContain(t)
    expect(frag).toContain(String(plan.hostPort))
    expect(frag).toContain(plan.remoteDir)
    expect(frag).toContain(plan.image)
  })

  it("smoke 模式 SMOKE-EQ 前缀", () => {
    expect(buildLedgerFragment(spec, plan, { smoke: true, ts: "20261127230000" })).toContain("SMOKE-EQ")
  })
})
