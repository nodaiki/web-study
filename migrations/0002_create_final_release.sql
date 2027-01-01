-- 最終課題の公開状態（1 行だけ）。行がないときはロック（初期状態はロック）
CREATE TABLE final_release (
  id         INTEGER PRIMARY KEY CHECK (id = 1),
  is_open    INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
