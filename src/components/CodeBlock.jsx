import { useState } from 'react'
import { highlightLine, guessLang } from '../lib/highlight.js'
import { useTeacher } from '../lib/teacher.js'

/**
 * コードを「エディタ風」に表示する部品
 * - highlight: 強調したい行番号の配列（1始まり）
 * - flash: 一瞬光らせたい行番号の配列（値が変わったことを見せる）
 * - notes: { 行番号: '日本語の説明' } — 行の横に「日本語訳」を表示する
 */
export default function CodeBlock({
  code,
  filename,
  lang,
  highlight = [],
  flash = [],
  flashKey = 0,
  dim = false,
  compact = false,
  onLineHover,
  notes,
}) {
  const [copied, setCopied] = useState(false)
  const { active: teacher } = useTeacher() // コピーボタンは先生用テストモードだけ
  const language = lang || guessLang(filename)
  const lines = code.replace(/\n$/, '').split('\n')
  const hasHighlight = highlight.length > 0

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      /* クリップボードが使えない環境では何もしない */
    }
  }

  return (
    <div className={`code ${compact ? 'code--compact' : ''} ${notes ? 'code--notes' : ''}`}>
      <div className="code__bar">
        <span className="code__dots"><i /><i /><i /></span>
        {filename && <span className="code__file">{filename}</span>}
        {teacher && (
          <button className="code__copy" onClick={copy} type="button">
            {copied ? '✓ コピーしました' : 'コピー'}
          </button>
        )}
      </div>
      <pre className="code__body">
        {lines.map((line, idx) => {
          const n = idx + 1
          const isHl = highlight.includes(n)
          const isFlash = flash.includes(n)
          return (
            <div
              key={isFlash ? `${n}-${flashKey}` : n}
              className={[
                'code__line',
                isHl && 'is-hl',
                hasHighlight && !isHl && dim && 'is-dim',
                isFlash && 'is-flash',
              ].filter(Boolean).join(' ')}
              onMouseEnter={onLineHover ? () => onLineHover(n) : undefined}
              onMouseLeave={onLineHover ? () => onLineHover(null) : undefined}
            >
              <span className="code__ln">{n}</span>
              <span className="code__lc">
                {highlightLine(line, language).map((t, i) => (
                  <span key={i} className={`tk-${t.type}`}>{t.text}</span>
                ))}
                {line === '' && ' '}
              </span>
              {notes?.[n] && <span className="code__note">{notes[n]}</span>}
            </div>
          )
        })}
      </pre>
    </div>
  )
}
