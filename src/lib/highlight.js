// 依存ライブラリなしの、かんたんシンタックスハイライター
// 1 行ずつ [{ type, text }] のトークン配列に分解する

const JS_KEYWORDS = new Set([
  'import', 'from', 'export', 'default', 'function', 'return', 'const', 'let', 'var',
  'if', 'else', 'true', 'false', 'null', 'undefined', 'new', 'async', 'await', 'document',
  'for', 'of', 'in', 'while', 'typeof', 'require', 'try', 'catch', 'throw', 'class', 'this',
])

function scan(line, rules) {
  const tokens = []
  let i = 0
  let plain = ''
  const flush = () => {
    if (plain) tokens.push({ type: 'plain', text: plain })
    plain = ''
  }
  while (i < line.length) {
    let matched = false
    for (const [type, re, classify] of rules) {
      re.lastIndex = i
      const m = re.exec(line)
      if (m && m.index === i && m[0].length > 0) {
        flush()
        const t = classify ? classify(m[0], line, i + m[0].length) : type
        tokens.push({ type: t, text: m[0] })
        i += m[0].length
        matched = true
        break
      }
    }
    if (!matched) {
      plain += line[i]
      i++
    }
  }
  flush()
  return tokens
}

const jsRules = [
  ['comment', /\{\/\*.*?\*\/\}|\/\/.*|\/\*.*?\*\//y],
  ['string', /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/y],
  ['keyword', /=>/y],
  ['tag', /<\/?[A-Za-z][\w.]*|\/?>|<>|<\/>/y],
  ['number', /\d+(?:\.\d+)?/y],
  ['ident', /[A-Za-z_$][\w$]*/y, (word, line, end) => {
    if (JS_KEYWORDS.has(word)) return 'keyword'
    if (/^(use|set)[A-Z]/.test(word)) return 'hook'
    if (line[end] === '=' && line[end + 1] !== '=' && line[end + 1] !== '>') return 'attr'
    if (/^[A-Z]/.test(word)) return 'component'
    if (line[end] === '(') return 'fn'
    return 'plain'
  }],
  ['brace', /[{}]/y],
]

const cssRules = [
  ['comment', /\/\*.*?\*\//y],
  ['string', /"[^"]*"|'[^']*'/y],
  ['hook', /--[\w-]+/y],
  ['attr', /[\w-]+(?=\s*:(?!:))/y],
  ['number', /#[0-9a-fA-F]{3,8}\b|\d+(?:\.\d+)?(?:px|rem|em|%|s|ms|vh|vw|deg|fr)?/y],
  ['tag', /[.#]?[A-Za-z][\w-]*/y],
  ['brace', /[{}]/y],
]

const yamlRules = [
  ['comment', /#.*/y],
  ['string', /"[^"]*"|'[^']*'/y],
  ['attr', /[\w-]+(?=:\s|:$)/y],
  ['number', /\d+(?:\.\d+)?/y],
]

const dockerRules = [
  ['comment', /#.*/y],
  ['keyword', /\b(?:FROM|WORKDIR|COPY|RUN|EXPOSE|CMD|ENV|ARG)\b/y],
  ['string', /"[^"]*"|'[^']*'/y],
  ['number', /\d+(?:\.\d+)?/y],
]

const jsonRules = [
  ['attr', /"(?:[^"\\]|\\.)*"(?=\s*:)/y],
  ['string', /"(?:[^"\\]|\\.)*"/y],
  ['number', /\d+(?:\.\d+)?/y],
  ['keyword', /\b(?:true|false|null)\b/y],
  ['brace', /[{}]/y],
]

const htmlRules = [
  ['comment', /<!--.*?-->/y],
  ['string', /"[^"]*"|'[^']*'/y],
  ['tag', /<\/?[A-Za-z][\w-]*|\/?>|<!doctype html>/iy],
  ['attr', /[\w-]+(?==)/y],
]

const SQL_KEYWORDS = /\b(?:SELECT|FROM|WHERE|AND|OR|NOT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DROP|PRIMARY|KEY|AUTOINCREMENT|INTEGER|TEXT|REAL|NULL|ORDER|BY|ASC|DESC|LIMIT|JOIN|INNER|LEFT|ON|AS|GROUP|HAVING|COUNT|SUM|AVG|MAX|MIN|LIKE|IN|IS|DISTINCT|REFERENCES|DEFAULT|BOOLEAN)\b/iy

const sqlRules = [
  ['comment', /--.*/y],
  ['string', /'(?:[^']|'')*'/y],
  ['keyword', SQL_KEYWORDS],
  ['number', /\d+(?:\.\d+)?/y],
  ['attr', /\*/y],
  ['plain', /[A-Za-z_]\w*/y],
]

const httpRules = [
  ['keyword', /^(?:GET|POST|PUT|PATCH|DELETE)\b/y],
  ['number', /\b[1-5]\d\d\b/y],
  ['tag', /HTTP\/[\d.]+/y],
  ['attr', /^[\w-]+(?=:)/y],
  ['string', /"(?:[^"\\]|\\.)*"/y],
  ['brace', /[{}[\]]/y],
]

const RULES = {
  sql: sqlRules, http: httpRules,
  jsx: jsRules, js: jsRules, css: cssRules, yaml: yamlRules,
  docker: dockerRules, json: jsonRules, html: htmlRules,
  sh: [['comment', /#.*/y], ['keyword', /^\$|\b(?:docker|compose|npm|cd|git)\b/y], ['string', /"[^"]*"/y]],
}

export function highlightLine(line, lang = 'jsx') {
  return scan(line, RULES[lang] || jsRules)
}

export function guessLang(filename = '') {
  if (/Dockerfile$/.test(filename)) return 'docker'
  const ext = filename.split('.').pop()
  return { jsx: 'jsx', js: 'js', css: 'css', sql: 'sql', http: 'http', yml: 'yaml', yaml: 'yaml', json: 'json', html: 'html', sh: 'sh' }[ext] || 'jsx'
}
