# 可选工具 · 月度预算试算

[回到校园首页](../README_CN.md) · [下载独立页面](https://github.com/YifanLiu-AI/sub2api/raw/refs/heads/main/public/Budget.html) · [示例 CSV](../examples/usage.csv)

课程项目这个月有 20 美元，照现在的速度够用到月底吗？从 CCF 首页页脚或[用量记录](../src/views/user/UsageView.vue)打开试算页，也可以直接在桌面浏览器打开 `public/Budget.html`。页面支持中文、英文和日文。

[示例账单](../examples/usage.csv) · [预算试算](../public/Budget.html#zh)

## 先试一份样例

1. 打开示例。4 月 1 日至 15 日共 2,431 次请求，花费 12 美元。
2. 预算为 20 美元时还剩 8 美元。按前 15 天的进度，4 月末预计花费 24 美元。
3. 把预算改成 30 美元。实际花费和月底预测应保持不变，剩余 18 美元，接下来平均每天可用 1.20 美元。

## 导入项目账单

| 数据来源 | 需要的列 |
| --- | --- |
| CCF 用量页导出的 CSV | `Time`、`Model`、`Billed Cost`。保留原时间中的日历日期，每行计一次请求 |
| 小组自行整理的[汇总表](../examples/usage.csv) | `date,model,requests,cost`。费用以美元计，最多八位小数 |

使用 UTF-8 编码，文件上限 8 MiB、5 万行。导入有误时，按行号检查数据，修正后重试。上一次有效的账单会保留。导入的数据只在当前页面里使用，点「回到示例」可以恢复样例。

账单按月计算，默认选择最近一个月份，以该月最后一条记录的日期作为统计日。预计月底花费按月初到统计日的平均每日花费推算。缺失的日期按零计算，统计日之后的条目不参与。建议提供月初至统计日的完整记录。每日可用金额计算到小数点后八位，摘要向下取到美分。

## 维护页面

改动[试算界面](../src/budget/BudgetPlanner.vue)、[CSV 解析和计算](../src/budget/ledger.ts)或示例后，在仓库根目录执行以下命令。`budget:build` 会更新 `public/Budget.html`。

```bash
pnpm budget:build
pnpm budget:check
pnpm test:ui
```

[English](../public/Budget.html#en) · [日本語](../public/Budget.html#ja)
