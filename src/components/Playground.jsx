import { useEffect, useId, useRef, useState } from 'react'
import Editor from './Editor.jsx'
import { mockFetchHandler } from '../lib/mockApi.js'

const FILES = {
  html: { name: 'index.html', lang: 'html' },
  css: { name: 'style.css', lang: 'css' },
  js: { name: 'script.js', lang: 'js' },
}

// プレビューの中の console.log を、親（このアプリ）に知らせるためのスクリプト
const bridge = (id) => `<script>(function(){
  var post = function(level, args){
    try {
      parent.postMessage({ __pg: ${JSON.stringify(id)}, level: level, text: Array.prototype.map.call(args, function(a){
        if (typeof a === 'string') return a;
        if (a instanceof Element) return '<' + a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + '>';
        try { return JSON.stringify(a) } catch(e) { return String(a) }
      }).join(' ') }, '*');
    } catch(e) {}
  };
  ['log','warn','error'].forEach(function(l){
    var o = console[l];
    console[l] = function(){ post(l, arguments); o.apply(console, arguments); };
  });
  window.addEventListener('error', function(e){ post('error', [e.message]); });
  window.alert = function(m){ post('log', ['[alert] ' + m]); };
  // fetch は本物のネットではなく、このアプリの中のサーバーに届ける
  var seq = 0, waiting = {};
  window.addEventListener('message', function(e){
    var d = e.data;
    if (!d || d.__pgFetchRes !== ${JSON.stringify(id)}) return;
    var r = d.res, cb = waiting[d.seq]; delete waiting[d.seq];
    cb && cb({ ok: r.status >= 200 && r.status < 300, status: r.status, statusText: r.statusText,
      json: function(){ return Promise.resolve().then(function(){ return JSON.parse(r.body) }) },
      text: function(){ return Promise.resolve(r.body) } });
  });
  window.fetch = function(url, opts){
    opts = opts || {};
    return new Promise(function(resolve){
      var n = ++seq; waiting[n] = resolve;
      parent.postMessage({ __pgFetch: ${JSON.stringify(id)}, seq: n, url: String(url), opts: { method: (opts.method || 'GET').toUpperCase(), body: opts.body == null ? null : opts.body } }, '*');
    });
  };
})();<\/script>`

/**
 * HTML / CSS / JS を書き換えて、右側のブラウザで即プレビューできる遊び場
 * - files: 表示するタブ（例 ['html','css']）
 * - onFrameLoad({ win, doc, code }): プレビューが読み込まれるたびに呼ばれる（判定に使う）
 * - frameRef: プレビューの iframe を親から触りたいとき用
 */
export default function Playground({
  initial,
  files = ['html', 'css', 'js'],
  onFrameLoad,
  frameRef,
  onCodeChange,
  height = 320,
  url = 'localhost/index.html',
  showConsole = true,
  editorMinHeight = 300,
}) {
  const id = useId()
  const [code, setCode] = useState({ html: '', css: '', js: '', ...initial })
  const [tab, setTab] = useState(files[0])
  const [doc, setDoc] = useState('')
  const [logs, setLogs] = useState([])
  const localFrame = useRef(null)
  const frame = frameRef || localFrame

  // 打つたびに再読み込みすると重いので、手を止めて 0.4 秒後に反映
  useEffect(() => {
    const t = setTimeout(() => {
      setLogs([])
      setDoc(`<!doctype html><html lang="ja"><head><meta charset="utf-8">${bridge(id)}<style>body{font-family:system-ui,-apple-system,'Hiragino Sans',sans-serif;}${code.css}</style></head><body>${code.html}<script>${code.js}\n<\/script></body></html>`)
    }, 400)
    onCodeChange?.(code)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, id])

  useEffect(() => {
    const onMsg = async (e) => {
      if (e.data?.__pgFetch === id) {
        const { seq, url, opts } = e.data
        setLogs((l) => [...l.slice(-40), { level: 'net', text: `📡 ${opts.method} ${url}` }])
        const res = await mockFetchHandler(url, opts)
        frame.current?.contentWindow?.postMessage({ __pgFetchRes: id, seq, res }, '*')
        return
      }
      if (e.data?.__pg !== id) return
      setLogs((l) => [...l.slice(-40), { level: e.data.level, text: e.data.text }])
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [id, frame])

  const onLoad = () => {
    const win = frame.current?.contentWindow
    const d = frame.current?.contentDocument
    if (win && d) onFrameLoad?.({ win, doc: d, code })
  }

  return (
    <div className="pg">
      <div className="pg__editor">
        <div className="tabs">
          {files.map((k) => (
            <button key={k} className={`tabs__btn ${tab === k ? 'is-active' : ''}`} onClick={() => setTab(k)}>
              {FILES[k].name}
            </button>
          ))}
        </div>
        <Editor
          key={tab}
          value={code[tab]}
          onChange={(v) => setCode((c) => ({ ...c, [tab]: v }))}
          lang={FILES[tab].lang}
          filename={`${FILES[tab].name}（直接書き換えられます）`}
          minHeight={editorMinHeight}
          actions={
            <button className="code__copy" onClick={() => setCode((c) => ({ ...c, [tab]: initial[tab] ?? '' }))}>
              元に戻す
            </button>
          }
        />
      </div>
      <div className="pg__preview">
        <div className="browser">
          <div className="browser__bar">
            <span className="code__dots"><i /><i /><i /></span>
            <span className="browser__url">🔒 {url}</span>
          </div>
          <iframe ref={frame} className="pg__frame" style={{ height }} title="プレビュー" srcDoc={doc} onLoad={onLoad} />
        </div>
        {showConsole && files.includes('js') && (
          <div className="console console--mini">
            <div className="console__head">🖥 コンソール <small>console.log の出力がここに出ます</small></div>
            <div className="console__body">
              {logs.length === 0 && <div className="console__empty">（まだ出力はありません）</div>}
              {logs.map((l, i) => (
                <div key={i} className={`console__line console__line--${l.level}`}>{l.text}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
