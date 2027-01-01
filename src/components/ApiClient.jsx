import { useState } from 'react'
import CodeBlock from './CodeBlock.jsx'
import { useNoPaste } from '../lib/noPaste.js'

const METHODS = ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']
const HAS_BODY = (m) => m === 'POST' || m === 'PATCH' || m === 'PUT'

export const statusClass = (s) => (s >= 500 ? 'is-5xx' : s >= 400 ? 'is-4xx' : s >= 300 ? 'is-3xx' : 'is-2xx')

/**
 * Postman のような「API を叩いてみる」道具
 * - send(url, { method, body }) => Promise<{ status, statusText, headers, body }>
 * - presets: [{ label, method, url, body }]
 */
export default function ApiClient({ send, presets = [], initial = {}, host = 'localhost:3000', onResponse }) {
  const [method, setMethod] = useState(initial.method || 'GET')
  const [url, setUrl] = useState(initial.url || '/api/users')
  const [body, setBody] = useState(initial.body || '{\n  "title": "牛乳を買う"\n}')
  const [res, setRes] = useState(null)
  const [sent, setSent] = useState(null)
  const [view, setView] = useState('pretty')
  const [loading, setLoading] = useState(false)
  const noPaste = useNoPaste()

  const go = async (m = method, u = url, b = body) => {
    setLoading(true)
    const t0 = performance.now()
    const req = { method: m, url: u, body: HAS_BODY(m) ? b : null }
    const r = await send(u, { method: m, body: req.body, headers: { 'content-type': 'application/json' } })
    const ms = Math.round(performance.now() - t0)
    setSent(req)
    setRes({ ...r, ms })
    setLoading(false)
    onResponse?.({ req, res: r })
  }

  const usePreset = (p) => {
    setMethod(p.method)
    setUrl(p.url)
    if (p.body) setBody(p.body)
    go(p.method, p.url, p.body ?? body)
  }

  const path = (() => { try { const x = new URL(sent?.url || '/', 'http://' + host); return x.pathname + x.search } catch { return sent?.url } })()
  const rawReq = sent
    ? `${sent.method} ${path} HTTP/1.1\nHost: ${host}\n${sent.body ? `Content-Type: application/json\n\n${sent.body}` : ''}`
    : ''
  const rawRes = res
    ? `HTTP/1.1 ${res.status} ${res.statusText}\n${Object.entries(res.headers || {}).map(([k, v]) => `${k.replace(/(^|-)\w/g, (c) => c.toUpperCase())}: ${v}`).join('\n')}\n\n${res.body}`
    : ''

  return (
    <div className="apic">
      {presets.length > 0 && (
        <div className="preset-row">
          <span className="muted">試す：</span>
          {presets.map((p) => (
            <button key={p.label} className="chip-btn" onClick={() => usePreset(p)}>
              <b className={`m m--${p.method.toLowerCase()}`}>{p.method}</b> {p.label}
            </button>
          ))}
        </div>
      )}
      <div className="apic__bar">
        <select value={method} onChange={(e) => setMethod(e.target.value)} className={`m m--${method.toLowerCase()}`}>
          {METHODS.map((m) => <option key={m}>{m}</option>)}
        </select>
        <span className="apic__host">http://{host}</span>
        <input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} spellCheck={false} />
        <button className="run-btn run-btn--lg" onClick={() => go()} disabled={loading}>
          {loading ? '送信中…' : '送信 ➜'}
        </button>
      </div>
      {HAS_BODY(method) && (
        <label className="apic__body">
          <span>リクエストの本文（body）— JSON で書きます</span>
          <textarea ref={noPaste.ref} value={body} onChange={(e) => setBody(e.target.value)} spellCheck={false} rows={4} />
          {noPaste.notice && <span className="no-paste" role="status">{noPaste.notice}</span>}
        </label>
      )}

      <div className="apic__res">
        {!res && <div className="console__empty">「送信 ➜」を押すと、サーバーからの返事（レスポンス）がここに表示されます</div>}
        {res && (
          <>
            <div className="apic__meta">
              <span className={`status ${statusClass(res.status)}`}>{res.status} {res.statusText}</span>
              <span className="muted">⏱ {res.ms} ms</span>
              <div className="seg seg--sm">
                <button className={view === 'pretty' ? 'is-active' : ''} onClick={() => setView('pretty')}>レスポンス</button>
                <button className={view === 'raw' ? 'is-active' : ''} onClick={() => setView('raw')}>生の HTTP を見る</button>
              </div>
            </div>
            {view === 'pretty' ? (
              res.body ? (
                <CodeBlock code={res.body} lang={/json/.test(res.headers?.['content-type'] || '') ? 'json' : 'html'} filename="レスポンスの本文（body）" compact />
              ) : (
                <div className="console__empty">（本文なし — {res.status === 204 ? '204 は「成功したけど返すものはない」という意味' : '空っぽ'}）</div>
              )
            ) : (
              <div className="grid-2 grid-2--top">
                <CodeBlock code={rawReq} lang="http" filename="➜ 送ったリクエスト" compact />
                <CodeBlock code={rawRes} lang="http" filename="⬅ 返ってきたレスポンス" compact />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
