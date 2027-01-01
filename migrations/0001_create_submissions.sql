-- 最終課題の提出。保存するのは番号・コード・提出日時だけ
CREATE TABLE submissions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id   TEXT NOT NULL,
  code         TEXT NOT NULL,
  submitted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE (student_id, code)  -- 同じ内容の再送は二重登録しない
);
