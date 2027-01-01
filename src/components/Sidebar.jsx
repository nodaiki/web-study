import { useState } from 'react'
import { useRelease } from '../lib/releases.js'
import { useTeacher } from '../lib/teacher.js'
import { FINAL_ID, lockedBy } from '../lib/unlock.js'

// 学習記録（見たページ・クリアしたミッション）を消して最初からにする
function resetProgress() {
  localStorage.removeItem('ws-checks')
  window.location.hash = '#/'
  window.location.reload()
}

const GROUP_LABEL = {
  START: '🚩 スタート',
  FRONTEND: '🎨 フロントエンド',
  BACKEND: '⚙️ バックエンド / DB',
  GOAL: '🏁 まとめ',
}

export default function Sidebar({ routes, current, passed, open, onClose }) {
  const [confirming, setConfirming] = useState(false)
  const release = useRelease()
  const { active: teacher } = useTeacher()
  const isLocked = (path) => !teacher && (path === FINAL_ID ? release.known && !release.open : !!lockedBy(path, passed))
  const targets = routes.filter((r) => r.checkpoint)
  const cleared = targets.filter((r) => passed.has(r.path)).length
  const progress = Math.round((cleared / targets.length) * 100)

  return (
    <>
      <div className={`scrim ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <a href="#/" className="brand" onClick={onClose}>
          <span className="brand__logo">🧭</span>
          <span>
            <strong>Web Study</strong>
            <small>ゼロからわかるWeb開発</small>
          </span>
        </a>

        <nav className="nav">
          {routes.map((r, i) => (
            <div key={r.path}>
            {r.group && r.group !== routes[i - 1]?.group && (
              <div className={`nav__group nav__group--${r.group.toLowerCase()}`}>{GROUP_LABEL[r.group]}</div>
            )}
            <a
              href={`#${r.path}`}
              onClick={onClose}
              className={`nav__item ${current === r.path ? 'is-active' : ''}`}
            >
              <span className="nav__num">{r.num}</span>
              <span className="nav__label">
                {r.label}
                <small>{r.sub}</small>
              </span>
              {r.checkpoint && isLocked(r.path) && (
                <span className="nav__lock" role="img" aria-label="課題はロック中" title="課題はロック中">🔒</span>
              )}
              {r.checkpoint && (
                <span className={`nav__check ${passed.has(r.path) ? 'is-done' : ''}`}>
                  {passed.has(r.path) ? '✓' : ''}
                </span>
              )}
            </a>
            </div>
          ))}
        </nav>

        <div className="progress">
          <div className="progress__head">
            <span>チェックポイント</span>
            <strong>{cleared} / {targets.length}</strong>
          </div>
          <div className="progress__track">
            <div className="progress__fill" style={{ width: `${progress}%` }} />
          </div>
          {confirming ? (
            <div className="progress__confirm">
              <span>記録を消しますか？ 課題は 00 からやり直しになります（完了コードは残ります）</span>
              <button className="progress__btn progress__btn--danger" onClick={resetProgress}>消す</button>
              <button className="progress__btn" onClick={() => setConfirming(false)}>やめる</button>
            </div>
          ) : (
            <button className="progress__reset" onClick={() => setConfirming(true)}>↺ 進み具合をリセット</button>
          )}
        </div>

        <div className="sidebar__foot">
          <span className="live-dot" /> ブラウザだけで完結 · インストール不要
        </div>
      </aside>
    </>
  )
}
