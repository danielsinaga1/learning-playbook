CREATE TABLE minat (student text, hobby text, skill text);
INSERT INTO minat VALUES
  ('S1', 'Reading', 'Java'), ('S1', 'Reading', 'SQL'), ('S1', 'Music', 'Java'), ('S1', 'Music', 'SQL');

-- Langkah 4NF: pisahkan dua MVD yang saling bebas
CREATE TABLE student_hobby AS SELECT DISTINCT student, hobby FROM minat;
CREATE TABLE student_skill AS SELECT DISTINCT student, skill FROM minat;

-- Langkah 5NF: relasi dua atribut yang kuncinya kedua atribut itu tidak punya JD non-trivial lagi
SELECT 'student_hobby' AS tabel, COUNT(*) AS baris FROM student_hobby
UNION ALL
SELECT 'student_skill', COUNT(*) FROM student_skill;
