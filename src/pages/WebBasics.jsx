import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import CodeBlock from '../components/CodeBlock.jsx'
import Callout from '../components/Callout.jsx'
import QuizCheckpoint from '../components/Quiz.jsx'

/* ───────── ① URL を分解する ───────── */
const URL_PARTS = [
  { key: 'protocol', label: 'スキーム', color: 'pink', desc: '通信のルール。https は「暗号化された安全な HTTP」。' },
  { key: 'host', label: 'ドメイン（ホスト）', color: 'orange', desc: 'サーバーの名前。インターネット上の「住所」。' },
  { key: 'port', label: 'ポート', color: 'yellow', desc: 'サーバーの中の「窓口番号」。https なら普段は 443 で、省略される。' },
  { key: 'pathname', label: 'パス', color: 'green', desc: 'サーバーの中の、どのページ（データ）がほしいか。' },
  { key: 'search', label: 'クエリ', color: 'cyan', desc: '? のあとに付ける追加の条件。key=value を & でつなぐ。' },
  { key: 'hash', label: 'フラグメント', color: 'violet', desc: '# のあと。ページ内の場所を指す。サーバーには送られない。' },
]

function UrlAnatomy() {
  const [text, setText] = useState('https://shop.example.com:443/items/search?q=くつ&page=2#reviews')
  const [hover, setHover] = useState(null)
  let url = null
  try { url = new URL(text) } catch { /* 入力途中 */ }

  const pieces = url
    ? [
        { key: 'protocol', text: url.protocol + '//' },
        { key: 'host', text: url.hostname },
        ...(url.port || /:\d+(?=\/|$|\?|#)/.test(text.replace(/^\w+:\/\//, '').split('/')[0]) ? [{ key: 'port', text: ':' + (url.port || (url.protocol === 'https:' ? '443' : '80')) }] : []),
        { key: 'pathname', text: decodeURIComponent(url.pathname) },
        ...(url.search ? [{ key: 'search', text: decodeURIComponent(url.search) }] : []),
        ...(url.hash ? [{ key: 'hash', text: decodeURIComponent(url.hash) }] : []),
      ]
    : []

  return (
    <div className="card url-anat">
      <label className="url-anat__input">
        <span>🔗 URL を書き換えてみよう</span>
        <input value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </label>
      {url ? (
        <>
          <div className="url-anat__pieces">
            {pieces.map((p) => (
              <span
                key={p.key}
                className={`url-piece url-piece--${URL_PARTS.find((x) => x.key === p.key).color} ${hover === p.key ? 'is-hover' : ''}`}
                onMouseEnter={() => setHover(p.key)}
                onMouseLeave={() => setHover(null)}
              >
                {p.text}
              </span>
            ))}
          </div>
          <div className="url-anat__legend">
            {URL_PARTS.filter((x) => pieces.some((p) => p.key === x.key)).map((x) => (
              <div
                key={x.key}
                className={`url-legend url-legend--${x.color} ${hover === x.key ? 'is-hover' : ''}`}
                onMouseEnter={() => setHover(x.key)}
                onMouseLeave={() => setHover(null)}
              >
                <b>{x.label}</b>
                <p>{x.desc}</p>
                {x.key === 'search' && url.searchParams.size > 0 && (
                  <div className="url-legend__params">
                    {[...url.searchParams].map(([k, v]) => <code key={k}>{k} = {v}</code>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="muted">⚠️ URL の形になっていません。https:// から書いてみてね。</p>
      )}
    </div>
  )
}

/* ───────── ② リクエストとレスポンス ───────── */
const FLOW = [
  { icon: '⌨️', who: 'あなた', title: 'URLを入力', body: 'アドレス欄に URL を打って Enter。ブラウザは「このページをください」というお願い＝リクエストを作ります。' },
  { icon: '📖', who: 'DNS', title: '住所を調べる', body: 'shop.example.com という名前を、コンピューター用の番号（IPアドレス 例: 93.184.216.34）に変換します。電話帳で番号を調べるイメージ。' },
  { icon: '📡', who: 'ブラウザ → サーバー', title: 'リクエスト送信', body: 'HTTP というルールに従って「GET /items/search」のようなお願いを、インターネット経由でサーバーへ送ります。' },
  { icon: '⚙️', who: 'サーバー', title: 'サーバーが処理', body: 'サーバーは「何がほしいのか」を読み取り、必要ならデータベースからデータを集めて、返事を準備します。（07・08で詳しく！）' },
  { icon: '📦', who: 'サーバー → ブラウザ', title: 'レスポンス返却', body: '「200 OK」などの結果と一緒に、HTML・CSS・JavaScript やデータ（JSON）を送り返します。' },
  { icon: '🎨', who: 'ブラウザ', title: '画面を描く', body: 'ブラウザが HTML で骨組み、CSS で見た目、JavaScript で動きを付けて画面が完成！' },
]

function RequestFlow() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setStep((s) => (s + 1) % FLOW.length), 2800)
    return () => clearInterval(t)
  }, [playing])

  return (
    <div className="flow card">
      <div className="flow__track">
        <div className="flow__line">
          <div className="flow__line-fill" style={{ width: `${(step / (FLOW.length - 1)) * 100}%` }} />
        </div>
        {FLOW.map((f, i) => (
          <button
            key={f.title}
            className={`flow__node ${i === step ? 'is-active' : ''} ${i < step ? 'is-done' : ''}`}
            onClick={() => { setStep(i); setPlaying(false) }}
          >
            <span className="flow__icon">{f.icon}</span>
            <span className="flow__label">{f.title}</span>
          </button>
        ))}
      </div>
      <div className="flow__detail" key={step}>
        <span className="flow__step">STEP {step + 1} · {FLOW[step].who}</span>
        <h3>{FLOW[step].title}</h3>
        <p>{FLOW[step].body}</p>
      </div>
      <button className="chip-btn" onClick={() => setPlaying(!playing)}>
        {playing ? '⏸ 一時停止' : '▶ 自動再生'}
      </button>
    </div>
  )
}

/* ───────── ③ HTTP の中身 ───────── */
const REQ = `GET /items/search?q=くつ HTTP/1.1
Host: shop.example.com
User-Agent: Chrome/131
Accept: text/html`

const RES = `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 1532

<!doctype html>
<html>
  <head><title>検索結果</title></head>
  <body>...</body>
</html>`

const REQ_NOTES = { 1: 'メソッド・パス・HTTPのバージョン', 2: '送り先のサーバー名', 3: 'どのブラウザから？', 4: 'HTML がほしいです' }
const RES_NOTES = { 1: 'ステータスコード（結果）', 2: '中身の種類', 3: '中身の大きさ', 5: 'ここからが本文（ボディ）' }

/* ───────── ④ ステータスコード ───────── */
const STATUS = [
  { range: '2xx', name: '成功', color: 'green', icon: '✅', items: [['200', 'OK', 'うまくいった'], ['201', 'Created', '新しく作った']] },
  { range: '3xx', name: '転送', color: 'cyan', icon: '↪️', items: [['301', 'Moved Permanently', '引っ越しました'], ['304', 'Not Modified', '前回と同じだよ']] },
  { range: '4xx', name: 'お客さん側のミス', color: 'yellow', icon: '🙅', items: [['400', 'Bad Request', 'お願いの書き方が変'], ['401', 'Unauthorized', 'ログインして'], ['404', 'Not Found', 'そんなページはない']] },
  { range: '5xx', name: 'サーバー側のミス', color: 'pink', icon: '💥', items: [['500', 'Internal Server Error', 'サーバーでエラー'], ['503', 'Service Unavailable', '今は混んでて無理']] },
]

export default function WebBasics() {
  return (
    <div>
      <PageHeader
        num="01"
        eyebrow="How the Web Works"
        title="Webのしくみ"
        lead="Webは「ブラウザ（クライアント）」と「サーバー」の会話でできています。お願いするのがリクエスト、返事がレスポンス。この往復がWeb開発のすべての土台です。"
      />

      <section className="section">
        <div className="section__head">
          <h2>① クライアントとサーバー</h2>
          <p>Web の登場人物はたった2人。お願いする側と、返事をする側です。</p>
        </div>
        <div className="cs-diagram card">
          <div className="cs-node">
            <span>💻</span>
            <b>クライアント</b>
            <small>あなたのブラウザ（Chrome / Safari など）</small>
          </div>
          <div className="cs-arrows">
            <div className="cs-arrow cs-arrow--req"><span>リクエスト（お願い）</span><i /></div>
            <div className="cs-arrow cs-arrow--res"><i /><span>レスポンス（返事）</span></div>
          </div>
          <div className="cs-node">
            <span>🖥️</span>
            <b>サーバー</b>
            <small>どこかのデータセンターで24時間動くコンピューター</small>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>② URL は「どこの・何がほしいか」を表す住所</h2>
          <p>色の付いた部分にマウスを乗せると説明が光ります。URL を書き換えてもOK。</p>
        </div>
        <UrlAnatomy />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>③ URL を打ってから画面が出るまで</h2>
          <p>丸をクリックすると各ステップの説明が見られます。</p>
        </div>
        <RequestFlow />
      </section>

      <section className="section">
        <div className="section__head">
          <h2>④ HTTP — ブラウザとサーバーの「会話のルール」</h2>
          <p>リクエストもレスポンスも、実はただのテキスト。決まった書き方（HTTP）に従っているだけです。</p>
        </div>
        <div className="grid-2 grid-2--top">
          <div>
            <div className="code-label"><span className="code-label__pill code-label__pill--use">➜ リクエスト</span>ブラウザが送る</div>
            <CodeBlock code={REQ} lang="http" filename="request" notes={REQ_NOTES} compact />
          </div>
          <div>
            <div className="code-label"><span className="code-label__pill code-label__pill--make">⬅ レスポンス</span>サーバーが返す</div>
            <CodeBlock code={RES} lang="http" filename="response" notes={RES_NOTES} compact />
          </div>
        </div>
        <Callout type="info" title="GET 以外のメソッドもある">
          <code>GET</code> は「ください（取得）」。ほかにも <code>POST</code>（新しく作って）、<code>PATCH</code>（一部を変えて）、
          <code>DELETE</code>（消して）などがあります。これは 07 の API の章で大活躍します。
        </Callout>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>⑤ ステータスコード — 返事の「結果」を表す3桁の数字</h2>
          <p>百の位を見れば、だいたいの意味がわかります。</p>
        </div>
        <div className="status-grid">
          {STATUS.map((s) => (
            <div key={s.range} className={`status-card status-card--${s.color}`}>
              <div className="status-card__head"><span>{s.icon}</span><b>{s.range}</b><small>{s.name}</small></div>
              {s.items.map(([code, en, ja]) => (
                <div key={code} className="status-card__item"><code>{code}</code><span>{ja}<small>{en}</small></span></div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <QuizCheckpoint
        id="/web"
        title="Web のしくみクイズ"
        lead="このページの内容から出題。全問正解でクリア！"
        questions={[
          {
            label: 'URL のパスを答える', q: 'https://example.com/blog/123?sort=new の「パス」はどれ？',
            options: ['https://', 'example.com', '/blog/123', '?sort=new'], answer: 2,
            explain: 'パスはドメインの後ろ、? の前の部分。サーバーの中の「どのページか」を表します。',
          },
          {
            label: 'ブラウザが送るものは？', q: 'ブラウザからサーバーへ送る「お願い」のことを何と呼ぶ？',
            options: ['レスポンス', 'リクエスト', 'ステータス'], answer: 1,
            explain: 'お願い＝リクエスト、返事＝レスポンスです。',
          },
          {
            label: '404 の意味', q: '存在しないページを開いたときに返ってくるステータスコードは？',
            options: ['200', '301', '404', '500'], answer: 2,
            explain: '404 Not Found。4xx は「お客さん（クライアント）側の問題」です。',
          },
          {
            label: '500 の意味', q: 'ステータスコード 500 が返ってきた。悪いのはどっち？',
            options: ['ブラウザ（クライアント）側', 'サーバー側'], answer: 1,
            explain: '5xx はサーバー側のエラー。バックエンドのプログラムで問題が起きています。',
          },
        ]}
      />
    </div>
  )
}
