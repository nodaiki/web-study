-- 先生が /admin から手動で追加した提出の印（1）。生徒からの提出と、これまでの提出は 0
ALTER TABLE submissions ADD COLUMN manual INTEGER NOT NULL DEFAULT 0;
