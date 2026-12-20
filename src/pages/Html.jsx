import { useMemo, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Callout from '../components/Callout.jsx'
import Checkpoint from '../components/Checkpoint.jsx'
import Playground from '../components/Playground.jsx'
import Editor from '../components/Editor.jsx'

/* ───────── ① タグの解剖 ───────── */
const ANATOMY = [
  { key: 'open', text: '<a', color: 'pink' },
  { key: 'sp', text: ' ' },
  { key: 'attr', text: 'href', color: 'yellow' },
  { key: 'eq', text: '="' },
  { key: 'val', text: 'https://example.com', color: 'green' },
  { key: 'eq2', text: '"' },
  { key: 'open2', text: '>', color: 'pink' },
  { key: 'content', text: 'ここをクリック', color: 'cyan' },
  { key: 'close', text: '</a>', color: 'violet' },
]
const ANATOMY_DESC = {
  open: ['開始タグ', '「ここからリンクですよ」という合図。< と > で囲む。'],
  open2: ['開始タグ', '「ここからリンクですよ」という合図。< と > で囲む。'],
  attr: ['属性（の名前）', 'タグに追加情報を付ける。href は「リンク先」という意味。'],
  val: ['属性の値', '" " で囲んで書く。ここではリンク先の URL。'],
  content: ['中身（コンテンツ）', '画面に表示される部分。'],
  close: ['終了タグ', '「リンクはここまで」の合図。/ が付くのが目印。'],
}

function TagAnatomy() {
  const [hover, setHover] = useState('open')
  const key = hover === 'open2' ? 'open' : hover
  return (
    <div className="card tag-anat">
      <div className="tag-anat__code">
        {ANATOMY.map((p) => (
          <span
            key={p.key}
            className={p.color ? `tag-anat__p tag-anat__p--${p.color} ${(hover === p.key || (key === 'open' && p.key.startsWith('open'))) ? 'is-hover' : ''}` : ''}
            onMouseEnter={() => p.color && setHover(p.key)}
          >
            {p.text}
          </span>
        ))}
      </div>
      <div className="tag-anat__out">
        <div className="tag-anat__desc" key={key}>
          <b>{ANATOMY_DESC[hover][0]}</b>
          <p>{ANATOMY_DESC[hover][1]}</p>
        </div>
        <div className="tag-anat__render">
          <small>ブラウザでの表示 →</small>
          <a href="https://example.com" onClick={(e) => e.preventDefault()}>ここをクリック</a>
        </div>
      </div>
      <p className="muted">色の付いた部分にマウスを乗せてみよう。<b>開始タグ・中身・終了タグ</b>のセットを「要素（element）」と呼びます。</p>
    </div>
  )
}

/* ───────── ② よく使うタグ図鑑 ───────── */
const IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='90'%3E%3Crect width='160' height='90' rx='12' fill='%23c7d2fe'/%3E%3Ctext x='80' y='55' font-size='34' text-anchor='middle'%3E🐱%3C/text%3E%3C/svg%3E"
const TAGS = [
  { tag: 'h1〜h6', name: '見出し', code: '<h1>大見出し</h1>\n<h2>中見出し</h2>\n<h3>小見出し</h3>', tip: 'h1 はページに1つが基本。数字が大きいほど小さい見出し。' },
  { tag: 'p', name: '段落', code: '<p>これは段落です。文章のまとまりを表します。</p>\n<p>2つ目の段落。</p>', tip: 'paragraph（段落）の p。' },
  { tag: 'a', name: 'リンク', code: '<a href="https://example.com">別のページへ</a>', tip: 'href 属性にリンク先を書く。anchor（いかり）の a。' },
  { tag: 'img', name: '画像', code: `<img src="${IMG.slice(0, 30)}..." alt="ねこの画像">`, render: `<img src="${IMG}" alt="ねこの画像">`, tip: '終了タグがない「空要素」。alt は画像が見られない人のための説明文。' },
  { tag: 'ul / li', name: 'リスト', code: '<ul>\n  <li>りんご</li>\n  <li>バナナ</li>\n  <li>みかん</li>\n</ul>', tip: 'ul（箇条書きの入れ物）の中に li（項目）を並べる。番号付きなら ol。' },
  { tag: 'button', name: 'ボタン', code: '<button>押してね</button>', tip: 'JavaScript と組み合わせて「押したら何かする」を作る。' },
  { tag: 'input', name: '入力欄', code: '<input type="text" placeholder="名前を入力">\n<input type="checkbox"> 同意する', tip: 'type 属性で種類が変わる（text / password / checkbox / date …）。' },
  { tag: 'div / span', name: '入れ物', code: '<div>ブロックの入れ物（改行される）</div>\n<div>もう1つの div</div>\n<span>横に</span><span>並ぶ入れ物</span>', tip: '意味を持たない箱。CSS でレイアウトするときに使う。' },
]

function TagCatalog() {
  const [i, setI] = useState(0)
  const t = TAGS[i]
  return (
    <div className="catalog">
      <div className="catalog__list">
        {TAGS.map((x, k) => (
          <button key={x.tag} className={`catalog__item ${k === i ? 'is-active' : ''}`} onClick={() => setI(k)}>
            <code>&lt;{x.tag}&gt;</code>
            <span>{x.name}</span>
          </button>
        ))}
      </div>
      <div className="catalog__detail" key={i}>
        <CodeBlock code={t.code} lang="html" filename="HTML" compact />
        <div className="render-box">
          <small className="render-box__label">ブラウザでの表示</small>
          <div className="render-box__body" dangerouslySetInnerHTML={{ __html: t.render || t.code }} />
        </div>
        <p className="catalog__tip">💡 {t.tip}</p>
      </div>
    </div>
  )
}

/* ───────── ③ 入れ子＝木構造 ───────── */
const SKELETON = `<!DOCTYPE html>
<html lang="ja">
  <head>
    <meta charset="UTF-8">
    <title>タブに出るタイトル</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>ここから画面に表示される</h1>
    <script src="script.js"></script>
  </body>
</html>`
const SKELETON_NOTES = {
  1: 'これは HTML5 です、という宣言',
  2: 'すべてを囲む一番外側（lang=言語）',
  3: '画面に出ない「設定」エリア',
  4: '文字化けを防ぐおまじない',
  5: 'ブラウザのタブに出る名前',
  6: 'CSS ファイルを読み込む',
  8: '画面に表示される「本体」エリア',
  10: 'JavaScript ファイルを読み込む',
}

const TREE_START = `<body>
  <h1>マイページ</h1>
  <ul>
    <li>HTML</li>
    <li>CSS</li>
  </ul>
  <p>よろしく！</p>
</body>`

function TreeNode({ node, depth = 0 }) {
  if (node.nodeType === 3) {
    const t = node.textContent.trim()
    return t ? <div className="dom-tree__text" style={{ '--d': depth }}>“{t}”</div> : null
  }
  if (node.nodeType !== 1) return null
  return (
    <>
      <div className="dom-tree__el" style={{ '--d': depth }}>
        <span className="dom-tree__tag">{node.tagName.toLowerCase()}</span>
        {[...node.attributes].map((a) => (
          <span key={a.name} className="dom-tree__attr">{a.name}="{a.value}"</span>
        ))}
      </div>
      {[...node.childNodes].map((c, i) => <TreeNode key={i} node={c} depth={depth + 1} />)}
    </>
  )
}

function DomTree() {
  const [html, setHtml] = useState(TREE_START)
  const body = useMemo(() => new DOMParser().parseFromString(html, 'text/html').body, [html])
  return (
    <div className="grid-2 grid-2--top">
      <Editor value={html} onChange={setHtml} lang="html" filename="書き換えてみよう" minHeight={230} />
      <div className="dom-tree card">
        <div className="panel-title">🌳 ブラウザが理解した「木」の形（DOMツリー）</div>
        <TreeNode node={body} />
      </div>
    </div>
  )
}

/* ───────── チェックポイント ───────── */
const CP_START = `<h1></h1>
<p>ここに自己紹介を書こう</p>

<!-- ↓ 好きなものを3つ以上、リストにしよう -->


<!-- ↓ お気に入りのサイトへのリンクを作ろう -->
`

function HtmlCheckpoint() {
  const [c, setC] = useState({})
  const onFrameLoad = ({ doc }) => {
    const h1 = doc.querySelector('h1')
    const lis = doc.querySelectorAll('ul > li, ol > li')
    const a = doc.querySelector('a[href]')
    setC({
      h1: !!h1 && h1.textContent.trim() !== '',
      p: [...doc.querySelectorAll('p')].some((p) => p.textContent.trim() && p.textContent.trim() !== 'ここに自己紹介を書こう'),
      li: lis.length >= 3 && [...lis].every((l) => l.textContent.trim()),
      a: !!a && a.getAttribute('href').trim() !== '' && a.textContent.trim() !== '',
    })
  }
  return (
    <Checkpoint
      id="/html"
      title="自己紹介ページを作ろう"
      lead="左のエディタに HTML を書くと、右のブラウザにすぐ反映されます。4つの条件を満たしたらクリア！"
      tasks={[
        { label: <><code>&lt;h1&gt;</code> の中にあなたの名前（ニックネームOK）を書く</>, done: !!c.h1 },
        { label: <><code>&lt;p&gt;</code> の自己紹介文を、自分の言葉に書き換える</>, done: !!c.p },
        { label: <><code>&lt;ul&gt;</code> と <code>&lt;li&gt;</code> で、好きなものを <b>3つ以上</b> 並べる</>, done: !!c.li },
        { label: <><code>&lt;a href="..."&gt;</code> でリンクを1つ作る</>, done: !!c.a },
      ]}
    >
      <Playground initial={{ html: CP_START }} files={['html']} onFrameLoad={onFrameLoad} url="localhost/me.html" />
      <details className="hint">
        <summary>💡 ヒント（書き方の例を見る）</summary>
        <CodeBlock lang="html" compact code={`<ul>\n  <li>ラーメン</li>\n  <li>ゲーム</li>\n  <li>ねこ</li>\n</ul>\n\n<a href="https://www.google.com">Google</a>`} />
      </details>
    </Checkpoint>
  )
}

export default function Html() {
  return (
    <div>
      <PageHeader
        num="02"
        eyebrow="HTML Basics"
        title="HTML — Webページの骨組み"
        lead="HTML（エイチティーエムエル）は、Webページに「何があるか」を書くための言語です。見出し・文章・画像・ボタン…それぞれを「タグ」で囲んで、ブラウザに意味を伝えます。"
      />

      <section className="section">
        <div className="section__head">
          <h2>① タグの書き方</h2>
          <p>HTML の基本は「開始タグ」と「終了タグ」で中身をはさむこと。</p>
        </div>
        <TagAnatomy />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>② よく使うタグ図鑑</h2>
          <p>まずはこの8種類で、ほとんどのページが作れます。左から選んでみよう。</p>
        </div>
        <TagCatalog />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>③ HTML ファイルの基本の形</h2>
          <p>どんな HTML ファイルも、だいたいこの形から始まります。</p>
        </div>
        <CodeBlock code={SKELETON} lang="html" filename="index.html" notes={SKELETON_NOTES} />
        <Callout type="tip" title="head と body の違い">
          <b>head</b> は「ページの設定」で画面には出ません（タイトル、文字コード、CSS の読み込みなど）。
          <b>body</b> の中身だけが画面に表示されます。この教材のエディタでは、body の中身だけを書けばOKです。
        </Callout>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>④ タグの入れ子は「木」になる</h2>
          <p>タグの中にタグを入れると、親子関係ができます。ブラウザはこれを木の形（DOMツリー）で理解します。左を書き換えると右の木が変わります。</p>
        </div>
        <DomTree />
        <Callout type="info">
          この「木」は <b>05 DOM とイベント</b> の章で、JavaScript から書き換える対象になります。
          今は「HTML は入れ子になっていて、親と子がある」とだけ覚えておけばOK。
        </Callout>
      </section>

      <HtmlCheckpoint />
    </div>
  )
}
