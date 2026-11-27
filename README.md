---
file: README.md
title: YYC3-Make（言构）— 团队自用 AI 快速构建平台
description: 描述→生产级 Next.js 项目的 AI 构建平台——pnpm monorepo（portal 门户 / pipeline 七阶段管线内核 / registry-sync 锚定同步），M0' 骨架已于 2026-11-27 实测全绿落地
author: YYC³ Team <admin@0379.email>
version: v0.1.0
created: 2026-11-27
updated: 2026-11-27
status: active
tags: [ai-builder, platform, yyc3-make, monorepo]
category: app
language: zh-CN
audience: developers
complexity: advanced
---

# YYC3-Make（言构）— 团队自用 AI 快速构建平台

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

## 是什么

对标 Figma Make 的团队自用「描述 → 生产级 Next.js 项目」平台：交互对标、引擎基于 Vercel AI SDK、资产 100% 自有（模版矩阵 + @yyc3 包 + 设计系统 + 家族规范内置）。完整规划见 docs/ 索引指向的工作区 SSOT 大纲。

## M0' 骨架（本仓现状）

| 区 | 内容 | 状态 |
|---|---|---|
| `apps/portal` | 门户（Next 15 + @yyc3/ui）：渲染七阶段管线，chat/SPEC 编辑器 M1 迭代 | ✅ 可构建 |
| `packages/pipeline` | 七阶段阶段机内核（③⑤⑦ 确定性不经 LLM 契约 + 门禁判级） | ✅ 含单测 |
| `packages/registry-sync` | 锚定审计（禁 workspace:/file:/latest 的 BOM 审计——ui@2.1.0 泄漏案回归测试） | ✅ 含单测 |
| `docs/` | 指针区（规范引用工作区 SSOT，不自备副本） | ✅ |

## 快速开始

```bash
pnpm install
pnpm test          # 根 vitest 聚合 packages 单测
pnpm build         # portal Next 构建
pnpm dev           # :3300 门户
```

## 治理

- 五段 CI（lint → type-check → test → build，self-hosted runner）；
- 版本以 `~/YYC-Cube/VERSION_ANCHOR.yaml` 为唯一真值；
- 变更走分支 + PR（main 保护）；入库内容必过实测铁律（2026-11-27 用户定案）。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v0.1.0 | 2026-11-27 | M0' 骨架落地：portal + pipeline（阶段机）+ registry-sync（BOM 审计）+ CI 五段；全链实测 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
