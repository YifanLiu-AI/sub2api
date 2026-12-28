# CCF | AI for students, by students.

**Campus · Care · Future** 是学生为校园项目设计的 Sub2API 前端。你可以在仪表盘里看一周的 AI 用量，比较不同模型的花费，再从趋势图回到某一天的记录，查清是哪几次请求带来了变化。

[![前端检查](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml/badge.svg)](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml)
[![Vue 3](https://img.shields.io/badge/Vue-3-40785b)](src/views/HomeView.vue)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-316798)](tsconfig.json)
[![pnpm](https://img.shields.io/badge/pnpm-10.33.0-995606)](pnpm-lock.yaml)

[English](README.md) · 简体中文 · [日本語](README_JA.md)

[![CCF 校园首页，蓝绿渐变标题与深色背景](assets/screens/after-home.png)](src/views/HomeView.vue)

[页面导航](#页面导航) · [在本机运行](#在本机运行) · [改版前后](#改版前后) · [产品需求](docs/PRD.md)

## 页面导航

假设课程小组周五的用量突然升高。先在仪表盘选中这一周，对照模型分布和最近活动，再到用量页选择同一日期范围。找到费用变化最大的几条记录后，可以把明细导出给组员复核。

| 从哪里进入 | 路径 | 能做什么 |
| --- | --- | --- |
| [首页](src/views/HomeView.vue) | `/home` | 进入工作区，站点提供文档时可直接打开 |
| [仪表盘](src/views/user/DashboardView.vue) | `/dashboard` | 调整日期范围和图表粒度，比较模型用量，查看最近活动 |
| [用量记录](src/views/user/UsageView.vue) | `/usage` | 查看实际费用、标准费用与费用明细，按日期导出 CSV |
| [渠道状态](src/views/user/ChannelStatusView.vue) | `/monitor` | 站点开启后，可以在这里查看各渠道的状态 |
| [个人资料](src/views/user/ProfileView.vue) | `/profile` | 查看个人信息和偏好设置 |
| [管理仪表盘](src/views/admin/DashboardView.vue) | `/admin/dashboard` | 进入站点总览、用量统计与公告页面 |

侧栏会根据站点设置和当前角色显示入口。[路由表](src/router/index.ts)保留了旧首页链接，`/` 和 `/home-v2` 至 `/home-v7` 都会转到 `/home`。

## 在本机运行

使用与 [CI](.github/workflows/frontend.yml) 一致的 Node.js 24 和 pnpm 10.33.0，在仓库根目录运行。

```bash
git clone https://github.com/YifanLiu-AI/sub2api.git
cd sub2api
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev --host 127.0.0.1
```

打开 Vite 打印的本机地址，进入 `/home`。默认地址为 [127.0.0.1:3000/home](http://127.0.0.1:3000/home)。没有自定义首页时会显示 CCF 的校园界面。工作区和实时图表需要已连接的站点。只想检查前端时，可以对照下面的截图，用 `pnpm test:ui` 在本地检查校园首页、模型图表、分页和预算工具。

```bash
pnpm test:ui
pnpm build
pnpm preview --host 127.0.0.1
```

构建会检查类型并生成 `dist/index.html` 和 `dist/assets/`。再次构建会刷新 `dist/`。运行 `pnpm check` 可以完成代码规范、单文件一致性、测试和生产构建检查。

## 改版前后

CCF 沿用原有的页面布局。首页用 Space Grotesk 排出蓝绿渐变标题，细网格铺在深色背景上。页头、侧栏、卡片和表格使用磨砂玻璃效果，图表和数字仍放在熟悉的位置。

| 仪表盘 | 用量记录 |
| --- | --- |
| [![CCF 仪表盘](assets/screens/after-dashboard.png)](assets/screens/before-dashboard.png) | [![CCF 用量明细](assets/screens/after-usage.png)](assets/screens/before-usage.png) |
| [改版前](assets/screens/before-dashboard.png) · [改版后](assets/screens/after-dashboard.png) | [改版前](assets/screens/before-usage.png) · [改版后](assets/screens/after-usage.png) |

[首页与渠道状态对照](docs/campus-ui.md) · [全局样式](src/style.css) · [页面布局](src/components/layout/) · [图表组件](src/components/charts/)

截图来自原校园界面改版。默认首页的指标为固定展示文案，查看自己项目的实际用量请进入仪表盘。

## 需要估算这个月的预算时

首页页脚和用量页都能打开预算试算，也可[单独下载离线页](https://github.com/YifanLiu-AI/sub2api/raw/refs/heads/main/public/Budget.html)。导入[示例账单](examples/usage.csv)或用量页导出的 CSV，就能查看剩余额度与月底预计花费。试算页提供中文、英文和日文。[查看导入格式和计算方式](docs/budget.md)

## 来源与许可

CCF 基于 [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api)。原文档标注 Copyright (c) 2026 Wesley Liddick，并引用 [LGPL v3 或更高版本](https://www.gnu.org/licenses/lgpl-3.0.html)。当前仓库根目录未附许可正文，分发前请核对所用上游版本的声明。

[联系项目](assets/wechat-add.png) · [支持项目](assets/wechat-pay.png)
