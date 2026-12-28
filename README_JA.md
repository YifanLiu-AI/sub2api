# CCF | AI for students, by students.

**Campus · Care · Future** は、学生が学内プロジェクトのためにデザインした Sub2API の Vue 3 フロントエンドです。ダッシュボードで 1 週間の AI 利用状況を確認し、モデル別の費用を比べ、利用が増えた日の明細までたどれます。

[![フロントエンドのチェック](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml/badge.svg)](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml)
[![Vue 3](https://img.shields.io/badge/Vue-3-40785b)](src/views/HomeView.vue)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-316798)](tsconfig.json)
[![pnpm](https://img.shields.io/badge/pnpm-10.33.0-995606)](pnpm-lock.yaml)

[English](README.md) · [简体中文](README_CN.md) · 日本語

[![青から緑へ変わる見出しを使った CCF のホーム画面](assets/screens/after-home.png)](src/views/HomeView.vue)

[画面ガイド](#画面ガイド) · [ローカルで起動](#ローカルで起動) · [デザインの比較](#デザインの比較) · [製品要件](docs/PRD.md)

## 画面ガイド

たとえば、金曜日にグループ課題の利用量が急に増えたとします。まずダッシュボードでその週を選び、モデル別のグラフと直近の利用状況を確認します。次に利用履歴で同じ期間を指定すると、費用の内訳を確認して CSV に書き出せます。

| 画面 | パス | できること |
| --- | --- | --- |
| [ホーム](src/views/HomeView.vue) | `/home` | ワークスペースに移動する。サイトにドキュメントがあれば開く。 |
| [ダッシュボード](src/views/user/DashboardView.vue) | `/dashboard` | 期間と集計単位を切り替え、モデル別の利用量や直近の記録を見る。 |
| [利用履歴](src/views/user/UsageView.vue) | `/usage` | 実際の請求額と標準料金を比較し、明細を CSV に書き出す。 |
| [チャネルの状態](src/views/user/ChannelStatusView.vue) | `/monitor` | サイトで有効になっている場合に各チャネルの状態を見る。 |
| [プロフィール](src/views/user/ProfileView.vue) | `/profile` | 自分のプロフィールや個人設定を確認する。 |
| [管理ダッシュボード](src/views/admin/DashboardView.vue) | `/admin/dashboard` | サイト全体の概要、利用統計、お知らせを開く。 |

サイドバーの項目はサイトの設定と利用者の役割によって変わります。[ルーター](src/router/index.ts)は `/` と旧 URL の `/home-v2` から `/home-v7` を `/home` に転送します。

## ローカルで起動

[CI](.github/workflows/frontend.yml) と同じ Node.js 24、pnpm 10.33.0 を用意します。

```bash
git clone https://github.com/YifanLiu-AI/sub2api.git
cd sub2api
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev --host 127.0.0.1
```

Vite が表示するアドレスの `/home` を開きます。既定値は [127.0.0.1:3000/home](http://127.0.0.1:3000/home) です。独自のホーム画面を設定していないサイトでは CCF のデザインが表示されます。ワークスペースや最新の利用状況を見るには接続先のサイトが必要です。画面の構成だけを確認する場合は、下のスクリーンショットとローカルテストを利用できます。

```bash
pnpm test:ui
pnpm build
pnpm preview --host 127.0.0.1
```

`pnpm test:ui` ではホーム画面の概要、モデル別のグラフ、ページ設定、予算ツールをサンプルデータで検証します。ビルドは型をチェックし、`dist/index.html` と `dist/assets/` を生成します。再ビルドすると `dist/` が更新されます。全体の検証には `pnpm check` を使います。

## デザインの比較

元の画面構成を保ちながら、ホーム画面には Space Grotesk と Nord のグラデーションを採用しました。細い格子を敷いた暗い背景に、すりガラス調のヘッダー、サイドバー、カード、表を重ねています。

| ダッシュボード | 利用履歴 |
| --- | --- |
| [![CCF ダッシュボード](assets/screens/after-dashboard.png)](assets/screens/before-dashboard.png) | [![CCF 利用履歴](assets/screens/after-usage.png)](assets/screens/before-usage.png) |
| [変更前](assets/screens/before-dashboard.png) · [変更後](assets/screens/after-dashboard.png) | [変更前](assets/screens/before-usage.png) · [変更後](assets/screens/after-usage.png) |

[ホームとチャネルの比較](docs/campus-ui.md) · [共通スタイル](src/style.css) · [レイアウト](src/components/layout/) · [グラフ](src/components/charts/)

画像は画面をリニューアルした当時のものです。既定のホーム画面に表示される指標は固定の表示例です。実際の利用状況はダッシュボードで確認できます。

## 月末までの予算を試算する

ホームのフッターや利用履歴から予算ツールを開けます。[単体でダウンロード](https://github.com/YifanLiu-AI/sub2api/raw/refs/heads/main/public/Budget.html)することもできます。[サンプル CSV](examples/usage.csv) または利用履歴の CSV を読み込むと、予算の残額と月末の見込み額が表示されます。試算ページは日本語・中国語・英語に対応しています。[形式と計算方法](docs/budget.md)

## 出典とライセンス

CCF は [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api) をベースにしています。従来のドキュメントには Copyright (c) 2026 Wesley Liddick と [LGPL v3 以降](https://www.gnu.org/licenses/lgpl-3.0.html) の記載があります。このリポジトリのルートにはライセンス本文がないため、再配布の際は該当する上流バージョンの記載を確認してください。

[連絡先](assets/wechat-add.png) · [プロジェクトを支援](assets/wechat-pay.png)
