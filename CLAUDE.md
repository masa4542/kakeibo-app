# CLAUDE.md

このファイルは Claude Code (claude.ai/code) がこのリポジトリで作業する際のガイダンスを提供します。

## プロジェクト概要

**kakeibo-app** — React + Vite で構築された家計簿読み取りアプリ。レシートや支出データを入力・読み取りし、カテゴリ別に集計・管理できる。

## デプロイ先

ローカル開発サーバー: `http://localhost:5173`

## 技術スタック

- **React 18** — UIコンポーネント・状態管理（`useState` / `useEffect`）
- **Vite 5** — ビルドツール・開発サーバー
- **CSS3** — コンポーネントごとのスタイル
- **localStorage** — 支出データの永続化
- **gh-pages** — GitHub Pages へのデプロイ

## 開発コマンド

```bash
# 依存パッケージのインストール
npm install

# 開発サーバー起動（ホットリロードあり）
npm run dev

# プロダクションビルド（dist/ に出力）
npm run build

# GitHub Pages へデプロイ（build → gh-pages ブランチへ push）
npm run deploy
```

## アーキテクチャ

### ファイル構成

```
kakeibo-app/
├── CLAUDE.md
├── index.html                  # Vite エントリーポイント
├── vite.config.js              # base: '/kakeibo-app/' を設定
├── package.json
└── src/
    ├── main.jsx                # ReactDOM.createRoot のマウント
    ├── App.jsx                 # メインコンポーネント（状態・ロジック）
    ├── App.css                 # スタイル定義
    └── components/             # 分割コンポーネント置き場
```

### データ形式

支出エントリは以下の形式で管理する：

```js
{
  id: number,
  date: string,        // "YYYY-MM-DD"
  category: string,    // "食費" | "交通費" | "光熱費" など
  description: string,
  amount: number       // 金額（円）
}
```

### 状態管理

`App.jsx` 内で `useState` を使い、支出一覧（`expenses`）・入力テキスト・選択中のカテゴリを管理する。
`useEffect` で `expenses` の変化を監視し、`localStorage` へ自動保存する。初期値は `localStorage` から復元する。

### コンポーネント構成

機能追加でコンポーネントを分割する場合は `src/components/` ディレクトリに配置する。

## コンポーネント命名規約

| 対象 | 規約 | 例 |
|---|---|---|
| コンポーネントファイル | PascalCase + `.jsx` | `ExpenseItem.jsx` |
| コンポーネント関数 | PascalCase | `function ExpenseItem()` |
| CSS クラス | kebab-case | `.expense-item`, `.add-btn` |
| state 変数 | camelCase | `expenses`, `inputAmount` |
| イベントハンドラ | `handle` + 動詞 | `handleAdd`, `handleDelete` |

## コーディング規約

- インデントは **スペース2文字**
- セミコロンあり
- `const` / `let` を使用し、`var` は使わない
- コメントは日本語で記述する
- コンポーネントは関数宣言（`function` キーワード）で定義する

## Git 運用ルール

**コードを変更するたびに、必ずコミットしてGitHubへプッシュする。**

### 手順

1. 変更をステージング
   ```bash
   git add <変更したファイル>
   ```

2. 変更内容を簡潔に表すコミットメッセージでコミット
   ```bash
   git commit -m "変更内容の説明"
   ```

3. `main` ブランチへプッシュ
   ```bash
   git push origin main
   ```

### コミットメッセージ規約

- 日本語で記述する
- 変更の種別を先頭に付ける：
  - `feat:` — 新機能追加
  - `fix:` — バグ修正
  - `style:` — スタイル変更（機能に影響なし）
  - `refactor:` — リファクタリング
  - `docs:` — ドキュメント変更

例：`feat: レシート読み取り機能を追加`、`fix: 合計金額の計算バグを修正`

### 注意事項

- `--no-verify` でフックをスキップしない
- `git push --force` は使わない
- コミット前に `git diff` で変更内容を確認する
