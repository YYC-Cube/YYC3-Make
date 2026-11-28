---
file: README.md
title: YYC³ 项目主题与组件分类 — 目录索引
description: YYC³ 主题包与场景包分离方法 — 从存量项目萃取主题、场景与配置实例
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-11-28
updated: 2026-11-28
status: stable
tags: [index, theme, scene, classification]
category: general
language: zh-CN
audience: developers,managers
complexity: basic
---

# YYC³ 项目主题与组件分类 — 目录索引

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

本目录只回答一个问题：**如何把 160+ 个存量项目，收敛成「主题包 + 场景包 + 配置实例」**。它是主题与场景分离的方法论层，不承载具体主题规范（在《前端组件-设计文档》）与原型提示词（在《页面风格-主题设计》）。

| 层级 | 归属目录 | 本目录关系 |
| ---- | ---- | ---- |
| 方法论（主题/场景分离） | 本目录 | 定义分类与萃取路径 |
| L0 主题规范 | 前端组件-设计文档 | 被本方法拆出的主题包 |
| L3/L4 页面与提示词 | 页面风格-主题设计 | 被本方法拆出的场景包 |
| 拉取与验收 | 构建自属-UI知识库 | 方法落地为命令与门禁 |

## 二、文档清单

| 序号 | 文档 | 说明 | 版本 | 状态 |
| ---- | ---- | ---- | ---- | ---- |
| 01 | [YYC³ 项目主题与组件分类 — 主题包与场景包分离方案](./YYC3-项目主题-组件分类.md) | 从存量项目萃取主题包与场景包，实现换名即换皮 | v1.1.0 | stable |

## 三、阅读建议

1. 先读本文档，建立「核心框架 / UI 主题 / 业务场景」三层认知。
2. 再看《UI 知识库资产检索索引》§三，确认四套主题的正本位置。
3. 最后按《即拉即用基座接入 SOP》执行 `yyc3 create --theme --scenes`。

## 四、维护约定

1. 新增文档必须同步更新本 README 与资产检索索引。
2. 本目录只放方法论，不复制具体主题规范或提示词。
3. 文档更新时递增 `version`、更新 `updated`，并登记变更历史。

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-11-28 | 新建目录索引，明确方法论层定位与上下游分工 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
