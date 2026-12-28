# CCF 校园界面复现

[English](../README.md) · [简体中文](../README_CN.md) · [日本語](../README_JA.md)

## 首页和工作区

默认[校园首页](../src/views/HomeView.vue)保留站点名称、文档、工作区和 Python 调用示例。站点配置自定义主页后，仍按原设置加载网址或内容。首次打开跟随系统明暗设置，之后尊重手动选择。

[服务概览](../src/components/home/CampusOverview.vue)里的四个数值是原设计样例。实时用量来自[个人仪表盘](../src/views/user/DashboardView.vue)，按日期核对费用和请求可打开[用量明细](../src/views/user/UsageView.vue)。

| 检查对象 | 桌面 | 手机窄屏 |
| --- | --- | --- |
| 首页 | 服务列表和 Python 示例并排 | 按阅读顺序换行，文档和工作区均可访问 |
| 侧栏与页头 | 保留原菜单和角色对应的入口 | 收起后键盘焦点返回触发按钮 |
| 使用明细 | 日期、筛选、导出与分页可用 | 宽表内部横向滚动，工具栏不遮住记录 |
| 预算 | 区分实付、估算与预算上限 | 保留逐日数值，超支和空记录有独立状态 |

## 本地复核

```sh
pnpm install --frozen-lockfile
pnpm test:ui
pnpm check
pnpm preview --host 127.0.0.1
```

测试使用本地样例。完整工作区需要站点后端，空数据、未连接和数值为零应分别检查。复核明暗模式、键盘焦点和窄屏表格时，同时检查长模型名、中文与英文界面。

[共享样式](../src/style.css) · [导航](../src/components/layout/) · [图表](../src/components/charts/) · [预算计算](budget.md) · [旧版设计截图](../assets/screens/)
