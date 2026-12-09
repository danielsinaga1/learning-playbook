SELECT DISTINCT d.dept_name
FROM employee e
JOIN department d ON d.dept_id = e.dept_id
ORDER BY d.dept_name;
