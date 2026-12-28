# CCF | AI for students, by students.

**Campus · Care · Future** is a student-designed Vue 3 interface for Sub2API. Open the dashboard to see how your project is using AI, compare activity across models, and follow a spike in the chart down to the requests that caused it.

[![Frontend checks](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml/badge.svg)](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml)
[![Vue 3](https://img.shields.io/badge/Vue-3-40785b)](src/views/HomeView.vue)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-316798)](tsconfig.json)
[![pnpm](https://img.shields.io/badge/pnpm-10.33.0-995606)](pnpm-lock.yaml)

English · [简体中文](README_CN.md) · [日本語](README_JA.md)

[![CCF campus homepage with the original blue, cyan and green headline](assets/screens/after-home.png)](src/views/HomeView.vue)

[Page guide](#find-your-way-around) · [Run the app](#run-the-app) · [Compare the designs](#what-changed) · [Product brief](docs/PRD.md)

## Find your way around

Imagine a group project whose usage jumped on Friday. Start on the dashboard, select the week, and compare the model chart with recent activity. Open Usage for the same dates to check individual charges and export the rows you need.

| Page | Path | What you can do |
| --- | --- | --- |
| [Home](src/views/HomeView.vue) | `/home` | Enter the workspace or open the site's documentation when available. |
| [Dashboard](src/views/user/DashboardView.vue) | `/dashboard` | Change the date range and chart interval, compare models, and review recent activity. |
| [Usage](src/views/user/UsageView.vue) | `/usage` | Check billed and standard costs, inspect details, and export a CSV. |
| [Channel status](src/views/user/ChannelStatusView.vue) | `/monitor` | Check the status of channels when the site has enabled this page. |
| [Profile](src/views/user/ProfileView.vue) | `/profile` | Review your profile and personal settings. |
| [Administration](src/views/admin/DashboardView.vue) | `/admin/dashboard` | Open the site overview, usage reports and announcements. |

Available pages depend on the site's settings and your role. The [router](src/router/index.ts) sends `/` and the older `/home-v2` through `/home-v7` links to `/home`.

## Run the app

Use Node.js 24 and pnpm 10.33.0 from the repository root. These are the versions used in [CI](.github/workflows/frontend.yml).

```bash
git clone https://github.com/YifanLiu-AI/sub2api.git
cd sub2api
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev --host 127.0.0.1
```

Open `/home` at the address printed by Vite. The default is [127.0.0.1:3000/home](http://127.0.0.1:3000/home). CCF's default homepage is shown when the site has no custom home content. Live charts and workspace pages need a connected site. Without one, use the screenshots below and run `pnpm test:ui` to exercise the campus overview, model chart, pagination and optional planner with local fixtures.

```bash
pnpm test:ui
pnpm build
pnpm preview --host 127.0.0.1
```

The build checks types and writes `dist/index.html` and `dist/assets/`. Rebuilding refreshes `dist/`. For the full lint, test and build sequence, run `pnpm check`.

## What changed

CCF keeps the original page structure. The home headline uses Space Grotesk with a Nord gradient. A fine grid sits behind translucent headers, sidebars, cards and tables. Compare the same screens before and after the redesign.

| Dashboard | Usage |
| --- | --- |
| [![CCF dashboard](assets/screens/after-dashboard.png)](assets/screens/before-dashboard.png) | [![CCF usage table](assets/screens/after-usage.png)](assets/screens/before-usage.png) |
| [Before](assets/screens/before-dashboard.png) · [After](assets/screens/after-dashboard.png) | [Before](assets/screens/before-usage.png) · [After](assets/screens/after-usage.png) |

[Home comparison](docs/campus-ui.md) · [Channel monitor](assets/screens/after-monitor.png) · [Shared styles](src/style.css) · [Layout](src/components/layout/) · [Charts](src/components/charts/)

The screenshots capture the original redesign. The figures on the default landing page are fixed design copy. Open the workspace for actual usage.

## Optional budget planner

Open the planner from the home footer or Usage, or [download the standalone page](https://github.com/YifanLiu-AI/sub2api/raw/refs/heads/main/public/Budget.html). Try the [sample CSV](examples/usage.csv) or import a usage export. The local page shows how much remains and projects the end-of-month total. It supports English, Chinese and Japanese. [CSV format and calculation](docs/budget.md)

## Credits

CCF builds on [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api). The earlier project documentation credits Copyright (c) 2026 Wesley Liddick and cites [LGPL v3 or later](https://www.gnu.org/licenses/lgpl-3.0.html). The root of this checkout does not include a license file. Check the relevant upstream version for its terms.

[Contact](assets/wechat-add.png) · [Support the project](assets/wechat-pay.png)
