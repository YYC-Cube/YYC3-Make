#!/bin/bash
# ============================================================
# YYC³（YanYuCloudCube™ · 注册商标）
# 言启象限 | 语枢未来
# Words Initiate Quadrants, Language Serves as Core for Future
# ============================================================
# 万象归元于云枢 | 深栈智启新纪元
# All things converge in cloud pivot; Deep stacks ignite a new era of intelligence
# ============================================================
# Copyright (c) 2026 YanYuCloudCube™（YYC³）
# Contact: admin@0379.email
# ============================================================
# @Script  : YYC3-资产镜像-同步.sh
# @Desc    : 将六源 UI 素材的正本单向同步至工作区镜像库
#            正本为准 · 缺源跳过不删除 · 幂等可重跑
# @Usage   : bash YYC3-资产镜像-同步.sh   （手动）
#            由 LaunchAgent com.yyc3.ui-asset-mirror 每日 09:30 自动执行
# ============================================================

set -uo pipefail

MIRROR_ROOT="/Users/yanyu/YYC3-DGX-Spark/YYC3-多端数据库文档/YYC3-RAG-知识架构/YYC3-资产镜像-UI素材库"
LOG_DIR="$MIRROR_ROOT/.sync"
LOG_FILE="$LOG_DIR/sync.log"
STAMP="$(date '+%Y-%m-%d %H:%M:%S')"

mkdir -p "$LOG_DIR"

log()  { echo "[$STAMP] $*" | tee -a "$LOG_FILE"; }

# ── 同步对：源 → 镜像子目录 ──────────────────────────────
# 冻结卷 /Volumes/Development 不入镜像（收情报不收形态），
# 工程仓库（Component-Library / AI-Agent-Archive）为代码仓，不入镜像。
PAIRS=(
  "/Users/yanyu/YYC-Cube/YYC3-APP-HUB.html|YYC3-APP-HUB"
  "/Users/yanyu/YYC-Cube/YYC3-Package-Ops/YYC3-六域资产-实况明细.md|YYC3-六域资产"
  "/Users/yanyu/YYC-Cube/YYC3-Package-Ops/YYC3-六域资产-实况明细.html|YYC3-六域资产"
  "/Users/yanyu/YYC-Cube/YYC3-Package-Ops/VERSION_ANCHOR.yaml|YYC3-六域资产"
  "/Users/yanyu/YYC-Cube/personal/YYC3-Knowledge-Base/docs/YYC3-KNOWLEDGE-BASE.html|YYC3-知识库站点"
  "/Users/yanyu/YYC-Cube/personal/YYC3-Knowledge-Base/docs/index.html|YYC3-知识库站点"
  "/Users/yanyu/YYC-Cube/personal/YYC3-Knowledge-Base/docs/DGX-SPARK-HUB-OFFLINE.html|YYC3-知识库站点"
  "/Users/yanyu/YYC3-DGX-Spark/YYC3-多端数据库文档/YYC3-NAS-TOS7-系统应用清单.html|YYC3-NAS-TOS7"
  "/Users/yanyu/YYC3-DGX-Spark/YYC3-多端数据库文档/YYC3-NAS-TOS7-应用中心应用清单.md|YYC3-NAS-TOS7"
)
# 目录型同步对（知识库 27 分类页 + index）
DIR_PAIRS=(
  "/Users/yanyu/YYC-Cube/personal/YYC3-Knowledge-Base/docs/YYC3-Knowledge-Base|YYC3-知识库站点/YYC3-Knowledge-Base"
)

OK=0; CHANGED=0; MISSING=0

sync_one() {
  local src="$1"
  local sub="$2"
  local dst="$MIRROR_ROOT/$sub"
  if [ ! -e "$src" ]; then
    log "MISSING  $src （源缺失，跳过且不删除镜像）"
    MISSING=$((MISSING+1))
    return
  fi
  mkdir -p "$dst"
  local out
  out="$(rsync -a --itemize-changes "$src" "$dst/" 2>&1)"
  local n
  n="$(printf '%s' "$out" | grep -c '^[<>]f' || true)"
  if [ "$n" -gt 0 ]; then
    log "UPDATE   $sub ← $(basename "$src") （$n 个文件变更）"
    CHANGED=$((CHANGED+n))
  else
    log "OK       $sub ← $(basename "$src") （无变化）"
  fi
  OK=$((OK+1))
}

log "━━━ YYC³ 资产镜像同步开始 ━━━"
for pair in "${PAIRS[@]}"; do
  sync_one "${pair%%|*}" "${pair##*|}"
done
for pair in "${DIR_PAIRS[@]}"; do
  src="${pair%%|*}"; sub="${pair##*|}"
  if [ ! -d "$src" ]; then
    log "MISSING  $src （源目录缺失，跳过）"
    MISSING=$((MISSING+1)); continue
  fi
  mkdir -p "$MIRROR_ROOT/$sub"
  out="$(rsync -a --itemize-changes "$src/" "$MIRROR_ROOT/$sub/" 2>&1)"
  n="$(printf '%s' "$out" | grep -c '^[<>]f' || true)"
  if [ "$n" -gt 0 ]; then
    log "UPDATE   $sub/ （$n 个文件变更）"
    CHANGED=$((CHANGED+n))
  else
    log "OK       $sub/ （无变化）"
  fi
  OK=$((OK+1))
done

log "汇总：同步对象 $OK 缺失 $MISSING 变更 $CHANGED"
# 最近一次同步摘要（供 HUB / 巡检读取）
{
  echo "time:      $STAMP"
  echo "pairs_ok:  $OK"
  echo "missing:   $MISSING"
  echo "changed:   $CHANGED"
  echo "next:      每日 09:30（LaunchAgent com.yyc3.ui-asset-mirror）"
} > "$LOG_DIR/last-sync.txt"

[ "$MISSING" -eq 0 ] && exit 0 || exit 1
