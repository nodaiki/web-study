// 最終課題の記録（クリアした問題・番号・乱数・提出済みのコード・感想）を localStorage に保存する
import { useCallback, useEffect, useRef, useState } from 'react'
import { isValidId, isValidRandom, normalizeId } from './completionCode.js'

export const FINAL_KEY = 'ws-final'
const EMPTY = { tasks: {}, sid: '', random: '', submitted: '', comment: '', sentComment: '' }

// 保存がない・壊れている・読めないときは null（画面は落とさない）
function read() {
  try {
    const d = JSON.parse(localStorage.getItem(FINAL_KEY))
    if (!d || typeof d !== 'object') return null
    return {
      tasks: d.tasks && typeof d.tasks === 'object' ? d.tasks : {},
      sid: typeof d.sid === 'string' && isValidId(d.sid) ? normalizeId(d.sid) : '',
      random: isValidRandom(d.random) ? d.random : '',
      submitted: typeof d.submitted === 'string' ? d.submitted : '', // 提出できたコード
      comment: typeof d.comment === 'string' ? d.comment : '', // 書きかけの感想
      sentComment: typeof d.sentComment === 'string' ? d.sentComment : '', // 最後に送れた感想
    }
  } catch {
    return null
  }
}

export function useFinalStore() {
  const [data, setData] = useState(() => read() || EMPTY)
  const [saveFailed, setSaveFailed] = useState(false)
  const latest = useRef(data)

  // 別のタブで書かれた内容を消さないように、保存のたびに読み直してから書く
  const update = useCallback((change) => {
    const base = read() || latest.current
    const next = { ...base, ...change(base) }
    latest.current = next
    setData(next)
    try {
      localStorage.setItem(FINAL_KEY, JSON.stringify(next))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }, [])

  useEffect(() => {
    const sync = (e) => {
      if (e.key !== FINAL_KEY) return
      latest.current = read() || EMPTY
      setData(latest.current)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  return { data, update, saveFailed }
}
