import { useEffect, useMemo, useRef, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Callout from '../components/Callout.jsx'
import Checkpoint from '../components/Checkpoint.jsx'
import Editor from '../components/Editor.jsx'
import ApiClient from '../components/ApiClient.jsx'
import { mockFetchHandler, resetMockApi } from '../lib/mockApi.js'
import { MiniServer } from '../lib/miniServer.js'

/* ───────── ① バックエンドの仕事 ───────── */
const JOBS = [
  { icon: '📥', title: '受け取る', body: 'フロントエンドからのリクエスト（どの URL に・どのメソッドで・どんなデータを）を受け取る。' },
  { icon: '🛡️', title: '確かめる', body: 'ログインしている？ 入力は正しい？ 権限はある？ ユーザーにはいじれない場所でチェックする。' },
  { icon: '🗄️', title: 'データを読み書き', body: 'データベースから情報を取り出したり、新しく保存したりする（08 で学ぶ）。' },
  { icon: '📤', title: '返す', body: 'ステータスコードと JSON データをレスポンスとして返す。画面の見た目は返さない。' },
]

/* ───────── ② REST ───────── */
const REST = [
  { method: 'GET', path: '/todos', crud: 'Read', ja: '一覧を取得', status: '200 OK', req: '', res: '[\n  { "id": 1, "title": "HTML を学ぶ", "done": true },\n  { "id": 2, "title": "CSS を学ぶ", "done": false }\n]' },
  { method: 'GET', path: '/todos/2', crud: 'Read', ja: '1件を取得', status: '200 OK', req: '', res: '{ "id": 2, "title": "CSS を学ぶ", "done": false }' },
  { method: 'POST', path: '/todos', crud: 'Create', ja: '新しく作る', status: '201 Created', req: '{ "title": "牛乳を買う" }', res: '{ "id": 4, "title": "牛乳を買う", "done": false }' },
  { method: 'PATCH', path: '/todos/2', crud: 'Update', ja: '一部を更新', status: '200 OK', req: '{ "done": true }', res: '{ "id": 2, "title": "CSS を学ぶ", "done": true }' },
  { method: 'DELETE', path: '/todos/2', crud: 'Delete', ja: '削除する', status: '204 No Content', req: '', res: '（本文なし）' },
]

function RestTable() {
  const [i, setI] = useState(0)
  const r = REST[i]
  return (
    <div className="grid-2 grid-2--top">
      <div className="rest">
        {REST.map((x, k) => (
          <button key={k} className={`rest__row ${k === i ? 'is-active' : ''}`} onClick={() => setI(k)}>
            <b className={`m m--${x.method.toLowerCase()}`}>{x.method}</b>
            <code>{x.path}</code>
            <span>{x.ja}</span>
            <small className="rest__crud">{x.crud}</small>
          </button>
        ))}
      </div>
      <div className="rest__detail" key={i}>
        <CodeBlock compact lang="http" filename="➜ リクエスト" code={`${r.method} ${r.path} HTTP/1.1${r.req ? `\nContent-Type: application/json\n\n${r.req}` : ''}`} />
        <CodeBlock compact lang="http" filename="⬅ レスポンス" code={`HTTP/1.1 ${r.status}\n\n${r.res}`} />
      </div>
    </div>
  )
}

/* ───────── ④ 自分で API を作る ───────── */
const SERVER_START = `const express = require('express')
const app = express()
app.use(express.json())  // 送られてきた JSON を読めるようにする

// データ（本当はデータベースに入れる → 08 で学ぶ）
const users = [
  { id: 1, name: 'さくら' },
  { id: 2, name: 'はると' },
]

// GET /hello → あいさつを返す
app.get('/hello', (req, res) => {
  res.json({ message: 'こんにちは！' })
})

// GET /users → ユーザー一覧を返す
app.get('/users', (req, res) => {
  res.json(users)
})

// ★ チェックポイント：ここに GET /users/:id と POST /users を作ろう


app.listen(3000, () => {
  console.log('🚀 サーバーが起動しました: http://localhost:3000')
})`

const SERVER_NOTES = [
  ['app.get(パス, 関数)', 'GET でそのパスに来たリクエストを処理する。post / patch / delete も同じ形。'],
  ['req（リクエスト）', 'req.params.id … URL の :id 部分 / req.query … ?の後ろ / req.body … 送られてきた JSON'],
  ['res（レスポンス）', 'res.json(データ) で JSON を返す。res.status(404).json(...) でステータスコードも指定できる。'],
]

function useServer() {
  const [logs, setLogs] = useState([])
  const [state, setState] = useState({ status: 'stopped', routes: [] })
  const server = useMemo(() => new MiniServer({ onLog: (m) => setLogs((l) => [...l.slice(-60), m]) }), [])
  useEffect(() => () => server.stop(), [server])

  const start = async (code) => {
    setLogs([])
    setState({ status: 'starting', routes: [] })
    const r = await server.start(code)
    if (r.ok) setState({ status: 'running', routes: r.routes })
    else {
      setLogs((l) => [...l, { level: 'error', text: '❌ 起動できませんでした: ' + r.error }])
      setState({ status: 'stopped', routes: [] })
    }
    return r
  }
  const request = async (url, opts) => {
    const res = await server.request(url, opts)
    setLogs((l) => [...l.slice(-60), { level: 'req', text: `${opts?.method || 'GET'} ${url} → ${res.status} ${res.statusText}` }])
    return res
  }
  return { server, logs, state, start, request }
}

function ApiCheckpoint() {
  const [code, setCode] = useState(SERVER_START)
  const { server, logs, state, start, request } = useServer()
  const [c, setC] = useState({})
  const [checking, setChecking] = useState(false)
  const logRef = useRef(null)

  useEffect(() => { logRef.current?.scrollTo({ top: 1e6 }) }, [logs])
  // 開いたらすぐ起動しておく
  useEffect(() => { start(SERVER_START) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const check = async () => {
    setChecking(true)
    // テストの前にサーバーを起動し直して、データを最初の状態にする
    const r0 = await start(code)
    const r = { get: false, notFound: false, post: false }
    if (r0.ok) {
      const parse = (res) => { try { return JSON.parse(res.body) } catch { return null } }
      const a = await server.request('/users/2')
      r.get = a.status === 200 && parse(a)?.name === 'はると'
      const b = await server.request('/users/999')
      r.notFound = b.status === 404
      const p = await server.request('/users', { method: 'POST', body: JSON.stringify({ name: 'テスト太郎' }) })
      const created = parse(p)
      const list = parse(await server.request('/users'))
      r.post = p.status === 201 && created?.name === 'テスト太郎' && created?.id != null &&
        Array.isArray(list) && list.some((u) => u.name === 'テスト太郎')
      await start(code) // テストで追加したデータを消す
    }
    setC(r)
    setChecking(false)
  }

  return (
    <Checkpoint
      id="/api"
      title="ユーザー API を完成させよう"
      lead="サーバーのコードに2つの API を追加して「▶ サーバー起動」。右の API クライアントで動作を確かめたら「✓ 判定する」を押そう。"
      tasks={[
        { label: <><code>GET /users/2</code> で、id が 2 のユーザー（はると）を返す</>, done: !!c.get },
        { label: <><code>GET /users/999</code> のように、いない id なら <b>404</b> を返す</>, done: !!c.notFound },
        { label: <><code>POST /users</code> で送られた name のユーザーを追加し、<b>201</b> で返す（id も付ける）</>, done: !!c.post },
      ]}
    >
      <div className="server-ide">
        <div className="server-ide__code">
          <Editor
            value={code}
            onChange={setCode}
            lang="js"
            filename="server.js（Node.js + Express）"
            minHeight={460}
            onRun={() => start(code)}
            actions={
              <>
                <button className="code__copy" onClick={() => setCode(SERVER_START)}>元に戻す</button>
                <button className="run-btn" onClick={() => start(code)}>
                  {state.status === 'running' ? '↻ 再起動' : '▶ サーバー起動'}
                </button>
              </>
            }
          />
          <div className="console">
            <div className="console__head">
              <span className={`srv-dot srv-dot--${state.status}`} />
              {state.status === 'running' ? 'サーバー稼働中 :3000' : state.status === 'starting' ? '起動中…' : '停止中'}
              <small>コードを変えたら「再起動」で反映（⌘/Ctrl + Enter でもOK）</small>
            </div>
            <div className="console__body" ref={logRef}>
              {logs.map((l, i) => (
                <div key={i} className={`console__line console__line--${l.level}`}>{l.text}</div>
              ))}
            </div>
          </div>
          {state.routes.length > 0 && (
            <div className="routes">
              <small>登録されているルート：</small>
              {state.routes.map((r, i) => (
                <span key={i} className="routes__item"><b className={`m m--${r.method.toLowerCase()}`}>{r.method}</b> {r.path}</span>
              ))}
            </div>
          )}
        </div>
        <div className="server-ide__client">
          <div className="panel-title">🧪 API クライアント（フロントエンドの代わり）</div>
          <ApiClient
            send={request}
            initial={{ method: 'GET', url: '/hello', body: '{\n  "name": "ゆい"\n}' }}
            presets={[
              { label: '/hello', method: 'GET', url: '/hello' },
              { label: '/users', method: 'GET', url: '/users' },
              { label: '/users/2', method: 'GET', url: '/users/2' },
              { label: '/users', method: 'POST', url: '/users', body: '{\n  "name": "ゆい"\n}' },
            ]}
          />
        </div>
      </div>
      <div className="check-row">
        <button className="run-btn run-btn--lg" onClick={check} disabled={checking}>{checking ? '判定中…' : '✓ 判定する'}</button>
        <span className="muted">判定のときはサーバーを再起動して、いくつかのリクエストを自動で送ります</span>
      </div>
      <details className="hint">
        <summary>💡 ヒント（答えの例）</summary>
        <CodeBlock lang="js" compact code={`app.get('/users/:id', (req, res) => {
  const id = Number(req.params.id)        // URL の :id は「文字」なので数値に変換
  const user = users.find((u) => u.id === id)
  if (!user) {
    return res.status(404).json({ error: 'ユーザーが見つかりません' })
  }
  res.json(user)
})

app.post('/users', (req, res) => {
  const user = { id: users.length + 1, name: req.body.name }
  users.push(user)
  res.status(201).json(user)
})`} />
      </details>
    </Checkpoint>
  )
}

export default function Api() {
  return (
    <div>
      <PageHeader
        num="07"
        eyebrow="Backend & API"
        title="バックエンドと API"
        lead="06 では、用意されたサーバーからデータをもらいました。この章では反対側、つまり「リクエストを受け取って返事をする側」＝バックエンドを学び、最後に自分で API を作ります。"
      />

      <section className="section">
        <div className="section__head">
          <h2>① バックエンドの4つの仕事</h2>
          <p>レストランの厨房のように、お客さんからは見えない場所で動いています。</p>
        </div>
        <div className="jobs">
          {JOBS.map((j, i) => (
            <div key={j.title} className="job">
              <span className="job__n">{i + 1}</span>
              <span className="job__icon">{j.icon}</span>
              <b>{j.title}</b>
              <p>{j.body}</p>
            </div>
          ))}
        </div>
        <Callout type="warn" title="なぜ大事な処理はバックエンドでやるの？">
          フロントエンドのコードは、ブラウザの開発者ツールで誰でも見たり書き換えたりできます。
          パスワードの確認や、お金の計算をフロントエンドだけでやると、簡単にズルができてしまいます。
        </Callout>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>② REST API — 「名詞の URL」×「動詞のメソッド」</h2>
          <p>API の作り方の定番ルールが REST（レスト）。URL で「何を」、HTTP メソッドで「どうする」を表します。行をクリックしてみよう。</p>
        </div>
        <RestTable />
        <Callout type="tip" title="CRUD（クラッド）">
          データ操作の基本4つ：<b>C</b>reate（作る）＝POST、<b>R</b>ead（読む）＝GET、<b>U</b>pdate（更新）＝PATCH/PUT、<b>D</b>elete（消す）＝DELETE。
          ほとんどの Web サービスは、この4つの組み合わせでできています。
        </Callout>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>③ API を叩いてみる</h2>
          <p>
            「API を叩く」＝ API にリクエストを送ること。開発者は Postman などの道具で API を試します。
            06 の練習用サーバーに、いろいろなリクエストを送ってみよう（POST → GET の順に試すと、データが増えているのがわかります）。
          </p>
        </div>
        <div className="card pad">
          <ApiClient
            send={mockFetchHandler}
            initial={{ method: 'GET', url: '/api/todos' }}
            presets={[
              { label: 'Todo 一覧', method: 'GET', url: '/api/todos' },
              { label: 'Todo 追加', method: 'POST', url: '/api/todos', body: '{\n  "title": "牛乳を買う"\n}' },
              { label: '2番を完了に', method: 'PATCH', url: '/api/todos/2', body: '{\n  "done": true\n}' },
              { label: '1番を削除', method: 'DELETE', url: '/api/todos/1' },
              { label: 'ない番号', method: 'GET', url: '/api/todos/999' },
            ]}
          />
          <button className="chip-btn" style={{ marginTop: 12 }} onClick={resetMockApi}>↺ 練習用サーバーのデータを初期状態に戻す</button>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>④ API を作るコードを読んでみる</h2>
          <p>バックエンドもよく JavaScript で書かれます（Node.js という実行環境を使います）。Express は、API を作るための人気ライブラリです。</p>
        </div>
        <div className="grid-2 grid-2--top">
          <CodeBlock
            lang="js"
            filename="server.js"
            code={`app.get('/users/:id', (req, res) => {
  const id = Number(req.params.id)
  const user = users.find((u) => u.id === id)

  if (!user) {
    return res.status(404).json({ error: 'いません' })
  }
  res.json(user)
})`}
            notes={{ 1: 'GET /users/〇〇 が来たら', 2: 'URL の〇〇を取り出す', 3: 'データから探す', 5: 'いなかったら', 6: '404 で返す', 8: '見つかったら JSON で返す' }}
          />
          <div className="server-notes">
            {SERVER_NOTES.map(([t, d]) => (
              <div key={t} className="server-note"><code>{t}</code><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <ApiCheckpoint />
    </div>
  )
}
