import { useEffect } from 'react'
import { useRelease } from '../lib/releases.js'

const Lock = ({ title, children }) => (
  <section className="card task-lock">
    <span className="checkpoint__badge">🎯 CHECKPOINT</span>
    <h2 role="status">{title}</h2>
    {children}
  </section>
)

/** 00〜09：前の課題が終わっていないとき */
export function PrereqLock({ required }) {
  return (
    <Lock title="🔒 前の課題をクリアすると表示されます">
      <p>
        先にクリアする課題：<a className="task-lock__link" href={`#${required.path}`}>{required.num} {required.label}</a>
      </p>
    </Lock>
  )
}

/** 最終課題：先生が公開していないとき。表示している間は 60 秒おきにも確認する */
export function TeacherLock() {
  const { known, loading, failed, refresh } = useRelease()

  useEffect(() => {
    const timer = setInterval(refresh, 60000)
    return () => clearInterval(timer)
  }, [refresh])

  let title = '🔒 先生が公開すると表示されます'
  let note = failed ? '通信できなかったため、前回確認した状態を表示しています。' : ''
  if (!known && loading) {
    title = '⏳ 公開されているか確認しています…'
    note = ''
  } else if (!known) {
    title = '⚠️ 公開されているか確認できませんでした'
    note = '通信の状態を確認して、「更新」を押してください。'
  }

  return (
    <Lock title={title}>
      {note && <p className="muted">{note}</p>}
      <button className="chip-btn" onClick={refresh} disabled={loading}>{loading ? '確認中…' : '↻ 更新'}</button>
    </Lock>
  )
}
