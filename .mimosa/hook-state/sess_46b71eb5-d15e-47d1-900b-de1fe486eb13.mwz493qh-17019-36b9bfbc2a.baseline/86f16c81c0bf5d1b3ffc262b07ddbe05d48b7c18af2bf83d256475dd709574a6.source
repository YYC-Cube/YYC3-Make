import { afterEach, describe, expect, it } from "vitest"
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { buildSpecFromIntent } from "../spec"
import { scaffoldFromSpec } from "../scaffold"

// 阶段③ 集成测试：fixture 蓝图 → tmp 工作区（不触碰真蓝图仓，保证测试自含）

function makeFixtureBlueprint(root: string, name = "T01-fixture-tpl") {
  const dir = join(root, name)
  mkdirSync(join(dir, "app"), { recursive: true })
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "fixture", dependencies: { "@yyc3/ui": "^2.1.2" } }))
  writeFileSync(join(dir, "app/page.tsx"), "export default function P(){return null}")
  mkdirSync(join(dir, "node_modules")) // 应被排除
  writeFileSync(join(dir, "node_modules/junk.txt"), "junk")
  return dir
}

const tmps: string[] = []
afterEach(() => {
  for (const t of tmps) rmSync(t, { recursive: true, force: true })
  tmps.length = 0
})

describe("scaffoldFromSpec（③ 确定性骨架）", () => {
  it("复制白名单文件 + 排除构建产物 + 改写 name + 落盘 SPEC", () => {
    const root = mkdtempSync(join(tmpdir(), "make-scaffold-"))
    tmps.push(root)
    makeFixtureBlueprint(root)
    const outRoot = mkdtempSync(join(tmpdir(), "make-out-"))
    tmps.push(outRoot)

    const spec = buildSpecFromIntent("做一个 AI 助手「demo-app」")
    makeFixtureBlueprint(root, spec.template) // fixture 与意图推导的真实模板名对齐
    const r = scaffoldFromSpec(spec, { blueprintsRoot: root, outRoot: outRoot })

    expect(existsSync(join(r.outDir, "app/page.tsx"))).toBe(true)
    expect(existsSync(join(r.outDir, "node_modules"))).toBe(false)
    expect(JSON.parse(readFileSync(join(r.outDir, "package.json"), "utf8")).name).toBe("demo-app")
    expect(readFileSync(r.specPath, "utf8")).toContain("projectName")
    expect(r.filesCopied).toBeGreaterThanOrEqual(2)
  })

  it("幂等：同 SPEC 重跑覆盖成功；overwrite=false 报错", () => {
    const root = mkdtempSync(join(tmpdir(), "make-scaffold2-"))
    tmps.push(root)
    makeFixtureBlueprint(root)
    const outRoot = mkdtempSync(join(tmpdir(), "make-out2-"))
    tmps.push(outRoot)
    const spec = buildSpecFromIntent("crm 系统")
    makeFixtureBlueprint(root, spec.template)
    scaffoldFromSpec(spec, { blueprintsRoot: root, outRoot: outRoot })
    expect(() => scaffoldFromSpec(spec, { blueprintsRoot: root, outRoot: outRoot })).not.toThrow()
    expect(() => scaffoldFromSpec(spec, { blueprintsRoot: root, outRoot: outRoot, overwrite: false })).toThrow(/已存在/)
  })

  it("守护：非法模板目录名拒绝（穿越防线）", () => {
    const spec = buildSpecFromIntent("随便")
    const bad = { ...spec, template: "../../etc" } as typeof spec
    expect(() => scaffoldFromSpec(bad, { blueprintsRoot: "/tmp", outRoot: "/tmp" })).toThrow(/非法模板/)
  })
})
