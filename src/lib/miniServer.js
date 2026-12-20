// 学習者が書いた「Express 風」のサーバーコードを、ブラウザの中で動かす仕組み
// 本物の Express（Node.js のライブラリ）とほぼ同じ書き方ができます：
//   const express = require('express')
//   const app = express()
//   app.get('/hello', (req, res) => { res.json({ message: 'hi' }) })
//   app.listen(3000)

import { statusText } from './mockApi.js'

const WORKER_SRC = `
const send = (m) => postMessage(m)
const fmt = (v) => typeof v === 'string' ? v : (() => { try { return JSON.stringify(v) } catch { return String(v) } })()
self.console = {
  log: (...a) => send({ type: 'log', level: 'log', text: a.map(fmt).join(' ') }),
  error: (...a) => send({ type: 'log', level: 'error', text: a.map(fmt).join(' ') }),
  warn: (...a) => send({ type: 'log', level: 'warn', text: a.map(fmt).join(' ') }),
}
console.info = console.log

const routes = []
let listening = null

function compile(path) {
  const keys = []
  const re = new RegExp('^' + path.replace(/\\/+$/, '').replace(/:([A-Za-z_]\\w*)/g, (_, k) => { keys.push(k); return '([^/]+)' }) + '/?$')
  return { re, keys }
}

function express() {
  const add = (method) => (path, handler) => {
    if (typeof path !== 'string' || typeof handler !== 'function') throw new Error('app.' + method.toLowerCase() + '(パス, (req, res) => { ... }) の形で書いてください')
    routes.push({ method, path, handler, ...compile(path) })
  }
  return {
    get: add('GET'), post: add('POST'), put: add('PUT'), patch: add('PATCH'), delete: add('DELETE'),
    use: () => {},
    listen: (port, cb) => { listening = port || 3000; if (cb) cb() },
  }
}
express.json = () => () => {}

self.require = (name) => {
  if (name === 'express') return express
  throw new Error("require('" + name + "') はこの練習環境では使えません（使えるのは express だけ）")
}

onmessage = async (e) => {
  const m = e.data
  if (m.type === 'init') {
    try {
      new Function(m.code)()
      send({ type: 'ready', port: listening, routes: routes.map((r) => ({ method: r.method, path: r.path })) })
    } catch (err) {
      send({ type: 'init-error', text: err.name + ': ' + err.message })
    }
    return
  }
  if (m.type === 'request') {
    const { id, req } = m
    let done = false
    let code = 200
    const headers = {}
    const reply = (body, type) => {
      if (done) return
      done = true
      headers['content-type'] = type
      send({ type: 'response', id, res: { status: code, headers, body } })
    }
    const res = {
      status(n) { code = n; return res },
      json(obj) { reply(obj === undefined ? '' : JSON.stringify(obj, null, 2), 'application/json; charset=utf-8') },
      send(text) {
        if (text !== null && typeof text === 'object') return res.json(text)
        reply(text === undefined ? '' : String(text), 'text/html; charset=utf-8')
      },
      sendStatus(n) { code = n; reply('', 'text/plain') },
      end() { reply('', 'text/plain') },
    }
    const path = req.path.replace(/\\/+$/, '') || '/'
    const route = routes.find((r) => r.method === req.method && r.re.test(path))
    if (!route) {
      const other = routes.some((r) => r.re.test(path))
      code = other ? 405 : 404
      return reply(JSON.stringify({ error: other ? req.method + ' ' + path + ' に対応する処理がありません' : path + ' に対応するルートがありません' }, null, 2), 'application/json; charset=utf-8')
    }
    const match = path.match(route.re)
    const params = {}
    route.keys.forEach((k, i) => { params[k] = decodeURIComponent(match[i + 1]) })
    try {
      await route.handler({ method: req.method, path, params, query: req.query, body: req.body, headers: req.headers || {} }, res)
    } catch (err) {
      console.error('💥 ' + err.name + ': ' + err.message)
      code = 500
      reply(JSON.stringify({ error: 'サーバー内部でエラーが発生しました' }, null, 2), 'application/json; charset=utf-8')
    }
  }
}
`

let workerUrl = null
const getWorkerUrl = () => {
  if (!workerUrl) workerUrl = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }))
  return workerUrl
}

/** ブラウザ内で動く小さなサーバー。start → request → stop */
export class MiniServer {
  constructor({ onLog } = {}) {
    this.onLog = onLog || (() => {})
    this.worker = null
    this.seq = 0
    this.waiting = new Map()
  }

  start(code) {
    this.stop()
    return new Promise((resolve) => {
      const worker = new Worker(getWorkerUrl())
      this.worker = worker
      const timer = setTimeout(() => {
        this.stop()
        resolve({ ok: false, error: '⏱ 起動に時間がかかりすぎたので止めました（無限ループになっていませんか？）' })
      }, 2000)
      worker.onmessage = (e) => {
        const m = e.data
        if (m.type === 'log') this.onLog(m)
        else if (m.type === 'ready') { clearTimeout(timer); resolve({ ok: true, routes: m.routes, port: m.port }) }
        else if (m.type === 'init-error') { clearTimeout(timer); this.stop(); resolve({ ok: false, error: m.text }) }
        else if (m.type === 'response') {
          const w = this.waiting.get(m.id)
          if (w) { this.waiting.delete(m.id); clearTimeout(w.timer); w.resolve(m.res) }
        }
      }
      worker.onerror = (e) => {
        e.preventDefault()
        clearTimeout(timer)
        this.stop()
        resolve({ ok: false, error: e.message })
      }
      worker.postMessage({ type: 'init', code })
    })
  }

  get running() { return !!this.worker }

  /** fetch と同じ形 (url, { method, body }) でリクエストを送る */
  request(urlStr, { method = 'GET', body = null, headers = {} } = {}) {
    const withText = (res) => ({ ...res, statusText: statusText(res.status) })
    if (!this.worker) {
      return Promise.resolve(withText({ status: 503, headers: { 'content-type': 'text/plain' }, body: 'サーバーが起動していません（▶ サーバー起動 を押してね）' }))
    }
    const url = new URL(urlStr, 'http://localhost:3000')
    let parsed = null
    if (body != null && body !== '') {
      try { parsed = typeof body === 'string' ? JSON.parse(body) : body } catch {
        return Promise.resolve(withText({ status: 400, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'body が正しい JSON ではありません' }) }))
      }
    }
    const id = ++this.seq
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.waiting.delete(id)
        this.onLog({ level: 'error', text: `⏱ ${method} ${url.pathname} — 2秒たってもレスポンスが返りませんでした（res.json() を呼び忘れていませんか？）` })
        resolve(withText({ status: 504, headers: { 'content-type': 'text/plain' }, body: 'タイムアウト：サーバーからレスポンスが返ってきませんでした' }))
      }, 2000)
      this.waiting.set(id, { resolve: (res) => resolve(withText(res)), timer })
      this.worker.postMessage({
        type: 'request',
        id,
        req: { method, path: url.pathname, query: Object.fromEntries(url.searchParams), body: parsed, headers },
      })
    })
  }

  stop() {
    if (this.worker) this.worker.terminate()
    this.worker = null
    for (const w of this.waiting.values()) clearTimeout(w.timer)
    this.waiting.clear()
  }
}
