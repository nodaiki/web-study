import { useEffect, useRef, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Callout from '../components/Callout.jsx'
import Checkpoint from '../components/Checkpoint.jsx'
import SqlConsole, { ResultTable } from '../components/SqlConsole.jsx'
import { createDb, execSql, queryRows, tableNames } from '../lib/db.js'

function useDb() {
  const [db, setDb] = useState(null)
  const [version, setVersion] = useState(0)
  const [error, setError] = useState(null)
  const ref = useRef(null)
  const reset = async () => {
    try {
      const d = await createDb()
      ref.current?.close()
      ref.current = d
      setDb(d)
      setVersion((v) => v + 1)
    } catch (e) {
      setError(String(e))
    }
  }
  useEffect(() => { reset() }, [])
  return { db, version, bump: () => setVersion((v) => v + 1), reset, error }
}

function DbTables({ db, version }) {
  if (!db) return <div className="muted">データベースを準備中…</div>
  void version
  return (
    <div className="db-tables">
      {tableNames(db).map((t) => {
        const r = db.exec(`SELECT * FROM ${t}`)[0]
        const cols = r ? r.columns : db.exec(`PRAGMA table_info(${t})`)[0].values.map((v) => v[1])
        return <ResultTable key={t} columns={cols} values={r ? r.values : []} caption={`🗂 ${t} テーブル（${r ? r.values.length : 0} 行）`} />
      })}
    </div>
  )
}

/* ───────── ① テーブルの解剖 ───────── */
const ANAT = {
  table: ['テーブル（表）', 'データを入れる「表」。users（ユーザー）、posts（投稿）のように、種類ごとに分けて作る。'],
  column: ['カラム（列）', 'データの「項目」。名前・年齢など。カラムごとに型（数値 INTEGER / 文字 TEXT など）が決まっている。'],
  row: ['レコード（行）', 'データ1件分。ユーザー1人 = 1行。'],
  pk: ['主キー（PRIMARY KEY）', '各行を見分けるための背番号。重複しない。たいてい id という名前で、自動で 1, 2, 3… と振られる。'],
}
const SAMPLE = [[1, 'さくら', 22, '東京'], [2, 'はると', 19, '大阪'], [3, 'ゆい', 25, '福岡']]

function TableAnatomy() {
  const [h, setH] = useState('table')
  return (
    <div className="grid-2 grid-2--top">
      <div className={`anat-table anat-table--${h}`} onMouseLeave={() => setH('table')}>
        <div className="anat-table__name" onMouseEnter={() => setH('table')}>🗂 users</div>
        <table>
          <thead>
            <tr>
              {['id', 'name', 'age', 'city'].map((c, i) => (
                <th key={c} className={i === 0 ? 'is-pk' : i === 2 ? 'is-col' : ''} onMouseEnter={() => setH(i === 0 ? 'pk' : 'column')}>
                  {i === 0 && '🔑 '}{c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SAMPLE.map((row, ri) => (
              <tr key={ri} className={ri === 1 ? 'is-row' : ''} onMouseEnter={() => setH('row')}>
                {row.map((v, ci) => (
                  <td key={ci} className={`${ci === 0 ? 'is-pk' : ''} ${ci === 2 ? 'is-col' : ''}`} onMouseEnter={(e) => { e.stopPropagation(); setH(ci === 0 ? 'pk' : ci === 2 ? 'column' : 'row') }}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tag-anat__desc tag-anat__desc--box" key={h}>
        <b>{ANAT[h][0]}</b>
        <p>{ANAT[h][1]}</p>
        <small className="muted">表の見出し・行・id の列にマウスを乗せてみよう</small>
      </div>
    </div>
  )
}

/* ───────── ② SQL レッスン ───────── */
const LESSONS = [
  { title: '全部取り出す', kw: 'SELECT *', sql: 'SELECT * FROM users;', body: <><code>SELECT</code>（選ぶ）＋ <code>*</code>（全部の列）＋ <code>FROM users</code>（users テーブルから）。一番基本の形です。</> },
  { title: '列を選ぶ', kw: 'SELECT 列', sql: 'SELECT name, age FROM users;', body: <>* の代わりに列名をカンマ区切りで書くと、その列だけ取り出せます。</> },
  { title: '条件でしぼる', kw: 'WHERE', sql: "SELECT * FROM users WHERE age >= 20;", body: <><code>WHERE 条件</code> で行をしぼり込みます。文字は <code>'東京'</code> のように ' ' で囲みます。<code>AND</code> / <code>OR</code> で条件を組み合わせられます。<br />例：<code>WHERE city = '東京' AND age &lt; 30</code></> },
  { title: '並べ替える', kw: 'ORDER BY', sql: 'SELECT name, age FROM users ORDER BY age DESC LIMIT 3;', body: <><code>ORDER BY 列</code> で並べ替え（<code>ASC</code> 小さい順 / <code>DESC</code> 大きい順）。<code>LIMIT 3</code> で先頭の3件だけ。</> },
  { title: '追加する', kw: 'INSERT', sql: "INSERT INTO users (name, age, city) VALUES ('あおい', 20, '京都');", body: <><code>INSERT INTO テーブル (列...) VALUES (値...)</code> で新しい行を追加。id は自動で振られるので書かなくてOK。実行後、右の users テーブルを見てみよう。</> },
  { title: '更新する', kw: 'UPDATE', sql: "UPDATE users SET age = 23 WHERE name = 'さくら';", body: <><code>UPDATE テーブル SET 列 = 値 WHERE 条件</code> で、条件に合う行を書き換えます。</> },
  { title: '削除する', kw: 'DELETE', sql: 'DELETE FROM users WHERE id = 5;', body: <><code>DELETE FROM テーブル WHERE 条件</code> で行を削除。<b>⚠️ WHERE を忘れると全部消えます！</b>（右下の「初期状態に戻す」で復活できるので、試してもOK）</> },
  { title: 'テーブルをつなぐ', kw: 'JOIN', sql: 'SELECT posts.title, users.name, posts.likes\nFROM posts\nJOIN users ON posts.user_id = users.id;', body: <>posts テーブルには書いた人の名前ではなく <code>user_id</code>（users の id）だけが入っています。<code>JOIN ... ON</code> で2つのテーブルを「id でつないで」取り出せます。データを重複させずに管理する、データベースの大事な考え方です。</> },
  { title: '集計する', kw: 'COUNT / GROUP BY', sql: 'SELECT city, COUNT(*) AS 人数 FROM users GROUP BY city;', body: <><code>COUNT(*)</code> で件数、<code>SUM</code>・<code>AVG</code> で合計・平均。<code>GROUP BY 列</code> でグループごとに集計できます。</> },
]

function SqlLessons({ db, bump }) {
  const [i, setI] = useState(0)
  const l = LESSONS[i]
  return (
    <div>
      <div className="sql-steps">
        {LESSONS.map((x, k) => (
          <button key={x.title} className={`sql-step ${k === i ? 'is-active' : ''}`} onClick={() => setI(k)}>
            <span>{k + 1}</span>
            <b>{x.kw}</b>
            <small>{x.title}</small>
          </button>
        ))}
      </div>
      <div className="sql-lesson" key={i}>
        <h3>{i + 1}. {l.title} <code>{l.kw}</code></h3>
        <p>{l.body}</p>
        <SqlConsole db={db} initialSql={l.sql} onRun={bump} />
      </div>
    </div>
  )
}

/* ───────── チェックポイント ───────── */
const norm = (values) => values.map((r) => JSON.stringify(r)).sort().join('|')

function DbCheckpoint() {
  const { db, version, bump, reset } = useDb()
  const [c, setC] = useState({})

  const evaluate = ({ res }) => {
    bump()
    if (!db) return
    const next = { ...c }
    const last = res.ok ? res.results[res.results.length - 1] : null
    if (last) {
      // ① 東京のユーザーの name だけ
      if (last.columns.length === 1 && norm(last.values) === norm([['さくら'], ['そうた']])) next.tokyo = true
      // ③ likes 20 以上の投稿タイトル + 名前（列の順番は自由）
      const expected = execSql(db, 'SELECT posts.title, users.name FROM posts JOIN users ON posts.user_id = users.id WHERE posts.likes >= 20').results[0].values
      if (last.columns.length === 2) {
        const sorted = (vals) => norm(vals.map((r) => [...r].map(String).sort()))
        if (sorted(last.values) === sorted(expected)) next.join = true
      }
    }
    // ② ユーザーが増えたか / ④ めいが 18 歳になったか（データベースの中身で判定）
    next.insert = next.insert || queryRows(db, 'SELECT COUNT(*) AS n FROM users')[0].n > 5
    const mei = queryRows(db, "SELECT age FROM users WHERE name = 'めい'")[0]
    next.update = next.update || mei?.age === 18
    setC(next)
  }

  return (
    <Checkpoint
      id="/db"
      title="SQL で4つのミッションに挑戦"
      lead="下の SQL コンソールで、1つずつ SQL を書いて実行しよう。条件を満たす SQL を実行した瞬間に ✓ が付きます。"
      tasks={[
        { label: <>city が <b>東京</b> のユーザーの <b>name だけ</b> を取り出す（SELECT ＋ WHERE）</>, done: !!c.tokyo },
        { label: <>users テーブルに<b>あなた自身</b>を追加する（INSERT）</>, done: !!c.insert },
        { label: <><b>めい</b> さんの年齢を <b>18</b> に更新する（UPDATE）</>, done: !!c.update },
        { label: <>likes が <b>20 以上</b>の投稿の <b>title</b> と、書いた人の <b>name</b> を取り出す（JOIN ＋ WHERE）</>, done: !!c.join },
      ]}
    >
      <div className="db-workbench">
        <SqlConsole db={db} initialSql={'-- ここに SQL を書いて ▶ 実行\nSELECT * FROM users;'} onRun={evaluate} minHeight={130} />
        <div>
          <DbTables db={db} version={version} />
          <button className="chip-btn" onClick={() => { reset(); setC({}) }}>↺ データを初期状態に戻す</button>
        </div>
      </div>
      <details className="hint">
        <summary>💡 ヒント</summary>
        <CodeBlock lang="sql" compact code={`SELECT name FROM users WHERE city = '東京';\n\nINSERT INTO users (name, age, city) VALUES ('自分の名前', 20, '自分の街');\n\nUPDATE users SET age = 18 WHERE name = 'めい';\n\nSELECT posts.title, users.name\nFROM posts JOIN users ON posts.user_id = users.id\nWHERE posts.likes >= 20;`} />
      </details>
    </Checkpoint>
  )
}

export default function Database() {
  const { db, version, bump, reset, error } = useDb()
  return (
    <div>
      <PageHeader
        num="08"
        eyebrow="Database & SQL"
        title="データベースと SQL"
        lead="07 で作った API では、データを JavaScript の配列に入れていました。でもそれだと、サーバーを再起動した瞬間にデータが全部消えてしまいます。データをずっと、安全に、整理して保存するのがデータベースです。"
      />

      <section className="section">
        <div className="section__head">
          <h2>① データベースは「表（テーブル）」の集まり</h2>
          <p>Excel やスプレッドシートを想像してください。シート1枚がテーブル、1行が1件のデータです。</p>
        </div>
        <TableAnatomy />
        <Callout type="info" title="リレーショナルデータベース（RDB）">
          表の形でデータを管理し、表どうしを id で「関係（リレーション）」づけるデータベースのこと。
          MySQL・PostgreSQL・SQLite などが有名です。この教材では、ブラウザの中で本物の SQLite が動いています。
        </Callout>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>② SQL — データベースと話すための言語</h2>
          <p>SQL（エスキューエル）で「取り出して」「追加して」「更新して」「消して」とお願いします。07 の CRUD と1対1で対応しています。</p>
        </div>
        <div className="crud-map">
          {[['Create', '作る', 'POST', 'INSERT'], ['Read', '読む', 'GET', 'SELECT'], ['Update', '更新', 'PATCH', 'UPDATE'], ['Delete', '削除', 'DELETE', 'DELETE']].map(([en, ja, http, sql]) => (
            <div key={en} className="crud-map__item">
              <b>{en}<small>{ja}</small></b>
              <span><small>API</small><code className={`m m--${http.toLowerCase()}`}>{http}</code></span>
              <span><small>SQL</small><code>{sql}</code></span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>③ SQL を書いてみよう</h2>
          <p>番号を選んで ▶ 実行。SQL は書き換えてOK。右側にデータベースの今の中身が表示されます。</p>
        </div>
        {error && <div className="sql-error">データベースの読み込みに失敗しました：{error}</div>}
        <div className="db-workbench">
          <SqlLessons db={db} bump={bump} />
          <div className="db-workbench__side">
            <div className="panel-title">🗄 データベースの中身（リアルタイム）</div>
            <DbTables db={db} version={version} />
            <button className="chip-btn" onClick={reset}>↺ 初期状態に戻す</button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>④ バックエンドから SQL を使う</h2>
          <p>実際のアプリでは、ユーザーが SQL を書くわけではありません。バックエンドのコードの中から SQL を送ります。</p>
        </div>
        <CodeBlock
          lang="js"
          filename="server.js"
          code={`app.get('/users/:id', async (req, res) => {
  const user = await db.get(
    'SELECT * FROM users WHERE id = ?',
    [req.params.id]
  )
  if (!user) return res.status(404).json({ error: 'いません' })
  res.json(user)
})`}
          notes={{ 2: 'データベースに問い合わせ', 3: '? の部分に…', 4: '…URL の id が安全に入る', 7: '結果を JSON で返す' }}
        />
        <Callout type="warn" title="SQL インジェクションに注意">
          ユーザーの入力を SQL の文字列に直接つなげると、悪意ある入力でデータを盗まれたり消されたりします。
          上のように <code>?</code>（プレースホルダ）を使って、値を別に渡すのが鉄則です。
        </Callout>
      </section>

      <DbCheckpoint />
    </div>
  )
}
