# CCF | AI for students, by students.

**Campus · Care · Future** is a student-designed Vue 3 interface for Sub2API. Open the dashboard to see how your project is using AI, compare activity across models, and follow a spike in the chart down to the requests that caused it.

[`Frontend checks`](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml)  [`Vue 3`](src/views/HomeView.vue)  [`TypeScript`](tsconfig.json)  [`pnpm`](pnpm-lock.yaml)

English · [简体中文](README_CN.md) · [日本語](README_JA.md)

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

Open `/home` at the address printed by Vite. The default is [127.0.0.1:3000/home](http://127.0.0.1:3000/home). CCF's default homepage is shown when the site has no custom home content. Live charts and workspace pages need a connected site. Without one, run `pnpm test:ui` to exercise the campus overview, model chart, pagination and optional planner with local fixtures.

```bash
pnpm test:ui
pnpm build
pnpm preview --host 127.0.0.1
```

The build checks types and writes `dist/index.html` and `dist/assets/`. Rebuilding refreshes `dist/`. For the full lint, test and build sequence, run `pnpm check`.

## What changed

The campus page follows the system theme until you choose a preference. Services and the Python example sit side by side on wide screens and stack on a phone. Figures from the original design are marked as examples. The dashboard shows actual usage.

[Page checks](docs/campus-ui.md) · [Shared styles](src/style.css) · [Layout](src/components/layout/) · [Charts](src/components/charts/)

## Optional budget planner

Open the planner from the home footer or Usage, or [download the standalone page](https://github.com/YifanLiu-AI/sub2api/raw/refs/heads/main/public/Budget.html). Try the [sample CSV](examples/usage.csv) or import a usage export. The local page shows how much remains and projects the end-of-month total. It supports English, Chinese and Japanese. [CSV format and calculation](docs/budget.md)

## Credits

CCF builds on [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api). The earlier project documentation credits Copyright (c) 2026 Wesley Liddick and cites [LGPL v3 or later](https://www.gnu.org/licenses/lgpl-3.0.html). The root of this checkout does not include a license file. Check the relevant upstream version for its terms.

[Contact](assets/wechat-add.png) · [Support the project](assets/wechat-pay.png)
