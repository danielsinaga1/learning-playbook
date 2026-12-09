CREATE TABLE minat (student text, hobby text, skill text);
INSERT INTO minat VALUES
  ('S1', 'Reading', 'Java'), ('S1', 'Reading', 'SQL'), ('S1', 'Music', 'Java'), ('S1', 'Music', 'SQL'),
  ('S2', 'Chess', 'Go');

-- student ->> hobby berlaku bila r sama persis dengan join proyeksi (student, hobby) dan (student, skill)
SELECT
  (SELECT COUNT(*) FROM minat) AS baris_asli,
  (SELECT COUNT(*) FROM (SELECT DISTINCT student, hobby FROM minat) h
                   JOIN (SELECT DISTINCT student, skill FROM minat) s USING (student)) AS baris_join;

-- Tambah hobi baru untuk S1 tanpa memasangkannya dengan SEMUA skill: MVD rusak
INSERT INTO minat VALUES ('S1', 'Painting', 'Java');
SELECT h.student, h.hobby, s.skill
FROM (SELECT DISTINCT student, hobby FROM minat) h
JOIN (SELECT DISTINCT student, skill FROM minat) s USING (student)
EXCEPT
SELECT student, hobby, skill FROM minat;
