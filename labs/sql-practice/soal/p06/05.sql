SELECT d.dept_name, e.emp_id, e.salary,
       SUM(e.salary) OVER (PARTITION BY e.dept_id ORDER BY e.emp_id) AS cum_salary
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
ORDER BY d.dept_name, e.emp_id;
