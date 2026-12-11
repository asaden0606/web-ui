---
name: review-light
description: >-
  軽量コードレビューを実行するスキル。/review-light コマンドや「コードレビューして」「差分をチェックして」などの指示で使用する。
  web-uiプロジェクトの規約（GEMINI.md）、公開契約（src/index.ts）、CSS変数テーマ疎結合、業務ドメイン非依存、Vue 3 / TypeScript、セキュリティ（XSS等）の観点から変更差分や指定ファイルを点検する。
---

# /review-light - web-ui 軽量コードレビュー スキル

本スキルは、[`GEMINI.md`](file:///C:/github/web-ui/GEMINI.md) に基づき、変更差分または対象コードのバグ・公開契約破壊・テーマ疎結合違反・型安全性・セキュリティ不備を迅速に点検します。

> **役割分担 (`/review-full` との棲み分け)**: `/review-light` はバグ・公開契約破壊・CSSテーマ規約違反・型安全・XSS等の検出に特化します。500行超えファイルの分割設計・共通化・JSON外部化・テスト計画の立案は `/review-full` を使用してください。

---

## 実行手順

1. **レビュー対象とスコープの特定**:
   - ユーザーから指定されたコミット、ブランチ、ファイル、または直近の Git 差分（`rtk git status`, `rtk git diff`）を取得する。
   - 対象レイヤー（`src/components/`, `src/services/`, `src/types/`, `src/utils/`, `src/index.ts`）を整理する。

2. **重点チェック項目（GEMINI.md 準拠）**:

   ### ① 公開契約 (`src/index.ts`)・業務ドメイン非依存
   - **公開契約の保護**: [`src/index.ts`](file:///C:/github/web-ui/src/index.ts) の Named Export、Props、Emits、Slots、CSS (`dist/web-ui.css`) の互換性が利用側（`ku29/web`）との整合なしに破壊・削除されていないか。
   - **業務ドメイン非依存**: 特定プロジェクトの業務定数（`Constant` 等）や株式・業務固有ロジックを持ち込んでいないか。

   ### ② CSS Custom Properties テーマ疎結合・SFC 規約
   - **CSS 変数とフォールバック**: スタイルが利用側の SCSS 変数に直接依存せず、`--ui-*`（デフォルト値付き、例: `var(--ui-btn-main-bg, ...)`）でテーマ差し替え可能に保たれているか。
   - **Vue 3 SFC 規約**: `<script lang="ts" setup>` と `withDefaults` を使用しているか。インライン `<style>` に必ず `scoped` が付与されているか（外部 `.scss` 分離を安易に行っていないか）。

   ### ③ リアクティビティ・型安全性
   - **`watchEffect` 全廃**: `watchEffect` が使われていないか（初期ロード `onMounted`、導出 `computed`、明示的 `watch` に統一）。
   - **`any` / `@ts-ignore` 禁止**: `any` 型や `@ts-ignore` が混入していないか。
   - **ライフサイクル**: `window` リスナーやタイマー等が `onUnmounted` でクリーンアップされているか。

   ### ④ セキュリティ・通信・ユーティリティ品質
   - **XSS・URL 防護**: `v-html` の無防備な使用や、未検証 URL の `href` / リダイレクト（`UrlUtils` で安全なスキーム検証が行われているか）がないか。
   - **`ServiceBase` / `AuthService`**: トークンキー・HeaderProvider 注入・エラー伝播が壊れていないか（エラーを握りつぶしていないか）。
   - **日付・数値・配列処理**: `DateText` / `DateUtils` / `NumberFormat` で `null`/`undefined`/`0` の falsy 誤判定やタイムゾーン1日ズレが起きていないか。

3. **報告形式と記録保存**:
   - **重要度分類**: 🔴 高（バグ・XSS・公開契約破壊）、🟡 中（テーマ疎結合違反・リアクティビティ・保守性）、🟢 低（軽微な改善・テスト補強）
   - 対象ファイルリンク（`file:///C:/github/web-ui/...#L行数`）、内容・リスク、対応案（Before / After）を提示する。
   - レビュー報告書を保存する場合は `doc/md/コードレビュー/コードレビュー_<YYYYMMDD>[_<HHmm>].md` に保存し、`doc/md/コードレビュー/README.md` を更新する（LaTeX 記法禁止）。
