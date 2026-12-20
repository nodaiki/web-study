import { useState } from 'react'
import Editor from './Editor.jsx'
import { runJs } from '../lib/sandbox.js'
import { mockFetchHandler } from '../lib/mockApi.js'

/**
 * JavaScript を書いて「実行」すると、下のコンソールに結果が出る部品
 * - tests: 学習者のコードの後ろで動く判定用コード（return した値が onResult に渡る）
 */
export default function JsRunner({
  initialCode,
  filename = 'script.js',
  minHeight = 140,
  tests,
  onResult,
  onFetch = mockFetchHandler,
  hint,
}) {
  const [code, setCode] = useState(initialCode)
  const [out, setOut] = useState(null)
  const [running, setRunning] = useState(false)

  const run = async () => {
    setRunning(true)
    const res = await runJs(code, { tests, onFetch })
    setOut(res)
    setRunning(false)
    onResult?.(res)
  }

  return (
    <div className="runner">
      <Editor
        value={code}
        onChange={setCode}
        filename={filename}
        minHeight={minHeight}
        onRun={run}
        actions={
          <>
            <button className="code__copy" onClick={() => setCode(initialCode)}>元に戻す</button>
            <button className="run-btn" onClick={run} disabled={running}>
              {running ? '実行中…' : '▶ 実行'}
            </button>
          </>
        }
      />
      <div className="console">
        <div className="console__head">
          🖥 コンソール <small>{hint || '▶ 実行（または ⌘/Ctrl + Enter）で結果が出ます'}</small>
        </div>
        <div className="console__body">
          {!out && !running && <div className="console__empty">（まだ実行していません）</div>}
          {running && <div className="console__empty">実行中…</div>}
          {out && !running && (
            <>
              {out.logs.map((l, i) => (
                <div key={i} className={`console__line console__line--${l.level}`}>{l.text}</div>
              ))}
              {out.error && <div className="console__line console__line--error">❌ {out.error}</div>}
              {out.logs.length === 0 && !out.error && (
                <div className="console__empty">（エラーなし。console.log で何も出力していません）</div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
