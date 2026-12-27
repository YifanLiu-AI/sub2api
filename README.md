# CCF · AI usage and budgets for students

[![Frontend](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml/badge.svg)](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml) [![Vue](https://img.shields.io/badge/Vue-3-40785b)](src/views/HomeView.vue) [![TypeScript](https://img.shields.io/badge/TypeScript-5.6-316798)](tsconfig.json) [![pnpm](https://img.shields.io/badge/pnpm-10.33.0-995606)](pnpm-lock.yaml)

English · [简体中文](README_CN.md) · [日本語](README_JA.md)

**Will a $20 project budget last until the end of the month?** CCF turns model usage into a daily allowance, a month-end estimate and a breakdown by model.

**[Download the budget planner](https://github.com/YifanLiu-AI/sub2api/raw/refs/heads/main/public/Budget.html)** · [Sample CSV](examples/usage.csv) · [Web client preview](assets/screens/after-home.png)

[![A sample project spent $12 by April 15 and is on track to spend $24.](docs/demos/budget-en.png)](public/Budget.html)

## Try the planner

1. Open `Budget.html` in your browser. A fictional class project is already loaded. The file works offline without an account.
2. By April 15 the project has spent $12. With $8 left, the team can spend $0.53 a day. Continuing at the same pace would put them $4 over budget.
3. Change the monthly budget to **30**. The daily allowance rises to $1.20. The forecast stays at $24. Tutor accounts for $7.05 of the spending so far.

To use your own data, export a month of CSV from the [usage page](src/views/user/UsageView.vue), choose **Budget planner**, then **Open CSV**. Each row in the dashboard export counts as one request at its `Billed Cost`. You can also use the four-column sample with `date,model,requests,cost`. Use UTF-8, up to 8 MiB and 50,000 rows.

The last entry in a month sets the initial cutoff. The estimate averages spending from the first of that month through the selected day. Missing days count as zero, so include the entire period.

## Run the Vue client

CCF is a student-focused web client based on [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api). It includes a landing page, dashboards, usage charts and administration views. Login and live usage require a separate, compatible backend.

### Reproduce the frontend checks

Use Node.js 24 and pnpm 10.33.0. If pnpm is missing, install that version in your Node environment with `npm install --global pnpm@10.33.0`. Start in the repository root. Tests run in jsdom with fixtures and require no live service credentials.

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm check
```

The checks cover linting, the portable page, unit tests, types and the production build. After changing the [planner](src/budget/BudgetPlanner.vue), [ledger](src/budget/ledger.ts) or sample CSV, run `pnpm budget:build` to regenerate the file, then `pnpm check`.

A successful build type-checks the application and Vite configuration, then writes `dist/index.html` and hashed files to `dist/assets/`. Vite refreshes `dist/` on rebuild. Keep manually created files elsewhere. Run `pnpm typecheck` for just the type checks or `pnpm test` in watch mode.

## Preview a change

Use `pnpm dev` and open the local URL printed by Vite. After building, `pnpm preview --host 127.0.0.1` serves the static bundle without the API server. A real login or live usage data requires a compatible backend you control. The public settings request can fail when working offline.

| Setting | Default | Purpose |
|---|---|---|
| `VITE_DEV_PORT` | `3000` | Development server port on loopback |
| `VITE_DEV_PROXY_TARGET` | `http://localhost:8080` | Local API service for development |
| `VITE_API_BASE_URL` | `/api/v1` | Browser API base path at build time |

Keep local overrides in the ignored `.env.local` and restart Vite. Values prefixed with `VITE_` may reach the browser. Keep secrets out of them.

## Find the relevant code

| Change | Start here | Check |
|---|---|---|
| Home and navigation | [HomeView](src/views/HomeView.vue) · [Routes](src/router/index.ts) | Old `/home-v2` through `/home-v7` links return to `/home`. |
| Usage reporting | [Dashboard](src/views/user/DashboardView.vue) · [Charts](src/components/charts/) | A missing account cost displays an em dash. A known zero is still a number. |
| Tables | [Page size](src/composables/usePersistedPageSize.ts) · [Options](src/utils/tablePreferences.ts) | A change to the configured default starts a new preference. |
| Language and styling | [Locales](src/i18n/) · [CSS](src/style.css) | Check the title, empty states and long labels in both UI languages. |

For a UI report, include the commit, browser, viewport, locale, reproduction steps and a redacted screenshot. Use short synthetic examples for regression tests. [CI](.github/workflows/frontend.yml) covers linting, component and unit tests, type checks and the static build. It does not deploy services.

## Attribution

The gateway and original UI are from [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api). The inherited documentation states [GNU LGPL v3.0 or later](https://www.gnu.org/licenses/lgpl-3.0.html). Copyright (c) 2026 Wesley Liddick. This checkout has no top-level license file. Confirm the applicable upstream revision and notices before redistributing. [Project contact](assets/wechat-add.png) · [Support](assets/wechat-pay.png).
