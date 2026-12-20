// ✦ エントリーポイント：index.html から最初に読み込まれるファイル
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles/global.css'
import './styles/web.css'
import './styles/theme-light.css'

// <div id="root"> を探して、その中に <App /> を描画する
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
