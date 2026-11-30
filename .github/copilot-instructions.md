# web-ui 開発ルール

## 基本方針
- 日本語で簡潔に回答し、結論または次の具体的作業を先頭に提示する。
- コード・識別子・パス・コマンド・テスト結果は正確に記載し、未実施の検証を実施済みと報告しない。
- チャットやドキュメントで LaTeX/KaTeX 数式（`$...$` 等）を使用せず、矢印は `→` / `⇒` を使う。

## ライブラリ設計原則
- 本プロジェクトは Vue 3 / TypeScript による汎用 UI コンポーネント＆ユーティリティライブラリ（`web-ui`）であり、`ku29` 等から利用される。
- `src/index.ts` の公開エクスポート、Props、Emits、Slots、`dist/web-ui.css` の互換性を独断で破壊しない。
- スタイルは SCSS 変数へ直接依存させず、CSS Custom Properties（`--ui-*`）＋デフォルト値で設計する。
- 業務ドメイン固有の定数・コンポーネントを持ち込まない。

## ビルド・検証
- `npm.cmd run build`（型検査＋Vite Libraryビルド）と `npm.cmd test`（Vitest）で品質を確認する。
- 詳細は [`.github/instructions/README.md`](./instructions/README.md) および [`doc/md/README.md`](../doc/md/README.md) を参照。