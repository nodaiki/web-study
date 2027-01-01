// サイドバーに並ぶページの一覧
// checkpoint: true のページは、チェックポイントをクリアすると進捗に数えられる
// group: サイドバーの見出し（同じ group が続く間は 1 回だけ表示）
import Home from './pages/Home.jsx'
import WebBasics from './pages/WebBasics.jsx'
import Html from './pages/Html.jsx'
import Css from './pages/Css.jsx'
import JsBasics from './pages/JsBasics.jsx'
import Dom from './pages/Dom.jsx'
import Fetch from './pages/Fetch.jsx'
import Api from './pages/Api.jsx'
import Database from './pages/Database.jsx'
import FullStack from './pages/FullStack.jsx'
import Final from './pages/Final.jsx'
import Glossary from './pages/Glossary.jsx'

export const routes = [
  { path: '/', num: '00', label: 'はじめに', sub: 'Getting Started', component: Home, checkpoint: true, group: 'START' },
  { path: '/web', num: '01', label: 'Webのしくみ', sub: 'How the Web Works', component: WebBasics, checkpoint: true, group: 'START' },
  { path: '/html', num: '02', label: 'HTML — 骨組み', sub: 'HTML Basics', component: Html, checkpoint: true, group: 'FRONTEND' },
  { path: '/css', num: '03', label: 'CSS — 見た目', sub: 'CSS Basics', component: Css, checkpoint: true, group: 'FRONTEND' },
  { path: '/js', num: '04', label: 'JavaScript 入門', sub: 'JS Basics', component: JsBasics, checkpoint: true, group: 'FRONTEND' },
  { path: '/dom', num: '05', label: 'DOM とイベント', sub: 'DOM & Events', component: Dom, checkpoint: true, group: 'FRONTEND' },
  { path: '/fetch', num: '06', label: 'データを取りに行く', sub: 'JSON & fetch', component: Fetch, checkpoint: true, group: 'FRONTEND' },
  { path: '/api', num: '07', label: 'バックエンドと API', sub: 'Backend & API', component: Api, checkpoint: true, group: 'BACKEND' },
  { path: '/db', num: '08', label: 'データベースと SQL', sub: 'Database & SQL', component: Database, checkpoint: true, group: 'BACKEND' },
  { path: '/fullstack', num: '09', label: '全部つなげる', sub: 'Full Stack', component: FullStack, checkpoint: true, group: 'GOAL' },
  { path: '/final', num: '10', label: '最終課題', sub: 'Final Mission', component: Final, checkpoint: true, group: 'GOAL' },
  { path: '/glossary', num: '11', label: '用語集', sub: 'Glossary', component: Glossary, group: 'GOAL' },
]
