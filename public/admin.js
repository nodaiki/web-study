// 先生用ページ。値は必ず textContent で表示する（HTML として解釈させない）
const $ = (id) => document.getElementById(id)
let submissions = []

async function api(path, options) {
  const res = await fetch(`/api/admin/${path}`, options)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || `通信に失敗しました（${res.status}）`), { status: res.status })
  return data
}

function showLogin(message = '') {
  submissions = []
  $('rows').replaceChildren()
  clearCheckForm()
  $('panel').hidden = true
  $('login').hidden = false
  $('message').textContent = message
}

function handle(err) {
  if (err.status === 401) showLogin(err.message)
  else $('message').textContent = err.message
}

const formatDate = (iso) => new Date(iso).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })

function render() {
  const q = $('search').value.normalize('NFKC').trim().toUpperCase()
  const shown = submissions.filter((s) => s.studentId.includes(q))
  $('count').textContent = q ? `${shown.length} / ${submissions.length} 件` : `${submissions.length} 件`
  $('rows').replaceChildren(
    ...shown.map((s) => {
      const tr = document.createElement('tr')
      const cell = (text, className = '') => {
        const td = document.createElement('td')
        td.textContent = text
        td.className = className
        tr.append(td)
        return td
      }
      cell(s.studentId)
      cell(s.code, 'code')
      cell(formatDate(s.submittedAt))
      cell(s.manual ? '先生が追加' : '')
      cell(s.flags.join(' / '), 'flag')
      // 長い感想は、枠の中でスクロールする
      const comment = document.createElement('div')
      comment.className = 'comment'
      comment.textContent = s.comment
      cell('').append(comment)
      const button = document.createElement('button')
      button.textContent = '削除'
      button.onclick = () => remove(s)
      cell('').append(button)
      return tr
    }),
  )
}

let finalOpen = false

function renderFinal(open) {
  finalOpen = open
  $('final-state').textContent = open ? '現在：✅ 公開中' : '現在：🔒 ロック中'
  $('final-toggle').textContent = open ? 'ロックする' : '公開する'
}

async function load() {
  try {
    const [list, release] = await Promise.all([api('submissions'), api('final-release')])
    submissions = list.submissions
    renderFinal(release.open)
    $('login').hidden = true
    $('panel').hidden = false
    $('message').textContent = ''
    render()
  } catch (err) {
    handle(err)
  }
}

async function remove(s) {
  if (!window.confirm(`番号 ${s.studentId} の提出（${s.code}）を削除します。元に戻せません。`)) return
  try {
    await api(`submissions/${s.id}`, { method: 'DELETE' })
    await load()
  } catch (err) {
    handle(err)
  }
}

/* ───────── コードの確認と手動登録 ───────── */
const COMMENT_MAX = 500
// 数え方は src/lib/comment.js と同じ（サーバーでも確かめる）
const commentLength = (text) => [...text.replace(/\r\n?/g, '\n').replaceAll('\u0000', '').trim()].length
const RESULT_TEXT = { mismatch: '❌ 番号とコードが合いません', format: '❌ コードの形が違います', id: '❌ 番号の形が違います' }

let checked = null // 確認できて、追加できる番号とコード
let checkSeq = 0 // 入力が変わったら、古い確認の返事は捨てる

function clearResult() {
  checkSeq++
  checked = null
  $('check-result').replaceChildren()
  $('add-box').hidden = true
  $('add-message').textContent = ''
}

function updateLeft() {
  const left = COMMENT_MAX - commentLength($('add-comment').value)
  $('add-left').textContent = left < 0 ? `${-left} 文字多いので、追加できません` : `あと ${left} 文字`
  $('add').disabled = left < 0
}

function clearCheckForm() {
  clearResult()
  $('check-id').value = ''
  $('check-code').value = ''
  $('add-comment').value = ''
  updateLeft()
}

function line(text, className = '') {
  const p = document.createElement('p')
  p.textContent = text
  p.className = className
  $('check-result').append(p)
}

const post = (path, body) => api(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

$('check').addEventListener('submit', async (e) => {
  e.preventDefault()
  clearResult()
  const seq = checkSeq
  const pair = { studentId: $('check-id').value, code: $('check-code').value }
  try {
    const data = await post('check', pair)
    if (seq !== checkSeq) return
    if (data.result !== 'ok') return line(RESULT_TEXT[data.result], 'flag')
    line(`✅ 正しい組み合わせです（番号 ${data.studentId} ／ ${data.code}）`)
    const r = data.registered
    line(r ? `登録済みです（提出日時：${formatDate(r.submittedAt)}${r.manual ? '、先生が追加' : ''}）` : 'まだ登録されていません')
    if (data.sameId.length) line(`⚠️ 同じ番号で、別のコードが登録されています：${data.sameId.join('、')}`, 'flag')
    for (const o of data.sameRandom) line(`⚠️ 同じ乱数のコードが、別の番号で登録されています：番号 ${o.studentId}（${o.code}）`, 'flag')
    if (!r) {
      checked = pair
      $('add-box').hidden = false
      updateLeft()
    }
  } catch (err) {
    if (seq === checkSeq) handle(err)
  }
})
for (const id of ['check-id', 'check-code']) $(id).addEventListener('input', clearResult)
$('add-comment').addEventListener('input', updateLeft)
$('add').addEventListener('click', async () => {
  if (!checked) return
  $('add').disabled = true
  try {
    const data = await post('manual', { ...checked, comment: $('add-comment').value })
    clearCheckForm()
    await load()
    $('add-message').textContent = data.added ? `番号 ${data.studentId} を提出済みに追加しました` : `番号 ${data.studentId} は、すでに登録されています（変更していません）`
  } catch (err) {
    handle(err)
    updateLeft()
  }
})

$('login').addEventListener('submit', async (e) => {
  e.preventDefault()
  try {
    await api('login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: $('password').value }) })
    $('password').value = ''
    await load()
  } catch (err) {
    $('message').textContent = err.message
  }
})
$('search').addEventListener('input', render)
$('final-toggle').addEventListener('click', async () => {
  $('final-toggle').disabled = true
  try {
    const data = await api('final-release', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ open: !finalOpen }) })
    $('message').textContent = ''
    renderFinal(data.open)
  } catch (err) {
    handle(err)
  }
  $('final-toggle').disabled = false
})
$('reload').addEventListener('click', load)
$('logout').addEventListener('click', async () => {
  try {
    await api('logout', { method: 'POST' })
    showLogin()
  } catch (err) {
    handle(err)
  }
})

// ログイン済みならそのまま一覧を出す
load().then(() => { if (!$('login').hidden) $('message').textContent = '' })
