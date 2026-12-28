# CCF 校园界面复现

[English](../README.md) · [简体中文](../README_CN.md) · [日本語](../README_JA.md)

CCF 的校园版保留了用户从首页进入仪表盘、按日期查看记录的操作习惯。以下图片来自仓库已有的改版记录。它们用于比较版面、层级和颜色，图中的数值仅代表截图当时的内容。

## 首页

| 改版前 | CCF 校园版 |
| --- | --- |
| ![原首页](../assets/screens/before-home.png) | ![CCF 首页](../assets/screens/after-home.png) |

[`HomeView.vue`](../src/views/HomeView.vue) 控制首页结构。主标题为 “AI for students, by students.”，字体栈优先使用 Space Grotesk。渐变从蓝色 `#81a1c1` 经过青色 `#88c0d0` 到绿色 `#a3be8c`。品牌、主入口与站点文档位于首屏。

[`CampusOverview.vue`](../src/components/home/CampusOverview.vue) 展示原有四项指标、四张功能卡片和校园页脚。首页展示数字为静态文案。新的预算试算入口在页脚，用量记录页也可以打开。

## 仪表盘与用量

| 页面 | 改版前 | CCF 校园版 |
| --- | --- | --- |
| 仪表盘 | [原图](../assets/screens/before-dashboard.png) | [原图](../assets/screens/after-dashboard.png) |
| 用量明细 | [原图](../assets/screens/before-usage.png) | [原图](../assets/screens/after-usage.png) |
| 渠道状态 | [原图](../assets/screens/before-monitor.png) | [原图](../assets/screens/after-monitor.png) |

![渠道状态页面](../assets/screens/after-monitor.png)

- [全局样式](../src/style.css)定义 28 像素背景网格和半透明面板变量。在页面根元素应用 `no-glass` 类可以比较实色面板与无网格背景。
- [布局](../src/components/layout/AppLayout.vue)组合[侧栏](../src/components/layout/AppSidebar.vue)与[顶栏](../src/components/layout/AppHeader.vue)。桌面端优先核对导航当前项和标题是否与页面一致。
- [个人仪表盘图表](../src/components/user/dashboard/UserDashboardCharts.vue)负责时间范围与粒度。查看[模型分布](../src/components/charts/ModelDistributionChart.vue)时，分别检查零费用与缺失费用。
- [用量记录](../src/views/user/UsageView.vue)保留日期、分页和 CSV 导出。改变每页条数后，检查返回该页面时的[分页偏好](../src/composables/usePersistedPageSize.ts)。

## 在本机检查

使用 Node.js 24 和 pnpm 10.33.0，在仓库根目录执行。首次安装需要获取锁文件中的依赖。之后的界面测试使用 jsdom 与本地样例。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm test:ui
pnpm budget:check
```

`test:ui` 检查首页卡片顺序、动态站点名称、模型费用排序、分页偏好和预算工具。`budget:check` 验证离线工具与源码是否一致。需要检查整站时运行 `pnpm check`。

```bash
pnpm dev --host 127.0.0.1
```

使用终端显示的端口打开 `/home`，默认是 [127.0.0.1:3000/home](http://127.0.0.1:3000/home)。开发端口由 `VITE_DEV_PORT` 控制。工作区与实际数据依赖站点提供的服务。没有连接站点时，使用上述组件测试与原始截图复核。

| 视口 | 核对要点 |
| --- | --- |
| 390 × 844 | 标题自然换行，主入口与文档按钮可见，概览两列，功能卡片一列，页脚可换行 |
| 1440 × 900 | 概览四列，功能卡片两列，顶栏和内容对齐。检查图表图例和长模型名 |
| 键盘操作 | 依次聚焦主入口、站点文档和页脚工具，焦点可辨识。工具在新页打开 |

结束开发服务器后，使用 `pnpm build` 生成 `dist/`，再执行 `pnpm preview --host 127.0.0.1` 复核生产构建。
