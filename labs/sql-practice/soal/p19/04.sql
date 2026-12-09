-- Course ->> Teacher dan Course ->> Book: pengajar dan buku sebuah mata kuliah saling bebas
CREATE TABLE ctb (course text, teacher text, book text);
INSERT INTO ctb VALUES
  ('Basis Data', 'Bu Rina', 'Elmasri'), ('Basis Data', 'Bu Rina', 'Date'),
  ('Basis Data', 'Pak Tono', 'Elmasri'), ('Basis Data', 'Pak Tono', 'Date');

-- Kedua MVD berlaku (selisih 0) dan course bukan superkey: keduanya pelanggaran 4NF
SELECT 'course ->> teacher' AS mvd,
       (SELECT COUNT(*) FROM (SELECT t.course, t.teacher, b.book
                              FROM (SELECT DISTINCT course, teacher FROM ctb) t
                              JOIN (SELECT DISTINCT course, book FROM ctb) b USING (course)
                              EXCEPT SELECT * FROM ctb) x) AS selisih;
