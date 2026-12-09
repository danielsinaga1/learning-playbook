CREATE INDEX idx_emp_dept_cover ON employee_besar (dept_id) INCLUDE (name, salary);

EXPLAIN (COSTS OFF)
SELECT * FROM employee_besar WHERE dept_id = 7;

EXPLAIN (COSTS OFF)
SELECT name, salary FROM employee_besar WHERE dept_id = 7;
