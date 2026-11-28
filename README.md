<div align="center">

<img src="public/yyc3-family.png" alt="YYC³ Family" width="720">

# YYC3-Make（言构）

**团队自用 AI 快速构建平台 —— 描述 → 生产级 Next.js 项目**

[![YYC³ Family](https://img.shields.io/badge/YYC%C2%B3-Family-8b5cf6?style=for-the-badge&logo=github&logoColor=white)](https://github.com/YYC-Cube)
[![Platform](https://img.shields.io/badge/Platform-NAS%20V3-06b6d4?style=for-the-badge)](http://100.65.172.88:8610)
[![CI](https://img.shields.io/badge/CI-self--hosted-22c55e?style=for-the-badge)](.github/workflows/ci.yml)
[![Tests](https://img.shields.io/badge/tests-51%2F51-brightgreen?style=for-the-badge)](vitest.config.ts)

[![Next.js](https://img.shields.io/badge/Next.js-15.3-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind-4.1-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![@yyc3/ui](https://img.shields.io/badge/%40yyc3%2Fui-2.1.2-8b5cf6?style=flat-square)](https://www.npmjs.com/package/@yyc3/ui)
[![vitest](https://img.shields.io/badge/vitest-4.1-yellow?style=flat-square&logo=vitest)](https://vitest.dev)
[![pnpm](https://img.shields.io/badge/pnpm-10.17-orange?style=flat-square&logo=pnpm)](https://pnpm.io)
[![Docker](https://img.shields.io/badge/Docker-AMD64-blue?style=flat-square&logo=docker)](Dockerfile)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

</div>

---

## 🏛️ 架构总览

```
                    ┌─────────────────────────────────────┐
                    │         YYC3-Make · 言构             │
                    │    描述 → 生产级 Next.js 项目         │
                    └──────────────┬──────────────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        │                          │                          │
        ▼                          ▼                          ▼
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│  L1 门户层    │         │  L2 编排层    │         │  L3 资产层    │
│  chat+规格卡  │◄──────► │  七阶段管线   │◄──────► │  20 行业蓝图  │
│  参考克隆     │         │  8-Agent 路由 │         │  组件注册表    │
│  项目列表     │         │  LLM 引擎    │         │  BOM 锚定    │
└──────────────┘         └──────┬───────┘         └──────────────┘
                                │                          │
        ┌───────────────────────┼──────────────────────────┘
        │                       │
        ▼                       ▼
┌──────────────┐         ┌──────────────┐
│  L4 运行层    │         │  L5 集成层    │
│  Docker 构建  │         │  GitHub 导出  │
│  E2E 冒烟    │         │  CI + GHCR   │
│  工作区      │         │  NAS V3 部署  │
└──────────────┘         └──────────────┘
```

## ⚡ 七阶段管线

| 阶段 | Agent | 确定性 | 说明 |
|:---:|:---:|:---:|---|
| ① 意图 | 🧭 言启·千行 | LLM | chat → 任务卡 |
| ② 规格 | 🤔 语枢·万物 | LLM | 任务卡 → SPEC.yaml |
| ③ 骨架 | 🧠 元启·天枢 | ✅ 确定性 | SPEC → 项目骨架（零漂移） |
| ④ 填充 | 🎨 创想·灵韵 | LLM | RAG + 白名单组件生成 |
| ⑤ 门禁 | 📚 宗师 + 🛡️ 守护 | ✅ 确定性 | 8 查（P0 阻断/P1 必修/P2 提示） |
| ⑥ 预览 | 👤 用户 | — | 代码查看 + NAS iframe |
| ⑦ 导出 | 🎯 千里·伯乐 | ✅ 确定性 | GitHub 建仓 + 五件套 + GHCR |

## 🚀 快速开始

```bash
# 克隆 & 安装
git clone git@github.com:YYC-Cube/YYC3-Make.git
cd YYC3-Make && pnpm install

# 开发（:3300）
pnpm dev

# 五段 CI
pnpm lint && pnpm type-check && pnpm test && pnpm build

# NAS 访问（团队内网）
open http://100.65.172.88:8610
```

## 📦 Monorepo 结构

```
YYC3-Make/
├── apps/portal/           # Next.js 门户（chat + 规格卡 + 预览 + 部署 UI）
├── packages/pipeline/     # 七阶段管线内核（阶段机 + SPEC + 骨架 + 填充 + 门禁 + 导出 + NAS 部署）
│   └── src/core.ts        # 浏览器安全子入口（无 node:fs）
├── packages/registry-sync/ # BOM 锚定审计
├── docs/                   # 文档架构（标准规范/架构设计/HTML-设计）
├── public/                 # 静态资产（yyc3-family.png + yyc3-icons/）
├── Dockerfile              # NAS AMD64 standalone
└── .github/workflows/      # CI + Release（GHCR）
```

## 🏷️ 标签 / Topics

`yyc3` `ai-builder` `nextjs` `react` `typescript` `tailwind` `shadcn` `monorepo` `pnpm` `docker` `nas` `self-hosted` `figma-make-alternative` `code-generation` `component-registry` `pipeline` `dark-mode` `internal-tool`

## 📊 北极星指标

| 指标 | 目标 | 端点 |
|---|---|---|
| 全流程耗时 | ≤ 30 min | `/api/generate → timing` |
| CI 一次通过率 | ≥ 90% | GitHub Actions |
| @yyc3 包复用率 | ≥ 80% | `/api/generate → bomAudit` |
| 规范达标率 | 100% | `/api/metrics` |
| 模版漂移 | 0 | 确定性骨架保证 |

## 🔗 关联仓库

| 仓 | 用途 |
|---|---|
| [YYC3-Blueprints](https://github.com/YYC-Cube/YYC3-Blueprints) | 20 行业蓝图（L-T 层） |
| [YYC3-Template-NextJS](https://github.com/YYC-Cube/YYC3-Template-NextJS) | 通用全栈基座模版 |
| [YYC3-Package-Ops](https://github.com/YYC-Cube/YYC3-Package-Ops) | 包资产运维域（台账+锚定） |

## 📄 文档

- [文档架构索引](docs/README.md)
- [五层架构](docs/架构设计/五层架构.md)
- [七阶段管线 + Agent 映射](docs/架构设计/七阶段管线.md)
- [HTML 设计指导](docs/HTML-设计/YYC3-HTML-设计指导文档.md)
- [开发标准](docs/标准规范/开发标准.md)

---

<div align="center">

**YYC³**（YanYuCloudCube™ · 注册商标）

言启象限 | 语枢未来

*Words Initiate Quadrants, Language Serves as Core for Future*

万象归元于云枢 | 深栈智启新纪元

*All things converge in cloud pivot; Deep stacks ignite a new era of intelligence*

© 2026 YanYuCloudCube™（YYC³）· [admin@0379.email](mailto:admin@0379.email)

</div>
