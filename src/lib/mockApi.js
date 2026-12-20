// アプリの中だけで動く「なんちゃって Web API サーバー」
// 本物のサーバーのように、リクエスト（method・URL・body）を受け取って
// レスポンス（ステータスコード・ヘッダー・本文）を返します。

const STATUS_TEXT = {
  200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request',
  401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 500: 'Internal Server Error',
}
export const statusText = (code) => STATUS_TEXT[code] || ''

const FORTUNES = [
  { result: '大吉', message: 'コードが一発で動く日。新しいことに挑戦しよう！' },
  { result: '中吉', message: 'エラーは出るけど、すぐ原因が見つかる日。' },
  { result: '小吉', message: 'console.log が今日のラッキーアイテム。' },
  { result: '吉', message: '用語集を1つ読むと良いことがあるかも。' },
  { result: '末吉', message: 'セミコロンより、まずは変数名を見直そう。' },
]

const initialData = () => ({
  users: [
    { id: 1, name: 'さくら', age: 22, city: '東京' },
    { id: 2, name: 'はると', age: 19, city: '大阪' },
    { id: 3, name: 'ゆい', age: 25, city: '福岡' },
  ],
  todos: [
    { id: 1, title: 'HTML を学ぶ', done: true },
    { id: 2, title: 'CSS を学ぶ', done: false },
    { id: 3, title: 'API を作ってみる', done: false },
  ],
  nextTodoId: 4,
})

let data = initialData()
export const resetMockApi = () => { data = initialData() }

const json = (status, body) => ({
  status,
  statusText: statusText(status),
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: body === undefined ? '' : JSON.stringify(body, null, 2),
})

const parseBody = (body) => {
  if (body == null || body === '') return { ok: true, value: null }
  if (typeof body !== 'string') return { ok: true, value: body }
  try { return { ok: true, value: JSON.parse(body) } } catch { return { ok: false } }
}

// 一覧：アプリの中で使えるエンドポイント（API の窓口）
export const ENDPOINTS = [
  { method: 'GET', path: '/api/omikuji', desc: 'おみくじを1回引く' },
  { method: 'GET', path: '/api/users', desc: 'ユーザー一覧を取得' },
  { method: 'GET', path: '/api/users/:id', desc: 'ユーザーを1人取得' },
  { method: 'GET', path: '/api/todos', desc: 'Todo 一覧を取得' },
  { method: 'POST', path: '/api/todos', desc: 'Todo を追加（body: { "title": "..." }）' },
  { method: 'PATCH', path: '/api/todos/:id', desc: 'Todo を更新（body: { "done": true } など）' },
  { method: 'DELETE', path: '/api/todos/:id', desc: 'Todo を削除' },
]

export function handleMockRequest(urlStr, { method = 'GET', body = null } = {}) {
  let url
  try { url = new URL(urlStr, 'http://localhost:3000') } catch { return json(400, { error: 'URL の形が正しくありません' }) }
  const parts = url.pathname.replace(/\/+$/, '').split('/').filter(Boolean) // ['api','todos','1']
  if (parts[0] !== 'api') return json(404, { error: `${url.pathname} は見つかりません（/api/ から始まるURLを使ってね）` })
  const [, resource, idStr] = parts
  const id = idStr !== undefined ? Number(idStr) : null
  const parsed = parseBody(body)
  if (!parsed.ok) return json(400, { error: 'body が正しい JSON ではありません' })
  const input = parsed.value

  if (resource === 'omikuji' && parts.length === 2) {
    if (method !== 'GET') return json(405, { error: 'おみくじは GET で引いてね' })
    return json(200, FORTUNES[Math.floor(Math.random() * FORTUNES.length)])
  }

  if (resource === 'users') {
    if (method !== 'GET') return json(405, { error: 'users は読み取り専用です（GET のみ）' })
    if (id === null) {
      const city = url.searchParams.get('city')
      return json(200, city ? data.users.filter((u) => u.city === city) : data.users)
    }
    const user = data.users.find((u) => u.id === id)
    return user ? json(200, user) : json(404, { error: `id=${idStr} のユーザーはいません` })
  }

  if (resource === 'todos') {
    if (id === null) {
      if (method === 'GET') return json(200, data.todos)
      if (method === 'POST') {
        const title = typeof input?.title === 'string' ? input.title.trim() : ''
        if (!title) return json(400, { error: 'title（文字列）が必要です' })
        const todo = { id: data.nextTodoId++, title, done: false }
        data.todos.push(todo)
        return json(201, todo)
      }
      return json(405, { error: `${method} /api/todos には対応していません` })
    }
    const todo = data.todos.find((t) => t.id === id)
    if (!todo) return json(404, { error: `id=${idStr} の Todo はありません` })
    if (method === 'GET') return json(200, todo)
    if (method === 'PATCH' || method === 'PUT') {
      if (!input || typeof input !== 'object') return json(400, { error: '変更内容を JSON で送ってください' })
      if ('title' in input) todo.title = String(input.title)
      if ('done' in input) todo.done = Boolean(input.done)
      return json(200, todo)
    }
    if (method === 'DELETE') {
      data.todos = data.todos.filter((t) => t.id !== id)
      return json(204)
    }
    return json(405, { error: `${method} には対応していません` })
  }

  return json(404, { error: `${url.pathname} は見つかりません` })
}

// 本物っぽく、少しだけ待ってから返す
export const mockFetchHandler = (url, opts) =>
  new Promise((resolve) => setTimeout(() => resolve(handleMockRequest(url, opts)), 250 + Math.random() * 250))
