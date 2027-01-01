import { useEffect, useRef, useState } from 'react'
import { useTeacher } from '../lib/teacher.js'

// 文字入力欄の外で sensei。日本語入力や Caps Lock の影響を受けないよう、キーの位置（e.code）で判定する
const SEQUENCE = [...'SENSEI'].map((c) => `Key${c}`).join()
const MAX_GAP_MS = 1500

const isTextField = (el) => !!el?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')

export default function TeacherMode() {
  const { active, error, enter, leave } = useTeacher()
  const [asking, setAsking] = useState(false)
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const typed = useRef({ codes: [], at: 0 })

  useEffect(() => {
    if (active) return
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const t = typed.current
      if (isTextField(e.target)) { t.codes = []; return }
      const now = Date.now()
      if (now - t.at >= MAX_GAP_MS) t.codes = []
      t.at = now
      t.codes = [...t.codes, e.code].slice(-6)
      if (t.codes.join() === SEQUENCE) {
        t.codes = []
        e.preventDefault() // 最後の i が、開いた入力欄に入らないように
        setAsking(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active])

  const close = () => {
    setAsking(false)
    setPassword('')
    setMessage('')
  }

  const submit = async (e) => {
    e.preventDefault()
    setSending(true)
    const result = await enter(password)
    setSending(false)
    if (result) {
      setMessage(result)
      setPassword('') // 打ち直した文字が、前の入力の後ろに足されないように
    }
    else close()
  }

  if (active) {
    return (
      <div className="teacher-bar" role="status">
        <b>🛠 先生用テストモード</b>
        <button className="chip-btn" onClick={leave}>終了</button>
        {error && <span className="teacher-bar__error">{error}</span>}
      </div>
    )
  }

  if (!asking) return null
  return (
    <div className="teacher-dialog" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <form className="card teacher-dialog__box" onSubmit={submit} role="dialog" aria-modal="true" aria-label="先生用パスワード">
        <label>
          先生用パスワード
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus required />
        </label>
        {message && <p className="teacher-bar__error" role="alert">{message}</p>}
        <div className="check-row">
          <button className="run-btn run-btn--lg" disabled={sending}>{sending ? '確認中…' : '開始'}</button>
          <button type="button" className="chip-btn" onClick={close}>やめる</button>
        </div>
      </form>
    </div>
  )
}
