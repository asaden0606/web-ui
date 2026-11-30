---
applyTo: "src/**/*.ts,src/**/*.vue"
---
# ソースコード作成規約
- Vue 3 SFC は `<script lang="ts" setup>` と `withDefaults` を使用し、`<style>` には `scoped` を付与する。
- `watchEffect`、安易な `any`、`@ts-ignore` を禁止する。
- カラー・テーマは SCSS 変数直書きを避け、CSS Custom Properties（`var(--ui-*, <fallback>)`）を使用する。
- 汎用ユーティリティには `tests/unit/` へ Vitest 単体テストを追加する。