import { useState } from 'react'
import Editor from './Editor.jsx'
import { execSql } from '../lib/db.js'

export function ResultTable({ columns, values, highlightIds, caption }) {
  return (
    <div className="rtable">
      {caption && <div className="rtable__cap">{caption}</div>}
      <div className="rtable__scroll">
        <table>
          <thead>
            <tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {values.length === 0 && (
              <tr><td colSpan={columns.length} className="rtable__empty">（0 件）</td></tr>
            )}
            {values.map((row, i) => (
              <tr key={i} className={highlightIds?.includes(row[0]) ? 'is-hl' : ''}>
                {row.map((v, j) => (
                  <td key={j} className={v === null ? 'is-null' : typeof v === 'number' ? 'is-num' : ''}>
                    {v === null ? 'NULL' : String(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/**
 * SQL を書いて実行し、結果を表で見られる部品
 * - db: sql.js の Database
 * - onRun({ sql, res }): 実行するたびに呼ばれる
 */
export default function SqlConsole({ db, initialSql = '', onRun, minHeight = 110, presets = [] }) {
  const [sql, setSql] = useState(initialSql)
  const [res, setRes] = useState(null)

  const run = (text = sql) => {
    if (!db) return
    const r = execSql(db, text)
    setRes(r)
    onRun?.({ sql: text, res: r })
  }

  return (
    <div className="sqlc">
      {presets.length > 0 && (
        <div className="preset-row">
          <span className="muted">例：</span>
          {presets.map((p) => (
            <button key={p.label} className="chip-btn" onClick={() => { setSql(p.sql); run(p.sql) }}>
              {p.label}
            </button>
          ))}
        </div>
      )}
      <Editor
        value={sql}
        onChange={setSql}
        lang="sql"
        filename="SQL"
        minHeight={minHeight}
        onRun={() => run()}
        placeholder="ここに SQL を書いて ▶ 実行"
        actions={
          <button className="run-btn" onClick={() => run()} disabled={!db}>
            {db ? '▶ 実行' : '準備中…'}
          </button>
        }
      />
      <div className="sqlc__out">
        {!res && <div className="console__empty">▶ 実行（または ⌘/Ctrl + Enter）で結果がここに出ます</div>}
        {res && !res.ok && <div className="sql-error">❌ {res.error}</div>}
        {res?.ok && res.results.length === 0 && (
          <div className="sql-ok">✓ 実行しました（{res.changes} 行が変更されました）</div>
        )}
        {res?.ok && res.results.map((r, i) => (
          <ResultTable key={i} columns={r.columns} values={r.values} caption={`${r.values.length} 件`} />
        ))}
      </div>
    </div>
  )
}
