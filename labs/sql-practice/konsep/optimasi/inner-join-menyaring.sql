-- Kolom department tidak dipakai, tetapi INNER JOIN ikut menyaring
SELECT COUNT(*) AS dengan_join FROM employee e JOIN department d ON d.dept_id = e.dept_id;

-- Tanpa join, jumlahnya berbeda
SELECT COUNT(*) AS tanpa_join FROM employee;

-- Yang hilang: dept_id NULL dan dept_id yang tidak ada di department
SELECT e.name, e.dept_id
FROM employee e
WHERE NOT EXISTS (SELECT 1 FROM department d WHERE d.dept_id = e.dept_id)
ORDER BY e.name;
