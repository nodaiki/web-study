// 先生用テストモード。サーバーがログイン中だと確認できたときだけ有効にする
import { createContext, useCallback, useContext, useEffect, useState } from 'react'

// 「この端末でテストモードを使った」という印。印だけでは何も解放しない
const MARK_KEY = 'ws-teacher'

export const TeacherContext = createContext({ active: false, error: '', enter: async () => '', leave: () => {} })
export const useTeacher = () => useContext(TeacherContext)

const hasMark = () => { try { return localStorage.getItem(MARK_KEY) === '1' } catch { return false } }
const setMark = (on) => {
  try {
    if (on) localStorage.setItem(MARK_KEY, '1')
    else localStorage.removeItem(MARK_KEY)
  } catch { /* 保存できなくても、この画面の中では使える */ }
}

const request = (path, options) => fetch(`/api/admin/${path}`, { cache: 'no-store', signal: AbortSignal.timeout(8000), ...options })

export function useTeacherState(path) {
  const [active, setActive] = useState(false)
  const [error, setError] = useState('')

  const off = useCallback(() => {
    setMark(false)
    setActive(false)
  }, [])

  // 印がある端末だけ、サーバーに確認する。通信できないときは今の状態のまま
  const check = useCallback(async () => {
    if (!hasMark()) {
      setActive(false)
      return
    }
    try {
      const res = await request('session')
      if (res.status === 401) off() // セッション切れ
      else if (res.ok && (await res.json()).ok === true && hasMark()) setActive(true)
    } catch { /* 通信失敗 */ }
  }, [off])

  useEffect(() => { check() }, [path, check])

  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible') check() }
    const onStorage = (e) => { if (e.key === MARK_KEY || e.key === null) check() }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('storage', onStorage)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('storage', onStorage)
    }
  }, [check])

  useEffect(() => {
    if (!active) return
    const timer = setInterval(check, 60000)
    return () => clearInterval(timer)
  }, [active, check])

  // 戻り値はエラーの文章（成功なら空）
  const enter = useCallback(async (password) => {
    try {
      const res = await request('login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password }) })
      const data = await res.json()
      if (!res.ok || !data.ok) return data.error || 'ログインできませんでした'
      setMark(true)
      setError('')
      setActive(true)
      return ''
    } catch {
      return '通信できませんでした'
    }
  }, [])

  // ログアウトできたことを確かめてから、制限を戻す
  const leave = useCallback(async () => {
    try {
      const res = await request('logout', { method: 'POST' })
      if (!res.ok && res.status !== 401) throw new Error()
      setError('')
      off()
    } catch {
      setError('通信できず、ログアウトできていません。もう一度「終了」を押してください')
    }
  }, [off])

  return { active, error, enter, leave }
}
