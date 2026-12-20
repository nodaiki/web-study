import { useRef, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Callout from '../components/Callout.jsx'
import Checkpoint from '../components/Checkpoint.jsx'
import Playground from '../components/Playground.jsx'
import JsRunner from '../components/JsRunner.jsx'
import { ENDPOINTS } from '../lib/mockApi.js'

/* ───────── ① JSON ───────── */
const JS_OBJ = `// JavaScript のオブジェクト
const user = {
  name: 'さくら',
  age: 22,
  hobbies: ['読書', 'カフェ'],
}`
const JSON_TXT = `{
  "name": "さくら",
  "age": 22,
  "hobbies": ["読書", "カフェ"]
}`

const JSON_CODE = `const user = { name: 'さくら', age: 22, hobbies: ['読書', 'カフェ'] }

// オブジェクト → JSON の文字列に（送るとき）
const text = JSON.stringify(user)
console.log(text)
console.log(typeof text)   // 'string'（ただの文字！）

// JSON の文字列 → オブジェクトに（受け取ったとき）
const back = JSON.parse(text)
console.log(back.hobbies[0])`

/* ───────── ② 非同期 ───────── */
const ASYNC_CODE = `console.log('1. ラーメンを注文する')

setTimeout(() => {
  console.log('3. 🍜 ラーメンが届いた！')
}, 1500)  // 1500ミリ秒 = 1.5秒後に実行

console.log('2. 待っている間にスマホを見る')`

/* ───────── ③ fetch ───────── */
const FETCH_EXAMPLES = [
  {
    label: 'おみくじを引く（GET）',
    code: `// await は「結果が返ってくるまで待ってね」という意味
const res = await fetch('/api/omikuji')   // ① サーバーにリクエスト
const data = await res.json()             // ② 返事の JSON をオブジェクトに変換

console.log('ステータス:', res.status)
console.log(data.result + '！ ' + data.message)`,
  },
  {
    label: 'ユーザー一覧（GET）',
    code: `const res = await fetch('/api/users')
const users = await res.json()

console.log(users.length + ' 人のユーザーがいます')
for (const u of users) {
  console.log(\`・\${u.name}（\${u.age}歳 / \${u.city}）\`)
}`,
  },
  {
    label: 'Todo を追加（POST）',
    code: `// データを「送る」ときは method と body を指定する
const res = await fetch('/api/todos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: '牛乳を買う' }),
})
const created = await res.json()

console.log(res.status, res.statusText)   // 201 Created
console.log(created)`,
  },
  {
    label: 'エラーのとき',
    code: `const res = await fetch('/api/users/999')

if (!res.ok) {
  // res.ok は ステータスが 200番台なら true
  const err = await res.json()
  console.log('😢 失敗:', res.status, err.error)
} else {
  console.log(await res.json())
}`,
  },
]

function FetchExamples() {
  const [i, setI] = useState(0)
  return (
    <div>
      <div className="seg seg--wrap" style={{ marginBottom: 12 }}>
        {FETCH_EXAMPLES.map((x, k) => (
          <button key={x.label} className={k === i ? 'is-active' : ''} onClick={() => setI(k)}>{x.label}</button>
        ))}
      </div>
      <JsRunner key={i} initialCode={FETCH_EXAMPLES[i].code} minHeight={170} />
    </div>
  )
}

/* ───────── チェックポイント ───────── */
const CP_HTML = `<h2>👥 ユーザー一覧</h2>
<button id="load">読み込む</button>
<ul id="users"></ul>

<h2>⛩ おみくじ</h2>
<button id="omikuji">引く</button>
<p id="fortune">（まだ引いていません）</p>`

const CP_CSS = `body { padding: 6px 18px; color: #1e1b4b; }
h2 { font-size: 17px; margin: 14px 0 6px; }
button { padding: 6px 14px; border-radius: 8px; border: 0; background: #0891b2; color: white; cursor: pointer; }
#fortune { font-size: 18px; font-weight: bold; color: #be185d; }`

const CP_JS = `const loadBtn = document.querySelector('#load')
const usersEl = document.querySelector('#users')

// async を付けた関数の中で await が使える
loadBtn.addEventListener('click', async () => {
  const res = await fetch('/api/users')
  const users = await res.json()
  console.log(users)

  // ↓ users の1人ずつについて <li> を作り、usersEl に追加しよう
  //   （表示する文字は u.name を含めてね）

})

const omikujiBtn = document.querySelector('#omikuji')
const fortuneEl = document.querySelector('#fortune')

omikujiBtn.addEventListener('click', async () => {
  // ↓ /api/omikuji を fetch して、結果（data.result）を fortuneEl に表示しよう

})`

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

function FetchCheckpoint() {
  const frame = useRef(null)
  const [c, setC] = useState({})
  const [checking, setChecking] = useState(false)

  const check = async () => {
    const doc = frame.current?.contentDocument
    if (!doc) return
    setChecking(true)
    const r = { users: false, omikuji: false }
    const load = doc.querySelector('#load')
    const list = doc.querySelector('#users')
    if (load && list) {
      load.click()
      await wait(1100)
      const text = list.textContent
      r.users = list.querySelectorAll('li').length >= 3 && ['さくら', 'はると', 'ゆい'].every((n) => text.includes(n))
    }
    const om = doc.querySelector('#omikuji')
    const fortune = doc.querySelector('#fortune')
    if (om && fortune) {
      om.click()
      await wait(1100)
      r.omikuji = /大吉|中吉|小吉|末吉|吉/.test(fortune.textContent)
    }
    setC(r)
    setChecking(false)
  }

  return (
    <Checkpoint
      id="/fetch"
      title="サーバーのデータを画面に表示しよう"
      lead="05 の DOM 操作と、この章の fetch を組み合わせます。プレビューのボタンで動作を確かめてから「✓ 判定する」を押してね。"
      tasks={[
        { label: <>「読み込む」を押すと、<code>/api/users</code> の3人の名前が <code>&lt;li&gt;</code> で表示される</>, done: !!c.users },
        { label: <>「引く」を押すと、<code>/api/omikuji</code> の結果（大吉など）が表示される</>, done: !!c.omikuji },
      ]}
    >
      <Playground initial={{ html: CP_HTML, css: CP_CSS, js: CP_JS }} files={['js', 'html', 'css']} frameRef={frame} url="localhost/fetch.html" height={330} editorMinHeight={420} />
      <div className="check-row">
        <button className="run-btn run-btn--lg" onClick={check} disabled={checking}>{checking ? '判定中…' : '✓ 判定する'}</button>
        <span className="muted">判定のため、プレビューのボタンを自動で押します</span>
      </div>
      <details className="hint">
        <summary>💡 ヒント</summary>
        <CodeBlock lang="js" compact code={`for (const u of users) {\n  const li = document.createElement('li')\n  li.textContent = u.name + '（' + u.age + '歳）'\n  usersEl.appendChild(li)\n}\n\n// おみくじ\nconst res = await fetch('/api/omikuji')\nconst data = await res.json()\nfortuneEl.textContent = data.result + '：' + data.message`} />
      </details>
    </Checkpoint>
  )
}

export default function Fetch() {
  return (
    <div>
      <PageHeader
        num="06"
        eyebrow="JSON & fetch"
        title="データを取りに行く — JSON と fetch"
        lead="ここまでは「最初から書いてあるデータ」を表示してきました。本物の Web サービスでは、データはサーバーにあります。この章では、JavaScript からサーバーにデータをもらいに行く方法を学びます。フロントエンドとバックエンドの橋渡しです。"
      />

      <section className="section">
        <div className="section__head">
          <h2>① JSON — データをやり取りするための「共通の書き方」</h2>
          <p>サーバーとのやり取りは「文字」でしかできません。そこで、オブジェクトを文字にした JSON（ジェイソン）を使います。</p>
        </div>
        <div className="grid-2 grid-2--top">
          <div>
            <div className="code-label"><span className="code-label__pill code-label__pill--use">JavaScript</span>プログラムの中のデータ</div>
            <CodeBlock code={JS_OBJ} lang="js" filename="script.js" compact />
          </div>
          <div>
            <div className="code-label"><span className="code-label__pill code-label__pill--make">JSON</span>送受信するための文字</div>
            <CodeBlock code={JSON_TXT} lang="json" filename="data.json" compact />
          </div>
        </div>
        <Callout type="tip" title="JSON のルール（JS との違い）">
          キーも文字列も、必ず<b>ダブルクォート <code>" "</code></b> で囲む。最後の要素の後ろにカンマを付けない。関数は入れられない。
        </Callout>
        <JsRunner initialCode={JSON_CODE} minHeight={150} filename="json.js" />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>② 非同期 — 「待っている間に、ほかのことをする」</h2>
          <p>サーバーとの通信には時間がかかります。JavaScript は返事を待つ間も止まらずに、次の行へ進みます。実行して、表示される順番を見てみよう。</p>
        </div>
        <div className="grid-2 grid-2--top">
          <JsRunner initialCode={ASYNC_CODE} minHeight={150} filename="async.js" />
          <div className="async-viz card">
            <div className="async-viz__row"><span className="async-viz__t">0.0秒</span><span className="async-viz__ev">1. 注文する</span></div>
            <div className="async-viz__row"><span className="async-viz__t">0.0秒</span><span className="async-viz__ev">2. スマホを見る <small>← 待たずに次へ</small></span></div>
            <div className="async-viz__row async-viz__row--wait"><span className="async-viz__t">…</span><span className="async-viz__ev">⏳ 厨房で調理中</span></div>
            <div className="async-viz__row"><span className="async-viz__t">1.5秒</span><span className="async-viz__ev">3. ラーメンが届く</span></div>
            <p className="muted">書いた順（1→3→2）ではなく、<b>1→2→3</b> の順に表示されます。これが「非同期」です。</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>③ fetch — サーバーにリクエストを送る</h2>
          <p><code>fetch(URL)</code> でリクエストを送り、<code>await</code> で返事を待ちます。この教材の中には、練習用のサーバー（API）が用意されています。</p>
        </div>
        <div className="endpoint-list card">
          <div className="panel-title">📋 練習用サーバーで使える API の一覧</div>
          {ENDPOINTS.map((e) => (
            <div key={e.method + e.path} className="endpoint">
              <b className={`m m--${e.method.toLowerCase()}`}>{e.method}</b>
              <code>{e.path}</code>
              <span>{e.desc}</span>
            </div>
          ))}
        </div>
        <FetchExamples />
        <Callout type="info" title="fetch の基本形（これだけ覚えればOK）">
          <code>const res = await fetch(URL)</code> → <code>const data = await res.json()</code> → <code>data</code> を使う。
          この2行のセットで、サーバーのデータが手に入ります。
        </Callout>
      </section>

      <FetchCheckpoint />
    </div>
  )
}
