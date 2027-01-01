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
import { useRelease } from '../lib/releases.js'
import { useTeacher } from '../lib/teacher.js'
import { NoPasteContext } from '../lib/noPaste.js'
import { COMMENT_MAX, cleanComment, commentLength } from '../lib/comment.js'
import { routes } from '../routes.js'
import { isValidId, makeCode, normalizeId, randomPart } from '../lib/completionCode.js'
import { FINAL_KEY, useFinalStore } from '../lib/finalStore.js'

const TASKS = [
  { key: 'page', label: '① HTML と CSS：部活の紹介カードを仕上げる' },
  { key: 'js', label: '② JavaScript：合格した人の名前を集める' },
  { key: 'dom', label: '③ DOM とイベント：持ち物リストに追加する' },
  { key: 'api', label: '④ fetch と API：Todo の件数を数える' },
  { key: 'sql', label: '⑤ SQL：人気の投稿トップ3を出す' },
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

// missing は、足りない条件の短い説明（なければクリア）
const resultText = (missing) => (missing.length === 0 ? '🎉 クリアです！' : `まだ足りないところ：${missing.join('、')}`)
// コードがエラーで止まると、判定の結果が返らない
const BROKEN = ['コードにエラーがあります（コンソールを確認）']

/* ───────── ① HTML と CSS ───────── */
const PAGE_HTML = `<div class="card">
  <h1></h1>
  <ul>
    <li></li>
    <li></li>
    <li></li>
  </ul>
</div>`
const PAGE_CSS = `body {
  background: #f1f5f9;
  padding: 24px;
}

.card {
  background: white;
  padding: 24px;
  /* ↓ 角を丸くする1行を足そう */

}

h1 {
  /* ↓ 文字の色を変える1行を足そう */

}`

function PageTask({ done, onClear }) {
  const frame = useRef(null)
  const [msg, setMsg] = useState('')
  const check = () => {
    const doc = frame.current?.contentDocument
    const card = doc?.querySelector('.card')
    if (!card) return setMsg(resultText(['class="card" の箱']))
    const h1 = card.querySelector('h1')
    const items = [...card.querySelectorAll('ul > li')]
    const style = (el) => frame.current.contentWindow.getComputedStyle(el)
    const missing = []
    if (!h1?.textContent.trim()) missing.push('h1 の中身')
    if (items.length < 3 || items.some((li) => !li.textContent.trim())) missing.push('3つの li の中身')
    if (h1 && style(h1).color === 'rgb(0, 0, 0)') missing.push('h1 の文字色')
    if (!(parseFloat(style(card).borderTopLeftRadius) >= 8)) missing.push('.card の角丸（8px 以上）')
    if (parseFloat(style(card).paddingTop) < 16) missing.push('.card の余白（16px 以上）')
    setMsg(resultText(missing))
    if (missing.length === 0) onClear()
  }
  return (
    <Task
      title={TASKS[0].label}
      done={done}
      hint={<ul className="list">
        <li>文字は、開始タグと終了タグの間に書きます（02 の復習）</li>
        <li>角の丸みは <code>border-radius</code>、文字の色は <code>color</code> です（03 の復習）</li>
      </ul>}
    >
      <ul className="list">
        <li><code>h1</code> に部活の名前、3つの <code>li</code> に活動内容を書く</li>
        <li><code>style.css</code> に、<code>.card</code> の角丸（8px 以上）と <code>h1</code> の文字色を足す</li>
      </ul>
      <Playground initial={{ html: PAGE_HTML, css: PAGE_CSS }} files={['html', 'css']} frameRef={frame} url="localhost/club.html" height={300} />
      <Judge onClick={check} message={msg} />
    </Task>
  )
}

/* ───────── ② JavaScript ───────── */
const JS_CODE = `function passedNames(students) {
  const names = []
  for (const s of students) {
    // ↓ s.score が 60 以上なら、s.name を names に追加しよう

  }
  return names
}

// 動作確認（さくら と ゆい が表示されれば OK）
console.log(passedNames([
  { name: 'さくら', score: 80 },
  { name: 'はると', score: 45 },
  { name: 'ゆい', score: 60 },
]))`

const JS_TESTS = `
try {
  const a = passedNames([{ name: 'A', score: 59 }, { name: 'B', score: 60 }, { name: 'C', score: 100 }, { name: 'D', score: 0 }])
  const missing = []
  if (a.length === 0) missing.push('names への追加')
  else if (a.some((x) => typeof x !== 'string')) missing.push('追加するのは名前（s.name）')
  else {
    if (a.includes('A') || a.includes('D')) missing.push('60点より下の人は入れない')
    if (!a.includes('B')) missing.push('ちょうど60点の人も入れる')
    if (!a.includes('C')) missing.push('60点より上の人も入れる')
    if (missing.length === 0 && a.join() !== 'B,C') missing.push('1人を1回だけ追加する')
  }
  return { missing }
} catch (e) {
  return { missing: ['関数の実行でエラーが出ています'] }
}`

function JsTask({ done, onClear }) {
  const [msg, setMsg] = useState('')
  return (
    <Task
      title={TASKS[1].label}
      done={done}
      hint={<ul className="list">
        <li>「もし〜なら」は <code>if</code>、「以上」は <code>&gt;=</code> です</li>
        <li>配列の最後に追加するのは <code>push</code> です（04 の復習）</li>
      </ul>}
    >
      <p>60 点以上の人の名前を集めます。<code>for</code> の中に <code>if</code> と <code>push</code> を書いて ▶ 実行 しよう。</p>
      <JsRunner
        initialCode={JS_CODE}
        minHeight={240}
        tests={JS_TESTS}
        onResult={(res) => { const missing = res.result?.missing || BROKEN; setMsg(resultText(missing)); if (missing.length === 0) onClear() }}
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
const countEl = document.querySelector('#count')
const list = document.querySelector('#list')
let count = 0

document.querySelector('#add').addEventListener('click', () => {
  if (input.value === '') return // 空のときは何もしない

  // ↓ ① li を作り、input.value を入れて、list に追加しよう


  // ↓ ② count を 1 増やして、countEl に表示しよう


  input.value = ''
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
    if (!input || !add || !count || !list) return setMsg(resultText(['index.html の部品（元に戻すを押そう）']))
    const items = () => list.querySelectorAll('li')
    const press = (text) => { input.value = text; add.click() }
    const n = items().length
    press('判定テスト1')
    press('')
    press('判定テスト2')
    const after = items()
    const missing = []
    if (after.length === n) missing.push('li を list に追加する')
    else {
      if (after.length !== n + 2) missing.push('1回押すと1つだけ追加（空なら追加しない）')
      if (!after[after.length - 1].textContent.includes('判定テスト2')) missing.push('li に入力した文字を入れる')
    }
    if (Number(count.textContent.trim()) !== after.length || after.length === n) missing.push('件数を増やして表示する')
    if (input.value !== '') missing.push('追加のあと入力欄を空にする（コードのエラーも確認）')
    setMsg(`${resultText(missing)}（判定のためにボタンを自動で押しています）`)
    if (missing.length === 0) onClear()
  }
  return (
    <Task
      title={TASKS[2].label}
      done={done}
      hint={<ul className="list">
        <li>作る → 文字を入れる → 追加する、の順です。<code>createElement</code>・<code>textContent</code>・<code>appendChild</code> を使います（05 の復習）</li>
        <li>数を増やしたあと、<code>countEl</code> の文字も書き換えます</li>
      </ul>}
    >
      <p><b>追加</b> ボタンを押すと持ち物がリストに増え、<b>数</b>も変わるようにしよう。</p>
      <Playground initial={{ html: DOM_HTML, css: DOM_CSS, js: DOM_JS }} files={['js', 'html', 'css']} frameRef={frame} url="localhost/items.html" height={300} editorMinHeight={360} />
      <Judge onClick={check} message={msg} />
    </Task>
  )
}

/* ───────── ④ fetch と API ───────── */
const API_CODE = `async function countTodos() {
  // ↓ /api/todos を fetch して、返事を json にして、件数を return しよう

}

// 動作確認
console.log('Todo の件数:', await countTodos())`

const API_TESTS = `
try {
  const load = async () => await (await fetch('/api/todos')).json()
  const first = await countTodos()
  if (first === undefined) return { missing: ['件数を return する'] }
  if (typeof first !== 'number') return { missing: ['返すのは件数（数）'] }
  if (first !== (await load()).length) return { missing: ['/api/todos の全部の件数を返す'] }
  // Todo が増えても、正しい件数になるか
  await fetch('/api/todos', { method: 'POST', body: JSON.stringify({ title: '判定テスト' }) })
  if ((await countTodos()) !== (await load()).length) return { missing: ['毎回 fetch して数える'] }
  return { missing: [] }
} catch (e) {
  return { missing: ['実行中にエラー（fetch と json の前の await を確認）'] }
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
        <li>「取りに行く」と「json にする」の2つには <code>await</code> が必要です（06 の復習）</li>
        <li>配列の件数は <code>.length</code> で分かります</li>
      </ul>}
    >
      <p><code>countTodos</code> 関数が、Todo の件数を返すようにして ▶ 実行 しよう。</p>
      <JsRunner
        initialCode={API_CODE}
        minHeight={180}
        tests={API_TESTS}
        onFetch={instantFetch}
        onResult={(res) => { const missing = res.result?.missing || BROKEN; setMsg(resultText(missing)); if (missing.length === 0) onClear() }}
      />
      <p className="muted" role="status">{msg}</p>
    </Task>
  )
}

/* ───────── ⑤ SQL ───────── */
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
      const rows = execSql(d, 'SELECT title, likes FROM posts').results[0].values
      setExpected([...rows].sort((a, b) => b[1] - a[1]).slice(0, 3))
      setDb(d)
    }).catch((e) => setError(String(e)))
    return () => { alive = false; created?.close() }
  }, [])

  const evaluate = ({ res }) => {
    const last = res.ok ? res.results[res.results.length - 1] : null
    const missing = []
    if (!res.ok) missing.push('SQL のエラーを直す')
    else if (!last) missing.push('SELECT で取り出す')
    else {
      const names = last.columns.map((c) => c.toLowerCase())
      const t = names.indexOf('title')
      const l = names.indexOf('likes')
      if (names.length !== 2 || t < 0 || l < 0) missing.push('列は title と likes の2つ')
      if (last.values.length !== 3) missing.push('3件だけにする')
      if (l >= 0 && last.values.some((r, i) => i > 0 && last.values[i - 1][l] < r[l])) missing.push('likes の多い順に並べる')
      // 列の順番はどちらでもよい
      if (missing.length === 0 && JSON.stringify(last.values.map((r) => [r[t], r[l]])) !== JSON.stringify(expected)) {
        missing.push('likes が多い上位3件を選ぶ（データを変えた場合はページを開き直す）')
      }
    }
    setMsg(resultText(missing))
    if (missing.length === 0) onClear()
  }

  return (
    <Task
      title={TASKS[4].label}
      done={done}
      hint={<ul className="list">
        <li><code>*</code> の代わりに、ほしい列の名前をカンマで並べます</li>
        <li>並べ替えは <code>ORDER BY</code>（多い順は <code>DESC</code>）、件数をしぼるのは <code>LIMIT</code> です（08 の復習）</li>
      </ul>}
    >
      <p><code>posts</code> テーブルから、<code>title</code> と <code>likes</code> を、<code>likes</code> の多い順に<b>3件</b>取り出そう。</p>
      {error && <div className="sql-error">データベースの読み込みに失敗しました：{error}</div>}
      <SqlConsole db={db} initialSql={'SELECT * FROM posts;'} onRun={evaluate} />
      <p className="muted" role="status">{msg}</p>
    </Task>
  )
}

/* ───────── 完了コード ───────── */
function CodePanel({ data, update, onRejected }) {
  const [input, setInput] = useState(data.sid)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const codeRef = useRef(null)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const issued = data.sid && data.random
  const code = issued ? makeCode(data.sid, data.random) : ''
  const submitted = data.submitted === code
  const comment = cleanComment(data.comment)
  const left = COMMENT_MAX - commentLength(data.comment)
  // 提出後に、感想を書き足したり直したりしたとき
  const commentChanged = comment !== '' && comment !== data.sentComment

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
        body: JSON.stringify({ studentId: data.sid, code, comment }),
        signal: AbortSignal.timeout(10000),
      })
      const result = await res.json().catch(() => null)
      if (res.ok && result?.ok) update(() => ({ submitted: code, sentComment: comment }))
      else {
        setSendError(result?.error || `サーバーに届きませんでした（${res.status}）`)
        if (res.status === 403) onRejected() // ロックされたことを画面にも反映する
      }
    } catch {
      setSendError('通信できませんでした。ネットワークを確認してください')
    }
    setSending(false)
  }

  // 送れなかったときに先生へ伝えられるように、番号とコードの両方をコピーする
  const copy = async () => {
    const text = `番号：${data.sid}\n完了コード：${code}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied('✓ 番号とコードをコピーしました')
    } catch {
      // http で開いているときなどは、一時的な欄を選択してコピーする
      const box = document.createElement('textarea')
      box.value = text
      document.body.append(box)
      box.select()
      const ok = document.execCommand('copy')
      box.remove()
      setCopied(ok ? '✓ 番号とコードをコピーしました' : 'コピーできませんでした。番号と完了コードを書き写してください')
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
      <label className="final-code__label">
        感想（書かなくても提出できます）
        <textarea value={data.comment} onChange={(e) => update(() => ({ comment: e.target.value }))} rows={4} aria-describedby="comment-left" />
      </label>
      <p id="comment-left" className={left < 0 ? 'final-code__error' : 'muted'}>
        {left < 0 ? `${-left} 文字多いので、送れません。${COMMENT_MAX} 文字以内にしてください` : `あと ${left} 文字`}
      </p>
      <p className="muted">「提出する」を押すと、<b>番号（{data.sid}）、完了コード、感想（書いた場合）</b>を、このサイトのサーバーに送ります。保存されるのは、この内容と提出日時だけです。名前や連絡先などの個人情報は書かないでください。</p>
      {submitted && <b className="final-code__done" role="status">✓ 提出済みです{comment !== '' && !commentChanged && '（感想も送りました）'}</b>}
      {submitted && comment === '' && data.sentComment !== '' && <p className="muted">欄を空にしても、前に送った感想は消えません。</p>}
      {(!submitted || commentChanged) && (
        <div className="check-row">
          <button className="btn btn--primary" onClick={send} disabled={sending || left < 0}>
            {sending ? '送信中…' : sendError ? 'もう一度送る' : !submitted ? '提出する' : data.sentComment ? '感想を送り直す' : '感想を送る'}
          </button>
        </div>
      )}
      {sendError && (!submitted || commentChanged) && (
        <p className="final-code__error" role="alert">
          {submitted ? '感想を送れませんでした' : '提出できませんでした'}：{sendError}。何度でもやり直せます。
          {!submitted && 'うまくいかないときは、番号と完了コードを控えて先生に伝えてください。'}
        </p>
      )}
      <div className="check-row">
        <button className="chip-btn" onClick={copy}>番号とコードをコピー（控え用）</button>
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
          <span className="muted">完了コードと感想も消えて、元に戻せません。消しますか？</span>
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
  const { open: released, refresh } = useRelease()
  const { active: teacher } = useTeacher()
  const remaining = routes.filter((r) => r.checkpoint && r.path !== '/final' && !passed.has(r.path))
  const issued = !!(data.sid && data.random)

  return (
    // この中のコードを書く欄では、貼り付け・コピーができない
    <NoPasteContext.Provider value={true}>
      <div>
        <PageHeader
          num="10"
          eyebrow="Final Mission"
          title="最終課題"
          lead="これまで学んだことを使う、5つの問題です。コードはほとんど用意してあるので、大事なところだけを自分で打ちます。この課題ではコピー・貼り付けは使えません。ヒントを見ながら自分で打ってみよう。全部クリアすると完了コードが発行され、このページから提出できます。クリアした問題は保存されます（書いたコードは、ページを離れると元に戻ります）。"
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

        {/* 発行済みのコードは、ロックや進捗リセットのあとでも確認できる */}
        {(issued || ((released || teacher) && allDone)) && <CodePanel key={`${data.sid}-${data.random}`} data={data} update={update} onRejected={refresh} />}
        <ForgetFinal />
      </div>
    </NoPasteContext.Provider>
  )
}
