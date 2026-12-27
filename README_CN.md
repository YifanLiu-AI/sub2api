# CCF · 学生项目的 AI 用量与预算

[![前端检查](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml/badge.svg)](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml) [![Vue](https://img.shields.io/badge/Vue-3-40785b)](src/views/HomeView.vue) [![TypeScript](https://img.shields.io/badge/TypeScript-5.6-316798)](tsconfig.json) [![pnpm](https://img.shields.io/badge/pnpm-10.33.0-995606)](pnpm-lock.yaml)

[English](README.md) · 简体中文 · [日本語](README_JA.md)

**课程项目这个月有 20 美元，照现在的速度够用到月底吗？** CCF 把模型调用整理成一张账单，列出每个模型花了多少、月底大概会花多少，以及从明天起每天可以用多少钱。

**[下载预算试算页](https://github.com/YifanLiu-AI/sub2api/raw/refs/heads/main/public/Budget.html)** · [示例账单](examples/usage.csv) · [在线仪表盘](assets/screens/after-home.png) · [使用场景](docs/PRD.md)

[![样例账单截至 4 月 15 日花了 12 美元，预计月底会花 24 美元。](docs/demos/budget.png)](public/Budget.html)

## 先算一笔

1. 下载 `Budget.html`，用浏览器打开。页面自带一份虚构的课程项目账单。整个计算在本机完成，打开示例无需账号。
2. 4 月 15 日已经用掉 12 美元。还剩 8 美元，接下来每天可用 0.53 美元。照前半月的用量，月底会超出预算 4 美元。
3. 把预算改成 **30**。每天可用金额变成 1.20 美元，月末估算仍是 24 美元。看右侧的模型表，Tutor 占了 7.05 美元。

已有自己的账单？在[用量页](src/views/user/UsageView.vue)按月份导出 CSV，点 **预算试算**，再点 **打开 CSV**。也可以照示例填 `date,model,requests,cost` 四列。原始用量表按 `Billed Cost` 记账，每行一次请求。文件需为 UTF-8，最多 8 MiB、5 万行。

统计日默认是当月最后一条记录的日期。推算从月初开始，没有记录的日子按零计算。为了让结果有参考价值，请包含从月初到统计日的全部记录。

## 运行完整的 Vue 客户端

CCF 基于 [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api)，包含首页、仪表盘、用量图表与管理页面。要登录并查看实时数据，需要另外运行兼容的后端。

### 验证环境

准备 Node.js 24 和 pnpm 10.33.0。若未安装 pnpm，可在当前 Node 环境执行 `npm install --global pnpm@10.33.0`。在仓库根目录依次运行以下命令。测试使用 jsdom 和样例数据，无需线上凭据。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm check
```

检查包含代码规范、预算单文件、单元测试、类型和生产构建。改动[预算界面](src/budget/BudgetPlanner.vue)、[账单解析](src/budget/ledger.ts)或示例后，先运行 `pnpm budget:build` 重新生成离线页，然后执行 `pnpm check`。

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
