# CCF · 学生向けの AI 利用状況と予算管理

[![フロントエンドの検証](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml/badge.svg)](https://github.com/YifanLiu-AI/sub2api/actions/workflows/frontend.yml) [![Vue](https://img.shields.io/badge/Vue-3-40785b)](src/views/HomeView.vue) [![TypeScript](https://img.shields.io/badge/TypeScript-5.6-316798)](tsconfig.json) [![pnpm](https://img.shields.io/badge/pnpm-10.33.0-995606)](pnpm-lock.yaml)

[English](README.md) · [简体中文](README_CN.md) · 日本語

**今月の授業プロジェクトの予算は20ドル。月末まで足りるでしょうか。** CCF では、モデル別の利用額、今月末の予想額、明日から1日に使える金額を確認できます。

**[予算の試算ツールをダウンロード](https://github.com/YifanLiu-AI/sub2api/raw/refs/heads/main/public/Budget.html)** · [サンプル CSV](examples/usage.csv) · [Web 画面の例](assets/screens/after-home.png)

[![4月15日時点の利用額は12ドル、月末の予想額は24ドル。](docs/demos/budget-ja.png)](public/Budget.html)

## サンプルで試す

1. `Budget.html` をブラウザーで開きます。架空の授業プロジェクトの明細が表示されます。アカウントなしでオフラインでも使えます。
2. 4月15日までに12ドルを使い、残りは8ドルです。明日から1日0.53ドル使えます。今のペースでは月末に予算を4ドル超えます。
3. 月の予算を **30** に変更すると、1日あたり1.20ドルになります。月末の予想額は24ドルのままです。モデル別の内訳を見ると、Tutor に7.05ドル使っています。

自分のデータを使うには、[利用状況の画面](src/views/user/UsageView.vue) から1か月分の CSV を書き出し、**予算の試算** から **CSV を開く** を選びます。明細の `Billed Cost` を使い、1行を1リクエストとして数えます。サンプルと同じ `date,model,requests,cost` の4列も利用できます。UTF-8 形式で 8 MiB、5 万行までです。

初期の集計日は対象月の最後の記録日です。月初から集計日までの平均額を使い、記録のない日はゼロとして計算します。月初からの明細をすべて含めてください。

## Vue クライアントを起動する

[Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api) を基にした Vue クライアントです。ホーム画面、利用状況のグラフ、管理画面を収録しています。ログインと実際の利用データの表示には、互換性のあるバックエンドが必要です。

### 検証手順

Node.js 24 と pnpm 10.33.0 を用意します。pnpm がない場合は現在の Node 環境で `npm install --global pnpm@10.33.0` を実行してください。リポジトリのルートで以下を実行します。テストには jsdom とサンプルデータを使うため、本番環境の認証情報は不要です。

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm check
```

コード規約、単一ファイルの再現性、テスト、型と本番ビルドを検証します。[画面](src/budget/BudgetPlanner.vue)、[集計処理](src/budget/ledger.ts) やサンプルを変更したら、`pnpm budget:build` で再生成し、`pnpm check` を実行してください。

ビルドではアプリと Vite 設定の型を確認し、`dist/index.html` と `dist/assets/` を生成します。再ビルドで `dist/` が更新されるため、手作業で作ったファイルは別の場所に保存してください。型チェックだけなら `pnpm typecheck`、変更を監視しながらテストする場合は `pnpm test` を使います。

## ローカルで画面を確認する

`pnpm dev` を実行し、ターミナルに表示された URL を開きます。ビルド後は `pnpm preview --host 127.0.0.1` で静的ファイルを配信できます。API サーバーがない場合、公開設定の取得や一部の画面表示は失敗することがあります。

| 変数 | 初期値 | 用途 |
|---|---|---|
| `VITE_DEV_PORT` | `3000` | ローカル開発用ポート |
| `VITE_DEV_PROXY_TARGET` | `http://localhost:8080` | 自分で管理する開発用 API |
| `VITE_API_BASE_URL` | `/api/v1` | ビルド時の API パス |

必要に応じて Git の管理対象外の `.env.local` に設定を記入し、Vite を再起動します。`VITE_` で始まる変数はブラウザーに渡されるため、秘密情報を含めないでください。

## 実装の入口

- [ホーム画面](src/views/HomeView.vue) と [ルーター](src/router/index.ts) を参照してください。旧 URL の `/home-v2` から `/home-v7` は `/home` に移動します。
- [ダッシュボード](src/views/user/DashboardView.vue) と [グラフ](src/components/charts/) では費用が未取得ならダッシュ、ゼロなら数値を表示します。
- [表の表示件数](src/composables/usePersistedPageSize.ts) はシステムの初期値ごとに保存されます。[選択肢](src/utils/tablePreferences.ts) も確認してください。

不具合の報告にはコミット、ブラウザー、表示領域、言語、再現手順と個人情報を除いた画像を添えてください。[CI](.github/workflows/frontend.yml) はフロントエンドを検証します。デプロイは行いません。

## 出典とライセンス

ゲートウェイと元の UI は [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api) に由来します。従来の文書には [GNU LGPL v3.0 以降](https://www.gnu.org/licenses/lgpl-3.0.html) と記載されています。Copyright (c) 2026 Wesley Liddick。このリポジトリのルートにはライセンス本文がありません。再配布の前に対象の上流リビジョンと表示義務を確認してください。[連絡先](assets/wechat-add.png) · [支援](assets/wechat-pay.png)。
