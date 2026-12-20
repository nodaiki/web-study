import { createContext, useContext } from 'react'

// どのページのチェックポイントをクリアしたか、をアプリ全体で共有する
export const ProgressContext = createContext({
  passed: new Set(),
  markPassed: () => {},
})

export const useProgress = () => useContext(ProgressContext)
