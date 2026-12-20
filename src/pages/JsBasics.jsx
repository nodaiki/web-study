import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import Callout from '../components/Callout.jsx'
import Checkpoint from '../components/Checkpoint.jsx'
import JsRunner from '../components/JsRunner.jsx'

const LESSONS = [
  {
    id: 'log', icon: '🖨️', title: 'console.log — 結果を表示する',
    body: <>プログラムの結果を確かめるには <code>console.log(...)</code> を使います。カッコの中身がコンソール（下の黒い画面）に表示されます。開発者が一番よく使う命令です。</>,
    code: `console.log('こんにちは、JavaScript！')
console.log(1 + 2)
console.log('1 + 2 は', 1 + 2, 'です')`,
    try: '文字を自分の名前に変えて ▶ 実行 してみよう。文字は \' \' で囲むのがルール。',
  },
  {
    id: 'var', icon: '📦', title: '変数 — 値に名前をつけて保存する',
    body: <>変数は「名前つきの箱」。<code>const</code> は中身を変えない箱、<code>let</code> は後から中身を入れ替えられる箱です。迷ったら <code>const</code> を使いましょう。</>,
    code: `const name = 'さくら'   // 文字列（string）
let age = 20           // 数値（number）
const isStudent = true // 真偽値（boolean）：true か false

console.log(name + 'さんは ' + age + ' 歳')

age = age + 1          // let なので入れ替えられる
console.log('1年後は ' + age + ' 歳')

// テンプレート文字列：\` \` で囲むと \${ } で変数を埋め込める
console.log(\`\${name}さんは学生？ → \${isStudent}\`)`,
    try: 'const name を let に変えずに name = \'はると\' を足すとどうなる？ エラーを読んでみよう。',
  },
  {
    id: 'if', icon: '🔀', title: '条件分岐 — もし〜なら',
    body: <><code>if (条件) {'{ ... }'}</code> で「条件が true のときだけ」実行できます。<code>else</code> は「そうでなければ」。比較には <code>===</code>（等しい）、<code>&gt;=</code>（以上）などを使います。</>,
    code: `const score = 75

if (score >= 80) {
  console.log('🎉 合格！')
} else if (score >= 60) {
  console.log('🙂 あと少し！')
} else {
  console.log('📚 もう一度がんばろう')
}

// 比較の結果は true / false になる
console.log(score === 75, score > 100)`,
    try: 'score を 90 や 30 に変えて、表示がどう変わるか確かめよう。',
  },
  {
    id: 'loop', icon: '🔁', title: 'くり返し — 同じことを何度も',
    body: <><code>for</code> 文で決まった回数くり返せます。<code>i</code> は「今何回目か」を数える変数。配列（リスト）の中身を順番に処理するときは <code>for...of</code> が便利です。</>,
    code: `// 1 から 5 まで数える
for (let i = 1; i <= 5; i++) {
  console.log(i + ' 回目')
}

// 配列の中身を1つずつ取り出す
const fruits = ['りんご', 'バナナ', 'みかん']
for (const fruit of fruits) {
  console.log('🍽 ' + fruit)
}`,
    try: '1 から 10 までの合計を計算して表示してみよう（ヒント：let total = 0 を用意して足していく）。',
  },
  {
    id: 'fn', icon: '🧰', title: '関数 — 処理をまとめて名前をつける',
    body: <>関数は「材料（引数）を入れると、結果（戻り値）が出てくる機械」。<code>function 名前(引数) {'{ ... }'}</code> で作り、<code>return</code> で結果を返します。何度でも使い回せます。</>,
    code: `// 作る（定義）
function double(n) {
  return n * 2
}

// アロー関数という短い書き方もある（意味は同じ）
const triple = (n) => n * 3

// 使う（呼び出し）
console.log(double(5))   // 10
console.log(triple(5))   // 15
console.log(double(triple(2)))`,
    try: 'tax(price) という「税込み価格（1.1倍）を返す関数」を作って使ってみよう。',
  },
  {
    id: 'data', icon: '🗂️', title: '配列とオブジェクト — データをまとめる',
    body: <><b>配列</b> <code>[ ]</code> は「順番つきのリスト」、<b>オブジェクト</b> <code>{'{ }'}</code> は「名前（キー）つきのデータのセット」。Web開発では、この2つを組み合わせたデータを毎日あつかいます（06・07 で出てくる JSON もこの形！）。</>,
    code: `// 配列：[0] から数える
const colors = ['赤', '青', '緑']
console.log(colors[0], colors.length)
colors.push('黄')          // 最後に追加
console.log(colors)

// オブジェクト：キー: 値 のセット
const user = { name: 'ゆい', age: 25, city: '福岡' }
console.log(user.name)     // . でキーを指定して取り出す
user.age = 26

// 組み合わせ：オブジェクトの配列
const users = [
  { name: 'さくら', age: 22 },
  { name: 'はると', age: 17 },
]
const adults = users.filter((u) => u.age >= 18)
console.log(adults)`,
    try: 'users に自分のデータを push して、filter の結果がどう変わるか見てみよう。',
  },
]

/* ───────── チェックポイント ───────── */
const CP_CODE = `// ① 名前を受け取って「こんにちは、〇〇さん！」を返す関数
function greet(name) {
  return ''
}

// ② 年齢が 18 以上なら true、そうでなければ false を返す関数
function isAdult(age) {

}

// ③ 数の配列を受け取って、合計を返す関数（空の配列なら 0）
function sum(numbers) {

}

// 動作確認用（自由に書き換えてOK）
console.log(greet('さくら'))
console.log(isAdult(20), isAdult(15))
console.log(sum([1, 2, 3]))`

const CP_TESTS = `
const t = (f) => { try { return f() } catch (e) { return false } }
return {
  greet: t(() => typeof greet === 'function' && greet('さくら') === 'こんにちは、さくらさん！' && greet('Ken') === 'こんにちは、Kenさん！'),
  adult: t(() => typeof isAdult === 'function' && isAdult(18) === true && isAdult(17) === false && isAdult(40) === true),
  sum: t(() => typeof sum === 'function' && sum([1, 2, 3]) === 6 && sum([]) === 0 && sum([10, -4, 0.5]) === 6.5),
}`

function JsCheckpoint() {
  const [r, setR] = useState({})
  return (
    <Checkpoint
      id="/js"
      title="3つの関数を完成させよう"
      lead="中身が空っぽの関数が3つあります。正しく動くように書いて ▶ 実行 すると、自動でテストされます（いろいろな値で試すので、決め打ちはNG）。"
      tasks={[
        { label: <><code>greet('さくら')</code> が <code>'こんにちは、さくらさん！'</code> を返す</>, done: !!r.greet },
        { label: <><code>isAdult(18)</code> が <code>true</code>、<code>isAdult(17)</code> が <code>false</code> を返す</>, done: !!r.adult },
        { label: <><code>sum([1, 2, 3])</code> が <code>6</code> を返す（くり返しを使おう）</>, done: !!r.sum },
      ]}
    >
      <JsRunner initialCode={CP_CODE} minHeight={360} tests={CP_TESTS} onResult={(res) => setR(res.result || {})} />
      <details className="hint">
        <summary>💡 ヒント</summary>
        <ul className="list">
          <li>① 文字のつなげ方：<code>'こんにちは、' + name + 'さん！'</code> または <code>{'`こんにちは、${name}さん！`'}</code></li>
          <li>② <code>return age &gt;= 18</code> のように、比較の結果をそのまま返せます</li>
          <li>③ <code>let total = 0</code> を作って、<code>for (const n of numbers)</code> で足していき、最後に <code>return total</code></li>
        </ul>
      </details>
    </Checkpoint>
  )
}

export default function JsBasics() {
  const [open, setOpen] = useState('log')
  return (
    <div>
      <PageHeader
        num="04"
        eyebrow="JavaScript Basics"
        title="JavaScript 入門"
        lead="JavaScript（JS）は、ブラウザの中で動くプログラミング言語です。計算したり、条件で分けたり、くり返したり。この章では画面のことはいったん忘れて、プログラミングの基本だけに集中します。"
      />

      <Callout type="try" title="この章の進め方">
        各レッスンのコードは<b>書き換えて実行</b>できます。壊しても「元に戻す」で戻せるので、どんどんいじってみてください。
        <b>⌘ + Enter</b>（Windows は <b>Ctrl + Enter</b>）でも実行できます。
      </Callout>

      <div className="lessons">
        {LESSONS.map((l, i) => (
          <section key={l.id} className={`lesson ${open === l.id ? 'is-open' : ''}`}>
            <button className="lesson__head" onClick={() => setOpen(open === l.id ? null : l.id)}>
              <span className="lesson__n">{i + 1}</span>
              <span className="lesson__icon">{l.icon}</span>
              <b>{l.title}</b>
              <span className="lesson__caret">{open === l.id ? '−' : '+'}</span>
            </button>
            {open === l.id && (
              <div className="lesson__body">
                <p>{l.body}</p>
                <JsRunner initialCode={l.code} minHeight={120} />
                <p className="lesson__try">🧪 <b>やってみよう：</b>{l.try}</p>
                {i < LESSONS.length - 1 && (
                  <button className="chip-btn" onClick={() => setOpen(LESSONS[i + 1].id)}>次のレッスンへ ↓</button>
                )}
              </div>
            )}
          </section>
        ))}
      </div>

      <JsCheckpoint />
    </div>
  )
}
