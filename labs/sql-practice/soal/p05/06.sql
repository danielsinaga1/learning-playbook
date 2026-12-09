SELECT d.dept_name, e.name, e.salary,
       RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dept_rank
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
ORDER BY d.dept_name, dept_rank, e.name;
