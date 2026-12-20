# Web Study — ゼロからわかるWeb開発

Web開発未経験者向けの、インタラクティブな学習用 Web アプリです。
HTML・CSS・JavaScript（フロントエンド）から、API・データベース（バックエンド）まで、
**すべてブラウザの画面の中だけで**学べます。参加者へのコード配布・インストールは不要です。

## 🚀 起動方法（進行役のみ）

```bash
docker compose up --build
```

<http://localhost:5173> を開きます（5173番が使用中なら `PORT=5174 docker compose up --build`）。
Node.js がある場合は `npm install && npm run dev` でも起動できます。

`npm run build` で `dist/` に静的ファイルが出力されるので、任意の静的ホスティングに置けば参加者は URL を開くだけで学習できます（サーバー側の処理は不要）。

## 📚 学習コンテンツ（合計 約3時間）

| # | ページ | 内容 | チェックポイント |
|---|---|---|---|
| 00 | はじめに | レストランのたとえで「フロント / API / バック / DB」の全体像 | 役割クイズ |
| 01 | Webのしくみ | クライアントとサーバー、URL の分解、HTTP、ステータスコード | クイズ |
| 02 | HTML | タグの解剖、タグ図鑑、基本構造、DOMツリーの可視化 | 自己紹介ページを作る |
| 03 | CSS | セレクタ、プロパティ、ボックスモデル、Flexbox | プロフィールカードを装飾 |
| 04 | JavaScript 入門 | console.log・変数・条件分岐・くり返し・関数・配列/オブジェクト | 3つの関数を実装（自動テスト） |
| 05 | DOM とイベント | querySelector、addEventListener、探す→待つ→変える | カウンターと Todo リスト |
| 06 | データを取りに行く | JSON、非同期、fetch（アプリ内の練習用 API を使用） | API のデータを画面に表示 |
| 07 | バックエンドと API | バックエンドの役割、REST・CRUD、API クライアント | Express 風のコードで API を作る |
| 08 | データベースと SQL | テーブル・主キー、SELECT / INSERT / UPDATE / DELETE / JOIN | SQL ミッション4問 |
| 09 | 全部つなげる | Todo アプリの操作を「画面→API→SQL→画面」でスロー再生 | 追加・完了・削除を体験 |
| 10 | 用語集 | ひらがな読みでも検索できる用語集 | — |

## 🧩 ブラウザ内で動いているもの

- **JavaScript の実行**：Web Worker で実行。無限ループは4秒で自動停止（`src/lib/sandbox.js`）
- **練習用 API サーバー**：`/api/users` `/api/todos` `/api/omikuji` などをアプリ内で再現（`src/lib/mockApi.js`）
- **Express 風サーバー**：学習者が書いた `app.get(...)` のコードを Worker で動かす（`src/lib/miniServer.js`）
- **データベース**：本物の SQLite を WebAssembly で動かす [sql.js](https://github.com/sql-js/sql.js)（`src/lib/db.js`）

## 🧑‍🏫 進行役の方へ

- 進み具合はブラウザの localStorage（`ws-checks`）に保存されます。サイドバーの「↺ 進み具合をリセット」で消せます。
- 練習用 API・データベースのデータはページを再読み込みすると初期状態に戻ります。
- 各チェックポイントには「💡 ヒント」（答えの例）が折りたたまれています。
