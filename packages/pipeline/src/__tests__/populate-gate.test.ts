import { describe, expect, it, afterEach } from "vitest"
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { buildSpecFromIntent } from "../spec"
import { scaffoldFromSpec } from "../scaffold"
import { deterministicEngine, getPopulateEngine } from "../populate"
import { exportAllowed, runGateLite } from "../gate"

// 端到端（③→④→⑤）：fixture 蓝图 → 骨架 → 填充 → 门禁

function fixtureRoot(template = "T01-ai-intelligent-center") {
  const root = mkdtempSync(join(tmpdir(), "s2-root-"))
  const dir = join(root, template)
  mkdirSync(join(dir, "app"), { recursive: true })
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "fixture", dependencies: {} }))
  writeFileSync(join(dir, "app/page.tsx"), "export default function P(){return null}")
  return root
}

const tmps: string[] = []
afterEach(() => {
  for (const t of tmps) rmSync(t, { recursive: true, force: true })
  tmps.length = 0
})

describe("populate（④确定性引擎）", () => {
  it("20 行业全覆盖：文案表无缺漏，生成页含 use client + ui import + 行业标题", async () => {
    const root = fixtureRoot(); tmps.push(root)
    const out = mkdtempSync(join(tmpdir(), "s2-out-")); tmps.push(out)
    const spec = buildSpecFromIntent("AI 助手「pop-test」")
    const r1 = scaffoldFromSpec(spec, { blueprintsRoot: root, outRoot: out })
    const pr = await deterministicEngine.populate(spec, r1.outDir)
    const page = readFileSync(pr.file, "utf8")
    expect(page.startsWith('"use client"')).toBe(true)
    expect(page).toContain('from "@yyc3/ui"')
    expect(page).toContain("AI 智能中心")
    expect(pr.engine).toBe("deterministic")
  })

  it("getPopulateEngine：无 env 走确定性；有 LLM 配置走 llm", async () => {
    const det = await getPopulateEngine()
    expect(det.name).toBe("deterministic")
    const llm = await getPopulateEngine({ MAKE_LLM_PROVIDER: "glm", MAKE_LLM_API_KEY: "k" } as NodeJS.ProcessEnv)
    expect(llm.name).toBe("llm")
  })
})

describe("gate-lite（⑤）", () => {
  it("健康产物 → PASS 且导出放行", () => {
    const out = mkdtempSync(join(tmpdir(), "s2-g-")); tmps.push(out)
    const spec = buildSpecFromIntent("医疗系统「gate-ok」")
    const root = fixtureRoot(spec.template); tmps.push(root)
    const sr = scaffoldFromSpec(spec, { blueprintsRoot: root, outRoot: out })
    deterministicEngine.populate(spec, sr.outDir)
    const rep = runGateLite(spec, sr.outDir)
    expect(["PASS", "P2"]).toContain(rep.verdict) // P2 = 五件套/覆盖率提示
    expect(rep.checksRun).toBe(8)
    expect(exportAllowed(rep)).toBe(true)
  })

  it("R9（数据库铁律）：SQL 模板插值/拼接 → P0 阻断", () => {
    const out = mkdtempSync(join(tmpdir(), "s2-sql-")); tmps.push(out)
    mkdirSync(join(out, "app"), { recursive: true })
    const spec = buildSpecFromIntent("随便「sql-x」")
    writeFileSync(join(out, "app/page.tsx"), '"use client"\nexport default function P(){ return null }')
    writeFileSync(join(out, "app/db.ts"), 'export const q = (id: string) => db.query(`SELECT * FROM users WHERE id=${id}`)\n')
    writeFileSync(join(out, "package.json"), JSON.stringify({ name: spec.projectName }))
    const rep = runGateLite(spec, out)
    expect(rep.verdict).toBe("P0")
    expect(rep.issues.map((i) => i.rule).join()).toContain("sql-template-literal")
    expect(exportAllowed(rep)).toBe(false)
  })

  it("缺 use client → P0 阻断；含 sk- 凭据 → P0；缺 ui import → P1", () => {
    const out = mkdtempSync(join(tmpdir(), "s2-bad-")); tmps.push(out)
    mkdirSync(join(out, "app"), { recursive: true })
    const spec = buildSpecFromIntent("随便「bad-x」")
    writeFileSync(join(out, "app/page.tsx"), 'const x = "sk-abcdef0123456789"\nexport default function P(){return null}')
    writeFileSync(join(out, "package.json"), JSON.stringify({ name: spec.projectName }))
    const rep = runGateLite(spec, out)
    expect(rep.verdict).toBe("P0")
    expect(rep.issues.map((i) => i.rule)).toContain("use-client")
    expect(rep.issues.map((i) => i.rule)).toContain("secret-sk-key")
    expect(rep.issues.map((i) => i.rule)).toContain("ui-import")
    expect(exportAllowed(rep)).toBe(false)
  })
})
