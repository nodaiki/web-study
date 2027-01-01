-- 感想（任意）の列を足す。これまでの提出は「感想なし」（空の文字列）になる
ALTER TABLE submissions ADD COLUMN comment TEXT NOT NULL DEFAULT '';
