// 最終課題の提出 API、最終課題の公開状態の API と、先生用の管理 API
import { isValidId, normalizeId, verifyCode } from '../src/lib/completionCode.js'
import { COMMENT_MAX, cleanComment, commentLength } from '../src/lib/comment.js'

const COOKIE = 'admin_session'
const SESSION_SECONDS = 8 * 60 * 60
const encoder = new TextEncoder()

// 受け取る本文の大きさの上限（バイト）
const BODY_LIMIT = 1000
// 提出は感想が付く。500 文字がすべて \uXXXX の形（1 文字 6 バイト）でも通る大きさ
const SUBMIT_BODY_LIMIT = 4000

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })
const fail = (status, error) => json({ ok: false, error }, status)

// JSON の本文を読む（大きすぎる・形がおかしいときは null）
async function readJson(request, limit = BODY_LIMIT) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return null
  if (Number(request.headers.get('content-length')) > limit) return null
  const text = await request.text()
  if (encoder.encode(text).length > limit) return null
  try {
    const data = JSON.parse(text)
    return data && typeof data === 'object' ? data : null
  } catch {
    return null
  }
}

// 制限の設定がないときは、通さない
async function allowed(limiter, request) {
  if (!limiter) return false
  const { success } = await limiter.limit({ key: request.headers.get('cf-connecting-ip') || 'local' })
  return success
}

/* ───────── 認証 ───────── */
const sha256 = (text) => crypto.subtle.digest('SHA-256', encoder.encode(text))

// 長さをそろえてから、一定時間で比べる
async function safeEqual(a, b) {
  const [x, y] = await Promise.all([sha256(a), sha256(b)])
  return crypto.subtle.timingSafeEqual(x, y)
}

async function sign(secret, message) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(message))
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/api/admin; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`

async function loggedIn(request, env) {
  if (!env.ADMIN_PASSWORD) return false
  const value = request.headers.get('cookie')?.match(/(?:^|;\s*)admin_session=([^;]*)/)?.[1]
  const [expires, mac] = (value || '').split('.')
  if (!mac || !(Number(expires) > Date.now())) return false
  return safeEqual(mac, await sign(env.ADMIN_PASSWORD, `session:${expires}`))
}

async function login(request, env) {
  if (!env.ADMIN_PASSWORD) return fail(503, 'パスワードが設定されていないため、ログインできません（secret の ADMIN_PASSWORD を設定してください）')
  if (!(await allowed(env.LOGIN_LIMITER, request))) return fail(429, '試した回数が多すぎます。1分ほど待ってください')
  const body = await readJson(request)
  if (typeof body?.password !== 'string' || !(await safeEqual(body.password, env.ADMIN_PASSWORD))) {
    await new Promise((r) => setTimeout(r, 1000))
    return fail(401, 'パスワードが違います')
  }
  const expires = Date.now() + SESSION_SECONDS * 1000
  const value = `${expires}.${await sign(env.ADMIN_PASSWORD, `session:${expires}`)}`
  return json({ ok: true }, 200, { 'set-cookie': cookie(value, SESSION_SECONDS) })
}

/* ───────── 最終課題の公開状態 ───────── */
// 行がないときはロック
async function finalOpen(env) {
  const row = await env.DB.prepare('SELECT is_open FROM final_release WHERE id = 1').first()
  return row?.is_open === 1
}

async function setFinalRelease(request, env) {
  const body = await readJson(request)
  if (typeof body?.open !== 'boolean') return fail(400, '指定の形が正しくありません')
  await env.DB.prepare(
    `INSERT INTO final_release (id, is_open) VALUES (1, ?)
     ON CONFLICT (id) DO UPDATE SET is_open = excluded.is_open, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')`,
  )
    .bind(body.open ? 1 : 0)
    .run()
  return json({ ok: true, open: body.open })
}

/* ───────── 提出（生徒用） ───────── */
async function submit(request, env) {
  if (!(await allowed(env.SUBMIT_LIMITER, request))) return fail(429, '混み合っています。少し待ってから、もう一度送ってください')
  if (Number(request.headers.get('content-length')) > SUBMIT_BODY_LIMIT) {
    return fail(413, `送る内容が大きすぎます。感想は ${COMMENT_MAX} 文字以内にしてください`)
  }
  const body = await readJson(request, SUBMIT_BODY_LIMIT)
  const { studentId, code, comment = '' } = body || {}
  if (typeof studentId !== 'string' || typeof code !== 'string' || studentId.length > 40 || code.length > 40 || !isValidId(studentId)) {
    return fail(400, '番号かコードの形が正しくありません')
  }
  const checked = verifyCode(studentId, code)
  if (!checked.ok) return fail(400, checked.reason)
  if (typeof comment !== 'string') return fail(400, '感想の形が正しくありません')
  if (commentLength(comment) > COMMENT_MAX) return fail(400, `感想は ${COMMENT_MAX} 文字以内にしてください`)
  if (!(await finalOpen(env))) {
    return fail(403, '最終課題は今ロックされています。先生が公開してから、もう一度提出してください')
  }
  // 再送では行を増やさず、感想だけを更新する。空の感想では、保存済みのものを消さない（提出日時は最初のまま）
  await env.DB.prepare(
    `INSERT INTO submissions (student_id, code, comment) VALUES (?, ?, ?)
     ON CONFLICT (student_id, code) DO UPDATE SET comment = excluded.comment WHERE excluded.comment <> ''`,
  )
    .bind(normalizeId(studentId), checked.code, cleanComment(comment))
    .run()
  // ほかの人の提出がわかる情報は返さない
  return json({ ok: true })
}

/* ───────── コードの確認と手動登録（先生用） ───────── */
const findSubmission = (env, studentId, code) =>
  env.DB.prepare('SELECT submitted_at, manual FROM submissions WHERE student_id = ? AND code = ?').bind(studentId, code).first()

// 画面から来た番号とコードを調べる（ここでも verifyCode を通す）
function readPair(body) {
  const { studentId, code } = body || {}
  if (typeof studentId !== 'string' || typeof code !== 'string' || studentId.length > 100 || code.length > 100) return null
  return { ...verifyCode(studentId, code), studentId: normalizeId(studentId) }
}

// 確認だけで、データは変えない
async function checkCode(request, env) {
  const pair = readPair(await readJson(request))
  if (!pair) return fail(400, '番号かコードが長すぎるか、指定の形が正しくありません')
  if (!pair.ok) return json({ ok: true, result: pair.kind })
  const { studentId, code, random } = pair
  const registered = await findSubmission(env, studentId, code)
  const sameId = await env.DB.prepare('SELECT code FROM submissions WHERE student_id = ? AND code <> ? ORDER BY id').bind(studentId, code).all()
  const sameRandom = await env.DB.prepare('SELECT student_id, code FROM submissions WHERE substr(code, 4, 8) = ? AND student_id <> ? ORDER BY id').bind(random, studentId).all()
  return json({
    ok: true,
    result: 'ok',
    studentId,
    code,
    registered: registered ? { submittedAt: registered.submitted_at, manual: registered.manual === 1 } : null,
    sameId: sameId.results.map((r) => r.code),
    sameRandom: sameRandom.results.map((r) => ({ studentId: r.student_id, code: r.code })),
  })
}

// 最終課題がロック中でも登録できる。登録済みなら、行も感想も変えない
async function addManually(request, env) {
  const body = await readJson(request, SUBMIT_BODY_LIMIT)
  const pair = readPair(body)
  if (!pair) return fail(400, '送る内容の形が正しくありません')
  if (!pair.ok) return fail(400, pair.reason)
  const { comment = '' } = body
  if (typeof comment !== 'string') return fail(400, '感想の形が正しくありません')
  if (commentLength(comment) > COMMENT_MAX) return fail(400, `感想は ${COMMENT_MAX} 文字以内にしてください`)
  const { meta } = await env.DB.prepare(
    'INSERT INTO submissions (student_id, code, comment, manual) VALUES (?, ?, ?, 1) ON CONFLICT (student_id, code) DO NOTHING',
  )
    .bind(pair.studentId, pair.code, cleanComment(comment))
    .run()
  return json({ ok: true, added: meta.changes > 0, studentId: pair.studentId })
}

/* ───────── 一覧・書き出し（先生用） ───────── */
// 同じ番号の提出が2件以上／同じ乱数（コードの中央8文字）が違う番号で出ている、に印を付ける
async function listSubmissions(env) {
  const { results } = await env.DB.prepare(
    `SELECT id, student_id, code, submitted_at, comment, manual,
       COUNT(*) OVER (PARTITION BY student_id) > 1 AS dup_id,
       MIN(student_id) OVER (PARTITION BY substr(code, 4, 8))
         <> MAX(student_id) OVER (PARTITION BY substr(code, 4, 8)) AS dup_code
     FROM submissions ORDER BY submitted_at DESC, id DESC`,
  ).all()
  return results.map((r) => ({
    id: r.id,
    studentId: r.student_id,
    code: r.code,
    submittedAt: r.submitted_at,
    comment: r.comment,
    manual: r.manual === 1,
    flags: [r.dup_id && '番号が重複', r.dup_code && '同じコードが別の番号'].filter(Boolean),
  }))
}

// 表計算ソフトで数式として実行されないようにしてから、"..." で囲む
function csvCell(value) {
  let text = String(value)
  if (/^[=+\-@\t\r\n＝＋－＠]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

async function exportCsv(env) {
  const jst = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', dateStyle: 'short', timeStyle: 'medium' })
  const rows = (await listSubmissions(env)).map((s) => [s.studentId, s.code, jst.format(new Date(s.submittedAt)), s.flags.join(' / '), s.comment, s.manual ? '先生が追加' : ''])
  const csv = [['番号', '完了コード', '提出日時（日本時間）', '重複', '感想', '登録'], ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')
  // 先頭の BOM は、Excel で文字化けしないため
  return new Response(`\uFEFF${csv}\r\n`, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="submissions.csv"',
      'cache-control': 'no-store',
    },
  })
}

async function admin(request, env, url) {
  const path = url.pathname.slice('/api/admin/'.length)
  const method = request.method
  // 別のサイトから送られた変更の要求は受け付けない
  const origin = request.headers.get('origin')
  if (method !== 'GET' && origin && origin !== url.origin) return fail(403, '許可されていない送信元です')

  if (path === 'login' && method === 'POST') return login(request, env)

  // ここから下は、すべてログインが必要
  if (!(await loggedIn(request, env))) return fail(401, 'ログインしてください')

  // 先生用テストモードが、再読み込みのあとにログイン中かを確かめる
  if (path === 'session' && method === 'GET') return json({ ok: true })
  if (path === 'logout' && method === 'POST') return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) })
  if (path === 'submissions' && method === 'GET') return json({ ok: true, submissions: await listSubmissions(env) })
  if (path === 'export.csv' && method === 'GET') return exportCsv(env)
  if (path === 'final-release' && method === 'GET') return json({ ok: true, open: await finalOpen(env) })
  if (path === 'final-release' && method === 'POST') return setFinalRelease(request, env)
  if (path === 'check' && method === 'POST') return checkCode(request, env)
  if (path === 'manual' && method === 'POST') return addManually(request, env)
  const target = path.match(/^submissions\/(\d{1,12})$/)
  if (target && method === 'DELETE') {
    const { meta } = await env.DB.prepare('DELETE FROM submissions WHERE id = ?').bind(Number(target[1])).run()
    return meta.changes ? json({ ok: true }) : fail(404, 'その提出はありません')
  }
  return fail(404, 'ありません')
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    try {
      if (url.pathname === '/api/submissions') {
        return request.method === 'POST' ? await submit(request, env) : fail(405, 'POST で送ってください')
      }
      // ログイン不要。返すのは最終課題が公開中かどうかだけ
      if (url.pathname === '/api/final-release') {
        return request.method === 'GET' ? json({ ok: true, open: await finalOpen(env) }) : fail(405, 'GET で送ってください')
      }
      if (url.pathname.startsWith('/api/admin/')) return await admin(request, env, url)
      return fail(404, 'ありません')
    } catch (err) {
      console.error(err)
      return fail(500, 'サーバーでエラーが起きました')
    }
  },
}
