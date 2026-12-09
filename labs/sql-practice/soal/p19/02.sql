CREATE TABLE minat (student text, hobby text, skill text, PRIMARY KEY (student, hobby, skill));
INSERT INTO minat VALUES
  ('S1', 'Reading', 'Java'), ('S1', 'Reading', 'SQL'), ('S1', 'Music', 'Java'), ('S1', 'Music', 'SQL');

-- Kuncinya seluruh atribut (relasi ini BCNF), tetapi student ->> hobby dan student bukan superkey: bukan 4NF.
-- Gejalanya: setiap fakta hobi diulang untuk setiap skill.
SELECT student, hobby, COUNT(*) AS diulang
FROM minat
GROUP BY student, hobby
ORDER BY hobby;
