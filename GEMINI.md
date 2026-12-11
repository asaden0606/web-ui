# web-ui プロジェクト運用・開発ルール (Antigravity)

本ファイルは `C:\github\web-ui` における Antigravity 向けプロジェクト設定（正本）です。兄弟プロジェクト（`ku29` 等）から利用される汎用 Vue 3 / TypeScript UI ライブラリの互換性・品質を維持するためのルールを定めます。

---

## 1. 応答・対話スタイル (Token-efficient)

- **言語・簡潔さ**: 日本語で応答。前置き・重複要約を省き、結論・具体的アクションを先頭提示。
- **質問・選択肢**: ユーザーへの質問・選択肢は日本語で記述。安全進行を妨げない限り不要な確認をしない。
- **技術的精度・RTK**: コード、識別子、パス、コマンド、ログ、テスト結果、破壊的操作の警告は省略・改変しない。出力が多い Git・npm コマンドは `rtk` を優先使用。
- **LaTeX 記法厳禁**: チャット・ドキュメント・コマンドで `$...$`, `$$...$$`, `\(...\)`, `\[...\]` 等のドル数式を**厳禁**。矢印は `→`・`⇒`、変数はバッククォートで囲み、本文中の `$` は `\$` とエスケープ。

---

## 2. 最優先の保護ルール (ライブラリ公開契約・テーマ疎結合)

- **公開契約 (`src/index.ts`) の厳格保護**:
  - [`src/index.ts`](./src/index.ts) から公開されている全コンポーネント・ユーティリティの Named Export、Props、Emits、Slots、CSS (`dist/web-ui.css`) の互換性を独断で破壊・削除しない。
- **業務ドメイン非依存 & CSS変数テーマ規約**:
  - 本パッケージは汎用 UI ライブラリであり、特定プロジェクトの業務定数（`Constant` 等）やドメイン固有コンポーネントを持ち込まない。
  - スタイルは利用側プロジェクトの SCSS 変数に直接依存せず、CSS Custom Properties（`--ui-btn-main-bg` 等、デフォルト値付き）でテーマ差し替え可能に保つ。
- **破壊的コマンド禁止**:
  - `npm publish` 等の公開コマンド、Git 強制プッシュはユーザーの明示的指示なしに実行しない。

---

## 3. 開発環境・ビルド・テスト手順

- **基盤環境**: Node.js, npm, Vue 3 (`^3.5.x`), TypeScript (`~6.0.x`), Vite (`^8.x`, Library Mode + `vite-plugin-dts`), Vitest
- **主要コマンド**:
  - **ビルド & 型定義生成**: `npm.cmd run build`（`vue-tsc -p tsconfig.app.json --noEmit && vite build` → `dist/index.js`, `dist/index.umd.cjs`, `dist/index.d.ts`, `dist/web-ui.css`）
  - **単体テスト実行**: `npm.cmd test`（Vitest）
- **利用側 (`ku29/web`) 連携**:
  - `ku29/web/package.json` から `"web-ui": "file:../../web-ui"` として参照される。コンポーネント・型変更時は `web-ui` をビルド後、利用側の `npm.cmd run build --prefix web` も通過確認する。

---

## 4. アーキテクチャとコード作成ルール

- **ディレクトリ責務**:
  - `src/components/`: 汎用 Vue 3 SFC プリミティブ・UI部品（`Button`, `Checkbox`, `Ratio`, `DataTable`, `AnalogClock`, `Auth*`, `NewsArticle*`, `BbsThreadList`, `Message*`, `ConfirmModal` 等）
  - `src/services/`: 通信基盤・共通サービス（`ServiceBase`, `AuthService`, `BBSService`, `NewsService`, `ColorService`）
  - `src/types/`: 共通UI・サービス型定義
  - `src/utils/`: 汎用 TypeScript ユーティリティ（`Arrays`, `ClipboardUtils`, `DateText`, `DateUtils`, `NumberFormat`, `TypeUtils`, `UrlUtils` 等）
  - `src/assets/`: コンポーネント同梱アセット（`loading.gif` 等）
  - `src/index.ts`: ライブラリ外部公開エントリ
- **実装規約**:
  - Vue 3 SFC は `<script lang="ts" setup>` と `withDefaults` を使用し、インライン `<style>` には必ず `scoped` を付与する。
  - `watchEffect` は使用禁止（初期ロード `onMounted`、導出 `computed`、監視 `watch` を使用）。
  - `any` 型や `@ts-ignore` の使用を禁止する。

---

## 5. ドキュメント管理 (`doc/md/`, `.agents/skills/`, `.github/`)

- **仕様書体系**: 詳細は [`doc/md/README.md`](./doc/md/README.md) を参照。実装を確認せず推測で書かず、事実と「要確認」を分離する。
- **ワークスペース SKILL**: [`.agents/skills/`](./.agents/skills/)（`/test`, `/review-light`, `/review-full`, `/create-md`, `/implement-md`, `/save`, `/view-token`, `/refresh-md`, `/refresh-skill`）を活用する。
- **ルールファイル保護**: `GEMINI.md` は **24,000 バイト未満**を維持し、`.github/instructions/` と `.gemini/instructions/` を維持・同期する。