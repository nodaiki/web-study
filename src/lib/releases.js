// 先生が最終課題を公開しているか、をサーバーから取ってきてアプリ全体で共有する
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const CACHE_KEY = 'ws-final-open'

export const ReleaseContext = createContext({ open: false, known: false, loading: true, failed: false, refresh: () => {} })
export const useRelease = () => useContext(ReleaseContext)

// 直前に取得できた状態（通信できないときに使う）。なければ null
function readCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY))
    return typeof saved === 'boolean' ? saved : null
  } catch {
    return null
  }
}

export function useReleaseState(path) {
  // open が null の間は、まだ一度も分かっていない
  const [state, setState] = useState({ open: null, loading: true, failed: false })
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const seq = ++latest.current
    setState((s) => ({ ...s, loading: true }))
    let open = null
    try {
      const res = await fetch('/api/final-release', { cache: 'no-store', signal: AbortSignal.timeout(8000) })
      const data = await res.json()
      if (res.ok && data.ok && typeof data.open === 'boolean') open = data.open
    } catch {
      /* 下で「失敗」として扱う */
    }
    if (seq !== latest.current) return // あとから送った確認を優先する
    if (open !== null) {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(open)) } catch { /* 保存できなくても続ける */ }
      setState({ open, loading: false, failed: false })
    } else {
      setState((s) => ({ open: s.open ?? readCache(), loading: false, failed: true }))
    }
  }, [])

  // ページを開いたとき
  useEffect(() => { refresh() }, [path, refresh])

  // タブに戻ったとき
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible') refresh() }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [refresh])

  return {
    open: state.open === true,
    known: state.open !== null,
    loading: state.loading,
    failed: state.failed,
    refresh,
  }
}
