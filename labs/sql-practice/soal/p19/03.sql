CREATE TABLE minat (student text, hobby text, skill text);
INSERT INTO minat VALUES
  ('S1', 'Reading', 'Java'), ('S1', 'Reading', 'SQL'), ('S1', 'Music', 'Java'), ('S1', 'Music', 'SQL');

CREATE TABLE student_hobby (student text, hobby text, PRIMARY KEY (student, hobby));
CREATE TABLE student_skill (student text, skill text, PRIMARY KEY (student, skill));
INSERT INTO student_hobby SELECT DISTINCT student, hobby FROM minat;
INSERT INTO student_skill SELECT DISTINCT student, skill FROM minat;

-- Lossless: join kembali sama persis dengan relasi awal
SELECT (SELECT COUNT(*) FROM minat) AS baris_asli,
       (SELECT COUNT(*) FROM student_hobby JOIN student_skill USING (student)) AS baris_join,
       (SELECT COUNT(*) FROM (SELECT student, hobby, skill FROM student_hobby JOIN student_skill USING (student)
                              EXCEPT SELECT * FROM minat) x) AS selisih;

-- Hobi baru cukup satu baris
INSERT INTO student_hobby VALUES ('S1', 'Painting');
SELECT COUNT(*) AS kombinasi_s1 FROM student_hobby JOIN student_skill USING (student) WHERE student = 'S1';
