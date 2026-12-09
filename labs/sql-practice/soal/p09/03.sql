CREATE INDEX idx_emp_dept_salary ON employee_besar (dept_id, salary);

EXPLAIN (COSTS OFF)
SELECT emp_id, salary FROM employee_besar WHERE dept_id = 7 AND salary > 140000;

-- Hanya kolom kedua: PostgreSQL 18+ bisa skip scan (melompat per nilai dept_id)
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT emp_id FROM employee_besar WHERE salary > 149900;
