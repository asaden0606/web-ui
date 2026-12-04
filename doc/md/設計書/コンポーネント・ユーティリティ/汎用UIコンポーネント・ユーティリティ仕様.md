# 汎用UIコンポーネント・ユーティリティ仕様 (`web-ui`)

`ku29/web` から外部パッケージとして分離・統合された汎用 Vue 3 / TypeScript 資産の仕様です。CSS Custom Properties（`--ui-*`）によるテーマ疎結合に対応しています。

---

## 1. UIコンポーネント (`src/components/`)

### 1.1 汎用UIプリミティブ・ナビゲーション・レイアウト
| コンポーネント | 主な機能・用途 |
| :--- | :--- |
| `Button.vue` | CSS変数（`--ui-btn-main-bg`, `--ui-btn-main-font` 等）でテーマ注入可能な汎用ボタン |
| `Checkbox.vue` | ラベルラップ型チェックボックス（`checked` / `update:checked`） |
| `Ratio.vue` | 数値比率の符号付き丸め・`buy`/`sell` 色分け表示スパン |
| `FlextextArea.vue` | 入力に応じた自動高さ伸縮テキストエリア |
| `ArrowSelect.vue` | 前後矢印ボタンナビゲーション（`@lucide/vue` 使用） |
| `Ring.vue` | ローディングスピナー（`loading.gif` 同梱） |
| `Card.vue`, `TitleComponent.vue` | 汎用カード枠および見出しコンポーネント（`isBig` で `h1`/`h2` 切替） |
| `Loading.vue`, `ProgressBar.vue` | 状態表示・進捗バーコンポーネント |
| `Dropdown.vue`, `DatetimePicker.vue` | セレクトドロップダウン・日時ピッカー（`@vuepic/vue-datepicker` 連携） |
| `ModalSlot.vue`, `ConfirmModal.vue` | 汎用モーダル枠（`vue-final-modal` 連携）および確認ダイアログ |
| `FileUpload.vue`, `AttachFile.vue` | ファイルアップロード・添付表示コンポーネント |
| `MenuFilter.vue`, `MenuHamburger.vue`, `SwitchFilter.vue`, `ActionMenu.vue`, `ReadMore.vue`, `SendButton.vue`, `TooltipComponent.vue` | フィルタメニュー、ハンバーガーメニュー、トグルフィルタ、もっと読む、送信ボタン、ツールチップ |
| `nav/NavIconTop.vue`, `nav/NavIconSubmenu.vue` | ナビゲーションバー用アイコン部品 |

### 1.2 再利用機能コンポーネント（データテーブル・時計・認証・ニュース・掲示板・設定）
| コンポーネント | 主な機能・用途 |
| :--- | :--- |
| `DataTable.vue` | ヘッダーフィルタモーダル・ソート・`clientSide` / `externalFilter` 対応の汎用データテーブル |
| `AnalogClock.vue` | SVG アナログ時計（リアルタイム時・分・秒針、市場時間帯アーク、デジタル時刻併記） |
| `AuthLoginForm.vue`, `AuthEmailForm.vue`, `AuthPasswordSetForm.vue` | ログイン・メール申請・パスワード設定フォーム |
| `NewsArticleItem.vue`, `NewsArticleList.vue` | ニュース記事カード・一覧表示 |
| `BbsThreadList.vue`, `MessageCard.vue`, `MessageEditor.vue` | 掲示板スレッド一覧・メッセージ表示・本文/添付エディタ |
| `EditProfileCard.vue`, `EditPasswordCard.vue`, `DeleteUserCard.vue` | ユーザー設定（プロフィール編集・パスワード変更・退会）カード |

---

## 2. 汎用サービス・型定義・ユーティリティ (`src/services/`, `src/types/`, `src/utils/`)

### 2.1 通信基盤・共通サービス (`src/services/`)
- `ServiceBase.ts`: Axios ベース通信基盤（`registerHeaderProvider` による独自ヘッダ注入、Luxon `DateTime` 自動変換、`setAxiosInstance` テストモック注入対応）
- `AuthService.ts`, `BBSService.ts`, `NewsService.ts`, `ColorService.ts`: 認証・掲示板・ニュースAPIクライアントおよびカラーユーティリティ

### 2.2 汎用ユーティリティ (`src/utils/`)
| モジュール | 主な機能 |
| :--- | :--- |
| `Arrays.ts` | 配列操作ユーティリティ |
| `DateUtils.ts`, `DateText.ts` | Luxon ベースの日付変換・フォーマットユーティリティ |
| `TypeUtils.ts` | 型判定・変換ユーティリティ |
| `UrlUtils.ts` | `safeHttpUrl` 等の URL 安全性検証ユーティリティ |
| `ClipboardUtils.ts` | `copyTextToClipboard` クリップボードコピー共通関数 |
| `NumberFormat.ts`, `DeviationUtils.ts`, `BbsThreadListUtils.ts` | 数値フォーマット、偏差値計算、掲示板一覧補助ユーティリティ |
