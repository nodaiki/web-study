import { useCallback, useEffect, useMemo, useState } from 'react'
import { routes } from './routes.js'
import Sidebar from './components/Sidebar.jsx'
import PageNav from './components/PageNav.jsx'
import TeacherMode from './components/TeacherMode.jsx'
import { TeacherContext, useTeacherState } from './lib/teacher.js'
import { ProgressContext } from './lib/progress.js'
import { ReleaseContext, useReleaseState } from './lib/releases.js'

// URL の # 以降（例: #/workshop）を読み取って、今のページを決めるフック
function useHashPath() {
  const read = () => window.location.hash.slice(1) || '/'
  const [path, setPath] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setPath(read())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

// チェックポイントをクリアしたページを localStorage に記録する
function usePassed() {
  const [passed, setPassed] = useState(() => {
    // 保存した内容が壊れていても、画面は表示する
    try {
      const saved = JSON.parse(localStorage.getItem('ws-checks') || '[]')
      return new Set(Array.isArray(saved) ? saved : [])
    } catch {
      return new Set()
    }
  })
  const markPassed = useCallback((id) => {
    setPassed((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev).add(id)
      try { localStorage.setItem('ws-checks', JSON.stringify([...next])) } catch { /* 保存できなくても続ける */ }
      return next
    })
  }, [])
  // 別のタブでクリア・リセットした内容も、再読み込みなしで反映する
  useEffect(() => {
    const sync = (e) => {
      if (e.key !== 'ws-checks' && e.key !== null) return
      try {
        const saved = JSON.parse(localStorage.getItem('ws-checks') || '[]')
        setPassed(new Set(Array.isArray(saved) ? saved : []))
      } catch { /* 壊れていたら、今の状態のまま */ }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  return useMemo(() => ({ passed, markPassed }), [passed, markPassed])
}

export default function App() {
  const path = useHashPath()
  const route = routes.find((r) => r.path === path) || routes[0]
  const progress = usePassed()
  const release = useReleaseState(route.path)
  const teacher = useTeacherState(route.path)
  const [menuOpen, setMenuOpen] = useState(false)
  const Page = route.component

  return (
    <ProgressContext.Provider value={progress}>
    <ReleaseContext.Provider value={release}>
    <TeacherContext.Provider value={teacher}>
    <div className="app">
      <div className="bg-orbs" aria-hidden="true">
        <span /><span /><span />
      </div>

      <Sidebar
        routes={routes}
        current={route.path}
        passed={progress.passed}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <button className="menu-btn" onClick={() => setMenuOpen(true)} aria-label="メニュー">
        <span /><span /><span />
      </button>

      <main className="main" key={route.path}>
        <Page />
        <PageNav routes={routes} current={route.path} />
        <footer className="footer">
          Web Study — HTML から API・データベースまで、ブラウザの中だけで学べる教材です 🧭
        </footer>
      </main>
      <TeacherMode />
    </div>
    </TeacherContext.Provider>
    </ReleaseContext.Provider>
    </ProgressContext.Provider>
  )
}
