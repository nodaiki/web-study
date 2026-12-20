// ブラウザの中で「学習者が書いた JavaScript」を安全に動かすための仕組み
// - Web Worker（画面とは別の作業スレッド）で実行するので、無限ループでも画面は固まらない
// - 一定時間で終わらなければ強制終了する
// - console.log の出力を集めて返す
// - fetch は本物のネットではなく、アプリ内の「なんちゃってサーバー」に届く

const WORKER_SRC = `
const send = (m) => postMessage(m)
let testing = false

function fmt(v, depth = 0) {
  if (typeof v === 'string') return depth === 0 ? v : JSON.stringify(v)
  if (typeof v === 'function') return '[関数 ' + (v.name || '名前なし') + ']'
  if (v === undefined) return 'undefined'
  if (typeof v === 'number' || typeof v === 'boolean' || v === null) return String(v)
  if (v instanceof Error) return v.name + ': ' + v.message
  if (v instanceof Promise) return 'Promise { <まだ結果が出ていない> }'
  try { return JSON.stringify(v, null, 2) } catch { return String(v) }
}

const out = (level) => (...args) => {
  if (testing) return
  send({ type: 'log', level, text: args.map((a) => fmt(a)).join(' ') })
}
self.console = { log: out('log'), info: out('log'), warn: out('warn'), error: out('error'), table: out('log') }

// タイマーと fetch の「まだ終わっていない仕事」を数えて、全部終わるまで待つ
const timers = new Set()
const _setTimeout = self.setTimeout.bind(self)
const _clearTimeout = self.clearTimeout.bind(self)
self.setTimeout = (fn, ms, ...rest) => {
  const id = _setTimeout(() => { timers.delete(id); fn(...rest) }, ms)
  timers.add(id)
  return id
}
self.clearTimeout = (id) => { timers.delete(id); _clearTimeout(id) }
self.setInterval = () => { throw new Error('この練習環境では setInterval は使えません') }

let fetchSeq = 0
const pending = new Map()
self.fetch = (url, opts = {}) => new Promise((resolve) => {
  const id = ++fetchSeq
  pending.set(id, resolve)
  send({ type: 'fetch', id, url: String(url), opts: { method: (opts.method || 'GET').toUpperCase(), headers: opts.headers || {}, body: opts.body ?? null } })
})

self.addEventListener('unhandledrejection', (e) => {
  e.preventDefault()
  send({ type: 'error', text: fmt(e.reason) })
})

const idle = () => new Promise((resolve) => {
  const check = () => (pending.size === 0 && timers.size === 0 ? _setTimeout(resolve, 30) : _setTimeout(check, 30))
  check()
})

onmessage = async (e) => {
  const m = e.data
  if (m.type === 'fetch-res') {
    const r = m.res
    const resolve = pending.get(m.id)
    pending.delete(m.id)
    resolve({
      ok: r.status >= 200 && r.status < 300,
      status: r.status,
      statusText: r.statusText,
      headers: { get: (k) => r.headers[String(k).toLowerCase()] ?? null },
      json: async () => JSON.parse(r.body),
      text: async () => r.body,
    })
    return
  }
  if (m.type === 'run') {
    const AsyncFunction = (async () => {}).constructor
    let result
    try {
      const fn = new AsyncFunction(m.code + '\\n;' + (m.tests ? '\\nreturn await (async () => {\\n' + m.tests + '\\n})()' : ''))
      const p = fn.call(undefined)
      // テスト中の console.log は表示しない（テストは学習者のコードの後に動く）
      result = await p
    } catch (err) {
      send({ type: 'error', text: fmt(err) })
    }
    await idle()
    send({ type: 'done', result })
  }
}

// テストコード側から「ここからはテスト」と切り替えるための関数
self.__startTesting = () => { testing = true }
`

let workerUrl = null
const getWorkerUrl = () => {
  if (!workerUrl) workerUrl = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }))
  return workerUrl
}

/**
 * code を Worker で実行する
 * - tests: 学習者のコードの「後ろ」に続けて実行される文字列。return した値が result になる
 * - onFetch: (url, opts) => Promise<{status, statusText, headers, body}>
 */
export function runJs(code, { tests = '', timeout = 4000, onFetch } = {}) {
  return new Promise((resolve) => {
    const worker = new Worker(getWorkerUrl())
    const logs = []
    let error = null
    let finished = false

    const finish = (extra = {}) => {
      if (finished) return
      finished = true
      clearTimeout(timer)
      worker.terminate()
      resolve({ logs, error, ...extra })
    }

    const timer = setTimeout(() => {
      error = `⏱ ${timeout / 1000}秒たっても終わらなかったので止めました。無限ループになっていませんか？`
      finish({ timedOut: true })
    }, timeout)

    worker.onmessage = async (e) => {
      const m = e.data
      if (m.type === 'log') logs.push({ level: m.level, text: m.text })
      else if (m.type === 'error') {
        error = m.text
      } else if (m.type === 'fetch') {
        let res
        try {
          res = onFetch
            ? await onFetch(m.url, m.opts)
            : { status: 0, statusText: 'Network Error', headers: {}, body: '' }
        } catch (err) {
          res = { status: 500, statusText: 'Internal Server Error', headers: {}, body: JSON.stringify({ error: String(err) }) }
        }
        if (!finished) worker.postMessage({ type: 'fetch-res', id: m.id, res })
      } else if (m.type === 'done') finish({ result: m.result })
    }
    worker.onerror = (e) => {
      e.preventDefault()
      error = e.message
      finish()
    }
    worker.postMessage({ type: 'run', code, tests: tests ? `__startTesting();\n${tests}` : '' })
  })
}
