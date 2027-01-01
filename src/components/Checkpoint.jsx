import { useEffect } from 'react'
import { PrereqLock, TeacherLock } from './TaskLock.jsx'
import { useProgress } from '../lib/progress.js'
import { useRelease } from '../lib/releases.js'
import { useTeacher } from '../lib/teacher.js'
import { FINAL_ID, lockedBy } from '../lib/unlock.js'

/**
 * ページの最後に置く「チェックポイント」
 * tasks: [{ label, done }] — done がすべて true になるとクリア
 */
export default function Checkpoint({ id, title, lead, tasks, children }) {
  const { passed, markPassed } = useProgress()
  const doneCount = tasks.filter((t) => t.done).length
  const allDone = doneCount === tasks.length
  const cleared = passed.has(id)
  const release = useRelease()
  // 最終課題は先生の公開で、ほかは前の課題のクリアで開く
  const isFinal = id === FINAL_ID
  const required = isFinal ? null : lockedBy(id, passed)
  const { active: teacher } = useTeacher() // 先生用テストモードでは、全部開く
  const open = teacher || (isFinal ? release.open : !required)

  useEffect(() => {
    if (allDone && open) markPassed(id)
  }, [allDone, open, id, markPassed])

  // ロック中は、課題の中身を描画しない
  if (!open) return isFinal ? <TeacherLock /> : <PrereqLock required={required} />

  return (
    <section className={`checkpoint ${cleared ? 'is-cleared' : ''}`}>
      <div className="checkpoint__head">
        <span className="checkpoint__badge">🎯 CHECKPOINT</span>
        <span className="checkpoint__status">
          {cleared ? '✓ クリア済み' : `${doneCount} / ${tasks.length} 達成`}
        </span>
      </div>
      {isFinal && !teacher && release.failed && <p className="muted" role="status">⚠️ 最新の公開状態を確認できませんでした。このまま取り組めます。</p>}
      <h2 className="checkpoint__title">{title}</h2>
      {lead && <p className="checkpoint__lead">{lead}</p>}

      <ul className="checkpoint__tasks">
        {tasks.map((t, i) => (
          <li key={i} className={t.done ? 'is-done' : ''}>
            <span className="checkpoint__tick">{t.done ? '✓' : i + 1}</span>
            <span>{t.label}</span>
          </li>
        ))}
      </ul>

      {children && <div className="checkpoint__body">{children}</div>}

      {cleared && (
        <div className="checkpoint__clear" key="clear">
          🎉 クリア！ サイドバーにチェックが付きました
        </div>
      )}
    </section>
  )
}
