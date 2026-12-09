-- Semua kolom dua tabel, padahal yang dipakai hanya nama
EXPLAIN (COSTS OFF, VERBOSE)
SELECT e.*, d.*
FROM employee_besar e
LEFT JOIN department_besar d ON d.dept_id = e.dept_id
WHERE e.emp_id = 4242;

-- Hanya kolom yang dipakai: join ke department tidak lagi dibutuhkan
EXPLAIN (COSTS OFF, VERBOSE)
SELECT e.name
FROM employee_besar e
LEFT JOIN department_besar d ON d.dept_id = e.dept_id
WHERE e.emp_id = 4242;
