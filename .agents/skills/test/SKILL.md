---
name: test
description: >-
  テスト・型検査・ライブラリビルド検証を実行するスキル。/test コマンドや「テストを実行して」「単体テストを回して」「ビルドとテストして」などの指示で使用する。
  web-uiプロジェクトのVitest単体テスト、vue-tsc型検査、Vite Library Modeビルド（dist/生成）、および利用側（ku29/web）との連携確認を行う。
---

# /test - web-ui テスト実行・検証スキル

本スキルは、[`GEMINI.md`](file:///C:/github/web-ui/GEMINI.md) に準拠し、`web-ui` ライブラリの Vitest 単体テスト、`vue-tsc` 型検査、Vite Library Mode ビルド（`dist/` 生成物検証）、および利用側（`ku29/web`）との連携確認を実行・分析します。

---

## 遵守すべき基本規約（GEMINI.md 準拠）

1. **コマンド実行ルール**:
   - Windows PowerShell 環境の実行制限を避けるため、`npm.cmd`（または `rtk npm ...`）を使用する。
2. **ライブラリ公開物・利用側連携の検証**:
   - `npm.cmd run build` は `vue-tsc -p tsconfig.app.json --noEmit && vite build` を実行し、`dist/index.js`, `dist/index.umd.cjs`, `dist/index.d.ts`, `dist/web-ui.css` の4成果物を生成する。
   - コンポーネントや型定義・エクスポートを変更した場合は、利用側（`C:\github\ku29\web`）のビルド・テスト通過も確認する。

---

## テスト・ビルドコマンド早見表

| 種別 | 推奨コマンド | 備考 |
| :--- | :--- | :--- |
| **単体テスト実行 (標準)** | `npm.cmd test --prefix C:\github\web-ui` | Vitest (`tests/` 配下全テスト) |
| **特定テストファイル実行** | `npm.cmd test --prefix C:\github\web-ui -- tests/Xxx.test.ts` | ファイル名・キーワード指定 |
| **型検査 & ライブラリビルド** | `npm.cmd run build --prefix C:\github\web-ui` | `vue-tsc` + `vite build` (`dist/` 出力) |
| **利用側 (`ku29/web`) 連携確認** | `npm.cmd run build --prefix C:\github\ku29\web` | `web-ui` 更新後の型・ビルド回帰確認 |
| **利用側 (`ku29/web`) 単体テスト** | `npm.cmd test --prefix C:\github\ku29\web -- tests/unit tests/ServiceBase.test.ts` | `ServiceBase` 等共通部品変更時 |

---

## 実行手順

1. **テスト対象とスコープの特定**:
   - 直近の変更内容（コンポーネント、サービス、ユーティリティ、型定義）から、ピンポイントテストか全体テスト＋ビルド検証かを判断する。
2. **テスト・ビルドの実行**:
   - `npm.cmd test` および `npm.cmd run build` を実行し、全件 PASS と `dist/` 生成を確認する。
   - 公開インターフェースを変更した場合は、`ku29/web` のビルドも確認する。
3. **結果の分析と報告**:
   - **成否サマリ**: 型検査結果、テスト件数（PASS / FAIL / SKIP）、`dist/` 生成成否。
   - **失敗原因と修正案**: スタックトレースや型エラー箇所から原因を特定し、修正案（Before / After）を提示する。
