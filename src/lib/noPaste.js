// コードを書く欄で、貼り付け・ドロップ・コピー・切り取りを止める（先生用テストモードでは止めない）
// 画面上の制御なので、開発者ツールなどを使えば回避できる
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTeacher } from './teacher.js'

const EVENTS = ['paste', 'drop', 'copy', 'cut', 'dragstart', 'beforeinput']
const BLOCKED_INPUT = new Set(['insertFromPaste', 'insertFromPasteAsQuotation', 'insertFromDrop', 'insertFromYank', 'deleteByCut', 'deleteByDrag'])

/** 戻り値: ref を欄に付ける。notice は止めたときに出す案内 */
export function useNoPaste() {
  const { active } = useTeacher()
  const [element, setElement] = useState(null)
  const [notice, setNotice] = useState('')
  const timer = useRef(0)
  const ref = useCallback((el) => setElement(el), [])

  useEffect(() => {
    if (!element || active) return
    // React の onBeforeInput は inputType を扱えないので、直接登録する
    const block = (e) => {
      if (e.type === 'beforeinput' && !BLOCKED_INPUT.has(e.inputType)) return
      e.preventDefault()
      const paste = !['copy', 'cut', 'dragstart'].includes(e.type) && !e.inputType?.startsWith('delete')
      setNotice(paste ? 'ここでは貼り付けできません。自分で打ってみよう' : 'ここではコピー・切り取りできません')
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setNotice(''), 3000)
    }
    EVENTS.forEach((type) => element.addEventListener(type, block))
    return () => EVENTS.forEach((type) => element.removeEventListener(type, block))
  }, [element, active])

  useEffect(() => () => clearTimeout(timer.current), [])

  return { ref, notice: active ? '' : notice }
}
