---
file: README.md
title: YYC³ 资产镜像 — UI 素材库目录索引
description: YYC³ UI 素材镜像库 — 六源正本的单向自动同步镜像、同步机制与使用规则
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-28
updated: 2026-11-28
status: stable
tags: [index, mirror, sync, ui, asset]
category: general
language: zh-CN
audience: developers,managers
complexity: basic
---

# YYC³ 资产镜像 — UI 素材库目录索引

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

## 一、目录职责

本目录是《[YYC³ 资产衔接 — UI 素材与基座脚手架路径底册](../YYC3-资产衔接-UI素材基座路径.md)》所登记六源的**工作区镜像**：把外部正本单向同步进来，供离线浏览、全链路导航与统一检索。

**五条镜像铁律**：

1. **正本为准**：外部源永远是唯一正本；本目录一律为只读镜像，禁止在镜像内直接编辑。
2. **单向同步**：只从正本流向镜像（源 → 镜像），永不反向；缺源时跳过且不删除镜像。
3. **逐字一致**：镜像文件与正本字节一致，**不适用**团队标头/标尾/变更历史规范（保持与正本相同才能被 rsync 正确同步与去重）。
4. **冻结不入镜**：`/Volumes/Development` 整卷冻结，只登记路径不复制形态；工程仓库（Component-Library 等）为代码仓，不入镜像。
5. **入库以正本计**：RAG 语料入库以正本路径为准；若扫描到镜像副本，由 G4 文件级去重门（sha256 → `dup_of`）自动标记，不会双份入库。

## 二、镜像清单（对照底册六源）

| 镜像子目录 | 源（正本） | 内容 | 体积 |
| ---- | ---- | ---- | ---- |
| `YYC3-APP-HUB/` | `/Users/yanyu/YYC-Cube/YYC3-APP-HUB.html` | 项目全景中心（122 指南 / 7 类） | 684K |
| `YYC3-六域资产/` | `/Users/yanyu/YYC-Cube/YYC3-Package-Ops/` | 六域实况明细 MD + HTML 孪生 + 版本锚 | 18M |
| `YYC3-知识库站点/` | `/Users/yanyu/YYC-Cube/personal/YYC3-Knowledge-Base/docs/` | 总枢纽 + 分类索引 + DGX 离线 HUB + 27 分类页 | 1.8M |
| `YYC3-NAS-TOS7/` | `/Users/yanyu/YYC3-DGX-Spark/YYC3-多端数据库文档/` | 系统应用清单 HTML + MD 底稿 | 88K |

> S4（/Volumes/Development，冻结）与 S6（设计规范双档，本工作区根目录正本）无需镜像。

## 三、自动同步机制

| 项 | 值 |
| ---- | ---- |
| 脚本 | [YYC3-资产镜像-同步.sh](./YYC3-资产镜像-同步.sh)（rsync -a，幂等可重跑） |
| 自动调度 | LaunchAgent `com.yyc3.ui-asset-mirror` — **每日 09:30** 自动执行，登录时亦触发一次 |
| 日志 | `.sync/sync.log`（追加式）+ `.sync/last-sync.txt`（最近摘要，供巡检与 HUB 读取） |
| 手动执行 | `bash YYC3-资产镜像-同步.sh`（退出码 0 = 全部成功；1 = 存在缺源） |

**管理命令**：

```bash
# 查看调度状态
launchctl list | grep yyc3
# 立即手动同步
bash YYC3-资产镜像-同步.sh
# 停用 / 启用自动同步
launchctl bootout gui/$(id -u)/com.yyc3.ui-asset-mirror
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.yyc3.ui-asset-mirror.plist
```

## 四、同步健康度自查

```bash
cat .sync/last-sync.txt     # missing 应为 0；changed 为本轮变更数
tail -20 .sync/sync.log     # 查看逐对象结果
```

**巡检口径**：`missing=0` 为健康；`missing>0` 说明正本被移动/删除，须回到底册更新登记路径，再重新同步。

## 五、阅读入口

- 总导航：[YYC3-UI资产-HUB.html](../YYC3-UI资产-HUB.html)（镜像优先跳转）
- 路径底册：[YYC3-资产衔接-UI素材基座路径.md](../YYC3-资产衔接-UI素材基座路径.md)
- 知识架构总索引：[README.md](../README.md)

## 六、维护约定

1. 新增镜像源：先在底册登记，再向同步脚本 `PAIRS`/`DIR_PAIRS` 追加一行，执行一次脚本并更新本 README 清单。
2. 正本迁移：底册与脚本同步改路径；镜像旧文件由 rsync 覆盖或人工清理。
3. `.sync/` 日志目录不入库（见 `.gitignore`）。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-28 | 建立镜像库：四源 38 文件首次同步；配置每日 09:30 LaunchAgent 自动同步 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
