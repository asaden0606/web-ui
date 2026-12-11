---
name: view-token
description: >-
  プロジェクト主要ソース・テスト（src, tests）のトークン数と行数を集計・表示するスキル。
  /view-token コマンドや「トークン数を表示して」「コード量・行数を計測して」「サイズを確認して」などの指示で使用する。
---

# /view-token - web-ui トークン数・行数表示スキル

本スキルは、`src` および `tests` 配下の主要ソースコード・テストコードの**推定トークン数**と**行数**を計測・集計して表示します。

---

## 計測対象

| 論理対象 | 実ディレクトリ | 備考 |
| :--- | :--- | :--- |
| **`src`** | `src` | Vue 3 / TypeScript UI ライブラリ本体 |
| **`tests`** | `tests` | Vitest 単体テスト |

※ `node_modules`、`dist`、`.min.js`/`.min.css`/`.map`/`.d.ts` 等のビルド成果物・自動生成物は集計から除外します。

---

## 実行手順

1. **計測スクリプトの実行**:
   同梱スクリプト [view_token.mjs](./scripts/view_token.mjs) を Node.js で実行します。

   ```powershell
   node .agents/skills/view-token/scripts/view_token.mjs
   ```

   - 上位ファイルの表示件数を変更したい場合は `--top <件数>` を指定します（既定: `15`、`0` で非表示）。
2. **結果の提示**:
   - スクリプトが出力した Markdown テーブルを提示し、**トークン数は概算値**（ASCII 約4文字 ≒ 1 token、非ASCII 約1文字 ≒ 1.2 token）である旨を明記します。
