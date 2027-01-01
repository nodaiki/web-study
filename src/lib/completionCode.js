// 完了コードの計算。サイト（src/pages/Final.jsx）と、提出を受け付ける
// Worker（worker/index.js）の両方が、このファイルを使います。
// 注意：計算方法はブラウザに配られるので、詳しい人はコードを偽造できます。

// 0/O、1/I/L は見間違えやすいので使わない
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const SALT = 'web-study/final/v1'
export const RANDOM_LENGTH = 8
const CHECK_LENGTH = 4

const RANDOM_RE = new RegExp(`^[${ALPHABET}]{${RANDOM_LENGTH}}$`)
const CODE_RE = new RegExp(`^WS-([${ALPHABET}]{${RANDOM_LENGTH}})-([${ALPHABET}]{${CHECK_LENGTH}})$`)

/** 全角→半角、前後の空白を除く、大文字にする */
export const normalizeId = (id) => String(id ?? '').normalize('NFKC').trim().toUpperCase()

/** 番号として受け付けるのは、半角の英数字とハイフンで 20 文字まで（正規化したあとの形で調べる） */
export const isValidId = (id) => /^[0-9A-Z-]{1,20}$/.test(normalizeId(id))

export const isValidRandom = (s) => typeof s === 'string' && RANDOM_RE.test(s)

export function randomPart() {
  const limit = 256 - (256 % ALPHABET.length) // かたよりが出ないように、はみ出た値は捨てる
  let out = ''
  while (out.length < RANDOM_LENGTH) {
    const [b] = globalThis.crypto.getRandomValues(new Uint8Array(1))
    if (b < limit) out += ALPHABET[b % ALPHABET.length]
  }
  return out
}

// FNV-1a ＋ かき混ぜ。http で開いた端末でも動くように、crypto.subtle は使わない
function hash32(text) {
  let h = 0x811c9dc5
  for (const byte of new TextEncoder().encode(text)) h = Math.imul(h ^ byte, 0x01000193)
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return (h ^ (h >>> 16)) >>> 0
}

function checkPart(id, random) {
  let h = hash32(`${SALT}|${normalizeId(id)}|${random}`)
  let out = ''
  for (let i = 0; i < CHECK_LENGTH; i++) {
    out += ALPHABET[h % ALPHABET.length]
    h = Math.floor(h / ALPHABET.length)
  }
  return out
}

export const makeCode = (id, random) => `WS-${random}-${checkPart(id, random)}`

/** 戻り値: { ok, code, random, kind, reason } — kind は失敗の種類（'id'・'format'・'mismatch'） */
export function verifyCode(id, code) {
  const normalized = String(code ?? '').normalize('NFKC').trim().toUpperCase()
  const m = normalized.match(CODE_RE)
  if (!isValidId(id)) return { ok: false, code: normalized, random: m?.[1], kind: 'id', reason: '番号が空か、使えない文字があります' }
  if (!m) return { ok: false, code: normalized, kind: 'format', reason: 'コードの形が違います' }
  if (checkPart(id, m[1]) !== m[2]) return { ok: false, code: normalized, random: m[1], kind: 'mismatch', reason: '番号とコードが合いません' }
  return { ok: true, code: normalized, random: m[1] }
}
