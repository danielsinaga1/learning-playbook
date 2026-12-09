SELECT d.dept_name, e.name, e.salary,
       ROW_NUMBER() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC, e.emp_id) AS rn
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
ORDER BY d.dept_name, rn;
