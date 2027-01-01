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
  $('panel').hidden = true
  $('login').hidden = false
  $('message').textContent = message
}

function handle(err) {
  if (err.status === 401) showLogin(err.message)
  else $('message').textContent = err.message
}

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
      cell(new Date(s.submittedAt).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }))
      cell(s.flags.join(' / '), 'flag')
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
