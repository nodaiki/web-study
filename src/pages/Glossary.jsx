import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'

const CATS = {
  web: { label: 'Web の基本', color: 'violet' },
  front: { label: 'フロントエンド', color: 'yellow' },
  back: { label: 'バックエンド / API', color: 'cyan' },
  db: { label: 'データベース', color: 'pink' },
}

const TERMS = [
  // Web の基本
  { term: 'クライアント', yomi: 'くらいあんと', cat: 'web', desc: 'サービスを「使う側」。Web ではブラウザのこと。サーバーにリクエストを送る。' },
  { term: 'サーバー', yomi: 'さーばー', cat: 'web', desc: 'サービスを「提供する側」のコンピューター。リクエストを受けてレスポンスを返す。' },
  { term: 'ブラウザ', yomi: 'ぶらうざ', cat: 'web', desc: 'Chrome・Safari・Edge など。HTML/CSS/JS を読み込んで画面に描くソフト。' },
  { term: 'URL', yomi: 'ゆーあーるえる', cat: 'web', desc: 'インターネット上の住所。スキーム・ドメイン・パス・クエリなどでできている。' },
  { term: 'ドメイン', yomi: 'どめいん', cat: 'web', desc: 'example.com のような、サーバーの名前。DNS で IP アドレスに変換される。' },
  { term: 'DNS', yomi: 'でぃーえぬえす', cat: 'web', desc: 'ドメイン名を IP アドレス（コンピューター用の番号）に変換するしくみ。インターネットの電話帳。' },
  { term: 'HTTP / HTTPS', yomi: 'えいちてぃーてぃーぴー', cat: 'web', desc: 'ブラウザとサーバーが会話するときのルール。S が付くと通信が暗号化されて安全。' },
  { term: 'リクエスト', yomi: 'りくえすと', cat: 'web', desc: 'クライアントからサーバーへの「お願い」。メソッド・URL・ヘッダー・ボディでできている。' },
  { term: 'レスポンス', yomi: 'れすぽんす', cat: 'web', desc: 'サーバーからの「返事」。ステータスコード・ヘッダー・ボディでできている。' },
  { term: 'ステータスコード', yomi: 'すてーたすこーど', cat: 'web', desc: 'レスポンスの結果を表す3桁の数字。200 成功、404 見つからない、500 サーバーエラーなど。' },
  { term: 'ポート', yomi: 'ぽーと', cat: 'web', desc: '1台のコンピューターの中の「窓口番号」。localhost:3000 の 3000 の部分。' },
  { term: 'localhost', yomi: 'ろーかるほすと', cat: 'web', desc: '「自分のPC」を指す特別な名前。開発中のサーバーにアクセスするときに使う。' },
  // フロントエンド
  { term: 'HTML', yomi: 'えいちてぃーえむえる', cat: 'front', desc: 'Webページの骨組みを作る言語。タグで「何があるか」を書く。' },
  { term: 'タグ / 要素', yomi: 'たぐ / ようそ', cat: 'front', desc: '<p>...</p> のような HTML の部品。開始タグ・中身・終了タグのセットを要素と呼ぶ。' },
  { term: '属性', yomi: 'ぞくせい', cat: 'front', desc: 'タグに付ける追加情報。<a href="..."> の href、class、id など。' },
  { term: 'CSS', yomi: 'しーえすえす', cat: 'front', desc: 'Webページの見た目を整える言語。セレクタ { プロパティ: 値; } の形で書く。' },
  { term: 'セレクタ', yomi: 'せれくた', cat: 'front', desc: 'CSS で「どの要素に」スタイルを当てるかの指定。h1、.class、#id など。' },
  { term: 'ボックスモデル', yomi: 'ぼっくすもでる', cat: 'front', desc: 'すべての要素を「中身・padding・border・margin」の4層の箱として考えるしくみ。' },
  { term: 'Flexbox', yomi: 'ふれっくすぼっくす', cat: 'front', desc: 'display: flex で子要素を横（縦）に並べるレイアウト方法。' },
  { term: 'JavaScript', yomi: 'じゃばすくりぷと', cat: 'front', desc: 'Webページに動きを付けるプログラミング言語。Node.js を使えばサーバーでも動く。Java とは別物。' },
  { term: '変数', yomi: 'へんすう', cat: 'front', desc: '値に名前を付けて保存する箱。const（変えない）と let（変えられる）がある。' },
  { term: '関数', yomi: 'かんすう', cat: 'front', desc: '処理をまとめて名前を付けたもの。引数を受け取り、return で結果を返す。' },
  { term: '配列', yomi: 'はいれつ', cat: 'front', desc: '[1, 2, 3] のような順番つきのリスト。0 番目から数える。' },
  { term: 'オブジェクト', yomi: 'おぶじぇくと', cat: 'front', desc: '{ name: "さくら", age: 22 } のような、キーと値のセット。' },
  { term: 'DOM', yomi: 'どむ', cat: 'front', desc: 'Document Object Model。ブラウザが HTML を木の形で理解したもの。JS から読み書きできる。' },
  { term: 'イベント', yomi: 'いべんと', cat: 'front', desc: 'クリック・入力・キー押下など、ページで起きた出来事。addEventListener で反応できる。' },
  { term: '非同期', yomi: 'ひどうき', cat: 'front', desc: '時間のかかる処理の完了を待たずに、次の処理へ進むこと。await で「待つ」と書ける。' },
  { term: 'fetch', yomi: 'ふぇっち', cat: 'front', desc: 'JavaScript からサーバーにリクエストを送る関数。await fetch(URL) の形で使う。' },
  { term: 'React', yomi: 'りあくと', cat: 'front', desc: '画面を「部品（コンポーネント）」の組み合わせで作る JavaScript ライブラリ。DOM 操作を自動化してくれる。' },
  // バックエンド
  { term: 'バックエンド', yomi: 'ばっくえんど', cat: 'back', desc: 'サーバー側で動くプログラム。リクエストを受け、データを処理・保存し、レスポンスを返す。' },
  { term: 'API', yomi: 'えーぴーあい', cat: 'back', desc: 'プログラム同士がやり取りするための窓口と約束ごと。Web API は URL とメソッドで呼び出す。' },
  { term: 'エンドポイント', yomi: 'えんどぽいんと', cat: 'back', desc: 'API の個々の窓口。GET /api/users のように「メソッド＋パス」で表す。' },
  { term: 'REST', yomi: 'れすと', cat: 'back', desc: 'API 設計の定番ルール。URL で「何を（リソース）」、HTTP メソッドで「どうする」を表す。' },
  { term: 'HTTP メソッド', yomi: 'えいちてぃーてぃーぴーめそっど', cat: 'back', desc: 'リクエストの種類。GET（取得）・POST（作成）・PATCH/PUT（更新）・DELETE（削除）。' },
  { term: 'CRUD', yomi: 'くらっど', cat: 'back', desc: 'Create・Read・Update・Delete の頭文字。データ操作の基本4つ。' },
  { term: 'JSON', yomi: 'じぇいそん', cat: 'back', desc: 'データをやり取りするための文字の書き方。JS のオブジェクトにそっくり。キーは " " で囲む。' },
  { term: 'Node.js', yomi: 'のーどじぇいえす', cat: 'back', desc: 'ブラウザの外（サーバーなど）で JavaScript を動かすための実行環境。' },
  { term: 'Express', yomi: 'えくすぷれす', cat: 'back', desc: 'Node.js で Web サーバー・API を作るための人気ライブラリ。app.get(...) のように書く。' },
  { term: 'ルーティング', yomi: 'るーてぃんぐ', cat: 'back', desc: '「この URL とメソッドのリクエストは、この処理へ」と振り分けること。' },
  { term: 'パスパラメータ', yomi: 'ぱすぱらめーた', cat: 'back', desc: '/users/:id の :id のように、URL の一部を変数として受け取るもの。req.params.id で取り出す。' },
  { term: 'デプロイ', yomi: 'でぷろい', cat: 'back', desc: '作ったアプリをサーバーに置いて、インターネットに公開すること。' },
  // データベース
  { term: 'データベース', yomi: 'でーたべーす', cat: 'db', desc: 'データを整理して長期保存するしくみ。DB と略す。' },
  { term: 'RDB', yomi: 'あーるでぃーびー', cat: 'db', desc: 'リレーショナルデータベース。表（テーブル）でデータを管理し、表同士を関連づける。MySQL・PostgreSQL・SQLite など。' },
  { term: 'テーブル', yomi: 'てーぶる', cat: 'db', desc: 'データを入れる表。users・posts のように、データの種類ごとに作る。' },
  { term: 'カラム / レコード', yomi: 'からむ / れこーど', cat: 'db', desc: 'カラムは列（項目）、レコードは行（データ1件）。' },
  { term: '主キー', yomi: 'しゅきー', cat: 'db', desc: 'PRIMARY KEY。各行を区別するための重複しない値。たいてい id。' },
  { term: '外部キー', yomi: 'がいぶきー', cat: 'db', desc: 'ほかのテーブルの主キーを指す列。posts.user_id → users.id のように表をつなぐ。' },
  { term: 'SQL', yomi: 'えすきゅーえる', cat: 'db', desc: 'データベースを操作する言語。SELECT・INSERT・UPDATE・DELETE などで命令する。' },
  { term: 'JOIN', yomi: 'じょいん', cat: 'db', desc: '複数のテーブルを、共通の列（id など）でつないで取り出す SQL の命令。' },
  { term: 'SQL インジェクション', yomi: 'えすきゅーえるいんじぇくしょん', cat: 'db', desc: 'ユーザー入力を SQL に直接つなげることで起きる攻撃。プレースホルダ（?）を使って防ぐ。' },
]

export default function Glossary() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')

  const filtered = TERMS.filter((t) => {
    const hitCat = cat === 'all' || t.cat === cat
    const k = q.trim().toLowerCase()
    const hitQ = !k || [t.term, t.yomi, t.desc].some((s) => s.toLowerCase().includes(k))
    return hitCat && hitQ
  })

  return (
    <div>
      <PageHeader
        num="10"
        eyebrow="Glossary"
        title="用語集"
        lead="カタカナやアルファベットの用語が多くて大変…そんなときはここで検索。ひらがなの読みでも探せます。"
      />

      <div className="glossary-bar">
        <div className="search">
          <span>🔍</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="例：API / じぇいそん / テーブル" />
          {q && <button onClick={() => setQ('')} aria-label="クリア">✕</button>}
        </div>
        <div className="seg seg--wrap">
          <button className={cat === 'all' ? 'is-active' : ''} onClick={() => setCat('all')}>すべて</button>
          {Object.entries(CATS).map(([k, v]) => (
            <button key={k} className={cat === k ? 'is-active' : ''} onClick={() => setCat(k)}>{v.label}</button>
          ))}
        </div>
      </div>

      <p className="muted glossary-count">{filtered.length} 件</p>

      <div className="glossary">
        {filtered.map((t) => (
          <article key={t.term} className={`term term--${CATS[t.cat].color}`}>
            <div className="term__head">
              <h3>{t.term}</h3>
              <span className="term__cat">{CATS[t.cat].label}</span>
            </div>
            <span className="term__yomi">{t.yomi}</span>
            <p>{t.desc}</p>
          </article>
        ))}
        {filtered.length === 0 && <div className="empty-hint">見つかりませんでした 🥲 別の言葉で探してみよう</div>}
      </div>
    </div>
  )
}
