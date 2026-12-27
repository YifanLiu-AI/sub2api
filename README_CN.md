# CCF · 面向学生的用量仪表盘

[![前端检查](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml/badge.svg)](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml) [![Vue](https://img.shields.io/badge/Vue-3-40785b)](src/views/HomeView.vue) [![TypeScript](https://img.shields.io/badge/TypeScript-5.6-316798)](tsconfig.json) [![pnpm](https://img.shields.io/badge/pnpm-10.33.0-995606)](pnpm-lock.yaml)

[English](README.md) · 简体中文 · [日本語](README_JA.md)

这里是基于 [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api) 改造的 Vue 客户端。仓库包含首页、用量统计、图表与管理页面。你可以独立测试和构建前端，登录与真实用量需要另行配置兼容后端。

![深色背景与蓝绿色标题的 CCF 首页](assets/screens/after-home.png)

*仓内设计截图，画面中的服务状态和数字仅供展示。*

## 先验证环境

准备 Node.js 24 和 pnpm 10.33.0。若未安装 pnpm，可在当前 Node 环境执行 `npm install --global pnpm@10.33.0`。在仓库根目录依次运行以下命令。测试使用 jsdom 和样例数据，无需线上凭据。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm lint:check
pnpm exec vitest run --maxWorkers=2 --minWorkers=1
pnpm build
```

构建会检查 Vue、TypeScript 和 Vite 配置。成功后应出现 `dist/index.html` 和 `dist/assets/`。再次构建会刷新 `dist/`，请把手工文件保存在其他位置。只检查类型可运行 `pnpm typecheck`，开发时用 `pnpm test` 持续运行相关测试。

## 在本机预览

运行 `pnpm dev`，打开终端打印的本机地址。构建后可用 `pnpm preview --host 127.0.0.1` 查看静态产物。没有后端时，公开配置与业务接口可能请求失败，先以上面的独立测试确认前端工作正常。

| 变量 | 默认值 | 作用 |
|---|---|---|
| `VITE_DEV_PORT` | `3000` | 本地开发端口 |
| `VITE_DEV_PROXY_TARGET` | `http://localhost:8080` | 自有开发后端的地址 |
| `VITE_API_BASE_URL` | `/api/v1` | 构建时使用的客户端 API 路径 |

把本机覆盖值写进忽略提交的 `.env.local`，重启开发服务器。浏览器可以拿到 `VITE_` 前缀变量，请勿在其中放入密钥。

## 从哪里开始改

- [首页](src/views/HomeView.vue) 与 [路由](src/router/index.ts) 负责入口。旧链接 `/home-v2` 到 `/home-v7` 会跳转到 `/home`。
- [仪表盘](src/views/user/DashboardView.vue) 和 [图表](src/components/charts/) 区分零费用与缺失费用。缺失时显示破折号。
- [分页偏好](src/composables/usePersistedPageSize.ts) 随系统默认值隔离。更新默认值后可以检查 [候选页长](src/utils/tablePreferences.ts)。
- 修改 [文案](src/i18n/) 与 [样式](src/style.css) 时，检查中英文标题、空状态和长标签。

提交问题时请附上提交号、浏览器版本、窗口尺寸、语言和脱敏截图。回归测试使用合成数据。[CI](.github/workflows/frontend.yml) 验证前端，不会部署任何服务。

## 来源与许可

网关与原始界面来自 [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api)。原文档声明采用 [GNU LGPL v3.0 或更高版本](https://www.gnu.org/licenses/lgpl-3.0.html)。Copyright (c) 2026 Wesley Liddick。当前仓库根目录缺少许可正文，再分发前请核对相应上游版本及声明。[联系项目](assets/wechat-add.png) · [支持项目](assets/wechat-pay.png)。
