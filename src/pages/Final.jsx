import { useEffect, useRef, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Callout from '../components/Callout.jsx'
import Checkpoint from '../components/Checkpoint.jsx'
import Playground from '../components/Playground.jsx'
import JsRunner from '../components/JsRunner.jsx'
import SqlConsole from '../components/SqlConsole.jsx'
import { createDb, execSql } from '../lib/db.js'
import { handleMockRequest } from '../lib/mockApi.js'
import { useProgress } from '../lib/progress.js'
import { isValidId, makeCode, normalizeId, randomPart } from '../lib/completionCode.js'
import { FINAL_KEY, useFinalStore } from '../lib/finalStore.js'
import { routes } from '../routes.js'

const TASKS = [
  { key: 'page', label: '① HTML と CSS：部活の紹介カードを作る' },
  { key: 'js', label: '② JavaScript：合格した人の名前を集める' },
  { key: 'dom', label: '③ DOM とイベント：持ち物リストを作る' },
  { key: 'api', label: '④ fetch と API：Todo を数える・追加する' },
  { key: 'sql', label: '⑤ SQL：人気の投稿ランキングを出す' },
]

function Task({ title, done, children, hint }) {
  return (
    <div className="final-task">
      <h3>{title} {done && <span className="tag touch--often">✓ クリア</span>}</h3>
      {children}
      <details className="hint">
        <summary>💡 ヒント</summary>
        {hint}
      </details>
    </div>
  )
}

const Judge = ({ onClick, message }) => (
  <div className="check-row">
    <button className="run-btn run-btn--lg" onClick={onClick}>✓ 判定する</button>
    <span className="muted" role="status">{message}</span>
  </div>
)

const resultText = (ok) => (ok ? '🎉 クリアです！' : 'まだ条件を満たしていないところがあります。上の条件を見直してみよう。')

/* ───────── ① HTML と CSS ───────── */
const PAGE_HTML = `<div class="card">
  <!-- ↓ h1 で部活の名前を書こう -->

  <!-- ↓ ul と li で、活動内容を3つ以上書こう -->

</div>`
const PAGE_CSS = `body {
  background: #f1f5f9;
  padding: 24px;
}

.card {
  background: white;

}

h1 {

}`

function PageTask({ done, onClear }) {
  const frame = useRef(null)
  const [msg, setMsg] = useState('')
  const check = () => {
    const doc = frame.current?.contentDocument
    const card = doc?.querySelector('.card')
    const h1 = card?.querySelector('h1')
    const items = card ? [...card.querySelectorAll('ul > li')] : []
    const style = (el) => frame.current.contentWindow.getComputedStyle(el)
    const ok = !!h1 && h1.textContent.trim() !== '' &&
      items.length >= 3 && items.every((li) => li.textContent.trim()) &&
      style(h1).color !== 'rgb(0, 0, 0)' &&
      parseFloat(style(card).borderTopLeftRadius) >= 8 &&
      parseFloat(style(card).paddingTop) >= 16 && parseFloat(style(card).paddingLeft) >= 16
    setMsg(resultText(ok))
    if (ok) onClear()
  }
  return (
    <Task
      title={TASKS[0].label}
      done={done}
      hint={<ul className="list">
        <li>HTML は <code>&lt;h1&gt;テニス部&lt;/h1&gt;</code> と <code>&lt;ul&gt;&lt;li&gt;…&lt;/li&gt;&lt;/ul&gt;</code> の形です（02 の復習）</li>
        <li>CSS は <code>color</code>・<code>border-radius</code>・<code>padding</code> を使います（03 の復習）</li>
      </ul>}
    >
      <ul className="list">
        <li><code>.card</code> の中に <code>h1</code>（部活の名前）と、<code>ul</code> の <code>li</code> を3つ以上書く</li>
        <li><code>h1</code> の文字色を黒以外にする</li>
        <li><code>.card</code> の角を 8px 以上丸くして、内側の余白を 16px 以上にする</li>
      </ul>
      <Playground initial={{ html: PAGE_HTML, css: PAGE_CSS }} files={['html', 'css']} frameRef={frame} url="localhost/club.html" height={300} />
      <Judge onClick={check} message={msg} />
    </Task>
  )
}

/* ───────── ② JavaScript ───────── */
const JS_CODE = `// students の中から、score が 60 以上の人の name を
// 配列にして返す関数を作ろう
function passedNames(students) {

}

// 動作確認（["さくら", "ゆい"] と表示されれば正解の形）
console.log(passedNames([
  { name: 'さくら', score: 80 },
  { name: 'はると', score: 45 },
  { name: 'ゆい', score: 60 },
]))`

const JS_TESTS = `
try {
  const a = passedNames([{ name: 'A', score: 59 }, { name: 'B', score: 60 }, { name: 'C', score: 100 }, { name: 'D', score: 0 }])
  const b = passedNames([{ name: 'E', score: 10 }])
  return { ok: JSON.stringify(a) === '["B","C"]' && JSON.stringify(b) === '[]' }
} catch (e) {
  return { ok: false }
}`

function JsTask({ done, onClear }) {
  const [msg, setMsg] = useState('')
  return (
    <Task
      title={TASKS[1].label}
      done={done}
      hint={<ul className="list">
        <li>空の配列 <code>const names = []</code> を用意します</li>
        <li><code>for (const s of students)</code> で1人ずつ調べ、<code>if</code> で 60 以上なら <code>names.push(s.name)</code></li>
        <li>最後に <code>return names</code>（04 の復習）</li>
      </ul>}
    >
      <p><code>passedNames</code> 関数を完成させて ▶ 実行 すると、自動で判定します。</p>
      <JsRunner
        initialCode={JS_CODE}
        minHeight={240}
        tests={JS_TESTS}
        onResult={(res) => { const ok = !!res.result?.ok; setMsg(resultText(ok)); if (ok) onClear() }}
      />
      <p className="muted" role="status">{msg}</p>
    </Task>
  )
}

/* ───────── ③ DOM ───────── */
const DOM_HTML = `<h2>🎒 持ち物リスト</h2>
<input id="item" placeholder="持ち物を入力">
<button id="add">追加</button>
<p>持ち物の数：<span id="count">0</span></p>
<ul id="list"></ul>`
const DOM_CSS = `body { padding: 8px 18px; color: #1e1b4b; }
input { padding: 6px 10px; border: 1px solid #c4b5fd; border-radius: 8px; }
button { padding: 6px 14px; border-radius: 8px; border: 0; background: #7c3aed; color: white; cursor: pointer; }`
const DOM_JS = `const input = document.querySelector('#item')
const addBtn = document.querySelector('#add')
const countEl = document.querySelector('#count')
const list = document.querySelector('#list')
let count = 0

addBtn.addEventListener('click', () => {
  // ① 入力が空（''）のときは、何も追加しない
  // ② li を作って、入力した文字を入れ、list に追加する
  // ③ count を 1 増やして、countEl に表示する
  // ④ 入力欄を空にする

})`

function DomTask({ done, onClear }) {
  const frame = useRef(null)
  const [msg, setMsg] = useState('')
  const check = () => {
    const doc = frame.current?.contentDocument
    const input = doc?.querySelector('#item')
    const add = doc?.querySelector('#add')
    const count = doc?.querySelector('#count')
    const list = doc?.querySelector('#list')
    let ok = false
    if (input && add && count && list) {
      const items = () => list.querySelectorAll('li')
      const press = (text) => { input.value = text; add.click() }
      const n = items().length
      press('判定テスト1')
      press('')
      press('判定テスト2')
      const after = items()
      ok = after.length === n + 2 &&
        after[after.length - 1].textContent.includes('判定テスト2') &&
        Number(count.textContent.trim()) === after.length &&
        input.value === ''
    }
    setMsg(`${resultText(ok)}（判定のためにボタンを自動で押しています）`)
    if (ok) onClear()
  }
  return (
    <Task
      title={TASKS[2].label}
      done={done}
      hint={<ul className="list">
        <li>空かどうかは <code>if (input.value !== '') {'{ ... }'}</code> で調べます</li>
        <li><code>createElement</code> → <code>textContent</code> → <code>appendChild</code> の順です（05 の復習）</li>
        <li>数は <code>count = count + 1</code> のあと <code>countEl.textContent = count</code></li>
      </ul>}
    >
      <p><b>追加</b> ボタンを押すと持ち物がリストに増え、<b>数</b>も表示されるようにしよう。空のまま押したときは追加しません。</p>
      <Playground initial={{ html: DOM_HTML, css: DOM_CSS, js: DOM_JS }} files={['js', 'html', 'css']} frameRef={frame} url="localhost/items.html" height={300} editorMinHeight={340} />
      <Judge onClick={check} message={msg} />
    </Task>
  )
}

/* ───────── ④ fetch と API ───────── */
const API_CODE = `// ① /api/todos を取得して、まだ終わっていない（done が false の）件数を返す
async function countUndone() {

}

// ② title を受け取って /api/todos に POST し、できた Todo を返す
async function addTodo(title) {

}

// 動作確認
console.log('未完了:', await countUndone())
console.log('追加:', await addTodo('宿題をする'))`

const API_TESTS = `
try {
  const load = async () => await (await fetch('/api/todos')).json()
  const undone = (todos) => todos.filter((t) => !t.done).length
  const before = await load()
  if ((await countUndone()) !== undone(before)) return { ok: false }
  const made = await addTodo('判定テスト')
  const after = await load()
  return { ok: made?.title === '判定テスト' && after.length === before.length + 1 && (await countUndone()) === undone(after) }
} catch (e) {
  return { ok: false }
}`

// 判定で何度も通信するので、待ち時間なしで返事をする
const instantFetch = async (url, opts) => handleMockRequest(url, opts)

function ApiTask({ done, onClear }) {
  const [msg, setMsg] = useState('')
  return (
    <Task
      title={TASKS[3].label}
      done={done}
      hint={<ul className="list">
        <li>取得は <code>const res = await fetch('/api/todos')</code> と <code>await res.json()</code>（06 の復習）</li>
        <li>件数は <code>for...of</code> と <code>if</code> で数えるか、<code>filter</code> した配列の <code>length</code></li>
        <li>追加は <code>fetch</code> の第2引数に <code>method: 'POST'</code> と <code>body: JSON.stringify({'{ title: title }'})</code></li>
        <li>最後に <code>return</code> を忘れずに</li>
      </ul>}
    >
      <p>練習用 API を使う関数を2つ完成させて ▶ 実行 すると、自動で判定します。</p>
      <JsRunner
        initialCode={API_CODE}
        minHeight={270}
        tests={API_TESTS}
        onFetch={instantFetch}
        onResult={(res) => { const ok = !!res.result?.ok; setMsg(resultText(ok)); if (ok) onClear() }}
      />
      <p className="muted" role="status">{msg}</p>
    </Task>
  )
}

/* ───────── ⑤ SQL ───────── */
const RANKING_SQL = 'SELECT posts.title, users.name FROM posts JOIN users ON posts.user_id = users.id ORDER BY posts.likes DESC LIMIT 3'

function SqlTask({ done, onClear }) {
  const [db, setDb] = useState(null)
  const [expected, setExpected] = useState(null)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let alive = true
    let created = null
    createDb().then((d) => {
      if (!alive) { d.close(); return }
      created = d
      // 正解は、書き換えられる前のデータから作っておく
      setExpected(execSql(d, RANKING_SQL).results[0].values)
      setDb(d)
    }).catch((e) => setError(String(e)))
    return () => { alive = false; created?.close() }
  }, [])

  const evaluate = ({ res }) => {
    const last = res.ok ? res.results[res.results.length - 1] : null
    // 列の順番（title と name）はどちらでもよい。行の順番は、多い順であること
    const key = (rows) => JSON.stringify(rows.map((r) => r.map(String).sort()))
    const ok = !!last && last.columns.length === 2 && key(last.values) === key(expected)
    setMsg(resultText(ok))
    if (ok) onClear()
  }

  return (
    <Task
      title={TASKS[4].label}
      done={done}
      hint={<ul className="list">
        <li><code>FROM posts JOIN users ON posts.user_id = users.id</code> で2つの表をつなぎます</li>
        <li>多い順は <code>ORDER BY posts.likes DESC</code>、先頭の3件は <code>LIMIT 3</code>（08 の復習）</li>
      </ul>}
    >
      <p><code>likes</code> が多い順に、<b>上位3件</b>の投稿の <code>title</code> と、書いた人の <code>name</code> の2列を取り出そう。</p>
      <p className="muted">
        表の列：<code>users(id, name, age, city)</code>、<code>posts(id, user_id, title, likes)</code>
      </p>
      {error && <div className="sql-error">データベースの読み込みに失敗しました：{error}</div>}
      <SqlConsole db={db} initialSql={'SELECT * FROM posts;'} onRun={evaluate} />
      <p className="muted" role="status">{msg}</p>
    </Task>
  )
}

/* ───────── 完了コード ───────── */
function CodePanel({ data, update }) {
  const [input, setInput] = useState(data.sid)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const codeRef = useRef(null)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const issued = data.sid && data.random
  const code = issued ? makeCode(data.sid, data.random) : ''

  const submit = (e) => {
    e.preventDefault()
    if (!isValidId(input)) {
      setError('番号は、英数字とハイフン（-）で 20 文字以内で入力してください。')
      return
    }
    // 乱数は最初の1回だけ作る。番号を直したときは、検証部分だけが変わる
    update((d) => ({ sid: normalizeId(input), random: d.random || randomPart() }))
    setError('')
    setCopied('')
    setSendError('')
    setEditing(false)
  }

  // 「提出する」を押したときだけ送る。失敗しても、コードは消えない
  const send = async () => {
    setSending(true)
    setSendError('')
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ studentId: data.sid, code }),
        signal: AbortSignal.timeout(10000),
      })
      const result = await res.json().catch(() => null)
      if (res.ok && result?.ok) update(() => ({ submitted: code }))
      else setSendError(result?.error || `サーバーに届きませんでした（${res.status}）`)
    } catch {
      setSendError('通信できませんでした。ネットワークを確認してください')
    }
    setSending(false)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied('✓ コピーしました')
    } catch {
      // http で開いているときなどは、選択してからコピーする
      codeRef.current.select()
      setCopied(document.execCommand('copy') ? '✓ コピーしました' : 'コピーできませんでした。コードを選択してコピーしてください')
    }
  }

  if (!issued || editing) {
    return (
      <form className="card final-code" onSubmit={submit}>
        <h2>🏅 完了コードを発行する</h2>
        <label className="final-code__label">
          学籍番号（または出席番号）
          <input value={input} onChange={(e) => setInput(e.target.value)} autoComplete="off" />
        </label>
        {error && <p className="final-code__error" role="alert">{error}</p>}
        <div className="check-row">
          <button className="run-btn run-btn--lg">{issued ? '番号を直す' : 'コードを発行'}</button>
          {editing && <button type="button" className="chip-btn" onClick={() => { setEditing(false); setError('') }}>やめる</button>}
        </div>
      </form>
    )
  }

  return (
    <div className="card final-code">
      <h2>🏅 完了コード</h2>
      <p>番号：<b>{data.sid}</b> <button className="chip-btn" onClick={() => { setInput(data.sid); setEditing(true) }}>番号を訂正する</button></p>
      <input ref={codeRef} className="final-code__value" value={code} readOnly aria-label="完了コード" onFocus={(e) => e.target.select()} />
      <p className="muted">「提出する」を押すと、<b>番号（{data.sid}）と完了コード</b>の2つを、このサイトのサーバーに送ります。保存されるのは、この2つと提出日時だけです。</p>
      <div className="check-row">
        {data.submitted === code ? (
          <b className="final-code__done" role="status">✓ 提出済みです</b>
        ) : (
          <button className="btn btn--primary" onClick={send} disabled={sending}>
            {sending ? '送信中…' : sendError ? 'もう一度送る' : '提出する'}
          </button>
        )}
      </div>
      {sendError && data.submitted !== code && (
        <p className="final-code__error" role="alert">提出できませんでした：{sendError}。何度でもやり直せます。うまくいかないときは、下のコピーでコードを控えて先生に伝えてください。</p>
      )}
      <div className="check-row">
        <button className="chip-btn" onClick={copy}>コピー（控え用）</button>
        <span className="muted" role="status">{copied}</span>
      </div>
    </div>
  )
}

// 共有のパソコンで次の人が使うときのために、最終課題の記録だけを消す
function ForgetFinal() {
  const [confirming, setConfirming] = useState(false)
  const forget = () => {
    try {
      localStorage.removeItem(FINAL_KEY)
      const checks = JSON.parse(localStorage.getItem('ws-checks') || '[]')
      localStorage.setItem('ws-checks', JSON.stringify(checks.filter((p) => p !== '/final')))
    } catch { /* 読み書きできないときは、再読み込みだけする */ }
    window.location.reload()
  }
  return (
    <div className="check-row">
      {confirming ? (
        <>
          <span className="muted">完了コードも消えて、元に戻せません。消しますか？</span>
          <button className="chip-btn chip-btn--warn" onClick={forget}>消す</button>
          <button className="chip-btn" onClick={() => setConfirming(false)}>やめる</button>
        </>
      ) : (
        <button className="chip-btn" onClick={() => setConfirming(true)}>この端末の最終課題の記録を消す（共有のパソコン用）</button>
      )}
    </div>
  )
}

export default function Final() {
  const { data, update, saveFailed } = useFinalStore()
  const { passed } = useProgress()
  const done = (key) => data.tasks[key] === true
  const clear = (key) => () => update((d) => ({ tasks: { ...d.tasks, [key]: true } }))
  const allDone = TASKS.every((t) => done(t.key))
  const remaining = routes.filter((r) => r.checkpoint && r.path !== '/final' && !passed.has(r.path))

  return (
    <div>
      <PageHeader
        num="10"
        eyebrow="Final Mission"
        title="最終課題"
        lead="これまで学んだことを使う、5つの問題です。全部クリアすると完了コードが発行され、このページから提出できます。クリアした問題は保存されます（書いたコードは、ページを離れると元に戻ります）。"
      />

      {remaining.length > 0 && (
        <Callout type="info" title="まだクリアしていないチェックポイントがあります">
          このまま挑戦できますが、困ったら復習しよう：
          {remaining.map((r) => <span key={r.path}> <a className="final-link" href={`#${r.path}`}>{r.num} {r.label}</a></span>)}
        </Callout>
      )}
      {saveFailed && (
        <Callout type="warn">この端末には記録を保存できません。ページを閉じる前に、完了コードを提出するか控えてください。</Callout>
      )}

      <Checkpoint id="/final" title="5つの問題をすべてクリアしよう" tasks={TASKS.map((t) => ({ label: t.label, done: done(t.key) }))}>
        <PageTask done={done('page')} onClear={clear('page')} />
        <JsTask done={done('js')} onClear={clear('js')} />
        <DomTask done={done('dom')} onClear={clear('dom')} />
        <ApiTask done={done('api')} onClear={clear('api')} />
        <SqlTask done={done('sql')} onClear={clear('sql')} />
      </Checkpoint>

      {(allDone || (data.sid && data.random)) && <CodePanel key={`${data.sid}-${data.random}`} data={data} update={update} />}
      <ForgetFinal />
    </div>
  )
}
