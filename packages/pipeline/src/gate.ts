import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import type { Spec } from "./spec"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// 阶段⑤ 质量门禁 lite（M1-Stage2：纯静态可测五查；M2 升级为 lint/tsc/test/build 全门禁）
// 分级承规划 §6：P0 阻断导出 / P1 必修 / P2 提示。

export interface GateIssue {
  level: "P0" | "P1" | "P2"
  rule: string
  message: string
}

export interface GateReport {
  verdict: "P0" | "P1" | "P2" | "PASS"
  issues: GateIssue[]
  checksRun: number
}

/** 守护：硬编码密钥/凭据模式（demo 占位亦拦截——生成物零容忍） */
const SECRET_PATTERNS: Array<[string, RegExp]> = [
  ["sk-key", /sk-[a-zA-Z0-9]{16,}/],
  ["api-key-assign", /api[_-]?key\s*[:=]\s*["'][^"']{8,}["']/i],
  ["password-assign", /password\s*[:=]\s*["'][^"']{4,}["']/i],
]

/** R9 守护（数据库铁律）：SQL 拼接模式——query/execute 调用中含模板插值或字符串拼接（P0） */
const SQL_INJECTION_PATTERNS: Array<[string, RegExp]> = [
  ["sql-template-literal", /\b(?:execute|query|raw)\s*\(\s*[`"'][^`"']*(?:SELECT|INSERT|UPDATE|DELETE)[^`"']*[`"']?\s*\$\{/im],
  ["sql-concat", /["'`](?:SELECT|INSERT|UPDATE|DELETE)\s[^"'`]*["'`]\s*\+\s*\w+/im],
]

/** 递归收集产物内 .ts/.tsx 源文件（R9 扫描面；排除依赖与构建产物） */
function collectSourceFiles(dir: string, acc: string[] = [], depth = 0): string[] {
  if (depth > 6) return acc
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next" || entry === ".git" || entry === "dist") continue
    const p = join(dir, entry)
    if (statSync(p).isDirectory()) collectSourceFiles(p, acc, depth + 1)
    else if (entry.endsWith(".ts") || entry.endsWith(".tsx")) acc.push(p)
  }
  return acc
}

export function runGateLite(spec: Spec, outDir: string): GateReport {
  const issues: GateIssue[] = []
  const pagePath = join(outDir, "app/page.tsx")

  // 检查 1：首页存在（P0）
  if (!existsSync(pagePath)) {
    issues.push({ level: "P0", rule: "page-exists", message: "app/page.tsx 不存在（骨架/填充失败）" })
    return { verdict: "P0", issues, checksRun: 1 }
  }
  const page = readFileSync(pagePath, "utf8")

  // 检查 2：RSC 约束——首行 use client（P0）
  if (!page.startsWith('"use client"')) {
    issues.push({ level: "P0", rule: "use-client", message: "页面首行缺少 \"use client\"（@yyc3/ui RSC 约束）" })
  }

  // 检查 3：组件单一真值——消费 @yyc3/ui（P1）
  if (!page.includes('from "@yyc3/ui"')) {
    issues.push({ level: "P1", rule: "ui-import", message: "未消费 @yyc3/ui（单一真值组件库）" })
  }

  // 检查 4：密钥零容忍（P0，守护）
  for (const [name, re] of SECRET_PATTERNS) {
    if (re.test(page)) {
      issues.push({ level: "P0", rule: `secret-${name}`, message: `疑似硬编码凭据（${name}）` })
    }
  }

  // 检查 5：package.json name 一致（P1）
  const pkgPath = join(outDir, "package.json")
  if (!existsSync(pkgPath)) {
    issues.push({ level: "P0", rule: "pkg-exists", message: "package.json 不存在" })
  } else {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"))
    if (pkg.name !== spec.projectName) {
      issues.push({ level: "P1", rule: "pkg-name", message: `package.name=${pkg.name} ≠ SPEC.projectName` })
    }
  }

  // 检查 6（R9 守护·数据库铁律）：全产物源码 SQL 拼接零容忍（P0）
  for (const file of collectSourceFiles(outDir)) {
    const src = readFileSync(file, "utf8")
    for (const [name, re] of SQL_INJECTION_PATTERNS) {
      if (re.test(src)) {
        issues.push({ level: "P0", rule: `sql-${name}`, message: `疑似 SQL 拼接（${name}）：${file}` })
      }
    }
  }

  // 检查 7（T6 五件套校验，P2——exporter 层注入，生成期仅提示）
  for (const doc of ["LICENSE", "CONTRIBUTING.md", "SECURITY.md", "CHANGELOG.md", "README.md"]) {
    if (!existsSync(join(outDir, doc))) {
      issues.push({ level: "P2", rule: "fivefold", message: `五件套缺 ${doc}（exporter 层将自动补齐）` })
    }
  }

  // 检查 8（T2 覆盖率就绪检查，P2——生成期提示补测试；CI 阶段执行 >85% 硬阈值）
  const vitestConfig = ["vitest.config.ts", "vitest.config.mts", "vitest.config.js"].some((f) => existsSync(join(outDir, f)))
  const hasTests = collectSourceFiles(outDir).some((f) => f.includes("__tests__") || f.endsWith(".test.ts") || f.endsWith(".spec.ts"))
  if (!vitestConfig || !hasTests) {
    issues.push({ level: "P2", rule: "coverage-ready", message: `测试配置/文件未就绪（CI 阶段将执行 >85% 硬阈值——vitest: ${vitestConfig}, tests: ${hasTests}）` })
  }

  const worst = issues.some((i) => i.level === "P0")
    ? "P0"
    : issues.some((i) => i.level === "P1")
      ? "P1"
      : issues.some((i) => i.level === "P2")
        ? "P2"
        : "PASS"
  return { verdict: worst, issues, checksRun: 8 }
}

/** 导出判级（承 stages.gatesExport 语义，供⑦使用） */
export function exportAllowed(report: GateReport): boolean {
  return !(report.verdict === "P0" && report.issues.length > 0)
}
