---
name: refresh-md
description: >-
  プロジェクト内のルールファイル（GEMINI.md、.gemini/instructions/*.md、.github/instructions/*.md、.agents/skills/）の整理・監査・同期・スリム化、および設計書・提案の棚卸しを行うスキル。
  /refresh-md コマンドや「ルールファイルを整理して」「GEMINI.mdをスリム化して」「ルールを同期して」などの指示で使用する。
---

# /refresh-md - web-ui ルールファイル整理・同期・監査スキル

本スキルは、`web-ui` プロジェクトのルールファイル群（[`GEMINI.md`](file:///C:/github/web-ui/GEMINI.md)、`.gemini/instructions/`、`.github/instructions/`、`.agents/skills/`）の肥大化防止、重複・陳腐化の整理、整合性同期を実施します。

---

## ルールファイル体系と絶対遵守事項

| 階層・配置パス | 役割・対象 | 保守・整理上の絶対制約 |
| :--- | :--- | :--- |
| **`GEMINI.md`** | Antigravity 向けプロジェクト設定の正本 | ・常に **24,000 バイト未満**を維持する。<br>・詳細な手順や個別事例は `doc/md/` や SKILL 側へ退避する。 |
| **`.gemini/instructions/*.md`**<br>**`.github/instructions/*.md`** | スコープ別ルール（GitHub Copilot 併用） | ・**削除・統合は厳禁**（両ディレクトリとも維持・同期する）。 |
| **`.agents/skills/*/SKILL.md`** | オンデマンド実行スキル | ・`/test`, `/review-light`, `/review-full`, `/create-md`, `/implement-md`, `/save`, `/view-token`, `/refresh-md`, `/refresh-skill` |

---

## 実行手順

1. **現状監査**: `GEMINI.md`・`.gemini/`・`.github/`・`.agents/skills/` のファイル一覧とバイトサイズを確認する。
2. **整理・同期**: `GEMINI.md` の冗長記述を `doc/md/` へ退避し、`.github/instructions/` と内容を同期する。完了済みの提案・計画があれば `doc/md/設計書/` へ統合し `README.md` のリンク切れを解消する。
3. **検証**: `GEMINI.md` が 24,000 バイト未満であること、LaTeX 記法・リンク切れがないことを確認する。
4. **報告**: 変更前後のバイトサイズと主な整理内容を簡潔に報告する。
