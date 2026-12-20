import { useRef, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Callout from '../components/Callout.jsx'
import Checkpoint from '../components/Checkpoint.jsx'
import Playground from '../components/Playground.jsx'

/* ───────── ① JS で HTML を書き換える ───────── */
const DEMO_DOC = `<!doctype html><html><head><meta charset="utf-8"><style>
body{font-family:system-ui,'Hiragino Sans',sans-serif;padding:18px;margin:0;color:#1e1b4b}
h1{font-size:22px;margin:0 0 10px}
.box{padding:14px 18px;background:#e0e7ff;transition:all .3s;margin-bottom:10px}
.box.round{border-radius:24px;background:#fbcfe8}
ul{margin:0;padding-left:20px}
li.new{color:#db2777;font-weight:bold}
</style></head><body>
<h1>DOM の実験室</h1>
<div class="box">わたしは .box です</div>
<ul><li>りんご</li><li>バナナ</li></ul>
</body></html>`

const COMMANDS = [
  { label: '文字を書き換える', code: `document.querySelector('h1').textContent = '書き換えたよ！'` },
  { label: 'スタイルを変える', code: `document.querySelector('.box').style.background = 'gold'` },
  { label: 'クラスを付け外し', code: `document.querySelector('.box').classList.toggle('round')` },
  { label: '要素を追加する', code: `const li = document.createElement('li')\nli.textContent = 'みかん（追加）'\nli.classList.add('new')\ndocument.querySelector('ul').appendChild(li)` },
  { label: '要素を消す', code: `document.querySelector('li').remove()` },
]

function DomLab() {
  const frame = useRef(null)
  const [last, setLast] = useState(0)
  const [key, setKey] = useState(0)
  const run = (i) => {
    setLast(i)
    try { frame.current.contentWindow.eval(COMMANDS[i].code) } catch { /* 要素がもう無いときなど */ }
  }
  return (
    <div className="grid-2 grid-2--top">
      <div>
        <div className="cmd-list">
          {COMMANDS.map((c, i) => (
            <button key={c.label} className={`cmd ${last === i ? 'is-active' : ''}`} onClick={() => run(i)}>
              ▶ {c.label}
            </button>
          ))}
          <button className="chip-btn" onClick={() => setKey(key + 1)}>↺ 最初に戻す</button>
        </div>
        <CodeBlock code={COMMANDS[last].code} lang="js" filename="実行した JavaScript" compact />
      </div>
      <div className="browser">
        <div className="browser__bar">
          <span className="code__dots"><i /><i /><i /></span>
          <span className="browser__url">🔒 localhost/dom-lab.html</span>
        </div>
        <iframe key={key} ref={frame} className="pg__frame" style={{ height: 250 }} title="DOMの実験室" srcDoc={DEMO_DOC} />
      </div>
    </div>
  )
}

/* ───────── ② イベント ───────── */
function EventPad() {
  const [log, setLog] = useState([])
  const push = (type, detail) => setLog((l) => [{ type, detail, t: Date.now() + Math.random() }, ...l].slice(0, 6))
  return (
    <div className="grid-2 grid-2--top">
      <div className="card event-try">
        <button className="fancy-btn fancy-btn--md" onClick={() => push('click', 'ボタンがクリックされた')}>クリックしてね</button>
        <input placeholder="何か入力してね" onInput={(e) => push('input', `入力欄の中身：「${e.target.value}」`)} onKeyDown={(e) => e.key === 'Enter' && push('keydown', 'Enter キーが押された')} />
        <div className="event-try__hover" onMouseEnter={() => push('mouseenter', 'マウスが乗った')}>ここにマウスを乗せる</div>
        <div className="event-log">
          {log.length === 0 && <span className="muted">↑ 操作すると、ここに「イベント」が記録されます</span>}
          {log.map((e) => (
            <div key={e.t} className="event-log__item"><code>{e.type}</code> {e.detail}</div>
          ))}
        </div>
      </div>
      <CodeBlock
        lang="js"
        filename="script.js"
        code={`const button = document.querySelector('button')
const input = document.querySelector('input')

// 「クリックされたら、この関数を実行してね」と予約する
button.addEventListener('click', () => {
  console.log('ボタンがクリックされた')
})

// 文字が入力されるたびに実行
input.addEventListener('input', () => {
  console.log('中身：' + input.value)
})`}
        notes={{ 5: '（イベント名, 実行する関数）', 10: 'input.value で入力中の文字を取れる' }}
      />
    </div>
  )
}

/* ───────── ③ 3 ステップの型 ───────── */
const PATTERN = `// ① 探す：操作したい要素を見つける
const button = document.querySelector('#hello-btn')
const message = document.querySelector('#message')

// ② 待つ：イベントが起きたら…
button.addEventListener('click', () => {
  // ③ 変える：画面を書き換える
  message.textContent = 'こんにちは！'
})`

/* ───────── チェックポイント ───────── */
const CP_HTML = `<h2>🔢 カウンター</h2>
<p>いまの数：<span id="count">0</span></p>
<button id="plus">+1</button>

<h2>📝 Todo リスト</h2>
<input id="todo-input" placeholder="やることを入力">
<button id="add-btn">追加</button>
<ul id="todo-list"></ul>`

const CP_CSS = `body { padding: 8px 18px; color: #1e1b4b; }
h2 { font-size: 18px; margin: 14px 0 6px; }
#count { font-size: 28px; font-weight: bold; color: #7c3aed; }
button { padding: 6px 14px; border-radius: 8px; border: 0; background: #7c3aed; color: white; cursor: pointer; }
input { padding: 6px 10px; border: 1px solid #c4b5fd; border-radius: 8px; }
li { padding: 2px 0; }`

const CP_JS = `// ===== カウンター =====
const countEl = document.querySelector('#count')
const plusBtn = document.querySelector('#plus')
let count = 0

plusBtn.addEventListener('click', () => {
  count = count + 1
  // ↓ ここで画面の数字（countEl.textContent）を書き換えよう

})

// ===== Todo リスト =====
const input = document.querySelector('#todo-input')
const addBtn = document.querySelector('#add-btn')
const list = document.querySelector('#todo-list')

addBtn.addEventListener('click', () => {
  // ① input.value で入力された文字を取り出す
  // ② document.createElement('li') で新しい <li> を作る
  // ③ li.textContent に文字を入れる
  // ④ list.appendChild(li) でリストに追加
  // ⑤ input.value = '' で入力欄を空にする

  console.log('追加ボタンが押された：', input.value)
})`

function DomCheckpoint() {
  const frame = useRef(null)
  const [c, setC] = useState({})
  const [msg, setMsg] = useState('')

  const check = () => {
    const doc = frame.current?.contentDocument
    if (!doc) return
    const r = { counter: false, add: false, clear: false }
    const countEl = doc.querySelector('#count')
    const plus = doc.querySelector('#plus')
    if (countEl && plus) {
      const before = parseInt(countEl.textContent, 10)
      plus.click()
      const after = parseInt(countEl.textContent, 10)
      r.counter = !Number.isNaN(before) && after === before + 1
    }
    const input = doc.querySelector('#todo-input')
    const add = doc.querySelector('#add-btn')
    const list = doc.querySelector('#todo-list')
    if (input && add && list) {
      const n = list.querySelectorAll('li').length
      input.value = '判定テスト🧪'
      add.click()
      const items = list.querySelectorAll('li')
      r.add = items.length === n + 1 && items[items.length - 1].textContent.includes('判定テスト🧪')
      r.clear = r.add && input.value === ''
    }
    setC(r)
    setMsg(Object.values(r).every(Boolean)
      ? '🎉 すべて OK！（判定のためにボタンを自動で押したので、画面に「判定テスト🧪」が追加されています）'
      : '判定しました。✓ が付いていない項目を見直してみよう（判定のためにボタンを自動で押しています）')
  }

  return (
    <Checkpoint
      id="/dom"
      title="動くカウンターと Todo リストを作ろう"
      lead="script.js を完成させよう。右のプレビューで動作を確認できたら「✓ 判定する」を押してね。"
      tasks={[
        { label: <><b>+1</b> ボタンを押すと、画面の数字が 1 増える</>, done: !!c.counter },
        { label: <><b>追加</b> ボタンを押すと、入力した文字がリストに追加される</>, done: !!c.add },
        { label: <>追加したあと、入力欄が空になる</>, done: !!c.clear },
      ]}
    >
      <Playground initial={{ html: CP_HTML, css: CP_CSS, js: CP_JS }} files={['js', 'html', 'css']} frameRef={frame} url="localhost/todo.html" height={330} editorMinHeight={420} />
      <div className="check-row">
        <button className="run-btn run-btn--lg" onClick={check}>✓ 判定する</button>
        {msg && <span className="muted">{msg}</span>}
      </div>
      <details className="hint">
        <summary>💡 ヒント（答えの一部）</summary>
        <CodeBlock lang="js" compact code={`// カウンター\ncountEl.textContent = count\n\n// Todo\nconst li = document.createElement('li')\nli.textContent = input.value\nlist.appendChild(li)\ninput.value = ''`} />
      </details>
    </Checkpoint>
  )
}

export default function Dom() {
  return (
    <div>
      <PageHeader
        num="05"
        eyebrow="DOM & Events"
        title="DOM とイベント — 画面を動かす"
        lead="02 で見た HTML の「木（DOMツリー）」は、JavaScript から自由に読み書きできます。そして「クリックされたら」「入力されたら」というイベントに反応させれば、動く Web ページの完成です。"
      />

      <section className="section">
        <div className="section__head">
          <h2>① JavaScript で HTML を書き換える</h2>
          <p>ボタンを押すと、左のコードが右のページの中で実際に実行されます。</p>
        </div>
        <DomLab />
        <Callout type="tip" title="querySelector の書き方は CSS と同じ">
          <code>querySelector('h1')</code>（タグ）、<code>querySelector('.box')</code>（クラス）、<code>querySelector('#count')</code>（ID）。
          03 で学んだ CSS のセレクタがそのまま使えます。
        </Callout>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>② イベント — 「〜されたら」に反応する</h2>
          <p>ユーザーの操作（クリック・入力・キー入力…）はすべて「イベント」として通知されます。</p>
        </div>
        <EventPad />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>③ 動く画面の「型」：探す → 待つ → 変える</h2>
          <p>どんなに複雑な画面も、基本はこの3ステップの組み合わせです。</p>
        </div>
        <div className="grid-2 grid-2--top">
          <CodeBlock code={PATTERN} lang="js" filename="script.js" />
          <div className="steps3">
            <div className="steps3__item"><span>🔍</span><div><b>① 探す</b><p><code>document.querySelector()</code> で操作したい要素をつかまえる</p></div></div>
            <div className="steps3__item"><span>👂</span><div><b>② 待つ</b><p><code>addEventListener('click', 関数)</code> で「起きたら実行」を予約</p></div></div>
            <div className="steps3__item"><span>✏️</span><div><b>③ 変える</b><p><code>textContent</code>・<code>style</code>・<code>classList</code> などで書き換える</p></div></div>
          </div>
        </div>
        <Callout type="info" title="React などのフレームワークとの関係">
          この「探して書き換える」作業を自動でやってくれるのが React や Vue といったライブラリです。
          まずは素の JavaScript でしくみを知っておくと、フレームワークを学ぶときにぐっと理解しやすくなります。
        </Callout>
      </section>

      <DomCheckpoint />
    </div>
  )
}
