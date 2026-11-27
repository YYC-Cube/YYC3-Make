import type { Spec } from "./spec"

// ============================================================
// YYC³（YanYuCloudCube™ · 注册商标）
// 言启象限 | 语枢未来 · Words Initiate Quadrants, Language Serves as Core for Future
// 万象归元于云枢 | 深栈智启新纪元
// ============================================================
// Copyright (c) 2026 YanYuCloudCube™（YYC³）| admin@0379.email
// ============================================================
// ⑦b NAS V3 部署器——纯函数内核（compose 生成 / 端口分配 / 台账回写件）。
// 约束编译自 deep-analysis/yyc3-make-nas-deploy-link-20261127.md §三（R1-R9）。
// SSH 执行器见 deployNas.ts（server 专用，分离以保本文件纯函数可测）。

/** NAS 访问面（R3：双绑；实测口径） */
export const NAS_HOSTS = { tailscale: "100.65.172.88", lan: "192.168.3.45" } as const

/** 自建 Compose 线唯一工作区（R1；实测口径） */
export const NAS_PROJECT_ROOT = "/Volume3/docker"

/** NAS docker 绝对路径（V3；uid0 禁 sudo） */
export const NAS_DOCKER = "/Volume3/@apps/DockerEngine/dockerd/bin/docker"

/** Make 生成物宿主端口段（R3：04 表查重后于此段分配；与现役 31 容器实测段隔离） */
export const MAKE_PORT_RANGE = { min: 8610, max: 8699 } as const

export interface DeployPlan {
  project: string
  image: string
  hostPort: number
  composeYaml: string
  remoteDir: string
}

/** 白名单断言（复用 exporter 口径） */
function assertKebab(name: string): string {
  if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(name)) throw new Error(`名称不合规: ${name}`)
  return name
}

/** R4：镜像 tag 白名单（short sha 七位十六进制，或 explicit x.y.z semver） */
export function assertImageTag(tag: string): string {
  if (!/^[0-9a-f]{7,40}$/.test(tag) && !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(tag)) {
    throw new Error(`镜像 tag 须为 commit sha 或 semver: ${tag}`)
  }
  return tag
}

/**
 * R3：端口分配——occupied 为现役占用（04 台账 + docker ps 实测合并口径），
 * 在 MAKE_PORT_RANGE 内取最小空闲；无空闲即抛（宁可失败不可撞车）。
 */
export function allocateHostPort(occupied: ReadonlySet<number>): number {
  for (let p = MAKE_PORT_RANGE.min; p <= MAKE_PORT_RANGE.max; p++) {
    if (!occupied.has(p)) return p
  }
  throw new Error(`Make 端口段 ${MAKE_PORT_RANGE.min}-${MAKE_PORT_RANGE.max} 已耗尽`)
}

/**
 * R1-R8 编译：生成 compose.yaml（数组拼接，零模板转义面——承 M2-S1 教训）。
 * R6 体现为「不写 logging 段」；R5 healthcheck 必配；R4 镜像钉版；R3 双绑。
 */
export function buildDeployPlan(spec: Spec, imageTag: string, occupied: ReadonlySet<number>, registry = "ghcr.io/yyc-cube"): DeployPlan {
  const project = assertKebab(spec.projectName)
  const tag = assertImageTag(imageTag)
  const hostPort = allocateHostPort(occupied)
  const image = registry + "/" + project + ":" + tag
  const remoteDir = NAS_PROJECT_ROOT + "/" + project

  const composeYaml = [
    "# ============================================================",
    "# YYC³（YanYuCloudCube™ · 注册商标）· YYC3-Make ⑦b 部署产物",
    "# 工作区（R1 自建线唯一）: " + remoteDir,
    "# 镜像（R4 钉版禁 latest）: " + image,
    "# 端口（R3 双绑）: " + NAS_HOSTS.tailscale + "/" + NAS_HOSTS.lan + ":" + hostPort + " -> 3000",
    "# 日志（R6）: 不配置——继承 daemon.json 全局 50m×3",
    "# ============================================================",
    "services:",
    "  " + project + ":",
    "    image: " + image,
    "    restart: unless-stopped",
    "    environment:",
    "      - HOSTNAME=0.0.0.0",
    "    ports:",
    '      - "' + NAS_HOSTS.tailscale + ":" + hostPort + ':3000"',
    '      - "' + NAS_HOSTS.lan + ":" + hostPort + ':3000"',
    "    healthcheck:",
    '      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000/"]',
    "      interval: 30s",
    "      timeout: 5s",
    "      retries: 3",
    "",
  ].join("\n")

  return { project, image, hostPort, composeYaml, remoteDir }
}

/**
 * R8：四表台账回写件（EQ- 追加式）——内容供写入 ~/models/OPS（总账册唯一写入面）。
 * smoke 模式标注 SMOKE，正式模式 EQ- 正名。
 */
export function buildLedgerFragment(spec: Spec, plan: DeployPlan, opts: { smoke?: boolean; ts?: string } = {}): string {
  const ts = opts.ts ?? new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14)
  const prefix = opts.smoke ? "SMOKE-EQ" : "EQ"
  return [
    "# " + prefix + "-" + ts + "-" + plan.project + "（YYC3-Make ⑦b 部署登记）",
    "",
    "> 追加式条目（R8）：02 应用部署 / 03 容器实例 / 04 端口占用 / 07 自建 Compose 工程",
    "> 镜像 " + plan.image + " ｜ 工作区 " + plan.remoteDir + " ｜ 行业 " + spec.industry + "（模板 " + spec.template + "）",
    "",
    "| 台账 | 追加行 |",
    "|---|---|",
    "| 02 应用部署 | " + plan.project + " ｜ YYC3-Make 生成 ｜ " + NAS_HOSTS.tailscale + ":" + plan.hostPort + " ｜ " + (opts.smoke ? "SMOKE" : "在役") + " |",
    "| 03 容器实例 | " + plan.project + " ｜ " + plan.image + " ｜ healthcheck=wget ｜ restart=unless-stopped |",
    "| 04 端口占用 | " + plan.hostPort + "（" + NAS_HOSTS.tailscale + "+" + NAS_HOSTS.lan + "）→容器 3000 ｜ 来源 Make 段 " + MAKE_PORT_RANGE.min + "-" + MAKE_PORT_RANGE.max + " |",
    "| 07 自建工程 | " + plan.remoteDir + "/compose.yaml ｜ 管理=绝对路径 docker compose ｜ watchdog */15 自动纳管 |",
    "",
  ].join("\n")
}
