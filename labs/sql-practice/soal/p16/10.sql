CREATE TABLE siswa_mentah (stud_id int, name text, courses text[], phones text[]);
INSERT INTO siswa_mentah VALUES (1, 'Amit', ARRAY['DB', 'OS'], ARRAY['9876', '9123']);

-- 1NF sesuai gambar sumber: setiap kombinasi course x phone menjadi satu baris
SELECT stud_id, name, c AS course, p AS phone
FROM siswa_mentah, unnest(courses) AS c, unnest(phones) AS p
ORDER BY course, phone DESC;
