import { highlightLine } from '../lib/highlight.js'
import { useNoPaste } from '../lib/noPaste.js'

/**
 * 色付きで表示される、書き換えられるコードエディタ
 * しくみ：色付きの <pre> の上に、文字だけ透明な <textarea> を重ねている
 * - Tab でスペース2つ / Enter で前の行のインデントを引き継ぐ
 * - Ctrl(⌘) + Enter で onRun を呼ぶ
 */
export default function Editor({ value, onChange, lang = 'js', filename, actions, minHeight = 180, onRun, placeholder }) {
  const lines = value.split('\n')
  const noPaste = useNoPaste()

  const insert = (el, text) => {
    // execCommand を使うと Ctrl+Z（元に戻す）が効く
    if (!document.execCommand?.('insertText', false, text)) {
      const { selectionStart: s, selectionEnd: e } = el
      onChange(value.slice(0, s) + text + value.slice(e))
      requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + text.length })
    }
  }

  const onKeyDown = (e) => {
    const el = e.currentTarget
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      onRun?.()
      return
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      insert(el, '  ')
      return
    }
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      const before = value.slice(0, el.selectionStart)
      const line = before.slice(before.lastIndexOf('\n') + 1)
      let indent = line.match(/^\s*/)[0]
      if (/[{([>]\s*$/.test(line) && !/<\/[\w-]+>\s*$/.test(line) && !/\/>\s*$/.test(line)) indent += '  '
      e.preventDefault()
      insert(el, '\n' + indent)
    }
  }

  return (
    <div className="ed">
      <div className="code__bar">
        <span className="code__dots"><i /><i /><i /></span>
        {filename && <span className="code__file">{filename}</span>}
        <span className="ed__actions">{actions}</span>
      </div>
      <div className="ed__area" style={{ minHeight }}>
        <pre className="ed__hl" aria-hidden="true">
          {lines.map((line, i) => (
            <div key={i}>
              {highlightLine(line, lang).map((t, j) => (
                <span key={j} className={`tk-${t.type}`}>{t.text}</span>
              ))}
              {line === '' && ' '}
            </div>
          ))}
        </pre>
        <textarea
          ref={noPaste.ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          placeholder={placeholder}
        />
      </div>
      {noPaste.notice && <p className="no-paste" role="status">{noPaste.notice}</p>}
    </div>
  )
}
