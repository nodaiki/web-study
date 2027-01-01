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

`npm run build` で `dist/` に静的ファイルが出力されるので、任意の静的ホスティングに置けば参加者は URL を開くだけで学習できます。ただし、**最終課題の提出**と先生用ページには、Cloudflare Workers と D1（下の「提出の受け付け」）が必要です。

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
| 10 | 最終課題 | これまでの総まとめ。完了コードを発行して提出 | 5問（自動判定） |
| 11 | 用語集 | ひらがな読みでも検索できる用語集 | — |

## 🧩 ブラウザ内で動いているもの

- **JavaScript の実行**：Web Worker で実行。無限ループは4秒で自動停止（`src/lib/sandbox.js`）
- **練習用 API サーバー**：`/api/users` `/api/todos` `/api/omikuji` などをアプリ内で再現（`src/lib/mockApi.js`）
- **Express 風サーバー**：学習者が書いた `app.get(...)` のコードを Worker で動かす（`src/lib/miniServer.js`）
- **データベース**：本物の SQLite を WebAssembly で動かす [sql.js](https://github.com/sql-js/sql.js)（`src/lib/db.js`）

## 🧑‍🏫 進行役の方へ

- 進み具合はブラウザの localStorage（`ws-checks`）に保存されます。サイドバーの「↺ 進み具合をリセット」で消せます。
- 練習用 API・データベースのデータはページを再読み込みすると初期状態に戻ります。
- 各チェックポイントには「💡 ヒント」（答えの例）が折りたたまれています。
- 最終課題の記録は localStorage の `ws-final` に保存されます。進み具合のリセットでは消えません。共有のパソコンでは、最終課題ページの下の「この端末の最終課題の記録を消す」を使ってください。

## 📮 提出の受け付け（Cloudflare Workers + D1）

生徒が最終課題ページで「提出する」を押すと、番号と完了コードが D1 に保存されます。保存するのは番号、コード、提出日時だけです。

**知っておいてほしいこと**：課題の判定は生徒のブラウザの中で行い、コードの計算方法（`src/lib/completionCode.js`）も公開されています。詳しい人は、問題を解かずに提出できます。成績の根拠にする場合は、別の確認も組み合わせてください。

### 初回の準備（この順番で）

`main` に push すると GitHub Actions が自動でデプロイします。**別の Cloudflare アカウントや新しいデータベースで使う場合は、手順 1〜3 を済ませてから push してください**（`wrangler.jsonc` の `database_id` は、そのアカウントのデータベースのものにする必要があります）。

1. `npx wrangler@4 login`
2. `npx wrangler@4 d1 create web-study` を実行し、表示された `database_id` で `wrangler.jsonc` の値を置き換える（Wrangler が設定の追記を聞いてきたら **No**。同じ設定がもう書いてあります）
3. `npx wrangler@4 d1 migrations apply web-study --remote`
4. コミットして `main` に push し、Actions のデプロイが成功することを確認する
5. `npx wrangler@4 secret put ADMIN_PASSWORD` を実行し、先生用のパスワードを入力する（長くて推測されないもの。16 文字以上がおすすめ）
6. `https://<公開先>/admin` でログインできること、最終課題から提出できることを確認する

Actions のデプロイが権限のエラーになる場合は、`CLOUDFLARE_API_TOKEN` に D1 の編集権限を追加してください。

### ローカルで動かす

```bash
echo 'ADMIN_PASSWORD="好きなテスト用パスワード"' > .dev.vars   # Git には含まれません
npx wrangler@4 d1 migrations apply web-study --local
npm run build
npx wrangler@4 dev          # http://localhost:8787 （先生用は /admin）
```

画面を直しながら試すときは、`npx wrangler@4 dev` を動かしたまま別の端末で `npm run dev` を実行します（`/api` は 8787 番に中継されます。先生用ページは 8787 番で開いてください）。Docker の開発サーバーからは提出できません。

### 先生の使い方

- `/admin` を開いてログインします（8時間有効）。このページへのリンクはサイト内にありません。
- 番号で検索、件数の確認、CSV の書き出し（全件）、1件ずつの削除ができます。
- 「番号が重複」：同じ番号で、違うコードの提出があります。
- 「同じコードが別の番号」：コードの中央8文字（乱数）が同じ提出が、違う番号で出ています。番号を訂正して出し直した場合にもこうなります。心当たりがなければ、コードの使い回しを確認してください。
- CSV を Excel で直接開くと、`007` のような番号の先頭の 0 が消えることがあります。番号の列を「文字列」にして読み込んでください。
- ログインは同じ IP から 60 秒に 5 回までです。学校の回線は全員が同じ IP になることがあり、その場合は生徒の試行で一時的にログインできなくなります。この制限は Cloudflare の拠点ごとの目安で、厳密な上限ではありません。
- パスワードを変える（手順 5 をもう一度）と、ログイン中の状態はすべて無効になります。ログアウトは、その端末の Cookie を消す操作です。

### 学期末のデータ削除

必要なら先に CSV を書き出してから、実行します（元に戻せません）。

```bash
npx wrangler@4 d1 execute web-study --remote --command="DELETE FROM submissions"
```

削除した直後は、D1 のバックアップ機能（[Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)。無料プランは 7 日間、有料プランは 30 日間）で、削除前の状態に戻せます。期間が過ぎるまでは、データが完全には消えていないと考えてください。データベースごと削除する場合は `npx wrangler@4 d1 delete web-study` です（削除後もしばらくは復元できます。次の学期は手順 2〜4 をやり直します）。
