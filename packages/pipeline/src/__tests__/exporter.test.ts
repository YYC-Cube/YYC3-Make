import { describe, expect, it, afterEach } from "vitest"
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, existsSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { buildSpecFromIntent } from "../spec"
import { scaffoldFromSpec } from "../scaffold"
import { deterministicEngine } from "../populate"
import { exportProject } from "../exporter"

// ⑦导出闭环 e2e（local 模式真跑 git；github 模式由 Stage C 真冒烟）

function makeFixture(root: string, template: string) {
  const dir = join(root, template)
  mkdirSync(join(dir, "app"), { recursive: true })
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "fixture", dependencies: {} }))
  writeFileSync(join(dir, "app/page.tsx"), "export default function P(){return null}")
}

const tmps: string[] = []
afterEach(() => {
  for (const t of tmps) rmSync(t, { recursive: true, force: true })
  tmps.length = 0
})

describe("exportProject（⑦）", () => {
  it("local 模式：gate 放行 → git init+commit → README/.gitignore 补齐 → 复制到 targetRoot", async () => {
    const root = mkdtempSync(join(tmpdir(), "ex-root-")); tmps.push(root)
    const out = mkdtempSync(join(tmpdir(), "ex-out-")); tmps.push(out)
    const target = mkdtempSync(join(tmpdir(), "ex-target-")); tmps.push(target)
    const spec = buildSpecFromIntent("教育平台「export-demo」")
    makeFixture(root, spec.template)
    const sr = scaffoldFromSpec(spec, { blueprintsRoot: root, outRoot: out })
    deterministicEngine.populate(spec, sr.outDir)

    const r = await exportProject(spec, sr.outDir, { mode: "local", targetRoot: target })
    expect(r.mode).toBe("local")
    expect(r.commit).toMatch(/^[0-9a-f]{7,}$/)
    expect(["PASS", "P2"]).toContain(r.gateVerdict) // P2 = 五件套/覆盖率提示（exporter 自动补齐）
    expect(existsSync(join(r.targetDir, "README.md"))).toBe(true)
    expect(existsSync(join(r.targetDir, ".gitignore"))).toBe(true)
    expect(existsSync(join(r.targetDir, ".git"))).toBe(false) // local 复制排除 .git
    expect(readFileSync(join(r.targetDir, "README.md"), "utf8")).toContain("export-demo")
    // M2-S1：部署 DNA 注入
    expect(existsSync(join(r.targetDir, ".github", "workflows", "release.yml"))).toBe(true)
    expect(readFileSync(join(r.targetDir, ".github", "workflows", "release.yml"), "utf8")).toContain("ghcr.io")
    // M2-S5：五件套补全
    for (const f of ["LICENSE", "CONTRIBUTING.md", "SECURITY.md", "CHANGELOG.md"]) {
      expect(existsSync(join(r.targetDir, f))).toBe(true)
    }
    expect(readFileSync(join(r.targetDir, "CHANGELOG.md"), "utf8")).toContain("1.0.0")
  })

  it("gate 阻断：坏产物（缺 use client + sk- 凭据）→ 抛导出阻断", async () => {
    const out = mkdtempSync(join(tmpdir(), "ex-bad-")); tmps.push(out)
    mkdirSync(join(out, "app"), { recursive: true })
    const spec = buildSpecFromIntent("随便「bad-exp」")
    writeFileSync(join(out, "app/page.tsx"), 'const k = "sk-abcdef0123456789abc"\nexport default function P(){return null}')
    writeFileSync(join(out, "package.json"), JSON.stringify({ name: spec.projectName }))
    await expect(
      exportProject(spec, out, { mode: "local", targetRoot: join(out, "t") }),
    ).rejects.toThrow(/导出阻断/)
  })
})
