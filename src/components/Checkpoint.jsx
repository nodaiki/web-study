import { useEffect } from 'react'
import { useProgress } from '../lib/progress.js'

/**
 * ページの最後に置く「チェックポイント」
 * tasks: [{ label, done }] — done がすべて true になるとクリア
 */
export default function Checkpoint({ id, title, lead, tasks, children }) {
  const { passed, markPassed } = useProgress()
  const doneCount = tasks.filter((t) => t.done).length
  const allDone = doneCount === tasks.length
  const cleared = passed.has(id)

  useEffect(() => {
    if (allDone) markPassed(id)
  }, [allDone, id, markPassed])

  return (
    <section className={`checkpoint ${cleared ? 'is-cleared' : ''}`}>
      <div className="checkpoint__head">
        <span className="checkpoint__badge">🎯 CHECKPOINT</span>
        <span className="checkpoint__status">
          {cleared ? '✓ クリア済み' : `${doneCount} / ${tasks.length} 達成`}
        </span>
      </div>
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
