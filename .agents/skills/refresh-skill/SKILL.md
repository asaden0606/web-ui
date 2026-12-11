---
name: refresh-skill
description: >-
  プロジェクト内の各種Markdown（MD）ファイルをもとに、既存のスキルすべて（.agents/skills/*）を見直し・監査・同期・更新するスキル。
  /refresh-skill コマンドや「スキルを見直して」「全スキルを更新して」「MDをもとにスキルを同期して」などの指示で使用する。
---

# /refresh-skill - web-ui スキル総合見直し・同期スキル

本スキルは、[`doc/md/`](file:///C:/github/web-ui/doc/md/README.md) や [`GEMINI.md`](file:///C:/github/web-ui/GEMINI.md) に蓄積された最新の仕様・知見・開発規約をもとに、[`.agents/skills/`](file:///C:/github/web-ui/.agents/skills/) 配下の全スキルを点検・更新・同期します。

---

## 見直し対象スキルと参照 MD

| スキル名 | 主要参照 MD | 主な確認観点 |
| :--- | :--- | :--- |
| **`/review-light`** / **`/review-full`** | `GEMINI.md`, `doc/md/トラブルシューティング・運用ノウハウ/`, `doc/md/設計書/` | `src/index.ts` 公開契約、`--ui-*` テーマ疎結合、`watchEffect` 全廃、`any` 禁止、XSS 防御が最新か |
| **`/test`** | `GEMINI.md`（第3章）, `package.json` | `npm.cmd test`, `npm.cmd run build`, 利用側 `ku29/web` 連携手順が最新か |
| **`/create-md`** / **`/implement-md`** | `doc/md/README.md`, `GEMINI.md` | 配置先マップ、Ask確認手順、実装済み記録ルールが最新か |
| **`/save`** / **`/refresh-md`** / **`/view-token`** / **`/refresh-skill`** | `GEMINI.md`, `view_token.mjs` | 反映先マトリクス、24KB制限、計測対象（`src`, `tests`）が最新か |

---

## 実行手順

1. `doc/md/` と `GEMINI.md` から最新の仕様・知見を収集する。
2. `.agents/skills/*` の各 `SKILL.md` を読み込み、乖離・記述漏れ・陳腐化を点検・更新する。
3. 全スキルで LaTeX 記法（`$...$`）が含まれないことを確認する。
4. 更新内容を表形式でユーザーへ報告する（指示があればコミット）。
