EXPLAIN (COSTS OFF)
SELECT e.name, e.salary, d.dept_name
FROM employee_besar e
JOIN department_besar d ON d.dept_id = e.dept_id
WHERE d.location = 'Bandung' AND e.salary > 145000
ORDER BY e.salary DESC
LIMIT 20;

CREATE INDEX idx_emp_salary_desc ON employee_besar (salary DESC);
EXPLAIN (COSTS OFF)
SELECT e.name, e.salary, d.dept_name
FROM employee_besar e
JOIN department_besar d ON d.dept_id = e.dept_id
WHERE d.location = 'Bandung' AND e.salary > 145000
ORDER BY e.salary DESC
LIMIT 20;
