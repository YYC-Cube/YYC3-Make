import { execFile } from "node:child_process"
import { promisify } from "node:util"
import { writeFileSync, mkdirSync, unlinkSync } from "node:fs"
import { join } from "node:path"
import type { Spec } from "./spec"
import { buildDeployPlan, buildLedgerFragment, NAS_DOCKER, NAS_HOSTS, type DeployPlan } from "./deploy"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// ⑦b NAS SSH 执行器（server 专用；uid0 禁 sudo——root 授权 2026-11-27）。
// 守护：execFile 字面量数组（无 shell）；远程命令动态项仅白名单 kebab 名与
// 已断言镜像 tag；compose 经本地落盘 + scp 传输（内容不经命令行）；
// 本地输出目录走 safeOutDir 白名单根校验（禁 ..，限两个常量根）。

const exec = promisify(execFile)
const SSH_TARGET = "yyc3-45"

export interface DeployNasOptions {
  imageTag: string
  occupied?: ReadonlySet<number>
  smoke?: boolean
  /** 跳过 compose pull（镜像已经 save|load 直传 NAS 的场景——如无 GHCR 凭据的本机直传冒烟） */
  skipPull?: boolean
  /** 台账回写件输出目录（仅允许 ~/YYC-Cube/deep-analysis 或 ~/models/OPS 子树） */
  ledgerOutDir?: string
}

export interface DeployNasResult {
  plan: DeployPlan
  ledgerFragment: string
  psOutput: string
}

/** 输出目录白名单根（Mimosa 路径穿越防线：禁 ..、限常量根） */
function safeOutDir(requested?: string): string {
  const home = process.env.HOME ?? "/tmp"
  const roots = [home + "/YYC-Cube/deep-analysis", home + "/models/OPS"]
  const fallback = roots[0]
  if (!requested) return fallback
  if (requested.includes("..")) throw new Error("输出目录禁止相对上跳（..）")
  const norm = requested.startsWith("/") ? requested : join(home, requested)
  const hit = roots.find((r) => norm === r || norm.startsWith(r + "/"))
  if (!hit) throw new Error("输出目录超出白名单根（deep-analysis / models/OPS）")
  return norm
}

/** SSH 执行（数组参数；remoteCmd 为含白名单动态项的单条复合命令字符串） */
async function ssh(remoteCmd: string): Promise<string> {
  const { stdout } = await exec("ssh", [SSH_TARGET, remoteCmd])
  return stdout.trim()
}

/**
 * ⑦b 主流程：生成计划 → 传 compose → 远端 up -d → 实测 ps → 产出台账回写件。
 * （D2 推荐值：手动触发——本函数仅由 /api/deploy 显式调用）
 */
export async function deployToNas(spec: Spec, opts: DeployNasOptions): Promise<DeployNasResult> {
  const occupied = opts.occupied ?? new Set<number>()
  const plan = buildDeployPlan(spec, opts.imageTag, occupied)
  const outDir = safeOutDir(opts.ledgerOutDir)

  // 1) 远端工作区（R1）
  await ssh("mkdir -p " + plan.remoteDir)

  // 2) compose 传输：本地暂存（/tmp 固定前缀 + 白名单名）→ scp
  const staging = join("/tmp", "make-deploy-" + plan.project + "-compose.yaml")
  writeFileSync(staging, plan.composeYaml)
  try {
    await exec("scp", [staging, SSH_TARGET + ":" + plan.remoteDir + "/compose.yaml"])
  } finally {
    unlinkSync(staging)
  }

  // 3) 拉镜像 + 起服务（绝对路径 docker；R4 钉版镜像；R7 口径）
  if (!opts.skipPull) {
    await ssh(NAS_DOCKER + " compose -f " + plan.remoteDir + "/compose.yaml pull")
  }
  await ssh(NAS_DOCKER + " compose -f " + plan.remoteDir + "/compose.yaml up -d")

  // 4) 实测验收：ps 状态（真实输出回传，不猜）
  const psOutput = await ssh(NAS_DOCKER + " compose -f " + plan.remoteDir + "/compose.yaml ps")

  // 5) 台账回写件（R8；正式启用时 ledgerOutDir 指向 ~/models/OPS 子树——总账册唯一写入纪律）
  const ledgerFragment = buildLedgerFragment(spec, plan, { smoke: opts.smoke })
  const ts = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14)
  mkdirSync(outDir, { recursive: true })
  writeFileSync(join(outDir, (opts.smoke ? "SMOKE-EQ-" : "EQ-") + ts + "-" + plan.project + ".md"), ledgerFragment)

  return { plan, ledgerFragment, psOutput }
}

/** 下线（smoke 清理用）：compose down + 删工作区（追加 RETIRED 台账件） */
export async function retireFromNas(project: string, opts: { ledgerOutDir?: string } = {}): Promise<void> {
  if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(project)) throw new Error("名称不合规")
  const outDir = safeOutDir(opts.ledgerOutDir)
  const dir = "/Volume3/docker/" + project
  await ssh(NAS_DOCKER + " compose -f " + dir + "/compose.yaml down --remove-orphans || true")
  await ssh("rm -rf " + dir)
  const ts = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14)
  mkdirSync(outDir, { recursive: true })
  writeFileSync(
    join(outDir, "RETIRED-" + ts + "-" + project + ".md"),
    "# RETIRED-" + ts + "-" + project + "\n\n> 07 自建工程：工作区已删；02 应用状态=RETIRED（数据不保留，smoke 来源）\n\n",
  )
}

/** 观测：现役容器端口占用（R3 实测口径，供 occupied 合并） */
export async function nasOccupiedPorts(): Promise<Set<number>> {
  const out = await ssh(NAS_DOCKER + " ps --format '{{.Ports}}'")
  const ports = new Set<number>()
  for (const m of out.matchAll(/:(\d{2,5})->/g)) ports.add(Number(m[1]))
  return ports
}

export { NAS_HOSTS }
