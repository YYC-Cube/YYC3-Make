import { afterEach, describe, expect, it } from "vitest"
import { mkdtempSync, rmSync, existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

// 端到端集成：POST /api/generate（①意图→②SPEC→③骨架）——直调 route handler，
// 蓝图根指向真实 YYC3-Blueprints 仓，产物落 tmp（守护：测试不污染工作区）。

import { fileURLToPath } from "node:url"

const HERE = fileURLToPath(new URL(".", import.meta.url))
const BLUEPRINTS = join(HERE, "../../../../../YYC3-Blueprints")
const ROUTE_MODULE = new URL("../../app/api/generate/route.ts", import.meta.url).href
const outs: string[] = []
afterEach(() => {
  for (const o of outs) rmSync(o, { recursive: true, force: true })
  outs.length = 0
})

async function callGenerate(intent: unknown) {
  const { POST } = await import(ROUTE_MODULE)
  const req = new Request("http://localhost/api/generate", {
    method: "POST",
    body: JSON.stringify(typeof intent === "string" ? { intent } : intent),
    headers: { "content-type": "application/json" },
  })
  const res = await POST(req)
  return { status: res.status, body: await res.json() }
}

describe("/api/generate 端到端（真实蓝图仓）", () => {
  it("音乐意图 → T12 模板骨架真实落盘", async () => {
    // CI 兼容：蓝图仓不可达时用 fixture（本地真实仓覆盖更强）
    const useReal = existsSync(BLUEPRINTS)
    const root = useReal ? BLUEPRINTS : (() => {
      const f = mkdtempSync(join(tmpdir(), "make-e2e-fx-")); outs.push(f)
      const dir = join(f, "T12-music-player")
      mkdirSync(join(dir, "app"), { recursive: true })
      writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "fixture", dependencies: {} }))
      writeFileSync(join(dir, "app/page.tsx"), "export default function P(){return null}")
      return f
    })()

    const outRoot = mkdtempSync(join(tmpdir(), "make-e2e-"))
    outs.push(outRoot)
    process.env.MAKE_BLUEPRINTS_ROOT = root
    process.env.MAKE_WORKSPACE_ROOT = outRoot

    const { status, body } = await callGenerate("做一个音乐播放器「e2e-music」")
    expect(status).toBe(200)
    expect(body.spec.template).toBe("T12-music-player")
    expect(existsSync(join(body.result.outDir, "package.json"))).toBe(true)
    expect(JSON.parse(readFileSync(join(body.result.outDir, "package.json"), "utf8")).name).toBe("e2e-music")
    expect(existsSync(body.result.specPath)).toBe(true)
  })

  it("非法输入 422/400（空/超长/非字符串）", async () => {
    expect((await callGenerate("")).status).toBe(400)
    expect((await callGenerate({ intent: 42 })).status).toBe(400)
    expect((await callGenerate("x".repeat(501))).status).toBe(400)
  })

  it("路径穿越意图被净化或拒绝（守护）", async () => {
    const outRoot = mkdtempSync(join(tmpdir(), "make-e2e2-"))
    outs.push(outRoot)
    process.env.MAKE_WORKSPACE_ROOT = outRoot
    const { status, body } = await callGenerate('做一个../../etc/passwd「x」')
    // 引号取名净化失败时回退时间戳名——产物名必在 outRoot 内且合法
    if (status === 200) {
      expect(body.spec.projectName).toMatch(/^[a-z0-9][a-z0-9-]*$/)
      // macOS mkdtemp 为 /var/folders 符号链接，scaffold resolve 后为 /private/... —— realpath 对齐
      const { realpathSync } = await import("node:fs")
      expect(realpathSync(body.result.outDir).startsWith(realpathSync(outRoot))).toBe(true)
    } else {
      expect(body.error).toBeTruthy()
    }
  })
})
