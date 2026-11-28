---
file: YYC3-资产衔接-UI素材基座路径.md
title: YYC³ 资产衔接 — UI 素材与基座脚手架路径底册
description: YYC³ UI 素材六源衔接底册 — 路径、概述、规模、令牌核验、分类映射、脚手架路径与镜像库同步规范
author: YYC³ Team <admin@0379.email>
version: v2.0.0
created: 2026-11-28
updated: 2026-11-28
status: stable
tags: [asset, ui, scaffold, hub, path-registry]
category: technical
language: zh-CN
audience: developers,designers,managers
complexity: intermediate
---

# YYC³ 资产衔接 — UI 素材与基座脚手架路径底册

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 核心理念

**五高架构**：高可用 | 高性能 | 高安全 | 高扩展 | 高智能
**五标体系**：标准化 | 规范化 | 自动化 | 可视化 | 智能化
**五化转型**：流程化 | 数字化 | 生态化 | 工具化 | 服务化
**五维评估**：时间维 | 空间维 | 属性维 | 事件维 | 关联维

---

## 一、定位与使用方式

本文是 YYC³ **UI 库素材与基座脚手架的资产衔接底册**：把分散在多个根目录的六处资产源登记为唯一台账，明确「路径、概述、规模、令牌符合性、可取价值」，供检索、拉取与建库时直接引用。

**配套产物**：[YYC3-UI资产-HUB.html](./YYC3-UI资产-HUB.html) — 本底册的可视化枢纽（令牌一体、全链路跳转、hash 深链）；[YYC3-资产镜像-UI素材库](./YYC3-资产镜像-UI素材库/README.md) — 四源工作区镜像（每日自动同步）。

**规范依据**：[YYC³ HTML 设计指导文档 v2.1](./YYC3-HTML-设计指导文档.md)（令牌、组件、HUB 规范）+ [YYC³ HTML 多维度组合玩法](./YYC3-HTML-多维组合玩法.md)（14 组配方与工程化门禁）。

**三条使用铁律**：

1. **单一正本**：路径以本台账登记为准；登记变更须**三处联动** — 本文件、HUB 的 `SOURCES[]`、镜像同步脚本 `PAIRS`。
2. **冻结只读**：`/Volumes/Development` 自 2026-11-26 整卷冻结（见 `FROZEN-20261126.md`），只可「收情报不收形态」，禁止直改或依赖。
3. **令牌一致**：任何从素材源派生的新页面，必须通过《设计指导文档》§十三 Checklist，令牌取值不得偏离 §二。

---

## 二、六源总览

| # | 源 | 根路径 | 定位 | 规模 | 令牌 | 形态 | 镜像 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S1 | 项目全景中心 | `/Users/yanyu/YYC-Cube/YYC3-APP-HUB.html` | 应用清单 + 指南 HUB | 122 指南 / 7 类 / 24 技能 | ✅ 合规 | 数据驱动单文件 SPA | `YYC3-APP-HUB/`（1 文件） |
| S2 | 六域资产底册 | `/Users/yanyu/YYC-Cube/YYC3-Package-Ops/` | 131 仓资产真值 | 872 条（六域） | 📄 纯数据 | MD + HTML 孪生 | `YYC3-六域资产/`（3 文件） |
| S3 | 知识库站点 | `/Users/yanyu/YYC-Cube/personal/YYC3-Knowledge-Base/docs/` | 27 分类导航网 | 27 页 / 547 项目 | ✅ 合规 | 枢纽 + 分类页互跳 | `YYC3-知识库站点/`（32 文件） |
| S4 | 工程资产卷 | `/Volumes/Development/` | 组件语料 + 脚手架 | 22,653 文档 / 40,713 组件源 | ⚠️ 冻结 | 仓库群（只读） | —（冻结不入镜） |
| S5 | NAS 应用清单 | `/Users/yanyu/YYC3-DGX-Spark/YYC3-多端数据库文档/` | 清单型页面模板 | 61 应用 / 335 面板 | ✅ 合规 | 双视图单文件 | `YYC3-NAS-TOS7/`（2 文件） |
| S6 | 设计规范双档 | 本目录（知识架构根） | 令牌与配方之源 | 2 文档 / 14 配方 | 规范本体 | MD 规范文档 | —（本目录即正本） |

---

## 三、逐源明细

### S1 · 项目全景中心（APP-HUB）

| 项 | 内容 |
| --- | --- |
| 入口 | `file:///Users/yanyu/YYC-Cube/YYC3-APP-HUB.html`（696KB / 10,716 行） |
| 镜像 | `YYC3-资产镜像-UI素材库/YYC3-APP-HUB/YYC3-APP-HUB.html`（每日 09:30 自动同步） |
| 概述 | 「YYC³ 项目全景分析中心」单文件 SPA：仪表盘、指南、技能、标准库、部署、运维、计划多视图 |
| 数据 | `GUIDES` 122 条项目指南（ai-app 35 / ai-platform 29 / infra-ops 17 / biz-system 17 / brand-web 10 / edu-life 8 / data-finance 6）；`SKILLS` 24 条 CLI 速查；`INVENTORY_20261126` 34 行盘点；25+ 个 JS 常量数组与 `I18N` 中英对象 |
| 令牌 | `:root` 定义 `--bg:#0a0a0f`、`--accent-v:#8b5cf6`、`--accent-c:#06b6d4`、`--radius:14px`，含 `.light` 变体与 `--cat-color` 分类色注入 |
| 价值 | 现成暗色仪表盘脚手架：令牌 + 明暗切换 + i18n + 侧边栏分组 + 卡片网格 + 过滤栏 + localStorage；替换数据源即成六域资产浏览器 |

### S2 · 六域资产底册（Package-Ops）

| 项 | 内容 |
| --- | --- |
| 入口 | `file:///Users/yanyu/YYC-Cube/YYC3-Package-Ops/YYC3-六域资产-实况明细.md`（1.49MB）+ 同目录 HTML 孪生版 |
| 镜像 | `YYC3-资产镜像-UI素材库/YYC3-六域资产/`（MD + HTML 孪生 17MB + VERSION_ANCHOR.yaml，共 3 文件） |
| 概述 | 131 仓资产底册（家族 113 · 外来 12 · org 镜像 6）：A 部 106 仓逐仓明细 + B 部 12 + C 部 6，每仓含「命中域计数 → 分域表格 → git ls-files 文件树」 |
| 数据 | 六域共 872 条：PKG 524（已发布 43→治理后 51）、APP 44、SKL 75、HUB 112、MCP 59、PLG 58；代表条目 `@yyc3/agent-runtime`、`00-公共基座`、`plugin-marketplace` 等 |
| 令牌 | 纯 Markdown 无样式；`@yyc3/theme`、`@yyc3/music-design-tokens` 包名佐证同源令牌体系 |
| 价值 | 872 条资产真值（版本 / 发布状态 / workspace / 文件树）是资产目录 UI 的权威数据底册；✅/⏳ 治理状态可复用为徽章组件模式 |
| 周边 | 同目录 `VERSION_ANCHOR.yaml`（版本锚）、`ledger/`、`STATUS-20261126.md` |

### S3 · 知识库站点（Knowledge-Base）

| 项 | 内容 |
| --- | --- |
| 枢纽 | `file:///Users/yanyu/YYC-Cube/personal/YYC3-Knowledge-Base/docs/YYC3-KNOWLEDGE-BASE.html`（219KB） |
| 分类页 | `file:///Users/yanyu/YYC-Cube/personal/YYC3-Knowledge-Base/docs/YYC3-Knowledge-Base/` — 27 个 `*-VISUAL-ARCHITECTURE.html` + `index.html` |
| 镜像 | `YYC3-资产镜像-UI素材库/YYC3-知识库站点/`（枢纽 + 入口 + DGX 离线 HUB + 29 项分类目录，互跳结构原样保留；27 分类页在 HUB「镜像库」视图逐页直达） |
| 概述 | 总枢纽单文件 SPA：内嵌 `DATA`（27 类 / 547 项目 JSON 注册表）→ hash 路由 `cat-…`/`project-…`；I18N 双语、localStorage 归档收藏、主题切换 |
| 互跳 | 分类页均有回枢纽链接（`../YYC3-KNOWLEDGE-BASE.html`）与全部兄弟分类页相对链接 — **静态互跳网络完整，离线可用** |
| 令牌 | `--bg:#0a0a0f`、`--bg2:#12121a`、`--bg3:#1a1a2e`、`--accent-v:#8b5cf6`、`--radius:14px`；外部引用仅 SVG 命名空间 — 零运行时依赖 |
| 价值 | 27 个同构分类页 = 「一套模板 × 数据驱动批量生成」的可验证模式，适合做 UI 库一致性回归基准；枢纽↔分类↔索引三级纯相对链接导航网可直接复用 |

### S4 · 工程资产卷（/Volumes/Development）

| 项 | 内容 |
| --- | --- |
| 入口 | `file:///Volumes/Development/`（⚠️ **整卷冻结只读**，见卷根 `FROZEN-20261126.md`） |
| 镜像 | —（冻结不入镜：收情报不收形态） |
| 概述 | 12 仓库 + 4 数据/归档：YYC3-UI-KB（二代舰队收集仓）、YYC3-KB-UI（三代 turbo monorepo）、YYC3-UI-MONO（一代整合）、yyc3-packages、yyc3-zero-ui-base、03-Templates 等 |
| 数据 | YYC3-UI-KB：md 文档 22,653、组件目录 828、组件源文件 40,713、模板目录 133；YYC3-KB-UI：30+ `ui-*` 包、`ide/` 130+ 模块、docs 18 篇治理文档 |
| 令牌 | 组件文档含 YAML front-matter 与结构化章节（设计原则 / 封装设计 / 使用示例 / Props 类型文档） |
| 约束 | 准入需过 408 行去重 CSV 门禁，仅「收情报不收形态」；`KB-UI-BOM.yaml` 已废止（真值在 `~/YYC-Cube/VERSION_ANCHOR.yaml`） |
| 价值 | RAG 语料矿（组件文档 + 源码）+ 现成治理方法论（KB-UI 四部曲）+ 业务流程范式（133 处 templates） |

### S5 · NAS TOS7 应用清单

| 项 | 内容 |
| --- | --- |
| 入口 | `file:///Users/yanyu/YYC3-DGX-Spark/YYC3-多端数据库文档/YYC3-NAS-TOS7-系统应用清单.html`（489 行）+ 同目录 MD 底稿 |
| 镜像 | `YYC3-资产镜像-UI素材库/YYC3-NAS-TOS7/`（HTML 面板 + MD 底稿，共 2 文件） |
| 概述 | 单文件离线交互面板：`APPS` 61 条（字段 id/ver/cat/name/icon/sys/dock/st/sg/port/en/desc/combo/ledger/docs/git）+ `PANEL_FULL` 335 项 + `CATS` 五分类 |
| 交互 | 双搜索联动、分类过滤、61/335 双视图切换、明暗主题（localStorage）、实时时钟、移动端抽屉侧栏 |
| 令牌 | `--bg:#0a0a0f`、`--accent-v:#8b5cf6`、`.light` 覆写、渐变 logo/favicon — 与《设计指导文档》逐字一致 |
| 口径 | HTML 为 11-28 实测（335/54 九分类），MD 为 11-23 历史底稿（287/47 八分类）；权威以《系统应用清单.md》§十五为准 |
| 价值 | 「清单 / 目录型页面」令牌合规标准模板；`statTags`/`linkTags` 渲染函数可抽取为通用卡片组件规范 |

### S6 · 设计规范双档（本目录）

| 项 | 内容 |
| --- | --- |
| 设计指导 | [YYC3-HTML-设计指导文档.md](./YYC3-HTML-设计指导文档.md)（v2.1）— 令牌、布局、组件、交互、大数据、量化、HUB 规范、新页面 Checklist |
| 组合玩法 | [YYC3-HTML-多维组合玩法.md](./YYC3-HTML-多维组合玩法.md)（v1.0）— 14 组配方、编排工程化、社区案例、12 课时教学法 |
| 概述 | 前者是「怎么写对」（令牌与门禁），后者是「怎么写好」（组合与叙事）；新页面开发 MUST 项以前者 §十三 为准 |
| 镜像 | —（本目录即正本，无需镜像） |

---

## 四、设计令牌符合性核验

六源统一收敛到《设计指导文档》§二 令牌体系（核验日期 2026-11-28）：

| 令牌 | 标准值 | S1 | S3 | S5 | 结论 |
| --- | --- | --- | --- | --- | --- |
| `--bg` | `#0a0a0f` | ✅ | ✅ | ✅ | 三源逐字一致 |
| `--bg2` | `#12121a` | ✅ | ✅ | ✅ | 一致 |
| `--bg3` | `#1a1a2e` | — | ✅ | — | 一致 |
| `--accent-v` | `#8b5cf6` | ✅ | ✅ | ✅ | 一致 |
| `--accent-c` | `#06b6d4` | ✅ | ✅ | ✅ | 一致 |
| `--radius` | `14px` | ✅ | ✅ | ✅ | 一致 |
| `.light` 覆写 | §2.2 | ✅ | ✅ | ✅ | 明暗双主题齐备 |
| 零依赖 | 无 CDN/npm | ✅ | ✅ | ✅ | 单文件可邮件传输 |

**结论**：三个 HTML 资产源与设计规范**同源同构**，可安全互跳与互相嵌入；派生新页面只换数据不换令牌。

---

## 五、分类体系映射（建库用）

各源分类口径不同，入库时按本表映射到统一类目：

| 统一类目 | S1（7 类） | S2（六域） | S3（27 分类节选） | S5（五分类） |
| --- | --- | --- | --- | --- |
| `ai-app` | ai-app / ai-platform | APP | AI-应用工具 / AI-模型服务 / Agent | — |
| `infra-ops` | infra-ops | HUB / MCP | Cloud-云原生 / Shell-终端 | 系统应用 |
| `biz-system` | biz-system / data-finance | PKG（业务包） | Business-商业应用 / Finance-金融量化 | 面板线 nas- |
| `ui-figma` | brand-web | —（见 S4 组件仓） | Design-设计资源 / UI-界面组件 | — |
| `dev-guide` | edu-life | SKL | Skills-技能包 / Tool-开发工具链 | 自建线 yyc3- |
| `dataset` | — | —（S2 之 B 部） | Model-训练数据 / NVIDIA-官方文库 | 第三方 / 未装推荐 |

> 映射原则：`ai-app`/`ui-figma`/`dev-guide`/`spec-standard` 沿用 RAG 构建文档第 02 章 §2.5 的 11 类口径；未列源补 `unknown` + 人工队列。

---

## 六、基座脚手架可取路径

| 优先级 | 路径 | 形态 | 状态 |
| --- | --- | --- | --- |
| ★★★ | `file:///Volumes/Development/YYC3-UI-MONO/blueprints` | T01–T20 共 20 个 Next.js 完整模板（next.config.ts + package.json + app/components/lib + verify-all.sh） | ⚠️ 冻结（参照复制，勿直改） |
| ★★★ | `file:///Users/yanyu/YYC-Cube/personal/YYC3-Component-Library` | `@yyc3/ui@2.1.3` / `@yyc3/theme@2.2.0` 真值源 | 可用 |
| ★★☆ | `file:///Volumes/Development/YYC3-UI-KB/yyc3-monorepo` | turbo + pnpm + vite.lib.config | ⚠️ 冻结 |
| ★★☆ | `file:///Volumes/Development/03-Templates` | 16 行业分类模板 | ⚠️ 冻结 |
| ★☆☆ | `file:///Volumes/Development/yyc3-zero-ui-base` | 零 UI 基座 | ⚠️ 冻结 |
| ★☆☆ | `file:///Users/yanyu/YYC-Cube/personal/YYC3-AI-Agent-Archive` | 六域最全仓（PKG×101 · HUB×105 · MCP×30 · PLG×32） | 可用 |
| HTML 线 | S1 / S3 / S5 三源抽壳 | 单文件 SPA 骨架（数据驱动 + hash 路由 + 令牌层） | 可用 |

**取用流程**：冻结卷只读参照 → 复制到工作区 → 过 RAG 构建文档第 04 章准入清单 → 按《即拉即用基座接入 SOP》七步接入 → 验收。

---

## 七、工作区镜像库与自动同步

四源资产已复用至工作区镜像库 `YYC3-资产镜像-UI素材库/`（4 源 · 38 文件 · 约 21MB），并配置每日自动同步。**镜像库 38 个文件的逐文件直达入口见 [YYC3-UI资产-HUB.html](./YYC3-UI资产-HUB.html) 的「镜像库」视图**（27 个知识库分类页逐页可达）。

### 7.1 镜像清单（与同步脚本 PAIRS/DIR_PAIRS 一一对应）

| 镜像子目录 | 正本源 | 文件 | 明细 |
| --- | --- | ---: | --- |
| `YYC3-APP-HUB/` | S1 `/Users/yanyu/YYC-Cube/YYC3-APP-HUB.html` | 1 | 项目全景中心单文件 |
| `YYC3-六域资产/` | S2 `/Users/yanyu/YYC-Cube/YYC3-Package-Ops/` | 3 | 实况明细 MD（1.4MB）+ HTML 孪生（17MB）+ VERSION_ANCHOR.yaml |
| `YYC3-知识库站点/` | S3 `/Users/yanyu/YYC-Cube/personal/YYC3-Knowledge-Base/docs/` | 32 | 总枢纽 + 站点入口 + DGX 离线 HUB + 分类目录 29 项（27 分类页 + index + README；互跳结构原样保留） |
| `YYC3-NAS-TOS7/` | S5 `/Users/yanyu/YYC3-DGX-Spark/YYC3-多端数据库文档/` | 2 | 系统应用清单 HTML + MD 底稿 |

### 7.2 自动同步机制

| 项 | 值 |
| --- | --- |
| 脚本 | `YYC3-资产镜像-UI素材库/YYC3-资产镜像-同步.sh`（rsync -a 单向、幂等、缺源跳过不删除） |
| 调度 | LaunchAgent `com.yyc3.ui-asset-mirror` — **每日 09:30 + 登录触发**（plist 副本存于镜像库内） |
| 日志 | `.sync/sync.log`（追加）+ `.sync/last-sync.txt`（最近摘要） |
| 健康度 | `last-sync.txt` 的 `missing=0` 为健康；`missing>0` 说明正本迁移，回本台账 §三 更新登记后重同步 |
| 不入镜 | S4 冻结卷（收情报不收形态）；工程仓库（代码仓非文档）；S6（本目录即正本） |

### 7.3 管理命令

```bash
launchctl list | grep yyc3                                  # 查看调度状态
bash YYC3-资产镜像-UI素材库/YYC3-资产镜像-同步.sh              # 立即手动同步（退出码 1 = 有缺源）
cat YYC3-资产镜像-UI素材库/.sync/last-sync.txt                # 最近同步摘要
launchctl bootout gui/$(id -u)/com.yyc3.ui-asset-mirror     # 停用自动同步
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.yyc3.ui-asset-mirror.plist   # 启用
```

### 7.4 镜像五铁律

1. **正本为准**：外部源永远是唯一正本；镜像一律只读，禁止在镜像内直接编辑。
2. **单向同步**：只从正本流向镜像，永不反向；缺源时跳过且不删除镜像。
3. **逐字一致**：镜像与正本字节一致（sha256 核验），**不适用**团队标头/标尾规范 — 保持与正本相同才能被 rsync 正确同步与去重。
4. **冻结不入镜**：`/Volumes/Development` 只登记路径不复制形态；工程仓库不入镜像。
5. **入库以正本计**：RAG 语料入库以正本路径为准；镜像副本由 G4 文件级去重门（sha256 → `dup_of`）自动标记，不会双份入库。

> 新增镜像源流程：本台账 §三 登记 → 同步脚本 `PAIRS` 追加一行 → 执行一次脚本 → 更新镜像库 README 清单与 HUB「镜像库」视图 → 本节清单登记（五处联动）。

---

## 八、关联文档

- [YYC³ HTML 设计指导文档](./YYC3-HTML-设计指导文档.md) — 令牌、组件与 HUB 规范本体
- [YYC³ HTML 多维度组合玩法](./YYC3-HTML-多维组合玩法.md) — 14 组组合配方
- [YYC3-UI资产-HUB.html](./YYC3-UI资产-HUB.html) — 本底册可视化枢纽
- [YYC³ 资产镜像库](./YYC3-资产镜像-UI素材库/README.md) — 四源工作区镜像与自动同步
- [YYC³ RAG 知识架构总索引](./README.md) — 空间地图与闭环导航
- [YYC³ UI 知识库资产检索索引](./YYC3-构建自属-UI知识库/YYC3-UI知识库-资产检索索引.md) — 主题与组件正本台账
- [YYC³ 即拉即用基座架构接入 SOP](./YYC3-构建自属-UI知识库/YYC3-基座架构-即拉即用接入SOP.md) — 拉取与验收程序
- RAG 构建文档第 04 章（语料治理与源准入）— `/Users/yanyu/YYC3-DGX-Spark/YYC3-多端数据库文档/YYC3-RAG-构建文档/04-语料治理与源接入.md`

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-28 | 新建六源资产衔接底册：路径、概述、令牌核验、分类映射、脚手架路径与 HUB 使用说明 | YYC³ Team |
| v1.1.0 | 2026-11-28 | 新增第七章「工作区镜像与自动同步」：四源 38 文件镜像入库，配置每日 09:30 LaunchAgent 自动同步 | YYC³ Team |
| v2.0.0 | 2026-11-28 | 按新规范重构：移除旧「配套 HUB 使用说明」章节（要点并入 §一 / §七 / HUB 本体）；§七 扩为镜像库全量规范（清单 · 机制 · 管理命令 · 五铁律 · 五处联动）；总览与逐源补镜像字段；配套 HUB 升 v1.2（新增镜像库视图，38 文件全覆盖） | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
