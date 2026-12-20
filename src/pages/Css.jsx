import { useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Callout from '../components/Callout.jsx'
import Checkpoint from '../components/Checkpoint.jsx'
import Playground from '../components/Playground.jsx'

/* ───────── ① ルールの書き方 ───────── */
const RULE = [
  { key: 'sel', text: 'h1', color: 'pink' },
  { text: ' {\n  ' },
  { key: 'prop', text: 'color', color: 'yellow' },
  { text: ': ' },
  { key: 'val', text: 'tomato', color: 'green' },
  { text: ';\n  ' },
  { key: 'prop', text: 'font-size', color: 'yellow' },
  { text: ': ' },
  { key: 'val', text: '32px', color: 'green' },
  { text: ';\n}' },
]
const RULE_DESC = {
  sel: ['セレクタ', '「どの要素に」効かせるか。h1 なら、ページ中の全部の <h1> が対象。'],
  prop: ['プロパティ', '「何を」変えるか。color（文字色）、font-size（文字の大きさ）など。'],
  val: ['値', '「どう」変えるか。色の名前・#ff6347・32px など。最後に ; を付ける。'],
}

function RuleAnatomy() {
  const [hover, setHover] = useState('sel')
  return (
    <div className="card tag-anat">
      <div className="grid-2">
        <pre className="tag-anat__code tag-anat__code--block">
          {RULE.map((p, i) => (
            <span
              key={i}
              className={p.color ? `tag-anat__p tag-anat__p--${p.color} ${hover === p.key ? 'is-hover' : ''}` : ''}
              onMouseEnter={() => p.key && setHover(p.key)}
            >
              {p.text}
            </span>
          ))}
        </pre>
        <div className="tag-anat__out tag-anat__out--col">
          <div className="tag-anat__desc" key={hover}>
            <b>{RULE_DESC[hover][0]}</b>
            <p>{RULE_DESC[hover][1]}</p>
          </div>
          <div className="tag-anat__render">
            <small>結果 →</small>
            <span style={{ color: 'tomato', fontSize: 32, fontWeight: 700 }}>見出し</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────── セレクタの種類 ───────── */
const SELECTORS = [
  { sel: 'li', label: 'タグ名', desc: '同じタグ全部に効く', match: () => true },
  { sel: '.fruit', label: '.クラス名', desc: 'class="fruit" の要素に効く（何個でもOK）。一番よく使う！', match: (x) => x.cls.includes('fruit') },
  { sel: '#best', label: '#ID名', desc: 'id="best" の要素に効く（ページに1つだけ）', match: (x) => x.id === 'best' },
  { sel: '.fruit.red', label: '組み合わせ', desc: 'fruit と red の両方のクラスを持つ要素', match: (x) => x.cls.includes('fruit') && x.cls.includes('red') },
]
const ITEMS = [
  { text: 'りんご', cls: ['fruit', 'red'], id: 'best' },
  { text: 'バナナ', cls: ['fruit'], id: '' },
  { text: 'いちご', cls: ['fruit', 'red'], id: '' },
  { text: 'にんじん', cls: ['veggie'], id: '' },
]

function SelectorDemo() {
  const [i, setI] = useState(1)
  const s = SELECTORS[i]
  return (
    <div className="card sel-demo">
      <div className="seg seg--wrap">
        {SELECTORS.map((x, k) => (
          <button key={x.sel} className={k === i ? 'is-active' : ''} onClick={() => setI(k)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="grid-2 grid-2--top">
        <div>
          <CodeBlock lang="html" compact filename="index.html" code={ITEMS.map((x) => `<li class="${x.cls.join(' ')}"${x.id ? ` id="${x.id}"` : ''}>${x.text}</li>`).join('\n')} />
          <CodeBlock lang="css" compact filename="style.css" code={`${s.sel} {\n  background: gold;\n}`} />
        </div>
        <div>
          <ul className="sel-demo__list">
            {ITEMS.map((x) => (
              <li key={x.text} className={s.match(x) ? 'is-match' : ''}>{x.text}{s.match(x) && <small>← 当たり</small>}</li>
            ))}
          </ul>
          <p className="muted">💡 <code>{s.sel}</code>：{s.desc}</p>
        </div>
      </div>
    </div>
  )
}

/* ───────── ② プロパティを試す ───────── */
function PropLab() {
  const [p, setP] = useState({ color: '#1e1b4b', background: '#a5f3fc', size: 20, radius: 12, weight: 700, shadow: true })
  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? Number(e.target.value) : e.target.value })
  const css = `.box {
  color: ${p.color};
  background: ${p.background};
  font-size: ${p.size}px;
  font-weight: ${p.weight};
  border-radius: ${p.radius}px;${p.shadow ? '\n  box-shadow: 0 8px 24px rgba(0,0,0,.25);' : ''}
}`
  return (
    <div className="grid-2 grid-2--top">
      <div className="card lab-controls">
        <label className="ctrl"><span>color <small>文字の色</small></span><input type="color" value={p.color} onChange={set('color')} /></label>
        <label className="ctrl"><span>background <small>背景の色</small></span><input type="color" value={p.background} onChange={set('background')} /></label>
        <label className="ctrl"><span>font-size <small>{p.size}px</small></span><input type="range" min="10" max="48" value={p.size} onChange={set('size')} /></label>
        <label className="ctrl"><span>font-weight <small>{p.weight}</small></span><input type="range" min="100" max="900" step="100" value={p.weight} onChange={set('weight')} /></label>
        <label className="ctrl"><span>border-radius <small>角の丸み {p.radius}px</small></span><input type="range" min="0" max="60" value={p.radius} onChange={set('radius')} /></label>
        <label className="ctrl ctrl--row"><input type="checkbox" checked={p.shadow} onChange={set('shadow')} /><span>box-shadow <small>影をつける</small></span></label>
      </div>
      <div>
        <div className="render-box render-box--center">
          <div style={{ color: p.color, background: p.background, fontSize: p.size, fontWeight: p.weight, borderRadius: p.radius, padding: '18px 28px', boxShadow: p.shadow ? '0 8px 24px rgba(0,0,0,.25)' : 'none', transition: 'all .2s' }}>
            Hello CSS!
          </div>
        </div>
        <CodeBlock code={css} lang="css" filename="style.css" compact />
      </div>
    </div>
  )
}

/* ───────── ③ ボックスモデル ───────── */
function BoxModel() {
  const [b, setB] = useState({ margin: 20, border: 6, padding: 24, width: 160 })
  const set = (k) => (e) => setB({ ...b, [k]: Number(e.target.value) })
  const total = b.width + (b.padding + b.border) * 2
  return (
    <div className="grid-2 grid-2--top">
      <div className="card lab-controls">
        {[
          ['margin', '外側の余白（ほかの要素との距離）', 0, 50, 'orange'],
          ['border', '枠線の太さ', 0, 20, 'yellow'],
          ['padding', '内側の余白（枠線と中身の距離）', 0, 50, 'green'],
          ['width', '中身の幅', 60, 260, 'cyan'],
        ].map(([k, label, min, max, color]) => (
          <label key={k} className={`ctrl ctrl--${color}`}>
            <span>{k} <small>{label}：{b[k]}px</small></span>
            <input type="range" min={min} max={max} value={b[k]} onChange={set(k)} />
          </label>
        ))}
        <p className="muted">見た目の横幅 = width + padding×2 + border×2 = <b>{total}px</b></p>
      </div>
      <div className="boxm">
        <div className="boxm__margin" style={{ padding: b.margin }}>
          <span className="boxm__tag">margin</span>
          <div className="boxm__border" style={{ padding: b.border }}>
            <span className="boxm__tag">border</span>
            <div className="boxm__padding" style={{ padding: b.padding }}>
              <span className="boxm__tag">padding</span>
              <div className="boxm__content" style={{ width: b.width }}>中身<br /><small>{b.width}px</small></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────── ④ Flexbox ───────── */
const FLEX_OPTS = {
  'flex-direction': ['row', 'column'],
  'justify-content': ['flex-start', 'center', 'flex-end', 'space-between', 'space-around'],
  'align-items': ['stretch', 'flex-start', 'center', 'flex-end'],
}
const FLEX_DESC = {
  'flex-direction': '並べる向き（row = 横 / column = 縦）',
  'justify-content': '並べる向きに沿って、どう配置するか',
  'align-items': '並べる向きと直角の方向に、どう揃えるか',
}

function FlexLab() {
  const [f, setF] = useState({ 'flex-direction': 'row', 'justify-content': 'flex-start', 'align-items': 'stretch', gap: 12, on: true })
  const css = f.on
    ? `.container {\n  display: flex;\n  flex-direction: ${f['flex-direction']};\n  justify-content: ${f['justify-content']};\n  align-items: ${f['align-items']};\n  gap: ${f.gap}px;\n}`
    : `.container {\n  /* display: flex; がないと… */\n}`
  return (
    <div className="flex-lab">
      <div className="card lab-controls">
        <label className="ctrl ctrl--row"><input type="checkbox" checked={f.on} onChange={(e) => setF({ ...f, on: e.target.checked })} /><span><b>display: flex</b> <small>これをONにすると中身が横に並ぶ</small></span></label>
        {Object.entries(FLEX_OPTS).map(([k, opts]) => (
          <div key={k} className={`ctrl ${!f.on ? 'is-disabled' : ''}`}>
            <span>{k} <small>{FLEX_DESC[k]}</small></span>
            <div className="seg seg--wrap seg--sm">
              {opts.map((o) => (
                <button key={o} disabled={!f.on} className={f[k] === o ? 'is-active' : ''} onClick={() => setF({ ...f, [k]: o })}>{o}</button>
              ))}
            </div>
          </div>
        ))}
        <label className={`ctrl ${!f.on ? 'is-disabled' : ''}`}><span>gap <small>すき間 {f.gap}px</small></span><input type="range" min="0" max="40" value={f.gap} disabled={!f.on} onChange={(e) => setF({ ...f, gap: Number(e.target.value) })} /></label>
      </div>
      <div className="flex-lab__right">
        <div
          className="flex-lab__stage"
          style={f.on ? { display: 'flex', flexDirection: f['flex-direction'], justifyContent: f['justify-content'], alignItems: f['align-items'], gap: f.gap } : {}}
        >
          {['🍎', '🍌', '🍇'].map((x, i) => (
            <div key={x} className="flex-lab__item" style={{ minHeight: 40 + i * 22 }}>{x} {i + 1}</div>
          ))}
        </div>
        <CodeBlock code={css} lang="css" filename="style.css" compact />
      </div>
    </div>
  )
}

/* ───────── チェックポイント ───────── */
const CP_HTML = `<div class="card">
  <h1>Web Study</h1>
  <p>HTML と CSS を勉強中です！</p>
  <div class="buttons">
    <button>フォロー</button>
    <button>メッセージ</button>
    <button>シェア</button>
  </div>
</div>`
const CP_CSS = `body {
  background: #f1f5f9;
  padding: 24px;
}

.card {
  background: white;
  /* ↓ ここに追加していこう */

}

h1 {

}

.buttons {

}`

function CssCheckpoint() {
  const [c, setC] = useState({})
  const onFrameLoad = ({ win, doc }) => {
    const cs = (sel) => { const el = doc.querySelector(sel); return el ? win.getComputedStyle(el) : null }
    const h1 = cs('h1'), card = cs('.card'), btns = cs('.buttons')
    setC({
      h1: !!h1 && h1.color !== 'rgb(0, 0, 0)',
      radius: !!card && parseFloat(card.borderTopLeftRadius) >= 8,
      padding: !!card && parseFloat(card.paddingTop) >= 16 && parseFloat(card.paddingLeft) >= 16,
      flex: !!btns && btns.display === 'flex',
    })
  }
  return (
    <Checkpoint
      id="/css"
      title="プロフィールカードをおしゃれにしよう"
      lead="HTML はそのまま。style.css だけを書き換えて、4つの条件を満たそう（style.css タブに切り替えてね）。"
      tasks={[
        { label: <><code>h1</code> の文字色（color）を黒以外にする</>, done: !!c.h1 },
        { label: <><code>.card</code> の角を丸くする（border-radius: 8px 以上）</>, done: !!c.radius },
        { label: <><code>.card</code> の内側に余白を付ける（padding: 16px 以上）</>, done: !!c.padding },
        { label: <><code>.buttons</code> の中のボタンを Flexbox で並べる（display: flex）</>, done: !!c.flex },
      ]}
    >
      <Playground initial={{ html: CP_HTML, css: CP_CSS }} files={['css', 'html']} onFrameLoad={onFrameLoad} url="localhost/profile.html" height={340} />
      <details className="hint">
        <summary>💡 ヒント</summary>
        <CodeBlock lang="css" compact code={`.card {\n  background: white;\n  border-radius: 16px;\n  padding: 24px;\n}\n\nh1 {\n  color: royalblue;\n}\n\n.buttons {\n  display: flex;\n  gap: 8px;\n}`} />
      </details>
    </Checkpoint>
  )
}

export default function Css() {
  return (
    <div>
      <PageHeader
        num="03"
        eyebrow="CSS Basics"
        title="CSS — 見た目を整える"
        lead="CSS（シーエスエス）は、HTML に「どう見せるか」を指示する言語です。色・大きさ・余白・並べ方…。HTML が家の柱なら、CSS は壁紙や家具の配置です。"
      />

      <section className="section">
        <div className="section__head">
          <h2>① CSS の書き方</h2>
          <p>「どれに（セレクタ）」「何を（プロパティ）」「どう（値）」の3点セット。</p>
        </div>
        <RuleAnatomy />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>② セレクタ — 「どれに」効かせるかを選ぶ</h2>
          <p>切り替えると、どの要素にスタイルが当たるかが変わります。</p>
        </div>
        <SelectorDemo />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>③ よく使うプロパティを試す</h2>
          <p>スライダーや色を動かすと、右の CSS コードも一緒に変わります。</p>
        </div>
        <PropLab />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>④ ボックスモデル — すべての要素は「箱」</h2>
          <p>HTML の要素はすべて四角い箱。中身の外側に padding → border → margin の3つの層があります。</p>
        </div>
        <BoxModel />
        <Callout type="tip" title="padding と margin の覚え方">
          <b>padding</b> は箱の<b>内側</b>のクッション（中身がきゅうくつにならないように）。
          <b>margin</b> は箱の<b>外側</b>のすき間（となりの箱とくっつかないように）。
        </Callout>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>⑤ Flexbox — 横に並べる最強の道具</h2>
          <p>親要素に <code>display: flex</code> を付けると、子要素が横に並びます。現代のレイアウトの基本です。</p>
        </div>
        <FlexLab />
      </section>

      <CssCheckpoint />
    </div>
  )
}
