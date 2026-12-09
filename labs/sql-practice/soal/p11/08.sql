-- INNER JOIN yang kolomnya tidak dipakai tetap dijalankan (ia bisa menyaring baris yatim)
EXPLAIN (COSTS OFF)
SELECT e.name FROM employee_besar e JOIN department_besar d ON d.dept_id = e.dept_id WHERE e.emp_id < 100;

-- LEFT JOIN ke kolom unik yang tidak dipakai: dihapus planner
EXPLAIN (COSTS OFF)
SELECT e.name FROM employee_besar e LEFT JOIN department_besar d ON d.dept_id = e.dept_id WHERE e.emp_id < 100;

-- Paling jelas: tanpa join
EXPLAIN (COSTS OFF)
SELECT e.name FROM employee_besar e WHERE e.emp_id < 100;
