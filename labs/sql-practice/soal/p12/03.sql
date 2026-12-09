EXPLAIN (COSTS OFF)
SELECT emp_id, name, salary FROM employee_besar ORDER BY salary DESC LIMIT 10;

CREATE INDEX idx_emp_salary_desc ON employee_besar (salary DESC);
EXPLAIN (COSTS OFF)
SELECT emp_id, name, salary FROM employee_besar ORDER BY salary DESC LIMIT 10;
