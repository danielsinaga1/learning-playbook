CREATE INDEX idx_emp_dept_cover ON employee_besar (dept_id) INCLUDE (name, salary);

EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT name, salary FROM employee_besar WHERE dept_id = 7;
