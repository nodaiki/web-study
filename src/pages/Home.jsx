import { useEffect, useState } from 'react'
import QuizCheckpoint from '../components/Quiz.jsx'
import Callout from '../components/Callout.jsx'

const ROADMAP = [
  { path: '/web', num: '01', icon: '🌐', title: 'Webのしくみ', desc: 'URL・リクエスト・レスポンス。ブラウザとサーバーの会話を見てみる。', time: '10分', color: 'violet', layer: 'start' },
  { path: '/html', num: '02', icon: '🏗️', title: 'HTML — 骨組み', desc: 'タグで「何があるか」を書く。自己紹介ページを作ろう。', time: '15分', color: 'orange', layer: 'front' },
  { path: '/css', num: '03', icon: '🎨', title: 'CSS — 見た目', desc: '色・余白・並べ方。ボックスモデルと Flexbox をさわって理解。', time: '20分', color: 'cyan', layer: 'front' },
  { path: '/js', num: '04', icon: '⚡', title: 'JavaScript 入門', desc: '変数・条件分岐・くり返し・関数。プログラミングの基本4点セット。', time: '25分', color: 'yellow', layer: 'front' },
  { path: '/dom', num: '05', icon: '🖱️', title: 'DOM とイベント', desc: 'JS で画面を書き換える。クリックで動く Todo リストを作る。', time: '20分', color: 'pink', layer: 'front' },
  { path: '/fetch', num: '06', icon: '📡', title: 'データを取りに行く', desc: 'JSON と fetch。サーバーからデータをもらって画面に出す。', time: '15分', color: 'green', layer: 'front' },
  { path: '/api', num: '07', icon: '⚙️', title: 'バックエンドと API', desc: 'REST・HTTPメソッド・ステータスコード。自分で API を作る。', time: '25分', color: 'violet', layer: 'back' },
  { path: '/db', num: '08', icon: '🗄️', title: 'データベースと SQL', desc: 'テーブルにデータを保存。SELECT / INSERT / UPDATE / DELETE。', time: '25分', color: 'cyan', layer: 'db' },
  { path: '/fullstack', num: '09', icon: '🔗', title: '全部つなげる', desc: 'ボタン1つ押すと何が起きる？ 画面→API→DB→画面 の旅を追跡。', time: '10分', color: 'pink', layer: 'all' },
]

const TYPED = ['Webページ', 'Todoアプリ', 'API', 'データベース', 'Webサービス']

function useTyped(words) {
  const [i, setI] = useState(0)
  const [len, setLen] = useState(0)
  const [deleting, setDeleting] = useState(false)
  useEffect(() => {
    const word = words[i % words.length]
    const t = setTimeout(
      () => {
        if (!deleting && len < word.length) setLen(len + 1)
        else if (!deleting) setDeleting(true)
        else if (len > 0) setLen(len - 1)
        else { setDeleting(false); setI(i + 1) }
      },
      !deleting && len === word.length ? 1400 : deleting ? 60 : 130,
    )
    return () => clearTimeout(t)
  }, [i, len, deleting, words])
  return words[i % words.length].slice(0, len)
}

/* ───────── Web サービスはレストランに似ている ───────── */
const ROLES = [
  {
    key: 'front', icon: '🍽️', place: '客席・メニュー', name: 'フロントエンド', en: 'Frontend', color: 'orange',
    where: 'あなたのブラウザの中で動く',
    tech: ['HTML', 'CSS', 'JavaScript'],
    body: 'お客さん（ユーザー）が直接見て、さわる部分。メニューの見た目、ボタン、入力欄など。「注文する」ボタンが押されたら、厨房に注文を伝えます。',
  },
  {
    key: 'api', icon: '🧾', place: '注文票・ウェイター', name: 'API', en: 'Application Programming Interface', color: 'yellow',
    where: 'フロントとバックの「約束ごと」',
    tech: ['HTTP', 'JSON', 'REST'],
    body: 'フロントとバックが会話するための決まった窓口と書き方。「この形式で注文票を書けば、この形式で料理を返します」という約束です。',
  },
  {
    key: 'back', icon: '👨‍🍳', place: '厨房', name: 'バックエンド', en: 'Backend', color: 'violet',
    where: 'インターネットの向こうのサーバーで動く',
    tech: ['Node.js', 'Python', 'Ruby など'],
    body: 'お客さんからは見えない裏側。注文を受けて、ログインの確認・計算・データの読み書きなど「本当の仕事」をして、結果を返します。',
  },
  {
    key: 'db', icon: '🧊', place: '冷蔵庫・倉庫', name: 'データベース', en: 'Database', color: 'cyan',
    where: 'サーバーの奥でデータを保管',
    tech: ['SQL', 'MySQL', 'PostgreSQL'],
    body: 'データをしまっておく場所。ユーザー情報・投稿・商品などを、表（テーブル）の形で整理して保存。厨房（バックエンド）だけが出し入れします。',
  },
]

function Restaurant() {
  const [active, setActive] = useState('front')
  const role = ROLES.find((r) => r.key === active)
  return (
    <div className="resto card">
      <div className="resto__row">
        {ROLES.map((r, i) => (
          <div key={r.key} className="resto__cell">
            <button
              className={`resto__node resto__node--${r.color} ${active === r.key ? 'is-active' : ''}`}
              onClick={() => setActive(r.key)}
              onMouseEnter={() => setActive(r.key)}
            >
              <span className="resto__icon">{r.icon}</span>
              <b>{r.name}</b>
              <small>{r.place}</small>
            </button>
            {i < ROLES.length - 1 && <span className="resto__arrow">⇄</span>}
          </div>
        ))}
      </div>
      <div className={`resto__detail resto__detail--${role.color}`} key={role.key}>
        <div>
          <span className="resto__en">{role.en}</span>
          <h3>{role.icon} {role.name} ＝ レストランの「{role.place}」</h3>
          <p>{role.body}</p>
        </div>
        <div className="resto__meta">
          <small>どこで動く？</small>
          <b>{role.where}</b>
          <small>使う技術の例</small>
          <div className="resto__tags">{role.tech.map((t) => <span key={t} className="tag">{t}</span>)}</div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const typed = useTyped(TYPED)

  return (
    <div className="home">
      <section className="hero">
        <div className="hero__badge">
          <span className="live-dot" /> Web開発 入門 · 未経験者向け · インストール不要
        </div>
        <h1 className="hero__title">
          ゼロから
          <br />
          <span className="hero__typed">{typed}<i className="caret" /></span>
          <br />
          のしくみを知ろう。
        </h1>
        <p className="hero__lead">
          HTML・CSS・JavaScript のフロントエンドから、API・データベースのバックエンドまで。
          <br />
          Web開発の「全体像」を、このページの中だけで、さわりながら学べます。
        </p>
        <div className="hero__cta">
          <a href="#/web" className="btn btn--primary">学習をはじめる →</a>
          <a href="#/fullstack" className="btn btn--ghost">ゴールを先に見る</a>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="float-chip float-chip--1">&lt;h1&gt;</div>
          <div className="float-chip float-chip--2">fetch()</div>
          <div className="float-chip float-chip--3">GET /api</div>
          <div className="float-chip float-chip--4">SELECT *</div>
          <div className="stack-card stack-card--html"><b>Front</b><span>見える部分</span></div>
          <div className="stack-card stack-card--css"><b>Back</b><span>裏側の処理</span></div>
          <div className="stack-card stack-card--js"><b>DB</b><span>データ保管</span></div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>🍽️ Webサービスは「レストラン」に似ている</h2>
          <p>Web開発の登場人物は大きく4つ。それぞれをクリック（またはマウスを乗せて）してみよう。</p>
        </div>
        <Restaurant />
        <Callout type="tip" title="この教材で学ぶ順番">
          まずは自分のブラウザで動く<b>フロントエンド</b>（02〜06）を学び、
          次にサーバー側の<b>バックエンドと API</b>（07）、<b>データベース</b>（08）へ。
          最後に 09 で、ボタン1つ押したときに全部がどうつながって動くのかを追いかけます。
        </Callout>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>🧭 このアプリの使い方</h2>
          <p>コードの配布やインストールは一切なし。すべてこの画面の中で完結します。</p>
        </div>
        <div className="how-cards">
          <div className="how-card"><span>👀</span><b>読む・さわる</b><p>図やデモは、クリック・スライダー・スイッチで動かせます。</p></div>
          <div className="how-card"><span>✍️</span><b>書いて動かす</b><p>黒いエディタは書き換えOK。HTML・JS・SQL がその場で動きます。</p></div>
          <div className="how-card"><span>🎯</span><b>チェックポイント</b><p>各ページの最後の課題をクリアすると、サイドバーに ✓ が付きます。</p></div>
          <div className="how-card"><span>💾</span><b>自動で記録</b><p>進み具合はこのブラウザに保存。いつでも続きから再開できます。</p></div>
        </div>
      </section>

      <QuizCheckpoint
        id="/"
        title="これは「どこ」の仕事？"
        lead="レストランのたとえを思い出しながら答えてみよう。全問正解でクリア！"
        questions={[
          {
            label: 'ボタンの色を変える', q: 'ログインボタンの色を青からオレンジに変えたい。どこを変更する？',
            options: ['フロントエンド', 'バックエンド', 'データベース'], answer: 0,
            explain: '見た目はお客さんが見る「客席」＝フロントエンド（CSS）の担当です。',
          },
          {
            label: 'パスワードが正しいか確かめる', q: '入力されたパスワードが正しいかどうかを確かめるのは？',
            options: ['フロントエンド', 'バックエンド', 'データベース'], answer: 1,
            explain: '大事な判断は、ユーザーが改ざんできない「厨房」＝バックエンドで行います。',
          },
          {
            label: '会員情報をずっと保存しておく', q: '会員の名前やメールアドレスを、ずっと保存しておく場所は？',
            options: ['フロントエンド', 'バックエンド', 'データベース'], answer: 2,
            explain: 'データを長期保管するのは「冷蔵庫・倉庫」＝データベースです。',
          },
          {
            label: 'フロントとバックの会話の約束', q: 'フロントエンドとバックエンドが「この形でやり取りしよう」と決めた窓口を何と呼ぶ？',
            options: ['API', 'HTML', 'CSS'], answer: 0,
            explain: 'API はレストランでいう「注文票」。決まった形式で注文し、決まった形式で返ってきます。',
          },
        ]}
      />

      <section className="section">
        <div className="section__head">
          <h2>🗺️ 学習ロードマップ</h2>
          <p>上から順番に進むのがおすすめ。合計およそ 3 時間です（途中で区切ってOK）。</p>
        </div>
        <div className="roadmap">
          {ROADMAP.map((item) => (
            <a key={item.path} href={`#${item.path}`} className={`road-card road-card--${item.color}`}>
              <div className="road-card__top">
                <span className="road-card__icon">{item.icon}</span>
                <span className="road-card__num">{item.num}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <span className="road-card__time">⏱ {item.time}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
