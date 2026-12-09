EXPLAIN (COSTS OFF)
SELECT emp_id, name FROM employee_besar WHERE dept_id = 7;

CREATE INDEX idx_emp_dept ON employee_besar (dept_id);
EXPLAIN (COSTS OFF)
SELECT emp_id, name FROM employee_besar WHERE dept_id = 7;
