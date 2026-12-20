// ブラウザの中で動くデータベース（SQLite を WebAssembly にした sql.js を使用）
import initSqlJs from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url'

let sqlPromise = null
export const loadSql = () => {
  if (!sqlPromise) sqlPromise = initSqlJs({ locateFile: () => wasmUrl })
  return sqlPromise
}

export const SAMPLE_SEED = `
CREATE TABLE users (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  age  INTEGER,
  city TEXT
);
INSERT INTO users (name, age, city) VALUES
  ('さくら', 22, '東京'),
  ('はると', 19, '大阪'),
  ('ゆい',   25, '福岡'),
  ('そうた', 31, '東京'),
  ('めい',   17, '札幌');

CREATE TABLE posts (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id),
  title   TEXT NOT NULL,
  likes   INTEGER DEFAULT 0
);
INSERT INTO posts (user_id, title, likes) VALUES
  (1, '初めてのHTML', 12),
  (1, 'CSSで色を変えた', 30),
  (2, 'JavaScriptむずかしい', 5),
  (3, 'APIを作ってみた', 48),
  (4, 'SQL楽しい', 21),
  (3, 'DBとは倉庫である', 9);
`

export async function createDb(seed = SAMPLE_SEED) {
  const SQL = await loadSql()
  const db = new SQL.Database()
  db.run(seed)
  return db
}

/**
 * SQL を実行して、結果を扱いやすい形で返す
 * 戻り値: { ok, results: [{ columns, values }], changes, error }
 */
export function execSql(db, sql) {
  try {
    const before = db.exec('SELECT total_changes()')[0].values[0][0]
    const results = db.exec(sql)
    const after = db.exec('SELECT total_changes()')[0].values[0][0]
    return { ok: true, results, changes: after - before }
  } catch (err) {
    return { ok: false, results: [], changes: 0, error: translateSqlError(String(err.message || err)) }
  }
}

/** SELECT の結果を [{ 列名: 値 }] の配列に */
export function queryRows(db, sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()
  return rows
}

export function tableNames(db) {
  const r = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")
  return r[0] ? r[0].values.map((v) => v[0]) : []
}

function translateSqlError(msg) {
  const hints = [
    [/no such table: (\w+)/, (m) => `テーブル「${m[1]}」が見つかりません。テーブル名のつづりを確認してね。`],
    [/no such column: ([\w.]+)/, (m) => `列「${m[1]}」が見つかりません。列名のつづりを確認してね（文字列は '...' で囲む）。`],
    [/near "(.+?)": syntax error/, (m) => `「${m[1]}」のあたりで文法エラー。カンマ・カッコ・つづりを確認してね。`],
    [/incomplete input/, () => 'SQL が途中で終わっています。カッコや \' の閉じ忘れはない？'],
    [/NOT NULL constraint failed: ([\w.]+)/, (m) => `「${m[1]}」は空（NULL）にできません。値を入れてね。`],
    [/UNIQUE constraint failed: ([\w.]+)/, (m) => `「${m[1]}」はすでに同じ値があるので登録できません。`],
  ]
  for (const [re, f] of hints) {
    const m = msg.match(re)
    if (m) return `${f(m)}\n（元のメッセージ: ${msg}）`
  }
  return msg
}
