CREATE TABLE emp_skill_mentah (emp_id int, name text, skills text);
INSERT INTO emp_skill_mentah VALUES (101, 'Amit', 'SQL, Python'), (102, 'Neha', 'Java, SQL');

-- Bukan 1NF: satu sel berisi banyak nilai
SELECT * FROM emp_skill_mentah ORDER BY emp_id;

-- 1NF: satu nilai per sel, satu baris per pasangan (pegawai, skill)
SELECT emp_id, name, TRIM(skill) AS skill
FROM emp_skill_mentah, unnest(string_to_array(skills, ',')) AS skill
ORDER BY emp_id, skill;
