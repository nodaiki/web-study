import { useEffect, useRef, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Callout from '../components/Callout.jsx'
import Checkpoint from '../components/Checkpoint.jsx'
import { ResultTable } from '../components/SqlConsole.jsx'
import { statusClass } from '../components/ApiClient.jsx'
import { createDb, queryRows } from '../lib/db.js'
import { statusText } from '../lib/mockApi.js'

const SEED = `
CREATE TABLE todos (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  done  INTEGER DEFAULT 0
);
INSERT INTO todos (title, done) VALUES ('HTML を学ぶ', 1), ('API を作る', 0);
`

const q = (s) => `'${String(s).replace(/'/g, "''")}'`
const toTodo = (r) => ({ ...r, done: !!r.done })

/* ───────── それぞれの操作で、3つの層が実行するコード ───────── */
const ACTIONS = {
  list: {
    name: '一覧を読み込む',
    event: 'ページが開かれた',
    front: `// ページを開いたら、Todo 一覧をもらう
const res = await fetch('/api/todos')
const todos = await res.json()
todos.forEach(renderTodo)`,
    back: `app.get('/api/todos', async (req, res) => {
  const todos = await db.all('SELECT * FROM todos')
  res.json(todos)
})`,
    run: (db) => ({ sql: 'SELECT * FROM todos;', status: 200, body: queryRows(db, 'SELECT * FROM todos').map(toTodo) }),
    render: '受け取った配列を1件ずつ <li> にして表示',
  },
  add: {
    name: '追加',
    event: '「追加」ボタンがクリックされた',
    front: `addBtn.addEventListener('click', async () => {
  const res = await fetch('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title: input.value }),
  })
  const todo = await res.json()
  renderTodo(todo)   // 画面に1行追加
})`,
    back: `app.post('/api/todos', async (req, res) => {
  const { title } = req.body
  if (!title) return res.status(400).json({ error: 'title が必要' })
  const r = await db.run(
    'INSERT INTO todos (title) VALUES (?)', [title])
  const todo = await db.get(
    'SELECT * FROM todos WHERE id = ?', [r.lastID])
  res.status(201).json(todo)
})`,
    run: (db, { title }) => {
      if (!title.trim()) return { sql: '（SQL は実行されない — 入力チェックで止まった）', status: 400, body: { error: 'title が必要' } }
      db.run('INSERT INTO todos (title) VALUES (?)', [title])
      const id = queryRows(db, 'SELECT last_insert_rowid() AS id')[0].id
      const todo = toTodo(queryRows(db, 'SELECT * FROM todos WHERE id = ?', [id])[0])
      return { sql: `INSERT INTO todos (title) VALUES (${q(title)});\nSELECT * FROM todos WHERE id = ${id};`, status: 201, body: todo }
    },
    render: '返ってきた Todo を、リストの一番下に追加',
  },
  toggle: {
    name: '完了を切り替え',
    event: 'チェックボックスがクリックされた',
    front: `checkbox.addEventListener('change', async () => {
  const res = await fetch('/api/todos/' + todo.id, {
    method: 'PATCH',
    body: JSON.stringify({ done: checkbox.checked }),
  })
  const updated = await res.json()
  li.classList.toggle('done', updated.done)
})`,
    back: `app.patch('/api/todos/:id', async (req, res) => {
  await db.run(
    'UPDATE todos SET done = ? WHERE id = ?',
    [req.body.done ? 1 : 0, req.params.id])
  const todo = await db.get(
    'SELECT * FROM todos WHERE id = ?', [req.params.id])
  res.json(todo)
})`,
    run: (db, { id, done }) => {
      db.run('UPDATE todos SET done = ? WHERE id = ?', [done ? 1 : 0, id])
      const todo = toTodo(queryRows(db, 'SELECT * FROM todos WHERE id = ?', [id])[0])
      return { sql: `UPDATE todos SET done = ${done ? 1 : 0} WHERE id = ${id};\nSELECT * FROM todos WHERE id = ${id};`, status: 200, body: todo }
    },
    render: '取り消し線を付ける／外す',
  },
  remove: {
    name: '削除',
    event: '🗑 ボタンがクリックされた',
    front: `deleteBtn.addEventListener('click', async () => {
  await fetch('/api/todos/' + todo.id, {
    method: 'DELETE',
  })
  li.remove()   // 画面から消す
})`,
    back: `app.delete('/api/todos/:id', async (req, res) => {
  await db.run(
    'DELETE FROM todos WHERE id = ?', [req.params.id])
  res.status(204).end()
})`,
    run: (db, { id }) => {
      db.run('DELETE FROM todos WHERE id = ?', [id])
      return { sql: `DELETE FROM todos WHERE id = ${id};`, status: 204, body: null }
    },
    render: 'その行を画面から消す',
  },
}

const REQ_OF = {
  list: () => ({ method: 'GET', path: '/api/todos', body: null }),
  add: ({ title }) => ({ method: 'POST', path: '/api/todos', body: { title } }),
  toggle: ({ id, done }) => ({ method: 'PATCH', path: `/api/todos/${id}`, body: { done } }),
  remove: ({ id }) => ({ method: 'DELETE', path: `/api/todos/${id}`, body: null }),
}

const STEPS = [
  { key: 'event', layer: 'front', icon: '🖱️', title: 'イベント発生' },
  { key: 'request', layer: 'wire-req', icon: '📡', title: 'リクエスト送信' },
  { key: 'backend', layer: 'back', icon: '⚙️', title: 'バックエンドが処理' },
  { key: 'sql', layer: 'db', icon: '🗄️', title: 'SQL を実行' },
  { key: 'response', layer: 'wire-res', icon: '📦', title: 'レスポンス返却' },
  { key: 'render', layer: 'front', icon: '🎨', title: '画面を更新' },
]

function Architecture({ layer }) {
  return (
    <div className={`arch arch--${layer || 'none'}`}>
      <div className="arch__node arch__node--front"><span>🌐</span><b>ブラウザ</b><small>フロントエンド<br />HTML / CSS / JS</small></div>
      <div className="arch__wire">
        <div className="arch__lane arch__lane--req"><span>リクエスト ➜</span></div>
        <div className="arch__lane arch__lane--res"><span>⬅ レスポンス</span></div>
      </div>
      <div className="arch__node arch__node--back"><span>⚙️</span><b>サーバー</b><small>バックエンド<br />Node.js + Express</small></div>
      <div className="arch__wire arch__wire--db"><div className="arch__lane arch__lane--sql"><span>SQL ⇄</span></div></div>
      <div className="arch__node arch__node--db"><span>🗄️</span><b>データベース</b><small>SQLite<br />todos テーブル</small></div>
    </div>
  )
}

function StepDetail({ trace, step }) {
  const a = ACTIONS[trace.action]
  const s = STEPS[step]
  const req = trace.req
  if (s.key === 'event') return <CodeBlock compact lang="js" filename={`🌐 フロントエンド（script.js）— ${a.event}`} code={a.front} />
  if (s.key === 'request') {
    return <CodeBlock compact lang="http" filename="📡 ブラウザ → サーバー（HTTP リクエスト）" code={`${req.method} ${req.path} HTTP/1.1\nHost: localhost:3000${req.body ? `\nContent-Type: application/json\n\n${JSON.stringify(req.body, null, 2)}` : ''}`} />
  }
  if (s.key === 'backend') return <CodeBlock compact lang="js" filename={`⚙️ バックエンド（server.js）— ${req.method} ${req.path} を担当するルート`} code={a.back} />
  if (s.key === 'sql') return <CodeBlock compact lang="sql" filename="🗄️ サーバー → データベース（実際に実行された SQL）" code={trace.result.sql} />
  if (s.key === 'response') {
    const r = trace.result
    return <CodeBlock compact lang="http" filename="📦 サーバー → ブラウザ（HTTP レスポンス）" code={`HTTP/1.1 ${r.status} ${statusText(r.status)}${r.body ? `\nContent-Type: application/json\n\n${JSON.stringify(r.body, null, 2)}` : '\n\n（本文なし）'}`} />
  }
  return (
    <div className="render-step">
      <b>🎨 フロントエンドが画面を書き換える</b>
      <p>{trace.result.status >= 400 ? `エラー（${trace.result.status}）が返ってきたので、メッセージを表示する` : a.render}</p>
      <small className="muted">05 で学んだ DOM 操作（createElement / classList / remove）がここで使われています。</small>
    </div>
  )
}

export default function FullStack() {
  const dbRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [todos, setTodos] = useState([])
  const [dbRows, setDbRows] = useState([])
  const [input, setInput] = useState('')
  const [slow, setSlow] = useState(true)
  const [trace, setTrace] = useState(null)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [did, setDid] = useState({})

  const refreshDb = () => setDbRows(queryRows(dbRef.current, 'SELECT * FROM todos'))

  useEffect(() => {
    let alive = true
    createDb(SEED).then((db) => {
      if (!alive) { db.close(); return }
      dbRef.current = db
      setReady(true)
      const r = ACTIONS.list.run(db)
      setTodos(r.body)
      setTrace({ action: 'list', req: REQ_OF.list(), result: r, apply: () => {} })
      setStep(STEPS.length - 1)
      refreshDb()
    })
    return () => { alive = false }
  }, [])

  // スロー再生：1ステップずつ進める
  useEffect(() => {
    if (!playing) return
    if (step >= STEPS.length - 1) {
      setPlaying(false)
      trace?.apply()
      return
    }
    const t = setTimeout(() => setStep((s) => s + 1), 1100)
    return () => clearTimeout(t)
  }, [playing, step, trace])

  const call = (action, params, apply) => {
    if (!dbRef.current || playing) return
    const result = ACTIONS[action].run(dbRef.current, params)
    refreshDb()
    const t = {
      action,
      req: REQ_OF[action](params),
      result,
      apply: () => {
        if (result.status >= 400) setErrorMsg(`⚠️ ${result.body.error}`)
        else { setErrorMsg(''); apply(result.body) }
      },
    }
    setTrace(t)
    setDid((d) => ({ ...d, [action]: true }))
    if (slow) { setStep(0); setPlaying(true) } else { setStep(STEPS.length - 1); t.apply() }
  }

  const add = () => {
    call('add', { title: input }, (todo) => { setTodos((ts) => [...ts, todo]); setInput('') })
  }
  const toggle = (todo) => call('toggle', { id: todo.id, done: !todo.done }, (u) => setTodos((ts) => ts.map((t) => (t.id === u.id ? u : t))))
  const remove = (todo) => call('remove', { id: todo.id }, () => setTodos((ts) => ts.filter((t) => t.id !== todo.id)))

  const curLayer = trace ? STEPS[step].layer : null

  return (
    <div>
      <PageHeader
        num="09"
        eyebrow="Full Stack"
        title="全部つなげる — ボタン1つの大冒険"
        lead="ここまで学んだ HTML・CSS・JavaScript・fetch・API・SQL。実はボタンを1回押すだけで、これら全部が順番に動いています。下の Todo アプリを操作して、データの旅をスロー再生で追いかけてみましょう。"
      />

      <section className="section">
        <Architecture layer={curLayer} />

        <div className="fs-grid">
          <div>
            <div className="browser">
              <div className="browser__bar">
                <span className="code__dots"><i /><i /><i /></span>
                <span className="browser__url">🔒 localhost:3000/</span>
              </div>
              <div className="fs-app">
                <h3>📝 My Todo</h3>
                <div className="fs-app__form">
                  <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && add()} placeholder="やることを入力" disabled={!ready} />
                  <button onClick={add} disabled={!ready || playing}>追加</button>
                </div>
                {errorMsg && <p className="fs-app__err">{errorMsg}</p>}
                <ul>
                  {todos.map((t) => (
                    <li key={t.id} className={t.done ? 'is-done' : ''}>
                      <input type="checkbox" checked={t.done} onChange={() => toggle(t)} disabled={playing} />
                      <span>{t.title}</span>
                      <button onClick={() => remove(t)} disabled={playing} aria-label="削除">🗑</button>
                    </li>
                  ))}
                  {ready && todos.length === 0 && <li className="fs-app__empty">Todo はありません</li>}
                </ul>
              </div>
            </div>
            <label className="ctrl ctrl--row fs-slow">
              <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
              <span><b>スロー再生</b> <small>OFF にすると本物と同じく一瞬で終わります（実際は 0.1 秒もかかりません）</small></span>
            </label>
          </div>

          <div className="trace card">
            <div className="trace__head">
              <b>🔍 データの旅</b>
              {trace && <span className="tag">{ACTIONS[trace.action].name}：{trace.req.method} {trace.req.path}</span>}
              {trace && <span className={`status ${statusClass(trace.result.status)}`}>{trace.result.status}</span>}
            </div>
            <div className="trace__steps">
              {STEPS.map((s, i) => (
                <button
                  key={s.key}
                  className={`trace__step ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}
                  onClick={() => { if (!playing) setStep(i) }}
                  disabled={!trace}
                >
                  <span>{s.icon}</span>
                  <small>{i + 1}. {s.title}</small>
                </button>
              ))}
            </div>
            <div className="trace__detail" key={`${trace?.action}-${step}-${trace?.req.path}`}>
              {trace ? <StepDetail trace={trace} step={step} /> : <p className="muted">準備中…</p>}
            </div>
            <div className="trace__nav">
              <button className="chip-btn" disabled={!trace || playing || step === 0} onClick={() => setStep(step - 1)}>← 前</button>
              <button className="chip-btn" disabled={!trace || playing || step === STEPS.length - 1} onClick={() => setStep(step + 1)}>次 →</button>
              {playing && <span className="muted">▶ 再生中…</span>}
            </div>
          </div>
        </div>

        <div className="fs-db">
          <ResultTable
            columns={['id', 'title', 'done']}
            values={dbRows.map((r) => [r.id, r.title, r.done])}
            caption="🗄️ データベースの中身（todos テーブル）— 画面より先に変わっていることに注目！"
          />
        </div>
      </section>

      <Checkpoint
        id="/fullstack"
        title="3つの操作でデータの旅を見届けよう"
        lead="上の Todo アプリを操作して、それぞれのリクエストが どの層で どう処理されるか、スロー再生で確認しよう。"
        tasks={[
          { label: <>Todo を<b>追加</b>する（POST → INSERT）</>, done: !!did.add },
          { label: <>チェックを付けて<b>完了</b>にする（PATCH → UPDATE）</>, done: !!did.toggle },
          { label: <>🗑 で<b>削除</b>する（DELETE → DELETE）</>, done: !!did.remove },
        ]}
      />

      <section className="section">
        <div className="section__head">
          <h2>🎓 おつかれさまでした！ ここまでで学んだこと</h2>
        </div>
        <div className="recap">
          {[
            ['🌐', 'Webのしくみ', 'ブラウザとサーバーは HTTP のリクエスト／レスポンスで会話する'],
            ['🏗️', 'HTML', 'タグで「何があるか」を書く。入れ子は木（DOM）になる'],
            ['🎨', 'CSS', 'セレクタ × プロパティ × 値。ボックスモデルと Flexbox'],
            ['⚡', 'JavaScript', '変数・条件分岐・くり返し・関数・配列とオブジェクト'],
            ['🖱️', 'DOM とイベント', '探す → 待つ → 変える で画面を動かす'],
            ['📡', 'fetch と JSON', 'サーバーからデータをもらう。非同期は await で待つ'],
            ['⚙️', 'API', 'REST：URL（名詞）× メソッド（動詞）。ステータスコードで結果を返す'],
            ['🗄️', 'SQL', 'SELECT / INSERT / UPDATE / DELETE でテーブルを操作'],
          ].map(([i, t, d]) => (
            <div key={t} className="recap__item"><span>{i}</span><b>{t}</b><p>{d}</p></div>
          ))}
        </div>
        <Callout type="tip" title="次の一歩">
          <ul className="list">
            <li><b>Git / GitHub</b>：コードの変更履歴を管理し、チームで共有する道具。開発者の必須スキル。</li>
            <li><b>React / Vue</b>：05 の「探して書き換える」を自動化してくれる、フロントエンドのライブラリ。</li>
            <li><b>Node.js + Express を自分の PC で</b>：07 で書いたコードは、ほぼそのまま本物のサーバーとして動きます。</li>
            <li><b>デプロイ</b>：作ったアプリをインターネットに公開すること（Vercel・Render などのサービスが手軽）。</li>
            <li><b>認証（ログイン）</b>：パスワードの安全な保存、セッションやトークンのしくみ。</li>
          </ul>
        </Callout>
      </section>
    </div>
  )
}
