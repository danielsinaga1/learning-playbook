SELECT d.dept_name
FROM department d
WHERE NOT EXISTS (SELECT 1 FROM employee e WHERE e.dept_id = d.dept_id);

-- Jebakan: NOT IN terhadap subquery yang memuat NULL (dept_id Joko) tidak mengembalikan baris apa pun.
SELECT d.dept_name
FROM department d
WHERE d.dept_id NOT IN (SELECT e.dept_id FROM employee e);
